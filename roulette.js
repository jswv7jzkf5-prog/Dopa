/* フィッシュハンター Web Online Party — 全11ボス等倍ルーレット（オンライン同期・ON/OFF即時抽選） */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});

  const TWO_PI = Math.PI * 2;
  const POINTER_ANGLE = -Math.PI / 2;

  function normAngle(a) { return ((a % TWO_PI) + TWO_PI) % TWO_PI; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  function sectorAtPointer(wheelAngle, count) {
    const sectorAngle = TWO_PI / count;
    const localAtPtr = normAngle(POINTER_ANGLE - wheelAngle);
    return Math.floor(localAtPtr / sectorAngle) % count;
  }

  function drawWinnerIndex(sectors) {
    let totalW = 0;
    for (let i = 0; i < sectors.length; i++) totalW += sectors[i].weight;
    let r = Math.random() * totalW;
    for (let i = 0; i < sectors.length; i++) {
      r -= sectors[i].weight;
      if (r <= 0) return i;
    }
    return sectors.length - 1;
  }

  FH.Roulette = {
    queue: [],
    active: null,
    onRewardCallback: null,
    onCompleteCallback: null,
    onStartCallback: null,
    onSkipCallback: null,

    init(callbacks) {
      this.onRewardCallback = callbacks.onReward || null;
      this.onCompleteCallback = callbacks.onComplete || null;
      this.onStartCallback = callbacks.onStart || null;
      this.onSkipCallback = callbacks.onSkip || null;
    },

    isActive() { return !!this.active || this.queue.length > 0; },
    hasActiveOverlay() { return !!this.active; },

    rollInstant(spec) {
      if (!spec || !spec.wheel) return { winnerIndex: 0, winnerSector: { value: spec.expectedMult || 50, isTop2: false }, rewardMedals: Math.round(spec.expectedMult || 50), isTop2: false };
      const sectors = spec.wheel;
      const idx = drawWinnerIndex(sectors);
      const sec = sectors[idx];
      return { winnerIndex: idx, winnerSector: sec, rewardMedals: sec.value, isTop2: !!sec.isTop2 };
    },

    enqueue(spec, bet, originX, originY, playerIdx, playerColor, playerLabel) {
      if (!spec || !spec.wheel) return;
      this.queue.push({
        spec, bet,
        originX: originX || FH.LOGICAL_WIDTH / 2,
        originY: originY || FH.LOGICAL_HEIGHT / 2,
        playerIdx: Number.isInteger(playerIdx) ? playerIdx : 0,
        playerColor: playerColor || "#ffd45a",
        playerLabel: playerLabel || "P1",
        remotePayload: null
      });
      if (!this.active) this._startNext(false);
    },

    // ゲスト用：ホストが確定した抽選パラメータをそのまま完全再現
    playRemote(payload) {
      const spec = FH.FISH_MAP[payload.specId];
      if (!spec || !spec.wheel) return;
      this.queue.push({
        spec, bet: 1,
        originX: FH.LOGICAL_WIDTH / 2, originY: FH.LOGICAL_HEIGHT / 2,
        playerIdx: payload.playerIdx || 0,
        playerColor: payload.playerColor || "#ffd45a",
        playerLabel: payload.playerLabel || "P1",
        remotePayload: payload
      });
      if (!this.active) this._startNext(false);
    },

    clearAll() {
      this.queue = [];
      this.active = null;
      if (this.onCompleteCallback) this.onCompleteCallback();
    },

    _angleForSector(index, offsetFrac, sectorAngle, startAngle, fullTurns) {
      const targetLocalAngle = (index + 0.5 + offsetFrac) * sectorAngle;
      const desiredMod = normAngle(POINTER_ANGLE - targetLocalAngle);
      const deltaMod = normAngle(desiredMod - startAngle);
      return startAngle + fullTurns * TWO_PI + deltaMod;
    },

    _startNext(isQueuedFollowup) {
      if (this.queue.length === 0) {
        this.active = null;
        if (this.onCompleteCallback) this.onCompleteCallback();
        return;
      }
      const item = this.queue.shift();
      const rp = item.remotePayload;
      const sectors = item.spec.wheel;
      const n = sectors.length;
      const sectorAngle = TWO_PI / n;
      const cfg = FH.ROULETTE_CONFIG;

      let winnerIndex, hasPromotion, fakeStopIndex, offsetFrac, nearMissSide, startAngle, fullTurns, hasCreepDip;

      if (rp) {
        winnerIndex = rp.winnerIndex;
        hasPromotion = !!rp.hasPromotion;
        fakeStopIndex = rp.fakeStopIndex;
        offsetFrac = rp.offsetFrac;
        nearMissSide = rp.nearMissSide;
        startAngle = rp.startAngle;
        fullTurns = rp.fullTurns;
        hasCreepDip = !!rp.hasCreepDip;
      } else {
        winnerIndex = drawWinnerIndex(sectors);
        const ws = sectors[winnerIndex];
        hasPromotion = !!ws.isTop2 && Math.random() < cfg.promotionChanceOnTop2;
        fakeStopIndex = winnerIndex;
        if (hasPromotion) {
          const lowIndices = [];
          for (let i = 0; i < n; i++) if (!sectors[i].isTop2) lowIndices.push(i);
          fakeStopIndex = lowIndices[Math.floor(Math.random() * lowIndices.length)];
        }
        const prevIdx = (winnerIndex - 1 + n) % n;
        const nextIdx = (winnerIndex + 1) % n;
        const prevIsTop = sectors[prevIdx].isTop2;
        const nextIsTop = sectors[nextIdx].isTop2;
        const nm = !ws.isTop2 && (prevIsTop || nextIsTop);
        offsetFrac = (Math.random() * 0.44 - 0.22);
        nearMissSide = 0;
        if (nm) {
          const mag = cfg.nearMissOffsetMin + Math.random() * (cfg.nearMissOffsetMax - cfg.nearMissOffsetMin);
          const clampedMag = Math.min(0.5 - cfg.safeEdgeMargin, mag);
          if (prevIsTop && !nextIsTop) { offsetFrac = -clampedMag; nearMissSide = -1; }
          else if (nextIsTop && !prevIsTop) { offsetFrac = clampedMag; nearMissSide = 1; }
          else { nearMissSide = Math.random() < 0.5 ? -1 : 1; offsetFrac = nearMissSide * clampedMag; }
        }
        startAngle = normAngle(Math.random() * TWO_PI);
        fullTurns = cfg.fullTurnsMin + Math.floor(Math.random() * (cfg.fullTurnsMax - cfg.fullTurnsMin + 1));
        hasCreepDip = !hasPromotion && nm && Math.random() < 0.72;
      }

      const winnerSector = sectors[winnerIndex];
      const rewardMedals = winnerSector.value;
      const isNearMiss = !winnerSector.isTop2 && (sectors[(winnerIndex - 1 + n) % n].isTop2 || sectors[(winnerIndex + 1) % n].isTop2);
      const firstStopIdx = hasPromotion ? fakeStopIndex : winnerIndex;
      const firstOffset = hasPromotion ? 0 : offsetFrac;
      const firstTargetAngle = this._angleForSector(firstStopIdx, firstOffset, sectorAngle, startAngle, fullTurns);
      const finalTargetAngle = hasPromotion
        ? this._angleForSector(winnerIndex, 0, sectorAngle, normAngle(firstTargetAngle), 2)
        : firstTargetAngle;

      const creepSectors = (!hasPromotion && isNearMiss) ? 1.55 : 1.15;
      const suspenseStartAngle = firstTargetAngle - creepSectors * sectorAngle;
      const speedMul = (rp ? rp.speedMul : (isQueuedFollowup ? cfg.queueSpeedFactor : 1.0));
      const spinDurCalc = cfg.spinMainDuration * speedMul;
      const suspenseDurCalc = (isNearMiss ? cfg.suspenseDuration * 1.12 : cfg.suspenseDuration) * speedMul;
      const d1 = suspenseStartAngle - startAngle;
      const d2 = firstTargetAngle - suspenseStartAngle;
      const omegaHandoff = (3 * d2) / Math.max(0.1, suspenseDurCalc);
      const handoffSlope = Math.max(0.03, Math.min(0.45, (omegaHandoff * spinDurCalc) / Math.max(0.1, d1)));

      this.active = {
        spec: item.spec, bet: item.bet,
        isRemote: !!rp,
        playerIdx: item.playerIdx, playerColor: item.playerColor, playerLabel: item.playerLabel,
        sectors, n, sectorAngle,
        winnerIndex, winnerSector, rewardMedals,
        hasPromotion, promoted: false, fakeStopIndex, fakeStopAngle: firstTargetAngle,
        isNearMiss, nearMissSide, isTop2: !!winnerSector.isTop2,
        startAngle, suspenseStartAngle, firstTargetAngle, targetAngle: finalTargetAngle,
        currentAngle: startAngle,
        lastSectorIdx: sectorAtPointer(startAngle, n),
        pointerKick: 0, pointerVel: 0,
        stage: "intro", stageTime: 0, totalTime: 0,
        introDur: cfg.introDuration * speedMul,
        spinDur: spinDurCalc, suspenseDur: suspenseDurCalc,
        promoPauseDur: cfg.promotionPauseDuration * speedMul,
        promoRespinDur: cfg.promotionRespinDuration * speedMul,
        handoffSlope, revealDur: cfg.revealDuration * speedMul,
        displayMedals: 0, lastCountupTick: 0, rewarded: false,
        flashAlpha: 0.72, crackAlpha: 0, confetti: [],
        sunAngle: 0, marqueePhase: 0, hasCreepDip,
        verifiedMatch: sectorAtPointer(finalTargetAngle, n) === winnerIndex,
        skipLockedUntil: 0.22
      };

      if (!rp && this.onStartCallback) {
        this.onStartCallback({
          specId: item.spec.id,
          playerIdx: item.playerIdx,
          playerColor: item.playerColor,
          playerLabel: item.playerLabel,
          winnerIndex,
          hasPromotion,
          fakeStopIndex,
          offsetFrac,
          nearMissSide,
          startAngle,
          fullTurns,
          hasCreepDip,
          speedMul
        });
      }
      if (FH.Audio) FH.Audio.playRouletteIntro();
    },

    trySkip(fromRemote) {
      const a = this.active;
      if (!a) return false;
      if (a.isRemote && !fromRemote) return false; // ゲスト側はホストのスキップに同期
      if (!fromRemote && a.totalTime < a.skipLockedUntil) return true;
      if (!fromRemote && this.onSkipCallback) this.onSkipCallback();
      if (a.stage !== "reveal") {
        if (a.hasPromotion) a.promoted = true;
        a.currentAngle = a.targetAngle;
        this._enterReveal(a);
        return true;
      }
      if (a.stage === "reveal" && (fromRemote || a.stageTime > 0.25)) {
        this._finishCurrent(a);
        return true;
      }
      return true;
    },

    _enterReveal(a) {
      a.stage = "reveal"; a.stageTime = 0;
      a.currentAngle = a.targetAngle; a.pointerKick = 0.1;
      a.flashAlpha = a.isTop2 ? 0.72 : 0.34;

      const count = a.isTop2 ? 110 : 50;
      const colors = a.isTop2
        ? ["#fff08a", "#ff66cc", "#57f2ff", "#7dff9e", "#ffb84d", "#ffffff"]
        : [a.playerColor, "#ffd966", "#58e8ff", "#ffffff"];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * TWO_PI, spd = 200 + Math.random() * (a.isTop2 ? 620 : 380);
        a.confetti.push({
          x: FH.LOGICAL_WIDTH / 2, y: FH.LOGICAL_HEIGHT / 2 - 8,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 160,
          rot: Math.random() * TWO_PI, vr: (Math.random() - 0.5) * 11,
          w: 7 + Math.random() * 9, h: 5 + Math.random() * 6,
          color: colors[i % colors.length], life: 1.0
        });
      }
      if (FH.Audio) FH.Audio.playRouletteWin(a.isTop2);
      if (!a.rewarded) {
        a.rewarded = true;
        if (!a.isRemote && this.onRewardCallback) this.onRewardCallback(a);
      }
    },

    _finishCurrent(a) {
      if (!a.rewarded) {
        a.rewarded = true;
        if (!a.isRemote && this.onRewardCallback) this.onRewardCallback(a);
      }
      this._startNext(true);
    },

    update(dt) {
      const a = this.active;
      if (!a) return;
      a.totalTime += dt; a.stageTime += dt;
      a.sunAngle += dt * (a.isTop2 && a.stage === "reveal" ? 1.8 : a.stage === "promote_spin" ? 2.4 : 0.45);
      a.marqueePhase += dt * (a.stage === "reveal" ? 16 : a.stage === "suspense" ? 5 : 11);
      a.flashAlpha = Math.max(0, a.flashAlpha - dt * 1.9);
      a.crackAlpha = Math.max(0, a.crackAlpha - dt * 1.2);

      const k = 120, damp = 14;
      a.pointerVel += (-k * a.pointerKick - damp * a.pointerVel) * dt;
      a.pointerKick += a.pointerVel * dt;

      if (a.stage === "intro") {
        if (a.stageTime >= a.introDur) { a.stage = "spin"; a.stageTime = 0; }
      } else if (a.stage === "spin") {
        const t = Math.min(1, a.stageTime / a.spinDur);
        const s = a.handoffSlope;
        a.currentAngle = a.startAngle + (a.suspenseStartAngle - a.startAngle) * (s * t + (1 - s) * (1 - Math.pow(1 - t, 3)));
        this._checkPointerTick(a, t * 0.55);
        if (t >= 1) { a.stage = "suspense"; a.stageTime = 0; }
      } else if (a.stage === "suspense") {
        const t = Math.min(1, a.stageTime / a.suspenseDur);
        let angle = a.suspenseStartAngle + (a.firstTargetAngle - a.suspenseStartAngle) * easeOutCubic(t);
        if (a.hasCreepDip && t > 0.72) {
          const u = (t - 0.72) / 0.28;
          const wiggle = Math.sin(u * Math.PI) * (0.045 * a.sectorAngle) * (a.nearMissSide === -1 ? 1 : -1);
          const minLocal = (a.winnerIndex + 0.04) * a.sectorAngle;
          const maxLocal = (a.winnerIndex + 0.96) * a.sectorAngle;
          const curLocal = normAngle(POINTER_ANGLE - (angle + wiggle));
          if (curLocal > minLocal && curLocal < maxLocal) angle += wiggle;
        }
        a.currentAngle = angle;
        this._checkPointerTick(a, 0.65 + t * 0.35);
        if (t >= 1) {
          if (a.hasPromotion && !a.promoted) {
            a.stage = "promote_pause"; a.stageTime = 0; a.crackAlpha = 1.0;
            if (FH.Audio) FH.Audio.playRoulettePromote();
          } else this._enterReveal(a);
        }
      } else if (a.stage === "promote_pause") {
        if (a.stageTime >= a.promoPauseDur) { a.promoted = true; a.stage = "promote_spin"; a.stageTime = 0; a.flashAlpha = 0.65; }
      } else if (a.stage === "promote_spin") {
        const t = Math.min(1, a.stageTime / a.promoRespinDur);
        a.currentAngle = a.fakeStopAngle + (a.targetAngle - a.fakeStopAngle) * easeOutCubic(t);
        this._checkPointerTick(a, 0.8 + t * 0.2);
        if (t >= 1) this._enterReveal(a);
      } else if (a.stage === "reveal") {
        const t = Math.min(1, a.stageTime / 0.72);
        const nextVal = Math.round(a.rewardMedals * easeOutCubic(t));
        if (nextVal > a.displayMedals && a.stageTime - a.lastCountupTick > 0.055) {
          a.lastCountupTick = a.stageTime;
          if (FH.Audio) FH.Audio.playRouletteCountupTick();
        }
        a.displayMedals = nextVal;
        for (let i = a.confetti.length - 1; i >= 0; i--) {
          const c = a.confetti[i];
          c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 460 * dt; c.vx *= 0.985;
          c.rot += c.vr * dt; c.life -= dt * 0.72;
          if (c.life <= 0) a.confetti.splice(i, 1);
        }
        if (a.stageTime >= a.revealDur) this._finishCurrent(a);
      }
    },

    _checkPointerTick(a, tenseLevel) {
      const idx = sectorAtPointer(a.currentAngle, a.n);
      if (idx !== a.lastSectorIdx) {
        a.lastSectorIdx = idx;
        a.pointerKick = -0.34 - tenseLevel * 0.14;
        a.pointerVel = 0;
        if (FH.Audio) FH.Audio.playRouletteTick(tenseLevel);
      }
    },

    render(ctx, W, H, quality) {
      const a = this.active;
      if (!a) return;
      const isUltra = quality === "ultra";
      const cx = W / 2, cy = H / 2 + 16;
      const outerR = Math.round(Math.min(W, H) * 0.295);
      const wheelR = Math.round(outerR * 0.875);

      ctx.save();
      const introProg = a.stage === "intro" ? Math.min(1, a.stageTime / a.introDur) : 1;
      ctx.fillStyle = "rgba(1, 8, 20, " + (a.stage === "promote_pause" ? 0.90 : 0.76 * introProg).toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);

      if (!isUltra) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(a.sunAngle);
        for (let i = 0; i < 16; i++) {
          const ang0 = (i / 16) * TWO_PI, ang1 = ang0 + TWO_PI / 32;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 820, ang0, ang1); ctx.closePath();
          ctx.fillStyle = ((a.stage === "reveal" && a.isTop2) || a.stage === "promote_spin")
            ? "hsla(" + ((i * 28 + a.totalTime * 210) % 360) + ", 95%, 64%, 0.17)"
            : (i % 2 === 0 ? "rgba(255,210,82,0.085)" : "rgba(70,220,255,0.06)");
          ctx.fill();
        }
        ctx.restore();
      }

      let scale = 1;
      if (a.stage === "intro") scale = 0.28 + 0.72 * (1 - Math.pow(1 - introProg, 3)) + Math.sin(introProg * Math.PI) * 0.12;
      else if (a.stage === "promote_pause") scale = 1 + Math.sin(a.stageTime * 48) * 0.025;

      ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);

      if (!isUltra) { ctx.beginPath(); ctx.arc(0, 0, outerR + 12, 0, TWO_PI); ctx.fillStyle = "rgba(0,0,0,0.52)"; ctx.fill(); }
      const bezelGrad = ctx.createRadialGradient(0, -outerR * 0.3, wheelR * 0.85, 0, 0, outerR);
      bezelGrad.addColorStop(0, "#fff2ad"); bezelGrad.addColorStop(0.5, a.playerColor);
      bezelGrad.addColorStop(0.84, "#5c3906"); bezelGrad.addColorStop(1, "#ffe596");
      ctx.beginPath(); ctx.arc(0, 0, outerR, 0, TWO_PI); ctx.fillStyle = bezelGrad; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = "#fff7cc"; ctx.stroke();

      const bulbCount = isUltra ? 12 : 24;
      for (let i = 0; i < bulbCount; i++) {
        const ang = (i / bulbCount) * TWO_PI - Math.PI / 2;
        const lit = (i % 3 === Math.floor(a.marqueePhase) % 3) || (a.stage === "reveal" && a.isTop2) || a.stage === "promote_spin";
        ctx.beginPath(); ctx.arc(Math.cos(ang) * (outerR - 18), Math.sin(ang) * (outerR - 18), lit ? 9 : 6, 0, TWO_PI);
        ctx.fillStyle = lit ? (((a.stage === "reveal" && a.isTop2) || a.stage === "promote_spin") ? "hsl(" + ((i * 22 + a.totalTime * 280) % 360) + ",100%,72%)" : "#fff8b8") : "#4c3610";
        ctx.fill();
      }

      ctx.save(); ctx.rotate(a.currentAngle);
      for (let i = 0; i < a.n; i++) {
        const sec = a.sectors[i], a0 = i * a.sectorAngle, a1 = a0 + a.sectorAngle, mid = (a0 + a1) / 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, wheelR, a0, a1); ctx.closePath();
        if (sec.isRainbow) {
          const rg = ctx.createLinearGradient(Math.cos(a0) * wheelR, Math.sin(a0) * wheelR, Math.cos(a1) * wheelR, Math.sin(a1) * wheelR);
          rg.addColorStop(0, "#ff4d6d"); rg.addColorStop(0.28, "#ffd93d"); rg.addColorStop(0.55, "#4de09d"); rg.addColorStop(0.82, "#4cc9f0"); rg.addColorStop(1, "#c77dff");
          ctx.fillStyle = rg;
        } else {
          const sg = ctx.createRadialGradient(0, 0, 50, 0, 0, wheelR);
          sg.addColorStop(0, sec.edge); sg.addColorStop(0.52, sec.bg); sg.addColorStop(1, "#0a1728");
          ctx.fillStyle = sg;
        }
        ctx.fill();
        if (a.stage === "reveal" && i === a.winnerIndex) {
          ctx.fillStyle = Math.sin(a.stageTime * 22) > 0 ? "rgba(255,255,210,0.44)" : "rgba(255,215,70,0.16)";
          ctx.fill();
        }
        ctx.lineWidth = sec.isRainbow ? 5 : 3; ctx.strokeStyle = sec.isRainbow ? "#ffffff" : "rgba(255,240,180,0.72)"; ctx.stroke();
        ctx.save(); ctx.rotate(mid); ctx.textAlign = "right"; ctx.textBaseline = "middle";
        const valStr = String(sec.value);
        ctx.font = "900 " + (valStr.length >= 4 ? (sec.isRainbow ? 34 : 30) : (sec.isRainbow ? 42 : 36)) + "px sans-serif";
        ctx.lineWidth = 5; ctx.strokeStyle = "rgba(0,0,0,0.68)"; ctx.strokeText("+" + valStr, wheelR - 24, 0);
        ctx.fillStyle = sec.text; ctx.fillText("+" + valStr, wheelR - 24, 0); ctx.restore();
      }
      ctx.restore();

      if (a.crackAlpha > 0.02) {
        ctx.save(); ctx.globalAlpha = a.crackAlpha; ctx.strokeStyle = "#fff8b8"; ctx.lineWidth = 5;
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * TWO_PI + 0.3;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * 120, Math.sin(ang) * 120); ctx.lineTo(Math.cos(ang + 0.2) * 250, Math.sin(ang + 0.2) * 250); ctx.stroke();
        }
        ctx.restore();
      }

      ctx.beginPath(); ctx.arc(0, 0, 72, 0, TWO_PI); ctx.fillStyle = a.playerColor; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = "#fff8d4"; ctx.stroke();
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (a.stage === "reveal") {
        ctx.fillStyle = "#1f0e00"; ctx.font = "900 18px sans-serif"; ctx.fillText(a.playerLabel + " GET!", 0, -20);
        ctx.font = "900 30px sans-serif"; ctx.fillText(a.displayMedals.toLocaleString(), 0, 14);
      } else if (a.stage === "promote_pause" || a.stage === "promote_spin") {
        ctx.fillStyle = "#980832"; ctx.font = "900 24px sans-serif"; ctx.fillText("昇格!!", 0, 0);
      } else {
        ctx.fillStyle = "#1f0e00"; ctx.font = "900 18px sans-serif"; ctx.fillText(a.playerLabel + " 等倍", 0, -14);
        ctx.font = "900 20px sans-serif"; ctx.fillText("SPIN", 0, 15);
      }

      ctx.save(); ctx.translate(0, -outerR + 10); ctx.rotate(a.pointerKick);
      ctx.beginPath(); ctx.moveTo(0, 58); ctx.lineTo(-24, -16); ctx.lineTo(24, -16); ctx.closePath();
      ctx.fillStyle = "#ff4e66"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#fffbe6"; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -8, 12, 0, TWO_PI); ctx.fillStyle = "#fff2ab"; ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore();

      ctx.save(); ctx.textAlign = "center";
      ctx.font = "900 30px sans-serif"; ctx.fillStyle = a.playerColor; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(0,0,0,0.82)";
      const hdr = "[" + a.playerLabel + "] ROULETTE CHANCE!  " + a.spec.name;
      ctx.strokeText(hdr, cx, 96); ctx.fillText(hdr, cx, 96);
      if (this.queue.length > 0) { ctx.font = "800 20px sans-serif"; ctx.fillStyle = "#7cf2ff"; ctx.fillText("待機キュー: +" + this.queue.length + " 回", cx, 134); }
      if (a.stage === "promote_pause" || a.stage === "promote_spin") {
        ctx.font = "900 62px sans-serif"; ctx.lineWidth = 8; ctx.strokeStyle = "#2d0018";
        ctx.strokeText("昇格!! RE-SPIN!!", cx, H / 2 + 8); ctx.fillStyle = "#fff275"; ctx.fillText("昇格!! RE-SPIN!!", cx, H / 2 + 8);
      }
      if (a.stage === "reveal") {
        ctx.font = a.isTop2 ? "900 60px sans-serif" : "900 48px sans-serif"; ctx.lineWidth = 8; ctx.strokeStyle = "rgba(0,0,0,0.85)";
        const winText = (a.isTop2 ? (a.promoted ? "昇格JACKPOT! +" : "JACKPOT! +") : "GET! +") + a.displayMedals.toLocaleString() + " MEDAL";
        ctx.strokeText(winText, cx, H - 98); ctx.fillStyle = a.isTop2 ? "#fff38c" : "#ffd65c"; ctx.fillText(winText, cx, H - 98);
        if (a.isNearMiss) { ctx.font = "900 30px sans-serif"; ctx.fillStyle = "#ff9eb0"; ctx.strokeText("CLOSE! 惜しい!!", cx, 170); ctx.fillText("CLOSE! 惜しい!!", cx, 170); }
      } else {
        ctx.font = "700 20px sans-serif"; ctx.fillStyle = "rgba(220,242,255,0.82)";
        ctx.fillText(a.isRemote ? "ホストが演出中…（設定OFFで即時抽選）" : "タップ / Space でスキップ（設定からルーレットOFF可）", cx, H - 38);
      }
      ctx.restore();

      if (!isUltra && a.confetti.length > 0) {
        for (let i = 0; i < a.confetti.length; i++) {
          const c = a.confetti[i]; ctx.save(); ctx.globalAlpha = Math.max(0, c.life);
          ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.color; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore();
        }
      }
      if (!isUltra && a.flashAlpha > 0.01) { ctx.fillStyle = "rgba(255,255,240," + a.flashAlpha.toFixed(3) + ")"; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
    }
  };
})(window);

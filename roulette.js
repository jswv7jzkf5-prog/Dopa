/* フィッシュハンター Web DX — 全11ボス等倍ルーレット（二段階減速・ニアミス・昇格再始動） */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});

  const TWO_PI = Math.PI * 2;
  const POINTER_ANGLE = -Math.PI / 2; // 12時位置

  function normAngle(a) {
    return ((a % TWO_PI) + TWO_PI) % TWO_PI;
  }
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function sectorAtPointer(wheelAngle, count) {
    const sectorAngle = TWO_PI / count;
    const localAtPtr = normAngle(POINTER_ANGLE - wheelAngle);
    return Math.floor(localAtPtr / sectorAngle) % count;
  }

  // weight配列のみに従う厳密抽選（見た目演出・昇格・ニアミスで確率は一切変えない）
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

    init(callbacks) {
      this.onRewardCallback = callbacks.onReward || null;
      this.onCompleteCallback = callbacks.onComplete || null;
    },

    isActive() {
      return !!this.active || this.queue.length > 0;
    },

    hasActiveOverlay() {
      return !!this.active;
    },

    enqueue(spec, bet, originX, originY) {
      if (!spec || !spec.wheel) return;
      this.queue.push({
        spec,
        bet, // 演出表示用（払い出しは常に等倍！）
        originX: originX || FH.LOGICAL_WIDTH / 2,
        originY: originY || FH.LOGICAL_HEIGHT / 2
      });
      if (!this.active) this._startNext(false);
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
      const sectors = item.spec.wheel;
      const n = sectors.length;
      const sectorAngle = TWO_PI / n;
      const cfg = FH.ROULETTE_CONFIG;

      // 1) 本当の当選インデックスを先に厳密抽選
      const winnerIndex = drawWinnerIndex(sectors);
      const winnerSector = sectors[winnerIndex];
      // 案A：配当は常に魚の素の倍率どおり（等倍固定！BETは掛けない）
      const rewardMedals = winnerSector.value;

      // 2) 上位2マス当選時の一部で「昇格・再始動」演出（抽選確率は一切不変）
      const hasPromotion = !!winnerSector.isTop2 && Math.random() < cfg.promotionChanceOnTop2;
      let fakeStopIndex = winnerIndex;
      if (hasPromotion) {
        const lowIndices = [];
        for (let i = 0; i < n; i++) {
          if (!sectors[i].isTop2) lowIndices.push(i);
        }
        fakeStopIndex = lowIndices[Math.floor(Math.random() * lowIndices.length)];
      }

      // 3) ニアミス判定（上位2マスの隣が当選時、境界ギリギリ停止）
      const prevIdx = (winnerIndex - 1 + n) % n;
      const nextIdx = (winnerIndex + 1) % n;
      const prevIsTop = sectors[prevIdx].isTop2;
      const nextIsTop = sectors[nextIdx].isTop2;
      const isNearMiss = !winnerSector.isTop2 && (prevIsTop || nextIsTop);

      let offsetFrac = (Math.random() * 0.44 - 0.22);
      let nearMissSide = 0;
      if (isNearMiss) {
        const mag = cfg.nearMissOffsetMin + Math.random() * (cfg.nearMissOffsetMax - cfg.nearMissOffsetMin);
        const clampedMag = Math.min(0.5 - cfg.safeEdgeMargin, mag);
        if (prevIsTop && !nextIsTop) { offsetFrac = -clampedMag; nearMissSide = -1; }
        else if (nextIsTop && !prevIsTop) { offsetFrac = clampedMag; nearMissSide = 1; }
        else { nearMissSide = Math.random() < 0.5 ? -1 : 1; offsetFrac = nearMissSide * clampedMag; }
      }

      const startAngle = normAngle(Math.random() * TWO_PI);
      const fullTurns = cfg.fullTurnsMin + Math.floor(Math.random() * (cfg.fullTurnsMax - cfg.fullTurnsMin + 1));

      // 初回の停止ターゲット（昇格演出ありなら一旦ダミー低マスへ）
      const firstStopIdx = hasPromotion ? fakeStopIndex : winnerIndex;
      const firstOffset = hasPromotion ? 0 : offsetFrac;
      const firstTargetAngle = this._angleForSector(firstStopIdx, firstOffset, sectorAngle, startAngle, fullTurns);
      const finalTargetAngle = hasPromotion
        ? this._angleForSector(winnerIndex, 0, sectorAngle, normAngle(firstTargetAngle), 2)
        : firstTargetAngle;

      const creepSectors = (!hasPromotion && isNearMiss) ? 1.55 : 1.15;
      const suspenseStartAngle = firstTargetAngle - creepSectors * sectorAngle;

      const speedMul = isQueuedFollowup ? cfg.queueSpeedFactor : 1.0;
      const spinDurCalc = cfg.spinMainDuration * speedMul;
      const suspenseDurCalc = (isNearMiss ? cfg.suspenseDuration * 1.12 : cfg.suspenseDuration) * speedMul;
      const d1 = suspenseStartAngle - startAngle;
      const d2 = firstTargetAngle - suspenseStartAngle;
      const omegaHandoff = (3 * d2) / Math.max(0.1, suspenseDurCalc);
      const handoffSlope = Math.max(0.03, Math.min(0.45, (omegaHandoff * spinDurCalc) / Math.max(0.1, d1)));

      this.active = {
        spec: item.spec,
        bet: item.bet,
        sectors,
        n,
        sectorAngle,
        winnerIndex,
        winnerSector,
        rewardMedals,
        hasPromotion,
        promoted: false,
        fakeStopIndex,
        fakeStopAngle: firstTargetAngle,
        isNearMiss,
        nearMissSide,
        isTop2: !!winnerSector.isTop2,
        startAngle,
        suspenseStartAngle,
        firstTargetAngle,
        targetAngle: finalTargetAngle,
        currentAngle: startAngle,
        lastSectorIdx: sectorAtPointer(startAngle, n),
        pointerKick: 0,
        pointerVel: 0,
        stage: "intro", // intro -> spin -> suspense -> (promote_pause -> promote_spin) -> reveal
        stageTime: 0,
        totalTime: 0,
        introDur: cfg.introDuration * speedMul,
        spinDur: spinDurCalc,
        suspenseDur: suspenseDurCalc,
        promoPauseDur: cfg.promotionPauseDuration * speedMul,
        promoRespinDur: cfg.promotionRespinDuration * speedMul,
        handoffSlope,
        revealDur: cfg.revealDuration * speedMul,
        displayMedals: 0,
        lastCountupTick: 0,
        rewarded: false,
        flashAlpha: 0.72,
        crackAlpha: 0,
        confetti: [],
        sunAngle: 0,
        marqueePhase: 0,
        hasCreepDip: !hasPromotion && isNearMiss && Math.random() < 0.72,
        verifiedMatch: sectorAtPointer(finalTargetAngle, n) === winnerIndex,
        skipLockedUntil: 0.22
      };

      if (FH.Audio) FH.Audio.playRouletteIntro();
    },

    trySkip() {
      const a = this.active;
      if (!a) return false;
      if (a.totalTime < a.skipLockedUntil) return true;
      if (a.stage !== "reveal") {
        if (a.hasPromotion) a.promoted = true;
        a.currentAngle = a.targetAngle;
        this._enterReveal(a);
        return true;
      }
      if (a.stage === "reveal" && a.stageTime > 0.25) {
        this._finishCurrent(a);
        return true;
      }
      return true;
    },

    _enterReveal(a) {
      a.stage = "reveal";
      a.stageTime = 0;
      a.currentAngle = a.targetAngle;
      a.pointerKick = 0.1;
      a.flashAlpha = a.isTop2 ? 0.75 : 0.35;

      const count = a.isTop2 ? 115 : 52;
      const colors = a.isTop2
        ? ["#fff08a", "#ff66cc", "#57f2ff", "#7dff9e", "#ffb84d", "#ffffff"]
        : ["#ffd966", "#58e8ff", "#ff9e66", "#ffffff"];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * TWO_PI;
        const spd = 160 + Math.random() * (a.isTop2 ? 500 : 320);
        a.confetti.push({
          x: FH.LOGICAL_WIDTH / 2,
          y: FH.LOGICAL_HEIGHT / 2 - 8,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 130,
          rot: Math.random() * TWO_PI,
          vr: (Math.random() - 0.5) * 11,
          w: 6 + Math.random() * 8,
          h: 4 + Math.random() * 6,
          color: colors[i % colors.length],
          life: 1.0
        });
      }

      if (FH.Audio) FH.Audio.playRouletteWin(a.isTop2);
      if (!a.rewarded) {
        a.rewarded = true;
        if (this.onRewardCallback) this.onRewardCallback(a);
      }
    },

    _finishCurrent(a) {
      if (!a.rewarded) {
        a.rewarded = true;
        if (this.onRewardCallback) this.onRewardCallback(a);
      }
      this._startNext(true);
    },

    update(dt) {
      const a = this.active;
      if (!a) return;

      a.totalTime += dt;
      a.stageTime += dt;
      a.sunAngle += dt * (a.isTop2 && a.stage === "reveal" ? 1.8 : a.stage === "promote_spin" ? 2.4 : 0.45);
      a.marqueePhase += dt * (a.stage === "reveal" ? 16 : a.stage === "suspense" ? 5 : 11);
      a.flashAlpha = Math.max(0, a.flashAlpha - dt * 1.9);
      a.crackAlpha = Math.max(0, a.crackAlpha - dt * 1.2);

      const k = 120;
      const damp = 14;
      a.pointerVel += (-k * a.pointerKick - damp * a.pointerVel) * dt;
      a.pointerKick += a.pointerVel * dt;

      if (a.stage === "intro") {
        if (a.stageTime >= a.introDur) {
          a.stage = "spin";
          a.stageTime = 0;
        }
      } else if (a.stage === "spin") {
        const t = Math.min(1, a.stageTime / a.spinDur);
        const s = a.handoffSlope;
        const eased = s * t + (1 - s) * (1 - Math.pow(1 - t, 3));
        a.currentAngle = a.startAngle + (a.suspenseStartAngle - a.startAngle) * eased;
        this._checkPointerTick(a, t * 0.55);
        if (t >= 1) {
          a.stage = "suspense";
          a.stageTime = 0;
        }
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
            a.stage = "promote_pause";
            a.stageTime = 0;
            a.crackAlpha = 1.0;
            if (FH.Audio) FH.Audio.playRoulettePromote();
          } else {
            this._enterReveal(a);
          }
        }
      } else if (a.stage === "promote_pause") {
        if (a.stageTime >= a.promoPauseDur) {
          a.promoted = true;
          a.stage = "promote_spin";
          a.stageTime = 0;
          a.flashAlpha = 0.65;
        }
      } else if (a.stage === "promote_spin") {
        const t = Math.min(1, a.stageTime / a.promoRespinDur);
        const eased = easeOutCubic(t);
        a.currentAngle = a.fakeStopAngle + (a.targetAngle - a.fakeStopAngle) * eased;
        this._checkPointerTick(a, 0.8 + t * 0.2);
        if (t >= 1) {
          this._enterReveal(a);
        }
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
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.vy += 420 * dt;
          c.vx *= 0.985;
          c.rot += c.vr * dt;
          c.life -= dt * 0.72;
          if (c.life <= 0) a.confetti.splice(i, 1);
        }

        if (a.stageTime >= a.revealDur) {
          this._finishCurrent(a);
        }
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

    render(ctx, W, H) {
      const a = this.active;
      if (!a) return;

      const cx = W / 2;
      const cy = H / 2 + 12;
      const outerR = 232;
      const wheelR = 202;

      ctx.save();

      // 暗い背景ベール（昇格瞬間のプチュン暗転）
      const introProg = a.stage === "intro" ? Math.min(1, a.stageTime / a.introDur) : 1;
      const blackout = a.stage === "promote_pause" ? 0.90 : 0.76 * introProg;
      ctx.fillStyle = "rgba(1, 8, 20, " + blackout.toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);

      // 回転サンバースト
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a.sunAngle);
      const rays = 16;
      for (let i = 0; i < rays; i++) {
        const ang0 = (i / rays) * TWO_PI;
        const ang1 = ang0 + TWO_PI / (rays * 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 560, ang0, ang1);
        ctx.closePath();
        if ((a.stage === "reveal" && a.isTop2) || a.stage === "promote_spin") {
          const hue = (i * 28 + a.totalTime * 210) % 360;
          ctx.fillStyle = "hsla(" + hue + ", 95%, 64%, 0.18)";
        } else if (i % 2 === 0) {
          ctx.fillStyle = "rgba(255, 210, 82, 0.085)";
        } else {
          ctx.fillStyle = "rgba(70, 220, 255, 0.065)";
        }
        ctx.fill();
      }
      ctx.restore();

      let scale = 1;
      if (a.stage === "intro") {
        const t = introProg;
        scale = 0.25 + 0.75 * (1 - Math.pow(1 - t, 3)) + Math.sin(t * Math.PI) * 0.14;
      } else if (a.stage === "promote_pause") {
        scale = 1 + Math.sin(a.stageTime * 48) * 0.025;
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // ベゼル
      ctx.beginPath();
      ctx.arc(0, 0, outerR + 10, 0, TWO_PI);
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fill();

      const bezelGrad = ctx.createRadialGradient(0, -outerR * 0.3, wheelR * 0.85, 0, 0, outerR);
      bezelGrad.addColorStop(0, "#fff2ad");
      bezelGrad.addColorStop(0.5, "#d89c22");
      bezelGrad.addColorStop(0.82, "#6c4305");
      bezelGrad.addColorStop(1, "#ffe596");
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, TWO_PI);
      ctx.fillStyle = bezelGrad;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#fff7cc";
      ctx.stroke();

      // チェイス電球
      const bulbCount = 24;
      for (let i = 0; i < bulbCount; i++) {
        const ang = (i / bulbCount) * TWO_PI - Math.PI / 2;
        const bx = Math.cos(ang) * (outerR - 14);
        const by = Math.sin(ang) * (outerR - 14);
        const phase = Math.floor(a.marqueePhase) % 3;
        const lit = (i % 3 === phase) || (a.stage === "reveal" && a.isTop2) || a.stage === "promote_spin";
        ctx.beginPath();
        ctx.arc(bx, by, lit ? 7 : 5, 0, TWO_PI);
        if (lit) {
          ctx.fillStyle = ((a.stage === "reveal" && a.isTop2) || a.stage === "promote_spin")
            ? "hsl(" + ((i * 22 + a.totalTime * 280) % 360) + ", 100%, 72%)"
            : "#fff8b8";
          ctx.shadowColor = "#ffd452";
          ctx.shadowBlur = 12;
        } else {
          ctx.fillStyle = "#4c3610";
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // 回転円盤
      ctx.save();
      ctx.rotate(a.currentAngle);
      for (let i = 0; i < a.n; i++) {
        const sec = a.sectors[i];
        const a0 = i * a.sectorAngle;
        const a1 = a0 + a.sectorAngle;
        const mid = (a0 + a1) / 2;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wheelR, a0, a1);
        ctx.closePath();

        if (sec.isRainbow) {
          const rg = ctx.createLinearGradient(
            Math.cos(a0) * wheelR, Math.sin(a0) * wheelR,
            Math.cos(a1) * wheelR, Math.sin(a1) * wheelR
          );
          rg.addColorStop(0, "#ff4d6d");
          rg.addColorStop(0.28, "#ffd93d");
          rg.addColorStop(0.55, "#4de09d");
          rg.addColorStop(0.82, "#4cc9f0");
          rg.addColorStop(1, "#c77dff");
          ctx.fillStyle = rg;
        } else {
          const sg = ctx.createRadialGradient(0, 0, 40, 0, 0, wheelR);
          sg.addColorStop(0, sec.edge);
          sg.addColorStop(0.52, sec.bg);
          sg.addColorStop(1, "#0a1728");
          ctx.fillStyle = sg;
        }
        ctx.fill();

        if (a.stage === "reveal" && i === a.winnerIndex) {
          const blink = Math.sin(a.stageTime * 22) > 0;
          ctx.fillStyle = blink ? "rgba(255, 255, 210, 0.44)" : "rgba(255, 215, 70, 0.16)";
          ctx.fill();
        }

        ctx.lineWidth = sec.isRainbow ? 4 : 2.5;
        ctx.strokeStyle = sec.isRainbow ? "#ffffff" : "rgba(255, 240, 180, 0.72)";
        ctx.stroke();

        ctx.save();
        ctx.rotate(mid);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        const valStr = String(sec.value);
        const fSize = valStr.length >= 4 ? (sec.isRainbow ? 25 : 22) : (sec.isRainbow ? 31 : 27);
        ctx.font = "900 " + fSize + "px sans-serif";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(0,0,0,0.68)";
        ctx.strokeText("+" + valStr, wheelR - 18, 0);
        ctx.fillStyle = sec.text;
        ctx.fillText("+" + valStr, wheelR - 18, 0);
        ctx.restore();
      }
      ctx.restore();

      // 昇格クラック閃光
      if (a.crackAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = a.crackAlpha;
        ctx.strokeStyle = "#fff8b8";
        ctx.shadowColor = "#ff4de0";
        ctx.shadowBlur = 18;
        ctx.lineWidth = 4;
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * TWO_PI + 0.3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * 90, Math.sin(ang) * 90);
          ctx.lineTo(Math.cos(ang + 0.2) * 185, Math.sin(ang + 0.2) * 185);
          ctx.stroke();
        }
        ctx.restore();
      }

      // ハブ
      const hubGrad = ctx.createRadialGradient(-10, -14, 6, 0, 0, 56);
      hubGrad.addColorStop(0, "#fff5bc");
      hubGrad.addColorStop(0.5, "#e09f1f");
      hubGrad.addColorStop(1, "#5c3605");
      ctx.beginPath();
      ctx.arc(0, 0, 54, 0, TWO_PI);
      ctx.fillStyle = hubGrad;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#fff8d4";
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (a.stage === "reveal") {
        ctx.fillStyle = "#2b1300";
        ctx.font = "900 12px sans-serif";
        ctx.fillText("GET!", 0, -14);
        ctx.font = "900 22px sans-serif";
        ctx.fillText(a.displayMedals.toLocaleString(), 0, 10);
      } else if (a.stage === "promote_pause" || a.stage === "promote_spin") {
        ctx.fillStyle = "#b00836";
        ctx.font = "900 17px sans-serif";
        ctx.fillText("昇格!!", 0, 0);
      } else {
        ctx.fillStyle = "#2b1300";
        ctx.font = "900 12px sans-serif";
        ctx.fillText("等倍賞金", 0, -9);
        ctx.font = "900 14px sans-serif";
        ctx.fillText("SPIN", 0, 11);
      }

      // 12時位置固定針
      ctx.save();
      ctx.translate(0, -outerR + 8);
      ctx.rotate(a.pointerKick);
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.lineTo(-19, -12);
      ctx.lineTo(19, -12);
      ctx.closePath();
      const ptrGrad = ctx.createLinearGradient(-16, -10, 16, 30);
      ptrGrad.addColorStop(0, "#ff5b6f");
      ptrGrad.addColorStop(0.5, "#ffea9c");
      ptrGrad.addColorStop(1, "#c91c34");
      ctx.fillStyle = ptrGrad;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#fffbe6";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -6, 9, 0, TWO_PI);
      ctx.fillStyle = "#fff2ab";
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore();

      // ヘッダー
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "900 20px sans-serif";
      ctx.fillStyle = "#ffe587";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 10;
      ctx.fillText("ROULETTE CHANCE!  " + a.spec.name + "（等倍抽選）", cx, 64);

      if (this.queue.length > 0) {
        ctx.font = "800 14px sans-serif";
        ctx.fillStyle = "#7cf2ff";
        ctx.fillText("待機キュー: +" + this.queue.length + " 回", cx, 90);
      }

      if (a.stage === "promote_pause" || a.stage === "promote_spin") {
        ctx.font = "900 44px sans-serif";
        ctx.lineWidth = 7;
        ctx.strokeStyle = "#2d0018";
        ctx.strokeText("昇格!! RE-SPIN!!", cx, H / 2 + 6);
        ctx.fillStyle = "#fff275";
        ctx.fillText("昇格!! RE-SPIN!!", cx, H / 2 + 6);
      }

      if (a.stage === "reveal") {
        const yOff = H - 72;
        ctx.font = a.isTop2 ? "900 44px sans-serif" : "900 36px sans-serif";
        ctx.lineWidth = 6;
        ctx.strokeStyle = "rgba(0,0,0,0.85)";
        const winText = (a.isTop2 ? (a.promoted ? "昇格JACKPOT! +" : "JACKPOT! +") : "GET! +") + a.displayMedals.toLocaleString() + " MEDAL";
        ctx.strokeText(winText, cx, yOff);
        ctx.fillStyle = a.isTop2 ? "#fff38c" : "#ffd65c";
        ctx.fillText(winText, cx, yOff);

        if (a.isNearMiss) {
          ctx.font = "900 22px sans-serif";
          ctx.fillStyle = "#ff9eb0";
          ctx.strokeText("CLOSE! 惜しい!!", cx, 108);
          ctx.fillText("CLOSE! 惜しい!!", cx, 108);
        }
      } else {
        ctx.font = "700 13px sans-serif";
        ctx.fillStyle = "rgba(220,242,255,0.82)";
        ctx.fillText("タップ / Space でスキップ", cx, H - 28);
      }
      ctx.restore();

      if (a.confetti.length > 0) {
        for (let i = 0; i < a.confetti.length; i++) {
          const c = a.confetti[i];
          ctx.save();
          ctx.globalAlpha = Math.max(0, c.life);
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }
      }

      if (a.flashAlpha > 0.01) {
        ctx.fillStyle = "rgba(255, 255, 240, " + a.flashAlpha.toFixed(3) + ")";
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore();
    }
  };
})(window);

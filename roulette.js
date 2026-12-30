/* フィッシュハンター Web — 大物捕獲ルーレット（サスペンス二段階減速・確率不変ニアミス） */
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
  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  // 指定の盤面回転角のとき、12時位置の針が指しているセクターインデックスを返す
  function sectorAtPointer(wheelAngle, count) {
    const sectorAngle = TWO_PI / count;
    const localAtPtr = normAngle(POINTER_ANGLE - wheelAngle);
    return Math.floor(localAtPtr / sectorAngle) % count;
  }

  // weight配列のみに従う厳密な重み付き抽選（見た目演出で確率を変えない）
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
        bet,
        originX: originX || FH.LOGICAL_WIDTH / 2,
        originY: originY || FH.LOGICAL_HEIGHT / 2
      });
      if (!this.active) {
        this._startNext(false);
      }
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

      // 1) 当選インデックスを先に厳密抽選（確率不変）
      const winnerIndex = drawWinnerIndex(sectors);
      const winnerSector = sectors[winnerIndex];
      const rewardMedals = winnerSector.value * item.bet;

      // 2) 上位2マスの隣なら「ギリギリ境界寄り」へ視覚的ニアミスオフセット（当選確率には無影響）
      const prevIdx = (winnerIndex - 1 + n) % n;
      const nextIdx = (winnerIndex + 1) % n;
      const prevIsTop = sectors[prevIdx].isTop2;
      const nextIsTop = sectors[nextIdx].isTop2;
      const isNearMiss = !winnerSector.isTop2 && (prevIsTop || nextIsTop);

      let offsetFrac = (Math.random() * 0.44 - 0.22); // 通常は中央付近
      let nearMissSide = 0; // -1 = prev側（直前で止まる）, +1 = next側（わずかに通り過ぎ）
      if (isNearMiss) {
        const mag = cfg.nearMissOffsetMin + Math.random() * (cfg.nearMissOffsetMax - cfg.nearMissOffsetMin);
        const clampedMag = Math.min(0.5 - cfg.safeEdgeMargin, mag);
        if (prevIsTop && !nextIsTop) {
          offsetFrac = -clampedMag;
          nearMissSide = -1;
        } else if (nextIsTop && !prevIsTop) {
          offsetFrac = clampedMag;
          nearMissSide = 1;
        } else {
          nearMissSide = Math.random() < 0.5 ? -1 : 1;
          offsetFrac = nearMissSide * clampedMag;
        }
      }

      // 3) 12時位置針と winnerIndex の完全同期角度を逆算
      const targetLocalAngle = (winnerIndex + 0.5 + offsetFrac) * sectorAngle;
      const desiredMod = normAngle(POINTER_ANGLE - targetLocalAngle);
      const startAngle = normAngle(Math.random() * TWO_PI);
      const fullTurns = cfg.fullTurnsMin + Math.floor(Math.random() * (cfg.fullTurnsMax - cfg.fullTurnsMin + 1));
      const deltaMod = normAngle(desiredMod - startAngle);
      const targetAngle = startAngle + fullTurns * TWO_PI + deltaMod;

      // サスペンス終盤の切り替え角度（停止まで残り約 1.1〜1.5 セクター分だけ超低速に）
      const creepSectors = isNearMiss ? 1.55 : 1.15;
      const suspenseStartAngle = targetAngle - creepSectors * sectorAngle;

      const speedMul = isQueuedFollowup ? cfg.queueSpeedFactor : 1.0;
      const spinDurCalc = cfg.spinMainDuration * speedMul;
      const suspenseDurCalc = (isNearMiss ? cfg.suspenseDuration * 1.12 : cfg.suspenseDuration) * speedMul;
      const d1 = suspenseStartAngle - startAngle;
      const d2 = targetAngle - suspenseStartAngle;
      // 減速終盤へ滑らかに繋がるハンドオフ速度比率（速度連続・単調減少保証）
      const omegaHandoff = (3 * d2) / Math.max(0.1, suspenseDurCalc);
      const handoffSlope = Math.max(0.03, Math.min(0.45, (omegaHandoff * spinDurCalc) / Math.max(0.1, d1)));

      // 紙吹雪用パーティクル配列（結果確定後に生成）
      this.active = {
        spec: item.spec,
        bet: item.bet,
        sectors,
        n,
        sectorAngle,
        winnerIndex,
        winnerSector,
        rewardMedals,
        isNearMiss,
        nearMissSide,
        isTop2: !!winnerSector.isTop2,
        startAngle,
        suspenseStartAngle,
        targetAngle,
        currentAngle: startAngle,
        lastSectorIdx: sectorAtPointer(startAngle, n),
        pointerKick: 0,
        pointerVel: 0,
        stage: "intro", // intro -> spin -> suspense -> reveal
        stageTime: 0,
        totalTime: 0,
        introDur: cfg.introDuration * speedMul,
        spinDur: spinDurCalc,
        suspenseDur: suspenseDurCalc,
        handoffSlope: handoffSlope,
        revealDur: cfg.revealDuration * speedMul,
        displayMedals: 0,
        lastCountupTick: 0,
        rewarded: false,
        flashAlpha: 0.72,
        confetti: [],
        sunAngle: 0,
        marqueePhase: 0,
        hasCreepDip: isNearMiss && Math.random() < 0.72,
        // 安全検証
        verifiedMatch: sectorAtPointer(targetAngle, n) === winnerIndex,
        originX: item.originX,
        originY: item.originY,
        skipLockedUntil: 0.22 // 連打誤スキップ防止
      };

      if (FH.Audio) FH.Audio.playRouletteIntro();
    },

    trySkip() {
      const a = this.active;
      if (!a) return false;
      if (a.totalTime < a.skipLockedUntil) return true;
      if (a.stage === "intro" || a.stage === "spin" || a.stage === "suspense") {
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
      a.pointerKick = 0.08;
      a.flashAlpha = a.isTop2 ? 0.65 : 0.35;

      // 紙吹雪生成
      const count = a.isTop2 ? 95 : 46;
      const colors = a.isTop2
        ? ["#fff08a", "#ff66cc", "#57f2ff", "#7dff9e", "#ffb84d", "#ffffff"]
        : ["#ffd966", "#58e8ff", "#ff9e66", "#ffffff"];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * TWO_PI;
        const spd = 160 + Math.random() * (a.isTop2 ? 460 : 310);
        a.confetti.push({
          x: FH.LOGICAL_WIDTH / 2,
          y: FH.LOGICAL_HEIGHT / 2 - 8,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 120,
          rot: Math.random() * TWO_PI,
          vr: (Math.random() - 0.5) * 10,
          w: 6 + Math.random() * 7,
          h: 4 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 1.0
        });
      }

      if (FH.Audio) FH.Audio.playRouletteWin(a.isTop2);
      if (!a.rewarded) {
        a.rewarded = true;
        if (this.onRewardCallback) {
          this.onRewardCallback(a);
        }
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
      a.sunAngle += dt * (a.isTop2 && a.stage === "reveal" ? 1.5 : 0.45);
      a.marqueePhase += dt * (a.stage === "reveal" ? 14 : a.stage === "suspense" ? 5 : 10);
      a.flashAlpha = Math.max(0, a.flashAlpha - dt * 1.9);

      // 針スプリング復元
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
        // 単調減少フライホイール曲線: t=1 の速度が suspense 冒頭の速度と一致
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
        // 第2段階の超じらし減速（末尾はほぼ這うように着地）
        let eased = easeOutCubic(t);
        let angle = a.suspenseStartAngle + (a.targetAngle - a.suspenseStartAngle) * eased;

        // ニアミス時の微細なクリープ揺れ（winnerIndexの安全マージン境界を超えない微小量）
        if (a.hasCreepDip && t > 0.72) {
          const u = (t - 0.72) / 0.28;
          const wiggle = Math.sin(u * Math.PI) * (0.045 * a.sectorAngle) * (a.nearMissSide === -1 ? 1 : -1);
          // 確実にwinnerIndex内へクランプ
          const minLocal = (a.winnerIndex + 0.04) * a.sectorAngle;
          const maxLocal = (a.winnerIndex + 0.96) * a.sectorAngle;
          const curLocal = normAngle(POINTER_ANGLE - (angle + wiggle));
          if (curLocal > minLocal && curLocal < maxLocal) {
            angle += wiggle;
          }
        }
        a.currentAngle = angle;
        this._checkPointerTick(a, 0.65 + t * 0.35);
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
        a.pointerKick = -0.34 - tenseLevel * 0.12;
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

      // 暗い背景ベール
      const introProg = a.stage === "intro" ? Math.min(1, a.stageTime / a.introDur) : 1;
      ctx.fillStyle = "rgba(1, 8, 20, " + (0.76 * introProg).toFixed(3) + ")";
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
        if (a.stage === "reveal" && a.isTop2) {
          const hue = (i * 28 + a.totalTime * 180) % 360;
          ctx.fillStyle = "hsla(" + hue + ", 95%, 64%, 0.16)";
        } else if (i % 2 === 0) {
          ctx.fillStyle = "rgba(255, 210, 82, 0.085)";
        } else {
          ctx.fillStyle = "rgba(70, 220, 255, 0.065)";
        }
        ctx.fill();
      }
      ctx.restore();

      // ポップイン拡大（バウンス付き）
      let scale = 1;
      if (a.stage === "intro") {
        const t = introProg;
        scale = 0.25 + 0.75 * (1 - Math.pow(1 - t, 3)) + Math.sin(t * Math.PI) * 0.14;
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // 外枠ドロップシャドウ & 金属ベゼル
      ctx.beginPath();
      ctx.arc(0, 0, outerR + 10, 0, TWO_PI);
      ctx.fillStyle = "rgba(0,0,0,0.52)";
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

      // チェイス電球（マーキーランプ）
      const bulbCount = 24;
      for (let i = 0; i < bulbCount; i++) {
        const ang = (i / bulbCount) * TWO_PI - Math.PI / 2;
        const bx = Math.cos(ang) * (outerR - 14);
        const by = Math.sin(ang) * (outerR - 14);
        const phase = Math.floor(a.marqueePhase) % 3;
        const lit = (i % 3 === phase) || (a.stage === "reveal" && a.isTop2);
        ctx.beginPath();
        ctx.arc(bx, by, lit ? 7 : 5, 0, TWO_PI);
        if (lit) {
          ctx.fillStyle = a.stage === "reveal" && a.isTop2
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

        // 確定時の当選セクター強点滅
        if (a.stage === "reveal" && i === a.winnerIndex) {
          const blink = Math.sin(a.stageTime * 22) > 0;
          ctx.fillStyle = blink ? "rgba(255, 255, 210, 0.42)" : "rgba(255, 215, 70, 0.16)";
          ctx.fill();
        }

        ctx.lineWidth = sec.isRainbow ? 4 : 2.5;
        ctx.strokeStyle = sec.isRainbow ? "#ffffff" : "rgba(255, 240, 180, 0.72)";
        ctx.stroke();

        // 倍率テキスト
        ctx.save();
        ctx.rotate(mid);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.font = sec.isRainbow ? "900 32px sans-serif" : "900 28px sans-serif";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(0,0,0,0.65)";
        ctx.strokeText("x" + sec.value, wheelR - 22, 0);
        ctx.fillStyle = sec.text;
        ctx.fillText("x" + sec.value, wheelR - 22, 0);
        ctx.restore();
      }
      ctx.restore();

      // 内側センターハブ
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
        ctx.font = "900 13px sans-serif";
        ctx.fillText("WIN!", 0, -14);
        ctx.font = "900 22px sans-serif";
        ctx.fillText(a.displayMedals.toLocaleString(), 0, 10);
      } else {
        ctx.fillStyle = "#2b1300";
        ctx.font = "900 14px sans-serif";
        ctx.fillText("×" + a.bet + " BET", 0, -8);
        ctx.font = "900 13px sans-serif";
        ctx.fillText("SPIN", 0, 12);
      }

      // 12時位置メタリック固定針（スプリング揺れ）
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

      ctx.restore(); // scale end

      // ヘッダー表示
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "900 20px sans-serif";
      ctx.fillStyle = "#ffe587";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 10;
      ctx.fillText("ROULETTE CHANCE!  " + a.spec.name + "（×" + a.bet + " BET）", cx, 66);

      if (this.queue.length > 0) {
        ctx.font = "800 14px sans-serif";
        ctx.fillStyle = "#7cf2ff";
        ctx.fillText("残りキュー: +" + this.queue.length + " 回", cx, 92);
      }

      // 確定時のビッグバナー
      if (a.stage === "reveal") {
        const yOff = H - 72;
        ctx.font = a.isTop2 ? "900 44px sans-serif" : "900 36px sans-serif";
        ctx.lineWidth = 6;
        ctx.strokeStyle = "rgba(0,0,0,0.85)";
        const winText = (a.isTop2 ? "JACKPOT! +" : "GET! +") + a.displayMedals.toLocaleString() + " MEDAL";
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
        ctx.fillStyle = "rgba(220,242,255,0.78)";
        ctx.fillText("タップ / Space でスキップ", cx, H - 30);
      }
      ctx.restore();

      // 紙吹雪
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

      // フラッシュ
      if (a.flashAlpha > 0.01) {
        ctx.fillStyle = "rgba(255, 255, 240, " + a.flashAlpha.toFixed(3) + ")";
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore();
    }
  };
})(window);

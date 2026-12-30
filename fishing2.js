/* ギョ〜転！ガッポリすし Web — 漁・大漁ミニゲーム（1匹ずつ3枚 / 網20枚 / リーチネタ獲得ビンゴ連動） */
(function (global) {
  "use strict";
  const GS = (global.GS = global.GS || {});
  const FW = 1920;
  const FH = 1080;
  const TWO_PI = Math.PI * 2;

  const BONUS_SPECS = [
    { id: "gold_tai", name: "黄金タイ", color: "#ffd84a", accent: "#fff6b0", val: 40, radius: 52, speed: [140, 210], baseP: 0.42 },
    { id: "shark",    name: "大サメ",   color: "#5c758c", accent: "#d8e8f2", val: 90, radius: 70, speed: [185, 255], baseP: 0.24 }
  ];

  GS.Fishing = {
    FW, FH,
    active: false,
    isTairyo: false,
    timer: 0,
    duration: 15,
    time: 0,
    seq: 1,
    fishes: [],
    fishById: new Map(),
    casts: [],      // 投げ網＆1本釣りのエフェクト
    popups: [],
    particles: [],
    spawnTimer: 0,
    schoolTimer: 0,
    reachNetaByPlayer: [[], [], [], []],
    totalEarnedByPlayer: [0, 0, 0, 0],
    caughtNetaByPlayer: [[], [], [], []],
    callbacks: {},

    init(callbacks) {
      this.callbacks = callbacks || {};
    },

    start(isTairyo, reachNetaByPlayer, isGuest, roundNetaIds) {
      this.active = true;
      this.isTairyo = !!isTairyo;
      this.roundNetaIds = (Array.isArray(roundNetaIds) && roundNetaIds.length > 0) ? roundNetaIds.slice() : GS.NETA_SPECS.map((n) => n.id);
      this.duration = isTairyo ? GS.FISHING_CONFIG.tairyoDuration : GS.FISHING_CONFIG.ryoDuration;
      this.timer = this.duration;
      this.time = 0;
      this.seq = 1;
      this.fishes = [];
      this.fishById.clear();
      this.casts = [];
      this.popups = [];
      this.particles = [];
      this.spawnTimer = 0;
      this.schoolTimer = 0.6;
      this.reachNetaByPlayer = reachNetaByPlayer || [[], [], [], []];
      this.totalEarnedByPlayer = [0, 0, 0, 0];
      this.caughtNetaByPlayer = [[], [], [], []];

      if (!isGuest) {
        // 開幕の魚群を即配置
        const initial = isTairyo ? 26 : 15;
        for (let i = 0; i < initial; i++) {
          this._spawnOne(180 + Math.random() * (FW - 360), 170 + Math.random() * (FH - 340), isTairyo && i < 10);
        }
      }
      if (GS.Audio) GS.Audio.playFishingStart(isTairyo);
    },

    stop() {
      this.active = false;
      this.fishes = [];
      this.fishById.clear();
      this.casts = [];
    },

    _allReachNetas() {
      const set = new Set();
      this.reachNetaByPlayer.forEach((arr) => { if (Array.isArray(arr)) arr.forEach((id) => set.add(id)); });
      return set;
    },

    _spawnOne(forcedX, forcedY, isGlow) {
      const reachSet = this._allReachNetas();
      const roll = Math.random();
      let kind, netaId = null, name, color, accent, val, radius, speedRange, baseP;

      if (roll < 0.12) {
        const b = BONUS_SPECS[Math.random() < 0.72 ? 0 : 1];
        kind = "bonus"; name = b.name; color = b.color; accent = b.accent;
        val = b.val; radius = b.radius; speedRange = b.speed; baseP = b.baseP;
      } else {
        // リーチ中のネタを優先的に混ぜて、実機さながらの逆転ビンゴチャンスを演出！
        const reachArr = Array.from(reachSet);
        let spec;
        if (reachArr.length > 0 && Math.random() < 0.46) {
          spec = GS.NETA_MAP[reachArr[Math.floor(Math.random() * reachArr.length)]];
        } else if (this.roundNetaIds && this.roundNetaIds.length > 0 && Math.random() < 0.72) {
          spec = GS.NETA_MAP[this.roundNetaIds[Math.floor(Math.random() * this.roundNetaIds.length)]] || GS.NETA_SPECS[0];
        } else {
          spec = GS.NETA_SPECS[Math.floor(Math.random() * GS.NETA_SPECS.length)];
        }
        kind = "neta"; netaId = spec.id; name = spec.name; color = spec.color; accent = spec.accent;
        val = spec.fishVal; radius = spec.basePockets <= 2 ? 48 : 40;
        speedRange = spec.basePockets <= 2 ? [145, 220] : [105, 175];
        baseP = spec.basePockets === 1 ? 0.48 : spec.basePockets === 2 ? 0.58 : 0.70;
      }

      const fromLeft = Math.random() < 0.5;
      const x = forcedX !== undefined ? forcedX : (fromLeft ? -90 : FW + 90);
      const y = forcedY !== undefined ? forcedY : (175 + Math.random() * (FH - 350));
      const spd = speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);
      const inst = {
        id: this.seq++, kind, netaId, name, color, accent, val, radius, baseP,
        isGlow: !!isGlow,
        x, y, vx: (fromLeft ? 1 : -1) * spd, vy: (Math.random() - 0.5) * 45,
        phase: Math.random() * TWO_PI, hitFlash: 0
      };
      this.fishes.push(inst);
      this.fishById.set(inst.id, inst);
      return inst;
    },

    _spawnGlowSchool() {
      // 大漁名物：光る魚群が一斉に押し寄せる！
      const fromLeft = Math.random() < 0.5;
      const baseY = 230 + Math.random() * (FH - 460);
      const count = 8 + Math.floor(Math.random() * 5);
      for (let i = 0; i < count; i++) {
        const f = this._spawnOne(fromLeft ? (-70 - i * 68) : (FW + 70 + i * 68), baseY + (Math.random() - 0.5) * 140, true);
        f.vx = (fromLeft ? 1 : -1) * (155 + Math.random() * 45);
        f.vy = (Math.random() - 0.5) * 20;
      }
      this.popups.push({ x: FW / 2, y: 150, text: "★ 光る魚群 接近!! 網のチャンス!! ★", color: "#fff275", size: 36, age: 0, life: 1.5 });
    },

    // ホスト・ローカルでのアクション実行（1匹ずつ3枚 / 網20枚）
    performAction(playerIdx, mode, x, y, modeObj, playerMedals) {
      if (!this.active) return { ok: false };
      const cost = mode === "net" ? GS.FISHING_CONFIG.netCost : GS.FISHING_CONFIG.singleCost;
      if (playerMedals < cost) return { ok: false, reason: "nomedal" };

      const radius = mode === "net" ? GS.FISHING_CONFIG.netRadius : GS.FISHING_CONFIG.singleRadius;
      const pCol = GS.PLAYER_THEMES[playerIdx] ? GS.PLAYER_THEMES[playerIdx].color : "#ffd45a";
      this.casts.push({ playerIdx, mode, x, y, radius, color: pCol, age: 0, life: mode === "net" ? 0.44 : 0.28 });

      if (GS.Audio) { if (mode === "net") GS.Audio.playNetCast(); else GS.Audio.playHookShot(); }

      const mScale = (modeObj && modeObj.fishCatchScale) || 1.0;
      const tairyoBoost = this.isTairyo ? 1.28 : 1.0;
      const hits = [];

      // 判定対象をピックアップ（1匹ずつは最寄り1匹、網は範囲内すべて！）
      const inRange = this.fishes.filter((f) => Math.hypot(f.x - x, f.y - y) <= radius + f.radius * 0.55);
      inRange.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
      const candidates = mode === "single" ? inRange.slice(0, 1) : inRange.slice(0, 10);

      for (let i = 0; i < candidates.length; i++) {
        const f = candidates[i];
        f.hitFlash = 0.2;
        const glowBoost = f.isGlow ? 1.35 : 1.0;
        const modePenalty = mode === "net" ? 0.85 : 1.08;
        const prob = Math.min(0.96, f.baseP * mScale * tairyoBoost * glowBoost * modePenalty);
        if (Math.random() < prob) {
          const idx = this.fishes.indexOf(f);
          if (idx !== -1) this.fishes.splice(idx, 1);
          this.fishById.delete(f.id);

          const bonusVal = f.val * (f.isGlow ? 2 : 1);
          this.totalEarnedByPlayer[playerIdx] += bonusVal;
          const isReach = !!(f.netaId && this.reachNetaByPlayer[playerIdx] && this.reachNetaByPlayer[playerIdx].includes(f.netaId));
          if (f.netaId) {
            this.caughtNetaByPlayer[playerIdx].push(f.netaId);
          }
          hits.push({ fishId: f.id, netaId: f.netaId, name: f.name, val: bonusVal, x: f.x, y: f.y, isReach, isGlow: f.isGlow });

          this._spawnCatchFX(f.x, f.y, bonusVal, f.name, pCol, isReach);
          if (GS.Audio) GS.Audio.playFishCatch(isReach);
        } else {
          this.popups.push({ x: f.x, y: f.y - 24, text: "スッ…", color: "#a8d4f0", size: 20, age: 0, life: 0.55 });
        }
      }

      return { ok: true, cost, radius, hits };
    },

    _spawnCatchFX(x, y, val, name, pCol, isReach) {
      for (let k = 0; k < (isReach ? 22 : 10); k++) {
        const a = Math.random() * TWO_PI, sp = 90 + Math.random() * 260;
        this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3 + Math.random() * 5, color: isReach ? "#ffe866" : pCol, life: 0.55, maxLife: 0.55 });
      }
      this.popups.push({
        x, y: y - 16,
        text: (isReach ? "★リーチネタ " : "") + name + " +" + val,
        color: isReach ? "#fff475" : "#ffe680",
        size: isReach ? 32 : 24,
        age: 0, life: isReach ? 1.45 : 1.0
      });
    },

    applyRemoteCast(msg) {
      const pCol = GS.PLAYER_THEMES[msg.p] ? GS.PLAYER_THEMES[msg.p].color : "#ffd45a";
      this.casts.push({ playerIdx: msg.p, mode: msg.m, x: msg.x, y: msg.y, radius: msg.r, color: pCol, age: 0, life: msg.m === "net" ? 0.44 : 0.28 });
      if (GS.Audio) { if (msg.m === "net") GS.Audio.playNetCast(); else GS.Audio.playHookShot(); }
      if (Array.isArray(msg.hits)) {
        msg.hits.forEach((h) => {
          const f = this.fishById.get(h.fishId);
          if (f) { const idx = this.fishes.indexOf(f); if (idx !== -1) this.fishes.splice(idx, 1); this.fishById.delete(h.fishId); }
          this._spawnCatchFX(h.x, h.y, h.val, h.name, pCol, h.isReach);
          if (GS.Audio) GS.Audio.playFishCatch(h.isReach);
        });
      }
    },

    buildSnapshot() {
      return {
        t: "f_snap",
        rem: Math.round(this.timer * 10) / 10,
        f: this.fishes.map((f) => [f.id, f.kind === "neta" ? f.netaId : f.name, Math.round(f.x), Math.round(f.y), Math.round(f.vx), Math.round(f.vy), f.isGlow ? 1 : 0, f.val, f.radius, f.color])
      };
    },

    applySnapshot(snap) {
      this.timer = snap.rem;
      const seen = new Set();
      (snap.f || []).forEach((a) => {
        seen.add(a[0]);
        let ex = this.fishById.get(a[0]);
        if (ex) {
          ex.netTx = a[2]; ex.netTy = a[3]; ex.vx = a[4]; ex.vy = a[5];
        } else {
          const isNeta = !!GS.NETA_MAP[a[1]];
          ex = {
            id: a[0], kind: isNeta ? "neta" : "bonus", netaId: isNeta ? a[1] : null,
            name: isNeta ? GS.NETA_MAP[a[1]].name : a[1],
            x: a[2], y: a[3], netTx: a[2], netTy: a[3], vx: a[4], vy: a[5],
            isGlow: a[6] === 1, val: a[7], radius: a[8], color: a[9], accent: "#ffffff", phase: Math.random() * TWO_PI, hitFlash: 0
          };
          this.fishes.push(ex); this.fishById.set(a[0], ex);
        }
      });
      for (let i = this.fishes.length - 1; i >= 0; i--) {
        if (!seen.has(this.fishes[i].id)) { this.fishById.delete(this.fishes[i].id); this.fishes.splice(i, 1); }
      }
    },

    update(dt, isGuest) {
      if (!this.active) return;
      this.time += dt;

      if (!isGuest) {
        this.timer = Math.max(0, this.timer - dt);
        const cap = this.isTairyo ? 38 : 20;
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0 && this.fishes.length < cap) {
          this.spawnTimer = this.isTairyo ? 0.28 : 0.62;
          this._spawnOne(undefined, undefined, this.isTairyo && Math.random() < 0.45);
        }
        if (this.isTairyo) {
          this.schoolTimer -= dt;
          if (this.schoolTimer <= 0) {
            this.schoolTimer = 4.6;
            this._spawnGlowSchool();
          }
        }
      }

      const lerpK = Math.min(1, dt * 13);
      for (let i = this.fishes.length - 1; i >= 0; i--) {
        const f = this.fishes[i];
        f.phase += dt * 5.2;
        if (f.hitFlash > 0) f.hitFlash = Math.max(0, f.hitFlash - dt);
        f.x += f.vx * dt;
        f.y += (f.vy + Math.sin(f.phase * 0.7) * 28) * dt;
        if (isGuest && f.netTx !== undefined) {
          f.x += (f.netTx - f.x) * lerpK;
          f.y += (f.netTy - f.y) * lerpK;
        }
        if (f.y < 140) f.vy = Math.abs(f.vy);
        if (f.y > FH - 170) f.vy = -Math.abs(f.vy);
        if (!isGuest && (f.x < -220 || f.x > FW + 220)) {
          this.fishById.delete(f.id); this.fishes.splice(i, 1);
        }
      }

      for (let i = this.casts.length - 1; i >= 0; i--) { this.casts[i].age += dt; if (this.casts[i].age >= this.casts[i].life) this.casts.splice(i, 1); }
      for (let i = this.particles.length - 1; i >= 0; i--) { const p = this.particles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life <= 0) this.particles.splice(i, 1); }
      for (let i = this.popups.length - 1; i >= 0; i--) { const t = this.popups[i]; t.age += dt; t.y -= 48 * dt; if (t.age >= t.life) this.popups.splice(i, 1); }

      if (!isGuest && this.timer <= 0) {
        this.active = false;
        if (this.callbacks.onFinished) this.callbacks.onFinished(this.totalEarnedByPlayer, this.caughtNetaByPlayer);
      }
    },

    render(ctx, quality, ownIdx) {
      if (!this.active) return;
      const isUltra = quality === "ultra";

      // 海の背景（大漁時は黄金に煌めく海！）
      const bg = ctx.createLinearGradient(0, 0, 0, FH);
      if (this.isTairyo) {
        bg.addColorStop(0, "#107fa8"); bg.addColorStop(0.55, "#085482"); bg.addColorStop(1, "#042646");
      } else {
        bg.addColorStop(0, "#0b6e94"); bg.addColorStop(0.6, "#064066"); bg.addColorStop(1, "#031e36");
      }
      ctx.fillStyle = bg; ctx.fillRect(0, 0, FW, FH);

      if (!isUltra) {
        // 光の筋
        for (let i = 0; i < 6; i++) {
          const sx = 180 + i * 320 + Math.sin(this.time * 0.7 + i) * 45;
          const sg = ctx.createLinearGradient(sx, 0, sx + 120, FH * 0.85);
          sg.addColorStop(0, this.isTairyo ? "rgba(255,235,120,0.22)" : "rgba(175,245,255,0.14)");
          sg.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.moveTo(sx - 55, 0); ctx.lineTo(sx + 55, 0); ctx.lineTo(sx + 170, FH * 0.85); ctx.lineTo(sx + 30, FH * 0.85); ctx.closePath(); ctx.fill();
        }
      }

      const myReach = new Set(this.reachNetaByPlayer[ownIdx] || []);

      // 魚描画
      for (let i = 0; i < this.fishes.length; i++) {
        const f = this.fishes[i];
        const isMyReach = !!(f.netaId && myReach.has(f.netaId));
        ctx.save();
        ctx.translate(f.x, f.y);

        // リーチネタ or 光る魚群オーラ
        if (!isUltra && (isMyReach || f.isGlow)) {
          const p = 0.55 + Math.sin(this.time * 8 + f.phase) * 0.28;
          ctx.strokeStyle = isMyReach ? ("rgba(255, 224, 65, " + p.toFixed(2) + ")") : ("rgba(120, 245, 255, " + (p * 0.8).toFixed(2) + ")");
          ctx.lineWidth = isMyReach ? 6 : 4;
          ctx.beginPath(); ctx.arc(0, 0, f.radius + 12, 0, TWO_PI); ctx.stroke();
        }

        // 魚ボディ
        ctx.save();
        if (f.vx < 0) ctx.scale(-1, 1);
        const wag = Math.sin(f.phase * 1.6) * 0.14;
        ctx.rotate(wag);
        const rx = f.radius * 1.25, ry = f.radius * 0.68;
        ctx.fillStyle = f.color;
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TWO_PI); ctx.fill();
        // 尾びれ
        ctx.beginPath(); ctx.moveTo(-rx * 0.85, 0); ctx.lineTo(-rx * 1.48, -ry * 0.85); ctx.lineTo(-rx * 1.48, ry * 0.85); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = f.isGlow ? "#fff8a8" : "rgba(255,255,255,0.45)"; ctx.lineWidth = 2.5; ctx.stroke();
        // 目
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(rx * 0.55, -ry * 0.18, 6, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#0a1018"; ctx.beginPath(); ctx.arc(rx * 0.58, -ry * 0.18, 3.2, 0, TWO_PI); ctx.fill();
        ctx.restore();

        // ネタ魚の場合は小さな寿司バッジを乗せて一目で分かるように！
        if (f.netaId) {
          const icon = GS.SushiArt.getCanvas(f.netaId);
          ctx.drawImage(icon, -24, -24, 48, 48);
        }
        // リーチタグ
        if (isMyReach) {
          ctx.fillStyle = "#ff2e4c";
          ctx.beginPath(); ctx.roundRect(-42, -f.radius - 32, 84, 24, 8); ctx.fill();
          ctx.fillStyle = "#fff8b8"; ctx.font = "900 15px sans-serif"; ctx.textAlign = "center";
          ctx.fillText("リーチ!!", 0, -f.radius - 15);
        } else {
          ctx.fillStyle = "#eef8ff"; ctx.font = "800 15px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(f.name + " +" + (f.val * (f.isGlow ? 2 : 1)), 0, f.radius + 18);
        }
        ctx.restore();
      }

      // 網＆1本釣りキャストエフェクト
      for (let i = 0; i < this.casts.length; i++) {
        const c = this.casts[i];
        const prog = c.age / c.life;
        const alpha = Math.max(0, 1 - prog);
        const r = c.radius * (0.4 + 0.65 * Math.min(1, prog * 3));
        ctx.save(); ctx.globalAlpha = alpha; ctx.translate(c.x, c.y);
        if (c.mode === "net") {
          ctx.fillStyle = "rgba(120, 240, 255, 0.22)";
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TWO_PI); ctx.fill();
          ctx.strokeStyle = c.color; ctx.lineWidth = 4; ctx.stroke();
          // 網目ライン
          ctx.strokeStyle = "rgba(235, 252, 255, 0.72)"; ctx.lineWidth = 2;
          for (let k = 0; k < 10; k++) {
            const a = (k / 10) * TWO_PI;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
          }
          ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TWO_PI); ctx.stroke();
        } else {
          ctx.strokeStyle = c.color; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TWO_PI); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.moveTo(0, -20); ctx.lineTo(0, 20); ctx.stroke();
        }
        ctx.restore();
      }

      // パーティクル＆ポップアップ
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i]; ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TWO_PI); ctx.fill(); ctx.restore();
      }
      for (let i = 0; i < this.popups.length; i++) {
        const t = this.popups[i]; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t.age / t.life);
        ctx.textAlign = "center"; ctx.font = "900 " + t.size + "px sans-serif";
        if (!isUltra) { ctx.lineWidth = 5; ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.strokeText(t.text, t.x, t.y); }
        ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); ctx.restore();
      }
    }
  };
})(window);

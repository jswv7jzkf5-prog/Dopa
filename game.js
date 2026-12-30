/* フィッシュハンター Web — メインループ・ステージ進行・3段階スポーン・捕獲ロジック */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});
  const W = FH.LOGICAL_WIDTH;
  const H = FH.LOGICAL_HEIGHT;
  const TWO_PI = Math.PI * 2;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI要素参照
  const el = {
    medalValue: document.getElementById("medalValue"),
    refillBtn: document.getElementById("refillBtn"),
    stageNameText: document.getElementById("stageNameText"),
    phasePill: document.getElementById("phasePill"),
    stageProgressBar: document.getElementById("stageProgressBar"),
    autoFireBtn: document.getElementById("autoFireBtn"),
    autoFireState: document.getElementById("autoFireState"),
    lockOnBtn: document.getElementById("lockOnBtn"),
    lockOnState: document.getElementById("lockOnState"),
    encyclopediaBtn: document.getElementById("encyclopediaBtn"),
    dexCount: document.getElementById("dexCount"),
    settingsBtn: document.getElementById("settingsBtn"),
    freezeChip: document.getElementById("freezeChip"),
    freezeTimerText: document.getElementById("freezeTimerText"),
    laserReadyChip: document.getElementById("laserReadyChip"),
    laserBtn: document.getElementById("laserBtn"),
    laserBarFill: document.getElementById("laserBarFill"),
    laserPctText: document.getElementById("laserPctText"),
    betMinusBtn: document.getElementById("betMinusBtn"),
    betPlusBtn: document.getElementById("betPlusBtn"),
    betValue: document.getElementById("betValue"),
    muteQuickBtn: document.getElementById("muteQuickBtn"),
    titleOverlay: document.getElementById("titleOverlay"),
    titleMedalText: document.getElementById("titleMedalText"),
    titleDexText: document.getElementById("titleDexText"),
    startBtn: document.getElementById("startBtn"),
    settingsModal: document.getElementById("settingsModal"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    rtpGroup: document.getElementById("rtpGroup"),
    cpuGroup: document.getElementById("cpuGroup"),
    qualityGroup: document.getElementById("qualityGroup"),
    soundGroup: document.getElementById("soundGroup"),
    nextStageNowBtn: document.getElementById("nextStageNowBtn"),
    statBestWin: document.getElementById("statBestWin"),
    statTotalCaught: document.getElementById("statTotalCaught"),
    statVisitedStages: document.getElementById("statVisitedStages"),
    refillInSettingsBtn: document.getElementById("refillInSettingsBtn"),
    resetSaveBtn: document.getElementById("resetSaveBtn"),
    encyclopediaModal: document.getElementById("encyclopediaModal"),
    closeDexBtn: document.getElementById("closeDexBtn"),
    dexTabs: document.getElementById("dexTabs"),
    dexGrid: document.getElementById("dexGrid"),
    dexSummaryText: document.getElementById("dexSummaryText"),
    confirmResetModal: document.getElementById("confirmResetModal"),
    cancelResetBtn: document.getElementById("cancelResetBtn"),
    confirmResetBtn: document.getElementById("confirmResetBtn")
  };

  // ゲーム状態
  let save = null;
  let started = false;
  let pausedModal = false;
  let lastFrameMs = 0;
  let worldTime = 0;
  let fishSeq = 1;

  // ステージ状態
  let stageIndex = 0;
  let prevStage = null;
  let transitionTimer = 99;
  let stageElapsed = 0;
  let stageBanner = null; // { title, sub, timer, dur }
  let alertBanner = null; // { text, timer, dur }
  let signatureBossSpawned = false;
  let pendingStageSwitch = false;
  let preloadedNextIdx = -1;
  let curtainBubbles = [];

  // エンティティ
  let fishes = [];
  let bullets = [];
  let nets = [];
  let coins = [];
  let particles = [];
  let floatingTexts = [];
  let bigWinBadge = null; // { text, mult, timer, dur }
  let lightningArcs = []; // { pts, life, maxLife }
  let shockwaves = []; // { x, y, r, maxR, life, maxLife }
  let laserBeam = null; // { x1, y1, x2, y2, life, maxLife }
  let bgFishList = [];
  let ambientBubbles = [];

  // プレイヤー・砲台・入力
  const playerTurret = { x: W / 2, y: H - 24, angle: -Math.PI / 2, recoil: 0, flash: 0 };
  const cpuTurrets = [
    { x: 165, y: 24, angle: Math.PI / 2, recoil: 0, flash: 0, fireTimer: 0.7, label: "CPU 1" },
    { x: W - 165, y: 24, angle: Math.PI / 2, recoil: 0, flash: 0, fireTimer: 1.1, label: "CPU 2" },
    { x: 118, y: H - 24, angle: -Math.PI / 3, recoil: 0, flash: 0, fireTimer: 1.5, label: "CPU 3" }
  ];

  let pointerX = W / 2;
  let pointerY = H / 2 - 100;
  let pointerDown = false;
  let spaceHeld = false;
  let fireCooldown = 0;
  let lockOnMode = false;
  let lockedFishId = null;
  let spawnTimer = 0;
  let freezeTimer = 0;
  let laserCharge = 0; // 0..100
  let laserArmed = false;
  let shakeMag = 0;
  let activeDexCat = "all";
  let lastHudSync = 0;

  function getBet() {
    return FH.BET_STEPS[save.betIndex] || 5;
  }
  function getRtp() {
    const mode = FH.RTP_MODES[save.settings.rtpMode] || FH.RTP_MODES.normal;
    return mode.rtp;
  }
  function getCurrentStage() {
    return FH.STAGES[stageIndex];
  }

  // DPR上限2.0のキャンバス調整
  function resizeCanvas() {
    const dpr = Math.min(2.0, global.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // クライアント座標→論理1280x720変換
  function toLogicalCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * W;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * H;
    return {
      x: Math.max(0, Math.min(W, x)),
      y: Math.max(0, Math.min(H, y))
    };
  }

  function initAmbientLists() {
    ambientBubbles = [];
    for (let i = 0; i < 42; i++) {
      ambientBubbles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 2 + Math.random() * 6.5,
        vy: 18 + Math.random() * 44,
        wobble: Math.random() * TWO_PI,
        alpha: 0.16 + Math.random() * 0.34
      });
    }
    bgFishList = [];
    for (let i = 0; i < 14; i++) {
      const right = Math.random() < 0.5;
      bgFishList.push({
        x: Math.random() * W,
        y: 80 + Math.random() * (H - 180),
        vx: (right ? 1 : -1) * (20 + Math.random() * 24),
        sz: 10 + Math.random() * 14
      });
    }
  }

  // =========================================================================
  // スポーン＆フォーメーション（3段階フェーズ＋ステージ別出現補正）
  // =========================================================================
  function pickWeightedSpec(category, stage) {
    const pool = FH.FISH_BY_CAT[category];
    if (!pool || pool.length === 0) return FH.FISH_SPECS[0];
    let total = 0;
    const weights = pool.map((s) => {
      const boost = (stage.boosts && stage.boosts[s.id]) ? stage.boosts[s.id] : 1.0;
      const w = s.baseWeight * boost;
      total += w;
      return w;
    });
    let r = Math.random() * total;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  function pickCategory(ratios) {
    const r = Math.random();
    if (r < ratios.small) return "small";
    if (r < ratios.small + ratios.medium) return "medium";
    if (r < ratios.small + ratios.medium + ratios.boss) return "boss";
    return "special";
  }

  function countByCategory(cat) {
    let c = 0;
    for (let i = 0; i < fishes.length; i++) {
      if (!fishes[i].fleeing && fishes[i].spec.category === cat) c++;
    }
    return c;
  }

  function createFishInstance(spec, x, y, vx, vy, waveAmp, waveFreq) {
    return {
      id: fishSeq++,
      spec,
      x,
      y,
      vx,
      vy,
      baseVy: vy,
      waveAmp: waveAmp || 0,
      waveFreq: waveFreq || 1.2,
      phase: Math.random() * TWO_PI,
      age: 0,
      hitFlash: 0,
      hits: 0,
      fleeing: false,
      frozen: freezeTimer > 0
    };
  }

  function spawnOneFish(spec, isBossAlert) {
    const fromLeft = Math.random() < 0.5;
    const margin = Math.max(80, spec.drawW * 0.65);
    const x = fromLeft ? -margin : W + margin;
    const y = 95 + Math.random() * (H - 220);
    const spd = spec.speed[0] + Math.random() * (spec.speed[1] - spec.speed[0]);
    const dir = fromLeft ? 1 : -1;
    const ang = (Math.random() - 0.5) * 0.24;
    const vx = Math.cos(ang) * spd * dir;
    const vy = Math.sin(ang) * spd;
    const waveAmp = spec.swimMode === "seahorse" ? 28 : spec.category === "small" ? 18 : 10;
    fishes.push(createFishInstance(spec, x, y, vx, vy, waveAmp, 1.2 + Math.random() * 1.1));

    if (isBossAlert && spec.category === "boss") {
      alertBanner = { text: "⚠ 大物出現！ " + spec.name + " (" + spec.multLabel + ")", timer: 0, dur: 2.8 };
      if (FH.Audio) FH.Audio.playBossAlert();
    }
  }

  function spawnFormation(stage, allowMedium) {
    const cat = allowMedium && Math.random() < 0.34 ? "medium" : "small";
    const pool = FH.FISH_BY_CAT[cat].filter((s) => s.schoolSize[1] >= (cat === "small" ? 2 : 1));
    const spec = pool.length > 0 ? pickWeightedSpec(cat, stage) : pickWeightedSpec("small", stage);
    const count = cat === "small"
      ? (spec.schoolSize[0] + Math.floor(Math.random() * (spec.schoolSize[1] - spec.schoolSize[0] + 1)))
      : (2 + Math.floor(Math.random() * 2));
    const fromLeft = Math.random() < 0.5;
    const baseY = 125 + Math.random() * (H - 290);
    const spd = (spec.speed[0] + spec.speed[1]) * 0.52;
    const spacing = spec.radius * 2.5 + 14;
    const pattern = Math.random();

    for (let i = 0; i < count; i++) {
      let sx, sy;
      if (pattern < 0.55) {
        // 横一列行進
        sx = fromLeft ? (-70 - i * spacing) : (W + 70 + i * spacing);
        sy = baseY + Math.sin(i * 0.8) * 18;
      } else {
        // 斜めV/ウェーブ隊列
        sx = fromLeft ? (-70 - i * spacing * 0.85) : (W + 70 + i * spacing * 0.85);
        sy = Math.max(95, Math.min(H - 130, baseY + (i - count / 2) * 30));
      }
      fishes.push(createFishInstance(spec, sx, sy, fromLeft ? spd : -spd, 0, 22, 1.5));
    }
  }

  function spawnOpeningRushBurst(stage) {
    // ステージ切替直後に即座に画面が賑わうよう複数隊列を流し込む
    spawnFormation(stage, false);
    spawnFormation(stage, false);
    spawnFormation(stage, true);
    const medSpec = pickWeightedSpec("medium", stage);
    spawnOneFish(medSpec, false);
    spawnOneFish(pickWeightedSpec("medium", stage), false);
    // 画面内にも少し先配置して待ち時間ゼロにする
    for (let i = 0; i < 6; i++) {
      const spec = i < 4 ? pickWeightedSpec("small", stage) : pickWeightedSpec("medium", stage);
      const fromLeft = Math.random() < 0.5;
      const spd = spec.speed[0] + Math.random() * (spec.speed[1] - spec.speed[0]);
      fishes.push(createFishInstance(spec, 140 + Math.random() * (W - 280), 110 + Math.random() * (H - 250), fromLeft ? spd : -spd, 0, 14, 1.3));
    }
  }

  function triggerNextStage(isManual) {
    const oldStage = getCurrentStage();
    stageIndex = (stageIndex + 1) % FH.STAGES.length;
    const nextStage = getCurrentStage();
    FH.Storage.recordStageVisit(nextStage.id);

    prevStage = oldStage;
    transitionTimer = 0;
    stageElapsed = 0;
    signatureBossSpawned = false;
    pendingStageSwitch = false;
    preloadedNextIdx = -1;

    // 既存魚は高速退場（飛行中プレイヤー弾は消さずに引き継ぐ！）
    for (let i = 0; i < fishes.length; i++) {
      const f = fishes[i];
      f.fleeing = true;
      const dir = f.x < W / 2 ? -1 : 1;
      f.vx = dir * Math.max(260, Math.abs(f.vx) * 3.2);
      f.vy *= 0.4;
    }

    // 泡カーテン生成
    curtainBubbles = [];
    const cnt = save.settings.quality === "light" ? 42 : 95;
    for (let i = 0; i < cnt; i++) {
      curtainBubbles.push({
        x: Math.random() * W,
        y: H + Math.random() * 240,
        r: 12 + Math.random() * 26,
        vy: 560 + Math.random() * 440,
        alpha: 0.45 + Math.random() * 0.4
      });
    }

    stageBanner = {
      title: isManual ? "STAGE SWITCH" : "STAGE CHANGE!",
      sub: nextStage.name,
      timer: 0,
      dur: 2.35
    };
    if (FH.Audio) {
      FH.Audio.playStageChange();
      FH.Audio.setStageAmbient(nextStage.ambientType);
    }

    // 次ステージの開幕ラッシュ開始
    spawnOpeningRushBurst(nextStage);
    syncHud();
  }

  // =========================================================================
  // 発射・レーザー・跳弾・捕獲判定
  // =========================================================================
  function getTargetAngleForPlayer() {
    if (lockOnMode && lockedFishId !== null) {
      const target = fishes.find((f) => f.id === lockedFishId);
      if (target) {
        return Math.atan2(target.y - playerTurret.y, target.x - playerTurret.x);
      } else {
        lockedFishId = null;
      }
    }
    const raw = Math.atan2(pointerY - playerTurret.y, pointerX - playerTurret.x);
    return Math.max(-Math.PI + 0.14, Math.min(-0.14, raw));
  }

  function firePlayerBullet() {
    if (!started || pausedModal || FH.Roulette.hasActiveOverlay()) return;
    const bet = getBet();
    if (save.medals < bet) {
      save.settings.autoFire = false;
      syncHud();
      addFloatingText(playerTurret.x, playerTurret.y - 68, "メダル不足！", "#ff8e9e", 16);
      return;
    }

    const pBullets = bullets.filter((b) => b.owner === "player").length;
    if (pBullets >= FH.LIMITS.maxBulletsPlayer) return;

    save.medals -= bet;
    FH.Storage.markDirty();
    addLaserCharge(0.55);

    const ang = getTargetAngleForPlayer();
    playerTurret.angle = ang;
    playerTurret.recoil = 10;
    playerTurret.flash = 1.0;

    const spd = 760;
    const muzzleDist = bet >= 50 ? 64 : bet >= 20 ? 58 : 50;
    bullets.push({
      owner: "player",
      bet,
      x: playerTurret.x + Math.cos(ang) * muzzleDist,
      y: playerTurret.y + Math.sin(ang) * muzzleDist,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      bounces: 0,
      lockTargetId: (lockOnMode && lockedFishId !== null) ? lockedFishId : null
    });

    if (FH.Audio) FH.Audio.playShot(bet);
    syncMedalHud();
  }

  function fireLaserBeam(tx, ty) {
    laserArmed = false;
    laserCharge = 0;
    const ang = Math.atan2(ty - playerTurret.y, tx - playerTurret.x);
    const x1 = playerTurret.x;
    const y1 = playerTurret.y;
    const len = 1520;
    const x2 = x1 + Math.cos(ang) * len;
    const y2 = y1 + Math.sin(ang) * len;
    laserBeam = { x1, y1, x2, y2, life: 0, maxLife: 0.72 };
    shakeMag = 10;
    if (FH.Audio) FH.Audio.playLaser();

    const bet = getBet();
    const rtp = getRtp();
    const captured = [];

    // レーザー直線上の全魚に貫通判定（ボーナスとして3発分の期待力！）
    for (let i = fishes.length - 1; i >= 0; i--) {
      const f = fishes[i];
      const d = pointToSegmentDist(f.x, f.y, x1, y1, x2, y2);
      if (d <= f.spec.radius + 36) {
        f.hitFlash = 0.25;
        spawnNet(f.x, f.y, bet, "player");
        const chance = Math.min(1, (rtp * 3.0) / f.spec.expectedMult);
        if (Math.random() < chance) {
          captured.push(f);
        }
      }
    }
    captured.forEach((f) => captureFish(f, bet, "player", true));
    syncHud();
  }

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function addLaserCharge(amount) {
    if (laserCharge >= 100) return;
    laserCharge = Math.min(100, laserCharge + amount);
  }

  function spawnNet(x, y, bet, owner) {
    if (nets.length >= FH.LIMITS.maxNets) nets.shift();
    const tier = bet >= 50 ? 4 : bet >= 20 ? 3 : bet >= 5 ? 2 : 1;
    nets.push({
      x,
      y,
      radius: 36 + tier * 6,
      owner,
      age: 0,
      life: 0.28
    });
  }

  function spawnCoinShower(x, y, count, targetX, targetY) {
    const maxAllowed = Math.max(0, FH.LIMITS.maxCoins - coins.length);
    const n = Math.min(maxAllowed, count);
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI + Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 210;
      coins.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 140,
        tx: targetX,
        ty: targetY,
        phase: "burst",
        age: 0,
        spin: Math.random() * 8,
        size: 18 + Math.random() * 10
      });
    }
  }

  function spawnBurstParticles(x, y, color, count) {
    const maxAllowed = Math.max(0, FH.LIMITS.maxParticles - particles.length);
    const n = Math.min(maxAllowed, count);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * TWO_PI;
      const spd = 60 + Math.random() * 240;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 4.5,
        color,
        life: 0.4 + Math.random() * 0.45,
        maxLife: 0.85
      });
    }
  }

  function addFloatingText(x, y, text, color, size) {
    if (floatingTexts.length >= FH.LIMITS.maxTexts) floatingTexts.shift();
    floatingTexts.push({ x, y, text, color: color || "#ffe47a", size: size || 20, age: 0, life: 1.05 });
  }

  function awardMedals(amount, fishId, rouletteMult, x, y, coinCount, isBigNonBoss) {
    save.medals += amount;
    FH.Storage.recordCatch(fishId, amount, rouletteMult || 0);
    FH.Storage.markDirty();
    addLaserCharge(Math.min(18, 2.5 + Math.sqrt(amount) * 0.25));
    spawnCoinShower(x, y, coinCount, 120, 32);
    if (isBigNonBoss) {
      bigWinBadge = { text: "BIG WIN! 大漁!!", sub: "+" + amount.toLocaleString(), timer: 0, dur: 1.6 };
      shakeMag = Math.max(shakeMag, 6);
      if (FH.Audio) FH.Audio.playBigWin();
    } else if (FH.Audio) {
      FH.Audio.playCoin(amount >= 50);
    }
    syncMedalHud();
  }

  // 捕獲処理（RTP検証済み確率で通過後に実行）
  function captureFish(fish, bet, owner, fromChain) {
    const idx = fishes.indexOf(fish);
    if (idx === -1) return;
    fishes.splice(idx, 1);

    if (lockedFishId === fish.id) lockedFishId = null;

    const spec = fish.spec;

    // CPU砲台の捕獲：プレイヤーメダル・ルーレットには影響させない
    if (owner !== "player") {
      spawnBurstParticles(fish.x, fish.y, "#9be2ff", 8);
      return;
    }

    // 大物・ボス → ルーレット発動（キュー対応）
    if (spec.category === "boss") {
      spawnBurstParticles(fish.x, fish.y, "#ffe066", 28);
      // ルーレット中はオート連射設定を保持したまま一時停止（誤タップ防止）
      pointerDown = false;
      spaceHeld = false;
      FH.Roulette.enqueue(spec, bet, fish.x, fish.y);
      return;
    }

    // 特殊魚
    if (spec.category === "special") {
      const baseWin = spec.multiplier * bet;
      awardMedals(baseWin, spec.id, 0, fish.x, fish.y, 12, false);
      addFloatingText(fish.x, fish.y - 16, "+" + baseWin.toLocaleString(), "#ffdf78", 24);

      if (spec.id === "bomb_crab") {
        if (FH.Audio) FH.Audio.playBomb();
        shakeMag = 12;
        shockwaves.push({ x: fish.x, y: fish.y, r: 10, maxR: 230, life: 0, maxLife: 0.55 });
        spawnBurstParticles(fish.x, fish.y, "#ff7040", 36);
        addFloatingText(fish.x, fish.y - 44, "BOMB!", "#ff9878", 30);

        if (!fromChain) {
          const targets = fishes
            .filter((f) => Math.hypot(f.x - fish.x, f.y - fish.y) <= 225)
            .slice(0, 7);
          let bossQueued = 0;
          targets.forEach((t) => {
            if (t.spec.category === "boss") {
              if (bossQueued < 1) {
                bossQueued++;
                captureFish(t, bet, "player", true);
              }
            } else {
              captureFish(t, bet, "player", true);
            }
          });
        }
      } else if (spec.id === "thunder_jelly") {
        if (FH.Audio) FH.Audio.playThunder();
        shakeMag = 8;
        spawnBurstParticles(fish.x, fish.y, "#7af6ff", 28);
        addFloatingText(fish.x, fish.y - 44, "THUNDER CHAIN!", "#8cf7ff", 26);

        if (!fromChain) {
          const chain = fishes
            .filter((f) => f.spec.category !== "boss" && f.spec.category !== "special")
            .sort((a, b) => Math.hypot(a.x - fish.x, a.y - fish.y) - Math.hypot(b.x - fish.x, b.y - fish.y))
            .slice(0, 5);
          let prevX = fish.x, prevY = fish.y;
          chain.forEach((t) => {
            lightningArcs.push({
              pts: makeLightningPts(prevX, prevY, t.x, t.y),
              life: 0,
              maxLife: 0.42
            });
            prevX = t.x; prevY = t.y;
            captureFish(t, bet, "player", true);
          });
        }
      } else if (spec.id === "freeze_star") {
        if (FH.Audio) FH.Audio.playFreeze();
        freezeTimer = 5.0;
        fishes.forEach((f) => { f.frozen = true; });
        spawnBurstParticles(fish.x, fish.y, "#b8f6ff", 32);
        addFloatingText(fish.x, fish.y - 44, "FREEZE 5s!", "#b8f9ff", 28);
      }
      return;
    }

    // 通常魚（小・中）
    const win = spec.multiplier * bet;
    const isBig = spec.multiplier >= 20;
    awardMedals(win, spec.id, 0, fish.x, fish.y, Math.min(20, 4 + Math.floor(spec.multiplier * 0.7)), isBig);
    spawnBurstParticles(fish.x, fish.y, isBig ? "#ffe066" : "#9feaff", isBig ? 22 : 10);
    addFloatingText(
      fish.x, fish.y - 10,
      "+" + win.toLocaleString(),
      isBig ? "#ffe675" : "#fff4c0",
      isBig ? 28 : 19
    );
  }

  function makeLightningPts(x1, y1, x2, y2) {
    const pts = [[x1, y1]];
    const segs = 6;
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      pts.push([
        x1 + (x2 - x1) * t + (Math.random() - 0.5) * 32,
        y1 + (y2 - y1) * t + (Math.random() - 0.5) * 32
      ]);
    }
    pts.push([x2, y2]);
    return pts;
  }

  function rollCapture(fish, bet) {
    const rtp = getRtp();
    // 獲得枚数が multiplier * bet であるため、長期RTP = rtp を厳密維持する確率式
    // P(catch) = rtp / E[mult]   （期待還元 = bet * E[mult] * (rtp / E[mult]) = rtp * bet）
    const p = Math.min(1.0, rtp / fish.spec.expectedMult);
    return Math.random() < p;
  }

  // =========================================================================
  // 更新ループ
  // =========================================================================
  function update(dt) {
    worldTime += dt;
    const quality = save.settings.quality;

    // 背景魚・気泡
    for (let i = 0; i < bgFishList.length; i++) {
      const bf = bgFishList[i];
      bf.x += bf.vx * dt;
      if (bf.vx > 0 && bf.x > W + 40) bf.x = -40;
      if (bf.vx < 0 && bf.x < -40) bf.x = W + 40;
    }
    for (let i = 0; i < ambientBubbles.length; i++) {
      const b = ambientBubbles[i];
      b.y -= b.vy * dt;
      b.wobble += dt * 1.4;
      b.x += Math.sin(b.wobble) * 10 * dt;
      if (b.y < -15) {
        b.y = H + 15;
        b.x = Math.random() * W;
      }
    }

    // 砲台反動減衰
    playerTurret.recoil = Math.max(0, playerTurret.recoil - dt * 52);
    playerTurret.flash = Math.max(0, playerTurret.flash - dt * 10);
    cpuTurrets.forEach((t) => {
      t.recoil = Math.max(0, t.recoil - dt * 45);
      t.flash = Math.max(0, t.flash - dt * 9);
    });
    shakeMag = Math.max(0, shakeMag - dt * 26);

    // ルーレット中：メイン進行を一時停止して演出へ集中
    if (FH.Roulette.hasActiveOverlay()) {
      FH.Roulette.update(dt);
      updateCoinsAndTexts(dt);
      return;
    }

    if (!started) return;

    // 凍結タイマー
    if (freezeTimer > 0) {
      freezeTimer = Math.max(0, freezeTimer - dt);
      if (freezeTimer === 0) {
        fishes.forEach((f) => { f.frozen = false; });
      }
    }

    // ステージ経過＆プリロード＆切替
    stageElapsed += dt;
    if (transitionTimer < FH.STAGE_TRANSITION_SEC) {
      transitionTimer = Math.min(FH.STAGE_TRANSITION_SEC, transitionTimer + dt);
    }
    const nextIdx = (stageIndex + 1) % FH.STAGES.length;
    if (stageElapsed >= FH.STAGE_DURATION_SEC - 4 && preloadedNextIdx !== nextIdx) {
      preloadedNextIdx = nextIdx;
      FH.Renderer.getStageBg(FH.STAGES[nextIdx]);
    }
    if (stageElapsed >= FH.STAGE_DURATION_SEC) {
      pendingStageSwitch = true;
    }
    if (pendingStageSwitch && !FH.Roulette.isActive()) {
      triggerNextStage(false);
    }

    // バナー更新
    if (stageBanner) {
      stageBanner.timer += dt;
      if (stageBanner.timer >= stageBanner.dur) stageBanner = null;
    }
    if (alertBanner) {
      alertBanner.timer += dt;
      if (alertBanner.timer >= alertBanner.dur) alertBanner = null;
    }
    if (bigWinBadge) {
      bigWinBadge.timer += dt;
      if (bigWinBadge.timer >= bigWinBadge.dur) bigWinBadge = null;
    }

    // 泡カーテン
    for (let i = curtainBubbles.length - 1; i >= 0; i--) {
      const cb = curtainBubbles[i];
      cb.y -= cb.vy * dt;
      if (cb.y < -40) curtainBubbles.splice(i, 1);
    }

    // スポーン制御（3段階フェーズ）
    const stage = getCurrentStage();
    const phaseInfo = FH.getPhaseParams(stageElapsed, quality);
    const activeCount = fishes.filter((f) => !f.fleeing).length;

    // 移行期にステージ看板ボスを1体確定登場させやすくする
    if (phaseInfo.phase.id === "transition" && !signatureBossSpawned && stageElapsed > 18) {
      signatureBossSpawned = true;
      const sigSpec = FH.FISH_MAP[stage.signatureBoss];
      if (sigSpec && countByCategory("boss") < FH.LIMITS.maxBossesOnScreen) {
        spawnOneFish(sigSpec, true);
      }
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0 && activeCount < phaseInfo.targetFish) {
      const baseInterval = quality === "light" ? 1.15 : 0.85;
      spawnTimer = baseInterval * phaseInfo.spawnIntervalScale;

      if (Math.random() < phaseInfo.formationChance && activeCount < phaseInfo.targetFish - 3) {
        spawnFormation(stage, phaseInfo.phase.id === "rush");
      } else {
        let cat = pickCategory(phaseInfo.ratios);
        if (cat === "boss" && countByCategory("boss") >= FH.LIMITS.maxBossesOnScreen) cat = "medium";
        if (cat === "special" && countByCategory("special") >= FH.LIMITS.maxSpecialsOnScreen) cat = "small";
        const spec = pickWeightedSpec(cat, stage);
        spawnOneFish(spec, cat === "boss");
      }
    }

    // 魚移動
    for (let i = fishes.length - 1; i >= 0; i--) {
      const f = fishes[i];
      f.age += dt;
      if (f.hitFlash > 0) f.hitFlash = Math.max(0, f.hitFlash - dt);

      if (!f.frozen || f.fleeing) {
        f.phase += dt * (f.spec.category === "small" ? 5.2 : 3.2);
        f.x += f.vx * dt;
        const waveY = f.fleeing ? 0 : Math.cos(f.age * f.waveFreq) * f.waveAmp;
        f.y += (f.vy + waveY) * dt;
        if (!f.fleeing) {
          if (f.y < 76) f.vy = Math.abs(f.vy);
          if (f.y > H - 108) f.vy = -Math.abs(f.vy);
        }
      }

      const margin = f.spec.drawW + 120;
      if (f.x < -margin || f.x > W + margin || f.y < -160 || f.y > H + 160) {
        if (lockedFishId === f.id) lockedFishId = null;
        fishes.splice(i, 1);
      }
    }

    // プレイヤー照準 & 連射
    playerTurret.angle = getTargetAngleForPlayer();
    fireCooldown = Math.max(0, fireCooldown - dt);
    if (!pausedModal && !laserArmed && (pointerDown || spaceHeld || save.settings.autoFire) && fireCooldown <= 0) {
      firePlayerBullet();
      fireCooldown = 0.165;
    }

    // CPU砲台（雰囲気演出）
    const cpuCount = save.settings.cpuCount;
    for (let i = 0; i < cpuCount; i++) {
      const ct = cpuTurrets[i];
      if (!ct) continue;
      ct.fireTimer -= dt;
      if (ct.fireTimer <= 0 && fishes.length > 0 && bullets.filter((b) => b.owner === "cpu").length < FH.LIMITS.maxBulletsCpu) {
        ct.fireTimer = 0.85 + Math.random() * 0.9;
        const target = fishes[Math.floor(Math.random() * fishes.length)];
        const ang = Math.atan2(target.y - ct.y, target.x - ct.x);
        ct.angle = ang;
        ct.recoil = 7;
        ct.flash = 0.8;
        bullets.push({
          owner: "cpu",
          bet: 1,
          x: ct.x + Math.cos(ang) * 40,
          y: ct.y + Math.sin(ang) * 40,
          vx: Math.cos(ang) * 640,
          vy: Math.sin(ang) * 640,
          bounces: 0,
          lockTargetId: null
        });
      }
    }

    // 弾移動・4辺反射・命中判定
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      let bounced = false;
      if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx); bounced = true; }
      else if (b.x > W - 8) { b.x = W - 8; b.vx = -Math.abs(b.vx); bounced = true; }
      if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); bounced = true; }
      else if (b.y > H - 8) { b.y = H - 8; b.vy = -Math.abs(b.vy); bounced = true; }
      if (bounced) b.bounces++;

      if (b.bounces > FH.LIMITS.maxBulletBounces) {
        bullets.splice(i, 1);
        continue;
      }

      // 命中チェック（ロックオン中は他魚をすり抜け対象優先）
      let hitFish = null;
      const lockAlive = b.lockTargetId ? fishes.find((f) => f.id === b.lockTargetId) : null;
      if (b.lockTargetId && lockAlive) {
        if (Math.hypot(lockAlive.x - b.x, lockAlive.y - b.y) <= lockAlive.spec.radius + 10) {
          hitFish = lockAlive;
        }
      } else {
        for (let j = fishes.length - 1; j >= 0; j--) {
          const f = fishes[j];
          if (Math.hypot(f.x - b.x, f.y - b.y) <= f.spec.radius + 9) {
            hitFish = f;
            break;
          }
        }
      }

      if (hitFish) {
        bullets.splice(i, 1);
        spawnNet(b.x, b.y, b.bet, b.owner);
        hitFish.hitFlash = 0.14;
        hitFish.hits++;
        if (b.owner === "player" && FH.Audio) FH.Audio.playNetHit();

        const caught = b.owner === "player"
          ? rollCapture(hitFish, b.bet)
          : Math.random() < (0.65 / hitFish.spec.expectedMult);

        if (caught) {
          captureFish(hitFish, b.bet, b.owner, false);
        }
      }
    }

    // 網・エフェクト更新
    for (let i = nets.length - 1; i >= 0; i--) {
      nets[i].age += dt;
      if (nets[i].age >= nets[i].life) nets.splice(i, 1);
    }
    for (let i = lightningArcs.length - 1; i >= 0; i--) {
      lightningArcs[i].life += dt;
      if (lightningArcs[i].life >= lightningArcs[i].maxLife) lightningArcs.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life += dt;
      s.r = s.maxR * (s.life / s.maxLife);
      if (s.life >= s.maxLife) shockwaves.splice(i, 1);
    }
    if (laserBeam) {
      laserBeam.life += dt;
      if (laserBeam.life >= laserBeam.maxLife) laserBeam = null;
    }

    updateCoinsAndTexts(dt);

    // 定期HUD更新 & セーブフラッシュ
    if (worldTime - lastHudSync > 0.2) {
      lastHudSync = worldTime;
      syncHudLight();
      FH.Storage.flush(false);
    }
  }

  function updateCoinsAndTexts(dt) {
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      c.age += dt;
      c.spin += dt * 16;
      if (c.phase === "burst") {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 420 * dt;
        if (c.age >= 0.42) c.phase = "collect";
      } else {
        const dx = c.tx - c.x;
        const dy = c.ty - c.y;
        const d = Math.hypot(dx, dy);
        if (d < 26 || c.age > 1.8) {
          coins.splice(i, 1);
          continue;
        }
        const spd = 760;
        c.x += (dx / d) * spd * dt;
        c.y += (dy / d) * spd * dt;
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const t = floatingTexts[i];
      t.age += dt;
      t.y -= 36 * dt;
      if (t.age >= t.life) floatingTexts.splice(i, 1);
    }
  }

  // =========================================================================
  // 描画ループ
  // =========================================================================
  function render() {
    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
    }

    const stage = getCurrentStage();
    const transProg = transitionTimer / FH.STAGE_TRANSITION_SEC;

    FH.Renderer.drawStageBackground(
      ctx, W, H, stage, prevStage, transProg, worldTime,
      save.settings.quality, bgFishList, ambientBubbles
    );

    // 氷結全体オーバーレイ
    if (freezeTimer > 0) {
      ctx.fillStyle = "rgba(120, 232, 255, 0.14)";
      ctx.fillRect(0, 0, W, H);
    }

    // 魚描画（サイズ順ソートで自然な重なり）
    for (let i = 0; i < fishes.length; i++) {
      FH.Renderer.drawFish(ctx, fishes[i], save.settings.quality, worldTime);
    }

    // ロックオンターゲットマーカー
    if (lockOnMode && lockedFishId !== null) {
      const lf = fishes.find((f) => f.id === lockedFishId);
      if (lf) {
        ctx.save();
        ctx.translate(lf.x, lf.y);
        ctx.rotate(worldTime * 2.2);
        const r = lf.spec.radius + 10;
        ctx.strokeStyle = "#ffaa33";
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 8]);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TWO_PI); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(-r - 8, 0); ctx.lineTo(-r + 8, 0);
        ctx.moveTo(r - 8, 0); ctx.lineTo(r + 8, 0);
        ctx.moveTo(0, -r - 8); ctx.lineTo(0, -r + 8);
        ctx.moveTo(0, r - 8); ctx.lineTo(0, r + 8);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 網・弾
    for (let i = 0; i < nets.length; i++) FH.Renderer.drawNet(ctx, nets[i]);
    for (let i = 0; i < bullets.length; i++) FH.Renderer.drawBullet(ctx, bullets[i]);

    // レーザービーム
    if (laserBeam) {
      const alpha = 1 - laserBeam.life / laserBeam.maxLife;
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(255, 85, 225, " + (alpha * 0.55).toFixed(3) + ")";
      ctx.lineWidth = 56 * alpha + 14;
      ctx.beginPath(); ctx.moveTo(laserBeam.x1, laserBeam.y1); ctx.lineTo(laserBeam.x2, laserBeam.y2); ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, " + alpha.toFixed(3) + ")";
      ctx.lineWidth = 22 * alpha + 6;
      ctx.beginPath(); ctx.moveTo(laserBeam.x1, laserBeam.y1); ctx.lineTo(laserBeam.x2, laserBeam.y2); ctx.stroke();
      ctx.restore();
    }

    // 爆発衝撃波
    shockwaves.forEach((s) => {
      const a = 1 - s.life / s.maxLife;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 165, 70, " + a.toFixed(3) + ")";
      ctx.lineWidth = 10 * a + 2;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TWO_PI); ctx.stroke();
      ctx.restore();
    });

    // 電撃連鎖アーク
    lightningArcs.forEach((arc) => {
      const a = 1 - arc.life / arc.maxLife;
      ctx.save();
      ctx.strokeStyle = "rgba(130, 248, 255, " + a.toFixed(3) + ")";
      ctx.lineWidth = 5;
      ctx.shadowColor = "#42e8ff"; ctx.shadowBlur = 12;
      ctx.beginPath();
      arc.pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
      });
      ctx.stroke();
      ctx.restore();
    });

    // 粒子・コイン・テキスト
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TWO_PI); ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < coins.length; i++) FH.Renderer.drawCoin(ctx, coins[i]);
    for (let i = 0; i < floatingTexts.length; i++) {
      const t = floatingTexts[i];
      const a = 1 - t.age / t.life;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.textAlign = "center";
      ctx.font = "900 " + t.size + "px sans-serif";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(0,0,0,0.75)";
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }

    // 砲台（CPU→プレイヤー）
    for (let i = 0; i < save.settings.cpuCount; i++) {
      if (cpuTurrets[i]) FH.Renderer.drawTurret(ctx, cpuTurrets[i], 1, false);
    }
    FH.Renderer.drawTurret(ctx, playerTurret, getBet(), true);

    // 泡カーテン（ステージ切替）
    if (curtainBubbles.length > 0) {
      const bub = FH.Renderer.caches.bubble;
      for (let i = 0; i < curtainBubbles.length; i++) {
        const cb = curtainBubbles[i];
        ctx.save();
        ctx.globalAlpha = cb.alpha;
        ctx.drawImage(bub, cb.x - cb.r, cb.y - cb.r, cb.r * 2, cb.r * 2);
        ctx.restore();
      }
    }

    // BIG WIN 回転エンブレム（20〜30x）
    if (bigWinBadge) {
      const p = bigWinBadge.timer / bigWinBadge.dur;
      const a = p > 0.8 ? (1 - p) / 0.2 : Math.min(1, p * 5);
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.translate(W / 2, H / 2 - 40);
      ctx.save();
      ctx.rotate(worldTime * 3);
      ctx.strokeStyle = "rgba(255, 224, 90, 0.85)";
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.arc(0, 0, 86, 0, TWO_PI); ctx.stroke();
      ctx.restore();
      ctx.textAlign = "center";
      ctx.font = "900 30px sans-serif";
      ctx.lineWidth = 5; ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.strokeText(bigWinBadge.text, 0, -8);
      ctx.fillStyle = "#ffe875"; ctx.fillText(bigWinBadge.text, 0, -8);
      ctx.font = "900 36px sans-serif";
      ctx.strokeText(bigWinBadge.sub, 0, 32);
      ctx.fillStyle = "#fff"; ctx.fillText(bigWinBadge.sub, 0, 32);
      ctx.restore();
    }

    // ステージ切替カットイン
    if (stageBanner) {
      const p = stageBanner.timer / stageBanner.dur;
      const a = p < 0.15 ? p / 0.15 : p > 0.8 ? (1 - p) / 0.2 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = "rgba(2, 14, 30, 0.72)";
      ctx.fillRect(0, H / 2 - 64, W, 128);
      ctx.fillStyle = "rgba(110, 232, 255, 0.7)";
      ctx.fillRect(0, H / 2 - 64, W, 3);
      ctx.fillRect(0, H / 2 + 61, W, 3);
      ctx.textAlign = "center";
      ctx.font = "900 22px sans-serif";
      ctx.fillStyle = "#7cf2ff";
      ctx.fillText(stageBanner.title, W / 2, H / 2 - 18);
      ctx.font = "900 42px sans-serif";
      ctx.fillStyle = "#ffe680";
      ctx.fillText(stageBanner.sub, W / 2, H / 2 + 30);
      ctx.restore();
    }

    // 大物出現警告バナー
    if (alertBanner) {
      const p = alertBanner.timer / alertBanner.dur;
      const a = p < 0.15 ? p / 0.15 : p > 0.8 ? (1 - p) / 0.2 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = "rgba(140, 22, 34, 0.78)";
      ctx.fillRect(W / 2 - 280, 92, 560, 42);
      ctx.strokeStyle = "#ffd666"; ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 280, 92, 560, 42);
      ctx.textAlign = "center";
      ctx.font = "900 20px sans-serif";
      ctx.fillStyle = "#fff3c2";
      ctx.fillText(alertBanner.text, W / 2, 120);
      ctx.restore();
    }

    // ルーレットオーバーレイ（最前面）
    if (FH.Roulette.hasActiveOverlay()) {
      FH.Roulette.render(ctx, W, H);
    }

    ctx.restore();
  }

  function loop(nowMs) {
    if (!lastFrameMs) lastFrameMs = nowMs;
    const dt = Math.min(0.05, Math.max(0, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;
    update(dt);
    render();
    global.requestAnimationFrame(loop);
  }

  // =========================================================================
  // UI同期・図鑑・設定
  // =========================================================================
  function syncMedalHud() {
    el.medalValue.textContent = save.medals.toLocaleString();
    el.refillBtn.classList.toggle("hidden", save.medals >= FH.REFILL_THRESHOLD);
  }

  function syncHudLight() {
    const stage = getCurrentStage();
    const phase = FH.getPhaseParams(stageElapsed, save.settings.quality).phase;
    el.stageNameText.textContent = stage.name;
    el.phasePill.textContent = phase.label;
    el.phasePill.className = "phase-pill " + phase.cssClass;
    const pct = Math.min(100, (stageElapsed / FH.STAGE_DURATION_SEC) * 100);
    el.stageProgressBar.style.width = pct.toFixed(1) + "%";

    const lp = Math.floor(laserCharge);
    el.laserBarFill.style.width = lp + "%";
    el.laserPctText.textContent = lp >= 100 ? "READY!" : lp + "%";
    el.laserBtn.disabled = lp < 100;
    el.laserBtn.classList.toggle("ready", lp >= 100);
    el.laserReadyChip.classList.toggle("hidden", !laserArmed);

    if (freezeTimer > 0) {
      el.freezeChip.classList.remove("hidden");
      el.freezeTimerText.textContent = freezeTimer.toFixed(1) + "s";
    } else {
      el.freezeChip.classList.add("hidden");
    }
  }

  function syncHud() {
    syncMedalHud();
    el.betValue.textContent = getBet();
    el.autoFireBtn.classList.toggle("active", !!save.settings.autoFire);
    el.autoFireBtn.setAttribute("aria-pressed", String(!!save.settings.autoFire));
    el.autoFireState.textContent = save.settings.autoFire ? "ON" : "OFF";

    el.lockOnBtn.classList.toggle("active-lock", lockOnMode);
    el.lockOnBtn.setAttribute("aria-pressed", String(lockOnMode));
    el.lockOnState.textContent = lockOnMode ? "ON" : "OFF";

    el.dexCount.textContent = FH.Storage.getDiscoveredCount() + "/" + FH.FISH_SPECS.length;
    el.muteQuickBtn.textContent = save.settings.muted ? "🔇 OFF" : "🔊 ON";
    el.muteQuickBtn.setAttribute("aria-pressed", String(save.settings.muted));
    syncHudLight();
  }

  function syncSettingsUI() {
    el.rtpGroup.querySelectorAll("button").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.rtp === save.settings.rtpMode);
    });
    el.cpuGroup.querySelectorAll("button").forEach((btn) => {
      btn.classList.toggle("selected", Number(btn.dataset.cpu) === save.settings.cpuCount);
    });
    el.qualityGroup.querySelectorAll("button").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.quality === save.settings.quality);
    });
    el.soundGroup.querySelectorAll("button").forEach((btn) => {
      btn.classList.toggle("selected", (btn.dataset.muted === "true") === save.settings.muted);
    });
    el.statBestWin.textContent = save.bestSingleWin.toLocaleString();
    el.statTotalCaught.textContent = save.totalCaught.toLocaleString();
    el.statVisitedStages.textContent = save.visitedStages.length + " / " + FH.STAGES.length;
  }

  function renderDex() {
    const disc = FH.Storage.getDiscoveredCount();
    el.dexSummaryText.textContent = "発見 " + disc + " / " + FH.FISH_SPECS.length + " ・ 総捕獲 " + save.totalCaught.toLocaleString();
    el.dexGrid.innerHTML = "";
    const list = FH.FISH_SPECS.filter((s) => activeDexCat === "all" || s.category === activeDexCat);

    list.forEach((spec) => {
      const entry = save.dex[spec.id] || { discovered: false, caught: 0, bestRouletteMult: 0 };
      const card = document.createElement("div");
      card.className = "dex-card" +
        (spec.category === "boss" ? " boss-card" : spec.category === "special" ? " special-card" : "") +
        (entry.discovered ? "" : " undiscovered");

      const thumbUrl = FH.Renderer.getThumbnailDataURL(spec.id);
      const multStr = spec.category === "boss" ? spec.multLabel : spec.multLabel;
      const bestLine = spec.category === "boss"
        ? "最高ﾙｰﾚｯﾄ: <strong>" + (entry.bestRouletteMult ? "x" + entry.bestRouletteMult : "-") + "</strong><br/>"
        : "";
      const nameTxt = entry.discovered ? spec.name : "？？？";

      card.innerHTML =
        '<div class="dex-thumb-wrap"><img class="dex-thumb" src="' + thumbUrl + '" alt="' + nameTxt + '" /></div>' +
        '<div class="dex-name-row"><span class="dex-name">' + nameTxt + '</span><span class="dex-mult">' + multStr + '</span></div>' +
        '<div class="dex-meta">捕獲: <strong>' + entry.caught + '</strong> 回<br/>' +
        bestLine +
        '主な海域: ' + spec.favoredStages.join("・") + '</div>';
      el.dexGrid.appendChild(card);
    });
  }

  function changeBet(delta) {
    const next = Math.max(0, Math.min(FH.BET_STEPS.length - 1, save.betIndex + delta));
    if (next !== save.betIndex) {
      save.betIndex = next;
      FH.Storage.markDirty();
      FH.Storage.flush(true);
      syncHud();
    }
  }

  function toggleMute() {
    save.settings.muted = !save.settings.muted;
    FH.Audio.setMuted(save.settings.muted);
    FH.Storage.markDirty();
    FH.Storage.flush(true);
    syncHud();
    syncSettingsUI();
  }

  function grantRefill() {
    save.medals += FH.REFILL_AMOUNT;
    FH.Storage.markDirty();
    FH.Storage.flush(true);
    addFloatingText(W / 2, H / 2, "+" + FH.REFILL_AMOUNT + " 無料補充!", "#7effbe", 26);
    if (FH.Audio) FH.Audio.playCoin(true);
    syncHud();
  }

  function bindEvents() {
    global.addEventListener("resize", resizeCanvas);

    // スタート＆音声アンロック
    el.startBtn.addEventListener("click", () => {
      FH.Audio.unlock(getCurrentStage().ambientType);
      FH.Audio.setMuted(save.settings.muted);
      el.titleOverlay.classList.add("hidden");
      started = true;
      stageElapsed = 0;
      stageBanner = { title: "START!", sub: getCurrentStage().name, timer: 0, dur: 1.9 };
      if (FH.Audio) FH.Audio.playStageChange();
      spawnOpeningRushBurst(getCurrentStage());
      syncHud();
    });

    // ポインタ操作（マウス・タッチ統一）
    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (!started) return;
      FH.Audio.unlock(getCurrentStage().ambientType);

      if (FH.Roulette.hasActiveOverlay()) {
        FH.Roulette.trySkip();
        return;
      }

      const pt = toLogicalCoords(e.clientX, e.clientY);
      pointerX = pt.x;
      pointerY = pt.y;

      if (laserArmed) {
        fireLaserBeam(pt.x, pt.y);
        return;
      }

      if (lockOnMode) {
        let best = null, bestD = 9999;
        for (let i = 0; i < fishes.length; i++) {
          const f = fishes[i];
          const d = Math.hypot(f.x - pt.x, f.y - pt.y);
          if (d <= f.spec.radius + 18 && d < bestD) {
            best = f; bestD = d;
          }
        }
        if (best) {
          lockedFishId = best.id;
          addFloatingText(best.x, best.y - best.spec.radius - 8, "LOCK!", "#ffbe5c", 16);
        }
      }

      pointerDown = true;
      if (fireCooldown <= 0) {
        firePlayerBullet();
        fireCooldown = 0.165;
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      const pt = toLogicalCoords(e.clientX, e.clientY);
      pointerX = pt.x;
      pointerY = pt.y;
    });
    const endPtr = () => { pointerDown = false; };
    canvas.addEventListener("pointerup", endPtr);
    canvas.addEventListener("pointercancel", endPtr);
    canvas.addEventListener("pointerleave", endPtr);

    // HUDボタン
    el.betMinusBtn.addEventListener("click", () => changeBet(-1));
    el.betPlusBtn.addEventListener("click", () => changeBet(1));
    el.refillBtn.addEventListener("click", grantRefill);
    el.refillInSettingsBtn.addEventListener("click", grantRefill);
    el.muteQuickBtn.addEventListener("click", toggleMute);

    el.autoFireBtn.addEventListener("click", () => {
      save.settings.autoFire = !save.settings.autoFire;
      FH.Storage.markDirty();
      syncHud();
    });
    el.lockOnBtn.addEventListener("click", () => {
      lockOnMode = !lockOnMode;
      if (!lockOnMode) lockedFishId = null;
      syncHud();
    });
    el.laserBtn.addEventListener("click", () => {
      if (laserCharge >= 100 && !FH.Roulette.hasActiveOverlay()) {
        laserArmed = !laserArmed;
        syncHud();
      }
    });

    // モーダル制御
    el.settingsBtn.addEventListener("click", () => {
      pausedModal = true;
      syncSettingsUI();
      el.settingsModal.classList.remove("hidden");
    });
    el.closeSettingsBtn.addEventListener("click", () => {
      pausedModal = false;
      el.settingsModal.classList.add("hidden");
    });
    el.encyclopediaBtn.addEventListener("click", () => {
      pausedModal = true;
      renderDex();
      el.encyclopediaModal.classList.remove("hidden");
    });
    el.closeDexBtn.addEventListener("click", () => {
      pausedModal = false;
      el.encyclopediaModal.classList.add("hidden");
    });

    // 設定ボタン群
    el.rtpGroup.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-rtp]");
      if (!btn) return;
      save.settings.rtpMode = btn.dataset.rtp;
      FH.Storage.markDirty(); FH.Storage.flush(true);
      syncSettingsUI();
    });
    el.cpuGroup.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-cpu]");
      if (!btn) return;
      save.settings.cpuCount = Number(btn.dataset.cpu);
      FH.Storage.markDirty(); FH.Storage.flush(true);
      syncSettingsUI();
    });
    el.qualityGroup.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-quality]");
      if (!btn) return;
      save.settings.quality = btn.dataset.quality;
      FH.Storage.markDirty(); FH.Storage.flush(true);
      syncSettingsUI();
    });
    el.soundGroup.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-muted]");
      if (!btn) return;
      save.settings.muted = btn.dataset.muted === "true";
      FH.Audio.setMuted(save.settings.muted);
      FH.Storage.markDirty(); FH.Storage.flush(true);
      syncSettingsUI(); syncHud();
    });
    el.nextStageNowBtn.addEventListener("click", () => {
      el.settingsModal.classList.add("hidden");
      pausedModal = false;
      if (started && !FH.Roulette.isActive()) {
        triggerNextStage(true);
      } else if (started) {
        pendingStageSwitch = true;
      }
    });

    // 初期化確認
    el.resetSaveBtn.addEventListener("click", () => {
      el.confirmResetModal.classList.remove("hidden");
    });
    el.cancelResetBtn.addEventListener("click", () => {
      el.confirmResetModal.classList.add("hidden");
    });
    el.confirmResetBtn.addEventListener("click", () => {
      save = FH.Storage.reset();
      FH.Audio.setMuted(save.settings.muted);
      el.confirmResetModal.classList.add("hidden");
      syncSettingsUI();
      syncHud();
      renderDex();
    });

    // 図鑑タブ
    el.dexTabs.addEventListener("click", (e) => {
      const tab = e.target.closest("button[data-cat]");
      if (!tab) return;
      activeDexCat = tab.dataset.cat;
      el.dexTabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === tab));
      renderDex();
    });

    // PCショートカット
    global.addEventListener("keydown", (e) => {
      if (e.repeat && e.code === "Space") return;
      if (e.code === "Space") {
        e.preventDefault();
        if (FH.Roulette.hasActiveOverlay()) {
          FH.Roulette.trySkip();
          return;
        }
        spaceHeld = true;
      } else if (e.code === "ArrowLeft" || e.code === "KeyQ") {
        changeBet(-1);
      } else if (e.code === "ArrowRight" || e.code === "KeyE") {
        changeBet(1);
      } else if (e.code === "KeyL") {
        lockOnMode = !lockOnMode;
        if (!lockOnMode) lockedFishId = null;
        syncHud();
      }
    });
    global.addEventListener("keyup", (e) => {
      if (e.code === "Space") spaceHeld = false;
    });

    global.addEventListener("beforeunload", () => FH.Storage.flush(true));
  }

  function bootstrap() {
    save = FH.Storage.load();
    FH.Audio.setMuted(save.settings.muted);
    resizeCanvas();
    FH.Renderer.init();
    FH.Renderer.getStageBg(FH.STAGES[0]);
    initAmbientLists();

    FH.Roulette.init({
      onReward(activeObj) {
        awardMedals(
          activeObj.rewardMedals,
          activeObj.spec.id,
          activeObj.winnerSector.value,
          W / 2, H / 2,
          activeObj.isTop2 ? 42 : 24,
          false
        );
        shakeMag = activeObj.isTop2 ? 12 : 7;
      },
      onComplete() {
        syncHud();
      }
    });

    el.titleMedalText.textContent = save.medals.toLocaleString();
    el.titleDexText.textContent = FH.Storage.getDiscoveredCount() + " / " + FH.FISH_SPECS.length;
    syncHud();
    bindEvents();
    global.requestAnimationFrame(loop);
  }

  bootstrap();
})(window);

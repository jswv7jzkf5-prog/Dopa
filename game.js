/* フィッシュハンター Web DX — 案A大網・縦横無尽AI・ドーパミン演出・10000%6段レーザー・確率表示 */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});
  const W = FH.LOGICAL_WIDTH;
  const H = FH.LOGICAL_HEIGHT;
  const TWO_PI = Math.PI * 2;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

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
    feverChip: document.getElementById("feverChip"),
    feverTimerText: document.getElementById("feverTimerText"),
    comboChip: document.getElementById("comboChip"),
    comboCountText: document.getElementById("comboCountText"),
    freezeChip: document.getElementById("freezeChip"),
    freezeTimerText: document.getElementById("freezeTimerText"),
    laserReadyChip: document.getElementById("laserReadyChip"),
    laserBtn: document.getElementById("laserBtn"),
    laserTierTag: document.getElementById("laserTierTag"),
    laserBarFill: document.getElementById("laserBarFill"),
    laserHintText: document.getElementById("laserHintText"),
    laserPctText: document.getElementById("laserPctText"),
    laserModeBtn: document.getElementById("laserModeBtn"),
    laserModeText: document.getElementById("laserModeText"),
    betMinusBtn: document.getElementById("betMinusBtn"),
    betPlusBtn: document.getElementById("betPlusBtn"),
    betValue: document.getElementById("betValue"),
    netSizeText: document.getElementById("netSizeText"),
    muteQuickBtn: document.getElementById("muteQuickBtn"),
    titleOverlay: document.getElementById("titleOverlay"),
    titleMedalText: document.getElementById("titleMedalText"),
    titleDexText: document.getElementById("titleDexText"),
    startBtn: document.getElementById("startBtn"),
    settingsModal: document.getElementById("settingsModal"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    rtpGroup: document.getElementById("rtpGroup"),
    probGroup: document.getElementById("probGroup"),
    cpuGroup: document.getElementById("cpuGroup"),
    qualityGroup: document.getElementById("qualityGroup"),
    soundGroup: document.getElementById("soundGroup"),
    nextStageNowBtn: document.getElementById("nextStageNowBtn"),
    statBestWin: document.getElementById("statBestWin"),
    statTotalCaught: document.getElementById("statTotalCaught"),
    statMaxCombo: document.getElementById("statMaxCombo"),
    statVisitedStages: document.getElementById("statVisitedStages"),
    statDexProgress: document.getElementById("statDexProgress"),
    statLaserCharge: document.getElementById("statLaserCharge"),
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
  let stageBanner = null;
  let alertBanner = null;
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
  let bigWinBadge = null;
  let multiCatchBadge = null;
  let lightningArcs = [];
  let shockwaves = [];
  let blackholes = [];
  let confettiFX = [];
  let laserBeam = null;
  let pendingBossRoulettes = [];
  let pendingBurstPops = [];
  let bgFishList = [];
  let ambientBubbles = [];

  // ドーパミン＆進行
  let hitstopTimer = 0;
  let screenFlashAlpha = 0;
  let comboCount = 0;
  let comboTimer = 0;
  let feverTimer = 0;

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
  let laserArmed = false;
  let shakeMag = 0;
  let activeDexCat = "all";
  let lastHudSync = 0;

  function getBet() { return FH.BET_STEPS[save.betIndex] || 5; }
  function getRtp() { return (FH.RTP_MODES[save.settings.rtpMode] || FH.RTP_MODES.normal).rtp; }
  function getCurrentStage() { return FH.STAGES[stageIndex]; }
  function getLaserCharge() { return save.laserCharge || 0; }
  function getLaserSpendAmount() {
    const ch = getLaserCharge();
    if (ch < FH.LASER_MIN_FIRE) return 0;
    return save.settings.laserMode === "single" ? FH.LASER_MIN_FIRE : Math.floor(ch);
  }

  function resizeCanvas() {
    const dpr = Math.min(2.0, global.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function toLogicalCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(W, ((clientX - rect.left) / Math.max(1, rect.width)) * W)),
      y: Math.max(0, Math.min(H, ((clientY - rect.top) / Math.max(1, rect.height)) * H))
    };
  }

  function initAmbientLists() {
    ambientBubbles = [];
    for (let i = 0; i < 42; i++) {
      ambientBubbles.push({
        x: Math.random() * W, y: Math.random() * H, r: 2 + Math.random() * 6.5,
        vy: 18 + Math.random() * 44, wobble: Math.random() * TWO_PI, alpha: 0.16 + Math.random() * 0.34
      });
    }
    bgFishList = [];
    for (let i = 0; i < 14; i++) {
      const right = Math.random() < 0.5;
      bgFishList.push({ x: Math.random() * W, y: 90 + Math.random() * (H - 200), vx: (right ? 1 : -1) * (20 + Math.random() * 24), sz: 10 + Math.random() * 14 });
    }
  }

  // 確率文字列フォーマット＆確率帯カラー
  function formatProb(p) {
    const pct = p * 100;
    if (pct >= 99.95) return "100%";
    if (pct < 10) return pct.toFixed(1) + "%";
    return Math.round(pct) + "%";
  }

  function getProbColor(p) {
    const pct = p * 100;
    if (pct >= 85) return "#ff6e88"; // 赤金・激アツ
    if (pct >= 60) return "#ffaa3d"; // オレンジ・チャンス
    if (pct >= 30) return "#ffe65c"; // 黄色
    if (pct >= 10) return "#70f5cc"; // 水色〜ミント
    return "#d6efff";                // 白〜淡青
  }

  function shouldShowProbPopup(spec) {
    const mode = save.settings.probDisplay || "all";
    if (mode === "off") return false;
    if (mode === "midboss") return spec.category !== "small";
    return true;
  }

  // =========================================================================
  // 縦横無尽の回遊AI（全方向出現・ウェイポイントUターン・曲線群れ・急加速・逃避）
  // =========================================================================
  function pickWaypoint() {
    return {
      x: 110 + Math.random() * (W - 220),
      y: 104 + Math.random() * (H - 224)
    };
  }

  function pickExitPoint(curX, curY) {
    const edges = [
      { x: -240, y: 120 + Math.random() * (H - 240) },
      { x: W + 240, y: 120 + Math.random() * (H - 240) },
      { x: 160 + Math.random() * (W - 320), y: -160 },
      { x: 160 + Math.random() * (W - 320), y: H + 160 }
    ];
    edges.sort((a, b) => Math.hypot(a.x - curX, a.y - curY) - Math.hypot(b.x - curX, b.y - curY));
    return Math.random() < 0.7 ? edges[0] : edges[1];
  }

  function pickSpawnPointAndTarget(spec) {
    const margin = Math.max(85, spec.drawW * 0.62);
    const side = Math.random();
    let x, y;
    if (side < 0.36) {
      x = -margin; y = 96 + Math.random() * (H - 220);
    } else if (side < 0.72) {
      x = W + margin; y = 96 + Math.random() * (H - 220);
    } else if (side < 0.86) {
      x = 120 + Math.random() * (W - 240); y = -90;
    } else {
      // 四隅の斜め下部からも飛び出す（砲台から離す）
      x = Math.random() < 0.5 ? -margin : W + margin;
      y = Math.random() < 0.5 ? 90 : H - 150;
    }
    const wp = pickWaypoint();
    return { x, y, wp };
  }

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

  function createFishInstance(spec, x, y, wp, baseSpeed) {
    const ang = Math.atan2(wp.y - y, wp.x - x);
    const spd = baseSpeed || (spec.speed[0] + Math.random() * (spec.speed[1] - spec.speed[0]));
    return {
      id: fishSeq++,
      spec,
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      speed: spd,
      baseSpeed: spd,
      tx: wp.x,
      ty: wp.y,
      roamTurnsLeft: spec.category === "boss" ? 3 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 3),
      dashTimer: spec.dashy ? (2.0 + Math.random() * 3.0) : 999,
      dashActive: 0,
      fleeBoostTimer: 0,
      turnRate: spec.category === "boss" ? 1.45 : spec.category === "small" ? 3.2 : 2.2,
      swerveAmp: spec.swimMode === "seahorse" ? 26 : spec.category === "small" ? 20 : 12,
      swerveFreq: 1.5 + Math.random() * 1.4,
      phase: Math.random() * TWO_PI,
      age: 0,
      hitFlash: 0,
      hits: 0,
      fleeing: false,
      suckedBy: null,
      frozen: freezeTimer > 0
    };
  }

  function spawnOneFish(spec, isBossAlert) {
    const sp = pickSpawnPointAndTarget(spec);
    fishes.push(createFishInstance(spec, sp.x, sp.y, sp.wp, null));
    if (isBossAlert && spec.category === "boss") {
      alertBanner = { text: "⚠ 大物出現！ " + spec.name + " (" + spec.multLabel + ")", timer: 0, dur: 2.8 };
      if (FH.Audio) FH.Audio.playBossAlert();
    }
  }

  function spawnFormation(stage, allowMedium) {
    const cat = allowMedium && Math.random() < 0.36 ? "medium" : "small";
    const pool = FH.FISH_BY_CAT[cat].filter((s) => s.schoolSize[1] >= (cat === "small" ? 2 : 1));
    const spec = pool.length > 0 ? pickWeightedSpec(cat, stage) : pickWeightedSpec("small", stage);
    const count = cat === "small"
      ? (spec.schoolSize[0] + Math.floor(Math.random() * (spec.schoolSize[1] - spec.schoolSize[0] + 1)))
      : (2 + Math.floor(Math.random() * 2));
    const sp = pickSpawnPointAndTarget(spec);
    const spd = (spec.speed[0] + spec.speed[1]) * 0.56;
    const dx = sp.wp.x - sp.x, dy = sp.wp.y - sp.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len;
    const spread = spec.radius * 2.2 + 12;

    for (let i = 0; i < count; i++) {
      const back = i * spread * 0.7;
      const side = (i - (count - 1) / 2) * spread * 0.55;
      const sx = sp.x - (dx / len) * back + nx * side;
      const sy = sp.y - (dy / len) * back + ny * side;
      const wpOff = { x: Math.max(110, Math.min(W - 110, sp.wp.x + nx * side * 0.8)), y: Math.max(105, Math.min(H - 125, sp.wp.y + ny * side * 0.8)) };
      const inst = createFishInstance(spec, sx, sy, wpOff, spd);
      inst.roamTurnsLeft = 2 + Math.floor(Math.random() * 2);
      fishes.push(inst);
    }
  }

  function spawnOpeningRushBurst(stage) {
    spawnFormation(stage, false);
    spawnFormation(stage, false);
    spawnFormation(stage, true);
    spawnOneFish(pickWeightedSpec("medium", stage), false);
    spawnOneFish(pickWeightedSpec("medium", stage), false);
    for (let i = 0; i < 8; i++) {
      const spec = i < 5 ? pickWeightedSpec("small", stage) : pickWeightedSpec("medium", stage);
      const wp = pickWaypoint();
      fishes.push(createFishInstance(spec, 140 + Math.random() * (W - 280), 120 + Math.random() * (H - 260), wp, null));
    }
  }

  function scatterNearbyFish(ox, oy, radius) {
    for (let i = 0; i < fishes.length; i++) {
      const f = fishes[i];
      if (f.frozen || f.fleeing || f.spec.category === "boss") continue;
      const dx = f.x - ox, dy = f.y - oy;
      const d = Math.hypot(dx, dy);
      if (d > 1 && d < radius) {
        f.fleeBoostTimer = 0.85;
        f.tx = Math.max(60, Math.min(W - 60, f.x + (dx / d) * 280));
        f.ty = Math.max(96, Math.min(H - 115, f.y + (dy / d) * 240));
      }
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

    for (let i = 0; i < fishes.length; i++) {
      const f = fishes[i];
      f.fleeing = true;
      const dir = f.x < W / 2 ? -1 : 1;
      f.vx = dir * Math.max(280, Math.abs(f.vx) * 3.0);
      f.vy *= 0.35;
    }

    curtainBubbles = [];
    const cnt = save.settings.quality === "light" ? 42 : 95;
    for (let i = 0; i < cnt; i++) {
      curtainBubbles.push({
        x: Math.random() * W, y: H + Math.random() * 240,
        r: 12 + Math.random() * 26, vy: 560 + Math.random() * 440, alpha: 0.45 + Math.random() * 0.4
      });
    }

    stageBanner = { title: isManual ? "STAGE SWITCH" : "STAGE CHANGE!", sub: nextStage.name, timer: 0, dur: 2.35 };
    if (FH.Audio) { FH.Audio.playStageChange(); FH.Audio.setStageAmbient(nextStage.ambientType); }
    spawnOpeningRushBurst(nextStage);
    syncHud();
  }

  // =========================================================================
  // 発射・大網範囲捕獲・10000%レーザー・確率ポップアップ
  // =========================================================================
  function getTargetAngleForPlayer() {
    if (lockOnMode && lockedFishId !== null) {
      const target = fishes.find((f) => f.id === lockedFishId);
      if (target) return Math.atan2(target.y - playerTurret.y, target.x - playerTurret.x);
      lockedFishId = null;
    }
    const raw = Math.atan2(pointerY - playerTurret.y, pointerX - playerTurret.x);
    return Math.max(-Math.PI + 0.14, Math.min(-0.14, raw));
  }

  function addLaserCharge(amount) {
    const mult = feverTimer > 0 ? 2.0 : 1.0;
    const prev = save.laserCharge || 0;
    if (prev >= FH.LASER_MAX_CHARGE) return;
    save.laserCharge = Math.min(FH.LASER_MAX_CHARGE, prev + amount * mult);
    FH.Storage.markDirty();
  }

  function firePlayerBullet() {
    if (!started || pausedModal || FH.Roulette.hasActiveOverlay() || hitstopTimer > 0) return;
    const bet = getBet();
    if (save.medals < bet) {
      save.settings.autoFire = false;
      syncHud();
      addFloatingText(playerTurret.x, playerTurret.y - 72, "メダル不足！+300補充をどうぞ", "#ff96a8", 16);
      return;
    }
    const pBullets = bullets.filter((b) => b.owner === "player").length;
    if (pBullets >= FH.LIMITS.maxBulletsPlayer) return;

    save.medals -= bet;
    FH.Storage.markDirty();
    addLaserCharge(0.9 + bet * 0.22);

    const ang = getTargetAngleForPlayer();
    playerTurret.angle = ang;
    playerTurret.recoil = 10;
    playerTurret.flash = 1.0;

    const spd = 780;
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

  // レイと画面4辺反射セグメント計算（Tier 5〜6 で1回跳ね返り）
  function buildLaserSegments(ox, oy, ang, maxBounces) {
    const segs = [];
    let cx = ox, cy = oy;
    let dx = Math.cos(ang), dy = Math.sin(ang);
    for (let b = 0; b <= maxBounces; b++) {
      let bestT = 2000;
      let hitWall = "";
      if (dx > 0.0001) { const t = (W - cx) / dx; if (t > 2 && t < bestT) { bestT = t; hitWall = "x"; } }
      if (dx < -0.0001) { const t = (0 - cx) / dx; if (t > 2 && t < bestT) { bestT = t; hitWall = "x"; } }
      if (dy > 0.0001) { const t = (H - cy) / dy; if (t > 2 && t < bestT) { bestT = t; hitWall = "y"; } }
      if (dy < -0.0001) { const t = (0 - cy) / dy; if (t > 2 && t < bestT) { bestT = t; hitWall = "y"; } }
      const nx = cx + dx * bestT;
      const ny = cy + dy * bestT;
      segs.push({ x1: cx, y1: cy, x2: nx, y2: ny });
      if (!hitWall || b === maxBounces) break;
      cx = Math.max(1, Math.min(W - 1, nx));
      cy = Math.max(1, Math.min(H - 1, ny));
      if (hitWall === "x") dx = -dx;
      else dy = -dy;
    }
    return segs;
  }

  function fireLaserBeam(tx, ty) {
    const spend = getLaserSpendAmount();
    if (spend < FH.LASER_MIN_FIRE) return;
    const tierObj = FH.getLaserTier(spend);
    if (!tierObj) return;

    laserArmed = false;
    save.laserCharge = Math.max(0, (save.laserCharge || 0) - spend);
    FH.Storage.markDirty();
    FH.Storage.flush(true);

    const ang = Math.max(-Math.PI + 0.08, Math.min(-0.08, Math.atan2(ty - playerTurret.y, tx - playerTurret.x)));
    const chargeDur = tierObj.tier === 6 ? 0.65 : 0;

    laserBeam = {
      spentPct: spend,
      tierObj,
      ox: playerTurret.x,
      oy: playerTurret.y,
      angle: ang,
      segments: buildLaserSegments(playerTurret.x, playerTurret.y, ang, tierObj.bounces),
      chargePhase: chargeDur > 0,
      chargeAge: 0,
      chargeDur,
      age: 0,
      duration: tierObj.duration,
      hitCooldowns: {},
      lightningTick: 0
    };

    shakeMag = tierObj.shake;
    if (FH.Audio) FH.Audio.playLaserTier(tierObj.tier, tierObj.duration);
    if (tierObj.tier >= 2) {
      addFloatingText(W / 2, H / 2 - 90, tierObj.name + " (" + spend.toLocaleString() + "%)", tierObj.tier >= 5 ? "#fff48a" : "#80f4ff", tierObj.tier >= 4 ? 32 : 24);
    }
    if (tierObj.confetti > 0) spawnConfetti(W / 2, H * 0.45, tierObj.confetti);
    syncHud();
  }

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function spawnNet(x, y, bet, owner) {
    if (nets.length >= FH.LIMITS.maxNets) nets.shift();
    const radius = owner === "player" ? FH.getNetRadius(bet) : 34;
    nets.push({ x, y, radius, bet, owner, age: 0, life: owner === "player" ? 0.34 : 0.25 });
    return radius;
  }

  function spawnCoinShower(x, y, count, targetX, targetY) {
    const n = Math.min(Math.max(0, FH.LIMITS.maxCoins - coins.length), count);
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI + Math.random() * TWO_PI;
      const spd = 95 + Math.random() * 230;
      coins.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 145,
        tx: targetX, ty: targetY, phase: "burst", age: 0, spin: Math.random() * 8, size: 18 + Math.random() * 11
      });
    }
  }

  function spawnBurstParticles(x, y, color, count) {
    const n = Math.min(Math.max(0, FH.LIMITS.maxParticles - particles.length), count);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * TWO_PI;
      const spd = 65 + Math.random() * 260;
      particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 2 + Math.random() * 4.8, color, life: 0.4 + Math.random() * 0.45, maxLife: 0.85 });
    }
  }

  function spawnConfetti(x, y, count) {
    const colors = ["#fff08a", "#ff66cc", "#57f2ff", "#7dff9e", "#ffb84d", "#ffffff"];
    const n = Math.min(120, Math.max(0, 140 - confettiFX.length) > 0 ? count : 0);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * TWO_PI, spd = 120 + Math.random() * 380;
      confettiFX.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 140, rot: Math.random() * TWO_PI, vr: (Math.random() - 0.5) * 11, w: 6 + Math.random() * 6, h: 4 + Math.random() * 4, color: colors[i % colors.length], life: 1.0 });
    }
  }

  function addFloatingText(x, y, text, color, size, life) {
    if (floatingTexts.length >= FH.LIMITS.maxTexts) floatingTexts.shift();
    floatingTexts.push({ x, y, text, color: color || "#ffe47a", size: size || 20, age: 0, life: life || 1.05 });
  }

  function registerComboCatch() {
    comboCount += 1;
    comboTimer = FH.COMBO_WINDOW_SEC;
    FH.Storage.recordCombo(comboCount);
    if (feverTimer <= 0 && comboCount >= FH.FEVER_COMBO_TRIGGER && comboCount % FH.FEVER_COMBO_TRIGGER === 0) {
      triggerFever();
    }
  }

  function triggerFever() {
    feverTimer = FH.FEVER_DURATION_SEC;
    screenFlashAlpha = 0.55;
    shakeMag = Math.max(shakeMag, 10);
    spawnConfetti(W / 2, H / 2 - 40, 68);
    if (FH.Audio) FH.Audio.playFeverStart();
    addFloatingText(W / 2, H / 2 - 60, "★ FEVER TIME 20秒!! ★", "#fff275", 38, 2.0);
    // FEVER突入サービス：小魚群れラッシュ追加
    spawnFormation(getCurrentStage(), false);
    spawnFormation(getCurrentStage(), true);
  }

  // 配当は常に等倍固定（BETは掛けない！FEVER時のみ +25% ボーナスを明示加算）
  function awardMedals(baseEqualAmount, fishId, rouletteMult, x, y, coinCount, isBigNonBoss, skipCombo) {
    const feverBonus = feverTimer > 0 ? Math.round(baseEqualAmount * FH.FEVER_BONUS_RATE) : 0;
    const total = baseEqualAmount + feverBonus;
    save.medals += total;
    FH.Storage.recordCatch(fishId, total, rouletteMult || 0);
    if (!skipCombo) registerComboCatch();
    addLaserCharge(3.5 + Math.sqrt(total) * 1.6 * (1 + Math.min(1.5, comboCount * 0.04)));
    spawnCoinShower(x, y, coinCount, 120, 32);
    if (isBigNonBoss) {
      bigWinBadge = { text: "BIG WIN! 大漁!!", sub: "+" + total.toLocaleString() + (feverBonus ? " (FEVER)" : ""), timer: 0, dur: 1.65 };
      shakeMag = Math.max(shakeMag, 6);
      if (FH.Audio) FH.Audio.playBigWin();
    } else if (FH.Audio) {
      FH.Audio.playCoin(total >= 30, comboCount);
    }
    syncMedalHud();
    return total;
  }

  // 捕獲処理（等倍賞金・大物ヒットストップ・全6種特殊ギミック）
  function captureFish(fish, bet, owner, fromChain, hitProb) {
    const idx = fishes.indexOf(fish);
    if (idx === -1) return 0;
    fishes.splice(idx, 1);
    if (lockedFishId === fish.id) lockedFishId = null;

    const spec = fish.spec;
    if (owner !== "player") {
      spawnBurstParticles(fish.x, fish.y, "#9be2ff", 8);
      return 0;
    }

    // 大物・ボス → ヒットストップ0.14s＋白閃光 → ルーレット待機キュー
    if (spec.category === "boss") {
      spawnBurstParticles(fish.x, fish.y, "#ffe066", 32);
      screenFlashAlpha = 0.72;
      shakeMag = Math.max(shakeMag, 12);
      shockwaves.push({ x: fish.x, y: fish.y, r: 12, maxR: 260, life: 0, maxLife: 0.55, color: "rgba(255,228,110," });
      if (FH.Audio) FH.Audio.playHitstop();
      if (hitProb !== undefined && shouldShowProbPopup(spec)) {
        addFloatingText(fish.x, fish.y - 36, formatProb(hitProb) + " 撃破!!", "#ffea66", 28, 1.3);
      }
      pointerDown = false; spaceHeld = false;
      if (hitstopTimer <= 0 && !FH.Roulette.hasActiveOverlay()) {
        hitstopTimer = 0.14;
      }
      pendingBossRoulettes.push({ spec, bet, x: fish.x, y: fish.y });
      return spec.expectedMult;
    }

    // 特殊魚（全6種）
    if (spec.category === "special") {
      const gained = awardMedals(spec.multiplier, spec.id, 0, fish.x, fish.y, 12, false, false);
      addFloatingText(fish.x, fish.y - 16, "+" + gained.toLocaleString(), "#ffdf78", 24);

      if (spec.id === "bomb_crab") {
        if (FH.Audio) FH.Audio.playBomb();
        shakeMag = 14;
        shockwaves.push({ x: fish.x, y: fish.y, r: 10, maxR: 250, life: 0, maxLife: 0.58, color: "rgba(255,140,65," });
        spawnBurstParticles(fish.x, fish.y, "#ff7040", 38);
        addFloatingText(fish.x, fish.y - 44, "BOMB!!", "#ff9878", 30);
        if (!fromChain) {
          const targets = fishes.filter((f) => Math.hypot(f.x - fish.x, f.y - fish.y) <= 245).slice(0, 8);
          let bossQ = 0;
          targets.forEach((t) => {
            if (t.spec.category === "boss") { if (bossQ < 1) { bossQ++; captureFish(t, bet, "player", true); } }
            else captureFish(t, bet, "player", true);
          });
          scatterNearbyFish(fish.x, fish.y, 380);
        }
      } else if (spec.id === "thunder_jelly") {
        if (FH.Audio) FH.Audio.playThunder();
        shakeMag = 9;
        spawnBurstParticles(fish.x, fish.y, "#7af6ff", 28);
        addFloatingText(fish.x, fish.y - 44, "THUNDER CHAIN!", "#8cf7ff", 26);
        if (!fromChain) {
          const chain = fishes
            .filter((f) => f.spec.category !== "boss" && f.spec.category !== "special")
            .sort((a, b) => Math.hypot(a.x - fish.x, a.y - fish.y) - Math.hypot(b.x - fish.x, b.y - fish.y))
            .slice(0, 6);
          let px = fish.x, py = fish.y;
          chain.forEach((t) => {
            lightningArcs.push({ pts: makeLightningPts(px, py, t.x, t.y), life: 0, maxLife: 0.44 });
            px = t.x; py = t.y;
            captureFish(t, bet, "player", true);
          });
        }
      } else if (spec.id === "freeze_star") {
        if (FH.Audio) FH.Audio.playFreeze();
        freezeTimer = 5.0;
        fishes.forEach((f) => { f.frozen = true; });
        spawnBurstParticles(fish.x, fish.y, "#b8f6ff", 32);
        addFloatingText(fish.x, fish.y - 44, "FREEZE 5s!", "#b8f9ff", 28);
      } else if (spec.id === "blackhole_jelly") {
        if (FH.Audio) FH.Audio.playBlackhole();
        shakeMag = 10;
        addFloatingText(fish.x, fish.y - 48, "BLACK HOLE!", "#d69bff", 28);
        if (!fromChain) {
          blackholes.push({ x: fish.x, y: fish.y, r: 220, age: 0, dur: 0.62, bet });
        }
      } else if (spec.id === "fever_fish") {
        triggerFever();
      } else if (spec.id === "laser_fish") {
        const boost = 300 + Math.floor(Math.random() * 8) * 100; // +300〜+1000%
        save.laserCharge = Math.min(FH.LASER_MAX_CHARGE, (save.laserCharge || 0) + boost);
        FH.Storage.markDirty();
        if (FH.Audio) FH.Audio.playLaserChargeUp();
        spawnBurstParticles(fish.x, fish.y, "#ff7af5", 34);
        addFloatingText(fish.x, fish.y - 46, "LASER +" + boost + "%!", "#ff9ef5", 30, 1.45);
        syncHudLight();
      }
      return gained;
    }

    // 通常魚（小・中：完全等倍）
    const isBig = spec.multiplier >= 20;
    const gained = awardMedals(spec.multiplier, spec.id, 0, fish.x, fish.y, Math.min(18, 4 + Math.floor(spec.multiplier * 0.5)), isBig, false);
    spawnBurstParticles(fish.x, fish.y, isBig ? "#ffe066" : "#9feaff", isBig ? 22 : 10);
    if (hitProb !== undefined && shouldShowProbPopup(spec)) {
      addFloatingText(fish.x, fish.y - 24, formatProb(hitProb) + " GET!", getProbColor(hitProb), isBig ? 22 : 17, 1.1);
    }
    addFloatingText(fish.x, fish.y - 4, "+" + gained.toLocaleString(), isBig ? "#ffe675" : "#fff4c0", isBig ? 27 : 19);
    return gained;
  }

  function makeLightningPts(x1, y1, x2, y2) {
    const pts = [[x1, y1]];
    const segs = 6;
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      pts.push([x1 + (x2 - x1) * t + (Math.random() - 0.5) * 34, y1 + (y2 - y1) * t + (Math.random() - 0.5) * 34]);
    }
    pts.push([x2, y2]);
    return pts;
  }

  // 案A：大網範囲インパクト処理（1発で範囲内すべての魚へ捕獲判定＋確率ポップ＋同時爆散）
  function resolveNetImpact(ix, iy, bet, owner, primaryFish) {
    const netRadius = spawnNet(ix, iy, bet, owner);
    if (owner === "player" && FH.Audio) FH.Audio.playNetHit(bet);

    const rtp = getRtp();
    const candidates = fishes.filter((f) => {
      if (f === primaryFish) return true;
      return Math.hypot(f.x - ix, f.y - iy) <= netRadius + f.spec.radius * 0.55;
    });

    // 優先度ソート（boss > special > medium > small）で重要魚から確率表示
    const rank = { boss: 4, special: 3, medium: 2, small: 1 };
    candidates.sort((a, b) => (rank[b.spec.category] || 0) - (rank[a.spec.category] || 0));

    let popupsLeft = FH.LIMITS.maxProbPopupsPerNet;
    const caughtList = [];

    for (let k = 0; k < candidates.length; k++) {
      const f = candidates[k];
      f.hitFlash = 0.16;
      f.hits++;

      const prob = owner === "player" ? FH.calcCaptureProb(f.spec, bet, rtp) : Math.min(1, 0.7 / f.spec.expectedMult);
      const caught = Math.random() < prob;

      // 当たりそう煽り（同じ大物へ連続ヒット時）
      if (owner === "player" && f.spec.category === "boss" && !caught) {
        if (f.hits === 3) {
          addFloatingText(f.x, f.y - f.spec.radius - 12, "チャンス！", "#ffd65c", 22, 0.9);
          if (FH.Audio) FH.Audio.playChancePing(false);
        } else if (f.hits === 6 || (f.hits > 6 && f.hits % 4 === 0)) {
          addFloatingText(f.x, f.y - f.spec.radius - 14, "激アツ!!", "#ff5e78", 26, 1.0);
          if (FH.Audio) FH.Audio.playChancePing(true);
        }
      }

      if (caught) {
        caughtList.push({ fish: f, prob, showProb: owner === "player" && popupsLeft > 0 && shouldShowProbPopup(f.spec) });
        if (owner === "player" && shouldShowProbPopup(f.spec)) popupsLeft--;
      } else if (owner === "player" && popupsLeft > 0 && shouldShowProbPopup(f.spec)) {
        popupsLeft--;
        // 重なり防止オフセット
        const jAng = (k / Math.max(1, candidates.length)) * TWO_PI;
        const ox = candidates.length > 2 ? Math.cos(jAng) * 18 : 0;
        const oy = candidates.length > 2 ? Math.sin(jAng) * 10 : 0;
        addFloatingText(f.x + ox, f.y - f.spec.radius * 0.45 + oy, formatProb(prob), getProbColor(prob), f.spec.category === "boss" ? 21 : 16, 0.78);
      }
    }

    if (caughtList.length === 0) return;

    // 1匹のみ即捕獲、複数同時はスタッガー爆散＋TOTALバッジ！
    if (caughtList.length === 1 || owner !== "player") {
      caughtList.forEach((c) => captureFish(c.fish, bet, owner, false, c.showProb ? c.prob : undefined));
    } else {
      let approxTotal = 0;
      caughtList.forEach((c, idx) => {
        if (c.fish.spec.category === "boss") {
          captureFish(c.fish, bet, owner, false, c.showProb ? c.prob : undefined);
        } else {
          approxTotal += c.fish.spec.multiplier;
          pendingBurstPops.push({
            delay: idx * 0.06,
            fish: c.fish,
            bet,
            prob: c.showProb ? c.prob : undefined
          });
        }
      });
      if (caughtList.length >= 2 && approxTotal > 0) {
        const feverB = feverTimer > 0 ? Math.round(approxTotal * FH.FEVER_BONUS_RATE) : 0;
        multiCatchBadge = {
          text: "MULTI CATCH ×" + caughtList.length + "!",
          sub: "TOTAL +" + (approxTotal + feverB).toLocaleString(),
          timer: 0,
          dur: 1.55
        };
        if (FH.Audio) FH.Audio.playMultiCatch(caughtList.length);
      }
    }
  }

  // =========================================================================
  // 更新ループ
  // =========================================================================
  function update(dt) {
    worldTime += dt;
    const quality = save.settings.quality;

    // 背景魚・気泡
    for (let i = 0; i < bgFishList.length; i++) {
      const bf = bgFishList[i]; bf.x += bf.vx * dt;
      if (bf.vx > 0 && bf.x > W + 40) bf.x = -40;
      if (bf.vx < 0 && bf.x < -40) bf.x = W + 40;
    }
    for (let i = 0; i < ambientBubbles.length; i++) {
      const b = ambientBubbles[i]; b.y -= b.vy * dt; b.wobble += dt * 1.4; b.x += Math.sin(b.wobble) * 10 * dt;
      if (b.y < -15) { b.y = H + 15; b.x = Math.random() * W; }
    }

    playerTurret.recoil = Math.max(0, playerTurret.recoil - dt * 52);
    playerTurret.flash = Math.max(0, playerTurret.flash - dt * 10);
    cpuTurrets.forEach((t) => { t.recoil = Math.max(0, t.recoil - dt * 45); t.flash = Math.max(0, t.flash - dt * 9); });
    shakeMag = Math.max(0, shakeMag - dt * 28);
    screenFlashAlpha = Math.max(0, screenFlashAlpha - dt * 2.2);

    // 紙吹雪更新
    for (let i = confettiFX.length - 1; i >= 0; i--) {
      const c = confettiFX[i];
      c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 420 * dt; c.vx *= 0.985;
      c.rot += c.vr * dt; c.life -= dt * 0.65;
      if (c.life <= 0) confettiFX.splice(i, 1);
    }

    // ルーレット中
    if (FH.Roulette.hasActiveOverlay()) {
      FH.Roulette.update(dt);
      updateCoinsAndTexts(dt);
      return;
    }

    // ヒットストップ（大物撃破の一瞬停止→ルーレット突入）
    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - dt);
      if (hitstopTimer === 0 && pendingBossRoulettes.length > 0) {
        const list = pendingBossRoulettes.splice(0);
        list.forEach((item) => FH.Roulette.enqueue(item.spec, item.bet, item.x, item.y));
      }
      updateCoinsAndTexts(dt);
      return;
    }
    if (pendingBossRoulettes.length > 0) {
      const list = pendingBossRoulettes.splice(0);
      list.forEach((item) => FH.Roulette.enqueue(item.spec, item.bet, item.x, item.y));
      return;
    }

    if (!started) return;

    // 同時捕獲スタッガー爆散消化
    for (let i = pendingBurstPops.length - 1; i >= 0; i--) {
      const pb = pendingBurstPops[i];
      pb.delay -= dt;
      if (pb.delay <= 0) {
        pendingBurstPops.splice(i, 1);
        captureFish(pb.fish, pb.bet, "player", true, pb.prob);
      }
    }

    // コンボ・FEVER・凍結タイマー
    if (comboTimer > 0) {
      comboTimer = Math.max(0, comboTimer - dt);
      if (comboTimer === 0) comboCount = 0;
    }
    if (feverTimer > 0) {
      feverTimer = Math.max(0, feverTimer - dt);
    }
    if (freezeTimer > 0) {
      freezeTimer = Math.max(0, freezeTimer - dt);
      if (freezeTimer === 0) fishes.forEach((f) => { f.frozen = false; });
    }

    // ステージ経過＆切替
    stageElapsed += dt;
    if (transitionTimer < FH.STAGE_TRANSITION_SEC) transitionTimer = Math.min(FH.STAGE_TRANSITION_SEC, transitionTimer + dt);
    const nextIdx = (stageIndex + 1) % FH.STAGES.length;
    if (stageElapsed >= FH.STAGE_DURATION_SEC - 4 && preloadedNextIdx !== nextIdx) {
      preloadedNextIdx = nextIdx;
      FH.Renderer.getStageBg(FH.STAGES[nextIdx]);
    }
    if (stageElapsed >= FH.STAGE_DURATION_SEC) pendingStageSwitch = true;
    if (pendingStageSwitch && !FH.Roulette.isActive() && !laserBeam) triggerNextStage(false);

    if (stageBanner) { stageBanner.timer += dt; if (stageBanner.timer >= stageBanner.dur) stageBanner = null; }
    if (alertBanner) { alertBanner.timer += dt; if (alertBanner.timer >= alertBanner.dur) alertBanner = null; }
    if (bigWinBadge) { bigWinBadge.timer += dt; if (bigWinBadge.timer >= bigWinBadge.dur) bigWinBadge = null; }
    if (multiCatchBadge) { multiCatchBadge.timer += dt; if (multiCatchBadge.timer >= multiCatchBadge.dur) multiCatchBadge = null; }

    for (let i = curtainBubbles.length - 1; i >= 0; i--) {
      curtainBubbles[i].y -= curtainBubbles[i].vy * dt;
      if (curtainBubbles[i].y < -40) curtainBubbles.splice(i, 1);
    }

    // 3段階スポーン制御（FEVER中はさらに密度＆テンポUP）
    const stage = getCurrentStage();
    const phaseInfo = FH.getPhaseParams(stageElapsed, quality);
    const activeCount = fishes.filter((f) => !f.fleeing).length;
    const feverBonusTarget = feverTimer > 0 ? 10 : 0;

    if (phaseInfo.phase.id === "transition" && !signatureBossSpawned && stageElapsed > 18) {
      signatureBossSpawned = true;
      const sigSpec = FH.FISH_MAP[stage.signatureBoss];
      if (sigSpec && countByCategory("boss") < FH.LIMITS.maxBossesOnScreen) spawnOneFish(sigSpec, true);
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0 && activeCount < phaseInfo.targetFish + feverBonusTarget) {
      const baseInterval = quality === "light" ? 1.10 : 0.80;
      const fScale = feverTimer > 0 ? 0.55 : 1.0;
      spawnTimer = baseInterval * phaseInfo.spawnIntervalScale * fScale;

      if (Math.random() < (feverTimer > 0 ? 0.72 : phaseInfo.formationChance) && activeCount < phaseInfo.targetFish + feverBonusTarget - 3) {
        spawnFormation(stage, phaseInfo.phase.id === "rush" || feverTimer > 0);
      } else {
        let cat = pickCategory(phaseInfo.ratios);
        if (cat === "boss" && countByCategory("boss") >= FH.LIMITS.maxBossesOnScreen) cat = "medium";
        if (cat === "special" && countByCategory("special") >= FH.LIMITS.maxSpecialsOnScreen) cat = "small";
        spawnOneFish(pickWeightedSpec(cat, stage), cat === "boss");
      }
    }

    // ブラックホール吸引更新
    for (let i = blackholes.length - 1; i >= 0; i--) {
      const bh = blackholes[i];
      bh.age += dt;
      for (let j = 0; j < fishes.length; j++) {
        const f = fishes[j];
        if (f.spec.category === "boss") continue;
        const d = Math.hypot(bh.x - f.x, bh.y - f.y);
        if (d < bh.r) {
          f.x += (bh.x - f.x) * Math.min(1, dt * 6.5);
          f.y += (bh.y - f.y) * Math.min(1, dt * 6.5);
        }
      }
      if (bh.age >= bh.dur) {
        blackholes.splice(i, 1);
        shakeMag = 16;
        shockwaves.push({ x: bh.x, y: bh.y, r: 10, maxR: 260, life: 0, maxLife: 0.55, color: "rgba(210,120,255," });
        spawnBurstParticles(bh.x, bh.y, "#c985ff", 44);
        const sucked = fishes.filter((f) => Math.hypot(f.x - bh.x, f.y - bh.y) <= 185).slice(0, 10);
        let bQ = 0;
        sucked.forEach((t) => {
          if (t.spec.category === "boss") { if (bQ < 1) { bQ++; captureFish(t, bh.bet, "player", true); } }
          else captureFish(t, bh.bet, "player", true);
        });
      }
    }

    // 魚移動（縦横無尽ステアリング＆急加速＆Uターン）
    for (let i = fishes.length - 1; i >= 0; i--) {
      const f = fishes[i];
      f.age += dt;
      if (f.hitFlash > 0) f.hitFlash = Math.max(0, f.hitFlash - dt);

      if (!f.frozen || f.fleeing) {
        if (f.fleeBoostTimer > 0) f.fleeBoostTimer = Math.max(0, f.fleeBoostTimer - dt);
        if (f.dashActive > 0) f.dashActive = Math.max(0, f.dashActive - dt);
        else if (f.spec.dashy && !f.fleeing) {
          f.dashTimer -= dt;
          if (f.dashTimer <= 0) {
            f.dashActive = 0.9;
            f.dashTimer = 3.2 + Math.random() * 3.5;
          }
        }

        const speedMult = f.fleeBoostTimer > 0 ? 1.9 : f.dashActive > 0 ? 1.8 : 1.0;
        f.phase += dt * (f.spec.category === "small" ? 5.6 : 3.4) * (speedMult > 1 ? 1.35 : 1);

        if (!f.fleeing) {
          const distToWp = Math.hypot(f.tx - f.x, f.ty - f.y);
          if (distToWp < 68) {
            if (f.roamTurnsLeft > 0) {
              f.roamTurnsLeft--;
              const nw = pickWaypoint();
              f.tx = nw.x; f.ty = nw.y;
            } else {
              const ex = pickExitPoint(f.x, f.y);
              f.tx = ex.x; f.ty = ex.y;
              f.fleeing = true;
            }
          }
          const desiredAng = Math.atan2(f.ty - f.y, f.tx - f.x);
          const curAng = Math.atan2(f.vy, f.vx);
          let diff = desiredAng - curAng;
          while (diff > Math.PI) diff -= TWO_PI;
          while (diff < -Math.PI) diff += TWO_PI;
          const nextAng = curAng + Math.max(-f.turnRate * dt, Math.min(f.turnRate * dt, diff));
          const spd = f.baseSpeed * speedMult;
          f.vx = Math.cos(nextAng) * spd;
          f.vy = Math.sin(nextAng) * spd + Math.cos(f.age * f.swerveFreq) * f.swerveAmp * 0.45;
        }
        f.x += f.vx * dt;
        f.y += f.vy * dt;
      }

      const margin = f.spec.drawW + 170;
      if (f.x < -margin || f.x > W + margin || f.y < -190 || f.y > H + 190) {
        if (lockedFishId === f.id) lockedFishId = null;
        fishes.splice(i, 1);
      }
    }

    // レーザー継続更新＆連続スイープダメージ
    if (laserBeam) {
      const lb = laserBeam;
      if (lb.chargePhase) {
        lb.chargeAge += dt;
        if (lb.chargeAge >= lb.chargeDur) {
          lb.chargePhase = false;
          shakeMag = lb.tierObj.shake;
          screenFlashAlpha = 0.72;
        }
      } else {
        lb.age += dt;
        if (lb.tierObj.sweepable) {
          const targetAng = Math.max(-Math.PI + 0.08, Math.min(-0.08, Math.atan2(pointerY - lb.oy, pointerX - lb.ox)));
          const followRate = lb.tierObj.tier === 6 ? 7.5 : 3.2;
          lb.angle += (targetAng - lb.angle) * Math.min(1, dt * followRate);
          playerTurret.angle = lb.angle;
          lb.segments = buildLaserSegments(lb.ox, lb.oy, lb.angle, lb.tierObj.bounces);
        }
        // Tier 4+: 周囲へ雷電自動アーク
        if (lb.tierObj.lightning) {
          lb.lightningTick -= dt;
          if (lb.lightningTick <= 0 && fishes.length > 0) {
            lb.lightningTick = lb.tierObj.tier === 6 ? 0.14 : 0.28;
            const victim = fishes[Math.floor(Math.random() * fishes.length)];
            lightningArcs.push({ pts: makeLightningPts(lb.ox, lb.oy - 20, victim.x, victim.y), life: 0, maxLife: 0.24 });
          }
        }
        // 当たり判定（魚ごとに 0.24s クールダウン）
        const rtp = getRtp();
        const power = Math.pow(lb.spentPct / 100, 0.90) * 10 * rtp;
        const beamHitR = lb.tierObj.width * 0.56;
        for (let i = fishes.length - 1; i >= 0; i--) {
          const f = fishes[i];
          const cd = lb.hitCooldowns[f.id] || 0;
          if (cd > 0) { lb.hitCooldowns[f.id] = cd - dt; continue; }
          let hit = false;
          for (let s = 0; s < lb.segments.length; s++) {
            const sg = lb.segments[s];
            if (pointToSegmentDist(f.x, f.y, sg.x1, sg.y1, sg.x2, sg.y2) <= f.spec.radius + beamHitR) { hit = true; break; }
          }
          if (hit) {
            lb.hitCooldowns[f.id] = lb.tierObj.tier === 6 ? 0.20 : 0.28;
            f.hitFlash = 0.22;
            const p = Math.min(1, power / Math.max(1, f.spec.expectedMult));
            if (Math.random() < p) {
              captureFish(f, getBet(), "player", true, p);
            }
          }
        }
        if (lb.age >= lb.duration) {
          laserBeam = null;
          syncHud();
        }
      }
    }

    // プレイヤー照準 & 連射
    if (!laserBeam) playerTurret.angle = getTargetAngleForPlayer();
    fireCooldown = Math.max(0, fireCooldown - dt);
    if (!pausedModal && !laserArmed && !laserBeam && (pointerDown || spaceHeld || save.settings.autoFire) && fireCooldown <= 0) {
      firePlayerBullet();
      fireCooldown = feverTimer > 0 ? 0.13 : 0.165;
    }

    // CPU砲台
    const cpuCount = save.settings.cpuCount;
    for (let i = 0; i < cpuCount; i++) {
      const ct = cpuTurrets[i];
      if (!ct) continue;
      ct.fireTimer -= dt;
      if (ct.fireTimer <= 0 && fishes.length > 0 && bullets.filter((b) => b.owner === "cpu").length < FH.LIMITS.maxBulletsCpu) {
        ct.fireTimer = 0.9 + Math.random() * 0.9;
        const target = fishes[Math.floor(Math.random() * fishes.length)];
        const ang = Math.atan2(target.y - ct.y, target.x - ct.x);
        ct.angle = ang; ct.recoil = 7; ct.flash = 0.8;
        bullets.push({ owner: "cpu", bet: 1, x: ct.x + Math.cos(ang) * 38, y: ct.y + Math.sin(ang) * 38, vx: Math.cos(ang) * 640, vy: Math.sin(ang) * 640, bounces: 0, lockTargetId: null });
      }
    }

    // 弾移動・4辺跳弾・命中→大網展開
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt;
      let bounced = false;
      if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx); bounced = true; }
      else if (b.x > W - 8) { b.x = W - 8; b.vx = -Math.abs(b.vx); bounced = true; }
      if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); bounced = true; }
      else if (b.y > H - 8) { b.y = H - 8; b.vy = -Math.abs(b.vy); bounced = true; }
      if (bounced) b.bounces++;
      if (b.bounces > FH.LIMITS.maxBulletBounces) { bullets.splice(i, 1); continue; }

      let hitFish = null;
      const lockAlive = b.lockTargetId ? fishes.find((f) => f.id === b.lockTargetId) : null;
      if (b.lockTargetId && lockAlive) {
        if (Math.hypot(lockAlive.x - b.x, lockAlive.y - b.y) <= lockAlive.spec.radius + 10) hitFish = lockAlive;
      } else {
        for (let j = fishes.length - 1; j >= 0; j--) {
          const f = fishes[j];
          if (Math.hypot(f.x - b.x, f.y - b.y) <= f.spec.radius + 9) { hitFish = f; break; }
        }
      }
      if (hitFish) {
        bullets.splice(i, 1);
        resolveNetImpact(b.x, b.y, b.bet, b.owner, hitFish);
      }
    }

    for (let i = nets.length - 1; i >= 0; i--) { nets[i].age += dt; if (nets[i].age >= nets[i].life) nets.splice(i, 1); }
    for (let i = lightningArcs.length - 1; i >= 0; i--) { lightningArcs[i].life += dt; if (lightningArcs[i].life >= lightningArcs[i].maxLife) lightningArcs.splice(i, 1); }
    for (let i = shockwaves.length - 1; i >= 0; i--) { const s = shockwaves[i]; s.life += dt; s.r = s.maxR * (s.life / s.maxLife); if (s.life >= s.maxLife) shockwaves.splice(i, 1); }

    updateCoinsAndTexts(dt);

    if (worldTime - lastHudSync > 0.16) {
      lastHudSync = worldTime;
      syncHudLight();
      FH.Storage.flush(false);
    }
  }

  function updateCoinsAndTexts(dt) {
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i]; c.age += dt; c.spin += dt * 16;
      if (c.phase === "burst") {
        c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 420 * dt;
        if (c.age >= 0.42) c.phase = "collect";
      } else {
        const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
        if (d < 26 || c.age > 1.8) { coins.splice(i, 1); continue; }
        c.x += (dx / d) * 780 * dt; c.y += (dy / d) * 780 * dt;
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const t = floatingTexts[i]; t.age += dt; t.y -= 34 * dt;
      if (t.age >= t.life) floatingTexts.splice(i, 1);
    }
  }

  // =========================================================================
  // 描画ループ
  // =========================================================================
  function render() {
    ctx.save();
    if (shakeMag > 0.2) ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);

    const stage = getCurrentStage();
    FH.Renderer.drawStageBackground(
      ctx, W, H, stage, prevStage, transitionTimer / FH.STAGE_TRANSITION_SEC, worldTime,
      save.settings.quality, bgFishList, ambientBubbles, feverTimer > 0
    );

    if (freezeTimer > 0) { ctx.fillStyle = "rgba(120, 232, 255, 0.14)"; ctx.fillRect(0, 0, W, H); }

    // ブラックホール渦描画
    blackholes.forEach((bh) => {
      const p = bh.age / bh.dur;
      ctx.save(); ctx.translate(bh.x, bh.y); ctx.rotate(worldTime * 8);
      const rg = ctx.createRadialGradient(0, 0, 6, 0, 0, bh.r * (0.85 - p * 0.45));
      rg.addColorStop(0, "rgba(5,0,18,0.95)");
      rg.addColorStop(0.45, "rgba(155,60,255,0.45)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, bh.r, 0, TWO_PI); ctx.fill();
      ctx.restore();
    });

    for (let i = 0; i < fishes.length; i++) {
      FH.Renderer.drawFish(ctx, fishes[i], save.settings.quality, worldTime);
    }

    // 照準の事前捕獲確率プレビュー（ロック中 or ポインター直近）
    if (started && !FH.Roulette.hasActiveOverlay() && !pausedModal) {
      let target = null;
      if (lockOnMode && lockedFishId !== null) target = fishes.find((f) => f.id === lockedFishId);
      if (!target && !laserArmed) {
        let bestD = 9999;
        for (let i = 0; i < fishes.length; i++) {
          const f = fishes[i], d = Math.hypot(f.x - pointerX, f.y - pointerY);
          if (d <= f.spec.radius + 14 && d < bestD) { target = f; bestD = d; }
        }
      }
      if (target) {
        const p = FH.calcCaptureProb(target.spec, getBet(), getRtp());
        if (lockOnMode && lockedFishId === target.id) {
          ctx.save(); ctx.translate(target.x, target.y); ctx.rotate(worldTime * 2.2);
          const r = target.spec.radius + 11;
          ctx.strokeStyle = "#ffaa33"; ctx.lineWidth = 3; ctx.setLineDash([12, 8]);
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TWO_PI); ctx.stroke(); ctx.setLineDash([]);
          ctx.restore();
        }
        if (save.settings.probDisplay !== "off") {
          const label = "捕獲率 " + formatProb(p);
          ctx.save();
          ctx.font = "900 13px sans-serif"; ctx.textAlign = "center";
          const tw = ctx.measureText(label).width + 14;
          const bx = target.x, by = target.y - target.spec.radius - 18;
          ctx.fillStyle = "rgba(4, 16, 32, 0.84)";
          ctx.beginPath(); ctx.roundRect(bx - tw / 2, by - 11, tw, 22, 8); ctx.fill();
          ctx.strokeStyle = getProbColor(p); ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = getProbColor(p); ctx.fillText(label, bx, by + 4);
          ctx.restore();
        }
      }
    }

    for (let i = 0; i < nets.length; i++) FH.Renderer.drawNet(ctx, nets[i]);
    for (let i = 0; i < bullets.length; i++) FH.Renderer.drawBullet(ctx, bullets[i]);
    if (laserBeam) FH.Renderer.drawLaserBeam(ctx, laserBeam, worldTime);

    shockwaves.forEach((s) => {
      const a = 1 - s.life / s.maxLife;
      ctx.save(); ctx.strokeStyle = (s.color || "rgba(255,165,70,") + a.toFixed(3) + ")";
      ctx.lineWidth = 10 * a + 2; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TWO_PI); ctx.stroke(); ctx.restore();
    });

    lightningArcs.forEach((arc) => {
      const a = 1 - arc.life / arc.maxLife;
      ctx.save(); ctx.strokeStyle = "rgba(130,248,255," + a.toFixed(3) + ")";
      ctx.lineWidth = 5; ctx.shadowColor = "#42e8ff"; ctx.shadowBlur = 12;
      ctx.beginPath(); arc.pts.forEach((pt, idx) => { if (idx === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]); });
      ctx.stroke(); ctx.restore();
    });

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]; ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TWO_PI); ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < confettiFX.length; i++) {
      const c = confettiFX[i]; ctx.save(); ctx.globalAlpha = Math.max(0, c.life);
      ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.color; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore();
    }
    for (let i = 0; i < coins.length; i++) FH.Renderer.drawCoin(ctx, coins[i]);

    for (let i = 0; i < floatingTexts.length; i++) {
      const t = floatingTexts[i]; const a = 1 - t.age / t.life;
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.textAlign = "center";
      ctx.font = "900 " + t.size + "px sans-serif"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.strokeText(t.text, t.x, t.y); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); ctx.restore();
    }

    for (let i = 0; i < save.settings.cpuCount; i++) {
      if (cpuTurrets[i]) FH.Renderer.drawTurret(ctx, cpuTurrets[i], 1, false);
    }
    FH.Renderer.drawTurret(ctx, playerTurret, getBet(), true);

    if (curtainBubbles.length > 0) {
      const bub = FH.Renderer.caches.bubble;
      for (let i = 0; i < curtainBubbles.length; i++) {
        const cb = curtainBubbles[i]; ctx.save(); ctx.globalAlpha = cb.alpha;
        ctx.drawImage(bub, cb.x - cb.r, cb.y - cb.r, cb.r * 2, cb.r * 2); ctx.restore();
      }
    }

    if (multiCatchBadge) {
      const p = multiCatchBadge.timer / multiCatchBadge.dur;
      const a = p > 0.78 ? (1 - p) / 0.22 : Math.min(1, p * 6);
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(W / 2, H * 0.34);
      ctx.textAlign = "center"; ctx.font = "900 28px sans-serif"; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(0,0,0,0.85)";
      ctx.strokeText(multiCatchBadge.text, 0, -10); ctx.fillStyle = "#7ff5ff"; ctx.fillText(multiCatchBadge.text, 0, -10);
      ctx.font = "900 40px sans-serif"; ctx.strokeText(multiCatchBadge.sub, 0, 32);
      ctx.fillStyle = "#fff176"; ctx.fillText(multiCatchBadge.sub, 0, 32); ctx.restore();
    }

    if (bigWinBadge) {
      const p = bigWinBadge.timer / bigWinBadge.dur;
      const a = p > 0.8 ? (1 - p) / 0.2 : Math.min(1, p * 5);
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(W / 2, H / 2 - 40);
      ctx.save(); ctx.rotate(worldTime * 3); ctx.strokeStyle = "rgba(255,224,90,0.85)"; ctx.lineWidth = 4; ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.arc(0, 0, 86, 0, TWO_PI); ctx.stroke(); ctx.restore();
      ctx.textAlign = "center"; ctx.font = "900 30px sans-serif"; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.strokeText(bigWinBadge.text, 0, -8); ctx.fillStyle = "#ffe875"; ctx.fillText(bigWinBadge.text, 0, -8);
      ctx.font = "900 36px sans-serif"; ctx.strokeText(bigWinBadge.sub, 0, 32); ctx.fillStyle = "#fff"; ctx.fillText(bigWinBadge.sub, 0, 32); ctx.restore();
    }

    if (stageBanner) {
      const p = stageBanner.timer / stageBanner.dur;
      const a = p < 0.15 ? p / 0.15 : p > 0.8 ? (1 - p) / 0.2 : 1;
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = "rgba(2,14,30,0.74)"; ctx.fillRect(0, H / 2 - 64, W, 128);
      ctx.fillStyle = "rgba(110,232,255,0.72)"; ctx.fillRect(0, H / 2 - 64, W, 3); ctx.fillRect(0, H / 2 + 61, W, 3);
      ctx.textAlign = "center"; ctx.font = "900 22px sans-serif"; ctx.fillStyle = "#7cf2ff"; ctx.fillText(stageBanner.title, W / 2, H / 2 - 18);
      ctx.font = "900 42px sans-serif"; ctx.fillStyle = "#ffe680"; ctx.fillText(stageBanner.sub, W / 2, H / 2 + 30); ctx.restore();
    }

    if (alertBanner) {
      const p = alertBanner.timer / alertBanner.dur;
      const a = p < 0.15 ? p / 0.15 : p > 0.8 ? (1 - p) / 0.2 : 1;
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = "rgba(140,22,34,0.8)"; ctx.fillRect(W / 2 - 290, 96, 580, 44);
      ctx.strokeStyle = "#ffd666"; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 290, 96, 580, 44);
      ctx.textAlign = "center"; ctx.font = "900 20px sans-serif"; ctx.fillStyle = "#fff3c2"; ctx.fillText(alertBanner.text, W / 2, 125); ctx.restore();
    }

    if (screenFlashAlpha > 0.01) {
      ctx.fillStyle = "rgba(255, 255, 235, " + screenFlashAlpha.toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    if (FH.Roulette.hasActiveOverlay()) FH.Roulette.render(ctx, W, H);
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
  // UI同期・全50種図鑑・設定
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
    el.stageProgressBar.style.width = Math.min(100, (stageElapsed / FH.STAGE_DURATION_SEC) * 100).toFixed(1) + "%";

    const ch = Math.floor(getLaserCharge());
    const tierObj = FH.getLaserTier(ch);
    const barPct = ch < 100 ? ch : Math.min(100, (ch / FH.LASER_MAX_CHARGE) * 100);
    el.laserBarFill.style.width = Math.max(ch > 0 ? 4 : 0, barPct).toFixed(1) + "%";
    el.laserPctText.textContent = ch.toLocaleString() + "%";
    el.laserBtn.disabled = ch < FH.LASER_MIN_FIRE;
    el.laserBtn.className = "laser-btn" + (tierObj ? " tier-" + tierObj.tier : "") + (laserArmed ? " armed" : "");
    el.laserTierTag.textContent = tierObj ? tierObj.name : "チャージ中";
    el.laserHintText.textContent = ch < 100 ? "100%で発射" : (save.settings.laserMode === "single" ? "100%発射" : "全消費で発射");
    el.laserModeText.textContent = save.settings.laserMode === "single" ? "100%" : "全消費";
    el.laserModeBtn.classList.toggle("mode-single", save.settings.laserMode === "single");
    el.laserReadyChip.classList.toggle("hidden", !laserArmed);

    if (feverTimer > 0) {
      el.feverChip.classList.remove("hidden");
      el.feverTimerText.textContent = feverTimer.toFixed(1) + "s";
    } else el.feverChip.classList.add("hidden");

    if (comboCount >= 2) {
      el.comboChip.classList.remove("hidden");
      el.comboCountText.textContent = String(comboCount);
    } else el.comboChip.classList.add("hidden");

    if (freezeTimer > 0) {
      el.freezeChip.classList.remove("hidden");
      el.freezeTimerText.textContent = freezeTimer.toFixed(1) + "s";
    } else el.freezeChip.classList.add("hidden");
  }

  function syncHud() {
    syncMedalHud();
    const bet = getBet();
    el.betValue.textContent = bet;
    el.netSizeText.textContent = "網" + FH.getNetRadius(bet);
    el.autoFireBtn.classList.toggle("active", !!save.settings.autoFire);
    el.autoFireBtn.setAttribute("aria-pressed", String(!!save.settings.autoFire));
    el.autoFireState.textContent = save.settings.autoFire ? "ON" : "OFF";
    el.lockOnBtn.classList.toggle("active-lock", lockOnMode);
    el.lockOnBtn.setAttribute("aria-pressed", String(lockOnMode));
    el.lockOnState.textContent = lockOnMode ? "ON" : "OFF";
    el.dexCount.textContent = FH.Storage.getDiscoveredCount() + "/" + FH.FISH_SPECS.length;
    el.muteQuickBtn.textContent = save.settings.muted ? "🔇 消音" : "🔊 音ON";
    el.muteQuickBtn.setAttribute("aria-pressed", String(save.settings.muted));
    syncHudLight();
  }

  function syncSettingsUI() {
    el.rtpGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.rtp === save.settings.rtpMode));
    el.probGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.prob === save.settings.probDisplay));
    el.cpuGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", Number(b.dataset.cpu) === save.settings.cpuCount));
    el.qualityGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.quality === save.settings.quality));
    el.soundGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", (b.dataset.muted === "true") === save.settings.muted));
    el.statBestWin.textContent = save.bestSingleWin.toLocaleString();
    el.statTotalCaught.textContent = save.totalCaught.toLocaleString();
    el.statMaxCombo.textContent = String(save.maxCombo || 0);
    el.statVisitedStages.textContent = save.visitedStages.length + " / " + FH.STAGES.length;
    el.statDexProgress.textContent = FH.Storage.getDiscoveredCount() + " / " + FH.FISH_SPECS.length;
    el.statLaserCharge.textContent = Math.floor(getLaserCharge()).toLocaleString() + "%";
  }

  function renderDex() {
    const disc = FH.Storage.getDiscoveredCount();
    el.dexSummaryText.textContent = "発見 " + disc + " / " + FH.FISH_SPECS.length + " ・ 総捕獲 " + save.totalCaught.toLocaleString();
    el.dexGrid.innerHTML = "";
    const list = FH.FISH_SPECS.filter((s) => activeDexCat === "all" || s.category === activeDexCat);
    list.forEach((spec) => {
      const entry = save.dex[spec.id] || { discovered: false, caught: 0, bestRouletteMult: 0 };
      const card = document.createElement("div");
      card.className = "dex-card" + (spec.category === "boss" ? " boss-card" : spec.category === "special" ? " special-card" : "") + (entry.discovered ? "" : " undiscovered");
      const thumbUrl = FH.Renderer.getThumbnailDataURL(spec.id);
      const bestLine = spec.category === "boss" ? "最高ﾙｰﾚｯﾄ: <strong>" + (entry.bestRouletteMult ? "+" + entry.bestRouletteMult : "-") + "</strong><br/>" : "";
      const nameTxt = entry.discovered ? spec.name : "？？？";
      card.innerHTML =
        '<div class="dex-thumb-wrap"><img class="dex-thumb" src="' + thumbUrl + '" alt="' + nameTxt + '" /></div>' +
        '<div class="dex-name-row"><span class="dex-name">' + nameTxt + '</span><span class="dex-mult">' + spec.multLabel + '</span></div>' +
        '<div class="dex-meta">捕獲: <strong>' + entry.caught + '</strong> 回<br/>' + bestLine + '主な海域: ' + spec.favoredStages.join("・") + '</div>';
      el.dexGrid.appendChild(card);
    });
  }

  function changeBet(delta) {
    const next = Math.max(0, Math.min(FH.BET_STEPS.length - 1, save.betIndex + delta));
    if (next !== save.betIndex) {
      save.betIndex = next;
      FH.Storage.markDirty(); FH.Storage.flush(true);
      syncHud();
    }
  }

  function toggleMute() {
    save.settings.muted = !save.settings.muted;
    FH.Audio.setMuted(save.settings.muted);
    FH.Storage.markDirty(); FH.Storage.flush(true);
    syncHud(); syncSettingsUI();
  }

  function grantRefill() {
    save.medals += FH.REFILL_AMOUNT;
    FH.Storage.markDirty(); FH.Storage.flush(true);
    addFloatingText(W / 2, H / 2, "+" + FH.REFILL_AMOUNT + " 無料補充!", "#7effbe", 26);
    if (FH.Audio) FH.Audio.playCoin(true, 4);
    syncHud();
  }

  function toggleLaserArmed() {
    if (getLaserCharge() >= FH.LASER_MIN_FIRE && !FH.Roulette.hasActiveOverlay() && !laserBeam) {
      laserArmed = !laserArmed;
      syncHudLight();
    }
  }

  function bindEvents() {
    global.addEventListener("resize", resizeCanvas);

    el.startBtn.addEventListener("click", () => {
      FH.Audio.unlock(getCurrentStage().ambientType);
      FH.Audio.setMuted(save.settings.muted);
      el.titleOverlay.classList.add("hidden");
      started = true; stageElapsed = 0;
      stageBanner = { title: "START!", sub: getCurrentStage().name, timer: 0, dur: 1.9 };
      if (FH.Audio) FH.Audio.playStageChange();
      spawnOpeningRushBurst(getCurrentStage());
      syncHud();
    });

    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (!started) return;
      FH.Audio.unlock(getCurrentStage().ambientType);
      if (FH.Roulette.hasActiveOverlay()) { FH.Roulette.trySkip(); return; }
      const pt = toLogicalCoords(e.clientX, e.clientY);
      pointerX = pt.x; pointerY = pt.y;

      if (laserArmed) { fireLaserBeam(pt.x, pt.y); return; }
      if (lockOnMode) {
        let best = null, bestD = 9999;
        for (let i = 0; i < fishes.length; i++) {
          const f = fishes[i], d = Math.hypot(f.x - pt.x, f.y - pt.y);
          if (d <= f.spec.radius + 20 && d < bestD) { best = f; bestD = d; }
        }
        if (best) { lockedFishId = best.id; addFloatingText(best.x, best.y - best.spec.radius - 8, "LOCK!", "#ffbe5c", 16); }
      }
      pointerDown = true;
      if (!laserBeam && fireCooldown <= 0) { firePlayerBullet(); fireCooldown = feverTimer > 0 ? 0.13 : 0.165; }
    });

    canvas.addEventListener("pointermove", (e) => {
      const pt = toLogicalCoords(e.clientX, e.clientY);
      pointerX = pt.x; pointerY = pt.y;
    });
    const endPtr = () => { pointerDown = false; };
    canvas.addEventListener("pointerup", endPtr);
    canvas.addEventListener("pointercancel", endPtr);
    canvas.addEventListener("pointerleave", endPtr);

    el.betMinusBtn.addEventListener("click", () => changeBet(-1));
    el.betPlusBtn.addEventListener("click", () => changeBet(1));
    el.refillBtn.addEventListener("click", grantRefill);
    el.refillInSettingsBtn.addEventListener("click", grantRefill);
    el.muteQuickBtn.addEventListener("click", toggleMute);
    el.laserBtn.addEventListener("click", toggleLaserArmed);
    el.laserModeBtn.addEventListener("click", () => {
      save.settings.laserMode = save.settings.laserMode === "all" ? "single" : "all";
      FH.Storage.markDirty(); FH.Storage.flush(true);
      syncHudLight();
    });

    el.autoFireBtn.addEventListener("click", () => { save.settings.autoFire = !save.settings.autoFire; FH.Storage.markDirty(); syncHud(); });
    el.lockOnBtn.addEventListener("click", () => { lockOnMode = !lockOnMode; if (!lockOnMode) lockedFishId = null; syncHud(); });

    el.settingsBtn.addEventListener("click", () => { pausedModal = true; syncSettingsUI(); el.settingsModal.classList.remove("hidden"); });
    el.closeSettingsBtn.addEventListener("click", () => { pausedModal = false; el.settingsModal.classList.add("hidden"); });
    el.encyclopediaBtn.addEventListener("click", () => { pausedModal = true; renderDex(); el.encyclopediaModal.classList.remove("hidden"); });
    el.closeDexBtn.addEventListener("click", () => { pausedModal = false; el.encyclopediaModal.classList.add("hidden"); });

    el.rtpGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-rtp]"); if (!b) return; save.settings.rtpMode = b.dataset.rtp; FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); });
    el.probGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-prob]"); if (!b) return; save.settings.probDisplay = b.dataset.prob; FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); });
    el.cpuGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-cpu]"); if (!b) return; save.settings.cpuCount = Number(b.dataset.cpu); FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); });
    el.qualityGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-quality]"); if (!b) return; save.settings.quality = b.dataset.quality; FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); });
    el.soundGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-muted]"); if (!b) return; save.settings.muted = b.dataset.muted === "true"; FH.Audio.setMuted(save.settings.muted); FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); syncHud(); });
    el.nextStageNowBtn.addEventListener("click", () => {
      el.settingsModal.classList.add("hidden"); pausedModal = false;
      if (started && !FH.Roulette.isActive()) triggerNextStage(true);
      else if (started) pendingStageSwitch = true;
    });

    el.resetSaveBtn.addEventListener("click", () => el.confirmResetModal.classList.remove("hidden"));
    el.cancelResetBtn.addEventListener("click", () => el.confirmResetModal.classList.add("hidden"));
    el.confirmResetBtn.addEventListener("click", () => {
      save = FH.Storage.reset(); FH.Audio.setMuted(save.settings.muted);
      comboCount = 0; comboTimer = 0; feverTimer = 0; laserArmed = false;
      el.confirmResetModal.classList.add("hidden"); syncSettingsUI(); syncHud(); renderDex();
    });

    el.dexTabs.addEventListener("click", (e) => {
      const tab = e.target.closest("button[data-cat]"); if (!tab) return;
      activeDexCat = tab.dataset.cat;
      el.dexTabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === tab));
      renderDex();
    });

    global.addEventListener("keydown", (e) => {
      if (e.repeat && e.code === "Space") return;
      if (e.code === "Space") {
        e.preventDefault();
        if (FH.Roulette.hasActiveOverlay()) { FH.Roulette.trySkip(); return; }
        spaceHeld = true;
      } else if (e.code === "ArrowLeft" || e.code === "KeyQ") changeBet(-1);
      else if (e.code === "ArrowRight" || e.code === "KeyE") changeBet(1);
      else if (e.code === "KeyL") { lockOnMode = !lockOnMode; if (!lockOnMode) lockedFishId = null; syncHud(); }
      else if (e.code === "KeyZ") toggleLaserArmed();
    });
    global.addEventListener("keyup", (e) => { if (e.code === "Space") spaceHeld = false; });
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
          activeObj.rewardMedals, // 等倍報酬
          activeObj.spec.id,
          activeObj.winnerSector.value,
          W / 2, H / 2,
          activeObj.isTop2 ? 48 : 26,
          false,
          false
        );
        shakeMag = activeObj.isTop2 ? 14 : 8;
        if (activeObj.isTop2) spawnConfetti(W / 2, H / 2 - 20, 72);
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

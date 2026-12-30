/* フィッシュハンター Web Party — ワイド1920x1080・5難易度・レーザー10→1%最大5s/5回判定・4人・全50種 */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});

  // ワイドステージ（面積2.25倍！4人でもゆったり泳ぐ）
  FH.LOGICAL_WIDTH = 1920;
  FH.LOGICAL_HEIGHT = 1080;

  FH.BET_STEPS = [1, 2, 5, 10, 20, 50, 100];
  FH.DEFAULT_BET_INDEX = 2; // BET = 5
  FH.INITIAL_MEDALS = 500;
  FH.REFILL_AMOUNT = 300;
  FH.REFILL_THRESHOLD = 100;

  FH.PLAYER_THEMES = [
    { id: 0, label: "P1", color: "#ffd45a", dark: "#664000", bullet: "#ffe05c", netKey: "netGold" },
    { id: 1, label: "P2", color: "#ff6b7a", dark: "#661220", bullet: "#ff8c9a", netKey: "netCoral" },
    { id: 2, label: "P3", color: "#4de09d", dark: "#0a4c2d", bullet: "#75f5ba", netKey: "netGreen" },
    { id: 3, label: "P4", color: "#c67dff", dark: "#3f1468", bullet: "#daa8ff", netKey: "netRainbow" }
  ];

  // 案A：BET等倍固定・BETが増えるほど網の実判定半径が大きく拡大
  FH.NET_RADIUS_BY_BET = {
    1: 42,
    2: 56,
    5: 76,
    10: 100,
    20: 130,
    50: 170,
    100: 220
  };
  FH.getNetRadius = function (bet) {
    return FH.NET_RADIUS_BY_BET[bet] || Math.round(36 + Math.pow(Math.max(1, bet), 0.37) * 32);
  };

  // 5段階難易度・出やすさモード（超激辛〜ドーパミン）
  FH.RTP_MODES = {
    hell: {
      id: "hell", label: "超激辛 45%", shortLabel: "超激辛", cssClass: "mode-hell",
      rtp: 0.45, multiSplitPower: 1.0, densityScale: 0.85, spawnScale: 1.15,
      formationBoost: 0.80, feverTrigger: 26, feverBonus: 0.10, laserGainScale: 0.72,
      bossCapBonus: -1, specialCapBonus: -1
    },
    hard: {
      id: "hard", label: "激辛 72%", shortLabel: "激辛", cssClass: "mode-hard",
      rtp: 0.72, multiSplitPower: 0.95, densityScale: 0.96, spawnScale: 1.04,
      formationBoost: 0.92, feverTrigger: 22, feverBonus: 0.15, laserGainScale: 0.86,
      bossCapBonus: 0, specialCapBonus: 0
    },
    normal: {
      id: "normal", label: "標準 90%", shortLabel: "標準", cssClass: "mode-normal",
      rtp: 0.90, multiSplitPower: 0.88, densityScale: 1.0, spawnScale: 1.0,
      formationBoost: 1.0, feverTrigger: 16, feverBonus: 0.20, laserGainScale: 1.0,
      bossCapBonus: 0, specialCapBonus: 0
    },
    sweet: {
      id: "sweet", label: "甘口 108%", shortLabel: "甘口", cssClass: "mode-sweet",
      rtp: 1.08, multiSplitPower: 0.45, densityScale: 1.24, spawnScale: 0.78,
      formationBoost: 1.25, feverTrigger: 12, feverBonus: 0.28, laserGainScale: 1.25,
      bossCapBonus: 1, specialCapBonus: 1
    },
    dopamine: {
      id: "dopamine", label: "ドーパミン", shortLabel: "ドーパミン", cssClass: "mode-dopamine",
      rtp: 1.65, multiSplitPower: 0.0, densityScale: 1.85, spawnScale: 0.44,
      formationBoost: 1.65, feverTrigger: 8, feverBonus: 0.45, laserGainScale: 1.90,
      bossCapBonus: 2, specialCapBonus: 2
    }
  };

  // 品質別オブジェクト上限（ultra = 超軽量）
  FH.QUALITY_LIMITS = {
    standard: { maxBulletsPlayer: 44, maxBulletsCpu: 24, maxParticles: 260, maxCoins: 120, maxTexts: 56, maxNets: 36, maxProbPopupsPerNet: 8, maxConfetti: 120, bubbles: 46, bgFish: 16, dprMax: 1.75 },
    light:    { maxBulletsPlayer: 32, maxBulletsCpu: 16, maxParticles: 110, maxCoins: 60,  maxTexts: 32, maxNets: 22, maxProbPopupsPerNet: 6, maxConfetti: 48,  bubbles: 20, bgFish: 0,  dprMax: 1.25 },
    ultra:    { maxBulletsPlayer: 26, maxBulletsCpu: 10, maxParticles: 34,  maxCoins: 20,  maxTexts: 16, maxNets: 14, maxProbPopupsPerNet: 4, maxConfetti: 0,   bubbles: 7,  bgFish: 0,  dprMax: 1.0 }
  };
  FH.LIMITS = { maxBulletBounces: 28, maxBossesOnScreen: 4, maxSpecialsOnScreen: 3 };

  // 10000%チャージ貫通レーザー仕様（弱魚10%〜強魚1%、時間1.0s〜最大5.0s、毎秒5回判定）
  FH.LASER_MAX_CHARGE = 10000;
  FH.LASER_MIN_FIRE = 100;
  FH.LASER_HIT_INTERVAL = 0.20; // 毎秒5回判定
  FH.LASER_MIN_DURATION = 1.0;  // 100%時
  FH.LASER_MAX_DURATION = 5.0;  // 10000%時（最大5秒）

  FH.calcLaserDuration = function (pct) {
    const c = Math.max(FH.LASER_MIN_FIRE, Math.min(FH.LASER_MAX_CHARGE, pct || 100));
    return FH.LASER_MIN_DURATION + ((c - FH.LASER_MIN_FIRE) / (FH.LASER_MAX_CHARGE - FH.LASER_MIN_FIRE)) * (FH.LASER_MAX_DURATION - FH.LASER_MIN_DURATION);
  };

  FH.calcLaserHitProb = function (spec) {
    // 一番弱い魚 (expectedMult<=2) = 10%、一番強い魚 (Leviathan E=531) = 1%（対数補間）
    const minM = 2;
    const maxM = 531;
    const m = Math.max(minM, Math.min(maxM, spec.expectedMult || spec.multiplier || 2));
    const t = Math.log(m / minM) / Math.log(maxM / minM);
    return Math.max(0.01, Math.min(0.10, 0.10 - 0.09 * t));
  };

  FH.LASER_TIERS = [
    { tier: 1, min: 100,   max: 499,   name: "シアンビーム",       width: 54,  sweepable: false, bounces: 0, lightning: false, shake: 6,  confetti: 0  },
    { tier: 2, min: 500,   max: 999,   name: "青紫ツイン螺旋砲",   width: 82,  sweepable: false, bounces: 0, lightning: false, shake: 9,  confetti: 12 },
    { tier: 3, min: 1000,  max: 2999,  name: "黄金プラズマ砲",     width: 118, sweepable: true,  bounces: 0, lightning: false, shake: 12, confetti: 24 },
    { tier: 4, min: 3000,  max: 4999,  name: "深紅雷電ハイパー砲", width: 160, sweepable: true,  bounces: 0, lightning: true,  shake: 15, confetti: 42 },
    { tier: 5, min: 5000,  max: 9999,  name: "虹プリズム超新星",   width: 206, sweepable: true,  bounces: 1, lightning: true,  shake: 18, confetti: 68 },
    { tier: 6, min: 10000, max: 10000, name: "Ω OVERDRIVE",       width: 310, sweepable: true,  bounces: 1, lightning: true,  shake: 24, confetti: 110 }
  ];
  FH.getLaserTier = function (pct) {
    if (pct < FH.LASER_MIN_FIRE) return null;
    for (let i = FH.LASER_TIERS.length - 1; i >= 0; i--) {
      if (pct >= FH.LASER_TIERS[i].min) return FH.LASER_TIERS[i];
    }
    return FH.LASER_TIERS[0];
  };

  FH.ROULETTE_CONFIG = {
    introDuration: 0.42,
    spinMainDuration: 2.15,
    suspenseDuration: 1.28,
    promotionPauseDuration: 0.62,
    promotionRespinDuration: 1.20,
    promotionChanceOnTop2: 0.58,
    revealDuration: 1.30,
    queueSpeedFactor: 0.68,
    fullTurnsMin: 5,
    fullTurnsMax: 7,
    nearMissOffsetMin: 0.36,
    nearMissOffsetMax: 0.42,
    safeEdgeMargin: 0.06
  };

  FH.COMBO_WINDOW_SEC = 3.8;
  FH.FEVER_DURATION_SEC = 20.0;
  FH.STAGE_DURATION_SEC = 75;
  FH.STAGE_TRANSITION_SEC = 1.40;

  // ワイド化に合わせたベース目標匹数（密度倍率でさらに増減）
  FH.STAGE_PHASES = {
    rush: {
      id: "rush", label: "開幕ラッシュ", cssClass: "phase-rush",
      startSec: 0, endSec: 15,
      targetFishStandard: 48, targetFishLight: 30, targetFishUltra: 20,
      spawnIntervalScale: 0.42,
      ratios: { small: 0.68, medium: 0.28, boss: 0.01, special: 0.03 },
      formationChance: 0.66
    },
    transition: {
      id: "transition", label: "大物接近", cssClass: "phase-transition",
      startSec: 15, endSec: 28,
      ratios: { small: 0.48, medium: 0.35, boss: 0.11, special: 0.06 },
      formationChance: 0.38
    },
    stable: {
      id: "stable", label: "安定盤面", cssClass: "phase-stable",
      startSec: 28, endSec: 9999,
      targetFishStandard: 34, targetFishLight: 22, targetFishUltra: 15,
      spawnIntervalScale: 0.85,
      ratios: { small: 0.42, medium: 0.32, boss: 0.16, special: 0.10 },
      formationChance: 0.28
    }
  };

  // 全5ステージ定義
  FH.STAGES = [
    {
      id: "coral_reef", index: 0, name: "1. サンゴの浅瀬", shortName: "サンゴの浅瀬",
      palette: { top: "#0e8ab5", mid: "#085d8e", bottom: "#043359", shaft: "rgba(185,250,255,0.16)", ground: "#08344c", accent: "#ff7e8f" },
      ambientType: "reef", signatureBoss: "orca",
      boosts: { clownfish: 2.2, blue_tang: 2.2, butterflyfish: 2.2, longnose: 2.1, damselfish: 2.3, angelfish: 2.1, bannerfish: 2.1, flying_fish: 2.0, turtle: 2.2, napoleon: 2.1, orca: 2.0, whale_shark: 1.9, fever_fish: 1.8 }
    },
    {
      id: "kelp_forest", index: 1, name: "2. 海藻の森", shortName: "海藻の森",
      palette: { top: "#0c6f6d", mid: "#074b52", bottom: "#032632", shaft: "rgba(165,255,215,0.14)", ground: "#042529", accent: "#48b57d" },
      ambientType: "kelp", signatureBoss: "great_white",
      boosts: { sardine: 2.4, seahorse: 2.3, porcupinefish: 2.0, red_snapper: 2.1, betta: 2.1, tiger_puffer: 2.1, octopus: 2.2, reef_squid: 2.0, barracuda: 2.1, sunfish: 2.0, bluefin: 2.2, great_white: 2.0, whale_shark: 1.8 }
    },
    {
      id: "sunken_wreck", index: 2, name: "3. 沈没船の墓場", shortName: "沈没船の墓場",
      palette: { top: "#1f4e6d", mid: "#12324a", bottom: "#071828", shaft: "rgba(155,210,232,0.11)", ground: "#091824", accent: "#8aa7bf" },
      ambientType: "wreck", signatureBoss: "coelacanth",
      boosts: { moray: 2.3, hammerhead: 2.1, sawshark: 2.2, lionfish: 2.0, boxfish: 2.1, spiny_lobster: 2.2, squirrelfish: 2.1, great_white: 2.0, coelacanth: 2.3, megalodon: 2.0, laser_fish: 1.8 }
    },
    {
      id: "volcanic_vent", index: 3, name: "4. 海底火山・熱水地帯", shortName: "海底火山",
      palette: { top: "#10284c", mid: "#172038", bottom: "#2b161b", shaft: "rgba(255,165,92,0.10)", ground: "#1d0d10", accent: "#ff6b35" },
      ambientType: "volcano", signatureBoss: "golden_whale",
      boosts: { squirrelfish: 2.2, lionfish: 2.2, marlin: 2.1, moray: 2.1, barracuda: 2.0, spiny_lobster: 2.1, bomb_crab: 2.4, laser_fish: 2.1, golden_whale: 2.2, megalodon: 2.1, blue_whale: 1.9 }
    },
    {
      id: "abyssal_zone", index: 4, name: "5. 深海の神秘", shortName: "深海の神秘",
      palette: { top: "#09183e", mid: "#07112e", bottom: "#04081c", shaft: "rgba(130,145,255,0.08)", ground: "#040718", accent: "#72f7ff" },
      ambientType: "abyss", signatureBoss: "leviathan",
      boosts: { reef_squid: 2.1, manta: 2.1, anglerfish: 2.5, moon_jelly: 2.3, thunder_jelly: 2.3, freeze_star: 2.2, blackhole_jelly: 2.5, giant_squid: 2.2, oarfish: 2.2, kraken: 2.1, leviathan: 2.3, blue_whale: 1.8 }
    }
  ];

  FH.calcExpectedMult = function (sectors) {
    let totalW = 0, sum = 0;
    for (let i = 0; i < sectors.length; i++) { totalW += sectors[i].weight; sum += sectors[i].value * sectors[i].weight; }
    return totalW > 0 ? sum / totalW : 50;
  };

  function makeSector(value, weight, tier) {
    const palettes = {
      low: { bg: "#175a8a", edge: "#58b6f2", text: "#eef9ff" },
      mid: { bg: "#138068", edge: "#53e0b5", text: "#f2fff8" },
      high: { bg: "#b85b11", edge: "#ffb64c", text: "#fff7e0" },
      super: { bg: "#b5283d", edge: "#ff8c9e", text: "#fff5f7" },
      gold: { bg: "#c99208", edge: "#ffe87a", text: "#261500" },
      jackpot: { bg: "rainbow", edge: "#ffffff", text: "#1f0e00", isRainbow: true }
    };
    const p = palettes[tier] || palettes.low;
    return { value, weight, tier, bg: p.bg, edge: p.edge, text: p.text, isRainbow: !!p.isRainbow, isTop2: tier === "gold" || tier === "jackpot" };
  }

  FH.ROULETTE_WHEELS = {
    great_white:  [makeSector(150,2,"jackpot"),makeSector(40,25,"low"),makeSector(80,8,"high"),makeSector(30,20,"low"),makeSector(100,5,"gold"),makeSector(50,25,"mid"),makeSector(60,15,"mid")],
    giant_squid:  [makeSector(200,2,"jackpot"),makeSector(50,25,"low"),makeSector(100,8,"high"),makeSector(40,20,"low"),makeSector(150,5,"gold"),makeSector(60,25,"mid"),makeSector(80,15,"mid")],
    orca:         [makeSector(250,2,"jackpot"),makeSector(60,25,"low"),makeSector(120,8,"high"),makeSector(50,20,"low"),makeSector(180,5,"gold"),makeSector(80,25,"mid"),makeSector(100,15,"mid")],
    golden_whale: [makeSector(300,2,"jackpot"),makeSector(80,25,"low"),makeSector(150,8,"high"),makeSector(60,20,"low"),makeSector(200,5,"gold"),makeSector(100,25,"mid"),makeSector(120,15,"mid")],
    oarfish:      [makeSector(400,2,"jackpot"),makeSector(100,25,"low"),makeSector(200,8,"high"),makeSector(80,20,"low"),makeSector(300,5,"gold"),makeSector(120,25,"mid"),makeSector(150,15,"mid")],
    whale_shark:  [makeSector(500,2,"jackpot"),makeSector(120,24,"low"),makeSector(220,10,"high"),makeSector(100,18,"low"),makeSector(350,4,"gold"),makeSector(150,26,"mid"),makeSector(180,16,"mid")],
    coelacanth:   [makeSector(600,2,"jackpot"),makeSector(150,24,"low"),makeSector(260,10,"high"),makeSector(120,18,"low"),makeSector(400,4,"gold"),makeSector(180,26,"mid"),makeSector(220,16,"mid")],
    kraken:       [makeSector(800,1,"jackpot"),makeSector(150,22,"low"),makeSector(300,10,"high"),makeSector(100,18,"low"),makeSector(500,3,"gold"),makeSector(200,25,"mid"),makeSector(400,6,"super"),makeSector(250,15,"mid")],
    megalodon:    [makeSector(1000,1,"jackpot"),makeSector(200,22,"low"),makeSector(400,10,"high"),makeSector(150,18,"low"),makeSector(700,3,"gold"),makeSector(250,25,"mid"),makeSector(500,6,"super"),makeSector(300,15,"mid")],
    blue_whale:   [makeSector(1200,1,"jackpot"),makeSector(250,22,"low"),makeSector(480,10,"high"),makeSector(200,18,"low"),makeSector(800,3,"gold"),makeSector(300,25,"mid"),makeSector(600,6,"super"),makeSector(380,15,"mid")],
    leviathan:    [makeSector(2000,1,"jackpot"),makeSector(350,20,"low"),makeSector(750,10,"high"),makeSector(300,18,"low"),makeSector(1200,3,"gold"),makeSector(450,24,"mid"),makeSector(900,8,"super"),makeSector(600,16,"mid")]
  };

  // 全50種マスター定義
  FH.FISH_SPECS = [
    // A. 小魚（17種）
    { id: "clownfish",     name: "カクレクマノミ",     category: "small", multiplier: 2, speed: [86, 128],  radius: 22, drawW: 68,  drawH: 42, baseWeight: 18, swimMode: "body_wave", schoolSize: [3, 6], favoredStages: ["サンゴの浅瀬"], desc: "白い3本帯が鮮やかな人気者。" },
    { id: "sardine",       name: "マイワシ",           category: "small", multiplier: 2, speed: [128, 182], radius: 18, drawW: 60,  drawH: 24, baseWeight: 20, swimMode: "body_wave", schoolSize: [5, 8], favoredStages: ["海藻の森"], desc: "銀青の流線型。大群で旋回する。" },
    { id: "damselfish",    name: "ルリスズメダイ",     category: "small", multiplier: 2, speed: [110, 158], radius: 19, drawW: 56,  drawH: 34, baseWeight: 18, swimMode: "body_wave", schoolSize: [5, 8], favoredStages: ["サンゴの浅瀬"], desc: "コバルトブルーに輝く俊敏な小魚。" },
    { id: "yellow_tang",   name: "キイロハギ",         category: "small", multiplier: 3, speed: [88, 130],  radius: 23, drawW: 70,  drawH: 54, baseWeight: 15, swimMode: "body_wave", schoolSize: [3, 5], favoredStages: ["サンゴの浅瀬", "海藻の森"], desc: "レモンイエローの扁平ボディ。" },
    { id: "blue_tang",     name: "ナンヨウハギ",       category: "small", multiplier: 3, speed: [94, 136],  radius: 24, drawW: 72,  drawH: 48, baseWeight: 15, swimMode: "body_wave", schoolSize: [3, 5], favoredStages: ["サンゴの浅瀬"], desc: "ロイヤルブルーに鮮黄の三角尾。" },
    { id: "flying_fish",   name: "トビウオ",           category: "small", multiplier: 3, speed: [142, 205], radius: 22, drawW: 78,  drawH: 42, baseWeight: 14, swimMode: "body_wave", schoolSize: [3, 5], favoredStages: ["サンゴの浅瀬"], desc: "長い翼のような胸びれで斜め高速滑空。", dashy: true },
    { id: "butterflyfish", name: "チョウチョウウオ",   category: "small", multiplier: 4, speed: [78, 114],  radius: 25, drawW: 74,  drawH: 56, baseWeight: 13, swimMode: "body_wave", schoolSize: [2, 4], favoredStages: ["サンゴの浅瀬"], desc: "偽目玉模様と斜め縞の蝶魚。" },
    { id: "boxfish",       name: "コンゴウフグ",       category: "small", multiplier: 4, speed: [64, 92],   radius: 24, drawW: 68,  drawH: 44, baseWeight: 12, swimMode: "body_wave", schoolSize: [2, 3], favoredStages: ["沈没船の墓場"], desc: "箱型の体に小さな角と青白い水玉。" },
    { id: "angelfish",     name: "エンゼルフィッシュ", category: "small", multiplier: 4, speed: [74, 108],  radius: 26, drawW: 68,  drawH: 74, baseWeight: 13, swimMode: "body_wave", schoolSize: [2, 4], favoredStages: ["サンゴの浅瀬"], desc: "上下に長く伸びる優雅な縦縞ヒレ。" },
    { id: "porcupinefish", name: "ハリセンボン",       category: "small", multiplier: 5, speed: [66, 98],   radius: 27, drawW: 76,  drawH: 54, baseWeight: 11, swimMode: "body_wave", schoolSize: [1, 3], favoredStages: ["海藻の森"], desc: "トゲと丸みが愛らしいスイマー。" },
    { id: "longnose",      name: "フエヤッコダイ",     category: "small", multiplier: 5, speed: [84, 118],  radius: 26, drawW: 86,  drawH: 52, baseWeight: 11, swimMode: "body_wave", schoolSize: [2, 4], favoredStages: ["サンゴの浅瀬"], desc: "ピンセット状の細長い吻が特徴。" },
    { id: "betta",         name: "ベタ",               category: "small", multiplier: 5, speed: [66, 96],   radius: 25, drawW: 86,  drawH: 64, baseWeight: 11, swimMode: "body_wave", schoolSize: [1, 2], favoredStages: ["海藻の森"], desc: "真紅と紫のベール尾がひらめく。" },
    { id: "lionfish",      name: "ミノカサゴ",         category: "small", multiplier: 6, speed: [60, 88],   radius: 29, drawW: 94,  drawH: 66, baseWeight: 10, swimMode: "body_wave", schoolSize: [1, 2], favoredStages: ["沈没船の墓場", "海底火山"], desc: "扇状に広がる透過毒棘ひれ。" },
    { id: "squirrelfish",  name: "アカマツカサ",       category: "small", multiplier: 6, speed: [80, 112],  radius: 27, drawW: 82,  drawH: 48, baseWeight: 10, swimMode: "body_wave", schoolSize: [2, 3], favoredStages: ["沈没船の墓場", "海底火山"], desc: "真紅の網目鱗とくっきり大瞳。" },
    { id: "tiger_puffer",  name: "トラフグ",           category: "small", multiplier: 6, speed: [68, 100],  radius: 28, drawW: 82,  drawH: 56, baseWeight: 10, swimMode: "body_wave", schoolSize: [1, 2], favoredStages: ["海藻の森"], desc: "被弾でぷっくり膨らむ白腹の虎斑。" },
    { id: "bannerfish",    name: "ハタタテダイ",       category: "small", multiplier: 7, speed: [74, 108],  radius: 27, drawW: 82,  drawH: 78, baseWeight: 9,  swimMode: "body_wave", schoolSize: [2, 3], favoredStages: ["サンゴの浅瀬"], desc: "白く長くたなびく旗状背びれ。" },
    { id: "seahorse",      name: "タツノオトシゴ",     category: "small", multiplier: 8, speed: [52, 78],   radius: 25, drawW: 50,  drawH: 84, baseWeight: 8,  swimMode: "seahorse",  schoolSize: [1, 2], favoredStages: ["海藻の森"], desc: "縦向き姿勢で漂う黄金外殻。" },
    // B. 中型（16種）
    { id: "turtle",        name: "アオウミガメ",         category: "medium", multiplier: 10, speed: [54, 82],   radius: 36, drawW: 118, drawH: 80,  baseWeight: 14, swimMode: "turtle",  schoolSize: [1, 2], favoredStages: ["サンゴの浅瀬"], desc: "六角甲板の甲羅と羽ばたく前足。" },
    { id: "octopus",       name: "マダコ",               category: "medium", multiplier: 10, speed: [60, 92],   radius: 34, drawW: 116, drawH: 76,  baseWeight: 13, swimMode: "octopus", schoolSize: [1, 2], favoredStages: ["海藻の森"], desc: "吸盤の腕がうねりながら滑空。" },
    { id: "moon_jelly",    name: "ミズクラゲ",           category: "medium", multiplier: 10, speed: [44, 68],   radius: 34, drawW: 94,  drawH: 106, baseWeight: 12, swimMode: "moon_jelly", schoolSize: [2, 3], favoredStages: ["深海の神秘"], desc: "4つの光る紋を持つ透明ドーム。" },
    { id: "reef_squid",    name: "アオリイカ",           category: "medium", multiplier: 12, speed: [84, 128],  radius: 33, drawW: 126, drawH: 54,  baseWeight: 12, swimMode: "squid",   schoolSize: [1, 3], favoredStages: ["海藻の森", "深海の神秘"], desc: "偏光ラインが煌めく半透明ボディ。" },
    { id: "spiny_lobster", name: "伊勢エビ",             category: "medium", multiplier: 14, speed: [74, 120],  radius: 35, drawW: 128, drawH: 64,  baseWeight: 11, swimMode: "lobster", schoolSize: [1, 2], favoredStages: ["沈没船の墓場", "海底火山"], desc: "真紅の装甲と長い触角。瞬発バック。", dashy: true },
    { id: "manta",         name: "エイ／マンタ",         category: "medium", multiplier: 15, speed: [64, 96],   radius: 42, drawW: 144, drawH: 98,  baseWeight: 11, swimMode: "manta",   schoolSize: [1, 1], favoredStages: ["深海の神秘"], desc: "大きく波打つ菱形翼と鞭尾。" },
    { id: "red_snapper",   name: "マダイ",               category: "medium", multiplier: 15, speed: [74, 108],  radius: 34, drawW: 118, drawH: 74,  baseWeight: 11, swimMode: "body_wave", schoolSize: [1, 2], favoredStages: ["海藻の森"], desc: "桜紅の体色に蒼い星点がきらめく。" },
    { id: "barracuda",     name: "バラクーダ",           category: "medium", multiplier: 16, speed: [126, 178], radius: 34, drawW: 156, drawH: 46,  baseWeight: 10, swimMode: "body_wave", schoolSize: [2, 3], favoredStages: ["海藻の森", "海底火山"], desc: "細長い銀槍ボディで高速突進。", dashy: true },
    { id: "napoleon",      name: "ナポレオンフィッシュ", category: "medium", multiplier: 18, speed: [58, 88],   radius: 40, drawW: 138, drawH: 84,  baseWeight: 9,  swimMode: "body_wave", schoolSize: [1, 1], favoredStages: ["サンゴの浅瀬"], desc: "大きなコブ額と青緑迷彩。" },
    { id: "sunfish",       name: "マンボウ",             category: "medium", multiplier: 18, speed: [44, 66],   radius: 46, drawW: 118, drawH: 134, baseWeight: 9,  swimMode: "sunfish", schoolSize: [1, 1], favoredStages: ["海藻の森"], desc: "縦長の円盤ボディでゆったり浮遊。" },
    { id: "marlin",        name: "カジキ",               category: "medium", multiplier: 20, speed: [122, 174], radius: 38, drawW: 162, drawH: 76,  baseWeight: 9,  swimMode: "body_wave", schoolSize: [1, 1], favoredStages: ["海底火山"], desc: "鋭い吻と帆のような背びれで突切る。", dashy: true },
    { id: "moray",         name: "ウツボ",               category: "medium", multiplier: 22, speed: [74, 108],  radius: 36, drawW: 168, drawH: 58,  baseWeight: 9,  swimMode: "serpent", schoolSize: [1, 1], favoredStages: ["沈没船の墓場", "海底火山"], desc: "大きくS字にうねる細長い狩人。" },
    { id: "anglerfish",    name: "チョウチンアンコウ",   category: "medium", multiplier: 24, speed: [52, 80],   radius: 38, drawW: 122, drawH: 88,  baseWeight: 9,  swimMode: "angler",  schoolSize: [1, 1], favoredStages: ["深海の神秘"], desc: "暗闇に浮かぶ発光提灯と針状の歯。" },
    { id: "hammerhead",    name: "シュモクザメ",         category: "medium", multiplier: 25, speed: [80, 114],  radius: 43, drawW: 166, drawH: 78,  baseWeight: 8,  swimMode: "body_wave", schoolSize: [1, 1], favoredStages: ["沈没船の墓場"], desc: "T字ヘッドの両端に鋭い瞳。" },
    { id: "sawshark",      name: "ノコギリザメ",         category: "medium", multiplier: 28, speed: [78, 110],  radius: 44, drawW: 178, drawH: 72,  baseWeight: 8,  swimMode: "body_wave", schoolSize: [1, 1], favoredStages: ["沈没船の墓場"], desc: "鋭い歯が並ぶ鋸状の長い吻。" },
    { id: "bluefin",       name: "クロマグロ",           category: "medium", multiplier: 30, speed: [112, 160], radius: 42, drawW: 152, drawH: 74,  baseWeight: 7,  swimMode: "body_wave", schoolSize: [1, 2], favoredStages: ["海藻の森"], desc: "藍黒と銀腹、黄色い小離鰭の王者。", dashy: true },
    // C. 大物・ボス（11種）
    { id: "great_white",   name: "ホオジロザメ",         category: "boss", multiplier: 52,  speed: [68, 96], radius: 58, drawW: 240, drawH: 112, baseWeight: 15, swimMode: "body_wave", schoolSize: [1, 1], wheelId: "great_white",  favoredStages: ["海藻の森", "沈没船の墓場"], desc: "【ルーレット】30〜150の巨鮫。" },
    { id: "giant_squid",   name: "ダイオウイカ",         category: "boss", multiplier: 67,  speed: [60, 86], radius: 60, drawW: 256, drawH: 108, baseWeight: 13, swimMode: "squid",     schoolSize: [1, 1], wheelId: "giant_squid",  favoredStages: ["深海の神秘"], desc: "【ルーレット】40〜200の巨大イカ。" },
    { id: "orca",          name: "シャチ",               category: "boss", multiplier: 84,  speed: [64, 92], radius: 64, drawW: 264, drawH: 124, baseWeight: 11, swimMode: "body_wave", schoolSize: [1, 1], wheelId: "orca",         favoredStages: ["サンゴの浅瀬"], desc: "【ルーレット】50〜250の王者。" },
    { id: "golden_whale",  name: "黄金クジラ",           category: "boss", multiplier: 103, speed: [48, 70], radius: 74, drawW: 292, drawH: 136, baseWeight: 9,  swimMode: "body_wave", schoolSize: [1, 1], wheelId: "golden_whale", favoredStages: ["海底火山"], desc: "【ルーレット】60〜300の黄金巨体。" },
    { id: "oarfish",       name: "リュウグウノツカイ",   category: "boss", multiplier: 133, speed: [58, 82], radius: 64, drawW: 306, drawH: 98,  baseWeight: 8,  swimMode: "serpent",   schoolSize: [1, 1], wheelId: "oarfish",      favoredStages: ["沈没船の墓場", "深海の神秘"], desc: "【ルーレット】80〜400の銀リボン。" },
    { id: "whale_shark",   name: "ジンベエザメ",         category: "boss", multiplier: 170, speed: [46, 66], radius: 78, drawW: 308, drawH: 134, baseWeight: 7,  swimMode: "body_wave", schoolSize: [1, 1], wheelId: "whale_shark",  favoredStages: ["サンゴの浅瀬", "海藻の森"], desc: "【ルーレット】100〜500の水玉巨獣。" },
    { id: "coelacanth",    name: "黄金シーラカンス",     category: "boss", multiplier: 205, speed: [52, 74], radius: 64, drawW: 254, drawH: 124, baseWeight: 6,  swimMode: "body_wave", schoolSize: [1, 1], wheelId: "coelacanth",   favoredStages: ["沈没船の墓場"], desc: "【ルーレット】120〜600の古代鎧魚。" },
    { id: "kraken",        name: "キングクラーケン",     category: "boss", multiplier: 216, speed: [46, 66], radius: 78, drawW: 268, drawH: 194, baseWeight: 5,  swimMode: "kraken",    schoolSize: [1, 1], wheelId: "kraken",       favoredStages: ["深海の神秘"], desc: "【ルーレット】100〜800の深海の主。" },
    { id: "megalodon",     name: "メガロドン",           category: "boss", multiplier: 308, speed: [58, 84], radius: 80, drawW: 316, drawH: 146, baseWeight: 4,  swimMode: "body_wave", schoolSize: [1, 1], wheelId: "megalodon",    favoredStages: ["沈没船の墓場", "海底火山"], desc: "【ルーレット】150〜1000の太古覇王。" },
    { id: "blue_whale",    name: "シロナガスクジラ",     category: "boss", multiplier: 373, speed: [42, 60], radius: 86, drawW: 344, drawH: 142, baseWeight: 3,  swimMode: "body_wave", schoolSize: [1, 1], wheelId: "blue_whale",   favoredStages: ["海底火山", "深海の神秘"], desc: "【ルーレット】200〜1200の最大級。" },
    { id: "leviathan",     name: "深海竜リヴァイアサン", category: "boss", multiplier: 583, speed: [54, 78], radius: 82, drawW: 342, drawH: 126, baseWeight: 2,  swimMode: "leviathan", schoolSize: [1, 1], wheelId: "leviathan",    favoredStages: ["深海の神秘"], desc: "【ルーレット】300〜2000のラスボス！" },
    // D. 特殊ギミック魚（6種）
    { id: "bomb_crab",       name: "ボムクラブ",           category: "special", multiplier: 20, effectiveMult: 48, speed: [52, 76], radius: 42, drawW: 118, drawH: 96,  baseWeight: 10, swimMode: "crab",      schoolSize: [1, 1], favoredStages: ["海底火山"], desc: "【特殊】大爆発で周囲を一括捕獲。" },
    { id: "thunder_jelly",   name: "サンダーゼリー",       category: "special", multiplier: 15, effectiveMult: 42, speed: [48, 70], radius: 40, drawW: 98,  drawH: 130, baseWeight: 10, swimMode: "jelly",     schoolSize: [1, 1], favoredStages: ["深海の神秘"], desc: "【特殊】稲妻が連鎖して一網打尽。" },
    { id: "freeze_star",     name: "フリーズスター",       category: "special", multiplier: 25, effectiveMult: 28, speed: [50, 72], radius: 38, drawW: 102, drawH: 102, baseWeight: 10, swimMode: "starfish",  schoolSize: [1, 1], favoredStages: ["深海の神秘"], desc: "【特殊】約5秒間、全魚を氷結停止。" },
    { id: "blackhole_jelly", name: "ブラックホールクラゲ", category: "special", multiplier: 30, effectiveMult: 60, speed: [44, 66], radius: 44, drawW: 114, drawH: 136, baseWeight: 8,  swimMode: "blackhole", schoolSize: [1, 1], favoredStages: ["深海の神秘"], desc: "【特殊】周囲を吸引→超爆発捕獲！" },
    { id: "fever_fish",      name: "フィーバーフィッシュ", category: "special", multiplier: 35, effectiveMult: 40, speed: [88, 128],radius: 36, drawW: 112, drawH: 68,  baseWeight: 7,  swimMode: "body_wave", schoolSize: [1, 1], favoredStages: ["サンゴの浅瀬"], desc: "【特殊】20秒間の黄金FEVER突入！" },
    { id: "laser_fish",      name: "レーザーフィッシュ",   category: "special", multiplier: 20, effectiveMult: 36, speed: [74, 110],radius: 36, drawW: 114, drawH: 62,  baseWeight: 9,  swimMode: "body_wave", schoolSize: [1, 1], favoredStages: ["沈没船の墓場", "海底火山"], desc: "【特殊】レーザー+300〜+1000%！" }
  ];


  // オンライン通信マルチ設定（PeerJS WebRTC P2P・遅延ロード）
  FH.ONLINE_CONFIG = {
    peerIdPrefix: "fh-party-2026-",
    roomCodeLength: 4,
    roomCodeChars: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
    maxPlayers: 4,
    snapshotIntervalSec: 0.085, // 約12Hz 圧縮スナップショット
    aimSendIntervalSec: 0.065,  // 約15Hz 照準同期
    pingIntervalSec: 2.5,
    cdnUrls: [
      "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js",
      "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"
    ],
    // 独自PeerServerを使う場合は以下を指定（nullならPeerJS公開クラウドを使用）
    customServer: null,
    // STUNサーバー（異なるWi-Fi/キャリア間の接続成功率向上）
    // 厳格なモバイルNAT越えが必要な場合はTURNサーバー情報をturnServersへ追加可能
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
      { urls: "stun:stun2.l.google.com:19302" }
    ]
  };

  FH.FISH_MAP = {};
  FH.FISH_INDEX_MAP = {};
  FH.FISH_BY_CAT = { small: [], medium: [], boss: [], special: [] };
  FH.FISH_SPECS.forEach((spec, idx) => {
    if (spec.category === "boss" && spec.wheelId && FH.ROULETTE_WHEELS[spec.wheelId]) {
      const wheel = FH.ROULETTE_WHEELS[spec.wheelId];
      spec.wheel = wheel;
      spec.expectedMult = FH.calcExpectedMult(wheel);
      const vals = wheel.map((s) => s.value);
      spec.minMult = Math.min.apply(null, vals);
      spec.maxMult = Math.max.apply(null, vals);
      spec.multLabel = spec.minMult + "〜" + spec.maxMult;
    } else if (spec.category === "special") {
      spec.expectedMult = spec.effectiveMult || spec.multiplier;
      spec.multLabel = spec.multiplier + "+特殊";
    } else {
      spec.expectedMult = spec.multiplier;
      spec.multLabel = spec.multiplier + "x";
    }
    FH.FISH_MAP[spec.id] = spec;
    FH.FISH_INDEX_MAP[spec.id] = idx;
    FH.FISH_BY_CAT[spec.category].push(spec);
  });

  // モード補正＆複数ヒット割戻し対応の捕獲率計算
  FH.calcCaptureProb = function (spec, bet, modeObj, hitCount) {
    const m = modeObj || FH.RTP_MODES.normal;
    const split = (hitCount && hitCount > 1 && m.multiSplitPower > 0)
      ? Math.pow(hitCount, m.multiSplitPower)
      : 1.0;
    const raw = (Math.max(1, bet) * m.rtp) / (Math.max(1, spec.expectedMult) * split);
    return Math.min(m.id === "hell" ? 0.94 : 1.0, raw);
  };

  FH.getPhaseParams = function (elapsedSec, quality, modeObj) {
    const P = FH.STAGE_PHASES;
    const m = modeObj || FH.RTP_MODES.normal;
    const getT = (obj) => quality === "ultra" ? obj.targetFishUltra : quality === "light" ? obj.targetFishLight : obj.targetFishStandard;
    const dScale = m.densityScale || 1.0;
    const sScale = m.spawnScale || 1.0;
    const fBoost = m.formationBoost || 1.0;

    if (elapsedSec < P.rush.endSec) {
      return {
        phase: P.rush,
        targetFish: Math.round(getT(P.rush) * dScale),
        spawnIntervalScale: P.rush.spawnIntervalScale * sScale,
        ratios: P.rush.ratios,
        formationChance: Math.min(0.88, P.rush.formationChance * fBoost)
      };
    }
    if (elapsedSec < P.transition.endSec) {
      const t = (elapsedSec - P.transition.startSec) / (P.transition.endSec - P.transition.startSec);
      const rT = getT(P.rush), sT = getT(P.stable);
      return {
        phase: P.transition,
        targetFish: Math.round((rT + (sT - rT) * t) * dScale),
        spawnIntervalScale: (P.rush.spawnIntervalScale + (P.stable.spawnIntervalScale - P.rush.spawnIntervalScale) * t) * sScale,
        ratios: P.transition.ratios,
        formationChance: Math.min(0.82, P.transition.formationChance * fBoost)
      };
    }
    return {
      phase: P.stable,
      targetFish: Math.round(getT(P.stable) * dScale),
      spawnIntervalScale: P.stable.spawnIntervalScale * sScale,
      ratios: P.stable.ratios,
      formationChance: Math.min(0.75, P.stable.formationChance * fBoost)
    };
  };
})(window);

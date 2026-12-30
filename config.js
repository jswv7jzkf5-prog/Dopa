/* フィッシュハンター Web — 設定・ステージ・全30種定義・期待倍率算出 */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});

  FH.LOGICAL_WIDTH = 1280;
  FH.LOGICAL_HEIGHT = 720;

  FH.BET_STEPS = [1, 2, 5, 10, 20, 50, 100];
  FH.DEFAULT_BET_INDEX = 2; // BET = 5
  FH.INITIAL_MEDALS = 500;
  FH.REFILL_AMOUNT = 300;
  FH.REFILL_THRESHOLD = 100;

  FH.RTP_MODES = {
    hard: { id: "hard", label: "激辛 85%", rtp: 0.85 },
    normal: { id: "normal", label: "標準 92%", rtp: 0.92 },
    sweet: { id: "sweet", label: "甘口 105%", rtp: 1.05 }
  };

  // オブジェクト上限（スマホ快適化）
  FH.LIMITS = {
    maxBulletsPlayer: 40,
    maxBulletsCpu: 32,
    maxParticles: 240,
    maxCoins: 110,
    maxTexts: 42,
    maxNets: 36,
    maxBulletBounces: 28,
    maxBossesOnScreen: 3,
    maxSpecialsOnScreen: 2
  };

  // ルーレット調整パラメータ（確率不変の見た目演出）
  FH.ROULETTE_CONFIG = {
    introDuration: 0.42,
    spinMainDuration: 2.30,
    suspenseDuration: 1.35,
    revealDuration: 1.25,
    queueSpeedFactor: 0.72,
    fullTurnsMin: 5,
    fullTurnsMax: 7,
    nearMissOffsetMin: 0.36, // セクター幅に対する中央からのオフセット比率
    nearMissOffsetMax: 0.42,
    safeEdgeMargin: 0.06     // 境界線を超えない安全マージン
  };

  // 定期ステージ切替秒数（ここを変更すればサイクル調整可能）
  FH.STAGE_DURATION_SEC = 75;
  FH.STAGE_TRANSITION_SEC = 1.45;

  // 3段階スポーン制御（開幕ラッシュ → 移行期 → 安定盤面）
  FH.STAGE_PHASES = {
    rush: {
      id: "rush",
      label: "開幕ラッシュ",
      cssClass: "phase-rush",
      startSec: 0,
      endSec: 15,
      targetFishStandard: 33,
      targetFishLight: 22,
      spawnIntervalScale: 0.50,
      ratios: { small: 0.70, medium: 0.28, boss: 0.005, special: 0.015 },
      formationChance: 0.62
    },
    transition: {
      id: "transition",
      label: "大物接近",
      cssClass: "phase-transition",
      startSec: 15,
      endSec: 28,
      ratios: { small: 0.50, medium: 0.35, boss: 0.10, special: 0.05 },
      formationChance: 0.32
    },
    stable: {
      id: "stable",
      label: "安定盤面",
      cssClass: "phase-stable",
      startSec: 28,
      endSec: 9999,
      targetFishStandard: 23,
      targetFishLight: 15,
      spawnIntervalScale: 1.0,
      ratios: { small: 0.43, medium: 0.33, boss: 0.15, special: 0.09 },
      formationChance: 0.22
    }
  };

  // 全5ステージ定義
  FH.STAGES = [
    {
      id: "coral_reef",
      index: 0,
      name: "1. サンゴの浅瀬",
      shortName: "サンゴの浅瀬",
      palette: {
        top: "#0e8ab5",
        mid: "#085d8e",
        bottom: "#043359",
        shaft: "rgba(185, 250, 255, 0.14)",
        fog: "rgba(18, 128, 168, 0.10)",
        ground: "#08344c",
        accent: "#ff7e8f"
      },
      ambientType: "reef",
      signatureBoss: "orca",
      boosts: {
        clownfish: 2.3, blue_tang: 2.2, butterflyfish: 2.2, longnose: 2.1,
        turtle: 2.2, napoleon: 2.2, orca: 2.0, yellow_tang: 1.8
      }
    },
    {
      id: "kelp_forest",
      index: 1,
      name: "2. 海藻の森",
      shortName: "海藻の森",
      palette: {
        top: "#0c6f6d",
        mid: "#074b52",
        bottom: "#032632",
        shaft: "rgba(165, 255, 215, 0.12)",
        fog: "rgba(14, 96, 86, 0.11)",
        ground: "#042529",
        accent: "#48b57d"
      },
      ambientType: "kelp",
      signatureBoss: "great_white",
      boosts: {
        sardine: 2.4, seahorse: 2.3, porcupinefish: 2.1, red_snapper: 2.2,
        octopus: 2.2, reef_squid: 2.0, bluefin: 2.2, yellow_tang: 1.6
      }
    },
    {
      id: "sunken_wreck",
      index: 2,
      name: "3. 沈没船の墓場",
      shortName: "沈没船の墓場",
      palette: {
        top: "#1f4e6d",
        mid: "#12324a",
        bottom: "#071828",
        shaft: "rgba(155, 210, 232, 0.09)",
        fog: "rgba(22, 54, 78, 0.14)",
        ground: "#091824",
        accent: "#8aa7bf"
      },
      ambientType: "wreck",
      signatureBoss: "oarfish",
      boosts: {
        moray: 2.3, hammerhead: 2.2, lionfish: 2.1, boxfish: 2.1,
        squirrelfish: 2.2, great_white: 2.1, oarfish: 2.0
      }
    },
    {
      id: "volcanic_vent",
      index: 3,
      name: "4. 海底火山・熱水地帯",
      shortName: "海底火山",
      palette: {
        top: "#10284c",
        mid: "#172038",
        bottom: "#2b161b",
        shaft: "rgba(255, 165, 92, 0.08)",
        fog: "rgba(85, 34, 24, 0.14)",
        ground: "#1d0d10",
        accent: "#ff6b35"
      },
      ambientType: "volcano",
      signatureBoss: "golden_whale",
      boosts: {
        squirrelfish: 2.2, lionfish: 2.2, marlin: 2.1, moray: 2.1,
        bomb_crab: 2.4, golden_whale: 2.2, great_white: 1.9
      }
    },
    {
      id: "abyssal_zone",
      index: 4,
      name: "5. 深海の神秘",
      shortName: "深海の神秘",
      palette: {
        top: "#09183e",
        mid: "#07112e",
        bottom: "#04081c",
        shaft: "rgba(130, 145, 255, 0.07)",
        fog: "rgba(24, 18, 68, 0.16)",
        ground: "#040718",
        accent: "#72f7ff"
      },
      ambientType: "abyss",
      signatureBoss: "kraken",
      boosts: {
        reef_squid: 2.2, manta: 2.2, thunder_jelly: 2.4, freeze_star: 2.3,
        giant_squid: 2.2, oarfish: 2.1, kraken: 2.2
      }
    }
  ];

  // 重み付き期待倍率 E[mult] 自動計算
  FH.calcExpectedMult = function (sectors) {
    let totalW = 0;
    let sum = 0;
    for (let i = 0; i < sectors.length; i++) {
      totalW += sectors[i].weight;
      sum += sectors[i].value * sectors[i].weight;
    }
    return totalW > 0 ? sum / totalW : 50;
  };

  // セクター色パレット（低→中→高→最高）
  function makeSector(value, weight, tier) {
    const palettes = {
      low:    { bg: "#175a8a", edge: "#58b6f2", text: "#eef9ff" },
      mid:    { bg: "#138068", edge: "#53e0b5", text: "#f2fff8" },
      high:   { bg: "#b85b11", edge: "#ffb64c", text: "#fff7e0" },
      super:  { bg: "#b5283d", edge: "#ff8c9e", text: "#fff5f7" },
      gold:   { bg: "#c99208", edge: "#ffe87a", text: "#261500" },
      jackpot:{ bg: "rainbow", edge: "#ffffff", text: "#1f0e00", isRainbow: true }
    };
    const p = palettes[tier] || palettes.low;
    return {
      value,
      weight,
      tier,
      bg: p.bg,
      edge: p.edge,
      text: p.text,
      isRainbow: !!p.isRainbow,
      isTop2: tier === "gold" || tier === "jackpot"
    };
  }

  // 全6種ボスのルーレット盤面（上位2マスの隣に中・低倍率が隣接する配列順）
  FH.ROULETTE_WHEELS = {
    great_white: [
      makeSector(150, 2, "jackpot"),
      makeSector(40, 25, "low"),
      makeSector(80, 8, "high"),
      makeSector(30, 20, "low"),
      makeSector(100, 5, "gold"),
      makeSector(50, 25, "mid"),
      makeSector(60, 15, "mid")
    ],
    giant_squid: [
      makeSector(200, 2, "jackpot"),
      makeSector(50, 25, "low"),
      makeSector(100, 8, "high"),
      makeSector(40, 20, "low"),
      makeSector(150, 5, "gold"),
      makeSector(60, 25, "mid"),
      makeSector(80, 15, "mid")
    ],
    orca: [
      makeSector(250, 2, "jackpot"),
      makeSector(60, 25, "low"),
      makeSector(120, 8, "high"),
      makeSector(50, 20, "low"),
      makeSector(180, 5, "gold"),
      makeSector(80, 25, "mid"),
      makeSector(100, 15, "mid")
    ],
    golden_whale: [
      makeSector(300, 2, "jackpot"),
      makeSector(80, 25, "low"),
      makeSector(150, 8, "high"),
      makeSector(60, 20, "low"),
      makeSector(200, 5, "gold"),
      makeSector(100, 25, "mid"),
      makeSector(120, 15, "mid")
    ],
    oarfish: [
      makeSector(400, 2, "jackpot"),
      makeSector(100, 25, "low"),
      makeSector(200, 8, "high"),
      makeSector(80, 20, "low"),
      makeSector(300, 5, "gold"),
      makeSector(120, 25, "mid"),
      makeSector(150, 15, "mid")
    ],
    kraken: [
      makeSector(800, 1, "jackpot"),
      makeSector(150, 22, "low"),
      makeSector(300, 10, "high"),
      makeSector(100, 18, "low"),
      makeSector(500, 3, "gold"),
      makeSector(200, 25, "mid"),
      makeSector(400, 6, "super"),
      makeSector(250, 15, "mid")
    ]
  };

  // 全30種マスター定義（小11 + 中10 + 大6 + 特殊3）
  FH.FISH_SPECS = [
    // === A. 小魚（11種：既存5 + 新規6） ===
    { id: "clownfish",     name: "カクレクマノミ",     category: "small",   multiplier: 2,  speed: [74, 102],  radius: 22, drawW: 66,  drawH: 40,  baseWeight: 18, swimMode: "body_wave", schoolSize: [3, 5], favoredStages: ["サンゴの浅瀬"], desc: "白い3本帯が鮮やかな人気者。群れで泳ぎやすい。" },
    { id: "yellow_tang",   name: "キイロハギ",         category: "small",   multiplier: 3,  speed: [76, 108],  radius: 23, drawW: 68,  drawH: 52,  baseWeight: 15, swimMode: "body_wave", schoolSize: [3, 5], favoredStages: ["サンゴの浅瀬", "海藻の森"], desc: "鮮やかなレモンイエローの扁平ボディ。" },
    { id: "butterflyfish", name: "チョウチョウウオ",   category: "small",   multiplier: 4,  speed: [68, 96],   radius: 25, drawW: 72,  drawH: 56,  baseWeight: 13, swimMode: "body_wave", schoolSize: [2, 4], favoredStages: ["サンゴの浅瀬"], desc: "尾の付け根の偽目玉模様が特徴。" },
    { id: "porcupinefish", name: "ハリセンボン",       category: "small",   multiplier: 5,  speed: [54, 78],   radius: 27, drawW: 74,  drawH: 52,  baseWeight: 11, swimMode: "body_wave", schoolSize: [1, 3], favoredStages: ["海藻の森"], desc: "丸みと小さなトゲが愛らしい中層スイマー。" },
    { id: "lionfish",      name: "ミノカサゴ",         category: "small",   multiplier: 6,  speed: [48, 70],   radius: 29, drawW: 92,  drawH: 64,  baseWeight: 10, swimMode: "body_wave", schoolSize: [1, 2], favoredStages: ["沈没船の墓場", "海底火山"], desc: "扇状に広がる透過毒棘ひれが優雅。" },
    { id: "sardine",       name: "マイワシ",           category: "small",   multiplier: 2,  speed: [110, 148], radius: 18, drawW: 60,  drawH: 24,  baseWeight: 20, swimMode: "body_wave", schoolSize: [5, 8], favoredStages: ["海藻の森"], desc: "光を反射する銀青の細身。大群で押し寄せる。" },
    { id: "blue_tang",     name: "ナンヨウハギ",       category: "small",   multiplier: 3,  speed: [82, 114],  radius: 24, drawW: 72,  drawH: 48,  baseWeight: 15, swimMode: "body_wave", schoolSize: [3, 5], favoredStages: ["サンゴの浅瀬"], desc: "ロイヤルブルーに鮮黄の三角尾びれ。" },
    { id: "boxfish",       name: "コンゴウフグ",       category: "small",   multiplier: 4,  speed: [52, 74],   radius: 24, drawW: 68,  drawH: 44,  baseWeight: 12, swimMode: "body_wave", schoolSize: [2, 3], favoredStages: ["沈没船の墓場"], desc: "箱型の体に小さな角と青白い水玉模様。" },
    { id: "longnose",      name: "フエヤッコダイ",     category: "small",   multiplier: 5,  speed: [72, 100],  radius: 26, drawW: 84,  drawH: 52,  baseWeight: 11, swimMode: "body_wave", schoolSize: [2, 4], favoredStages: ["サンゴの浅瀬"], desc: "ピンセット状に長く伸びた口先が特徴。" },
    { id: "squirrelfish",  name: "アカマツカサ",       category: "small",   multiplier: 6,  speed: [66, 94],   radius: 27, drawW: 80,  drawH: 48,  baseWeight: 10, swimMode: "body_wave", schoolSize: [2, 3], favoredStages: ["沈没船の墓場", "海底火山"], desc: "真紅の大きな網目鱗とくっきり大きな瞳。" },
    { id: "seahorse",      name: "タツノオトシゴ",     category: "small",   multiplier: 8,  speed: [42, 60],   radius: 25, drawW: 48,  drawH: 82,  baseWeight: 8,  swimMode: "seahorse",  schoolSize: [1, 2], favoredStages: ["海藻の森"], desc: "縦向き姿勢でフワフワ漂う黄金の外殻。" },

    // === B. 中型（10種：既存4 + 新規6） ===
    { id: "turtle",        name: "アオウミガメ",       category: "medium",  multiplier: 10, speed: [42, 62],   radius: 36, drawW: 114, drawH: 76,  baseWeight: 14, swimMode: "turtle",    schoolSize: [1, 2], favoredStages: ["サンゴの浅瀬"], desc: "六角甲板の甲羅と大きく羽ばたく前ひれ足。" },
    { id: "manta",         name: "エイ／マンタ",       category: "medium",  multiplier: 15, speed: [50, 74],   radius: 42, drawW: 138, drawH: 94,  baseWeight: 11, swimMode: "manta",     schoolSize: [1, 1], favoredStages: ["深海の神秘"], desc: "波打つ菱形の翼と細長くしなる鞭状の尾。" },
    { id: "marlin",        name: "カジキ",             category: "medium",  multiplier: 20, speed: [96, 134],  radius: 38, drawW: 156, drawH: 72,  baseWeight: 9,  swimMode: "body_wave", schoolSize: [1, 1], favoredStages: ["海底火山"], desc: "鋭い吻と帆のような大背びれを持つ高速魚。" },
    { id: "hammerhead",    name: "シュモクザメ",       category: "medium",  multiplier: 25, speed: [64, 88],   radius: 43, drawW: 162, drawH: 76,  baseWeight: 8,  swimMode: "body_wave", schoolSize: [1, 1], favoredStages: ["沈没船の墓場"], desc: "T字型の頭の両端に瞳を持つハンター。" },
    { id: "octopus",       name: "マダコ",             category: "medium",  multiplier: 10, speed: [48, 72],   radius: 34, drawW: 112, drawH: 72,  baseWeight: 13, swimMode: "octopus",   schoolSize: [1, 2], favoredStages: ["海藻の森"], desc: "うねる腕と吸盤を巧みに動かして滑空。" },
    { id: "reef_squid",    name: "アオリイカ",         category: "medium",  multiplier: 12, speed: [66, 96],   radius: 33, drawW: 122, drawH: 52,  baseWeight: 12, swimMode: "squid",     schoolSize: [1, 3], favoredStages: ["海藻の森", "深海の神秘"], desc: "半透明ボディに偏光ラインがきらめく。" },
    { id: "red_snapper",   name: "マダイ",             category: "medium",  multiplier: 15, speed: [58, 82],   radius: 34, drawW: 114, drawH: 72,  baseWeight: 11, swimMode: "body_wave", schoolSize: [1, 2], favoredStages: ["海藻の森"], desc: "桜紅の体色にコバルトブルーの星点が映える。" },
    { id: "napoleon",      name: "ナポレオンフィッシュ", category: "medium", multiplier: 18, speed: [46, 68],   radius: 40, drawW: 134, drawH: 82,  baseWeight: 9,  swimMode: "body_wave", schoolSize: [1, 1], favoredStages: ["サンゴの浅瀬"], desc: "大きく張り出した額と青緑の迷彩模様。" },
    { id: "moray",         name: "ウツボ",             category: "medium",  multiplier: 22, speed: [58, 84],   radius: 36, drawW: 162, drawH: 56,  baseWeight: 9,  swimMode: "serpent",   schoolSize: [1, 1], favoredStages: ["沈没船の墓場", "海底火山"], desc: "大きくS字にうねり続ける細長い体と鋭い歯。" },
    { id: "bluefin",       name: "クロマグロ",         category: "medium",  multiplier: 30, speed: [88, 122],  radius: 42, drawW: 146, drawH: 70,  baseWeight: 7,  swimMode: "body_wave", schoolSize: [1, 2], favoredStages: ["海藻の森"], desc: "藍黒の背と銀腹、黄色い小離鰭が並ぶ王者。" },

    // === C. 大物・ボス（6種：既存3 + 新規3・ルーレット対象） ===
    { id: "great_white",   name: "ホオジロザメ",       category: "boss",    multiplier: 52,  speed: [54, 74], radius: 58, drawW: 236, drawH: 108, baseWeight: 16, swimMode: "body_wave", schoolSize: [1, 1], wheelId: "great_white",  favoredStages: ["沈没船の墓場", "海底火山"], desc: "【ルーレット】30〜150倍の迫力ある巨鮫。" },
    { id: "giant_squid",   name: "ダイオウイカ",       category: "boss",    multiplier: 67,  speed: [48, 66], radius: 60, drawW: 252, drawH: 104, baseWeight: 13, swimMode: "squid",     schoolSize: [1, 1], wheelId: "giant_squid",  favoredStages: ["深海の神秘"], desc: "【ルーレット】40〜200倍の深海の巨大イカ。" },
    { id: "orca",          name: "シャチ",             category: "boss",    multiplier: 84,  speed: [52, 70], radius: 64, drawW: 258, drawH: 120, baseWeight: 11, swimMode: "body_wave", schoolSize: [1, 1], wheelId: "orca",         favoredStages: ["サンゴの浅瀬"], desc: "【ルーレット】50〜250倍の漆黒と純白の王者。" },
    { id: "golden_whale",  name: "黄金クジラ",         category: "boss",    multiplier: 103, speed: [36, 52], radius: 74, drawW: 288, drawH: 132, baseWeight: 9,  swimMode: "body_wave", schoolSize: [1, 1], wheelId: "golden_whale", favoredStages: ["海底火山"], desc: "【ルーレット】60〜300倍。金粉をまき散らす巨体。" },
    { id: "oarfish",       name: "リュウグウノツカイ", category: "boss",    multiplier: 133, speed: [46, 62], radius: 64, drawW: 300, drawH: 96,  baseWeight: 7,  swimMode: "serpent",   schoolSize: [1, 1], wheelId: "oarfish",      favoredStages: ["沈没船の墓場", "深海の神秘"], desc: "【ルーレット】80〜400倍の神秘的な銀リボン。" },
    { id: "kraken",        name: "キングクラーケン",   category: "boss",    multiplier: 216, speed: [34, 48], radius: 78, drawW: 264, drawH: 190, baseWeight: 5,  swimMode: "kraken",    schoolSize: [1, 1], wheelId: "kraken",       favoredStages: ["深海の神秘"], desc: "【ルーレット】100〜800倍の深海の主。" },

    // === D. 特殊ギミック魚（3種） ===
    { id: "bomb_crab",     name: "ボムクラブ",         category: "special", multiplier: 20, effectiveMult: 62, speed: [38, 56], radius: 42, drawW: 118, drawH: 94,  baseWeight: 10, swimMode: "crab",      schoolSize: [1, 1], favoredStages: ["海底火山"], desc: "【特殊】捕獲で爆発し周囲の魚をまとめて捕獲。" },
    { id: "thunder_jelly", name: "サンダーゼリー",     category: "special", multiplier: 15, effectiveMult: 52, speed: [34, 52], radius: 40, drawW: 96,  drawH: 128, baseWeight: 10, swimMode: "jelly",     schoolSize: [1, 1], favoredStages: ["深海の神秘"], desc: "【特殊】電撃が周囲・同種に連鎖し一網打尽。" },
    { id: "freeze_star",   name: "フリーズスター",     category: "special", multiplier: 25, effectiveMult: 28, speed: [36, 52], radius: 38, drawW: 100, drawH: 100, baseWeight: 10, swimMode: "starfish",  schoolSize: [1, 1], favoredStages: ["深海の神秘"], desc: "【特殊】約5秒間、全魚を氷結させて狙い撃ち。" }
  ];

  // 高速参照マップ・ルーレット期待値・表示レンジの自動付与
  FH.FISH_MAP = {};
  FH.FISH_BY_CAT = { small: [], medium: [], boss: [], special: [] };

  FH.FISH_SPECS.forEach((spec) => {
    if (spec.category === "boss" && spec.wheelId && FH.ROULETTE_WHEELS[spec.wheelId]) {
      const wheel = FH.ROULETTE_WHEELS[spec.wheelId];
      spec.wheel = wheel;
      spec.expectedMult = FH.calcExpectedMult(wheel);
      const vals = wheel.map((s) => s.value);
      spec.minMult = Math.min.apply(null, vals);
      spec.maxMult = Math.max.apply(null, vals);
      spec.multLabel = spec.minMult + "〜" + spec.maxMult + "x";
    } else if (spec.category === "special") {
      spec.expectedMult = spec.effectiveMult || spec.multiplier;
      spec.multLabel = spec.multiplier + "x+特殊";
    } else {
      spec.expectedMult = spec.multiplier;
      spec.multLabel = spec.multiplier + "x";
    }
    FH.FISH_MAP[spec.id] = spec;
    FH.FISH_BY_CAT[spec.category].push(spec);
  });

  // ステージ内経過秒からフェーズパラメータ（線形補間済み）を返す
  FH.getPhaseParams = function (elapsedSec, quality) {
    const P = FH.STAGE_PHASES;
    const isLight = quality === "light";
    if (elapsedSec < P.rush.endSec) {
      return {
        phase: P.rush,
        targetFish: isLight ? P.rush.targetFishLight : P.rush.targetFishStandard,
        spawnIntervalScale: P.rush.spawnIntervalScale,
        ratios: P.rush.ratios,
        formationChance: P.rush.formationChance
      };
    }
    if (elapsedSec < P.transition.endSec) {
      const t = (elapsedSec - P.transition.startSec) / (P.transition.endSec - P.transition.startSec);
      const rushT = isLight ? P.rush.targetFishLight : P.rush.targetFishStandard;
      const stabT = isLight ? P.stable.targetFishLight : P.stable.targetFishStandard;
      return {
        phase: P.transition,
        targetFish: Math.round(rushT + (stabT - rushT) * t),
        spawnIntervalScale: P.rush.spawnIntervalScale + (P.stable.spawnIntervalScale - P.rush.spawnIntervalScale) * t,
        ratios: P.transition.ratios,
        formationChance: P.transition.formationChance
      };
    }
    return {
      phase: P.stable,
      targetFish: isLight ? P.stable.targetFishLight : P.stable.targetFishStandard,
      spawnIntervalScale: P.stable.spawnIntervalScale,
      ratios: P.stable.ratios,
      formationChance: P.stable.formationChance
    };
  };
})(window);

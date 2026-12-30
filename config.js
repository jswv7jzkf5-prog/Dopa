/* ギョ〜転！ガッポリすし Web — 実機全36種すしネタ・動的18ポケット配列・多変量超幾何厳密配当 */
(function (global) {
  "use strict";
  const GS = (global.GS = global.GS || {});

  GS.VERSION = "2.0.0";
  GS.INITIAL_MEDALS = 500;
  GS.REFILL_AMOUNT = 300;
  GS.REFILL_THRESHOLD = 100;

  GS.PLAYER_THEMES = [
    { id: 0, label: "P1", color: "#ffd45a", dark: "#664000" },
    { id: 1, label: "P2", color: "#ff6b7a", dark: "#661220" },
    { id: 2, label: "P3", color: "#4de09d", dark: "#0a4c2d" },
    { id: 3, label: "P4", color: "#c67dff", dark: "#3f1468" }
  ];

  // 実機『がっぽり寿司』全36種すしネタ完全収録（1個枠6・2個枠7・3個枠11・4個枠7・5個枠5）
  GS.NETA_SPECS = [
    // --- 1個枠（6種：超レア） ---
    { id: "otoro",      name: "大トロ",             short: "大トロ",   basePockets: 1, style: "nigiri",   color: "#ff889e", accent: "#ffe8ee", stripe: "marbled", fishVal: 28 },
    { id: "chutoro",    name: "中トロ",             short: "中トロ",   basePockets: 1, style: "nigiri",   color: "#e64a62", accent: "#ffc2cc", stripe: "marbled", fishVal: 25 },
    { id: "tai",        name: "タイ",               short: "タイ",     basePockets: 1, style: "nigiri",   color: "#f2d6d0", accent: "#fff8f6", stripe: "skin",    fishVal: 24 },
    { id: "kani",       name: "かに",               short: "かに",     basePockets: 1, style: "kani",     color: "#ff5538", accent: "#fff2e8", stripe: "none",    fishVal: 26 },
    { id: "uni",        name: "うに",               short: "うに",     basePockets: 1, style: "gunkan",   color: "#f09e00", accent: "#ffe066", stripe: "uni",     fishVal: 26 },
    { id: "fugu",       name: "ふぐ",               short: "ふぐ",     basePockets: 1, style: "nigiri",   color: "#e6f2f5", accent: "#ffffff", stripe: "ponzu",   fishVal: 25 },

    // --- 2個枠（7種：レア） ---
    { id: "hamachi",    name: "はまち",             short: "はまち",   basePockets: 2, style: "nigiri",   color: "#e6b8b8", accent: "#c8d8e8", stripe: "silver",  fishVal: 16 },
    { id: "anago",      name: "あなご",             short: "あなご",   basePockets: 2, style: "nigiri",   color: "#8f4a1c", accent: "#d9924c", stripe: "tsume",   fishVal: 16 },
    { id: "unagi",      name: "うなぎ",             short: "うなぎ",   basePockets: 2, style: "nigiri",   color: "#5c2a0c", accent: "#b86828", stripe: "unagi",   fishVal: 18 },
    { id: "akagai",     name: "赤貝",               short: "赤貝",     basePockets: 2, style: "shell",    color: "#e8542e", accent: "#ffaa78", stripe: "rib",     fishVal: 16 },
    { id: "hotate",     name: "ほたて",             short: "ほたて",   basePockets: 2, style: "hotate",   color: "#f7f0df", accent: "#ffffff", stripe: "none",    fishVal: 16 },
    { id: "ikura",      name: "いくら",             short: "いくら",   basePockets: 2, style: "gunkan",   color: "#ff4818", accent: "#ffb86c", stripe: "ikura",   fishVal: 18 },
    { id: "steak",      name: "ステーキ",           short: "ステーキ", basePockets: 2, style: "steak",    color: "#6b281c", accent: "#c95848", stripe: "grill",   fishVal: 18 },

    // --- 3個枠（11種：標準） ---
    { id: "maguro",     name: "マグロ",             short: "マグロ",   basePockets: 3, style: "nigiri",   color: "#d92634", accent: "#ff6e78", stripe: "gloss",   fishVal: 12 },
    { id: "salmon",     name: "サーモン",           short: "サーモン", basePockets: 3, style: "nigiri",   color: "#ff7e40", accent: "#ffd4b8", stripe: "salmon",  fishVal: 12 },
    { id: "iwashi",     name: "いわし",             short: "いわし",   basePockets: 3, style: "nigiri",   color: "#5278a6", accent: "#d8eaf7", stripe: "hikari",  fishVal: 10 },
    { id: "aji",        name: "あじ",               short: "あじ",     basePockets: 3, style: "nigiri",   color: "#6e8e9e", accent: "#e2f0f5", stripe: "ginger",  fishVal: 11 },
    { id: "shimesaba",  name: "しめさば",           short: "しめさば", basePockets: 3, style: "nigiri",   color: "#446482", accent: "#d0e4f2", stripe: "saba",    fishVal: 11 },
    { id: "sanma",      name: "さんま",             short: "さんま",   basePockets: 3, style: "nigiri",   color: "#5e748c", accent: "#e8f2fa", stripe: "hikari",  fishVal: 11 },
    { id: "katsuo",     name: "かつお",             short: "かつお",   basePockets: 3, style: "nigiri",   color: "#9c242e", accent: "#42241c", stripe: "tataki",  fishVal: 12 },
    { id: "engawa",     name: "えんがわ",           short: "えんがわ", basePockets: 3, style: "nigiri",   color: "#f2f0e8", accent: "#ffffff", stripe: "rib",     fishVal: 12 },
    { id: "kanpachi",   name: "かんぱち",           short: "かんぱち", basePockets: 3, style: "nigiri",   color: "#e8c4be", accent: "#b89070", stripe: "silver",  fishVal: 12 },
    { id: "kohada",     name: "こはだ",             short: "こはだ",   basePockets: 3, style: "nigiri",   color: "#7a8fa6", accent: "#eaf4ff", stripe: "dots",    fishVal: 11 },
    { id: "hokkigai",   name: "ほっき貝",           short: "ほっき貝", basePockets: 3, style: "shell",    color: "#c9384a", accent: "#f7ecec", stripe: "tip",     fishVal: 12 },

    // --- 4個枠（7種：多め） ---
    { id: "ebi",        name: "えび",               short: "えび",     basePockets: 4, style: "ebi",      color: "#ff5c2e", accent: "#fff7f0", stripe: "none",    fishVal: 9 },
    { id: "ika",        name: "いか",               short: "いか",     basePockets: 4, style: "nigiri",   color: "#edf5fc", accent: "#ffffff", stripe: "ika",     fishVal: 9 },
    { id: "tako",       name: "たこ",               short: "たこ",     basePockets: 4, style: "tako",     color: "#c93242", accent: "#fff4f2", stripe: "none",    fishVal: 9 },
    { id: "tamago",     name: "たまご",             short: "たまご",   basePockets: 4, style: "tamago",   color: "#ffd028", accent: "#ffe880", stripe: "none",    fishVal: 8 },
    { id: "negitoro",   name: "ねぎとろ",           short: "ねぎとろ", basePockets: 4, style: "gunkan",   color: "#f0687c", accent: "#48b848", stripe: "negi",    fishVal: 9 },
    { id: "kazunoko",   name: "かずのこ",           short: "かずのこ", basePockets: 4, style: "tamago",   color: "#f2b824", accent: "#ffe47a", stripe: "roe",     fishVal: 9 },
    { id: "california", name: "カリフォルニアロール",short: "カリフォ", basePockets: 4, style: "cali",     color: "#ff8c42", accent: "#66c252", stripe: "none",    fishVal: 9 },

    // --- 5個枠（5種：大量・ファイブ狙い！） ---
    { id: "kappa",      name: "かっぱ巻",           short: "かっぱ巻", basePockets: 5, style: "maki",     color: "#3cb848", accent: "#c8f5b8", stripe: "none",    fishVal: 6 },
    { id: "natto",      name: "納豆巻",             short: "納豆巻",   basePockets: 5, style: "maki",     color: "#9e6224", accent: "#d9a25e", stripe: "beans",   fishVal: 6 },
    { id: "tekka",      name: "鉄火巻",             short: "鉄火巻",   basePockets: 5, style: "maki",     color: "#d42634", accent: "#ff727c", stripe: "none",    fishVal: 6 },
    { id: "corn",       name: "コーン",             short: "コーン",   basePockets: 5, style: "gunkan",   color: "#ffd626", accent: "#fff6d6", stripe: "corn",    fishVal: 6 },
    { id: "inari",      name: "いなりずし",         short: "いなり",   basePockets: 5, style: "inari",    color: "#c9822c", accent: "#f2c278", stripe: "none",    fishVal: 6 }
  ];

  GS.NETA_MAP = {};
  GS.NETA_BY_BASE = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  GS.NETA_SPECS.forEach((s) => {
    GS.NETA_MAP[s.id] = s;
    if (GS.NETA_BY_BASE[s.basePockets]) GS.NETA_BY_BASE[s.basePockets].push(s);
  });

  // 本家リスペクト配列パターン（5種×合計15ポケット＋残り3ポケットで計18ポケット）
  GS.BOARD_PATTERNS = [
    { id: "stairs",    name: "階段 1-2-3-4-5",       counts: [1, 2, 3, 4, 5], weight: 28 },
    { id: "even3",     name: "変則 3-3-3-3-3",       counts: [3, 3, 3, 3, 3], weight: 16 },
    { id: "two_top",   name: "ツートップ 1-2-4-4-4", counts: [1, 2, 4, 4, 4], weight: 14 },
    { id: "wave",      name: "波型 2-2-3-4-4",       counts: [2, 2, 3, 4, 4], weight: 14 },
    { id: "dbl_five",  name: "Wファイブ 1-2-2-5-5",  counts: [1, 2, 2, 5, 5], weight: 12 },
    { id: "mid_thick", name: "中堅揃い 2-3-3-3-4",   counts: [2, 3, 3, 3, 4], weight: 12 },
    { id: "high_risk", name: "激アツ 1-1-3-5-5",     counts: [1, 1, 3, 5, 5], weight: 8 },
    { id: "rare_four", name: "極上 1-1-4-4-5",       counts: [1, 1, 4, 4, 5], weight: 8 }
  ];

  // お皿カテゴリ定義
  GS.PLATE_TYPES = {
    maru: { id: "maru", name: "丸皿",   baseBet: 10, maxNeta: 2, fcChance: 0.0,  badge: "1〜2貫・堅実",       color: "#42b8e8" },
    geta: { id: "geta", name: "ゲタ盛", baseBet: 15, maxNeta: 3, fcChance: 0.32, badge: "3貫・フリー枠あり",   color: "#e69c35" },
    fune: { id: "fune", name: "舟盛",   baseBet: 20, maxNeta: 5, fcChance: 0.62, badge: "5貫・一撃高配当!",   color: "#e6455c" }
  };

  GS.BET_MULTS = [1, 2, 5, 10];
  GS.MAX_PLATES_PER_ROUND = 6;

  // 難易度・出やすさ5モード
  GS.RTP_MODES = {
    hell: {
      id: "hell", label: "超激辛", shortLabel: "超激辛", cssClass: "mode-hell",
      payoutScale: 0.72, fcScale: 0.65, stampBetUnit: 35,
      spPocketCount: 1, tairyoCount: 1, ryoCount: 3, fishCatchScale: 0.75, jpContrib: 0.012
    },
    hard: {
      id: "hard", label: "激辛", shortLabel: "激辛", cssClass: "mode-hard",
      payoutScale: 0.86, fcScale: 0.85, stampBetUnit: 30,
      spPocketCount: 1, tairyoCount: 1, ryoCount: 4, fishCatchScale: 0.90, jpContrib: 0.015
    },
    normal: {
      id: "normal", label: "標準", shortLabel: "標準", cssClass: "mode-normal",
      payoutScale: 1.00, fcScale: 1.00, stampBetUnit: 25,
      spPocketCount: 2, tairyoCount: 1, ryoCount: 4, fishCatchScale: 1.00, jpContrib: 0.018
    },
    sweet: {
      id: "sweet", label: "甘口", shortLabel: "甘口", cssClass: "mode-sweet",
      payoutScale: 1.20, fcScale: 1.28, stampBetUnit: 20,
      spPocketCount: 2, tairyoCount: 2, ryoCount: 4, fishCatchScale: 1.22, jpContrib: 0.024
    },
    dopamine: {
      id: "dopamine", label: "ドーパミン", shortLabel: "ドーパミン", cssClass: "mode-dopamine",
      payoutScale: 1.48, fcScale: 1.60, stampBetUnit: 15,
      spPocketCount: 3, tairyoCount: 3, ryoCount: 4, fishCatchScale: 1.55, jpContrib: 0.035
    }
  };

  GS.STAMP_MAX = 10;
  GS.STAMP_COST_PUDDING = 5;
  GS.STAMP_COST_JP = 10;
  GS.PUDDING_REWARDS = [100, 150, 200, 300];
  GS.JP_BASE = 1200;
  GS.JP_MAX = 9999;

  GS.FISHING_CONFIG = {
    singleCost: 3,
    netCost: 20,
    singleRadius: 46,
    netRadius: 165,
    ryoDuration: 15.0,
    tairyoDuration: 20.0
  };

  GS.SP_POCKET_TYPES = {
    ryo:     { id: "ryo",     name: "漁",         short: "漁",    color: "#1ea4d9", text: "#ffffff", desc: "魚を獲ってメダル＆リーチネタを狙え！" },
    tairyo:  { id: "tairyo",  name: "大漁",       short: "大漁",  color: "#ff9900", text: "#261000", desc: "光る魚群が大発生！一網打尽の大チャンス！" },
    pudding: { id: "pudding", name: "プリン",     short: "プリン", color: "#f5c542", text: "#381c04", desc: "スタンプ5個賭けで100〜300枚ゲット！" },
    jp:      { id: "jp",      name: "おやじJP",   short: "JP",    color: "#e62445", text: "#fff49e", desc: "スタンプ10個賭けでジャックポット獲得!!" },
    gag:     { id: "gag",     name: "一発ギャグ", short: "ギャグ", color: "#5b4475", text: "#e6d8ff", desc: "おやじのダジャレが炸裂…（ハズレ）" }
  };

  GS.OYAJI_GAGS = [
    { id: "g1",  line: "「イカ」がでしたか〜？ …なんつって！" },
    { id: "g2",  line: "「タイ」へんお待たせしましたっ！" },
    { id: "g3",  line: "「エビ」ばでぃセイ！ガッポリ〜！" },
    { id: "g4",  line: "「ウニ」だけに、ウニ〜んと唸るうまさ！" },
    { id: "g5",  line: "「いくら」何でも、そりゃ「いくら」だべ！" },
    { id: "g6",  line: "「タコ」揚げ大会で、たこ焼き食ったぞ！" },
    { id: "g7",  line: "「アナゴ」だけに、あなご（穴ご）っそり空いたな！" },
    { id: "g8",  line: "「サーモン」題です、今のネタはな〜んだ？" },
    { id: "g9",  line: "「ハマチ」だけに、お約束は待っち（ハマチ）かね！" },
    { id: "g10", line: "「たまご」だけに、たま〜にご来店ありがとう！" },
    { id: "g11", line: "「大トロ」だけに、おーっとろ（驚）いたか！？" },
    { id: "g12", line: "「マグロ」だけに、目が真っ黒（まぐろ）だぜ！" }
  ];

  // =========================================================================
  // 動的18ポケット盤面生成（同ネタが隣り合いにくい均等分散配置）
  // =========================================================================
  function pickPattern() {
    let total = 0;
    GS.BOARD_PATTERNS.forEach((p) => { total += p.weight; });
    let r = Math.random() * total;
    for (let i = 0; i < GS.BOARD_PATTERNS.length; i++) {
      r -= GS.BOARD_PATTERNS[i].weight;
      if (r <= 0) return GS.BOARD_PATTERNS[i];
    }
    return GS.BOARD_PATTERNS[0];
  }

  function pickUnusedNetaForCount(cnt, usedSet) {
    const exact = (GS.NETA_BY_BASE[cnt] || []).filter((n) => !usedSet.has(n.id));
    if (exact.length > 0) return exact[Math.floor(Math.random() * exact.length)];
    const any = GS.NETA_SPECS.filter((n) => !usedSet.has(n.id));
    return any[Math.floor(Math.random() * any.length)];
  }

  GS.generateRoundBoard = function (modeObj) {
    const m = modeObj || GS.RTP_MODES.normal;
    const pat = pickPattern();
    const used = new Set();
    const groups = []; // [{ id, count }]

    pat.counts.forEach((cnt) => {
      const spec = pickUnusedNetaForCount(cnt, used);
      used.add(spec.id);
      groups.push({ id: spec.id, count: cnt });
    });

    // 残り3枠：おやじSP(1〜3枠)＋余りがあれば6種目のレアネタを配置して18ポケット全部活用！
    const spCount = Math.max(1, Math.min(3, m.spPocketCount || 2));
    groups.push({ id: "oyaji_sp", count: spCount });
    const rem = 18 - (15 + spCount);
    if (rem > 0) {
      const extraSpec = pickUnusedNetaForCount(rem, used);
      used.add(extraSpec.id);
      groups.push({ id: extraSpec.id, count: rem });
    }

    // 均等分散アルゴリズム（多いものから等間隔スロットへ配置して隣り合わせを最小化）
    const pockets = new Array(18).fill(null);
    // まずおやじSPを等間隔に配置（0, 9, 6/12 等）
    const spSlots = spCount === 1 ? [0] : spCount === 2 ? [0, 9] : [0, 6, 12];
    spSlots.forEach((idx) => { pockets[idx] = "oyaji_sp"; });

    const netaGroups = groups.filter((g) => g.id !== "oyaji_sp").sort((a, b) => b.count - a.count);
    netaGroups.forEach((g, gi) => {
      const open = [];
      for (let i = 0; i < 18; i++) if (pockets[i] === null) open.push(i);
      const step = open.length / g.count;
      const offset = (gi * 2) % open.length;
      const picked = new Set();
      for (let k = 0; k < g.count; k++) {
        let pos = Math.floor((offset + k * step) % open.length);
        let tries = 0;
        while (picked.has(pos) && tries < open.length) { pos = (pos + 1) % open.length; tries++; }
        picked.add(pos);
        pockets[open[pos]] = g.id;
      }
    });

    const netaCounts = {};
    pockets.forEach((id) => {
      if (id && id !== "oyaji_sp") netaCounts[id] = (netaCounts[id] || 0) + 1;
    });

    return {
      patternId: pat.id,
      patternName: pat.name,
      pockets,
      netaCounts,
      spCount
    };
  };

  // =========================================================================
  // 多変量超幾何分布による厳密ビンゴ確率＆配当算出（重複ネタ完全対応！）
  // =========================================================================
  function comb(n, r) {
    if (r < 0 || r > n) return 0;
    if (r === 0 || r === n) return 1;
    let res = 1;
    for (let i = 1; i <= Math.min(r, n - r); i++) res = (res * (n - i + 1)) / i;
    return res;
  }

  GS.countArray = function (arr) {
    const map = {};
    for (let i = 0; i < arr.length; i++) map[arr[i]] = (map[arr[i]] || 0) + 1;
    return map;
  };

  GS.exactMultisetHitProb = function (boardNetaCounts, dishNetas) {
    const req = GS.countArray(dishNetas);
    const keys = Object.keys(req);
    if (dishNetas.length === 0 || dishNetas.length > 5) return 0;
    let sumBoardReq = 0;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i], c = boardNetaCounts[k] || 0;
      if (req[k] > c) return 0;
      sumBoardReq += c;
    }
    const otherPockets = 18 - sumBoardReq;
    const totalWays = comb(18, 5);

    function dfs(idx, ballsLeft) {
      if (idx === keys.length) return comb(otherPockets, ballsLeft);
      const k = keys[idx], c = boardNetaCounts[k] || 0, r = req[k];
      let ways = 0;
      const hi = Math.min(c, ballsLeft);
      for (let take = r; take <= hi; take++) {
        ways += comb(c, take) * dfs(idx + 1, ballsLeft - take);
      }
      return ways;
    }
    return Math.max(0.00005, dfs(0, 5) / totalWays);
  };

  GS.getDishTypeByLen = function (len) {
    if (len <= 2) return "maru";
    if (len === 3) return "geta";
    return "fune";
  };

  GS.calcPlatePayout = function (typeId, netaIds, boardNetaCounts, modeObj) {
    const pt = GS.PLATE_TYPES[typeId];
    const m = modeObj || GS.RTP_MODES.normal;
    const p0 = GS.exactMultisetHitProb(boardNetaCounts, netaIds);
    if (p0 <= 0) return pt.baseBet;
    const fcBonus = typeId === "fune" ? 3.2 : typeId === "geta" ? 1.85 : 1.0;
    const effP = Math.min(0.86, p0 * fcBonus);
    const raw = (pt.baseBet * 0.85 * m.payoutScale) / effP;
    const caps = { maru: [12, 85], geta: [18, 280], fune: [45, 3600] };
    const [mn, mx] = caps[typeId] || [12, 3600];
    const clamped = Math.max(mn, Math.min(mx * m.payoutScale, raw));
    if (clamped >= 1000) return Math.round(clamped / 50) * 50;
    if (clamped >= 200) return Math.round(clamped / 10) * 10;
    return Math.max(mn, Math.round(clamped / 2) * 2);
  };

  // ラウンドの18ポケット盤面に合わせた名物お皿メニュー18皿を自動生成！
  GS.generateRoundMenu = function (board, modeObj) {
    const counts = board.netaCounts;
    const sorted = Object.keys(counts).sort((a, b) => counts[b] - counts[a]); // 多い順
    const most = sorted[0];
    const second = sorted[1] || most;
    const third = sorted[2] || second;
    const fourth = sorted[3] || third;
    const rarest = sorted[sorted.length - 1];

    const dishes = [];
    const seenSig = new Set();
    let seq = 1;

    function addDish(typeId, netas, title) {
      // 盤面に存在しない超過個数は安全クランプ
      const req = GS.countArray(netas);
      for (const k in req) if (req[k] > (counts[k] || 0)) return false;
      const sig = typeId + ":" + netas.slice().sort().join(",");
      if (seenSig.has(sig)) return false;
      seenSig.add(sig);
      dishes.push({
        uid: "d" + (seq++),
        type: typeId,
        title,
        netas: netas.slice(),
        baseBet: GS.PLATE_TYPES[typeId].baseBet,
        basePayout: GS.calcPlatePayout(typeId, netas, counts, modeObj)
      });
      return true;
    }

    // 1. 丸皿 6種（1貫×3、2貫コンビ／ダブル×3）
    addDish("maru", [most], GS.NETA_MAP[most].short + "一皿");
    addDish("maru", [third], GS.NETA_MAP[third].short + "一皿");
    addDish("maru", [rarest], "特選" + GS.NETA_MAP[rarest].short);
    if (counts[most] >= 2) addDish("maru", [most, most], GS.NETA_MAP[most].short + "ダブル");
    addDish("maru", [most, second], "定番二貫盛");
    addDish("maru", [second, rarest], "上ネタ二貫");
    if (dishes.length < 6) addDish("maru", [third, fourth], "おすすめ二貫");

    // 2. ゲタ盛 6種（3貫・重複あり＆3種ミックス）
    if (counts[most] >= 2) addDish("geta", [most, most, second], GS.NETA_MAP[most].short + "×2ゲタ");
    addDish("geta", [most, second, third], "定番三貫ゲタ");
    if (counts[second] >= 2) addDish("geta", [second, second, fourth], GS.NETA_MAP[second].short + "×2ゲタ");
    addDish("geta", [most, third, rarest], "上ゲタ盛");
    addDish("geta", [second, fourth, rarest], "特上ゲタ盛");
    if (counts[most] >= 3) addDish("geta", [most, most, most], GS.NETA_MAP[most].short + "トリプル!");
    else addDish("geta", [third, fourth, rarest], "大将ゲタ盛");

    // 3. 舟盛 6種（5貫・本家名物の「〇〇×2舟盛」「〇〇ファイブ」等を収録！）
    if (counts[most] >= 2) addDish("fune", [most, most, second, third, fourth], GS.NETA_MAP[most].short + "×2定番舟");
    if (counts[most] >= 2) addDish("fune", [most, most, second, third, rarest], GS.NETA_MAP[most].short + "×2特上舟");
    if (counts[second] >= 2) addDish("fune", [second, second, most, third, rarest], GS.NETA_MAP[second].short + "×2上舟盛");
    addDish("fune", [most, second, third, fourth, rarest], "五種オールスター舟");
    if (counts[most] >= 2 && counts[second] >= 2) addDish("fune", [most, most, second, second, rarest], "Wペア極上舟");
    if (counts[most] >= 5) addDish("fune", [most, most, most, most, most], "★" + GS.NETA_MAP[most].short + "ファイブ!!");
    else if (counts[most] >= 4) addDish("fune", [most, most, most, most, rarest], "★" + GS.NETA_MAP[most].short + "×4爆裂舟!");
    else if (counts[most] >= 3 && counts[second] >= 2) addDish("fune", [most, most, most, second, second], "★3×2フルハウス舟!");

    return dishes;
  };

  GS.ONLINE_CONFIG = {
    peerIdPrefix: "gs-party-2026-",
    roomCodeLength: 4,
    roomCodeChars: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
    maxPlayers: 4,
    pingIntervalSec: 2.5,
    fishSnapIntervalSec: 0.085,
    cdnUrls: [
      "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js",
      "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"
    ],
    customServer: null,
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
      { urls: "stun:stun2.l.google.com:19302" }
    ]
  };
})(window);

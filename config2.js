/* ギョ〜転！ガッポリすし Web v3 — 初代16ポケット連続ブロック配列・全36種・3/5/10BET・10皿重ねがけ・厳密確率倍率 */
(function (global) {
  "use strict";
  const GS = (global.GS = global.GS || {});

  GS.VERSION = "3.0.0";
  GS.NUM_POCKETS = 16; // 初代ガッポリすし準拠：15すし枠(5種)＋1おやじSP＝16ポケット
  GS.INITIAL_MEDALS = 500;
  GS.REFILL_AMOUNT = 300;
  GS.REFILL_THRESHOLD = 100;
  GS.MAX_STACK_PER_DISH = 10; // 同じお皿は10皿まで重ねがけOK！
  GS.MAX_UNIQUE_DISHES = 8;   // 1ラウンドで最大8種類のお皿まで注文可能

  GS.PLAYER_THEMES = [
    { id: 0, label: "P1", color: "#ffd45a", dark: "#664000" },
    { id: 1, label: "P2", color: "#ff6b7a", dark: "#661220" },
    { id: 2, label: "P3", color: "#4de09d", dark: "#0a4c2d" },
    { id: 3, label: "P4", color: "#c67dff", dark: "#3f1468" }
  ];

  // 盤面の5ネタブロック用 識別カラー（同じネタの塊が一目で分かる実機風配色！）
  GS.BLOCK_COLORS = [
    { bg: "#7d2038", bgAlt: "#6b182e", border: "#ff8da8", tag: "#ffd1dc" }, // ブロック0（最レア）
    { bg: "#4a2472", bgAlt: "#3d1b61", border: "#c59cff", tag: "#e6d4ff" }, // ブロック1
    { bg: "#1a527a", bgAlt: "#144263", border: "#76d4ff", tag: "#d4f2ff" }, // ブロック2
    { bg: "#186446", bgAlt: "#125238", border: "#74f2be", tag: "#d4ffec" }, // ブロック3
    { bg: "#7a4a16", bgAlt: "#663c10", border: "#ffd275", tag: "#fff0c4" }  // ブロック4（最多）
  ];

  // 実機『がっぽり寿司』全36種すしネタ（1個枠6・2個枠7・3個枠11・4個枠7・5個枠5）
  GS.NETA_SPECS = [
    // --- 1個枠（6種：超レア） ---
    { id: "otoro",      name: "大トロ",             short: "大トロ",   basePockets: 1, style: "nigiri", color: "#ff889e", accent: "#ffe8ee", stripe: "marbled" },
    { id: "chutoro",    name: "中トロ",             short: "中トロ",   basePockets: 1, style: "nigiri", color: "#e64a62", accent: "#ffc2cc", stripe: "marbled" },
    { id: "tai",        name: "タイ",               short: "タイ",     basePockets: 1, style: "nigiri", color: "#f2d6d0", accent: "#fff8f6", stripe: "skin" },
    { id: "kani",       name: "かに",               short: "かに",     basePockets: 1, style: "kani",   color: "#ff5538", accent: "#fff2e8", stripe: "none" },
    { id: "uni",        name: "うに",               short: "うに",     basePockets: 1, style: "gunkan", color: "#f09e00", accent: "#ffe066", stripe: "uni" },
    { id: "fugu",       name: "ふぐ",               short: "ふぐ",     basePockets: 1, style: "nigiri", color: "#e6f2f5", accent: "#ffffff", stripe: "ponzu" },

    // --- 2個枠（7種：レア） ---
    { id: "hamachi",    name: "はまち",             short: "はまち",   basePockets: 2, style: "nigiri", color: "#e6b8b8", accent: "#c8d8e8", stripe: "silver" },
    { id: "anago",      name: "あなご",             short: "あなご",   basePockets: 2, style: "nigiri", color: "#8f4a1c", accent: "#d9924c", stripe: "tsume" },
    { id: "unagi",      name: "うなぎ",             short: "うなぎ",   basePockets: 2, style: "nigiri", color: "#5c2a0c", accent: "#b86828", stripe: "unagi" },
    { id: "akagai",     name: "赤貝",               short: "赤貝",     basePockets: 2, style: "shell",  color: "#e8542e", accent: "#ffaa78", stripe: "rib" },
    { id: "hotate",     name: "ほたて",             short: "ほたて",   basePockets: 2, style: "hotate", color: "#f7f0df", accent: "#ffffff", stripe: "none" },
    { id: "ikura",      name: "いくら",             short: "いくら",   basePockets: 2, style: "gunkan", color: "#ff4818", accent: "#ffb86c", stripe: "ikura" },
    { id: "steak",      name: "ステーキ",           short: "ステーキ", basePockets: 2, style: "steak",  color: "#6b281c", accent: "#c95848", stripe: "grill" },

    // --- 3個枠（11種：標準） ---
    { id: "maguro",     name: "マグロ",             short: "マグロ",   basePockets: 3, style: "nigiri", color: "#d92634", accent: "#ff6e78", stripe: "gloss" },
    { id: "salmon",     name: "サーモン",           short: "サーモン", basePockets: 3, style: "nigiri", color: "#ff7e40", accent: "#ffd4b8", stripe: "salmon" },
    { id: "iwashi",     name: "いわし",             short: "いわし",   basePockets: 3, style: "nigiri", color: "#5278a6", accent: "#d8eaf7", stripe: "hikari" },
    { id: "aji",        name: "あじ",               short: "あじ",     basePockets: 3, style: "nigiri", color: "#6e8e9e", accent: "#e2f0f5", stripe: "ginger" },
    { id: "shimesaba",  name: "しめさば",           short: "しめさば", basePockets: 3, style: "nigiri", color: "#446482", accent: "#d0e4f2", stripe: "saba" },
    { id: "sanma",      name: "さんま",             short: "さんま",   basePockets: 3, style: "nigiri", color: "#5e748c", accent: "#e8f2fa", stripe: "hikari" },
    { id: "katsuo",     name: "かつお",             short: "かつお",   basePockets: 3, style: "nigiri", color: "#9c242e", accent: "#42241c", stripe: "tataki" },
    { id: "engawa",     name: "えんがわ",           short: "えんがわ", basePockets: 3, style: "nigiri", color: "#f2f0e8", accent: "#ffffff", stripe: "rib" },
    { id: "kanpachi",   name: "かんぱち",           short: "かんぱち", basePockets: 3, style: "nigiri", color: "#e8c4be", accent: "#b89070", stripe: "silver" },
    { id: "kohada",     name: "こはだ",             short: "こはだ",   basePockets: 3, style: "nigiri", color: "#7a8fa6", accent: "#eaf4ff", stripe: "dots" },
    { id: "hokkigai",   name: "ほっき貝",           short: "ほっき貝", basePockets: 3, style: "shell",  color: "#c9384a", accent: "#f7ecec", stripe: "tip" },

    // --- 4個枠（7種：多め） ---
    { id: "ebi",        name: "えび",               short: "えび",     basePockets: 4, style: "ebi",    color: "#ff5c2e", accent: "#fff7f0", stripe: "none" },
    { id: "ika",        name: "いか",               short: "いか",     basePockets: 4, style: "nigiri", color: "#edf5fc", accent: "#ffffff", stripe: "ika" },
    { id: "tako",       name: "たこ",               short: "たこ",     basePockets: 4, style: "tako",   color: "#c93242", accent: "#fff4f2", stripe: "none" },
    { id: "tamago",     name: "たまご",             short: "たまご",   basePockets: 4, style: "tamago", color: "#ffd028", accent: "#ffe880", stripe: "none" },
    { id: "negitoro",   name: "ねぎとろ",           short: "ねぎとろ", basePockets: 4, style: "gunkan", color: "#f0687c", accent: "#48b848", stripe: "negi" },
    { id: "kazunoko",   name: "かずのこ",           short: "かずのこ", basePockets: 4, style: "tamago", color: "#f2b824", accent: "#ffe47a", stripe: "roe" },
    { id: "california", name: "カリフォルニアロール",short: "カリフォ", basePockets: 4, style: "cali",   color: "#ff8c42", accent: "#66c252", stripe: "none" },

    // --- 5個枠（5種：大量・ファイブ枠） ---
    { id: "kappa",      name: "かっぱ巻",           short: "かっぱ巻", basePockets: 5, style: "maki",   color: "#3cb848", accent: "#c8f5b8", stripe: "none" },
    { id: "natto",      name: "納豆巻",             short: "納豆巻",   basePockets: 5, style: "maki",   color: "#9e6224", accent: "#d9a25e", stripe: "beans" },
    { id: "tekka",      name: "鉄火巻",             short: "鉄火巻",   basePockets: 5, style: "maki",   color: "#d42634", accent: "#ff727c", stripe: "none" },
    { id: "corn",       name: "コーン",             short: "コーン",   basePockets: 5, style: "gunkan", color: "#ffd626", accent: "#fff6d6", stripe: "corn" },
    { id: "inari",      name: "いなりずし",         short: "いなり",   basePockets: 5, style: "inari",  color: "#c9822c", accent: "#f2c278", stripe: "none" }
  ];

  GS.NETA_MAP = {};
  GS.NETA_BY_BASE = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  GS.NETA_SPECS.forEach((s) => {
    GS.NETA_MAP[s.id] = s;
    if (GS.NETA_BY_BASE[s.basePockets]) GS.NETA_BY_BASE[s.basePockets].push(s);
  });

  // 実機配列パターン（5種×合計15ポケット＋おやじSP 1ポケット＝16ポケット）
  GS.BOARD_PATTERNS = [
    { id: "stairs",    name: "階段 1-2-3-4-5",       counts: [1, 2, 3, 4, 5], weight: 30 },
    { id: "even3",     name: "均等 3-3-3-3-3",       counts: [3, 3, 3, 3, 3], weight: 16 },
    { id: "two_top",   name: "大皿 1-2-4-4-4",       counts: [1, 2, 4, 4, 4], weight: 14 },
    { id: "wave",      name: "波型 2-2-3-4-4",       counts: [2, 2, 3, 4, 4], weight: 14 },
    { id: "dbl_five",  name: "W5枠 1-2-2-5-5",       counts: [1, 2, 2, 5, 5], weight: 12 },
    { id: "mid_thick", name: "中堅 2-3-3-3-4",       counts: [2, 3, 3, 3, 4], weight: 12 },
    { id: "high_risk", name: "激アツ 1-1-3-5-5",     counts: [1, 1, 3, 5, 5], weight: 8 },
    { id: "rare_four", name: "極上 1-1-4-4-5",       counts: [1, 1, 4, 4, 5], weight: 8 }
  ];

  // お皿カテゴリ定義（ユーザー指定：丸3枚 / ゲタ(3貫)5枚 / 舟盛(5貫)10枚・フリーチョイス20% / 90%）
  GS.PLATE_TYPES = {
    maru: { id: "maru", name: "丸皿",   baseBet: 3,  fcChance: 0.00, color: "#42b8e8" },
    geta: { id: "geta", name: "ゲタ盛", baseBet: 5,  fcChance: 0.20, color: "#e69c35" },
    fune: { id: "fune", name: "舟盛",   baseBet: 10, fcChance: 0.90, color: "#ff4d6a" }
  };

  // 難易度・出やすさ5モード
  GS.RTP_MODES = {
    hell: {
      id: "hell", label: "超激辛", shortLabel: "超激辛", cssClass: "mode-hell",
      rtpTarget: 0.72, fcGeta: 0.14, fcFune: 0.78, stampBetUnit: 25,
      bonusPocketCount: 1, jpContrib: 0.015
    },
    hard: {
      id: "hard", label: "激辛", shortLabel: "激辛", cssClass: "mode-hard",
      rtpTarget: 0.80, fcGeta: 0.17, fcFune: 0.85, stampBetUnit: 20,
      bonusPocketCount: 2, jpContrib: 0.018
    },
    normal: {
      id: "normal", label: "標準", shortLabel: "標準", cssClass: "mode-normal",
      rtpTarget: 0.88, fcGeta: 0.20, fcFune: 0.90, stampBetUnit: 15,
      bonusPocketCount: 2, jpContrib: 0.022
    },
    sweet: {
      id: "sweet", label: "甘口", shortLabel: "甘口", cssClass: "mode-sweet",
      rtpTarget: 1.02, fcGeta: 0.25, fcFune: 0.93, stampBetUnit: 12,
      bonusPocketCount: 3, jpContrib: 0.028
    },
    dopamine: {
      id: "dopamine", label: "ドーパミン", shortLabel: "ドーパミン", cssClass: "mode-dopamine",
      rtpTarget: 1.24, fcGeta: 0.32, fcFune: 0.95, stampBetUnit: 10,
      bonusPocketCount: 4, jpContrib: 0.040
    }
  };

  GS.STAMP_MAX = 10;
  GS.STAMP_COST_PUDDING = 5;
  GS.STAMP_COST_JP = 10;
  GS.PUDDING_REWARDS = [100, 150, 200, 300];
  GS.BONUS_REWARDS = [30, 50, 80, 100];
  GS.JP_BASE = 1200;
  GS.JP_MAX = 9999;

  // おやじスペシャル（漁・大漁廃止！16−5＝空き11ポケットのシンプル爽快構成）
  GS.SP_POCKET_TYPES = {
    jp:      { id: "jp",      name: "おやじJP",     short: "JP",       color: "#e62040", text: "#fff49e", desc: "スタンプ10個賭けでジャックポット獲得!!" },
    pudding: { id: "pudding", name: "プリン",       short: "プリン",   color: "#f2b824", text: "#2e1400", desc: "スタンプ5個賭けで100〜300枚ゲット！" },
    bonus:   { id: "bonus",   name: "おやじボーナス",short: "ボーナス", color: "#19a86e", text: "#f2fff8", desc: "スタンプ不要！お小遣い＋今回ビンゴ配当ボーナス！" },
    gag:     { id: "gag",     name: "一発ギャグ",   short: "ギャグ",   color: "#523d6b", text: "#e6d8ff", desc: "おやじのダジャレが炸裂…（ハズレ）" }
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
  // 実機準拠：16ポケット連続ブロック配列生成（同じネタが隣同士にまとまって並ぶ！）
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

  GS.generateRoundBoard = function () {
    const pat = pickPattern();
    const used = new Set();
    // 5種のネタを選出（少ない枠＝レア→多い枠の順に並べてブロック0〜4に割り当て）
    const blocks = pat.counts.map((cnt, bi) => {
      const spec = pickUnusedNetaForCount(cnt, used);
      used.add(spec.id);
      return { id: spec.id, count: cnt, blockIdx: bi };
    });

    // ポケット0：おやじSP（1枠）、ポケット1〜15：同じネタが連続したブロックで並ぶ！
    // 少し変化を出すため、5ブロックの並び順は「階段昇順」または「シャッフルブロック順」から選択
    const orderedBlocks = blocks.slice();
    if (pat.id !== "stairs" && Math.random() < 0.5) {
      for (let i = orderedBlocks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = orderedBlocks[i]; orderedBlocks[i] = orderedBlocks[j]; orderedBlocks[j] = tmp;
      }
    }

    const pockets = ["oyaji_sp"];
    const pocketBlockIdx = [-1]; // -1 = SP, 0..4 = ブロック色番号
    const netaCounts = {};
    const netaBlockMap = {};

    orderedBlocks.forEach((b) => {
      netaCounts[b.id] = b.count;
      netaBlockMap[b.id] = b.blockIdx;
      for (let k = 0; k < b.count; k++) {
        pockets.push(b.id);
        pocketBlockIdx.push(b.blockIdx);
      }
    });

    return {
      patternId: pat.id,
      patternName: pat.name,
      pockets,         // length 16
      pocketBlockIdx,  // length 16
      netaCounts,      // { netaId: count } (sum=15)
      netaBlockMap,    // { netaId: 0..4 }
      orderIds: orderedBlocks.map((b) => b.id)
    };
  };

  // =========================================================================
  // 16ポケット・5球 厳密確率（通常＋フリーチョイス込み）＆倍率自動算出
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

  GS.exactProb16 = function (boardNetaCounts, dishNetas, allowOneFreeChoice) {
    const req = GS.countArray(dishNetas);
    const keys = Object.keys(req);
    if (dishNetas.length === 0 || dishNetas.length > 5) return 0;
    let sumBoard = 0;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i], c = boardNetaCounts[k] || 0;
      if (req[k] > c) return 0;
      sumBoard += c;
    }
    const other = GS.NUM_POCKETS - sumBoard;
    const total = comb(GS.NUM_POCKETS, 5);
    const maxDeficit = allowOneFreeChoice ? 1 : 0;

    function dfs(idx, left, deficit) {
      if (deficit > maxDeficit) return 0;
      if (idx === keys.length) return comb(other, left);
      const k = keys[idx], c = boardNetaCounts[k] || 0, r = req[k];
      let ways = 0;
      const hi = Math.min(c, left);
      const lo = allowOneFreeChoice ? 0 : r;
      for (let take = lo; take <= hi; take++) {
        const addDef = Math.max(0, r - take);
        if (deficit + addDef <= maxDeficit) {
          ways += comb(c, take) * dfs(idx + 1, left - take, deficit + addDef);
        }
      }
      return ways;
    }
    return Math.max(0.00008, dfs(0, 5, 0) / total);
  };

  GS.getDishTypeByLen = function (len) {
    if (len <= 2) return "maru";
    if (len === 3) return "geta";
    return "fune";
  };

  // 当たる厳密確率に応じた1皿あたり配当＆倍率を返す
  GS.calcPlateQuote = function (typeId, netaIds, boardNetaCounts, modeObj) {
    const pt = GS.PLATE_TYPES[typeId];
    const m = modeObj || GS.RTP_MODES.normal;
    const fcRate = typeId === "fune" ? m.fcFune : typeId === "geta" ? m.fcGeta : 0;
    const p0 = GS.exactProb16(boardNetaCounts, netaIds, false);
    const p1 = fcRate > 0 ? GS.exactProb16(boardNetaCounts, netaIds, true) : p0;
    const pEff = Math.min(0.92, (1 - fcRate) * p0 + fcRate * p1);
    const raw = (pt.baseBet * m.rtpTarget) / Math.max(0.0001, pEff);
    const maxCap = typeId === "maru" ? 90 : typeId === "geta" ? 300 : 999;
    let pay = Math.max(pt.baseBet + 1, Math.min(maxCap, Math.round(raw)));
    if (pay >= 200) pay = Math.round(pay / 5) * 5;
    const mult = Math.round((pay / pt.baseBet) * 10) / 10;
    return { baseBet: pt.baseBet, payout: pay, mult, hitProbPct: Math.round(pEff * 1000) / 10 };
  };

  // 今の16ポケット盤面に合わせたおすすめメニュー18皿（丸6・ゲタ6・舟6）
  GS.generateRoundMenu = function (board, modeObj) {
    const counts = board.netaCounts;
    const sorted = Object.keys(counts).sort((a, b) => counts[b] - counts[a]); // 多い順
    const most = sorted[0];
    const second = sorted[1] || most;
    const third = sorted[2] || second;
    const fourth = sorted[3] || third;
    const rarest = sorted[sorted.length - 1];

    const dishes = [];
    const seen = new Set();
    let seq = 1;

    function addDish(typeId, netas, title) {
      const req = GS.countArray(netas);
      for (const k in req) if (req[k] > (counts[k] || 0)) return false;
      const sig = typeId + ":" + netas.slice().sort().join(",");
      if (seen.has(sig)) return false;
      seen.add(sig);
      const q = GS.calcPlateQuote(typeId, netas, counts, modeObj);
      dishes.push({
        uid: "d" + (seq++),
        sig,
        type: typeId,
        title,
        netas: netas.slice(),
        baseBet: q.baseBet,
        basePayout: q.payout,
        mult: q.mult,
        hitProbPct: q.hitProbPct
      });
      return true;
    }

    // 丸皿(3枚) 6種
    addDish("maru", [most], GS.NETA_MAP[most].short + "一皿");
    addDish("maru", [third], GS.NETA_MAP[third].short + "一皿");
    addDish("maru", [rarest], "特選" + GS.NETA_MAP[rarest].short);
    if (counts[most] >= 2) addDish("maru", [most, most], GS.NETA_MAP[most].short + "ダブル");
    addDish("maru", [most, second], "定番二貫");
    addDish("maru", [second, rarest], "上二貫盛");
    if (dishes.length < 6) addDish("maru", [third, rarest], "厳選二貫");

    // ゲタ盛(5枚・3貫) 6種
    if (counts[most] >= 2) addDish("geta", [most, most, second], GS.NETA_MAP[most].short + "×2ゲタ");
    addDish("geta", [most, second, third], "定番ゲタ盛");
    if (counts[second] >= 2) addDish("geta", [second, second, fourth], GS.NETA_MAP[second].short + "×2ゲタ");
    addDish("geta", [most, third, rarest], "上ゲタ盛");
    addDish("geta", [second, fourth, rarest], "特上ゲタ盛");
    if (counts[most] >= 3) addDish("geta", [most, most, most], GS.NETA_MAP[most].short + "×3!");
    else addDish("geta", [third, fourth, rarest], "大将ゲタ盛");

    // 舟盛(10枚・5貫) 6種
    if (counts[most] >= 2) addDish("fune", [most, most, second, third, fourth], GS.NETA_MAP[most].short + "×2定番舟");
    if (counts[most] >= 2) addDish("fune", [most, most, second, third, rarest], GS.NETA_MAP[most].short + "×2特上舟");
    if (counts[second] >= 2) addDish("fune", [second, second, most, third, rarest], GS.NETA_MAP[second].short + "×2上舟");
    addDish("fune", [most, second, third, fourth, rarest], "5種オールスター舟");
    if (counts[most] >= 2 && counts[second] >= 2) addDish("fune", [most, most, second, second, rarest], "Wペア豪華舟");
    if (counts[most] >= 5) addDish("fune", [most, most, most, most, most], "★" + GS.NETA_MAP[most].short + "ファイブ!");
    else if (counts[most] >= 4) addDish("fune", [most, most, most, most, rarest], "★" + GS.NETA_MAP[most].short + "×4爆裂舟!");
    else if (counts[most] >= 3 && counts[second] >= 2) addDish("fune", [most, most, most, second, second], "★3×2フルハウス舟");

    return dishes;
  };

  GS.ONLINE_CONFIG = {
    peerIdPrefix: "gs-party-2026-",
    roomCodeLength: 4,
    roomCodeChars: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
    maxPlayers: 4,
    pingIntervalSec: 2.5,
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

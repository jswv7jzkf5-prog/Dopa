/* フィッシュハンター Web DX — localStorage セーブ・v2互換移行・全50種図鑑管理 */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});
  const SAVE_KEY_V3 = "fish_hunter_web_save_v3";
  const SAVE_KEY_V2 = "fish_hunter_web_save_v2";

  function createDefaultSave() {
    const dex = {};
    FH.FISH_SPECS.forEach((s) => {
      dex[s.id] = { discovered: false, caught: 0, bestRouletteMult: 0 };
    });
    return {
      version: 3,
      medals: FH.INITIAL_MEDALS,
      bestSingleWin: 0,
      totalCaught: 0,
      maxCombo: 0,
      laserCharge: 0,
      visitedStages: ["coral_reef"],
      betIndex: FH.DEFAULT_BET_INDEX,
      settings: {
        rtpMode: "normal",
        cpuCount: 2,
        quality: "standard",
        muted: false,
        autoFire: false,
        laserMode: "all",   // "all" (全消費) | "single" (100%小出し)
        probDisplay: "all"  // "all" | "midboss" | "off"
      },
      dex: dex
    };
  }

  function sanitizeSave(raw) {
    const def = createDefaultSave();
    if (!raw || typeof raw !== "object") return def;

    const out = Object.assign({}, def);
    out.medals = Number.isFinite(raw.medals) && raw.medals >= 0 ? Math.floor(raw.medals) : def.medals;
    out.bestSingleWin = Number.isFinite(raw.bestSingleWin) && raw.bestSingleWin >= 0 ? Math.floor(raw.bestSingleWin) : 0;
    out.totalCaught = Number.isFinite(raw.totalCaught) && raw.totalCaught >= 0 ? Math.floor(raw.totalCaught) : 0;
    out.maxCombo = Number.isFinite(raw.maxCombo) && raw.maxCombo >= 0 ? Math.floor(raw.maxCombo) : 0;
    out.laserCharge = Number.isFinite(raw.laserCharge) && raw.laserCharge >= 0
      ? Math.min(FH.LASER_MAX_CHARGE, raw.laserCharge) : 0;

    if (Number.isInteger(raw.betIndex) && raw.betIndex >= 0 && raw.betIndex < FH.BET_STEPS.length) {
      out.betIndex = raw.betIndex;
    }

    if (Array.isArray(raw.visitedStages)) {
      const validIds = new Set(FH.STAGES.map((st) => st.id));
      const cleanStages = Array.from(new Set(raw.visitedStages.filter((id) => validIds.has(id))));
      out.visitedStages = cleanStages.length > 0 ? cleanStages : ["coral_reef"];
    }

    if (raw.settings && typeof raw.settings === "object") {
      const s = raw.settings;
      if (FH.RTP_MODES[s.rtpMode]) out.settings.rtpMode = s.rtpMode;
      if (Number.isInteger(s.cpuCount) && s.cpuCount >= 0 && s.cpuCount <= 3) out.settings.cpuCount = s.cpuCount;
      if (s.quality === "standard" || s.quality === "light") out.settings.quality = s.quality;
      if (typeof s.muted === "boolean") out.settings.muted = s.muted;
      if (typeof s.autoFire === "boolean") out.settings.autoFire = s.autoFire;
      if (s.laserMode === "all" || s.laserMode === "single") out.settings.laserMode = s.laserMode;
      if (s.probDisplay === "all" || s.probDisplay === "midboss" || s.probDisplay === "off") out.settings.probDisplay = s.probDisplay;
    }

    const cleanDex = {};
    FH.FISH_SPECS.forEach((spec) => {
      const entry = raw.dex && raw.dex[spec.id];
      cleanDex[spec.id] = {
        discovered: !!(entry && (entry.discovered || entry.caught > 0)),
        caught: entry && Number.isFinite(entry.caught) && entry.caught >= 0 ? Math.floor(entry.caught) : 0,
        bestRouletteMult: entry && Number.isFinite(entry.bestRouletteMult) && entry.bestRouletteMult >= 0 ? Math.floor(entry.bestRouletteMult) : 0
      };
    });
    out.dex = cleanDex;

    return out;
  }

  let current = null;
  let dirty = false;
  let lastSaveMs = 0;

  FH.Storage = {
    load() {
      try {
        const textV3 = global.localStorage.getItem(SAVE_KEY_V3);
        const textV2 = textV3 ? null : global.localStorage.getItem(SAVE_KEY_V2);
        const text = textV3 || textV2;
        if (!text) {
          current = createDefaultSave();
          return current;
        }
        current = sanitizeSave(JSON.parse(text));
      } catch (_err) {
        current = createDefaultSave();
      }
      return current;
    },

    get() {
      if (!current) this.load();
      return current;
    },

    markDirty() {
      dirty = true;
    },

    flush(force) {
      if (!current) return;
      const now = Date.now();
      if (!force && (!dirty || now - lastSaveMs < 1500)) return;
      dirty = false;
      lastSaveMs = now;
      try {
        global.localStorage.setItem(SAVE_KEY_V3, JSON.stringify(current));
      } catch (_err) {}
    },

    recordCatch(fishId, winMedals, rouletteMult) {
      const data = this.get();
      data.totalCaught += 1;
      if (winMedals > data.bestSingleWin) data.bestSingleWin = winMedals;
      const entry = data.dex[fishId];
      if (entry) {
        entry.discovered = true;
        entry.caught += 1;
        if (rouletteMult && rouletteMult > entry.bestRouletteMult) {
          entry.bestRouletteMult = rouletteMult;
        }
      }
      this.markDirty();
    },

    recordCombo(combo) {
      const data = this.get();
      if (combo > data.maxCombo) {
        data.maxCombo = combo;
        this.markDirty();
      }
    },

    recordStageVisit(stageId) {
      const data = this.get();
      if (!data.visitedStages.includes(stageId)) {
        data.visitedStages.push(stageId);
        this.markDirty();
      }
    },

    getDiscoveredCount() {
      const data = this.get();
      let c = 0;
      FH.FISH_SPECS.forEach((s) => {
        if (data.dex[s.id] && data.dex[s.id].discovered) c++;
      });
      return c;
    },

    reset() {
      current = createDefaultSave();
      dirty = true;
      this.flush(true);
      return current;
    }
  };
})(window);

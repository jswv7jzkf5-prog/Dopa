/* フィッシュハンター Web Online Party — Part1: localStorage セーブ / Part2: PeerJS オンライン通信 */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});
  const SAVE_KEY_V4 = "fish_hunter_web_save_v4";
  const SAVE_KEY_V3 = "fish_hunter_web_save_v3";
  const SAVE_KEY_V2 = "fish_hunter_web_save_v2";

  // =========================================================================
  // Part 1: localStorage セーブ・復旧・図鑑管理
  // =========================================================================
  function makePlayerSave(medals, betIndex, laserCharge) {
    return {
      medals: Number.isFinite(medals) && medals >= 0 ? Math.floor(medals) : FH.INITIAL_MEDALS,
      betIndex: Number.isInteger(betIndex) && betIndex >= 0 && betIndex < FH.BET_STEPS.length ? betIndex : FH.DEFAULT_BET_INDEX,
      laserCharge: Number.isFinite(laserCharge) && laserCharge >= 0 ? Math.min(FH.LASER_MAX_CHARGE, laserCharge) : 0,
      autoFire: false
    };
  }

  function sanitizeNickname(name) {
    if (typeof name !== "string") return "";
    return name.trim().slice(0, 10);
  }

  function createDefaultSave() {
    const dex = {};
    FH.FISH_SPECS.forEach((s) => { dex[s.id] = { discovered: false, caught: 0, bestRouletteMult: 0 }; });
    return {
      version: 4,
      medals: FH.INITIAL_MEDALS,
      bestSingleWin: 0,
      totalCaught: 0,
      maxCombo: 0,
      laserCharge: 0,
      visitedStages: ["coral_reef"],
      betIndex: FH.DEFAULT_BET_INDEX,
      partyPlayers: [
        makePlayerSave(FH.INITIAL_MEDALS, FH.DEFAULT_BET_INDEX, 0),
        makePlayerSave(FH.INITIAL_MEDALS, FH.DEFAULT_BET_INDEX, 0),
        makePlayerSave(FH.INITIAL_MEDALS, FH.DEFAULT_BET_INDEX, 0),
        makePlayerSave(FH.INITIAL_MEDALS, FH.DEFAULT_BET_INDEX, 0)
      ],
      settings: {
        rtpMode: "normal",
        playerCount: 1,
        flipTopPlayers: false,
        rouletteEnabled: true,
        cpuCount: 2,
        quality: "standard",
        muted: false,
        autoFire: false,
        laserMode: "all",
        probDisplay: "all",
        nickname: ""
      },
      dex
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
    out.laserCharge = Number.isFinite(raw.laserCharge) && raw.laserCharge >= 0 ? Math.min(FH.LASER_MAX_CHARGE, raw.laserCharge) : 0;
    if (Number.isInteger(raw.betIndex) && raw.betIndex >= 0 && raw.betIndex < FH.BET_STEPS.length) out.betIndex = raw.betIndex;

    if (Array.isArray(raw.visitedStages)) {
      const validIds = new Set(FH.STAGES.map((st) => st.id));
      const cleanStages = Array.from(new Set(raw.visitedStages.filter((id) => validIds.has(id))));
      out.visitedStages = cleanStages.length > 0 ? cleanStages : ["coral_reef"];
    }

    if (raw.settings && typeof raw.settings === "object") {
      const s = raw.settings;
      if (FH.RTP_MODES[s.rtpMode]) out.settings.rtpMode = s.rtpMode;
      if (Number.isInteger(s.playerCount) && s.playerCount >= 1 && s.playerCount <= 4) out.settings.playerCount = s.playerCount;
      if (typeof s.flipTopPlayers === "boolean") out.settings.flipTopPlayers = s.flipTopPlayers;
      if (typeof s.rouletteEnabled === "boolean") out.settings.rouletteEnabled = s.rouletteEnabled;
      if (Number.isInteger(s.cpuCount) && s.cpuCount >= 0 && s.cpuCount <= 3) out.settings.cpuCount = s.cpuCount;
      if (s.quality === "standard" || s.quality === "light" || s.quality === "ultra") out.settings.quality = s.quality;
      if (typeof s.muted === "boolean") out.settings.muted = s.muted;
      if (typeof s.autoFire === "boolean") out.settings.autoFire = s.autoFire;
      if (s.laserMode === "all" || s.laserMode === "single") out.settings.laserMode = s.laserMode;
      if (s.probDisplay === "all" || s.probDisplay === "midboss" || s.probDisplay === "off") out.settings.probDisplay = s.probDisplay;
      out.settings.nickname = sanitizeNickname(s.nickname);
    }

    if (Array.isArray(raw.partyPlayers) && raw.partyPlayers.length === 4) {
      out.partyPlayers = raw.partyPlayers.map((p) =>
        p ? makePlayerSave(p.medals, p.betIndex, p.laserCharge) : makePlayerSave(FH.INITIAL_MEDALS, FH.DEFAULT_BET_INDEX, 0)
      );
      out.partyPlayers[0].autoFire = !!(raw.partyPlayers[0] && raw.partyPlayers[0].autoFire);
    } else {
      out.partyPlayers[0] = makePlayerSave(out.medals, out.betIndex, out.laserCharge);
      out.partyPlayers[0].autoFire = out.settings.autoFire;
    }
    out.medals = out.partyPlayers[0].medals;
    out.betIndex = out.partyPlayers[0].betIndex;
    out.laserCharge = out.partyPlayers[0].laserCharge;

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
        const text = global.localStorage.getItem(SAVE_KEY_V4)
          || global.localStorage.getItem(SAVE_KEY_V3)
          || global.localStorage.getItem(SAVE_KEY_V2);
        current = text ? sanitizeSave(JSON.parse(text)) : createDefaultSave();
      } catch (_err) {
        current = createDefaultSave();
      }
      return current;
    },
    get() {
      if (!current) this.load();
      return current;
    },
    markDirty() { dirty = true; },
    flush(force) {
      if (!current) return;
      const now = Date.now();
      if (!force && (!dirty || now - lastSaveMs < 1500)) return;
      dirty = false; lastSaveMs = now;
      current.medals = current.partyPlayers[0].medals;
      current.betIndex = current.partyPlayers[0].betIndex;
      current.laserCharge = current.partyPlayers[0].laserCharge;
      current.settings.autoFire = !!current.partyPlayers[0].autoFire;
      try { global.localStorage.setItem(SAVE_KEY_V4, JSON.stringify(current)); } catch (_err) {}
    },
    recordCatch(fishId, winMedals, rouletteMult) {
      const data = this.get();
      data.totalCaught += 1;
      if (winMedals > data.bestSingleWin) data.bestSingleWin = winMedals;
      const entry = data.dex[fishId];
      if (entry) {
        entry.discovered = true;
        entry.caught += 1;
        if (rouletteMult && rouletteMult > entry.bestRouletteMult) entry.bestRouletteMult = rouletteMult;
      }
      this.markDirty();
    },
    recordCombo(combo) {
      const data = this.get();
      if (combo > data.maxCombo) { data.maxCombo = combo; this.markDirty(); }
    },
    recordStageVisit(stageId) {
      const data = this.get();
      if (!data.visitedStages.includes(stageId)) { data.visitedStages.push(stageId); this.markDirty(); }
    },
    getDiscoveredCount() {
      const data = this.get();
      let c = 0;
      FH.FISH_SPECS.forEach((s) => { if (data.dex[s.id] && data.dex[s.id].discovered) c++; });
      return c;
    },
    sanitizeNickname,
    reset() {
      current = createDefaultSave();
      dirty = true;
      this.flush(true);
      return current;
    }
  };

  // =========================================================================
  // Part 2: PeerJS オンライン通信マルチ（ホスト権威・最大4人・遅延ロード）
  // =========================================================================
  let peerLoadPromise = null;

  function loadScriptOnce(url) {
    return new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = url;
      el.async = true;
      el.crossOrigin = "anonymous";
      const timer = setTimeout(() => {
        el.remove();
        reject(new Error("timeout"));
      }, 9000);
      el.onload = () => { clearTimeout(timer); resolve(); };
      el.onerror = () => { clearTimeout(timer); el.remove(); reject(new Error("load error")); };
      document.head.appendChild(el);
    });
  }

  function ensurePeerJS() {
    if (typeof global.Peer === "function") return Promise.resolve();
    if (peerLoadPromise) return peerLoadPromise;
    const urls = (FH.ONLINE_CONFIG && FH.ONLINE_CONFIG.cdnUrls) || [
      "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js",
      "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"
    ];
    peerLoadPromise = (async () => {
      let lastErr = null;
      for (let i = 0; i < urls.length; i++) {
        try {
          await loadScriptOnce(urls[i]);
          if (typeof global.Peer === "function") return;
        } catch (err) {
          lastErr = err;
        }
      }
      peerLoadPromise = null;
      throw lastErr || new Error("PeerJSの読み込みに失敗しました");
    })();
    return peerLoadPromise;
  }

  function generateRoomCode() {
    const cfg = FH.ONLINE_CONFIG;
    const chars = cfg.roomCodeChars || "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const len = cfg.roomCodeLength || 4;
    let out = "";
    for (let i = 0; i < len; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  function buildPeerOptions() {
    const cfg = FH.ONLINE_CONFIG;
    const opts = {
      debug: 0,
      config: { iceServers: cfg.iceServers || [{ urls: "stun:stun.l.google.com:19302" }] }
    };
    if (cfg.customServer && typeof cfg.customServer === "object") {
      Object.assign(opts, cfg.customServer);
    }
    return opts;
  }

  const net = {
    role: "offline", // "offline" | "host" | "guest"
    roomCode: "",
    peer: null,
    hostConn: null,
    guestConns: [null, null, null, null], // index 1..3 for P2..P4
    connToSeat: new Map(),
    callbacks: {},
    pingMs: 0,
    pingTimer: null,
    myIdx: 0,

    init(callbacks) {
      this.callbacks = callbacks || {};
    },

    _emit(name, a, b, c) {
      const fn = this.callbacks[name];
      if (typeof fn === "function") fn(a, b, c);
    },

    isOnline() { return this.role === "host" || this.role === "guest"; },
    isHost() { return this.role === "host"; },
    isGuest() { return this.role === "guest"; },

    getInviteUrl() {
      if (!this.roomCode) return "";
      try {
        const u = new URL(global.location.href);
        u.searchParams.set("room", this.roomCode);
        return u.toString();
      } catch (_e) {
        return "";
      }
    },

    getConnectedCount() {
      if (this.role === "host") {
        let c = 1;
        for (let i = 1; i < 4; i++) if (this.guestConns[i] && this.guestConns[i].open) c++;
        return c;
      }
      return this.role === "guest" ? 1 : 0;
    },

    async hostRoom(nickname) {
      this.disconnect(true);
      this._emit("status", "通信ライブラリを読み込み中…", "loading");
      try {
        await ensurePeerJS();
      } catch (_e) {
        this._emit("status", "PeerJSの読込に失敗（ネット接続を確認してね）", "error");
        return false;
      }

      const prefix = FH.ONLINE_CONFIG.peerIdPrefix || "fh-party-2026-";
      const safeName = sanitizeNickname(nickname) || "P1 ホスト";

      for (let attempt = 0; attempt < 5; attempt++) {
        const code = generateRoomCode();
        this._emit("status", "部屋を作成中 (" + code + ")…", "loading");
        const ok = await new Promise((resolve) => {
          let settled = false;
          let peer;
          try {
            peer = new global.Peer(prefix + code, buildPeerOptions());
          } catch (_err) {
            resolve({ retry: false, err: "WebRTC初期化に失敗しました" });
            return;
          }
          const timeout = setTimeout(() => {
            if (!settled) { settled = true; try { peer.destroy(); } catch (_e) {} resolve({ retry: false, err: "シグナリング接続がタイムアウトしました" }); }
          }, 12000);

          peer.on("open", () => {
            if (settled) return;
            settled = true;
            clearTimeout(timeout);
            this.peer = peer;
            this.role = "host";
            this.roomCode = code;
            this.myIdx = 0;
            this.guestConns = [null, null, null, null];
            this.connToSeat.clear();
            this._wireHostPeer(peer);
            this._emit("hostReady", { roomCode: code, name: safeName });
            this._emit("status", "部屋コード「" + code + "」で待機中！友達に教えてね", "ok");
            resolve({ ok: true });
          });

          peer.on("error", (err) => {
            if (settled) {
              this._emit("status", "通信エラー: " + (err && err.type ? err.type : "unknown"), "error");
              return;
            }
            settled = true;
            clearTimeout(timeout);
            try { peer.destroy(); } catch (_e) {}
            if (err && err.type === "unavailable-id") resolve({ retry: true });
            else resolve({ retry: false, err: "接続エラー: " + (err && err.type ? err.type : "network") });
          });
        });

        if (ok.ok) return true;
        if (!ok.retry) {
          this._emit("status", ok.err || "部屋の作成に失敗しました", "error");
          return false;
        }
      }
      this._emit("status", "部屋コードの作成に失敗しました。もう一度試してね", "error");
      return false;
    },

    _wireHostPeer(peer) {
      peer.on("connection", (conn) => {
        // 空きシートを探す (1..3)
        let seat = -1;
        for (let i = 1; i < 4; i++) {
          if (!this.guestConns[i]) { seat = i; break; }
        }
        if (seat === -1) {
          conn.on("open", () => {
            try { conn.send({ t: "err", msg: "部屋が満員です（最大4人）" }); } catch (_e) {}
            setTimeout(() => { try { conn.close(); } catch (_e) {} }, 250);
          });
          return;
        }
        this.guestConns[seat] = conn;
        this.connToSeat.set(conn, seat);

        conn.on("open", () => {
          // hello待ち（万一遅くても暫定接続）
          this._emit("guestConnected", { seat, conn });
        });
        conn.on("data", (msg) => {
          if (!msg || typeof msg !== "object") return;
          if (msg.t === "ping") {
            try { conn.send({ t: "pong", ts: msg.ts }); } catch (_e) {}
            return;
          }
          const assigned = this.connToSeat.get(conn);
          if (assigned !== undefined) this._emit("hostMessage", assigned, msg);
        });
        const onDrop = () => {
          const s = this.connToSeat.get(conn);
          if (s !== undefined && this.guestConns[s] === conn) {
            this.guestConns[s] = null;
            this.connToSeat.delete(conn);
            this._emit("guestLeft", { seat: s });
          }
        };
        conn.on("close", onDrop);
        conn.on("error", onDrop);
      });
      peer.on("disconnected", () => {
        if (this.role === "host" && this.peer && !this.peer.destroyed) {
          try { this.peer.reconnect(); } catch (_e) {}
        }
      });
    },

    async joinRoom(rawCode, nickname) {
      const code = String(rawCode || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
      if (code.length < 3) {
        this._emit("status", "部屋コード（4文字）を入力してね", "error");
        return false;
      }
      this.disconnect(true);
      this._emit("status", "通信ライブラリを読み込み中…", "loading");
      try {
        await ensurePeerJS();
      } catch (_e) {
        this._emit("status", "PeerJSの読込に失敗（ネット接続を確認してね）", "error");
        return false;
      }

      const prefix = FH.ONLINE_CONFIG.peerIdPrefix || "fh-party-2026-";
      const safeName = sanitizeNickname(nickname) || "ゲスト";
      this._emit("status", "部屋「" + code + "」へ接続中…", "loading");

      return new Promise((resolve) => {
        let settled = false;
        let peer;
        try {
          peer = new global.Peer(buildPeerOptions());
        } catch (_e) {
          this._emit("status", "WebRTC初期化に失敗しました", "error");
          resolve(false);
          return;
        }
        this.peer = peer;

        const timeout = setTimeout(() => {
          if (!settled) {
            settled = true;
            this.disconnect(true);
            this._emit("status", "接続タイムアウト（部屋コードとネット環境を確認してね）", "error");
            resolve(false);
          }
        }, 14000);

        peer.on("open", () => {
          const conn = peer.connect(prefix + code, { reliable: true, serialization: "json" });
          this.hostConn = conn;

          conn.on("open", () => {
            if (settled) return;
            settled = true;
            clearTimeout(timeout);
            this.role = "guest";
            this.roomCode = code;
            this.sendToHost({ t: "hello", name: safeName });
            this._startPingLoop();
            this._emit("status", "接続成功！ホストの開始を待っています…", "ok");
            resolve(true);
          });

          conn.on("data", (msg) => {
            if (!msg || typeof msg !== "object") return;
            if (msg.t === "pong") {
              this.pingMs = Math.max(1, Math.round(performance.now() - (msg.ts || performance.now())));
              this._emit("ping", this.pingMs);
              return;
            }
            if (msg.t === "err") {
              this._emit("status", msg.msg || "参加できませんでした", "error");
              this.disconnect(false);
              return;
            }
            if (msg.t === "welcome") this.myIdx = msg.yourIdx;
            this._emit("guestMessage", msg);
          });

          const onLost = () => {
            if (this.role === "guest") {
              this._emit("hostLost");
              this.disconnect(true);
            }
          };
          conn.on("close", onLost);
          conn.on("error", onLost);
        });

        peer.on("error", (err) => {
          if (settled) {
            this._emit("status", "通信エラー: " + (err && err.type ? err.type : "network"), "error");
            return;
          }
          settled = true;
          clearTimeout(timeout);
          this.disconnect(true);
          const msg = (err && err.type === "peer-unavailable")
            ? "部屋「" + code + "」が見つかりませんでした"
            : "接続エラー: " + (err && err.type ? err.type : "network");
          this._emit("status", msg, "error");
          resolve(false);
        });
      });
    },

    _startPingLoop() {
      if (this.pingTimer) clearInterval(this.pingTimer);
      const iv = Math.round((FH.ONLINE_CONFIG.pingIntervalSec || 2.5) * 1000);
      this.pingTimer = setInterval(() => {
        if (this.role === "guest" && this.hostConn && this.hostConn.open) {
          this.sendToHost({ t: "ping", ts: performance.now() });
        }
      }, iv);
    },

    sendToHost(msg) {
      if (this.role === "guest" && this.hostConn && this.hostConn.open) {
        try { this.hostConn.send(msg); } catch (_e) {}
      }
    },

    sendToGuest(seat, msg) {
      const conn = this.guestConns[seat];
      if (this.role === "host" && conn && conn.open) {
        try { conn.send(msg); } catch (_e) {}
      }
    },

    broadcast(msg) {
      if (this.role !== "host") return;
      for (let i = 1; i < 4; i++) {
        const conn = this.guestConns[i];
        if (conn && conn.open) {
          try { conn.send(msg); } catch (_e) {}
        }
      }
    },

    disconnect(silent) {
      if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
      try { if (this.hostConn) this.hostConn.close(); } catch (_e) {}
      for (let i = 1; i < 4; i++) {
        try { if (this.guestConns[i]) this.guestConns[i].close(); } catch (_e) {}
      }
      try { if (this.peer) this.peer.destroy(); } catch (_e) {}
      this.hostConn = null;
      this.guestConns = [null, null, null, null];
      this.connToSeat.clear();
      this.peer = null;
      this.role = "offline";
      this.roomCode = "";
      this.pingMs = 0;
      this.myIdx = 0;
      if (!silent) this._emit("disconnected");
    }
  };

  FH.Network = net;
})(window);

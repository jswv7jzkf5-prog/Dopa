/* ギョ〜転！ガッポリすし Web — Part1: フィッシュハンター共通メダル保存＆寿司セーブ / Part2: PeerJSオンライン通信 */
(function (global) {
  "use strict";
  const GS = (global.GS = global.GS || {});

  const FH_KEY_V4 = "fish_hunter_web_save_v4";
  const FH_KEY_V3 = "fish_hunter_web_save_v3";
  const FH_KEY_V2 = "fish_hunter_web_save_v2";
  const SUSHI_KEY = "gappori_sushi_save_v1";

  function sanitizeNickname(name) {
    if (typeof name !== "string") return "";
    return name.trim().slice(0, 10);
  }

  // フィッシュハンターの共通メダルを読み込む（P1〜P4分）
  function readSharedMedals() {
    const fallback = [GS.INITIAL_MEDALS, GS.INITIAL_MEDALS, GS.INITIAL_MEDALS, GS.INITIAL_MEDALS];
    try {
      const txt = global.localStorage.getItem(FH_KEY_V4)
        || global.localStorage.getItem(FH_KEY_V3)
        || global.localStorage.getItem(FH_KEY_V2);
      if (!txt) return { medals: fallback, hasFhSave: false };
      const raw = JSON.parse(txt);
      if (raw && Array.isArray(raw.partyPlayers) && raw.partyPlayers.length === 4) {
        const arr = raw.partyPlayers.map((p) => (p && Number.isFinite(p.medals) && p.medals >= 0) ? Math.floor(p.medals) : GS.INITIAL_MEDALS);
        return { medals: arr, hasFhSave: true };
      }
      if (raw && Number.isFinite(raw.medals) && raw.medals >= 0) {
        fallback[0] = Math.floor(raw.medals);
        return { medals: fallback, hasFhSave: true };
      }
    } catch (_e) {}
    return { medals: fallback, hasFhSave: false };
  }

  // 変更されたローカルメダルをフィッシュハンターの共通キーへ安全に書き戻す（図鑑・設定は一切壊さない）
  function writeSharedMedals(medalsArr) {
    try {
      const txt = global.localStorage.getItem(FH_KEY_V4);
      let obj = null;
      if (txt) {
        try { obj = JSON.parse(txt); } catch (_e) { obj = null; }
      }
      if (!obj || typeof obj !== "object") {
        obj = {
          version: 4,
          medals: medalsArr[0],
          partyPlayers: medalsArr.map((m) => ({ medals: m, betIndex: 2, laserCharge: 0, autoFire: false }))
        };
      } else {
        obj.medals = Math.max(0, Math.floor(medalsArr[0]));
        if (Array.isArray(obj.partyPlayers) && obj.partyPlayers.length === 4) {
          for (let i = 0; i < 4; i++) {
            if (!obj.partyPlayers[i] || typeof obj.partyPlayers[i] !== "object") {
              obj.partyPlayers[i] = { medals: medalsArr[i], betIndex: 2, laserCharge: 0, autoFire: false };
            } else {
              obj.partyPlayers[i].medals = Math.max(0, Math.floor(medalsArr[i]));
            }
          }
        } else {
          obj.partyPlayers = medalsArr.map((m) => ({ medals: Math.max(0, Math.floor(m)), betIndex: 2, laserCharge: 0, autoFire: false }));
        }
      }
      global.localStorage.setItem(FH_KEY_V4, JSON.stringify(obj));
    } catch (_e) {}
  }

  function createDefaultSushiSave() {
    const shared = readSharedMedals();
    const netaHits = {};
    GS.NETA_SPECS.forEach((n) => { netaHits[n.id] = 0; });
    return {
      version: 1,
      medals: shared.medals.slice(),
      stamps: [0, 0, 0, 0],
      stampProg: [0, 0, 0, 0],
      jpPool: GS.JP_BASE,
      settings: {
        rtpMode: "normal",
        playerCount: 1,
        speed: "normal",     // "normal" | "fast"
        skipGag: false,
        quality: "standard", // "standard" | "light" | "ultra"
        muted: false,
        nickname: "",
        onlineBringMedals: true
      },
      stats: {
        totalGames: 0,
        totalBingos: 0,
        bestWin: 0,
        spCount: 0,
        ryoCount: 0,
        tairyoCount: 0,
        puddingWins: 0,
        jpWins: 0
      },
      netaHits,
      gagsSeen: []
    };
  }

  function sanitizeSushiSave(raw) {
    const def = createDefaultSushiSave();
    if (!raw || typeof raw !== "object") return def;
    const out = Object.assign({}, def);

    // メダルは常にフィッシュハンター共有セーブがあればそちらを正とする（持ち込み同期）
    const shared = readSharedMedals();
    if (shared.hasFhSave) {
      out.medals = shared.medals.slice();
    } else if (Array.isArray(raw.medals) && raw.medals.length === 4) {
      out.medals = raw.medals.map((v) => Number.isFinite(v) && v >= 0 ? Math.floor(v) : GS.INITIAL_MEDALS);
    }

    if (Array.isArray(raw.stamps) && raw.stamps.length === 4) {
      out.stamps = raw.stamps.map((v) => Number.isFinite(v) ? Math.max(0, Math.min(GS.STAMP_MAX, Math.floor(v))) : 0);
    }
    if (Array.isArray(raw.stampProg) && raw.stampProg.length === 4) {
      out.stampProg = raw.stampProg.map((v) => Number.isFinite(v) && v >= 0 ? v : 0);
    }
    if (Number.isFinite(raw.jpPool) && raw.jpPool >= GS.JP_BASE) {
      out.jpPool = Math.min(GS.JP_MAX, Math.round(raw.jpPool));
    }

    if (raw.settings && typeof raw.settings === "object") {
      const s = raw.settings;
      if (GS.RTP_MODES[s.rtpMode]) out.settings.rtpMode = s.rtpMode;
      if (Number.isInteger(s.playerCount) && s.playerCount >= 1 && s.playerCount <= 4) out.settings.playerCount = s.playerCount;
      if (s.speed === "normal" || s.speed === "fast") out.settings.speed = s.speed;
      if (typeof s.skipGag === "boolean") out.settings.skipGag = s.skipGag;
      if (s.quality === "standard" || s.quality === "light" || s.quality === "ultra") out.settings.quality = s.quality;
      if (typeof s.muted === "boolean") out.settings.muted = s.muted;
      out.settings.nickname = sanitizeNickname(s.nickname);
      if (typeof s.onlineBringMedals === "boolean") out.settings.onlineBringMedals = s.onlineBringMedals;
    }

    if (raw.stats && typeof raw.stats === "object") {
      Object.keys(def.stats).forEach((k) => {
        if (Number.isFinite(raw.stats[k]) && raw.stats[k] >= 0) out.stats[k] = Math.floor(raw.stats[k]);
      });
    }

    if (raw.netaHits && typeof raw.netaHits === "object") {
      GS.NETA_SPECS.forEach((n) => {
        const v = raw.netaHits[n.id];
        if (Number.isFinite(v) && v >= 0) out.netaHits[n.id] = Math.floor(v);
      });
    }
    if (Array.isArray(raw.gagsSeen)) {
      const valid = new Set(GS.OYAJI_GAGS.map((g) => g.id));
      out.gagsSeen = Array.from(new Set(raw.gagsSeen.filter((id) => valid.has(id))));
    }
    return out;
  }

  let current = null;
  let dirty = false;

  GS.Storage = {
    load() {
      try {
        const txt = global.localStorage.getItem(SUSHI_KEY);
        current = txt ? sanitizeSushiSave(JSON.parse(txt)) : createDefaultSushiSave();
      } catch (_e) {
        current = createDefaultSushiSave();
      }
      return current;
    },
    get() {
      if (!current) this.load();
      return current;
    },
    syncMedalsFromShared() {
      if (!current) return false;
      const shared = readSharedMedals();
      if (!shared.hasFhSave) return false;
      let changed = false;
      for (let i = 0; i < 4; i++) {
        if (current.medals[i] !== shared.medals[i]) {
          current.medals[i] = shared.medals[i];
          changed = true;
        }
      }
      return changed;
    },
    markDirty() { dirty = true; },
    flush(force) {
      if (!current) return;
      if (!force && !dirty) return;
      dirty = false;
      writeSharedMedals(current.medals);
      try { global.localStorage.setItem(SUSHI_KEY, JSON.stringify(current)); } catch (_e) {}
    },
    recordNetaHit(netaId) {
      const d = this.get();
      if (d.netaHits[netaId] !== undefined) { d.netaHits[netaId]++; this.markDirty(); }
    },
    recordGag(gagId) {
      const d = this.get();
      if (!d.gagsSeen.includes(gagId)) { d.gagsSeen.push(gagId); this.markDirty(); }
    },
    recordBestWin(win) {
      const d = this.get();
      if (win > d.stats.bestWin) { d.stats.bestWin = Math.floor(win); this.markDirty(); }
    },
    sanitizeNickname(name) { return sanitizeNickname(name); },
    resetSushiOnly() {
      const keptMedals = this.get().medals.slice();
      current = createDefaultSushiSave();
      current.medals = keptMedals;
      dirty = true;
      this.flush(true);
      return current;
    },
    resetAllIncludingMedals() {
      current = createDefaultSushiSave();
      current.medals = [GS.INITIAL_MEDALS, GS.INITIAL_MEDALS, GS.INITIAL_MEDALS, GS.INITIAL_MEDALS];
      dirty = true;
      this.flush(true);
      return current;
    }
  };

  // =========================================================================
  // Part 2: PeerJS オンライン通信（ホスト権威・最大4人・遅延ロード）
  // =========================================================================
  let peerLoadPromise = null;

  function loadScriptOnce(url) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = url; s.async = true; s.crossOrigin = "anonymous";
      const timer = setTimeout(() => { s.remove(); reject(new Error("timeout")); }, 9000);
      s.onload = () => { clearTimeout(timer); resolve(); };
      s.onerror = () => { clearTimeout(timer); s.remove(); reject(new Error("load error")); };
      document.head.appendChild(s);
    });
  }

  function ensurePeerJS() {
    if (typeof global.Peer === "function") return Promise.resolve();
    if (peerLoadPromise) return peerLoadPromise;
    const urls = (GS.ONLINE_CONFIG && GS.ONLINE_CONFIG.cdnUrls) || [
      "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js",
      "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"
    ];
    peerLoadPromise = (async () => {
      let lastErr = null;
      for (let i = 0; i < urls.length; i++) {
        try {
          await loadScriptOnce(urls[i]);
          if (typeof global.Peer === "function") return;
        } catch (err) { lastErr = err; }
      }
      peerLoadPromise = null;
      throw lastErr || new Error("PeerJSの読み込みに失敗しました");
    })();
    return peerLoadPromise;
  }

  function generateRoomCode() {
    const cfg = GS.ONLINE_CONFIG;
    const chars = cfg.roomCodeChars || "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const len = cfg.roomCodeLength || 4;
    let out = "";
    for (let i = 0; i < len; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }

  function buildPeerOptions() {
    const cfg = GS.ONLINE_CONFIG;
    const opts = { debug: 0, config: { iceServers: cfg.iceServers || [{ urls: "stun:stun.l.google.com:19302" }] } };
    if (cfg.customServer && typeof cfg.customServer === "object") Object.assign(opts, cfg.customServer);
    return opts;
  }

  const net = {
    role: "offline",
    roomCode: "",
    peer: null,
    hostConn: null,
    guestConns: [null, null, null, null],
    connToSeat: new Map(),
    callbacks: {},
    pingMs: 0,
    pingTimer: null,
    myIdx: 0,

    init(callbacks) { this.callbacks = callbacks || {}; },
    _emit(name, a, b, c) { if (typeof this.callbacks[name] === "function") this.callbacks[name](a, b, c); },
    isOnline() { return this.role === "host" || this.role === "guest"; },
    isHost() { return this.role === "host"; },
    isGuest() { return this.role === "guest"; },

    getInviteUrl() {
      if (!this.roomCode) return "";
      try {
        const u = new URL(global.location.href);
        u.searchParams.set("room", this.roomCode);
        return u.toString();
      } catch (_e) { return ""; }
    },

    async hostRoom(nickname) {
      this.disconnect(true);
      this._emit("status", "通信ライブラリを読み込み中…", "loading");
      try { await ensurePeerJS(); } catch (_e) {
        this._emit("status", "PeerJSの読込に失敗（ネット接続を確認してね）", "error");
        return false;
      }
      const prefix = GS.ONLINE_CONFIG.peerIdPrefix || "gs-party-2026-";
      const safeName = sanitizeNickname(nickname) || "P1 大将";

      for (let attempt = 0; attempt < 5; attempt++) {
        const code = generateRoomCode();
        this._emit("status", "寿司ルーム作成中 (" + code + ")…", "loading");
        const res = await new Promise((resolve) => {
          let settled = false, peer;
          try { peer = new global.Peer(prefix + code, buildPeerOptions()); }
          catch (_err) { resolve({ retry: false, err: "WebRTC初期化に失敗しました" }); return; }
          const timeout = setTimeout(() => {
            if (!settled) { settled = true; try { peer.destroy(); } catch (_e) {} resolve({ retry: false, err: "接続がタイムアウトしました" }); }
          }, 12000);
          peer.on("open", () => {
            if (settled) return;
            settled = true; clearTimeout(timeout);
            this.peer = peer; this.role = "host"; this.roomCode = code; this.myIdx = 0;
            this.guestConns = [null, null, null, null]; this.connToSeat.clear();
            this._wireHostPeer(peer);
            this._emit("hostReady", { roomCode: code, name: safeName });
            this._emit("status", "部屋コード「" + code + "」で待機中！友達を呼んでね", "ok");
            resolve({ ok: true });
          });
          peer.on("error", (err) => {
            if (settled) { this._emit("status", "通信エラー: " + (err && err.type ? err.type : "network"), "error"); return; }
            settled = true; clearTimeout(timeout);
            try { peer.destroy(); } catch (_e) {}
            if (err && err.type === "unavailable-id") resolve({ retry: true });
            else resolve({ retry: false, err: "接続エラー: " + (err && err.type ? err.type : "network") });
          });
        });
        if (res.ok) return true;
        if (!res.retry) { this._emit("status", res.err || "作成に失敗しました", "error"); return false; }
      }
      this._emit("status", "部屋作成に失敗しました。もう一度試してね", "error");
      return false;
    },

    _wireHostPeer(peer) {
      peer.on("connection", (conn) => {
        let seat = -1;
        for (let i = 1; i < 4; i++) if (!this.guestConns[i]) { seat = i; break; }
        if (seat === -1) {
          conn.on("open", () => {
            try { conn.send({ t: "err", msg: "部屋が満員です（最大4人）" }); } catch (_e) {}
            setTimeout(() => { try { conn.close(); } catch (_e) {} }, 250);
          });
          return;
        }
        this.guestConns[seat] = conn;
        this.connToSeat.set(conn, seat);
        conn.on("data", (msg) => {
          if (!msg || typeof msg !== "object") return;
          if (msg.t === "ping") { try { conn.send({ t: "pong", ts: msg.ts }); } catch (_e) {} return; }
          const s = this.connToSeat.get(conn);
          if (s !== undefined) this._emit("hostMessage", s, msg);
        });
        const onDrop = () => {
          const s = this.connToSeat.get(conn);
          if (s !== undefined && this.guestConns[s] === conn) {
            this.guestConns[s] = null; this.connToSeat.delete(conn);
            this._emit("guestLeft", { seat: s });
          }
        };
        conn.on("close", onDrop);
        conn.on("error", onDrop);
      });
      peer.on("disconnected", () => {
        if (this.role === "host" && this.peer && !this.peer.destroyed) { try { this.peer.reconnect(); } catch (_e) {} }
      });
    },

    async joinRoom(rawCode, nickname, bringMedals, stamps) {
      const code = String(rawCode || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
      if (code.length < 3) { this._emit("status", "4文字の部屋コードを入力してね", "error"); return false; }
      this.disconnect(true);
      this._emit("status", "通信ライブラリを読み込み中…", "loading");
      try { await ensurePeerJS(); } catch (_e) {
        this._emit("status", "PeerJSの読込に失敗（ネット接続を確認してね）", "error");
        return false;
      }
      const prefix = GS.ONLINE_CONFIG.peerIdPrefix || "gs-party-2026-";
      const safeName = sanitizeNickname(nickname) || "お客さん";
      this._emit("status", "部屋「" + code + "」へ接続中…", "loading");

      return new Promise((resolve) => {
        let settled = false, peer;
        try { peer = new global.Peer(buildPeerOptions()); }
        catch (_e) { this._emit("status", "WebRTC初期化に失敗しました", "error"); resolve(false); return; }
        this.peer = peer;
        const timeout = setTimeout(() => {
          if (!settled) { settled = true; this.disconnect(true); this._emit("status", "接続タイムアウト（部屋コードを確認してね）", "error"); resolve(false); }
        }, 14000);

        peer.on("open", () => {
          const conn = peer.connect(prefix + code, { reliable: true, serialization: "json" });
          this.hostConn = conn;
          conn.on("open", () => {
            if (settled) return;
            settled = true; clearTimeout(timeout);
            this.role = "guest"; this.roomCode = code;
            this.sendToHost({ t: "hello", name: safeName, medals: Math.max(0, Math.floor(bringMedals || 500)), stamps: Math.max(0, Math.min(10, Math.floor(stamps || 0))) });
            this._startPingLoop();
            this._emit("status", "接続成功！ホストの開店を待っています…", "ok");
            resolve(true);
          });
          conn.on("data", (msg) => {
            if (!msg || typeof msg !== "object") return;
            if (msg.t === "pong") {
              this.pingMs = Math.max(1, Math.round(performance.now() - (msg.ts || performance.now())));
              this._emit("ping", this.pingMs); return;
            }
            if (msg.t === "err") { this._emit("status", msg.msg || "参加できませんでした", "error"); this.disconnect(false); return; }
            if (msg.t === "welcome") this.myIdx = msg.yourIdx;
            this._emit("guestMessage", msg);
          });
          const onLost = () => { if (this.role === "guest") { this._emit("hostLost"); this.disconnect(true); } };
          conn.on("close", onLost);
          conn.on("error", onLost);
        });
        peer.on("error", (err) => {
          if (settled) { this._emit("status", "通信エラー: " + (err && err.type ? err.type : "network"), "error"); return; }
          settled = true; clearTimeout(timeout); this.disconnect(true);
          const m = (err && err.type === "peer-unavailable") ? "部屋「" + code + "」が見つかりませんでした" : "接続エラー: " + (err && err.type ? err.type : "network");
          this._emit("status", m, "error"); resolve(false);
        });
      });
    },

    _startPingLoop() {
      if (this.pingTimer) clearInterval(this.pingTimer);
      this.pingTimer = setInterval(() => {
        if (this.role === "guest" && this.hostConn && this.hostConn.open) this.sendToHost({ t: "ping", ts: performance.now() });
      }, Math.round((GS.ONLINE_CONFIG.pingIntervalSec || 2.5) * 1000));
    },
    sendToHost(msg) { if (this.role === "guest" && this.hostConn && this.hostConn.open) { try { this.hostConn.send(msg); } catch (_e) {} } },
    sendToGuest(seat, msg) { const c = this.guestConns[seat]; if (this.role === "host" && c && c.open) { try { c.send(msg); } catch (_e) {} } },
    broadcast(msg) { if (this.role !== "host") return; for (let i = 1; i < 4; i++) { const c = this.guestConns[i]; if (c && c.open) { try { c.send(msg); } catch (_e) {} } } },
    disconnect(silent) {
      if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
      try { if (this.hostConn) this.hostConn.close(); } catch (_e) {}
      for (let i = 1; i < 4; i++) { try { if (this.guestConns[i]) this.guestConns[i].close(); } catch (_e) {} }
      try { if (this.peer) this.peer.destroy(); } catch (_e) {}
      this.hostConn = null; this.guestConns = [null, null, null, null]; this.connToSeat.clear();
      this.peer = null; this.role = "offline"; this.roomCode = ""; this.pingMs = 0; this.myIdx = 0;
      if (!silent) this._emit("disconnected");
    }
  };

  GS.Network = net;
})(window);

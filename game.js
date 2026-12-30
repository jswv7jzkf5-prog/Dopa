/* フィッシュハンター Web Online — ワイド1920x1080・ローカル＆オンラインPeerJS最大4人・5難易度・レーザー・超軽量 */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});
  const W = FH.LOGICAL_WIDTH;
  const H = FH.LOGICAL_HEIGHT;
  const TWO_PI = Math.PI * 2;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const el = {
    stageFrame: document.getElementById("stageFrame"),
    ownMedalLabel: document.getElementById("ownMedalLabel"),
    medalValue: document.getElementById("medalValue"),
    refillBtn: document.getElementById("refillBtn"),
    stageNameText: document.getElementById("stageNameText"),
    modePill: document.getElementById("modePill"),
    phasePill: document.getElementById("phasePill"),
    stageProgressBar: document.getElementById("stageProgressBar"),
    autoFireBtn: document.getElementById("autoFireBtn"),
    autoFireState: document.getElementById("autoFireState"),
    lockOnBtn: document.getElementById("lockOnBtn"),
    lockOnState: document.getElementById("lockOnState"),
    encyclopediaBtn: document.getElementById("encyclopediaBtn"),
    dexCount: document.getElementById("dexCount"),
    settingsBtn: document.getElementById("settingsBtn"),
    onlineStrip: document.getElementById("onlineStrip"),
    onlineRoomChip: document.getElementById("onlineRoomChip"),
    hudRoomCode: document.getElementById("hudRoomCode"),
    onlineMemberStrip: document.getElementById("onlineMemberStrip"),
    onlinePingChip: document.getElementById("onlinePingChip"),
    onlineLeaveBtn: document.getElementById("onlineLeaveBtn"),
    netToast: document.getElementById("netToast"),
    partyPodsLayer: document.getElementById("partyPodsLayer"),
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
    muteQuickBtnSolo: document.getElementById("muteQuickBtnSolo"),
    titleOverlay: document.getElementById("titleOverlay"),
    titleModeTabs: document.getElementById("titleModeTabs"),
    localSetupBox: document.getElementById("localSetupBox"),
    onlineSetupBox: document.getElementById("onlineSetupBox"),
    titlePlayerGroup: document.getElementById("titlePlayerGroup"),
    titleMedalText: document.getElementById("titleMedalText"),
    titleDexText: document.getElementById("titleDexText"),
    startBtn: document.getElementById("startBtn"),
    onlineNickInput: document.getElementById("onlineNickInput"),
    onlineEntryRow: document.getElementById("onlineEntryRow"),
    hostCreateBtn: document.getElementById("hostCreateBtn"),
    roomCodeInput: document.getElementById("roomCodeInput"),
    joinRoomBtn: document.getElementById("joinRoomBtn"),
    onlineStatusText: document.getElementById("onlineStatusText"),
    onlineLobbyBox: document.getElementById("onlineLobbyBox"),
    lobbyRoomCode: document.getElementById("lobbyRoomCode"),
    copyCodeBtn: document.getElementById("copyCodeBtn"),
    copyInviteBtn: document.getElementById("copyInviteBtn"),
    lobbyMemberList: document.getElementById("lobbyMemberList"),
    lobbyLeaveBtn: document.getElementById("lobbyLeaveBtn"),
    lobbyStartBtn: document.getElementById("lobbyStartBtn"),
    settingsModal: document.getElementById("settingsModal"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    settingsOnlineSub: document.getElementById("settingsOnlineSub"),
    openOnlineBtn: document.getElementById("openOnlineBtn"),
    guestRuleNotice: document.getElementById("guestRuleNotice"),
    localPlayerCountRow: document.getElementById("localPlayerCountRow"),
    flipTopRow: document.getElementById("flipTopRow"),
    rtpSettingRow: document.getElementById("rtpSettingRow"),
    rouletteSettingRow: document.getElementById("rouletteSettingRow"),
    cpuSettingRow: document.getElementById("cpuSettingRow"),
    nextStageRow: document.getElementById("nextStageRow"),
    playerCountGroup: document.getElementById("playerCountGroup"),
    flipTopGroup: document.getElementById("flipTopGroup"),
    rtpGroup: document.getElementById("rtpGroup"),
    rouletteGroup: document.getElementById("rouletteGroup"),
    qualityGroup: document.getElementById("qualityGroup"),
    probGroup: document.getElementById("probGroup"),
    cpuGroup: document.getElementById("cpuGroup"),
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

  let save = null;
  let started = false;
  let pausedModal = false;
  let lastFrameMs = 0;
  let worldTime = 0;
  let fishSeq = 1;
  let netToastTimer = null;

  // 通信状態（"local" | "host" | "guest"）
  let netMode = "local";
  let mySeatIdx = 0;
  let snapshotAccum = 0;
  let aimSendAccum = 0;
  let guestRtpMode = "normal";
  let guestRouletteEnabled = true;

  // オンライン部屋内の揮発プレイヤー状態（フェア500スタート、ローカルセーブは保護）
  const onlinePlayersState = [
    { active: false, name: "P1", medals: 500, betIndex: 2, laserCharge: 0, autoFire: false },
    { active: false, name: "P2", medals: 500, betIndex: 2, laserCharge: 0, autoFire: false },
    { active: false, name: "P3", medals: 500, betIndex: 2, laserCharge: 0, autoFire: false },
    { active: false, name: "P4", medals: 500, betIndex: 2, laserCharge: 0, autoFire: false }
  ];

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
  let fishById = new Map();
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
  let laserBeams = [];
  let pendingBossRoulettes = [];
  let pendingBurstPops = [];
  let bgFishList = [];
  let ambientBubbles = [];

  // 演出・進行
  let hitstopTimer = 0;
  let screenFlashAlpha = 0;
  let comboCount = 0;
  let comboTimer = 0;
  let feverTimer = 0;
  let spawnTimer = 0;
  let freezeTimer = 0;
  let shakeMag = 0;
  let activeDexCat = "all";
  let lastHudSync = 0;

  // 最大4人ランタイム砲台
  const players = [];
  for (let i = 0; i < 4; i++) {
    const theme = FH.PLAYER_THEMES[i];
    players.push({
      idx: i, label: theme.label, displayName: theme.label, color: theme.color, netKey: theme.netKey,
      x: W / 2, y: H - 36, isTop: false, isSelfOnline: false, podClass: "pos-bl",
      angle: -Math.PI / 2, recoil: 0, flash: 0,
      pointerX: W / 2, pointerY: H / 2,
      pointerDown: false, keyShoot: false, keyLeft: false, keyRight: false,
      fireCooldown: 0, lockOnMode: false, lockedFishId: null, laserArmed: false
    });
  }
  const activePointers = new Map();
  const podRefs = [];

  const cpuTurrets = [
    { x: 240, y: 36, angle: Math.PI / 2, recoil: 0, flash: 0, fireTimer: 0.7, label: "CPU 1", color: "#6c98b5" },
    { x: W - 240, y: 36, angle: Math.PI / 2, recoil: 0, flash: 0, fireTimer: 1.1, label: "CPU 2", color: "#6c98b5" },
    { x: 200, y: H - 36, angle: -Math.PI / 3, recoil: 0, flash: 0, fireTimer: 1.5, label: "CPU 3", color: "#6c98b5" }
  ];

  // ヘルパー
  function isOnline() { return netMode === "host" || netMode === "guest"; }
  function isGuest() { return netMode === "guest"; }
  function isHost() { return netMode === "host"; }
  function getOwnIdx() { return isOnline() ? mySeatIdx : 0; }
  function getModeObj() {
    const key = isGuest() ? guestRtpMode : save.settings.rtpMode;
    return FH.RTP_MODES[key] || FH.RTP_MODES.normal;
  }
  function isRouletteOn() {
    return isGuest() ? guestRouletteEnabled : !!save.settings.rouletteEnabled;
  }
  function getQLimits() { return FH.QUALITY_LIMITS[save.settings.quality] || FH.QUALITY_LIMITS.standard; }
  function getCurrentStage() { return FH.STAGES[stageIndex]; }
  function getLocalPlayerCount() { return save.settings.playerCount || 1; }
  function isSeatActive(i) {
    if (isOnline()) return !!(onlinePlayersState[i] && onlinePlayersState[i].active);
    return i < getLocalPlayerCount();
  }
  function getPlayerState(pIdx) {
    if (isOnline()) return onlinePlayersState[pIdx] || onlinePlayersState[0];
    return save.partyPlayers[pIdx] || save.partyPlayers[0];
  }
  function getPlayerBet(pIdx) { return FH.BET_STEPS[getPlayerState(pIdx).betIndex] || 5; }
  function getPlayerLaserSpend(pIdx) {
    const ch = getPlayerState(pIdx).laserCharge || 0;
    if (ch < FH.LASER_MIN_FIRE) return 0;
    return save.settings.laserMode === "single" ? FH.LASER_MIN_FIRE : Math.floor(ch);
  }
  function clampAngleForSeat(rawAng, isTop) {
    return isTop ? Math.max(0.14, Math.min(Math.PI - 0.14, rawAng)) : Math.max(-Math.PI + 0.14, Math.min(-0.14, rawAng));
  }

  function showToast(msg, ms) {
    el.netToast.textContent = msg;
    el.netToast.classList.remove("hidden");
    if (netToastTimer) clearTimeout(netToastTimer);
    netToastTimer = setTimeout(() => el.netToast.classList.add("hidden"), ms || 2800);
  }

  function copyText(text, okMsg) {
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(text).then(() => showToast(okMsg || "コピーしました")).catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }
  function fallbackCopy(text, okMsg) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.focus(); ta.select();
    try { document.execCommand("copy"); showToast(okMsg || "コピーしました"); } catch (_e) { showToast("手動コピーしてね: " + text, 4000); }
    ta.remove();
  }

  function rebuildFishIndex() {
    fishById.clear();
    for (let i = 0; i < fishes.length; i++) fishById.set(fishes[i].id, fishes[i]);
  }

  function applySeatLayout() {
    const online = isOnline();
    const pc = online ? 4 : getLocalPlayerCount();
    const layouts = {
      1: [{ x: W / 2, y: H - 36, isTop: false, angle: -Math.PI / 2, podClass: "pos-bl" }],
      2: [
        { x: Math.round(W * 0.28), y: H - 36, isTop: false, angle: -Math.PI / 2, podClass: "pos-bl" },
        { x: Math.round(W * 0.72), y: H - 36, isTop: false, angle: -Math.PI / 2, podClass: "pos-br" }
      ],
      3: [
        { x: Math.round(W * 0.27), y: H - 36, isTop: false, angle: -Math.PI / 2, podClass: "pos-bl" },
        { x: Math.round(W * 0.73), y: H - 36, isTop: false, angle: -Math.PI / 2, podClass: "pos-br" },
        { x: W / 2, y: 36, isTop: true, angle: Math.PI / 2, podClass: "pos-tc" }
      ],
      4: [
        { x: Math.round(W * 0.27), y: H - 36, isTop: false, angle: -Math.PI / 2, podClass: "pos-bl" },
        { x: Math.round(W * 0.73), y: H - 36, isTop: false, angle: -Math.PI / 2, podClass: "pos-br" },
        { x: Math.round(W * 0.27), y: 36, isTop: true, angle: Math.PI / 2, podClass: "pos-tl" },
        { x: Math.round(W * 0.73), y: 36, isTop: true, angle: Math.PI / 2, podClass: "pos-tr" }
      ]
    };
    const seatList = layouts[pc] || layouts[4];
    seatList.forEach((seat, i) => {
      const p = players[i];
      p.x = seat.x; p.y = seat.y; p.isTop = seat.isTop; p.angle = seat.angle; p.podClass = seat.podClass;
      p.pointerX = seat.x; p.pointerY = seat.isTop ? H * 0.55 : H * 0.45;
      p.isSelfOnline = online && i === mySeatIdx;
      p.displayName = online ? (onlinePlayersState[i].name + (i === mySeatIdx ? " (あなた)" : "")) : p.label;
    });

    el.stageFrame.classList.toggle("mode-1p", !online && pc === 1);
    el.stageFrame.classList.toggle("mode-party", !online && pc >= 2);
    el.stageFrame.classList.toggle("mode-online", online);
    el.onlineStrip.classList.toggle("hidden", !online);
    el.partyPodsLayer.classList.toggle("hidden", online || pc < 2);
    el.ownMedalLabel.textContent = online ? (players[mySeatIdx].label + " MEDAL") : "P1 MEDAL";
    rebuildPartyPods();
  }

  function rebuildPartyPods() {
    el.partyPodsLayer.innerHTML = "";
    podRefs.length = 0;
    if (isOnline() || getLocalPlayerCount() < 2) return;
    const pc = getLocalPlayerCount();
    for (let i = 0; i < pc; i++) {
      const p = players[i];
      const flip = p.isTop && save.settings.flipTopPlayers;
      const pod = document.createElement("div");
      pod.className = "party-pod " + p.podClass + (flip ? " flipped" : "");
      pod.style.setProperty("--pod-color", p.color);
      pod.innerHTML =
        '<div class="pod-top-row"><span class="pod-label"><span class="pod-crown hidden">👑</span>' + p.label + '</span><span class="pod-medal">500</span></div>' +
        '<div class="pod-ctrl-row">' +
          '<button type="button" class="pod-btn bet-step" data-act="bm">−</button>' +
          '<span class="pod-bet-info">B5</span>' +
          '<button type="button" class="pod-btn bet-step" data-act="bp">＋</button>' +
          '<button type="button" class="pod-btn" data-act="auto">連</button>' +
          '<button type="button" class="pod-btn" data-act="laser">⚡0%</button>' +
          '<button type="button" class="pod-btn refill hidden" data-act="refill">+300</button>' +
        '</div>';
      pod.addEventListener("pointerdown", (e) => e.stopPropagation());
      pod.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-act]");
        if (!btn) return;
        const act = btn.dataset.act;
        if (act === "bm") changePlayerBet(i, -1);
        else if (act === "bp") changePlayerBet(i, 1);
        else if (act === "auto") { getPlayerState(i).autoFire = !getPlayerState(i).autoFire; FH.Storage.markDirty(); syncHud(); }
        else if (act === "laser") togglePlayerLaserArmed(i);
        else if (act === "refill") grantRefillForPlayer(i);
      });
      el.partyPodsLayer.appendChild(pod);
      podRefs.push({
        root: pod, crown: pod.querySelector(".pod-crown"), medal: pod.querySelector(".pod-medal"),
        betInfo: pod.querySelector(".pod-bet-info"), autoBtn: pod.querySelector('[data-act="auto"]'),
        laserBtn: pod.querySelector('[data-act="laser"]'), refillBtn: pod.querySelector('[data-act="refill"]')
      });
    }
  }

  function assignPointerToPlayer(x, y) {
    if (isOnline()) return mySeatIdx;
    const pc = getLocalPlayerCount();
    if (pc === 1) return 0;
    if (pc === 2) return x < W / 2 ? 0 : 1;
    if (pc === 3) return y < H * 0.42 ? 2 : (x < W / 2 ? 0 : 1);
    return y >= H * 0.5 ? (x < W / 2 ? 0 : 1) : (x < W / 2 ? 2 : 3);
  }

  function resizeCanvas() {
    const ql = getQLimits();
    const dpr = Math.min(ql.dprMax, global.devicePixelRatio || 1);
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
    for (let i = 0; i < 48; i++) {
      ambientBubbles.push({ x: Math.random() * W, y: Math.random() * H, r: 2.5 + Math.random() * 7.5, vy: 22 + Math.random() * 54, wobble: Math.random() * TWO_PI, alpha: 0.16 + Math.random() * 0.34 });
    }
    bgFishList = [];
    for (let i = 0; i < 16; i++) {
      const right = Math.random() < 0.5;
      bgFishList.push({ x: Math.random() * W, y: 120 + Math.random() * (H - 240), vx: (right ? 1 : -1) * (24 + Math.random() * 32), sz: 12 + Math.random() * 16 });
    }
  }

  function formatProb(p) {
    const pct = p * 100;
    if (pct >= 99.95) return "100%";
    return pct < 10 ? pct.toFixed(1) + "%" : Math.round(pct) + "%";
  }
  function getProbColor(p) {
    const pct = p * 100;
    return pct >= 85 ? "#ff6e88" : pct >= 60 ? "#ffaa3d" : pct >= 30 ? "#ffe65c" : pct >= 10 ? "#70f5cc" : "#d6efff";
  }
  function shouldShowProbPopup(spec) {
    const mode = save.settings.probDisplay || "all";
    return mode !== "off" && (mode !== "midboss" || spec.category !== "small");
  }

  // =========================================================================
  // オンライン ロビーUI & メッセージ処理
  // =========================================================================
  function setOnlineStatus(msg, kind) {
    el.onlineStatusText.textContent = msg;
    el.onlineStatusText.className = "online-status" + (kind ? " " + kind : "");
  }

  function switchTitleTab(mode) {
    el.titleModeTabs.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.playmode === mode));
    el.localSetupBox.classList.toggle("hidden", mode !== "local");
    el.onlineSetupBox.classList.toggle("hidden", mode !== "online");
  }

  function renderOnlineLobby() {
    const inRoom = isOnline();
    el.onlineEntryRow.classList.toggle("hidden", inRoom);
    el.onlineLobbyBox.classList.toggle("hidden", !inRoom);
    if (!inRoom) return;

    el.lobbyRoomCode.textContent = FH.Network.roomCode || "----";
    el.hudRoomCode.textContent = FH.Network.roomCode || "----";
    el.lobbyStartBtn.classList.toggle("hidden", !isHost());
    if (isGuest()) setOnlineStatus("接続中（ホストが開始するまで待機中…）", "ok");

    el.lobbyMemberList.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      const st = onlinePlayersState[i];
      const div = document.createElement("div");
      div.className = "lobby-member" + (st.active ? "" : " empty");
      const roleTag = i === 0 ? " [HOST]" : (i === mySeatIdx ? " [あなた]" : "");
      const dot = document.createElement("span");
      dot.className = "member-dot";
      dot.style.background = FH.PLAYER_THEMES[i].color;
      const labelSpan = document.createElement("span");
      labelSpan.textContent = FH.PLAYER_THEMES[i].label + " " + (st.active ? (st.name + roleTag) : "空き");
      div.appendChild(dot);
      div.appendChild(labelSpan);
      el.lobbyMemberList.appendChild(div);
    }
  }

  function resetRoomPlayersForHost(hostName) {
    for (let i = 0; i < 4; i++) {
      onlinePlayersState[i] = {
        active: i === 0,
        name: i === 0 ? (hostName || "P1") : ("P" + (i + 1)),
        medals: FH.INITIAL_MEDALS,
        betIndex: FH.DEFAULT_BET_INDEX,
        laserCharge: 0,
        autoFire: false
      };
    }
  }

  function buildLobbyPayload() {
    return {
      t: "lobby",
      roomCode: FH.Network.roomCode,
      started,
      rtpMode: save.settings.rtpMode,
      rouletteEnabled: !!save.settings.rouletteEnabled,
      players: onlinePlayersState.map((s) => ({ active: s.active, name: s.name, medals: s.medals, betIndex: s.betIndex, laserCharge: Math.floor(s.laserCharge) }))
    };
  }

  function broadcastLobby() {
    if (!isHost()) return;
    renderOnlineLobby();
    applySeatLayout();
    syncHud();
    FH.Network.broadcast(buildLobbyPayload());
  }

  function leaveOnlineAndResetToSolo(toastMsg) {
    FH.Network.disconnect(true);
    netMode = "local";
    mySeatIdx = 0;
    started = false;
    laserBeams = [];
    bullets = [];
    nets = [];
    FH.Roulette.clearAll();
    applySeatLayout();
    renderOnlineLobby();
    el.titleOverlay.classList.remove("hidden");
    el.settingsModal.classList.add("hidden");
    pausedModal = false;
    syncSettingsUI();
    syncHud();
    if (toastMsg) showToast(toastMsg, 3500);
  }

  function initNetworkCallbacks() {
    FH.Network.init({
      status(msg, kind) {
        setOnlineStatus(msg, kind);
      },
      hostReady(info) {
        netMode = "host";
        mySeatIdx = 0;
        resetRoomPlayersForHost(info.name);
        applySeatLayout();
        renderOnlineLobby();
        syncSettingsUI();
        syncHud();
      },
      guestConnected() {
        // hello 待ち
      },
      guestLeft(info) {
        const s = info.seat;
        if (onlinePlayersState[s]) {
          const oldName = onlinePlayersState[s].name;
          onlinePlayersState[s].active = false;
          players[s].pointerDown = false;
          players[s].keyShoot = false;
          players[s].laserArmed = false;
          showToast(oldName + " が退出しました");
        }
        broadcastLobby();
      },
      hostMessage(seat, msg) {
        if (!isHost()) return;
        const ps = onlinePlayersState[seat];
        const p = players[seat];
        if (!ps || !p) return;

        if (msg.t === "hello") {
          ps.active = true;
          ps.name = FH.Storage.sanitizeNickname(msg.name) || ("P" + (seat + 1));
          ps.medals = FH.INITIAL_MEDALS;
          ps.betIndex = FH.DEFAULT_BET_INDEX;
          ps.laserCharge = 0;
          ps.autoFire = false;
          FH.Network.sendToGuest(seat, {
            t: "welcome",
            yourIdx: seat,
            roomCode: FH.Network.roomCode,
            started,
            stageIndex,
            stageElapsed,
            feverTimer,
            freezeTimer,
            comboCount,
            rtpMode: save.settings.rtpMode,
            rouletteEnabled: !!save.settings.rouletteEnabled,
            players: onlinePlayersState.map((s) => ({ active: s.active, name: s.name, medals: s.medals, betIndex: s.betIndex, laserCharge: Math.floor(s.laserCharge) }))
          });
          showToast(ps.name + " が P" + (seat + 1) + " で参加しました!");
          broadcastLobby();
          if (started) FH.Network.sendToGuest(seat, buildSnapshotPayload());
        } else if (msg.t === "aim") {
          p.pointerX = Number(msg.px) || p.x;
          p.pointerY = Number(msg.py) || p.y;
          p.angle = clampAngleForSeat(Number(msg.ang) || p.angle, p.isTop);
        } else if (msg.t === "fire") {
          if (Number.isInteger(msg.betIndex) && msg.betIndex >= 0 && msg.betIndex < FH.BET_STEPS.length) ps.betIndex = msg.betIndex;
          if (Number.isFinite(msg.ang)) p.angle = clampAngleForSeat(msg.ang, p.isTop);
          p.lockOnMode = msg.lockId != null;
          p.lockedFishId = msg.lockId != null ? msg.lockId : null;
          firePlayerBullet(seat);
        } else if (msg.t === "bet") {
          if (Number.isInteger(msg.betIndex) && msg.betIndex >= 0 && msg.betIndex < FH.BET_STEPS.length) ps.betIndex = msg.betIndex;
          syncMedalHud();
        } else if (msg.t === "laser") {
          if (ps.laserCharge >= FH.LASER_MIN_FIRE) {
            const spend = Math.max(FH.LASER_MIN_FIRE, Math.min(Math.floor(ps.laserCharge), Number(msg.spend) || Math.floor(ps.laserCharge)));
            fireLaserBeam(seat, Number(msg.tx) || W / 2, Number(msg.ty) || H / 2, spend);
          }
        } else if (msg.t === "refill") {
          if (ps.medals < FH.REFILL_THRESHOLD) grantRefillForPlayer(seat);
        }
      },
      guestMessage(msg) {
        if (!isGuest() && msg.t !== "welcome") return;
        if (msg.t === "welcome") {
          netMode = "guest";
          mySeatIdx = msg.yourIdx;
          guestRtpMode = msg.rtpMode || "normal";
          guestRouletteEnabled = msg.rouletteEnabled !== false;
          stageIndex = msg.stageIndex || 0;
          stageElapsed = msg.stageElapsed || 0;
          feverTimer = msg.feverTimer || 0;
          freezeTimer = msg.freezeTimer || 0;
          comboCount = msg.comboCount || 0;
          applyPlayersMetaFromHost(msg.players);
          applySeatLayout();
          renderOnlineLobby();
          syncSettingsUI();
          syncHud();
          if (msg.started) {
            started = true;
            el.titleOverlay.classList.add("hidden");
            showToast("P" + (mySeatIdx + 1) + " で途中参加しました!");
          }
        } else if (msg.t === "lobby") {
          guestRtpMode = msg.rtpMode || guestRtpMode;
          guestRouletteEnabled = msg.rouletteEnabled !== false;
          applyPlayersMetaFromHost(msg.players);
          applySeatLayout();
          renderOnlineLobby();
          syncSettingsUI();
          syncHud();
        } else if (msg.t === "start") {
          started = true;
          stageIndex = msg.stageIndex || 0;
          stageElapsed = 0;
          players[mySeatIdx].pointerDown = false;
          players[mySeatIdx].keyShoot = false;
          players[mySeatIdx].laserArmed = false;
          el.titleOverlay.classList.add("hidden");
          FH.Audio.unlock(getCurrentStage().ambientType);
          stageBanner = { title: "ONLINE START!", sub: getCurrentStage().name, timer: 0, dur: 1.9 };
          if (FH.Audio) FH.Audio.playStageChange();
          syncHud();
        } else if (msg.t === "snap") {
          applySnapshotOnGuest(msg);
        } else if (msg.t === "shot") {
          bullets.push({
            owner: msg.o, playerIdx: msg.p, color: msg.c, netKey: msg.nk,
            bet: msg.b, x: msg.x, y: msg.y, vx: msg.vx, vy: msg.vy, bounces: 0, lockTargetId: msg.lk
          });
          if (msg.p >= 0 && msg.p !== mySeatIdx && players[msg.p]) {
            players[msg.p].angle = Math.atan2(msg.vy, msg.vx);
            players[msg.p].recoil = 9; players[msg.p].flash = 0.9;
          }
          if (msg.o === "player" && msg.p !== mySeatIdx && FH.Audio) FH.Audio.playShot(msg.b);
        } else if (msg.t === "net") {
          spawnNet(msg.x, msg.y, msg.b, msg.o, msg.nk);
          if (msg.p === mySeatIdx && FH.Audio) FH.Audio.playNetHit(msg.b);
        } else if (msg.t === "catch") {
          applyRemoteCatchFX(msg);
        } else if (msg.t === "laser_fx") {
          const tierObj = FH.getLaserTier(msg.spend);
          if (tierObj) {
            const chargeDur = (tierObj.tier === 6 && save.settings.quality !== "ultra") ? 0.65 : 0;
            laserBeams.push({
              playerIdx: msg.p, spentPct: msg.spend, tierObj,
              ox: msg.ox, oy: msg.oy, isTop: msg.isTop, angle: msg.ang,
              segments: buildLaserSegments(msg.ox, msg.oy, msg.ang, tierObj.bounces),
              chargePhase: chargeDur > 0, chargeAge: 0, chargeDur,
              age: 0, duration: msg.dur, hitCooldowns: {}, lightningTick: 0, isRemote: true
            });
            if (FH.Audio) FH.Audio.playLaserTier(tierObj.tier, msg.dur);
            if (save.settings.quality !== "ultra") shakeMag = Math.max(shakeMag, tierObj.shake);
          }
        } else if (msg.t === "stage") {
          prevStage = getCurrentStage();
          stageIndex = msg.st; transitionTimer = 0; stageElapsed = 0;
          stageBanner = { title: msg.man ? "STAGE SWITCH" : "STAGE CHANGE!", sub: getCurrentStage().name, timer: 0, dur: 2.3 };
          if (FH.Audio) { FH.Audio.playStageChange(); FH.Audio.setStageAmbient(getCurrentStage().ambientType); }
        } else if (msg.t === "rl_start") {
          FH.Roulette.playRemote(msg.payload);
        } else if (msg.t === "rl_skip") {
          FH.Roulette.trySkip(true);
        } else if (msg.t === "rl_end") {
          FH.Roulette.clearAll();
        }
      },
      ping(ms) {
        el.onlinePingChip.textContent = ms + "ms";
      },
      hostLost() {
        leaveOnlineAndResetToSolo("ホストとの接続が切れました");
      },
      disconnected() {}
    });
  }

  function applyPlayersMetaFromHost(list) {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < 4; i++) {
      const m = list[i];
      if (!m) continue;
      onlinePlayersState[i].active = !!m.active;
      onlinePlayersState[i].name = m.name || ("P" + (i + 1));
      onlinePlayersState[i].medals = Number.isFinite(m.medals) ? m.medals : 500;
      if (i !== mySeatIdx && Number.isInteger(m.betIndex)) onlinePlayersState[i].betIndex = m.betIndex;
      onlinePlayersState[i].laserCharge = Number.isFinite(m.laserCharge) ? m.laserCharge : 0;
    }
  }

  function buildSnapshotPayload() {
    const fArr = [];
    for (let i = 0; i < fishes.length; i++) {
      const f = fishes[i];
      fArr.push([
        f.id, FH.FISH_INDEX_MAP[f.spec.id] || 0,
        Math.round(f.x), Math.round(f.y),
        Math.round(f.vx), Math.round(f.vy),
        Math.round(f.phase * 10) / 10,
        Math.round(f.hitFlash * 100) / 100,
        f.frozen ? 1 : 0, f.hits
      ]);
    }
    return {
      t: "snap",
      st: stageIndex, se: Math.round(stageElapsed * 10) / 10,
      fz: Math.round(freezeTimer * 10) / 10, fv: Math.round(feverTimer * 10) / 10, cb: comboCount,
      rtp: save.settings.rtpMode, rl: !!save.settings.rouletteEnabled,
      ps: onlinePlayersState.map((s, i) => [s.active ? 1 : 0, s.medals, s.betIndex, Math.floor(s.laserCharge), Math.round(players[i].angle * 100) / 100]),
      f: fArr
    };
  }

  function applySnapshotOnGuest(snap) {
    stageIndex = snap.st;
    stageElapsed = snap.se;
    freezeTimer = snap.fz;
    feverTimer = snap.fv;
    comboCount = snap.cb;
    guestRtpMode = snap.rtp || guestRtpMode;
    guestRouletteEnabled = snap.rl !== false;

    if (Array.isArray(snap.ps)) {
      for (let i = 0; i < 4; i++) {
        const psArr = snap.ps[i];
        if (!psArr) continue;
        onlinePlayersState[i].active = psArr[0] === 1;
        onlinePlayersState[i].medals = psArr[1];
        if (i !== mySeatIdx) onlinePlayersState[i].betIndex = psArr[2];
        onlinePlayersState[i].laserCharge = psArr[3];
        if (i !== mySeatIdx) players[i].angle = psArr[4];
      }
    }

    const seen = new Set();
    const arr = snap.f || [];
    for (let i = 0; i < arr.length; i++) {
      const a = arr[i];
      const id = a[0], spec = FH.FISH_SPECS[a[1]] || FH.FISH_SPECS[0];
      seen.add(id);
      let existing = fishById.get(id);
      if (existing) {
        existing.spec = spec;
        existing.netTx = a[2]; existing.netTy = a[3];
        existing.vx = a[4]; existing.vy = a[5];
        existing.phase = a[6]; existing.hitFlash = Math.max(existing.hitFlash, a[7]);
        existing.frozen = a[8] === 1; existing.hits = a[9];
      } else {
        existing = {
          id, spec, x: a[2], y: a[3], netTx: a[2], netTy: a[3],
          vx: a[4], vy: a[5], baseSpeed: Math.hypot(a[4], a[5]),
          phase: a[6], age: 0, hitFlash: a[7], frozen: a[8] === 1, hits: a[9], fleeing: false
        };
        fishes.push(existing);
        fishById.set(id, existing);
      }
    }
    for (let i = fishes.length - 1; i >= 0; i--) {
      if (!seen.has(fishes[i].id)) {
        fishById.delete(fishes[i].id);
        fishes.splice(i, 1);
      }
    }
  }

  function applyRemoteCatchFX(msg) {
    const p = players[msg.pIdx] || players[0];
    const spec = FH.FISH_MAP[msg.specId];
    const isMine = msg.pIdx === mySeatIdx;

    if (msg.fishId) {
      const f = fishById.get(msg.fishId);
      if (f) {
        const idx = fishes.indexOf(f);
        if (idx !== -1) fishes.splice(idx, 1);
        fishById.delete(msg.fishId);
      }
    }

    if (isMine && spec) {
      FH.Storage.recordCatch(spec.id, msg.amount || 0, msg.rlMult || 0);
      if (msg.cb > 0) FH.Storage.recordCombo(msg.cb);
    }

    spawnBurstParticles(msg.x, msg.y, msg.isBig ? "#ffe066" : p.color, msg.isBig ? 22 : 10);
    spawnCoinShower(msg.x, msg.y, Math.min(24, msg.coins || 8), p.x, p.y);
    if (msg.prob !== undefined && spec && shouldShowProbPopup(spec) && isMine) {
      addFloatingText(msg.x, msg.y - 28, formatProb(msg.prob) + " GET!", getProbColor(msg.prob), 22, 1.0);
    }
    if (msg.amount > 0) {
      addFloatingText(msg.x, msg.y - 4, p.label + " +" + msg.amount.toLocaleString(), msg.isBig ? "#ffe675" : p.color, msg.isBig ? 32 : 22);
    }
    if (msg.fx === "bomb") { if (FH.Audio) FH.Audio.playBomb(); shockwaves.push({ x: msg.x, y: msg.y, r: 14, maxR: 320, life: 0, maxLife: 0.58, color: "rgba(255,140,65," }); }
    else if (msg.fx === "thunder") { if (FH.Audio) FH.Audio.playThunder(); }
    else if (msg.fx === "freeze") { if (FH.Audio) FH.Audio.playFreeze(); freezeTimer = 5.0; }
    else if (msg.fx === "fever") { if (FH.Audio) FH.Audio.playFeverStart(); spawnConfetti(W / 2, H / 2 - 40, 60); }
    else if (msg.fx === "blackhole") { if (FH.Audio) FH.Audio.playBlackhole(); }
    else if (msg.fx === "laser_fish") { if (FH.Audio) FH.Audio.playLaserChargeUp(); addFloatingText(msg.x, msg.y - 48, p.label + " LASER!", "#ff9ef5", 30); }
    else if (msg.isBig && FH.Audio) FH.Audio.playBigWin();
    else if (isMine && FH.Audio) FH.Audio.playCoin(msg.amount >= 30, msg.cb);
  }

  // =========================================================================
  // ワイド回遊AI & 3段階スポーン（ローカル＆ホスト権威）
  // =========================================================================
  function pickWaypoint() { return { x: 140 + Math.random() * (W - 280), y: 130 + Math.random() * (H - 260) }; }
  function pickExitPoint(cx, cy) {
    const edges = [
      { x: -300, y: 150 + Math.random() * (H - 300) }, { x: W + 300, y: 150 + Math.random() * (H - 300) },
      { x: 200 + Math.random() * (W - 400), y: -220 }, { x: 200 + Math.random() * (W - 400), y: H + 220 }
    ];
    edges.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy));
    return Math.random() < 0.7 ? edges[0] : edges[1];
  }
  function pickSpawnPointAndTarget(spec) {
    const margin = Math.max(100, spec.drawW * 0.65), side = Math.random();
    let x, y;
    if (side < 0.38) { x = -margin; y = 130 + Math.random() * (H - 260); }
    else if (side < 0.76) { x = W + margin; y = 130 + Math.random() * (H - 260); }
    else if (side < 0.88) { x = 180 + Math.random() * (W - 360); y = -110; }
    else { x = Math.random() < 0.5 ? -margin : W + margin; y = Math.random() < 0.5 ? 120 : H - 170; }
    return { x, y, wp: pickWaypoint() };
  }
  function pickWeightedSpec(category, stage) {
    const pool = FH.FISH_BY_CAT[category];
    if (!pool || pool.length === 0) return FH.FISH_SPECS[0];
    let total = 0;
    const weights = pool.map((s) => { const w = s.baseWeight * ((stage.boosts && stage.boosts[s.id]) ? stage.boosts[s.id] : 1.0); total += w; return w; });
    let r = Math.random() * total;
    for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) return pool[i]; }
    return pool[pool.length - 1];
  }
  function pickCategory(ratios) {
    const r = Math.random();
    return r < ratios.small ? "small" : r < ratios.small + ratios.medium ? "medium" : r < ratios.small + ratios.medium + ratios.boss ? "boss" : "special";
  }
  function countByCategory(cat) {
    let c = 0; for (let i = 0; i < fishes.length; i++) if (!fishes[i].fleeing && fishes[i].spec.category === cat) c++; return c;
  }
  function createFishInstance(spec, x, y, wp, baseSpeed) {
    const ang = Math.atan2(wp.y - y, wp.x - x);
    const spd = baseSpeed || (spec.speed[0] + Math.random() * (spec.speed[1] - spec.speed[0]));
    const inst = {
      id: fishSeq++, spec, x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      baseSpeed: spd, tx: wp.x, ty: wp.y,
      roamTurnsLeft: spec.category === "boss" ? 3 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 3),
      dashTimer: spec.dashy ? (2.0 + Math.random() * 3.0) : 999, dashActive: 0, fleeBoostTimer: 0,
      turnRate: spec.category === "boss" ? 1.45 : spec.category === "small" ? 3.2 : 2.2,
      swerveAmp: spec.swimMode === "seahorse" ? 28 : spec.category === "small" ? 22 : 13,
      swerveFreq: 1.5 + Math.random() * 1.4, phase: Math.random() * TWO_PI, age: 0, hitFlash: 0, hits: 0,
      fleeing: false, frozen: freezeTimer > 0
    };
    fishById.set(inst.id, inst);
    return inst;
  }
  function spawnOneFish(spec, isBossAlert) {
    const sp = pickSpawnPointAndTarget(spec);
    fishes.push(createFishInstance(spec, sp.x, sp.y, sp.wp, null));
    if (isBossAlert && spec.category === "boss") {
      alertBanner = { text: "⚠ 大物出現！ " + spec.name + " (" + spec.multLabel + ")", timer: 0, dur: 2.6 };
      if (FH.Audio) FH.Audio.playBossAlert();
    }
  }
  function spawnFormation(stage, allowMedium) {
    const cat = allowMedium && Math.random() < 0.36 ? "medium" : "small";
    const pool = FH.FISH_BY_CAT[cat].filter((s) => s.schoolSize[1] >= (cat === "small" ? 2 : 1));
    const spec = pool.length > 0 ? pickWeightedSpec(cat, stage) : pickWeightedSpec("small", stage);
    const count = cat === "small" ? (spec.schoolSize[0] + Math.floor(Math.random() * (spec.schoolSize[1] - spec.schoolSize[0] + 1))) : (2 + Math.floor(Math.random() * 2));
    const sp = pickSpawnPointAndTarget(spec), spd = (spec.speed[0] + spec.speed[1]) * 0.56;
    const dx = sp.wp.x - sp.x, dy = sp.wp.y - sp.y, len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len, spread = spec.radius * 2.3 + 14;
    for (let i = 0; i < count; i++) {
      const back = i * spread * 0.72, side = (i - (count - 1) / 2) * spread * 0.55;
      const wpOff = { x: Math.max(140, Math.min(W - 140, sp.wp.x + nx * side * 0.85)), y: Math.max(130, Math.min(H - 140, sp.wp.y + ny * side * 0.85)) };
      const inst = createFishInstance(spec, sp.x - (dx / len) * back + nx * side, sp.y - (dy / len) * back + ny * side, wpOff, spd);
      inst.roamTurnsLeft = 2 + Math.floor(Math.random() * 2);
      fishes.push(inst);
    }
  }
  function spawnOpeningRushBurst(stage) {
    spawnFormation(stage, false); spawnFormation(stage, false); spawnFormation(stage, true);
    const preFill = save.settings.quality === "ultra" ? 7 : 12;
    for (let i = 0; i < preFill; i++) {
      const spec = i < preFill * 0.65 ? pickWeightedSpec("small", stage) : pickWeightedSpec("medium", stage);
      fishes.push(createFishInstance(spec, 180 + Math.random() * (W - 360), 150 + Math.random() * (H - 300), pickWaypoint(), null));
    }
  }
  function scatterNearbyFish(ox, oy, radius) {
    for (let i = 0; i < fishes.length; i++) {
      const f = fishes[i];
      if (f.frozen || f.fleeing || f.spec.category === "boss") continue;
      const dx = f.x - ox, dy = f.y - oy, d = Math.hypot(dx, dy);
      if (d > 1 && d < radius) { f.fleeBoostTimer = 0.85; f.tx = Math.max(80, Math.min(W - 80, f.x + (dx / d) * 340)); f.ty = Math.max(120, Math.min(H - 130, f.y + (dy / d) * 290)); }
    }
  }
  function triggerNextStage(isManual) {
    if (isGuest()) return;
    prevStage = getCurrentStage();
    stageIndex = (stageIndex + 1) % FH.STAGES.length;
    const nextStage = getCurrentStage();
    FH.Storage.recordStageVisit(nextStage.id);
    transitionTimer = 0; stageElapsed = 0; signatureBossSpawned = false; pendingStageSwitch = false; preloadedNextIdx = -1;
    for (let i = 0; i < fishes.length; i++) { const f = fishes[i]; f.fleeing = true; f.vx = (f.x < W / 2 ? -1 : 1) * Math.max(360, Math.abs(f.vx) * 3.0); f.vy *= 0.35; }
    curtainBubbles = [];
    if (save.settings.quality !== "ultra") {
      const cnt = save.settings.quality === "light" ? 42 : 95;
      for (let i = 0; i < cnt; i++) curtainBubbles.push({ x: Math.random() * W, y: H + Math.random() * 280, r: 16 + Math.random() * 34, vy: 720 + Math.random() * 520, alpha: 0.42 + Math.random() * 0.4 });
    }
    stageBanner = { title: isManual ? "STAGE SWITCH" : "STAGE CHANGE!", sub: nextStage.name, timer: 0, dur: 2.3 };
    if (FH.Audio) { FH.Audio.playStageChange(); FH.Audio.setStageAmbient(nextStage.ambientType); }
    spawnOpeningRushBurst(nextStage);
    if (isHost()) FH.Network.broadcast({ t: "stage", st: stageIndex, man: !!isManual });
    syncHud();
  }

  // =========================================================================
  // 発射・大網範囲・レーザー
  // =========================================================================
  function getTargetAngleForPlayer(pIdx) {
    const p = players[pIdx];
    if (p.lockOnMode && p.lockedFishId !== null) {
      const t = fishById.get(p.lockedFishId);
      if (t) return Math.atan2(t.y - p.y, t.x - p.x);
      p.lockedFishId = null;
    }
    return clampAngleForSeat(p.angle, p.isTop);
  }
  function addLaserCharge(pIdx, amount) {
    const ps = getPlayerState(pIdx), mode = getModeObj();
    if (ps.laserCharge >= FH.LASER_MAX_CHARGE) return;
    ps.laserCharge = Math.min(FH.LASER_MAX_CHARGE, ps.laserCharge + amount * (feverTimer > 0 ? 2.0 : 1.0) * (mode.laserGainScale || 1.0));
    if (!isOnline()) FH.Storage.markDirty();
  }
  function firePlayerBullet(pIdx) {
    if (!started || pausedModal || FH.Roulette.hasActiveOverlay() || hitstopTimer > 0) return;
    const p = players[pIdx], ps = getPlayerState(pIdx), bet = FH.BET_STEPS[ps.betIndex] || 5;
    if (ps.medals < bet) {
      ps.autoFire = false; syncHud();
      addFloatingText(p.x, p.y + (p.isTop ? 74 : -78), p.label + " メダル不足!", p.color, 20);
      return;
    }

    // ゲストはホストへ送信＋ローカル反動フィードバックのみ
    if (isGuest() && pIdx === mySeatIdx) {
      const ang = getTargetAngleForPlayer(pIdx);
      p.angle = ang; p.recoil = 10; p.flash = 1.0;
      FH.Network.sendToHost({ t: "fire", ang, betIndex: ps.betIndex, lockId: (p.lockOnMode && p.lockedFishId !== null) ? p.lockedFishId : null });
      if (FH.Audio) FH.Audio.playShot(bet);
      return;
    }

    const ql = getQLimits();
    if (bullets.filter((b) => b.owner === "player").length >= ql.maxBulletsPlayer) return;
    ps.medals -= bet;
    if (!isOnline()) FH.Storage.markDirty();
    addLaserCharge(pIdx, 0.8 + bet * 0.20);

    const ang = (p.lockOnMode && p.lockedFishId !== null) ? getTargetAngleForPlayer(pIdx) : clampAngleForSeat(p.angle, p.isTop);
    p.angle = ang; p.recoil = 10; p.flash = 1.0;

    const spd = 920, muzzleDist = bet >= 50 ? 64 : bet >= 20 ? 58 : 50;
    const bx = p.x + Math.cos(ang) * muzzleDist, by = p.y + Math.sin(ang) * muzzleDist;
    const vx = Math.cos(ang) * spd, vy = Math.sin(ang) * spd;
    const nk = bet >= 50 ? "netRainbow" : p.netKey;
    const lk = (p.lockOnMode && p.lockedFishId !== null) ? p.lockedFishId : null;
    bullets.push({ owner: "player", playerIdx: pIdx, color: p.color, netKey: nk, bet, x: bx, y: by, vx, vy, bounces: 0, lockTargetId: lk });
    if (isHost()) FH.Network.broadcast({ t: "shot", o: "player", p: pIdx, x: bx, y: by, vx, vy, b: bet, c: p.color, nk, lk });
    if (FH.Audio) FH.Audio.playShot(bet);
    syncMedalHud();
  }

  function buildLaserSegments(ox, oy, ang, maxBounces) {
    const segs = []; let cx = ox, cy = oy, dx = Math.cos(ang), dy = Math.sin(ang);
    for (let b = 0; b <= maxBounces; b++) {
      let bestT = 2600, hitWall = "";
      if (dx > 0.0001) { const t = (W - cx) / dx; if (t > 2 && t < bestT) { bestT = t; hitWall = "x"; } }
      if (dx < -0.0001) { const t = (0 - cx) / dx; if (t > 2 && t < bestT) { bestT = t; hitWall = "x"; } }
      if (dy > 0.0001) { const t = (H - cy) / dy; if (t > 2 && t < bestT) { bestT = t; hitWall = "y"; } }
      if (dy < -0.0001) { const t = (0 - cy) / dy; if (t > 2 && t < bestT) { bestT = t; hitWall = "y"; } }
      const nx = cx + dx * bestT, ny = cy + dy * bestT;
      segs.push({ x1: cx, y1: cy, x2: nx, y2: ny });
      if (!hitWall || b === maxBounces) break;
      cx = Math.max(1, Math.min(W - 1, nx)); cy = Math.max(1, Math.min(H - 1, ny));
      if (hitWall === "x") dx = -dx; else dy = -dy;
    }
    return segs;
  }

  function fireLaserBeam(pIdx, tx, ty, forcedSpend) {
    const p = players[pIdx], ps = getPlayerState(pIdx);
    const spend = forcedSpend || getPlayerLaserSpend(pIdx);
    if (spend < FH.LASER_MIN_FIRE) return;
    p.laserArmed = false;

    if (isGuest() && pIdx === mySeatIdx) {
      FH.Network.sendToHost({ t: "laser", tx, ty, spend });
      syncHud();
      return;
    }

    const tierObj = FH.getLaserTier(spend);
    if (!tierObj) return;
    ps.laserCharge = Math.max(0, ps.laserCharge - spend);
    if (!isOnline()) { FH.Storage.markDirty(); FH.Storage.flush(true); }

    const duration = FH.calcLaserDuration(spend);
    const ang = clampAngleForSeat(Math.atan2(ty - p.y, tx - p.x), p.isTop);
    p.angle = ang;
    const chargeDur = (tierObj.tier === 6 && save.settings.quality !== "ultra") ? 0.65 : 0;

    laserBeams.push({
      playerIdx: pIdx, spentPct: spend, tierObj,
      ox: p.x, oy: p.y, isTop: p.isTop, angle: ang,
      segments: buildLaserSegments(p.x, p.y, ang, tierObj.bounces),
      chargePhase: chargeDur > 0, chargeAge: 0, chargeDur,
      age: 0, duration, hitCooldowns: {}, lightningTick: 0
    });
    if (isHost()) FH.Network.broadcast({ t: "laser_fx", p: pIdx, spend, ox: p.x, oy: p.y, ang, dur: duration, isTop: p.isTop });
    shakeMag = Math.max(shakeMag, save.settings.quality === "ultra" ? 0 : tierObj.shake);
    if (FH.Audio) FH.Audio.playLaserTier(tierObj.tier, duration);
    if (tierObj.tier >= 2) addFloatingText(W / 2, H / 2 - 120, p.label + " " + tierObj.name + " (" + duration.toFixed(1) + "秒)", tierObj.tier >= 5 ? "#fff48a" : "#80f4ff", 34);
    if (tierObj.confetti > 0 && save.settings.quality !== "ultra") spawnConfetti(W / 2, H * 0.45, tierObj.confetti);
    syncHud();
  }

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }
  function spawnNet(x, y, bet, owner, netKey) {
    const ql = getQLimits(); if (nets.length >= ql.maxNets) nets.shift();
    const radius = owner === "player" ? FH.getNetRadius(bet) : 40;
    nets.push({ x, y, radius, bet, owner, netKey, age: 0, life: owner === "player" ? 0.34 : 0.25 });
    return radius;
  }
  function spawnCoinShower(x, y, count, targetX, targetY) {
    const ql = getQLimits(), n = Math.min(Math.max(0, ql.maxCoins - coins.length), count);
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI + Math.random() * TWO_PI, spd = 120 + Math.random() * 260;
      coins.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 160, tx: targetX, ty: targetY, phase: "burst", age: 0, spin: Math.random() * 8, size: 20 + Math.random() * 11 });
    }
  }
  function spawnBurstParticles(x, y, color, count) {
    const ql = getQLimits(), n = Math.min(Math.max(0, ql.maxParticles - particles.length), count);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * TWO_PI, spd = 80 + Math.random() * 290;
      particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 2.5 + Math.random() * 5, color, life: 0.4 + Math.random() * 0.45, maxLife: 0.85 });
    }
  }
  function spawnConfetti(x, y, count) {
    const ql = getQLimits(); if (ql.maxConfetti <= 0) return;
    const colors = ["#fff08a", "#ff66cc", "#57f2ff", "#7dff9e", "#ffb84d", "#ffffff"];
    const n = Math.min(ql.maxConfetti - confettiFX.length, count);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * TWO_PI, spd = 160 + Math.random() * 440;
      confettiFX.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 160, rot: Math.random() * TWO_PI, vr: (Math.random() - 0.5) * 11, w: 7 + Math.random() * 7, h: 5 + Math.random() * 4, color: colors[i % colors.length], life: 1.0 });
    }
  }
  function addFloatingText(x, y, text, color, size, life) {
    const ql = getQLimits(); if (floatingTexts.length >= ql.maxTexts) floatingTexts.shift();
    floatingTexts.push({ x, y, text, color: color || "#ffe47a", size: size || 24, age: 0, life: life || 1.0 });
  }
  function registerComboCatch() {
    comboCount += 1; comboTimer = FH.COMBO_WINDOW_SEC;
    FH.Storage.recordCombo(comboCount);
    const trig = getModeObj().feverTrigger || 16;
    if (feverTimer <= 0 && comboCount >= trig && comboCount % trig === 0) triggerFever();
  }
  function triggerFever() {
    feverTimer = FH.FEVER_DURATION_SEC;
    if (save.settings.quality !== "ultra") { screenFlashAlpha = 0.52; shakeMag = Math.max(shakeMag, 10); }
    spawnConfetti(W / 2, H / 2 - 40, 72);
    if (FH.Audio) FH.Audio.playFeverStart();
    addFloatingText(W / 2, H / 2 - 70, "★ FEVER TIME 20秒!! ★", "#fff275", 46, 2.0);
    spawnFormation(getCurrentStage(), false); spawnFormation(getCurrentStage(), true);
  }
  function awardMedals(pIdx, baseEqualAmount, fishId, rouletteMult, x, y, coinCount, isBigNonBoss, skipCombo) {
    const mode = getModeObj();
    const total = baseEqualAmount + (feverTimer > 0 ? Math.round(baseEqualAmount * (mode.feverBonus || 0.2)) : 0);
    const ps = getPlayerState(pIdx), p = players[pIdx];
    ps.medals += total;
    if (!isOnline() || pIdx === mySeatIdx) FH.Storage.recordCatch(fishId, total, rouletteMult || 0);
    if (!skipCombo) registerComboCatch();
    addLaserCharge(pIdx, 3.2 + Math.sqrt(total) * 1.45 * (1 + Math.min(1.4, comboCount * 0.04)));
    spawnCoinShower(x, y, coinCount, p.x, p.y);
    if (isBigNonBoss) {
      bigWinBadge = { text: p.label + " BIG WIN!", sub: "+" + total.toLocaleString(), color: p.color, timer: 0, dur: 1.55 };
      if (save.settings.quality !== "ultra") shakeMag = Math.max(shakeMag, 6);
      if (FH.Audio) FH.Audio.playBigWin();
    } else if (FH.Audio) FH.Audio.playCoin(total >= 30, comboCount);
    syncMedalHud();
    return total;
  }

  function captureFish(fish, bet, owner, pIdx, fromChain, hitProb) {
    const idx = fishes.indexOf(fish); if (idx === -1) return 0;
    fishes.splice(idx, 1); fishById.delete(fish.id);
    players.forEach((pl) => { if (pl.lockedFishId === fish.id) pl.lockedFishId = null; });
    const spec = fish.spec;
    if (owner !== "player") { spawnBurstParticles(fish.x, fish.y, "#9be2ff", 6); return 0; }
    const p = players[pIdx];

    if (spec.category === "boss") {
      spawnBurstParticles(fish.x, fish.y, p.color, 30);
      if (save.settings.quality !== "ultra") shockwaves.push({ x: fish.x, y: fish.y, r: 16, maxR: 310, life: 0, maxLife: 0.52, color: "rgba(255,228,110," });
      if (hitProb !== undefined && shouldShowProbPopup(spec)) addFloatingText(fish.x, fish.y - 42, formatProb(hitProb) + " 撃破!!", p.color, 32, 1.3);

      if (!isRouletteOn()) {
        const res = FH.Roulette.rollInstant(spec);
        const gained = awardMedals(pIdx, res.rewardMedals, spec.id, res.winnerSector.value, fish.x, fish.y, res.isTop2 ? 36 : 20, res.isTop2, false);
        addFloatingText(fish.x, fish.y - 8, p.label + " +" + gained.toLocaleString() + (res.isTop2 ? " ★JP!" : ""), res.isTop2 ? "#fff475" : "#ffd866", res.isTop2 ? 42 : 34, 1.5);
        if (isHost()) FH.Network.broadcast({ t: "catch", fishId: fish.id, specId: spec.id, pIdx, x: fish.x, y: fish.y, amount: gained, rlMult: res.winnerSector.value, coins: res.isTop2 ? 36 : 20, isBig: true, cb: comboCount, prob: hitProb });
        if (FH.Audio) FH.Audio.playRouletteWin(res.isTop2);
        return gained;
      }
      if (save.settings.quality !== "ultra") { screenFlashAlpha = 0.65; shakeMag = Math.max(shakeMag, 12); }
      if (FH.Audio) FH.Audio.playHitstop();
      players.forEach((pl) => { pl.pointerDown = false; pl.keyShoot = false; });
      if (hitstopTimer <= 0 && !FH.Roulette.hasActiveOverlay()) hitstopTimer = 0.14;
      pendingBossRoulettes.push({ spec, bet, x: fish.x, y: fish.y, playerIdx: pIdx, playerColor: p.color, playerLabel: p.label });
      return spec.expectedMult;
    }

    if (spec.category === "special") {
      const gained = awardMedals(pIdx, spec.multiplier, spec.id, 0, fish.x, fish.y, 12, false, false);
      addFloatingText(fish.x, fish.y - 16, "+" + gained.toLocaleString(), p.color, 28);
      let fxTag = "";
      if (spec.id === "bomb_crab") {
        fxTag = "bomb"; if (FH.Audio) FH.Audio.playBomb();
        if (save.settings.quality !== "ultra") shakeMag = 14;
        shockwaves.push({ x: fish.x, y: fish.y, r: 14, maxR: 320, life: 0, maxLife: 0.58, color: "rgba(255,140,65," });
        spawnBurstParticles(fish.x, fish.y, "#ff7040", 36); addFloatingText(fish.x, fish.y - 48, "BOMB!!", "#ff9878", 34);
        if (!fromChain) {
          const targets = fishes.filter((f) => Math.hypot(f.x - fish.x, f.y - fish.y) <= 300).slice(0, 8);
          let bQ = 0; targets.forEach((t) => { if (t.spec.category === "boss") { if (bQ < 1) { bQ++; captureFish(t, bet, "player", pIdx, true); } } else captureFish(t, bet, "player", pIdx, true); });
          scatterNearbyFish(fish.x, fish.y, 440);
        }
      } else if (spec.id === "thunder_jelly") {
        fxTag = "thunder"; if (FH.Audio) FH.Audio.playThunder();
        if (save.settings.quality !== "ultra") shakeMag = 9;
        spawnBurstParticles(fish.x, fish.y, "#7af6ff", 28); addFloatingText(fish.x, fish.y - 48, "THUNDER!", "#8cf7ff", 30);
        if (!fromChain) {
          const chain = fishes.filter((f) => f.spec.category !== "boss" && f.spec.category !== "special").sort((a, b) => Math.hypot(a.x - fish.x, a.y - fish.y) - Math.hypot(b.x - fish.x, b.y - fish.y)).slice(0, 6);
          let px = fish.x, py = fish.y; chain.forEach((t) => { lightningArcs.push({ pts: makeLightningPts(px, py, t.x, t.y), life: 0, maxLife: 0.44 }); px = t.x; py = t.y; captureFish(t, bet, "player", pIdx, true); });
        }
      } else if (spec.id === "freeze_star") {
        fxTag = "freeze"; if (FH.Audio) FH.Audio.playFreeze();
        freezeTimer = 5.0; fishes.forEach((f) => { f.frozen = true; });
        spawnBurstParticles(fish.x, fish.y, "#b8f6ff", 30); addFloatingText(fish.x, fish.y - 48, "FREEZE 5s!", "#b8f9ff", 32);
      } else if (spec.id === "blackhole_jelly") {
        fxTag = "blackhole"; if (FH.Audio) FH.Audio.playBlackhole();
        if (save.settings.quality !== "ultra") shakeMag = 10;
        addFloatingText(fish.x, fish.y - 52, "BLACK HOLE!", "#d69bff", 32);
        if (!fromChain) blackholes.push({ x: fish.x, y: fish.y, r: 280, age: 0, dur: 0.62, bet, playerIdx: pIdx });
      } else if (spec.id === "fever_fish") {
        fxTag = "fever"; triggerFever();
      } else if (spec.id === "laser_fish") {
        fxTag = "laser_fish";
        const boost = 300 + Math.floor(Math.random() * 8) * 100;
        getPlayerState(pIdx).laserCharge = Math.min(FH.LASER_MAX_CHARGE, getPlayerState(pIdx).laserCharge + boost);
        if (!isOnline()) FH.Storage.markDirty();
        if (FH.Audio) FH.Audio.playLaserChargeUp();
        spawnBurstParticles(fish.x, fish.y, "#ff7af5", 30); addFloatingText(fish.x, fish.y - 50, p.label + " LASER +" + boost + "%!", "#ff9ef5", 32, 1.45);
        syncHudLight();
      }
      if (isHost()) FH.Network.broadcast({ t: "catch", fishId: fish.id, specId: spec.id, pIdx, x: fish.x, y: fish.y, amount: gained, coins: 12, isBig: true, fx: fxTag, cb: comboCount, prob: hitProb });
      return gained;
    }

    const isBig = spec.multiplier >= 20;
    const cc = Math.min(18, 4 + Math.floor(spec.multiplier * 0.45));
    const gained = awardMedals(pIdx, spec.multiplier, spec.id, 0, fish.x, fish.y, cc, isBig, false);
    spawnBurstParticles(fish.x, fish.y, isBig ? "#ffe066" : p.color, isBig ? 20 : 8);
    if (hitProb !== undefined && shouldShowProbPopup(spec)) addFloatingText(fish.x, fish.y - 28, formatProb(hitProb) + " GET!", getProbColor(hitProb), isBig ? 25 : 20, 1.05);
    addFloatingText(fish.x, fish.y - 4, "+" + gained.toLocaleString(), isBig ? "#ffe675" : "#fff4c0", isBig ? 30 : 22);
    if (isHost()) FH.Network.broadcast({ t: "catch", fishId: fish.id, specId: spec.id, pIdx, x: fish.x, y: fish.y, amount: gained, coins: cc, isBig, cb: comboCount, prob: hitProb });
    return gained;
  }

  function makeLightningPts(x1, y1, x2, y2) {
    const pts = [[x1, y1]];
    for (let i = 1; i < 6; i++) { const t = i / 6; pts.push([x1 + (x2 - x1) * t + (Math.random() - 0.5) * 42, y1 + (y2 - y1) * t + (Math.random() - 0.5) * 42]); }
    pts.push([x2, y2]); return pts;
  }

  function resolveNetImpact(ix, iy, bet, owner, pIdx, netKey, primaryFish) {
    const netRadius = spawnNet(ix, iy, bet, owner, netKey);
    if (isHost()) FH.Network.broadcast({ t: "net", x: ix, y: iy, b: bet, o: owner, p: pIdx, nk: netKey });
    if (owner === "player" && FH.Audio) FH.Audio.playNetHit(bet);

    const mode = getModeObj(), ql = getQLimits();
    const candidates = fishes.filter((f) => f === primaryFish || Math.hypot(f.x - ix, f.y - iy) <= netRadius + f.spec.radius * 0.52);
    const rank = { boss: 4, special: 3, medium: 2, small: 1 };
    candidates.sort((a, b) => (rank[b.spec.category] || 0) - (rank[a.spec.category] || 0));

    let popupsLeft = ql.maxProbPopupsPerNet;
    const caughtList = [];
    const hitCount = candidates.length;

    for (let k = 0; k < candidates.length; k++) {
      const f = candidates[k]; f.hitFlash = 0.16; f.hits++;
      const prob = owner === "player" ? FH.calcCaptureProb(f.spec, bet, mode, hitCount) : Math.min(1, 0.55 / (f.spec.expectedMult * Math.max(1, hitCount * 0.5)));
      const caught = Math.random() < prob;
      if (owner === "player" && f.spec.category === "boss" && !caught && pIdx === mySeatIdx) {
        if (f.hits === 3) { addFloatingText(f.x, f.y - f.spec.radius - 16, "チャンス！", "#ffd65c", 26, 0.9); if (FH.Audio) FH.Audio.playChancePing(false); }
        else if (f.hits === 6 || (f.hits > 6 && f.hits % 4 === 0)) { addFloatingText(f.x, f.y - f.spec.radius - 18, "激アツ!!", "#ff5e78", 30, 1.0); if (FH.Audio) FH.Audio.playChancePing(true); }
      }
      if (caught) {
        caughtList.push({ fish: f, prob, showProb: owner === "player" && popupsLeft > 0 && shouldShowProbPopup(f.spec) });
        if (owner === "player" && shouldShowProbPopup(f.spec)) popupsLeft--;
      } else if (owner === "player" && pIdx === mySeatIdx && popupsLeft > 0 && shouldShowProbPopup(f.spec)) {
        popupsLeft--;
        const jAng = (k / Math.max(1, hitCount)) * TWO_PI;
        addFloatingText(f.x + (hitCount > 2 ? Math.cos(jAng) * 24 : 0), f.y - f.spec.radius * 0.45 + (hitCount > 2 ? Math.sin(jAng) * 14 : 0), formatProb(prob), getProbColor(prob), f.spec.category === "boss" ? 25 : 19, 0.78);
      }
    }
    if (caughtList.length === 0) return;

    if (caughtList.length === 1 || owner !== "player") {
      caughtList.forEach((c) => captureFish(c.fish, bet, owner, pIdx, false, c.showProb ? c.prob : undefined));
    } else {
      let approxTotal = 0;
      caughtList.forEach((c, idx) => {
        if (c.fish.spec.category === "boss") captureFish(c.fish, bet, owner, pIdx, false, c.showProb ? c.prob : undefined);
        else { approxTotal += c.fish.spec.multiplier; pendingBurstPops.push({ delay: idx * 0.055, fish: c.fish, bet, playerIdx: pIdx, prob: c.showProb ? c.prob : undefined }); }
      });
      if (caughtList.length >= 2 && approxTotal > 0) {
        const feverB = feverTimer > 0 ? Math.round(approxTotal * (mode.feverBonus || 0.2)) : 0;
        multiCatchBadge = { text: players[pIdx].label + " ×" + caughtList.length + " CATCH!", sub: "TOTAL +" + (approxTotal + feverB).toLocaleString(), color: players[pIdx].color, timer: 0, dur: 1.45 };
        if (FH.Audio) FH.Audio.playMultiCatch(caughtList.length);
      }
    }
  }

  // =========================================================================
  // 更新ループ（ゲスト補間 / ホスト＆ローカル権威）
  // =========================================================================
  function update(dt) {
    worldTime += dt;
    const quality = save.settings.quality, isUltra = quality === "ultra", ql = getQLimits(), mode = getModeObj();

    if (!isUltra) {
      for (let i = 0; i < bgFishList.length; i++) {
        const bf = bgFishList[i]; bf.x += bf.vx * dt;
        if (bf.vx > 0 && bf.x > W + 50) bf.x = -50;
        if (bf.vx < 0 && bf.x < -50) bf.x = W + 50;
      }
    }
    for (let i = 0; i < Math.min(ql.bubbles, ambientBubbles.length); i++) {
      const b = ambientBubbles[i]; b.y -= b.vy * dt; b.wobble += dt * 1.4; b.x += Math.sin(b.wobble) * 12 * dt;
      if (b.y < -20) { b.y = H + 20; b.x = Math.random() * W; }
    }

    players.forEach((p) => { p.recoil = Math.max(0, p.recoil - dt * 52); p.flash = Math.max(0, p.flash - dt * 10); });
    cpuTurrets.forEach((t) => { t.recoil = Math.max(0, t.recoil - dt * 45); t.flash = Math.max(0, t.flash - dt * 9); });
    shakeMag = Math.max(0, shakeMag - dt * 28);
    screenFlashAlpha = Math.max(0, screenFlashAlpha - dt * 2.2);

    for (let i = confettiFX.length - 1; i >= 0; i--) {
      const c = confettiFX[i]; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 450 * dt; c.vx *= 0.985;
      c.rot += c.vr * dt; c.life -= dt * 0.65;
      if (c.life <= 0) confettiFX.splice(i, 1);
    }

    if (FH.Roulette.hasActiveOverlay()) {
      FH.Roulette.update(dt);
      updateCoinsAndTexts(dt);
      return;
    }

    // -----------------------------------------------------------------------
    // ゲスト側：スナップショットを60FPSで滑らかに補間＋入力送信
    // -----------------------------------------------------------------------
    if (isGuest()) {
      if (!started) return;
      if (transitionTimer < FH.STAGE_TRANSITION_SEC) transitionTimer = Math.min(FH.STAGE_TRANSITION_SEC, transitionTimer + dt);
      if (stageBanner) { stageBanner.timer += dt; if (stageBanner.timer >= stageBanner.dur) stageBanner = null; }
      if (alertBanner) { alertBanner.timer += dt; if (alertBanner.timer >= alertBanner.dur) alertBanner = null; }
      if (bigWinBadge) { bigWinBadge.timer += dt; if (bigWinBadge.timer >= bigWinBadge.dur) bigWinBadge = null; }
      if (multiCatchBadge) { multiCatchBadge.timer += dt; if (multiCatchBadge.timer >= multiCatchBadge.dur) multiCatchBadge = null; }

      const lerpK = Math.min(1, dt * 13);
      for (let i = 0; i < fishes.length; i++) {
        const f = fishes[i];
        if (f.hitFlash > 0) f.hitFlash = Math.max(0, f.hitFlash - dt);
        if (!f.frozen) {
          f.x += f.vx * dt; f.y += f.vy * dt;
          f.phase += dt * (f.spec.category === "small" ? 5.2 : 3.2);
        }
        if (f.netTx !== undefined) {
          f.x += (f.netTx - f.x) * lerpK;
          f.y += (f.netTy - f.y) * lerpK;
        }
      }
      // 見た目弾移動
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 10) { b.x = 10; b.vx = Math.abs(b.vx); b.bounces++; } else if (b.x > W - 10) { b.x = W - 10; b.vx = -Math.abs(b.vx); b.bounces++; }
        if (b.y < 10) { b.y = 10; b.vy = Math.abs(b.vy); b.bounces++; } else if (b.y > H - 10) { b.y = H - 10; b.vy = -Math.abs(b.vy); b.bounces++; }
        if (b.bounces > 8) bullets.splice(i, 1);
      }
      for (let i = nets.length - 1; i >= 0; i--) {
        nets[i].age += dt;
        if (nets[i].age >= nets[i].life) nets.splice(i, 1);
      }
      for (let li = laserBeams.length - 1; li >= 0; li--) {
        const lb = laserBeams[li];
        if (lb.chargePhase) { lb.chargeAge += dt; if (lb.chargeAge >= lb.chargeDur) lb.chargePhase = false; continue; }
        lb.age += dt;
        const ownerP = players[lb.playerIdx];
        if (lb.tierObj.sweepable && ownerP) {
          lb.angle = ownerP.angle;
          lb.segments = buildLaserSegments(lb.ox, lb.oy, lb.angle, lb.tierObj.bounces);
        }
        if (lb.age >= lb.duration) laserBeams.splice(li, 1);
      }
      for (let i = shockwaves.length - 1; i >= 0; i--) { const s = shockwaves[i]; s.life += dt; s.r = s.maxR * (s.life / s.maxLife); if (s.life >= s.maxLife) shockwaves.splice(i, 1); }
      for (let i = lightningArcs.length - 1; i >= 0; i--) { lightningArcs[i].life += dt; if (lightningArcs[i].life >= lightningArcs[i].maxLife) lightningArcs.splice(i, 1); }

      const me = players[mySeatIdx], mySave = getPlayerState(mySeatIdx);
      aimSendAccum += dt;
      if (aimSendAccum >= (FH.ONLINE_CONFIG.aimSendIntervalSec || 0.065)) {
        aimSendAccum = 0;
        FH.Network.sendToHost({ t: "aim", ang: me.angle, px: Math.round(me.pointerX), py: Math.round(me.pointerY) });
      }
      me.fireCooldown = Math.max(0, me.fireCooldown - dt);
      const hasMyBeam = laserBeams.some((lb) => lb.playerIdx === mySeatIdx);
      if (!pausedModal && !me.laserArmed && !hasMyBeam && (me.pointerDown || me.keyShoot || mySave.autoFire) && me.fireCooldown <= 0) {
        firePlayerBullet(mySeatIdx);
        me.fireCooldown = feverTimer > 0 ? 0.13 : 0.165;
      }

      updateCoinsAndTexts(dt);
      if (worldTime - lastHudSync > 0.16) { lastHudSync = worldTime; syncHudLight(); }
      return;
    }

    // -----------------------------------------------------------------------
    // ホスト / ローカル 権威シミュレーション
    // -----------------------------------------------------------------------
    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - dt);
      if (hitstopTimer === 0 && pendingBossRoulettes.length > 0) {
        pendingBossRoulettes.splice(0).forEach((item) => FH.Roulette.enqueue(item.spec, item.bet, item.x, item.y, item.playerIdx, item.playerColor, item.playerLabel));
      }
      updateCoinsAndTexts(dt); return;
    }
    if (pendingBossRoulettes.length > 0) {
      pendingBossRoulettes.splice(0).forEach((item) => FH.Roulette.enqueue(item.spec, item.bet, item.x, item.y, item.playerIdx, item.playerColor, item.playerLabel));
      return;
    }
    if (!started) return;

    for (let i = pendingBurstPops.length - 1; i >= 0; i--) {
      const pb = pendingBurstPops[i]; pb.delay -= dt;
      if (pb.delay <= 0) { pendingBurstPops.splice(i, 1); captureFish(pb.fish, pb.bet, "player", pb.playerIdx, true, pb.prob); }
    }
    if (comboTimer > 0) { comboTimer = Math.max(0, comboTimer - dt); if (comboTimer === 0) comboCount = 0; }
    if (feverTimer > 0) feverTimer = Math.max(0, feverTimer - dt);
    if (freezeTimer > 0) { freezeTimer = Math.max(0, freezeTimer - dt); if (freezeTimer === 0) fishes.forEach((f) => { f.frozen = false; }); }

    stageElapsed += dt;
    if (transitionTimer < FH.STAGE_TRANSITION_SEC) transitionTimer = Math.min(FH.STAGE_TRANSITION_SEC, transitionTimer + dt);
    const nextIdx = (stageIndex + 1) % FH.STAGES.length;
    if (!isUltra && stageElapsed >= FH.STAGE_DURATION_SEC - 4 && preloadedNextIdx !== nextIdx) { preloadedNextIdx = nextIdx; FH.Renderer.getStageBg(FH.STAGES[nextIdx]); }
    if (stageElapsed >= FH.STAGE_DURATION_SEC) pendingStageSwitch = true;
    if (pendingStageSwitch && !FH.Roulette.isActive() && laserBeams.length === 0) triggerNextStage(false);

    if (stageBanner) { stageBanner.timer += dt; if (stageBanner.timer >= stageBanner.dur) stageBanner = null; }
    if (alertBanner) { alertBanner.timer += dt; if (alertBanner.timer >= alertBanner.dur) alertBanner = null; }
    if (bigWinBadge) { bigWinBadge.timer += dt; if (bigWinBadge.timer >= bigWinBadge.dur) bigWinBadge = null; }
    if (multiCatchBadge) { multiCatchBadge.timer += dt; if (multiCatchBadge.timer >= multiCatchBadge.dur) multiCatchBadge = null; }
    for (let i = curtainBubbles.length - 1; i >= 0; i--) { curtainBubbles[i].y -= curtainBubbles[i].vy * dt; if (curtainBubbles[i].y < -60) curtainBubbles.splice(i, 1); }

    const stage = getCurrentStage();
    const phaseInfo = FH.getPhaseParams(stageElapsed, quality, mode);
    const activeCount = fishes.filter((f) => !f.fleeing).length;
    const bossCap = Math.max(1, FH.LIMITS.maxBossesOnScreen + (mode.bossCapBonus || 0));
    const specialCap = Math.max(1, FH.LIMITS.maxSpecialsOnScreen + (mode.specialCapBonus || 0));
    const targetCap = phaseInfo.targetFish + (feverTimer > 0 ? 12 : 0);

    if (phaseInfo.phase.id === "transition" && !signatureBossSpawned && stageElapsed > 18) {
      signatureBossSpawned = true;
      const sigSpec = FH.FISH_MAP[stage.signatureBoss];
      if (sigSpec && countByCategory("boss") < bossCap) spawnOneFish(sigSpec, true);
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0 && activeCount < targetCap) {
      const baseInterval = isUltra ? 1.25 : quality === "light" ? 0.95 : 0.72;
      spawnTimer = Math.max(0.14, baseInterval * phaseInfo.spawnIntervalScale * (feverTimer > 0 ? 0.58 : 1.0));
      if (Math.random() < (feverTimer > 0 ? 0.76 : phaseInfo.formationChance) && activeCount < targetCap - 3) {
        spawnFormation(stage, phaseInfo.phase.id === "rush" || feverTimer > 0 || mode.id === "dopamine");
      } else {
        let cat = pickCategory(phaseInfo.ratios);
        if (cat === "boss" && countByCategory("boss") >= bossCap) cat = "medium";
        if (cat === "special" && countByCategory("special") >= specialCap) cat = "small";
        spawnOneFish(pickWeightedSpec(cat, stage), cat === "boss");
      }
    }

    for (let i = blackholes.length - 1; i >= 0; i--) {
      const bh = blackholes[i]; bh.age += dt;
      for (let j = 0; j < fishes.length; j++) {
        const f = fishes[j]; if (f.spec.category === "boss") continue;
        if (Math.hypot(bh.x - f.x, bh.y - f.y) < bh.r) { f.x += (bh.x - f.x) * Math.min(1, dt * 6.5); f.y += (bh.y - f.y) * Math.min(1, dt * 6.5); }
      }
      if (bh.age >= bh.dur) {
        blackholes.splice(i, 1); if (!isUltra) shakeMag = 16;
        shockwaves.push({ x: bh.x, y: bh.y, r: 16, maxR: 320, life: 0, maxLife: 0.55, color: "rgba(210,120,255," });
        spawnBurstParticles(bh.x, bh.y, "#c985ff", 40);
        const sucked = fishes.filter((f) => Math.hypot(f.x - bh.x, f.y - bh.y) <= 220).slice(0, 10);
        let bQ = 0; sucked.forEach((t) => { if (t.spec.category === "boss") { if (bQ < 1) { bQ++; captureFish(t, bh.bet, "player", bh.playerIdx, true); } } else captureFish(t, bh.bet, "player", bh.playerIdx, true); });
      }
    }

    for (let i = fishes.length - 1; i >= 0; i--) {
      const f = fishes[i]; f.age += dt;
      if (f.hitFlash > 0) f.hitFlash = Math.max(0, f.hitFlash - dt);
      if (!f.frozen || f.fleeing) {
        if (f.fleeBoostTimer > 0) f.fleeBoostTimer = Math.max(0, f.fleeBoostTimer - dt);
        if (f.dashActive > 0) f.dashActive = Math.max(0, f.dashActive - dt);
        else if (f.spec.dashy && !f.fleeing) { f.dashTimer -= dt; if (f.dashTimer <= 0) { f.dashActive = 0.9; f.dashTimer = 3.2 + Math.random() * 3.5; } }
        const sm = f.fleeBoostTimer > 0 ? 1.9 : f.dashActive > 0 ? 1.8 : 1.0;
        f.phase += dt * (f.spec.category === "small" ? 5.6 : 3.4) * (sm > 1 ? 1.35 : 1);
        if (!f.fleeing) {
          if (Math.hypot(f.tx - f.x, f.ty - f.y) < 85) {
            if (f.roamTurnsLeft > 0) { f.roamTurnsLeft--; const nw = pickWaypoint(); f.tx = nw.x; f.ty = nw.y; }
            else { const ex = pickExitPoint(f.x, f.y); f.tx = ex.x; f.ty = ex.y; f.fleeing = true; }
          }
          const dAng = Math.atan2(f.ty - f.y, f.tx - f.x), cAng = Math.atan2(f.vy, f.vx);
          let diff = dAng - cAng;
          while (diff > Math.PI) diff -= TWO_PI; while (diff < -Math.PI) diff += TWO_PI;
          const nAng = cAng + Math.max(-f.turnRate * dt, Math.min(f.turnRate * dt, diff));
          const spd = f.baseSpeed * sm;
          f.vx = Math.cos(nAng) * spd; f.vy = Math.sin(nAng) * spd + Math.cos(f.age * f.swerveFreq) * f.swerveAmp * 0.45;
        }
        f.x += f.vx * dt; f.y += f.vy * dt;
      }
      const margin = f.spec.drawW + 210;
      if (f.x < -margin || f.x > W + margin || f.y < -230 || f.y > H + 230) {
        players.forEach((pl) => { if (pl.lockedFishId === f.id) pl.lockedFishId = null; });
        fishById.delete(f.id);
        fishes.splice(i, 1);
      }
    }

    for (let li = laserBeams.length - 1; li >= 0; li--) {
      const lb = laserBeams[li], ownerP = players[lb.playerIdx];
      if (lb.chargePhase) {
        lb.chargeAge += dt;
        if (lb.chargeAge >= lb.chargeDur) { lb.chargePhase = false; if (!isUltra) { shakeMag = lb.tierObj.shake; screenFlashAlpha = 0.72; } }
        continue;
      }
      lb.age += dt;
      if (lb.tierObj.sweepable) {
        const targetAng = clampAngleForSeat(Math.atan2(ownerP.pointerY - lb.oy, ownerP.pointerX - lb.ox), lb.isTop);
        lb.angle += (targetAng - lb.angle) * Math.min(1, dt * (lb.tierObj.tier === 6 ? 7.5 : 3.2));
        ownerP.angle = lb.angle;
        lb.segments = buildLaserSegments(lb.ox, lb.oy, lb.angle, lb.tierObj.bounces);
      }
      if (lb.tierObj.lightning && !isUltra) {
        lb.lightningTick -= dt;
        if (lb.lightningTick <= 0 && fishes.length > 0) {
          lb.lightningTick = lb.tierObj.tier === 6 ? 0.14 : 0.28;
          const victim = fishes[Math.floor(Math.random() * fishes.length)];
          lightningArcs.push({ pts: makeLightningPts(lb.ox, lb.oy, victim.x, victim.y), life: 0, maxLife: 0.22 });
        }
      }
      const beamHitR = lb.tierObj.width * 0.56;
      for (let i = fishes.length - 1; i >= 0; i--) {
        const f = fishes[i];
        let hit = false;
        for (let s = 0; s < lb.segments.length; s++) {
          const sg = lb.segments[s];
          if (pointToSegmentDist(f.x, f.y, sg.x1, sg.y1, sg.x2, sg.y2) <= f.spec.radius + beamHitR) { hit = true; break; }
        }
        if (!hit) continue;
        if (lb.hitCooldowns[f.id] === undefined) lb.hitCooldowns[f.id] = 0;
        lb.hitCooldowns[f.id] -= dt;
        let ticks = 0;
        while (lb.hitCooldowns[f.id] <= 0 && ticks < 2) {
          ticks++;
          lb.hitCooldowns[f.id] += FH.LASER_HIT_INTERVAL;
          f.hitFlash = 0.18;
          const prob = FH.calcLaserHitProb(f.spec);
          if (Math.random() < prob) { captureFish(f, getPlayerBet(lb.playerIdx), "player", lb.playerIdx, true, prob); break; }
          else if (lb.playerIdx === mySeatIdx && shouldShowProbPopup(f.spec) && Math.random() < 0.35) {
            addFloatingText(f.x + (Math.random() - 0.5) * 26, f.y - f.spec.radius * 0.4, formatProb(prob), getProbColor(prob), 17, 0.55);
          }
        }
      }
      if (lb.age >= lb.duration) { laserBeams.splice(li, 1); syncHud(); }
    }

    // 人間砲台更新
    for (let i = 0; i < 4; i++) {
      if (!isSeatActive(i)) continue;
      if (isHost() && i > 0) continue; // オンラインのゲスト発射は受信トリガー
      const p = players[i], ps = getPlayerState(i);
      const hasBeam = laserBeams.some((lb) => lb.playerIdx === i);
      if (p.keyLeft || p.keyRight) {
        const dir = p.isTop ? -1 : 1;
        p.angle = clampAngleForSeat(p.angle + ((p.keyRight ? 1 : 0) - (p.keyLeft ? 1 : 0)) * dir * 2.4 * dt, p.isTop);
        p.pointerX = p.x + Math.cos(p.angle) * 420; p.pointerY = p.y + Math.sin(p.angle) * 420;
      } else if (!hasBeam && p.lockOnMode && p.lockedFishId !== null) {
        p.angle = getTargetAngleForPlayer(i);
      }
      p.fireCooldown = Math.max(0, p.fireCooldown - dt);
      if (!pausedModal && !p.laserArmed && !hasBeam && (p.pointerDown || p.keyShoot || ps.autoFire) && p.fireCooldown <= 0) {
        firePlayerBullet(i);
        p.fireCooldown = feverTimer > 0 ? 0.13 : 0.165;
      }
    }

    // CPU砲台（ローカル1P時 or 空きあり）
    const activeHumans = isOnline() ? FH.Network.getConnectedCount() : getLocalPlayerCount();
    const cpuCount = activeHumans === 1 ? save.settings.cpuCount : Math.min(4 - activeHumans, save.settings.cpuCount);
    for (let i = 0; i < cpuCount; i++) {
      const ct = cpuTurrets[i]; if (!ct) continue;
      ct.fireTimer -= dt;
      if (ct.fireTimer <= 0 && fishes.length > 0 && bullets.filter((b) => b.owner === "cpu").length < ql.maxBulletsCpu) {
        ct.fireTimer = 0.95 + Math.random() * 0.9;
        const target = fishes[Math.floor(Math.random() * fishes.length)];
        const ang = Math.atan2(target.y - ct.y, target.x - ct.x);
        ct.angle = ang; ct.recoil = 7; ct.flash = 0.8;
        const bx = ct.x + Math.cos(ang) * 38, by = ct.y + Math.sin(ang) * 38, vx = Math.cos(ang) * 760, vy = Math.sin(ang) * 760;
        bullets.push({ owner: "cpu", playerIdx: -1, color: "#8ec8e8", netKey: "netCyan", bet: 1, x: bx, y: by, vx, vy, bounces: 0, lockTargetId: null });
        if (isHost()) FH.Network.broadcast({ t: "shot", o: "cpu", p: -1, x: bx, y: by, vx, vy, b: 1, c: "#8ec8e8", nk: "netCyan", lk: null });
      }
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i]; b.x += b.vx * dt; b.y += b.vy * dt;
      let bounced = false;
      if (b.x < 10) { b.x = 10; b.vx = Math.abs(b.vx); bounced = true; } else if (b.x > W - 10) { b.x = W - 10; b.vx = -Math.abs(b.vx); bounced = true; }
      if (b.y < 10) { b.y = 10; b.vy = Math.abs(b.vy); bounced = true; } else if (b.y > H - 10) { b.y = H - 10; b.vy = -Math.abs(b.vy); bounced = true; }
      if (bounced) b.bounces++;
      if (b.bounces > FH.LIMITS.maxBulletBounces) { bullets.splice(i, 1); continue; }

      let hitFish = null;
      const lockAlive = b.lockTargetId ? fishById.get(b.lockTargetId) : null;
      if (b.lockTargetId && lockAlive) { if (Math.hypot(lockAlive.x - b.x, lockAlive.y - b.y) <= lockAlive.spec.radius + 11) hitFish = lockAlive; }
      else { for (let j = fishes.length - 1; j >= 0; j--) { const f = fishes[j]; if (Math.hypot(f.x - b.x, f.y - b.y) <= f.spec.radius + 10) { hitFish = f; break; } } }
      if (hitFish) { bullets.splice(i, 1); resolveNetImpact(b.x, b.y, b.bet, b.owner, b.playerIdx, b.netKey, hitFish); }
    }

    for (let i = nets.length - 1; i >= 0; i--) { nets[i].age += dt; if (nets[i].age >= nets[i].life) nets.splice(i, 1); }
    for (let i = lightningArcs.length - 1; i >= 0; i--) { lightningArcs[i].life += dt; if (lightningArcs[i].life >= lightningArcs[i].maxLife) lightningArcs.splice(i, 1); }
    for (let i = shockwaves.length - 1; i >= 0; i--) { const s = shockwaves[i]; s.life += dt; s.r = s.maxR * (s.life / s.maxLife); if (s.life >= s.maxLife) shockwaves.splice(i, 1); }

    updateCoinsAndTexts(dt);

    // ホスト12Hzスナップショット送信
    if (isHost()) {
      snapshotAccum += dt;
      if (snapshotAccum >= (FH.ONLINE_CONFIG.snapshotIntervalSec || 0.085)) {
        snapshotAccum = 0;
        FH.Network.broadcast(buildSnapshotPayload());
      }
    }

    if (worldTime - lastHudSync > 0.16) {
      lastHudSync = worldTime;
      syncHudLight();
      FH.Storage.flush(false);
    }
  }

  function updateCoinsAndTexts(dt) {
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i]; c.age += dt; c.spin += dt * 16;
      if (c.phase === "burst") { c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 480 * dt; if (c.age >= 0.38) c.phase = "collect"; }
      else { const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy); if (d < 34 || c.age > 1.8) { coins.splice(i, 1); continue; } c.x += (dx / d) * 1040 * dt; c.y += (dy / d) * 1040 * dt; }
    }
    for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; if (p.life <= 0) particles.splice(i, 1); }
    for (let i = floatingTexts.length - 1; i >= 0; i--) { const t = floatingTexts[i]; t.age += dt; t.y -= 42 * dt; if (t.age >= t.life) floatingTexts.splice(i, 1); }
  }

  // =========================================================================
  // 描画ループ
  // =========================================================================
  function render() {
    const quality = save.settings.quality, isUltra = quality === "ultra";
    ctx.save();
    if (!isUltra && shakeMag > 0.2) ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);

    FH.Renderer.drawStageBackground(ctx, W, H, getCurrentStage(), prevStage, transitionTimer / FH.STAGE_TRANSITION_SEC, worldTime, quality, bgFishList, ambientBubbles, feverTimer > 0);
    if (freezeTimer > 0) { ctx.fillStyle = "rgba(120,232,255,0.13)"; ctx.fillRect(0, 0, W, H); }

    blackholes.forEach((bh) => {
      const p = bh.age / bh.dur;
      ctx.save(); ctx.translate(bh.x, bh.y); ctx.rotate(worldTime * 8);
      const rg = ctx.createRadialGradient(0, 0, 8, 0, 0, bh.r * (0.85 - p * 0.45));
      rg.addColorStop(0, "rgba(5,0,18,0.95)"); rg.addColorStop(0.45, "rgba(155,60,255,0.45)"); rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, bh.r, 0, TWO_PI); ctx.fill(); ctx.restore();
    });

    for (let i = 0; i < fishes.length; i++) FH.Renderer.drawFish(ctx, fishes[i], quality, worldTime);

    const ownIdx = getOwnIdx(), showOwnPreview = started && (isOnline() || getLocalPlayerCount() === 1) && !FH.Roulette.hasActiveOverlay() && !pausedModal && save.settings.probDisplay !== "off";
    if (showOwnPreview) {
      const me = players[ownIdx];
      let target = (me.lockOnMode && me.lockedFishId !== null) ? fishById.get(me.lockedFishId) : null;
      if (!target && !me.laserArmed) {
        let bestD = 9999; for (let i = 0; i < fishes.length; i++) { const f = fishes[i], d = Math.hypot(f.x - me.pointerX, f.y - me.pointerY); if (d <= f.spec.radius + 20 && d < bestD) { target = f; bestD = d; } }
      }
      if (target) {
        const prob = FH.calcCaptureProb(target.spec, getPlayerBet(ownIdx), getModeObj(), 1);
        if (me.lockOnMode && me.lockedFishId === target.id) {
          ctx.save(); ctx.translate(target.x, target.y); ctx.rotate(worldTime * 2.2);
          ctx.strokeStyle = me.color; ctx.lineWidth = 3.5; ctx.setLineDash([14, 9]);
          ctx.beginPath(); ctx.arc(0, 0, target.spec.radius + 14, 0, TWO_PI); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
        }
        const label = "単体確率 " + formatProb(prob);
        ctx.save(); ctx.font = "900 17px sans-serif"; ctx.textAlign = "center";
        const tw = ctx.measureText(label).width + 18, bx = target.x, by = target.y - target.spec.radius - 24;
        ctx.fillStyle = "rgba(4,16,32,0.86)"; ctx.beginPath(); ctx.roundRect(bx - tw / 2, by - 14, tw, 28, 9); ctx.fill();
        ctx.strokeStyle = getProbColor(prob); ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = getProbColor(prob); ctx.fillText(label, bx, by + 6); ctx.restore();
      }
    }

    for (let i = 0; i < nets.length; i++) FH.Renderer.drawNet(ctx, nets[i]);
    for (let i = 0; i < bullets.length; i++) FH.Renderer.drawBullet(ctx, bullets[i]);
    for (let i = 0; i < laserBeams.length; i++) FH.Renderer.drawLaserBeam(ctx, laserBeams[i], worldTime, quality);

    shockwaves.forEach((s) => { const a = 1 - s.life / s.maxLife; ctx.save(); ctx.strokeStyle = (s.color || "rgba(255,165,70,") + a.toFixed(3) + ")"; ctx.lineWidth = 10 * a + 2; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TWO_PI); ctx.stroke(); ctx.restore(); });
    lightningArcs.forEach((arc) => { const a = 1 - arc.life / arc.maxLife; ctx.save(); ctx.strokeStyle = "rgba(130,248,255," + a.toFixed(3) + ")"; ctx.lineWidth = 6; if (!isUltra) { ctx.shadowColor = "#42e8ff"; ctx.shadowBlur = 12; } ctx.beginPath(); arc.pts.forEach((pt, idx) => { if (idx === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]); }); ctx.stroke(); ctx.restore(); });
    for (let i = 0; i < particles.length; i++) { const p = particles[i]; ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TWO_PI); ctx.fill(); ctx.restore(); }
    if (!isUltra) for (let i = 0; i < confettiFX.length; i++) { const c = confettiFX[i]; ctx.save(); ctx.globalAlpha = Math.max(0, c.life); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.color; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore(); }
    for (let i = 0; i < coins.length; i++) FH.Renderer.drawCoin(ctx, coins[i]);
    for (let i = 0; i < floatingTexts.length; i++) {
      const t = floatingTexts[i]; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t.age / t.life); ctx.textAlign = "center";
      ctx.font = "900 " + t.size + "px sans-serif";
      if (!isUltra) { ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,0.8)"; ctx.strokeText(t.text, t.x, t.y); }
      ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); ctx.restore();
    }

    const activeHumans = isOnline() ? FH.Network.getConnectedCount() : getLocalPlayerCount();
    const cpuCount = activeHumans === 1 ? save.settings.cpuCount : Math.min(4 - activeHumans, save.settings.cpuCount);
    if (!isOnline()) for (let i = 0; i < cpuCount; i++) if (cpuTurrets[i]) FH.Renderer.drawTurret(ctx, cpuTurrets[i], 1, false);
    for (let i = 0; i < 4; i++) if (isSeatActive(i)) FH.Renderer.drawTurret(ctx, players[i], getPlayerBet(i), true);

    if (!isUltra && curtainBubbles.length > 0) {
      const bub = FH.Renderer.caches.bubble;
      for (let i = 0; i < curtainBubbles.length; i++) { const cb = curtainBubbles[i]; ctx.save(); ctx.globalAlpha = cb.alpha; ctx.drawImage(bub, cb.x - cb.r, cb.y - cb.r, cb.r * 2, cb.r * 2); ctx.restore(); }
    }
    if (multiCatchBadge) {
      const p = multiCatchBadge.timer / multiCatchBadge.dur, a = p > 0.78 ? (1 - p) / 0.22 : Math.min(1, p * 6);
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(W / 2, H * 0.34); ctx.textAlign = "center";
      ctx.font = "900 38px sans-serif"; ctx.lineWidth = 6; ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.strokeText(multiCatchBadge.text, 0, -14); ctx.fillStyle = multiCatchBadge.color || "#7ff5ff"; ctx.fillText(multiCatchBadge.text, 0, -14);
      ctx.font = "900 54px sans-serif"; ctx.strokeText(multiCatchBadge.sub, 0, 42); ctx.fillStyle = "#fff176"; ctx.fillText(multiCatchBadge.sub, 0, 42); ctx.restore();
    }
    if (bigWinBadge) {
      const p = bigWinBadge.timer / bigWinBadge.dur, a = p > 0.8 ? (1 - p) / 0.2 : Math.min(1, p * 5);
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(W / 2, H / 2 - 48); ctx.textAlign = "center";
      ctx.font = "900 42px sans-serif"; ctx.lineWidth = 6; ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.strokeText(bigWinBadge.text, 0, -12); ctx.fillStyle = bigWinBadge.color || "#ffe875"; ctx.fillText(bigWinBadge.text, 0, -12);
      ctx.font = "900 52px sans-serif"; ctx.strokeText(bigWinBadge.sub, 0, 44); ctx.fillStyle = "#fff"; ctx.fillText(bigWinBadge.sub, 0, 44); ctx.restore();
    }
    if (stageBanner) {
      const p = stageBanner.timer / stageBanner.dur, a = p < 0.15 ? p / 0.15 : p > 0.8 ? (1 - p) / 0.2 : 1;
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = "rgba(2,14,30,0.74)"; ctx.fillRect(0, H / 2 - 84, W, 168);
      ctx.fillStyle = "rgba(110,232,255,0.72)"; ctx.fillRect(0, H / 2 - 84, W, 4); ctx.fillRect(0, H / 2 + 80, W, 4);
      ctx.textAlign = "center"; ctx.font = "900 30px sans-serif"; ctx.fillStyle = "#7cf2ff"; ctx.fillText(stageBanner.title, W / 2, H / 2 - 22);
      ctx.font = "900 58px sans-serif"; ctx.fillStyle = "#ffe680"; ctx.fillText(stageBanner.sub, W / 2, H / 2 + 42); ctx.restore();
    }
    if (alertBanner) {
      const p = alertBanner.timer / alertBanner.dur, a = p < 0.15 ? p / 0.15 : p > 0.8 ? (1 - p) / 0.2 : 1;
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = "rgba(140,22,34,0.82)"; ctx.fillRect(W / 2 - 390, 126, 780, 56);
      ctx.strokeStyle = "#ffd666"; ctx.lineWidth = 3; ctx.strokeRect(W / 2 - 390, 126, 780, 56);
      ctx.textAlign = "center"; ctx.font = "900 28px sans-serif"; ctx.fillStyle = "#fff3c2"; ctx.fillText(alertBanner.text, W / 2, 164); ctx.restore();
    }
    if (!isUltra && screenFlashAlpha > 0.01) { ctx.fillStyle = "rgba(255,255,235," + screenFlashAlpha.toFixed(3) + ")"; ctx.fillRect(0, 0, W, H); }
    if (FH.Roulette.hasActiveOverlay()) FH.Roulette.render(ctx, W, H, quality);
    ctx.restore();
  }

  function loop(nowMs) {
    if (!lastFrameMs) lastFrameMs = nowMs;
    const dt = Math.min(0.05, Math.max(0, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;
    update(dt); render();
    global.requestAnimationFrame(loop);
  }

  // =========================================================================
  // UI同期・設定・図鑑
  // =========================================================================
  function syncMedalHud() {
    const own = getPlayerState(getOwnIdx());
    el.medalValue.textContent = own.medals.toLocaleString();
    el.refillBtn.classList.toggle("hidden", own.medals >= FH.REFILL_THRESHOLD);

    if (isOnline()) {
      let best = -1;
      for (let i = 0; i < 4; i++) if (isSeatActive(i)) best = Math.max(best, onlinePlayersState[i].medals);
      el.onlineMemberStrip.innerHTML = "";
      for (let i = 0; i < 4; i++) {
        if (!isSeatActive(i)) continue;
        const st = onlinePlayersState[i];
        const pill = document.createElement("span");
        pill.className = "on-mem-pill" + (i === mySeatIdx ? " self" : "");
        pill.style.setProperty("--mc", FH.PLAYER_THEMES[i].color);
        pill.textContent = (st.medals === best && best > 0 ? "👑" : "") + st.name + ":" + st.medals.toLocaleString();
        el.onlineMemberStrip.appendChild(pill);
      }
      el.onlinePingChip.textContent = isHost() ? "HOST" : (FH.Network.pingMs ? FH.Network.pingMs + "ms" : "接続中");
    } else if (getLocalPlayerCount() >= 2 && podRefs.length === getLocalPlayerCount()) {
      let bestMed = -1;
      for (let i = 0; i < podRefs.length; i++) bestMed = Math.max(bestMed, getPlayerState(i).medals);
      for (let i = 0; i < podRefs.length; i++) {
        const ps = getPlayerState(i), ref = podRefs[i];
        ref.medal.textContent = ps.medals.toLocaleString();
        ref.crown.classList.toggle("hidden", !(ps.medals === bestMed && bestMed > 0));
        ref.refillBtn.classList.toggle("hidden", ps.medals >= FH.REFILL_THRESHOLD);
      }
    }
  }

  function syncHudLight() {
    const stage = getCurrentStage(), mode = getModeObj();
    const phase = FH.getPhaseParams(stageElapsed, save.settings.quality, mode).phase;
    el.stageNameText.textContent = stage.name;
    el.modePill.textContent = mode.shortLabel;
    el.modePill.className = "mode-pill " + mode.cssClass;
    el.phasePill.textContent = phase.label;
    el.phasePill.className = "phase-pill " + phase.cssClass;
    el.stageProgressBar.style.width = Math.min(100, (stageElapsed / FH.STAGE_DURATION_SEC) * 100).toFixed(1) + "%";

    const ownIdx = getOwnIdx(), ch = Math.floor(getPlayerState(ownIdx).laserCharge || 0);
    const tierObj = FH.getLaserTier(ch);
    el.laserBarFill.style.width = Math.max(ch > 0 ? 4 : 0, ch < 100 ? ch : Math.min(100, (ch / FH.LASER_MAX_CHARGE) * 100)).toFixed(1) + "%";
    el.laserPctText.textContent = ch.toLocaleString() + "%";
    el.laserBtn.disabled = ch < FH.LASER_MIN_FIRE;
    el.laserBtn.className = "laser-btn" + (tierObj ? " tier-" + tierObj.tier : "") + (players[ownIdx].laserArmed ? " armed" : "");
    el.laserTierTag.textContent = tierObj ? tierObj.name : "チャージ中";
    el.laserHintText.textContent = ch >= 100 ? FH.calcLaserDuration(getPlayerLaserSpend(ownIdx)).toFixed(1) + "s" : "100%で発射";
    el.laserModeText.textContent = save.settings.laserMode === "single" ? "100%" : "全消費";
    el.laserModeBtn.classList.toggle("mode-single", save.settings.laserMode === "single");
    el.laserReadyChip.classList.toggle("hidden", !players.some((p, i) => isSeatActive(i) && p.laserArmed));

    if (!isOnline() && getLocalPlayerCount() >= 2 && podRefs.length === getLocalPlayerCount()) {
      for (let i = 0; i < podRefs.length; i++) {
        const ps = getPlayerState(i), p = players[i], ref = podRefs[i];
        const lch = Math.floor(ps.laserCharge || 0);
        ref.betInfo.textContent = "B" + (FH.BET_STEPS[ps.betIndex] || 5);
        ref.autoBtn.classList.toggle("active", !!ps.autoFire);
        ref.laserBtn.textContent = "⚡" + (lch >= 1000 ? (lch / 1000).toFixed(1) + "k%" : lch + "%");
        ref.laserBtn.classList.toggle("laser-ready", lch >= FH.LASER_MIN_FIRE);
        ref.laserBtn.classList.toggle("laser-armed", p.laserArmed);
      }
    }

    if (feverTimer > 0) { el.feverChip.classList.remove("hidden"); el.feverTimerText.textContent = feverTimer.toFixed(1) + "s"; } else el.feverChip.classList.add("hidden");
    if (comboCount >= 2) { el.comboChip.classList.remove("hidden"); el.comboCountText.textContent = String(comboCount); } else el.comboChip.classList.add("hidden");
    if (freezeTimer > 0) { el.freezeChip.classList.remove("hidden"); el.freezeTimerText.textContent = freezeTimer.toFixed(1) + "s"; } else el.freezeChip.classList.add("hidden");
  }

  function syncHud() {
    syncMedalHud();
    const ownIdx = getOwnIdx(), ownState = getPlayerState(ownIdx), bet = getPlayerBet(ownIdx);
    el.betValue.textContent = bet;
    el.netSizeText.textContent = "網" + FH.getNetRadius(bet);
    el.autoFireBtn.classList.toggle("active", !!ownState.autoFire);
    el.autoFireState.textContent = ownState.autoFire ? "ON" : "OFF";
    el.lockOnBtn.classList.toggle("active-lock", players[ownIdx].lockOnMode);
    el.lockOnState.textContent = players[ownIdx].lockOnMode ? "ON" : "OFF";
    el.dexCount.textContent = FH.Storage.getDiscoveredCount() + "/" + FH.FISH_SPECS.length;
    el.muteQuickBtnSolo.textContent = save.settings.muted ? "🔇 消音" : "🔊 音ON";
    el.muteQuickBtn.textContent = save.settings.muted ? "🔇" : "🔊";
    syncHudLight();
  }

  function syncSettingsUI() {
    const pc = getLocalPlayerCount(), guest = isGuest(), online = isOnline();
    el.titlePlayerGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", Number(b.dataset.players) === pc));
    el.playerCountGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", Number(b.dataset.players) === pc));
    el.flipTopGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", (b.dataset.flip === "true") === !!save.settings.flipTopPlayers));
    const rtpKey = guest ? guestRtpMode : save.settings.rtpMode;
    const rlVal = guest ? guestRouletteEnabled : !!save.settings.rouletteEnabled;
    el.rtpGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.rtp === rtpKey));
    el.rouletteGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", (b.dataset.roulette === "true") === rlVal));
    el.qualityGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.quality === save.settings.quality));
    el.probGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.prob === save.settings.probDisplay));
    el.cpuGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", Number(b.dataset.cpu) === save.settings.cpuCount));
    el.soundGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", (b.dataset.muted === "true") === save.settings.muted));

    el.settingsOnlineSub.textContent = online ? ("オンライン接続中: 部屋 " + FH.Network.roomCode + (isHost() ? "（ホスト）" : "（ゲスト）")) : "現在はオフライン（ローカル）";
    el.openOnlineBtn.textContent = online ? "退出してタイトルへ" : "オンライン部屋を開く";
    el.guestRuleNotice.classList.toggle("hidden", !guest);
    el.localPlayerCountRow.classList.toggle("disabled-row", online);
    el.flipTopRow.classList.toggle("disabled-row", online);
    el.rtpSettingRow.classList.toggle("disabled-row", guest);
    el.rouletteSettingRow.classList.toggle("disabled-row", guest);
    el.cpuSettingRow.classList.toggle("disabled-row", online);
    el.nextStageRow.classList.toggle("disabled-row", guest);

    el.statBestWin.textContent = save.bestSingleWin.toLocaleString();
    el.statTotalCaught.textContent = save.totalCaught.toLocaleString();
    el.statMaxCombo.textContent = String(save.maxCombo || 0);
    el.statVisitedStages.textContent = save.visitedStages.length + " / " + FH.STAGES.length;
    el.statDexProgress.textContent = FH.Storage.getDiscoveredCount() + " / " + FH.FISH_SPECS.length;
    el.statLaserCharge.textContent = Math.floor(getPlayerState(getOwnIdx()).laserCharge || 0).toLocaleString() + "%";
  }

  function renderDex() {
    el.dexSummaryText.textContent = "発見 " + FH.Storage.getDiscoveredCount() + " / " + FH.FISH_SPECS.length + " ・ 総捕獲 " + save.totalCaught.toLocaleString();
    el.dexGrid.innerHTML = "";
    FH.FISH_SPECS.filter((s) => activeDexCat === "all" || s.category === activeDexCat).forEach((spec) => {
      const entry = save.dex[spec.id] || { discovered: false, caught: 0, bestRouletteMult: 0 };
      const card = document.createElement("div");
      card.className = "dex-card" + (spec.category === "boss" ? " boss-card" : spec.category === "special" ? " special-card" : "") + (entry.discovered ? "" : " undiscovered");
      const thumbUrl = FH.Renderer.getThumbnailDataURL(spec.id);
      const bestLine = spec.category === "boss" ? "最高ﾙｰﾚｯﾄ: <strong>" + (entry.bestRouletteMult ? "+" + entry.bestRouletteMult : "-") + "</strong><br/>" : "";
      const nameTxt = entry.discovered ? spec.name : "？？？";
      card.innerHTML = '<div class="dex-thumb-wrap"><img class="dex-thumb" src="' + thumbUrl + '" alt="' + nameTxt + '" /></div>' +
        '<div class="dex-name-row"><span class="dex-name">' + nameTxt + '</span><span class="dex-mult">' + spec.multLabel + '</span></div>' +
        '<div class="dex-meta">捕獲: <strong>' + entry.caught + '</strong> 回<br/>' + bestLine + '主な海域: ' + spec.favoredStages.join("・") + '</div>';
      el.dexGrid.appendChild(card);
    });
  }

  function changePlayerBet(pIdx, delta) {
    const ps = getPlayerState(pIdx), next = Math.max(0, Math.min(FH.BET_STEPS.length - 1, ps.betIndex + delta));
    if (next !== ps.betIndex) {
      ps.betIndex = next;
      if (isGuest() && pIdx === mySeatIdx) FH.Network.sendToHost({ t: "bet", betIndex: next });
      else if (!isOnline()) { FH.Storage.markDirty(); FH.Storage.flush(true); }
      syncHud();
    }
  }
  function cyclePlayerBet(pIdx) { const ps = getPlayerState(pIdx); ps.betIndex = (ps.betIndex + 1) % FH.BET_STEPS.length; if (!isOnline()) FH.Storage.markDirty(); syncHud(); }
  function grantRefillForPlayer(pIdx) {
    if (isGuest() && pIdx === mySeatIdx) { FH.Network.sendToHost({ t: "refill" }); return; }
    getPlayerState(pIdx).medals += FH.REFILL_AMOUNT;
    if (!isOnline()) { FH.Storage.markDirty(); FH.Storage.flush(true); }
    addFloatingText(players[pIdx].x, players[pIdx].y + (players[pIdx].isTop ? 90 : -90), players[pIdx].label + " +" + FH.REFILL_AMOUNT + " 補充!", "#7effbe", 26);
    if (FH.Audio) FH.Audio.playCoin(true, 4);
    syncHud();
  }
  function togglePlayerLaserArmed(pIdx) {
    const ps = getPlayerState(pIdx), p = players[pIdx];
    const hasBeam = laserBeams.some((lb) => lb.playerIdx === pIdx);
    if (ps.laserCharge >= FH.LASER_MIN_FIRE && !FH.Roulette.hasActiveOverlay() && !hasBeam) { p.laserArmed = !p.laserArmed; syncHudLight(); }
  }
  function setLocalPlayerCount(pc) {
    save.settings.playerCount = pc; if (pc >= 2) save.settings.cpuCount = 0;
    activePointers.clear(); players.forEach((p) => { p.pointerDown = false; p.keyShoot = false; p.laserArmed = false; });
    applySeatLayout(); FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); syncHud();
  }
  function toggleMute() {
    save.settings.muted = !save.settings.muted; FH.Audio.setMuted(save.settings.muted);
    FH.Storage.markDirty(); FH.Storage.flush(true); syncHud(); syncSettingsUI();
  }

  function bindEvents() {
    global.addEventListener("resize", resizeCanvas);

    // タイトルタブ
    el.titleModeTabs.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-playmode]"); if (!b) return;
      switchTitleTab(b.dataset.playmode);
    });
    el.titlePlayerGroup.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-players]"); if (b) setLocalPlayerCount(Number(b.dataset.players));
    });

    // ニックネーム保存
    el.onlineNickInput.addEventListener("input", () => {
      save.settings.nickname = FH.Storage.sanitizeNickname(el.onlineNickInput.value);
      FH.Storage.markDirty();
    });

    // オンライン部屋作成・参加・コピー・開始・退出
    el.hostCreateBtn.addEventListener("click", async () => {
      FH.Audio.unlock(getCurrentStage().ambientType);
      const nick = FH.Storage.sanitizeNickname(el.onlineNickInput.value) || "ホスト";
      save.settings.nickname = nick; FH.Storage.markDirty(); FH.Storage.flush(true);
      el.hostCreateBtn.disabled = true;
      await FH.Network.hostRoom(nick);
      el.hostCreateBtn.disabled = false;
    });
    el.joinRoomBtn.addEventListener("click", async () => {
      FH.Audio.unlock(getCurrentStage().ambientType);
      const nick = FH.Storage.sanitizeNickname(el.onlineNickInput.value) || "ゲスト";
      save.settings.nickname = nick; FH.Storage.markDirty(); FH.Storage.flush(true);
      el.joinRoomBtn.disabled = true;
      await FH.Network.joinRoom(el.roomCodeInput.value, nick);
      el.joinRoomBtn.disabled = false;
    });
    el.roomCodeInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") el.joinRoomBtn.click();
    });
    el.copyCodeBtn.addEventListener("click", () => copyText(FH.Network.roomCode, "部屋コード " + FH.Network.roomCode + " をコピー!"));
    el.copyInviteBtn.addEventListener("click", () => copyText(FH.Network.getInviteUrl() || FH.Network.roomCode, "招待リンクをコピーしました!"));
    el.onlineRoomChip.addEventListener("click", () => copyText(FH.Network.getInviteUrl() || FH.Network.roomCode, "招待リンクをコピーしました!"));
    el.lobbyLeaveBtn.addEventListener("click", () => leaveOnlineAndResetToSolo("部屋から退出しました"));
    el.onlineLeaveBtn.addEventListener("click", () => leaveOnlineAndResetToSolo("部屋から退出しました"));
    el.openOnlineBtn.addEventListener("click", () => {
      if (isOnline()) { leaveOnlineAndResetToSolo("部屋から退出しました"); }
      else { el.settingsModal.classList.add("hidden"); pausedModal = false; el.titleOverlay.classList.remove("hidden"); switchTitleTab("online"); }
    });
    el.lobbyStartBtn.addEventListener("click", () => {
      if (!isHost()) return;
      FH.Audio.unlock(getCurrentStage().ambientType);
      FH.Audio.setMuted(save.settings.muted);
      el.titleOverlay.classList.add("hidden");
      started = true; stageElapsed = 0; fishes = []; fishById.clear(); bullets = []; nets = []; laserBeams = [];
      stageBanner = { title: "ONLINE START!", sub: getCurrentStage().name, timer: 0, dur: 1.9 };
      if (FH.Audio) FH.Audio.playStageChange();
      spawnOpeningRushBurst(getCurrentStage());
      FH.Network.broadcast({ t: "start", stageIndex });
      broadcastLobby();
    });

    el.startBtn.addEventListener("click", () => {
      FH.Audio.unlock(getCurrentStage().ambientType);
      FH.Audio.setMuted(save.settings.muted);
      el.titleOverlay.classList.add("hidden");
      started = true; stageElapsed = 0;
      stageBanner = { title: getLocalPlayerCount() >= 2 ? getLocalPlayerCount() + "P PARTY START!" : "START!", sub: getCurrentStage().name, timer: 0, dur: 1.9 };
      if (FH.Audio) FH.Audio.playStageChange();
      spawnOpeningRushBurst(getCurrentStage());
      syncHud();
    });

    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault(); if (!started) return;
      FH.Audio.unlock(getCurrentStage().ambientType);
      if (FH.Roulette.hasActiveOverlay()) { FH.Roulette.trySkip(false); return; }
      const pt = toLogicalCoords(e.clientX, e.clientY);
      let pIdx = assignPointerToPlayer(pt.x, pt.y);
      if (!isOnline() && !players[pIdx].laserArmed) {
        const armed = players.slice(0, getLocalPlayerCount()).filter((pl) => pl.laserArmed);
        if (armed.length === 1) pIdx = armed[0].idx;
      }
      const p = players[pIdx];
      p.pointerX = pt.x; p.pointerY = pt.y;
      p.angle = clampAngleForSeat(Math.atan2(pt.y - p.y, pt.x - p.x), p.isTop);
      if (p.laserArmed) { fireLaserBeam(pIdx, pt.x, pt.y); return; }
      if (p.lockOnMode) {
        let best = null, bestD = 9999;
        for (let i = 0; i < fishes.length; i++) { const f = fishes[i], d = Math.hypot(f.x - pt.x, f.y - pt.y); if (d <= f.spec.radius + 24 && d < bestD) { best = f; bestD = d; } }
        if (best) { p.lockedFishId = best.id; addFloatingText(best.x, best.y - best.spec.radius - 10, "LOCK!", p.color, 20); }
      }
      activePointers.set(e.pointerId, pIdx);
      p.pointerDown = true;
      if (!laserBeams.some((lb) => lb.playerIdx === pIdx) && p.fireCooldown <= 0) { firePlayerBullet(pIdx); p.fireCooldown = feverTimer > 0 ? 0.13 : 0.165; }
    });
    canvas.addEventListener("pointermove", (e) => {
      const pt = toLogicalCoords(e.clientX, e.clientY);
      if (activePointers.has(e.pointerId)) {
        const p = players[activePointers.get(e.pointerId)];
        p.pointerX = pt.x; p.pointerY = pt.y;
        p.angle = clampAngleForSeat(Math.atan2(pt.y - p.y, pt.x - p.x), p.isTop);
      } else if (isOnline() || getLocalPlayerCount() === 1) {
        const me = players[getOwnIdx()];
        me.pointerX = pt.x; me.pointerY = pt.y;
        me.angle = clampAngleForSeat(Math.atan2(pt.y - me.y, pt.x - me.x), me.isTop);
      }
    });
    const rel = (e) => {
      if (activePointers.has(e.pointerId)) {
        const pIdx = activePointers.get(e.pointerId); activePointers.delete(e.pointerId);
        let still = false; activePointers.forEach((v) => { if (v === pIdx) still = true; });
        players[pIdx].pointerDown = still;
      } else if (isOnline() || getLocalPlayerCount() === 1) players[getOwnIdx()].pointerDown = false;
    };
    canvas.addEventListener("pointerup", rel); canvas.addEventListener("pointercancel", rel);

    el.betMinusBtn.addEventListener("click", () => changePlayerBet(getOwnIdx(), -1));
    el.betPlusBtn.addEventListener("click", () => changePlayerBet(getOwnIdx(), 1));
    el.refillBtn.addEventListener("click", () => grantRefillForPlayer(getOwnIdx()));
    el.refillInSettingsBtn.addEventListener("click", () => {
      if (isOnline()) grantRefillForPlayer(getOwnIdx());
      else for (let i = 0; i < getLocalPlayerCount(); i++) grantRefillForPlayer(i);
    });
    el.muteQuickBtn.addEventListener("click", toggleMute);
    el.muteQuickBtnSolo.addEventListener("click", toggleMute);
    el.laserBtn.addEventListener("click", () => togglePlayerLaserArmed(getOwnIdx()));
    el.laserModeBtn.addEventListener("click", () => { save.settings.laserMode = save.settings.laserMode === "all" ? "single" : "all"; FH.Storage.markDirty(); FH.Storage.flush(true); syncHudLight(); });
    el.autoFireBtn.addEventListener("click", () => { const ps = getPlayerState(getOwnIdx()); ps.autoFire = !ps.autoFire; if (!isOnline()) FH.Storage.markDirty(); syncHud(); });
    el.lockOnBtn.addEventListener("click", () => { const me = players[getOwnIdx()]; me.lockOnMode = !me.lockOnMode; if (!me.lockOnMode) me.lockedFishId = null; syncHud(); });

    el.settingsBtn.addEventListener("click", () => { pausedModal = true; syncSettingsUI(); el.settingsModal.classList.remove("hidden"); });
    el.closeSettingsBtn.addEventListener("click", () => { pausedModal = false; el.settingsModal.classList.add("hidden"); });
    el.encyclopediaBtn.addEventListener("click", () => { pausedModal = true; renderDex(); el.encyclopediaModal.classList.remove("hidden"); });
    el.closeDexBtn.addEventListener("click", () => { pausedModal = false; el.encyclopediaModal.classList.add("hidden"); });

    el.playerCountGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-players]"); if (b && !isOnline()) setLocalPlayerCount(Number(b.dataset.players)); });
    el.flipTopGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-flip]"); if (!b || isOnline()) return; save.settings.flipTopPlayers = b.dataset.flip === "true"; rebuildPartyPods(); FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); syncHud(); });
    el.rtpGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-rtp]"); if (!b || isGuest()) return; save.settings.rtpMode = b.dataset.rtp; FH.Storage.markDirty(); FH.Storage.flush(true); if (isHost()) broadcastLobby(); syncSettingsUI(); syncHudLight(); });
    el.rouletteGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-roulette]"); if (!b || isGuest()) return; save.settings.rouletteEnabled = b.dataset.roulette === "true"; FH.Storage.markDirty(); FH.Storage.flush(true); if (isHost()) broadcastLobby(); syncSettingsUI(); });
    el.qualityGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-quality]"); if (!b) return; save.settings.quality = b.dataset.quality; resizeCanvas(); FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); syncHudLight(); });
    el.probGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-prob]"); if (!b) return; save.settings.probDisplay = b.dataset.prob; FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); });
    el.cpuGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-cpu]"); if (!b || isOnline()) return; save.settings.cpuCount = Number(b.dataset.cpu); FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); });
    el.soundGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-muted]"); if (!b) return; save.settings.muted = b.dataset.muted === "true"; FH.Audio.setMuted(save.settings.muted); FH.Storage.markDirty(); FH.Storage.flush(true); syncSettingsUI(); syncHud(); });
    el.nextStageNowBtn.addEventListener("click", () => {
      if (isGuest()) return;
      el.settingsModal.classList.add("hidden"); pausedModal = false;
      if (started && !FH.Roulette.isActive()) triggerNextStage(true); else if (started) pendingStageSwitch = true;
    });

    el.resetSaveBtn.addEventListener("click", () => el.confirmResetModal.classList.remove("hidden"));
    el.cancelResetBtn.addEventListener("click", () => el.confirmResetModal.classList.add("hidden"));
    el.confirmResetBtn.addEventListener("click", () => {
      save = FH.Storage.reset(); FH.Audio.setMuted(save.settings.muted);
      comboCount = 0; comboTimer = 0; feverTimer = 0; laserBeams = [];
      players.forEach((p) => { p.laserArmed = false; });
      if (!isOnline()) applySeatLayout();
      resizeCanvas(); el.confirmResetModal.classList.add("hidden"); syncSettingsUI(); syncHud(); renderDex();
    });

    el.dexTabs.addEventListener("click", (e) => {
      const tab = e.target.closest("button[data-cat]"); if (!tab) return;
      activeDexCat = tab.dataset.cat;
      el.dexTabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === tab)); renderDex();
    });

    global.addEventListener("keydown", (e) => {
      // テキスト入力中はゲームショートカットを無効化
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      const own = getOwnIdx(), localParty = !isOnline() && getLocalPlayerCount() >= 2;
      if (e.code === "Space") {
        e.preventDefault();
        if (FH.Roulette.hasActiveOverlay()) { FH.Roulette.trySkip(false); return; }
        players[own].keyShoot = true;
      } else if (e.code === "KeyQ") changePlayerBet(own, -1);
      else if (e.code === "KeyE") changePlayerBet(own, 1);
      else if (e.code === "KeyZ") { if (getPlayerState(own).laserCharge >= FH.LASER_MIN_FIRE) fireLaserBeam(own, players[own].pointerX, players[own].pointerY); }
      else if (!localParty) {
        if (e.code === "ArrowLeft") changePlayerBet(own, -1);
        else if (e.code === "ArrowRight") changePlayerBet(own, 1);
        else if (e.code === "KeyL") { players[own].lockOnMode = !players[own].lockOnMode; if (!players[own].lockOnMode) players[own].lockedFishId = null; syncHud(); }
      } else {
        const pc = getLocalPlayerCount();
        if (pc >= 2) {
          if (e.code === "KeyA") players[1].keyLeft = true; else if (e.code === "KeyD") players[1].keyRight = true;
          else if (e.code === "KeyW") players[1].keyShoot = true; else if (e.code === "KeyS" && !e.repeat) cyclePlayerBet(1);
          else if (e.code === "KeyF" && !e.repeat && getPlayerState(1).laserCharge >= FH.LASER_MIN_FIRE) fireLaserBeam(1, players[1].pointerX, players[1].pointerY);
        }
        if (pc >= 3) {
          if (e.code === "KeyJ") players[2].keyLeft = true; else if (e.code === "KeyL") players[2].keyRight = true;
          else if (e.code === "KeyI") players[2].keyShoot = true; else if (e.code === "KeyK" && !e.repeat) cyclePlayerBet(2);
          else if (e.code === "KeyH" && !e.repeat && getPlayerState(2).laserCharge >= FH.LASER_MIN_FIRE) fireLaserBeam(2, players[2].pointerX, players[2].pointerY);
        }
        if (pc >= 4) {
          if (e.code === "ArrowLeft") players[3].keyLeft = true; else if (e.code === "ArrowRight") players[3].keyRight = true;
          else if (e.code === "ArrowUp") players[3].keyShoot = true; else if (e.code === "ArrowDown" && !e.repeat) cyclePlayerBet(3);
          else if (e.code === "Enter" && !e.repeat && getPlayerState(3).laserCharge >= FH.LASER_MIN_FIRE) fireLaserBeam(3, players[3].pointerX, players[3].pointerY);
        }
      }
    });
    global.addEventListener("keyup", (e) => {
      const own = getOwnIdx();
      if (e.code === "Space") players[own].keyShoot = false;
      else if (e.code === "KeyA") players[1].keyLeft = false; else if (e.code === "KeyD") players[1].keyRight = false; else if (e.code === "KeyW") players[1].keyShoot = false;
      else if (e.code === "KeyJ") players[2].keyLeft = false; else if (e.code === "KeyL") players[2].keyRight = false; else if (e.code === "KeyI") players[2].keyShoot = false;
      else if (e.code === "ArrowLeft") players[3].keyLeft = false; else if (e.code === "ArrowRight") players[3].keyRight = false; else if (e.code === "ArrowUp") players[3].keyShoot = false;
    });

    ["goSushiHudBtn", "goSushiTitleBtn"].forEach((id) => { const a = document.getElementById(id); if (a) a.addEventListener("click", () => { FH.Storage.markDirty(); FH.Storage.flush(true); }); });
    global.addEventListener("beforeunload", () => { FH.Storage.flush(true); FH.Network.disconnect(true); });
  }

  function checkInviteUrlParam() {
    try {
      const params = new URLSearchParams(global.location.search);
      const room = params.get("room");
      if (room) {
        const clean = room.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
        if (clean.length >= 3) {
          el.roomCodeInput.value = clean;
          switchTitleTab("online");
          setOnlineStatus("招待コード「" + clean + "」を入力済み！ニックネームを入れて「参加」を押してね", "ok");
        }
      }
    } catch (_e) {}
  }

  function bootstrap() {
    save = FH.Storage.load();
    FH.Audio.setMuted(save.settings.muted);
    el.onlineNickInput.value = save.settings.nickname || "";
    resizeCanvas();
    FH.Renderer.init();
    if (save.settings.quality !== "ultra") FH.Renderer.getStageBg(FH.STAGES[0]);
    initAmbientLists();
    initNetworkCallbacks();
    applySeatLayout();

    FH.Roulette.init({
      onStart(payload) {
        if (isHost()) FH.Network.broadcast({ t: "rl_start", payload });
      },
      onSkip() {
        if (isHost()) FH.Network.broadcast({ t: "rl_skip" });
      },
      onReward(activeObj) {
        if (isGuest()) return;
        const pIdx = Number.isInteger(activeObj.playerIdx) ? activeObj.playerIdx : 0;
        const gained = awardMedals(pIdx, activeObj.rewardMedals, activeObj.spec.id, activeObj.winnerSector.value, W / 2, H / 2, activeObj.isTop2 ? 48 : 26, false, false);
        if (isHost()) FH.Network.broadcast({ t: "catch", fishId: 0, specId: activeObj.spec.id, pIdx, x: W / 2, y: H / 2, amount: gained, rlMult: activeObj.winnerSector.value, coins: activeObj.isTop2 ? 48 : 26, isBig: true, cb: comboCount });
        if (save.settings.quality !== "ultra") shakeMag = activeObj.isTop2 ? 14 : 8;
        if (activeObj.isTop2) spawnConfetti(W / 2, H / 2 - 20, 72);
      },
      onComplete() {
        if (isHost()) FH.Network.broadcast({ t: "rl_end" });
        syncHud();
      }
    });

    el.titleMedalText.textContent = save.partyPlayers[0].medals.toLocaleString();
    el.titleDexText.textContent = FH.Storage.getDiscoveredCount() + " / " + FH.FISH_SPECS.length;
    syncSettingsUI();
    syncHud();
    bindEvents();
    checkInviteUrlParam();
    global.requestAnimationFrame(loop);
  }

  bootstrap();
})(window);

/* ギョ〜転！ガッポリすし Web — 全36種・動的18ポケット・マルチセット判定・お好み盛・オンライン4人・メダル共有 */
(function (global) {
  "use strict";
  const GS = (global.GS = global.GS || {});

  const wheelCanvas = document.getElementById("wheelCanvas");
  const wheelCtx = wheelCanvas.getContext("2d");
  const fishCanvas = document.getElementById("fishingCanvas");
  const fishCtx = fishCanvas.getContext("2d");

  const el = {
    stageFrame: document.getElementById("stageFrame"),
    backToFishLink: document.getElementById("backToFishLink"),
    ownMedalLabel: document.getElementById("ownMedalLabel"),
    medalValue: document.getElementById("medalValue"),
    refillBtn: document.getElementById("refillBtn"),
    jpPoolValue: document.getElementById("jpPoolValue"),
    stampDots: document.getElementById("stampDots"),
    stampCountText: document.getElementById("stampCountText"),
    modePill: document.getElementById("modePill"),
    boardPatternPill: document.getElementById("boardPatternPill"),
    phasePill: document.getElementById("phasePill"),
    muteQuickBtn: document.getElementById("muteQuickBtn"),
    dexBtn: document.getElementById("dexBtn"),
    helpBtn: document.getElementById("helpBtn"),
    settingsBtn: document.getElementById("settingsBtn"),
    onlineStrip: document.getElementById("onlineStrip"),
    onlineRoomChip: document.getElementById("onlineRoomChip"),
    hudRoomCode: document.getElementById("hudRoomCode"),
    onlineMemberStrip: document.getElementById("onlineMemberStrip"),
    onlinePingChip: document.getElementById("onlinePingChip"),
    onlineLeaveBtn: document.getElementById("onlineLeaveBtn"),
    wheelBanner: document.getElementById("wheelBanner"),
    wheelBannerTitle: document.getElementById("wheelBannerTitle"),
    wheelBannerSub: document.getElementById("wheelBannerSub"),
    oyajiGagBox: document.getElementById("oyajiGagBox"),
    oyajiGagText: document.getElementById("oyajiGagText"),
    ballHistoryBar: document.getElementById("ballHistoryBar"),
    localSeatTabs: document.getElementById("localSeatTabs"),
    betPanel: document.getElementById("betPanel"),
    plateCatTabs: document.getElementById("plateCatTabs"),
    betMultGroup: document.getElementById("betMultGroup"),
    menuGrid: document.getElementById("menuGrid"),
    customBuilder: document.getElementById("customBuilder"),
    cbClearBtn: document.getElementById("cbClearBtn"),
    cbNetaPalette: document.getElementById("cbNetaPalette"),
    cbSlots: document.getElementById("cbSlots"),
    cbTypeLabel: document.getElementById("cbTypeLabel"),
    cbPayLabel: document.getElementById("cbPayLabel"),
    cbAddPlateBtn: document.getElementById("cbAddPlateBtn"),
    autoOrderBtn: document.getElementById("autoOrderBtn"),
    clearOrderBtn: document.getElementById("clearOrderBtn"),
    confirmOrderBtn: document.getElementById("confirmOrderBtn"),
    freeChoicePanel: document.getElementById("freeChoicePanel"),
    fcSubText: document.getElementById("fcSubText"),
    fcNetaGrid: document.getElementById("fcNetaGrid"),
    fcAutoPickBtn: document.getElementById("fcAutoPickBtn"),
    oyajiSpPanel: document.getElementById("oyajiSpPanel"),
    spPocketSummary: document.getElementById("spPocketSummary"),
    spMyStamps: document.getElementById("spMyStamps"),
    spBetNoneBtn: document.getElementById("spBetNoneBtn"),
    spBetPuddingBtn: document.getElementById("spBetPuddingBtn"),
    spBetJpBtn: document.getElementById("spBetJpBtn"),
    spJpBtnVal: document.getElementById("spJpBtnVal"),
    launchExBallBtn: document.getElementById("launchExBallBtn"),
    payoutPanel: document.getElementById("payoutPanel"),
    payoutTotalText: document.getElementById("payoutTotalText"),
    payoutDetails: document.getElementById("payoutDetails"),
    nextRoundBtn: document.getElementById("nextRoundBtn"),
    myPlatesLabel: document.getElementById("myPlatesLabel"),
    fcTicketBadge: document.getElementById("fcTicketBadge"),
    myPlatesList: document.getElementById("myPlatesList"),
    fishingOverlay: document.getElementById("fishingOverlay"),
    fishingModeBadge: document.getElementById("fishingModeBadge"),
    fishingReachTicker: document.getElementById("fishingReachTicker"),
    fishingTimerText: document.getElementById("fishingTimerText"),
    fishingMedalText: document.getElementById("fishingMedalText"),
    fishingHaulText: document.getElementById("fishingHaulText"),
    fishToolSingleBtn: document.getElementById("fishToolSingleBtn"),
    fishToolNetBtn: document.getElementById("fishToolNetBtn"),
    fishingLocalSeatBar: document.getElementById("fishingLocalSeatBar"),
    netToast: document.getElementById("netToast"),
    titleOverlay: document.getElementById("titleOverlay"),
    titleModeTabs: document.getElementById("titleModeTabs"),
    localSetupBox: document.getElementById("localSetupBox"),
    onlineSetupBox: document.getElementById("onlineSetupBox"),
    titlePlayerGroup: document.getElementById("titlePlayerGroup"),
    titleMedalText: document.getElementById("titleMedalText"),
    titleJpText: document.getElementById("titleJpText"),
    titleStampText: document.getElementById("titleStampText"),
    startBtn: document.getElementById("startBtn"),
    onlineNickInput: document.getElementById("onlineNickInput"),
    onlineBringRow: document.getElementById("onlineBringRow"),
    onlineBringGroup: document.getElementById("onlineBringGroup"),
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
    rtpSettingRow: document.getElementById("rtpSettingRow"),
    speedSettingRow: document.getElementById("speedSettingRow"),
    rtpGroup: document.getElementById("rtpGroup"),
    speedGroup: document.getElementById("speedGroup"),
    skipGagGroup: document.getElementById("skipGagGroup"),
    qualityGroup: document.getElementById("qualityGroup"),
    soundGroup: document.getElementById("soundGroup"),
    refillInSettingsBtn: document.getElementById("refillInSettingsBtn"),
    resetSushiBtn: document.getElementById("resetSushiBtn"),
    dexModal: document.getElementById("dexModal"),
    closeDexBtn: document.getElementById("closeDexBtn"),
    statsGrid: document.getElementById("statsGrid"),
    netaDexGrid: document.getElementById("netaDexGrid"),
    gagCountText: document.getElementById("gagCountText"),
    gagDexList: document.getElementById("gagDexList"),
    helpModal: document.getElementById("helpModal"),
    closeHelpBtn: document.getElementById("closeHelpBtn"),
    confirmResetModal: document.getElementById("confirmResetModal"),
    cancelResetBtn: document.getElementById("cancelResetBtn"),
    confirmResetBtn: document.getElementById("confirmResetBtn")
  };

  let save = null;
  let started = false;
  let lastMs = 0;
  let toastTimer = null;
  let bannerTimer = null;
  let gagTimer = null;
  let phaseTimer = null;
  let fishSnapAccum = 0;

  let netMode = "local"; // "local" | "host" | "guest"
  let mySeatIdx = 0;
  let activeLocalSeat = 0;
  let guestRtpMode = "normal";
  let guestSpeedMode = "normal";
  let onlineBringMedals = true;

  let phase = "BET";
  let activeCat = "all";
  let activeBetMult = 1;
  let customDraft = []; // お好み盛で選択中のネタ配列（1〜5貫）
  let fishingTool = "single";
  let fishingLocalSeat = 0;

  // ラウンド状態（動的盤面＋マルチセットカウント）
  let roundBoard = null; // { patternId, patternName, pockets, netaCounts, spCount }
  let roundMenu = [];
  let ballNumber = 0;
  let ballHistory = [];
  let hitNetaCountsGlobal = {}; // { netaId: ボール命中回数 }
  let spTriggered = false;
  let spBoard = null;
  let currentFcSeat = 0;

  function makeSeat(idx) {
    return {
      idx, active: idx === 0, name: GS.PLAYER_THEMES[idx].label,
      medals: GS.INITIAL_MEDALS, stamps: 0, stampProg: 0,
      plates: [], hasFreeChoice: false, fcPickedNeta: null,
      spBet: "none", ready: false,
      fishEarned: 0, fishNetas: [], roundWinTotal: 0, roundLines: []
    };
  }
  const seats = [makeSeat(0), makeSeat(1), makeSeat(2), makeSeat(3)];

  function isOnline() { return netMode === "host" || netMode === "guest"; }
  function isHost() { return netMode === "host"; }
  function isGuest() { return netMode === "guest"; }
  function getFocusSeatIdx() { return isOnline() ? mySeatIdx : activeLocalSeat; }
  function getModeObj() { return GS.RTP_MODES[isGuest() ? guestRtpMode : save.settings.rtpMode] || GS.RTP_MODES.normal; }
  function getSpeedMode() { return isGuest() ? guestSpeedMode : save.settings.speed; }
  function getActiveSeats() { return seats.filter((s) => s.active); }
  function clearPhaseTimer() { if (phaseTimer) { clearTimeout(phaseTimer); phaseTimer = null; } }

  function showToast(msg, ms) {
    el.netToast.textContent = msg; el.netToast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.netToast.classList.add("hidden"), ms || 2800);
  }
  function showWheelBanner(title, sub, ms) {
    el.wheelBannerTitle.textContent = title; el.wheelBannerSub.textContent = sub || "";
    el.wheelBanner.classList.remove("hidden");
    if (bannerTimer) clearTimeout(bannerTimer);
    if (ms !== 0) bannerTimer = setTimeout(() => el.wheelBanner.classList.add("hidden"), ms || 2200);
  }
  function hideWheelBanner() { if (bannerTimer) clearTimeout(bannerTimer); el.wheelBanner.classList.add("hidden"); }
  function showOyajiGag(line, ms) {
    el.oyajiGagText.textContent = line; el.oyajiGagBox.classList.remove("hidden");
    if (gagTimer) clearTimeout(gagTimer);
    gagTimer = setTimeout(() => el.oyajiGagBox.classList.add("hidden"), ms || 2600);
  }

  function copyText(text, okMsg) {
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => fallbackCopy(text, okMsg));
    } else fallbackCopy(text, okMsg);
  }
  function fallbackCopy(text, okMsg) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.focus(); ta.select();
    try { document.execCommand("copy"); showToast(okMsg); } catch (_e) { showToast(text, 4000); }
    ta.remove();
  }

  function loadLocalSeatsFromSave() {
    const pc = save.settings.playerCount || 1;
    for (let i = 0; i < 4; i++) {
      seats[i].active = i < pc; seats[i].name = GS.PLAYER_THEMES[i].label;
      seats[i].medals = save.medals[i]; seats[i].stamps = save.stamps[i]; seats[i].stampProg = save.stampProg[i];
    }
    if (activeLocalSeat >= pc) activeLocalSeat = 0;
  }

  function persistSeatsToSave() {
    if (isOnline()) {
      if (onlineBringMedals) {
        const me = seats[mySeatIdx];
        save.medals[0] = Math.max(0, Math.floor(me.medals));
        save.stamps[0] = Math.max(0, Math.min(GS.STAMP_MAX, Math.floor(me.stamps)));
        save.stampProg[0] = me.stampProg;
        GS.Storage.markDirty();
      }
      GS.Storage.flush(true);
      return;
    }
    const pc = save.settings.playerCount || 1;
    for (let i = 0; i < pc; i++) {
      save.medals[i] = Math.max(0, Math.floor(seats[i].medals));
      save.stamps[i] = Math.max(0, Math.min(GS.STAMP_MAX, Math.floor(seats[i].stamps)));
      save.stampProg[i] = seats[i].stampProg;
    }
    GS.Storage.markDirty(); GS.Storage.flush(true);
  }

  // =========================================================================
  // マルチセット（重複個数ベース）ヒット＆リーチ計算
  // =========================================================================
  function getSeatEffectiveHitCounts(seat) {
    const counts = Object.assign({}, hitNetaCountsGlobal);
    if (seat.fcPickedNeta) counts[seat.fcPickedNeta] = (counts[seat.fcPickedNeta] || 0) + 1;
    for (let i = 0; i < seat.fishNetas.length; i++) {
      const id = seat.fishNetas[i];
      counts[id] = (counts[id] || 0) + 1;
    }
    return counts;
  }

  function getMissingNetasForPlate(plate, hitCounts) {
    const req = GS.countArray(plate.netas);
    const missing = [];
    Object.keys(req).forEach((id) => {
      const need = req[id] - (hitCounts[id] || 0);
      for (let k = 0; k < need; k++) missing.push(id);
    });
    return missing;
  }

  function getReachNetasForSeat(seat) {
    const hits = getSeatEffectiveHitCounts(seat);
    const reach = new Set();
    seat.plates.forEach((pl) => {
      if (pl.won) return;
      const missing = getMissingNetasForPlate(pl, hits);
      if (missing.length === 1 || missing.length === 2) missing.forEach((m) => reach.add(m));
    });
    return Array.from(reach);
  }

  function getOpenPocketCountForNeta(netaId) {
    let c = 0;
    for (let i = 0; i < 18; i++) {
      if (!GS.Wheel.occupied[i] && GS.Wheel.getPocketContent(i) === netaId) c++;
    }
    return c;
  }

  function updateWheelReachHighlights() {
    const focus = seats[getFocusSeatIdx()];
    GS.Wheel.hitNetaCounts = getSeatEffectiveHitCounts(focus);
    GS.Wheel.reachNetaSet = new Set(getReachNetasForSeat(focus));
  }

  function addStampProgress(seat, betAmount) {
    const unit = getModeObj().stampBetUnit || 25;
    seat.stampProg += betAmount;
    let gained = 0;
    while (seat.stampProg >= unit) {
      seat.stampProg -= unit;
      if (seat.stamps < GS.STAMP_MAX) { seat.stamps++; gained++; }
    }
    if (gained > 0 && GS.Audio) GS.Audio.playStamp();
  }

  // =========================================================================
  // ラウンド進行（動的盤面生成 → BET → 1-3球 → FC → 4-5球 → おやじSP → 漁/大漁 → PAYOUT）
  // =========================================================================
  function startNewRound(remoteInit) {
    clearPhaseTimer(); hideWheelBanner();
    el.oyajiGagBox.classList.add("hidden");
    el.fishingOverlay.classList.add("hidden");
    GS.Fishing.stop();

    phase = "BET";
    ballNumber = 0;
    ballHistory = [];
    hitNetaCountsGlobal = {};
    spTriggered = false;
    spBoard = null;
    customDraft = [];
    delete el.confirmOrderBtn.dataset.forceStart;

    const mode = getModeObj();
    if (remoteInit) {
      roundBoard = remoteInit.board;
      roundMenu = remoteInit.menu;
      save.jpPool = remoteInit.jpPool;
    } else {
      roundBoard = GS.generateRoundBoard(mode);
      roundMenu = GS.generateRoundMenu(roundBoard, mode);
    }
    GS.Wheel.resetRound(roundBoard);

    seats.forEach((s) => {
      s.plates = []; s.hasFreeChoice = false; s.fcPickedNeta = null;
      s.spBet = "none"; s.ready = false; s.fishEarned = 0; s.fishNetas = [];
      s.roundWinTotal = 0; s.roundLines = [];
    });

    if (isHost()) {
      GS.Network.broadcast({ t: "round_init", board: roundBoard, menu: roundMenu, jpPool: save.jpPool, seats: serializeSeatsForNet() });
    }
    renderAllUI();
  }

  function _commitPlatePurchaseHost(seatIdx, typeId, title, netas, menuUid, mult) {
    const seat = seats[seatIdx];
    if (!seat || !seat.active) return;
    if (seat.plates.length >= GS.MAX_PLATES_PER_ROUND) {
      if (seatIdx === getFocusSeatIdx()) showToast("1ラウンド最大" + GS.MAX_PLATES_PER_ROUND + "皿までだよ！");
      return;
    }
    // 盤面バリデーション
    const req = GS.countArray(netas);
    for (const k in req) {
      if (req[k] > (roundBoard.netaCounts[k] || 0)) return;
    }
    const m = GS.BET_MULTS.includes(mult) ? mult : 1;
    const baseBet = GS.PLATE_TYPES[typeId].baseBet;
    const cost = baseBet * m;
    if (seat.medals < cost) {
      if (seatIdx === getFocusSeatIdx()) showToast("メダルが足りません！（不足時は+300補充）");
      return;
    }

    seat.medals -= cost;
    const mode = getModeObj();
    const basePayout = GS.calcPlatePayout(typeId, netas, roundBoard.netaCounts, mode);
    const fcBase = GS.PLATE_TYPES[typeId].fcChance * (mode.fcScale || 1.0);
    if (!seat.hasFreeChoice && fcBase > 0 && Math.random() < Math.min(0.88, fcBase)) {
      seat.hasFreeChoice = true;
      if (seatIdx === getFocusSeatIdx()) showToast("🎫 フリーチョイス権 獲得！3球後に発動！", 2600);
    }

    seat.plates.push({
      uid: (menuUid || "custom") + "_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      menuUid: menuUid || null,
      type: typeId, title, netas: netas.slice(),
      mult: m, cost, payout: basePayout * m, won: false, wonViaFishing: false
    });

    if (GS.Audio) GS.Audio.playPlateBuy(typeId);
    persistSeatsToSave();
    if (isHost()) broadcastSeatsState();
    renderAllUI();
  }

  function buyPlateForSeat(seatIdx, dishUid, mult) {
    if (phase !== "BET") return;
    const dish = roundMenu.find((d) => d.uid === dishUid);
    if (!dish) return;
    if (isGuest() && seatIdx === mySeatIdx) { GS.Network.sendToHost({ t: "buy", uid: dishUid, mult }); return; }
    _commitPlatePurchaseHost(seatIdx, dish.type, dish.title, dish.netas, dish.uid, mult);
  }

  function buyCustomPlateForSeat(seatIdx, netas, mult) {
    if (phase !== "BET") return;
    if (!Array.isArray(netas) || netas.length < 1 || netas.length > 5) return;
    if (netas.length === 4) { showToast("4貫は注文できません（1〜2貫:丸皿 / 3貫:ゲタ / 5貫:舟盛）"); return; }
    if (isGuest() && seatIdx === mySeatIdx) { GS.Network.sendToHost({ t: "buy_custom", netas: netas.slice(), mult }); return; }
    const typeId = GS.getDishTypeByLen(netas.length);
    const title = "お好み" + GS.PLATE_TYPES[typeId].name;
    _commitPlatePurchaseHost(seatIdx, typeId, title, netas, null, mult);
  }

  function clearPlatesForSeat(seatIdx) {
    if (phase !== "BET") return;
    if (isGuest() && seatIdx === mySeatIdx) { GS.Network.sendToHost({ t: "clear_order" }); return; }
    const seat = seats[seatIdx];
    if (!seat || seat.plates.length === 0) return;
    let refund = 0; seat.plates.forEach((pl) => { refund += pl.cost; });
    seat.medals += refund; seat.plates = []; seat.hasFreeChoice = false; seat.ready = false;
    persistSeatsToSave();
    if (isHost()) broadcastSeatsState();
    renderAllUI();
  }

  function autoOrderForSeat(seatIdx) {
    if (phase !== "BET") return;
    const seat = seats[seatIdx]; if (!seat) return;
    const pick = (type) => { const list = roundMenu.filter((d) => d.type === type); return list[Math.floor(Math.random() * list.length)]; };
    ["maru", "geta", "fune"].forEach((t) => {
      const d = pick(t);
      if (d && seat.plates.length < GS.MAX_PLATES_PER_ROUND && seat.medals >= d.baseBet * activeBetMult) buyPlateForSeat(seatIdx, d.uid, activeBetMult);
    });
  }

  function confirmOrderForSeat(seatIdx) {
    if (phase !== "BET") return;
    const seat = seats[seatIdx]; if (!seat) return;
    if (!isOnline() && save.settings.playerCount === 1 && seat.plates.length === 0) {
      showToast("先にお皿を1皿以上注文してね！（おまかせでもOK）"); return;
    }
    if (isGuest() && seatIdx === mySeatIdx) { seat.ready = true; GS.Network.sendToHost({ t: "ready" }); renderAllUI(); return; }

    seat.ready = true;
    if (isHost()) {
      broadcastSeatsState();
      if (!getActiveSeats().every((s) => s.ready)) {
        showToast("他のプレイヤーの注文待ち…（もう一度押すとそのまま発射！）");
        el.confirmOrderBtn.textContent = "今すぐ発射！";
        el.confirmOrderBtn.dataset.forceStart = "1";
        return;
      }
    } else if (save.settings.playerCount > 1 && !getActiveSeats().some((s) => s.plates.length > 0)) {
      showToast("誰か1皿以上注文してね！"); seat.ready = false; return;
    }
    delete el.confirmOrderBtn.dataset.forceStart;
    beginBallDraw(1);
  }

  function beginBallDraw(num) {
    clearPhaseTimer();
    if (num === 1) {
      const mode = getModeObj();
      getActiveSeats().forEach((s) => {
        let totalBet = 0; s.plates.forEach((pl) => { totalBet += pl.cost; });
        if (totalBet > 0) {
          addStampProgress(s, totalBet);
          save.jpPool = Math.min(GS.JP_MAX, Math.round(save.jpPool + totalBet * (mode.jpContrib || 0.018)));
        }
      });
      persistSeatsToSave();
      if (isHost()) broadcastSeatsState();
    }
    ballNumber = num;
    phase = num <= 3 ? "BALL_1_3" : "BALL_4_5";
    renderAllUI();
    const lp = GS.Wheel.launchBall(num, false, getSpeedMode(), null);
    if (isHost()) GS.Network.broadcast({ t: "ball_launch", num, isGold: false, speed: getSpeedMode(), lp });
  }

  function handleBallSettled(pocketIdx, num, isGold) {
    if (isGuest()) return;
    if (isGold) {
      const spType = spBoard[pocketIdx] || "gag";
      ballHistory.push({ num: "EX", content: GS.SP_POCKET_TYPES[spType].short, isGold: true });
      if (isHost()) GS.Network.broadcast({ t: "ball_settle", pocketIdx, num, isGold: true, spType });
      resolveOyajiSpOutcome(spType);
      return;
    }

    const content = GS.Wheel.getPocketContent(pocketIdx);
    const isSp = content === "oyaji_sp";
    const label = isSp ? "おやじSP" : (GS.NETA_MAP[content] ? GS.NETA_MAP[content].short : "?");
    ballHistory.push({ num, content: label, isSp, isGold: false });

    if (isSp) {
      spTriggered = true;
      showWheelBanner("おやじスペシャル確定!!", "5球終了後に6球目EX抽選へ突入！", 2100);
    } else {
      hitNetaCountsGlobal[content] = (hitNetaCountsGlobal[content] || 0) + 1;
      GS.Storage.recordNetaHit(content);
      evaluateAllPlates(false);
    }

    if (isHost()) GS.Network.broadcast({ t: "ball_settle", pocketIdx, num, isGold: false, content, seats: serializeSeatsForNet() });
    updateWheelReachHighlights();
    renderAllUI();

    const waitMs = getSpeedMode() === "fast" ? 580 : 1050;
    phaseTimer = setTimeout(() => {
      if (num < 3) beginBallDraw(num + 1);
      else if (num === 3) {
        const holders = getActiveSeats().filter((s) => s.hasFreeChoice && !s.fcPickedNeta);
        if (holders.length > 0) startFreeChoicePhase(holders);
        else beginBallDraw(4);
      } else if (num < 5) beginBallDraw(num + 1);
      else {
        if (spTriggered) startOyajiSpBetPhase();
        else finishRoundToPayout();
      }
    }, waitMs);
  }

  function evaluateAllPlates(viaFishing) {
    let anyHit = false, anyReach = false, anyBigBingo = false, anyBingo = false;
    getActiveSeats().forEach((seat) => {
      const hits = getSeatEffectiveHitCounts(seat);
      seat.plates.forEach((pl) => {
        if (pl.won) return;
        const missing = getMissingNetasForPlate(pl, hits);
        if (missing.length === 0) {
          pl.won = true; pl.wonViaFishing = !!viaFishing;
          seat.medals += pl.payout; seat.roundWinTotal += pl.payout;
          seat.roundLines.push({ label: (viaFishing ? "🎣漁ビンゴ: " : "🍣ビンゴ: ") + pl.title + (pl.mult > 1 ? " ×" + pl.mult : ""), val: pl.payout });
          save.stats.totalBingos++; GS.Storage.recordBestWin(pl.payout);
          anyBingo = true; if (pl.payout >= 150) anyBigBingo = true;
          if (viaFishing && seat.idx === getFocusSeatIdx()) showToast("🎉 漁ビンゴ達成!! " + pl.title + " +" + pl.payout.toLocaleString() + "枚!", 3200);
        } else if (missing.length === 1) anyReach = true;
        else if (missing.length < pl.netas.length) anyHit = true;
      });
    });
    if (anyBingo) { if (GS.Audio) GS.Audio.playBingo(anyBigBingo); if (!viaFishing) showWheelBanner("ビンゴ達成!!", anyBigBingo ? "大当たりガッポリ!!" : "おめでとう!!", 1400); }
    else if (anyReach || anyHit) { if (GS.Audio) GS.Audio.playHitMatch(anyReach); }
    persistSeatsToSave();
  }

  // =========================================================================
  // 3球後：フリーチョイス（空きポケットがある盤面ネタなら重複追加もOK！）
  // =========================================================================
  function startFreeChoicePhase(holders) {
    phase = "FREE_CHOICE";
    currentFcSeat = holders[0].idx;
    if (!isOnline()) activeLocalSeat = currentFcSeat;
    GS.Wheel.freeChoiceEnabled = true;
    if (GS.Audio) GS.Audio.playFreeChoiceStart();
    if (isHost()) GS.Network.broadcast({ t: "fc_start", holders: holders.map((h) => h.idx) });
    renderAllUI();
  }

  function pickFreeChoiceNeta(seatIdx, netaId) {
    if (phase !== "FREE_CHOICE" || !GS.NETA_MAP[netaId]) return;
    const seat = seats[seatIdx];
    if (!seat || !seat.hasFreeChoice || seat.fcPickedNeta) return;
    if (getOpenPocketCountForNeta(netaId) <= 0) { showToast("そのネタの空きポケットはもうないよ！"); return; }

    if (isGuest() && seatIdx === mySeatIdx) {
      seat.fcPickedNeta = netaId; GS.Wheel.freeChoiceEnabled = false;
      GS.Network.sendToHost({ t: "fc_pick", netaId });
      if (GS.Audio) GS.Audio.playFreeChoicePick();
      renderAllUI(); return;
    }

    seat.fcPickedNeta = netaId;
    const pIdx = GS.Wheel.pockets.findIndex((c, i) => c === netaId && !GS.Wheel.occupied[i]);
    if (pIdx >= 0) GS.Wheel.freeChoiceMarkers.push({ pocketIdx: pIdx, playerIdx: seatIdx });
    if (GS.Audio) GS.Audio.playFreeChoicePick();
    evaluateAllPlates(false);
    updateWheelReachHighlights();
    if (isHost()) broadcastSeatsState();

    const remaining = getActiveSeats().filter((s) => s.hasFreeChoice && !s.fcPickedNeta);
    if (remaining.length === 0) {
      GS.Wheel.freeChoiceEnabled = false; renderAllUI();
      phaseTimer = setTimeout(() => beginBallDraw(4), 650);
    } else {
      if (!isOnline()) { currentFcSeat = remaining[0].idx; activeLocalSeat = currentFcSeat; }
      renderAllUI();
    }
  }

  function pickBestFreeChoiceForSeat(seatIdx) {
    const seat = seats[seatIdx]; if (!seat) return;
    const hits = getSeatEffectiveHitCounts(seat);
    let bestNeta = null, bestScore = -1;
    Object.keys(roundBoard.netaCounts).forEach((id) => {
      if (getOpenPocketCountForNeta(id) <= 0) return;
      let score = ((roundBoard.netaCounts[id] || 3) === 1 ? 6 : 1);
      seat.plates.forEach((pl) => {
        if (pl.won) return;
        const missing = getMissingNetasForPlate(pl, hits);
        if (!missing.includes(id)) return;
        if (missing.length === 1) score += pl.payout * 12;
        else if (missing.length === 2) score += pl.payout * 2.5;
        else score += pl.payout * 0.4;
      });
      if (score > bestScore) { bestScore = score; bestNeta = id; }
    });
    if (bestNeta) pickFreeChoiceNeta(seatIdx, bestNeta);
  }

  // =========================================================================
  // おやじスペシャル（空き13ポケット抽選・スタンプ賭け・6球目EX）
  // =========================================================================
  function buildOyajiSpBoard() {
    const openIndices = [];
    for (let i = 0; i < 18; i++) if (!GS.Wheel.occupied[i]) openIndices.push(i);
    const mode = getModeObj();
    const tairyoN = mode.tairyoCount + (Math.random() < 0.25 ? 1 : 0);
    const tokens = ["jp", "pudding", "pudding"];
    for (let i = 0; i < tairyoN; i++) tokens.push("tairyo");
    for (let i = 0; i < mode.ryoCount; i++) tokens.push("ryo");
    while (tokens.length < openIndices.length) tokens.push("gag");
    for (let i = tokens.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = tokens[i]; tokens[i] = tokens[j]; tokens[j] = t; }
    const board = new Array(18).fill(null);
    openIndices.forEach((pIdx, k) => { board[pIdx] = tokens[k]; });
    return board;
  }

  function startOyajiSpBetPhase() {
    phase = "OYAJI_SP_BET"; save.stats.spCount++;
    spBoard = buildOyajiSpBoard(); GS.Wheel.setOyajiSpBoard(spBoard);
    seats.forEach((s) => { s.spBet = "none"; s.ready = false; });
    if (GS.Audio) GS.Audio.playOyajiSpIntro();
    showWheelBanner("おやじスペシャル突入!!", "スタンプでプリン・JPに賭けられるぞ！", 2200);
    if (isHost()) GS.Network.broadcast({ t: "sp_init", spBoard, jpPool: save.jpPool });
    renderAllUI();
  }

  function setSpBetForSeat(seatIdx, choice) {
    if (phase !== "OYAJI_SP_BET") return;
    const seat = seats[seatIdx]; if (!seat) return;
    if (choice === "pudding" && seat.stamps < GS.STAMP_COST_PUDDING) return;
    if (choice === "jp" && seat.stamps < GS.STAMP_COST_JP) return;
    seat.spBet = choice;
    if (GS.Audio) GS.Audio.playClick();
    if (isGuest() && seatIdx === mySeatIdx) GS.Network.sendToHost({ t: "sp_bet", choice });
    renderAllUI();
  }

  function launchExBall() {
    if (phase !== "OYAJI_SP_BET") return;
    if (isGuest()) { seats[mySeatIdx].ready = true; GS.Network.sendToHost({ t: "sp_ready" }); showToast("EXボール発射を待機中…"); renderAllUI(); return; }
    getActiveSeats().forEach((s) => {
      if (s.spBet === "pudding" && s.stamps >= GS.STAMP_COST_PUDDING) s.stamps -= GS.STAMP_COST_PUDDING;
      else if (s.spBet === "jp" && s.stamps >= GS.STAMP_COST_JP) s.stamps -= GS.STAMP_COST_JP;
      else s.spBet = "none";
    });
    persistSeatsToSave();
    if (isHost()) broadcastSeatsState();
    phase = "OYAJI_SP_BALL"; ballNumber = 6; renderAllUI();
    const lp = GS.Wheel.launchBall(6, true, getSpeedMode(), null);
    if (isHost()) GS.Network.broadcast({ t: "ball_launch", num: 6, isGold: true, speed: getSpeedMode(), lp });
  }

  function resolveOyajiSpOutcome(spType) {
    if (spType === "ryo" || spType === "tairyo") {
      const isTairyo = spType === "tairyo";
      if (isTairyo) save.stats.tairyoCount++; else save.stats.ryoCount++;
      showWheelBanner(isTairyo ? "★ 大漁 突入!! ★" : "⚓ 漁 突入!!", "魚を獲ってメダル＆リーチネタを狙え！", 1700);
      phaseTimer = setTimeout(() => startFishingPhase(isTairyo), 1600);
    } else if (spType === "pudding") {
      const reward = GS.PUDDING_REWARDS[Math.floor(Math.random() * GS.PUDDING_REWARDS.length)];
      let anyWon = false;
      getActiveSeats().forEach((s) => {
        if (s.spBet === "pudding") { anyWon = true; s.medals += reward; s.roundWinTotal += reward; s.roundLines.push({ label: "🍮 プリン獲得!!", val: reward }); save.stats.puddingWins++; GS.Storage.recordBestWin(reward); }
      });
      if (anyWon) { if (GS.Audio) GS.Audio.playPuddingWin(); showWheelBanner("🍮 プリン獲得!! +" + reward + "枚", "スタンプ5個がぷるんと大当たり！", 2500); }
      else { if (GS.Audio) GS.Audio.playOyajiGag(); showWheelBanner("🍮 プリンポケット！", "賭けていなかったため獲得なし…（要スタンプ5）", 2300); }
      persistSeatsToSave();
      if (isHost()) GS.Network.broadcast({ t: "sp_outcome", spType, reward, anyWon, seats: serializeSeatsForNet() });
      phaseTimer = setTimeout(() => finishRoundToPayout(), 2400);
    } else if (spType === "jp") {
      const jpAmount = save.jpPool; let anyWon = false;
      getActiveSeats().forEach((s) => {
        if (s.spBet === "jp") { anyWon = true; s.medals += jpAmount; s.roundWinTotal += jpAmount; s.roundLines.push({ label: "👑 おやじJACKPOT!!", val: jpAmount }); save.stats.jpWins++; GS.Storage.recordBestWin(jpAmount); }
      });
      if (anyWon) { save.jpPool = GS.JP_BASE; if (GS.Audio) GS.Audio.playJackpotFanfare(); showWheelBanner("👑 おやじJACKPOT!! +" + jpAmount.toLocaleString() + "枚!!", "ガッポリ大爆発!! おめでとう!!", 3400); }
      else { if (GS.Audio) GS.Audio.playOyajiGag(); showWheelBanner("👑 おやじJPポケット！", "スタンプ10個賭けていれば " + jpAmount.toLocaleString() + "枚だった…！", 2600); }
      persistSeatsToSave();
      if (isHost()) GS.Network.broadcast({ t: "sp_outcome", spType, reward: jpAmount, anyWon, jpPool: save.jpPool, seats: serializeSeatsForNet() });
      phaseTimer = setTimeout(() => finishRoundToPayout(), anyWon ? 3200 : 2400);
    } else {
      const gag = GS.OYAJI_GAGS[Math.floor(Math.random() * GS.OYAJI_GAGS.length)];
      GS.Storage.recordGag(gag.id);
      if (GS.Audio) GS.Audio.playOyajiGag();
      const dur = save.settings.skipGag ? 1100 : 2500;
      showOyajiGag(gag.line, dur);
      if (isHost()) GS.Network.broadcast({ t: "sp_outcome", spType: "gag", gagId: gag.id, gagLine: gag.line });
      phaseTimer = setTimeout(() => finishRoundToPayout(), dur + 150);
    }
  }

  // =========================================================================
  // 漁・大漁 海洋ミニゲームフェーズ
  // =========================================================================
  function startFishingPhase(isTairyo) {
    phase = "FISHING"; hideWheelBanner();
    const reachByPlayer = seats.map((s) => s.active ? getReachNetasForSeat(s) : []);
    const roundNetas = Object.keys(roundBoard.netaCounts);
    fishingLocalSeat = getFocusSeatIdx();
    el.fishingOverlay.classList.remove("hidden");
    el.fishingModeBadge.textContent = isTairyo ? "★ 大漁 タイム!! ★" : "⚓ 漁 タイム！";
    el.fishingModeBadge.classList.toggle("tairyo", isTairyo);
    rebuildFishingLocalSeatBar();
    GS.Fishing.start(isTairyo, reachByPlayer, isGuest(), roundNetas);
    if (isHost()) GS.Network.broadcast({ t: "fish_start", isTairyo, reachByPlayer, roundNetas });
    syncFishingHud();
  }

  function rebuildFishingLocalSeatBar() {
    el.fishingLocalSeatBar.innerHTML = "";
    if (isOnline() || save.settings.playerCount <= 1) { el.fishingLocalSeatBar.classList.add("hidden"); return; }
    el.fishingLocalSeatBar.classList.remove("hidden");
    getActiveSeats().forEach((s) => {
      const b = document.createElement("button"); b.type = "button";
      b.className = "seat-tab" + (s.idx === fishingLocalSeat ? " active" : "");
      b.style.setProperty("--sc", GS.PLAYER_THEMES[s.idx].color);
      b.textContent = s.name + "(" + s.medals + ")";
      b.addEventListener("click", () => { fishingLocalSeat = s.idx; rebuildFishingLocalSeatBar(); syncFishingHud(); });
      el.fishingLocalSeatBar.appendChild(b);
    });
  }

  function handleFishingTap(clientX, clientY) {
    if (phase !== "FISHING" || !GS.Fishing.active) return;
    const rect = fishCanvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(GS.Fishing.FW, ((clientX - rect.left) / Math.max(1, rect.width)) * GS.Fishing.FW));
    const y = Math.max(0, Math.min(GS.Fishing.FH, ((clientY - rect.top) / Math.max(1, rect.height)) * GS.Fishing.FH));
    const pIdx = isOnline() ? mySeatIdx : fishingLocalSeat;
    if (isGuest()) { GS.Network.sendToHost({ t: "fish_act", mode: fishingTool, x: Math.round(x), y: Math.round(y) }); return; }
    executeFishingActionHost(pIdx, fishingTool, x, y);
  }

  function executeFishingActionHost(pIdx, mode, x, y) {
    const seat = seats[pIdx]; if (!seat || !seat.active) return;
    const res = GS.Fishing.performAction(pIdx, mode, x, y, getModeObj(), seat.medals);
    if (!res.ok) { if (res.reason === "nomedal" && pIdx === getFocusSeatIdx()) showToast("メダル不足！（1匹ずつ3枚 / 網20枚）"); return; }
    seat.medals -= res.cost;
    let earnedNow = 0;
    res.hits.forEach((h) => {
      earnedNow += h.val;
      if (h.netaId) { seat.fishNetas.push(h.netaId); GS.Storage.recordNetaHit(h.netaId); }
    });
    if (earnedNow > 0) {
      seat.medals += earnedNow; seat.fishEarned += earnedNow; seat.roundWinTotal += earnedNow;
      evaluateAllPlates(true);
      GS.Fishing.reachNetaByPlayer[pIdx] = getReachNetasForSeat(seat);
    }
    persistSeatsToSave();
    if (isHost()) GS.Network.broadcast({ t: "fish_cast", p: pIdx, m: mode, x, y, r: res.radius, hits: res.hits, seats: serializeSeatsForNet() });
    syncFishingHud();
  }

  function finishFishingPhase() {
    el.fishingOverlay.classList.add("hidden");
    getActiveSeats().forEach((s) => {
      if (s.fishEarned > 0) s.roundLines.push({ label: (GS.Fishing.isTairyo ? "★大漁 漁獲ボーナス" : "⚓漁 漁獲ボーナス"), val: s.fishEarned });
    });
    if (isHost()) GS.Network.broadcast({ t: "fish_end", seats: serializeSeatsForNet() });
    finishRoundToPayout();
  }

  function finishRoundToPayout() {
    clearPhaseTimer(); phase = "PAYOUT"; save.stats.totalGames++;
    persistSeatsToSave();
    if (seats[getFocusSeatIdx()].roundWinTotal > 0 && GS.Audio) GS.Audio.playCoinCascade(seats[getFocusSeatIdx()].roundWinTotal);
    if (isHost()) GS.Network.broadcast({ t: "payout", seats: serializeSeatsForNet(), jpPool: save.jpPool });
    renderAllUI();
  }

  // =========================================================================
  // オンライン通信（PeerJS）
  // =========================================================================
  function serializeSeatsForNet() {
    return seats.map((s) => ({
      active: s.active, name: s.name, medals: s.medals, stamps: s.stamps, stampProg: s.stampProg,
      plates: s.plates, hasFreeChoice: s.hasFreeChoice, fcPickedNeta: s.fcPickedNeta,
      spBet: s.spBet, ready: s.ready, fishEarned: s.fishEarned, fishNetas: s.fishNetas,
      roundWinTotal: s.roundWinTotal, roundLines: s.roundLines
    }));
  }

  function applySeatsFromNet(arr) {
    if (!Array.isArray(arr)) return;
    for (let i = 0; i < 4; i++) if (arr[i]) Object.assign(seats[i], arr[i]);
    if (isGuest() && onlineBringMedals) {
      save.medals[0] = seats[mySeatIdx].medals; save.stamps[0] = seats[mySeatIdx].stamps; save.stampProg[0] = seats[mySeatIdx].stampProg;
      GS.Storage.markDirty(); GS.Storage.flush(false);
    }
    updateWheelReachHighlights();
  }

  function broadcastSeatsState() { if (isHost()) GS.Network.broadcast({ t: "seats", seats: serializeSeatsForNet(), jpPool: save.jpPool }); }
  function broadcastLobby() {
    if (!isHost()) return;
    renderOnlineLobby();
    GS.Network.broadcast({ t: "lobby", started, bringMedals: onlineBringMedals, rtpMode: save.settings.rtpMode, speed: save.settings.speed, jpPool: save.jpPool, seats: serializeSeatsForNet() });
  }
  function setOnlineStatus(msg, kind) { el.onlineStatusText.textContent = msg; el.onlineStatusText.className = "online-status" + (kind ? " " + kind : ""); }

  function leaveOnline(toastMsg) {
    GS.Network.disconnect(true); netMode = "local"; mySeatIdx = 0; started = false;
    clearPhaseTimer(); GS.Fishing.stop();
    el.fishingOverlay.classList.add("hidden"); el.onlineStrip.classList.add("hidden");
    loadLocalSeatsFromSave(); renderOnlineLobby();
    el.titleOverlay.classList.remove("hidden"); el.settingsModal.classList.add("hidden");
    syncSettingsUI(); renderAllUI();
    if (toastMsg) showToast(toastMsg, 3200);
  }

  function initNetworkCallbacks() {
    GS.Network.init({
      status(msg, kind) { setOnlineStatus(msg, kind); },
      hostReady(info) {
        netMode = "host"; mySeatIdx = 0; onlineBringMedals = !!save.settings.onlineBringMedals;
        seats.forEach((s, i) => {
          s.active = i === 0; s.name = i === 0 ? info.name : GS.PLAYER_THEMES[i].label;
          s.medals = onlineBringMedals ? save.medals[0] : GS.INITIAL_MEDALS;
          s.stamps = onlineBringMedals ? save.stamps[0] : 0; s.stampProg = onlineBringMedals ? save.stampProg[0] : 0;
        });
        renderOnlineLobby(); syncSettingsUI(); renderAllUI();
      },
      guestLeft(info) {
        const s = seats[info.seat];
        if (s) { const old = s.name; s.active = false; s.plates = []; s.ready = false; showToast(old + " が退出しました"); }
        broadcastLobby(); renderAllUI();
        if (started && phase === "BET" && getActiveSeats().every((x) => x.ready)) beginBallDraw(1);
        else if (started && phase === "OYAJI_SP_BET" && getActiveSeats().every((x) => x.ready)) launchExBall();
      },
      hostMessage(seatIdx, msg) {
        if (!isHost()) return;
        const s = seats[seatIdx]; if (!s) return;
        if (msg.t === "hello") {
          s.active = true;
          s.name = GS.Storage.sanitizeNickname(msg.name) || ("P" + (seatIdx + 1));
          s.medals = onlineBringMedals ? Math.max(0, Math.floor(msg.medals || 500)) : GS.INITIAL_MEDALS;
          s.stamps = onlineBringMedals ? Math.max(0, Math.min(10, Math.floor(msg.stamps || 0))) : 0;
          s.stampProg = 0; s.plates = []; s.ready = false;
          GS.Network.sendToGuest(seatIdx, {
            t: "welcome", yourIdx: seatIdx, roomCode: GS.Network.roomCode,
            started, bringMedals: onlineBringMedals, rtpMode: save.settings.rtpMode, speed: save.settings.speed,
            jpPool: save.jpPool, phase, board: roundBoard, menu: roundMenu, seats: serializeSeatsForNet()
          });
          showToast(s.name + " が P" + (seatIdx + 1) + " でご来店!");
          broadcastLobby();
        } else if (msg.t === "buy") buyPlateForSeat(seatIdx, msg.uid, msg.mult);
        else if (msg.t === "buy_custom") buyCustomPlateForSeat(seatIdx, msg.netas, msg.mult);
        else if (msg.t === "clear_order") clearPlatesForSeat(seatIdx);
        else if (msg.t === "ready") {
          s.ready = true; broadcastSeatsState(); renderAllUI();
          if (phase === "BET" && getActiveSeats().every((x) => x.ready)) beginBallDraw(1);
        } else if (msg.t === "fc_pick") pickFreeChoiceNeta(seatIdx, msg.netaId);
        else if (msg.t === "sp_bet") { setSpBetForSeat(seatIdx, msg.choice); broadcastSeatsState(); }
        else if (msg.t === "sp_ready") {
          s.ready = true; broadcastSeatsState();
          if (phase === "OYAJI_SP_BET" && getActiveSeats().every((x) => x.ready)) launchExBall();
        } else if (msg.t === "fish_act") executeFishingActionHost(seatIdx, msg.mode, msg.x, msg.y);
        else if (msg.t === "refill") { if (s.medals < GS.REFILL_THRESHOLD) { s.medals += GS.REFILL_AMOUNT; broadcastSeatsState(); renderAllUI(); } }
      },
      guestMessage(msg) {
        if (!isGuest() && msg.t !== "welcome") return;
        if (msg.t === "welcome") {
          netMode = "guest"; mySeatIdx = msg.yourIdx; onlineBringMedals = !!msg.bringMedals;
          guestRtpMode = msg.rtpMode || "normal"; guestSpeedMode = msg.speed || "normal";
          save.jpPool = msg.jpPool || GS.JP_BASE; roundBoard = msg.board; roundMenu = msg.menu || [];
          applySeatsFromNet(msg.seats); renderOnlineLobby(); syncSettingsUI(); renderAllUI();
          if (msg.started) {
            started = true; phase = msg.phase || "BET";
            el.titleOverlay.classList.add("hidden"); el.onlineStrip.classList.remove("hidden");
            if (roundBoard) GS.Wheel.resetRound(roundBoard);
            showToast("P" + (mySeatIdx + 1) + " で途中参加しました!"); renderAllUI();
          }
        } else if (msg.t === "lobby") {
          onlineBringMedals = !!msg.bringMedals; guestRtpMode = msg.rtpMode || guestRtpMode; guestSpeedMode = msg.speed || guestSpeedMode;
          save.jpPool = msg.jpPool || save.jpPool; applySeatsFromNet(msg.seats); renderOnlineLobby(); syncSettingsUI(); renderAllUI();
        } else if (msg.t === "seats") {
          save.jpPool = msg.jpPool || save.jpPool; applySeatsFromNet(msg.seats); renderAllUI();
        } else if (msg.t === "round_init") {
          started = true; el.titleOverlay.classList.add("hidden"); el.onlineStrip.classList.remove("hidden");
          startNewRound(msg); applySeatsFromNet(msg.seats); renderAllUI();
        } else if (msg.t === "ball_launch") {
          ballNumber = msg.num; phase = msg.isGold ? "OYAJI_SP_BALL" : (msg.num <= 3 ? "BALL_1_3" : "BALL_4_5");
          GS.Wheel.launchBall(msg.num, msg.isGold, msg.speed, msg.lp); renderAllUI();
        } else if (msg.t === "ball_settle") {
          GS.Wheel.forceSettlePocket(msg.pocketIdx, msg.num, msg.isGold);
          if (msg.isGold) {
            ballHistory.push({ num: "EX", content: GS.SP_POCKET_TYPES[msg.spType].short, isGold: true });
          } else {
            const isSp = msg.content === "oyaji_sp";
            ballHistory.push({ num: msg.num, content: isSp ? "おやじSP" : (GS.NETA_MAP[msg.content] ? GS.NETA_MAP[msg.content].short : "?"), isSp, isGold: false });
            if (isSp) { spTriggered = true; showWheelBanner("おやじスペシャル確定!!", "5球終了後に6球目EX抽選！", 2000); }
            else { hitNetaCountsGlobal[msg.content] = (hitNetaCountsGlobal[msg.content] || 0) + 1; GS.Storage.recordNetaHit(msg.content); }
            if (msg.seats) applySeatsFromNet(msg.seats);
          }
          renderAllUI();
        } else if (msg.t === "fc_start") {
          phase = "FREE_CHOICE"; GS.Wheel.freeChoiceEnabled = seats[mySeatIdx].hasFreeChoice && !seats[mySeatIdx].fcPickedNeta;
          if (GS.Audio) GS.Audio.playFreeChoiceStart(); renderAllUI();
        } else if (msg.t === "sp_init") {
          phase = "OYAJI_SP_BET"; spBoard = msg.spBoard; save.jpPool = msg.jpPool || save.jpPool;
          GS.Wheel.setOyajiSpBoard(spBoard); if (GS.Audio) GS.Audio.playOyajiSpIntro();
          showWheelBanner("おやじスペシャル突入!!", "スタンプでプリン・JPに賭けられるぞ！", 2200); renderAllUI();
        } else if (msg.t === "sp_outcome") {
          if (msg.seats) applySeatsFromNet(msg.seats); if (msg.jpPool) save.jpPool = msg.jpPool;
          if (msg.spType === "gag") { GS.Storage.recordGag(msg.gagId); if (GS.Audio) GS.Audio.playOyajiGag(); showOyajiGag(msg.gagLine, save.settings.skipGag ? 1100 : 2500); }
          else if (msg.spType === "pudding") { if (msg.anyWon) { if (GS.Audio) GS.Audio.playPuddingWin(); showWheelBanner("🍮 プリン獲得!! +" + msg.reward + "枚", "", 2400); } else showWheelBanner("🍮 プリンポケット！", "賭けていなかったため獲得なし…", 2000); }
          else if (msg.spType === "jp") { if (msg.anyWon) { if (GS.Audio) GS.Audio.playJackpotFanfare(); showWheelBanner("👑 おやじJACKPOT!! +" + msg.reward.toLocaleString() + "枚!!", "", 3200); } else showWheelBanner("👑 おやじJPポケット！", "スタンプ10個賭けていれば…！", 2400); }
          renderAllUI();
        } else if (msg.t === "fish_start") {
          phase = "FISHING"; hideWheelBanner(); el.fishingOverlay.classList.remove("hidden");
          el.fishingModeBadge.textContent = msg.isTairyo ? "★ 大漁 タイム!! ★" : "⚓ 漁 タイム！";
          el.fishingModeBadge.classList.toggle("tairyo", msg.isTairyo);
          GS.Fishing.start(msg.isTairyo, msg.reachByPlayer, true, msg.roundNetas); syncFishingHud();
        } else if (msg.t === "f_snap") { GS.Fishing.applySnapshot(msg); syncFishingHud(); }
        else if (msg.t === "fish_cast") { GS.Fishing.applyRemoteCast(msg); if (msg.seats) applySeatsFromNet(msg.seats); syncFishingHud(); }
        else if (msg.t === "fish_end") { GS.Fishing.stop(); el.fishingOverlay.classList.add("hidden"); if (msg.seats) applySeatsFromNet(msg.seats); }
        else if (msg.t === "payout") {
          phase = "PAYOUT"; save.jpPool = msg.jpPool || save.jpPool;
          if (msg.seats) applySeatsFromNet(msg.seats);
          if (seats[mySeatIdx].roundWinTotal > 0 && GS.Audio) GS.Audio.playCoinCascade(seats[mySeatIdx].roundWinTotal);
          renderAllUI();
        }
      },
      ping(ms) { el.onlinePingChip.textContent = ms + "ms"; },
      hostLost() { leaveOnline("ホストとの接続が切れました"); }
    });
  }

  // =========================================================================
  // UIレンダリング（おすすめ皿＋お好み盛ビルダー＋36種ネタ図鑑）
  // =========================================================================
  function renderOnlineLobby() {
    const inRoom = isOnline();
    el.onlineEntryRow.classList.toggle("hidden", inRoom);
    el.onlineBringRow.classList.toggle("hidden", inRoom);
    el.onlineLobbyBox.classList.toggle("hidden", !inRoom);
    if (!inRoom) return;
    el.lobbyRoomCode.textContent = GS.Network.roomCode || "----";
    el.hudRoomCode.textContent = GS.Network.roomCode || "----";
    el.lobbyStartBtn.classList.toggle("hidden", !isHost());
    el.lobbyMemberList.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      const s = seats[i], div = document.createElement("div");
      div.className = "lobby-member" + (s.active ? "" : " empty");
      const dot = document.createElement("span"); dot.className = "member-dot"; dot.style.background = GS.PLAYER_THEMES[i].color;
      const sp = document.createElement("span");
      const tag = i === 0 ? " [HOST]" : (i === mySeatIdx ? " [あなた]" : "");
      sp.textContent = GS.PLAYER_THEMES[i].label + " " + (s.active ? (s.name + tag + " (" + s.medals + "枚)") : "空き");
      div.appendChild(dot); div.appendChild(sp); el.lobbyMemberList.appendChild(div);
    }
  }

  function renderAllUI() {
    const focus = seats[getFocusSeatIdx()], mode = getModeObj();
    el.ownMedalLabel.textContent = focus.name + " MEDAL";
    el.medalValue.textContent = focus.medals.toLocaleString();
    el.refillBtn.classList.toggle("hidden", focus.medals >= GS.REFILL_THRESHOLD);
    el.jpPoolValue.textContent = save.jpPool.toLocaleString();
    el.modePill.textContent = mode.shortLabel; el.modePill.className = "mode-pill " + mode.cssClass;
    el.boardPatternPill.textContent = roundBoard ? roundBoard.patternName : "階段 1-2-3-4-5";
    el.muteQuickBtn.textContent = save.settings.muted ? "🔇" : "🔊";

    const phaseNames = {
      BET: "注文タイム", BALL_1_3: "1〜3球 抽選中", FREE_CHOICE: "フリーチョイス!",
      BALL_4_5: "4〜5球 抽選中", OYAJI_SP_BET: "おやじSP賭け", OYAJI_SP_BALL: "EXボール抽選!!",
      FISHING: GS.Fishing.isTairyo ? "★ 大漁!! ★" : "⚓ 漁!!", PAYOUT: "お会計・結果"
    };
    el.phasePill.textContent = phaseNames[phase] || phase;

    el.stampDots.innerHTML = "";
    for (let i = 1; i <= GS.STAMP_MAX; i++) {
      const d = document.createElement("span");
      d.className = "stamp-dot" + (i <= focus.stamps ? " filled" : "") + (i === 5 ? " mile5" : "") + (i === 10 ? " mile10" : "");
      el.stampDots.appendChild(d);
    }
    el.stampCountText.textContent = focus.stamps + "/10";

    if (isOnline()) {
      el.onlineStrip.classList.remove("hidden"); el.hudRoomCode.textContent = GS.Network.roomCode;
      el.onlinePingChip.textContent = isHost() ? "HOST" : (GS.Network.pingMs ? GS.Network.pingMs + "ms" : "接続中");
      let best = -1; getActiveSeats().forEach((s) => { best = Math.max(best, s.medals); });
      el.onlineMemberStrip.innerHTML = "";
      getActiveSeats().forEach((s) => {
        const pill = document.createElement("span");
        pill.className = "on-mem-pill" + (s.idx === mySeatIdx ? " self" : "");
        pill.style.setProperty("--mc", GS.PLAYER_THEMES[s.idx].color);
        const rdy = (phase === "BET" || phase === "OYAJI_SP_BET") && s.ready ? "✓" : "";
        pill.textContent = (s.medals === best && best > 0 ? "👑" : "") + s.name + ":" + s.medals.toLocaleString() + rdy;
        el.onlineMemberStrip.appendChild(pill);
      });
    } else el.onlineStrip.classList.add("hidden");

    if (!isOnline() && save.settings.playerCount > 1) {
      el.localSeatTabs.classList.remove("hidden"); el.localSeatTabs.innerHTML = "";
      getActiveSeats().forEach((s) => {
        const b = document.createElement("button"); b.type = "button";
        b.className = "seat-tab" + (s.idx === activeLocalSeat ? " active" : "");
        b.style.setProperty("--sc", GS.PLAYER_THEMES[s.idx].color);
        b.textContent = s.name + " " + s.medals + "枚 (" + s.plates.length + "皿)";
        b.addEventListener("click", () => { activeLocalSeat = s.idx; updateWheelReachHighlights(); renderAllUI(); });
        el.localSeatTabs.appendChild(b);
      });
    } else el.localSeatTabs.classList.add("hidden");

    el.ballHistoryBar.innerHTML = "";
    if (ballHistory.length === 0) {
      const c = document.createElement("span"); c.className = "ball-chip";
      c.textContent = (roundBoard ? roundBoard.patternName : "") + " / SP×" + (roundBoard ? roundBoard.spCount : 2);
      el.ballHistoryBar.appendChild(c);
    } else {
      ballHistory.forEach((h) => {
        const c = document.createElement("span");
        c.className = "ball-chip" + (h.isSp ? " sp" : "") + (h.isGold ? " gold" : "");
        c.textContent = (h.num === "EX" ? "EX:" : h.num + "球:") + h.content;
        el.ballHistoryBar.appendChild(c);
      });
    }

    el.betPanel.classList.toggle("hidden", phase !== "BET" && phase !== "BALL_1_3" && phase !== "BALL_4_5" && phase !== "OYAJI_SP_BALL");
    el.freeChoicePanel.classList.toggle("hidden", phase !== "FREE_CHOICE");
    el.oyajiSpPanel.classList.toggle("hidden", phase !== "OYAJI_SP_BET");
    el.payoutPanel.classList.toggle("hidden", phase !== "PAYOUT");

    if (phase === "BET" || phase === "BALL_1_3" || phase === "BALL_4_5" || phase === "OYAJI_SP_BALL") renderMenuOrCustomPanel(focus);
    if (phase === "FREE_CHOICE") renderFreeChoicePanel(focus);
    if (phase === "OYAJI_SP_BET") renderOyajiSpPanel(focus);
    if (phase === "PAYOUT") renderPayoutPanel(focus);

    renderMyPlates(focus);
    updateWheelReachHighlights();
  }

  function renderMenuOrCustomPanel(focus) {
    const canBuy = phase === "BET" && !(isGuest() && focus.ready);
    const isCustom = activeCat === "custom";
    el.menuGrid.classList.toggle("hidden", isCustom);
    el.customBuilder.classList.toggle("hidden", !isCustom);

    if (isCustom) {
      renderCustomBuilder(focus, canBuy);
    } else {
      el.menuGrid.innerHTML = "";
      const filtered = roundMenu.filter((d) => activeCat === "all" || d.type === activeCat);
      const boughtIds = new Set(focus.plates.map((p) => p.menuUid));
      filtered.forEach((d) => {
        const btn = document.createElement("button"); btn.type = "button";
        btn.className = "dish-card type-" + d.type + (boughtIds.has(d.uid) ? " bought" : "");
        btn.disabled = !canBuy;
        const cost = d.baseBet * activeBetMult, pay = d.basePayout * activeBetMult;
        const fcTag = GS.PLATE_TYPES[d.type].fcChance > 0 ? '<span class="dish-fc-tag">フリー枠有</span>' : "";
        const iconsHtml = d.netas.map((nid) => '<img src="' + GS.SushiArt.getDataURL(nid) + '" alt="' + GS.NETA_MAP[nid].name + '" title="' + GS.NETA_MAP[nid].name + '" />').join("");
        btn.innerHTML = '<div class="dish-top"><span class="dish-name">' + d.title + '</span><span class="dish-bet">' + cost + '枚</span></div>' +
          '<div class="dish-icons">' + iconsHtml + '</div>' +
          '<div class="dish-foot"><span class="dish-pay">→ ' + pay.toLocaleString() + '枚</span>' + fcTag + '</div>';
        btn.addEventListener("click", () => buyPlateForSeat(focus.idx, d.uid, activeBetMult));
        el.menuGrid.appendChild(btn);
      });
    }

    el.autoOrderBtn.disabled = !canBuy;
    el.clearOrderBtn.disabled = !canBuy || focus.plates.length === 0;
    if (phase === "BET") {
      el.confirmOrderBtn.disabled = false;
      if (isGuest() && focus.ready) { el.confirmOrderBtn.textContent = "準備OK（ホスト発射待ち）"; el.confirmOrderBtn.disabled = true; }
      else if (el.confirmOrderBtn.dataset.forceStart === "1") el.confirmOrderBtn.textContent = "今すぐ発射！";
      else el.confirmOrderBtn.textContent = (isGuest() ? "準備OK！(" : "発射！(") + focus.plates.length + "皿)";
    } else {
      el.confirmOrderBtn.disabled = true;
      el.confirmOrderBtn.textContent = phase === "OYAJI_SP_BALL" ? "EXボール抽選中…" : ("第" + ballNumber + "球 抽選中…");
    }
  }

  function renderCustomBuilder(focus, canBuy) {
    if (!roundBoard) return;
    const draftCounts = GS.countArray(customDraft);
    const boardCounts = roundBoard.netaCounts;
    const netaList = Object.keys(boardCounts).sort((a, b) => boardCounts[b] - boardCounts[a]);

    el.cbNetaPalette.innerHTML = "";
    netaList.forEach((id) => {
      const spec = GS.NETA_MAP[id], maxOnBoard = boardCounts[id] || 0, used = draftCounts[id] || 0;
      const b = document.createElement("button"); b.type = "button"; b.className = "cb-neta-btn";
      b.disabled = !canBuy || customDraft.length >= 5 || used >= maxOnBoard;
      b.innerHTML = '<img src="' + GS.SushiArt.getDataURL(id) + '" alt="' + spec.name + '" />' +
        '<div><span>' + spec.short + '</span><span class="cb-cnt">盤面' + maxOnBoard + '枠 (残' + (maxOnBoard - used) + ')</span></div>';
      b.addEventListener("click", () => {
        if (customDraft.length < 5 && (GS.countArray(customDraft)[id] || 0) < maxOnBoard) {
          customDraft.push(id); if (GS.Audio) GS.Audio.playClick(); renderCustomBuilder(focus, canBuy);
        }
      });
      el.cbNetaPalette.appendChild(b);
    });

    el.cbSlots.innerHTML = "";
    for (let i = 0; i < 5; i++) {
      const slot = document.createElement("div");
      const nid = customDraft[i];
      slot.className = "cb-slot" + (nid ? " filled" : "");
      if (nid) {
        slot.title = "タップで外す";
        slot.innerHTML = '<img src="' + GS.SushiArt.getDataURL(nid) + '" alt="' + GS.NETA_MAP[nid].name + '" />';
        slot.addEventListener("click", () => { customDraft.splice(i, 1); renderCustomBuilder(focus, canBuy); });
      }
      el.cbSlots.appendChild(slot);
    }

    const len = customDraft.length;
    if (len === 0) {
      el.cbTypeLabel.textContent = "1〜2貫:丸皿 / 3貫:ゲタ / 5貫:舟盛";
      el.cbPayLabel.textContent = "→ 0枚";
      el.cbAddPlateBtn.disabled = true;
    } else if (len === 4) {
      el.cbTypeLabel.textContent = "あと1貫追加で「舟盛(5貫)」になるよ！";
      el.cbPayLabel.textContent = "4貫不可";
      el.cbAddPlateBtn.disabled = true;
    } else {
      const tId = GS.getDishTypeByLen(len);
      const cost = GS.PLATE_TYPES[tId].baseBet * activeBetMult;
      const pay = GS.calcPlatePayout(tId, customDraft, boardCounts, getModeObj()) * activeBetMult;
      el.cbTypeLabel.textContent = GS.PLATE_TYPES[tId].name + " (" + cost + "枚)";
      el.cbPayLabel.textContent = "→ " + pay.toLocaleString() + "枚";
      el.cbAddPlateBtn.disabled = !canBuy;
    }
  }

  function renderFreeChoicePanel(focus) {
    const canPick = focus.hasFreeChoice && !focus.fcPickedNeta;
    el.fcSubText.textContent = canPick
      ? (focus.name + " のフリーチョイス！空きポケットがあるネタを1つ選ぼう（盤面直タップOK）")
      : "他のプレイヤーのフリーチョイス選択を待っています…";
    el.fcNetaGrid.innerHTML = "";
    el.fcAutoPickBtn.disabled = !canPick;
    const reachSet = new Set(getReachNetasForSeat(focus));

    Object.keys(roundBoard.netaCounts).forEach((id) => {
      const openCnt = getOpenPocketCountForNeta(id);
      if (openCnt <= 0) return;
      const n = GS.NETA_MAP[id], isHot = reachSet.has(id);
      const b = document.createElement("button"); b.type = "button";
      b.className = "fc-btn" + (isHot ? " hot" : ""); b.disabled = !canPick;
      b.innerHTML = '<img src="' + GS.SushiArt.getDataURL(id) + '" alt="' + n.name + '" />' +
        '<div><strong>' + n.name + '</strong><span class="fc-hint">' + (isHot ? "★リーチ＆ビンゴ対象！" : ("残り空き " + openCnt + "枠")) + '</span></div>';
      b.addEventListener("click", () => pickFreeChoiceNeta(focus.idx, id));
      el.fcNetaGrid.appendChild(b);
    });
  }

  function renderOyajiSpPanel(focus) {
    el.spPocketSummary.innerHTML = "";
    if (spBoard) {
      const counts = { ryo: 0, tairyo: 0, pudding: 0, jp: 0, gag: 0 };
      spBoard.forEach((v) => { if (v && counts[v] !== undefined) counts[v]++; });
      Object.keys(counts).forEach((k) => {
        if (counts[k] <= 0) return;
        const info = GS.SP_POCKET_TYPES[k], sp = document.createElement("span");
        sp.className = "sp-chip"; sp.style.background = info.color; sp.style.color = info.text;
        sp.textContent = info.name + " ×" + counts[k]; el.spPocketSummary.appendChild(sp);
      });
    }
    el.spMyStamps.textContent = String(focus.stamps);
    el.spJpBtnVal.textContent = "スタンプ10 → " + save.jpPool.toLocaleString() + "枚";
    el.spBetNoneBtn.classList.toggle("selected", focus.spBet === "none");
    el.spBetPuddingBtn.classList.toggle("selected", focus.spBet === "pudding");
    el.spBetJpBtn.classList.toggle("selected", focus.spBet === "jp");
    el.spBetPuddingBtn.disabled = focus.stamps < GS.STAMP_COST_PUDDING;
    el.spBetJpBtn.disabled = focus.stamps < GS.STAMP_COST_JP;
    el.launchExBallBtn.textContent = isGuest() ? (focus.ready ? "準備OK（ホスト発射待ち）" : "賭け決定！") : "EXボール 発射！！";
    el.launchExBallBtn.disabled = isGuest() && focus.ready;
  }

  function renderPayoutPanel(focus) {
    el.payoutTotalText.textContent = "+" + focus.roundWinTotal.toLocaleString() + " MEDAL";
    el.payoutDetails.innerHTML = "";
    if (focus.roundLines.length === 0) {
      const d = document.createElement("div"); d.className = "po-line";
      d.innerHTML = "<span>今回はお皿ビンゴならず…</span><span>0枚</span>"; el.payoutDetails.appendChild(d);
    } else {
      focus.roundLines.forEach((ln) => {
        const d = document.createElement("div"); d.className = "po-line";
        const s1 = document.createElement("span"); s1.textContent = ln.label;
        const s2 = document.createElement("strong"); s2.textContent = "+" + ln.val.toLocaleString() + "枚";
        d.appendChild(s1); d.appendChild(s2); el.payoutDetails.appendChild(d);
      });
    }
    el.nextRoundBtn.disabled = isGuest();
    el.nextRoundBtn.textContent = isGuest() ? "ホストの次ゲーム開始待ち…" : "次のゲームへ！";
  }

  function renderMyPlates(focus) {
    el.myPlatesLabel.textContent = focus.name + " の注文皿 (" + focus.plates.length + "/" + GS.MAX_PLATES_PER_ROUND + ")";
    el.fcTicketBadge.classList.toggle("hidden", !focus.hasFreeChoice);
    el.myPlatesList.innerHTML = "";
    if (focus.plates.length === 0) {
      el.myPlatesList.innerHTML = '<div class="empty-plates">上のメニューまたは「お好み」からお皿を注文しよう！</div>';
      return;
    }
    const hits = getSeatEffectiveHitCounts(focus);
    focus.plates.forEach((pl) => {
      const missing = getMissingNetasForPlate(pl, hits);
      const isReach = !pl.won && missing.length === 1;
      const row = document.createElement("div");
      row.className = "plate-row" + (pl.won ? " bingo" : isReach ? " reach" : "");

      // マルチセット対応：同じネタが複数貫ある場合、当たった貫数分だけ順番に緑/青点灯させる！
      const remHits = Object.assign({}, hits);
      let fcLeft = focus.fcPickedNeta;
      const netasHtml = pl.netas.map((nid) => {
        let cls = "";
        if (remHits[nid] && remHits[nid] > 0) {
          remHits[nid]--;
          if (fcLeft === nid) { cls = " free"; fcLeft = null; }
          else cls = " hit";
        }
        return '<span class="pr-neta-pill' + cls + '"><img src="' + GS.SushiArt.getDataURL(nid) + '" alt="" />' + GS.NETA_MAP[nid].short + '</span>';
      }).join("");
      const stTxt = pl.won ? "ビンゴ!!" : isReach ? "リーチ!!" : ("あと" + missing.length);
      row.innerHTML = '<div class="pr-left"><span class="pr-tag">' + GS.PLATE_TYPES[pl.type].name + (pl.mult > 1 ? "×" + pl.mult : "") + '</span><div class="pr-netas">' + netasHtml + '</div></div>' +
        '<div class="pr-right"><span class="pr-pay">' + pl.payout.toLocaleString() + '枚</span><span class="pr-status">' + stTxt + '</span></div>';
      el.myPlatesList.appendChild(row);
    });
  }

  function syncFishingHud() {
    const pIdx = isOnline() ? mySeatIdx : fishingLocalSeat, s = seats[pIdx];
    el.fishingTimerText.textContent = GS.Fishing.timer.toFixed(1);
    el.fishingMedalText.textContent = s.medals.toLocaleString();
    el.fishingHaulText.textContent = "+" + s.fishEarned.toLocaleString();
    const reach = getReachNetasForSeat(s);
    el.fishingReachTicker.textContent = reach.length > 0
      ? ("★ リーチネタを釣れば即ビンゴ!! → " + reach.map((id) => GS.NETA_MAP[id].name).join("・"))
      : (GS.Fishing.isTairyo ? "光る魚群に網(20枚)を投げて大儲け!!" : "魚をタップして捕獲しよう！");
    el.fishToolSingleBtn.classList.toggle("selected", fishingTool === "single");
    el.fishToolNetBtn.classList.toggle("selected", fishingTool === "net");
    rebuildFishingLocalSeatBar();
  }

  function syncSettingsUI() {
    const pc = save.settings.playerCount || 1, guest = isGuest(), online = isOnline();
    el.titlePlayerGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", Number(b.dataset.players) === pc));
    el.onlineBringGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", (b.dataset.bring === "true") === !!save.settings.onlineBringMedals));
    const rtpKey = guest ? guestRtpMode : save.settings.rtpMode;
    const spKey = guest ? guestSpeedMode : save.settings.speed;
    el.rtpGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.rtp === rtpKey));
    el.speedGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.speed === spKey));
    el.skipGagGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", (b.dataset.skip === "true") === !!save.settings.skipGag));
    el.qualityGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.quality === save.settings.quality));
    el.soundGroup.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", (b.dataset.muted === "true") === !!save.settings.muted));
    el.stageFrame.classList.toggle("quality-ultra", save.settings.quality === "ultra");
    el.settingsOnlineSub.textContent = online ? ("オンライン接続中: 部屋 " + GS.Network.roomCode + (isHost() ? "（ホスト）" : "（ゲスト）")) : "現在はオフライン（ローカル）";
    el.openOnlineBtn.textContent = online ? "退出してタイトルへ" : "オンライン部屋を開く";
    el.guestRuleNotice.classList.toggle("hidden", !guest);
    el.rtpSettingRow.classList.toggle("disabled-row", guest);
    el.speedSettingRow.classList.toggle("disabled-row", guest);
  }

  function renderDexModal() {
    const st = save.stats;
    const statItems = [
      ["総ゲーム数", st.totalGames], ["総ビンゴ数", st.totalBingos], ["最高単発獲得", st.bestWin.toLocaleString()],
      ["おやじSP突入", st.spCount], ["漁 / 大漁", st.ryoCount + " / " + st.tairyoCount], ["プリン / JP", st.puddingWins + " / " + st.jpWins]
    ];
    el.statsGrid.innerHTML = statItems.map(([k, v]) => '<div class="stat-box"><span class="stat-k">' + k + '</span><span class="stat-v">' + v + '</span></div>').join("");

    el.netaDexGrid.innerHTML = "";
    const tiers = [
      [1, "★ 1個枠（超レア・6種）"], [2, "◆ 2個枠（レア・7種）"],
      [3, "● 3個枠（標準・11種）"], [4, "▲ 4個枠（多め・7種）"], [5, "■ 5個枠（大量ファイブ枠・5種）"]
    ];
    tiers.forEach(([bp, label]) => {
      const hdr = document.createElement("div"); hdr.className = "dex-group-title"; hdr.textContent = label;
      el.netaDexGrid.appendChild(hdr);
      (GS.NETA_BY_BASE[bp] || []).forEach((n) => {
        const card = document.createElement("div"); card.className = "neta-dex-card";
        card.innerHTML = '<img src="' + GS.SushiArt.getDataURL(n.id) + '" alt="' + n.name + '" />' +
          '<div class="nd-name">' + n.name + '</div>' +
          '<div class="nd-meta">当選 ' + (save.netaHits[n.id] || 0) + '回</div>';
        el.netaDexGrid.appendChild(card);
      });
    });

    el.gagCountText.textContent = save.gagsSeen.length + "/" + GS.OYAJI_GAGS.length;
    el.gagDexList.innerHTML = "";
    GS.OYAJI_GAGS.forEach((g, idx) => {
      const seen = save.gagsSeen.includes(g.id), d = document.createElement("div");
      d.className = "gag-item" + (seen ? "" : " locked");
      d.textContent = "#" + (idx + 1) + " " + (seen ? g.line : "？？？（おやじSPで解放）");
      el.gagDexList.appendChild(d);
    });
  }

  function loop(nowMs) {
    if (!lastMs) lastMs = nowMs;
    const dt = Math.min(0.05, Math.max(0, (nowMs - lastMs) / 1000));
    lastMs = nowMs;
    const quality = save.settings.quality;
    GS.Wheel.update(dt, quality);

    const centerInfo = {
      showOyaji: phase === "OYAJI_SP_BET" || phase === "OYAJI_SP_BALL",
      title: phase === "BET" ? "ご注文どうぞ！" : phase === "FREE_CHOICE" ? "フリーチョイス!" : phase === "OYAJI_SP_BET" ? "おやじSP!!" : phase === "OYAJI_SP_BALL" ? "EXボール!!" : phase === "PAYOUT" ? "お会計！" : "ガッポリすし",
      sub: phase === "BET" ? (roundBoard ? roundBoard.patternName : "お皿を注文しよう") : phase === "FREE_CHOICE" ? "空きネタを1つタップ！" : phase === "OYAJI_SP_BET" ? "スタンプ賭けを選んで発射" : phase === "OYAJI_SP_BALL" ? "運命の13ポケット抽選!" : phase === "PAYOUT" ? ("合計 +" + seats[getFocusSeatIdx()].roundWinTotal.toLocaleString() + "枚") : ("第 " + ballNumber + " 球 抽選中…"),
      extra: (phase === "BALL_1_3" || phase === "BALL_4_5") ? ("残り " + (5 - ballNumber) + " 球") : (phase === "BET" ? "全36種から毎ゲーム厳選!" : "")
    };
    GS.Wheel.render(wheelCtx, quality, centerInfo);

    if (phase === "FISHING" && GS.Fishing.active) {
      GS.Fishing.update(dt, isGuest());
      GS.Fishing.render(fishCtx, quality, isOnline() ? mySeatIdx : fishingLocalSeat);
      el.fishingTimerText.textContent = GS.Fishing.timer.toFixed(1);
      if (isHost()) {
        fishSnapAccum += dt;
        if (fishSnapAccum >= (GS.ONLINE_CONFIG.fishSnapIntervalSec || 0.085)) {
          fishSnapAccum = 0; GS.Network.broadcast(GS.Fishing.buildSnapshot());
        }
      }
    }
    global.requestAnimationFrame(loop);
  }

  function switchTitleTab(mode) {
    el.titleModeTabs.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.playmode === mode));
    el.localSetupBox.classList.toggle("hidden", mode !== "local");
    el.onlineSetupBox.classList.toggle("hidden", mode !== "online");
  }

  function bindEvents() {
    el.backToFishLink.addEventListener("click", () => persistSeatsToSave());
    el.titleModeTabs.addEventListener("click", (e) => { const b = e.target.closest("button[data-playmode]"); if (b) switchTitleTab(b.dataset.playmode); });
    el.titlePlayerGroup.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-players]"); if (!b) return;
      save.settings.playerCount = Number(b.dataset.players); loadLocalSeatsFromSave(); GS.Storage.markDirty(); GS.Storage.flush(true); syncSettingsUI();
    });
    el.onlineBringGroup.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-bring]"); if (!b) return;
      save.settings.onlineBringMedals = b.dataset.bring === "true"; GS.Storage.markDirty(); GS.Storage.flush(true); syncSettingsUI();
    });
    el.onlineNickInput.addEventListener("input", () => { save.settings.nickname = GS.Storage.sanitizeNickname(el.onlineNickInput.value); GS.Storage.markDirty(); });

    el.startBtn.addEventListener("click", () => {
      GS.Audio.unlock(); GS.Audio.setMuted(save.settings.muted);
      el.titleOverlay.classList.add("hidden"); started = true; loadLocalSeatsFromSave(); startNewRound(null);
    });
    el.hostCreateBtn.addEventListener("click", async () => {
      GS.Audio.unlock(); const nick = GS.Storage.sanitizeNickname(el.onlineNickInput.value) || "ホスト";
      save.settings.nickname = nick; GS.Storage.markDirty(); GS.Storage.flush(true);
      el.hostCreateBtn.disabled = true; await GS.Network.hostRoom(nick); el.hostCreateBtn.disabled = false;
    });
    el.joinRoomBtn.addEventListener("click", async () => {
      GS.Audio.unlock(); const nick = GS.Storage.sanitizeNickname(el.onlineNickInput.value) || "お客さん";
      save.settings.nickname = nick; GS.Storage.markDirty(); GS.Storage.flush(true);
      el.joinRoomBtn.disabled = true; await GS.Network.joinRoom(el.roomCodeInput.value, nick, save.medals[0], save.stamps[0]); el.joinRoomBtn.disabled = false;
    });
    el.roomCodeInput.addEventListener("keydown", (e) => { if (e.key === "Enter") el.joinRoomBtn.click(); });
    el.copyCodeBtn.addEventListener("click", () => copyText(GS.Network.roomCode, "部屋コード " + GS.Network.roomCode + " をコピー!"));
    el.copyInviteBtn.addEventListener("click", () => copyText(GS.Network.getInviteUrl() || GS.Network.roomCode, "招待URLをコピーしました!"));
    el.onlineRoomChip.addEventListener("click", () => copyText(GS.Network.getInviteUrl() || GS.Network.roomCode, "招待URLをコピーしました!"));
    el.lobbyLeaveBtn.addEventListener("click", () => leaveOnline("部屋から退出しました"));
    el.onlineLeaveBtn.addEventListener("click", () => leaveOnline("部屋から退出しました"));
    el.lobbyStartBtn.addEventListener("click", () => {
      if (!isHost()) return; GS.Audio.unlock(); GS.Audio.setMuted(save.settings.muted);
      el.titleOverlay.classList.add("hidden"); started = true; startNewRound(null);
    });

    wheelCanvas.addEventListener("pointermove", (e) => {
      if (!GS.Wheel.freeChoiceEnabled) { GS.Wheel.hoveredPocket = -1; return; }
      const rect = wheelCanvas.getBoundingClientRect();
      GS.Wheel.hoveredPocket = GS.Wheel.getPocketAtCanvasPos(((e.clientX - rect.left) / Math.max(1, rect.width)) * GS.Wheel.SIZE, ((e.clientY - rect.top) / Math.max(1, rect.height)) * GS.Wheel.SIZE);
    });
    wheelCanvas.addEventListener("pointerdown", (e) => {
      if (phase !== "FREE_CHOICE" || !GS.Wheel.freeChoiceEnabled) return;
      const rect = wheelCanvas.getBoundingClientRect();
      const pIdx = GS.Wheel.getPocketAtCanvasPos(((e.clientX - rect.left) / Math.max(1, rect.width)) * GS.Wheel.SIZE, ((e.clientY - rect.top) / Math.max(1, rect.height)) * GS.Wheel.SIZE);
      if (pIdx >= 0 && !GS.Wheel.occupied[pIdx]) {
        const content = GS.Wheel.getPocketContent(pIdx);
        if (GS.NETA_MAP[content]) pickFreeChoiceNeta(getFocusSeatIdx(), content);
      }
    });

    el.plateCatTabs.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-cat]"); if (!b) return;
      activeCat = b.dataset.cat;
      el.plateCatTabs.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
      renderAllUI();
    });
    el.betMultGroup.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-mult]"); if (!b) return;
      activeBetMult = Number(b.dataset.mult);
      el.betMultGroup.querySelectorAll("button").forEach((x) => x.classList.toggle("selected", x === b));
      renderAllUI();
    });
    el.cbClearBtn.addEventListener("click", () => { customDraft = []; renderAllUI(); });
    el.cbAddPlateBtn.addEventListener("click", () => {
      if (customDraft.length > 0 && customDraft.length !== 4) {
        buyCustomPlateForSeat(getFocusSeatIdx(), customDraft, activeBetMult);
        customDraft = []; renderAllUI();
      }
    });

    el.autoOrderBtn.addEventListener("click", () => autoOrderForSeat(getFocusSeatIdx()));
    el.clearOrderBtn.addEventListener("click", () => clearPlatesForSeat(getFocusSeatIdx()));
    el.confirmOrderBtn.addEventListener("click", () => {
      if (el.confirmOrderBtn.dataset.forceStart === "1" && isHost()) { delete el.confirmOrderBtn.dataset.forceStart; beginBallDraw(1); }
      else confirmOrderForSeat(getFocusSeatIdx());
    });

    el.fcAutoPickBtn.addEventListener("click", () => pickBestFreeChoiceForSeat(getFocusSeatIdx()));
    el.spBetNoneBtn.addEventListener("click", () => setSpBetForSeat(getFocusSeatIdx(), "none"));
    el.spBetPuddingBtn.addEventListener("click", () => setSpBetForSeat(getFocusSeatIdx(), "pudding"));
    el.spBetJpBtn.addEventListener("click", () => setSpBetForSeat(getFocusSeatIdx(), "jp"));
    el.launchExBallBtn.addEventListener("click", () => launchExBall());
    el.nextRoundBtn.addEventListener("click", () => { if (!isGuest()) startNewRound(null); });

    el.fishToolSingleBtn.addEventListener("click", () => { fishingTool = "single"; syncFishingHud(); });
    el.fishToolNetBtn.addEventListener("click", () => { fishingTool = "net"; syncFishingHud(); });
    fishCanvas.addEventListener("pointerdown", (e) => { e.preventDefault(); handleFishingTap(e.clientX, e.clientY); });

    const doRefill = () => {
      const idx = getFocusSeatIdx();
      if (isGuest()) { GS.Network.sendToHost({ t: "refill" }); return; }
      seats[idx].medals += GS.REFILL_AMOUNT; persistSeatsToSave();
      if (isHost()) broadcastSeatsState();
      if (GS.Audio) GS.Audio.playCoinCascade(30);
      showToast("+" + GS.REFILL_AMOUNT + "枚 補充しました！"); renderAllUI();
    };
    el.refillBtn.addEventListener("click", doRefill);
    el.refillInSettingsBtn.addEventListener("click", doRefill);

    el.muteQuickBtn.addEventListener("click", () => {
      save.settings.muted = !save.settings.muted; GS.Audio.setMuted(save.settings.muted);
      GS.Storage.markDirty(); GS.Storage.flush(true); syncSettingsUI(); renderAllUI();
    });
    el.settingsBtn.addEventListener("click", () => { syncSettingsUI(); el.settingsModal.classList.remove("hidden"); });
    el.closeSettingsBtn.addEventListener("click", () => el.settingsModal.classList.add("hidden"));
    el.dexBtn.addEventListener("click", () => { renderDexModal(); el.dexModal.classList.remove("hidden"); });
    el.closeDexBtn.addEventListener("click", () => el.dexModal.classList.add("hidden"));
    el.helpBtn.addEventListener("click", () => el.helpModal.classList.remove("hidden"));
    el.closeHelpBtn.addEventListener("click", () => el.helpModal.classList.add("hidden"));

    el.openOnlineBtn.addEventListener("click", () => {
      if (isOnline()) leaveOnline("部屋から退出しました");
      else { el.settingsModal.classList.add("hidden"); el.titleOverlay.classList.remove("hidden"); switchTitleTab("online"); }
    });
    el.rtpGroup.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-rtp]"); if (!b || isGuest()) return;
      save.settings.rtpMode = b.dataset.rtp; GS.Storage.markDirty(); GS.Storage.flush(true);
      const anyBought = getActiveSeats().some((s) => s.plates.length > 0);
      if (phase === "BET" && !anyBought) {
        roundBoard = GS.generateRoundBoard(getModeObj());
        roundMenu = GS.generateRoundMenu(roundBoard, getModeObj());
        GS.Wheel.resetRound(roundBoard);
        if (isHost()) GS.Network.broadcast({ t: "round_init", board: roundBoard, menu: roundMenu, jpPool: save.jpPool, seats: serializeSeatsForNet() });
      } else showToast("変更した難易度は次のゲームから反映されます");
      if (isHost()) broadcastLobby(); syncSettingsUI(); renderAllUI();
    });
    el.speedGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-speed]"); if (!b || isGuest()) return; save.settings.speed = b.dataset.speed; GS.Storage.markDirty(); GS.Storage.flush(true); if (isHost()) broadcastLobby(); syncSettingsUI(); });
    el.skipGagGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-skip]"); if (!b) return; save.settings.skipGag = b.dataset.skip === "true"; GS.Storage.markDirty(); GS.Storage.flush(true); syncSettingsUI(); });
    el.qualityGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-quality]"); if (!b) return; save.settings.quality = b.dataset.quality; GS.Storage.markDirty(); GS.Storage.flush(true); syncSettingsUI(); });
    el.soundGroup.addEventListener("click", (e) => { const b = e.target.closest("button[data-muted]"); if (!b) return; save.settings.muted = b.dataset.muted === "true"; GS.Audio.setMuted(save.settings.muted); GS.Storage.markDirty(); GS.Storage.flush(true); syncSettingsUI(); renderAllUI(); });

    el.resetSushiBtn.addEventListener("click", () => el.confirmResetModal.classList.remove("hidden"));
    el.cancelResetBtn.addEventListener("click", () => el.confirmResetModal.classList.add("hidden"));
    el.confirmResetBtn.addEventListener("click", () => {
      save = GS.Storage.resetSushiOnly(); loadLocalSeatsFromSave();
      el.confirmResetModal.classList.add("hidden"); syncSettingsUI(); renderAllUI();
      showToast("寿司データを初期化しました（共有メダルは保護）");
    });

    global.addEventListener("focus", () => {
      if (!isOnline() && GS.Storage.syncMedalsFromShared()) {
        loadLocalSeatsFromSave(); el.titleMedalText.textContent = save.medals[0].toLocaleString(); renderAllUI();
      }
    });
    global.addEventListener("beforeunload", () => { persistSeatsToSave(); GS.Network.disconnect(true); });
  }

  function checkInviteUrl() {
    try {
      const room = new URLSearchParams(global.location.search).get("room");
      if (room) {
        const clean = room.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
        if (clean.length >= 3) {
          el.roomCodeInput.value = clean; switchTitleTab("online");
          setOnlineStatus("招待コード「" + clean + "」を入力済み！ニックネームを入れて「参加」を押してね", "ok");
        }
      }
    } catch (_e) {}
  }

  function bootstrap() {
    save = GS.Storage.load();
    GS.Audio.setMuted(save.settings.muted);
    GS.SushiArt.preloadAll();
    el.onlineNickInput.value = save.settings.nickname || "";

    GS.Wheel.onBallSettled = handleBallSettled;
    GS.Fishing.init({ onFinished: () => finishFishingPhase() });

    initNetworkCallbacks();
    loadLocalSeatsFromSave();
    roundBoard = GS.generateRoundBoard(getModeObj());
    roundMenu = GS.generateRoundMenu(roundBoard, getModeObj());
    GS.Wheel.resetRound(roundBoard);

    el.titleMedalText.textContent = save.medals[0].toLocaleString();
    el.titleJpText.textContent = save.jpPool.toLocaleString();
    el.titleStampText.textContent = save.stamps[0] + "/10";

    syncSettingsUI(); renderAllUI(); bindEvents(); checkInviteUrl();
    global.requestAnimationFrame(loop);
  }

  bootstrap();
})(window);

/* ギョ〜転！ガッポリすし Web v3 — 16ポケット連続ブロック・10皿重ねがけ・3/5/10BET・90%/20%フリーチョイス・漁廃止・オンライン4人 */
(function (global) {
  "use strict";
  const GS = (global.GS = global.GS || {});

  const wheelCanvas = document.getElementById("wheelCanvas");
  const wheelCtx = wheelCanvas.getContext("2d");

  const el = {
    stageFrame: document.getElementById("stageFrame"),
    backToFishLink: document.getElementById("backToFishLink"),
    ownMedalLabel: document.getElementById("ownMedalLabel"),
    medalValue: document.getElementById("medalValue"),
    refillBtn: document.getElementById("refillBtn"),
    jpPoolValue: document.getElementById("jpPoolValue"),
    stampCountText: document.getElementById("stampCountText"),
    stampBarFill: document.getElementById("stampBarFill"),
    modePill: document.getElementById("modePill"),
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
    betSummaryTag: document.getElementById("betSummaryTag"),
    menuGrid: document.getElementById("menuGrid"),
    customBuilder: document.getElementById("customBuilder"),
    cbClearBtn: document.getElementById("cbClearBtn"),
    cbNetaPalette: document.getElementById("cbNetaPalette"),
    cbSlots: document.getElementById("cbSlots"),
    cbTypeLabel: document.getElementById("cbTypeLabel"),
    cbPayLabel: document.getElementById("cbPayLabel"),
    cbAddPlateBtn: document.getElementById("cbAddPlateBtn"),
    betOrderStrip: document.getElementById("betOrderStrip"),
    autoOrderBtn: document.getElementById("autoOrderBtn"),
    clearOrderBtn: document.getElementById("clearOrderBtn"),
    confirmOrderBtn: document.getElementById("confirmOrderBtn"),
    livePlatesPanel: document.getElementById("livePlatesPanel"),
    livePhaseTitle: document.getElementById("livePhaseTitle"),
    fcLiveBadge: document.getElementById("fcLiveBadge"),
    livePlatesList: document.getElementById("livePlatesList"),
    freeChoicePanel: document.getElementById("freeChoicePanel"),
    fcSubText: document.getElementById("fcSubText"),
    fcNetaGrid: document.getElementById("fcNetaGrid"),
    fcPlatesPreview: document.getElementById("fcPlatesPreview"),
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

  let netMode = "local"; // "local" | "host" | "guest"
  let mySeatIdx = 0;
  let activeLocalSeat = 0;
  let guestRtpMode = "normal";
  let guestSpeedMode = "normal";
  let onlineBringMedals = true;

  // "BET" | "BALL_1_3" | "FREE_CHOICE" | "BALL_4_5" | "OYAJI_SP_BET" | "OYAJI_SP_BALL" | "PAYOUT"
  let phase = "BET";
  let activeCat = "all";
  let customDraft = [];

  let roundBoard = null;
  let roundMenu = [];
  let ballNumber = 0;
  let ballHistory = [];
  let hitNetaCountsGlobal = {};
  let spTriggered = false;
  let spBoard = null;
  let currentFcSeat = 0;

  // 各席データ（platesは { sig, menuUid, type, title, netas, baseBet, basePayout, mult, stack(1..10), won }）
  function makeSeat(idx) {
    return {
      idx, active: idx === 0, name: GS.PLAYER_THEMES[idx].label,
      medals: GS.INITIAL_MEDALS, stamps: 0, stampProg: 0,
      plates: [],
      hasFreeChoice: false,
      fcRolled: false,
      fcPickedNeta: null,
      spBet: "none",
      ready: false,
      roundWinTotal: 0,
      roundBingoWin: 0,
      roundLines: []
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
    toastTimer = setTimeout(() => el.netToast.classList.add("hidden"), ms || 2600);
  }
  function showWheelBanner(title, sub, ms) {
    el.wheelBannerTitle.textContent = title; el.wheelBannerSub.textContent = sub || "";
    el.wheelBanner.classList.remove("hidden");
    if (bannerTimer) clearTimeout(bannerTimer);
    if (ms !== 0) bannerTimer = setTimeout(() => el.wheelBanner.classList.add("hidden"), ms || 2000);
  }
  function hideWheelBanner() { if (bannerTimer) clearTimeout(bannerTimer); el.wheelBanner.classList.add("hidden"); }
  function showOyajiGag(line, ms) {
    el.oyajiGagText.textContent = line; el.oyajiGagBox.classList.remove("hidden");
    if (gagTimer) clearTimeout(gagTimer);
    gagTimer = setTimeout(() => el.oyajiGagBox.classList.add("hidden"), ms || 2400);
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

  function getSeatTotals(seat) {
    let plates = 0, bet = 0;
    seat.plates.forEach((p) => { plates += p.stack; bet += p.baseBet * p.stack; });
    return { plates, bet };
  }

  // マルチセット（重複個数ベース）ヒット＆リーチ判定
  function getSeatEffectiveHitCounts(seat) {
    const counts = Object.assign({}, hitNetaCountsGlobal);
    if (seat.fcPickedNeta) counts[seat.fcPickedNeta] = (counts[seat.fcPickedNeta] || 0) + 1;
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
      if (missing.length === 1) missing.forEach((m) => reach.add(m));
    });
    return Array.from(reach);
  }

  function getOpenPocketCountForNeta(netaId) {
    let c = 0;
    for (let i = 0; i < GS.NUM_POCKETS; i++) {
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
    const unit = getModeObj().stampBetUnit || 15;
    seat.stampProg += betAmount;
    let gained = 0;
    while (seat.stampProg >= unit) {
      seat.stampProg -= unit;
      if (seat.stamps < GS.STAMP_MAX) { seat.stamps++; gained++; }
    }
    if (gained > 0 && GS.Audio) GS.Audio.playStamp();
  }

  // =========================================================================
  // ラウンド進行（BET → 1-3球 → フリーチョイス判定[舟90%/ゲタ20%] → 4-5球 → おやじSP → PAYOUT）
  // =========================================================================
  function startNewRound(remoteInit) {
    clearPhaseTimer(); hideWheelBanner();
    el.oyajiGagBox.classList.add("hidden");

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
      roundBoard = GS.generateRoundBoard();
      roundMenu = GS.generateRoundMenu(roundBoard, mode);
    }
    GS.Wheel.resetRound(roundBoard);

    seats.forEach((s) => {
      s.plates = []; s.hasFreeChoice = false; s.fcRolled = false; s.fcPickedNeta = null;
      s.spBet = "none"; s.ready = false; s.roundWinTotal = 0; s.roundBingoWin = 0; s.roundLines = [];
    });

    if (isHost()) {
      GS.Network.broadcast({ t: "round_init", board: roundBoard, menu: roundMenu, jpPool: save.jpPool, seats: serializeSeatsForNet() });
    }
    renderAllUI();
  }

  // 同じお皿は最大10皿まで重ねがけ (+1皿 / -1皿)
  function _addStackHost(seatIdx, sig, typeId, title, netas, menuUid) {
    const seat = seats[seatIdx];
    if (!seat || !seat.active) return;
    const req = GS.countArray(netas);
    for (const k in req) if (req[k] > (roundBoard.netaCounts[k] || 0)) return;

    const q = GS.calcPlateQuote(typeId, netas, roundBoard.netaCounts, getModeObj());
    if (seat.medals < q.baseBet) {
      if (seatIdx === getFocusSeatIdx()) showToast("メダルが足りません！（不足時は+300補充）");
      return;
    }

    const existing = seat.plates.find((p) => p.sig === sig);
    if (existing) {
      if (existing.stack >= GS.MAX_STACK_PER_DISH) {
        if (seatIdx === getFocusSeatIdx()) showToast("同じお皿は最大" + GS.MAX_STACK_PER_DISH + "皿まで重ねがけできます！");
        return;
      }
      seat.medals -= q.baseBet;
      existing.stack++;
    } else {
      if (seat.plates.length >= GS.MAX_UNIQUE_DISHES) {
        if (seatIdx === getFocusSeatIdx()) showToast("1ラウンド最大" + GS.MAX_UNIQUE_DISHES + "種類まで注文できます！");
        return;
      }
      seat.medals -= q.baseBet;
      seat.plates.push({
        sig, menuUid: menuUid || null,
        type: typeId, title, netas: netas.slice(),
        baseBet: q.baseBet, basePayout: q.payout, mult: q.mult,
        stack: 1, won: false
      });
    }

    if (GS.Audio) GS.Audio.playPlateBuy(typeId);
    persistSeatsToSave();
    if (isHost()) broadcastSeatsState();
    renderAllUI();
  }

  function _subStackHost(seatIdx, sig) {
    const seat = seats[seatIdx];
    if (!seat || !seat.active) return;
    const idx = seat.plates.findIndex((p) => p.sig === sig);
    if (idx === -1) return;
    const pl = seat.plates[idx];
    seat.medals += pl.baseBet;
    pl.stack--;
    if (pl.stack <= 0) seat.plates.splice(idx, 1);
    if (GS.Audio) GS.Audio.playClick();
    persistSeatsToSave();
    if (isHost()) broadcastSeatsState();
    renderAllUI();
  }

  function addMenuDish(seatIdx, dishUid) {
    if (phase !== "BET") return;
    const dish = roundMenu.find((d) => d.uid === dishUid);
    if (!dish) return;
    if (isGuest() && seatIdx === mySeatIdx) { GS.Network.sendToHost({ t: "buy", uid: dishUid }); return; }
    _addStackHost(seatIdx, dish.sig, dish.type, dish.title, dish.netas, dish.uid);
  }

  function subDishStack(seatIdx, sig) {
    if (phase !== "BET") return;
    if (isGuest() && seatIdx === mySeatIdx) { GS.Network.sendToHost({ t: "sub", sig }); return; }
    _subStackHost(seatIdx, sig);
  }

  function addCustomDish(seatIdx, netas) {
    if (phase !== "BET") return;
    if (!Array.isArray(netas) || netas.length < 1 || netas.length > 5 || netas.length === 4) return;
    if (isGuest() && seatIdx === mySeatIdx) { GS.Network.sendToHost({ t: "buy_custom", netas: netas.slice() }); return; }
    const typeId = GS.getDishTypeByLen(netas.length);
    const sig = typeId + ":" + netas.slice().sort().join(",");
    const title = "お好み" + GS.PLATE_TYPES[typeId].name;
    _addStackHost(seatIdx, sig, typeId, title, netas, null);
  }

  function clearPlatesForSeat(seatIdx) {
    if (phase !== "BET") return;
    if (isGuest() && seatIdx === mySeatIdx) { GS.Network.sendToHost({ t: "clear_order" }); return; }
    const seat = seats[seatIdx];
    if (!seat || seat.plates.length === 0) return;
    const tot = getSeatTotals(seat);
    seat.medals += tot.bet;
    seat.plates = []; seat.ready = false;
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
      if (d && seat.medals >= d.baseBet) addMenuDish(seatIdx, d.uid);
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
        const tot = getSeatTotals(s);
        if (tot.bet > 0) {
          addStampProgress(s, tot.bet);
          save.jpPool = Math.min(GS.JP_MAX, Math.round(save.jpPool + tot.bet * (mode.jpContrib || 0.022)));
        }
        // フリーチョイス抽選（舟盛注文→90%、ゲタ盛のみ→20%、丸皿のみ→0%：外れることもある！）
        const hasFune = s.plates.some((p) => p.type === "fune");
        const hasGeta = s.plates.some((p) => p.type === "geta");
        const fcProb = hasFune ? mode.fcFune : (hasGeta ? mode.fcGeta : 0);
        s.fcRolled = fcProb > 0;
        s.hasFreeChoice = fcProb > 0 && Math.random() < fcProb;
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
      showWheelBanner("おやじSP確定!!", "5球終了後に6球目EX抽選！", 2000);
    } else {
      hitNetaCountsGlobal[content] = (hitNetaCountsGlobal[content] || 0) + 1;
      GS.Storage.recordNetaHit(content);
      evaluateAllPlates();
    }

    if (isHost()) GS.Network.broadcast({ t: "ball_settle", pocketIdx, num, isGold: false, content, seats: serializeSeatsForNet() });
    updateWheelReachHighlights();
    renderAllUI();

    const waitMs = getSpeedMode() === "fast" ? 540 : 980;
    phaseTimer = setTimeout(() => {
      if (num < 3) beginBallDraw(num + 1);
      else if (num === 3) {
        const holders = getActiveSeats().filter((s) => s.hasFreeChoice && !s.fcPickedNeta);
        if (holders.length > 0) {
          startFreeChoicePhase(holders);
        } else {
          // ゲタ/舟盛を買っていたのにフリーチョイスが外れたことを分かりやすく表示
          const focus = seats[getFocusSeatIdx()];
          if (focus && focus.fcRolled && !focus.hasFreeChoice) {
            showToast("フリーチョイス不発… 第4球へ！", 1800);
          }
          beginBallDraw(4);
        }
      } else if (num < 5) beginBallDraw(num + 1);
      else {
        if (spTriggered) startOyajiSpBetPhase();
        else finishRoundToPayout();
      }
    }, waitMs);
  }

  function evaluateAllPlates() {
    let anyHit = false, anyReach = false, anyBigBingo = false, anyBingo = false;
    getActiveSeats().forEach((seat) => {
      const hits = getSeatEffectiveHitCounts(seat);
      seat.plates.forEach((pl) => {
        if (pl.won) return;
        const missing = getMissingNetasForPlate(pl, hits);
        if (missing.length === 0) {
          pl.won = true;
          const totalPay = pl.basePayout * pl.stack;
          seat.medals += totalPay;
          seat.roundWinTotal += totalPay;
          seat.roundBingoWin += totalPay;
          seat.roundLines.push({ label: "🍣 " + pl.title + (pl.stack > 1 ? " ×" + pl.stack + "皿" : ""), val: totalPay });
          save.stats.totalBingos++;
          GS.Storage.recordBestWin(totalPay);
          anyBingo = true; if (totalPay >= 100) anyBigBingo = true;
        } else if (missing.length === 1) anyReach = true;
        else if (missing.length < pl.netas.length) anyHit = true;
      });
    });
    if (anyBingo) {
      if (GS.Audio) GS.Audio.playBingo(anyBigBingo);
      showWheelBanner("ビンゴ達成!!", anyBigBingo ? "ガッポリ大当たり!!" : "おめでとう!!", 1400);
    } else if (anyReach || anyHit) {
      if (GS.Audio) GS.Audio.playHitMatch(anyReach);
    }
    persistSeatsToSave();
  }

  // =========================================================================
  // 3球後：フリーチョイス
  // =========================================================================
  function startFreeChoicePhase(holders) {
    phase = "FREE_CHOICE";
    currentFcSeat = holders[0].idx;
    if (!isOnline()) activeLocalSeat = currentFcSeat;
    GS.Wheel.freeChoiceEnabled = true;
    if (GS.Audio) GS.Audio.playFreeChoiceStart();
    showWheelBanner("★ フリーチョイス発動!!", "好きなネタを1つ選ぼう！", 2000);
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
    evaluateAllPlates();
    updateWheelReachHighlights();
    if (isHost()) broadcastSeatsState();

    const remaining = getActiveSeats().filter((s) => s.hasFreeChoice && !s.fcPickedNeta);
    if (remaining.length === 0) {
      GS.Wheel.freeChoiceEnabled = false; renderAllUI();
      phaseTimer = setTimeout(() => beginBallDraw(4), 600);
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
        const val = pl.basePayout * pl.stack;
        if (missing.length === 1) score += val * 14;
        else if (missing.length === 2) score += val * 2.5;
        else score += val * 0.4;
      });
      if (score > bestScore) { bestScore = score; bestNeta = id; }
    });
    if (bestNeta) pickFreeChoiceNeta(seatIdx, bestNeta);
  }

  // =========================================================================
  // おやじスペシャル（空き11ポケット・JP1 / プリン3 / ボーナス2-4 / ギャグ残り・漁なし！）
  // =========================================================================
  function buildOyajiSpBoard() {
    const openIndices = [];
    for (let i = 0; i < GS.NUM_POCKETS; i++) if (!GS.Wheel.occupied[i]) openIndices.push(i);
    const mode = getModeObj();
    const tokens = ["jp", "pudding", "pudding", "pudding"];
    const bonusN = mode.bonusPocketCount || 2;
    for (let i = 0; i < bonusN; i++) tokens.push("bonus");
    while (tokens.length < openIndices.length) tokens.push("gag");
    for (let i = tokens.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = tokens[i]; tokens[i] = tokens[j]; tokens[j] = t; }
    const board = new Array(GS.NUM_POCKETS).fill(null);
    openIndices.forEach((pIdx, k) => { board[pIdx] = tokens[k]; });
    return board;
  }

  function startOyajiSpBetPhase() {
    phase = "OYAJI_SP_BET"; save.stats.spCount++;
    spBoard = buildOyajiSpBoard(); GS.Wheel.setOyajiSpBoard(spBoard);
    seats.forEach((s) => { s.spBet = "none"; s.ready = false; });
    if (GS.Audio) GS.Audio.playOyajiSpIntro();
    showWheelBanner("🔥 おやじスペシャル!!", "スタンプでプリン・JPに賭けられるぞ！", 2200);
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
    if (spType === "bonus") {
      // スタンプ不要の嬉しい当たり枠：お小遣い＋今回ビンゴ配当があればさらに50%上乗せ！
      const baseGift = GS.BONUS_REWARDS[Math.floor(Math.random() * GS.BONUS_REWARDS.length)];
      getActiveSeats().forEach((s) => {
        const extra = s.roundBingoWin > 0 ? Math.round(s.roundBingoWin * 0.5) : 0;
        const totalGift = baseGift + extra;
        s.medals += totalGift;
        s.roundWinTotal += totalGift;
        s.roundLines.push({ label: extra > 0 ? "💰 おやじボーナス(お小遣い+配当UP!)" : "💰 おやじボーナス!", val: totalGift });
        GS.Storage.recordBestWin(totalGift);
      });
      save.stats.bonusWins = (save.stats.bonusWins || 0) + 1;
      if (GS.Audio) GS.Audio.playOyajiBonus();
      showWheelBanner("💰 おやじボーナス!! +" + baseGift + "枚〜", "おやじからの太っ腹サービス！", 2200);
      persistSeatsToSave();
      if (isHost()) GS.Network.broadcast({ t: "sp_outcome", spType, reward: baseGift, anyWon: true, seats: serializeSeatsForNet() });
      phaseTimer = setTimeout(() => finishRoundToPayout(), 2200);
    } else if (spType === "pudding") {
      const reward = GS.PUDDING_REWARDS[Math.floor(Math.random() * GS.PUDDING_REWARDS.length)];
      let anyWon = false;
      getActiveSeats().forEach((s) => {
        if (s.spBet === "pudding") {
          anyWon = true; s.medals += reward; s.roundWinTotal += reward;
          s.roundLines.push({ label: "🍮 プリン獲得!!", val: reward });
          save.stats.puddingWins++; GS.Storage.recordBestWin(reward);
        }
      });
      if (anyWon) { if (GS.Audio) GS.Audio.playPuddingWin(); showWheelBanner("🍮 プリン獲得!! +" + reward + "枚", "スタンプ5個が大当たり！", 2400); }
      else { if (GS.Audio) GS.Audio.playOyajiGag(); showWheelBanner("🍮 プリンポケット！", "賭けていなかったため獲得なし…", 2100); }
      persistSeatsToSave();
      if (isHost()) GS.Network.broadcast({ t: "sp_outcome", spType, reward, anyWon, seats: serializeSeatsForNet() });
      phaseTimer = setTimeout(() => finishRoundToPayout(), 2300);
    } else if (spType === "jp") {
      const jpAmount = save.jpPool; let anyWon = false;
      getActiveSeats().forEach((s) => {
        if (s.spBet === "jp") {
          anyWon = true; s.medals += jpAmount; s.roundWinTotal += jpAmount;
          s.roundLines.push({ label: "👑 おやじJACKPOT!!", val: jpAmount });
          save.stats.jpWins++; GS.Storage.recordBestWin(jpAmount);
        }
      });
      if (anyWon) { save.jpPool = GS.JP_BASE; if (GS.Audio) GS.Audio.playJackpotFanfare(); showWheelBanner("👑 おやじJP!! +" + jpAmount.toLocaleString() + "枚!!", "ガッポリ大爆発!!", 3200); }
      else { if (GS.Audio) GS.Audio.playOyajiGag(); showWheelBanner("👑 おやじJPポケット！", "スタンプ10個賭けていれば " + jpAmount.toLocaleString() + "枚…！", 2500); }
      persistSeatsToSave();
      if (isHost()) GS.Network.broadcast({ t: "sp_outcome", spType, reward: jpAmount, anyWon, jpPool: save.jpPool, seats: serializeSeatsForNet() });
      phaseTimer = setTimeout(() => finishRoundToPayout(), anyWon ? 3000 : 2300);
    } else {
      const gag = GS.OYAJI_GAGS[Math.floor(Math.random() * GS.OYAJI_GAGS.length)];
      GS.Storage.recordGag(gag.id);
      if (GS.Audio) GS.Audio.playOyajiGag();
      const dur = save.settings.skipGag ? 1050 : 2300;
      showOyajiGag(gag.line, dur);
      if (isHost()) GS.Network.broadcast({ t: "sp_outcome", spType: "gag", gagId: gag.id, gagLine: gag.line });
      phaseTimer = setTimeout(() => finishRoundToPayout(), dur + 150);
    }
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
      plates: s.plates, hasFreeChoice: s.hasFreeChoice, fcRolled: s.fcRolled, fcPickedNeta: s.fcPickedNeta,
      spBet: s.spBet, ready: s.ready, roundWinTotal: s.roundWinTotal, roundBingoWin: s.roundBingoWin, roundLines: s.roundLines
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
    clearPhaseTimer(); el.onlineStrip.classList.add("hidden");
    loadLocalSeatsFromSave(); renderOnlineLobby();
    el.titleOverlay.classList.remove("hidden"); el.settingsModal.classList.add("hidden");
    syncSettingsUI(); renderAllUI();
    if (toastMsg) showToast(toastMsg, 3000);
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
        } else if (msg.t === "buy") addMenuDish(seatIdx, msg.uid);
        else if (msg.t === "sub") subDishStack(seatIdx, msg.sig);
        else if (msg.t === "buy_custom") addCustomDish(seatIdx, msg.netas);
        else if (msg.t === "clear_order") clearPlatesForSeat(seatIdx);
        else if (msg.t === "ready") {
          s.ready = true; broadcastSeatsState(); renderAllUI();
          if (phase === "BET" && getActiveSeats().every((x) => x.ready)) beginBallDraw(1);
        } else if (msg.t === "fc_pick") pickFreeChoiceNeta(seatIdx, msg.netaId);
        else if (msg.t === "sp_bet") { setSpBetForSeat(seatIdx, msg.choice); broadcastSeatsState(); }
        else if (msg.t === "sp_ready") {
          s.ready = true; broadcastSeatsState();
          if (phase === "OYAJI_SP_BET" && getActiveSeats().every((x) => x.ready)) launchExBall();
        } else if (msg.t === "refill") {
          if (s.medals < GS.REFILL_THRESHOLD) { s.medals += GS.REFILL_AMOUNT; broadcastSeatsState(); renderAllUI(); }
        }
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
            if (isSp) { spTriggered = true; showWheelBanner("おやじSP確定!!", "5球後にEX抽選！", 2000); }
            else { hitNetaCountsGlobal[msg.content] = (hitNetaCountsGlobal[msg.content] || 0) + 1; GS.Storage.recordNetaHit(msg.content); }
            if (msg.seats) applySeatsFromNet(msg.seats);
          }
          renderAllUI();
        } else if (msg.t === "fc_start") {
          phase = "FREE_CHOICE"; GS.Wheel.freeChoiceEnabled = seats[mySeatIdx].hasFreeChoice && !seats[mySeatIdx].fcPickedNeta;
          if (GS.Audio) GS.Audio.playFreeChoiceStart();
          showWheelBanner("★ フリーチョイス発動!!", "好きなネタを選ぼう！", 2000); renderAllUI();
        } else if (msg.t === "sp_init") {
          phase = "OYAJI_SP_BET"; spBoard = msg.spBoard; save.jpPool = msg.jpPool || save.jpPool;
          GS.Wheel.setOyajiSpBoard(spBoard); if (GS.Audio) GS.Audio.playOyajiSpIntro();
          showWheelBanner("🔥 おやじスペシャル!!", "スタンプ賭けを選んで発射！", 2200); renderAllUI();
        } else if (msg.t === "sp_outcome") {
          if (msg.seats) applySeatsFromNet(msg.seats); if (msg.jpPool) save.jpPool = msg.jpPool;
          if (msg.spType === "gag") { GS.Storage.recordGag(msg.gagId); if (GS.Audio) GS.Audio.playOyajiGag(); showOyajiGag(msg.gagLine, save.settings.skipGag ? 1050 : 2300); }
          else if (msg.spType === "bonus") { if (GS.Audio) GS.Audio.playOyajiBonus(); showWheelBanner("💰 おやじボーナス!! +" + msg.reward + "枚〜", "", 2200); }
          else if (msg.spType === "pudding") { if (msg.anyWon) { if (GS.Audio) GS.Audio.playPuddingWin(); showWheelBanner("🍮 プリン獲得!! +" + msg.reward + "枚", "", 2400); } else showWheelBanner("🍮 プリンポケット！", "賭けていなかったため獲得なし…", 2000); }
          else if (msg.spType === "jp") { if (msg.anyWon) { if (GS.Audio) GS.Audio.playJackpotFanfare(); showWheelBanner("👑 おやじJP!! +" + msg.reward.toLocaleString() + "枚!!", "", 3000); } else showWheelBanner("👑 おやじJPポケット！", "スタンプ10個賭けていれば…！", 2400); }
          renderAllUI();
        } else if (msg.t === "payout") {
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
  // UIレンダリング（1行スッキリHUD・10皿重ねがけカード・抽選中フルサイズライブ表示）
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
    el.ownMedalLabel.textContent = focus.name;
    el.medalValue.textContent = focus.medals.toLocaleString();
    el.refillBtn.classList.toggle("hidden", focus.medals >= GS.REFILL_THRESHOLD);
    el.jpPoolValue.textContent = save.jpPool.toLocaleString();
    el.stampCountText.textContent = focus.stamps + "/10";
    el.stampBarFill.style.width = Math.round((focus.stamps / GS.STAMP_MAX) * 100) + "%";
    el.modePill.textContent = mode.shortLabel;
    el.modePill.className = "mode-pill " + mode.cssClass;
    el.muteQuickBtn.textContent = save.settings.muted ? "🔇" : "🔊";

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
        const tot = getSeatTotals(s);
        const b = document.createElement("button"); b.type = "button";
        b.className = "seat-tab" + (s.idx === activeLocalSeat ? " active" : "");
        b.style.setProperty("--sc", GS.PLAYER_THEMES[s.idx].color);
        b.textContent = s.name + " " + s.medals + "枚 (" + tot.plates + "皿)";
        b.addEventListener("click", () => { activeLocalSeat = s.idx; updateWheelReachHighlights(); renderAllUI(); });
        el.localSeatTabs.appendChild(b);
      });
    } else el.localSeatTabs.classList.add("hidden");

    el.ballHistoryBar.innerHTML = "";
    if (ballHistory.length === 0) {
      const c = document.createElement("span"); c.className = "ball-chip";
      c.textContent = (roundBoard ? roundBoard.patternName : "") + " / 16ポケット(反時計回り)";
      el.ballHistoryBar.appendChild(c);
    } else {
      ballHistory.forEach((h) => {
        const c = document.createElement("span");
        c.className = "ball-chip" + (h.isSp ? " sp" : "") + (h.isGold ? " gold" : "");
        c.textContent = (h.num === "EX" ? "EX:" : h.num + ":") + h.content;
        el.ballHistoryBar.appendChild(c);
      });
    }

    const isRolling = phase === "BALL_1_3" || phase === "BALL_4_5" || phase === "OYAJI_SP_BALL";
    el.betPanel.classList.toggle("hidden", phase !== "BET");
    el.livePlatesPanel.classList.toggle("hidden", !isRolling);
    el.freeChoicePanel.classList.toggle("hidden", phase !== "FREE_CHOICE");
    el.oyajiSpPanel.classList.toggle("hidden", phase !== "OYAJI_SP_BET");
    el.payoutPanel.classList.toggle("hidden", phase !== "PAYOUT");

    if (phase === "BET") renderBetPanel(focus);
    else if (isRolling) renderLivePlatesPanel(focus);
    else if (phase === "FREE_CHOICE") renderFreeChoicePanel(focus);
    else if (phase === "OYAJI_SP_BET") renderOyajiSpPanel(focus);
    else if (phase === "PAYOUT") renderPayoutPanel(focus);

    updateWheelReachHighlights();
  }

  function renderBetPanel(focus) {
    const canBuy = !(isGuest() && focus.ready);
    const tot = getSeatTotals(focus);
    el.betSummaryTag.textContent = tot.plates + "皿 / " + tot.bet + "枚";

    const isCustom = activeCat === "custom";
    el.menuGrid.classList.toggle("hidden", isCustom);
    el.customBuilder.classList.toggle("hidden", !isCustom);

    if (isCustom) {
      renderCustomBuilder(focus, canBuy);
    } else {
      el.menuGrid.innerHTML = "";
      const filtered = roundMenu.filter((d) => activeCat === "all" || d.type === activeCat);
      const stackBySig = {};
      focus.plates.forEach((p) => { stackBySig[p.sig] = p.stack; });

      filtered.forEach((d) => {
        const st = stackBySig[d.sig] || 0;
        const card = document.createElement("div");
        card.className = "dish-card type-" + d.type + (st > 0 ? " stacked" : "");
        card.setAttribute("role", "button");
        const iconsHtml = d.netas.map((nid) => '<img src="' + GS.SushiArt.getDataURL(nid) + '" alt="' + GS.NETA_MAP[nid].name + '" />').join("");
        const payNow = st > 0 ? (d.basePayout * st) : d.basePayout;
        const stackHtml = st > 0
          ? '<span class="stack-ctrl"><span class="stack-badge">×' + st + '皿</span><button type="button" class="stack-minus-btn" data-sub="' + d.sig + '" title="1皿減らす">−</button></span>'
          : '<span class="dish-mult">×' + d.mult + '倍</span>';

        card.innerHTML =
          '<div class="dish-top"><span class="dish-name">' + d.title + '</span><span class="dish-bet">' + d.baseBet + '枚</span></div>' +
          '<div class="dish-icons">' + iconsHtml + '</div>' +
          '<div class="dish-foot"><span class="dish-pay">→ ' + payNow.toLocaleString() + '枚</span>' + stackHtml + '</div>';

        card.addEventListener("click", (e) => {
          if (!canBuy) return;
          const minusBtn = e.target.closest("button[data-sub]");
          if (minusBtn) { e.stopPropagation(); subDishStack(focus.idx, minusBtn.dataset.sub); return; }
          addMenuDish(focus.idx, d.uid);
        });
        el.menuGrid.appendChild(card);
      });
    }

    // 注文済みコンパクト横バー（タップで1皿減らせる）
    el.betOrderStrip.innerHTML = "";
    if (focus.plates.length === 0) {
      el.betOrderStrip.innerHTML = '<span class="empty-strip-msg">タップで注文・同じお皿は10皿まで重ねがけOK！</span>';
    } else {
      focus.plates.forEach((p) => {
        const chip = document.createElement("span");
        chip.className = "order-chip";
        chip.title = "タップで1皿減らす";
        chip.textContent = p.title + " ×" + p.stack + " (" + (p.baseBet * p.stack) + "枚) ✕";
        chip.addEventListener("click", () => { if (canBuy) subDishStack(focus.idx, p.sig); });
        el.betOrderStrip.appendChild(chip);
      });
    }

    el.autoOrderBtn.disabled = !canBuy;
    el.clearOrderBtn.disabled = !canBuy || focus.plates.length === 0;
    if (isGuest() && focus.ready) { el.confirmOrderBtn.textContent = "準備OK（ホスト発射待ち）"; el.confirmOrderBtn.disabled = true; }
    else if (el.confirmOrderBtn.dataset.forceStart === "1") { el.confirmOrderBtn.textContent = "今すぐ発射！"; el.confirmOrderBtn.disabled = false; }
    else { el.confirmOrderBtn.textContent = (isGuest() ? "準備OK！(" : "発射！(") + tot.bet + "枚)"; el.confirmOrderBtn.disabled = false; }
  }

  function renderCustomBuilder(focus, canBuy) {
    if (!roundBoard) return;
    const draftCounts = GS.countArray(customDraft);
    const boardCounts = roundBoard.netaCounts;
    const netaList = roundBoard.orderIds || Object.keys(boardCounts);

    el.cbNetaPalette.innerHTML = "";
    netaList.forEach((id) => {
      const spec = GS.NETA_MAP[id], maxOnBoard = boardCounts[id] || 0, used = draftCounts[id] || 0;
      const bIdx = roundBoard.netaBlockMap ? (roundBoard.netaBlockMap[id] || 0) : 0;
      const pal = GS.BLOCK_COLORS[bIdx % GS.BLOCK_COLORS.length];
      const b = document.createElement("button"); b.type = "button"; b.className = "cb-neta-btn";
      b.style.setProperty("--bc", pal.border);
      b.disabled = !canBuy || customDraft.length >= 5 || used >= maxOnBoard;
      b.innerHTML = '<img src="' + GS.SushiArt.getDataURL(id) + '" alt="' + spec.name + '" />' +
        '<div><span>' + spec.short + '</span><span class="cb-cnt">' + maxOnBoard + '枠 (残' + (maxOnBoard - used) + ')</span></div>';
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
      el.cbTypeLabel.textContent = "1〜2貫:丸(3) / 3貫:ゲタ(5) / 5貫:舟(10)";
      el.cbPayLabel.textContent = "→ 0枚";
      el.cbAddPlateBtn.disabled = true;
    } else if (len === 4) {
      el.cbTypeLabel.textContent = "あと1貫追加で「舟盛(10枚)」に！";
      el.cbPayLabel.textContent = "4貫不可";
      el.cbAddPlateBtn.disabled = true;
    } else {
      const tId = GS.getDishTypeByLen(len);
      const q = GS.calcPlateQuote(tId, customDraft, boardCounts, getModeObj());
      el.cbTypeLabel.textContent = GS.PLATE_TYPES[tId].name + " (" + q.baseBet + "枚)";
      el.cbPayLabel.textContent = "→ " + q.payout.toLocaleString() + "枚 (×" + q.mult + ")";
      el.cbAddPlateBtn.disabled = !canBuy;
    }
  }

  function renderPlateRowsInto(container, focus) {
    container.innerHTML = "";
    if (focus.plates.length === 0) {
      container.innerHTML = '<div class="empty-strip-msg" style="text-align:center;padding:16px">注文皿なし（観戦中）</div>';
      return;
    }
    const hits = getSeatEffectiveHitCounts(focus);
    focus.plates.forEach((pl) => {
      const missing = getMissingNetasForPlate(pl, hits);
      const isReach = !pl.won && missing.length === 1;
      const row = document.createElement("div");
      row.className = "plate-row" + (pl.won ? " bingo" : isReach ? " reach" : "");
      const remHits = Object.assign({}, hits);
      let fcLeft = focus.fcPickedNeta;
      const netasHtml = pl.netas.map((nid) => {
        let cls = "";
        if (remHits[nid] && remHits[nid] > 0) {
          remHits[nid]--;
          if (fcLeft === nid) { cls = " free"; fcLeft = null; } else cls = " hit";
        }
        return '<span class="pr-neta-pill' + cls + '"><img src="' + GS.SushiArt.getDataURL(nid) + '" alt="" />' + GS.NETA_MAP[nid].short + '</span>';
      }).join("");
      const stTxt = pl.won ? "ビンゴ!!" : isReach ? "リーチ!!" : ("あと" + missing.length);
      const totalPay = pl.basePayout * pl.stack;
      row.innerHTML =
        '<div class="pr-left"><span class="pr-tag">' + GS.PLATE_TYPES[pl.type].name + ' ×' + pl.stack + '</span><div class="pr-netas">' + netasHtml + '</div></div>' +
        '<div class="pr-right"><span class="pr-pay">' + totalPay.toLocaleString() + '枚</span><span class="pr-status">' + stTxt + '</span></div>';
      container.appendChild(row);
    });
  }

  function renderLivePlatesPanel(focus) {
    el.livePhaseTitle.textContent = phase === "OYAJI_SP_BALL" ? "🔥 EXボール 抽選中!!" : ("第 " + ballNumber + " 球 抽選中… (残り " + (5 - ballNumber) + " 球)");
    // 3球目終了前まではフリーチョイス当落を隠してドキドキ感を演出！（獲得済みなら発動中/完了を表示）
    el.fcLiveBadge.classList.toggle("hidden", !(focus.hasFreeChoice && ballNumber >= 3));
    renderPlateRowsInto(el.livePlatesList, focus);
  }

  function renderFreeChoicePanel(focus) {
    const canPick = focus.hasFreeChoice && !focus.fcPickedNeta;
    el.fcSubText.textContent = canPick
      ? (focus.name + " のフリーチョイス！好きな空きネタを1つ選ぼう（盤面直タップOK）")
      : "他のプレイヤーのフリーチョイス選択を待っています…";
    el.fcNetaGrid.innerHTML = "";
    el.fcAutoPickBtn.disabled = !canPick;
    const reachSet = new Set(getReachNetasForSeat(focus));

    (roundBoard.orderIds || Object.keys(roundBoard.netaCounts)).forEach((id) => {
      const openCnt = getOpenPocketCountForNeta(id);
      if (openCnt <= 0) return;
      const n = GS.NETA_MAP[id], isHot = reachSet.has(id);
      const b = document.createElement("button"); b.type = "button";
      b.className = "fc-btn" + (isHot ? " hot" : ""); b.disabled = !canPick;
      b.innerHTML = '<img src="' + GS.SushiArt.getDataURL(id) + '" alt="' + n.name + '" />' +
        '<div><strong>' + n.name + '</strong><span class="fc-hint">' + (isHot ? "★即ビンゴ対象!!" : ("空き " + openCnt + "枠")) + '</span></div>';
      b.addEventListener("click", () => pickFreeChoiceNeta(focus.idx, id));
      el.fcNetaGrid.appendChild(b);
    });
    renderPlateRowsInto(el.fcPlatesPreview, focus);
  }

  function renderOyajiSpPanel(focus) {
    el.spPocketSummary.innerHTML = "";
    if (spBoard) {
      const counts = { jp: 0, pudding: 0, bonus: 0, gag: 0 };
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
      ["総ゲーム数", st.totalGames], ["総ビンゴ数", st.totalBingos], ["最高獲得", st.bestWin.toLocaleString()],
      ["おやじSP", st.spCount], ["ボーナス", st.bonusWins || 0], ["プリン / JP", st.puddingWins + " / " + st.jpWins]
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
      title: phase === "BET" ? "ご注文どうぞ" : phase === "FREE_CHOICE" ? "フリー!" : phase === "OYAJI_SP_BET" ? "おやじSP!!" : phase === "OYAJI_SP_BALL" ? "EX抽選!!" : phase === "PAYOUT" ? "お会計" : ("第" + ballNumber + "球"),
      sub: phase === "BET" ? (roundBoard ? roundBoard.patternName : "") : phase === "FREE_CHOICE" ? "1つタップ!" : phase === "OYAJI_SP_BET" ? "スタンプ賭け" : phase === "OYAJI_SP_BALL" ? "空き11枠!" : phase === "PAYOUT" ? ("+" + seats[getFocusSeatIdx()].roundWinTotal.toLocaleString() + "枚") : "抽選中…",
      extra: (phase === "BALL_1_3" || phase === "BALL_4_5") ? ("残り " + (5 - ballNumber) + " 球") : ""
    };
    GS.Wheel.render(wheelCtx, quality, centerInfo);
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
    el.cbClearBtn.addEventListener("click", () => { customDraft = []; renderAllUI(); });
    el.cbAddPlateBtn.addEventListener("click", () => {
      if (customDraft.length > 0 && customDraft.length !== 4) {
        addCustomDish(getFocusSeatIdx(), customDraft);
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
        roundMenu = GS.generateRoundMenu(roundBoard, getModeObj());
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
    initNetworkCallbacks();
    loadLocalSeatsFromSave();
    roundBoard = GS.generateRoundBoard();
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

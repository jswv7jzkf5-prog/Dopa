/* ギョ〜転！ガッポリすし Web — 和風アーケードWeb Audio効果音エンジン */
(function (global) {
  "use strict";
  const GS = (global.GS = global.GS || {});

  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let muted = false;
  let unlocked = false;

  function ensure() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.72;
      master.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 1.0);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    return ctx;
  }

  function tone(f0, f1, dur, type, vol, delay) {
    if (!ctx || muted || !unlocked) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(Math.max(30, f0), t0);
    if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol || 0.14, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.025);
  }

  function noise(filterType, freq, q, dur, vol, delay) {
    if (!ctx || !noiseBuf || muted || !unlocked) return;
    const t0 = ctx.currentTime + (delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = filterType || "bandpass"; f.frequency.setValueAtTime(freq, t0); f.Q.value = q || 1.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol || 0.1, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.025);
  }

  function taiko(delay, heavy) {
    tone(heavy ? 128 : 155, heavy ? 48 : 68, heavy ? 0.28 : 0.18, "sine", heavy ? 0.30 : 0.20, delay);
    noise("lowpass", 420, 1.0, 0.09, heavy ? 0.16 : 0.10, delay);
  }

  function clapper(delay) {
    // 拍子木（カンッ！）
    tone(1820, 1480, 0.055, "square", 0.075, delay);
    tone(2580, 2100, 0.045, "triangle", 0.08, delay);
    noise("bandpass", 2400, 3.5, 0.04, 0.12, delay);
  }

  GS.Audio = {
    unlock() {
      const c = ensure();
      if (!c) return;
      if (c.state === "suspended") c.resume().catch(() => {});
      if (!unlocked) {
        try { const b = c.createBuffer(1, 1, 22050); const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (_e) {}
        unlocked = true;
      }
      this.setMuted(muted);
    },
    setMuted(m) {
      muted = !!m;
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.03);
    },
    vibrate(pat) { try { if (global.navigator && global.navigator.vibrate) global.navigator.vibrate(pat); } catch (_e) {} },

    playClick() { tone(740, 880, 0.045, "triangle", 0.07); },
    playPlateBuy(type) {
      const base = type === "fune" ? 660 : type === "geta" ? 560 : 480;
      tone(base, base * 1.25, 0.08, "triangle", 0.11);
      noise("highpass", 2600, 1.5, 0.04, 0.06, 0.01);
    },
    playStamp() {
      taiko(0, false);
      tone(660, 990, 0.11, "sine", 0.11, 0.04);
    },
    playLaunch() {
      // 球発射のシュッ！＋カラン
      noise("bandpass", 1100, 1.2, 0.14, 0.11);
      tone(280, 620, 0.12, "triangle", 0.10);
    },
    playPinClack(intensity) {
      const f = 1450 + Math.random() * 520;
      tone(f, f * 0.72, 0.032, "triangle", 0.045 + (intensity || 0.5) * 0.045);
      noise("bandpass", 3100, 4.0, 0.025, 0.05);
    },
    playOccupiedBounce() {
      // 既に入っている玉に当たって弾かれる金属音！
      tone(1980, 1280, 0.065, "sine", 0.13);
      tone(2880, 2100, 0.045, "triangle", 0.08, 0.01);
      noise("highpass", 2800, 2.0, 0.03, 0.07);
    },
    playPocketDrop(isSp) {
      tone(520, 220, 0.09, "sine", 0.16);
      tone(980, 680, 0.07, "triangle", 0.10, 0.03);
      if (isSp) {
        clapper(0.06);
        clapper(0.18);
      }
    },
    playHitMatch(isReach) {
      tone(880, 1175, 0.13, "triangle", 0.13);
      if (isReach) {
        tone(1175, 1568, 0.18, "sine", 0.12, 0.08);
        taiko(0.06, false);
        this.vibrate(25);
      }
    },
    playBingo(isBig) {
      // 和風お祭りペンタトニック（ドレミソラド）
      const notes = isBig ? [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5];
      taiko(0, isBig);
      clapper(0.04);
      notes.forEach((f, i) => tone(f, f * 1.01, 0.28, "triangle", 0.13, i * 0.055));
      this.vibrate(isBig ? [40, 25, 60] : 30);
    },
    playFreeChoiceStart() {
      clapper(0);
      [587.33, 783.99, 987.77, 1174.66].forEach((f, i) => tone(f, f, 0.22, "sine", 0.11, i * 0.06));
    },
    playFreeChoicePick() {
      tone(784, 1568, 0.16, "triangle", 0.14);
      clapper(0.03);
    },
    playOyajiSpIntro() {
      // へいらっしゃい！おやじスペシャル!!
      taiko(0, true); taiko(0.16, true); clapper(0.32); clapper(0.46);
      [392, 440, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, f * 1.01, 0.34, "sawtooth", 0.09, 0.34 + i * 0.06));
      this.vibrate([50, 30, 50, 30, 90]);
    },
    playOyajiGag() {
      // ズコッ！チーン
      tone(420, 140, 0.28, "sawtooth", 0.13);
      tone(1320, 1290, 0.45, "sine", 0.09, 0.32);
    },
    playPuddingWin() {
      // ぷるん♪ ファンファーレ
      tone(440, 660, 0.14, "sine", 0.14);
      tone(587, 880, 0.14, "sine", 0.13, 0.09);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, f * 1.01, 0.32, "triangle", 0.13, 0.18 + i * 0.06));
      this.vibrate([30, 20, 60]);
    },
    playJackpotFanfare() {
      taiko(0, true); taiko(0.18, true); clapper(0.34); clapper(0.48);
      const chord = [523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.5, 1567.98, 2093];
      chord.forEach((f, i) => {
        tone(f, f * 1.008, 0.72, "triangle", 0.14, 0.32 + i * 0.065);
        tone(f * 0.5, f * 0.5, 0.75, "sine", 0.10, 0.32 + i * 0.065);
      });
      this.vibrate([80, 40, 80, 40, 160]);
    },
    playFishingStart(isTairyo) {
      taiko(0, true); clapper(0.14);
      if (isTairyo) {
        taiko(0.24, true); clapper(0.36); clapper(0.48);
        [523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((f, i) => tone(f, f * 1.02, 0.35, "triangle", 0.13, 0.25 + i * 0.055));
      } else {
        [440, 587.33, 659.25, 880].forEach((f, i) => tone(f, f, 0.26, "triangle", 0.11, 0.16 + i * 0.06));
      }
    },
    playHookShot() {
      tone(620, 240, 0.09, "triangle", 0.09);
      noise("bandpass", 1500, 1.5, 0.06, 0.06);
    },
    playNetCast() {
      noise("bandpass", 920, 0.9, 0.18, 0.13);
      tone(340, 160, 0.15, "sine", 0.11);
    },
    playFishCatch(isReachNeta) {
      tone(980, 1380, 0.11, "sine", 0.10);
      if (isReachNeta) {
        taiko(0.02, false);
        tone(1046.5, 1568, 0.22, "triangle", 0.14, 0.05);
        this.vibrate([25, 15, 45]);
      }
    },
    playCoinCascade(count) {
      const n = Math.min(12, Math.max(3, Math.ceil((count || 20) / 25)));
      for (let i = 0; i < n; i++) {
        tone(1180 + i * 42, 1460 + i * 45, 0.09, "sine", 0.075, i * 0.048);
      }
    }
  };
})(window);

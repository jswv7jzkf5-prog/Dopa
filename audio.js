/* フィッシュハンター Web DX — Web Audio API 効果音＆ステージ環境音（コンボ/フィーバー/6段レーザー/昇格） */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});

  let ctx = null;
  let masterGain = null;
  let ambientGain = null;
  let noiseBuffer = null;
  let ambientNodes = null;
  let currentAmbientType = null;
  let muted = false;
  let unlocked = false;

  let coinPitchStep = 0;
  let lastCoinTime = 0;

  function ensureContext() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.72;
      masterGain.connect(ctx.destination);

      ambientGain = ctx.createGain();
      ambientGain.gain.value = muted ? 0 : 0.14;
      ambientGain.connect(masterGain);

      const len = Math.floor(ctx.sampleRate * 1.5);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  }

  function stopAmbient() {
    if (!ambientNodes) return;
    ambientNodes.forEach((n) => {
      try {
        if (typeof n.stop === "function") n.stop();
        if (typeof n.disconnect === "function") n.disconnect();
      } catch (_e) {}
    });
    ambientNodes = null;
  }

  function startStageAmbient(type) {
    if (!ctx || !ambientGain) return;
    if (currentAmbientType === type && ambientNodes) return;
    currentAmbientType = type;
    stopAmbient();

    const configs = {
      reef:    { filterFreq: 380, droneFreq: 110, vol: 0.12 },
      kelp:    { filterFreq: 280, droneFreq: 98,  vol: 0.13 },
      wreck:   { filterFreq: 210, droneFreq: 82.4,vol: 0.14 },
      volcano: { filterFreq: 170, droneFreq: 65.4,vol: 0.16 },
      abyss:   { filterFreq: 140, droneFreq: 55,  vol: 0.16 }
    };
    const cfg = configs[type] || configs.reef;

    try {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = cfg.filterFreq;
      filter.Q.value = 1.6;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.16;
      lfoGain.gain.value = 85;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const nGain = ctx.createGain();
      nGain.gain.value = cfg.vol;

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ambientGain);

      const drone = ctx.createOscillator();
      drone.type = type === "abyss" ? "sine" : "triangle";
      drone.frequency.value = cfg.droneFreq;
      const dGain = ctx.createGain();
      dGain.gain.value = 0.032;
      drone.connect(dGain);
      dGain.connect(ambientGain);

      src.start();
      lfo.start();
      drone.start();
      ambientNodes = [src, filter, lfo, lfoGain, nGain, drone, dGain];
    } catch (_e) {
      ambientNodes = null;
    }
  }

  function playTone(freq, endFreq, dur, type, vol, delay) {
    if (!ctx || muted || !unlocked) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(Math.max(28, freq), t0);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(28, endFreq), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol || 0.15, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.025);
  }

  function playNoiseBurst(filterType, freq, q, dur, vol, delay) {
    if (!ctx || !noiseBuffer || muted || !unlocked) return;
    const t0 = ctx.currentTime + (delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType || "bandpass";
    filter.frequency.setValueAtTime(freq, t0);
    filter.Q.value = q || 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(t0);
    src.stop(t0 + dur + 0.03);
  }

  FH.Audio = {
    unlock(initialStageAmbient) {
      const c = ensureContext();
      if (!c) return;
      if (c.state === "suspended") c.resume().catch(() => {});
      if (!unlocked) {
        try {
          const buf = c.createBuffer(1, 1, 22050);
          const s = c.createBufferSource();
          s.buffer = buf;
          s.connect(c.destination);
          s.start(0);
        } catch (_e) {}
        unlocked = true;
      }
      this.setMuted(muted);
      if (initialStageAmbient) startStageAmbient(initialStageAmbient);
    },

    setMuted(m) {
      muted = !!m;
      if (masterGain && ctx) masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.03);
      if (ambientGain && ctx) ambientGain.gain.setTargetAtTime(muted ? 0 : 0.14, ctx.currentTime, 0.05);
    },

    isMuted() {
      return muted;
    },

    setStageAmbient(type) {
      if (!ctx || !unlocked) {
        currentAmbientType = type;
        return;
      }
      startStageAmbient(type);
    },

    vibrate(pattern) {
      try {
        if (global.navigator && typeof global.navigator.vibrate === "function") {
          global.navigator.vibrate(pattern);
        }
      } catch (_e) {}
    },

    playShot(bet) {
      if (!ctx || muted || !unlocked) return;
      const tier = Math.min(1, Math.log2(Math.max(1, bet)) / 6.7);
      const startF = 560 - tier * 250;
      const endF = 160 - tier * 78;
      playTone(startF, endF, 0.095 + tier * 0.055, tier > 0.6 ? "sawtooth" : "triangle", 0.085 + tier * 0.06);
      playNoiseBurst("highpass", 1400 - tier * 650, 1.0, 0.045, 0.038 + tier * 0.035);
    },

    playNetHit(bet) {
      if (!ctx || muted || !unlocked) return;
      const big = Math.min(1, Math.log2(Math.max(1, bet || 1)) / 6.7);
      playNoiseBurst("bandpass", 960 - big * 340, 2.0, 0.065 + big * 0.04, 0.055 + big * 0.045);
      playTone(280 - big * 60, 170, 0.05, "sine", 0.045 + big * 0.025);
    },

    playCoin(heavy, combo) {
      if (!ctx || muted || !unlocked) return;
      const now = ctx.currentTime;
      if (now - lastCoinTime < 0.42) {
        coinPitchStep = Math.min(14, coinPitchStep + 1);
      } else {
        coinPitchStep = 0;
      }
      lastCoinTime = now;
      const comboBoost = Math.min(12, combo || 0) * 38;
      const base = 1080 + coinPitchStep * 48 + comboBoost;
      playTone(base, base * 1.18, heavy ? 0.14 : 0.10, "sine", heavy ? 0.09 : 0.065);
      playTone(base * 1.5, base * 1.55, 0.08, "triangle", 0.04, 0.022);
    },

    playMultiCatch(count) {
      const steps = Math.min(5, Math.max(2, count));
      for (let i = 0; i < steps; i++) {
        playTone(580 + i * 140, 720 + i * 160, 0.12, "triangle", 0.085, i * 0.045);
      }
      this.vibrate([20, 20, 35]);
    },

    playHitstop() {
      playTone(150, 42, 0.22, "sawtooth", 0.22);
      playTone(980, 1680, 0.16, "triangle", 0.14, 0.04);
      this.vibrate([35, 30, 50]);
    },

    playChancePing(hot) {
      const f = hot ? 1046.5 : 880;
      playTone(f, f * 1.25, 0.14, "sine", hot ? 0.12 : 0.08);
      if (hot) playTone(f * 1.5, f * 1.8, 0.18, "triangle", 0.09, 0.05);
    },

    playBigWin() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
        playTone(n, n * 1.01, 0.26, "triangle", 0.13, i * 0.06);
      });
      this.vibrate([30, 20, 45]);
    },

    playFeverStart() {
      const arp = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093];
      arp.forEach((f, i) => {
        playTone(f, f * 1.015, 0.36, i % 2 === 0 ? "triangle" : "sine", 0.13, i * 0.055);
      });
      playNoiseBurst("highpass", 2800, 1.0, 0.45, 0.11, 0.1);
      this.vibrate([45, 30, 45, 30, 80]);
    },

    playLaserChargeUp() {
      [440, 659.25, 880, 1318.5].forEach((f, i) => {
        playTone(f, f * 1.32, 0.22, "sawtooth", 0.085, i * 0.045);
      });
      this.vibrate(25);
    },

    playBomb() {
      playNoiseBurst("lowpass", 420, 0.8, 0.6, 0.34);
      playTone(130, 34, 0.52, "sawtooth", 0.24);
      playTone(90, 26, 0.58, "sine", 0.26, 0.03);
      this.vibrate([50, 25, 60]);
    },

    playBlackhole() {
      playTone(460, 72, 0.52, "sine", 0.20);
      playNoiseBurst("bandpass", 520, 2.4, 0.50, 0.16);
      playTone(120, 30, 0.55, "sawtooth", 0.24, 0.48);
      playNoiseBurst("lowpass", 500, 0.7, 0.65, 0.34, 0.48);
      this.vibrate([30, 30, 30, 20, 90]);
    },

    playThunder() {
      playNoiseBurst("bandpass", 2200, 1.4, 0.38, 0.24);
      playTone(1240, 240, 0.16, "sawtooth", 0.12);
      playTone(880, 180, 0.22, "square", 0.07, 0.06);
      playTone(1480, 320, 0.18, "sawtooth", 0.09, 0.12);
      this.vibrate([25, 15, 35]);
    },

    playFreeze() {
      [1318.5, 1760, 2093, 2637].forEach((f, idx) => {
        playTone(f, f * 1.04, 0.44, "sine", 0.09, idx * 0.055);
      });
      playNoiseBurst("highpass", 3600, 2.0, 0.35, 0.09);
      this.vibrate(30);
    },

    playLaserTier(tier, dur) {
      const len = Math.max(0.6, dur || 0.8);
      if (tier === 6) {
        // Ω OVERDRIVE 溜め＋虹爆破音
        playTone(90, 880, 0.62, "sawtooth", 0.18);
        playTone(110, 42, len, "sawtooth", 0.24, 0.62);
        playTone(620, 220, len, "square", 0.10, 0.62);
        playNoiseBurst("bandpass", 1800, 0.7, len, 0.26, 0.62);
        [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
          playTone(f, f * 1.02, 0.55, "triangle", 0.11, 0.65 + i * 0.06);
        });
        this.vibrate([80, 40, 80, 40, 160]);
      } else {
        const pitch = 180 + tier * 65;
        playTone(pitch, pitch * 2.8, 0.16, "sawtooth", 0.12 + tier * 0.015);
        playTone(540 + tier * 80, 90, len, "sawtooth", 0.14 + tier * 0.02, 0.1);
        playNoiseBurst("bandpass", 1200 + tier * 240, 0.9, len, 0.15 + tier * 0.02, 0.08);
        this.vibrate(tier >= 4 ? [50, 25, 70] : 40);
      }
    },

    playStageChange() {
      playNoiseBurst("bandpass", 650, 0.9, 0.85, 0.13);
      [392, 493.88, 587.33, 783.99].forEach((f, i) => {
        playTone(f, f * 1.01, 0.32, "triangle", 0.11, i * 0.09);
      });
    },

    playBossAlert() {
      [293.66, 220, 293.66].forEach((f, i) => {
        playTone(f, f * 0.98, 0.18, "sawtooth", 0.08, i * 0.2);
      });
    },

    playRouletteIntro() {
      playTone(280, 960, 0.38, "triangle", 0.15);
      playTone(420, 1420, 0.36, "sine", 0.10, 0.06);
    },

    playRouletteTick(tenseLevel) {
      const f = 760 + tenseLevel * 440;
      playTone(f, f * 0.55, 0.045 + tenseLevel * 0.04, tenseLevel > 0.6 ? "triangle" : "square", 0.08 + tenseLevel * 0.05);
      if (tenseLevel > 0.65) playTone(f * 1.8, f * 1.6, 0.07, "sine", 0.045);
    },

    playRoulettePromote() {
      // プチュン！→昇格雷鳴
      playTone(1200, 140, 0.16, "square", 0.16);
      playNoiseBurst("highpass", 2400, 1.0, 0.22, 0.22, 0.14);
      [523.25, 783.99, 1046.5, 1396.91].forEach((f, i) => {
        playTone(f, f * 1.03, 0.32, "sawtooth", 0.11, 0.22 + i * 0.06);
      });
      this.vibrate([50, 30, 80]);
    },

    playRouletteCountupTick() {
      playTone(1380 + Math.random() * 260, 1680, 0.032, "sine", 0.045);
    },

    playRouletteWin(isTop2) {
      if (isTop2) {
        const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093];
        chord.forEach((f, i) => {
          playTone(f, f * 1.006, 0.68, "triangle", 0.12, i * 0.055);
          playTone(f * 0.5, f * 0.5, 0.74, "sine", 0.09, i * 0.055);
        });
        this.vibrate([60, 30, 60, 30, 120]);
      } else {
        [440, 554.37, 659.25, 880].forEach((f, i) => {
          playTone(f, f * 1.005, 0.36, "triangle", 0.12, i * 0.07);
        });
        this.vibrate(40);
      }
    }
  };
})(window);

/* フィッシュハンター Web — Web Audio API 効果音＆ステージ環境音 */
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
      masterGain.gain.value = muted ? 0 : 0.7;
      masterGain.connect(ctx.destination);

      ambientGain = ctx.createGain();
      ambientGain.gain.value = muted ? 0 : 0.14;
      ambientGain.connect(masterGain);

      // 汎用ホワイトノイズバッファ（泡・爆発・水流共用）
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
      dGain.gain.value = 0.035;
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
    osc.frequency.setValueAtTime(Math.max(30, freq), t0);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol || 0.15, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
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
      if (c.state === "suspended") {
        c.resume().catch(() => {});
      }
      // iOS Safari 向け無音バッファキック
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
      if (initialStageAmbient) {
        startStageAmbient(initialStageAmbient);
      }
    },

    setMuted(m) {
      muted = !!m;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.03);
      }
      if (ambientGain && ctx) {
        ambientGain.gain.setTargetAtTime(muted ? 0 : 0.14, ctx.currentTime, 0.05);
      }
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

    playShot(bet) {
      if (!ctx || muted || !unlocked) return;
      const tier = Math.min(1, Math.log2(Math.max(1, bet)) / 6.7);
      const startF = 560 - tier * 240;
      const endF = 160 - tier * 70;
      playTone(startF, endF, 0.095 + tier * 0.05, tier > 0.6 ? "sawtooth" : "triangle", 0.09 + tier * 0.06);
      playNoiseBurst("highpass", 1400 - tier * 600, 1.0, 0.045, 0.04 + tier * 0.03);
    },

    playNetHit() {
      if (!ctx || muted || !unlocked) return;
      playNoiseBurst("bandpass", 920, 2.2, 0.055, 0.055);
      playTone(300, 190, 0.045, "sine", 0.04);
    },

    playCoin(heavy) {
      if (!ctx || muted || !unlocked) return;
      const now = ctx.currentTime;
      if (now - lastCoinTime < 0.35) {
        coinPitchStep = Math.min(10, coinPitchStep + 1);
      } else {
        coinPitchStep = 0;
      }
      lastCoinTime = now;
      const base = 1120 + coinPitchStep * 55;
      playTone(base, base * 1.18, heavy ? 0.14 : 0.10, "sine", heavy ? 0.09 : 0.065);
      playTone(base * 1.5, base * 1.55, 0.08, "triangle", 0.04, 0.025);
    },

    playBigWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, n * 1.01, 0.24, "triangle", 0.14, i * 0.065));
    },

    playBomb() {
      playNoiseBurst("lowpass", 420, 0.8, 0.55, 0.34);
      playTone(130, 36, 0.48, "sawtooth", 0.22);
      playTone(90, 28, 0.52, "sine", 0.25, 0.03);
    },

    playThunder() {
      playNoiseBurst("bandpass", 2200, 1.4, 0.36, 0.24);
      playTone(1240, 240, 0.16, "sawtooth", 0.12);
      playTone(880, 180, 0.22, "square", 0.07, 0.06);
      playTone(1480, 320, 0.18, "sawtooth", 0.09, 0.12);
    },

    playFreeze() {
      [1318.5, 1760, 2093, 2637].forEach((f, idx) => {
        playTone(f, f * 1.04, 0.42, "sine", 0.09, idx * 0.055);
      });
      playNoiseBurst("highpass", 3600, 2.0, 0.35, 0.09);
    },

    playLaser() {
      playTone(220, 980, 0.14, "sawtooth", 0.14);
      playTone(620, 110, 0.72, "sawtooth", 0.18, 0.10);
      playNoiseBurst("bandpass", 1500, 0.9, 0.75, 0.18, 0.08);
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
      playTone(280, 920, 0.38, "triangle", 0.15);
      playTone(420, 1380, 0.36, "sine", 0.10, 0.06);
    },

    playRouletteTick(tenseLevel) {
      // tenseLevel: 0(通常) 〜 1(サスペンス終盤)
      const f = 760 + tenseLevel * 420;
      playTone(f, f * 0.55, 0.045 + tenseLevel * 0.04, tenseLevel > 0.6 ? "triangle" : "square", 0.08 + tenseLevel * 0.05);
      if (tenseLevel > 0.65) {
        playTone(f * 1.8, f * 1.6, 0.07, "sine", 0.045);
      }
    },

    playRouletteCountupTick() {
      playTone(1380 + Math.random() * 240, 1650, 0.032, "sine", 0.045);
    },

    playRouletteWin(isTop2) {
      if (isTop2) {
        const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
        chord.forEach((f, i) => {
          playTone(f, f * 1.006, 0.65, "triangle", 0.12, i * 0.06);
          playTone(f * 0.5, f * 0.5, 0.72, "sine", 0.09, i * 0.06);
        });
      } else {
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((f, i) => playTone(f, f * 1.005, 0.36, "triangle", 0.12, i * 0.07));
      }
    }
  };
})(window);

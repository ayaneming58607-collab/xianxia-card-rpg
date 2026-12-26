/* =========================================================
   js/audio.js — 武俠打擊感＋東方五聲音階古箏 Web Audio 合成引擎
   零外部音檔依賴，支援自動解鎖 AudioContext、清晰打擊噪聲與可開關古風 BGM
   ========================================================= */

window.SoundFX = (() => {
  let ctx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let sfxEnabled = true;
  let bgmEnabled = false;
  let bgmTimer = null;
  let bgmStep = 0;

  // 東方五聲音階（宮商角徵羽：D4, E4, F#4, A4, B4, D5, E5, F#5, A5）
  const PENTATONIC = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0];
  const BGM_MELODY = [
    3, 5, 6, 5, 3, 2, 1, 2,
    3, 5, 7, 6, 5, 3, 2, 0,
    5, 6, 8, 7, 6, 5, 3, 5,
    3, 2, 1, 2, 3, 5, 3, -1
  ];

  function initCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.55;
      masterGain.connect(ctx.destination);

      // 建立白噪音緩衝（供刀劍揮砍、出牌刷聲、重擊爆破用）
      const length = Math.floor(ctx.sampleRate * 0.5);
      noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // 在使用者第一次點擊任意處時立刻喚醒 AudioContext，避免第一聲被瀏覽器吞掉
  window.addEventListener("pointerdown", () => { initCtx(); }, { once: true, capture: true });

  function withAudio(fn) {
    const c = initCtx();
    if (!c) return;
    if (c.state === "suspended") {
      c.resume().then(() => fn(c)).catch(() => {});
    } else {
      fn(c);
    }
  }

  // 撥弦音色（模擬古箏 / 琵琶）
  function playPluck(freq, duration = 0.55, volume = 0.24, delay = 0) {
    withAudio(c => {
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const osc2 = c.createOscillator();
      const filter = c.createBiquadFilter();
      const gain = c.createGain();

      osc.type = "triangle";
      osc2.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(freq * 6, now);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.4, now + duration);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + duration + 0.02);
      osc2.stop(now + duration + 0.02);
    });
  }

  // 刀劍揮砍／重擊噪聲
  function playNoiseBurst(duration = 0.16, filterFreq = 1600, filterType = "bandpass", volume = 0.32, delay = 0) {
    withAudio(c => {
      if (!noiseBuffer) return;
      const now = c.currentTime + delay;
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = c.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(120, filterFreq * 0.25), now + duration);

      const gain = c.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      src.start(now);
      src.stop(now + duration + 0.02);
    });
  }

  // 低音鼓／重擊衝擊波
  function playImpact(startFreq = 180, endFreq = 42, duration = 0.24, volume = 0.42, delay = 0) {
    withAudio(c => {
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    });
  }

  function startBgmLoop() {
    if (bgmTimer) return;
    bgmTimer = setInterval(() => {
      if (!bgmEnabled) return;
      const idx = BGM_MELODY[bgmStep % BGM_MELODY.length];
      if (idx >= 0) {
        playPluck(PENTATONIC[idx], 0.9, 0.11, 0);
        if (bgmStep % 4 === 0) {
          playPluck(PENTATONIC[0] / 2, 1.3, 0.09, 0.02); // 低音古箏伴奏
        }
      }
      bgmStep += 1;
    }, 460);
  }

  function stopBgmLoop() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  return {
    isEnabled() { return sfxEnabled; },
    isBgmEnabled() { return bgmEnabled; },
    toggle() {
      sfxEnabled = !sfxEnabled;
      if (sfxEnabled) this.chimeTest();
      return sfxEnabled;
    },
    toggleBgm() {
      bgmEnabled = !bgmEnabled;
      if (bgmEnabled) {
        initCtx();
        startBgmLoop();
      } else {
        stopBgmLoop();
      }
      return bgmEnabled;
    },
    chimeTest() {
      playPluck(587.33, 0.35, 0.28, 0);
      playPluck(880.0, 0.45, 0.25, 0.09);
    },
    click() {
      if (!sfxEnabled) return;
      playNoiseBurst(0.05, 2400, "highpass", 0.14, 0);
      playPluck(659.25, 0.12, 0.18, 0);
    },
    cardPlay() {
      if (!sfxEnabled) return;
      // 翻牌刷聲 + 劍氣斬擊
      playNoiseBurst(0.14, 2200, "bandpass", 0.32, 0);
      playImpact(170, 55, 0.18, 0.35, 0.05);
      playPluck(440, 0.2, 0.2, 0.04);
    },
    critHit() {
      if (!sfxEnabled) return;
      // 重砍 + 爆鳴 + 金屬震音
      playNoiseBurst(0.22, 1800, "bandpass", 0.45, 0);
      playImpact(220, 38, 0.3, 0.55, 0.02);
      playPluck(880, 0.38, 0.3, 0.06);
      playPluck(587.33, 0.35, 0.28, 0.12);
    },
    enemyHit() {
      if (!sfxEnabled) return;
      playImpact(135, 40, 0.24, 0.48, 0);
      playNoiseBurst(0.14, 650, "lowpass", 0.3, 0);
    },
    heal() {
      if (!sfxEnabled) return;
      // 古箏五聲音階上行回血
      [0, 1, 3, 5].forEach((n, i) => playPluck(PENTATONIC[n], 0.45, 0.24, i * 0.07));
    },
    shield() {
      if (!sfxEnabled) return;
      playPluck(369.99, 0.35, 0.26, 0);
      playPluck(587.33, 0.42, 0.26, 0.07);
      playNoiseBurst(0.1, 3200, "highpass", 0.16, 0.04);
    },
    chestOpen(isLegendary) {
      if (!sfxEnabled) return;
      const seq = isLegendary ? [0, 2, 3, 5, 7, 8] : [0, 3, 5];
      seq.forEach((n, i) => playPluck(PENTATONIC[n], 0.6, isLegendary ? 0.32 : 0.25, i * 0.08));
      if (isLegendary) playImpact(160, 50, 0.3, 0.35, 0.05);
    },
    wifeUnlock() {
      if (!sfxEnabled) return;
      [3, 5, 6, 7, 8].forEach((n, i) => playPluck(PENTATONIC[n], 0.7, 0.28, i * 0.09));
    },
    hedongCutin() {
      if (!sfxEnabled) return;
      playNoiseBurst(0.24, 3000, "bandpass", 0.38, 0);
      playImpact(260, 60, 0.26, 0.45, 0.04);
      playPluck(739.99, 0.4, 0.32, 0.08);
      playPluck(880.0, 0.5, 0.32, 0.16);
    },
    bsod() {
      if (!sfxEnabled) return;
      playImpact(115, 75, 0.65, 0.5, 0);
      playNoiseBurst(0.35, 900, "bandpass", 0.25, 0.05);
    },
    lowHpAlarm() {
      if (!sfxEnabled) return;
      // FPS 瀕死心跳聲（撲通—撲通—）
      [0, 0.95, 1.9].forEach(offset => {
        playImpact(92, 42, 0.16, 0.52, offset);
        playImpact(78, 36, 0.22, 0.42, offset + 0.18);
      });
    }
  };
})();

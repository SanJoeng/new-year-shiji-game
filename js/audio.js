/* ==========================================================================
   8-Bit Chiptune Procedural Audio Engine (Web Audio API)
   Zero external dependencies — crisp retro BGM & SFX for 《跨年夜史记》
   ========================================================================== */

window.RetroAudio = (function () {
  let ctx = null;
  let enabled = true;
  let bgmTimer = null;
  let currentTrack = null;
  let stepIndex = 0;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'square', volume = 0.06, delay = 0) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c || !freq) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration = 0.08, volume = 0.05) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c) return;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const gain = c.createGain();
    gain.gain.setValueAtTime(volume, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    noise.connect(gain);
    gain.connect(c.destination);
    noise.start();
  }

  // Note frequency helper (A4 = 440)
  const N = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
    C6: 1046.5
  };

  const TRACKS = {
    // Cozy winter city walk
    winter: {
      tempo: 260,
      melody: [N.E5, 0, N.G5, N.E5, N.D5, 0, N.C5, 0, N.A4, N.C5, N.D5, N.E5, N.G5, 0, N.E5, 0,
               N.F5, 0, N.E5, N.D5, N.C5, 0, N.G4, 0, N.A4, N.B4, N.C5, N.D5, N.C5, 0, 0, 0],
      bass:   [N.C3, 0, N.G3, 0, N.A3, 0, N.E3, 0, N.F3, 0, N.C3, 0, N.G3, 0, N.D3, 0,
               N.F3, 0, N.C3, 0, N.E3, 0, N.A3, 0, N.D3, 0, N.G3, 0, N.C3, 0, N.G3, 0],
      wave: 'triangle'
    },
    // Frantic 798 sprint & night bus chaos
    chase: {
      tempo: 145,
      melody: [N.E5, N.E5, N.G5, N.E5, N.A5, N.G5, N.E5, N.D5, N.C5, N.D5, N.E5, N.G5, N.E5, 0, N.D5, 0,
               N.F5, N.F5, N.E5, N.D5, N.G5, N.G5, N.F5, N.E5, N.A5, N.G5, N.E5, N.D5, N.C5, 0, 0, 0],
      bass:   [N.C3, N.C4, N.G3, N.C4, N.A3, N.E4, N.A3, N.E4, N.F3, N.C4, N.G3, N.D4, N.C3, N.G3, N.C3, 0,
               N.F3, N.C4, N.D3, N.A3, N.G3, N.D4, N.E3, N.B3, N.A3, N.E4, N.G3, N.D4, N.C3, N.G3, N.C3, 0],
      wave: 'square'
    },
    // Warm emotional Gulou rooftop & midnight
    midnight: {
      tempo: 330,
      melody: [N.G4, N.C5, N.E5, 0, N.D5, N.C5, N.A4, 0, N.F4, N.A4, N.C5, 0, N.B4, N.A4, N.G4, 0,
               N.E4, N.G4, N.C5, N.D5, N.E5, 0, N.G5, 0, N.F5, N.E5, N.D5, N.C5, N.C5, 0, 0, 0],
      bass:   [N.C3, 0, N.E3, 0, N.A3, 0, N.E3, 0, N.F3, 0, N.A3, 0, N.G3, 0, N.D3, 0,
               N.C3, 0, N.G3, 0, N.A3, 0, N.E3, 0, N.F3, 0, N.G3, 0, N.C3, 0, 0, 0],
      wave: 'sine'
    },
    // Wandong starry sky finale
    stars: {
      tempo: 360,
      melody: [N.C5, N.G5, N.E5, 0, N.A5, N.G5, N.E5, 0, N.F5, N.E5, N.D5, N.C5, N.D5, 0, 0, 0,
               N.E5, N.G5, N.C6, 0, N.B5, N.A5, N.G5, 0, N.F5, N.E5, N.D5, N.E5, N.C5, 0, 0, 0],
      bass:   [N.C3, 0, N.G3, 0, N.A3, 0, N.E3, 0, N.F3, 0, N.C3, 0, N.G3, 0, N.D3, 0,
               N.C3, 0, N.G3, 0, N.E3, 0, N.A3, 0, N.F3, 0, N.G3, 0, N.C3, 0, 0, 0],
      wave: 'sine'
    }
  };

  function playBgm(name) {
    if (currentTrack === name && bgmTimer) return;
    stopBgm();
    currentTrack = name;
    stepIndex = 0;
    const t = TRACKS[name];
    if (!t) return;
    bgmTimer = setInterval(() => {
      if (!enabled) return;
      const m = t.melody[stepIndex % t.melody.length];
      const b = t.bass[stepIndex % t.bass.length];
      if (m) playTone(m, (t.tempo / 1000) * 0.85, t.wave, 0.032);
      if (b) playTone(b, (t.tempo / 1000) * 0.9, 'triangle', 0.028);
      stepIndex++;
    }, t.tempo);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    currentTrack = null;
  }

  const sfx = {
    click() {
      playTone(620, 0.05, 'square', 0.04);
      playTone(880, 0.05, 'square', 0.03, 0.03);
    },
    blip() {
      playTone(440 + Math.random() * 140, 0.035, 'square', 0.022);
    },
    wechat() {
      playTone(784, 0.07, 'sine', 0.06);
      playTone(1046, 0.1, 'sine', 0.05, 0.07);
    },
    camera() {
      playNoise(0.05, 0.08);
      playTone(1200, 0.04, 'square', 0.04, 0.04);
    },
    success() {
      playTone(523, 0.09, 'square', 0.05, 0);
      playTone(659, 0.09, 'square', 0.05, 0.09);
      playTone(784, 0.12, 'square', 0.05, 0.18);
      playTone(1046, 0.22, 'square', 0.06, 0.27);
    },
    hit() {
      playTone(180, 0.12, 'sawtooth', 0.06);
      playNoise(0.08, 0.06);
    },
    glass() {
      playNoise(0.16, 0.09);
      playTone(1650, 0.06, 'triangle', 0.05, 0.02);
      playTone(1320, 0.08, 'triangle', 0.04, 0.06);
    },
    countdown() {
      playTone(880, 0.1, 'square', 0.06);
    },
    newYear() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => {
        playTone(f, 0.18, 'square', 0.05, i * 0.08);
      });
    },
    star() {
      playTone(987, 0.08, 'sine', 0.05, 0);
      playTone(1318, 0.16, 'sine', 0.05, 0.07);
    }
  };

  function toggle() {
    enabled = !enabled;
    if (!enabled) {
      stopBgm();
    } else if (currentTrack) {
      const t = currentTrack;
      currentTrack = null;
      playBgm(t);
    }
    return enabled;
  }

  return {
    playBgm,
    stopBgm,
    sfx,
    toggle,
    isEnabled: () => enabled,
    unlock: ensureCtx
  };
})();

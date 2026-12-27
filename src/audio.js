// Procedural Web Audio SFX & Upbeat Barnyard Bike-Party BGM
window.USRAudio = (function () {
  let ctx = null;
  let muted = false;
  let bgmTimer = null;
  let step = 0;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = 'triangle', vol = 0.08, delay = 0, slideTo = null) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(25, slideTo), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  function noise(dur, vol = 0.07, delay = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    const now = c.currentTime + delay;
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(g);
    g.connect(c.destination);
    src.start(now);
  }

  const sfx = {
    place() {
      tone(330, 0.07, 'triangle', 0.1, 0, 520);
      tone(520, 0.06, 'sine', 0.08, 0.04);
    },
    rotate() {
      tone(440, 0.05, 'sine', 0.07, 0, 580);
    },
    select() {
      tone(587, 0.06, 'triangle', 0.09);
      tone(880, 0.08, 'triangle', 0.08, 0.05);
    },
    jump() {
      tone(240, 0.14, 'triangle', 0.1, 0, 560);
    },
    bounce() {
      tone(190, 0.22, 'sine', 0.12, 0, 760);
    },
    coin() {
      tone(987.77, 0.07, 'square', 0.07, 0);
      tone(1318.51, 0.18, 'square', 0.07, 0.06);
    },
    trick() {
      tone(523.25, 0.07, 'triangle', 0.09, 0);
      tone(659.25, 0.07, 'triangle', 0.09, 0.06);
      tone(783.99, 0.09, 'triangle', 0.09, 0.12);
      tone(1046.5, 0.16, 'triangle', 0.1, 0.18);
    },
    crash() {
      noise(0.18, 0.12);
      tone(260, 0.18, 'sawtooth', 0.1, 0, 75);
      tone(160, 0.2, 'square', 0.06, 0.04, 60);
    },
    umbrella() {
      noise(0.09, 0.06);
      tone(420, 0.12, 'sine', 0.08, 0, 640);
    },
    countdown(go = false) {
      tone(go ? 880 : 440, go ? 0.26 : 0.12, 'triangle', 0.11);
    },
    finish() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, 0.18, 'triangle', 0.11, i * 0.09));
    },
    partyBox() {
      tone(392, 0.08, 'triangle', 0.09, 0);
      tone(523, 0.08, 'triangle', 0.09, 0.07);
      tone(659, 0.14, 'triangle', 0.1, 0.14);
    }
  };

  // Upbeat acoustic-feel party loop (C major / G7)
  const lead = [
    523.25, 0, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0,
    440.0, 523.25, 659.25, 0, 587.33, 523.25, 493.88, 392.0,
    523.25, 0, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25,
    587.33, 659.25, 587.33, 493.88, 523.25, 0, 0, 0
  ];
  const bass = [
    130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
    174.61, 0, 220.0, 0, 196.0, 0, 146.83, 0,
    130.81, 0, 196.0, 0, 174.61, 0, 130.81, 0,
    196.0, 0, 146.83, 0, 130.81, 0, 196.0, 0
  ];

  function startBgm() {
    if (bgmTimer) return;
    bgmTimer = setInterval(() => {
      if (muted || !ctx || ctx.state !== 'running') return;
      const m = lead[step % lead.length];
      const b = bass[step % bass.length];
      if (m > 0) tone(m, 0.14, 'triangle', 0.032);
      if (b > 0) tone(b, 0.16, 'sine', 0.042);
      step++;
    }, 200);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return { ensure, sfx, startBgm, toggleMute };
})();

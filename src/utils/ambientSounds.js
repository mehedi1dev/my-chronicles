// Focus sounds for the Pomodoro timer, synthesized live with the Web Audio
// API — no audio files to download, nothing runs until a sound is switched on.
//
// Each sound is a recipe: start(ctx, out) wires its nodes into `out` and
// returns a stop() function. Random events (rain drops, bird chirps…) are
// scheduled a little ahead of time with a lightweight timer loop.

let ctx = null;
let master = null;
const noiseCache = {};

export function getAudio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return { ctx, master };
}

const rand = (a, b) => a + Math.random() * (b - a);

// ---------- noise sources ----------
function noiseBuffer(c, type) {
  if (noiseCache[type]) return noiseCache[type];
  const len = c.sampleRate * 4;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (type === "white") d[i] = w * 0.5;
    else if (type === "pink") {
      // Paul Kellet's refined pink-noise filter
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    } else {
      last = (last + 0.02 * w) / 1.02; // brown: integrated white noise
      d[i] = last * 3.5;
    }
  }
  noiseCache[type] = buf;
  return buf;
}

function loopNoise(c, type) {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, type);
  src.loop = true;
  src.loopStart = Math.random(); // avoid identical phase when two sounds share a buffer
  src.start(0, Math.random() * 3);
  return src;
}

function filter(c, type, freq, q = 0.7) {
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  return f;
}

function gainNode(c, v) {
  const g = c.createGain();
  g.gain.value = v;
  return g;
}

// Slow sine LFO driving an AudioParam around `base` ± `depth`.
function lfo(c, param, rate, depth, base) {
  const osc = c.createOscillator();
  const amt = c.createGain();
  osc.frequency.value = rate;
  amt.gain.value = depth;
  osc.connect(amt);
  amt.connect(param);
  param.value = base;
  osc.start();
  return osc;
}

// Repeatedly calls fire(time) at random intervals, scheduling slightly ahead.
function scheduler(c, minGap, maxGap, fire) {
  let next = c.currentTime + rand(0.15, Math.min(minGap, 0.9)); // first event soon after tapping
  let stopped = false;
  const tick = () => {
    if (stopped) return;
    while (next < c.currentTime + 1.5) {
      fire(next);
      next += rand(minGap, maxGap);
    }
    timer = setTimeout(tick, 400);
  };
  let timer = setTimeout(tick, 0);
  return () => { stopped = true; clearTimeout(timer); };
}

// A short burst of filtered noise (rain drop, crackle, peck).
function burst(c, out, t, { freq, q = 1, type = "bandpass", dur, vol, noise = "white" }) {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, noise);
  const f = filter(c, type, freq, q);
  const g = gainNode(c, 0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 3);
  src.stop(t + dur + 0.05);
}

// A pitched tone with an envelope and optional pitch glide.
function tone(c, out, t, { type = "sine", from, to = from, dur, vol, attack = 0.01, vibrato = 0 }) {
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  if (vibrato) {
    const v = c.createOscillator();
    const vg = gainNode(c, vibrato);
    v.frequency.value = 6;
    v.connect(vg).connect(osc.frequency);
    v.start(t);
    v.stop(t + dur + 0.05);
  }
  const g = gainNode(c, 0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.setValueAtTime(vol, t + Math.max(attack, dur * 0.6));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const stopAll = (...items) => () => items.forEach((x) => {
  if (typeof x === "function") x();
  else try { x.stop(); } catch { /* already stopped */ }
});

// ---------- recipes ----------
const RECIPES = {
  rain(c, out) {
    const src = loopNoise(c, "pink");
    src.connect(filter(c, "highpass", 400)).connect(filter(c, "lowpass", 7000)).connect(gainNode(c, 0.55)).connect(out);
    const drops = scheduler(c, 0.02, 0.09, (t) =>
      burst(c, out, t, { freq: rand(2500, 6000), q: 2, dur: rand(0.02, 0.05), vol: rand(0.03, 0.12) }));
    return stopAll(src, drops);
  },
  wind(c, out) {
    const src = loopNoise(c, "brown");
    const bp = filter(c, "bandpass", 500, 1.2);
    const g = gainNode(c, 0.5);
    const l1 = lfo(c, bp.frequency, 0.07, 300, 600);
    const l2 = lfo(c, g.gain, 0.11, 0.3, 0.55);
    src.connect(bp).connect(g).connect(out);
    return stopAll(src, l1, l2);
  },
  fireplace(c, out) {
    const src = loopNoise(c, "brown");
    src.connect(filter(c, "lowpass", 350)).connect(gainNode(c, 0.6)).connect(out);
    const crackle = scheduler(c, 0.03, 0.5, (t) => {
      const n = Math.random() < 0.3 ? 3 : 1;
      for (let i = 0; i < n; i++)
        burst(c, out, t + i * rand(0.01, 0.04), { freq: rand(1500, 4500), q: 0.8, type: "highpass", dur: rand(0.008, 0.03), vol: rand(0.08, 0.35) });
    });
    return stopAll(src, crackle);
  },
  ocean(c, out) {
    const src = loopNoise(c, "pink");
    const lp = filter(c, "lowpass", 900);
    const g = gainNode(c, 0.4);
    const l1 = lfo(c, g.gain, 0.09, 0.38, 0.42);
    const l2 = lfo(c, lp.frequency, 0.09, 500, 1000);
    src.connect(lp).connect(g).connect(out);
    return stopAll(src, l1, l2);
  },
  thunder(c, out) {
    const rain = RECIPES.rain(c, out);
    const rumble = scheduler(c, 7, 18, (t) => {
      const src = c.createBufferSource();
      src.buffer = noiseBuffer(c, "brown");
      const g = gainNode(c, 0);
      const len = rand(3, 6);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(rand(0.8, 1.4), t + rand(0.05, 0.4));
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      src.connect(filter(c, "lowpass", 160)).connect(g).connect(out);
      src.start(t, Math.random() * 3);
      src.stop(t + len + 0.1);
    });
    return stopAll(rain, rumble);
  },
  stream(c, out) {
    const src = loopNoise(c, "white");
    const bp1 = filter(c, "bandpass", 1200, 0.9);
    const bp2 = filter(c, "bandpass", 3200, 1.5);
    const g = gainNode(c, 0.35);
    const l1 = lfo(c, bp1.frequency, 0.6, 300, 1200);
    const l2 = lfo(c, bp2.frequency, 0.9, 700, 3200);
    src.connect(bp1).connect(g);
    src.connect(bp2).connect(g);
    g.connect(out);
    const bubbles = scheduler(c, 0.08, 0.4, (t) =>
      tone(c, out, t, { from: rand(500, 900), to: rand(900, 1500), dur: rand(0.03, 0.07), vol: rand(0.01, 0.04) }));
    return stopAll(src, l1, l2, bubbles);
  },
  brown(c, out) {
    const src = loopNoise(c, "brown");
    src.connect(filter(c, "lowpass", 800)).connect(gainNode(c, 0.6)).connect(out);
    return stopAll(src);
  },
  white(c, out) {
    const src = loopNoise(c, "white");
    src.connect(gainNode(c, 0.18)).connect(out);
    return stopAll(src);
  },

  // ---------- nature ----------
  birds(c, out) {
    return scheduler(c, 0.6, 2.8, (t) => {
      const base = rand(2400, 4200);
      const notes = Math.floor(rand(2, 6));
      for (let i = 0; i < notes; i++) {
        const s = t + i * rand(0.09, 0.16);
        tone(c, out, s, { from: base * rand(0.85, 1.05), to: base * rand(1.2, 1.6), dur: rand(0.05, 0.11), vol: rand(0.12, 0.22), attack: 0.005 });
      }
    });
  },
  frogs(c, out) {
    return scheduler(c, 0.7, 2.5, (t) => {
      const pitch = Math.random() < 0.5 ? rand(110, 150) : rand(180, 230);
      const parts = Math.random() < 0.6 ? 2 : 1; // "rib-bit"
      for (let i = 0; i < parts; i++) {
        const s = t + i * 0.16;
        const osc = c.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(pitch * (i ? 1.15 : 1), s);
        const am = c.createOscillator();
        const amG = gainNode(c, 0.5);
        am.frequency.value = rand(25, 40); // throaty pulsing
        const g = gainNode(c, 0);
        am.connect(amG).connect(g.gain);
        g.gain.setValueAtTime(0, s);
        g.gain.linearRampToValueAtTime(0.06, s + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.13);
        osc.connect(filter(c, "lowpass", 900)).connect(g).connect(out);
        osc.start(s); am.start(s);
        osc.stop(s + 0.16); am.stop(s + 0.16);
      }
    });
  },
  crickets(c, out) {
    return scheduler(c, 0.45, 0.8, (t) => {
      const f = rand(4300, 4700);
      for (let i = 0; i < 3; i++) tone(c, out, t + i * 0.045, { from: f, dur: 0.03, vol: 0.09, attack: 0.004 });
    });
  },
  owl(c, out) {
    return scheduler(c, 6, 12, (t) => {
      tone(c, out, t, { from: 380, to: 350, dur: 0.35, vol: 0.25, attack: 0.08, vibrato: 4 });
      tone(c, out, t + 0.55, { from: 360, to: 330, dur: 0.6, vol: 0.22, attack: 0.1, vibrato: 4 });
    });
  },
  cicadas(c, out) {
    return scheduler(c, 5, 9, (t) => {
      const src = c.createBufferSource();
      src.buffer = noiseBuffer(c, "white");
      const bp = filter(c, "bandpass", rand(4500, 6000), 6);
      const g = gainNode(c, 0);
      const am = c.createOscillator();
      const amG = gainNode(c, 0.5);
      am.frequency.value = rand(90, 140);
      am.connect(amG).connect(g.gain);
      const len = rand(3, 5);
      const peak = rand(0.22, 0.32);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + len * 0.4);
      g.gain.linearRampToValueAtTime(0, t + len);
      src.connect(bp).connect(g).connect(out);
      src.start(t, Math.random() * 3); am.start(t);
      src.stop(t + len + 0.05); am.stop(t + len + 0.05);
    });
  },
  woodpecker(c, out) {
    return scheduler(c, 5, 12, (t) => {
      const hits = Math.floor(rand(12, 20));
      for (let i = 0; i < hits; i++)
        // short, fast-decaying knock — reads as beak on wood
        tone(c, out, t + i * 0.055, { type: "triangle", from: rand(800, 1000), to: 420, dur: 0.035, vol: 0.32 * (1 - i / (hits * 1.4)), attack: 0.002 });
    });
  },
  cuckoo(c, out) {
    return scheduler(c, 8, 15, (t) => {
      const calls = Math.floor(rand(2, 4));
      for (let i = 0; i < calls; i++) {
        const s = t + i * 0.9;
        tone(c, out, s, { type: "triangle", from: 680, dur: 0.22, vol: 0.16, attack: 0.03 });
        tone(c, out, s + 0.3, { type: "triangle", from: 540, dur: 0.35, vol: 0.16, attack: 0.03 });
      }
    });
  },
};


// Start one sound at `volume` (0–1). Returns { setVolume, stop }.
export function playSound(id, volume) {
  const { ctx: c, master: m } = getAudio();
  const out = gainNode(c, 0);
  out.connect(m);
  out.gain.linearRampToValueAtTime(volume, c.currentTime + 0.6); // fade in
  const stopRecipe = RECIPES[id](c, out);
  return {
    setVolume: (v) => out.gain.setTargetAtTime(v, c.currentTime, 0.1),
    stop: () => {
      out.gain.setTargetAtTime(0, c.currentTime, 0.15); // fade out
      setTimeout(() => { stopRecipe(); out.disconnect(); }, 700);
    },
  };
}

export function setMasterVolume(v) {
  if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.1);
}

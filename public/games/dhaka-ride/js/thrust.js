// Jet thruster sound, made live from noise and tones so no sound file is needed:
// a roar (band-passed noise that brightens with power), a low rumble, a turbine whine that climbs with power,
// a crackle at full power, and a whoosh when it lights. The Jet Suit and the jet plane use different settings.
export const SUIT = { band: [650, 2100], q: 1.2, roar: [.05, .2], rumble: .1, whine: [1150, 1700, .022], crack: .06, burst: .3 };
export const PLANE = { band: [320, 1100], q: .7, roar: [.05, .2], rumble: .22, whine: [640, 1500, .028], crack: .035, burst: .22 };

export class Thrust {
  constructor(s, o) {
    const c = this.c = s.c; this.o = o; this.s = s;
    const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    const src = c.createBufferSource(); src.buffer = n; src.loop = true;
    const filt = (type, f, q = .7) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }, gain = () => { const g = c.createGain(); g.gain.value = 0; g.connect(s.out); return g; };
    this.bp = filt('bandpass', o.band[0], o.q); this.gR = gain(); src.connect(filt('highpass', 220)).connect(this.bp).connect(this.gR);
    this.gL = gain(); src.connect(filt('lowpass', 150)).connect(this.gL);
    this.gC = gain(); src.connect(filt('highpass', 3800)).connect(this.gC);
    // whine: two tones a fifth apart with a little wobble
    this.gW = gain(); const lp = filt('lowpass', 5000); lp.connect(this.gW); this.w = [['sine', 1], ['triangle', 1.498]].map(([t, m]) => { const x = c.createOscillator(); x.type = t; x.frequency.value = o.whine[0] * m; x.connect(lp); x.start(); return [x, m]; });
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 6.3; lg.gain.value = 9; lfo.connect(lg); for (const [x] of this.w) lg.connect(x.frequency); lfo.start();
    src.start(); this.on = false;
  }
  // on: making sound at all · k: power, 0 idle to 1 full (a bit more with boost)
  set(on, k) {
    const c = this.c, T = c.currentTime, o = this.o, a = on && !this.s.muted ? 1 : 0, to = (p, v, t = .12) => p.setTargetAtTime(v, T, t);
    if (a && !this.on) this.burst(); this.on = !!a;
    to(this.gR.gain, a * (o.roar[0] + k * o.roar[1])); to(this.bp.frequency, o.band[0] + k * o.band[1], .2);
    to(this.gL.gain, a * o.rumble * (.35 + k)); to(this.gW.gain, a * o.whine[2] * (.45 + k * .8));
    for (const [x, m] of this.w) to(x.frequency, (o.whine[0] + k * o.whine[1]) * m, .4);
    to(this.gC.gain, a * o.crack * Math.max(0, k - .4) * Math.random(), .02);
  }
  // the whoosh of lighting up
  burst() { const c = this.c, T = c.currentTime, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); src.buffer = this.noise; f.type = 'lowpass'; f.Q.value = 3; f.frequency.setValueAtTime(250, T); f.frequency.exponentialRampToValueAtTime(4200, T + .35); g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(this.o.burst, T + .12); g.gain.exponentialRampToValueAtTime(.001, T + .7); src.connect(f).connect(g).connect(this.s.out); src.start(T); src.stop(T + .75); }
}

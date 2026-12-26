// Heroes: Titan (a giant who leaps and smashes) and Jet Suit (an armoured flyer with a blaster).
// Each hero rides on an existing mode so roads, roofs, landing and map streaming keep working:
// Titan is the walker made giant. Jet Suit flies like the helicopter and walks like the walker once it lands.
// Looks, power sizes and cooldowns are in HEROES (config.js); speeds and jumps in RIDES.
import * as THREE from 'three';
import { clamp, lerp } from './core.js';
import { floorAt, collide, surfaceAt } from './world.js';
import { HEROES, RIDES } from './config.js';

export const HERO_BASE = { titan: 'walk', jet: 'heli' };
const MASS = { bus: .45, car: .75, cng: .85, ambulance: .7 }; // heavier things fly less far
const MAX_FLUNG = 40;

export class Heroes {
  constructor({ scene, cam, bike, traffic, snd, toast, labels }) {
    Object.assign(this, { scene, cam, bike, traffic, snd, toast, labels }); this.liftT = 9;
    this.fx = new THREE.Group(); scene.add(this.fx);
    this.flung = []; this.bolts = []; this.booms = []; this.cool = 0; this.shake = 0; this.wasLeap = false;
    // the rider's own colours, to put back after a hero
    const m = bike.mt; this.orig = {}; for (const k in m) this.orig[k] = { c: m[k].color.clone(), me: m[k].metalness, ro: m[k].roughness };
    this.helm = { c: bike.fig.hel.material.color.clone(), me: bike.fig.hel.material.metalness, ro: bike.fig.hel.material.roughness };
    // Jet Suit: thruster glows at hands and feet, a chest light, a soft blue light
    const J = HEROES.jet, glow = new THREE.MeshBasicMaterial({ color: J.glow, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
    const cone = new THREE.ConeGeometry(.07, .42, 12).translate(0, -.21, 0);
    this.jets = [...Array(4)].map(() => { const o = new THREE.Mesh(cone, glow); o.visible = false; o.frustumCulled = false; bike.lean.add(o); return o; });
    this.core = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 10), glow); this.core.position.set(.14, 1.33, 0); this.core.visible = false; bike.body.add(this.core);
    // helmet front: a gold face plate with a glowing visor
    this.face = new THREE.Group(); const plate = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: J.trim, metalness: .85, roughness: .25 })); plate.scale.set(.05, .1, .088); plate.position.set(.125, 1.6, 0); const visor = new THREE.Mesh(new THREE.BoxGeometry(.012, .016, .11), glow); visor.position.set(.17, 1.64, 0); this.face.add(plate, visor); this.face.visible = false; bike.body.add(this.face);
    // aim marker: where a blast would land, red when it has locked on to a vehicle
    this.aimMat = new THREE.MeshBasicMaterial({ color: J.glow, transparent: true, opacity: .9, depthTest: false, depthWrite: false, side: THREE.DoubleSide }); this.reticle = new THREE.Group(); const rg = new THREE.Mesh(new THREE.RingGeometry(.78, 1, 40), this.aimMat); this.reticle.add(rg, new THREE.Mesh(new THREE.CircleGeometry(.12, 16), this.aimMat)); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.PlaneGeometry(.12, .55), this.aimMat), a = i * Math.PI / 2; t.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0); t.rotation.z = a + Math.PI / 2; this.reticle.add(t); } this.reticle.traverse(o => { o.renderOrder = 999; o.frustumCulled = false; }); this.reticle.visible = false; scene.add(this.reticle);
    this.jlight = new THREE.PointLight(J.glow, 0, 14, 2); this.jlight.position.set(0, .4, 0); bike.lean.add(this.jlight);
    // shared effect pieces
    this.ringGeo = new THREE.RingGeometry(.82, 1, 56).rotateX(-Math.PI / 2);
    this.ballGeo = new THREE.SphereGeometry(1, 20, 14);
    this.boltGeo = new THREE.CapsuleGeometry(.09, .9, 4, 8).rotateZ(Math.PI / 2);
    this.flash = new THREE.PointLight('#ffb35a', 0, 60, 2); scene.add(this.flash);
    bike.onKind = () => this.dress();
    bike.poseJet = () => this.poseJet();
  }

  // ---- looks: called every time the ride changes ----
  dress() {
    const b = this.bike, h = b.hero, m = b.mt, F = b.fig;
    for (const k in m) { const o = this.orig[k]; m[k].color.copy(o.c); m[k].metalness = o.me; m[k].roughness = o.ro; }
    const hm = F.hel.material; hm.color.copy(this.helm.c); hm.metalness = this.helm.me; hm.roughness = this.helm.ro;
    b.lean.scale.setScalar(1); b.lean.position.set(0, 0, 0); b.hs = 1; b.park.visible = true;
    for (const j of this.jets) j.visible = false; this.core.visible = this.face.visible = false; this.jlight.intensity = 0;
    if (h === 'titan') {
      const L = HEROES.titan; m.skin.color.set(L.skin); m.shirt.color.set(L.skin); m.shoe.color.set(L.skin); m.pant.color.set(L.shorts);
      b.lean.scale.set(L.scale * 1.22, L.scale, L.scale * 1.3); b.hs = L.scale; F.hair.visible = true; F.hel.visible = false;
      b.park.visible = false; b.parkAt = null; b.ridden = 'cycle'; // no parked bicycle beside a giant
    } else if (h === 'jet') {
      const L = HEROES.jet; b.models.heli.g.visible = false; b.park.visible = false; b.parkAt = null; b.ridden = 'cycle'; b.sink = undefined;
      for (const l of b.legs) l.a.visible = l.b.visible = l.f.visible = true;
      F.hip.visible = true; F.hair.visible = false; F.hel.visible = true;
      F.T.position.set(0, 1.2, 0); F.T.rotation.z = -.04; F.T.scale.set(.82, .86, 1.12); F.hd.position.set(.03, 1.61, 0); F.hel.position.set(.012, 1.63, 0);
      for (const k of ['skin', 'shirt', 'pant', 'shoe']) { m[k].metalness = .75; m[k].roughness = .32; }
      m.skin.color.set(L.trim); m.shirt.color.set(L.armour); m.pant.color.set(L.armour); m.shoe.color.set(L.trim);
      hm.color.set(L.armour); hm.metalness = .8; hm.roughness = .25;
      for (const j of this.jets) j.visible = b.kind !== 'walk'; this.core.visible = this.face.visible = true;
    }
  }

  // Jet Suit body: standing when hovering, tipped forward with arms back when flying fast
  poseJet() {
    if (this.bike.kind === 'walk') { this.bike.poseWalk(); this.jlight.intensity = .6; return; }
    const b = this.bike, v = b.v, jp = b.jp, cr = b.cr; b.v = 0; b.jp = 0; b.cr = 0; b.poseWalk(); b.v = v; b.jp = jp; b.cr = cr;
    const f = clamp(Math.abs(v) / b.R.top, 0, 1.3), air = b.air, a = (air ? -Math.min(f, 1) * 1.3 : 0) + b.pitch * .5;
    b.lean.rotation.z = a; b.lean.position.set(Math.sin(a), 1 - Math.cos(a), 0); // turn about the chest, not the feet
    const back = air ? clamp(f * 1.4, 0, 1) : 0;
    for (const m of b.arms) { const s = m.s, sh = [0, 1.38, s * .2], el = [lerp(.02, -.22, back), lerp(1.1, 1.08, back), s * lerp(.32, .27, back)], g = [lerp(.05, -.44, back), lerp(.86, .84, back), s * lerp(.38, .3, back)]; b.limb(m.a, sh, el); b.limb(m.b, el, g); m.h.position.set(...g); }
    const k = air ? .55 + b.thr * .9 : .18, t = performance.now();
    const at = [...b.arms.map(m => m.h.position), ...b.legs.map(l => l.f.position)];
    this.jets.forEach((j, i) => { j.position.copy(at[i]); if (i > 1) j.position.y -= .03; j.scale.set(1, k * (.85 + Math.sin(t * .05 + i) * .15), 1); j.visible = !b.first || i < 2; });
    this.jlight.intensity = (air ? 3 + b.thr * 6 : .8) * (.9 + Math.sin(t * .03) * .1);
  }

  // ---- powers ----
  power() {
    const b = this.bike;
    if (!b.hero) { this.toast('Powers are for heroes: press V for Titan or Jet Suit'); return; }
    if (this.cool > 0) return;
    if (b.hero === 'titan') { if (b.leap) { this.toast('You smash when you land'); return; } this.smash(1); this.cool = HEROES.titan.cool; }
    else { this.blast(); this.cool = HEROES.jet.cool; }
  }

  smash(k) {
    const b = this.bike, p = b.p, R = HEROES.titan.smash * k;
    b.cr = 1; this.shake = Math.max(this.shake, .9 * k);
    this.ring(p.x, p.y + .08, p.z, R, '#e8dcc0', .7); this.ring(p.x, p.y + .1, p.z, R * .55, '#fff6e0', .45);
    this.sound(55, .9, .9 * k);
    for (const o of this.traffic.v) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d < R && Math.abs(o.y - p.y) < 5) this.toss(o, dx / (d || 1), dz / (d || 1), (1 - d / R) * k + .25); }
    for (const f of this.flung) { const dx = f.x - p.x, dz = f.z - p.z, d = Math.hypot(dx, dz); if (d < R) this.kick(f, dx / (d || 1), dz / (d || 1), (1 - d / R) * k); }
  }

  // where a shot leaves the hand and which way it goes. Aim assist locks on to a vehicle close to where you look
  aim() {
    const b = this.bike, c = this.cam, J = HEROES.jet, dir = new THREE.Vector3(); c.updateMatrixWorld(); c.getWorldDirection(dir);
    const ch = Math.cos(b.h), sh = Math.sin(b.h), start = new THREE.Vector3(b.p.x + ch * .7 - sh * .3, b.p.y + (b.air ? 1.0 : 1.25), b.p.z + sh * .7 + ch * .3);
    const target = c.position.clone().addScaledVector(dir, 240), d = target.sub(start).normalize();
    // aim assist: lock on to a vehicle close to where you look
    let best = .978, to = new THREE.Vector3(), lock = null; const pick = new THREE.Vector3(); const range = J.speed * J.life; for (const o of this.traffic.v) { if (o.dead) continue; const t0 = Math.hypot(o.x - start.x, o.z - start.z) / J.speed, lead = (o.v || 0) * t0; to.set(o.x + Math.cos(o.h) * lead - start.x, o.y + .6 - start.y, o.z + Math.sin(o.h) * lead - start.z); const L = to.length(); if (L < 4 || L > range) continue; const k = to.dot(d) / L; if (k > best) { best = k; lock = o; pick.copy(to).divideScalar(L); } } if (lock) d.copy(pick); this.lock = lock;
    return { start, d, lock, range };
  }
  blast() {
    const J = HEROES.jet, { start, d } = this.aim();
    const mesh = new THREE.Mesh(this.boltGeo, new THREE.MeshBasicMaterial({ color: J.glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d); mesh.position.copy(start); mesh.frustumCulled = false; this.fx.add(mesh);
    this.bolts.push({ mesh, p: start, d, t: 0 }); this.repulse();
  }

  explode(x, y, z) {
    const J = HEROES.jet, R = J.blast, b = this.bike;
    const mesh = new THREE.Mesh(this.ballGeo, new THREE.MeshBasicMaterial({ color: '#ffb35a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    mesh.position.set(x, y, z); mesh.scale.setScalar(.2); mesh.frustumCulled = false; this.fx.add(mesh); this.booms.push({ mesh, t: 0, r: R * .45 });
    this.flash.position.set(x, y + 1, z); this.flash.intensity = 900;
    this.ring(x, floorAt(x, z, y + .5) + .08, z, R, '#ffcf8a', .5);
    const dist = Math.hypot(x - b.p.x, y - b.p.y, z - b.p.z); if (dist < 70) this.shake = Math.max(this.shake, .55 * (1 - dist / 70));
    this.sound(70, .7, .8 * clamp(1 - dist / 140, .15, 1));
    for (const o of this.traffic.v) { const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz); if (d < R && Math.abs(o.y - y) < 6) this.toss(o, dx / (d || 1), dz / (d || 1), (1 - d / R) + .3); }
    for (const f of this.flung) { const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz); if (d < R) this.kick(f, dx / (d || 1), dz / (d || 1), 1 - d / R + .3); }
  }

  // a traffic vehicle leaves the road and flies; it lies where it lands for a few seconds
  toss(o, ux, uz, k) {
    if (o.dead) return; o.dead = 1;
    const f = { k: o.k, x: o.x, y: o.y, z: o.z, h: o.h || 0, pt: o.pt || 0, col: o.col, sc: 1, hero: true, t: 0, vx: 0, vy: 0, vz: 0, spin: 0, pv: 0 };
    this.kick(f, ux, uz, k); this.traffic.extra.push(f); this.flung.push(f);
    if (this.flung.length > MAX_FLUNG) this.drop(this.flung[0]);
  }
  kick(f, ux, uz, k) { const m = MASS[f.k] || 1, up = HEROES.throwUp; f.vx += ux * (6 + 16 * k) * m; f.vz += uz * (6 + 16 * k) * m; f.vy = Math.max(f.vy, (up * .45 + up * k) * m); f.spin += (Math.random() - .5) * 7 * k; f.pv += (Math.random() - .5) * 6 * k; f.rest = false; f.t = 0; }
  drop(f) { const e = this.traffic.extra, i = e.indexOf(f); if (i >= 0) e.splice(i, 1); const j = this.flung.indexOf(f); if (j >= 0) this.flung.splice(j, 1); }

  ring(x, y, z, r, col, life) {
    const mesh = new THREE.Mesh(this.ringGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    mesh.position.set(x, y, z); mesh.scale.setScalar(.5); mesh.frustumCulled = false; this.fx.add(mesh); this.booms.push({ mesh, t: 0, r, life, ring: true });
  }

  // short built-in sounds: a low boom for smashes and blasts, a zap for the shot
  sound(freq, dur, vol, zap = false) {
    const s = this.snd, c = s.c; if (!c || c.state !== 'running' || s.muted) return; const T = c.currentTime;
    if (!this.noise) { const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n; }
    const g = c.createGain(); g.gain.setValueAtTime(vol, T); g.gain.exponentialRampToValueAtTime(.001, T + dur); g.connect(s.out);
    if (zap) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(freq, T); o.frequency.exponentialRampToValueAtTime(freq * .25, T + dur); o.connect(g); o.start(T); o.stop(T + dur); return; }
    const src = c.createBufferSource(), lp = c.createBiquadFilter(); src.buffer = this.noise; lp.type = 'lowpass'; lp.frequency.setValueAtTime(freq * 8, T); lp.frequency.exponentialRampToValueAtTime(freq, T + dur); src.connect(lp).connect(g); src.start(T); src.stop(T + dur);
    const o = c.createOscillator(), og = c.createGain(); o.frequency.setValueAtTime(freq, T); o.frequency.exponentialRampToValueAtTime(freq * .5, T + dur); og.gain.setValueAtTime(vol * .8, T); og.gain.exponentialRampToValueAtTime(.001, T + dur); o.connect(og).connect(s.out); o.start(T); o.stop(T + dur);
  }
  // the shot: a quick rising charge, then a bright crack with a falling thump
  repulse() {
    const s = this.snd, c = s.c; if (!c || c.state !== 'running' || s.muted) return; const T = c.currentTime;
    if (!this.noise) { const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n; }
    const env = (g, t0, v, t1) => { g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t1); g.connect(s.out); return g; };
    const ch = c.createOscillator(); ch.type = 'sine'; ch.frequency.setValueAtTime(520, T); ch.frequency.exponentialRampToValueAtTime(2600, T + .085); ch.connect(env(c.createGain(), T, .07, T + .1)); ch.start(T); ch.stop(T + .11);
    const t = T + .08, src = c.createBufferSource(), bp = c.createBiquadFilter(); src.buffer = this.noise; bp.type = 'bandpass'; bp.Q.value = .9; bp.frequency.setValueAtTime(3200, t); bp.frequency.exponentialRampToValueAtTime(900, t + .3); src.connect(bp).connect(env(c.createGain(), t, .32, t + .35)); src.start(t); src.stop(t + .36);
    const th = c.createOscillator(); th.type = 'triangle'; th.frequency.setValueAtTime(820, t); th.frequency.exponentialRampToValueAtTime(95, t + .3); th.connect(env(c.createGain(), t, .3, t + .34)); th.start(t); th.stop(t + .35);
  }
  // Jet Suit: walking <-> flying, keeping place, heading and camera
  swap(k) {
    const b = this.bike, P = { ...b.p }, h = b.h, cam = { ...b.cam }; b.setBase(k); Object.assign(b.p, P); b.h = h; Object.assign(b.cam, cam); b.R = RIDES[k === 'walk' ? 'walk' : 'jet'];
    if (k === 'walk') { const S = surfaceAt(P.x, P.z, P.y); b.high = P.y > .1 && !((S.edge || S.y > 0) && Math.abs(S.y - P.y) < .3); }
    this.dress(); this.labels?.();
  }
  // Space or Jump while walking in the suit
  takeoff() { const b = this.bike; if (b.hero !== 'jet' || b.kind !== 'walk' || b.leap) return; this.swap('heli'); b.vy = HEROES.jet.lift; b.p.y += .2; b.air = true; this.liftT = 0; }
  // the aim marker follows the shot's path to the first thing it would hit
  marker(show) {
    const M = this.reticle; M.visible = show; if (!show) return;
    const { start, d, lock, range } = this.aim(); let at = null;
    if (lock) at = new THREE.Vector3(lock.x, lock.y + 1, lock.z);
    else { const p = start.clone(), q = { x: 0, y: 0, z: 0 }; for (let u = 3; u <= range && !at; u += 3) { p.copy(start).addScaledVector(d, u); const fl = floorAt(p.x, p.z, p.y + .3); if (p.y <= fl + .05) at = p.clone().setY(fl + .1); else { q.x = p.x; q.y = p.y; q.z = p.z; if (collide(q, .25) > .01) at = p.clone(); } } }
    const far = !at; if (far) at = start.clone().addScaledVector(d, range);
    const D = at.distanceTo(this.cam.position); M.position.copy(at); M.quaternion.copy(this.cam.quaternion); M.scale.setScalar(Math.max(.4, D * .026) * (lock ? .8 + Math.sin(performance.now() * .015) * .12 : 1));
    this.aimMat.color.set(lock ? '#ff3b30' : HEROES.jet.glow); this.aimMat.opacity = far ? .45 : .9;
  }

  // ---- every frame ----
  update(dt, riding) {
    const b = this.bike, tr = this.traffic; this.cool = Math.max(0, this.cool - dt);
    if (b.hero === 'titan') {
      if (this.wasLeap && !b.leap && b.big && !b.chute) this.smash(clamp(b.thud || .6, .5, 1.3)); // landing from a giant leap
      this.wasLeap = b.leap;
      if (!b.leap && Math.abs(b.v) > 2) { const c = Math.cos(b.h), s = Math.sin(b.h); for (const o of tr.v) { const dx = o.x - b.p.x, dz = o.z - b.p.z, fw = dx * c + dz * s, l = Math.abs(-dx * s + dz * c); if (fw > 0 && fw < 3.2 + o.len / 2 && l < 1.8 + o.wid / 2 && Math.abs(o.y - b.p.y) < 3) this.toss(o, c, s, .25 + Math.abs(b.v) / 30); } } // walking into traffic shoves it aside
    } else this.wasLeap = false;
    if (b.hero === 'jet' && riding) { this.liftT += dt; if (b.kind === 'heli' && !b.air && b.vy <= 0 && this.liftT > .6) this.swap('walk'); } // landed: walk
    this.marker(b.hero === 'jet' && riding && !b.chute);
    // shots
    for (let i = this.bolts.length; i--;) { const B = this.bolts[i], J = HEROES.jet, step = J.speed * dt, n = Math.ceil(step / 2.5); let hit = null; B.t += dt;
      for (let k = 0; k < n && !hit; k++) { B.p.addScaledVector(B.d, step / n); const { x, y, z } = B.p;
        if (y <= floorAt(x, z, y + .3) + .05) hit = [x, Math.max(y, floorAt(x, z, y + .3)), z];
        else { const q = { x, y, z }; if (collide(q, .25) > .01) hit = [x, y, z]; else for (const o of tr.v) if (Math.abs(o.y + 1 - y) < 2.4 && Math.hypot(o.x - x, o.z - z) < o.len / 2 + .9) { hit = [x, y, z]; break; } } }
      B.mesh.position.copy(B.p);
      if (hit || B.t > J.life) { this.fx.remove(B.mesh); B.mesh.material.dispose(); this.bolts.splice(i, 1); this.explode(...(hit || B.p.toArray())); } } // out of range: it bursts in the air
    // fireballs and rings
    for (let i = this.booms.length; i--;) { const o = this.booms[i]; o.t += dt; const L = o.life || .5, u = o.t / L;
      if (o.ring) { o.mesh.scale.setScalar(.5 + o.r * Math.sqrt(u)); o.mesh.material.opacity = Math.max(0, .85 * (1 - u)); }
      else { o.mesh.scale.setScalar(.2 + o.r * Math.sqrt(u)); o.mesh.material.opacity = Math.max(0, 1 - u); o.mesh.material.color.setHSL(.08 - u * .06, 1, .62 - u * .3); }
      if (u >= 1) { this.fx.remove(o.mesh); o.mesh.material.dispose(); this.booms.splice(i, 1); } }
    this.flash.intensity *= Math.exp(-dt * 9);
    // flying vehicles
    for (let i = this.flung.length; i--;) { const f = this.flung[i]; f.t += dt;
      if (!f.rest) { f.vy -= 20 * dt; const ox = f.x, oz = f.z; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.h += f.spin * dt; f.pt += f.pv * dt;
        const q = { x: f.x, y: f.y, z: f.z }; if (collide(q, .9) > .01) { f.x = ox; f.z = oz; f.vx *= -.3; f.vz *= -.3; }
        const fl = floorAt(f.x, f.z, f.y + 1.5); if (f.y <= fl) { f.y = fl; f.vy = -f.vy * .28; f.vx *= .55; f.vz *= .55; f.spin *= .5; f.pv *= .4; if (Math.abs(f.vy) < 2.2 && Math.hypot(f.vx, f.vz) < 1.4) f.rest = true; } }
      else f.pt = lerp(f.pt, Math.round(f.pt / Math.PI) * Math.PI, 1 - Math.exp(-dt * 5)); // settle on its wheels or its roof
      if (f.t > 12 || Math.hypot(f.x - b.p.x, f.z - b.p.z) > 400) this.drop(f); }
    // camera shake (the camera is placed again next frame, so this never builds up)
    if (riding && this.shake > .01) { const s = this.shake; this.cam.position.x += (Math.random() - .5) * s; this.cam.position.y += (Math.random() - .5) * s * .7; this.cam.position.z += (Math.random() - .5) * s; this.shake *= Math.exp(-dt * 5); } else if (!riding) this.shake = 0;
  }
}

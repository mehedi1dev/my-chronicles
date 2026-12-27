// Big modern places built on their real map outlines: shopping malls, graveyards, an amusement park.
// Each entry is a landmark like the ones in landmarks.js. Here a = 0, so inside build(k) x points east, z points south,
// in metres from the entry's (x, z). Outline points come from OpenStreetMap; heights from the map or Google Open Buildings.
import * as THREE from 'three';
import { Builder, canvasTex } from './core.js';
import { mats } from './materials.js';
import { dome, minaret, arch, Shift } from './landmarks.js';

// ---- helpers ----
const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const near = (P, x, z) => { let d = 1e9, at = null; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[j], [bx, bz] = P[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)), q = Math.hypot(ax + dx * t - x, az + dz * t - z); if (q < d) { d = q; at = { x: ax + dx * t, z: az + dz * t, i: j, t }; } } return { d, ...at }; };
// clear(u, v, pad): map buildings and trees whose centre is inside one of the outlines (grown by pad) are left out
const zone = (...polys) => (u, v, pad = 0) => polys.some(P => inside(P, u, v) || pad > 0 && near(P, u, v).d < pad);
const circle = (x, z, r, n = 28) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, z + Math.sin(i / n * Math.PI * 2) * r]);
const rand = seed => { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const unit = (x, z) => { const L = Math.hypot(x, z) || 1; return [x / L, z / L]; };

// lit windows and signs: one switch for all of them
const NIGHT = [], lights = on => { for (const m of NIGHT) { m.emissiveIntensity = on ? m.userData.glow : m.userData.day || 0; if (m.userData.dim) m.userData.col ? m.color.copy(m.userData.col).multiplyScalar(on ? .32 : 1) : m.color.setScalar(on ? .32 : 1); } };
const PLAIN = {}, plain = col => { if (PLAIN[col]) return PLAIN[col]; const m = PLAIN[col] = new THREE.MeshStandardMaterial({ color: col, roughness: .9 }); m.userData = { tile: [1, 1], glow: 0, dim: 1, col: m.color.clone() }; NIGHT.push(m); return m; };
// facade texture: one tile is w metres wide and one floor (fh metres) tall
const FAC = {};
function facade(name, o) {
  if (FAC[name]) return FAC[name];
  const draw = lit => (g, W, H) => {
    const r = rand(o.seed || 11); g.fillStyle = lit ? '#000' : o.wall; g.fillRect(0, 0, W, H);
    if (!lit && o.band) { g.fillStyle = o.band; g.fillRect(0, H * (1 - o.bh), W, H * o.bh); }
    const cw = W / o.cols, ww = cw * o.ww, wh = H * o.wh, y0 = H * (1 - o.wy) - wh;
    for (let i = 0; i < o.cols; i++) {
      const x0 = i * cw + (cw - ww) / 2;
      if (lit) { g.fillStyle = r() < (o.on ?? .6) ? (r() < .5 ? '#ffd39a' : '#fff0d0') : '#000'; g.fillRect(x0, y0, ww, wh); continue; }
      const gr = g.createLinearGradient(0, y0, 0, y0 + wh); gr.addColorStop(0, o.sky || o.glass); gr.addColorStop(1, o.glass); g.fillStyle = gr; g.fillRect(x0, y0, ww, wh);
      g.fillStyle = `rgba(255,255,255,${r() * .08})`; g.fillRect(x0, y0, ww, wh);
      if (o.mull) { g.fillStyle = o.frame || o.wall; for (let m = 1; m < o.mull; m++) g.fillRect(x0 + ww * m / o.mull - 1.5, y0, 3, wh); }
      if (o.frame) { g.strokeStyle = o.frame; g.lineWidth = 4; g.strokeRect(x0, y0, ww, wh); }
    }
    if (!lit && o.sign) for (let i = 0; i < o.cols; i++) { g.fillStyle = o.sign[(i * 7 + 3) % o.sign.length]; g.fillRect(i * cw + 6, 8, cw - 12, H * .13); }
  };
  const map = canvasTex(256, 256, draw(false)), emissiveMap = canvasTex(256, 256, draw(true));
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap, emissive: '#ffffff', emissiveIntensity: 0, roughness: o.rough ?? .6, metalness: o.metal ?? .1 });
  m.userData = { tile: [o.w, o.fh], glow: o.glow ?? .75, dim: 1 }; NIGHT.push(m); return FAC[name] = m;
}
const STYLE = {
  shop: { w: 6, fh: 5.5, wall: '#d8d2c4', glass: '#2a3d44', sky: '#7d98a3', cols: 1, ww: .88, wh: .64, wy: .02, frame: '#3a3f44', mull: 3, sign: ['#c0392b', '#1f6fb2', '#e67e22', '#16a085', '#8e44ad', '#2c3e50'], on: .95 },
  bcity: { w: 8, fh: 4.6, wall: '#e6dfcf', band: '#cdc3ad', bh: .14, glass: '#21404e', sky: '#8db0c1', cols: 2, ww: .92, wh: .4, wy: .32, mull: 4, frame: '#9aa5a8', on: .5 },
  blue: { w: 3, fh: 3.8, wall: '#86a2ae', glass: '#1b4a68', sky: '#9fc6dc', cols: 2, ww: .95, wh: .8, wy: .12, metal: .45, rough: .25, on: .55 },
  drum: { w: 2.6, fh: 3.8, wall: '#cfd8dc', glass: '#235a7c', sky: '#a9d2e8', cols: 1, ww: .96, wh: .84, wy: .1, metal: .5, rough: .2, on: .6 },
  sena: { w: 6, fh: 4.4, wall: '#ece6d8', band: '#1f5a3c', bh: .12, glass: '#1c3a33', sky: '#6f9a8c', cols: 2, ww: .72, wh: .48, wy: .32, frame: '#c9c2b2', on: .5 },
};
const fac = k => facade(k, STYLE[k]);

// walls standing on an outline, textured by the material's tile size; whole tiles per side so windows are not cut
function walls(P, y0, y1, m) {
  const [fw, fh] = m.userData.tile || [1, 1], pos = [], nor = [], uv = [], idx = []; let A = 0;
  for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }
  const s = A > 0 ? 1 : -1;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < .05) continue;
    const nx = s * dz / L, nz = -s * dx / L, k = pos.length / 3, U = Math.max(1, Math.round(L / fw));
    pos.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]); for (let j = 0; j < 4; j++) nor.push(nx, 0, nz);
    uv.push(0, y0 / fh, U, y0 / fh, U, y1 / fh, 0, y1 / fh);
    if (s > 0) idx.push(k, k + 2, k + 1, k, k + 3, k + 2); else idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return new THREE.Mesh(g, m);
}
const flat = (P, y, m = plain('#8f8b83')) => { const g = new THREE.ShapeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(p[0], -p[1])))).rotateX(-Math.PI / 2); g.translate(0, y, 0); return new THREE.Mesh(g, m); };
// a block: walls in bands [[height, material], ...] from the ground up, then a roof
function block(k, P, bands, top = plain('#8f8b83'), y = 0) { for (const [h, m] of bands) { k.add(walls(P, y, y + h, m)); y += h; } k.add(flat(P, y, top)); return y; }
// solid outline for riders and walkers, in short pieces
function solid(k, P, h) { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6); for (let j = 0; j < n; j++) k.seg([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n], [a[0] + (b[0] - a[0]) * (j + 1) / n, a[1] + (b[1] - a[1]) * (j + 1) / n], h); } }
// sign facing (nx, nz): lines of [text, css font, colour]
function sign(k, lines, w, h, x, y, z, nx, nz, bg) {
  const t = canvasTex(1024, Math.max(64, Math.round(1024 * h / w)), (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([s, f, c], i) => { g.fillStyle = c; g.font = f; g.fillText(s, W / 2, H * (i + .55) / lines.length, W * .96); }); }, true, false);
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: bg ? 0 : .45, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .12, roughness: .6, side: THREE.DoubleSide });
  m.userData = { glow: .85, day: .12, own: 1 }; NIGHT.push(m);
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x + nx * .4, y, z + nz * .4); o.rotation.y = Math.atan2(nx, nz); k.add(o); o.castShadow = false; return o;
}
const F = (px, w = 800) => `${w} ${px}px "Anek Bangla","Baloo Da 2",sans-serif`;
const glassMat = new THREE.MeshStandardMaterial({ color: '#7fb4cc', roughness: .12, metalness: .6, transparent: true, opacity: .78 });
// a moving part: f(object, seconds) sets its pose each frame it is drawn
const anim = (o, f) => { o.onBeforeRender = () => { f(o, performance.now() / 1000); o.updateMatrixWorld(); }; return o; };
const part = (k, B, x, y, z) => { const o = new THREE.Mesh(B.build(), mats.prop); o.position.set(x, y, z); k.add(o); return o; };

// ---- Bashundhara City, Panthapath ----
const BC = [[-50, -29.7], [-47.8, -33.2], [-45.5, -36.2], [-41.1, -39.1], [-31, -43.5], [-29.9, -48.1], [-21.5, -48.3], [-3.8, -45.1], [2.7, -47.1], [12.9, -46.8], [22.4, -44.6], [29.4, -40.8], [52.4, -36.2], [64.4, -31.4], [73.6, -21.2], [71.9, -12.3], [79.7, -10.8], [77.7, 4.4], [78.1, 27], [76.3, 49.4], [69.3, 84.3], [15.5, 71.6], [17.2, 62.7], [-11.6, 57], [-13.5, 65.3], [-20.5, 63.5], [-61, 57], [-60.3, 54.1], [-73.4, 51.6], [-65.6, 7.9], [-60.9, 8.6], [-55, -25.7], [-50.8, -25.2]];
const BCT = [[37.8, 41.1], [75.8, 49.6], [70.7, 72.4], [32.6, 63.9]], BCD = circle(59.4, 66.3, 12.9, 32);
function bashundhara(k) {
  const { S } = k, H = 30;
  const top = block(k, BC, [[5.5, fac('shop')], [H - 5.5, fac('bcity')], [1.4, plain('#d9d1bf')]]); solid(k, BC, top);
  // office tower over the south-east corner and the round glass drum in front of it
  block(k, BCT, [[61.4 - top, fac('blue')], [2.6, plain('#c9d2d6')]], plain('#7d8a90'), top); S.tube([54, 64, 57], [54, 74, 57], .3, .12, '#d9dde0', 6);
  block(k, BCD, [[52, fac('drum')], [3.6, plain('#d5dde0')]], plain('#8f9aa0')); solid(k, BCD, 55);
  // atrium skylight
  { const d = new THREE.Mesh(new THREE.SphereGeometry(17, 28, 6, 0, Math.PI * 2, 0, Math.PI / 2), glassMat); d.scale.y = .42; d.position.set(5, top, 5); k.add(d); S.tube([5, top, 5], [5, top + .8, 5], 17.6, 17.6, '#d7d2c6', 28); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; S.tube([5 + Math.cos(a) * 17, top + .8, 5 + Math.sin(a) * 17], [5 + Math.cos(a) * 9, top + 6, 5 + Math.sin(a) * 9], .18, .18, '#e9e6de', 4); } }
  // main entrance in the recess on Panthapath
  { const [tx, tz] = unit(28.8, 5.7), nx = -tz, nz = tx, cx = 2.8 + nx * 1.6, cz = 59.9 + nz * 1.6; S.box(cx, 0, cz, 24, 15, 3.2, '#2b5468', tx, tz).box(cx, 15, cz, 25, 1.2, 3.6, '#ece8de', tx, tz).box(cx + nx * 4.5, 7, cz + nz * 4.5, 24, .5, 7, '#ece8de', tx, tz); for (const q of [-11, 11]) S.tube([cx + tx * q + nx * 7.6, 0, cz + tz * q + nz * 7.6], [cx + tx * q + nx * 7.6, 7, cz + tz * q + nz * 7.6], .3, .3, '#d8d4ca', 8); }
  // signs facing Panthapath
  { const [tx, tz] = unit(53.8, 12.7); sign(k, [['BASHUNDHARA CITY', F(150), '#c8102e']], 27, 4.2, 30.7, 22, 75.2, -tz, tx); }
  { const [tx, tz] = unit(40.5, 6.5); sign(k, [['বসুন্ধরা সিটি', F(190), '#c8102e']], 26, 4.8, -40.75, 22, 60.25, -tz, tx); }
  { const [tx, tz] = unit(38.1, 8.5); sign(k, [['BASHUNDHARA', F(170), '#ffffff']], 30, 3.4, 51.6, 58.4, 68.2, -tz, tx); }
  k.night = lights;
}

// ---- Sena Shopping Complex, Savar (Nabinagar) ----
const SN = [[-75.6, 5], [-65.9, 12.1], [-54.3, -3.7], [-36, 9.7], [-27.3, -2.1], [-22.7, 1.3], [-13.1, -4.9], [-.8, -8.5], [12.2, -8.5], [22.8, -1.5], [51.6, -44], [72.7, -29.2], [93.1, -13.9], [96.6, -8.3], [26.2, 86.8], [-79.2, 9.8]];
function sena(k) {
  const { S, B } = k, top = block(k, SN, [[5.2, fac('shop')], [13.2, fac('sena')], [1.5, plain('#1f5a3c')]]); solid(k, SN, top);
  // glass entrance hall facing the Dhaka-Aricha highway
  const [tx, tz] = unit(105.4, 77), nx = -tz, nz = tx, cx = -26.5 + nx * 1.6, cz = 48.3 + nz * 1.6;
  S.box(cx, 0, cz, 20, 17, 3.2, '#2a4a40', tx, tz).box(cx, 17, cz, 21, 1.2, 3.6, '#1f5a3c', tx, tz).box(cx + nx * 4, 5.6, cz + nz * 4, 20, .5, 6, '#e9e3d4', tx, tz);
  for (const q of [-9.5, 9.5]) S.tube([cx + tx * q + nx * 6.6, 0, cz + tz * q + nz * 6.6], [cx + tx * q + nx * 6.6, 5.6, cz + tz * q + nz * 6.6], .28, .28, '#d8d2c4', 8);
  sign(k, [['সেনা শপিং কমপ্লেক্স', F(120), '#ffffff'], ['SENA SHOPPING COMPLEX', F(96), '#f4d35e']], 19, 4.6, cx + nx * 1.7, 12.6, cz + nz * 1.7, nx, nz, '#1f5a3c');
  sign(k, [['SENA SHOPPING COMPLEX', F(130), '#1f5a3c']], 34, 3, -26.5 + tx * 30, 15.6, 48.3 + tz * 30, nx, nz);
  // prayer hall dome on the roof, over the mosque inside
  { const m = new Shift(S, -11.5, 37.3, top); m.box(0, 0, 0, 13, 4, 13, '#f1ede3'); dome(m, 0, 4, 0, 4.4, '#e9e5da'); minaret(new Shift(B, -1, 27, top), 0, 0, 11, .75, '#f1ede3', '#e9e5da'); }
  k.night = lights;
}

// ---- graveyards: real outline, boundary wall, gate, mosque, thousands of graves under trees ----
const BANANI = [[-65, 59], [-103, 88], [-116, 145], [-230, 124], [-317, 112], [-307, 3], [-249, 11], [-248, -3], [-137, -1], [-59, 13], [-33, 18], [-15, 13], [-21, -43], [-21, -47], [66, -88], [193, -88], [193, -53], [203, -53], [203, -51], [203, -39], [193, -41], [182, -41], [173, -38], [162, -32], [153, -23], [59, -26], [0, 21]];
const AZIMPUR = [[102, 233], [160, 237], [147, 67], [94, 72], [92, 13], [90, -51], [81, -258], [65, -261], [65, -344], [6, -340], [-11, -335], [-68, -296], [-160, -232], [-101, -194], [-95, -187], [-50, -102], [-44, -55], [-57, 17], [-65, 66], [-67, 105], [-67, 118], [-66, 125], [-63, 135], [-61, 140], [-45, 176], [-33, 211], [-26, 237], [21, 235], [53, 235]];
const GRAVE = (() => { const g = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .9) p.setXYZ(i, p.getX(i) * .84, 1, p.getZ(i) * .96); g.computeVertexNormals(); return g; })();
// where the line z = const crosses an outline: [[x0, x1], ...] inside it
const spans = (P, z) => { const xs = []; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z)) xs.push(xi + (z - zi) * (xj - xi) / (zj - zi)); } xs.sort((a, b) => a - b); const o = []; for (let i = 0; i + 1 < xs.length; i += 2) o.push([xs[i], xs[i + 1]]); return o; };
const cut = (A, B) => { const o = []; for (const [a0, a1] of A) for (const [b0, b1] of B) { const x0 = Math.max(a0, b0), x1 = Math.min(a1, b1); if (x1 > x0) o.push([x0, x1]); } return o; };
const graveMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
// where the gate is: the point of the outline nearest the road, with the wall direction and the outward normal
const gateOf = (P, road) => { const g = near(P, ...road), a = P[g.i], b = P[(g.i + 1) % P.length], [tx, tz] = unit(b[0] - a[0], b[1] - a[1]); let nx = -tz, nz = tx; if ((road[0] - g.x) * nx + (road[1] - g.z) * nz < 0) nx = -nx, nz = -nz; return { x: g.x, z: g.z, i: g.i, tx, tz, nx, nz }; };
const mosqueAt = G => [G.x - G.nx * 24, G.z - G.nz * 24];
function graveyard(k, P, road, en, bn, seed) {
  const { S } = k, G = gateOf(P, road), r = rand(seed), M = mosqueAt(G);
  k.turf(P, .03);
  // boundary wall, open at the gate
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (i !== G.i) { k.wall(a[0], a[1], b[0], b[1], 2.4, '#e2ddd0'); continue; } const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.hypot(G.x - a[0], G.z - a[1]) / L, g = 5.5 / L; if (t - g > .01) k.wall(a[0], a[1], a[0] + (b[0] - a[0]) * (t - g), a[1] + (b[1] - a[1]) * (t - g), 2.4, '#e2ddd0'); if (t + g < .99) k.wall(a[0] + (b[0] - a[0]) * (t + g), a[1] + (b[1] - a[1]) * (t + g), b[0], b[1], 2.4, '#e2ddd0'); }
  // gate: two pillars, a beam with the name, small domes on top
  for (const q of [-4.6, 4.6]) { const x = G.x + G.tx * q, z = G.z + G.tz * q; S.box(x, 0, z, 1.5, 6, 1.5, '#f2efe6', G.tx, G.tz); dome(S, x, 6, z, .7, '#2f7a52'); k.seg([x - .8, z - .8], [x + .8, z + .8], 6); }
  S.box(G.x, 5, G.z, 10.8, 1.6, 1.3, '#f2efe6', G.tx, G.tz).box(G.x, 6.6, G.z, 6, .5, 1.1, '#2f7a52', G.tx, G.tz);
  sign(k, [[bn, F(100), '#1d5e3b'], [en, F(64), '#333333']], 8.6, 1.5, G.x + G.nx * .3, 5.8, G.z + G.nz * .3, G.nx, G.nz, '#f7f4ea');
  sign(k, [[bn, F(100), '#1d5e3b']], 8.6, 1.5, G.x - G.nx * .3, 5.8, G.z - G.nz * .3, -G.nx, -G.nz, '#f7f4ea');
  // mosque inside the gate
  if (inside(P, ...M)) { const m = new Shift(S, M[0], M[1]); m.box(0, 0, 0, 18, .6, 14, '#cfc9bb').box(0, .6, 0, 16, 6.4, 12, '#f3f0e8').box(0, 7, 0, 16.6, .6, 12.6, '#2f7a52'); arch(S, M[0] + 8, .6, M[1], 1, 0, 2.6, 4.2, '#2b2a28', .5); for (const z of [-3.5, 3.5]) arch(S, M[0] + 8, .6, M[1] + z, 1, 0, 1.8, 3.4, '#2b2a28', .5); dome(m, 0, 7.6, 0, 4, '#f3f0e8'); minaret(new Shift(S, M[0] + 7, M[1] - 7), 0, 0, 15, .8, '#f3f0e8', '#2f7a52'); k.solid(16, 12, 7, M[0], M[1]); }
  // graves in rows running north to south, found row by row (fast), kept 3 m off the wall, with paths and a lane to the mosque.
  // They are split into 90 m squares and a square is drawn only within 200 m of the rider.
  const zs = P.map(p => p[1]), cells = new Map(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), c = new THREE.Color(), WH = ['#f1efe9', '#e4e0d6', '#d9dcdc', '#c8c3b8', '#efe9dc'];
  const dx = M[0] - G.x, dz = M[1] - G.z, l2 = dx * dx + dz * dz, lane = (x, z) => { const t = Math.max(0, Math.min(1, ((x - G.x) * dx + (z - G.z) * dz) / l2)); return Math.hypot(G.x + dx * t - x, G.z + dz * t - z) < 4.5; };
  const add = (x, z, sx, sy, sz, col) => { const key = Math.floor(x / 90) + ',' + Math.floor(z / 90); let e = cells.get(key); if (!e) cells.set(key, e = { m: [], c: [] }); e.m.push(m4.compose(ps.set(x, 0, z), q, sc.set(sx, sy, sz)).clone()); e.c.push(col); };
  for (let z = Math.min(...zs) + 4; z < Math.max(...zs) - 4; z += 3.3) {
    if (((z % 47) + 47) % 47 < 3.6) continue;
    let sp = spans(P, z); for (const o of [-3.2, 3.2]) sp = cut(sp, spans(P, z + o));
    for (const [x0, x1] of sp) for (let x = x0 + 3.2; x < x1 - 3.2; x += 1.9) {
      const X = x + (r() - .5) * .3, Z = z + (r() - .5) * .4;
      if (r() > .82 || ((x % 38) + 38) % 38 < 3.4 || lane(X, Z) || Math.abs(X - M[0]) < 13 && Math.abs(Z - M[1]) < 11) continue;
      const t = r(); if (t < .56) add(X, Z, .9 + r() * .15, .32 + r() * .16, 2 + r() * .3, r() < .7 ? '#7d5f43' : '#5f7a3a');
      else { add(X, Z, .95, .3 + r() * .3, 2.2, WH[Math.floor(r() * 5)]); if (t > .86) add(X, Z - 1, .8, .9 + r() * .4, .14, r() < .5 ? '#f4f2ee' : '#3a3a3a'); }
    }
  }
  const parts = [];
  for (const [key, e] of cells) { const o = new THREE.InstancedMesh(GRAVE, graveMat, e.m.length); e.m.forEach((m, i) => { o.setMatrixAt(i, m); o.setColorAt(i, c.set(e.c[i])); }); o.computeBoundingSphere(); k.add(o); o.castShadow = false; const [i, j] = key.split(',').map(Number); parts.push([o, i * 90 + 45, j * 90 + 45]); }
  k.tick = (u, v) => { for (const [o, x, z] of parts) o.visible = Math.hypot(x - u, z - v) < 200; };
  k.night = lights;
}
// trees for the tree system: [x, z, size]
function graveTrees(P, road, seed, per) {
  const r = rand(seed + 1), G = gateOf(P, road), M = mosqueAt(G), xs = P.map(p => p[0]), zs = P.map(p => p[1]), o = [];
  let A = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; } const n = Math.abs(A / 2) / per;
  for (let i = 0; i < n * 8 && o.length < n; i++) { const x = Math.min(...xs) + r() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + r() * (Math.max(...zs) - Math.min(...zs)); if (inside(P, x, z) && Math.hypot(x - M[0], z - M[1]) > 16 && Math.hypot(x - G.x, z - G.z) > 10) o.push([x, z, .9 + r() * 1.1]); }
  return o;
}

// ---- Fantasy Kingdom, Ashulia: entrance castle, Ferris wheel, roller coaster, pirate ship, carousel, drop tower, water park ----
// from the Ashulia highway in the north to Government Road in the south
const FK = [[-175, -95], [-12, -95], [-12, 212], [-175, 212]];
function fantasy(k) {
  const { B, S } = k;
  k.lawn(-93.5, 58.5, 163, 307);
  // paths and boundary fence
  B.box(-95, 0, 58, 9, .07, 298, '#cdbb9c').box(-95, 0, 40, 150, .07, 8, '#cdbb9c').box(-95, 0, 128, 150, .07, 8, '#cdbb9c');
  for (let i = 0; i < 4; i++) { const a = FK[i], b = FK[(i + 1) % 4]; if (i) k.wall(a[0], a[1], b[0], b[1], 2.2, '#e8d9b5'); else { k.wall(a[0], a[1], -104, a[1], 2.2, '#e8d9b5'); k.wall(-86, a[1], b[0], b[1], 2.2, '#e8d9b5'); } }
  // entrance castle facing the Ashulia highway
  { const Z = -92, P = '#f4c6d4', W = '#fbf1de', R = '#2f6fb7';
    S.box(-95, 0, Z, 16, 15, 8, P).box(-95, 15, Z, 17, 1, 9, W); for (let i = -3; i <= 3; i++) S.box(-95 + i * 2.4, 16, Z - 4.2, 1.2, 1.4, .8, W);
    arch(S, -95, 0, Z - 4.05, 0, -1, 7, 9.5, '#3b2a3a');
    for (const [x, h, r] of [[-106, 21, 3.4], [-84, 21, 3.4], [-118, 14, 2.6], [-72, 14, 2.6]]) { S.tube([x, 0, Z], [x, h, Z], r, r, W, 14).tube([x, h, Z], [x, h + .7, Z], r + .5, r + .5, P, 14).tube([x, h + .7, Z], [x, h + r * 2.6, Z], r + .6, .08, R, 14).tube([x, h + r * 2.6, Z], [x, h + r * 2.6 + 2.4, Z], .06, .06, '#555', 4).box(x + .7, h + r * 2.6 + 1.4, Z, 1.4, .9, .06, '#e63946'); k.seg([x - r, Z], [x + r, Z], h); }
    for (const s of [-1, 1]) { S.box(-95 + s * 15.5, 0, Z, 12, 10, 5, P).box(-95 + s * 15.5, 10, Z, 12.6, .8, 5.6, W); k.seg([-95 + s * 9.5, Z], [-95 + s * 21.5, Z], 10); }
    sign(k, [['FANTASY KINGDOM', F(150, 900), '#ffd23f']], 15, 2.6, -95, 12.2, Z - 4.1, 0, -1, '#7b2cbf'); S.box(-95, 17.4, Z - 3.9, 18.8, 4.4, .5, W); sign(k, [['ফ্যান্টাসি কিংডম', F(150), '#7b2cbf']], 18, 3, -95, 19.6, Z - 4.4, 0, -1); }
  // Ferris wheel: the wheel turns, the cabins hang level
  { const X = -145, Z = -25, Y = 21, R = 17, w = new Builder(), N = 18;
    for (const s of [-1.6, 1.6]) { w.ring(s, 0, 0, R, .28, '#e63946', 'x', 48).ring(s, 0, 0, R * .55, .16, '#f1faee', 'x', 32); for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; w.tube([s, 0, 0], [s, Math.sin(a) * R, Math.cos(a) * R], .09, .09, '#f1faee', 4, false); } }
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; w.tube([-1.7, Math.sin(a) * R, Math.cos(a) * R], [1.7, Math.sin(a) * R, Math.cos(a) * R], .1, .1, '#ffd166', 4, false); }
    w.tube([-2.4, 0, 0], [2.4, 0, 0], .9, .9, '#adb5bd', 12);
    for (const s of [-3.4, 3.4]) for (const d of [-1, 1]) S.tube([X + s, 0, Z + d * 9], [X + s * .75, Y, Z], .45, .32, '#dee2e6', 8);
    S.box(X, 0, Z, 12, .6, 22, '#adb5bd').box(X, .6, Z + 3, 6, 2.6, 4, '#ffd166');
    const wheel = part(k, w, X, Y, Z), cab = new Builder(); cab.box(0, -2.7, 0, 1.9, 2.2, 1.9, '#ffffff').box(0, -.6, 0, 2.1, .25, 2.1, '#e63946').tube([0, -.5, 0], [0, 0, 0], .06, .06, '#666', 4, false);
    const cabs = new THREE.InstancedMesh(cab.build(), mats.prop, N), c = new THREE.Color(), CC = ['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b', '#9b5de5'], m4 = new THREE.Matrix4();
    for (let i = 0; i < N; i++) { cabs.setColorAt(i, c.set(CC[i % CC.length])); cabs.setMatrixAt(i, m4.makeTranslation(X, Y + Math.sin(i / N * Math.PI * 2) * R, Z + Math.cos(i / N * Math.PI * 2) * R)); } cabs.frustumCulled = false; k.add(cabs);
    anim(wheel, (o, t) => { const a0 = t * .12; o.rotation.x = -a0; for (let i = 0; i < N; i++) { const a = a0 + i / N * Math.PI * 2; cabs.setMatrixAt(i, m4.makeTranslation(X, Y + Math.sin(a) * R, Z + Math.cos(a) * R)); } cabs.instanceMatrix.needsUpdate = true; });
    k.solid(12, 22, 3, X, Z); }
  // roller coaster: a loop of track with hills on yellow posts, a train running round
  { const X = -140, Z = 110, path = t => { const a = t * Math.PI * 2; return [X + 24 * Math.cos(a), 5 + 9 * Math.max(0, Math.sin(a * 2 + .6)) + 10 * Math.max(0, Math.cos(a - .4)) ** 3, Z + 52 * Math.sin(a)]; }, n = 160;
    for (let i = 0; i < n; i++) { const p = path(i / n), q = path((i + 1) / n), [dx, dz] = unit(q[0] - p[0], q[2] - p[2]); for (const s of [-.6, .6]) S.tube([p[0] - dz * s, p[1], p[2] + dx * s], [q[0] - dz * s, q[1], q[2] + dx * s], .1, .1, '#e63946', 4, false); if (i % 2 === 0) S.box(p[0], p[1] - .15, p[2], .25, .12, 1.6, '#495057', dx, dz); if (i % 5 === 0) { S.tube([p[0], 0, p[2]], [p[0], p[1] - .2, p[2]], .2, .2, '#ffd166', 6, false); k.seg([p[0] - .3, p[2] - .3], [p[0] + .3, p[2] + .3], p[1]); } }
    S.box(X + 24, 0, Z, 6, 3.5, 14, '#118ab2').box(X + 24, 3.5, Z, 7, .5, 15, '#ffd166');
    const car = new Builder(); car.box(-.8, 0, 0, 1.7, .7, 1.5, '#ffd166').box(.6, 0, 0, .3, 1.1, 1.5, '#e63946'); const train = new THREE.InstancedMesh(car.build(), mats.prop, 5), m4 = new THREE.Matrix4(), e = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), O = new THREE.Vector3(1, 1, 1); train.frustumCulled = false; k.add(train);
    anim(train, (o, t) => { for (let i = 0; i < 5; i++) { const u = ((t * .045 - i * .012) % 1 + 1) % 1, p = path(u), q = path(u + .004), h = Math.atan2(q[2] - p[2], q[0] - p[0]), pitch = Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2])); Q.setFromEuler(e.set(0, -h, pitch, 'YXZ')); o.setMatrixAt(i, m4.compose(V.set(p[0], p[1] + .1, p[2]), Q, O)); } o.instanceMatrix.needsUpdate = true; }); }
  // pirate ship swinging
  { const X = -55, Z = 18, Y = 15, b = new Builder();
    for (let i = 0; i < 7; i++) { const w = 3.6 - Math.abs(i - 3) * .45; b.box((i - 3) * 2.2, -12.5 + Math.abs(i - 3) * .25, 0, 2.3, 2.6, w, '#8d5524'); } b.box(0, -10, 0, 14, .4, 3.4, '#c68642').box(7.6, -11, 0, 1.4, 3.4, 1.2, '#8d5524').box(-7.6, -11, 0, 1.4, 3.4, 1.2, '#8d5524').tube([0, -10, 0], [0, -1, 0], .18, .18, '#6c4a2a', 6).box(0, -5, 0, .1, 4.2, 3.6, '#f1faee').tube([0, -12, 0], [0, 0, 0], .1, .1, '#adb5bd', 4, false).tube([-5, -10, 0], [0, 0, 0], .08, .08, '#adb5bd', 4, false).tube([5, -10, 0], [0, 0, 0], .08, .08, '#adb5bd', 4, false);
    for (const s of [-2.4, 2.4]) for (const d of [-1, 1]) S.tube([X + d * 7, 0, Z + s], [X, Y, Z + s * .9], .32, .25, '#118ab2', 8); S.tube([X, Y, Z - 2.6], [X, Y, Z + 2.6], .4, .4, '#adb5bd', 8);
    anim(part(k, b, X, Y, Z), (o, t) => { o.rotation.z = Math.sin(t * 1.1) * .85; }); k.solid(16, 6, 3, X, Z); }
  // carousel turning
  { const X = -62, Z = -45, b = new Builder(); b.tube([0, 0, 0], [0, .6, 0], 7, 7, '#f1faee', 24).tube([0, .6, 0], [0, 5.4, 0], .5, .5, '#ffd166', 8).tube([0, 5.4, 0], [0, 6, 0], 7.4, 7.4, '#e63946', 24).tube([0, 6, 0], [0, 8.6, 0], 7.6, .2, '#ffd166', 24);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.cos(a) * 5.4, z = Math.sin(a) * 5.4, y = 1.6 + (i % 2) * .5, c = ['#f1faee', '#3d2c1f', '#a8dadc'][i % 3]; b.tube([x, .6, z], [x, 5.4, z], .06, .06, '#d4af37', 4, false).box(x, y, z, .5, .8, 1.5, c, -Math.sin(a), Math.cos(a)).box(x - Math.sin(a) * .7, y + .7, z + Math.cos(a) * .7, .35, .7, .4, c, -Math.sin(a), Math.cos(a)); }
    anim(part(k, b, X, 0, Z), (o, t) => { o.rotation.y = t * .5; }); k.solid(14, 14, 3, X, Z); }
  // drop tower: the seat ring rises slowly and falls fast
  { const X = -35, Z = 112, H = 52; S.tube([X, 0, Z], [X, H, Z], 1.3, 1, '#dee2e6', 12).tube([X, H, Z], [X, H + 2, Z], 2, 1.4, '#e63946', 12).tube([X, 0, Z], [X, 1, Z], 4, 4, '#adb5bd', 16); k.solid(3, 3, H, X, Z);
    const b = new Builder(); b.tube([0, 0, 0], [0, 1.4, 0], 2.6, 2.6, '#ffd166', 16); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.box(Math.cos(a) * 2.9, 0, Math.sin(a) * 2.9, .7, 1.2, .7, '#e63946', Math.cos(a), Math.sin(a)); }
    anim(part(k, b, X, 2, Z), (o, t) => { const u = (t % 14) / 14; o.position.y = 2 + (u < .7 ? u / .7 : u < .78 ? 1 : 1 - Math.min(1, ((u - .78) / .06) ** 2)) * (H - 6); }); }
  // water park: wave pool, slides tower with three tube slides, splash pool
  { const water = new THREE.MeshStandardMaterial({ color: '#2fb4d6', roughness: .08, metalness: .1 }), deck = '#e9dcc2';
    B.box(-62, 0, 178, 64, .25, 42, deck); const pool = new THREE.Mesh(new THREE.PlaneGeometry(56, 34).rotateX(-Math.PI / 2), water); pool.position.set(-62, .3, 178); k.add(pool); pool.castShadow = false;
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(14, 12).rotateX(-Math.PI / 2), water); sp.position.set(-22, .3, 176); k.add(sp); sp.castShadow = false; B.box(-22, 0, 176, 17, .25, 15, deck);
    S.box(-24, 0, 140, 8, 16, 8, '#ffd166').box(-24, 16, 140, 9, .4, 9, '#118ab2'); for (let i = 0; i < 16; i++) S.box(-24 - 4.6, i, 144 - (i % 8), 1.2, .2, 1, '#adb5bd'); k.solid(8, 8, 16, -24, 140);
    [['#e63946', 0], ['#06d6a0', 2.1], ['#118ab2', 4.2]].forEach(([c, a0]) => { let p = [-24, 16, 140]; for (let i = 1; i <= 40; i++) { const u = i / 40, a = a0 + u * 7, r = 6 + u * 1.5, q = [-24 + Math.cos(a) * r * (1 - u * .5), 16 - u * 15.4, 140 + Math.sin(a) * r * (1 - u * .3) + u * 34]; S.tube(p, q, .9, .9, c, 8, false); if (i % 6 === 0) S.tube([q[0], 0, q[2]], [q[0], q[1] - .8, q[2]], .15, .15, '#dee2e6', 4, false); p = q; } });
    for (const [x, z, c] of [[-86, 160, '#e63946'], [-64, 159, '#ffd166'], [-42, 160, '#06d6a0'], [-86, 197, '#118ab2'], [-62, 198, '#f78c6b'], [-38, 197, '#9b5de5']]) S.tube([x, 0, z], [x, 2.6, z], .06, .06, '#ddd', 4).tube([x, 2.4, z], [x, 3.1, z], 1.8, .05, c, 10); }
  // food stalls along the promenade
  for (const [z, c, w] of [[0, '#e63946', 2], [70, '#118ab2', 2], [150, '#06d6a0', 1], [190, '#ffd166', 1]]) for (const s of w > 1 ? [-1, 1] : [-1]) { S.box(-95 + s * 9, 0, z, 4, 2.8, 5, '#fff3e0').box(-95 + s * 9, 2.8, z, 4.6, .3, 5.6, c); k.solid(4, 5, 2.8, -95 + s * 9, z); }
  k.night = lights;
}
function fantasyTrees() { const r = rand(77), o = []; for (let i = 0; i < 400 && o.length < 70; i++) { const x = -172 + r() * 157, z = -88 + r() * 296; if (Math.abs(x + 95) < 9 || Math.abs(z - 40) < 8 || Math.abs(z - 128) < 8 || z > 150 && x > -100 || x > -36 && z > 128 || z > 205 || Math.hypot(x + 145, z + 25) < 22 || x < -105 && z > 45 && z < 175 || Math.hypot(x + 55, z - 18) < 14 || Math.hypot(x + 62, z + 45) < 10 || Math.hypot(x + 35, z - 112) < 7 || z < -80) continue; o.push([x, z, .8 + r() * .9]); } return o; }

export const SITES = [
  { n: 'Bashundhara City', bn: 'বসুন্ধরা সিটি', at: 'Panthapath', x: -704.1, z: 409.5, a: 0, zone: 1, clear: zone(BC, BCT, BCD), view: 22, start: [8, 98, -90], build: bashundhara },
  { n: 'Sena Shopping Complex', bn: 'সেনা শপিং কমপ্লেক্স', at: 'Savar, Nabinagar', x: -13982.9, z: -17506, a: 0, zone: 1, clear: zone(SN), view: 20, start: [-48, 70, -50], build: sena },
  { n: 'Banani Graveyard', bn: 'বনানী কবরস্থান', at: 'Banani', x: 839.3, z: -5000.9, a: 0, zone: 1, clear: zone(BANANI), start: [186, -27, -90], grove: () => graveTrees(BANANI, [186, -34], 5, 320), build(k) { graveyard(k, BANANI, [186, -34], 'Banani Graveyard', 'বনানী কবরস্থান', 5); } },
  { n: 'Azimpur Graveyard', bn: 'আজিমপুর কবরস্থান', at: 'Azimpur', x: -1577.4, z: 2875.6, a: 0, zone: 1, clear: zone(AZIMPUR), start: [-58, -12, 0], grove: () => graveTrees(AZIMPUR, [-56, -10], 9, 320), build(k) { graveyard(k, AZIMPUR, [-56, -10], 'Azimpur Graveyard', 'আজিমপুর কবরস্থান', 9); } },
  { n: 'Fantasy Kingdom', bn: 'ফ্যান্টাসি কিংডম', at: 'Ashulia', x: -10718.8, z: -20037.8, a: 0, zone: 1, clear: zone(FK), view: 18, start: [-95, -110, 90], grove: fantasyTrees, build: fantasy },
];

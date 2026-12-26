// The player's car and jet plane. x is forward, the wheels stand on y = 0, +z is the right-hand side.
// Each returns the parts the rider code moves: wheels that roll, wheels that steer, a cockpit for the rider view.
import * as THREE from 'three';
import { Builder } from './core.js';
import { mats } from './materials.js';

const K = '#151618', GL = '#1b2830', CH = '#c4c8cc', LAMP = '#f6f1de', TAIL = '#b3151d';
// a flat shape [x, y, colour?] pushed out between z0 and z1 (an edge takes the colour of its first point)
const prism = (B, pts, z0, z1, col, side) => { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], c = a[2] || col; B.quad([a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], c); } const v = pts.map(p => new THREE.Vector2(p[0], p[1])); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v, [])) for (const [z, s] of [[z0, 0], [z1, 1]]) { const k = B.p.length / 3, C = new THREE.Color(side || col), q = [C.r, C.g, C.b]; for (const i of [a, b, c]) B.v(pts[i][0], pts[i][1], z, 0, 0, s ? 1 : -1, q); s ? B.i.push(k, k + 1, k + 2) : B.i.push(k, k + 2, k + 1); } return B; };
// a flat panel seen from both sides
const panel = (B, a, b, c, d, col) => B.quad(a, b, c, d, col).quad(d, c, b, a, col);
function tyre(r, w) { const B = new Builder(); B.tube([0, 0, -w / 2], [0, 0, w / 2], r, r, K, 20).tube([0, 0, w / 2 + .004], [0, 0, w / 2 - .02], r * .64, r * .64, '#aeb2b7', 16).tube([0, 0, -w / 2 - .004], [0, 0, -w / 2 + .02], r * .64, r * .64, '#aeb2b7', 16); for (const z of [w / 2 + .006, -w / 2 - .006]) for (let k = 0; k < 5; k++) { const a = k / 5 * 6.2832; B.tube([0, 0, z], [Math.cos(a) * r * .6, Math.sin(a) * r * .6, z], .028, .022, '#6f7378', 4, false); } return new THREE.Mesh(B.build(), mats.metal); }

// ---- car: a deep blue hatchback, right-hand drive as in Bangladesh ----
export function car() {
  const g = new THREE.Group(), BODY = '#1f4f9e', B = new Builder(), Gh = new Builder(), W = .86;
  prism(B, [[2.12, .3], [2.18, .52], [2.08, .72], [1.15, .86], [-1.55, .9], [-2.08, .86], [-2.16, .56], [-2.08, .3]], -W, W, BODY);
  prism(Gh, [[1.15, .86, GL], [.4, 1.36, BODY], [-1.05, 1.38, GL], [-1.72, .9, BODY]], -.76, .76, BODY, GL);
  for (const z of [-.765, .765]) Gh.box(-.3, .88, z, .08, .48, .02, BODY, 1, 0, true);
  for (const s of [-1, 1]) { B.box(2.13, .58, s * .58, .1, .13, .32, LAMP, 1, 0, true).box(-2.13, .62, s * .62, .07, .14, .26, TAIL, 1, 0, true); B.box(.95, .98, s * .92, .14, .09, .1, BODY, 1, 0, true).box(.95, 1.0, s * .975, .1, .07, .02, '#9fb3c4', 1, 0, true); for (const x of [1.42, -1.38]) B.box(x, .14, s * .8, .86, .42, .14, '#1d1f22', 1, 0, true); }
  B.box(2.17, .34, 0, .06, .14, 1.62, K, 1, 0, true).box(2.19, .52, 0, .02, .12, .8, '#2a2d31', 1, 0, true).box(-2.17, .36, 0, .06, .16, 1.62, K, 1, 0, true).box(-2.18, .52, 0, .02, .13, .5, '#f2f2ec', 1, 0, true).box(2.2, .38, 0, .02, .1, .45, '#f2f2ec', 1, 0, true);
  const body = new THREE.Mesh(B.build(), mats.metal), shell = new THREE.Mesh(Gh.build(), mats.metal); g.add(body, shell);
  // wheels: each front wheel turns in its own pivot
  const r = .31, wheels = [], steer = [];
  for (const [x, front] of [[1.33, true], [-1.33, false]]) for (const s of [-1, 1]) { const w = tyre(r, .2); if (front) { const p = new THREE.Group(); p.position.set(x, r, s * .76); p.add(w); g.add(p); steer.push(p); } else { w.position.set(x, r, s * .76); g.add(w); } wheels.push(w); }
  // inside, for the rider view: dashboard, steering wheel on the right, pillars and roof lining
  const C = new Builder(), cock = new THREE.Group();
  C.box(.92, .78, 0, .5, .2, 1.5, '#1c1d20', 1, 0, true, .9).box(.76, .96, .37, .08, .08, .34, '#101113', 1, 0, true).box(.9, .985, 0, .4, .01, 1.42, '#232428');
  C.ring(.64, .9, .37, .165, .015, '#141517', 'x', 26).tube([.64, .9, .37], [.84, .82, .37], .022, .028, '#141517', 8); for (const a of [-.5, 3.64, 4.71]) C.tube([.64, .9, .37], [.64, .9 + Math.sin(a) * .155, .37 + Math.cos(a) * .155], .012, .012, '#141517', 4, false);
  for (const s of [-1, 1]) { C.tube([1.15, .86, s * .74], [.4, 1.36, s * .72], .035, .03, '#26282c', 8).tube([-.3, .9, s * .76], [-.3, 1.37, s * .74], .04, .04, '#26282c', 6); C.box(.04, .86, s * .78, .9, .05, .04, '#2a2c30', 1, 0, true); }
  C.box(-.32, 1.37, 0, 1.45, .03, 1.48, '#3a3b3e', 1, 0, true).box(.42, 1.3, 0, .05, .06, .22, '#111', 1, 0, true);
  cock.add(new THREE.Mesh(C.build(), mats.prop)); cock.visible = false; g.add(cock);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const no = new THREE.Group(); return { g, body, shell, cock, wheels, steer, inner: no, front: no, rear: no, r, grip: [0, 0, 0] };
}

// ---- jet plane: a small single-seat jet in grey with a green and red tail ----
export function plane() {
  const g = new THREE.Group(), B = new Builder(), GR = '#9aa3ab', DK = '#4a5057', Y0 = 1.35;
  const hull = (P, c, n = 16) => { for (let i = 1; i < P.length; i++) B.tube([P[i - 1][0], P[i - 1][2], 0], [P[i][0], P[i][2], 0], P[i - 1][1], P[i][1], typeof c === 'function' ? c(i) : c, n, i === 1 || i === P.length - 1); };
  hull([[4.7, .04, Y0 - .05], [4.1, .3, Y0 - .02], [3.2, .55, Y0], [2.0, .72, Y0], [-1.5, .74, Y0], [-3.4, .62, Y0 + .02], [-4.1, .48, Y0 + .04]], i => i === 1 ? DK : GR);
  B.tube([-4.1, Y0 + .04, 0], [-4.35, Y0 + .04, 0], .46, .42, '#2b2e32', 16).tube([-4.3, Y0 + .04, 0], [-4.32, Y0 + .04, 0], .38, .38, '#141516', 16);
  // wings, tailplanes and fin
  for (const s of [-1, 1]) { panel(B, [1.0, Y0 - .1, s * .6], [-1.9, Y0 - .16, s * 3.9], [-2.7, Y0 - .16, s * 3.9], [-2.5, Y0 - .1, s * .6], GR); panel(B, [-1.9, Y0 - .155, s * 3.9], [-1.95, Y0 - .155, s * 3.75], [-2.62, Y0 - .155, s * 3.75], [-2.7, Y0 - .155, s * 3.9], '#d23a2f'); panel(B, [-3.0, Y0 + .02, s * .45], [-3.9, Y0, s * 1.85], [-4.3, Y0, s * 1.85], [-4.1, Y0 + .02, s * .45], GR); B.box(1.1, Y0 - .45, s * .72, 1.6, .55, .34, DK, 1, 0, true, .9).box(1.92, Y0 - .43, s * .72, .06, .5, .3, '#101112', 1, 0, true); }
  const fin = (z, c, P) => panel(B, ...P.map(p => [p[0], p[1], z]), c); for (const z of [-.015, .015]) { fin(z, GR, [[-2.5, Y0 + .6], [-3.7, Y0 + 2.3], [-4.25, Y0 + 2.3], [-4.0, Y0 + .5]]); fin(z * 1.2, '#0b7a4b', [[-3.3, Y0 + 1.5], [-3.75, Y0 + 2.2], [-4.2, Y0 + 2.2], [-4.05, Y0 + 1.5]]); }
  B.ball(-3.75, Y0 + 1.85, .02, .14, .14, '#d23a2f', 10).ball(-3.75, Y0 + 1.85, -.02, .14, .14, '#d23a2f', 10);
  const shell = new THREE.Mesh(B.build(), mats.metal); g.add(shell);
  // canopy, hidden in the rider view so you look out of it
  const Cg = new Builder(); Cg.tube([3.05, Y0 + .3, 0], [2.0, Y0 + .62, 0], .1, .42, GL, 16).tube([2.0, Y0 + .62, 0], [.8, Y0 + .5, 0], .42, .26, GL, 16);
  const glass = new THREE.Mesh(Cg.build(), mats.metal); g.add(glass);
  // landing gear, folded away in the air
  const G = new Builder(), gear = new THREE.Group(); for (const [x, z] of [[3.1, 0], [-.9, -1.15], [-.9, 1.15]]) { G.tube([x, Y0 - .6, z], [x, .26, z], .05, .05, '#c9ccd0', 6).tube([x, .26, z - .1], [x, .26, z + .1], .26, .26, K, 14); } gear.add(new THREE.Mesh(G.build(), mats.metal)); g.add(gear);
  // afterburner flame
  const burner = new THREE.Mesh(new THREE.ConeGeometry(.36, 2.4, 16, 1, true).rotateZ(Math.PI / 2).translate(-1.2, 0, 0), new THREE.MeshBasicMaterial({ color: '#ffb46a', transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  burner.position.set(-4.3, Y0 + .04, 0); g.add(burner);
  // inside: a dashboard and a head-up display
  const C = new Builder(), cock = new THREE.Group(); C.box(2.72, Y0 + .42, 0, .42, .26, .66, '#1b1c1f', 1, 0, true, .85).box(2.56, Y0 + .68, 0, .14, .015, .5, '#222327');
  cock.add(new THREE.Mesh(C.build(), mats.prop)); const hud = new THREE.Mesh(new THREE.PlaneGeometry(.32, .26), new THREE.MeshBasicMaterial({ color: '#57ff9a', transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide })); hud.position.set(2.56, Y0 + .82, 0); hud.rotation.y = Math.PI / 2; cock.add(hud); cock.visible = false; g.add(cock);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o !== burner && o !== hud; o.frustumCulled = false; } });
  const no = new THREE.Group(); return { g, shell, glass, gear, burner, cock, inner: no, front: no, rear: no, r: .26, grip: [0, 0, 0] };
}

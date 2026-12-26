// Working mirrors: the scene behind the rider is drawn into one picture, and each mirror glass shows its own side of it. Settings: MIRROR in config.js.
import * as THREE from 'three';
import { MIRROR } from './config.js';
const HF = 62, VF = 24, rt = new THREE.WebGLRenderTarget(640, 226, { type: THREE.HalfFloatType, samples: 2 }), cam = new THREE.PerspectiveCamera(VF, Math.tan(HF * .00873) / Math.tan(VF * .00873), .4, 6000);
export const glassMat = new THREE.MeshBasicMaterial({ map: rt.texture, color: '#dfe6ea', fog: false, side: THREE.DoubleSide });
// outline of the glass: outwards from the bike, up (metres)
export const OUT = new THREE.SplineCurve([[-.064, -.02], [-.04, -.041], [.026, -.038], [.066, -.014], [.07, .02], [.03, .043], [-.036, .037], [-.066, .012]].map(p => new THREE.Vector2(...p)).concat(new THREE.Vector2(-.064, -.02))).getPoints(32).map(p => [p.x, p.y]);
// s: -1 left, 1 right. The picture is flipped left to right, as in a real mirror
export function glass(s) { const g = new THREE.BufferGeometry(), P = [], T = [], I = [], add = (u, v) => { P.push(0, v, s * u); T.push(.5 - s * .2 - s * u / .14 * .55, .5 + v / .14 * .55 * cam.aspect * .92); }; add(0, 0); for (const [u, v] of OUT) add(u, v); for (let i = 1; i < OUT.length; i++) I.push(0, i, i + 1); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return new THREE.Mesh(g, glassMat); }
let k = 0;
export const mirrorsOn = (bike, ql) => MIRROR.every[ql] > 0 && bike.kind === 'moto';
export function drawMirrors(R, scene, bike, ql) { if (!mirrorsOn(bike, ql) || ++k % (MIRROR.every[ql] * (bike.first ? 1 : 3))) return; const w = MIRROR.width[ql], h = Math.round(w / cam.aspect); if (rt.width !== w) rt.setSize(w, h); const c = Math.cos(bike.h), s = Math.sin(bike.h), p = bike.p; cam.position.set(p.x - c * .3, bike.sy + 1.3, p.z - s * .3); cam.up.set(0, 1, 0); cam.lookAt(p.x - c * 20, bike.sy + .5 - bike.pitch * 20, p.z - s * 20); bike.g.visible = false; R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null); bike.g.visible = true; }

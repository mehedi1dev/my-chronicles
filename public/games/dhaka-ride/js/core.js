// Shared maths, random numbers, geometry builder and spatial grid.
import * as THREE from 'three';
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const rng = s => { s = (s * 2654435761 >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
export const segDist = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz; const t = l ? clamp(((x - ax) * dx + (z - az) * dz) / l, 0, 1) : 0; return { d: Math.hypot(x - ax - dx * t, z - az - dz * t), t }; };
const cc = new Map(), tmp = new THREE.Color();
export const rgb = h => { if (Array.isArray(h)) return h; let c = cc.get(h); if (!c) { tmp.set(h); cc.set(h, c = [tmp.r, tmp.g, tmp.b]); } return c; };

export class Grid {
  constructor(s) { this.s = s; this.m = new Map(); }
  add(x0, z0, x1, z1, v) { const s = this.s, i1 = Math.floor(Math.max(x0, x1) / s), k0 = Math.floor(Math.min(z0, z1) / s), k1 = Math.floor(Math.max(z0, z1) / s); for (let i = Math.floor(Math.min(x0, x1) / s); i <= i1; i++) for (let k = k0; k <= k1; k++) { const q = i * 100003 + k; let a = this.m.get(q); if (!a) this.m.set(q, a = []); a.push(v); } }
  each(x, z, r, f) { const s = this.s, i1 = Math.floor((x + r) / s), k0 = Math.floor((z - r) / s), k1 = Math.floor((z + r) / s); for (let i = Math.floor((x - r) / s); i <= i1; i++) for (let k = k0; k <= k1; k++) { const a = this.m.get(i * 100003 + k); if (a) for (const v of a) f(v); } }
}

// Accumulates quads, boxes and cylinders into one BufferGeometry with vertex colours.
export class Builder {
  static o = [0, 0]; // subtracted from x and z
  static lod = 1; // below 1, round shapes use fewer sides (for distant models)
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; }
  get empty() { return !this.i.length; }
  v(x, y, z, nx, ny, nz, c, u = 0, v = 0) { this.p.push(x - Builder.o[0], y, z - Builder.o[1]); this.n.push(nx, ny, nz); this.c.push(c[0], c[1], c[2]); this.u.push(u, v); return this.p.length / 3 - 1; }
  quad(a, b, c, d, col, uv) { // counter-clockwise from the front
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; col = rgb(col);
    const U = uv || [0, 0, 1, 0, 1, 1, 0, 1], k = this.v(...a, nx, ny, nz, col, U[0], U[1]); this.v(...b, nx, ny, nz, col, U[2], U[3]); this.v(...c, nx, ny, nz, col, U[4], U[5]); this.v(...d, nx, ny, nz, col, U[6], U[7]); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); return this; }
  // box centred on x,z with its base at y; (dx,dz) is the direction of its local x axis
  box(x, y, z, sx, sy, sz, col, dx = 1, dz = 0, bottom = false, taper = 1) {
    const hx = sx / 2, hz = sz / 2, P = (a, b, c) => { const t = c ? taper : 1; return [x + dx * a * hx * t - dz * b * hz * t, y + c * sy, z + dz * a * hx * t + dx * b * hz * t]; };
    const a = P(-1, -1, 0), b = P(1, -1, 0), c = P(1, 1, 0), d = P(-1, 1, 0), e = P(-1, -1, 1), f = P(1, -1, 1), g = P(1, 1, 1), h = P(-1, 1, 1);
    this.quad(d, c, g, h, col).quad(b, a, e, f, col).quad(c, b, f, g, col).quad(a, d, h, e, col).quad(h, g, f, e, col); if (bottom) this.quad(a, b, c, d, col); return this; }
  // cylinder between two points
  tube(a, b, r0, r1, col, seg = 8, cap = true) { seg = Math.max(3, Math.round(seg * Builder.lod));
    const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(); D.normalize(); const S = new THREE.Vector3(Math.abs(D.y) > .9 ? 1 : 0, Math.abs(D.y) > .9 ? 0 : 1, 0).cross(D).normalize(), T = D.clone().cross(S); col = rgb(col); const s = this.p.length / 3;
    for (let k = 0; k <= seg; k++) { const w = k / seg * Math.PI * 2, c = Math.cos(w), q = Math.sin(w), nx = S.x * c + T.x * q, ny = S.y * c + T.y * q, nz = S.z * c + T.z * q; this.v(A.x + nx * r0, A.y + ny * r0, A.z + nz * r0, nx, ny, nz, col); this.v(A.x + D.x * L + nx * r1, A.y + D.y * L + ny * r1, A.z + D.z * L + nz * r1, nx, ny, nz, col); }
    for (let k = 0; k < seg; k++) { const q = s + k * 2; this.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    if (cap) for (const [P, r, o, sg] of [[a, r0, 0, -1], [b, r1, 1, 1]]) { if (r < .001) continue; const m = this.v(...P, D.x * sg, D.y * sg, D.z * sg, col), k0 = this.p.length / 3; for (let k = 0; k <= seg; k++) { const q = (s + k * 2 + o) * 3; this.v(this.p[q] + Builder.o[0], this.p[q + 1], this.p[q + 2] + Builder.o[1], D.x * sg, D.y * sg, D.z * sg, col); } for (let k = 0; k < seg; k++) sg > 0 ? this.i.push(m, k0 + k, k0 + k + 1) : this.i.push(m, k0 + k + 1, k0 + k); }
    return this; }
  ball(x, y, z, r, ry, col, n = 10) { col = rgb(col); n = Math.max(4, Math.round(n * Builder.lod)); const s = this.p.length / 3, m = Builder.lod < 1 ? 3 : 6; for (let j = 0; j <= m; j++) for (let k = 0; k <= n; k++) { const a = j / m * Math.PI, b = k / n * Math.PI * 2, nx = Math.sin(a) * Math.cos(b), ny = Math.cos(a), nz = Math.sin(a) * Math.sin(b); this.v(x + nx * r, y + ny * ry, z + nz * r, nx, ny, nz, col); if (j && k) { const q = s + j * (n + 1) + k; this.i.push(q, q - 1, q - n - 2, q, q - n - 2, q - n - 1); } } return this; }
  ring(x, y, z, R, r, col, axis = 'x', seg = 20) { seg = Math.max(7, Math.round(seg * Builder.lod)); let q = null; for (let k = 0; k <= seg; k++) { const w = k / seg * Math.PI * 2, a = Math.cos(w) * R, b = Math.sin(w) * R, p = axis === 'x' ? [x, y + b, z + a] : axis === 'z' ? [x + a, y + b, z] : [x + a, y, z + b]; if (q) this.tube(q, p, r, r, col, 5, false); q = p; } return this; }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); return g; }
}
export const canvasTex = (w, h, draw, srgb = true, repeat = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };

/** Buildings, steelwork, trees, region by region. Pure geometry (no DOM) so tests collide with the same world players see. */
import { BoxGeometry, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Euler, IcosahedronGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { clamp, fbm, rng } from './math.ts';
import { BULL } from './leap.ts';
import { BAY, bays } from './places.ts';
import { DAM, JUMPS, LAKE, LOOPS, SEA, type Frame } from './track.ts';
import { FIELDS, mesaLand, redLand, region, SURF, Tris, type World } from './world.ts';

export const BARN_AT = { x: -690, z: 8 }, PLAZA_AT = { x: -84, z: -336 }, PASTURE = { x0: -620, x1: -470, z0: 92, z1: 160 };
export const KICKERS = [[-720, 165, 0], [-130, 265, Math.PI / 2], [130, 220, 0], [10, -195, 0.3], [-440, -265, 0], [30, 690, 0], [800, 560, 0]] as const;
/** Heading of a road frame as a rotation about y (car models face +x). */
export const yawOf = (f: Frame) => Math.atan2(-f.t.z, f.t.x);
export interface Tree { x: number; y: number; z: number; s: number; yaw: number; kind: 0 | 1; tint: number }
export interface Statics { geo: BufferGeometry[]; lights: BufferGeometry[]; spin: { ferris: Vector3; mill: Vector3 }; trees: Tree[]; tufts: { x: number; y: number; z: number; s: number; c: number }[] }

const col = (h: number) => new Color(h);
export function xf(x: number, y: number, z: number, yaw = 0, pitch = 0, roll = 0, sx = 1, sy = 1, sz = 1) {
  return new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(roll, yaw, pitch, 'YXZ')), new Vector3(sx, sy, sz));
}
const box = new BoxGeometry(1, 1, 1);
export const cyl = (rt: number, rb: number, h: number, n = 8) => new CylinderGeometry(rt, rb, h, n);

export function buildStatics(w: World): Statics {
  const t = new Tris(w), glow = new Tris(), W = SURF.wall, R = rng(11), keep: [number, number, number][] = [];
  const B = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: number, surf: number = -1, yaw = 0) => t.geo(box, xf(x, y, z, yaw, 0, 0, sx, sy, sz), col(c), surf);
  const beam = (a: Vector3, b: Vector3, th: number, c: number, to = t) => {
    const d = b.clone().sub(a), m = new Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), d.clone().normalize()), new Vector3(d.length(), th, th));
    to.geo(box, m, col(c));
  };
  const post = (x: number, z: number, r: number, h: number) => w.addObstacle({ x, z, r, h, kind: 'post' });
  const cone = (x: number, y: number, z: number, r: number, h: number, c: number, n = 8, surf = -1) => t.geo(new ConeGeometry(r, h, n), xf(x, y, z), col(c), surf);
  const pole = (x: number, y: number, z: number, r: number, h: number, c: number, n = 6, surf = -1) => t.geo(cyl(r, r, h, n), xf(x, y + h / 2, z), col(c), surf);
  /** Gambrel-roofed barn, long axis along z. */
  const barn = (x: number, z: number, L: number, H: number, D: number, wall: number, roof: number) => {
    const y = w.height(x, z), hx = L / 2, hz = D / 2;
    B(x, y + H / 2, z, L, H, D, wall, W);
    const prof = [[-hx - 0.6, H - 0.4], [-hx * 0.62, H + 3], [0, H + 4.6], [hx * 0.62, H + 3], [hx + 0.6, H - 0.4]];
    const P = (i: number, zz: number) => new Vector3(x + prof[i][0], y + prof[i][1], zz);
    for (let i = 0; i < 4; i++) t.quad(P(i, z - hz - 0.6), P(i, z + hz + 0.6), P(i + 1, z + hz + 0.6), P(i + 1, z - hz - 0.6), col(i % 2 ? roof : roof + 0x0a0a0a), W);
    for (const s of [-1, 1]) for (let i = 1; i < 4; i++) t.tri(P(0, z + s * hz), P(i, z + s * hz), P(i + 1, z + s * hz), col(wall), W);
    for (const s of [-1, 1]) { // doors with white X bracing on both gable ends
      const zz = z + s * (hz + 0.06), dw = 2.6, dh = 4.4;
      B(x, y + dh / 2, zz, dw * 2, dh, 0.08, 0x6f1f1a);
      for (const q of [-dw, 0, dw]) B(x + q, y + dh / 2, zz + s * 0.06, 0.28, dh, 0.1, 0xf2ede2);
      for (const q of [0.1, dh]) B(x, y + q, zz + s * 0.06, dw * 2 + 0.28, 0.28, 0.1, 0xf2ede2);
      for (const q of [-1, 1]) for (const r of [-1, 1]) beam(new Vector3(x + q * 0.1, y + (r > 0 ? 0.2 : dh), zz + s * 0.08), new Vector3(x + q * dw, y + (r > 0 ? dh : 0.2), zz + s * 0.08), 0.2, 0xf2ede2);
      B(x, y + H + 1.2, zz, 2, 1.8, 0.1, 0xf2ede2);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(x + sx * hx, y + H / 2, z + sz * hz, 0.4, H, 0.4, 0xf2ede2);
  };

  // ================================================================ farm
  barn(BARN_AT.x, BARN_AT.z, 14, 6.5, 20, 0xb3261e, 0x54382c); barn(-300, 95, 12, 5.5, 18, 0xc9bfa8, 0x7a3b2c); barn(-420, -140, 12, 5.5, 16, 0xa8322a, 0x4a4f58);
  for (const [x, z, h] of [[-672, 2, 15], [-667, 10, 12], [-318, 90, 13]]) {
    const y = w.height(x, z); pole(x, y, z, 2.6, h, 0xb9c2c9, 10, W); cone(x, y + h + 1, z, 2.8, 2, 0x8a4a3a, 10);
    for (let q = 3; q < h; q += 3) t.geo(cyl(2.68, 2.68, 0.25, 10), xf(x, y + q, z), col(0x7f8a94));
  }
  { const x = -640, z = 8, y = w.height(x, z); B(x, y + 2.6, z, 11, 5.2, 8, 0xeee6d2, W); // farmhouse
    const Q = (sx: number, zz: number, h: number) => new Vector3(x + sx * 6, y + h, z + zz);
    for (const s of [-1, 1]) { t.quad(Q(-1, s * 4.6, 4.9), Q(1, s * 4.6, 4.9), Q(1, 0, 8.4), Q(-1, 0, 8.4), col(s > 0 ? 0x3f5f7a : 0x4a6b87), W); t.tri(Q(s * 0.92, -4, 5.2), Q(s * 0.92, 4, 5.2), Q(s * 0.92, 0, 8.3), col(0xeee6d2)); for (const q of [-3.4, 3.4]) glow.geo(box, xf(x + q, y + 3, z + s * 4.03, 0, 0, 0, 1.6, 1.6, 0.1), col(0xffd890)); B(x, y + 1.2, z + s * 4.03, 1.3, 2.4, 0.1, 0x7a3b2c); }
    B(x + 3, y + 8, z + 1, 1, 3, 1, 0x9a4a38); }
  const mill = new Vector3(-430, w.height(-430, 6), 6); t.geo(cyl(1.7, 3.1, 15, 8), xf(mill.x, mill.y + 7.5, mill.z), col(0xe8e2d2), W); cone(mill.x, mill.y + 16.3, mill.z, 2.2, 2.6, 0x7a3b2c); t.geo(cyl(0.3, 0.3, 2.4, 6), xf(mill.x, mill.y + 14.4, mill.z - 2, 0, 0, Math.PI / 2), col(0x54382c));
  // The county's oldest barn stands on the old farm track, so the road goes through it.
  { const farm = w.course.roads.find((r) => r.name === 'farm')!.frames, f = farm.reduce((a, b) => (Math.hypot(b.p.x - 205, b.p.z - 110) < Math.hypot(a.p.x - 205, a.p.z - 110) ? b : a)), yaw = yawOf(f), M = xf(f.p.x, f.p.y, f.p.z, yaw);
    const P = (a: number, h: number, b: number) => new Vector3(a, h, b).applyMatrix4(M), Bx = (a: number, h: number, b: number, sx: number, sy: number, sz: number, c: number, surf = -1) => t.geo(box, new Matrix4().multiplyMatrices(M, xf(a, h, b, 0, 0, 0, sx, sy, sz)), col(c), surf);
    for (const s of [-1, 1]) { Bx(0, 3.5, s * 9.2, 30, 8, 0.6, 0xa8281e, W); for (let a = -15; a <= 15; a += 7.5) Bx(a, 3.5, s * 8.7, 0.5, 8, 0.5, 0xf2ede2);
      for (const [b0, h0, b1, h1, c] of [[10.2, 7, 6, 11.4, 0x5a3c2e], [6, 11.4, 0, 13.4, 0x6a4838]]) t.quad(P(-16, h0, s * b0), P(16, h0, s * b0), P(16, h1, s * b1), P(-16, h1, s * b1), col(c), W);
      const x = s * 15; t.quad(P(x, 7.5, -9.2), P(x, 7.5, 9.2), P(x, 11.4, 6), P(x, 11.4, -6), col(0xa8281e)); t.tri(P(x, 11.4, -6), P(x, 11.4, 6), P(x, 13.4, 0), col(0xa8281e)); Bx(x, 7.5, 0, 0.7, 0.5, 18.4, 0xf2ede2); Bx(x + s * 0.2, 10, 0, 0.3, 2, 2.4, 0xf2ede2); }
    for (let a = -10; a <= 10; a += 10) { Bx(a, 7.4, 0, 0.4, 0.5, 18, 0x7a5638); glow.geo(box, new Matrix4().multiplyMatrices(M, xf(a, 6.9, 0, 0, 0, 0, 0.5, 0.4, 0.5)), col(0xffe0a0)); } keep.push([f.p.x, f.p.z, 30]); }

  // ================================================================ lift bridge at the river mouth
  const harbor = w.course.roads.find((r) => r.name === 'harbor')!.frames, quarry = w.course.roads.find((r) => r.name === 'quarry')!.frames;
  const lips = (fs: Frame[]) => { const a = fs.findIndex((f) => f.gap), b = fs.findLastIndex((f) => f.gap); return [fs[a - 1], fs[b + 1]]; };
  lips(harbor).forEach((f, i) => {
    const s = i ? 1 : -1, d = (a: number, h: number, b: number) => f.p.clone().addScaledVector(f.t, a * s).add(new Vector3(0, h, b)); // a runs away from the gap
    for (const q of [-1, 1]) { const top = d(9, 15, q * 7.6); t.geo(cyl(0.8, 1.4, top.y + 14, 6), xf(top.x, (top.y - 14) / 2, top.z), col(0x4a7f86), W); post(top.x, top.z, 1.2, 40); beam(top, d(0, 0.4, q * 6), 0.25, 0xd9dde2); beam(top, d(36, -4, q * 6), 0.25, 0xd9dde2); glow.geo(box, xf(top.x, top.y + 0.6, top.z, 0, 0, 0, 1, 1, 1), col(0xff3020)); }
    beam(d(9, 14, -7.6), d(9, 14, 7.6), 1, 0x4a7f86); B(f.p.x + (i ? -0.1 : 0.1) * 0, f.p.y - 0.3, f.p.z, 0.2, 0.5, 12, 0xe8b52b);
  });

  // ================================================================ fairground
  const loops = harbor.filter((f) => f.kind === 'loop');
  for (const [k, z] of LOOPS.map((l, k) => [k, l.z])) for (const i of [20, 30, 42, 52]) { // slender posts beside the deck, clear of the driving line
    const f = loops[k * 72 + i], s = i < 36 ? 1 : -1, pz = s > 0 ? z + 6.6 : z - 17.8, y0 = w.height(f.p.x, pz) - 1; pole(f.p.x, y0, pz, 0.45, f.p.y - y0, k ? 0x3a70c0 : 0xc03a50); post(f.p.x, pz, 0.7, f.p.y); beam(new Vector3(f.p.x, f.p.y - 0.4, pz), f.p.clone().addScaledVector(f.u, -0.7), 0.35, 0xd0d4d8);
  }
  loops.forEach((f, i) => { if (i % 4 === 0) for (const s of [-1, 1]) { const p = f.p.clone().addScaledVector(f.r, s * (f.hw + 0.25)); glow.geo(box, xf(p.x, p.y, p.z, 0, 0, 0, 0.4, 0.4, 0.4), col(i % 8 ? 0xffe040 : 0xff50a0)); } });
  const ferris = new Vector3(262, w.height(262, 690) + 30, 690); for (const s of [-1, 1]) for (const q of [-1, 1]) beam(ferris.clone().add(new Vector3(0, 0, s * 3.4)), new Vector3(ferris.x + q * 12, ferris.y - 31, ferris.z + s * 5), 0.8, 0xe8e8ee); keep.push([262, 690, 34]);
  for (const [x, z, r, c, d] of [[60, 640, 12, 0xd83a3a, 0xf4efe2], [110, 660, 9, 0x3a70c0, 0xf4efe2], [180, 665, 11, 0xe8a020, 0xc03a50], [10, 530, 9, 0x8a4ab0, 0xf4efe2], [240, 545, 8, 0x2f9a6a, 0xf4efe2], [120, 535, 8, 0xd83a3a, 0xffe060]]) { // striped tents
    const y = w.height(x, z), P = (i: number, rr: number, h: number) => new Vector3(x + Math.cos((i * Math.PI) / 6) * rr, y + h, z + Math.sin((i * Math.PI) / 6) * rr);
    for (let i = 0; i < 12; i++) { const q = col(i % 2 ? c : d); t.quad(P(i, r, -1), P(i, r, 4), P(i + 1, r, 4), P(i + 1, r, -1), q, W); t.tri(P(i, r + 0.8, 3.8), P(i, 0, 4 + r * 0.75), P(i + 1, r + 0.8, 3.8), q, W); glow.geo(box, xf(P(i, r + 0.9, 0).x, y + 3.9, P(i, r + 0.9, 0).z, 0, 0, 0, 0.4, 0.4, 0.4), col(0xffe890)); }
    pole(x, y + 4 + r * 0.75, z, 0.12, 3, 0xffffff); keep.push([x, z, r + 6]);
  }

  // ================================================================ dam and reservoir
  { const y = DAM.y - 0.8, z0 = -648, z1 = -632, foot = -604, xs = Array.from({ length: 18 }, (_, i) => 112 + i * 20);
    xs.slice(0, -1).forEach((x, i) => { const X = xs[i + 1], c = col(i % 2 ? 0xb4b0a4 : 0xa8a498), spill = i >= 6 && i <= 9 ? col(i % 2 ? 0x9fd0ea : 0xc4e4f4) : c;
      t.quad(new Vector3(x, y, z1), new Vector3(x, -12, foot), new Vector3(X, -12, foot), new Vector3(X, y, z1), spill, W); t.quad(new Vector3(x, -12, z0), new Vector3(x, y, z0), new Vector3(X, y, z0), new Vector3(X, -12, z0), c, W); if (spill === c) B(x, 16, -620, 1.4, 38, 1.6, 0x98948a); });
    for (const x of [212, 352]) { B(x, 30, -655, 12, 22, 10, 0xc4c0b2, W); B(x, 42, -655, 14, 1.4, 12, 0x5a7f8a); for (const q of [-3, 0, 3]) glow.geo(box, xf(x + q, 37.5, -649.9, 0, 0, 0, 1.6, 2, 0.1), col(0xffe0a0)); }
    const x = 285, zz = -585, yy = w.height(x + 70, zz); B(x + 70, yy + 5, zz, 22, 12, 12, 0xc4c0b2, W); }

  // ================================================================ quarry
  lips(quarry).forEach((f, i) => { for (const q of [-1, 1]) B(f.p.x + (i ? 1 : -1), f.p.y + 1, f.p.z + q * 6.4, 0.4, 2, 0.4, 0xf0c020); });
  for (const [x, z, yaw] of [[-520, -800, 0.4], [-350, -790, 2.2], [-590, -720, 1.2]]) { // haul trucks
    const y = w.height(x, z), M = xf(x, y, z, yaw), Bx = (a: number, h: number, b: number, sx: number, sy: number, sz: number, c: number, surf = -1) => t.geo(box, new Matrix4().multiplyMatrices(M, xf(a, h, b, 0, 0, 0, sx, sy, sz)), col(c), surf);
    Bx(0, 2.6, 0, 9, 1.4, 4, 0x30343a, W); Bx(-1, 4.8, 0, 7, 3, 5, 0xe8b020, W); Bx(3.6, 4.4, -1, 2, 2.4, 2.4, 0xf0c840); Bx(2.6, 6.4, 0, 3, 0.4, 5, 0xe8b020); for (const a of [-3, 3]) for (const s of [-1, 1]) t.geo(new CylinderGeometry(1.6, 1.6, 1.2, 9), new Matrix4().multiplyMatrices(M, xf(a, 1.6, s * 2.4, 0, 0, 0)).multiply(new Matrix4().makeRotationX(Math.PI / 2)), col(0x1c1e22));
  }
  { const x = -470, z = -745, y = w.height(x, z); B(x, y + 7, z, 14, 16, 10, 0x9a9e9a, W); B(x, y + 16, z, 16, 2, 12, 0xb05030); beam(new Vector3(x + 6, y + 12, z), new Vector3(x + 70, w.height(x + 70, z) + 2, z - 24), 1.8, 0x6a7078); cone(x + 76, w.height(x + 76, z - 26) + 4, z - 26, 13, 10, 0xe0a468, 8, W); cone(-600, w.height(-600, -840) + 4, -840, 15, 11, 0xc8703c, 7, W); }
  for (let i = 0; i < 90; i++) { const x = -760 + R() * 560, z = -1040 + R() * 400, s = 0.8 + R() * 3.2; if (w.distToRoad(x, z) < 17 || w.distToRoad(x, z) > 60) continue; t.geo(new IcosahedronGeometry(s, 0), xf(x, w.height(x, z) + s * 0.25, z, R() * 6, R(), 0, 1, 0.75, 1), col([0xb55c30, 0xd98c50, 0x9c4a2a][i % 3]), W); }

  // ================================================================ harbour city
  const walls = [0x8a5a4a, 0x5a6470, 0xb0a48c, 0x465a70, 0x9a8f86, 0x6a4f5a, 0x3e4a58, 0xc0b8a8], lit = [0xffe29a, 0xffd070, 0xfff0c8, 0x9ad8ff];
  for (let gx = 606; gx <= 1010; gx += 42) for (let gz = -140; gz <= 570; gz += 42) {
    const x = gx + (R() - 0.5) * 6, z = gz + (R() - 0.5) * 6, sx = 22 + R() * 10, sz = 22 + R() * 10; if (w.distToRoad(x, z) < 29 || KICKERS.some(([a, b]) => Math.hypot(x - a, z - b) < 40)) continue;
    const core = Math.exp(-(((x - 800) / 130) ** 2) - ((z - 130) / 190) ** 2), h = Math.round((9 + R() * 12 + core * (30 + R() * 62)) / 3.6) * 3.6, y = Math.min(...[-1, 1].flatMap((a) => [-1, 1].map((b) => w.height(x + (a * sx) / 2, z + (b * sz) / 2)))), c = walls[Math.floor(R() * 8)];
    B(x, y + h / 2 - 1, z, sx, h + 2, sz, c, W); B(x, y + h + 0.4, z, sx + 1, 0.8, sz + 1, 0x3a4048); if (R() < 0.5) B(x + 4, y + h + 2.5, z - 3, 6, 4, 6, 0x7a8088); if (h > 60) { pole(x, y + h, z, 0.3, 14, 0xd0d4d8); glow.geo(box, xf(x, y + h + 14, z, 0, 0, 0, 1, 1, 1), col(0xff3020)); }
    if (h < 26 && R() < 0.5) glow.geo(box, xf(x, y + h + 3, z, 0, 0, 0, sx * 0.7, 3.4, sz * 0.7 + 0.5), col([0xff3a80, 0x30e0ff, 0xffb020, 0x60ff70][Math.floor(R() * 4)])); // rooftop neon
    for (let fy = 3; fy < h - 2; fy += 3.6) for (const [ax, az, len] of [[0, 1, sx], [0, -1, sx], [1, 0, sz], [-1, 0, sz]]) for (let k = -len / 2 + 3; k < len / 2 - 2; k += 5.2) if (R() < 0.42) glow.geo(box, xf(x + (ax ? ax * (sx / 2 + 0.04) : k), y + fy, z + (az ? az * (sz / 2 + 0.04) : k), 0, 0, 0, ax ? 0.08 : 2.8, 1.8, az ? 0.08 : 2.8), col(lit[Math.floor(R() * 4)]));
  }
  for (const r of w.course.roads) if (r.name === 'main' || r.name === 'harbor') r.frames.forEach((f, i) => { // street lamps
    if (i % 11 || f.kind === 'loop' || f.kind === 'ramp' || region(f.p.x, f.p.z) !== 'city' || (r.name === 'harbor' && f.p.z < 330)) return; const s = (i / 11) % 2 ? 1 : -1, p = f.p.clone().addScaledVector(f.r, s * 8.2); if (w.distToRoad(p.x, p.z) < 4) return;
    pole(p.x, p.y - 1, p.z, 0.12, 9, 0x505860, 5); beam(new Vector3(p.x, p.y + 7.9, p.z), new Vector3(p.x - f.r.x * s * 3, p.y + 8.2, p.z - f.r.z * s * 3), 0.14, 0x505860); glow.geo(box, xf(p.x - f.r.x * s * 3, p.y + 8.05, p.z - f.r.z * s * 3, 0, 0, 0, 1, 0.2, 1), col(0xffe8b0));
  });
  for (let i = 0; i < 46; i++) { const x = 640 + (i % 23) * 13, z = 632 + Math.floor(i / 23) * 9, n = 1 + Math.floor(R() * 3), y = w.height(x, z), way = Math.abs(x - 905) < 15; /* the pier comes ashore here */ for (let k = 0; k < n; k++) { const c = [0xc0452e, 0x2f6aa8, 0xe0a030, 0x3f8a5a, 0x8a8f96][Math.floor(R() * 5)]; if (!way) B(x, y + 1.3 + k * 2.6, z, 11.5, 2.5, 2.6, c, W); } }
  for (const x of [690, 810]) { const y = 2, z = 648; for (const a of [-7, 7]) for (const b of [-6, 6]) { B(x + a, y + 14, z + b, 1.2, 30, 1.2, 0xd04a30, W); } B(x, y + 28, z, 16, 2, 14, 0xd04a30); B(x, y + 31, z + 14, 3, 2.4, 70, 0xe06a40); B(x, y + 38, z, 1.4, 14, 1.4, 0xd04a30); beam(new Vector3(x, y + 45, z), new Vector3(x, y + 32, z + 46), 0.4, 0xd0d4d8); glow.geo(box, xf(x, y + 45.5, z, 0, 0, 0, 1, 1, 1), col(0xff3020)); }
  { const x = 750, z = 725; t.quad(new Vector3(x - 66, 5, z - 11), new Vector3(x + 58, 5, z - 11), new Vector3(x + 58, 5, z + 11), new Vector3(x - 66, 5, z + 11), col(0x7a3a30)); // freighter
    for (const s of [-1, 1]) { t.quad(new Vector3(x - 66, 6, z + s * 11), new Vector3(x - 62, -8, z + s * 9), new Vector3(x + 58, -8, z + s * 9), new Vector3(x + 58, 6, z + s * 11), col(0x23405e)); t.tri(new Vector3(x + 58, 6, z + s * 11), new Vector3(x + 58, -8, z + s * 9), new Vector3(x + 78, 8, z), col(0x23405e)); } t.quad(new Vector3(x - 66, 6, z - 11), new Vector3(x - 66, 6, z + 11), new Vector3(x - 62, -8, z + 9), new Vector3(x - 62, -8, z - 9), col(0x1c3450));
    B(x - 52, 12, z, 14, 14, 18, 0xe8e4da); B(x - 52, 22, z, 5, 7, 5, 0xc0452e); for (let i = 0; i < 6; i++) glow.geo(box, xf(x - 44.9, 15, z - 7.5 + i * 3, 0, 0, 0, 0.1, 1.4, 1.8), col(0xffe29a)); for (let i = 0; i < 14; i++) B(x - 34 + Math.floor(i / 2) * 13, 8.5, z + (i % 2 ? 5 : -5), 12, 6, 8, [0xc0452e, 0x2f6aa8, 0xe0a030, 0x3f8a5a][Math.floor(R() * 4)]); }
  { const x = 372, z = 668, y = w.height(x, z); for (let i = 0; i < 4; i++) t.geo(cyl(2.6 - i * 0.35 - 0.35, 2.6 - i * 0.35, 5.5, 8), xf(x, y + 2.7 + i * 5.5, z), col(i % 2 ? 0xc0302a : 0xf0ece2), W); glow.geo(cyl(1.3, 1.3, 2.4, 8), xf(x, y + 23.2, z), col(0xfff0b0)); cone(x, y + 25.6, z, 1.9, 2.2, 0xc0302a); }

  // ================================================================ mesa: flagged edges, hoodoos, an arch, the crew's camp
  { const Q = rng(77), red = [0xb8482c, 0xd8a070, 0xa03c26, 0xe6bc8c];
    for (const k of w.course.mesa.jumps) { const r = new Vector3(-k.t.z, 0, k.t.x); for (const [e, c] of [[k.lip, 0xf0c020], [k.far, 0xf4f0e8]] as const) for (const s of [-1, 1]) { const p = e.clone().addScaledVector(r, s * 6.5); B(p.x, p.y + 0.6, p.z, 0.5, 2.6, 0.5, c); if (e === k.lip) { pole(p.x, p.y, p.z, 0.09, 7, 0xf4f0e8, 5); B(p.x - k.t.x * 0.9, p.y + 6.3, p.z - k.t.z * 0.9, k.t.x ? 1.8 : 0.08, 1.1, k.t.z ? 1.8 : 0.08, 0xe02818); } } }
    const hoodoo = (x: number, z: number, h: number) => { let y = w.height(x, z) - 1; for (let i = 0; i < 5; i++) { const q = h / 5, wide = [2.6, 1.9, 1.5, 1.7, 2.7][i] * (h / 18); t.geo(cyl(wide * 0.92, wide, q, 7), xf(x, y + q / 2, z, i), col(red[i % 4]), W); y += q; } };
    for (let i = 0, n = 0; i < 900 && n < 64; i++) { const x = -1275 + Q() * 350, z = -1290 + Q() * 1950, h = 9 + Q() * 15, d = w.distToRoad(x, z); if (!mesaLand(x, z) || d < 19 || d > 75 || w.course.mesa.jumps.some((k) => Math.hypot(x - k.x, z - k.z) < 34)) continue; hoodoo(x, z, h); n++; }
    for (let i = 0; i < 130; i++) { const x = -1280 + Q() * 360, z = -1290 + Q() * 1950, s = 0.7 + Q() * 2.4, d = w.distToRoad(x, z); if (!mesaLand(x, z) || d < 14 || d > 70) continue; t.geo(new IcosahedronGeometry(s, 0), xf(x, w.height(x, z) + s * 0.2, z, Q() * 6, Q(), 0, 1, 0.75, 1), col(red[i % 3]), W); }
    { const f = w.course.mesa.line.find((q) => q.p.x < -1249 && q.p.z > -662)!; for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI, b = Math.cos(a) * 15, h = Math.sin(a) * 15; t.geo(new IcosahedronGeometry(4.6 - Math.sin(a) * 1.2, 0), xf(f.p.x + b, f.p.y + h - 0.5, f.p.z, i, i, 0, 1, 1, 1.3), col(red[i % 3]), W); } } // the arch
    { const x = -960, z = -1105, y = w.height(x, z); for (const [a, b, c] of [[0, 0, 0xf4f0e8], [0, 12, 0xe0a030], [4, -13, 0x2f6aa8]]) { B(x + a, w.height(x + a, z + b) + 1.9, z + b, 3, 2.8, 8, c, W); B(x + a - 1.6, w.height(x + a, z + b) + 2.3, z + b, 0.1, 0.9, 5, 0x283848); } pole(x + 12, y, z, 0.12, 12, 0xf4f0e8, 5); B(x + 12, y + 11, z + 1.6, 0.08, 1.8, 3, 0xe02818); }
  }

  // ================================================================ hills and pass
  for (const [x, z] of [[-930, -330], [-950, -200], [-945, -60], [900, -560], [960, -480]]) { const y = w.height(x, z); t.geo(cyl(0.7, 1.4, 34, 7), xf(x, y + 16, z), col(0xf0f2f4), W); B(x, y + 33.5, z, 4, 1.8, 1.8, 0xe0e4e8); for (let i = 0; i < 3; i++) { const a = i * 2.094 + x; beam(new Vector3(x + 2.4, y + 33.5, z), new Vector3(x + 2.4, y + 33.5 + Math.cos(a) * 17, z + Math.sin(a) * 17), 0.8, 0xf0f2f4); } }
  for (const [x, z] of [[-660, 670], [-690, 690], [-880, 640], [-450, 640], [-900, 520]]) { const y = w.height(x, z); if (w.distToRoad(x, z) < 20) continue; B(x, y + 1.6, z, 9, 5, 7, 0x7a5232, W); const Q = (a: number, h: number, b: number) => new Vector3(x + a, y + h, z + b); for (const s of [-1, 1]) { t.quad(Q(-5.5, 3.6, s * 4.4), Q(5.5, 3.6, s * 4.4), Q(5.5, 8, 0), Q(-5.5, 8, 0), col(0x3a5a48), W); t.tri(Q(s * 4.5, 4, -3.5), Q(s * 4.5, 4, 3.5), Q(s * 4.5, 7.6, 0), col(0x7a5232)); } glow.geo(box, xf(x, y + 2.6, z + 3.55, 0, 0, 0, 2, 1.6, 0.1), col(0xffd070)); keep.push([x, z, 12]); }

  // ================================================================ supports, gates, signs
  for (const r of w.course.roads) r.frames.forEach((f, i) => {
    if (f.kind !== 'deck' || i % 9 || Math.abs(f.p.z - DAM.z) < 3) return; const g = w.height(f.p.x, f.p.z); if (f.p.y - g < 4 || w.course.roads.some((q) => q.frames.some((k) => k.p.y < f.p.y - 4 && Math.hypot(k.p.x - f.p.x, k.p.z - f.p.z) < 15))) return;
    for (const s of [-1, 1]) { const p = f.p.clone().addScaledVector(f.r, s * 3.6), y = Math.min(g, w.height(p.x, p.z)) - 2; pole(p.x, y, p.z, 0.9, f.p.y - 1 - y, 0xa8aeb4, 7); post(p.x, p.z, 1, f.p.y - 2 - g); }
  });
  const gate = (f: Frame, c: number) => { const yaw = yawOf(f), y = f.p.y; for (const s of [-1, 1]) { const p = f.p.clone().addScaledVector(f.r, s * 8.4); B(p.x, y + 3, p.z, 0.5, 9, 0.5, c, -1, yaw); post(p.x, p.z, 0.5, 9); } B(f.p.x, y + 7.2, f.p.z, 0.6, 0.6, 17.3, c, -1, yaw); };
  for (const r of Object.values(w.course.routes)) gate(r[0], 0xd2392e); for (const k of [...w.course.forks, ...w.course.side]) gate(k.f, 0x2c6b45);
  gate(w.course.mesa.line[8], 0xd2392e); gate(w.course.pier.line[8], 0xd2392e); gate(w.course.loops.line.find((f) => f.p.x < 228)!, 0xd2392e); /* beyond the farm road, which comes in on a slant */
  // ================================================================ the pier: a chute under every take-off edge, targets on the deck, and a disc hung high over each, to steer by before the target itself is in sight
  for (const k of w.course.pier.jumps) {
    const r = new Vector3(-k.t.z, 0, k.t.x), L = w.course.pier.line, P = (a: number, o: number, y: number) => new Vector3(k.lip.x + k.t.x * a + r.x * o, y, k.lip.z + k.t.z * a + r.z * o), end = k.far.clone().sub(k.lip).dot(k.t), wide = 9;
    t.quad(P(0, -wide, k.lip.y - 0.9), P(0, wide, k.lip.y - 0.9), P(end, wide, k.far.y), P(end, -wide, k.far.y), col(0x83898f), SURF.road); t.quad(P(0, -wide, k.lip.y), P(0, wide, k.lip.y), P(0, wide, k.lip.y - 1), P(0, -wide, k.lip.y - 1), col(0xf0c020));
    const deckY = (a: number) => { const p = P(a, 0, 0); let i = 0, b = Infinity; L.forEach((f, j) => { const d = (f.p.x - p.x) ** 2 + (f.p.z - p.z) ** 2; if (d < b) { b = d; i = j; } }); const f = L[i], s = (p.x - f.p.x) * k.t.x + (p.z - f.p.z) * k.t.z, g = L[i + (s < 0 ? -1 : 1)], q = Math.abs((g.p.x - f.p.x) * k.t.x + (g.p.z - f.p.z) * k.t.z); return f.p.y + (g.p.y - f.p.y) * (Math.abs(s) / q); };
    for (const g of k.targets!) {
      const rings: [number, number][] = g.pts > 100 ? [[g.r, 0x181c24], [g.r * 0.68, 0xffd020], [g.r * 0.36, 0x181c24], [BULL, 0xffd020]] : [[g.r, 0xe03020], [g.r * 0.72, 0xf4f0e8], [g.r * 0.44, 0xe03020], [BULL, 0xf4f0e8]];
      rings.forEach(([R1, c], n) => { const up = 0.05 + n * 0.02, N = 40; for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { // small pieces, so that it lies on the slope
        const at = (u: number, v: number) => { const rr = (R1 * v) / 4, o = clamp(g.lane + Math.sin((u / N) * 6.2832) * rr, -8.8, 8.8), a = g.d + Math.cos((u / N) * 6.2832) * rr; return P(a, o, deckY(a) + up); }; t.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), col(c)); } });
      const y = k.lip.y + 9.5, hang = P(g.d, g.lane, y), yaw = Math.atan2(-k.t.z, k.t.x);
      rings.forEach(([R1, c], n) => t.geo(cyl((R1 / g.r) * 3, (R1 / g.r) * 3, 0.2 + n * 0.12, 20), new Matrix4().makeRotationY(yaw).multiply(new Matrix4().makeRotationZ(Math.PI / 2)).setPosition(hang), col(c)));
      const a = P(g.d, -10.4, y + 3), b = P(g.d, 10.4, y + 3.6); beam(a, b, 0.35, 0xd8dce0); for (const q of [a, b]) pole(q.x, SEA - 6, q.z, 0.35, q.y - SEA + 6, 0xd8dce0, 6); beam(new Vector3(hang.x, y + 3.6, hang.z), hang, 0.12, 0xd8dce0);
    }
  }
  for (const b of bays(w.course)) { // lay-bys: a painted slab beside the road, sloping off all round
    const { f, side } = b, P = (a: number, o: number, h = 0) => { const p = f.p.clone().addScaledVector(f.t, a).addScaledVector(f.r, o * side); p.y += h; return p; }, h = -0.03, A = BAY.half, n = BAY.near - 0.6, m = BAY.far, flat = (a0: number, a1: number, o0: number, o1: number, up: number, c: number) => t.quad(P(a0, o0, up), P(a0, o1, up), P(a1, o1, up), P(a1, o0, up), col(c), up > h ? -1 : SURF.road);
    flat(-A, A, n, m, h, 0x4a525c); for (const s of [-1, 1]) t.quad(P(s * A, n, h), P(s * A, m, h), P(s * (A + 6), m + 1, -0.9), P(s * (A + 6), n, -0.35), col(0x4a525c), SURF.road); t.quad(P(-A, m, h), P(A, m, h), P(A + 6, m + 4, -1.2), P(-A - 6, m + 4, -1.2), col(0x9a5a2c), SURF.soft);
    for (const [a0, a1, o0, o1] of [[-A + 0.3, A - 0.3, m - 0.5, m - 0.2], [-A + 0.3, A - 0.3, n + 0.7, n + 1], [-A + 0.3, -A + 0.6, n + 0.7, m - 0.2], [A - 0.6, A - 0.3, n + 0.7, m - 0.2]]) flat(a0, a1, o0, o1, h + 0.025, 0xffd020);
  }
  // Something odd at the end of the dirt lane.
  { const { x, z } = PLAZA_AT, y = w.height(x, z); t.geo(cyl(17, 18, 1.2, 14), xf(x, y - 0.2, z), col(0x2f3f7a), SURF.road); t.geo(cyl(1.4, 2.6, 22, 6), xf(x, y + 11, z), col(0x9fd84a), W); cone(x, y + 24, z, 3, 5, 0xc8f27a, 6); for (let i = 0; i < 6; i++) { t.geo(cyl(0.2, 1, 3, 4), xf(x + Math.cos(i * 1.047) * 15, y + 2, z + Math.sin(i * 1.047) * 15), col(0x9fd84a)); glow.geo(box, xf(x + Math.cos(i * 1.047) * 15, y + 3.7, z + Math.sin(i * 1.047) * 15, 0, 0, 0, 0.6, 0.6, 0.6), col(0xc8ff80)); } keep.push([x, z, 28]); }
  for (const [x, z, yaw] of KICKERS) {
    const y = w.height(x, z) - 0.15, c = Math.cos(yaw), s = Math.sin(yaw), P = (a: number, h: number, b: number) => new Vector3(x + a * c + b * s, y + h, z - a * s + b * c); keep.push([x, z, 28]);
    t.quad(P(-7, 0, -2.6), P(-7, 0, 2.6), P(0, 0.75, 2.6), P(0, 0.75, -2.6), col(0xd98a2b), SURF.road); t.quad(P(0, 0.75, -2.6), P(0, 0.75, 2.6), P(6, 2, 2.6), P(6, 2, -2.6), col(0xe8a040), SURF.road);
    t.quad(P(6, 2, -2.6), P(6, 2, 2.6), P(6, -0.5, 2.6), P(6, -0.5, -2.6), col(0x8a5a2b), W); for (const q of [-2.6, 2.6]) t.quad(P(-7, 0, q), P(0, 0.75, q), P(6, 2, q), P(6, -0.5, q), col(0x8a5a2b), W);
  }

  // ================================================================ vegetation
  const trees: Tree[] = [], tufts: Statics['tufts'] = [], P = PASTURE; keep.push([BARN_AT.x + 25, BARN_AT.z, 50], [-300, 95, 24], [-420, -140, 20], [mill.x, mill.z, 12], [355, -585, 22]);
  const now = { heights: w.heights, roadDist: w.roadDist }; Object.assign(w, w.before);
  const clear = (x: number, z: number, d: number) => w.distToRoad(x, z) > d && !FIELDS.some((f) => x > f.x0 - 4 && x < f.x1 + 4 && z > f.z0 - 4 && z < f.z1 + 4) && !(x > P.x0 - 10 && x < P.x1 + 10 && z > P.z0 - 10 && z < P.z1 + 10) && !keep.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) && !(Math.abs(x - LAKE.x) < LAKE.hx + 6 && Math.abs(z - LAKE.z) < LAKE.hz + 8);
  const n = new Vector3(), thick = { pines: -0.6, hills: 0.05, farm: 0.12, fair: 0.3, pit: 0.3, city: 9 };
  for (let i = 0; i < 26000 && trees.length < 3200; i++) {
    const x = -1240 + R() * 2420, z = -1320 + R() * 2420, reg = region(x, z); if (fbm(x / 110 + 7, z / 110) < thick[reg] || !clear(x, z, reg === 'pines' ? 19 : 24)) continue;
    const s = 0.75 + R() * 0.8, y = w.height(x, z, n); if (y > 95 || y < SEA + 7 || n.y < 0.86) continue; if (reg === 'pit' && y < 38) continue;
    trees.push({ x, y, z, s, yaw: R() * 6.28, kind: reg === 'pines' || (reg !== 'fair' && fbm(x / 200, z / 200 + 3) < 0) ? 0 : 1, tint: R() });
  }
  for (let i = 0, k = 0; i < 9000 && k < 1100; i++) { // the pass proper: a dense wall of conifers beside the road
    const x = -1080 + R() * 960, z = 400 + R() * 520, y = w.height(x, z, n), d = w.distToRoad(x, z); if (region(x, z) !== 'pines' || d > 70 || n.y < 0.8 || !clear(x, z, 17)) continue;
    const s = 0.9 + R() * 0.9; trees.push({ x, y, z, s, yaw: R() * 6.28, kind: 0, tint: R() }); k++;
  }
  for (let i = 0; i < 50000 && tufts.length < 11000; i++) { const x = -1050 + R() * 2000, z = -700 + R() * 1550, reg = region(x, z); if (reg === 'city' || reg === 'pit' || !clear(x, z, 13)) continue; const y = w.height(x, z); if ((w.distToRoad(x, z) > 60 && R() < 0.75) || y < 1) continue; tufts.push({ x, y, z, s: 0.6 + R() * 0.9, c: R() }); }
  Object.assign(w, now); const stay = (q: { x: number; z: number }, d: number) => !redLand(q.x, q.z) && w.distToRoad(q.x, q.z) > d; // then what stands on the new road's land goes
  const wood = trees.filter((q) => stay(q, 16)), grass = tufts.filter((q) => stay(q, 12)); for (const q of [...wood, ...grass]) q.y = w.height(q.x, q.z); for (const q of wood) w.addObstacle({ x: q.x, z: q.z, r: 0.45 * q.s, h: 6, kind: 'tree' });
  return { geo: t.tiles(), lights: glow.tiles(), spin: { ferris, mill }, trees: wood, tufts: grass };
}

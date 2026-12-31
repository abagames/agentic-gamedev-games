/** WATERWORKS: on the hills north-east of the dam, a water pipe wide enough to drive round the inside of, with slow cleaning rigs in it that leave no way past but up the wall;
 *  then a steep bank, on which height keeps the speed, and a corkscrew. A road of the county like any other, between `works` and `weir` in track.ts; the rigs and the clock belong to the event. DOM-free. */
import { Color, Quaternion, Vector3 } from 'three';
import type { Prop } from './game.ts';
import { clamp, lerp, smooth } from './math.ts';
import type { Statics } from './statics.ts';
import { fillet, WORKS, type Frame } from './track.ts';
import { basis, type Vehicle } from './vehicle.ts';
import { SURF, TERRAIN, Tris, type World } from './world.ts';

/** Metres. `open`, `shut`: over which the flat road curls up into the pipe; the same again at the far end. */
export const PIPE = { r: 6.5, open: 60, shut: 125, time: 150, /** Seconds for bronze, silver and gold. */ medals: [120, 90, 70] as const };
/** The bank: flat inside, bending up on the outside at this radius as far as this angle, over this length before and after the bend. */
export const BANK = { r: 14, rise: (72 * Math.PI) / 180, ease: 50, kph: 125 }; // faster than this a car high on it goes over its edge
/** The corkscrew: once round the inside of a pipe that is not there, on a strip this wide to either side; slower than `kph` it lets go. After a fall a car goes on `back` metres before it, from a standstill. `cup`: how much more it bends across than a pipe would, per metre: a trough, whose sides bring a car back to the middle. */
export const TWIST = { long: 130, ease: 0.35, cup: 0.12, curl: 35, hw: 6.5, kph: 95, back: 72 };
/** A rig fills the wall this far to either side of its middle (radians), this deep and this long; it sets off when the car is this near; after a wreck a car starts `room` metres behind it. */
export const RIG = { room: 115, half: 0.7, deep: 2.2, long: 2.3, v: 7, wake: 120 };
const deg = Math.PI / 180;
/** Metres along the pipe, and how far round the wall from the bottom: right is positive. */
export const RIGS: { s: number; at: number }[] = [{ s: 185, at: 0 }, { s: 275, at: 65 * deg }, { s: 365, at: 0 }, { s: 455, at: -60 * deg }, { s: 545, at: 60 * deg }, { s: 630, at: -10 * deg }];
const WAY = [{ ...WORKS.from }, { x: 930, z: -980, r: 90 }, { x: 700, z: -980, r: 90 }, { x: 700, z: -1150, r: 80 }, { x: 500, z: -1150, r: 70 }, { x: 500, z: -705, r: 50 }, { x: 600, z: -705, r: 50 }, { ...WORKS.to }];
/** How far up the bank the water reaches, and the share of its speed a car loses in it each second. */
export const WATER = { high: 9, drag: 0.75 };
type Shape = { k: number; lo: number; hi: number; /** Where across it the curve begins. */ from: number };

/** Where something is in the pipe: along it, round it from the bottom, and out from its middle line. */
export interface Spot { s: number; a: number; rho: number; i: number }
const d = new Vector3(), n = new Vector3(), r0 = new Vector3(), v0 = new Vector3(), p0 = new Vector3(), up = new Vector3(), right = new Vector3();

/** The pipe as built: frames along its bottom, and its cross-section at each. */
export class Tube {
  line: Frame[]; mid: Vector3[]; length: number; /** The way through the corkscrew, as the road lies there. */ guide = new Map<number, Frame>();
  /** Metres: the far end of the closed pipe, the bend of the bank, the corkscrew. */ to: number; bend: [number, number]; twist: [number, number];
  constructor(world: World) {
    const way = fillet(WAY, false).filter((q, i, A) => !i || Math.hypot(q.x - A[i - 1].x, q.z - A[i - 1].z) > 0.5) /* bends that meet share a point */, s = [0]; for (let i = 1; i < way.length; i++) s.push(s[i - 1] + Math.hypot(way[i].x - way[i - 1].x, way[i].z - way[i - 1].z)); this.length = s.at(-1)!;
    const at = (x: number, z: number) => s[way.reduce((b, q, i) => (Math.hypot(q.x - x, q.z - z) < Math.hypot(way[b].x - x, way[b].z - z) ? i : b), 0)];
    this.to = at(500, -1075); this.bend = [at(500, -755), at(600, -755)]; const w0 = at(600, -833); this.twist = [w0, w0 + TWIST.long]; const y = (k: number) => lerp(35.2, 46, smooth(140, 640, k)) - 4 * smooth(this.to, this.bend[0], k);
    this.line = way.map((q, i) => ({ p: new Vector3(q.x, y(s[i]), q.z), t: new Vector3(), u: new Vector3(), r: new Vector3(), hw: 6, ground: y(s[i]), kind: s[i] > PIPE.open && s[i] < this.to + PIPE.shut - PIPE.open ? 'pipe' : 'road', gap: false, s: s[i] }));
    this.line.forEach((f, i, L) => { f.t.subVectors(L[Math.min(L.length - 1, i + 1)].p, L[Math.max(0, i - 1)].p).normalize(); f.r.crossVectors(f.t, new Vector3(0, 1, 0)).normalize(); f.u.crossVectors(f.r, f.t).normalize(); });
    this.mid = this.line.map((f) => f.p.clone().addScaledVector(f.u, PIPE.r));
    const T = this.line.flatMap((f, i) => (this.inTwist(f.s) ? [{ i, ...this.wall(i, this.turn(f.s) * PIPE.r) }] : [])); T.forEach((q, j) => { const f = this.line[q.i], a = T[Math.max(0, j - 1)].p, b = T[Math.min(T.length - 1, j + 1)].p, t = b.clone().sub(a).normalize(), r = t.clone().cross(q.n).normalize(); this.guide.set(q.i, { ...f, p: q.p, t, r, u: r.clone().cross(t), hw: TWIST.hw, kind: 'loop' }); }); this.dig(world);
  }
  /** 0 to 1: from the flat road to the strip of the corkscrew, and back. */
  private near(s: number) { const [a, b] = this.twist; return smooth(a - TWIST.curl, a, s) * (1 - smooth(b, b + TWIST.curl, s)); }
  inTwist(s: number) { return s > this.twist[0] && s < this.twist[1]; }
  /** How far round the corkscrew has turned: slowly in and out. */
  turn(s: number) { const x = clamp((s - this.twist[0]) / TWIST.long, 0, 1), e = TWIST.ease, f = x < e ? (x * x) / (2 * e) : x < 1 - e ? x - e / 2 : 1 - e - ((1 - x) * (1 - x)) / (2 * e); return (Math.min(1, x >= 1 - e ? 1 - e - (1 - x) ** 2 / (2 * e) : f) / (1 - e)) * Math.PI * 2; }
  /** The cross-section: its curvature and how far it reaches to either side of the middle. The pipe is a flat strip that bends up, then grows round until it closes; the bank bends up on the outside only. */
  shape(s: number): Shape {
    const m = (PIPE.open + PIPE.shut) / 2, e = Math.min(s, this.to + PIPE.shut - s);
    if (e > PIPE.open) { const h = lerp(6, Math.PI * PIPE.r, smooth(m - 18, PIPE.shut, e)); return { k: smooth(PIPE.open, m, e) / PIPE.r, lo: -h, hi: h, from: -99 }; }
    const [b0, b1] = this.bend, b = smooth(b0 - BANK.ease, b0, s) * (1 - smooth(b1, b1 + BANK.ease, s)); if (b > 0) return { k: b / BANK.r, lo: -6, hi: lerp(6, BANK.rise * BANK.r, b), from: 0 };
    const w = this.near(s), o = this.turn(s) * PIPE.r, h = lerp(6, TWIST.hw, w); return w > 0 ? { k: w / PIPE.r, lo: (this.inTwist(s) ? o : 0) - h, hi: (this.inTwist(s) ? o : 0) + h, from: -99 } : { k: 0, lo: -6, hi: 6, from: -99 };
  }
  /** Water runs over the bank from the inside up to here (metres across) and dies away after the bend: it slows a car. */
  wet(s: number) { const [a, b] = this.bend, end = b + 60; return s < a - 25 || s > end ? -99 : s < b - 15 ? lerp(-6, WATER.high, smooth(a - 25, a + 12, s)) : lerp(WATER.high, -6, smooth(b - 15, end, s)); }
  /** Metres across the road from its middle, up the bank and round the corkscrew, and how a car lies to the way ahead there. */
  across(p: Vector3, fwd: Vector3, q: Spot) {
    const G = this.guide.get(q.i); if (G) { d.subVectors(p, G.p); return { o: d.dot(G.r), yaw: Math.atan2(fwd.dot(G.r), fwd.dot(G.t)) }; } this.at(q.s, q.i); const S = this.shape(q.s); d.subVectors(p, this.c); const x = d.dot(this.r), R = S.from === 0 ? 1 / S.k : 0, a = R && x > 0 ? Math.atan2(x, Math.max(0.1, R - d.dot(this.u) - PIPE.r)) : 0;
    return { o: a ? a * R : x, yaw: Math.atan2(fwd.dot(this.r) * Math.cos(a) + fwd.dot(this.u) * Math.sin(a), fwd.dot(this.t)) };
  }
  /** A point of the wall, `o` metres round from the bottom, and the way up from it. */
  private wall(i: number, o: number) { const f = this.line[i], { k, from } = this.shape(f.s), flat = from > -99 ? Math.min(o, from) : 0, a = (o - flat) * k, x = flat + (k ? Math.sin(a) / k : o - flat), h = k ? (1 - Math.cos(a)) / k : 0; const p = f.p.clone().addScaledVector(f.r, x).addScaledVector(f.u, h), m = f.u.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.r, -Math.sin(a)), c = this.near(f.s) * TWIST.cup; if (!c) return { p, n: m, a };
    // the corkscrew is a trough: its sides stand closer to the axis, so that what presses the car to the road also brings it back to the middle
    const y = o - (this.inTwist(f.s) ? this.turn(f.s) * PIPE.r : 0), e = f.r.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.u, Math.sin(a)), l = (c * y * y) / 2; return { p: p.addScaledVector(m, l), n: m.multiplyScalar(1 - l * k).addScaledVector(e, -c * y).normalize(), a }; }
  get end() { return this.twist[1] + 10; }

  /** The land is levelled under it. */
  private dig(w: World) {
    const { cx, cz, half, cell, n: N } = TERRAIN; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const x = cx - half + i * cell, z = cz - half + j * cell; if (x < 360 || z > -600) continue; let b = 1e9, y = 0; for (const f of this.line) { const q = (f.p.x - x) ** 2 + (f.p.z - z) ** 2; if (q < b) { b = q; y = f.p.y; } }
      b = Math.sqrt(b); if (b > 60) continue; const k = j * (N + 1) + i, road = b > 9 ? 1 - smooth(14, 34, w.roadDist[k]) : 0; w.heights[k] = lerp(y - 0.5, w.heights[k], Math.max(smooth(20, 60, b), road)); // the ordinary roads near it keep theirs
      w.roadDist[k] = Math.min(w.roadDist[k], b);
    }
  }
  build(w: World, st: Statics) {
    const t = new Tris(w), g = new Tris(), c = (h: number) => new Color(h), M = 32, L = this.line;
    const floor = [c(0x4a4f58), c(0x424750)], side = [c(0x4f8a96), c(0x477e8a)], top = [c(0xc4ccd0), c(0xb4bec4)], warn = [c(0xd8582c), c(0xe8e0d0)], water = [c(0x3f9be0), c(0x58b0ee)], rim = c(0xe0a020), rib = c(0x7a848c), lamp = c(0xfff2c0), lineC = c(0xf0c020);
    for (let i = 0; i < L.length - 1; i++) {
      const A = L[i], B = L[i + 1], ring = (k: number) => { const { lo, hi } = this.shape(L[k].s); return Array.from({ length: M + 1 }, (_, m) => this.wall(k, lo + ((hi - lo) * m) / M)); }, a = ring(i), b = ring(i + 1), q = (i >> 1) & 1, pipe = A.kind === 'pipe' || B.kind === 'pipe', tw = this.guide.has(i) && this.guide.has(i + 1), bank = A.s > this.bend[0] - BANK.ease && A.s < this.bend[1] + BANK.ease, frame = tw ? this.guide.get(i)! : pipe && A.kind !== 'pipe' ? B : A;
      for (let m = 0; m < M; m++) {
        const e = pipe ? Math.abs((2 * m + 1) / M - 1) * Math.PI : 0, open = !this.closed(A.s); let col = e < 0.62 ? floor[q] : e < 2.1 ? side[q] : top[q]; if (open && (m === 0 || m === M - 1)) col = rim; if ((m === M / 2 - 1 || m === M / 2) && i % 4 === 0 && !pipe) col = lineC; if (bank && !(m === M - 1)) { const x = (m + 0.5) / M, b = this.shape(A.s).hi / (BANK.rise * BANK.r); col = x < 0.3 ? floor[q] : floor[q].clone().lerp(x < 0.6 ? side[q] : x < 0.86 ? top[q] : warn[q], smooth(0.36, 0.7, b)); } if (this.wet(A.s) > lerp(this.shape(A.s).lo, this.shape(A.s).hi, (m + 0.5) / M)) col = water[(i + m) & 1]; if (tw) col = m === 0 || m === M - 1 ? rim : m === M / 2 || m === M / 2 - 1 ? ((i >> 1) & 1 ? lineC : floor[q]) : top[q]; if (i % 5 === 0 && e >= 0.62 && !open) col = rib;
        t.tri(a[m].p, a[m + 1].p, b[m + 1].p, col, SURF.road, [a[m].n, a[m + 1].n, b[m + 1].n], frame); t.tri(a[m].p, b[m + 1].p, b[m].p, col, SURF.road, [a[m].n, b[m + 1].n, b[m].n], frame);
        if (tw) { const o = (k: { p: Vector3; n: Vector3 }) => k.p.clone().addScaledVector(k.n, -0.5); t.quad(o(a[m + 1]), o(a[m]), o(b[m]), o(b[m + 1]), side[q]); if (m === 0) t.quad(a[0].p, o(a[0]), o(b[0]), b[0].p, rim); if (m === M - 1) t.quad(o(a[M]), a[M].p, b[M].p, o(b[M]), rim); }
        if (i % 5 === 0 && pipe) { const o = (k: { p: Vector3; n: Vector3 }, h: number) => k.p.clone().addScaledVector(k.n, -h), z = b.map((k, j) => ({ p: a[j].p.clone().lerp(k.p, 0.25), n: k.n })); t.quad(o(a[m], 0.4), o(a[m + 1], 0.4), o(z[m + 1], 0.4), o(z[m], 0.4), rib); for (const y of [a, z]) t.quad(y[m].p, y[m + 1].p, o(y[m + 1], 0.4), o(y[m], 0.4), rib); }
      }
      if (!this.closed(A.s) || !this.closed(B.s)) continue;
      for (const o of [-2.35, 2.35]) { const P = (k: number, e: number) => { const l = this.wall(k, (o + e) * PIPE.r); return l.p.addScaledVector(l.n, 0.04); }; if (i % 5 > 0) g.quad(P(i, -0.05), P(i, 0.05), P(i + 1, 0.05), P(i + 1, -0.05), lamp); }
    }
    w.terrainGeo = w.terrainMesh(); w.roadGeo.push(...t.tiles()); st.lights.push(...g.tiles());
    // nothing grows in its way
    const near = (x: number, z: number) => this.line.some((f) => (f.p.x - x) ** 2 + (f.p.z - z) ** 2 < 15 ** 2); st.trees = st.trees.filter((q) => !near(q.x, q.z)); for (const q of st.trees) if (q.x > 360 && q.z < -600) q.y = w.height(q.x, q.z); for (const o of w.obstacles) if (o.kind === 'tree' && near(o.x, o.z)) o.off = true;
  }
  closed(s: number) { return s >= PIPE.shut && s <= this.to; }
  locate(p: Vector3, near = -1): Spot {
    const M = this.mid, L = this.line; let i = near; const off = (k: number) => d.subVectors(p, M[k]).dot(L[k].t);
    if (i < 0 || M[i].distanceToSquared(p) > 900) { i = 0; let b = 1e9; M.forEach((m, k) => { const q = m.distanceToSquared(p); if (q < b) { b = q; i = k; } }); }
    i = Math.min(i, M.length - 2); // there is a next point even at the very end
    while (i < M.length - 2 && off(i + 1) > 0) i++; while (i > 0 && off(i) < 0) i--;
    const a = off(i), b = off(i + 1), k = clamp(a / Math.max(1e-6, a - b), 0, 1), s = lerp(L[i].s, L[i + 1].s, k); this.at(s, i); d.subVectors(p, this.c); return { s, a: Math.atan2(d.dot(this.r), -d.dot(this.u)), rho: Math.hypot(d.dot(this.r), d.dot(this.u)), i };
  }
  /** Middle, way ahead, up and right of the pipe at a distance along it. */
  c = new Vector3(); t = new Vector3(); u = new Vector3(); r = new Vector3();
  at(s: number, near = 0) { const L = this.line; let i = clamp(near, 0, L.length - 2); while (i < L.length - 2 && L[i + 1].s < s) i++; while (i > 0 && L[i].s > s) i--; const k = clamp((s - L[i].s) / (L[i + 1].s - L[i].s), 0, 1); this.c.lerpVectors(this.mid[i], this.mid[i + 1], k); this.t.lerpVectors(L[i].t, L[i + 1].t, k).normalize(); this.u.lerpVectors(L[i].u, L[i + 1].u, k).normalize(); this.r.crossVectors(this.t, this.u); return i; }
  /** Where the player's car is, while it is near. */
  spot: Spot | null = null; private idle = 0;
  /** One step of a car that is just passing through. */
  follow(car: Vehicle, dt: number) {
    const p = car.pos; if (p.x < 440 || p.x > 1000 || p.z > -640 || p.z < -1220) { this.spot = null; return; } if (!this.spot && this.idle++ % 24) return;
    const q = this.locate(p, this.spot?.i ?? -1); this.spot = q.rho < 30 ? q : null; if (this.spot) this.soak(car, q, dt);
  }
  /** Water slows a car on its wheels. */
  soak(car: Vehicle, q: Spot, dt: number) { const deep = this.wet(q.s), on = car.grounded > 1 && deep > -99 && this.across(car.pos, car.fwd, q).o < deep; if (on) car.vel.multiplyScalar(1 - WATER.drag * dt); return on; }
  get banked() { const [a, b] = this.bend; return !!this.spot && this.spot.s > a - BANK.ease && this.spot.s < b + BANK.ease; }
  get twisting() { const [a, b] = this.twist; return !!this.spot && this.spot.s > a - 80 && this.spot.s < b + 30; }
  /** The road through it, for coming back to it after a wreck. */
  get road(): Frame[] { return this.line.map((f, i) => this.guide.get(i) ?? f); }
  private frames: Set<Frame> | null = null; on(f: Frame) { return (this.frames ??= new Set(this.road)).has(f); }
  private hint = 0;
  /** For a car off the wall inside the pipe: the way up from where it is going to land. The driving aid turns the wheels there, as it keeps them down over a jump. */
  landing(p: Vector3, v: Vector3, out: Vector3): boolean {
    const q = this.locate(p, this.hint); this.hint = q.i; if (!this.closed(q.s) || q.rho > PIPE.r) return false; this.at(q.s, q.i); d.subVectors(p, this.c); let x = d.dot(this.r), y = d.dot(this.u), vy = v.dot(this.u); const vx = v.dot(this.r), h = 0.04;
    for (let k = 0; k < 60 && x * x + y * y < (PIPE.r - 0.6) ** 2; k++) { vy -= 9.81 * h; x += vx * h; y += vy * h; } out.copy(this.r).multiplyScalar(-x).addScaledVector(this.u, -y).normalize(); return true;
  }
}

export interface Rig { prop: Prop; /** Passed on wheels, not in a wreck. */ past: boolean; s: number; a: number; v: number; awake: boolean; i: number }
export type PipeEvent = 'light' | 'go' | 'passed' | 'finish' | 'missed';
export const pipeMedal = (t: number) => PIPE.medals.filter((m) => t <= m).length;
/** Where a rig is that has been taken away. */
const GONE = -999;
/** Points of the car that can touch a rig. */
const HULL = [2.1, 0, -2.1].flatMap((x) => [-0.9, 0.9].flatMap((z) => [-0.15, 0.55].map((y) => new Vector3(x, y, z)))), Q = new Quaternion();
export class Pipe {
  readonly name = 'pipe' as const; phase: 'grid' | 'run' | 'done' = 'grid'; t = -3; rigs: Rig[]; spot: Spot; wrecks = 0; arrived = false; record = false; /** Rigs behind the car at best. */ most = 0; /** Furthest round the wall this time, in radians. */ high = 0; /** In the water. */ wet = false; /** The corkscrew: upside down on its road, and then right round. */ over = false; rolled = false; /** The bank is behind it: a car that falls from the corkscrew need not drive it again. */ cleared = false;
  tube: Tube; constructor(tube: Tube, props: Prop[]) { this.tube = tube; this.rigs = RIGS.map((q, i) => ({ prop: props[i], past: false, s: q.s, a: q.at, v: 0, awake: false, i: 0 })); for (const r of this.rigs) this.pose(r); this.spot = { s: 6, a: 0, rho: PIPE.r, i: 0 }; }
  /** Speeds the road ahead takes, for the dial: up to `BANK.kph` until the end of the bank, then from `TWIST.kph` on for the corkscrew. */
  get takes(): [number, number] | null { const T = this.tube, s = this.spot.s; return this.phase === 'done' || s < T.to + 40 || s > T.twist[0] + 10 ? null : s < T.bend[1] ? [0, BANK.kph] : [TWIST.kph, 999]; }
  get left() { return Math.max(0, PIPE.time - Math.max(0, this.t)); }
  /** 0 none, 1 bronze, 2 silver, 3 gold. */
  get medal() { return this.arrived ? pipeMedal(this.t) : 0; }
  get passed() { return this.rigs.filter((r) => r.past).length; }
  private pose(r: Rig) { const T = this.tube; r.i = T.at(r.s, r.i); up.copy(T.u).multiplyScalar(Math.cos(r.a)).addScaledVector(T.r, -Math.sin(r.a)); right.crossVectors(T.t, up); r.prop.pos.copy(T.c).addScaledVector(up, -PIPE.r); basis(Q, T.t, up, right); r.prop.quat.copy(Q); }
  /** The rigs work only while the event is on. */
  away() { for (const r of this.rigs) r.prop.pos.copy(r.prop.home); this.tube.spot = null; }
  /** One step of the car against the rigs, which give way to nothing. */
  step(car: Vehicle, dt: number, driving = true) {
    const T = this.tube; T.spot = this.spot = T.locate(car.pos, this.spot.i); if (this.phase === 'grid') return; if (car.grounded && T.closed(this.spot.s)) this.high = Math.max(this.high, Math.abs(this.spot.a));
    this.wet = T.soak(car, this.spot, dt);
    if (!this.cleared && this.spot.s > T.twist[0] - TWIST.back && this.spot.s < T.twist[0] && car.grounded > 1) this.cleared = true;
    if (driving && car.grounded > 1 && car.onLoop && T.inTwist(this.spot.s)) { if (car.up.y < -0.7) this.over = true; if (this.over && T.turn(this.spot.s) > Math.PI * 1.75) this.rolled = true; }
    for (const r of this.rigs) {
      if (r.s === GONE) continue; const gap = r.s - this.spot.s; if (!r.awake && this.phase === 'run' && gap < RIG.wake) r.awake = true; r.v = r.awake && r.s < T.to - 8 ? Math.min(RIG.v, r.v + 6 * dt) : Math.max(0, r.v - 6 * dt); if (r.v > 0) { r.s += r.v * dt; this.pose(r); }
      if (Math.abs(gap) > RIG.long + 3) continue;
      for (const h of HULL) {
        r0.copy(h).applyQuaternion(car.quat); const q = T.locate(p0.addVectors(car.pos, r0), this.spot.i), ds = q.s - r.s, da = Math.atan2(Math.sin(q.a - r.a), Math.cos(q.a - r.a)), deep = PIPE.r - q.rho; if (Math.abs(ds) > RIG.long || Math.abs(da) > RIG.half || deep > RIG.deep) continue;
        T.at(q.s, q.i); const pl = RIG.long - Math.abs(ds), pa = (RIG.half - Math.abs(da)) * q.rho, pr = RIG.deep - deep; let pen = pl; // out by the nearest face
        if (pl <= pa && pl <= pr) n.copy(T.t).multiplyScalar(Math.sign(ds) || -1); else if (pa <= pr) { pen = pa; n.copy(T.r).multiplyScalar(Math.cos(q.a)).addScaledVector(T.u, Math.sin(q.a)).multiplyScalar(Math.sign(da) || 1); } else { pen = pr; n.copy(T.u).multiplyScalar(Math.cos(q.a)).addScaledVector(T.r, -Math.sin(q.a)); }
        v0.copy(T.t).multiplyScalar(r.v); car.vel.sub(v0); car.contact(r0, n, pen, 0.12, 1); car.vel.add(v0);
      }
    }
  }
  update(dt: number, driving: boolean): PipeEvent[] {
    const ev: PipeEvent[] = [], was = this.t; if (this.phase === 'done') return ev; this.t += dt;
    if (this.phase === 'grid') { if (this.t < 0) { if (Math.ceil(-was) !== Math.ceil(-this.t)) ev.push('light'); return ev; } this.phase = 'run'; this.t = 0; ev.push('go'); }
    if (driving && this.spot.rho < PIPE.r + 0.5) for (const r of this.rigs) if (this.spot.s > r.s + RIG.long + 4 && this.spot.s < r.s + 40) r.past = true; // by it, not along the outside of the pipe
    if (this.passed > this.most) { this.most = this.passed; ev.push('passed'); }
    if (driving && ((this.spot.s > this.tube.to + 5 && this.passed < this.rigs.length) || (this.spot.s > this.tube.twist[1] + 5 && !this.rolled))) { ev.push('missed'); return ev; }
    this.arrived = driving && this.spot.s > this.tube.end; if (this.arrived || this.left <= 0) { this.phase = 'done'; ev.push('finish'); } return ev;
  }
  /** Where a car goes on from after a wreck: on the floor, with room to the next rig. */
  back(): Frame {
    this.rigs.forEach((r, i) => { if (r.past) return; r.s = RIGS[i].s; r.v = 0; r.awake = false; this.pose(r); }); // those not passed yet stand where they stood, or they would all gather at the far end
    this.over = false; const T = this.tube, run = this.cleared ? T.twist[0] - TWIST.back : T.to + 75; if (this.spot.s > run && this.passed === this.rigs.length) return T.line.findLast((f) => f.s <= (this.rolled ? this.spot.s : run))!; // short of the bank, with room to gather speed again
    const next = this.rigs.find((r) => !r.past), s = Math.max(6, Math.min(this.spot.s - 10, next ? next.s - RIG.room : Infinity)); for (const r of this.rigs) if (r.past && r.s > s - 90) { r.s = GONE; r.prop.pos.copy(r.prop.home); } // those passed before do not stand in the way again, nor run into the car from behind
    return this.tube.line.findLast((f) => f.s <= s) ?? this.tube.line[2];
  }
}

/** Course layout: turns corner lists into 3D frames that rendering, collision, traffic and AI all share. */
import { Vector3 } from 'three';
import { clamp, lerp, smooth } from './math.ts';

export interface Corner { x: number; z: number; r?: number; bank?: number; y?: number }
interface P2 { x: number; z: number; hx: number; hz: number; bank: number; s: number }

/** ramp = solid jump approach, deck = elevated span (the ground below is independent). */
export type Kind = 'road' | 'ramp' | 'loop' | 'dirt' | 'deck' | 'pipe';
/** Axes: t = forward, u = up, r = right (t x u). */
export interface Frame {
  p: Vector3; t: Vector3; u: Vector3; r: Vector3;
  hw: number; ground: number; kind: Kind; gap: boolean; s: number;
}
export interface Road { name: string; frames: Frame[]; closed: boolean }

const STEP = 3;

/** Straights joined by constant-radius arcs: every corner is a predictable, steady-state turn. */
export function fillet(cs: Corner[], closed: boolean, ctl: { i: number; y: number }[] = []): P2[] {
  const out: P2[] = [];
  const push = (x: number, z: number, hx: number, hz: number, bank: number) =>
    out.push({ x, z, hx, hz, bank, s: 0 });
  const n = cs.length;
  const dir = (a: Corner, b: Corner) => {
    const l = Math.hypot(b.x - a.x, b.z - a.z);
    return { x: (b.x - a.x) / l, z: (b.z - a.z) / l };
  };
  const arcs = cs.map((c, i) => {
    if (!closed && (i === 0 || i === n - 1)) return null;
    const d1 = dir(cs[(i + n - 1) % n], c), d2 = dir(c, cs[(i + 1) % n]);
    const ang = Math.acos(clamp(d1.x * d2.x + d1.z * d2.z, -1, 1));
    const sg = Math.sign(d1.x * d2.z - d1.z * d2.x);
    const r = c.r ?? 100, T = r * Math.tan(ang / 2);
    return { ax: c.x - d1.x * T, az: c.z - d1.z * T, bx: c.x + d2.x * T, bz: c.z + d2.z * T, d1, ang, sg, r, bank: (c.bank ?? 0) * sg };
  });
  const straight = (x0: number, z0: number, x1: number, z1: number) => {
    const l = Math.hypot(x1 - x0, z1 - z0), m = Math.max(1, Math.round(l / STEP));
    for (let j = 0; j < m; j++) push(lerp(x0, x1, j / m), lerp(z0, z1, j / m), (x1 - x0) / l, (z1 - z0) / l, 0);
  };
  let cx: number, cz: number;
  if (closed) { const l = arcs[n - 1]!; cx = l.bx; cz = l.bz; } else { cx = cs[0].x; cz = cs[0].z; }
  for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
    const a = arcs[i]!;
    straight(cx, cz, a.ax, a.az);
    if (a.ang < 0.01) { if (cs[i].y !== undefined) ctl.push({ i: out.length, y: cs[i].y! }); cx = a.bx; cz = a.bz; continue; } // a grade point on a straight
    const m = Math.max(2, Math.round((a.r * a.ang) / STEP));
    if (cs[i].y !== undefined) ctl.push({ i: out.length + (m >> 1), y: cs[i].y! });
    const rx = -a.d1.z * a.sg, rz = a.d1.x * a.sg;
    for (let j = 0; j < m; j++) {
      const f = (a.ang * j) / m, c = Math.cos(f), s = Math.sin(f);
      push(a.ax + a.r * (a.d1.x * s + rx * (1 - c)), a.az + a.r * (a.d1.z * s + rz * (1 - c)),
        a.d1.x * c + rx * s, a.d1.z * c + rz * s, a.bank);
    }
    cx = a.bx; cz = a.bz;
  }
  if (!closed) {
    const e = cs[n - 1];
    straight(cx, cz, e.x, e.z);
    const l = out[out.length - 1];
    push(e.x, e.z, l.hx, l.hz, 0);
    if (cs[0].y !== undefined) ctl.unshift({ i: 0, y: cs[0].y }); if (e.y !== undefined) ctl.push({ i: out.length - 1, y: e.y });
  }
  // Ease banking in and out so the road twists gradually.
  const W = 7;
  for (let pass = 0; pass < 2; pass++) {
    const b = out.map((o) => o.bank);
    out.forEach((o, i) => {
      let sum = 0;
      for (let j = -W; j <= W; j++) {
        const k = closed ? (i + j + out.length) % out.length : i + j;
        sum += b[k] ?? 0;
      }
      o.bank = sum / (2 * W + 1);
    });
  }
  return out;
}

const UP = new Vector3(0, 1, 0), deg = Math.PI / 180;

/** Elevation along a road: straight grades between the given corners, then rounded crests and dips. */
function profile(p2: P2[], ctl: { i: number; y: number }[], closed: boolean): number[] {
  const n = p2.length, s = [0]; for (let i = 1; i <= n; i++) { const a = p2[i - 1], b = p2[i % n]; s.push(s[i - 1] + Math.hypot(b.x - a.x, b.z - a.z)); }
  const L = s[n], c = ctl.map((q) => ({ s: s[q.i], y: q.y })); if (closed) { const a = c[0], b = c[c.length - 1]; c.unshift({ s: b.s - L, y: b.y }); c.push({ s: a.s + L, y: a.y }); }
  let y = p2.map((_, i) => { let k = 0; while (k < c.length - 2 && c[k + 1].s < s[i]) k++; const a = c[k], b = c[Math.min(k + 1, c.length - 1)]; return b.s > a.s ? lerp(a.y, b.y, clamp((s[i] - a.s) / (b.s - a.s), 0, 1)) : a.y; });
  for (let pass = 0; pass < 2; pass++) y = y.map((_, i) => { const w = closed ? 13 : Math.min(13, i, n - 1 - i); let sum = 0; for (let j = -w; j <= w; j++) sum += y[(i + j + n) % n]; return sum / (2 * w + 1); });
  return y;
}
/** Surface height of a road's plane at a point, and the distance from its centre line. */
export function surfaceAt(fs: Frame[], x: number, z: number) {
  let b = Infinity, f = fs[0]; for (const q of fs) { const d = (q.p.x - x) ** 2 + (q.p.z - z) ** 2; if (d < b) { b = d; f = q; } }
  const dx = x - f.p.x, dz = z - f.p.z; return { y: f.p.y - (dx * f.u.x + dz * f.u.z) / f.u.y, d: Math.abs(dx * f.r.x + dz * f.r.z) / Math.hypot(f.r.x, f.r.z), far: Math.sqrt(b), f };
}
interface Join { to: Frame[]; x: number; z: number; r: number; /** Metres from the other road's middle over which the two part. */ part?: [number, number] }

function toFrames(p2: P2[], closed: boolean, hw: number, kind: Kind, ys: number[], joins: Join[] = [], tweak?: (p: P2, f: Frame) => void): Frame[] {
  const lean: ({ u: Vector3; k: number } | null)[] = p2.map(() => null);
  const fs = p2.map((p, i) => {
    let y = ys[i];
    // Side roads lie on the road they leave, join or cross, and ease to their own grade beside it.
    for (const j of joins) if (Math.hypot(p.x - j.x, p.z - j.z) < j.r) { const q = surfaceAt(j.to, p.x, p.z); if (q.far < 60) { const k = smooth(...(j.part ?? [13, 54]), q.far); y = lerp(q.y + 0.05, y, k); p.bank *= smooth(13, 40, q.far); lean[i] = { u: q.f.u, k: smooth(12, 24, q.far) }; } }
    const f: Frame = { p: new Vector3(p.x, y, p.z), t: new Vector3(p.hx, 0, p.hz), u: UP.clone(), r: new Vector3(), hw, ground: y, kind, gap: false, s: 0 };
    tweak?.(p, f);
    f.p.y += Math.abs(Math.sin(p.bank)) * f.hw; // pivot on the inner edge
    return f;
  });
  const n = fs.length;
  fs.forEach((f, i) => {
    const a = fs[closed ? (i + n - 1) % n : Math.max(0, i - 1)].p, b = fs[closed ? (i + 1) % n : Math.min(n - 1, i + 1)].p;
    f.t.subVectors(b, a).normalize(); f.r.crossVectors(f.t, UP).normalize(); f.u.crossVectors(f.r, f.t).normalize();
    const c = Math.cos(p2[i].bank), s = Math.sin(p2[i].bank);
    f.u.multiplyScalar(c).addScaledVector(f.r, s).normalize(); const l = lean[i]; if (l) f.u.lerp(l.u, 1 - l.k).addScaledVector(f.t, -f.u.dot(f.t)).normalize(); f.r.crossVectors(f.t, f.u).normalize();
  });
  return fs;
}

// ------------------------------------------------------------------ places
/** One sea level everywhere: river, harbour and open water. The reservoir sits high behind the dam. */
export const SEA = -6, LAKE = { x: 285, z: -836, hx: 150, hz: 188, y: 29 };
export const DAM = { x0: 128, x1: 432, z: -640, y: 34 };
export const RIVER = [[280, -600], [280, -430], [378, -210], [368, 30], [470, 250], [536, 470], [552, 600], [560, 720]];
export const PIT = { x: -465, z: -850 };
/** Jumps: centre on a straight running along x, half gap, length of the approach, final slope. */
export const JUMPS = { bridge: { x: 552, z: 600, half: 5, run: 52, slope: 0.14 }, quarry: { x: -440, z: -930, half: 7, run: 44, slope: 0.13 } };
export type Jump = (typeof JUMPS)[keyof typeof JUMPS];
export const LOOPS = [{ x: 165, z: 600, rBottom: 20, rTop: 6, shift: 11.2 }, { x: 92, z: 588.8, rBottom: 20, rTop: 6, shift: 11.2 }];
const LOOP_HW = 5;

const jump = (J: Jump) => (p: P2, f: Frame) => {
  if (Math.abs(p.z - J.z) > 1) return; const a = Math.abs(p.x - J.x), d = J.run + J.half - a; if (d <= 0) return;
  f.p.y += d < 20 ? (J.slope * d * d) / 40 : J.slope * (d - 10); f.kind = 'ramp'; f.gap = a < J.half;
};
/** Jumps of the mesa road, which steps down at each one. Centre, heading, half gap, approach and its final slope,
 *  how far the road steps down there, how much higher than that the far edge stands, and the length of the landing hill: level at its lip, steepest in the middle, so a longer flight still lands softly. */
export interface Kick { slot: number; name: string; /** Take-off speeds, kph: slower falls short, faster blows up. */ min: number; max: number; /** Fastest for a car that stands hard landings. */ hard?: number; alt?: boolean; x: number; z: number; hx: number; hz: number; half: number; run: number; slope: number; drop: number; crest: number; hill: number; /** Painted targets: metres past the take-off edge, metres right of the middle, radius, points at the centre. */ targets?: Target[]; /** A loop instead of a jump: the speed asked for at its top, kph. */ top?: number }
export interface Target { d: number; lane: number; r: number; pts: number; /** Speeds at the edge that come down inside it, kph. */ kph: [number, number] }
export const MESA: Kick[] = [
  { slot: 0, name: 'RIM', min: 78, max: 126, hard: 146, x: -1090, z: -1180, hx: -1, hz: 0, half: 7, run: 40, slope: 0.13, drop: 4, crest: 4, hill: 50 },
  { slot: 1, name: 'STEP ONE', min: 83, max: 125, hard: 132, x: -1250, z: -950, hx: 0, hz: 1, half: 7, run: 38, slope: 0.12, drop: 9, crest: 9, hill: 58 },
  { slot: 2, name: 'STEP TWO', min: 89, max: 111, hard: 116, x: -1250, z: -800, hx: 0, hz: 1, half: 7, run: 38, slope: 0.1, drop: 9, crest: 9, hill: 42 },
  { slot: 3, name: 'ELBOW', min: 62, max: 117, hard: 141, x: -1130, z: -560, hx: 1, hz: 0, half: 5, run: 30, slope: 0.14, drop: 2, crest: 2, hill: 36 },
  { slot: 4, name: 'CLIFF', min: 104, max: 117, hard: 122, x: -1010, z: -350, hx: 0, hz: 1, half: 10, run: 40, slope: 0.1, drop: 16, crest: 16, hill: 56 },
  { slot: 5, name: 'BIG GAP', min: 116, max: 132, hard: 143, x: -1262, z: 40, hx: 0, hz: 1, half: 20, run: 45, slope: 0.14, drop: 14, crest: 12, hill: 60 },
  { slot: 5, name: 'SMALL GAP', min: 82, max: 126, hard: 142, alt: true, x: -1212, z: 10, hx: 0, hz: 1, half: 6, run: 30, slope: 0.09, drop: 14, crest: 13, hill: 74 },
  { slot: 6, name: 'CANYON', min: 106, max: 131, hard: 141, x: -1262, z: 340, hx: 0, hz: 1, half: 18, run: 50, slope: 0.13, drop: 24, crest: 22, hill: 84 },
];
/** Where the waterworks begin and end. */
export const WORKS = { from: { x: 930, z: -680, y: 35.2 }, to: { x: 600, z: -1045, y: 42 } };
/** Start line of the run, on the climb. */
export const MESA_START = [-905, -1085] as const;
/** Jumps of the pier: no gap to clear, a drop onto the deck below, and targets painted on it. All take off alike, so that how far a speed carries can be learnt once and used at every jump. */
const drop = (slot: number, name: string, x: number, z: number, hx: number, hz: number, hill: number, targets: Target[]): Kick => ({ slot, name, min: targets[0].kph[0], max: targets[targets.length - 1].kph[1], x, z, hx, hz, half: 2, run: 36, slope: 0.12, drop: 3, crest: 3, hill, targets });
export const PIER: Kick[] = [
  drop(0, 'GANGWAY', 942, 705, 0, 1, 50, [{ d: 26, lane: 0, r: 12, pts: 100, kph: [64, 107] }]),
  drop(1, 'PORT SIDE', 820, 870, -1, 0, 50, [{ d: 22, lane: -4, r: 11, pts: 100, kph: [58, 98] }]),
  drop(2, 'SHORT ROPE', 680, 870, -1, 0, 44, [{ d: 14, lane: 3.5, r: 9, pts: 100, kph: [30, 79] }]),
  drop(3, 'LONG HAUL', 550, 870, -1, 0, 60, [{ d: 42, lane: 0, r: 11, pts: 100, kph: [101, 135] }]),
  drop(4, 'TIGHT TURN', 585, 782, 1, 0, 46, [{ d: 22, lane: 4, r: 10, pts: 100, kph: [61, 96] }]),
  drop(5, 'LAST CALL', 720, 782, 1, 0, 62, [{ d: 17, lane: -4, r: 9, pts: 100, kph: [30, 91] }, { d: 42, lane: 4, r: 7, pts: 200, kph: [107, 127] }]),
];
/** LOOP THE LOOP: the speeds asked for at the four tops, out and back. Next to each other they are far apart, so that every loop needs another foot. */
const TOPS = [['WARM UP', 60], ['FULL SWING', 100], ['TIPTOE', 48], ['HOMEWARD', 80]] as const;
const along = (k: Kick, p: { x: number; z: number }) => (p.x - k.x) * k.hx + (p.z - k.z) * k.hz, beside = (k: Kick, p: { x: number; z: number }) => Math.abs((p.x - k.x) * k.hz - (p.z - k.z) * k.hx);
const kick = (ks: Kick[]) => (p: P2, f: Frame) => {
  f.ground = f.p.y - 0.3;
  for (const k of ks) {
    if (beside(k, p) > 3) continue; if (k.targets) f.hw = Math.max(f.hw, lerp(6, 9, smooth(-k.run - 20, -k.run, along(k, p)) * (1 - smooth(k.hill, k.hill + 24, along(k, p))))); const a = along(k, p), d = k.run + k.half + a, e = a - k.half;
    if (a <= -k.half && d > 0) { f.p.y += d < 20 ? (k.slope * d * d) / 40 : k.slope * (d - 10); f.kind = 'ramp'; }
    else if (e >= 0 && e < k.hill) { f.p.y += k.crest * (1 - smooth(0, k.hill, e)); if (e < 34) f.kind = 'ramp'; else f.ground = f.p.y; }
    else if (Math.abs(a) < k.half) { f.kind = 'ramp'; f.gap = true; f.ground -= 9; }
  }
};
/** Teardrop: gentle at the bottom, tight at the top, so entry load stays survivable. Runs west. */
function loopFrames(L: (typeof LOOPS)[number], y0: number): Frame[] {
  const N = 72, fs: Frame[] = []; let x = 0, y = 0;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    fs.push({ p: new Vector3(L.x - x, y0 + y, L.z - L.shift * smooth(0, 1, i / N)), t: new Vector3(), u: new Vector3(Math.sin(a), Math.cos(a), 0), r: new Vector3(), hw: LOOP_HW, ground: y0, kind: 'loop', gap: false, s: 0 });
    const m = ((i + 0.5) / N) * Math.PI * 2, R = lerp(L.rTop, L.rBottom, (1 + Math.cos(m)) / 2), ds = (R * Math.PI * 2) / N;
    x += Math.cos(m) * ds; y += Math.sin(m) * ds;
  }
  fs.forEach((f, i) => { f.t.subVectors(fs[Math.min(N, i + 1)].p, fs[Math.max(0, i - 1)].p).normalize(); f.r.crossVectors(f.t, f.u).normalize(); f.u.crossVectors(f.r, f.t).normalize(); });
  return fs;
}

// ------------------------------------------------------------------ the network
export const COURSES = ['harvest', 'quarry', 'harbor', 'tour'] as const;
export type CourseName = (typeof COURSES)[number];
export interface Turn { s: number; way: 'left' | 'right' | 'ahead' }
export interface Fork { f: Frame; ahead: string; right: string; left?: string }
/** Edges of a gap as built, and which way it is jumped. */
export interface Leapt extends Kick { lip: Vector3; far: Vector3; t: Vector3; /** A loop: where it begins and ends on the line, which passes it twice. */ at?: [number, number] }
/** The mesa run: from the climb to the last landing, with and without the short gap, and its jumps. */
export interface Mesa { line: Frame[]; easy: Frame[]; jumps: Leapt[] }
export interface Course { mesa: Mesa; /** The road of the final race: over the dam, down the gorge, across the fields. */ final: Frame[]; /** The road of the race over the pine pass: from the fairground up and down to the farms. */ pines: Frame[]; /** Out over the harbour and back. */ pier: Mesa; /** Through the twin loops and back through them; from `fold` on, the line is the way back. */ loops: Mesa & { fold: number }; roads: Road[]; main: Frame[]; routes: Record<CourseName, Frame[]>; turns: Record<CourseName, Turn[]>; forks: Fork[]; /** Signs of the mesa road; the four courses take no notice of them. */ side: Fork[] }

export function buildCourse(): Course {
  const road = (cs: Corner[], o: { closed?: boolean; hw?: number; kind?: Kind; joins?: Join[]; tweak?: (p: P2, f: Frame) => void; steps?: Kick[] } = {}) => {
    const ctl: { i: number; y: number }[] = [], p = fillet(cs, !!o.closed, ctl), ys = profile(p, ctl, !!o.closed);
    for (const k of o.steps ?? []) { let i = p.findIndex((q) => beside(k, q) < 1 && Math.abs(along(k, q)) < k.half + 3 && along(k, q) >= k.half - 3); while (i-- > 0) ys[i] += k.drop; } // everything before a step stands higher
    return toFrames(p, !!o.closed, o.hw ?? 6, o.kind ?? 'road', ys, o.joins, o.tweak);
  };
  const hump = (p: P2, x: number, z: number, h: number, w: number) => h * Math.exp(-((p.x - x) ** 2 + (p.z - z) ** 2) / (2 * w * w));

  // County road: a clockwise ring through every region, open to traffic.
  const main = road([
    { x: -860, z: 330, r: 110, bank: 6 * deg, y: 14 }, { x: -800, z: -500, r: 150, bank: 9 * deg, y: 22 }, { x: -140, z: -500, r: 200, bank: 4 * deg, y: 26 },
    { x: 30, z: -640, r: 140, bank: 3 * deg, y: 34 }, { x: 640, z: -640, r: 160, bank: 9 * deg, y: 34 }, { x: 760, z: -380, r: 180, bank: 5 * deg, y: 22 },
    { x: 940, z: -200, r: 150, bank: 6 * deg, y: 6 }, { x: 940, z: 330, r: 95, bank: 5 * deg, y: 2.5 }, { x: 560, z: 330, r: 900, y: 15 }, { x: 300, z: 330, r: 900, y: 13 },
    { x: 110, z: 330, r: 210, bank: 5 * deg, y: 4 }, { x: -60, z: 520, r: 180, bank: 4 * deg, y: 7 }, { x: -330, z: 560, r: 200, bank: 7 * deg, y: 14 },
    { x: -560, z: 820, r: 110, bank: 10 * deg, y: 32 }, { x: -760, z: 640, r: 100, bank: 9 * deg, y: 44 }, { x: -1000, z: 760, r: 90, bank: 10 * deg, y: 40 }, { x: -1010, z: 480, r: 120, bank: 7 * deg, y: 26 },
  ], { closed: true, tweak: (p, f) => {
    if ((p.z < -630 && p.x > DAM.x0 && p.x < DAM.x1) || (Math.abs(p.z - 330) < 3 && p.x > 235 && p.x < 760)) f.kind = 'deck';
    f.p.y += hump(p, -420, -500, 2.8, 24); if (f.kind === 'road') f.ground = f.p.y;
  } });

  // Harbour road: dockside, the lift bridge at the river mouth, then the fairground's twin loops.
  const Y = 2.5, narrow = (p: P2, f: Frame, x: number) => { f.hw = lerp(LOOP_HW, 6, smooth(0, 45, Math.abs(p.x - x))); }, [L1, L2] = LOOPS;
  const l1 = loopFrames(L1, Y), e1 = l1[72].p, l2 = loopFrames(L2, Y), e2 = l2[72].p;
  const h1 = road([{ x: 940, z: 100, y: Y }, { x: 940, z: 600, r: 80, bank: 8 * deg, y: Y }, { x: L1.x, z: 600, y: Y }], { joins: [{ to: main, x: 940, z: 180, r: 200 }], tweak: (p, f) => { jump(JUMPS.bridge)(p, f); if (p.x < 260) narrow(p, f, L1.x); } });
  const h2 = road([{ x: e1.x, z: e1.z, y: Y }, { x: L2.x, z: L2.z, y: Y }], { hw: LOOP_HW });
  const h3 = road([{ x: e2.x, z: e2.z, y: Y }, { x: -20, z: e2.z, r: 130, y: 3.5 }, { x: -132, z: 530.7, r: 150, y: 8 }, { x: -245, z: 547.4, y: 12 }], { joins: [{ to: main, x: -190, z: 540, r: 240 }], tweak: (p, f) => narrow(p, f, e2.x) });
  const harbor = [...h1, ...l1.slice(1), ...h2.slice(1), ...l2.slice(1), ...h3.slice(1)];

  // Quarry road: along the rim, one long terrace down, the leap on the pit floor, out under its own viaduct and up to the dam.
  const quarry = road([
    { x: -819.8, z: -225, y: 18 }, { x: -778, z: -1060, r: 120, bank: 7 * deg, y: 44 }, { x: -230, z: -1060, r: 120, bank: 7 * deg, y: 40 }, { x: -230, z: -640, r: 90, bank: 9 * deg, y: 28 },
    { x: -690, z: -640, r: 85, bank: 11 * deg, y: 16 }, { x: -690, z: -930, r: 85, bank: 11 * deg, y: 6 }, { x: -560, z: -930, r: 900, y: 5 }, { x: -330, z: -930, r: 400, y: 5 }, { x: -140, z: -880, r: 110, bank: 5 * deg, y: 9 },
    { x: -45, z: -640, r: 100, bank: 5 * deg, y: 31 }, { x: 124, z: -640, y: 34 },
  ], { joins: [{ to: main, x: -812, z: -300, r: 190 }, { to: main, x: 90, z: -640, r: 200 }], tweak: (p, f) => { jump(JUMPS.quarry)(p, f); if (Math.abs(p.x + 230) < 2 && p.z > -975 && p.z < -825) f.kind = 'deck'; } });

  // Gorge road: drops off the dam's shoulder, follows the river, crosses it low and runs home through the north fields.
  const gorge = road([
    { x: 436, z: -640, y: 34 }, { x: 520, z: -640, r: 55, bank: 4 * deg, y: 33 }, { x: 500, z: -470, r: 90, bank: 6 * deg, y: 23 }, { x: 420, z: -360, r: 80, bank: 6 * deg, y: 15 }, { x: 490, z: -190, r: 100, bank: 6 * deg, y: 7 },
    { x: 470, z: -60, r: 62, bank: 8 * deg, y: 4 }, { x: 60, z: -60, r: 260, y: 4 }, { x: -240, z: -150, r: 170, bank: 5 * deg, y: 9 }, { x: -560, z: -30, r: 220, bank: 4 * deg, y: 8 }, { x: -833.3, z: -40, r: 80, bank: 4 * deg, y: 14 }, { x: -820.5, z: -216, y: 18 },
  ], { joins: [{ to: main, x: 470, z: -640, r: 110 }, { to: main, x: -826, z: -130, r: 160 }], tweak: (p, f) => { if (p.z > -64 && p.x > 338 && p.x < 402) f.kind = 'deck'; f.p.y += hump(p, -90, -105, 2.4, 18); if (f.kind === 'road') f.ground = f.p.y; } });

  // Farm road: crests, a barn you drive through, then under the county road to the fairground.
  const farm = road([
    { x: -855, z: 260, y: 15 }, { x: -840, z: 55, r: 85, bank: 5 * deg, y: 12 }, { x: -470, z: 60, r: 180, bank: 5 * deg, y: 6 }, { x: -270, z: 190, r: 120, bank: 7 * deg, y: 9 }, { x: -30, z: 90, r: 150, bank: 6 * deg, y: 4 }, { x: 315, z: 120, r: 90, bank: 8 * deg, y: 2.5 },
    { x: 315, z: 600, r: 70, bank: 6 * deg, y: Y }, { x: 215, z: 600, y: Y },
  ], { joins: [{ to: main, x: -848, z: 170, r: 150 }, { to: h1, x: 240, z: 600, r: 100 }], tweak: (p, f) => { f.p.y += hump(p, -590, 58, 2.6, 17) + hump(p, -150, 140, 2.8, 17) + hump(p, 120, 103, 2.4, 17); f.ground = f.p.y; } });

  // River road: from the quay up the west bank, across the gorge road, to a hairpin below the dam.
  const river = road([
    { x: 470, z: 600, y: Y }, { x: 405, z: 600, r: 58, bank: 5 * deg, y: Y }, { x: 405, z: 300, r: 160, bank: 4 * deg, y: 2 }, { x: 300, z: 60, r: 170, bank: 4 * deg, y: 3 }, { x: 305, z: -180, r: 160, bank: 4 * deg, y: 6 }, { x: 205, z: -400, r: 110, bank: 6 * deg, y: 15 },
    { x: -94, z: -537.9, r: 52, bank: 6 * deg, y: 28 }, { x: -12, z: -605.4, y: 32 },
  ], { joins: [{ to: h1, x: 440, z: 600, r: 80 }, { to: gorge, x: 303, z: -60, r: 90 }, { to: main, x: -50, z: -574, r: 90 }] });

  const lane = road([{ x: 232, z: -60, y: 4 }, { x: 165, z: -60, r: 50, y: 4 }, { x: 150, z: -230, r: 70, y: 10 }, { x: -70, z: -330, y: 14 }], { hw: 4, kind: 'dirt', joins: [{ to: gorge, x: 200, z: -60, r: 90 }] });

  // Mesa road: leaves the county road, climbs to the rim, then steps down over seven leaps. One of them can be taken by a shorter gap on the left.
  const big = MESA.filter((k) => !k.alt), small = MESA.filter((k) => k.alt);
  const mesa = road([
    { x: -836, z: 20, y: -34 }, { x: -905, z: -120, r: 70, y: -22 }, { x: -905, z: -960, r: 900, y: 34 }, { x: -905, z: -1180, r: 70, bank: 8 * deg, y: 37 }, { x: -1250, z: -1180, r: 70, bank: 9 * deg, y: 36 }, { x: -1250, z: -560, r: 60, bank: 9 * deg, y: 34 },
    { x: -1010, z: -560, r: 50, bank: 9 * deg, y: 33 }, { x: -1010, z: -130, r: 55, bank: 9 * deg, y: 32 }, { x: -1262, z: -130, r: 45, bank: 8 * deg, y: 32 }, { x: -1262, z: 640, r: 80, bank: 8 * deg, y: 31 }, { x: -1040, z: 640, r: 60, y: 33 }, { x: -1006, z: 585, y: 35 },
  ], { joins: [{ to: main, x: -836, z: 20, r: 110 }, { to: main, x: -1006, z: 585, r: 80 }], steps: big, tweak: kick(big) });
  const at = (fs: Frame[], x: number, z: number) => fs.reduce((a, b) => (Math.hypot(b.p.x - x, b.p.z - z) < Math.hypot(a.p.x - x, a.p.z - z) ? b : a));
  const bypass = road([{ x: -1130, z: -130, y: 56 }, { x: -1212, z: -130, r: 45, bank: 7 * deg, y: 56 }, { x: -1212, z: 95, r: 160, y: 56 }, { x: -1262, z: 185, r: 160, y: 56 }, { x: -1262, z: 225, y: 56 }], { joins: [{ to: mesa, x: -1130, z: -130, r: 100 }, { to: mesa, x: -1262, z: 225, r: 100 }], steps: small, tweak: kick(small) });

  // The pier: straight on where the harbour road bends, out over the water, back along a lower deck. Heights are given as after the last drop.
  const deck = kick(PIER), lvl = (y: number, left: number) => y - 3 * left;
  const pier = road([
    { x: 942, z: 490, y: lvl(3.2, 6) }, { x: 942, z: 630, r: 900, y: lvl(4, 6) }, { x: 942, z: 690, r: 900, y: lvl(5.2, 6) }, { x: 942, z: 765, r: 900, y: lvl(2.4, 5) }, { x: 942, z: 870, r: 50, bank: 4 * deg, y: lvl(8.5, 5) }, { x: 850, z: 870, r: 900, y: lvl(12, 5) },
    { x: 490, z: 870, r: 900, y: lvl(3, 2) }, { x: 446, z: 870, r: 43, bank: 7 * deg, y: lvl(5, 2) }, { x: 446, z: 782, r: 43, bank: 7 * deg, y: lvl(7, 2) }, { x: 530, z: 782, r: 900, y: lvl(9, 2) },
    { x: 800, z: 782, r: 900, y: 3 }, { x: 905, z: 782, r: 45, bank: 4 * deg, y: 3 }, { x: 905, z: 650, r: 900, y: 3.6 }, { x: 905, z: 597, y: 3 },
  ], { joins: [{ to: h1, x: 942, z: 500, r: 110, part: [11, 28] }, { to: h1, x: 905, z: 597, r: 60, part: [11, 28] }], steps: PIER, tweak: (p, f) => { deck(p, f); if (p.z > 662) f.kind = 'deck'; else { f.kind = 'road'; f.ground = f.p.y; } } });
  // The waterworks (pipe.ts) stand between these two: up from the county road to the mouth of the pipe, and from the end of the corkscrew back to it by the dam.
  const works = road([{ x: 800, z: -338, y: 20 }, { x: 862, z: -402, r: 60, bank: 4 * deg, y: 23 }, { x: 930, z: -510, r: 110, bank: 4 * deg, y: 29 }, { ...WORKS.from }], { joins: [{ to: main, x: 800, z: -338, r: 110 }] });
  const weir = road([{ ...WORKS.to }, { x: 600, z: -1114, r: 28, bank: 5 * deg, y: 42 }, { x: 657, z: -1114, r: 28, bank: 5 * deg, y: 42 }, { x: 657, z: -640, r: 130, y: 36 }, { x: 692, z: -526, y: 29 }], { joins: [{ to: main, x: 692, z: -526, r: 130 }] });
  const roads: Road[] = [{ name: 'main', frames: main, closed: true }, ...([['harbor', harbor], ['quarry', quarry], ['gorge', gorge], ['farm', farm], ['river', river], ['lane', lane], ['mesa', mesa], ['bypass', bypass], ['pier', pier], ['works', works], ['weir', weir]] as const).map(([name, frames]) => ({ name, frames, closed: false }))];

  // ---- courses are walks over the network
  const near = (fs: Frame[], x: number, z: number) => fs.reduce((b, f, i) => { const d = (f.p.x - x) ** 2 + (f.p.z - z) ** 2; return d < b.d ? { d, i } : b; }, { d: Infinity, i: 0 }).i;
  const S = (fs: Frame[]) => [fs[0].p.x, fs[0].p.z] as const, E = (fs: Frame[]) => [fs[fs.length - 1].p.x, fs[fs.length - 1].p.z] as const;
  type Leg = [Frame[], readonly [number, number], readonly [number, number]];
  const routes = {} as Course['routes'], turns = {} as Course['turns'];
  const walk = (name: CourseName, start: [number, number], legs: Leg[]) => {
    let out: Frame[] = []; const marks: { f: Frame; way: Turn['way'] }[] = [];
    for (const [n, [fs, a, b]] of legs.entries()) {
      const i = near(fs, ...a), j = near(fs, ...b), part = j > i ? fs.slice(i, j) : [...fs.slice(i), ...fs.slice(0, j)];
      if (fs !== main) {
        // Roads run side by side before they part, so the arrow belongs where they do part, and its way is the bend up to there.
        // Where the old road simply ends in the new one, it is the bend at the end of the old.
        const [was, , end] = legs[(n + legs.length - 1) % legs.length], off = (f: Frame) => Math.sqrt(was.reduce((b, q) => Math.min(b, q.p.distanceToSquared(f.p)), Infinity)), ends = was !== main && near(was, ...end) >= was.length - 2;
        const f0 = ends ? was[was.length - 30] : part[0], f1 = ends ? part[0] : part.find((f) => off(f) > 30)!, w = Math.atan2(f0.t.x * f1.t.z - f0.t.z * f1.t.x, f0.t.dot(f1.t)); marks.push({ f: ends ? part[0] : part.find((f) => off(f) > 6)!, way: w > 0.4 ? 'right' : w < -0.4 ? 'left' : 'ahead' });
      }
      out.push(...part);
    }
    const s0 = near(out, ...start); out = [...out.slice(s0), ...out.slice(0, s0)]; let s = 0; const at = new Map<Frame, number>();
    routes[name] = [...out, out[0]].map((f, i, A) => { if (i) s += f.p.distanceTo(A[i - 1].p); if (!at.has(f)) at.set(f, s); return { ...f, s }; });
    turns[name] = marks.map((m) => ({ s: at.get(m.f)!, way: m.way })).sort((a, b) => a.s - b.s);
  };
  walk('harvest', [-640, 57], [[farm, S(farm), E(farm)], [harbor, E(farm), E(harbor)], [main, E(harbor), S(farm)]]);
  walk('quarry', [190, -60], [[quarry, S(quarry), E(quarry)], [main, E(quarry), S(gorge)], [gorge, S(gorge), E(gorge)], [main, E(gorge), S(quarry)]]);
  walk('harbor', [940, -40], [[harbor, S(harbor), S(river)], [river, S(river), E(river)], [main, E(river), S(harbor)]]);
  walk('tour', [230, -640], [[harbor, S(harbor), E(harbor)], [main, E(harbor), S(quarry)], [quarry, S(quarry), E(quarry)], [main, E(quarry), S(harbor)]]);

  const measured = (fs: Frame[]) => { let s = 0; return fs.map((f, i) => { if (i) s += f.p.distanceTo(fs[i - 1].p); return { ...f, s }; }); };
  const from = mesa.indexOf(at(mesa, ...MESA_START)), leave = mesa.indexOf(at(mesa, bypass[0].p.x, bypass[0].p.z)), back = mesa.indexOf(at(mesa, bypass.at(-1)!.p.x, bypass.at(-1)!.p.z));
  const edges = (fs: Frame[], k: Kick): Leapt => { const on = (f: Frame) => f.gap && beside(k, f.p) < 1 && Math.abs(along(k, f.p)) < k.half; const a = fs.findIndex(on), b = fs.findLastIndex(on); return { ...k, lip: fs[a - 1].p, far: fs[b + 1].p, t: new Vector3(k.hx, 0, k.hz) }; };
  const out = measured(pier.slice(pier.indexOf(at(pier, 942, 588)), pier.indexOf(at(pier, 905, 700))));
  const run: Mesa = { line: measured(mesa.slice(from)), easy: measured([...mesa.slice(from, leave), ...bypass, ...mesa.slice(back + 1)]), jumps: MESA.map((k) => edges(k.alt ? bypass : mesa, k)) };

  // Out through the loops to the place where the car turns round on the spot, and the same way home.
  const o0 = harbor.indexOf(at(harbor, 300, 600)), o1 = harbor.indexOf(at(harbor, -30, e2.z)), out2 = harbor.slice(o0, o1), homeward = harbor.slice(o0, o1 + 1).reverse().map((f) => ({ ...f, t: f.t.clone().negate(), r: f.r.clone().negate() }));
  const twice = measured([...out2, ...homeward]), spans: [number, number][] = []; twice.forEach((f, i) => { if (f.kind !== 'loop') return; const l = spans.at(-1); if (l && l[1] === i - 1) l[1] = i; else spans.push([i, i]); });
  const loops: Course['loops'] = { fold: out2.length, line: twice, easy: twice, jumps: TOPS.map(([name, top], slot) => { const [a, b] = spans[slot], f = twice[a]; return { slot, name, top, min: 40, max: 240, x: f.p.x, z: f.p.z, hx: f.t.x, hz: f.t.z, half: 0, run: 0, slope: 0, drop: 0, crest: 0, hill: 0, targets: [{ d: 0, lane: 0, r: 0, pts: 100, kph: [top - 6, top + 6] }], lip: f.p, far: twice[b].p, t: f.t, at: [a, b] }; }) };

  const Q = routes.quarry, final = measured([...Q.slice(near(Q, DAM.x0 + 4, DAM.z)), ...Q.slice(1, near(Q, -806, -212))]);

  const H = routes.harvest, pines = measured(H.slice(near(H, -190, 540)));
  const fork = (fs: Frame[], x: number, z: number, ahead: string, right: string): Fork => ({ f: fs[near(fs, x, z)], ahead, right });
  const sign = (f: Frame, ahead: string, left: string): Fork => ({ f, ahead, right: '', left });
  return { side: [sign(at(main, -844, 78), 'QUARRY', 'STUNTS'), sign(at(mesa, -1098, -130), 'BIG GAP', 'SMALL'), { f: h1[near(h1, 940, 478)], ahead: 'STUNTS', right: 'BRIDGE' }, sign(at(main, 757, -392), 'CITY', 'PIPE')], mesa: run, pier: { line: out, easy: out, jumps: PIER.map((k) => edges(pier, k)) }, loops, final, pines, roads, main, routes, turns, forks: [fork(main, -855.5, 268, 'QUARRY', 'FARMS'), fork(main, -819, -240, 'PIT', 'DAM'), fork(main, 444, -640, 'CITY', 'GORGE'), fork(main, 940, 130, 'DOCKS', 'BRIDGE'), fork(harbor, 474, 600, 'FAIR', 'RIVER')] };
}

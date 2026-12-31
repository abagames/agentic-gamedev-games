/** FRESH FISH, an extra: crates of fish stacked in the car, from the docks to the farms. How the stack sways and when a crate falls. DOM-free. */
import { CubicBezierCurve3, Vector3 } from 'three';
import { clamp } from './math.ts';
import type { Course, Frame } from './track.ts';
import type { Vehicle } from './vehicle.ts';

export const FISH = { crates: 12, time: 105, medals: [6, 9, 12] as const, /** Free swing, rad/s, and how fast it dies away. */ swing: 5.2, damp: 0.42, /** Lean a full stack bears, in g, and what each crate gone adds. */ bears: 0.66, lower: 0.028, /** g x seconds beyond it that throw one crate. */ slip: 0.05, /** The seat back holds the stack when the car pulls away: share of that push it feels. */ seat: 0.6, /** Hardest landing without loss, m/s of fall stopped, and the loss per m/s beyond. */ land: 5, loss: 0.7 };

/** The stack: a lean to the side and one lengthways, pushed by what the car does. */
export class Stack {
  n = FISH.crates; side = 0; long = 0; private vs = 0; private vl = 0; private over = 0; private was = new Vector3(); private set = false; private air = 0; private fall = 0; private down = -1; /** Of the last landing, m/s. */ thud = 0;
  /** After the car was put somewhere else. */
  settle() { this.set = false; this.side = this.long = this.vs = this.vl = this.over = this.air = 0; this.down = -1; }
  /** Lean as a share of what the stack bears; from 1 on crates go. */
  get strain() { return Math.hypot(this.side, this.long) / this.bears; }
  get bears() { return FISH.bears + (FISH.crates - this.n) * FISH.lower; }
  /** Crates lost in this step. */
  update(car: Vehicle, dt: number): number {
    if (!this.set) { this.was.copy(car.vel); this.set = true; }
    a.subVectors(car.vel, this.was); this.was.copy(car.vel); let lost = 0;
    // a landing: the fall taken out of the car within a moment of touching down
    if (!car.grounded) { this.air += dt; this.fall = car.vel.y; } else { if (this.air > 0.25) this.down = 0; this.air = 0; }
    if (this.down >= 0 && (this.down += dt) > 0.15) { this.down = -1; this.thud = car.vel.y - this.fall; if (this.thud > FISH.land) lost += Math.ceil((this.thud - FISH.land) * FISH.loss); }
    a.multiplyScalar(1 / (dt * 9.81)); a.clampLength(0, 3); const fx = car.fwd.x, fz = car.fwd.z, m = Math.hypot(fx, fz) || 1, s = (a.x * -fz + a.z * fx) / m, l0 = (a.x * fx + a.z * fz) / m, l = l0 > 0 ? l0 * FISH.seat : l0, w = FISH.swing;
    this.vs += ((-s - this.side) * w * w - this.vs * 2 * FISH.damp * w) * dt; this.side += this.vs * dt; this.vl += ((-l - this.long) * w * w - this.vl * 2 * FISH.damp * w) * dt; this.long += this.vl * dt;
    const x = Math.hypot(this.side, this.long) - this.bears; this.over = x > 0 ? this.over + x * dt : Math.max(0, this.over - dt * 0.1); if (this.over > FISH.slip) { this.over = 0; lost++; }
    lost = clamp(lost, 0, this.n); this.n -= lost; return lost;
  }
}
const a = new Vector3();

const near = (F: Frame[], x: number, z: number) => F.reduce((b, f, i) => { const d = (f.p.x - x) ** 2 + (f.p.z - z) ** 2; return d < b.d ? { d, i } : b; }, { d: Infinity, i: 0 }).i;
const back = (F: Frame[]) => [...F].reverse().map((f) => ({ ...f, t: f.t.clone().negate(), r: f.r.clone().negate() }));
const joined = (F: Frame[]) => { let s = 0; return F.map((f, i) => ({ ...f, s: i ? (s += f.p.distanceTo(F[i - 1].p)) : 0 })); };
/** Across the grass from one road to another, leaving and joining along both. */
const link = (a: Frame, b: Frame, pull = 0.4): Frame[] => { const d = a.p.distanceTo(b.p) * pull, c = new CubicBezierCurve3(a.p, a.p.clone().addScaledVector(a.t, d), b.p.clone().addScaledVector(b.t, -d), b.p), n = Math.round(c.getLength() / 3); return Array.from({ length: n - 1 }, (_, i) => { const t = c.getTangentAt((i + 1) / n).setY(0).normalize(); return { ...a, p: c.getPointAt((i + 1) / n), t, u: new Vector3(0, 1, 0), r: new Vector3(-t.z, 0, t.x), kind: 'dirt' as const }; }); };
/** The village at the west end of the farm road, about as far one way as the other. */
export const GOAL: [number, number] = [-838, 104];
/** Where the first way leaves the harbour (or river) road for the farm road. */
export interface Cut { via?: boolean; from: [number, number]; to: [number, number] }
export const CUT: Cut = { from: [390, 600], to: [315, 470] };
/** The two ways from the docks to the farms: over the bridge jump and along the farm road, or round by the county road. */
export function ways(C: Course, cut = CUT): { coast: Frame[]; county: Frame[] } {
  const road = (n: string) => C.roads.find((r) => r.name === n)!.frames, M = C.main, H = road('harbor'), F = road('farm'), [x, z] = [940, 180], [gx, gz] = GOAL, V = road('river'), T = back(F), end = near(T, gx, gz);
  const first = cut.via ? [...H.slice(near(H, x, z), near(H, 470, 600)), ...V.slice(1, near(V, ...cut.from))] : H.slice(near(H, x, z), near(H, ...cut.from)), last = T.slice(near(T, ...cut.to), end);
  return { coast: joined([...first, ...link(first.at(-1)!, last[0]), ...last]), county: joined([...M.slice(near(M, x, z)), ...M.slice(1, near(M, -857, 275)), ...F.slice(near(F, -853, 250), near(F, gx, gz) + 1)]) };
}

export type FishEvent = 'light' | 'go' | 'fell' | 'finish';
export class Fish {
  readonly name = 'fish' as const; phase: 'grid' | 'run' | 'done' = 'grid'; t = -3; stack = new Stack(); arrived = false; /** A new best; the first medal, which wins the van. */ record = false; first = false; /** Seconds since a crate fell, and how many went then. */ since = 99; lost = 0;
  ways: { coast: Frame[]; county: Frame[] }; start: Frame; goal: Frame; private fell = 0;
  constructor(C: Course) { this.ways = ways(C); this.start = this.ways.coast[2]; this.goal = this.ways.county.at(-2)!; }
  get left() { return Math.max(0, FISH.time - Math.max(0, this.t)); }
  get count() { return this.stack.n; }
  get medal() { return this.arrived ? FISH.medals.filter((m) => this.count >= m).length : 0; }
  /** One step of the car. */
  step(car: Vehicle, dt: number) { if (this.phase === 'run') this.fell += this.stack.update(car, dt); }
  /** A wreck throws out half of what is left. */
  crashed() { if (this.phase !== 'run') return; const n = Math.ceil(this.stack.n / 2); this.stack.n -= n; this.fell += n; }
  update(dt: number, car: Vehicle, driving: boolean): FishEvent[] {
    const ev: FishEvent[] = [], was = this.t; if (this.phase === 'done') return ev; this.t += dt; this.since += dt;
    if (this.phase === 'grid') { if (this.t < 0) { if (Math.ceil(-was) !== Math.ceil(-this.t)) ev.push('light'); return ev; } this.phase = 'run'; this.t = 0; ev.push('go'); }
    if (this.fell) { this.lost = this.fell; this.fell = 0; this.since = 0; ev.push('fell'); }
    const g = this.goal; a.subVectors(car.pos, g.p); if (driving && Math.abs(a.dot(g.t)) < 5 && Math.abs(a.dot(g.r)) < 9) this.arrived = true;
    if (this.arrived || this.left <= 0 || !this.count) { this.phase = 'done'; ev.push('finish'); }
    return ev;
  }
}

/** Stunt events: one run down a road of jumps, added up leap by leap: by metres flown, by how near a painted target the car comes down, or by how near the speed asked for a loop is topped. DOM-free. */
import type { Vector3 } from 'three';
import { clamp } from './math.ts';
import type { Course, Frame, Leapt } from './track.ts';
import type { Vehicle } from './vehicle.ts';

export interface LeapSpec { title: string; road: 'mesa' | 'pier' | 'loops'; /** What one of its stunts is called. */ noun: string; /** What is added up. */ unit: 'M' | 'PTS'; seconds: number; medals: [number, number, number]; brief: [string, string] }
export const LEAPS = {
  mesa: { title: 'MESA RUN', road: 'mesa', noun: 'LEAPS', unit: 'M', seconds: 100, medals: [220, 300, 350], brief: ['ADD UP THE METRES', 'EVERY JUMP HAS ITS OWN SPEED'] },
  pier: { title: 'DOCK DROPS', road: 'pier', noun: 'LEAPS', unit: 'PTS', seconds: 85, medals: [380, 480, 570], brief: ['LAND ON THE TARGETS', 'NEARER THE MIDDLE PAYS MORE'] },
  loops: { title: 'LOOP THE LOOP', road: 'loops', noun: 'LOOPS', unit: 'PTS', seconds: 90, medals: [200, 280, 350], brief: ['MATCH THE SPEED AT THE TOP', 'THROUGH BOTH, TURN ROUND, AND BACK'] },
} as const satisfies Record<string, LeapSpec>;
export type LeapName = keyof typeof LEAPS;
/** dist: what the leap counts for, in the unit of the event; note: how far off the target it was; full: right in the middle. */
export type LeapEvent = { e: 'light' | 'go' | 'done' } | { e: 'leap'; dist: number; kph: number; slot: number; total: number; note?: string; full?: boolean } | { e: 'miss'; slot: number; note?: string };
const LIGHTS = 3;
/** This near the centre is the centre, m. */
export const BULL = 1.5;
/** Points for coming down `a` metres past the edge and `side` metres right of the middle, and what was wrong with it. */
export function points(k: Leapt, a: number, side: number) {
  let best = { pts: 0, note: '', full: false, off: Infinity };
  for (const t of k.targets ?? []) {
    const da = a - t.d, ds = side - t.lane, off = Math.hypot(da, ds), pts = off >= t.r ? 0 : off <= BULL ? t.pts : Math.round(t.pts * (1 - (off - BULL) / (t.r - BULL)));
    if (pts > best.pts || (pts === best.pts && off < best.off)) best = { pts, off, full: off <= BULL, note: off <= BULL ? 'DEAD CENTRE!' : Math.abs(da) >= Math.abs(ds) ? `${Math.abs(da).toFixed(1)}M ${da > 0 ? 'LONG' : 'SHORT'}` : `${Math.abs(ds).toFixed(1)}M ${ds > 0 ? 'RIGHT' : 'LEFT'}` };
  }
  return best;
}

/** Points for going over the top of a loop at a speed. */
export function overTop(asked: number, kph: number) {
  const d = kph - asked, off = Math.abs(d), full = off <= 2; return { pts: full ? 100 : Math.max(0, Math.round(100 * (1 - (off - 2) / 13))), full, note: full ? 'SPOT ON!' : `${Math.round(off)} TOO ${d > 0 ? 'FAST' : 'SLOW'}` };
}

export class Leap {
  spec: LeapSpec; name: LeapName; jumps: Leapt[]; line: Frame[]; phase: 'grid' | 'run' | 'done' = 'grid'; t = -LIGHTS; left: number;
  /** What each jump counted: null still ahead, 0 fell short, wrecked, missed or drove round. */
  marks: (number | null)[]; last: { dist: number; kph: number; slot: number } | null = null; /** The last landing: metres past the edge and right of the middle. */ spot: { a: number; side: number } | null = null;
  record = false;
  private air: { k: Leapt; kph: number; /** Thrusters fired on the way. */ jets: boolean } | null = null; private held: { k: Leapt; t: number; dist: number; side: number; kph: number; jets: boolean } | null = null; /** In a loop: over its top or not, and how long the car has been off it. */ private ride: { k: Leapt; over: boolean; off: number } | null = null; /** Where on the line the car is, and where the way back begins. */ i = 0; private fold: number; private was = new Map<Leapt, number>(); private end = 0; private out: LeapEvent[] = [];
  constructor(name: LeapName, course: Course) { this.fold = course.loops.fold; this.name = name; this.spec = LEAPS[name]; this.jumps = course[this.spec.road].jumps; this.line = course[this.spec.road].line; this.left = this.spec.seconds; this.marks = Array(1 + Math.max(...this.jumps.map((k) => k.slot))).fill(null); }
  get total() { return Math.round(this.marks.reduce<number>((a, b) => a + (b ?? 0), 0) * 10) / 10; }
  /** 0 none, 1 bronze, 2 silver, 3 gold. */
  get medal() { return this.spec.medals.filter((m) => this.total >= m).length; }
  /** Next jump, or the number of jumps once all are behind. */
  get slot() { const i = this.marks.indexOf(null); return i < 0 ? this.marks.length : i; }
  /** The jump the car is heading for; at the parting of the ways, the one on the road it is on. */
  ahead(p: Vector3) { const ks = this.jumps.filter((k) => k.slot === this.slot), alt = ks.find((k) => k.alt); if (alt) { const { a, side } = this.at(alt, p); if (a > -110 && a < 60 && Math.abs(side) < 14) return alt; } return ks.find((k) => !k.alt) ?? null; }
  /** Out through both loops, and not turned round yet. */
  get turn() { return this.spec.road === 'loops' && this.slot === 2 && !this.pending && this.i < this.fold; }
  /** Between the loops and the turning place the line lies on itself: which of the two it is goes by the way the car points. */
  side(i: number, car: Vehicle) { return this.spec.road === 'loops' && this.slot === 2 && !this.pending && this.line[i].t.dot(car.fwd) < -0.2 ? (i < this.fold ? 2 * this.fold - i : Math.max(this.jumps[1].at![1], Math.min(this.fold - 1, 2 * this.fold - i))) : i; }
  /** Over a gap, or landed and not yet judged. */
  get pending() { return !!this.air || !!this.held || !!this.ride; }
  /** Metres past the take-off edge, and right of the middle of the road. */
  private at(k: Leapt, p: Vector3) { const x = p.x - k.lip.x, z = p.z - k.lip.z; return { a: x * k.t.x + z * k.t.z, side: z * k.t.x - x * k.t.z }; }

  /** Called every physics step while the player is driving. */
  step(car: Vehicle, dt: number) {
    if (this.phase !== 'run') return; if (this.spec.road === 'loops') return this.loops(car, dt);
    if (this.held) { if ((this.held.t += dt) > 0.35) { const h = this.held; this.held = null; if (h.jets && !h.k.targets) this.miss(h.k.slot, 'THRUSTERS FIRED'); /* they save the car, not the leap */ else this.judge(h.k, h.dist, h.side, h.kph); } return; } // counts once the car has survived its landing
    if (this.air) {
      if (car.jets.on) this.air.jets = true;
      const { k, kph, jets } = this.air, { a, side } = this.at(k, car.pos), gap = this.at(k, k.far).a; if (car.grounded === 0 || a < gap - 1.5) return; // rear wheels still on the edge, or on its way down into the gap
      this.air = null; if (car.up.y > 0.6) this.held = { k, t: 0, dist: a, side, kph, jets }; else this.miss(k.slot); return;
    }
    for (const k of this.jumps) {
      const { a, side } = this.at(k, car.pos), was = this.was.get(k) ?? 0; this.was.set(k, a); if (this.marks[k.slot] !== null || Math.abs(side) > 25) continue;
      if (was < 0 && was > -4 && a >= 0 && Math.abs(side) < (k.targets ? 10 : 8)) { this.air = { k, kph: car.speed * 3.6, jets: false }; return; }
      if (a > 60 && a < 90 && was > 0) this.miss(k.slot); // went round it
    }
  }
  /** Which loop it is goes by where the car drives in and which way it points. */
  private loops(car: Vehicle, dt: number) {
    const r = this.ride, free = (k: Leapt) => this.marks[k.slot] === null;
    if (!r) {
      const k = car.onLoop && this.jumps.find((q) => free(q) && q.lip.distanceTo(car.pos) < 13 && q.t.dot(car.fwd) > 0.5); if (k) this.ride = { k, over: false, off: 0 };
      else for (const q of this.jumps) if (free(q) && this.i > q.at![1] + 6) this.miss(q.slot, 'WENT ROUND IT'); return;
    }
    if (!r.over && car.up.y < -0.6 && car.vel.y <= 0) { r.over = true; const kph = car.speed * 3.6, p = overTop(r.k.top!, kph); if (p.pts) this.mark(r.k.slot, p.pts, kph, p.note, p.full); else this.miss(r.k.slot, `${p.note}  ${Math.round(kph)} KPH`); }
    r.off = car.onLoop || car.grounded < 3 || car.up.y < 0.8 ? 0 : r.off + dt; if (r.off < 0.12) return;
    this.ride = null; if (!r.over) { this.miss(r.k.slot, 'NEVER GOT OVER'); this.fell = true; }
  }
  /** Rolled back out of a loop: the game takes the car on to the other side. */
  fell = false;
  private judge(k: Leapt, a: number, side: number, kph: number) {
    this.spot = { a, side }; if (!k.targets) return this.mark(k.slot, a, kph);
    const p = points(k, a, side); if (p.pts) this.mark(k.slot, p.pts, kph, p.note, p.full); else { this.last = { dist: 0, kph: Math.round(kph), slot: k.slot }; this.miss(k.slot, p.note); }
  }
  private mark(slot: number, dist: number, kph: number, note?: string, full?: boolean) {
    dist = Math.round(dist * 10) / 10; this.skip(slot); this.marks[slot] = dist; this.last = { dist, kph: Math.round(kph), slot }; this.out.push({ e: 'leap', dist, kph, slot, total: this.total, note, full });
  }
  private miss(slot: number, note?: string) { this.skip(slot); this.marks[slot] = 0; this.out.push({ e: 'miss', slot, note }); }
  private skip(slot: number) { for (let i = 0; i < slot; i++) this.marks[i] ??= 0; }
  crashed() { const k = (this.air ?? this.held ?? this.ride)?.k; this.air = this.held = this.ride = null; if (k && this.phase === 'run') this.miss(k.slot, k.top ? 'FELL OFF' : undefined); }
  /** Where a car goes on from `i`, the last place it was driving: never back before a jump already used, never on top of one. */
  back(i: number) {
    const L = this.line, s = this.slot, last = this.jumps.filter((k) => k.at && k.slot < s).at(-1); if (this.spec.road === 'loops') { const n = this.jumps[s]?.at; return Math.max(last ? last.at![1] + 3 : 2, Math.min(i, n ? n[0] - 22 : L.length - 2)); }
    const used = this.jumps.filter((k) => k.slot < s && !k.alt).at(-1), next = this.jumps.find((k) => k.slot === s && !k.alt), near = (p: Vector3) => L.reduce((b, f, j) => (f.p.distanceToSquared(p) < L[b].p.distanceToSquared(p) ? j : b), 0);
    const lo = used ? near(used.far) + 8 : 2, hi = next ? near(next.lip) - 34 : L.length - 2; return Math.max(lo, Math.min(i, hi));
  }

  update(dt: number, driving: boolean): LeapEvent[] {
    const was = this.t; this.t += dt;
    if (this.phase === 'grid') { if (this.t < 0) { if (Math.ceil(-was) !== Math.ceil(-this.t)) this.out.push({ e: 'light' }); } else { this.phase = 'run'; this.out.push({ e: 'go' }); } }
    else if (this.phase === 'run' && driving) { // the clock waits for a replay
      this.left = Math.max(0, this.left - dt); const all = this.slot === this.marks.length; if (all) this.end += dt;
      if ((all && this.end > 1.2) || (this.left === 0 && !this.pending)) { this.phase = 'done'; this.out.push({ e: 'done' }); }
    }
    return this.out.splice(0);
  }
  /** Share of the clock left. */
  get clock() { return clamp(this.left / this.spec.seconds, 0, 1); }
}

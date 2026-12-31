/** One-against-one race over part of a course: a solid rival with its own car, gates, places and a result. DOM-free. */
import { Vector3 } from 'three';
import { Autopilot, speedProfile } from './autopilot.ts';
import { clamp, damp, rng } from './math.ts';
import type { Course, CourseName, Frame } from './track.ts';
import { CARS, type CarName } from './cars.ts';
import { weave, type Meet, type Seen } from './weave.ts';
import { Vehicle, type Controls } from './vehicle.ts';
import type { World } from './world.ts';

export type RaceRoute = CourseName | 'final' | 'pines';
export const raceRoad = (C: Course, n: RaceRoute): Frame[] => (n === 'final' ? C.final : n === 'pines' ? C.pines : C.routes[n]);
/** One of several rivals. `post`: metres ahead of the player it likes to be; beyond that it eases off. */
export interface RacerSpec { name: string; car: CarName; habit: 'block' | 'thread' | 'attack'; head: number; lane: number; post: number; /** Engine in this race, against the red car's: near enough that a tow decides. */ power: number; latG: number; notice: number; stick: number }
/** A rival as the game and the screen see it. */
export interface Foe { car: Vehicle; it: Place; out: number; calm: number; name: string; /** Whose car it is, for the paint. */ own?: CarName }
/** Between the two stacks of a pair, m; and how far to the side the way through them runs. */
export const LOGS = { apart: 30, way: 3.1, from: 0.5, to: 9.5 };
export interface Logs { at: number; side: 1 | -1 }
/** Where each trunk end stands: enough of them that nothing slips between. */
export const logPosts = (R: Frame[], logs: readonly Logs[]) => logs.flatMap((l) => [0, 1].flatMap((k) => { const f = R.find((q) => q.s >= l.at + k * LOGS.apart)!, s = k ? -l.side : l.side; return Array.from({ length: 10 }, (_, i) => f.p.clone().addScaledVector(f.r, s * (LOGS.from + 0.7 + i * ((LOGS.to - LOGS.from - 1.4) / 9)))); }));
/** Metres right of the centre line on the way through the logs. */
const through = (logs: readonly Logs[], s: number) => { let w = 0; for (const { at, side } of logs) { const b = at + LOGS.apart, up = (x: number, y: number) => { const k = clamp((s - x) / (y - x), 0, 1); return k * k * (3 - 2 * k); }; w += -side * LOGS.way * (up(at - 48, at - 3) - 2 * up(at + 3, b - 3) + up(b + 3, b + 48)); } return w; };
/** The road as it is driven: the same frames, moved over to the way through the logs. */
export const wayThrough = (R: Frame[], logs: readonly Logs[] = []) => {
  if (!logs.length) return R; const P = R.map((f) => f.p.clone().addScaledVector(f.r, through(logs, f.s)));
  return R.map((f, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], t = b.clone().sub(a).normalize(); return { ...f, p: P[i], t, r: new Vector3().crossVectors(t, f.u).normalize() }; });
};
export interface DuelSpec {
  title: string; route: RaceRoute; /** Said at the start: beat them to where. */ goal: string; /** Said on the grid. */ hint?: string; /** What a win brings when it is not a car. */ won?: string; /** Car won by winning. */ prize?: CarName; /** Metres the rival starts ahead; negative: behind, and the player has to stay in front. */ head: number; /** Hour of the day it is run at. */ tod?: number; /** Other cars on the road; the rival then weaves instead of blocking. No car goes over the bridge between the two marks. */ meets?: Meet[]; bridge?: [number, number]; /** Speeds that jump takes, km/h. */ leap?: [number, number]; /** Metres along the route. */ from: number; to: number; gates: number[]; /** Whose car the rival drives when it is not the prize. */ own?: CarName; /** Stacks of logs that close one half of the road and then the other, during this race only: metres along the route, and the side of the first (1 right). */ logs?: Logs[]; /** The county's own cars stay away. */ quiet?: boolean; /** More than one rival: src/pack.ts. */ pack?: RacerSpec[]; /** How much harder they corner against each of the player's cars; 1 where nothing is said. */ match?: Partial<Record<CarName, number>>;
  /** The rival's grip in bends (g), top speed (m/s), seconds before it notices a move, and seconds it then sticks to its answer. */
  rival: { name: string; color: number; latG: number; max: number; /** How hard it brakes for a bend, m/s2; low: it starts early. `stung`: the same once it has been passed. */ brake?: number; stung?: number; notice: number; stick: number; /** How much it eases off when well ahead. */ wait: number; /** Seconds of being hounded before it overcooks the next bend, how much speed that costs, and how far out it runs, m. */ nerve: number; slip: number; open: number; /** Attacks a player in front: seconds it shows a side, how far out it then goes, m, and how much faster than its own limits. */ chase?: { show: number; out: number; push: number }; /** Its engine and grip, if not the red car's. */ tune?: { power: number; grip: number; tail: number } };
}
export const DUELS = {
  farm: { title: 'BARN DASH', route: 'harvest', goal: 'THE FAIRGROUND', prize: 'blue', head: 12, from: 4, to: 1500, gates: [959, 1250], rival: { name: 'BUCK', color: 0x2860e0, latG: 0.92, max: 52, notice: 0.4, stick: 1.5, wait: 0.35, nerve: 12, slip: 0.12, open: 1.6 } },
  city: {
    title: 'NIGHT FARE', hint: 'CARS AHEAD: PICK YOUR GAP', route: 'harbor', goal: 'THE RIVERSIDE', prize: 'taxi', head: 12, tod: 0.62, from: 4, to: 1640, gates: [600, 1130], bridge: [880, 1085],
    rival: { name: 'GUS', color: 0xf4c010, latG: 0.86, max: 46, notice: 0.15, stick: 0.6, wait: 0.3, nerve: 1e9, slip: 0, open: 0 },
    // Which side is open changes from one meeting to the next, so no single line down the road works.
    meets: [
      { at: 260, dir: -1, lane: -4, v: 13 }, { at: 365, dir: 1, lane: 1.6, v: 13 },
      { at: 470, dir: 1, lane: 3.6, v: 11, lorry: true }, { at: 474, dir: 1, lane: 0.3, v: 12 }, { at: 575, dir: -1, lane: -3, v: 13 },
      { at: 745, dir: 1, lane: 1.2, v: 10, lorry: true },
      { at: 1250, dir: -1, lane: -0.8, v: 13 }, { at: 1352, dir: 1, lane: 3.4, v: 11 }, { at: 1356, dir: -1, lane: -3.4, v: 12 },
      { at: 1462, dir: 1, lane: 0.6, v: 11 }, { at: 1560, dir: -1, lane: -2.2, v: 14 },
    ],
  },
  // Along the rim, down the terraces, over the trench and up towards the dam. It ends before the county road and its traffic.
  pit: {
    title: 'ROCK RUN', own: 'orange', hint: 'HE IS BEHIND YOU: WATCH THE MIRROR', won: 'A PLACE IN THE FINAL', route: 'quarry', goal: 'THE DAM', head: -20, from: 2330, to: 4330, gates: [2990, 3600], bridge: [3750, 3955], leap: [87, 118],
    rival: { name: 'FLINT', color: 0xf07018, latG: 1.07, max: 52, notice: 0.25, stick: 1.5, wait: 0.3, nerve: 1e9, slip: 0, open: 0, chase: { show: 0.7, out: 3.7, push: 0.05 }, tune: { power: 1.25, grip: 1.14, tail: 1 } },
    // Lorries climbing out of the pit's way: whoever leads has to choose a side of each, and leaves the other one open.
    meets: [
      { at: 2700, dir: 1, lane: 2.6, v: 11, lorry: true }, { at: 2900, dir: 1, lane: 2.4, v: 10, lorry: true }, { at: 3120, dir: 1, lane: -0.4, v: 11, lorry: true },
      { at: 3400, dir: 1, lane: 2.6, v: 10, lorry: true }, { at: 3620, dir: 1, lane: 1.6, v: 10, lorry: true }, { at: 4090, dir: 1, lane: 2.2, v: 10, lorry: true },
    ],
  },
  // Over the pine pass. The rival is quicker on every straight and brakes too soon for every bend.
  pines: {
    title: 'PINE PASS', hint: 'FIRST INTO THE GAP - HE BRAKES EARLY', route: 'pines', won: 'A PLACE IN THE FINAL', quiet: true, goal: 'THE FARMS', head: 12, tod: 0.3, from: 20, to: 1500, gates: [291, 576, 1216], logs: [{ at: 290, side: 1 }, { at: 575, side: -1 }, { at: 1215, side: 1 }],
    rival: { name: 'WADE', color: 0xf0ead8, latG: 1, max: 54, brake: 4, stung: 10, notice: 0.3, stick: 1.5, wait: 0.2, nerve: 1e9, slip: 0, open: 0, tune: { power: 1.3, grip: 1.05, tail: 1 } },
  },
  // All three at once. The bends of the gorge sort the field, the long straight mixes it again: whoever leads there tows the others.
  final: {
    title: 'GRAND DETOUR', hint: 'STAY IN THEIR SLIPSTREAM', route: 'final', goal: 'THE FARMS', prize: 'orange', match: { taxi: 1.1, blue: 0.92, pickup: 0.94, van: 0.93, rod: 1.02, dare: 1.02, comet: 1.12 }, head: 24, tod: 0.3, from: 8, to: 2130, gates: [470, 780, 1350],
    rival: { name: 'FLINT', color: 0xf07018, latG: 1.05, max: 54, notice: 0.25, stick: 1.2, wait: 0.3, nerve: 1e9, slip: 0, open: 0 },
    pack: [
      { name: 'FLINT', car: 'orange', habit: 'attack', head: 27, lane: 2.4, post: 14, power: 1.04, latG: 0.9, notice: 0.25, stick: 1.2 },
      { name: 'BUCK', car: 'blue', habit: 'block', head: 18, lane: -2.4, post: 7, power: 1.02, latG: 0.82, notice: 0.35, stick: 1.4 },
      { name: 'GUS', car: 'taxi', habit: 'thread', head: 9, lane: 2.4, post: 0, power: 1, latG: 0.9, notice: 0.15, stick: 0.6 },
    ],
  },
} as const satisfies Record<string, DuelSpec>;
export type DuelName = keyof typeof DUELS;
/** The car a rival drives against this one: in his own, he takes the red. A rival whose car cannot be won keeps it. */
export const foeCar = (S: DuelSpec, mine: CarName, own: CarName | undefined = S.prize ?? S.own): { color: number; shape?: string; name?: CarName } => { const n = own && (own === mine ? 'red' : own); return n ? { ...CARS[n], name: n } : { color: S.rival.color }; };
export type DuelPhase = 'grid' | 'race' | 'done';
/** Seconds of lights before the start. */
export const LIGHTS = 3;
/** Metres after the grid in which the rival simply drives off in its own lane. */
const CLEAR = 80, SLOT = 2.4;
const LANE = 4.2, LEN = 4.3;

/** Where a car is on the route: nearest frame, distance run, metres right of the centre line. */
export interface Place { i: number; s: number; lane: number; off: boolean }
/** Frames (3 m each) of free road before a jump where the player is put back, as in RACE and in free driving. */
const RUN_UP = 28;

export class Duel {
  /** Other cars on the road as they are now. */ cars: Seen[] = []; private plan = 0; private ease = 0; private way = 0;
  spec: DuelSpec; name: DuelName; route: Frame[]; /** The route, moved over to the way through the logs if there are any. */ way0: Frame[]; car: Vehicle; phase: DuelPhase = 'grid'; t = -LIGHTS; win = false; /** This win brought a new car. */ prize = false;
  me: Place; it: Place; /** Next gate the player has to pass; the finish is the last one. */ gate = 0; gates: Frame[]; finish: Frame;
  /** Seconds the rival still sits out after wrecking. */ out = 0; /** Seconds after that in which nothing hits it. */ calm = 0; wrecks = 0; passes = 0;
  /** Rival's intended side of the road, and how long it stays with it. */ lane = 0; stick = 0;
  /** Seconds it has been hounded, and seconds left of the slip that follows. */ heat = 0; slip = 0; slips = 0;
  private pilot: Autopilot; protected line: Float32Array; private seen: { t: number; lane: number; gap: number; v: number }[] = []; private slow = 0; protected rand: () => number; private led = false; private nerve: number; protected safe: number;
  constructor(world: World, name: DuelName, seed = 1) {
    this.name = name; const S = (this.spec = DUELS[name]), R = (this.route = raceRoad(world.course, S.route)); this.rand = rng(seed); this.nerve = S.rival.nerve * (0.8 + this.rand() * 0.6);
    this.car = new Vehicle(world); if (this.spec.rival.tune) this.car.tune = { ...this.spec.rival.tune }; this.finish = this.at(S.to); this.gates = [...S.gates.map((s) => this.at(s)), this.finish];
    this.way0 = wayThrough(R, this.spec.logs); this.pilot = new Autopilot(this.way0, { latG: S.rival.latG * (0.97 + this.rand() * 0.06), max: S.rival.max, brake: (S.rival as DuelSpec['rival']).brake }); this.line = racingLine(R);
    this.me = { i: this.idx(S.from), s: S.from, lane: -2.4, off: false }; this.it = { i: this.idx(S.from + S.head), s: S.from + S.head, lane: 2.4, off: false }; this.safe = this.it.i;
    this.last = this.idx(S.to) + 25; this.put(this.car, this.it.i, 2.4, 0); this.pilot.i = this.it.i; this.lane = this.way = 2.4;
    this.calmly = this.pilot.limits; const r: DuelSpec['rival'] = S.rival; this.stung = r.stung ? speedProfile(this.way0, r.latG, r.max, 29, r.stung) : this.calmly;
  }
  /** The rival's speeds in front, and once it has been passed. */ private calmly: number[] = []; private stung: number[] = [];
  /** Last place on the route a car is looked for. */ protected last = 0;
  protected idx(s: number) { return Math.max(1, this.route.findIndex((f) => f.s >= s)); }
  protected at(s: number) { return this.route[this.idx(s)]; }
  put(car: Vehicle, i: number, lane: number, speed: number) { const f = this.route[i]; car.place(f.p.clone().addScaledVector(f.r, lane), f.t, f.u, speed); }
  /** Player's lead in metres; negative when behind. */
  get gap() { return this.phase === 'done' ? this.margin : this.me.s - this.it.s; }
  /** The lead as it was at the line. */ protected margin = 0;
  get lead() { return this.gap > 0; }
  /** Position in the race. */ get place(): number { return this.lead ? 1 : 2; }
  /** Everyone the player races against, and what they do next. */
  get foes(): Foe[] { return [{ car: this.car, it: this.it, out: this.out, calm: this.calm, name: this.spec.rival.name }]; }
  drives(dt: number, me: Vehicle): Controls[] { return [this.drive(dt, me)]; }

  /** Went by a gate without driving through it. */
  get missed() { const g = this.gates[this.gate]; return !!g && this.route[this.me.i].s > g.s + 12; }

  protected locate(p: Place, car: Vehicle, cap = Infinity) {
    const R = this.route, last = this.last; let b = Infinity, bi = p.i;
    const scan = (a: number, z: number, step: number) => { for (let i = Math.max(0, a); i < Math.min(last, z); i += step) { const d = R[i].p.distanceToSquared(car.pos); if (d < b) { b = d; bi = i; } } };
    scan(p.i - 8, p.i + 18, 1); if (b > 14 ** 2) scan(0, last, 3);
    const f = R[bi], d = tA.subVectors(car.pos, f.p); p.i = bi; p.s = Math.min(cap, f.s + clamp(d.dot(f.t), -3, 3)); p.lane = d.dot(f.r); p.off = Math.abs(p.lane) > f.hw + 0.6;
  }
  /** Rules for one frame. Returns what just happened. */
  update(dt: number, me: Vehicle, live: boolean): ('go' | 'light' | 'gate' | 'pass' | 'passed' | 'wreck' | 'finish')[] {
    const ev: ReturnType<Duel['update']> = [], was = this.t, C = this.car; if (this.phase !== 'done') this.t += dt;
    if (this.phase === 'grid') { if (this.t < 0) { if (Math.ceil(-was) !== Math.ceil(-this.t)) ev.push('light'); return ev; } this.phase = 'race'; this.t = 0; ev.push('go'); }
    const g = this.gates[this.gate]; this.locate(this.me, me, g ? g.s : Infinity); this.locate(this.it, C);
    if (g && live) { const d = tA.subVectors(me.pos, g.p), a = d.dot(g.t); if (a >= 0 && a < 9 && Math.abs(d.dot(g.r)) < 9 && me.vel.dot(g.t) > 0) { this.gate++; if (g !== this.finish) ev.push('gate'); } }
    this.tow(dt, me);
    if (this.phase === 'done') return ev;
    // The rival gets back on the road after a wreck, or when it is stranded.
    const bad = C.impact > 9 || C.wet || C.stuckT > 1.2; this.slow = C.vel.length() < 3 || (this.it.off && Math.abs(this.it.lane) > 40) ? this.slow + dt : 0;
    if (this.out > 0) { if ((this.out -= dt) <= 0) { this.out = 0; this.safe = this.clear(this.safe); this.slow = 0; const near = Math.abs(this.route[this.safe].s - this.me.s) < 12; this.put(C, this.safe, near ? (this.me.lane > 0 ? -3.4 : 3.4) : 0, 12); this.pilot.i = this.safe; } }
    else if (bad || this.slow > 2.5) { this.out = 2.6; this.calm = 1.2; this.wrecks++; ev.push('wreck'); }
    else this.safe = this.it.i;
    if (this.out === 0) this.calm = Math.max(0, this.calm - dt);
    const led = this.gap > 1; if (led !== this.led && Math.abs(this.gap) > 1) { this.led = led; ev.push(led ? 'pass' : 'passed'); if (led) this.passes++; }
    const mine = this.gate >= this.gates.length, its = this.it.s >= this.finish.s;
    if (mine || its) { this.margin = this.gap; this.phase = 'done'; this.win = mine && (!its || this.margin > 0); ev.push('finish'); }
    return ev;
  }
  /** Slipstream: whoever sits close behind the other gets towed along. */
  private tow(dt: number, me: Vehicle) {
    const one = (back: Vehicle, front: Vehicle) => {
      const d = tA.subVectors(front.pos, back.pos), a = d.dot(back.fwd), side = Math.abs(d.dot(back.right)), on = this.out === 0 && a > 3 && a < 26 && side < 1.7 && front.speed > 15 ? 1 - Math.max(0, a - 14) / 12 : 0;
      back.draft += (on - back.draft) * damp(on > back.draft ? 2.5 : 1.2, dt);
    };
    one(me, this.car); one(this.car, me);
  }

  /** Metres to the first stack while a pair of them is close, negative between them and just after; null elsewhere. */
  narrow(s: number, before = 60) { const l = this.spec.logs?.find((q) => s > q.at - before && s < q.at + LOGS.apart + 30); return l ? l.at - s : null; }
  /** Nobody is put back among the logs. */
  private clear(i: number) { const s = this.route[i].s, l = this.spec.logs?.find((q) => s > q.at - 40 && s < q.at + LOGS.apart + 6); return l ? this.idx(s > l.at + LOGS.apart / 2 + 14 ? l.at + LOGS.apart + 8 : l.at - 40) : i; }
  /** Speeds the bridge ahead takes, km/h, while it is close. */
  get jump() { const b = this.spec.bridge, s = this.me.s; return b && s > b[0] - 60 && s < b[0] + 108 ? { min: this.spec.leap?.[0] ?? 80, max: this.spec.leap?.[1] ?? 118 } : null; }

  /** The rival's hands and feet. */
  drive(dt: number, me: Vehicle): Controls {
    const C = this.car, R = this.route, r = this.spec.rival, P = this.pilot;
    if (this.phase === 'grid') return HOLD; if (this.phase === 'done' && this.it.s > this.spec.to) return STOP; if (this.out > 0) return COAST;
    this.seen.push({ t: this.t, lane: this.me.lane, gap: this.gap, v: me.speed }); while (this.seen.length > 1 && this.seen[1].t <= this.t - r.notice) this.seen.shift();
    const foe = this.seen[0], gap = this.gap, ideal = this.line[Math.min(R.length - 1, this.it.i + 6)]; this.stick -= dt;
    if (this.spec.meets) return this.thread(dt, me, ideal);
    P.limits = gap > 0 ? this.stung : this.calmly;
    let want = ideal; const off = this.it.s < this.spec.from + this.spec.head + CLEAR, beside = Math.abs(gap) < LEN + 1.5;
    if (beside) { // leave a car's width, whatever the line says
      const s = this.me.lane > this.it.lane ? -1 : 1; want = s < 0 ? Math.min(ideal, this.me.lane - 2.6) : Math.max(ideal, this.me.lane + 2.6); this.stick = 0;
    } else if (off) { want = this.lane = SLOT; this.stick = 0;
    } else if (foe.gap < 0 && foe.gap > -30 && foe.v > C.speed - 3) { // cover the side the challenger shows, then be stuck with that answer
      if (this.stick <= 0 && Math.abs(foe.lane - this.lane) > 1.2) { this.lane = clamp(foe.lane, -LANE, LANE); this.stick = r.stick; }
      want = this.lane;
    } else if (foe.gap > 0 && foe.gap < 32) { // behind: tow first, then pull out where there is more room
      const run = C.speed - me.speed; if (this.stick <= 0) { this.lane = foe.gap > 11 && run < 2 ? foe.lane : foe.lane > 0 ? foe.lane - 3.3 : foe.lane + 3.3; this.stick = 0.8; } want = this.lane;
    } else this.lane = ideal;
    const pair = this.narrow(this.it.s); if (pair !== null) want = 0; // one way through, and it is the pilot's own line
    const bend = P.limits[Math.min(R.length - 1, this.it.i + 8)] < 44, room = bend ? 2.8 : LANE; want = clamp(want, -room, room); const rate = (pair !== null ? 4 : bend ? 2.4 : 4.5) * dt; P.lane += clamp(want - P.lane, -rate, rate);
    // Hounded for long enough, it carries too much speed into a bend, runs to the outside and has to gather it up.
    this.heat = gap < -3 && gap > -16 && C.speed > 20 ? this.heat + dt : Math.max(0, this.heat - dt * 0.5); this.slip = Math.max(0, this.slip - dt); const side0 = Math.sign(this.line[Math.min(R.length - 1, this.it.i + 4)]);
    if (this.heat > this.nerve && P.limits[this.it.i] < 40 && Math.abs(ideal) > 1.5 && this.slip === 0) { this.heat = 0; this.nerve = r.nerve * (0.8 + this.rand() * 0.6); this.slip = 1.6; this.slips++; }
    if (this.slip > 0) P.lane += clamp(-side0 * r.open - P.lane, -7 * dt, 7 * dt); // no darting about in a bend
    // Clear in front it relaxes, well behind it digs in: the race stays a race, within what the car can do.
    P.pace = 1 - r.wait * clamp((-gap - 9) / 30, 0, 1) + 0.07 * clamp((gap - 4) / 25, 0, 1); if (this.slip > 0 && this.slip < 1.3) P.pace *= 1 - r.slip; if (pair === null) P.pace *= 1 - 0.14 * clamp((Math.abs(this.it.lane) - 4) / 3, 0, 1); P.ahead = this.it.off ? 8 : 0;
    const c = P.drive(C), d = tA.subVectors(me.pos, C.pos), a = d.dot(C.fwd), side = Math.abs(d.dot(C.right));
    if (a > 2 && a < 5.5 + Math.max(0, C.speed - me.speed) * 0.9 && side < 2) { c.throttle = Math.min(c.throttle, me.speed > C.speed ? 0.5 : 0); c.brake = Math.max(c.brake, clamp((C.speed - me.speed) * 0.25, 0, 1)); }
    if (pair !== null && pair > -LOGS.apart && gap > 0 && gap < 6) { c.throttle = 0; c.brake = Math.max(c.brake, 0.6); } // the other one was first: fall in behind
    return c;
  }
  /** What the attacker is doing: closing up, showing a side, or going for the one it has chosen. */
  act: 'tow' | 'show' | 'go' = 'tow';
  /** Behind the player: close up in the tow, show one side, then go for the side that is open and stay with it. */
  private attack(foe: { lane: number; gap: number }, ideal: number) {
    const q = this.spec.rival.chase!; if (this.stick > 0) return this.lane;
    if (foe.gap > 17 || this.act === 'go') { this.act = 'tow'; this.lane = clamp(foe.lane, -2.5, 2.5); this.stick = 0.35 + this.rand() * 0.5; return this.lane; }
    if (this.act === 'tow') { this.act = 'show'; this.lane = (this.rand() < 0.5 ? -1 : 1) * 2; this.stick = q.show * (0.75 + this.rand() * 0.6); return this.lane; }
    // The open side is the one the player is not on; from the middle of the road, the inside of the bend.
    this.act = 'go'; const s = Math.abs(foe.lane) > 0.7 ? -Math.sign(foe.lane) : Math.sign(ideal) || 1; this.lane = s * q.out; this.stick = this.spec.rival.stick; return this.lane;
  }
  /** Among other cars the rival does not block: it looks for its own way through and minds only where the player is. */
  private thread(dt: number, me: Vehicle, ideal: number): Controls {
    const C = this.car, R = this.route, r = this.spec.rival, P = this.pilot, it = this.it, gap = this.gap, v = C.speed; this.plan -= dt;
    const near = R[Math.min(R.length - 1, it.i + 14)].kind === 'ramp' || R[it.i].kind === 'ramp' || C.airTime > 0.05, bend = P.limits[Math.min(R.length - 1, it.i + 8)] < 36;
    const all: Seen[] = Math.abs(gap) < 30 ? [...this.cars, { s: this.me.s, lane: this.me.lane, v: me.speed, half: 2.1, wide: 0.9 }] : this.cars;
    const beside = Math.abs(gap) < LEN + 1.5;
    const foe = this.seen[0], hunt = !!r.chase && foe.gap > 0 && foe.gap < 34, inner = r.chase && Math.abs(ideal) > 0.9 ? Math.sign(ideal) : 0; if (!hunt) this.act = 'tow'; // attacking, it wants the open side as far as the lorries let it
    if (this.plan <= 0) { this.plan = r.notice; let aim = it.s < this.spec.from + this.spec.head + CLEAR ? SLOT : hunt ? this.attack(foe, ideal) : ideal * 0.6; if (inner && aim * inner < -1.4) aim = -1.4 * inner; const w = weave(all, it.s, it.lane, v, aim, 3.4, hunt ? { pull: 0.9 } : {}); this.way = w.lane; this.ease = w.brake; }
    let want = near ? clamp(P.lane, -2.4, 2.4) : this.way; if (beside) { const s = this.me.lane > it.lane ? -1 : 1; want = s < 0 ? Math.min(want, this.me.lane - 2.4) : Math.max(want, this.me.lane + 2.4); } want = clamp(want, -4.6, 4.6);
    const rate = (near ? 1 : bend ? 3 : 5) * dt; P.lane += clamp(want - P.lane, -rate, rate); P.ahead = it.off ? 8 : 0;
    P.pace = 1 - r.wait * clamp((-gap - 9) / 30, 0, 1) + 0.07 * clamp((gap - 4) / 25, 0, 1); if (near) P.pace = Math.min(1, P.pace + 0.1); if (r.chase) { if (near) P.pace = 1; /* easing off at the trench would drop it in */ else P.pace += inner && P.lane * inner < -1 ? -0.05 : this.act === 'go' ? r.chase.push : 0; P.pace = Math.min(P.pace, Math.sqrt((1.06 * C.tune.grip) / r.latG)); P.pace *= 1 - 0.2 * clamp((Math.abs(it.lane) - 3.8) / 3, 0, 1); } // however keen, never more than the tyres hold
    const c = P.drive(C); if (this.ease && !near) { c.throttle = 0; c.brake = Math.max(c.brake, this.ease * 0.8); }
    return c;
  }
  /** Never on a jump, nor so close before one that there is no run-up: back by RUN_UP frames, or, once over the gap, on to where the road is flat again. */
  private flat(i: number) {
    const R = this.route, ramp = (k: number) => R[k]?.kind === 'ramp'; let a = i; while (a < i + RUN_UP && !ramp(a)) a++; if (!ramp(a)) return i;
    while (ramp(a - 1)) a--; let b = a, gap = -1; while (ramp(b)) { if (R[b].gap) gap = b; b++; } return gap >= 0 && i > gap ? b + 1 : a - RUN_UP;
  }
  /** Where the player goes back to: never beyond a missed gate. */
  back(i: number) { const g = this.gates[this.gate]; return clamp(this.flat(this.clear(i)), 2, g ? this.idx(g.s) - 12 : this.idx(this.spec.to) - 12); }
}

/** Inside of each bend, eased in and out. Metres right of the centre line. */
function racingLine(R: Frame[]) {
  const k = R.map((f, i) => { const a = R[Math.max(0, i - 4)], b = R[Math.min(R.length - 1, i + 4)]; return Math.atan2(a.t.x * b.t.z - a.t.z * b.t.x, a.t.x * b.t.x + a.t.z * b.t.z) / Math.max(1, b.s - a.s); });
  return Float32Array.from(R, (_, i) => { let s = 0, w = 0; for (let j = -14; j <= 14; j++) { const q = R[i + j]; if (q) { const e = 1 - Math.abs(j) / 15; s += k[i + j] * e; w += e; } } return clamp((s / w) * 420, -3.2, 3.2); });
}
export const HOLD: Controls = { steer: 0, throttle: 0, brake: 0, hand: true }, STOP: Controls = { steer: 0, throttle: 0, brake: 0.8, hand: false }, COAST: Controls = { steer: 0, throttle: 0, brake: 0.25, hand: false };
const tA = new Vector3();

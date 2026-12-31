import { boards, type Board } from './roadside.ts';
/** Game rules, independent of rendering: free roam, time attack, rival, traffic, cows, crash + replay. */
import { Quaternion, Vector3 } from 'three';
import { clamp, damp, lerp, rng } from './math.ts';
import { speedProfile } from './autopilot.ts';
import { COURSES, type CourseName, type Frame, type Turn } from './track.ts';
import { basis, DT, MASS, Vehicle, type Controls } from './vehicle.ts';
import { CAR_NAMES, CARS, tuneOf, type CarName, type CarSpec } from './cars.ts';
import { RUN, startOf } from './weave.ts';
import { bays, inBay, places, type Bay, type Place, type PlaceName } from './places.ts';
import { Duel, DUELS, logPosts, raceRoad, type DuelName, type DuelSpec } from './duel.ts';
import { Pack } from './pack.ts';
import { Bowl, BOWL, GREEN, RACKS, type BowlEvent } from './bowl.ts';
import { Fish, FISH, type FishEvent } from './fish.ts';
import { Herd, HERD, penPosts, type HerdEvent } from './herd.ts';
import { Pipe, RIGS, Tube, TWIST, pipeMedal } from './pipe.ts';
import { Leap, LEAPS, type LeapEvent, type LeapName } from './leap.ts';
import { World, type Obstacle } from './world.ts';
import { BARN_AT, buildStatics, PASTURE, PLAZA_AT } from './statics.ts';

export type RouteName = CourseName;
export type Mode = 'drive' | 'crash' | 'replay';
export type GameEvent =
  | { type: 'msg'; text: string; sub?: string; tone: 'good' | 'bad' | 'info' }
  | { type: 'score'; text: string; pts: number }
  | { type: 'crash'; pos: Vector3; force: number } | { type: 'splash'; pos: Vector3 }
  | { type: 'bump'; force: number } | { type: 'land'; force: number }
  | { type: 'moo'; pos: Vector3; scared: boolean } | { type: 'prop'; pos: Vector3 }
  | { type: 'rack'; strike: boolean } | { type: 'checkpoint' } | { type: 'start' } | { type: 'finish'; win: boolean } | { type: 'respawn' }
  | { type: 'light' } | { type: 'passed'; ahead: boolean } | { type: 'wreck'; pos: Vector3; own?: CarName } | { type: 'leap'; now: LeapEvent } | { type: 'horn' } | { type: 'herd'; now: HerdEvent } | { type: 'fish'; now: FishEvent } | { type: 'boom'; pos: Vector3 } | { type: 'timeup' } | { type: 'place'; title: string };

export interface TrafficCar { /** On an event's road instead of the county road. */ way?: { R: Frame[]; lane: number; home: number; dir: 1 | -1; /** Starts when the race is this far. */ go: number; /** Goes no further than this. */ end: number; gone?: boolean }; cruise0?: number;
  kind: number; color: number; dir: 1 | -1; s: number; v: number; cruise: number; hl: number;
  pos: Vector3; quat: Quaternion; fwd: Vector3; vel: Vector3; ang: Vector3; knocked: number; /** Brake lamps stay on this long. */ stop: number;
}
export interface Cow { x: number; z: number; y: number; hx: number; hz: number; vx: number; vy: number; vz: number; heading: number; home: [number, number, number]; t: number; state: 'graze' | 'walk' | 'flee' | 'air'; mooT: number; /** Head up, calling, for this many more seconds. */ callT: number; phase: number; golden: boolean }
export interface Sign extends Board { down: boolean; age: number }
export type PropKind = 'bale' | 'fence' | 'cone' | 'sign' | 'pin' | 'rig';
export interface Prop { kind: PropKind; pos: Vector3; quat: Quaternion; vel: Vector3; ang: Vector3; live: boolean; home: Vector3; homeQ: Quaternion; r: number; t: number; rest: number }

const TRAFFIC = 26;
const PLAZA = PLAZA_AT, BARN = BARN_AT;

interface Race {
  t: number; left: number; cp: number; route: RouteName; duel: RouteName | null; crashes: number; pre?: boolean;
}
interface Pose { p: Vector3; q: Quaternion; stop?: boolean }
/** One recorded moment. Poses that did not change are shared with the moment before. `hits`: things knocked over just then. */
interface Snap { car: Pose; /** How hard the thrusters fired. */ jets: number; steer: number; spin: number; traffic: Pose[]; v: number; props: Pose[]; cows: Cow[]; signs: boolean[]; hits: Vector3[]; foes: Pose[] }

/** A RACE game: one lap to qualify, one against a challenger, and for whoever wins that a third and last against a faster one.
 *  Times are shares of a fair lap; `slack` is the clock's, lap by lap: the third is meant for experts only. */
export const RACE = { laps: 2, most: 3, qualify: 1.22, rival: 1.05, step: 0.96, slack: [1.5, 1.36, 1.02] };

/** Events with medals that are driven for the driving's sake. */
export const STUNTS: EventName[] = [...(Object.keys(LEAPS) as LeapName[]), 'pipe'];
export class Game {
  world = new World(); statics = buildStatics(this.world); car = new Vehicle(this.world);
  mode: Mode = 'drive'; modeT = 0; time = 0;
  traffic: TrafficCar[] = []; cows: Cow[] = []; props: Prop[] = [];
  race: Race | null = null; events: GameEvent[] = [];
  /** Attract-mode driving: no scoring or records. */
  demo = false;
  /** A RACE game: the clock runs from the start and running out ends the game. */
  timed = false; laps = 0; over = false; /** Over by driving the last lap, not by the clock: its time. */ finished: number | null = null; noseDive = false; /** In a loop: speed it was entered at, how far over the car has gone, and whether it came down for want of speed. */ private climb = { v: 0, over: false, told: false }; private stalled = false;
  score = 0; /** Best laps, kept for each car. */ bests = Object.fromEntries(CAR_NAMES.map((c) => [c, {}])) as Record<CarName, Partial<Record<RouteName, number>>>; get best() { return this.bests[this.carName]; } rivalWins = zero(); course: CourseName = 'harvest';
  /** Per course: qualifying time, first rival's time, and a fair time for each leg between checkpoints. */
  par = {} as Record<CourseName, { qualify: number; rival: number; legs: number[] }>;
  /** Next change of road on the current course, and whether the car has strayed from it. */
  turn: { way: Turn['way']; dist: number } | null = null; lost = 0;
  rival: { pos: Vector3; quat: Quaternion; gap: number } | null = null;
  /** One-against-one event under way. The clock and the courses' own rules rest while it runs. */
  duel: Duel | null = null; get duelBest() { return this.records[this.carName].duels; }
  /** Stunt event under way. */
  leap: Leap | null = null; get leapBest() { return this.records[this.carName].leaps; } /** Metres per jump of the best run. */ get leapMarks() { return this.records[this.carName].marks; }
  /** Event records are kept for each car. */
  records = Object.fromEntries(CAR_NAMES.map((c) => [c, { duels: {}, leaps: {}, marks: {} }])) as Record<CarName, Records>; carName: CarName = 'red';
  /** Lay-bys, and the one the player has stopped in. */
  places: Place[] = places(this.world.course); bays: Bay[] = bays(this.world.course); stop: Bay | null = null; private stopT = 0;
  /** Metres ahead of the best run after the jumps done so far. */
  get leapLead() { const l = this.leap, m = l && this.leapMarks[l.name]; return !l || !m || !l.slot ? null : l.marks.slice(0, l.slot).reduce<number>((a, v, i) => a + (v ?? 0) - (m[i] ?? 0), 0); }
  /** Gates of each duel, the finish last. */
  duelGates = {} as Record<DuelName, Frame[]>; private duelPosts = {} as Record<DuelName, Obstacle[]>;
  history: Snap[] = []; replayI = 0; crashPos = new Vector3();
  /** Speed boards; they fold when hit. */
  signs: Sign[] = boards(this.world.course).map((b) => ({ ...b, down: false, age: 0 }));
  cps = {} as Record<CourseName, Frame[]>; private cpI = {} as Record<CourseName, number[]>; private posts = {} as Record<CourseName, Obstacle[]>; private safe = 0; private ring: Frame[]; private ri = 0;
  private acc = 0; private snapT = 0; private airPeak = 0; private loopRide = 0; private armed = true;
  private lastRoad: { frames: Frame[]; i: number; dir: 1 | -1 } | null = null;
  private rivalT = {} as Record<CourseName, Float32Array>;
  private mainLen: number; private grace = 0; private prevA = {} as Record<CourseName, number>; private nearMiss = new Map<TrafficCar, number>();

  constructor() {
    const { main, routes } = this.world.course; let s = 0;
    this.ring = [...main, main[0]].map((f, i, A) => { if (i) s += f.p.distanceTo(A[i - 1].p); return { ...f, s }; }); this.mainLen = s;
    for (const n of COURSES) {
      const r = routes[n], L = r[r.length - 1].s, T = this.timeline(r, 48), total = T[T.length - 1], k = Math.round(L / 1000), ok = (i: number) => r.slice(i - 6, i + 30).every((f) => f.kind === 'road' || f.kind === 'deck') && r[i].kind === 'road' && roomForGate(this.world.course, r[i]);
      const at = Array.from({ length: k - 1 }, (_, j) => { let i = r.findIndex((f) => f.s >= (L * (j + 1)) / k); while (!ok(i)) i++; return i; });
      this.cps[n] = at.map((i) => r[i]); this.cpI[n] = at;
      this.posts[n] = this.cps[n].flatMap((f) => [-1, 1].map((s) => { const p = f.p.clone().addScaledVector(f.r, s * GATE), o: Obstacle = { x: p.x, z: p.z, r: 0.45, h: 8, kind: 'post', off: true }; this.world.addObstacle(o); return o; })); this.rivalT[n] = T.map((t) => t / total);
      this.par[n] = { qualify: Math.round(total * RACE.qualify), rival: total * RACE.rival, legs: [0, ...at].map((i, j) => (at[j] !== undefined ? T[at[j]] : total) - T[i]) };
    }
    this.penPosts = penPosts().map(([x, z]) => { const o: Obstacle = { x, z, r: 0.35, h: 1.4, kind: 'post', off: true }; this.world.addObstacle(o); return o; });
    for (const n of Object.keys(DUELS) as DuelName[]) {
      const d = DUELS[n], R = raceRoad(this.world.course, d.route); this.duelGates[n] = [...d.gates, d.to].map((s) => R.find((f) => f.s >= s)!);
      this.duelPosts[n] = this.duelGates[n].flatMap((f) => [-1, 1].map((s) => { const p = f.p.clone().addScaledVector(f.r, s * GATE), o: Obstacle = { x: p.x, z: p.z, r: 0.45, h: 8, kind: 'post', off: true }; this.world.addObstacle(o); return o; }));
      for (const p of logPosts(R, (d as DuelSpec).logs ?? [])) { const o: Obstacle = { x: p.x, z: p.z, r: 0.7, h: 2.2, kind: 'post', off: true }; this.world.addObstacle(o); this.duelPosts[n].push(o); }
    }
    this.spawnTraffic(); this.spawnCows(); this.spawnProps(); this.layPipe();
    this.spawn();
  }
  emit(e: GameEvent) { this.events.push(e); if (e.type === 'prop' && this.mode !== 'replay') this.hits.push(e.pos); }
  private hits: Vector3[] = [];
  spawn(back = 45) {
    const r = this.world.course.routes[this.course], L = r[r.length - 1].s; this.ri = this.safe = r.findIndex((q) => q.s > L - back); const f = r[this.ri];
    this.car.place(f.p.clone().addScaledVector(f.r, 2.8), f.t, f.u);
    this.lastRoad = null; this.mode = 'drive'; this.race = null; this.prevA = {} as Record<CourseName, number>; this.armed = true;
  }
  newGame(o: { timed?: boolean; demo?: boolean; course?: CourseName; /** Metres before the start line. */ back?: number } = {}) {
    this.last = null;
    this.stop = null; this.stopT = 0; this.endHerd(); this.fish = null; this.endPipe(); this.endBowl();
    this.demo = !!o.demo; this.timed = !!o.timed; this.duel = null; this.leap = null; this.laps = 0; this.over = false; this.finished = null; this.noseDive = false; this.course = o.course ?? this.course; this.score = 0; this.rival = null; this.rivalWins = zero(); this.turn = null; this.lost = 0;
    this.spawn(o.back); this.setMode('drive'); this.history.length = 0; this.hits.length = 0; this.events.length = 0; this.crashAge = 0; this.grace = 2;
    for (const c of this.traffic) { this.unstage(c); c.knocked = 0; if (c.pos.distanceTo(this.car.pos) < 60) c.s += 140 * c.dir; this.placeTraffic(c); }
    if (this.timed) this.race = { t: 0, left: 30, cp: 0, route: this.course, duel: null, crashes: 0, pre: true };
  }
  /** Starts a duel on its grid. Calling it again is the instant retry. */
  startDuel(name: DuelName, seed = 1 + Math.floor(Math.random() * 1e6)) {
    const S: DuelSpec = DUELS[name]; this.newGame({ course: S.route === 'final' ? 'quarry' : S.route === 'pines' ? 'harvest' : S.route }); const d = (this.duel = S.pack ? new Pack(this.world, name, seed, this.carName) : new Duel(this.world, name, seed)); this.grace = 0;
    d.put(this.car, d.me.i, d.me.lane, 0); this.ri = this.safe = d.me.i; this.stage(d);
    this.tidy();
  }
  /** Puts the cars of an event on its road, each waiting out of sight until the race comes near. */
  private stage(d: Duel) {
    const M = d.spec.meets; if (!M) return; const free = this.traffic.slice();
    for (const m of M) { const i = free.findIndex((c) => (c.kind === 2) === !!m.lorry); if (i < 0) continue; const c = free.splice(i, 1)[0]; c.way = { R: d.route, lane: m.lane, home: c.s, dir: c.dir, go: m.at - RUN, end: d.spec.bridge ? (m.at < d.spec.bridge[0] ? (m.dir > 0 ? d.spec.bridge[0] : -Infinity) : m.dir < 0 ? d.spec.bridge[1] : Infinity) : m.dir * Infinity }; c.dir = m.dir; c.cruise0 = c.cruise; c.cruise = m.v; c.v = m.v; c.knocked = 0; c.s = startOf(m); this.placeTraffic(c); }
    for (const c of free) { for (let k = 0; k < 12 && c.pos.distanceTo(d.route[10].p) < 420; k++) { c.s += 120 * c.dir; this.placeTraffic(c); } }
  }
  /** Back to its round on the county road, where nobody is looking. */
  private unstage(c: TrafficCar, far = 0) { if (!c.way) return; c.s = c.way.home; c.dir = c.way.dir; c.way = undefined; c.cruise = c.cruise0!; c.v = c.cruise; c.knocked = 0; this.placeTraffic(c); for (let k = 0; k < 20 && c.pos.distanceTo(this.car.pos) < far; k++) { c.s += 150; this.placeTraffic(c); } }
  /** Boards and props back up for an event. */
  private tidy() { for (const s of this.signs) s.down = false; for (const p of this.props) { p.live = false; p.t = 0; p.pos.copy(p.home); p.quat.copy(p.homeQ); } }
  startLeap(name: LeapName) { this.newGame(); const l = (this.leap = new Leap(name, this.world.course)), f = l.line[2]; this.car.place(f.p.clone(), f.t, f.u); this.ri = this.safe = 2; this.grace = 0; this.tidy(); }
  /** Races still to be won before this event opens. */
  needs(n: EventName): DuelName[] { return n === 'final' && !this.done('final') /* once won it stays open */ ? (Object.keys(DUELS) as DuelName[]).filter((k) => k !== 'final' && !this.done(k)) : []; }
  /** ROUND UP: the most cows, and the time for them; the car makes no difference to the record. */
  herdBest: { n: number; t: number } | null = null; herd: Herd | null = null; private penPosts: Obstacle[] = [];
  startHerd(seed = 1 + Math.floor(Math.random() * 1e6)) { this.newGame({ course: 'harvest' }); this.tidy(); this.herd = new Herd(this.cows.slice(1, 13), seed); this.herdSpot(); this.grace = 0; }
  private herdSpot() { const { x, z } = HERD.start; this.putBack({ ...this.world.course.routes.harvest[0], p: new Vector3(x, this.groundY(x, z) + 0.1, z), t: new Vector3(0.87, 0, 0.5).normalize(), r: new Vector3(-0.5, 0, 0.87).normalize(), u: new Vector3(0, 1, 0), kind: 'dirt' } as Frame, 1); }
  private endHerd() { this.herd?.restore(); this.herd = null; }
  /** FRESH FISH: the most crates, and the time for them, whatever the car. */
  fishBest: { n: number; t: number } | null = null; fish: Fish | null = null;
  startFish() { this.newGame({ course: 'harbor' }); this.tidy(); this.fish = new Fish(this.world.course); this.putBack(this.fish.start, 1); this.grace = 0; }
  private updateFish(dt: number) {
    const f = this.fish!; for (const now of f.update(dt, this.car, this.mode === 'drive')) { this.emit({ type: 'fish', now }); if (now === 'light') this.emit({ type: 'light' }); if (now === 'go') { this.emit({ type: 'start' }); this.emit({ type: 'msg', text: 'GO!', sub: 'TO THE FARMS, EITHER WAY', tone: 'info' }); } if (now === 'finish') { const b = this.fishBest; f.first = !this.done('fish') && f.medal > 0; if (f.first) this.fresh = 'van'; f.record = f.arrived && f.count > 0 && (!b || f.count > b.n || (f.count === b.n && f.t < b.t)); if (f.record) this.fishBest = { n: f.count, t: f.t }; this.emit({ type: 'finish', win: f.medal > 0 }); } }
  }
  /** BOWL OVER: the most points, and the time for them, whatever the car. */
  bowlBest: { n: number; t: number } | null = null; bowl: Bowl | null = null;
  startBowl() { this.newGame({ course: 'harvest' }); this.tidy(); this.bowl = new Bowl(this.props.filter((p) => p.kind === 'pin'), (x, z) => this.world.height(x, z)); this.bowlSpot(BOWL.start.x, BOWL.start.z, BOWL.start.way); this.grace = 0; }
  private bowlSpot(x: number, z: number, way: number) { const t = new Vector3(Math.cos(way), 0, Math.sin(way)); this.putBack({ ...this.world.course.routes.harvest[0], p: new Vector3(x, this.groundY(x, z) + 0.1, z), t, r: new Vector3(-t.z, 0, t.x), u: new Vector3(0, 1, 0), kind: 'dirt' } as Frame, 1); }
  private endBowl() { this.bowl?.put(true); this.bowl = null; }
  private updateBowl(dt: number) {
    const b = this.bowl!; for (const now of b.update(dt)) {
      if (now === 'light') this.emit({ type: 'light' }); else if (now === 'go') { this.emit({ type: 'start' }); this.emit({ type: 'msg', text: 'GO!', sub: 'A WHOLE RACK AT ONCE COUNTS DOUBLE', tone: 'info' }); }
      else if (now === 'finish') { const t = Math.min(b.t, BOWL.time), o = this.bowlBest; b.first = !this.done('bowl') && b.medal > 0; if (b.first) this.fresh = 'rod'; b.record = b.score > 0 && (!o || b.score > o.n || (b.score === o.n && t < o.t)); if (b.record) this.bowlBest = { n: b.score, t }; this.emit({ type: 'finish', win: b.medal > 0 }); }
      else { this.emit({ type: 'rack', strike: now.strike }); this.emit({ type: 'msg', text: now.strike ? 'STRIKE!' : 'ALL DOWN', sub: now.strike ? `${RACKS[now.rack].name}: ${now.pins} X 2` : `${RACKS[now.rack].name}: ${now.pins}`, tone: now.strike ? 'good' : 'info' }); }
    }
  }
  /** WATERWORKS: see pipe.ts. The road is always there, the rigs only during the event. */
  tube!: Tube; pipe: Pipe | null = null; /** Best time in each car. */ pipeBests: Partial<Record<CarName, number>> = {}; get pipeBest(): number | null { return this.pipeBests[this.carName] ?? null; }
  private layPipe() { const T = (this.tube = new Tube(this.world)); T.build(this.world, this.statics); this.world.pipe = T; for (const _ of RIGS) { this.prop('rig', 0, 0, 0); const p = this.props.at(-1)!; p.home.y = p.pos.y = -900; } }
  startPipe() { this.newGame({ course: 'quarry' }); this.tidy(); this.pipe = new Pipe(this.tube, this.props.filter((p) => p.kind === 'rig')); this.pipeSpot(this.tube.line[2]); this.grace = 0; }
  /** From a standstill, in the middle of the road. */
  private pipeSpot(f: Frame) { this.putBack(f, 1); this.car.place(f.p.clone(), f.t, f.u); this.pipe!.spot = this.tube.locate(this.car.pos); }
  private endPipe() { this.pipe?.away(); this.pipe = null; }
  private updatePipe(dt: number) {
    const p = this.pipe!; for (const now of p.update(dt, this.mode === 'drive')) {
      if (now === 'light') this.emit({ type: 'light' }); if (now === 'go') this.emit({ type: 'start' }); if (now === 'passed') this.emit({ type: 'passed', ahead: true });
      if (now === 'missed') { this.pipeSpot(p.back()); break; }
      if (now === 'finish') { p.record = p.arrived && (this.pipeBest === null || p.t < this.pipeBest); if (p.record) this.pipeBests[this.carName] = p.t; this.emit({ type: 'finish', win: p.medal > 0 }); }
    }
  }
  startEvent(name: EventName) { if (name === 'pipe') this.startPipe(); else if (name === 'bowl') this.startBowl(); else if (name === 'fish') this.startFish(); else if (name === 'herd') this.startHerd(); else if (name in DUELS) this.startDuel(name as DuelName); else this.startLeap(name as LeapName); }
  /** The event under way or just over. */
  get eventName(): EventName | null { return (this.duel ?? this.leap ?? this.herd ?? this.fish ?? this.bowl ?? this.pipe)?.name ?? null; }
  /** The event just left: the menu can start it over until the player goes elsewhere by map or starts another game. */
  last: EventName | null = null;
  /** Back to free driving from where the car is. */
  leaveEvent() { const n = this.eventName; if (!n) return; this.last = n; if (this.mode !== 'drive') this.respawn(); this.endHerd(); this.fish = null; this.endPipe(); this.endBowl(); if ((this.duel?.spec as DuelSpec | undefined)?.quiet) for (const c of this.traffic) { this.placeTraffic(c); if (c.pos.distanceTo(this.car.pos) < 160) { c.s += 320 * c.dir; this.placeTraffic(c); } } /* the county's cars come back out of reach */ this.duel = null; this.leap = null; this.race = null; this.lastRoad = null; this.lost = 0; this.armed = false; this.grace = 2; if (this.fresh) this.setCar(this.fresh); this.fresh = null; }
  /** A car just won and not driven yet: the player leaves the event in it. */
  fresh: CarName | null = null;
  /** Places driven past: the map leads back to them. */
  known = new Set<PlaceName>();
  get canTravel() { return this.free && this.mode === 'drive'; }
  /** Straight to a place already found, standing on the road there. */
  travel(n: PlaceName) {
    const q = this.places.find((k) => k.name === n)!; if (!this.canTravel || !this.known.has(n)) return false; this.putBack(q.f, 1); this.last = null; this.lastRoad = null; this.lost = 0; this.stop = null; this.stopT = 0; return true;
  }
  private find() { const p = this.car.pos; for (const q of this.places) if (!this.known.has(q.name) && Math.hypot(p.x - q.f.p.x, p.z - q.f.p.z) < 14 && Math.abs(p.y - q.f.p.y) < 6) { this.known.add(q.name); this.emit({ type: 'place', title: q.title }); } }
  /** Cars can be changed anywhere in free driving, moving or not, and once an event is over. */
  get canSwap() { return this.mode === 'drive' && (this.free || this.eventPhase === 'done'); }
  /** A rival's car goes to whoever has beaten them, in any car; an extra's car to whoever has a medal there. */
  won(c: CarName) { const f = (CARS[c] as CarSpec).from; return !f || (f === 'stunts' ? this.medals === STUNTS.length : f === 'all' ? this.bays.every((b) => this.done(b.name)) : this.done(f) > 0); }
  /** Stunts with a medal. */
  get medals() { return STUNTS.filter((n) => this.done(n)).length; }
  /** Cars that several events win together: those won by the event just over. */
  gifts: CarName[] = []; private had: CarName[] | null = null;
  private give() { const all = CAR_NAMES.filter((c) => ['stunts', 'all'].includes((CARS[c] as CarSpec).from ?? '') && this.won(c)); if (this.eventPhase === null) { this.had = null; this.gifts = []; } else if (this.eventPhase !== 'done') { this.had = all; this.gifts = []; } else if (this.had) { this.gifts = all.filter((c) => !this.had!.includes(c)); this.had = null; if (this.gifts.length) this.fresh = this.gifts.at(-1)!; } }
  /** Cars to try without having won them (`?car=` in the address). */
  lent = new Set<CarName>();
  owns(c: CarName) { return this.lent.has(c) || this.won(c); }
  get garage() { return CAR_NAMES.filter((c) => this.owns(c)); }
  setCar(c: CarName) { this.carName = this.owns(c) ? c : 'red'; this.car.tune = tuneOf(this.carName); }
  /** The next car the player owns. */
  swapCar(d: number) { const own = this.garage, was = this.carName; if (own.length > 1) this.fresh = null; this.setCar(own[(own.indexOf(was) + d + own.length) % own.length]); return this.carName !== was; }
  /** 0 not done, 1 won or bronze, 2 silver, 3 gold: the best of all cars. */
  done(n: EventName) { if (n === 'pipe') return Math.max(...CAR_NAMES.map((c) => pipeMedal(this.pipeBests[c] ?? Infinity))); if (n === 'bowl') return BOWL.medals.filter((m) => (this.bowlBest?.n ?? 0) >= m).length; if (n === 'herd') return HERD.medals.filter((m) => (this.herdBest?.n ?? 0) >= m).length; if (n === 'fish') return FISH.medals.filter((m) => (this.fishBest?.n ?? 0) >= m).length; return Math.max(...CAR_NAMES.map((c) => { const r = this.records[c]; if (n in DUELS) return r.duels[n as DuelName] !== undefined ? 1 : 0; const m = r.leaps[n as LeapName] ?? 0; return LEAPS[n as LeapName].medals.filter((q) => m >= q).length; })); }
  /** Lights still on, or the result is up: the car does not answer. */
  get eventPhase() { return this.duel?.phase ?? this.leap?.phase ?? this.herd?.phase ?? this.fish?.phase ?? this.bowl?.phase ?? this.pipe?.phase ?? null; }
  private updateLeap(dt: number) {
    const l = this.leap!; if (this.mode === 'drive') { this.follow(l.line, dt); const i = l.side(this.ri, this.car); if (i !== this.ri) { if (this.safe === this.ri) this.safe = i; this.ri = i; } l.i = i; } if (l.fell) { l.fell = false; if (this.mode === 'drive') this.respawn(); } for (const now of l.update(dt, this.mode === 'drive')) {
      this.emit(now.e === 'light' ? { type: 'light' } : { type: 'leap', now });
      if (now.e === 'go') { this.emit({ type: 'start' }); this.emit({ type: 'msg', text: 'GO!', sub: l.spec.unit === 'M' ? `${l.marks.length} ${l.spec.noun} - EVERY METRE COUNTS` : l.spec.brief[0], tone: 'info' }); }
      if (now.e === 'miss') this.emit({ type: 'msg', text: now.note ? 'MISSED' : 'NO LEAP', sub: now.note ?? `JUMP ${now.slot + 1}: 0${l.spec.unit}`, tone: 'bad' });
      if (now.e === 'leap') this.emit({ type: 'msg', text: l.spec.unit === 'M' ? `${now.dist.toFixed(1)}M` : `+${now.dist}`, sub: now.note ? `${now.note}  ${Math.round(now.kph)} KPH` : `TAKE-OFF ${Math.round(now.kph)} KPH`, tone: 'good' });
      if (now.e === 'done') { if (l.total > (this.leapBest[l.name] ?? 0)) { this.leapBest[l.name] = l.total; this.leapMarks[l.name] = l.marks.map((m) => m ?? 0); l.record = true; } this.emit({ type: 'msg', text: '', tone: 'info' }); this.emit({ type: 'finish', win: l.medal > 0 }); }
    }
  }
  private updateHerd(dt: number) {
    const h = this.herd!; for (const now of h.update(dt)) { this.emit({ type: 'herd', now }); if (now === 'light') this.emit({ type: 'light' }); if (now === 'go') { this.emit({ type: 'start' }); this.emit({ type: 'msg', text: 'GO!', sub: 'DRIVE THEM INTO THE PEN', tone: 'info' }); } if (now === 'in') this.emit({ type: 'passed', ahead: true }); if (now === 'finish') { const t = Math.min(h.t, HERD.time), b = this.herdBest; h.first = !this.done('herd') && h.medal > 0; if (h.first) this.fresh = 'pickup'; h.record = h.count > 0 && (!b || h.count > b.n || (h.count === b.n && t < b.t)); if (h.record) this.herdBest = { n: h.count, t }; } if (now === 'finish') this.emit({ type: 'finish', win: h.medal > 0 }); }
  }
  private updateDuel(dt: number) {
    const d = this.duel!; for (const e of d.update(dt, this.car, this.mode === 'drive')) {
      if (e === 'light') this.emit({ type: 'light' });
      if (e === 'go') { this.emit({ type: 'start' }); this.emit({ type: 'msg', text: 'GO!', sub: d.spec.head < 0 ? `STAY AHEAD TO ${d.spec.goal}` : `BEAT ${d.spec.pack ? 'THEM ALL' : d.spec.rival.name} TO ${d.spec.goal}`, tone: 'info' }); }
      if (e === 'gate') this.emit({ type: 'checkpoint' });
      if (e === 'pass' || e === 'passed') this.emit({ type: 'passed', ahead: e === 'pass' });
      if (e === 'wreck') { const f = d instanceof Pack ? d.fallen! : d.foes[0]; this.emit({ type: 'wreck', pos: f.car.pos.clone(), own: f.own }); this.emit({ type: 'msg', text: `${f.name} IS OFF!`, tone: 'good' }); }
      if (e === 'finish') { const won = d.spec.prize; d.prize = d.win && !!won && !this.won(won); if (d.prize) this.fresh = won!; if (d.win) this.duelBest[d.name] = Math.min(d.t, this.duelBest[d.name] ?? Infinity); this.emit({ type: 'msg', text: '', tone: 'info' }); this.emit({ type: 'finish', win: d.win }); }
    }
    if (this.mode === 'drive' && !d.me.off && this.car.grounded >= 2) this.safe = d.me.i;
    this.lost = d.me.off && Math.abs(d.me.lane) > 60 ? this.lost + dt : 0;
  }
  private hitRivals(D: Duel) {
    const F = D.foes; if (this.grace <= 0) for (const f of F) if (f.out <= 0) this.collide(this.car, f.car, true);
    for (let i = 0; i < F.length; i++) for (let k = 0; k < i; k++) if (F[i].out <= 0 && F[k].out <= 0 && F[i].calm <= 0 && F[k].calm <= 0) this.collide(F[i].car, F[k].car, false);
  }
  private collide(a: Vehicle, b: Vehicle, mine: boolean) {
    const d = tA.subVectors(a.pos, b.pos); if (d.lengthSq() > 30 || Math.abs(d.y) > 1.6) return;
    if (!overlap(a.pos, a.fwd, 2.08, 0.9, b.pos, b.fwd, 2.08, 0.9, tD)) return;
    a.pos.addScaledVector(tD, 0.012); b.pos.addScaledVector(tD, -0.012); const vn = -tC.subVectors(a.vel, b.vel).dot(tD); if (vn <= 0) return;
    // Equal cars share the blow, a heavy one takes less of it; it lands between them, so a tap behind the wheel turns the other car.
    const ha = a.heavy, hb = b.heavy, j = tE.copy(tD).multiplyScalar(vn * ((1.2 * ha * hb) / (ha + hb)) * MASS), arm = tB.subVectors(b.pos, a.pos).multiplyScalar(0.25); arm.y = 0; a.impulse(tA.copy(j).multiplyScalar(1 / ha), arm); b.impulse(j.multiplyScalar(-1 / hb), arm.negate());
    if (!mine) return; if (vn > 9 * ha && this.mode === 'drive') this.crash(vn); else if (vn > 0.6) this.emit({ type: 'bump', force: vn * 1.5 });
  }
  /** Time allowed for leg k of a course: generous at first, tighter every lap in a RACE game. */
  legTime(n: CourseName, k: number) { return Math.round(this.par[n].legs[k] * RACE.slack[Math.min(this.laps, RACE.slack.length - 1)]) + (k ? 0 : 6); }
  /** Driven past the next checkpoint, or the finish, on the outside: it does not count until it is gone through. */
  get missedGate() { const r = this.race; if (!r || r.pre || this.over) return false; const n = this.world.course.routes[r.route].length - 1, d = (this.ri - (this.cpI[r.route][r.cp] ?? n) + n) % n; return d > 4 && d < n / 3; }
  /** Laps this RACE game goes to: beating the first challenger adds the last one. */
  get lapsDue() { return Math.min(RACE.most, RACE.laps + this.rivalWins[this.course]); }

  private timeline(r: Frame[], max: number) {
    const v = speedProfile(r, 0.75, max, 27), out = new Float32Array(r.length);
    let cur = 25;
    for (let i = 1; i < r.length; i++) {
      const ds = r[i].s - r[i - 1].s;
      cur = Math.min(v[i], Math.sqrt(cur * cur + 2 * 5 * ds));
      out[i] = out[i - 1] + ds / cur;
    }
    return out;
  }

  // ------------------------------------------------------------------ setup
  private spawnTraffic() {
    const R = rng(7), colors = [0x3d6fd1, 0x3f9b57, 0xe8e2d2, 0xd98a2b, 0x7c4aa8, 0x4bb3c4, 0x8c2f39, 0xf0c93c];
    for (let i = 0; i < TRAFFIC; i++) {
      const kind = [0, 1, 0, 2][i % 4];
      this.traffic.push({
        kind, color: colors[i % colors.length], dir: i % 2 ? -1 : 1, s: 160 + (i / TRAFFIC) * (this.mainLen - 220), v: 0,
        cruise: (kind === 2 ? 17 : 21) + R() * 5, hl: kind === 2 ? 3.6 : 2.2,
        pos: new Vector3(), quat: new Quaternion(), fwd: new Vector3(1, 0, 0), vel: new Vector3(), ang: new Vector3(), knocked: 0, stop: 0,
      });
    }
    this.traffic.forEach((c) => { c.v = c.cruise; this.placeTraffic(c); });
  }
  private placeTraffic(c: TrafficCar) {
    if (c.way?.gone) { c.pos.y = -90; return; } const m = c.way?.R ?? this.ring, L = m[m.length - 1].s;
    c.s = ((c.s % L) + L) % L;
    let i = Math.floor((c.s / L) * (m.length - 1));
    while (i > 0 && m[i].s > c.s) i--;
    while (i < m.length - 2 && m[i + 1].s < c.s) i++;
    const a = m[i], b = m[i + 1], k = (c.s - a.s) / (b.s - a.s);
    const t = tA.lerpVectors(a.t, b.t, k).normalize(), u = tB.lerpVectors(a.u, b.u, k), r = tC.crossVectors(t, u).normalize();
    c.pos.lerpVectors(a.p, b.p, k).addScaledVector(r, c.way ? c.way.lane : 2.9 * c.dir);
    if (c.dir < 0) { t.negate(); r.negate(); }
    c.fwd.copy(t); basis(c.quat, t, u.crossVectors(r, t).normalize(), r);
    c.vel.copy(t).multiplyScalar(c.v);
  }
  private spawnCows() {
    const R = rng(21);
    const add = (x: number, z: number, roam: number, golden = false) => this.cows.push({
      x, z, y: 0, hx: 1, hz: 0, vx: 0, vy: 0, vz: 0, heading: R() * 6.28, home: [x, z, roam], t: R() * 5, state: 'graze', mooT: 2 + R() * 8, callT: 0, phase: R() * 6, golden,
    });
    add(BARN.x - 16, BARN.z - 14, 4); // the one by the barn, of course
    for (let i = 0; i < 12; i++) add(lerp(PASTURE.x0 + 12, PASTURE.x1 - 12, (i % 4) / 3 + R() * 0.08), lerp(PASTURE.z0 + 12, PASTURE.z1 - 12, Math.floor(i / 4) / 2), 14);
    for (let i = 0; i < 5; i++) add(-120 + R() * 70, -230 + R() * 50, 16);
    add(PLAZA.x + 7, PLAZA.z + 7, 3, true);
  }
  private prop(kind: PropKind, x: number, z: number, yaw: number) {
    const h = { bale: 0.75, fence: 0.6, cone: 0.35, sign: 1.1, pin: 0, rig: 0 }[kind], y = this.groundY(x, z) + h;
    const q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw), p = new Vector3(x, y, z);
    this.props.push({ kind, pos: p, quat: q, vel: new Vector3(), ang: new Vector3(), live: false, home: p.clone(), homeQ: q.clone(), r: { bale: 0.9, fence: 1.6, cone: 0.35, sign: 0.6, pin: 0.4, rig: 3 }[kind], t: 0, rest: h });
  }
  /** Top drivable surface under a point. */
  groundY(x: number, z: number, from = 40) {
    tA.set(x, this.world.height(x, z) + from, z);
    const h = this.world.raycast(tA, DOWN, from + 0.5, scratch, false) ? tA.y - scratch.t : -1e9;
    return Math.max(h, this.world.height(x, z));
  }
  private spawnProps() {
    const { x0, x1, z0, z1 } = PASTURE;
    for (let x = x0 + 2; x < x1; x += 4) { this.prop('fence', x, z0, 0); this.prop('fence', x, z1, 0); }
    for (let z = z0 + 2; z < z1; z += 4) { this.prop('fence', x0, z, Math.PI / 2); this.prop('fence', x1, z, Math.PI / 2); }
    const R = rng(5);
    for (const [cx, cz, n] of [[-725, 165, 12], [130, 220, 12], [-445, -265, 10], [-475, 310, 7]]) for (let i = 0; i < n; i++) this.prop('bale', cx + (R() - 0.5) * 120, cz + (R() - 0.5) * 100, R() * 3);
    for (let i = 0; i < 8; i++) this.prop('cone', 650 + i * 9, i % 2 ? 607.8 : 592.2, 0);
    for (let i = 0; i < 8; i++) this.prop('cone', -520 - i * 8, i % 2 ? -922 : -938, 0);
    for (let i = 0; i < 6; i++) this.prop('cone', 240 - i * 9, i % 2 ? 591.8 : 608.2, 0);
    for (let i = 0; i < 4; i++) this.prop('sign', 142 - i * 40, -262 - i * 26, 0);
    for (const _ of RACKS.flatMap((k) => k.pins)) { this.prop('pin', 0, 0, 0); const p = this.props.at(-1)!; p.home.y = p.pos.y = -90; } // out of sight until BOWL OVER
  }

  // ------------------------------------------------------------------ frame update
  update(dt: number, c: Controls) {
    dt = Math.min(dt, 0.1);
    this.time += dt; this.modeT += dt;
    if (this.mode !== 'replay') { this.updateCows(dt); this.updateProps(dt); } // the replay shows the recording; the world waits
    if (this.mode === 'replay') {
      const at = this.history.length - 1 - this.crashAge, was = this.replayI;
      this.replayI += dt * 60 * 0.85;
      for (let i = Math.floor(was) + 1; i <= Math.min(this.replayI, this.history.length - 1); i++) for (const pos of this.history[i].hits) this.emit({ type: 'prop', pos });
      if (was < at && this.replayI >= at) this.emit({ type: 'boom', pos: this.crashPos.clone() });
      if (this.replayI >= this.history.length - 1) this.respawn();
      return;
    }
    this.updateTraffic(dt); const D = this.duel; if (D?.spec.meets) D.cars = this.traffic.filter((c) => c.way && !c.way.gone && c.knocked <= 0).map((c) => ({ s: c.s, lane: c.way!.lane, v: c.v * c.dir, half: c.hl, wide: c.kind === 2 ? 1.1 : 0.92 })); const plan = D?.drives(dt, this.car);
    this.acc += dt;
    while (this.acc >= DT) {
      this.acc -= DT;
      const input = this.mode === 'crash' ? COAST : this.eventPhase === 'done' ? { ...c, throttle: 0, brake: this.car.speed > 1 ? 0.8 : 0, hand: this.car.speed <= 1 } /* the brake is also reverse: once stopped, the handbrake holds it */ : this.eventPhase === 'grid' ? { ...c, throttle: 0, brake: 0, steer: 0, hand: true } : c;
      const wasAir = this.car.airTime, wasLoop = this.car.onLoop;
      this.car.broken = this.mode === 'crash'; this.car.step(input);
      this.grace = Math.max(0, this.grace - DT);
      this.hitTraffic(this.car); if (D) { D.foes.forEach((f, i) => f.car.step(plan![i])); this.hitRivals(D); if (D.spec.meets && D.out === 0 && D.calm === 0) this.hitTraffic(D.car); } if (this.pipe) this.pipe.step(this.car, DT, this.mode === 'drive'); else this.tube.follow(this.car, DT);
      if (this.mode === 'drive') this.rules(wasAir, wasLoop);
      if (this.leap && this.mode === 'drive') this.leap.step(this.car, DT); if (this.mode === 'drive') this.fish?.step(this.car, DT); if (this.bowl) { this.bowl.step(this.car, DT); for (const pos of this.bowl.struck.splice(0)) this.emit({ type: 'prop', pos }); }
      this.car.impact = 0;
    }
    this.snapT += dt;
    if (this.snapT >= 1 / 60) { this.snapT %= 1 / 60; this.record(); }
    if (this.herd) this.updateHerd(dt); else if (this.fish) this.updateFish(dt); else if (this.bowl) this.updateBowl(dt); else if (this.pipe) this.updatePipe(dt); else if (this.leap) this.updateLeap(dt); else if (D) { this.updateDuel(dt); for (const f of D.foes) f.car.impact = 0; } else if (this.mode === 'drive') this.updateRace(dt);
    this.give();
    if (this.mode === 'crash' && this.modeT > 1.3) this.setMode('replay');
    const at = this.free && this.mode === 'drive' && Math.abs(this.car.speed) < 1.2 ? this.bays.find((b) => inBay(b, this.car.pos)) ?? null : null; this.stopT = at ? this.stopT + dt : 0; this.stop = this.stopT > 0.25 ? at : null; if (this.free && this.mode === 'drive') this.find();
  }
  /** Nothing but the county: no RACE game, no event. */
  get free() { return !this.demo && !this.timed && !this.duel && !this.leap && !this.herd && !this.fish && !this.bowl && !this.pipe; }
  /** Course whose checkpoint gates are standing. */
  get gates(): CourseName | null { return this.duel || this.leap || this.herd || this.fish || this.bowl || this.pipe ? null : this.race?.route ?? (this.timed ? this.course : null); }
  /** Interpolation factor for rendering. */
  get alpha() { return this.acc / DT; }
  setMode(m: Mode) { this.mode = m; this.modeT = 0; if (m === 'replay') this.replayI = Math.max(0, this.history.length - 60 * 5.5); }

  private crashAge = 0;
  /** True once the replay has reached the explosion. */
  get exploded() { return this.mode === 'crash' || (this.mode === 'replay' && this.replayI >= this.history.length - 1 - this.crashAge); }
  private record() {
    if (this.mode === 'crash') this.crashAge++;
    const old = this.history.at(-1);
    this.history.push({
      props: this.props.map((p, i) => { const q = old?.props[i]; return q && q.p.equals(p.pos) && q.q.equals(p.quat) ? q : { p: p.pos.clone(), q: p.quat.clone() }; }),
      cows: this.cows.map((c) => ({ ...c })), signs: this.signs.map((s) => s.down), hits: this.hits.splice(0),
      car: { p: this.car.pos.clone(), q: this.car.quat.clone(), stop: this.car.braking }, jets: this.car.jets.level, steer: this.car.steer, spin: this.car.wheels[0].spin, v: this.car.speed,
      traffic: this.traffic.map((t) => ({ p: t.pos.clone(), q: t.quat.clone(), stop: t.stop > 0 })), foes: this.duel ? this.duel.foes.map((f) => ({ p: f.car.pos.clone(), q: f.car.quat.clone(), stop: f.car.braking })) : [],
    });
    if (this.history.length > 420) this.history.shift();
  }

  private rules(wasAir: number, wasLoop: boolean) {
    const car = this.car, w = car.wheels.find((q) => q.contact);
    if (car.nose && car.impact > 9) this.noseDive = true;
    const k = this.climb; if (car.onLoop) { if (!wasLoop && !k.over) { k.v = car.speed; k.told = false; } if (car.up.y < 0.6) k.over = true; } if (w && car.up.y > 0.8) k.over = false;
    if (k.over && k.v < this.overKph / 3.6 && !this.leap) { if (car.impact > 9) this.stalled = true; else if (car.onLoop && !k.told && car.vel.dot(car.fwd) < -1) { k.told = true; this.tooSlow(); } } // fell off the top, or rolled back down
    if (this.world.inGap(car.pos)) { this.crash(12); return; }
    if (car.wet) { this.crash(12); this.emit({ type: 'splash', pos: car.pos.clone() }); return; }
    if (car.impact > 9 || car.stuckT > 1.2) { this.crash(car.impact); return; }
    if (car.impact > 1.5) this.emit({ type: 'bump', force: car.impact });
    if (w?.hit.frame && car.up.y > 0.8 && (w.hit.frame.kind !== 'ramp' && w.hit.frame.kind !== 'loop')) this.noteRoad(w.hit.frame);
    if (car.airTime > 0) this.airPeak = Math.max(this.airPeak, car.airTime);
    else if (wasAir > 0) {
      if (this.airPeak > 0.25) this.emit({ type: 'land', force: this.airPeak });
      if (this.airPeak > 0.7) this.addScore(`JUMP ${this.airPeak.toFixed(1)} SEC`, Math.round(this.airPeak * 100) * 5);
      this.airPeak = 0;
    }
    if (car.onLoop && car.up.y < -0.85) this.loopRide = 1;
    if (this.loopRide && !car.onLoop && !wasLoop && car.up.y > 0.95 && car.grounded === 4) { this.loopRide = 0; this.addScore('LOOP', 1000); }
    if (car.airTime > 0.5) this.loopRide = 0;
    // start / finish line: only a RACE game has a clock; in free driving the gates are scenery
    if (!this.timed) return; const n = this.course;
    const f = this.world.course.routes[n][0], d = tA.subVectors(car.pos, f.p), a = d.dot(f.t), was = this.prevA[n], close = Math.abs(d.dot(f.r)) < 9 && Math.abs(d.y) < 5, far = d.length() > 40;
    if (close && was < 0 && was > -6 && a >= 0 && a < 6 && this.armed) this.crossLine(n);
    this.prevA[n] = close ? a : NaN; if (far) this.armed = true;
  }
  /** The best lap of a course in any car. */
  fastest(n: RouteName): { t: number; car: CarName } | null { return CAR_NAMES.reduce<{ t: number; car: CarName } | null>((a, car) => { const t = this.bests[car][n]; return t !== undefined && (!a || t < a.t) ? { t, car } : a; }, null); }
  /** The event that wins a car, and what it takes there. */
  wonBy(c: CarName) { const f = (CARS[c] as CarSpec).from; if (f === 'stunts') return 'A MEDAL IN EVERY STUNT IN FREE'; if (f === 'all') return 'ALL EVENTS AND EXTRAS IN FREE'; const b = f && this.bays.find((q) => q.name === f); return b ? `${b.extra ? 'MEDAL AT' : 'WIN'} ${b.title} IN FREE` : ''; }
  /** Points exist only in a RACE game. */
  addScore(text: string, pts: number) { if (!this.timed || this.over) return; this.score += pts; this.emit({ type: 'score', text, pts }); }

  private roadIndex = new Map<Frame, { frames: Frame[]; i: number }>();
  /** Every road a car can be put back on: the way through the waterworks is one with the roads to and from it. */
  private lanesOf: { frames: Frame[] }[] | null = null;
  private get lanes() { if (!this.lanesOf) { const R = this.world.course.roads, by = (n: string) => R.find((r) => r.name === n)!.frames, own = ['works', 'weir']; this.lanesOf = [...R.filter((r) => !own.includes(r.name)), { frames: [...by('works'), ...this.tube.road, ...by('weir')] }]; } return this.lanesOf; }
  private noteRoad(f: Frame) {
    if (!this.roadIndex.size) for (const r of this.lanes) r.frames.forEach((q, i) => this.roadIndex.set(q, { frames: r.frames, i }));
    const e = this.roadIndex.get(f);
    if (e) this.lastRoad = { ...e, dir: this.car.fwd.dot(f.t) >= 0 ? 1 : -1 };
  }

  crash(force: number) {
    if (this.mode !== 'drive' || this.eventPhase === 'done') return;
    this.crashPos.copy(this.car.pos); this.crashAge = 0;
    if (this.race) this.race.crashes++; this.leap?.crashed(); this.fish?.crashed(); if (this.pipe) this.pipe.wrecks++;
    this.emit({ type: 'crash', pos: this.car.pos.clone(), force });
    this.setMode('crash');
  }
  /** Back to the course being driven; with no course under way, back to the road last driven. */
  respawn() {
    if (this.herd) return this.herdSpot(); if (this.pipe) return this.pipeSpot(this.pipe.back());
    if (this.bowl) { const { x, z } = this.car.pos, f = this.car.fwd, G = GREEN; return this.bowlSpot(clamp(x, G.x0, G.x1), clamp(z, G.z0, G.z1), Math.atan2(f.z, f.x)); } // on its wheels again where it is
    if (this.leap) { const l = this.leap; if (this.mode === 'drive' && l.pending) return; const i = (this.ri = this.safe = l.back(this.safe)), f = l.line[i]; this.lost = 0; this.putBack(f, 1); this.car.place(f.p.clone(), f.t, f.u, 12); return; } // rolling, in the middle of the road
    if (this.duel) { const d = this.duel, i = (this.safe = d.back(this.safe)); this.lost = 0; this.putBack(d.route[i], 1); this.grace = 0.8; d.me.i = i; const s = d.route[i].s; for (const c of this.traffic) if (c.way && (c.knocked > 0 || (c.s > s - 15 && c.s < s + 70))) { c.way.gone = true; c.knocked = 0; this.placeTraffic(c); } return; } // nothing stands where the player comes back
    const race = this.race;
    if (race) {
      const R = this.world.course.routes[race.route], n = R.length - 1, I = this.cpI[race.route]; let i = this.safe;
      // Never past a checkpoint that was missed by cutting across, nor back over the start line.
      if (!race.pre && race.cp >= I.length && i < n / 2) i = n; // the finish itself was missed
      if (!race.pre) i = clamp(i, 2, (I[race.cp] ?? n) - 12); else if (i < n / 2) i = R.findIndex((q) => q.s > R[n].s - 45);
      const hard = (k: number) => { const f = R[Math.min(k, n)]; return f.kind === 'ramp' || f.kind === 'loop'; }; while (i > 2 && Array.from({ length: 28 }, (_, k) => i + k).some(hard)) i--;
      this.ri = this.safe = i; this.lost = 0; return this.putBack(R[i], 1);
    }
    let L = this.lastRoad;
    if (!L || L.frames[L.i].p.distanceTo(this.car.pos) > 250) {
      let bd = Infinity;
      for (const r of this.lanes) r.frames.forEach((f, i) => {
        const d = f.p.distanceToSquared(this.car.pos);
        if (d < bd && f.kind !== 'ramp' && f.kind !== 'loop') { bd = d; L = { frames: r.frames, i, dir: this.car.fwd.dot(f.t) >= 0 ? 1 : -1 }; }
      });
    }
    const { frames, dir } = L!; let i = L!.i;
    // Leave a run-up if a ramp or the loop is just ahead.
    const n = frames.length, step = () => { i = clamp(i - dir, 0, n - 1); };
    const special = (k: number) => { const f = frames[k]; return !!f && (f.kind === 'ramp' || f.kind === 'loop' || f.gap); }; // the pier's drops are gaps without a ramp
    while ((special(i) || Array.from({ length: 28 }, (_, k) => i + k * dir).some(special)) && i > 0 && i < n - 1) step();
    if (frames[i - dir]?.gap || frames[i - 2 * dir]?.gap) i = clamp(i + 3 * dir, 0, n - 1); // no wheels over the edge behind
    this.putBack(frames[i], dir);
  }
  /** The speed that carries a car over the top. */
  private get overKph() { return this.tube.twisting ? TWIST.kph : 100; }
  private tooSlow() { this.emit({ type: 'msg', text: 'TOO SLOW!', sub: this.tube.twisting ? `${this.overKph} KPH OR MORE` : 'LOOPS: 100 KPH OR MORE', tone: 'bad' }); }
  private putBack(f: Frame, dir: 1 | -1) {
    this.fish?.stack.settle();
    const lane = f.kind === 'dirt' || this.tube.on(f) ? 0 : 2.8;
    const t = f.t.clone().multiplyScalar(dir), r = f.r.clone().multiplyScalar(dir);
    this.car.place(f.p.clone().addScaledVector(r, lane), t, f.u);
    for (const c of this.traffic) if (!c.way && c.pos.distanceTo(this.car.pos) < 40) { c.s += 140 * c.dir; this.placeTraffic(c); }
    this.grace = 2; this.history.length = 0; this.hits.length = 0; this.airPeak = 0; this.loopRide = 0; this.prevA = {} as Record<CourseName, number>;
    this.setMode('drive'); this.emit({ type: 'respawn' });
    if (this.noseDive) { this.noseDive = false; this.emit({ type: 'msg', text: 'TOO FAST!', sub: `TAKE JUMPS UNDER ${this.car.firm > 1 ? 140 : 120} KPH`, tone: 'bad' }); }
    this.climb.over = false; if (this.stalled) { this.stalled = false; this.tooSlow(); }
  }

  // ------------------------------------------------------------------ race
  private crossLine(name: CourseName) {
    this.armed = false; if (this.demo || this.over) return;
    const r = this.race; if (!r) return;
    if (!r.pre && r.cp >= this.cps[name].length) {
      this.laps++; this.addScore('LAP BONUS', Math.round(this.world.course.routes[name].at(-1)!.s) + Math.floor(r.left) * 100);
      const t = r.t, best = this.best[name], win = r.duel === name && t < this.rivalTime(name), ok = t <= this.par[name].qualify;
      if (best === undefined || t < best) this.best[name] = t;
      if (r.duel === name) {
        if (win) { this.rivalWins[name]++; this.addScore('CHALLENGER BEATEN', 5000); }
        this.emit({ type: 'finish', win }); if (win && this.laps < this.lapsDue) this.emit({ type: 'msg', text: 'EXTRA LAP!', sub: `${fmt(t)}  THE NEXT ONE IS FASTER`, tone: 'good' });
      } else {
        this.emit({ type: 'finish', win: ok }); this.emit({ type: 'msg', text: ok ? 'QUALIFIED!' : 'FINAL LAP', sub: ok ? `${fmt(t)}  RACE THE CHALLENGER` : `${fmt(t)}  NOT QUALIFIED`, tone: ok ? 'good' : 'info' });
      }
      if (this.laps >= this.lapsDue) { this.over = true; this.finished = t; return; }
      this.race = { t: 0, left: this.legTime(name, 0), cp: 0, route: name, duel: ok ? name : null, crashes: 0 }; // a win is always inside the qualifying time
    } else if (r.pre || r.t > 20) {
      this.race = { t: 0, left: !r.pre ? r.left : this.legTime(name, 0), cp: 0, route: name, duel: null, crashes: 0 }; this.course = name; this.ri = this.safe = 0;
      this.emit({ type: 'start' }); this.emit({ type: 'msg', text: 'GO!', sub: TITLES[name], tone: 'info' });
    }
  }
  /** Last place on a one-way road where the car was really driving. */
  private follow(L: Frame[], dt: number) {
    let b = Infinity, bi = this.ri; for (let i = Math.max(0, this.ri - 20); i < Math.min(L.length, this.ri + 60); i++) { const d = L[i].p.distanceToSquared(this.car.pos); if (d < b) { b = d; bi = i; } }
    this.ri = bi; const f = L[bi], o = tA.subVectors(this.car.pos, f.p); if (this.car.grounded >= 2 && Math.abs(o.dot(f.r)) < f.hw + 1 && Math.abs(o.dot(f.u)) < 2.5) this.safe = bi; this.lost = b > 75 ** 2 ? this.lost + dt : 0;
  }
  /** Follows the car along the course to announce turn-offs and notice when it has left. */
  private navigate(dt: number, name: CourseName) {
    const R = this.world.course.routes[name], n = R.length - 1, d2 = (i: number) => R[i].p.distanceToSquared(this.car.pos); let b = Infinity, bi = this.ri;
    const scan = (a: number, c: number, step: number) => { for (let i = a; i < c; i += step) { const j = ((i % n) + n) % n, d = d2(j); if (d < b) { b = d; bi = j; } } };
    scan(this.ri - 6, this.ri + 16, 1); if (b > 45 ** 2) scan(0, n, 4); this.ri = bi;
    // Remember the last place it was really driving on the course: that is where R and a crash put it back.
    const at = R[bi], o = tA.subVectors(this.car.pos, at.p); if (this.car.grounded >= 2 && Math.abs(o.dot(at.r)) < at.hw + 1 && Math.abs(o.dot(at.u)) < 2.5) this.safe = bi;
    this.lost = b > 60 ** 2 ? this.lost + dt : 0; const L = R[n].s; this.turn = null;
    for (const t of this.world.course.turns[name]) { const d = (t.s - R[bi].s + L) % L; if (d < 170) this.turn = { way: t.way, dist: d }; else if (d > L - 25) this.turn = { way: t.way, dist: 0 }; }
  }
  /** Where the player stands against the challenger: seconds and metres along the road, plus when ahead (no metres once the challenger is home), and how far to the right the challenger is. */
  get lead(): { sec: number; m: number | null; side: number } | null {
    const r = this.race; if (!r?.duel) return null; const R = this.world.course.routes[r.duel], T = this.rivalT[r.duel], n = R.length - 1, L = R[n].s, all = this.rivalTime(r.duel), at = R[this.ri], o = this.car.pos.clone().sub(at.p);
    let s = at.s + clamp(o.dot(at.t), -6, 6); if (!r.cp && s > L / 2) s -= L; else if (r.cp >= this.cps[r.duel].length && s < L / 2) s += L; // near the line, on which side of it
    const seek = (A: ArrayLike<number>, x: number) => { let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] <= x) lo = m; else hi = m; } return [lo, hi, clamp((x - A[lo]) / (A[hi] - A[lo] || 1), 0, 1)] as const; };
    const [i, j, q] = seek(R.map((f) => f.s), s), k = r.t / all, [a, b, p] = seek(T, k); return { sec: (T[i] + (T[j] - T[i]) * q) * all - r.t, m: k < 1 ? s - (R[a].s + (R[b].s - R[a].s) * p) : null, side: -1.8 - o.dot(at.r) };
  }
  rivalTime(n: RouteName) { return this.par[n].rival * RACE.step ** this.rivalWins[n]; }
  private updateRace(dt: number) {
    const r = this.race;
    this.rival = null; if (!r || this.over) { this.turn = null; this.lost = 0; return; }
    r.t += dt; r.left -= dt;
    const name = r.route, f = this.cps[name][r.cp]; this.navigate(dt, name);
    if (f && !r.pre) {
      const d = tA.subVectors(this.car.pos, f.p), along = d.dot(f.t);
      if (along > -2 && along < 8 && Math.abs(d.dot(f.r)) < 14 && Math.abs(d.y) < 9 && this.car.vel.dot(f.t) > 0) {
        r.cp++; const more = this.legTime(name, r.cp); r.left += more; this.addScore('CHECKPOINT', 500);
        this.emit({ type: 'checkpoint' }); this.emit({ type: 'msg', text: 'EXTENDED TIME', sub: `+${more} SEC`, tone: 'good' });
      }
    }
    if (r.left <= 0) { r.left = 0; this.over = true; this.emit({ type: 'timeup' }); return; }
    if (r.duel) {
      const R = this.world.course.routes[r.duel], T = this.rivalT[r.duel], k = r.t / this.rivalTime(r.duel);
      if (k < 1) {
        let lo = 0, hi = T.length - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] <= k) lo = m; else hi = m; }
        const a = R[lo], b = R[hi], q = (k - T[lo]) / (T[hi] - T[lo] || 1);
        const rv = { pos: new Vector3().lerpVectors(a.p, b.p, q), quat: new Quaternion(), gap: 0 };
        const t = tA.lerpVectors(a.t, b.t, q).normalize(), u = tB.lerpVectors(a.u, b.u, q), rt = tC.crossVectors(t, u).normalize();
        basis(rv.quat, t, u.crossVectors(rt, t).normalize(), rt);
        rv.pos.addScaledVector(u, 0.02).addScaledVector(rt, -1.8);
        this.rival = rv;
      }
    }
  }

  // ------------------------------------------------------------------ traffic
  private updateTraffic(dt: number) {
    for (const c of this.traffic) {
      if (c.knocked > 0) {
        c.knocked -= dt;
        c.vel.y -= 9.8 * dt; c.pos.addScaledVector(c.vel, dt);
        const g = this.groundY(c.pos.x, c.pos.z, 3);
        if (c.pos.y < g) { c.pos.y = g; c.vel.y = Math.abs(c.vel.y) * 0.25; const k = 1 - damp(1.8, dt); c.vel.x *= k; c.vel.z *= k; c.ang.multiplyScalar(k); }
        tQ.setFromAxisAngle(tA.set(0, 1, 0), c.ang.y * dt); c.quat.premultiply(tQ);
        if (c.knocked <= 0 && c.pos.distanceTo(this.car.pos) < 160) c.knocked = 0.5; // never pop out while watched
        if (c.knocked <= 0) { c.v = c.cruise; if (c.way) c.way.gone = true; this.placeTraffic(c); }
        continue;
      }
      if (c.way && !this.duel && c.pos.distanceTo(this.car.pos) > 260) this.unstage(c, 260);
      if (c.way) { if (c.way.gone) continue; const D = this.duel; if (D && Math.max(D.me.s, D.it.s) < c.way.go) continue; }
      let want = c.way && Number.isFinite(c.way.end) ? Math.min(c.cruise, Math.max(0, (c.way.end - c.s) * c.dir) * 0.5) : c.cruise;
      const see = (p: Vector3, v: number) => {
        const d = tA.subVectors(p, c.pos), a = d.dot(c.fwd);
        if (a > 0 && a < 10 + c.v * 1.3 && Math.abs(d.x * -c.fwd.z + d.z * c.fwd.x) < 2) want = Math.min(want, Math.max(0, v + (a - 9) * 0.6));
      };
      for (const o of this.traffic) if (o !== c && o.dir === c.dir && !o.knocked && !o.way === !c.way) see(o.pos, o.v);
      see(this.car.pos, Math.max(0, this.car.vel.dot(c.fwd)));
      if (this.duel && c.way) see(this.duel.car.pos, Math.max(0, this.duel.car.vel.dot(c.fwd)));
      const was = c.v; c.v += clamp(want - c.v, -9 * dt, 3 * dt); c.stop = was - c.v > 1.5 * dt || (c.v < 0.5 && want < 0.5) ? 0.25 : Math.max(0, c.stop - dt);
      c.s += c.v * c.dir * dt;
      this.placeTraffic(c); if (this.duel?.spec.quiet) c.pos.y = -90; else if ((this.duel?.spec.meets || this.duel?.spec.pack) && !c.way && c.pos.distanceToSquared(this.duel.route[60].p) < 420 ** 2) c.pos.y = -90; // the race has its own cars
    }
  }
  private hitTraffic(car: Vehicle) {
    const me = car === this.car;
    for (const c of this.traffic) {
      tA.subVectors(c.pos, car.pos);
      const d2 = tA.lengthSq();
      if (d2 > 64) {
        const m = me ? this.nearMiss.get(c) : undefined;
        if (m !== undefined) { this.nearMiss.delete(c); if (this.mode === 'drive' && m < 2.6 && !c.knocked && tB.subVectors(c.vel, car.vel).length() > 22) this.addScore('NEAR MISS', 150); }
        continue;
      }
      if (Math.abs(tA.y) > 2.2) continue;
      if (me) this.nearMiss.set(c, Math.min(this.nearMiss.get(c) ?? 99, Math.sqrt(d2)));
      if (!overlap(car.pos, car.fwd, 2.05, 0.88, c.pos, tB.set(1, 0, 0).applyQuaternion(c.quat), c.hl, 0.95, tD)) continue;
      if (me && this.grace > 0) continue;
      const rel = tC.subVectors(car.vel, c.vel), vn = -rel.dot(tD);
      car.pos.addScaledVector(tD, 0.02);
      if (vn <= 0) continue;
      const h = car.heavy, jn = vn * 1.25 * 1300 * 0.55 * ((2 * h) / (1 + h));
      car.impulse(tE.copy(tD).multiplyScalar(jn / h), tB.copy(tD).multiplyScalar(-1.4).add(tC.set(0, 0.1, 0)));
      c.vel.addScaledVector(tD, -jn / 1300).add(tC.set(0, Math.min(3, vn * 0.12), 0));
      c.ang.y = (Math.random() - 0.5) * vn * 0.35; c.knocked = 5;
      if (!me) { if (vn > 9 * h) car.impact = Math.max(car.impact, vn); } else if (vn > 9 * h && this.mode === 'drive') this.crash(vn); else this.emit({ type: 'bump', force: vn });
    }
  }

  // ------------------------------------------------------------------ cows
  private updateCows(dt: number) {
    const car = this.car, sp = car.vel.length();
    for (const c of this.cows) {
      const dx = c.x - car.pos.x, dz = c.z - car.pos.z, d = Math.hypot(dx, dz);
      c.t -= dt; c.mooT -= dt; c.callT -= dt; c.phase += dt * (c.state === 'flee' ? 14 : c.state === 'walk' ? 5 : 1);
      if (c.mooT < 0) { c.mooT = 7 + Math.random() * 14; c.callT = 2.6; if (d < 70) this.emit({ type: 'moo', pos: new Vector3(c.x, c.y + 1, c.z), scared: false }); }
      if (c.state === 'air') {
        c.vy -= 14 * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; c.heading += dt * 5;
        if (c.y <= this.groundY(c.x, c.z, 3)) { c.state = 'flee'; c.t = 3; }
        continue;
      }
      if (d < 3.0 && Math.abs(car.pos.y - c.y) < 2.5 && sp > 1 && this.mode === 'drive') {
        // Cows are indestructible and unimpressed.
        const n = tA.set(-dx, 0, -dz).normalize();
        c.vx = car.vel.x * 0.55 - n.x * 3; c.vz = car.vel.z * 0.55 - n.z * 3; c.vy = clamp(3 + sp * 0.22, 3, 11); c.state = 'air'; c.y += 0.3;
        car.vel.multiplyScalar(0.6);
        this.emit({ type: 'moo', pos: new Vector3(c.x, c.y, c.z), scared: true }); this.emit({ type: 'bump', force: Math.min(8, sp * 0.3) });
        this.addScore(c.golden ? 'GOLDEN COW' : 'MOO!', c.golden ? 3000 : 50);
        continue;
      }
      if (d < 13 && sp > 5 && c.state !== 'flee' && !this.herd?.has(c)) { c.state = 'flee'; c.t = 1.8; this.emit({ type: 'moo', pos: new Vector3(c.x, c.y + 1, c.z), scared: true }); }
      const b = this.herd?.has(c); if (b) { this.herd!.move(b, car, dt); c.y = this.groundY(c.x, c.z, 3); continue; }
      let v = 0;
      if (c.state === 'flee') { v = 5.5; const h = Math.atan2(dz, dx); c.heading += wrap(h - c.heading) * damp(5, dt); if (c.t < 0) { c.state = 'graze'; c.t = 3; } }
      else if (c.state === 'walk') { v = 0.8; if (c.t < 0) { c.state = 'graze'; c.t = 4 + Math.random() * 8; } }
      else if (c.t < 0) {
        c.state = 'walk'; c.t = 2 + Math.random() * 5;
        const hx = c.home[0] - c.x, hz = c.home[1] - c.z;
        c.heading = Math.hypot(hx, hz) > c.home[2] ? Math.atan2(hz, hx) : Math.random() * 6.28;
      }
      const nx = c.x + Math.cos(c.heading) * v * dt, nz = c.z + Math.sin(c.heading) * v * dt;
      const ax = c.x + Math.cos(c.heading) * 1.6, az = c.z + Math.sin(c.heading) * 1.6;
      // Walls and roofs turn cows around.
      if (v > 0 && this.groundY(ax, az) > this.world.height(ax, az) + 1.6) c.heading += 2.2; else { c.x = nx; c.z = nz; }
      c.y = this.groundY(c.x, c.z, 3);
    }
  }
  horn() {
    this.emit({ type: 'horn' }); this.herd?.horn(this.car);
    this.cows.filter((c) => Math.hypot(c.x - this.car.pos.x, c.z - this.car.pos.z) < 60).slice(0, 4).forEach((c, i) => { c.mooT = 0.25 + i * 0.22; });
  }

  // ------------------------------------------------------------------ knock-over props
  private updateProps(dt: number) {
    const car = this.car;
    for (const s of this.signs) {
      const d = tA.subVectors(s.p, car.pos);
      if (s.down) { s.age += dt; if (s.age > 30 && d.lengthSq() > 200 ** 2) s.down = false; continue; }
      if (Math.abs(d.x) > 5 || Math.abs(d.z) > 5 || Math.abs(d.y) > 3 || Math.abs(d.dot(car.fwd)) > 2.2 || Math.abs(d.dot(car.right)) > 1.5 || car.vel.lengthSq() < 1) continue;
      s.down = true; s.age = 0; car.vel.multiplyScalar(0.97); this.emit({ type: 'prop', pos: s.p.clone() });
    }
    for (const n of Object.keys(this.duelPosts) as DuelName[]) { const off = this.duel?.name !== n; if (this.duelPosts[n][0].off !== off) for (const o of this.duelPosts[n]) o.off = off; }
    if (this.penPosts[0].off === !!this.herd) for (const o of this.penPosts) o.off = !this.herd;
    for (const n of COURSES) if (this.posts[n][0].off !== (this.gates !== n)) for (const o of this.posts[n]) o.off = this.gates !== n;
    for (const p of this.props) {
      if (p.kind === 'pin' || p.kind === 'rig') continue; // see bowl.ts and pipe.ts
      if (!p.live) {
        const d = tA.subVectors(p.pos, car.pos);
        if (Math.abs(d.x) > 5 || Math.abs(d.z) > 5 || Math.abs(d.y) > 2) { if (p.t > 0 && (p.t -= dt) <= 0 && d.length() > 120) { p.pos.copy(p.home); p.quat.copy(p.homeQ); } else if (p.t > 0 && p.t < 1) p.t = 1; continue; }
        if (Math.abs(d.dot(car.fwd)) > 2.1 + p.r * 0.6 || Math.abs(d.dot(car.right)) > 0.9 + p.r * 0.7) continue;
        const sp = car.vel.length(); if (sp < 1) continue;
        p.live = true; p.t = 40;
        p.vel.copy(car.vel).multiplyScalar(0.75 + Math.random() * 0.25); p.vel.y += 1.5 + sp * 0.14;
        p.vel.addScaledVector(car.right, (Math.random() - 0.5) * 6 + Math.sign(d.dot(car.right)) * 2);
        p.ang.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(sp * 0.7);
        car.vel.multiplyScalar(p.kind === 'bale' ? 0.93 : 0.98);
        this.emit({ type: 'prop', pos: p.pos.clone() });
      } else {
        p.vel.y -= 9.8 * dt; p.pos.addScaledVector(p.vel, dt);
        const a = p.ang.length(); if (a > 0.01) p.quat.premultiply(tQ.setFromAxisAngle(tA.copy(p.ang).multiplyScalar(1 / a), a * dt));
        const g = this.groundY(p.pos.x, p.pos.z, 3) + p.r * 0.4;
        if (p.pos.y < g) { p.pos.y = g; p.vel.y = Math.abs(p.vel.y) * 0.35; const k = 1 - damp(3, dt); p.vel.x *= k; p.vel.z *= k; p.ang.multiplyScalar(k); if (p.vel.length() < 0.6) p.live = false; }
      }
    }
  }
}

export type EventName = DuelName | LeapName | 'herd' | 'fish' | 'bowl' | 'pipe';
export interface Records { duels: Partial<Record<DuelName, number>>; leaps: Partial<Record<LeapName, number>>; marks: Partial<Record<LeapName, number[]>> }
export const fmt = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
/** Half the span of a checkpoint gate. */
export const GATE = 8.6;
/** Both posts must stand clear of every other road, sign gantry and start line. */
const roomForGate = (C: Game['world']['course'], f: Frame) => [-1, 1].every((s) => { const p = f.p.clone().addScaledVector(f.r, s * GATE); return C.roads.every((r) => r.frames.every((q) => Math.abs(q.p.y - p.y) > 8 || Math.hypot(q.p.x - p.x, q.p.z - p.z) > q.hw + 1.5)); }) && [...C.forks.map((k) => k.f), ...Object.values(C.routes).map((r) => r[0])].every((q) => q.p.distanceTo(f.p) > 35);
const zero = (): Record<CourseName, number> => ({ harvest: 0, quarry: 0, harbor: 0, tour: 0 });
export const TITLES: Record<CourseName, string> = { harvest: 'HARVEST LOOP', quarry: 'ROCK & WATER', harbor: 'HARBOR LIGHTS', tour: 'COUNTY TOUR' };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** 2D oriented-box overlap (separating axes). `out` = push direction for A along the shallowest axis. */
export function overlap(ap: Vector3, af: Vector3, al: number, aw: number, bp: Vector3, bf: Vector3, bl: number, bw: number, out: Vector3) {
  const dx = ap.x - bp.x, dz = ap.z - bp.z; let min = Infinity;
  for (const [f, side] of [[af, 0], [af, 1], [bf, 0], [bf, 1]] as const) {
    const l = Math.hypot(f.x, f.z) || 1, x = side ? -f.z / l : f.x / l, z = side ? f.x / l : f.z / l;
    const ext = (g: Vector3, L: number, W: number) => { const m = Math.hypot(g.x, g.z) || 1; return Math.abs((g.x * x + g.z * z) / m) * L + Math.abs((-g.z * x + g.x * z) / m) * W; };
    const d = dx * x + dz * z, o = ext(af, al, aw) + ext(bf, bl, bw) - Math.abs(d);
    if (o <= 0) return false;
    if (o < min) { min = o; const s = d >= 0 ? 1 : -1; out.set(x * s, 0, z * s); }
  }
  return true;
}
const COAST: Controls = { steer: 0, throttle: 0, brake: 0.25, hand: false };
const DOWN = new Vector3(0, -1, 0), scratch = { t: 0, n: new Vector3(), surf: 0 as number, frame: null as Frame | null, ground: false };
const tA = new Vector3(), tB = new Vector3(), tC = new Vector3(), tD = new Vector3(), tE = new Vector3(), tQ = new Quaternion();

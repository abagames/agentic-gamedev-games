/** A race against several rivals at once: each drives in its own way, all of them tow, block and dodge each other as well as the player. DOM-free. */
import { Vector3 } from 'three';
import { Autopilot } from './autopilot.ts';
import { CARS, type CarName } from './cars.ts';
import { COAST, Duel, HOLD, STOP, type DuelName, type Foe, type Place, type RacerSpec } from './duel.ts';
import { clamp, damp } from './math.ts';
import { Vehicle, type Controls } from './vehicle.ts';
import { weave, type Seen } from './weave.ts';
import type { World } from './world.ts';

interface Result { name: string; own?: CarName }
export class Racer implements Foe {
  spec: RacerSpec; car: Vehicle; it: Place; out = 0; calm = 0; wrecks = 0; /** When it crossed the line; 0 while it is racing. */ time = 0;
  pilot: Autopilot; safe: number; slow = 0; /** What it is about: the lane it wants, until when, and when it looks again. */ hold = 0; stick = 0; plan = 0; way: number; ease = 0;
  constructor(world: World, spec: RacerSpec, i: number, s: number, pilot: Autopilot) { this.spec = spec; this.car = new Vehicle(world); const { grip, tail } = CARS[spec.car]; this.car.tune = { power: spec.power, grip, tail }; this.it = { i, s, lane: spec.lane, off: false }; this.safe = pilot.i = i; this.pilot = pilot; this.way = pilot.lane = spec.lane; }
  get name() { return this.spec.name; } get own() { return this.spec.car; }
}
/** Where the straight lifts the cars: nobody changes lanes from here to the landing. */
export const CREST = [1440, 1590];
/** Seconds a wrecked rival sits out. */
const OUT = 2.6, CLEAR = 50, LEN = 4.3;

export class Pack extends Duel {
  racers: Racer[]; private was = 0; /** Seconds the player took; 0 while racing. */ private mine = 0;
  constructor(world: World, name: DuelName, seed = 1, mine: CarName = 'red') {
    super(world, name, seed); const S = this.spec, match = S.match?.[mine] ?? 1; this.last = this.route.length - 2;
    this.racers = S.pack!.map((q) => { const i = this.idx(S.from + q.head), r = new Racer(world, { ...q, latG: q.latG * match }, i, S.from + q.head, new Autopilot(this.route, { latG: q.latG * match * (0.98 + this.rand() * 0.04), max: S.rival.max })); this.put(r.car, i, q.lane, 0); return r; });
    this.was = this.place; this.look();
  }
  /** A finished car stands by its time, the others by the road they have covered. */
  private before(r: Racer) { return r.time ? !this.mine || r.time < this.mine : !this.mine && r.it.s > this.me.s; }
  get place() { return 1 + this.racers.filter((r) => this.before(r)).length; }
  /** Names from first to last, the player among them. */
  get order(): Result[] { if (this.result) return this.result; const L = [...this.racers].sort((a, b) => (a.time || 1e9) - (b.time || 1e9) || b.it.s - a.it.s) as Result[]; L.splice(this.place - 1, 0, { name: 'YOU' }); return L; }
  private result: Result[] | null = null;
  get foes(): Foe[] { return this.racers; }
  /** The rival that counts for the player now: the next one in front, or in first place the one behind. */
  private look() { const near = (a: Racer, b: Racer) => (Math.abs(a.it.s - this.me.s) < Math.abs(b.it.s - this.me.s) ? a : b), front = this.racers.filter((r) => this.before(r)), f = (this.focus = (front.length ? front : this.racers).reduce(near)); this.car = f.car; this.it = f.it; this.out = f.out; }
  focus!: Racer;

  update(dt: number, me: Vehicle, live: boolean): ReturnType<Duel['update']> {
    const ev: ReturnType<Duel['update']> = [], was = this.t; if (this.phase !== 'done') this.t += dt;
    if (this.phase === 'grid') { if (this.t < 0) { if (Math.ceil(-was) !== Math.ceil(-this.t)) ev.push('light'); return ev; } this.phase = 'race'; this.t = 0; ev.push('go'); }
    const g = this.gates[this.gate], line = this.spec.to; this.locate(this.me, me, g ? g.s : Infinity); for (const r of this.racers) if (r.out <= 0) this.locate(r.it, r.car);
    if (g && live) { const d = tA.subVectors(me.pos, g.p), a = d.dot(g.t); if (a >= 0 && a < 9 && Math.abs(d.dot(g.r)) < 9 && me.vel.dot(g.t) > 0) { this.gate++; if (g !== this.finish) ev.push('gate'); } }
    this.tows(dt, me);
    if (this.phase === 'done') return ev;
    for (const r of this.racers) {
      const C = r.car, bad = C.impact > 9 || C.wet || C.stuckT > 1.2; r.slow = !r.time && (C.vel.length() < 3 || (r.it.off && Math.abs(r.it.lane) > 40)) ? r.slow + dt : 0;
      if (r.out > 0) { if ((r.out -= dt) <= 0) { r.out = r.slow = 0; const s = this.route[r.safe].s, room = (l: number) => Math.min(...[this.me, ...this.racers.filter((q) => q !== r && q.out <= 0).map((q) => q.it)].map((p) => (Math.abs(p.s - s) > 14 ? 9 : Math.abs(p.lane - l)))); this.put(C, r.safe, [0, 3.4, -3.4].reduce((a, b) => (room(b) > room(a) + 0.5 ? b : a)), 14); r.pilot.i = r.it.i = r.safe; r.way = r.pilot.lane = 0; r.stick = 0; } }
      else if (bad || r.slow > 2.5) { r.out = OUT; r.calm = 1.2; r.wrecks++; this.wrecks++; this.fallen = r; ev.push('wreck'); }
      else { r.safe = r.it.i; r.calm = Math.max(0, r.calm - dt); }
      if (!r.time && r.it.s >= line) r.time = this.t;
    }
    if (this.gate >= this.gates.length) this.mine = this.t; this.look();
    const p = this.place; if (p !== this.was) { if (p < this.was) this.passes++; ev.push(p < this.was ? 'pass' : 'passed'); this.was = p; }
    if (this.mine || this.racers.every((r) => r.time)) { this.margin = this.me.s - this.it.s; this.result = this.order; this.phase = 'done'; this.win = !!this.mine && p === 1; ev.push('finish'); }
    return ev;
  }
  /** The last one to wreck. */ fallen: Racer | null = null;
  /** Everyone is towed by whoever gives the best shelter. */
  private tows(dt: number, me: Vehicle) {
    const all = [me, ...this.racers.filter((r) => r.out <= 0).map((r) => r.car)];
    for (const c of all) { let on = 0; for (const o of all) { if (o === c || o.speed < 15) continue; const d = tA.subVectors(o.pos, c.pos), a = d.dot(c.fwd); if (a > 3 && a < 26 && Math.abs(d.dot(c.right)) < 1.7) on = Math.max(on, 1 - Math.max(0, a - 14) / 12); } c.draft += (on - c.draft) * damp(on > c.draft ? 2.5 : 1.2, dt); }
  }

  drives(dt: number, me: Vehicle) { return this.racers.map((r) => this.steer(r, dt, me)); }
  private steer(r: Racer, dt: number, me: Vehicle): Controls {
    const C = r.car, R = this.route, P = r.pilot, it = r.it, q = r.spec, v = C.speed; if (this.phase === 'grid') return HOLD; if (r.out > 0) return COAST;
    if (r.time) { if (it.s > R[R.length - 1].s - 60) return STOP; P.lane += clamp((it.lane > 0 ? 3.6 : -3.6) - P.lane, -2 * dt, 2 * dt); P.pace = 0.45; return P.drive(C); }
    r.stick -= dt; r.plan -= dt; const at = (k: number) => Math.min(R.length - 1, it.i + k), crest = it.s > CREST[0] && it.s < CREST[1], bend = P.limits[at(8)] < 40, straight = P.limits[at(14)] > 46, ideal = this.line[at(6)], lead = it.s - this.me.s;
    if (r.plan <= 0) {
      r.plan = q.notice; const all: Seen[] = [{ s: this.me.s, lane: this.me.lane, v: me.speed, half: 2.1, wide: 0.9 }, ...this.racers.filter((o) => o !== r && o.out <= 0).map((o) => ({ s: o.it.s, lane: o.it.lane, v: o.car.speed, half: 2.1, wide: 0.9 }))];
      const by = (a: Seen, b: Seen) => (Math.abs(a.s - it.s) < Math.abs(b.s - it.s) ? a : b), F = all.filter((c) => c.s > it.s + 3 && c.s < it.s + 34), B = all.filter((c) => c.s < it.s - 3 && c.s > it.s - 24), front = F.length ? F.reduce(by) : null, back = B.length ? B.reduce(by) : null;
      let aim = ideal * 0.7, pull = 0.1;
      if (it.s < this.spec.from + q.head + CLEAR) aim = q.lane;
      else if (q.habit === 'block' && back && back.v > v - 2) { if (r.stick <= 0 && Math.abs(back.lane - r.hold) > 1.2) { r.hold = clamp(back.lane, -3.4, 3.4); r.stick = q.stick; } aim = r.hold; pull = 0.5; } // covers the side it is shown, then is stuck with that
      else if (front && straight) {
        const d = front.s - it.s;
        if (r.stick > 0) aim = r.hold; else if (d > (q.habit === 'attack' ? 8 : 7) || (C.draft < 0.8 && v < front.v + 1)) aim = front.lane; // in the tow until it has given its speed
        else { r.hold = clamp(front.lane > 0 ? front.lane - 3.3 : front.lane + 3.3, -4.2, 4.2); r.stick = q.stick; aim = r.hold; }
        pull = 0.5;
      }
      const w = weave(all.filter((c) => c.s > it.s - (q.habit === 'block' ? 4.5 : 7)), it.s, it.lane, v, aim, q.habit === 'thread' ? 3 : 2.4, { pull }); r.way = w.lane; r.ease = w.brake;
    }
    let want = r.way; for (const p of [this.me, ...this.racers.filter((o) => o !== r && o.out <= 0).map((o) => o.it)]) if (Math.abs(p.s - it.s) < LEN + 0.7) want = p.lane > it.lane ? Math.min(want, p.lane - 2.4) : Math.max(want, p.lane + 2.4); // leave a car's width beside
    want = clamp(want, bend ? -3.6 : -4.6, bend ? 3.6 : 4.6); const rate = (C.airTime > 0.05 || crest ? 0 : bend ? 2.6 : 4.5) * dt; P.lane += clamp(want - P.lane, -rate, rate); P.ahead = it.off ? 8 : 0;
    // Each keeps to its post near the player: easing off beyond it, digging in when left behind, never past what its tyres hold.
    P.pace = 1 - this.spec.rival.wait * clamp((lead - q.post - 6) / 34, 0, 1) + 0.07 * clamp((q.post - 12 - lead) / 30, 0, 1); P.pace = Math.min(P.pace, Math.sqrt((1.06 * C.tune.grip) / q.latG)) * (1 - 0.18 * clamp((Math.abs(it.lane) - 3.8) / 3, 0, 1));
    const c = P.drive(C); if (r.ease) { c.throttle = 0; c.brake = Math.max(c.brake, r.ease * 0.8); }
    if (crest && v > 50.5) { c.throttle = 0; c.brake = Math.max(c.brake, 0.2); } // the most the crest takes
    return c;
  }
}
const tA = new Vector3();

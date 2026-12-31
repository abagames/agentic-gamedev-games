// Simulated drivers in the final race. Usage: node tests/final-lab.ts <seeds> [policy...] | node tests/final-lab.ts trace <policy> [seed]. CAR=blue drives another car.
import { fork } from 'node:child_process';
import { Autopilot } from '../src/autopilot.ts';
import type { CarName } from '../src/cars.ts';
import { DUELS } from '../src/duel.ts';
import { Game } from '../src/game.ts';
import { rng } from '../src/math.ts';
import { CREST, Pack } from '../src/pack.ts';
import type { Controls } from '../src/vehicle.ts';
import { weave, type Seen } from '../src/weave.ts';
import { HOLD, TUNE } from './lab-car.ts';

/** latG: bravery in bends. tow: 'none' keeps out of everyone's slipstream, 'chance' does not think of it, 'seek' gets behind the next car on a straight. out: closest it follows before it pulls past, m. wait: stays behind the leader until this far before the line, m. */
interface Policy { latG: number; tow: 'none' | 'chance' | 'seek'; out?: number; wait?: number; delay?: number; keys?: boolean; slip?: number }
export const POLICIES: Record<string, Policy> = {
  idle: { latG: 0, tow: 'none' }, shy: { latG: 0.95, tow: 'none' }, plain: { latG: 0.95, tow: 'chance' }, tow: { latG: 0.95, tow: 'seek', out: 8 }, towWait: { latG: 0.95, tow: 'seek', out: 8, wait: 300 },
  shyFast: { latG: 1.1, tow: 'none' }, plainFast: { latG: 1.1, tow: 'chance' }, towFast: { latG: 1.1, tow: 'seek', out: 8 }, towWaitFast: { latG: 1.1, tow: 'seek', out: 8, wait: 300 },
  plainHuman: { latG: 0.8, tow: 'chance', delay: 0.2, keys: true, slip: 0.2 }, towHuman: { latG: 0.8, tow: 'seek', out: 9, delay: 0.2, keys: true, slip: 0.2 }, plainGood: { latG: 0.9, tow: 'chance', delay: 0.17, keys: true, slip: 0.1 }, towGood: { latG: 0.9, tow: 'seek', out: 9, delay: 0.17, keys: true, slip: 0.1 },
};
if (process.env.PACK) JSON.parse(process.env.PACK).forEach((o: object, i: number) => Object.assign(DUELS.final.pack[i], o)); // PACK='[{"power":1.1},{},{}]' tries other rivals: Flint, Buck, Gus
let shared: Game | null = null;
const lean = () => { const g = new Game(); g.traffic.length = 0; g.cows.length = 0; (g as unknown as { record(): void }).record = () => {}; g.car.tune = { ...TUNE }; g.carName = (process.env.CAR ?? 'red') as CarName; return g; };
export function play(policy: string, seed: number, trace = false) {
  const P = POLICIES[policy], g = (shared ??= lean()), R = rng(seed * 7919); g.startDuel('final', seed); const d = g.duel as Pack, L = d.route, ap = new Autopilot(L, { latG: (P.latG || 0.5) * HOLD, max: 54 }); ap.i = d.me.i; ap.lane = d.me.lane;
  let t = 0, plan = 0, way = ap.lane, ease = 0, steer = 0, lapse = 0, crashes = 0, bumps = 0, towed = 0, side = 0, sideT = 0; const q: Controls[] = [], places: number[] = [], marks = [300, 700, 1050, 1500, 1900];
  for (; t < 170 && d.phase !== 'done'; t += 1 / 60) {
    const me = d.me, v = g.car.speed, straight = ap.limits[Math.min(L.length - 1, me.i + 14)] > 44, cars: Seen[] = d.racers.filter((r) => r.out <= 0).map((r) => ({ s: r.it.s, lane: r.it.lane, v: r.car.speed, half: 2.1, wide: 0.9 })); plan -= 1 / 60; sideT -= 1 / 60;
    if (plan <= 0) {
      plan = P.delay ? 0.2 : 0.1; const ahead = cars.filter((c) => c.s > me.s + 3 && c.s < me.s + 45).sort((a, b) => a.s - b.s)[0]; let aim = 0, pull = 0.1;
      if (ahead && P.tow === 'none') { aim = ahead.lane > 0 ? -3.2 : 3.2; pull = 0.5; }
      if (ahead && P.tow === 'seek' && straight) { const gap = ahead.s - me.s, wait = P.wait && d.place === 2 && d.spec.to - me.s > P.wait; pull = 0.6; if (sideT > 0) aim = side; else if (gap > P.out! || (wait && v < ahead.v + 4)) aim = ahead.lane; else { side = aim = ahead.lane > 0 ? ahead.lane - 3.3 : ahead.lane + 3.3; sideT = 1.4; } }
      const w = weave(cars.filter((c) => c.s > me.s - 5), me.s, me.lane, v, aim, P.delay ? 2 : 2.4, { pull, gap: P.delay ? 0.9 : 0.6, lag: P.delay ? 0.7 : 0.5 }); way = straight ? w.lane : Math.max(-2.2, Math.min(2.2, w.lane)); ease = w.brake;
    }
    const crest = me.s > CREST[0] && me.s < CREST[1], rate = crest ? 0 : (straight ? (P.delay ? 3.5 : 5) : 2.4) / 60; ap.lane += Math.max(-rate, Math.min(rate, way - ap.lane)); ap.pace = me.off ? 0.8 : !straight && Math.abs(ap.lane) > 1 ? 0.95 : 1; ap.ahead = P.delay ? v * (P.delay + 0.12) : 0;
    let c = ap.drive(g.car); if (ease) { c.throttle = 0; c.brake = Math.max(c.brake, ease * 0.7); } if (g.car.airTime > 0.05) c.steer = 0; if (crest && v > 50.5) { c.throttle = 0; c.brake = Math.max(c.brake, 0.2); } if (P.latG === 0) c = { steer: 0, throttle: 0, brake: 0, hand: false };
    if (lapse > 0) lapse -= 1 / 60; else if (P.slip && R() < P.slip / 60) lapse = 0.35;
    if (P.delay) { q.push(c); c = q.length > P.delay * 60 ? q.shift()! : q[0]; if (lapse > 0) c = { ...c, steer: 0 }; }
    if (P.keys) { const z = 0.05, w = c.steer > steer + z ? 1 : c.steer < steer - z ? -1 : Math.abs(c.steer) < z ? 0 : Math.sign(steer), k = w === 0 ? 7 : Math.sign(w) !== Math.sign(steer) ? 9 : 4.1; steer += (w - steer) * (1 - Math.exp(-k / 60)); c = { steer, throttle: c.throttle > 0.3 ? 1 : 0, brake: c.brake > 0.3 ? 1 : 0, hand: false }; }
    g.update(1 / 60, c); if (g.car.draft > 0.5) towed += 1 / 60; if (g.mode === 'replay') g.respawn();
    if (marks.length && me.s > marks[0]) { marks.shift(); places.push(d.place); }
    if (trace && Math.round(t * 60) % 60 === 0) console.log(t.toFixed(0).padStart(3), `P${d.place} s ${me.s.toFixed(0)} v ${(v * 3.6).toFixed(0)} lane ${me.lane.toFixed(1)} draft ${g.car.draft.toFixed(1)} |`, d.racers.map((r) => `${r.name} ${(r.it.s - me.s).toFixed(0)} v${(r.car.speed * 3.6).toFixed(0)} l${r.it.lane.toFixed(1)} d${r.car.draft.toFixed(1)}${r.out > 0 ? ' OUT' : ''}${r.time ? ' FIN' : ''}`).join(' | '), g.mode === 'drive' ? '' : g.mode);
    for (const e of g.events.splice(0)) { if (e.type === 'crash') crashes++; if (e.type === 'bump') bumps++; if (e.type === 'respawn') { ap.i = d.me.i; ap.lane = 2; q.length = 0; steer = 0; } }
  }
  return { win: d.win, place: d.place, t: d.t, first: d.order[0].name, crashes, bumps, wrecks: d.racers.map((r) => r.wrecks), towed, places, spread: Math.max(...d.racers.map((r) => r.it.s)) - Math.min(...d.racers.map((r) => r.it.s)) };
}
if (process.argv[1]?.endsWith('final-lab.ts')) {
  if (process.send) process.on('message', ([p, n]: [string, number]) => { process.send!(Array.from({ length: n }, (_, i) => play(p, i + 1))); process.disconnect(); });
  else if (process.argv[2] === 'trace') console.log(play(process.argv[3], Number(process.argv[4] ?? 1), true));
  else {
    const n = Number(process.argv[2] ?? 12), names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(POLICIES), queue = [...names], out: Record<string, ReturnType<typeof play>[]> = {}, m = (a: number[]) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
    await Promise.all(Array.from({ length: Math.min(8, names.length) }, async () => { for (let p; (p = queue.shift()); ) out[p] = await new Promise((ok) => { const c = fork(process.argv[1]); c.on('message', ok); c.send([p, n]); }); }));
    for (const p of names) { const r = out[p], w = (k: string) => r.filter((q) => q.first === k).length; console.log(p.padEnd(12), `win ${String(Math.round((r.filter((q) => q.win).length / n) * 100)).padStart(3)}%  place ${m(r.map((q) => q.place))}  time ${m(r.map((q) => q.t))}  crashes ${m(r.map((q) => q.crashes))}  bumps ${m(r.map((q) => q.bumps))}  towed ${m(r.map((q) => q.towed))}s  place on the way ${[0, 1, 2, 3, 4].map((i) => m(r.map((q) => q.places[i] ?? 4))).join(' ')}  rivals' wrecks F/B/G ${[0, 1, 2].map((i) => m(r.map((q) => q.wrecks[i]))).join(' ')}  first: Flint ${w('FLINT')} Buck ${w('BUCK')} Gus ${w('GUS')}`); }
  }
}

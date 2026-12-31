// Simulated drivers on the mesa run. Usage: node tests/leap-lab.ts <seeds> [policy...] | node tests/leap-lab.ts trace <policy> [seed]
import { fork } from 'node:child_process';
import { tuneOf, type CarName } from '../src/cars.ts';
import { Autopilot } from '../src/autopilot.ts';
import { Game } from '../src/game.ts';
import { rng } from '../src/math.ts';
import type { Frame } from '../src/track.ts';
import { HOLD, TUNE } from './lab-car.ts';

/** aim: take-off speed wanted at each jump, kph (Infinity: foot down, only braking for bends). err: spread of the speed really held, kph. late: spread of the braking point for bends, m. easy: takes the short gap. lat: cornering, g. */
interface Policy { aim: number[]; err: number; easy?: boolean; lat?: number; late?: number }
const all = (v: number) => Array(7).fill(v) as number[];
/** Best speeds, a margin below what each jump stands; -1 as aim: foot down. */
const wise = (m: number) => [125, 125, 111, 200, 117, 128, 130].map((v) => v - m);
const F = all(Infinity), h = { err: 4, late: 5 };
export const POLICIES: Record<string, Policy> = {
  bold: { aim: [139, 127, 112, 134, 118, 138, 136], err: 1 }, bold4: { aim: [135, 123, 108, 130, 114, 134, 132], err: 4 }, bold8: { aim: [131, 119, 106, 126, 112, 130, 128], err: 8 }, // for a car that stands hard landings
  flat: { aim: F, err: 0 }, flatEasy: { aim: F, err: 0, easy: true }, hold100: { aim: all(100), err: 1 }, hold108: { aim: all(108), err: 1 }, hold108Easy: { aim: all(108), err: 1, easy: true }, hold115: { aim: all(115), err: 1 }, hold115Easy: { aim: all(115), err: 1, easy: true }, hold122: { aim: all(122), err: 1 },
  sharp: { aim: wise(2.5), err: 1 }, sharpEasy: { aim: wise(2.5), err: 1, easy: true }, human4: { aim: wise(4), ...h }, human8: { aim: wise(8), ...h }, human8Easy: { aim: wise(8), ...h, easy: true }, human12: { aim: wise(12), ...h }, human12Easy: { aim: wise(12), ...h, easy: true }, human16: { aim: wise(16), ...h }, human110: { aim: all(110), ...h }, rough12: { aim: wise(12), err: 8, late: 9, lat: 0.75 }, rough12Easy: { aim: wise(12), err: 8, late: 9, lat: 0.75, easy: true },
};
let shared: Game | null = null;
const lean = () => { const g = new Game(); g.traffic.length = 0; g.cows.length = 0; (g as unknown as { record(): void }).record = () => {}; g.car.tune = { ...TUNE }; return g; };
export function play(P: Policy, seed: number, trace = false) {
  const g = (shared ??= lean()), R = rng(seed * 7919), gauss = () => (R() + R() + R() + R() - 2) * 1.7; g.startLeap('mesa'); const l = g.leap!, M = g.world.course.mesa, line = P.easy ? M.easy : M.line, near = (p: Frame['p']) => line.reduce((b, f, i) => (f.p.distanceToSquared(p) < line[b].p.distanceToSquared(p) ? i : b), 0);
  const ap = new Autopilot(line, { max: 60, latG: (P.lat ?? 0.85) * HOLD, stunt: 60 }), js = l.jumps.filter((k) => !!k.alt === !!P.easy || l.jumps.filter((q) => q.slot === k.slot).length === 1);
  const bend = ap.limits.slice(), slip = js.map(() => gauss() * (P.late ?? 0)), aims = js.map((k) => (P.aim[k.slot] === Infinity ? 99 : (P.aim[k.slot] + gauss() * P.err) / 3.6)); ap.limits = bend.map((v, i) => { const n = js.findIndex((k) => line[i].p.distanceTo(k.far) < 150), q = line.findIndex((f) => f.s >= line[i].s - (n < 0 ? 0 : slip[n])); return bend[Math.max(0, q)] ?? v; });
  js.forEach((k, n) => { const a = near(k.lip); for (let i = a - 14; i <= a + 3; i++) ap.limits[i] = Math.min(ap.limits[i], aims[n]); for (let i = a - 15; i > 0; i--) ap.limits[i] = Math.min(ap.limits[i], Math.sqrt(ap.limits[i + 1] ** 2 + 2 * 6.5 * (line[i + 1].s - line[i].s))); });
  let t = 0, wrecks = 0; const log: string[] = [];
  for (; t < 300 && l.phase !== 'done'; t += 1 / 60) {
    const c = g.car; let u = ap.drive(c); if (c.airTime > 0.03) u = { steer: 0, throttle: 0, brake: 0, hand: false }; g.update(1 / 60, u);
    if (g.mode === 'replay') { g.respawn(); ap.i = near(c.pos); }
    for (const e of g.events.splice(0)) { if (e.type === 'crash') { wrecks++; log.push(`${l.t.toFixed(0)}s CRASH at ${c.pos.x.toFixed(0)},${c.pos.z.toFixed(0)} ${(c.speed * 3.6).toFixed(0)}kph`); } if (e.type === 'leap' && e.now.e === 'leap') log.push(`${l.t.toFixed(0)}s jump ${e.now.slot + 1} ${e.now.dist} @${e.now.kph.toFixed(0)}`); if (e.type === 'leap' && e.now.e === 'miss') log.push(`${l.t.toFixed(0)}s jump ${e.now.slot + 1} NONE`); }
  }
  if (trace) console.log(log.join('\n')); return { total: l.total, marks: l.marks.map((m) => m ?? 0), wrecks, left: l.left };
}
/** One jump by itself, reached at a steady speed: metres, or 0 for a wreck. */
export function single(j: number, kph: number, car?: CarName) {
  const g = (shared ??= lean()); if (car) g.car.tune = tuneOf(car); g.startLeap('mesa'); const l = g.leap!, k = l.jumps[j], M = g.world.course.mesa, line = k.alt ? M.easy : M.line, a = line.reduce((b, f, i) => (f.p.distanceToSquared(k.lip) < line[b].p.distanceToSquared(k.lip) ? i : b), 0), from = a - 26, f = line[from]; l.phase = 'run'; l.marks.fill(0); l.marks[k.slot] = null;
  g.car.place(f.p.clone(), f.t, f.u, kph / 3.6); const ap = new Autopilot(line, { max: kph / 3.6, stunt: 60 }); ap.i = from; ap.limits = ap.limits.map((v, i) => (i < a + 4 ? kph / 3.6 : v)); let up = 0;
  for (let t = 0; t < 14 && l.marks[k.slot] === null; t += 1 / 60) { const u = ap.drive(g.car); if (g.car.airTime === 0 && !l.pending && g.car.speed * 3.6 < kph) u.throttle = 1; g.update(1 / 60, g.car.airTime > 0.03 ? { steer: 0, throttle: 0, brake: 0, hand: false } : u); up = Math.max(up, g.car.airTime); g.events.length = 0; }
  return { dist: l.marks[k.slot] ?? -1, kph: l.last?.kph ?? 0, air: up };
}
if (process.argv[1]?.endsWith('leap-lab.ts')) {
  if (process.argv[2] === 'jumps') { const g = new Game(); g.world.course.mesa.jumps.forEach((k, j) => console.log(k.name.padEnd(10), [90, 100, 106, 110, 113, 116, 119, 122, 125, 128, 131, 135].map((v) => { const r = single(j, v); return `${v}:${r.dist ? `${r.dist}m${Math.abs(r.kph - v) > 1.5 ? `(${r.kph})` : ''}` : '--'}`; }).join(' '))); process.exit(); }
  if (process.send) process.on('message', ([p, n]: [string, number]) => { process.send!(Array.from({ length: n }, (_, i) => play(POLICIES[p], i + 1))); process.disconnect(); });
  else if (process.argv[2] === 'trace') console.log(play(POLICIES[process.argv[3]], Number(process.argv[4] ?? 1), true));
  else {
    const n = Number(process.argv[2] ?? 12), names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(POLICIES), queue = [...names], out: Record<string, ReturnType<typeof play>[]> = {};
    await Promise.all(Array.from({ length: Math.min(6, names.length) }, async () => { for (let p; (p = queue.shift()); ) out[p] = await new Promise((ok) => { const c = fork(process.argv[1]); c.on('message', ok); c.send([p, POLICIES[p].err ? n : 1]); }); }));
    const m = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    for (const p of names) { const r = out[p], s = r.map((q) => q.total).sort((a, b) => a - b); console.log(p.padEnd(13), `total ${m(s).toFixed(0).padStart(4)} (${s[0].toFixed(0)}-${s[s.length - 1].toFixed(0)})  wrecks ${m(r.map((q) => q.wrecks)).toFixed(1)}  left ${m(r.map((q) => q.left)).toFixed(0)}s  by jump ${r[0].marks.map((_, i) => `${m(r.map((q) => q.marks[i])).toFixed(0)}/${Math.round(100 * m(r.map((q) => +(q.marks[i] > 0))))}%`).join(' ')}`); }
  }
}

// Simulated drivers at DOCK DROPS. Usage: node tests/drop-lab.ts jumps | node tests/drop-lab.ts <seeds> [policy...] | node tests/drop-lab.ts trace <policy> [seed]. CAR=blue drives another car.
import { fork } from 'node:child_process';
import { Autopilot } from '../src/autopilot.ts';
import { Game } from '../src/game.ts';
import { rng } from '../src/math.ts';
import { HOLD, TUNE } from './lab-car.ts';

/** aim: take-off speed at each jump, kph. err: spread of the speed really held; side: spread of the lane really held, m; far: goes for the far target at the last jump; mid: never leaves the middle. */
interface Policy { aim: number[]; err: number; side: number; far?: boolean; mid?: boolean; late?: number }
/** Speeds that come down on the centres; the last one is for the far target. */
export const IDEAL = [88, 80, 62, 118, 81, 73], FAR = 117;
const same = (v: number) => IDEAL.map(() => v);
export const POLICIES: Record<string, Policy> = {
  flat: { aim: same(300), err: 0, side: 0 }, slow: { aim: same(50), err: 1, side: 0.3 }, hold70: { aim: same(70), err: 1, side: 0.3 }, hold80: { aim: same(80), err: 1, side: 0.3 }, hold90: { aim: same(90), err: 1, side: 0.3 }, middle: { aim: IDEAL, err: 1, side: 0.3, mid: true },
  sharp: { aim: IDEAL, err: 1, side: 0.3 }, sharpFar: { aim: IDEAL, err: 1, side: 0.3, far: true }, human3: { aim: IDEAL, err: 3, side: 0.8 }, human3Far: { aim: IDEAL, err: 3, side: 0.8, far: true }, human6: { aim: IDEAL, err: 6, side: 1.4 }, human6Far: { aim: IDEAL, err: 6, side: 1.4, far: true }, human10: { aim: IDEAL, err: 10, side: 2 }, human10Far: { aim: IDEAL, err: 10, side: 2, far: true },
};
let shared: Game | null = null; const COAST = { steer: 0, throttle: 0, brake: 0, hand: false };
const lean = () => { const g = new Game(); g.traffic.length = 0; g.cows.length = 0; (g as unknown as { record(): void }).record = () => {}; g.car.tune = { ...TUNE }; return g; };
const near = (line: { p: { x: number; z: number } }[], p: { x: number; z: number }) => line.reduce((b, f, i) => (Math.hypot(f.p.x - p.x, f.p.z - p.z) < Math.hypot(line[b].p.x - p.x, line[b].p.z - p.z) ? i : b), 0);
/** One jump by itself at a steady speed and in one lane: where it comes down. */
export function single(j: number, kph: number, lane = 0) {
  const g = (shared ??= lean()); g.startLeap('pier'); const l = g.leap!, k = l.jumps[j], L = l.line, a = near(L, k.lip), f = L[a - 18]; l.phase = 'run'; l.marks.fill(0); l.marks[k.slot] = null;
  g.car.place(f.p.clone().addScaledVector(f.r, lane), f.t, f.u, kph / 3.6); const ap = new Autopilot(L, { max: kph / 3.6 }); ap.i = a - 18; ap.lane = lane; ap.limits = ap.limits.map(() => kph / 3.6); let wreck = false;
  for (let t = 0; t < 16 && !wreck && (l.marks[k.slot] === null || g.car.airTime > 0 || t < 5); t += 1 / 60) { const u = ap.drive(g.car); if (!l.pending && g.car.speed * 3.6 < kph && l.marks[k.slot] === null) u.throttle = 1; g.update(1 / 60, g.car.airTime > 0.03 ? COAST : u); for (const e of g.events.splice(0)) wreck ||= e.type === 'crash'; }
  return { a: l.spot?.a ?? 0, side: l.spot?.side ?? 0, pts: l.marks[k.slot] ?? -1, kph: l.last?.kph ?? 0, wreck };
}
export function play(P: Policy, seed: number, trace = false) {
  const g = (shared ??= lean()), R = rng(seed * 7919), gauss = () => (R() + R() + R() + R() - 2) * 1.7; g.startLeap('pier'); const l = g.leap!, L = l.line, ap = new Autopilot(L, { max: 60, latG: 0.8 * HOLD }), n = l.jumps.length;
  const lanes = l.jumps.map((k) => (P.mid ? 0 : k.targets![P.far ? k.targets!.length - 1 : 0].lane) + gauss() * P.side), lips = l.jumps.map((k) => near(L, k.lip));
  l.jumps.forEach((k, j) => { const v = ((P.far && j === n - 1 ? FAR : P.aim[j]) + gauss() * P.err) / 3.6; for (let i = lips[j] - 9; i <= lips[j] + 1; i++) ap.limits[i] = Math.min(ap.limits[i], v); for (let i = lips[j] - 10; i > 0; i--) ap.limits[i] = Math.min(ap.limits[i], Math.sqrt(ap.limits[i + 1] ** 2 + 2 * 6 * (L[i + 1].s - L[i].s))); });
  let t = 0, wrecks = 0; const log: string[] = [];
  for (; t < 200 && l.phase !== 'done'; t += 1 / 60) {
    const j = lips.findIndex((i) => i + 4 > ap.i), want = j < 0 || L[lips[j]].s - L[ap.i].s > 95 ? 0 : lanes[j]; ap.lane += Math.max(-0.07, Math.min(0.07, want - ap.lane)); const u = ap.drive(g.car);
    g.update(1 / 60, g.car.airTime > 0.03 ? COAST : u); if (g.mode === 'replay') { g.respawn(); ap.i = near(L, g.car.pos); }
    for (const e of g.events.splice(0)) { if (e.type === 'crash') { wrecks++; log.push(`${l.t.toFixed(0)}s CRASH at ${g.car.pos.x.toFixed(0)},${g.car.pos.z.toFixed(0)}`); } if (e.type === 'leap' && (e.now.e === 'leap' || e.now.e === 'miss')) log.push(`${l.t.toFixed(0)}s ${l.jumps[e.now.slot].name} ${e.now.e === 'leap' ? e.now.dist : 0} ${e.now.note ?? ''} @${l.last?.kph}`); }
  }
  if (trace) console.log(log.join('\n')); return { total: l.total, marks: l.marks.map((m) => m ?? 0), wrecks, left: l.left };
}
if (process.argv[1]?.endsWith('drop-lab.ts')) {
  if (process.argv[2] === 'jumps') { const g = lean(); shared = g; g.world.course.pier.jumps.forEach((k, j) => console.log(k.name.padEnd(11), [40, 50, 60, 70, 80, 90, 100, 110, 120, 130].map((v) => { const r = single(j, v); return `${v}${Math.abs(r.kph - v) > 2 ? `(${r.kph})` : ''}:${r.wreck ? 'X' : ''}${r.a.toFixed(0)}`; }).join('  '))); process.exit(); }
  if (process.send) process.on('message', ([p, n]: [string, number]) => { process.send!(Array.from({ length: n }, (_, i) => play(POLICIES[p], i + 1))); process.disconnect(); });
  else if (process.argv[2] === 'trace') console.log(play(POLICIES[process.argv[3]], Number(process.argv[4] ?? 1), true));
  else {
    const n = Number(process.argv[2] ?? 12), names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(POLICIES), queue = [...names], out: Record<string, ReturnType<typeof play>[]> = {}, m = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    await Promise.all(Array.from({ length: Math.min(6, names.length) }, async () => { for (let p; (p = queue.shift()); ) out[p] = await new Promise((ok) => { const c = fork(process.argv[1]); c.on('message', ok); c.send([p, POLICIES[p].err ? n : 1]); }); }));
    for (const p of names) { const r = out[p], s = r.map((q) => q.total).sort((a, b) => a - b); console.log(p.padEnd(11), `total ${m(s).toFixed(0).padStart(4)} (${s[0]}-${s.at(-1)})  wrecks ${m(r.map((q) => q.wrecks)).toFixed(1)}  left ${m(r.map((q) => q.left)).toFixed(0)}s  by jump ${r[0].marks.map((_, i) => m(r.map((q) => q.marks[i])).toFixed(0)).join(' ')}`); }
  }
}

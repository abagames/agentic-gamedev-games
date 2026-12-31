// Simulated drivers at LOOP THE LOOP. Usage: node tests/loop-lab.ts <seeds> [policy...] | node tests/loop-lab.ts trace <policy> [seed]. CAR=blue drives another car, AID=off without the aid.
import { Autopilot } from '../src/autopilot.ts';
import { Game } from '../src/game.ts';
import { rng } from '../src/math.ts';
import { HOLD, TUNE } from './lab-car.ts';

/** aim: speed held into each loop, kph. err: how far off that the driver really is; react: s until the foot follows the needle. */
interface Policy { aim: number[]; err: number; react: number }
/** What the signs ask for, and the speeds to drive in at that give it: a climb costs speed, more of it the faster the car. */
export const ASKED = [60, 100, 48, 80], ENTRY = [77, 300, 48, 108];
const same = (v: number) => ASKED.map(() => v), hold = (v: number): Policy => ({ aim: same(v), err: 1, react: 0.1 });
export const POLICIES: Record<string, Policy> = {
  idle: { aim: same(0), err: 0, react: 0 }, flat: { aim: same(300), err: 0, react: 0 }, hold48: hold(48), hold60: hold(60), hold77: hold(77), hold90: hold(90), hold108: hold(108), hold116: hold(116),
  literal: { aim: ASKED, err: 4, react: 0.2 }, sharp: { aim: ENTRY, err: 1, react: 0.05 }, human4: { aim: ENTRY, err: 4, react: 0.2 }, human8: { aim: ENTRY, err: 8, react: 0.3 }, human12: { aim: ENTRY, err: 12, react: 0.35 },
};
let shared: Game | null = null; const lean = () => { const g = new Game(); g.traffic.length = 0; g.cows.length = 0; (g as unknown as { record(): void }).record = () => {}; g.car.tune = { ...TUNE }; return g; };
export function play(P: Policy, seed: number, trace = false, assist = process.env.AID !== 'off') {
  const g = (shared ??= lean()), R = rng(seed * 7919), gauss = () => (R() + R() + R() + R() - 2) * 1.7; g.car.assist = assist; g.startLeap('loops'); const l = g.leap!, ap = new Autopilot(l.line, { max: 60, latG: 0.8 * HOLD, stunt: 60 });
  const aim = P.aim.map((v) => (v + gauss() * P.err) / 3.6), seen: number[] = [], log: string[] = [], lag = Math.round(P.react * 60); let wrecks = 0, foot = 0, turning = false;
  for (let t = 0; t < 200 && l.phase !== 'done'; t += 1 / 60) {
    const k = l.jumps[l.slot], u = ap.drive(g.car), v = g.car.speed, home = g.car.fwd.x > 0.92; if (home || l.pending) turning = false; else if (l.turn && l.line[ap.i].s > l.line[l.jumps[1].at![1]].s + 45) turning = true; seen.push(v); const read = seen[Math.max(0, seen.length - 1 - lag)];
    if (P.aim[0] === 0) u.throttle = 0; else if (k) { // near a loop only the asked speed counts, foot down or off it, brake on the flat
      const to = l.line[k.at![0]].s - l.line[ap.i].s, want = aim[k.slot], slow = to > 0 ? Math.sqrt(want ** 2 + 2 * 6 * Math.max(0, to - 6)) : want; foot = read < slow - (foot ? -0.3 : 0.3) ? 1 : 0;
      if (u.brake < 0.05 || g.car.onLoop) u.throttle = foot; u.brake = g.car.onLoop ? 0 : Math.max(u.brake, read > slow + 1.2 ? 1 : 0); if (u.brake > 0.05) u.throttle = 0;
    }
    if (turning && P.aim[0]) { // brakes on the straight, then full lock at walking pace until the car points home
      const near = v > 9 && g.car.fwd.x < -0.92; u.throttle = near ? 0 : v < 7 ? 0.7 : 0; u.brake = near && l.line[ap.i].s > l.line[l.jumps[1].at![1]].s + 6 ? 1 : 0; if (!near) u.steer = -1;
    }
    if (!assist && l.slot === 2 && !l.pending && !l.turn) u.throttle = Math.min(u.throttle, 0.4); // without the aid full power on the grass spins the car
    g.update(1 / 60, u); if (g.mode === 'replay') g.respawn(); if (Math.abs(l.i - ap.i) > 12) ap.i = l.i;
    for (const e of g.events.splice(0)) { if (e.type === 'crash') { wrecks++; log.push(`${l.t.toFixed(0)}s CRASH at ${g.car.pos.toArray().map((q) => q.toFixed(0))}`); } if (e.type === 'leap' && (e.now.e === 'leap' || e.now.e === 'miss')) log.push(`${l.t.toFixed(0)}s ${l.jumps[e.now.slot].name} ${e.now.e === 'leap' ? `${e.now.dist} @${e.now.kph.toFixed(0)}` : 0} ${e.now.note ?? ''}`); }
  }
  if (trace) console.log(log.join('\n')); return { total: l.total, marks: l.marks.map((m) => m ?? 0), wrecks, left: l.left };
}
if (process.argv[1]?.endsWith('loop-lab.ts')) {
  if (process.argv[2] === 'trace') console.log(play(POLICIES[process.argv[3]], Number(process.argv[4] ?? 1), true));
  else {
    const n = Number(process.argv[2] ?? 12), m = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    for (const p of process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(POLICIES)) { const r = Array.from({ length: POLICIES[p].err ? n : 1 }, (_, i) => play(POLICIES[p], i + 1)), s = r.map((q) => q.total).sort((a, b) => a - b); console.log(p.padEnd(9), `total ${m(s).toFixed(0).padStart(4)} (${s[0]}-${s.at(-1)})  wrecks ${m(r.map((q) => q.wrecks)).toFixed(1)}  left ${m(r.map((q) => q.left)).toFixed(0)}s  by loop ${r[0].marks.map((_, i) => m(r.map((q) => q.marks[i])).toFixed(0)).join(' ')}`); }
  }
}

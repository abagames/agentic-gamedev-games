// Simulated drivers with a stack of fish. Usage: node tests/fish-lab.ts <seeds> [way] [policy...]
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { Autopilot } from '../src/autopilot.ts';
import { CUT, FISH, ways } from '../src/fish.ts';
import { Game } from '../src/game.ts';
import type { Controls } from '../src/vehicle.ts';
import { weave } from '../src/weave.ts';

/** latG: how hard it corners. max: top speed, m/s. jump: speed on ramps. keen: seconds looked ahead in traffic. soft: how gently it works the pedals and picks its lane. */
interface Policy { latG: number; max: number; jump: number; keen: number; soft?: number; /** Keys: pedals fully down or up, answered this late, s. */ keys?: number }
export const POLICIES: Record<string, Policy> = {
  rush: { latG: 1, max: 56, jump: 30, keen: 2.2 }, brisk: { latG: 0.75, max: 46, jump: 28, keen: 2.4 }, slow: { latG: 0.4, max: 24, jump: 24, keen: 3 }, steady: { latG: 0.45, max: 32, jump: 26, keen: 3 },
  place: { latG: 0.5, max: 54, jump: 26, keen: 3.2, soft: 0.45 }, placeCalm: { latG: 0.42, max: 46, jump: 26, keen: 3.2, soft: 0.4 }, humanPlace: { latG: 0.46, max: 46, jump: 25, keen: 3, soft: 0.45, keys: 0.2 }, humanBrisk: { latG: 0.62, max: 50, jump: 27, keen: 2.6, soft: 0.8, keys: 0.2 }, humanSlow: { latG: 0.4, max: 24, jump: 24, keen: 3, soft: 0.45, keys: 0.2 }, placeKeen: { latG: 0.58, max: 56, jump: 27, keen: 3, soft: 0.6 },
};
let shared: Game | null = null;
export function play(way: 'coast' | 'county', name: string, seed: number) {
  const P = POLICIES[name], g = (shared ??= (() => { const q = new Game(); (q as unknown as { record(): void }).record = () => {}; return q; })()); g.startFish(); const f = g.fish!; f.t = -0.01;
  const R = ways(g.world.course, process.env.CUT ? JSON.parse(process.env.CUT) : CUT)[way], L = R.at(-1)!.s, ap = new Autopilot(R, { latG: P.latG, max: P.max, stunt: P.jump + 2 }), car = g.car, S = f.stack;
  if (P.soft) { const v = ap.limits, d = 9.81 * 0.5 * P.soft * 1.1; for (let i = v.length - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * d * (R[i + 1].s - R[i].s))); }
  g.traffic.forEach((c, i) => { c.s = (c.s + seed * 61.7 + ((i * seed * 37) % 50)) % 5700; c.knocked = 0; }); ap.i = 2; let had = FISH.crates;
  let t = 0, crash = 0, bump = 0, land = 0, lane = 2.8, air = false, thr = 0, brk = 0; const lostAt: string[] = [], thuds: string[] = [], q: Controls[] = [];
  for (; t < 130 && f.phase !== 'done'; t += 1 / 60) {
    const me = R[ap.i], v = Math.max(0, car.speed), mine = (car.pos.x - me.p.x) * me.r.x + (car.pos.z - me.p.z) * me.r.z; const seen = [];
    for (const c of g.traffic) { if (c.pos.distanceToSquared(car.pos) > 210 ** 2) continue; let b = ap.i, d = 1e9; for (let j = Math.max(0, ap.i - 12); j < Math.min(R.length, ap.i + 75); j++) { const e = R[j].p.distanceToSquared(c.pos); if (e < d) { d = e; b = j; } } if (d > 64) continue; const f = R[b]; seen.push({ s: f.s + (c.pos.x - f.p.x) * f.t.x + (c.pos.z - f.p.z) * f.t.z, lane: (c.pos.x - f.p.x) * f.r.x + (c.pos.z - f.p.z) * f.r.z, v: c.vel.x * f.t.x + c.vel.z * f.t.z, half: c.hl, wide: 1.05 }); }
    const w = seen.length ? weave(seen, me.s, mine, v, 2.4, P.keen, { room: 4.4, side: P.soft ? 2.6 : 4 }) : { lane: me.kind === 'ramp' ? 0 : 1.6, brake: 0, hit: 9 }; lane += Math.max(-0.06, Math.min(0.06, w.lane - lane)); ap.lane = lane;
    const c = ap.drive(car); if (P.soft) { thr += Math.max(-0.05, Math.min(0.03, Math.min(c.throttle, 0.35 + P.soft) - thr)); brk += Math.max(-0.05, Math.min(0.035, Math.min(c.brake, P.soft) - brk)); c.throttle = thr; c.brake = brk; } if (w.brake) { c.brake = Math.max(c.brake, w.brake * (w.hit < 1.4 ? 1 : 0.5)); c.throttle = 0; }
    if (P.keys) { // a key is down or up: it is tapped to hold a middling pedal
      const beat = (t * 3) % 1, k = { steer: c.steer, throttle: c.throttle > 0.75 || c.throttle > beat + 0.12 ? 1 : 0, brake: c.brake > 0.85 || c.brake > beat + 0.08 ? 1 : 0, hand: false }; q.push(k); const o = q.length > P.keys * 60 ? q.shift()! : q[0]; c.throttle = o.throttle; c.brake = o.brake; c.steer = o.steer * 0.4 + c.steer * 0.6; }
    g.update(1 / 60, c); if (g.mode === 'replay') g.respawn(); for (const e of g.events.splice(0)) { if (e.type === 'crash') { crash++; lostAt.push('CRASH'); } if ((e as { type: string }).type === 'bump') bump++; }
    if (g.mode !== 'drive') continue; const inAir = car.grounded === 0; const n = had - S.n; had = S.n; if (S.thud) { thuds.push(S.thud.toFixed(1) + '/' + car.speed.toFixed(0)); S.thud = 0; } if (n) { lostAt.push(`${n}@${me.s.toFixed(0)}${air ? 'L' : ''}`); if (air) land += n; } air = inAir;
  }
  return { t, n: S.n, crash, bump, land, L, end: f.arrived, medal: f.medal, lostAt, thuds };
}
const [, , a, ...rest] = process.argv;
if (process.send) process.on('message', (m: { way: 'coast' | 'county'; p: string; seed: number }) => process.send!({ ...m, r: play(m.way, m.p, m.seed) }));
else if (a && process.argv[1].endsWith('fish-lab.ts')) {
  const N = Number(a), W = rest.filter((q) => q === 'coast' || q === 'county'), ps = rest.filter((q) => q in POLICIES), jobs = (W.length ? W : ['coast', 'county']).flatMap((way) => (ps.length ? ps : Object.keys(POLICIES)).flatMap((p) => Array.from({ length: N }, (_, seed) => ({ way, p, seed })))), out: { way: string; p: string; r: ReturnType<typeof play> }[] = [], all = jobs.length;
  for (let k = 0; k < Math.min(all, 10, availableParallelism() - 2); k++) { const c = fork(process.argv[1]); const next = () => { const j = jobs.shift(); if (j) c.send(j); else c.kill(); }; c.on('message', (m: never) => { out.push(m); next(); if (out.length === all) show(); }); next(); }
  const show = () => { for (const key of [...new Set(out.map((q) => `${q.way} ${q.p}`))].sort()) { const q = out.filter((o) => `${o.way} ${o.p}` === key).map((o) => o.r), m = (f: (r: (typeof q)[0]) => number) => (q.reduce((s, r) => s + f(r), 0) / q.length).toFixed(1); console.log(key.padEnd(17), 'time', m((r) => r.t), `(${Math.min(...q.map((r) => r.t)).toFixed(0)}-${Math.max(...q.map((r) => r.t)).toFixed(0)})`, 'crates', m((r) => r.n), `(${q.map((r) => r.n).join(' ')})`, 'medals', q.map((r) => r.medal).join(''), 'crash', m((r) => r.crash), 'landing', m((r) => r.land), 'arrived', q.filter((r) => r.end).length, '|', q[0].L.toFixed(0), 'm', 'thud', q[0].thuds.join(' '), '|', q[0].lostAt.slice(0, 12).join(' ')); } };
}

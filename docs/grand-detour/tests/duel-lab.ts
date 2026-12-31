// Simulated players for a duel. Usage: node tests/duel-lab.ts <seeds> [policy...]   Policies run side by side in child processes.
import { fork } from 'node:child_process';
import { Vector3 } from 'three';
import { Autopilot } from '../src/autopilot.ts';
import { weave } from '../src/weave.ts';
import { DUELS, type DuelName } from '../src/duel.ts';
import { Game } from '../src/game.ts';
import { rng } from '../src/math.ts';
import type { Controls } from '../src/vehicle.ts';
import { HOLD, TUNE } from './lab-car.ts';

/** latG: bravery in bends. delay: reaction, s. keys: on/off steering. pass: how it deals with the rival. */
interface Policy { latG: number; max?: number; delay?: number; keys?: boolean; pass: 'none' | 'side' | 'inside' | 'feint' | 'ram' | 'lane' | 'tail' | 'thread'; /** In front: what it does about the rival behind. */ guard?: 'fix' | 'inside' | 'mirror' | 'watch' | 'read'; at?: number; keen?: number; noTrees?: boolean; cut?: [number, number][]; slip?: number; /** How hard it plans to brake, m/s2: the higher, the later. */ brk?: number }
export const POLICIES: Record<string, Policy> = {
  idle: { latG: 0, pass: 'none' }, follow: { latG: 0.86, pass: 'none' }, followFast: { latG: 1.1, pass: 'none' },
  side: { latG: 0.95, pass: 'side' }, inside: { latG: 0.95, pass: 'inside' }, feint: { latG: 0.95, pass: 'feint' },
  strong: { latG: 1.1, pass: 'feint' }, strongSide: { latG: 1.1, pass: 'side' },
  human: { latG: 0.74, delay: 0.2, keys: true, pass: 'side', slip: 0.25 }, humanGood: { latG: 0.86, delay: 0.17, keys: true, pass: 'feint', slip: 0.12 },
  humanSide: { latG: 0.86, delay: 0.17, keys: true, pass: 'side', slip: 0.12 },
  ram: { latG: 0.95, pass: 'ram' },
  // braking for a bend: early, usual, late, at the limit, beyond it
  brk35: { latG: 0.95, pass: 'inside', brk: 3.5 }, brk5: { latG: 0.95, pass: 'inside', brk: 5 }, brk65: { latG: 0.95, pass: 'inside' }, brk8: { latG: 0.95, pass: 'inside', brk: 8 }, brk10: { latG: 0.95, pass: 'inside', brk: 10 }, brk13: { latG: 0.95, pass: 'inside', brk: 13 }, brk40: { latG: 0.95, pass: 'inside', brk: 40 },
  brk18: { latG: 0.95, pass: 'inside', brk: 18 }, brkSide: { latG: 0.95, pass: 'side', brk: 10 }, brkTail: { latG: 0.95, pass: 'none', brk: 10 },
  tailLate: { latG: 0.95, pass: 'none', brk: 8 }, sideLate: { latG: 0.95, pass: 'side', brk: 8 }, feintLate: { latG: 0.95, pass: 'feint', brk: 8 }, flat: { latG: 50, pass: 'side' },
  brkHuman: { latG: 0.8, delay: 0.2, keys: true, pass: 'inside', slip: 0.2 }, brkGood: { latG: 0.9, delay: 0.17, keys: true, pass: 'inside', slip: 0.1, brk: 7 }, brkBold: { latG: 0.95, delay: 0.12, keys: true, pass: 'inside', slip: 0.05, brk: 14 },
  // among other cars: one line all the way, along the grass, or reading the gaps with good or ordinary eyes and hands
  centre: { latG: 0.95, pass: 'lane', at: 0 }, right: { latG: 0.95, pass: 'lane', at: 4.9 }, left: { latG: 0.95, pass: 'lane', at: -4.9 }, left44: { latG: 0.95, pass: 'lane', at: -4.4 }, left46: { latG: 0.95, pass: 'lane', at: -4.6 }, left48: { latG: 0.95, pass: 'lane', at: -4.8 }, verge: { latG: 0.95, pass: 'lane', at: 8.2 }, vergeL: { latG: 0.95, pass: 'lane', at: -8.2 }, tail: { latG: 0.95, pass: 'tail' },
  thread: { latG: 1, pass: 'thread', keen: 3.4 }, threadLate: { latG: 1, pass: 'thread', keen: 1.8 }, threadHuman: { latG: 0.8, delay: 0.2, keys: true, pass: 'thread', slip: 0.2, keen: 2.6 }, threadGood: { latG: 0.88, delay: 0.17, keys: true, pass: 'thread', slip: 0.1, keen: 3 }, threadCareful: { latG: 0.8, delay: 0.2, keys: true, pass: 'thread', slip: 0.2, keen: 2.6, max: 40 },
  // staying in front: not looking, one line all the way, always the inside, following every move, or waiting until the rival has chosen
  blind: { latG: 0.95, pass: 'side' }, blindFast: { latG: 1.1, pass: 'side' }, midway: { latG: 0.95, pass: 'side', guard: 'fix', at: 0 }, keepR: { latG: 0.95, pass: 'side', guard: 'fix', at: 2.6 }, keepL: { latG: 0.95, pass: 'side', guard: 'fix', at: -2.6 }, inner: { latG: 0.95, pass: 'side', guard: 'inside' },
  mirror: { latG: 0.95, pass: 'side', guard: 'mirror' }, watch: { latG: 0.95, pass: 'side', guard: 'watch' }, watchFast: { latG: 1.1, pass: 'side', guard: 'watch' },
  read: { latG: 0.95, pass: 'side', guard: 'read' }, readFast: { latG: 1.1, pass: 'side', guard: 'read' }, innerFast: { latG: 1.1, pass: 'side', guard: 'inside' }, innerGood: { latG: 0.9, delay: 0.17, keys: true, pass: 'side', guard: 'inside', slip: 0.1 }, readGood: { latG: 0.9, delay: 0.17, keys: true, pass: 'side', guard: 'read', slip: 0.1 }, // read: in front of where the rival is heading
  blindHuman: { latG: 0.8, delay: 0.2, keys: true, pass: 'side', slip: 0.2 }, watchHuman: { latG: 0.8, delay: 0.2, keys: true, pass: 'side', guard: 'watch', slip: 0.2 }, watchGood: { latG: 0.9, delay: 0.17, keys: true, pass: 'side', guard: 'watch', slip: 0.1 }, blindGood: { latG: 0.9, delay: 0.17, keys: true, pass: 'side', slip: 0.1 },
  // across the fields wherever that is shorter
  cutAll: { latG: 0.95, pass: 'side', cut: [[-440, 78], [-345, 72], [-265, 72], [-60, 98], [170, 107], [271, 125], [314, 300], [315, 440], [300, 520], [224, 600]] },
  cutBend: { latG: 0.95, pass: 'side', cut: [[-440, 78], [-345, 72], [-265, 72], [-60, 98], [20, 95]] },
  cutClean: { latG: 0.95, pass: 'side', noTrees: true, cut: [[-440, 78], [-345, 72], [-265, 72], [-60, 98], [20, 95]] }, // the most the short cut could ever give
};
const DUEL = (process.env.DUEL ?? 'farm') as DuelName; // DUEL=city runs the other race
/** Without the replay recording, traffic and cows, none of which reach this road, a race runs several times faster. */
const lean = (meets: boolean) => { const g = new Game(); if (!meets) g.traffic.length = 0; g.cows.length = 0; (g as unknown as { record(): void }).record = () => {}; g.car.tune = { ...TUNE }; return g; };
const shared = new Map<boolean, Game>(); // building the county takes longer than the race
export function play(name: DuelName, policy: string, seed: number, trace = false) {
  const P = POLICIES[policy], m = 'meets' in DUELS[name], g = shared.get(m) ?? shared.set(m, lean(m)).get(m)!, R = rng(seed * 7919); g.startDuel(name, seed); g.world.nearObstacles = P.noTrees ? () => {} : Object.getPrototypeOf(g.world).nearObstacles; const d = g.duel!, ap = new Autopilot(d.way0, { latG: (P.latG || 0.5) * HOLD, max: P.max ?? 54, brake: P.brk }); ap.i = d.me.i; ap.lane = d.me.lane;
  let steer = 0, crashes = 0, firstPass = -1, t = 0, sideT = 0, side = 1, bumps = 0, k = 0, lapse = 0, changes = 0; let plan = 0, ease = 0, ahead = 0, planT = 0; const eyes: number[] = [], q: Controls[] = [], where: number[] = [], lost: number[] = [];
  for (; t < 150 && d.phase !== 'done'; t += 1 / 60) {
    const gap = d.gap, foe = d.car, near = gap < 0 && gap > -28 && d.out === 0; sideT -= 1 / 60; let c: Controls, lane = 0, wide = 1;
    let safe = Infinity; const ramp = [0, 8, 16].some((n) => d.route[Math.min(d.route.length - 1, d.me.i + n)].kind === 'ramp');
    eyes.push(d.it.lane); if (eyes.length > 30) eyes.shift(); // what the mirror showed a quarter of a second ago
    if (P.pass === 'lane') lane = ramp || (d.me.s > 880 && d.me.s < 1090) ? 0 : P.at!;
    else if (P.pass === 'tail') { lane = d.it.lane; safe = gap > -9 && gap < 2 && d.me.s < 1500 ? d.car.speed - 1 : Infinity; }
    else if (P.pass === 'thread') { const all = d.out > 0 ? d.cars : [...d.cars, { s: d.it.s, lane: d.it.lane, v: foe.speed, half: 2.1, wide: 0.9 }]; if (sideT <= 0) { sideT = P.delay ? 0.25 : 0.1; const w = weave(all, d.me.s, d.me.lane, g.car.speed, 0, P.keen!, { gap: P.delay ? 1 : 0.6, lag: P.delay ? 0.7 : 0.5 }); plan = ramp ? Math.max(-2, Math.min(2, ap.lane)) : w.lane; ease = ramp ? 0 : w.brake; } lane = plan; if (ease) safe = g.car.speed - ease * 4; }
    else if (near && P.pass !== 'none') {
      if (P.pass === 'side' && sideT <= 0) { side = d.it.lane > 0 ? -1 : 1; sideT = 1.5; }
      if (P.pass === 'inside') { const a = d.route[Math.min(d.route.length - 1, d.me.i + 25)], b = d.route[d.me.i]; side = b.t.x * a.t.z - b.t.z * a.t.x > 0 ? 1 : -1; }
      if (P.pass === 'feint' && sideT <= 0) { // show one side, and once the rival has answered go the other way
        if (d.stick > 0.3 && gap > -16) { side = d.lane > 0 ? -1 : 1; sideT = 1.3; } else { side = -side; sideT = 0.45; } }
      lane = P.pass === 'ram' ? d.it.lane + (gap > -9 ? 0.8 : 0) : side * 3.6;
    } else if (P.guard && gap > 0 && gap < 34 && d.out === 0 && !ramp) {
      const seen = eyes[eyes.length - 15] ?? eyes[0], early = eyes[0] /* a quarter of a second before that: which way it is moving */, a = d.route[Math.min(d.route.length - 1, d.me.i + 25)], b = d.route[d.me.i], turn = b.t.x * a.t.z - b.t.z * a.t.x;
      lane = P.guard === 'fix' ? P.at! : P.guard === 'read' ? (gap < 4.5 ? ap.lane : Math.max(-3.4, Math.min(3.4, (seen + (seen - early) * 2.5) * 0.85))) : P.guard === 'inside' ? (Math.abs(turn) < 0.05 ? ap.lane : Math.sign(turn) * 2.8) : P.guard === 'mirror' ? Math.max(-3.2, Math.min(3.2, seen)) : Math.abs(seen) > 2.5 ? Math.sign(seen) * 3.2 : gap < 7 ? ap.lane : 0;
      if (Math.abs(turn) > 0.05 && lane * turn < 0) { lane = Math.max(-2.4, Math.min(2.4, lane)); wide = Math.abs(ap.lane) > 1 ? 0.95 : 1; } // nobody covers the outside of a bend at full speed
    } else if (gap > 0 && gap < 8) lane = Math.max(-3, Math.min(3, d.me.lane)); else lane = 0;
    if (d.spec.head < 0 && P.guard !== 'fix' && !ramp && P.pass === 'side') { const back = d.out > 0 || gap > 0 ? [] : [{ s: d.it.s, lane: d.it.lane, v: foe.speed, half: 2.1, wide: 0.9 }]; if (planT-- <= 0) { planT = P.delay ? 12 : 6; const w = weave([...d.cars, ...back], d.me.s, d.me.lane, g.car.speed, lane, P.delay ? 2.6 : 3.2, { pull: 0.6, gap: P.delay ? 1 : 0.6, lag: P.delay ? 0.7 : 0.5 }); plan = w.lane; ease = w.brake; } lane = plan; if (ease) safe = g.car.speed - ease * 4; }
    const pair = d.narrow(d.me.s); if (pair !== null) { lane = pair > 25 ? lane * 0.5 : 0; if (pair > -42 && d.gap < 0 && d.gap > -6 && P.pass !== 'inside') safe = foe.speed - 2; } // the line through the logs
    const SL = pair !== null ? 5 / 60 : (ap.limits[Math.min(d.route.length - 1, d.me.i + 8)] < 46 ? 2 : P.delay ? 3.5 : 5) / 60 * (d.spec.meets ? 1.3 : d.spec.head < 0 ? 1.6 : 1); if (!d.spec.meets && d.spec.head > 0 && Math.abs(lane) > 2.8 && SL < 0.04) lane = Math.sign(lane) * 2.8; // smooth hands in a bend
    ap.lane += Math.max(-SL, Math.min(SL, lane - ap.lane)); ap.pace = Math.abs(d.me.lane) > 6 && !P.cut && P.pass !== 'lane' ? 0.8 : wide; ap.ahead = P.delay ? g.car.speed * (P.delay + 0.12) : 0;
    if (lapse > 0) lapse -= 1 / 60; else if (P.slip && R() < P.slip / 60) lapse = 0.35; // looks away now and then
    c = ap.drive(g.car); if (safe < g.car.speed) { c.throttle = 0; c.brake = Math.max(c.brake, Math.min(1, (g.car.speed - safe) * 0.2)); }
    if (P.cut && k < P.cut.length) { const [x, z] = P.cut[k], p = V.set(x, g.car.pos.y, z).sub(g.car.pos); if (p.length() < 16 || (p.length() < 70 && p.dot(g.car.fwd) < 0)) k++; else if (k < P.cut.length) { const z1 = p.dot(g.car.right), x1 = p.dot(g.car.fwd); c = { steer: Math.max(-1, Math.min(1, Math.atan2(z1, x1) * 3)), throttle: Math.abs(z1 / Math.max(5, x1)) > 0.5 && g.car.speed > 22 ? 0 : 1, brake: 0, hand: false }; } }
    const D = V.subVectors(foe.pos, g.car.pos), a = D.dot(g.car.fwd); if (a > 2 && a < 5.5 + Math.max(0, g.car.speed - foe.speed) * 0.8 && Math.abs(D.dot(g.car.right)) < 1.9 && d.out === 0 && P.pass !== 'ram' && P.pass !== 'thread') { c.throttle = 0; c.brake = Math.max(c.brake, Math.min(1, (g.car.speed - foe.speed) * 0.25)); }
    if (P.latG === 0) c = { steer: 0, throttle: 0, brake: 0, hand: false };
    if (P.delay) { q.push(c); c = q.length > P.delay * 60 ? q.shift()! : q[0]; if (lapse > 0) c = { ...c, steer: 0 }; }
    if (P.keys) { const z = d.spec.meets ? 0.035 : 0.12 /* short taps, to line up with a gap */, w = c.steer > steer + z ? 1 : c.steer < steer - z ? -1 : Math.abs(c.steer) < z ? 0 : Math.sign(steer), rate = w === 0 ? 7 : Math.sign(w) !== Math.sign(steer) ? 9 : 4.1; steer += (w - steer) * (1 - Math.exp(-rate / 60)); c = { steer, throttle: c.throttle > 0.3 ? 1 : 0, brake: c.brake > 0.3 ? 1 : 0, hand: false }; }
    g.update(1 / 60, c); if (d.phase === 'race' && d.gap > 0) ahead += 1 / 60;
    if (g.mode === 'replay') g.respawn();
    if (trace && Math.round(t * 60) % 30 === 0) console.log(t.toFixed(1), 's', d.me.s.toFixed(0), 'gap', d.gap.toFixed(1), 'v', g.car.speed.toFixed(0), foe.speed.toFixed(0), 'lane', d.me.lane.toFixed(1), d.it.lane.toFixed(1), 'draft', g.car.draft.toFixed(2), d.out > 0 ? 'OUT' : '', g.mode);
    for (const e of g.events.splice(0)) { if (e.type === 'crash') crashes++; if (e.type === 'bump') bumps++; if (e.type === 'passed') { changes++; if (e.ahead) { where.push(Math.round(d.me.s)); if (firstPass < 0) firstPass = d.t; } else lost.push(Math.round(d.me.s)); } if (e.type === 'respawn') { ap.i = d.me.i; q.length = 0; steer = 0; } }
  }
  return { win: d.win, t: d.t, gap: d.gap, crashes, changes, bumps, wrecks: d.wrecks, firstPass, where, lost, rivalS: d.it.s, ahead: ahead / d.t };
}
const V = new Vector3();
if (process.env.RIVAL) Object.assign(DUELS[DUEL].rival, JSON.parse(process.env.RIVAL)); // try other settings without editing
if (process.argv[1]?.endsWith('duel-lab.ts')) {
  if (process.send) process.on('message', ([p, n]: [string, number]) => { process.send!(Array.from({ length: n }, (_, i) => play(DUEL, p, i + 1))); process.disconnect(); });
  else {
    const n = Number(process.argv[2] ?? 12), names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(POLICIES), queue = [...names], out: Record<string, ReturnType<typeof play>[]> = {};
    await Promise.all(Array.from({ length: Math.min(6, names.length) }, async () => { for (let p; (p = queue.shift()); ) out[p] = await new Promise((ok) => { const c = fork(process.argv[1]); c.on('message', ok); c.send([p, n]); }); }));
    const m = (a: number[]) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-');
    console.log(DUEL, `${n} seeds`); for (const p of names) { const r = out[p]; console.log(p.padEnd(11), `win ${String(Math.round((r.filter((q) => q.win).length / n) * 100)).padStart(3)}%  time ${m(r.map((q) => q.t))}  end gap ${m(r.map((q) => q.gap))}  crashes ${m(r.map((q) => q.crashes))}  rival wrecks ${m(r.map((q) => q.wrecks))}  in front ${m(r.map((q) => q.ahead * 100))}%  lead changes ${m(r.map((q) => q.changes))}  first pass ${m(r.filter((q) => q.firstPass >= 0).map((q) => q.firstPass))}s  at ${r.flatMap((q) => q.where).slice(0, 10).join(' ')}`); }
  }
}

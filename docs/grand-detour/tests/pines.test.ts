import test from 'node:test';
import assert from 'node:assert/strict';
import { Autopilot } from '../src/autopilot.ts';
import { DUELS, LOGS } from '../src/duel.ts';
import { Game } from '../src/game.ts';
import { play } from './duel-lab.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, g = new Game(), S = DUELS.pines;
const go = (seed = 1) => { g.startDuel('pines', seed); const d = g.duel!; while (d.phase === 'grid') g.update(1 / 60, idle); return d; };
/** Drives alone down a line of its own: metres right of the centre at each point. */
const alone = (lane: (s: number) => number, way = false) => { const d = go(); d.drives = () => [idle]; d.put(d.car, 2, 80, 0); const ap = new Autopilot(way ? d.way0 : d.route, { latG: 0.95 }); ap.i = d.me.i; let crashes = 0; for (let k = 0; k < 60 * 75 && d.phase !== 'done'; k++) { ap.lane = lane(d.me.s); g.update(1 / 60, ap.drive(g.car)); for (const e of g.events.splice(0)) { if (e.type === 'crash') crashes++; if (e.type === 'respawn') ap.i = d.me.i; } if (g.mode === 'replay') g.respawn(); if (d.missed) break; } return { crashes, missed: d.missed, won: d.gate >= d.gates.length, s: d.me.s }; };

test('left alone, the rival finds its way through the logs and wins', () => { for (const seed of [1, 2, 3]) { const d = go(seed); g.duel!.put(g.car, 2, 60, 0); for (let k = 0; k < 60 * 90 && d.phase !== 'done'; k++) g.update(1 / 60, idle); assert.equal(d.phase, 'done'); assert.equal(d.win, false); assert.equal(d.wrecks, 0); } });
test('the way through the logs is open; straight on ends in them, on either side; round them misses the gate or gains nothing', () => {
  const ok = alone(() => 0, true); assert.ok(ok.won && !ok.crashes); for (const l of [-3, 0, 3]) assert.ok(alone(() => l).crashes > 0, `lane ${l}`);
  for (const l of [-12, 12]) { const r = alone((s) => (S.logs.some((q) => s > q.at - 60 && s < q.at + LOGS.apart + 5) ? l : 0)); console.log(l, r); assert.ok(r.missed || r.crashes > 0, `round by ${l}`); }
});
test('the logs stand only during this race', () => {
  const stacks = () => { let n = 0; for (const l of S.logs) { const f = g.world.course.pines.find((q) => q.s >= l.at)!; g.world.nearObstacles(f.p.x, f.p.z, (o) => { if (o.r === 0.7 && !o.off) n++; }); } return n; };
  go(); g.update(1 / 60, idle); assert.ok(stacks() >= 30); g.leaveEvent(); g.update(1 / 60, idle); assert.equal(stacks(), 0); g.startDuel('farm', 1); g.update(1 / 60, idle); assert.equal(stacks(), 0);
});
test('no car of the county on the road during the race, and none on top of the player after it', () => { go(); for (let k = 0; k < 600; k++) { g.update(1 / 60, idle); assert.ok(g.traffic.every((c) => c.pos.y < -50)); } g.leaveEvent(); g.update(1 / 60, idle); for (const c of g.traffic) assert.ok(c.pos.y > -50 && c.pos.distanceTo(g.car.pos) > 60); });
test('nobody comes back among the logs', () => { for (const l of S.logs) for (let s = l.at - 45; s < l.at + 45; s += 6) { const d = go(); d.gate = 9; const i = d.back(d.route.findIndex((f) => f.s >= s)), at = d.route[i].s; assert.ok(at <= l.at - 30 || at >= l.at + LOGS.apart + 5, `${s} -> ${at}`); } });
test('a win counts as an event and towards the final, and brings no car', () => { const h = new Game(); h.startDuel('pines', 1); const d = h.duel!; while (d.phase === 'grid') h.update(1 / 60, idle); d.gate = d.gates.length - 1; const i = d.route.indexOf(d.finish) - 6; d.me.i = i; d.put(h.car, i, 0, 25); for (let k = 0; k < 90; k++) h.update(1 / 60, { ...idle, throttle: 1 }); assert.ok(d.win && !d.prize); assert.equal(h.done('pines'), 1); assert.deepEqual(h.garage, ['red']); assert.ok(!h.needs('final').includes('pines')); });
test('braking late wins more than braking early; sitting behind and not braking lose', () => { const won = (p: string, n: number) => Array.from({ length: n }, (_, i) => play('pines', p, i + 1)).filter((q) => q.win).length, r = { early: won('brk35', 6), late: won('brk18', 8), tail: won('brkTail', 4), flat: won('flat', 4) }; console.log(r); assert.ok(r.early === 0 && r.tail === 0 && r.flat === 0); assert.ok(r.late >= 2 && r.late <= 7); });

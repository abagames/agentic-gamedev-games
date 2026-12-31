/** FRESH FISH: the stack answers to how the car is driven, the clock and the ways. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FISH, Stack } from '../src/fish.ts';
import { Game } from '../src/game.ts';
import type { Vehicle } from '../src/vehicle.ts';
import { Vector3 } from 'three';
import { play } from './fish-lab.ts';

const g = new Game(), idle = { steer: 0, throttle: 0, brake: 0, hand: false }, run = (s: number, c = idle) => { for (let t = 0; t < s; t += 1 / 60) g.update(1 / 60, c); };
const start = () => { g.startFish(); run(3.1); assert.equal(g.fish!.phase, 'run'); return g.fish!; };
/** Pushes the stack by a steady pull, in g, for some seconds. */
const push = (S: Stack, side: number, long: number, s: number) => { const car = { vel: new Vector3(0, 0, 20), fwd: new Vector3(0, 0, 1), grounded: 4 } as unknown as Vehicle; let n = 0; S.update(car, 1 / 240); for (let t = 0; t < s; t += 1 / 240) { car.vel.x += (side * 9.81) / 240; car.vel.z += (long * 9.81) / 240; n += S.update(car, 1 / 240); } return n; };

test('a jolt is borne, a long pull is not, and a lower stack bears more', () => {
  assert.equal(push(new Stack(), 1, 0, 0.12), 0); assert.equal(push(new Stack(), 0.45, 0, 8), 0); assert.ok(push(new Stack(), 0.95, 0, 3) >= 2);
  const low = new Stack(); low.n = 3; assert.equal(push(low, 0.75, 0, 1.2), 0); assert.ok(push(new Stack(), 0.75, 0, 1.2) > 0);
});
test('pulling away costs nothing; braking as hard for as long does', () => { assert.equal(push(new Stack(), 0, 0.8, 2), 0); assert.ok(push(new Stack(), 0, -0.95, 2) > 0); const f = start(); run(5, { ...idle, throttle: 1 }); assert.equal(f.count, FISH.crates); });
test('the drop off the bridge jump is free below a speed and costs crates above it', () => {
  const jump = (v: number) => { const f = start(), R = f.ways.coast, i = R.findIndex((q) => q.kind === 'ramp') - 3; g.car.place(R[i].p, R[i].t, R[i].u, v); f.stack.settle(); const n = f.count; run(4, { ...idle, throttle: 0.25 }); return n - f.count; };
  assert.equal(jump(22), 0); assert.ok(jump(32) >= 2);
});
test('a wreck throws out half, losing all or the clock ends it, and only an arrival earns a medal', () => {
  let f = start(); f.crashed(); run(0.05); assert.equal(f.count, 6); f.stack.n = 0; run(0.05); assert.equal(f.phase, 'done'); assert.equal(f.medal, 0);
  f = start(); f.t = FISH.time - 0.02; run(0.1); assert.equal(f.phase, 'done'); assert.equal(f.count, 12); assert.equal(f.medal, 0);
  f = start(); f.stack.n = 9; g.car.place(f.goal.p, f.goal.t, f.goal.u, 10); run(0.05); assert.ok(f.arrived); assert.equal(f.medal, 2); g.leaveEvent(); assert.ok(g.free && !g.fish);
});
test('being put back on the road does not shake the stack', () => { const f = start(); run(4, { ...idle, throttle: 1 }); const n = f.count; g.respawn(); run(1); assert.equal(f.count, n); });
test('both ways: choosing where to hurry earns a medal, crawling is too late, flat out loses everything', () => {
  for (const way of ['coast', 'county'] as const) { const a = play(way, 'place', 1); assert.ok(a.end && a.medal >= 1, `${way} ${a.n}`); const b = play(way, 'slow', 1); assert.ok(!b.end && b.medal === 0, `${way} slow ${b.t}`); const c = play(way, 'rush', 1); assert.equal(c.medal, 0); }
});
test('its best is kept whatever the car, a medal wins the van once, and what never arrived is no best', () => {
  const h = new Game(), end = (n: number, t: number, there = true) => { h.startFish(); const f = h.fish!; for (let k = 0; k < 186; k++) h.update(1 / 60, idle); f.stack.n = n; f.t = t; if (there) h.car.place(f.goal.p, f.goal.t, f.goal.u, 10); for (let k = 0; k < 3; k++) h.update(1 / 60, idle); return f; };
  let f = end(12, FISH.time - 0.01, false); assert.ok(!f.record && !h.fishBest); f = end(4, 90); assert.ok(f.record && !f.first && h.done('fish') === 0); f = end(9, 95); assert.ok(f.record && f.first && h.done('fish') === 2 && h.garage.includes('van')); h.leaveEvent(); assert.equal(h.carName, 'van'); f = end(9, 90); assert.ok(f.record && !f.first); f = end(8, 70); assert.ok(!f.record && h.fishBest!.n === 9);
});

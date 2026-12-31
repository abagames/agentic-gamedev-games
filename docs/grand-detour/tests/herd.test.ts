import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.ts';
import { HERD, PEN, penPosts } from '../src/herd.ts';
import { PASTURE } from '../src/statics.ts';
import { play } from './herd-lab.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, g = new Game(), run = (h: Game, s: number) => { for (let k = 0; k < s * 60; k++) h.update(1 / 60, idle); };
test('eight cows in two groups, the pen empty, the car standing clear on the grass', () => {
  g.startHerd(1); const h = g.herd!; run(g, 1); assert.equal(g.eventPhase, 'grid'); assert.equal(h.beasts.length, HERD.cows); assert.equal(h.count, 0); assert.ok(!g.free && Math.abs(g.car.speed) < 0.3 && g.car.up.y > 0.97);
  for (const b of h.beasts) assert.ok(Math.hypot(b.cow.x - g.car.pos.x, b.cow.z - g.car.pos.z) > 25); for (const [x, z] of penPosts()) assert.ok(Math.hypot(x - g.car.pos.x, z - g.car.pos.z) > 6);
});
test('left alone nothing gets in, and the clock ends it', () => { g.startHerd(2); run(g, HERD.time + 4); assert.equal(g.eventPhase, 'done'); assert.equal(g.herd!.count, 0); assert.equal(g.herd!.medal, 0); });
test('cows never leave the pasture nor pass through the pen fence', () => {
  for (const seed of [1, 2, 3]) { g.startHerd(seed); const h = g.herd!; run(g, 3.1); g.car.place(g.car.pos.clone().setX(-470).setZ(126), g.car.fwd.clone().set(-1, 0, 0), g.car.up.clone().set(0, 1, 0), 12); let was = h.beasts.map((b) => [b.cow.x, b.cow.z]); const In = (x: number, z: number) => x > PEN.x0 && x < PEN.x1 && z > PEN.z0 && z < PEN.z1;
    for (let k = 0; k < 60 * 30; k++) { g.update(1 / 60, { ...idle, throttle: 0.5, steer: Math.sin(k / 90) }); if (g.mode === 'replay') g.respawn(); h.beasts.forEach((b, i) => { const { x, z, state } = b.cow, [ox, oz] = was[i]; if (state !== 'air' && !In(ox, oz) && In(x, z)) assert.ok(ox >= PEN.x1 && z > PEN.gate[0] && z < PEN.gate[1], `${ox},${oz} to ${x},${z}`); if (state !== 'air' && x > PASTURE.x0 && x < PASTURE.x1) assert.ok(z > PASTURE.z0 && z < PASTURE.z1); was[i] = [x, z]; }); } }
});
test('afterwards every cow is back where it grazed and free driving is as it was', () => {
  const h = new Game(), at = h.cows.map((c) => [c.x, c.z]); h.startHerd(1); run(h, 6); h.leaveEvent(); assert.ok(h.free && !h.herd); h.cows.slice(1, 13).forEach((c, i) => assert.deepEqual([c.x, c.z], at[i + 1])); h.startHerd(2); h.newGame({}); h.cows.slice(1, 13).forEach((c, i) => assert.deepEqual([c.x, c.z], at[i + 1]));
});
test('charging at them or taking them singly earns no medal; bringing them on gently earns one', () => {
  const n = (p: string) => [1, 2, 3, 4, 5, 6].map((s) => play(p, s).n), mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length, r = Object.fromEntries(['rush', 'one', 'near', 'herd'].map((p) => [p, mean(n(p))])); console.log(r); assert.ok(r.rush < 3 && r.one < 3.5); assert.ok(r.near > 4.5 && r.herd > 6);
});
test('its best is kept whatever the car, a medal wins the pickup once, and it stands outside the events', () => {
  const h = new Game(), end = (n: number, t: number) => { h.startHerd(1); const r = h.herd!; run(h, 3.1); r.beasts.slice(0, n).forEach((b, i) => { b.cow.x = -606 + (i % 4); b.cow.z = 124 + i; b.cow.state = 'graze'; }); r.t = t; run(h, 0.1); return r; };
  let r = end(3, HERD.time - 0.02); assert.equal(r.phase, 'done'); assert.ok(r.record && !r.first); assert.equal(h.done('herd'), 0); r = end(6, HERD.time - 0.02); assert.ok(r.record && r.first); assert.equal(h.done('herd'), 2); h.leaveEvent(); assert.equal(h.carName, 'pickup'); r = end(4, HERD.time - 0.02); assert.ok(!r.record && !r.first); assert.equal(h.herdBest!.n, 6); r = end(8, 50); assert.ok(r.record && h.herdBest!.t < 51 && h.done('herd') === 3); r = end(8, 60); assert.ok(!r.record && h.herdBest!.t < 51);
  h.setCar('red'); assert.equal(h.bays.filter((b) => b.extra).length, 3); assert.deepEqual(h.needs('herd'), []); assert.deepEqual(h.garage, ['red', 'pickup']);
});

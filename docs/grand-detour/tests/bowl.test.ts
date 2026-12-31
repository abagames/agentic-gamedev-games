/** BOWL OVER: pins fall and knock each other, a whole rack at once counts double, straight and sideways differ, the clock. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { BOWL, Bowl, GREEN, RACKS } from '../src/bowl.ts';
import { Game } from '../src/game.ts';
import { go, play } from './bowl-lab.ts';

const g = new Game(), idle = { steer: 0, throttle: 0, brake: 0, hand: false }, run = (s: number, c = idle) => { const ev = []; for (let t = 0; t < s; t += 1 / 60) { g.update(1 / 60, c); ev.push(...g.events.splice(0)); } return ev; };
const start = () => { g.startBowl(); run(3.1); assert.equal(g.bowl!.phase, 'run'); return g.bowl!; };
const drive = (x: number, z: number, way: number, v: number) => g.car.place(new Vector3(x, g.groundY(x, z) + 0.1, z), new Vector3(Math.cos(way), 0, Math.sin(way)), new Vector3(0, 1, 0), v);

test('the racks stand clear on level grass, apart from each other, and a pin alone does not fall', () => {
  const b = start(); assert.equal(Bowl.most, 80); run(5); assert.equal(b.down, 0); assert.equal(b.score, 0);
  for (const p of b.pins) { assert.ok(p.x > GREEN.x0 + 8 && p.x < GREEN.x1 - 8 && p.z > GREEN.z0 + 8 && p.z < GREEN.z1 - 8, `${p.x} ${p.z}`); assert.ok(g.world.distToRoad(p.x, p.z) > 20); assert.ok(Math.abs(g.groundY(p.x, p.z) - g.world.height(p.x, p.z)) < 0.1); for (const q of b.pins) if (q !== p) assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > (p.rack === q.rack ? 1.3 : 25)); }
  for (const o of g.world.obstacles) if (!o.off) assert.ok(!(o.x > GREEN.x0 && o.x < GREEN.x1 && o.z > GREEN.z0 && o.z < GREEN.z1), 'nothing stands in the way');
});
test('straight at a heap leaves pins, a slide begun in time takes them all, too early falls short', () => {
  for (const r of [0, 4]) { for (const v of [18, 24, 30]) assert.ok(!go(r, Math.PI, v, 0, 0).strike, `straight at ${v}`); assert.ok(go(r, Math.PI, 24, -2, 22).strike); assert.ok(go(r, Math.PI, 12, 0, 30).n <= 1); }
  assert.ok(go(1, -Math.PI / 2 - 0.35, 18, 0, 0).strike, 'along the line'); assert.ok(go(1, Math.PI - 0.35, 18, 0, 0).n <= 2, 'across it');
});
test('the car goes on through the pins, slower, and is not wrecked by them', () => { const q = go(0, Math.PI, 30, 0, 0); assert.ok(!q.crash); start(); drive(262, 512, Math.PI, 25); run(1.4); const v = g.car.vel.length(); assert.ok(v > 8 && v < 23, String(v)); assert.equal(g.mode, 'drive'); });
test('what falls bit by bit counts once, at once twice; all down ends the run', () => {
  const b = start(), fell = (r: number, late: number) => { b.pins.filter((p) => p.rack === r).forEach((p) => { p.down = true; }); b.since[r] = b.t - late; return run(0.05); };
  assert.ok(fell(0, 1).some((e) => e.type === 'rack' && e.strike)); assert.equal(b.score, 20); assert.ok(fell(1, 4).some((e) => e.type === 'rack' && !e.strike)); assert.equal(b.score, 27); fell(2, 1); fell(3, 1); assert.equal(b.phase, 'run'); fell(4, 1); assert.equal(b.phase, 'done'); assert.equal(b.score, 73); assert.equal(b.medal, 3); assert.ok(b.record && b.first);
  assert.equal(g.bowlBest!.n, 73); const c = start(); c.t = BOWL.time - 0.01; run(0.1); assert.equal(c.phase, 'done'); assert.equal(c.medal, 0); assert.ok(!c.record && g.bowlBest!.n === 73);
});
test('leaving puts the pins away and the county back; a wreck goes on from where it was', () => {
  let b = start(); drive(200, 450, 1, 5); g.crash(12); run(12); assert.equal(g.mode, 'drive'); assert.ok(g.car.pos.distanceTo(new Vector3(200, g.car.pos.y, 450)) < 25); b = g.bowl!; assert.equal(b.phase, 'run');
  g.leaveEvent(); assert.ok(g.free && !g.bowl); assert.ok(g.props.filter((p) => p.kind === 'pin').every((p) => p.pos.y < -50)); assert.equal(g.props.filter((p) => p.kind === 'pin').length, RACKS.reduce((n, r) => n + r.pins.length, 0));
});
test('a medal wins the hot rod once, the best stays whatever the car', () => {
  const h = new Game(), end = (n: number) => { h.startBowl(); const b = h.bowl!; b.phase = 'run'; b.t = BOWL.time - 0.01; b.pins.slice(0, n).forEach((p) => { p.down = true; }); b.since = b.since.map(() => 0); h.update(1 / 60, idle); h.update(1 / 60, idle); return b; };
  let b = end(20); assert.ok(b.record && !b.first); assert.deepEqual(h.garage, ['red']); b = end(38); assert.ok(b.first && b.medal >= 1); assert.deepEqual(h.garage, ['red', 'rod']); h.leaveEvent(); assert.equal(h.carName, 'rod'); b = end(39); assert.ok(b.record && !b.first); h.setCar('red'); assert.equal(h.bowlBest!.n, 39); h.leaveEvent(); assert.equal(h.carName, 'red', 'only the first time'); h.fishBest = { n: 9, t: 90 }; assert.deepEqual(h.garage, ['red', 'van', 'rod']);
});
test('the same drive knocks the same pins', () => assert.deepEqual(play('humanSlide', 2), play('humanSlide', 2)));
test('chasing the nearest pin earns nothing; racks taken along their own line do, and sideways more', () => {
  const near = play('near', 0), straight = play('straight', 0), slide = play('back', 0); assert.equal(near.medal, 0); assert.ok(straight.medal >= 1 && straight.score > near.score); assert.ok(slide.score > straight.score);
});

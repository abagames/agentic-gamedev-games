import test from 'node:test';
import assert from 'node:assert/strict';
import { Autopilot } from '../src/autopilot.ts';
import { Game } from '../src/game.ts';
import { play, POLICIES, single } from './leap-lab.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, gas = { ...idle, throttle: 1 };
const g = new Game(); g.traffic.length = 0; const M = g.world.course.mesa;
const start = () => { g.startLeap('mesa'); while (g.leap!.phase === 'grid') g.update(1 / 60, gas); g.events.length = 0; return g.leap!; };
const near = (p: { x: number; z: number }) => M.line.reduce((b, f, i) => (Math.hypot(f.p.x - p.x, f.p.z - p.z) < Math.hypot(M.line[b].p.x - p.x, M.line[b].p.z - p.z) ? i : b), 0);
const put = (j: number, back: number, kph: number, side = 0) => { const f = M.line[near(M.jumps[j].lip) - back]; g.car.place(f.p.clone().addScaledVector(f.r, side), f.t, f.u, kph / 3.6); };

test('the speeds shown for every jump are true: inside them it lands, outside it does not', () => {
  M.jumps.forEach((k, j) => {
    for (const v of [k.min + 3, (k.min + k.max) / 2, k.max - 2]) assert.ok(single(j, v).dist > 0, `${k.name} at ${v}`);
    const slow = single(j, k.min - 7), fast = single(j, k.max + 6); assert.equal(slow.dist, 0, `${k.name} slow`); if (k.name !== 'ELBOW') /* out of its bend no car gets that fast */ assert.equal(fast.dist, 0, `${k.name} fast ${fast.kph}`);
    assert.ok(single(j, k.max - 3).dist > single(j, k.min + 5).dist + 8, `${k.name}: faster goes further`);
  });
});
test('foot down loses to one steady speed, and that to reading every jump', () => {
  const mean = (p: string) => [1, 2, 3, 4, 5, 6].reduce((a, s) => a + play(POLICIES[p], s).total, 0) / 6, flat = Math.max(mean('flat'), mean('flatEasy')), one = Math.max(mean('hold108'), mean('hold115Easy'), mean('hold115')), read = mean('sharp'), hand = mean('human8'); console.log({ flat, one, hand, read });
  assert.ok(flat * 1.5 < one && one * 1.2 < read && hand > one);
});
test('standing still scores nothing and the clock ends it', () => { const l = start(); for (let t = 0; t < 103 && l.phase !== 'done'; t += 1 / 60) g.update(1 / 60, idle); assert.equal(l.phase, 'done'); assert.equal(l.total, 0); assert.equal(g.leapBest.mesa, undefined); });
test('after the result the car stops and stays, whatever is pressed, in both events', () => {
  for (const name of ['mesa', 'farm'] as const) for (const u of [idle, gas, { ...idle, brake: 1 }]) {
    g.startEvent(name); while (g.eventPhase === 'grid') g.update(1 / 60, idle); const e = (g.leap ?? g.duel)!; g.car.vel.copy(g.car.fwd).multiplyScalar(25); e.phase = 'done'; let back = 0; for (let t = 0; t < 8; t += 1 / 60) { g.update(1 / 60, u); back = Math.min(back, g.car.speed); }
    const at = g.car.pos.clone(); for (let t = 0; t < 5; t += 1 / 60) g.update(1 / 60, u); assert.ok(back > -0.4 && g.car.pos.distanceTo(at) < 0.3, `${name} back ${back} moved ${g.car.pos.distanceTo(at)}`);
  }
});
test('a wreck at a jump: nothing for it, the clock waits, and the drive goes on beyond it by itself', () => {
  const l = start(); put(0, 10, 150); for (let t = 0; t < 12 && g.mode === 'drive'; t += 1 / 60) g.update(1 / 60, gas); assert.equal(g.mode, 'crash'); assert.equal(l.marks[0], 0); assert.equal(l.slot, 1);
  while (g.mode === 'crash') g.update(1 / 60, idle); const left = l.left; for (let k = 0; k < 60; k++) g.update(1 / 60, idle); assert.equal(l.left, left); for (let t = 0; t < 12 && g.mode !== 'drive'; t += 1 / 60) g.update(1 / 60, idle);
  const past = (g.car.pos.x - M.jumps[0].far.x) * M.jumps[0].t.x; assert.ok(past > 10 && past < 60, `${past}`); assert.ok(g.car.speed > 8); assert.equal(l.phase, 'run');
});
test('R never brings back a jump already done, nor puts the car on top of the next', () => {
  const l = start(); l.marks[0] = 40; put(0, 20, 60); g.update(1 / 60, idle); g.respawn(); assert.ok((g.car.pos.x - M.jumps[0].far.x) * M.jumps[0].t.x > 10);
  put(1, 6, 20); g.update(1 / 60, idle); g.respawn(); assert.ok(g.car.pos.distanceTo(M.jumps[1].lip) > 80); assert.equal(l.marks[1], null);
});
test('driving round a jump counts nothing for it', () => { const l = start(), k = M.jumps[1]; l.marks[0] = 40; for (let a = -20; a < 95; a += 0.5) { g.car.pos.set(k.lip.x + 14, k.lip.y, k.lip.z + a); l.step(g.car, 1 / 60); } assert.equal(l.marks[1], 0); });
test('either way at the fork counts as the same jump; the total is the sum', () => {
  const big = play({ ...POLICIES.sharp, err: 0 }, 1), small = play({ ...POLICIES.sharpEasy, err: 0 }, 1);
  for (const r of [big, small]) { assert.equal(r.wrecks, 0); assert.equal(r.marks.filter((m) => m > 20).length, 7); assert.ok(Math.abs(r.total - r.marks.reduce((a, b) => a + b, 0)) < 0.06); assert.ok(r.left > 8); }
});
test('the mesa road can be reached, climbed, driven and left without an event', () => {
  g.newGame({}); const R = g.world.course.roads.find((r) => r.name === 'mesa')!.frames, f = R[2]; let s = 0; const L = R.map((q, i) => { if (i) s += q.p.distanceTo(R[i - 1].p); return { ...q, s }; }); g.car.place(f.p.clone(), f.t, f.u, 12);
  const v = [120, 118, 106, 112, 114, 0, 0, 0]; M.jumps.forEach((k, j) => { if (!k.alt) v[j] = Math.min(120, k.max - 5); }); const ap = new Autopilot(L, { max: 33, latG: 0.8 }); M.jumps.forEach((k, j) => { if (k.alt) return; const a = L.findIndex((q) => q.p.distanceTo(k.lip) < 1); for (let i = a - 16; i <= a + 2; i++) ap.limits[i] = Math.min(v[j] / 3.6, ap.limits[i] < 28 ? 99 : ap.limits[i]); for (let i = a - 17; i > a - 60; i--) ap.limits[i] = Math.min(ap.limits[i], Math.sqrt(ap.limits[i + 1] ** 2 + 2 * 6 * 3)); });
  let t = 0; for (; t < 200 && !ap.done; t += 1 / 60) { g.update(1 / 60, g.car.airTime > 0.03 ? idle : ap.drive(g.car)); assert.equal(g.mode, 'drive', `at ${g.car.pos.x.toFixed(0)},${g.car.pos.z.toFixed(0)}`); } assert.ok(ap.done, `${t} s`); assert.ok(g.car.pos.distanceTo(g.world.course.main.reduce((a, b) => (b.p.distanceTo(g.car.pos) < a.p.distanceTo(g.car.pos) ? b : a)).p) < 25);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { Autopilot } from '../src/autopilot.ts';
import { Game } from '../src/game.ts';
import { LEAPS, overTop } from '../src/leap.ts';
import { play, POLICIES } from './loop-lab.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, gas = { ...idle, throttle: 1 };
const g = new Game(); g.traffic.length = 0; const P = g.world.course.loops, L = P.line;
const start = () => { g.startLeap('loops'); while (g.leap!.phase === 'grid') g.update(1 / 60, idle); g.events.length = 0; return g.leap!; };
const put = (i: number, v: number) => { g.car.place(L[i].p.clone(), L[i].t, L[i].u, v); (g as unknown as { ri: number; safe: number }).ri = i; (g as unknown as { safe: number }).safe = i; };
/** Drives the line from where the car is until `end` says so. */
const drive = (from: number, throttle: number, end: () => boolean, s = 20) => { const ap = new Autopilot(L, { max: 60, stunt: 60 }); ap.i = from; for (let t = 0; t < s && !end(); t += 1 / 60) g.update(1 / 60, { ...ap.drive(g.car), throttle, brake: 0 }); };

test('the line goes out through both loops and back through both the other way, folded where the car turns round', () => {
  assert.equal(P.jumps.length, 4); for (let i = 1; i < L.length; i++) { const d = L[i].p.distanceTo(L[i - 1].p); assert.ok(d < 5 && (i === P.fold ? L[i].t.dot(L[i - 1].t) < -0.9 : L[i].t.dot(L[i - 1].t) > 0.9), `at ${i}`); }
  const [a, b, c, d] = P.jumps; assert.ok(a.t.x < -0.9 && b.t.x < -0.9 && c.t.x > 0.9 && d.t.x > 0.9); assert.ok(a.lip.distanceTo(d.far) < 0.1 && b.lip.distanceTo(c.far) < 0.1);
});
test('points fall off with the distance from the speed asked for, and the note says which way', () => {
  assert.deepEqual(overTop(60, 61.5), { pts: 100, full: true, note: 'SPOT ON!' }); assert.equal(overTop(60, 67).note, '7 TOO FAST'); assert.equal(overTop(60, 53).note, '7 TOO SLOW'); assert.ok(overTop(60, 65).pts > overTop(60, 69).pts); assert.equal(overTop(60, 75).pts, 0);
});
test('foot down, one speed, or the signs taken at their word win nothing; allowing for the climb does', () => {
  const mean = (p: string) => [1, 2, 3].reduce((a, s) => a + play(POLICIES[p], s).total, 0) / 3, flat = play(POLICIES.flat, 1).total, one = Math.max(mean('hold48'), mean('hold60'), mean('hold77'), mean('hold108')), literal = mean('literal'), human = mean('human4'), sharp = mean('sharp'); console.log({ flat, one, literal, human, sharp });
  const [bronze, , gold] = LEAPS.loops.medals; assert.ok(flat < bronze && one < bronze && literal < bronze && human > bronze && sharp > gold);
});
test('standing still scores nothing and the clock ends it', () => { const l = start(); for (let t = 0; t < 95 && l.phase !== 'done'; t += 1 / 60) g.update(1 / 60, idle); assert.equal(l.phase, 'done'); assert.equal(l.total, 0); });
test('too slow to get over: nothing for that loop, and the run goes on beyond it', () => {
  for (const v of [6, 9, 11]) { const l = start(), [a, b] = P.jumps[0].at!; put(a - 4, v); drive(a - 4, 0, () => l.marks[0] !== null && g.mode === 'drive' && !l.pending); assert.equal(l.marks[0], 0, `at ${v} m/s`); assert.equal(l.marks[1], null); for (let t = 0; t < 0.2; t += 1 / 60) g.update(1 / 60, idle); let i = 0; L.forEach((f, j) => { if (j < 300 && f.p.distanceTo(g.car.pos) < L[i].p.distanceTo(g.car.pos)) i = j; }); assert.ok(i > b, `came back at ${i}`); }
});
test('driving round a loop costs its points only', () => {
  const l = start(), [a, b] = P.jumps[0].at!; put(a - 10, 15); g.update(1 / 60, idle); g.car.place(L[b + 9].p.clone(), L[b + 9].t, L[b + 9].u, 5); for (let t = 0; t < 0.5; t += 1 / 60) g.update(1 / 60, idle); assert.deepEqual(l.marks, [0, null, null, null]);
});
test('R in the middle of a loop does nothing, and a wreck after the top takes the points away', () => {
  const l = start(), a = P.jumps[0].at![0]; put(a - 6, 24); drive(a - 6, 1, () => l.marks[0] !== null); assert.ok(l.marks[0] !== null && l.pending); const y = g.car.pos.y; g.respawn(); assert.ok(Math.abs(g.car.pos.y - y) < 1); g.crash(20); assert.equal(l.marks[0], 0); assert.ok(!l.pending);
});
test('a finished run keeps its medal apart from the other stunts; the clock leaves time for it', () => {
  const r = play(POLICIES.human8, 1); assert.ok(r.left > 25); const l = start(); l.marks = [90, 80, 95, 90]; for (let t = 0; t < 3; t += 1 / 60) g.update(1 / 60, gas); assert.equal(l.phase, 'done'); assert.equal(l.medal, 3); assert.equal(g.done('loops'), 3); assert.equal(g.done('pier'), 0);
});
test('beyond the second loop the car is told to turn; pointing back it is on the way home, and R leaves it so', () => {
  const l = start(), i = P.jumps[1].at![1] + 14, f = L[i]; l.marks[0] = l.marks[1] = 50; put(i, 5); g.update(1 / 60, idle); assert.ok(l.turn); g.respawn(); g.update(1 / 60, idle); assert.ok(l.turn && g.car.fwd.x < -0.9, 'R does not turn the car');
  g.car.place(f.p.clone(), f.t.clone().negate(), f.u, 5); g.update(1 / 60, idle); assert.ok(!l.turn && l.i > P.fold); g.respawn(); g.update(1 / 60, idle); assert.ok(!l.turn && g.car.fwd.x > 0.9);
  const H = g.world.course.roads.find((r) => r.name === 'harbor')!.frames.at(-1)!; put(P.fold - 2, 5); g.car.place(H.p.clone(), H.t, H.u, 0); for (let t = 0; t < 2; t += 1 / 60) g.update(1 / 60, idle); assert.ok(l.turn && g.lost > 1.5, 'driving on is off the course');
});

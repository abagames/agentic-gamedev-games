import test from 'node:test';
import assert from 'node:assert/strict';
import { Autopilot } from '../src/autopilot.ts';
import { Game } from '../src/game.ts';
import { LEAPS, points } from '../src/leap.ts';
import { FAR, IDEAL, play, POLICIES, single } from './drop-lab.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, gas = { ...idle, throttle: 1 };
const g = new Game(); g.traffic.length = 0; const P = g.world.course.pier;
const start = () => { g.startLeap('pier'); while (g.leap!.phase === 'grid') g.update(1 / 60, idle); g.events.length = 0; return g.leap!; };
const near = (p: { x: number; z: number }) => P.line.reduce((b, f, i) => (Math.hypot(f.p.x - p.x, f.p.z - p.z) < Math.hypot(P.line[b].p.x - p.x, P.line[b].p.z - p.z) ? i : b), 0);

test('the speeds shown for every target are true, and a miss on either side does no harm', () => {
  P.jumps.forEach((k, j) => k.targets!.forEach((t, n) => {
    const mid = single(j, n ? FAR : IDEAL[j], t.lane); assert.ok(mid.pts > t.pts * 0.75, `${k.name} centre ${mid.pts}`);
    for (const v of [t.kph[0] + 3, t.kph[1] - 3]) if (v > 42) assert.ok(single(j, v, t.lane).pts > 0, `${k.name} at ${v}`);
    for (const v of [t.kph[0] - 4, t.kph[1] + 4]) if (v > 42) { const r = single(j, v, t.lane); if (Math.abs(r.kph - v) > 2) continue; /* no car gets that fast from there */ assert.equal(r.pts, 0, `${k.name} at ${v}: ${r.pts}`); assert.ok(!r.wreck || v > 130, `${k.name} at ${v} wrecked`); }
  }));
});
test('points fall off from the centre, to nothing at the rim; the note says what was wrong', () => {
  const k = P.jumps[0], t = k.targets![0]; assert.deepEqual([points(k, t.d, 0).pts, points(k, t.d + 1, 1).note], [100, 'DEAD CENTRE!']); assert.ok(points(k, t.d + 4, 0).pts > points(k, t.d + 8, 0).pts); assert.equal(points(k, t.d + t.r, 0).pts, 0);
  assert.equal(points(k, t.d + 5, 1).note, '5.0M LONG'); assert.equal(points(k, t.d - 5, 1).note, '5.0M SHORT'); assert.equal(points(k, t.d, 3).note, '3.0M RIGHT'); assert.equal(points(k, t.d, -3).note, '3.0M LEFT');
  const two = P.jumps[5]; assert.ok(two.targets!.every((q) => points(two, q.d, q.lane).pts === q.pts));
});
test('no single speed will do; reading each target wins, and the far one is a bet for steady hands', () => {
  const mean = (p: string) => [1, 2, 3, 4].reduce((a, s) => a + play(POLICIES[p], s).total, 0) / 4, flat = play(POLICIES.flat, 1).total, one = Math.max(mean('hold70'), mean('hold80'), mean('hold90')), read = mean('human6'), sharp = mean('sharp'), far = mean('sharpFar'); console.log({ flat, one, read, sharp, far });
  assert.ok(flat < 150 && one * 1.25 < read && read < sharp && sharp + 50 < far); assert.ok(one < LEAPS.pier.medals[0]);
});
test('standing still scores nothing and the clock ends it', () => { const l = start(); for (let t = 0; t < 90 && l.phase !== 'done'; t += 1 / 60) g.update(1 / 60, idle); assert.equal(l.phase, 'done'); assert.equal(l.total, 0); });
test('into the water: the drive goes on along the pier, never back before a drop already used', () => {
  const l = start(); l.marks[0] = 50; const f = P.line[near(P.jumps[1].lip) - 6]; g.car.place(f.p.clone(), f.t, f.u, 10); g.update(1 / 60, idle); g.car.pos.addScaledVector(f.r, 24); for (let t = 0; t < 6 && g.mode === 'drive'; t += 1 / 60) g.update(1 / 60, idle); assert.equal(g.mode, 'crash');
  for (let t = 0; t < 20 && g.mode !== 'drive'; t += 1 / 60) g.update(1 / 60, idle); const i = near(g.car.pos); assert.ok(i > near(P.jumps[0].far) && g.car.pos.distanceTo(P.line[i].p) < 3); assert.ok(g.car.pos.y > 1); assert.equal(l.phase, 'run');
});
test('rolling slowly off an edge only costs the points', () => { for (let j = 0; j < 6; j++) { const r = single(j, 15); assert.ok(!r.wreck, P.jumps[j].name); } });
test('in free driving the pier can be reached from the harbour road, driven and left', () => {
  g.newGame({}); const R = g.world.course.roads.find((r) => r.name === 'pier')!.frames; let s = 0; const L = R.map((q, i) => { if (i) s += q.p.distanceTo(R[i - 1].p); return { ...q, s }; }), f = L[1]; g.car.place(f.p.clone(), f.t, f.u, 12);
  const ap = new Autopilot(L, { max: 25, latG: 0.8 }); let t = 0; for (; t < 150 && !ap.done; t += 1 / 60) { g.update(1 / 60, g.car.airTime > 0.03 ? idle : ap.drive(g.car)); assert.equal(g.mode, 'drive', `at ${g.car.pos.x.toFixed(0)},${g.car.pos.z.toFixed(0)}`); } assert.ok(ap.done);
  assert.ok(g.car.pos.distanceTo(g.world.course.roads.find((r) => r.name === 'harbor')!.frames.reduce((a, b) => (b.p.distanceTo(g.car.pos) < a.p.distanceTo(g.car.pos) ? b : a)).p) < 18);
});
test('medals and the best run are kept apart from the mesa run', () => { const l = start(); l.marks.fill(100); l.marks[5] = 70; for (let t = 0; t < 3; t += 1 / 60) g.update(1 / 60, gas); assert.equal(l.phase, 'done'); assert.equal(l.medal, 3); assert.equal(g.leapBest.pier, 570); assert.equal(g.leapBest.mesa, undefined); assert.equal(g.done('pier'), 3); assert.equal(g.done('mesa'), 0); });

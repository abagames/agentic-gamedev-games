import test from 'node:test';
import assert from 'node:assert/strict';
import { Autopilot } from '../src/autopilot.ts';
import { CARS, type CarName } from '../src/cars.ts';
import { DUELS } from '../src/duel.ts';
import { Game } from '../src/game.ts';
import { play } from './duel-lab.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, g = new Game(), S = DUELS.pit;
test('the player starts in front, Flint behind, nobody near', () => {
  g.startDuel('pit', 1); const d = g.duel!; for (let k = 0; k < 60; k++) g.update(1 / 60, { ...idle, throttle: 1 }); assert.ok(d.gap > 18 && d.gap < 22, `${d.gap}`); assert.equal(d.phase, 'grid');
  for (const c of g.traffic) assert.ok(c.pos.distanceTo(g.car.pos) > 100, `${c.pos.distanceTo(g.car.pos)}`); assert.equal(g.traffic.filter((c) => c.way).length, S.meets.length);
});
test('left alone, Flint gets past the lorries, over the trench and to the dam without a scratch', () => {
  for (const seed of [1, 2, 3]) { g.startDuel('pit', seed); const d = g.duel!; for (let k = 0; k < 60 * 110 && d.phase !== 'done'; k++) g.update(1 / 60, idle); assert.equal(d.phase, 'done'); assert.equal(d.win, false); assert.equal(d.wrecks, 0, `seed ${seed}`); assert.ok(d.t > 50 && d.t < 80, `${d.t}`); }
});
test('the trench takes the speeds the dial shows, in every car', () => {
  g.startDuel('pit'); const d = g.duel!, R = d.route, i = R.findIndex((f) => f.s >= 3690); d.me.s = 3750; const { min, max } = d.jump!;
  for (const car of Object.keys(CARS) as CarName[]) for (const kph of [min, 100, max]) {
    g.newGame({ course: 'quarry' }); g.car.tune = { ...CARS[car] }; g.car.place(R[i].p, R[i].t, R[i].u, kph / 3.6); const ap = new Autopilot(R, { max: kph / 3.6, stunt: kph / 3.6 + 2 }); ap.i = i; let hit = false;
    for (let t = 0; t < 9 && R[ap.i].s < 3890; t += 1 / 60) { g.update(1 / 60, ap.drive(g.car)); hit ||= g.events.splice(0).some((e) => e.type === 'crash'); } assert.ok(!hit && R[ap.i].s > 3880, `${car} ${kph}`);
  }
  g.car.tune = { ...CARS.red };
});
test('one line all the way wrecks and loses; so does standing still', () => {
  for (const p of ['keepR', 'midway', 'keepL']) { const r = [1, 2, 3, 4].map((s) => play('pit', p, s)); assert.ok(r.filter((q) => q.win).length <= 1, `${p} won`); assert.ok(r.some((q) => q.crashes > 0), `${p} clean`); }
  assert.equal(play('pit', 'idle', 1).win, false);
});
test('a fast driver who watches the mirror can win, and is not sure to', () => { const r = Array.from({ length: 12 }, (_, i) => play('pit', 'readFast', i + 1)), w = r.filter((q) => q.win).length; console.log({ won: w }); assert.ok(w >= 3 && w <= 11, `${w} of 12`); });
test('a win counts as done and brings no car; leaving clears the lorries away', () => {
  const h = new Game(); h.startDuel('pit'); for (let k = 0; k < 200; k++) h.update(1 / 60, idle); const d = h.duel!; d.gate = d.gates.length - 1; const i = d.route.indexOf(d.finish) - 6; d.me.i = i; d.put(h.car, i, 0, 25); for (let k = 0; k < 90; k++) h.update(1 / 60, { ...idle, throttle: 1 });
  assert.ok(d.win && !d.prize); assert.equal(h.done('pit'), 1); assert.deepEqual(h.garage, ['red']); h.leaveEvent(); assert.equal(h.carName, 'red'); const f = h.world.course.routes.harvest[200]; h.car.place(f.p, f.t, f.u, 0); h.update(1 / 60, idle); h.update(1 / 60, idle); assert.ok(h.traffic.every((c) => !c.way));
});
test('its gates stand clear of every road', () => { for (const f of g.duelGates.pit) for (const s of [-1, 1]) { const p = f.p.clone().addScaledVector(f.r, s * 8.4); for (const r of g.world.course.roads) for (const q of r.frames) assert.ok(Math.abs(q.p.y - p.y) > 8 || Math.hypot(q.p.x - p.x, q.p.z - p.z) > q.hw + 1, `${r.name} at ${f.s}`); } });

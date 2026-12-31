import test from 'node:test';
import assert from 'node:assert/strict';
import { Autopilot } from '../src/autopilot.ts';
import { CARS, type CarName } from '../src/cars.ts';
import { DUELS } from '../src/duel.ts';
import { Game } from '../src/game.ts';
import { weave } from '../src/weave.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, g = new Game(), S = DUELS.city;
/** Drives the whole race: along one lane, or reading the gaps. */
function race(o: { lane?: number; read?: boolean; car?: CarName; alone?: boolean }) {
  g.car.tune = { ...CARS[o.car ?? 'red'] }; g.startDuel('city', 1); const d = g.duel!, ap = new Autopilot(d.route, { latG: 0.95 }); ap.i = d.me.i; ap.lane = d.me.lane; let crashes = 0, plan = 0, ease = 0, k = 0;
  for (; k < 60 * 110 && d.phase !== 'done'; k++) {
    if (o.read && k % 6 === 0) { const w = weave([...d.cars, { s: d.it.s, lane: d.it.lane, v: d.car.speed, half: 2.1, wide: 0.9 }], d.me.s, d.me.lane, g.car.speed, 0, 3.4); plan = w.lane; ease = w.brake; }
    const bridge = d.me.s > 860 && d.me.s < 1060, want = bridge ? 0 : o.lane ?? plan; ap.lane += Math.max(-0.1, Math.min(0.1, want - ap.lane)); const c = ap.drive(g.car); if (o.read && ease && !bridge) { c.throttle = 0; c.brake = ease; }
    g.update(1 / 60, o.alone ? idle : c); if (g.mode === 'replay') { g.respawn(); ap.i = d.me.i; } for (const e of g.events.splice(0)) if (e.type === 'crash') crashes++;
  }
  return { d, crashes };
}
test('the cars stand in the same places every time, on the race road, and clear of the grid', () => {
  const place = () => { g.startDuel('city'); return g.traffic.filter((c) => c.way).map((c) => c.pos.toArray().map((v) => v.toFixed(2)).join()); }; const a = place(); for (let k = 0; k < 900; k++) g.update(1 / 60, idle); assert.deepEqual(place(), a); assert.equal(a.length, S.meets.length);
  for (const c of g.traffic) assert.ok(c.pos.distanceTo(g.car.pos) > 100, `${c.pos.distanceTo(g.car.pos)}`);
});
test('reading the gaps gets through clean and wins; any one lane all the way wrecks, and mostly loses', () => {
  const r = race({ read: true }); assert.equal(r.crashes, 0); assert.ok(r.d.win, `gap ${r.d.gap}`);
  let won = 0; for (const lane of [-4.6, -3, 0, 3, 4.6]) { const q = race({ lane }); assert.ok(q.crashes > 0, `lane ${lane} clean`); won += +q.d.win; } assert.ok(won <= 1, `${won} of 5 won`);
});
test('left alone, Gus gets through the traffic and over the bridge without a scratch', () => { const { d } = race({ alone: true }); assert.equal(d.phase, 'done'); assert.equal(d.win, false); assert.equal(d.wrecks, 0); });
test('the bridge takes the speeds the dial shows, in every car', () => {
  g.startDuel('city'); const d = g.duel!, R = d.route, i = R.findIndex((f) => f.s >= S.bridge[0] + 20); d.me.s = 900; const { min, max } = d.jump!;
  for (const car of Object.keys(CARS) as CarName[]) for (const kph of [min, 100, max]) {
    g.newGame({ course: 'harbor' }); g.car.tune = { ...CARS[car] }; g.car.place(R[i].p, R[i].t, R[i].u, kph / 3.6); const ap = new Autopilot(R, { max: kph / 3.6, stunt: kph / 3.6 + 2 }); ap.i = i; let hit = false;
    for (let t = 0; t < 8 && R[ap.i].s < 1050; t += 1 / 60) { g.update(1 / 60, ap.drive(g.car)); hit ||= g.events.splice(0).some((e) => e.type === 'crash'); } assert.ok(!hit && R[ap.i].s > 1040, `${car} ${kph}`);
  }
});
test('after a wreck nothing stands where the player comes back, and the wrecked car does not return', () => {
  g.car.tune = { ...CARS.red }; g.startDuel('city'); const d = g.duel!; for (let k = 0; k < 200; k++) g.update(1 / 60, idle); const i = d.route.findIndex((f) => f.s >= 300); d.me.i = i; d.put(g.car, i, 0, 10); g.update(1 / 60, idle); const c = g.traffic.find((q) => q.way?.go === S.meets[2].at - 380)!; c.s = 320; c.pos.copy(d.route[i + 5].p); g.crash(20); g.respawn();
  for (const q of g.traffic) assert.ok(q.pos.y < -50 || q.pos.distanceTo(g.car.pos) > 14, `${q.pos.distanceTo(g.car.pos)}`); assert.ok(c.way!.gone); for (let k = 0; k < 300; k++) g.update(1 / 60, { ...idle, hand: true }); assert.ok(c.pos.y < -50);
});
test('leaving puts every car back on the county road, away from the player', () => {
  g.startDuel('city'); for (let k = 0; k < 300; k++) g.update(1 / 60, idle); g.leaveEvent(); const f = g.world.course.routes.harvest[200]; g.car.place(f.p, f.t, f.u, 0); g.update(1 / 60, idle); g.update(1 / 60, idle);
  assert.ok(g.traffic.every((c) => !c.way && c.pos.y > -5)); assert.equal(g.traffic.filter((c) => c.dir > 0).length, 13); assert.ok(g.traffic.every((c) => c.cruise > 16));
});
test('beating Gus wins his taxi, and only that', () => {
  const h = new Game(); h.startDuel('city'); for (let k = 0; k < 200; k++) h.update(1 / 60, idle); const d = h.duel!; d.gate = d.gates.length - 1; const i = d.route.indexOf(d.finish) - 6; d.me.i = i; d.put(h.car, i, 0, 25); for (let k = 0; k < 90; k++) h.update(1 / 60, { ...idle, throttle: 1 });
  assert.ok(d.win && d.prize); assert.deepEqual(h.garage, ['red', 'taxi']); h.leaveEvent(); assert.equal(h.carName, 'taxi'); assert.ok(h.swapCar(1)); assert.equal(h.carName, 'red');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { Arcade } from '../src/arcade.ts';
import { CARS, CAR_NAMES, tuneOf } from '../src/cars.ts';
import { Vector3 } from 'three';
import { Autopilot } from '../src/autopilot.ts';
import { Game } from '../src/game.ts';
import { COURSES } from '../src/track.ts';
import { BAY, PLACE_OF } from '../src/places.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, held = { ...idle, hand: true };
const run = (g: Game, s: number, c = idle) => { for (let t = 0; t < s; t += 1 / 60) g.update(1 / 60, c); };
const free = () => { const g = new Game(), a = new Arcade(g); g.traffic.length = 0; a.press('start'); a.update(0.4); a.press('right'); a.press('start'); return { g, a }; };
const park = (g: Game, k: number, speed = 0, out = 10) => { const b = g.bays[k], p = b.f.p.clone().addScaledVector(b.f.r, out * b.side); p.y = g.groundY(p.x, p.z, p.y + 3); g.car.place(p, b.f.t, b.f.u, speed); return b; };

test('free driving starts at once, in sight of the first lay-by, with no clock', () => {
  const { g, a } = free(); assert.equal(a.phase, 'play'); assert.ok(g.free && !g.race); const d = g.car.pos.distanceTo(g.bays[0].f.p); assert.ok(d > 80 && d < 180, `${d}`);
});
test('stopping in a lay-by brings its card up; passing, stopping beside it or driving off does not start anything', () => {
  const { g } = free();
  for (const k of g.bays.keys()) {
    const b = park(g, k); run(g, 1.5, held); assert.equal(g.stop?.name, b.name); assert.equal(g.mode, 'drive'); assert.ok(g.car.grounded >= 3 && g.car.up.y > 0.98);
    run(g, 1.5, { ...idle, throttle: 1 }); assert.equal(g.stop, null); assert.ok(g.free && g.car.speed > 5);
    park(g, k, 12, 10); let seen = false; for (let t = 0; t < 0.6; t += 1 / 60) { g.update(1 / 60, idle); seen ||= !!g.stop; } assert.ok(!seen);
    park(g, k, 0, 2.5); run(g, 1, held); assert.equal(g.stop, null, 'on the road itself');
  }
});
test('lay-bys are clear of things to hit and clear of both start grids', () => {
  const { g } = free();
  for (const b of g.bays) for (let a = -BAY.half - 4; a <= BAY.half; a += 2) for (let o = BAY.near; o <= BAY.far; o += 1.5) { const p = b.f.p.clone().addScaledVector(b.f.t, a).addScaledVector(b.f.r, o * b.side); g.world.nearObstacles(p.x, p.z, (q) => assert.ok(Math.hypot(q.x - p.x, q.z - p.z) > q.r + 1, `${b.name} ${q.kind}`)); }
});
test('leaving an event goes on from the same spot, whatever state it was in', () => {
  for (const n of ['farm', 'mesa'] as const) {
    const { g, a } = free(); a.startEvent(n); assert.equal(g.eventPhase === null, false); run(g, 5, { ...idle, throttle: 0.5 }); const at = g.car.pos.clone(); g.leaveEvent(); run(g, 0.1);
    assert.ok(g.free && g.mode === 'drive' && !g.over && !g.race); assert.ok(g.car.pos.distanceTo(at) < 5); assert.equal(a.phase, 'play');
    a.startEvent(n); run(g, 4); g.crash(20); run(g, 2); assert.equal(g.mode, 'replay'); g.leaveEvent(); assert.equal(g.mode, 'drive'); run(g, 1); assert.ok(g.free);
  }
});
test('the event just left can be started over until the player goes elsewhere', () => {
  const { g, a } = free(); assert.equal(g.last, null);
  for (const b of g.bays) { a.startEvent(b.name); assert.equal(g.eventName, b.name); assert.equal(g.last, null); g.leaveEvent(); assert.equal(g.last, b.name); assert.equal(g.eventName, null); }
  g.known.add('farm'); assert.ok(g.travel('farm')); assert.equal(g.last, null); a.startEvent('mesa'); g.leaveEvent(); a.quit(); assert.equal(g.last, null);
});
test("Buck's car is for those who beat him; records are kept for each car", () => {
  const { g } = free(); assert.equal(g.swapCar(1), false); g.setCar('blue'); assert.equal(g.carName, 'red'); assert.equal(g.done('farm'), 0);
  g.duelBest.farm = 44; assert.ok(g.owns('blue')); assert.ok(g.swapCar(1)); assert.equal(g.carName, 'blue'); assert.equal(g.car.tune.power, CARS.blue.power); assert.equal(g.duelBest.farm, undefined); assert.equal(g.done('farm'), 1);
  g.leapBest.mesa = 310; assert.equal(g.done('mesa'), 2); g.swapCar(-1); assert.equal(g.carName, 'red'); assert.equal(g.leapBest.mesa, undefined); assert.equal(g.duelBest.farm, 44);
});
test('the first win is announced once', () => {
  const { g } = free(); const win = () => { g.startDuel('farm'); run(g, 3.2); const d = g.duel!; d.gate = d.gates.length - 1; const i = d.route.indexOf(d.finish) - 6; d.me.i = i; d.put(g.car, i, 0, 25); run(g, 1.5, { ...idle, throttle: 1 }); return g.duel!; };
  let d = win(); assert.ok(d.win && d.phase === 'done'); assert.ok(d.prize); assert.equal(g.carName, 'red'); d = win(); assert.ok(d.win && !d.prize); assert.equal(g.carName, 'red', 'a rematch is in the same car');
  g.leaveEvent(); assert.equal(g.carName, 'blue'); g.setCar('red'); win(); g.leaveEvent(); assert.equal(g.carName, 'red', 'only the first time');
});
test('the car of free driving stays out of RACE games and demos', () => {
  const { g, a } = free(); g.duelBest.farm = 44; g.setCar('blue'); a.car = 'blue'; a.quit(); assert.equal(g.carName, 'red'); assert.equal(g.car.tune.grip, 1);
  a.press('start'); a.update(0.4); a.press('left'); for (let i = 0; i < 4; i++) { a.press('start'); a.update(0.4); } assert.equal(a.phase, 'play'); assert.ok(g.timed); assert.equal(g.carName, 'red');
  a.quit(); a.press('start'); a.update(0.4); a.press('right'); a.press('start'); assert.equal(g.carName, 'blue');
});
test('driving past a place puts it on the map, once, whichever way; stopping at an event does not', () => {
  const { g } = free(); run(g, 4, { ...idle, throttle: 1 }); assert.ok(g.known.has('farm'), 'the first one is just after the start'); assert.equal(g.known.size, 1); park(g, 1); run(g, 1, held); assert.equal(g.known.size, 1);
  for (const [k, q] of g.places.entries()) {
    const d = k % 2 ? -1 : 1, R = [g.world.course.main, ...g.world.course.roads.map((r) => r.frames)].reduce((x, y) => { const near = (F: typeof x) => Math.min(...F.map((f) => f.p.distanceTo(q.f.p))); return near(y) < near(x) ? y : x; }), at = R.reduce((x, f, i) => (f.p.distanceTo(q.f.p) < R[x].p.distanceTo(q.f.p) ? i : x), 0), f = R[at - 8 * d];
    g.known.delete(q.name); g.events.length = 0; let n = 0; g.car.place(f.p.clone().addScaledVector(f.r, 2.8 * d), f.t.clone().multiplyScalar(d), f.u, 30);
    for (let s = 0; s < 1.6; s += 1 / 60) { g.update(1 / 60, idle); n += g.events.splice(0).filter((e) => e.type === 'place').length; } assert.equal(n, 1, q.name); assert.equal(g.mode, 'drive'); assert.ok(g.known.has(q.name));
  }
  assert.equal(g.known.size, g.places.length); const h = new Game(); h.traffic.length = 0; h.newGame({ timed: true, course: 'harvest' }); h.car.place(h.places[0].f.p, h.places[0].f.t, h.places[0].f.u); run(h, 0.5); assert.equal(h.known.size, 0, 'not in a RACE game');
});
test('the map leads only to places already found, only in free driving, and stands the car safely on the road', () => {
  const g = new Game(), a = new Arcade(g); a.press('start'); a.update(0.4); a.press('right'); a.press('start'); assert.equal(g.travel('mesa'), false);
  for (const q of g.places) { g.known.add(q.name); assert.ok(g.travel(q.name)); assert.ok(g.car.speed < 0.1); run(g, 4, held); assert.ok(g.car.pos.distanceTo(q.f.p) < 6, q.name); assert.ok(g.car.up.y > 0.97 && g.mode === 'drive' && !g.stop && g.car.grounded >= 3, q.name); }
  g.travel('mesa'); run(g, 1, held); g.crash(20); assert.equal(g.travel('farm'), false); run(g, 12); assert.ok(g.car.pos.distanceTo(g.places[1].f.p) < 60, 'a wreck afterwards stays there');
  a.startEvent('mesa'); assert.equal(g.travel('farm'), false); a.quit(); assert.equal(g.travel('farm'), false);
});
test('each event has a place on the road to it, some ten seconds before', () => {
  const { g } = free(); for (const b of g.bays) { const d = g.places.find((q) => q.name === PLACE_OF[b.name])!.f.p.distanceTo(b.f.p); assert.ok(d > 90 && d < 330, `${b.name} ${d}`); }
});
test('cars change on the move in free driving and after an event, not during one, nor in a wreck or a RACE game', () => {
  const { g, a } = free(); g.duelBest.farm = 44; g.car.vel.copy(g.car.fwd).multiplyScalar(30); assert.ok(g.canSwap && g.swapCar(1)); run(g, 0.5); assert.ok(g.car.speed > 25); g.crash(20); assert.ok(!g.canSwap);
  a.startEvent('mesa'); assert.ok(!g.canSwap); run(g, 4); assert.ok(!g.canSwap); g.leap!.phase = 'done'; assert.ok(g.canSwap); g.newGame({ timed: true }); assert.ok(!g.canSwap);
});
test('driving through any course gate in free driving starts nothing: no clock, arrows, challenger, points or message', () => {
  const { g } = free();
  for (const n of COURSES) {
    const R = g.world.course.routes[n], i = R.length - 14, f = R[i]; g.newGame({ course: 'harvest' }); g.car.place(f.p, f.t, f.u, 20); const ap = new Autopilot(R, { loop: true, max: 24 }); ap.i = i; let past = false; g.events.length = 0;
    for (let t = 0; t < 8; t += 1 / 60) { g.update(1 / 60, ap.drive(g.car)); past ||= g.car.pos.clone().sub(R[0].p).dot(R[0].t) > 5 && g.car.pos.distanceTo(R[0].p) < 30; assert.ok(!g.race && !g.turn && !g.rival && !g.over && g.gates === null); for (const e of g.events.splice(0)) assert.ok(e.type !== 'start' && e.type !== 'msg' && e.type !== 'score', `${n} ${JSON.stringify(e)}`); }
    assert.equal(g.score, 0); assert.ok(past, `${n} never reached its gate`);
  }
});
test("the extras' cars: the pickup holds on grass, the van shoves and survives, the rod's tail hangs out", () => {
  const { g } = free(), up = new Vector3(0, 1, 0);
  const bend = (c: typeof CAR_NAMES[number], road: boolean) => { g.newGame({ course: 'harvest' }); g.car.tune = tuneOf(c); const f = g.world.course.routes.harvest[3]; if (road) g.car.place(f.p, f.t, f.u, 20); else g.car.place(new Vector3(290, g.groundY(290, 505) + 0.1, 505), new Vector3(-1, 0, 0), up, 20); let turned = 0, slip = 0; for (let i = 0; i < 55; i++) { const v = g.car.vel.clone(); g.update(1 / 60, { ...idle, steer: 1, throttle: 0.3 }); const q = g.car.vel; if (i > 20) { turned += Math.abs(Math.atan2(v.x * q.z - v.z * q.x, v.x * q.x + v.z * q.z)) * v.length(); slip = Math.max(slip, Math.abs(Math.atan2(q.dot(g.car.right), q.dot(g.car.fwd)))); } } return { turned, slip }; };
  for (const c of CAR_NAMES) if (c !== 'pickup' && c !== 'comet') assert.ok(bend('pickup', false).turned > bend(c, false).turned * 1.1, `grass, ${c}`); assert.ok(bend('pickup', true).turned < bend('red', true).turned);
  for (const c of CAR_NAMES) if (c !== 'rod') assert.ok(bend('rod', true).slip > bend(c, true).slip * 1.5, `slide, ${c}`);
  const h = new Game(); h.traffic.splice(1); const hit = (c: typeof CAR_NAMES[number], v: number) => { h.newGame({ course: 'harvest' }); h.car.tune = tuneOf(c); const f = h.world.course.routes.harvest[3], t = h.traffic[0]; h.car.place(f.p, f.t, f.u, v); (h as unknown as { grace: number }).grace = 0; t.knocked = 0; t.vel.set(0, 0, 0); t.v = t.cruise = 0; t.pos.copy(h.car.pos).addScaledVector(f.t, 4.3).setY(h.car.pos.y - 0.6); t.quat.copy(h.car.quat); (h as unknown as { hitTraffic(c: unknown): void }).hitTraffic(h.car); t.vel.set(0, 0, 0); h.car.pos.addScaledVector(f.t, 0.3); (h as unknown as { hitTraffic(c: unknown): void }).hitTraffic(h.car); return { mode: h.mode, mine: h.car.vel.dot(f.t), its: t.vel.dot(f.t) }; };
  assert.equal(hit('red', 12).mode, 'crash'); assert.equal(hit('van', 12).mode, 'drive'); assert.equal(hit('van', 20).mode, 'crash', 'not proof against everything'); const r = hit('red', 8), w = hit('van', 8); assert.ok(w.its > r.its && w.mine > r.mine);
});

test('wherever a jump, a loop or a drop is left in free driving, the way back is to firm road', () => {
  const g = new Game(), idle = { steer: 0, throttle: 0, brake: 0, hand: false }, seen = new Set<string>(); let n = 0;
  for (const { frames: F } of (g as any).lanes as { frames: typeof g.world.course.main }[]) { const hard = F.map((f) => f.kind === 'ramp' || f.kind === 'loop' || f.gap);
    for (let i = 0; i < F.length; i++) if (hard.slice(Math.max(0, i - 6), i + 6).some(Boolean)) for (const dir of [1, -1]) {
      g.newGame({ course: 'harvest' }); (g as any).lastRoad = { frames: F, i, dir }; g.car.place(F[i].p.clone(), F[i].t, F[i].u, 0); g.respawn(); const p = g.car.pos.clone(), key = p.toArray().map(Math.round).join(); if (seen.has(key)) continue; seen.add(key); n++;
      for (let k = 0; k < 45; k++) g.update(1 / 60, idle); assert.ok(g.mode === 'drive' && g.car.up.y > 0.8 && g.car.pos.distanceTo(p) < 3, `put back at ${key}, then ${g.mode} at ${g.car.pos.toArray().map(Math.round)}`);
    } }
  assert.ok(n > 10, `${n} places`);
});

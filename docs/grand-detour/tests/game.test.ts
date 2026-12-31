import test from 'node:test';
import assert from 'node:assert/strict';
import { type BufferGeometry, Vector3 } from 'three';
import { CAR_NAMES, CARS } from '../src/cars.ts';
import { carBody, lamps, trafficCar } from '../src/models.ts';
import { Game, type GameEvent } from '../src/game.ts';
import { Autopilot } from '../src/autopilot.ts';

const run = (g: Game, sec: number, ctl: () => Parameters<Game['update']>[1], stop?: (e: GameEvent) => boolean) => {
  const all: GameEvent[] = [];
  for (let t = 0; t < sec; t += 1 / 60) {
    g.update(1 / 60, ctl()); const ev = g.events.splice(0); all.push(...ev);
    if (stop && ev.some(stop)) break;
  }
  return all;
};
const idle = () => ({ steer: 0, throttle: 0, brake: 0, hand: false });

for (const name of ['harvest', 'harbor'] as const) test(`${name}: qualify, then race the rival`, () => {
  const g = new Game(); g.traffic.length = 0; g.newGame({ course: name, timed: true });
  const full = g.world.course.routes[name], ap = new Autopilot(full, { loop: true });
  const seen: string[] = []; let rivalSeen = false, laps = 0;
  for (let t = 0; t < 270 && laps < 2; t += 1 / 60) {
    g.update(1 / 60, ap.drive(g.car)); rivalSeen ||= !!g.rival;
    for (const e of g.events.splice(0)) { seen.push(e.type); if (e.type === 'finish') { laps++; assert.ok(e.win); } if (e.type === 'crash') assert.fail(`crash at ${g.car.pos.toArray()}`); }
  }
  console.log(name, 'best', g.best[name]?.toFixed(2), 'par', g.par[name].qualify, 'score', g.score);
  assert.equal(laps, 2); assert.ok(rivalSeen); assert.equal(g.rivalWins[name], 1); assert.equal(g.over, false, 'a win gives an extra lap'); assert.equal(g.lapsDue, 3);
  assert.equal(seen.filter((s) => s === 'checkpoint').length, 2 * g.cps[name].length);
});
test('head-on with traffic: crash, replay, respawn upright on the road', () => {
  const g = new Game(); g.traffic.splice(1); const c = g.traffic[0]; c.dir = -1; c.s = 100;
  const f = g.world.course.main[5]; g.car.place(f.p.clone().addScaledVector(f.r, -2.9), f.t, f.u, 30);
  const ev = run(g, 12, idle, (e) => e.type === 'respawn');
  assert.deepEqual(ev.filter((e) => e.type === 'crash' || e.type === 'respawn').map((e) => e.type), ['crash', 'respawn']);
  assert.ok(g.car.up.y > 0.95 && g.mode === 'drive');
});
test('falling in the river respawns with a run-up to the bridge', () => {
  const g = new Game(); g.traffic.length = 0;
  const st = g.world.course.routes.harbor, i = st.findIndex((f) => f.kind === 'ramp') - 3;
  g.car.place(st[i].p, st[i].t, st[i].u, 12);
  const ev = run(g, 25, () => ({ steer: 0, throttle: g.car.speed < 13 ? 0.6 : 0, brake: 0, hand: false }), (e) => e.type === 'respawn');
  assert.ok(ev.some((e) => e.type === 'crash')); assert.ok(g.car.pos.distanceTo(new Vector3(552, 0, 600)) > 100, String(g.car.pos.toArray()));
});
test('cows: graze in place, flee, survive being hit', () => {
  const g = new Game(); g.traffic.length = 0; run(g, 60, idle);
  assert.ok(g.cows.length >= 12); assert.ok(g.cows.every((c) => Math.hypot(c.x - c.home[0], c.z - c.home[1]) < 45));
  const c = g.cows[1]; g.car.place(new Vector3(c.x - 14, g.world.height(c.x - 14, c.z), c.z), new Vector3(1, 0, 0), new Vector3(0, 1, 0), 24);
  const ev = run(g, 3, idle); assert.ok(ev.some((e) => e.type === 'moo' && e.scared)); assert.ok(!ev.some((e) => e.type === 'crash'));
  run(g, 5, idle); assert.ok(g.cows.every((q) => q.state !== 'air' && Math.abs(q.y - g.groundY(q.x, q.z, 3)) < 1)); // from 3 m up: one may have landed in the barn, under its roof
});
test('ten minutes of traffic stays on the road and never overlaps', () => {
  const g = new Game(); g.car.place(new Vector3(100, 40, -200), new Vector3(1, 0, 0), new Vector3(0, 1, 0));
  let min = 1e9;
  for (let i = 0; i < 600 * 20; i++) { (g as unknown as { updateTraffic(d: number): void }).updateTraffic(1 / 20); if (i % 20 === 0) for (const a of g.traffic) for (const b of g.traffic) if (a !== b && a.dir === b.dir) min = Math.min(min, a.pos.distanceTo(b.pos)); }
  console.log('closest same-lane gap', min.toFixed(1)); assert.ok(min > 5.5);
});
for (const name of ['harvest', 'quarry', 'harbor', 'tour'] as const) test(`${name}: playable with on/off keys and 0.15 s reactions`, () => {
  const g = new Game(); g.traffic.length = 0; g.newGame({ course: name, timed: true }); // this driver holds the centre line and cannot dodge
  const route = g.world.course.routes[name], ap = new Autopilot(route, { loop: true, max: 46, latG: 0.72 });
  const q: { steer: number; throttle: number; brake: number; hand: boolean }[] = []; let steer = 0, crashes = 0, laps = 0, t = 0;
  for (; t < 330 && !laps; t += 1 / 60) {
    q.push(ap.drive(g.car)); const c = q.length > 9 ? q.shift()! : q[0];
    const want = c.steer > steer + 0.12 ? 1 : c.steer < steer - 0.12 ? -1 : Math.abs(c.steer) < 0.12 ? 0 : Math.sign(steer);
    const rate = want === 0 ? 7 : Math.sign(want) !== Math.sign(steer) ? 9 : 3.4; steer += (want - steer) * (1 - Math.exp(-rate / 60));
    g.update(1 / 60, { steer, throttle: c.throttle > 0.3 ? 1 : 0, brake: c.brake > 0.3 ? 1 : 0, hand: false });
    for (const e of g.events.splice(0)) { if (e.type === 'crash') crashes++; if (e.type === 'finish') laps++; if (e.type === 'respawn') { let b = 1e9; route.forEach((f, i) => { const d = f.p.distanceToSquared(g.car.pos); if (d < b) { b = d; ap.i = i; } }); q.length = 0; steer = 0; } }
  }
  console.log(`keyboard ${name}: lap ${g.best[name]?.toFixed(1)} s, crashes ${crashes} (no traffic)`);
  assert.equal(laps, 1); assert.ok(crashes === 0);
});

test('instant replay starts with fences, boards and cows as they were, and breaks them again on cue', () => {
  const g = new Game(); g.traffic.length = 0; const f = g.props.findIndex((p) => p.kind === 'fence' && p.homeQ.y === 0), home = g.props[f].home.clone();
  g.car.place(home.clone().add(new Vector3(0, 0.4, -40)), new Vector3(0, 0, 1), new Vector3(0, 1, 0), 24);
  run(g, 1.2, idle); const cow = g.cows[3]; run(g, 1.0, idle); assert.ok(g.props[f].pos.distanceTo(home) > 1, 'fence was hit');
  g.crash(20); run(g, 3, idle, () => (g.mode as string) === 'replay'); while (g.mode !== 'replay') g.update(1 / 60, idle()); g.events.length = 0;
  const first = g.history[Math.floor(g.replayI)], last = g.history.at(-1)!; assert.ok(first.props[f].p.distanceTo(home) < 0.01, 'standing at the start'); assert.ok(last.props[f].p.distanceTo(home) > 1, 'broken by the end');
  const was = { x: cow.x, z: cow.z, fence: g.props[f].pos.clone() }, ev = run(g, 12, idle, (e) => e.type === 'respawn');
  assert.ok(ev.some((e) => e.type === 'prop'), 'breaks again during the replay'); assert.ok(g.props[f].pos.distanceTo(was.fence) < 0.5, 'and stays broken afterwards'); assert.ok(Math.hypot(cow.x - was.x, cow.z - was.z) < 0.5);
});

test('a loop failed for want of speed says what it needs; one driven through says nothing', () => {
  const g = new Game(), st = g.world.course.routes.harvest, i = st.findIndex((f) => f.kind === 'loop') - 3;
  for (const [kph, gas, says] of [[60, 0, true], [80, 0, true], [85, 0, true], [100, 1, false], [120, 1, false]] as const) {
    g.newGame({ course: 'harvest' }); g.traffic.length = 0; g.car.place(st[i].p, st[i].t, st[i].u, kph / 3.6); let n = 0;
    for (let t = 0; t < 8; t += 1 / 60) { g.update(1 / 60, { steer: 0, throttle: gas, brake: 0, hand: false }); if (g.mode === 'replay') g.respawn(); n += g.events.splice(0).filter((e) => e.type === 'msg' && e.text === 'TOO SLOW!').length; }
    assert.equal(n, says ? 1 : 0, `${kph} kph, gas ${gas}`);
  }
});

test('RACE ends: two laps, a third for a win and never a fourth, and the clock tightens on the third', () => {
  const g = new Game(), G = g as unknown as { crossLine(n: 'harvest'): void }; g.newGame({ course: 'harvest', timed: true }); G.crossLine('harvest');
  const lap = (t: number) => { g.race!.cp = 99; g.race!.t = t; G.crossLine('harvest'); }, par = g.par.harvest, clock = () => par.legs.reduce((a, _, k) => a + g.legTime('harvest', k), 0), c1 = clock();
  lap(par.qualify - 1); assert.equal(g.race!.duel, 'harvest'); assert.equal(g.lapsDue, 2); const c2 = clock(); lap(g.rivalTime('harvest') - 1); assert.equal(g.over, false); assert.equal(g.lapsDue, 3); assert.equal(g.race!.duel, 'harvest');
  assert.ok(c1 > c2 && c2 > clock() * 1.2, `${c1} ${c2} ${clock()}`); assert.ok(clock() > g.rivalTime('harvest'), 'the clock leaves room to beat the next challenger');
  const score = g.score, t = g.rivalTime('harvest') + 1; lap(t); assert.equal(g.over, true); assert.equal(g.finished, t); assert.ok(g.score > score, 'the last lap counts');
  g.newGame({ course: 'harvest', timed: true }); G.crossLine('harvest'); lap(par.qualify - 1); lap(g.rivalTime('harvest') - 1); g.events.length = 0; lap(g.rivalTime('harvest') - 1);
  assert.equal(g.over, true, 'the third lap is the last, won or lost'); assert.equal(g.laps, 3); assert.equal(g.rivalWins.harvest, 2); assert.ok(!g.events.some((e) => e.type === 'msg' && e.text === 'EXTRA LAP!'));
  g.newGame({ course: 'harvest', timed: true }); assert.equal(g.finished, null); assert.equal(g.lapsDue, 2); G.crossLine('harvest'); lap(par.qualify + 5); assert.equal(g.race!.duel, null); assert.equal(g.over, false); lap(100); assert.equal(g.over, true, 'without qualifying it is two laps');
});

test('a checkpoint or finish passed on the outside is told, and R goes back in front of it', () => {
  for (const n of ['harvest', 'tour'] as const) {
    const g = new Game(), G = g as unknown as { crossLine(n: string): void; cpI: Record<string, number[]>; safe: number }; g.newGame({ course: n, timed: true }); g.traffic.length = 0; G.crossLine(n); const R = g.world.course.routes[n], N = G.cpI[n].length;
    for (const cp of [0, N - 1, N]) {
      const r = g.race!; r.cp = cp; r.left = 60; const at = G.cpI[n][cp] ?? R.length - 1, side = (i: number, o: number) => { const f = R[(i + R.length - 1) % (R.length - 1)]; g.car.place(f.p.clone().addScaledVector(f.r, o).setY(f.p.y + 0.5), f.t, f.u); g.update(1 / 60, idle()); G.safe = i % (R.length - 1); /* as if driven there */ };
      side(at - 8, 0); assert.equal(g.missedGate, false, `${n} ${cp} before`); side(at + 8, 0); assert.equal(g.missedGate, true, `${n} ${cp} past`); assert.equal(r.cp, cp);
      g.respawn(); g.update(1 / 60, idle()); assert.equal(g.missedGate, false); const back = R.reduce((b, f, i) => (f.p.distanceTo(g.car.pos) < R[b].p.distanceTo(g.car.pos) ? i : b), 0); assert.ok(back < at && back > at - 60, `${n} ${cp}: back at ${back}, gate ${at}`);
    }
  }
});

test('the lead over the challenger: signed, agrees with the race, and holds across the line', () => {
  const g = new Game(), G = g as unknown as { crossLine(n: 'harvest'): void; ri: number }; g.newGame({ course: 'harvest', timed: true }); g.traffic.length = 0; G.crossLine('harvest'); assert.equal(g.lead, null, 'nobody to beat yet');
  g.race!.cp = 99; g.race!.t = 100; G.crossLine('harvest'); const R = g.world.course.routes.harvest, n = R.length - 1, T = g.rivalTime('harvest'), at = (i: number) => { g.car.place(R[i].p, R[i].t, R[i].u); G.ri = i; return g.lead!; };
  g.race!.t = 0; assert.ok(Math.abs(at(0).sec) < 0.1); assert.ok(Math.abs(at(0).m!) < 1); assert.ok(at(n - 2).sec <= 0.01 && at(n - 2).m! < 0, 'just behind the line is behind');
  g.race!.cp = 1; g.race!.t = T * 0.4; let was = -Infinity; for (const i of [100, 300, 500, 700, 900]) { const l = at(i); assert.ok(l.sec > was); was = l.sec; assert.ok(Math.sign(l.sec) === Math.sign(l.m!)); } assert.ok(at(100).sec < 0 && at(900).sec > 0);
  g.race!.cp = 3; g.race!.t = T - 2; assert.ok(Math.abs(at(n - 1).sec - 2) < 0.3, 'at the line the lead is the winning margin'); g.race!.t = T + 3; const l = at(n - 1); assert.ok(Math.abs(l.sec + 3) < 0.3); assert.equal(l.m, null);
});

test('lamps: two ahead and two behind on every car, larger behind when braking', () => {
  const size = (g: BufferGeometry) => { g.computeBoundingBox(); return g.boundingBox!.getSize(new Vector3()); };
  for (const [n, body] of [...CAR_NAMES.map((c) => [c, carBody(CARS[c], true)] as const), ...[0, 1, 2].map((k) => [`traffic ${k}`, trafficCar(k, 0x3060c0)] as const)]) {
    const l = lamps(body), one = 36; assert.equal(l.on.getAttribute('position').count, one * 4, n); assert.equal(l.stop.getAttribute('position').count, one * 2, n);
    const b = size(body), s = size(l.stop); assert.ok(s.x < 0.4 && s.z > 0.9 && s.z < b.z + 0.15, `${n} ${s.toArray()}`); assert.ok(l.stop.boundingBox!.min.x < body.boundingBox!.min.x, `${n}: proud of the tail`);
  }
});
test('brake lamps: lit while slowing down, not while driving on or reversing', () => {
  const g = new Game(); g.traffic.length = 1; const st = g.world.course.main, c = g.traffic[0], go = (n: number, q: object) => { for (let i = 0; i < n; i++) g.update(1 / 60, { ...idle(), ...q }); };
  g.car.place(st[100].p, st[100].t, st[100].u, 20); go(20, { throttle: 1 }); assert.equal(g.car.braking, false); go(5, { brake: 1 }); assert.equal(g.car.braking, true); go(20, {}); assert.equal(g.car.braking, false); go(400, { brake: 1 }); assert.ok(g.car.speed < 0); assert.equal(g.car.braking, false);
  g.car.pos.set(0, 500, 0); go(240, {}); assert.equal(c.stop, 0, 'cruising'); g.car.place(c.pos.clone().addScaledVector(c.fwd, 22).setY(c.pos.y + 0.6), c.fwd.clone(), new Vector3(0, 1, 0)); let lit = 0; for (let i = 0; i < 60; i++) { go(1, { hand: true }); if (c.stop > 0) lit++; } assert.ok(lit > 20, `slows for a car standing ahead: ${lit}`);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { DUELS } from '../src/duel.ts';
import { Game, type EventName } from '../src/game.ts';
import { Pack } from '../src/pack.ts';
import { play } from './final-lab.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, g = new Game(), start = (h = g, seed = 1) => { h.startDuel('final', seed); return h.duel as Pack; };
const go = (h: Game, d: Pack) => { while (d.phase === 'grid') h.update(1 / 60, idle); };
test('four cars on the grid, the player last, the county cars out of the way', () => {
  const d = start(); for (let k = 0; k < 60; k++) g.update(1 / 60, idle); assert.equal(d.phase, 'grid'); assert.equal(d.place, 4); assert.deepEqual(d.order.map((q) => q.name), ['FLINT', 'BUCK', 'GUS', 'YOU']); assert.equal(g.duel!.foes.length, 3);
  const all = [g.car, ...d.racers.map((r) => r.car)]; for (const a of all) for (const b of all) assert.ok(a === b || a.pos.distanceTo(b.pos) > 6); for (const c of g.traffic) assert.ok(c.pos.distanceTo(g.car.pos) > 80);
});
test('left alone, the three reach the farms close together and without a wreck', () => {
  for (const seed of [1, 2, 3, 4]) { const d = start(g, seed); let wide = 0; for (let k = 0; k < 60 * 110 && d.phase !== 'done'; k++) { g.update(1 / 60, idle); const s = d.racers.map((r) => r.it.s); wide = Math.max(wide, Math.max(...s) - Math.min(...s)); } assert.equal(d.phase, 'done'); assert.equal(d.win, false); assert.equal(d.wrecks, 0, `seed ${seed}`); assert.ok(d.t < 90 && wide < 110, `${d.t} ${wide}`); }
});
test('it opens once the four other races are won, in whatever cars', () => {
  const h = new Game(), fresh = new Game(); assert.deepEqual(h.needs('final'), ['farm', 'city', 'pit', 'pines']); h.records.orange.duels.pines = 40; h.records.red.duels.farm = 40; h.records.blue.duels.city = 40; assert.deepEqual(h.needs('final'), ['pit']); h.records.taxi.duels.pit = 40; assert.deepEqual(h.needs('final'), []);
  const old = new Game(); old.records.red.duels.final = 60; assert.deepEqual(old.needs('final'), [], 'won before there was a fourth race: it stays open');
  for (const b of h.bays) if (b.name !== 'final') assert.deepEqual(fresh.needs(b.name as EventName), []);
});
test('first over the line wins the race and the orange car; second does not', () => {
  for (const win of [true, false]) {
    const h = new Game(), d = start(h); go(h, d); d.gate = d.gates.length - 1; const i = d.route.indexOf(d.finish) - 7; d.me.i = i; d.put(h.car, i, 0, 40); d.racers.forEach((r, k) => { const j = i + (win || k ? -8 - k * 4 : 4); r.it.i = r.pilot.i = j; r.it.s = d.route[j].s; d.put(r.car, j, 2.5 - k * 2.5, 38); }); d.me.s = d.route[i].s;
    for (let k = 0; k < 120; k++) h.update(1 / 60, { ...idle, throttle: 1 }); assert.equal(d.phase, 'done'); assert.equal(d.place, win ? 1 : 2); assert.equal(d.win, win); assert.equal(!!d.prize, win); assert.equal(h.done('final'), win ? 1 : 0); assert.deepEqual(h.garage, win ? ['red', 'orange'] : ['red']);
    const order = d.order.map((q) => q.name).join(); for (let k = 0; k < 240; k++) h.update(1 / 60, idle); assert.equal(d.order.map((q) => q.name).join(), order, 'the result stands'); h.leaveEvent(); assert.equal(h.carName, win ? 'orange' : 'red'); assert.ok(h.free);
  }
});
test('a wrecked rival comes back behind, a wrecked player comes back on the road, and the race goes on', () => {
  const d = start(); go(g, d); for (let k = 0; k < 300; k++) g.update(1 / 60, idle); const r = d.racers[1]; r.car.impact = 20; let k = 0; r.out = 0; d.update(1 / 60, g.car, true); assert.ok(r.out > 0); assert.equal(d.fallen, r); for (; k < 60 * 4; k++) g.update(1 / 60, idle); assert.equal(r.out, 0); assert.ok(r.car.speed > 5);
  g.crash(20); for (k = 0; k < 60 * 12 && g.mode !== 'drive'; k++) g.update(1 / 60, idle); if (g.mode !== 'drive') g.respawn(); assert.ok(Math.abs(d.me.lane) < 6 && g.duel === d && d.phase === 'race');
});
test('a tow is worth having, for the rivals as for the player', () => { const d = start(); go(g, d); let most = [0, 0, 0]; for (let k = 0; k < 60 * 50; k++) { g.update(1 / 60, idle); most = most.map((m, i) => Math.max(m, d.racers[i].car.draft)); } assert.ok(most.filter((m) => m > 0.8).length >= 2, `${most}`); });
test('who keeps out of every tow does not win; who waits in one for the last moment often does, and not always', () => {
  const won = (p: string, n: number) => Array.from({ length: n }, (_, i) => play(p, i + 1)).filter((q) => q.win).length, shy = won('shy', 5), wait = won('towWait', 14); console.log({ shy, wait }); assert.ok(shy <= 1); assert.ok(wait >= 4 && wait <= 13); assert.equal(play('idle', 1).win, false);
});
test('its gates stand clear of every road', () => { for (const f of g.duelGates.final) for (const s of [-1, 1]) { const p = f.p.clone().addScaledVector(f.r, s * 8.4); for (const r of g.world.course.roads) for (const q of r.frames) assert.ok(Math.abs(q.p.y - p.y) > 8 || Math.hypot(q.p.x - p.x, q.p.z - p.z) > q.hw + 1, `${r.name} at ${f.s}`); } assert.equal(DUELS.final.gates.length + 1, g.duelGates.final.length); });
test('the three corner to match the car they are up against: as ever against red, harder against the taxi, easier against blue', () => {
  const pace = (c: 'red' | 'blue' | 'taxi' | 'orange') => { const h = new Pack(g.world, 'final', 1, c); return h.racers.map((r) => r.spec.latG); }, red = pace('red'); assert.deepEqual(red, DUELS.final.pack.map((q) => q.latG)); assert.deepEqual(pace('orange'), red);
  pace('taxi').forEach((v, i) => assert.ok(Math.abs(v / red[i] - 1.1) < 1e-9)); pace('blue').forEach((v, i) => assert.ok(Math.abs(v / red[i] - 0.92) < 1e-9));
  const h = new Game(); h.records.red.duels.city = 40; h.setCar('taxi'); h.startDuel('final', 1); assert.ok((h.duel as Pack).racers[0].spec.latG > red[0]); h.setCar('red'); h.startDuel('final', 1); assert.equal((h.duel as Pack).racers[0].spec.latG, red[0]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.ts';
import { Autopilot } from '../src/autopilot.ts';
import { play } from './duel-lab.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, gas = { ...idle, throttle: 1 };
const until = (g: Game, ok: () => boolean, c = () => idle, max = 60) => { const seen: string[] = []; for (let t = 0; t < max && !ok(); t += 1 / 60) { g.update(1 / 60, c()); seen.push(...g.events.splice(0).map((e) => e.type)); } assert.ok(ok(), 'timed out'); return seen; };

test('grid: both cars wait for the lights, whatever is pressed', () => {
  const g = new Game(); g.startDuel('farm', 1); const at = g.car.pos.clone(), it = g.duel!.car.pos.clone(), seen = until(g, () => g.duel!.phase === 'race', () => gas);
  assert.ok(g.car.pos.distanceTo(at) < 1 && g.duel!.car.pos.distanceTo(it) < 1); assert.deepEqual(seen.filter((s) => s === 'light' || s === 'start'), ['light', 'light', 'start']); assert.ok(g.duel!.gap < -10);
});
test('standing still or only holding the gas loses', () => {
  for (const c of [idle, gas]) { const g = new Game(); g.startDuel('farm', 2); until(g, () => g.duel!.phase === 'done', () => { if (g.mode === 'replay') g.respawn(); return c; }, 90); assert.equal(g.duel!.win, false); const { t, gap } = g.duel!; for (let k = 0; k < 60; k++) g.update(1 / 60, c); assert.deepEqual([g.duel!.t, g.duel!.gap], [t, gap], 'the result stands still'); }
});
test('the rival drives its race alone without going off, for many seeds', () => {
  const g = new Game(); for (let s = 1; s <= 8; s++) { g.startDuel('farm', s); g.duel!.put(g.car, 1, 80, 0); let wide = 0; until(g, () => g.duel!.phase === 'done', () => { wide = Math.max(wide, Math.abs(g.duel!.it.lane)); return idle; }, 80); assert.equal(g.duel!.wrecks, 0); assert.ok(wide < 7.5, `wide ${wide}`); }
});
test('off the line the rival keeps to its own lane and leaves the other one free', () => {
  const g = new Game(); for (let s = 1; s <= 6; s++) { g.startDuel('farm', s); const d = g.duel!, ap = new Autopilot(d.route, { latG: 0.95 }); ap.i = d.me.i; ap.lane = -2.4; let low = 9; until(g, () => d.it.s > 90, () => { low = Math.min(low, d.it.lane); return ap.drive(g.car); }); assert.ok(low > 1.2, `came across to ${low}`); }
});
test('cars are solid: a shove moves both, a hard hit from behind wrecks the player', () => {
  const g = new Game(); g.startDuel('farm', 3); const d = g.duel!; until(g, () => d.phase === 'race'); const i = d.me.i + 60;
  d.put(d.car, i, 0, 20); d.put(g.car, i - 4, 0, 24); g.update(1 / 60, idle); let v = 0; for (let k = 0; k < 90; k++) { g.update(1 / 60, idle); v = Math.max(v, d.car.speed); } assert.ok(v > 20.5, `pushed to ${v}`); assert.equal(g.mode, 'drive');
  assert.ok(d.car.pos.distanceTo(g.car.pos) > 3.4, 'no overlap');
  g.startDuel('farm', 3); const e = g.duel!; until(g, () => e.phase === 'race'); e.put(e.car, i, 0, 10); e.put(g.car, i - 6, 0, 30); assert.ok(until(g, () => g.mode === 'crash', () => gas, 3).includes('crash'));
});
test('a missed gate stops the count; R goes back before it; the rival is in the replay', () => {
  const g = new Game(); g.startDuel('farm', 4); const d = g.duel!; until(g, () => d.phase === 'race'); const k = d.route.findIndex((f) => f.s >= 1040); d.put(g.car, k, 0, 5); g.update(1 / 60, idle);
  assert.ok(d.missed && d.me.s <= d.gates[0].s); g.respawn(); g.update(1 / 60, idle); assert.ok(d.route[d.me.i].s < d.gates[0].s); assert.ok(!d.missed);
  for (let q = 0; q < 40; q++) g.update(1 / 60, idle); g.crash(20); until(g, () => g.mode === 'replay'); assert.ok(g.history.every((h) => h.foes.length === 1)); const at = d.car.pos.clone(); g.update(1 / 60, idle); assert.ok(d.car.pos.distanceTo(at) < 1e-6, 'the race waits for the replay');
});
test('the finish counts only between its posts', () => {
  const g = new Game(), run = (lane: number) => { g.startDuel('farm', 7); const d = g.duel!; until(g, () => d.phase === 'race'); d.gate = 2; const i = d.route.indexOf(d.finish) - 4; d.put(g.car, i, lane, 25); for (let k = 0; k < 90 && d.phase === 'race'; k++) g.update(1 / 60, idle); return d; };
  const by = run(-11); assert.equal(by.phase, 'race'); assert.ok(by.missed); g.respawn(); g.update(1 / 60, idle); assert.ok(!by.missed && by.route[by.me.i].s < by.finish.s, 'R goes back before the finish');
  for (const lane of [-5, 0, 5]) { const d = run(lane); assert.equal(d.phase, 'done'); assert.ok(d.win && d.gap > 0); }
});
test('slipstream helps only close behind, and never outside a duel', () => {
  const g = new Game(); g.startDuel('farm', 5); const d = g.duel!; until(g, () => d.phase === 'race'); const i = d.me.i + 20; d.put(d.car, i + 3, 0, 35); d.put(g.car, i, 0, 35); for (let k = 0; k < 40; k++) g.update(1 / 60, gas); assert.ok(g.car.draft > 0.5); g.newGame({ course: 'harvest' }); g.update(1 / 60, gas); assert.equal(g.car.draft, 0); assert.equal(g.duel, null);
});
test('ordinary races are untouched by a duel before them', () => {
  const lap = (first: boolean) => { const g = new Game(); g.traffic.length = 0; if (first) g.startDuel('farm', 6); g.newGame({ course: 'harvest', timed: true }); const ap = new Autopilot(g.world.course.routes.harvest, { loop: true }); until(g, () => !!g.best.harvest, () => ap.drive(g.car), 200); return g.best.harvest!; };
  assert.ok(Math.abs(lap(true) - lap(false)) < 0.05);
});
test('attacking beats sitting behind at equal skill, and the race is not decided at the start', () => {
  const all = (p: string, n: number) => Array.from({ length: n }, (_, i) => play('farm', p, i + 1)), rate = (r: ReturnType<typeof play>[]) => r.filter((q) => q.win).length / r.length;
  const follow = rate(all('follow', 24)), f = [...all('feint', 24), ...all('side', 24)], attack = rate(f), strong = rate(all('strong', 8)), late = f.filter((r) => [...r.where, ...r.lost].some((s) => s > 750)).length / f.length; console.log({ follow, attack, strong, late });
  assert.ok(attack > follow + 0.1); assert.ok(strong >= 0.75); assert.ok(follow < 0.5); assert.ok(late > 0.4);
});

test('nobody is put back on a jump or at the edge of its gap, and the way on from there can be driven', () => {
  for (const n of ['city', 'pit'] as const) {
    const g = new Game(); g.startDuel(n, 1); const d = g.duel!, R = d.route, gaps = R.flatMap((f, i) => (f.gap ? [i] : [])), lo = gaps[0], hi = gaps.at(-1)!; d.gate = d.spec.gates.filter((s) => s < R[lo].s).length; assert.ok(gaps.length > 0);
    for (let i = lo - 45; i < hi + 45; i++) { const k = d.back(i); assert.notEqual(R[k].kind, 'ramp', `${n}: ${i} back at ${k}`); assert.ok(i > hi ? k > hi : k < lo, `${n}: ${i} on the wrong side at ${k}`); if (k < lo) assert.ok(!R.slice(k, k + 25).some((f) => f.kind === 'ramp'), `${n}: no run-up from ${k}`); }
    // the reported case: too fast over the gap, a crash, the replay skipped
    const f = R[lo - 24]; g.car.place(f.p.clone(), f.t, f.u, 52); d.me.i = lo - 24; let crashed = false; d.phase = 'race';
    for (let i = 0; i < 60 * 12 && !crashed; i++) { g.update(1 / 60, { steer: 0, throttle: 1, brake: 0, hand: false }); crashed = g.mode === 'crash'; } assert.ok(crashed, `${n}: the jump was meant to go wrong`); while (g.mode !== 'drive') g.update(1 / 60, { steer: 0, throttle: 0, brake: 0, hand: false });
    const y = g.car.pos.y, ap = new Autopilot(R); for (let i = 0; i < 90; i++) g.update(1 / 60, { steer: 0, throttle: 0, brake: 0, hand: false }); assert.ok(g.mode === 'drive' && Math.abs(g.car.pos.y - y) < 1.5, `${n}: it stands on the road`);
    ap.i = d.back(d.me.i); let over = false; for (let i = 0; i < 60 * 25 && !over; i++) { g.update(1 / 60, ap.drive(g.car)); assert.equal(g.mode, 'drive', `${n}: a second crash at ${d.me.s.toFixed(0)}`); over = d.me.i > hi + 20; } assert.ok(over, `${n}: the gap can be cleared from there`);
  }
});

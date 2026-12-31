import test from 'node:test';
import assert from 'node:assert/strict';
import { Arcade, FACTORY, SCENES } from '../src/arcade.ts';
import { Autopilot } from '../src/autopilot.ts';
import { CAR_NAMES } from '../src/cars.ts';
import { Game } from '../src/game.ts';
import { COURSES } from '../src/track.ts';
import { JINGLES, SONGS } from '../src/music.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false };
const wait = (a: Arcade, s: number) => { for (let t = 0; t < s; t += 1 / 60) a.update(1 / 60); };
const start = (a: Arcade, mode = 0, gear = 0, course = 0) => { a.press('start'); wait(a, 0.4); if (mode) a.press('right'); a.press('start'); wait(a, 0.4); for (let i = 0; i < course; i++) a.press('down'); a.press('start'); wait(a, 0.4); a.press('start'); wait(a, 0.4); if (gear) a.press('right'); a.press('start'); };

test('attract loop visits every scene and changes nothing that is saved', () => {
  const g = new Game(), a = new Arcade(g), seen = new Set<string>(), ap = new Autopilot(g.world.course.routes.harvest, { loop: true });
  for (let t = 0; t < 60; t += 1 / 60) { a.update(1 / 60); seen.add(a.sceneName); g.update(1 / 60, ap.drive(g.car)); g.events.length = 0; }
  assert.equal(seen.size, SCENES.length); assert.equal(g.score, 0); assert.deepEqual(g.best, {}); assert.equal(a.real.length, 0);
});
test('one start press never skips a screen; choices reach the game', () => {
  const g = new Game(), a = new Arcade(g); a.press('start'); a.press('start'); assert.equal(a.phase, 'select'); assert.equal(a.step, 0);
  a.toAttract(); start(a, 0, 1, 2); assert.equal(a.phase, 'play'); assert.equal(g.course, 'harbor'); assert.equal(g.timed, true); assert.equal(g.car.manual, true);
  a.quit(); assert.equal(a.phase, 'attract'); assert.ok(g.demo);
});
test('select times out into a game by itself', () => { const a = new Arcade(new Game()); a.press('start'); wait(a, 61); assert.equal(a.phase, 'play'); });
test('timed game twice: clock, game over, initials, table, attract', () => {
  const g = new Game(), a = new Arcade(g);
  for (const [pts, enters] of [[30000, true], [100, false]] as const) {
    start(a); assert.ok(g.timed && g.race?.pre); let t = 0;
    for (; a.phase === 'play' && t < 60; t += 1 / 60) { a.update(1 / 60); g.update(1 / 60, idle); g.score = pts; }
    assert.ok(Math.abs(t - 30) < 1, `ended after ${t}`); assert.equal(a.phase, 'over'); g.addScore('late', 999); assert.equal(g.score, pts); wait(a, 4.6);
    if (enters) { assert.equal(a.phase, 'entry'); wait(a, 0.4); a.press('right'); a.press('start'); a.press('back'); a.press('left'); a.press('start'); a.press('start'); a.press('start'); assert.equal(a.phase, 'table'); assert.equal(a.real[0].name, 'AAA'); assert.equal(a.rank, 1); assert.equal(a.table[1].pts, pts); }
    else assert.equal(a.phase, 'table');
    wait(a, 7.2); assert.equal(a.phase, 'attract');
  }
  assert.equal(a.real.length, 1);
});
test('ties favour the new score and an abandoned entry is padded', () => {
  const g = new Game(), a = new Arcade(g); start(a); g.score = FACTORY[4].pts; g.over = true; wait(a, 5); assert.equal(a.phase, 'entry'); a.press('start'); wait(a, 31);
  assert.equal(a.phase, 'table'); assert.deepEqual(a.table[4], { name: 'A..', pts: FACTORY[4].pts, car: 'red' });
});
for (const [k, n] of COURSES.entries()) test(`timed ${n}: a decent driver gets several laps before the clock wins`, () => {
  const g = new Game(), a = new Arcade(g); start(a, 0, 0, k); g.traffic.length = 0; const ap = new Autopilot(g.world.course.routes[n], { loop: true, latG: 0.72, max: 46 }); let t = 0;
  for (; t < 480 && !g.over; t += 1 / 60) { g.update(1 / 60, ap.drive(g.car)); assert.ok(!g.events.splice(0).some((e) => e.type === 'crash')); }
  console.log(`timed ${n}: ${g.laps} laps, ${t.toFixed(0)} s, score ${g.score}`); assert.ok(g.laps >= (n === 'tour' ? 1 : 2));
});
for (const course of ['harbor', 'quarry'] as const) test(`${course} jump: fine at the posted speed, nose dive and explosion when too fast, aid on or off`, () => {
  for (const assist of [true, false]) for (const [kph, boom] of [[86, false], [100, false], [115, false], [130, true], [160, true]] as const) {
    const g = new Game(); g.traffic.length = 0; g.car.assist = assist; const v = kph / 3.6, st = g.world.course.routes[course], i = st.findIndex((f) => f.kind === 'ramp') - 4, ap = new Autopilot(st, { stunt: v + 2, max: v }); ap.i = i; g.car.place(st[i].p, st[i].t, st[i].u, v); let hit = false;
    for (let t = 0; t < 8 && ap.i < i + 60 && !hit; t += 1 / 60) { g.update(1 / 60, ap.drive(g.car)); hit = g.events.splice(0).some((e) => e.type === 'crash'); }
    assert.equal(hit, boom, `${kph} kph aid ${assist}`); assert.equal(g.noseDive, boom);
    if (boom) { const ev: string[] = []; for (let t = 0; t < 14 && !ev.includes('respawn'); t += 1 / 60) { g.update(1 / 60, idle); ev.push(...g.events.splice(0).map((e) => e.type)); } assert.ok(ev.includes('boom')); assert.ok(ev.includes('respawn')); }
  }
});
test('tunes: tracks share a length, notes are valid', () => {
  for (const s of Object.values(SONGS)) { const L = Math.max(...s.parts.map(([, p]) => p.length)); for (const [v, p] of s.parts) { assert.equal(L % p.length, 0, `${v} ${p.length}/${L}`); assert.ok(p.every((n) => n === -1 || n === 0 || (n > 20 && n < 100))); } assert.equal(L % s.drums.length, 0); }
  for (const j of Object.values(JINGLES)) for (const [, p] of j.parts) for (const [n, l] of p) { assert.ok(l > 0); for (const q of [n].flat()) assert.ok(q === 0 || (q > 20 && q < 110)); }
});

test('course list: up and down move and wrap, and never leave the page; elsewhere they do nothing', () => {
  const a = new Arcade(new Game()); a.press('start'); wait(a, 0.4); a.press('down'); a.press('up'); assert.deepEqual([a.phase, a.step, a.pick[0]], ['select', 0, 0]);
  a.press('start'); wait(a, 0.4); a.press('up'); assert.equal(a.pick[1], COURSES.length - 1); a.press('down'); a.press('down'); assert.deepEqual([a.step, a.pick[1]], [1, 1]);
  a.press('start'); wait(a, 0.4); a.press('down'); assert.deepEqual([a.phase, a.step, a.pick[2]], ['select', 2, 0]); a.press('back'); assert.equal(a.step, 1);
});
test('course arrows agree with the road signs and stay until the roads part', () => {
  const g = new Game(), C = g.world.course, want = { harvest: ['right', 'right'], quarry: ['ahead', 'right'], harbor: ['ahead', 'right'], tour: ['ahead', 'ahead'] };
  for (const n of COURSES) assert.deepEqual(C.turns[n].map((t) => t.way), want[n], n);
  const R = C.routes.harvest, last = C.turns.harvest.at(-1)!, f = R.find((q) => q.s >= last.s)!, gap = Math.min(...C.main.map((q) => q.p.distanceTo(f.p))); assert.ok(gap > 5 && gap < 12, `roads ${gap} m apart at the arrow`);
  const sign = C.forks.find((q) => q.right === 'FARMS')!, at = R.reduce((b, q) => (q.p.distanceTo(sign.f.p) < b.p.distanceTo(sign.f.p) ? q : b)); assert.ok(last.s > at.s && last.s - at.s < 220, 'the sign comes first');
});
test('car list in RACE: one not won can be looked at, says where to win it, and cannot be driven', () => {
  const g = new Game(), a = new Arcade(g), toCars = () => { a.press('start'); for (let i = 0; i < 2; i++) { wait(a, 0.4); a.press('start'); } wait(a, 0.4); assert.equal(a.step, 2); };
  toCars(); assert.equal(a.choice, 'red');
  for (const k of CAR_NAMES.slice(1)) { a.press('right'); assert.equal(a.choice, k); assert.match(g.wonBy(k), /^(WIN|MEDAL AT|A MEDAL IN EVERY|ALL EVENTS) .+ IN FREE$/); a.press('start'); assert.equal(a.step, 2, `${k} is not won`); }
  a.press('right'); assert.equal(a.choice, 'red'); a.press('left'); wait(a, 15.1); assert.equal(a.step, 3); assert.equal(a.racer, 'red', 'time out over a car not won falls back'); a.press('back'); a.toAttract();
  g.lent.add('van'); toCars(); while (a.choice !== 'van') a.press('right'); a.press('start'); wait(a, 0.4); a.press('start'); assert.equal(a.phase, 'play'); assert.equal(g.carName, 'van'); assert.ok(g.timed);
  g.best.harvest = 100; assert.equal(g.bests.red.harvest, undefined, 'laps are kept for each car'); g.bests.red.harvest = 90; assert.deepEqual(g.fastest('harvest'), { t: 90, car: 'red' });
  a.quit(); assert.equal(g.carName, 'red'); toCars(); assert.equal(a.choice, 'van', 'the last car is offered again');
});

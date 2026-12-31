/** WATERWORKS: a road of the county, joined to it at both ends; it holds a car by speed alone, its rigs are passed on the wall and in no other way, and a car that starts from a standstill can always go on. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.ts';
import { BANK, PIPE, RIGS, TWIST } from '../src/pipe.ts';
import { play } from './pipe-lab.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, g = new Game(), T = g.tube;
const works = g.world.course.roads.find((r) => r.name === 'works')!.frames, weir = g.world.course.roads.find((r) => r.name === 'weir')!.frames, clampTo = (x: number, m: number) => Math.max(-m, Math.min(m, x));
test('it joins the ring road at both ends, whole and without a step; the rigs are out of sight until the event', () => {
  const near = (p: typeof T.c) => Math.min(...g.world.course.main.map((f) => f.p.distanceTo(p))), hit = { t: 0, n: T.c.clone(), surf: 0, frame: null, ground: false };
  assert.ok(near(works[0].p) < 6 && near(weir.at(-1)!.p) < 6); assert.ok(works.at(-1)!.p.distanceTo(T.line[0].p) < 0.1 && works.at(-1)!.t.dot(T.line[0].t) > 0.99); assert.ok(weir[0].p.distanceTo(T.line.at(-1)!.p) < 0.1 && weir[0].t.dot(T.line.at(-1)!.t) > 0.99);
  for (const f of [...works, ...weir]) for (const o of [-4, 0, 4]) { const p = f.p.clone().addScaledVector(f.r, o); assert.ok(g.world.height(p.x, p.z) < p.y + 0.05, `land over the road at ${p.x} ${p.z}`); p.y += 1.5; assert.ok(g.world.raycast(p, f.u.clone().negate(), 3, hit) && !hit.ground, `${p.x} ${p.z}`); }
  assert.ok(g.props.filter((p) => p.kind === 'rig').length === RIGS.length && g.props.every((p) => p.kind !== 'rig' || p.pos.y < -100));
});
test('in free driving: through it either way; a fall from the corkscrew goes on before it, from a standstill, and gets round', () => {
  for (const [dir, assist] of [[1, true], [1, false], [-1, true], [-1, false]] as const) {
    g.newGame({}); g.traffic.length = 0; const car = g.car; car.assist = assist; const L = T.road, i0 = L.findIndex((_, i) => T.line[i].s > (dir > 0 ? T.twist[0] - 60 : T.twist[1] + 60)); car.place(L[i0].p.clone(), T.line[i0].t.clone().multiplyScalar(dir), T.line[i0].u, 10);
    for (let k = 0; k < 900 && g.mode === 'drive'; k++) { g.update(1 / 60, { ...idle, throttle: car.speed < 13 ? 1 : 0 }); const s = T.spot?.s ?? 0; if (dir > 0 ? s > T.twist[0] + 60 : s < T.twist[1] - 60) g.crash(12); } assert.notEqual(g.mode, 'drive'); while (g.mode !== 'replay') g.update(1 / 60, idle); g.respawn();
    const from = T.locate(car.pos).s; assert.ok(car.speed < 0.1); assert.ok(dir > 0 ? from < T.twist[0] - 50 && from > T.bend[0] : from > T.twist[1] + 50, `${dir} ${from}`); assert.ok(car.fwd.dot(T.line.findLast((f) => f.s <= from)!.t) * dir > 0.9, 'the way it was going');
    let through = false; for (let k = 0; k < 1200 && g.mode === 'drive' && !through; k++) { const q = T.locate(car.pos, T.spot?.i ?? -1), a = T.across(car.pos, car.fwd, q), yaw = dir > 0 ? a.yaw : Math.atan2(-Math.sin(a.yaw), -Math.cos(a.yaw)); g.update(1 / 60, { ...idle, throttle: 1, steer: clampTo((clampTo((-a.o * dir) / 45, 0.25) - yaw) * 2.5, 1) }); through = dir > 0 ? q.s > T.twist[1] + 15 : q.s < T.twist[0] - 15; } assert.ok(through, `${dir} ${assist}`);
  } g.car.assist = true;
});
test('the line has no point twice, and places in the pipe are found again', () => {
  for (let i = 1; i < T.line.length; i++) assert.ok(T.line[i].s - T.line[i - 1].s > 0.5); for (let s = PIPE.shut; s < T.to; s += 3.7) for (const a of [-3, -1.5, 0, 0.7, 2.6]) { T.at(s); const p = T.c.clone().addScaledVector(T.r, Math.sin(a) * 5).addScaledVector(T.u, -Math.cos(a) * 5), q = T.locate(p); assert.ok(Math.abs(q.s - s) < 0.3 && Math.abs(q.a - a) < 0.05 && Math.abs(q.rho - 5) < 0.05, `${s} ${a}: ${q.s} ${q.a} ${q.rho}`); }
});
test('the wall is whole: a ray from the middle meets it all round', () => {
  const hit = { t: 0, n: T.c.clone(), surf: 0, frame: null, ground: false }; for (let s = PIPE.shut + 2; s < T.to - 2; s += 5) for (let a = -3.1; a < 3.1; a += 0.31) { T.at(s); const d = T.r.clone().multiplyScalar(Math.sin(a)).addScaledVector(T.u, -Math.cos(a)); assert.ok(g.world.raycast(T.c, d, 7, hit)); assert.ok(Math.abs(hit.t - PIPE.r) < 0.25 && !hit.ground, `${s} ${a} ${hit.t}`); }
});
test('straight on or behind a rig nobody gets by; up the right wall in time one does, without a wreck', () => {
  for (const n of ['straight', 'follow']) { const o = play(n, 0); assert.ok(!o.arrived && o.passed === 0, n); } const o = play('pilot65', 0); assert.ok(o.arrived && o.passed === RIGS.length && o.wrecks === 0); assert.deepEqual(play('human', 3), play('human', 3)); for (let k = 0; k < 4; k++) assert.ok(Number.isFinite(play('novice', k).high));
});
test('a wreck goes on behind the rig that was not passed; leaving gives the county back', () => {
  g.startPipe(); for (let k = 0; k < 190; k++) g.update(1 / 60, idle); const p = g.pipe!; assert.equal(p.phase, 'run'); const f = T.line.findLast((q) => q.s < p.rigs[0].s - 25)!; g.car.place(f.p.clone(), f.t, f.u, 30); for (let k = 0; k < 60 * 15 && (g.mode !== 'drive' || !p.wrecks); k++) g.update(1 / 60, { ...idle, throttle: 1 });
  assert.equal(p.wrecks, 1); assert.equal(p.passed, 0); assert.ok(p.rigs[0].s - p.spot.s > 50 && Math.abs(p.rigs[0].s - RIGS[0].s) < 1); assert.ok(g.car.speed < 0.1, 'from a standstill'); assert.ok(!g.free); g.leaveEvent(); assert.ok(g.free && !g.pipe); assert.ok(g.props.every((q) => q.kind !== 'rig' || q.pos.y < -100), 'the rigs go with it');
});
test('the road through the bank and the corkscrew is whole, and turns once over', () => {
  const hit = { t: 0, n: T.c.clone(), surf: 0, frame: null, ground: false }; let top = 0; for (const [i, G] of T.guide) { top = Math.min(top, G.u.y); if (T.line[i].s > T.twist[1] - 4) continue; const S = T.shape(T.line[i].s); for (const k of [0.1, 0.3, 0.5, 0.7, 0.9]) { const w = T.wall(i, S.lo + (S.hi - S.lo) * k); assert.ok(g.world.raycast(w.p.clone().add(w.n), w.n.clone().negate(), 1.5, hit) && !hit.ground && Math.abs(hit.t - 1) < 0.2, `${T.line[i].s} ${k}`); } } assert.ok(top < -0.95);
});
test('the corkscrew is not to be driven round, or passed by falling off after the top', () => {
  g.startPipe(); for (let k = 0; k < 190; k++) g.update(1 / 60, idle); const p = g.pipe!, put = (s: number, side: number) => { const f = T.line.findLast((q) => q.s < s)!, at = f.p.clone().addScaledVector(f.r, side); at.y = Math.max(at.y, g.world.height(at.x, at.z)); g.car.place(at, f.t, f.u, 25); };
  put(T.to + 60, 0); g.update(1 / 60, idle); assert.ok(p.spot.s < T.to, 'back to the first rig not passed'); for (const r of p.rigs) r.past = true; p.over = true; put(T.twist[1] + 12, 0); p.spot = T.locate(g.car.pos); g.update(1 / 60, idle); assert.ok(!p.rolled && p.spot.s < T.bend[0], 'back before the bank'); g.leaveEvent();
});
test('high on the bank, above the water, the car comes to the corkscrew faster than through it', () => {
  const low = play('low', 0), high = play('pilot65', 0); assert.ok(low.arrived && low.passed === RIGS.length && low.t > high.t + 3, `${low.t} ${high.t}`); assert.ok(high.entry > low.entry + 25); assert.ok(high.arrived && high.wrecks === 0);
});
test('a fall from the corkscrew: back just before it, from a standstill and with room enough, however slowly it came; with or without the driving aid, by hand too', () => {
  for (const [v, manual, assist] of [[36, false, true], [36, true, true], [22, false, true], [36, false, false], [22, true, false]] as const) {
    g.startPipe(); const p = g.pipe!, car = g.car; p.t = -0.001; g.update(1 / 60, idle); for (const r of p.rigs) r.past = true; car.manual = manual; car.assist = assist; const f = T.line.findLast((q) => q.s < T.twist[0] - 60)!; car.place(f.p.clone(), f.t, f.u, v); p.spot = T.locate(car.pos);
    for (let k = 0; k < 900 && g.mode !== 'replay'; k++) { g.update(1 / 60, { ...idle, throttle: 1 }); if (g.mode === 'drive' && p.spot.s > T.twist[0] + 30) (g as unknown as { crash(f: number): void }).crash(12); } assert.equal(g.mode, 'replay'); g.respawn(); assert.ok(p.spot.s > T.bend[1] && p.spot.s < T.twist[0], `${p.spot.s}`); assert.ok(car.speed < 0.1);
    const late: number[] = Array(12).fill(0); for (let k = 0; k < 900 && !p.arrived && g.mode === 'drive'; k++) { const a = T.across(car.pos, car.fwd, p.spot), w = (x: number, m: number) => Math.max(-m, Math.min(m, x)); late.push(w((w(-a.o / 45, 0.25) - a.yaw) * 2.5, 1)); g.update(1 / 60, { ...idle, throttle: 1, steer: late.shift()! }); } assert.ok(p.arrived, `on to the end: ${manual} ${assist} ${p.spot.s}`);
  } g.car.manual = false; g.car.assist = true; g.leaveEvent();
});
test('the corkscrew by keys, 0.2 s late, without the driving aid: it holds from the speed the dial shows, and lets go of a slow car', () => {
  const run = (kph: number, hold: boolean, side: number) => {
    g.startPipe(); const p = g.pipe!, car = g.car; p.t = -0.001; g.update(1 / 60, idle); for (const r of p.rigs) r.past = true; car.assist = false; const f = T.line.findLast((q) => q.s < T.twist[0] - TWIST.back)!; car.place(f.p.clone().addScaledVector(f.r, side), f.t, f.u, kph / 3.6); p.spot = T.locate(car.pos);
    let steer = 0, was = 0; const late: number[] = Array(12).fill(0); for (let k = 0; k < 900 && !p.arrived && g.mode === 'drive'; k++) { const a = T.across(car.pos, car.fwd, p.spot), e = Math.max(-0.25, Math.min(0.25, -a.o / 45)) - a.yaw - (k ? (a.yaw - was) * 12 : 0); was = a.yaw; late.push(Math.abs(e) < 0.12 ? 0 : Math.sign(e)); const key = late.shift()!; steer += (key - steer) * (1 - Math.exp(-(key ? 4.1 : 7) / 60)); g.update(1 / 60, { ...idle, throttle: !hold || car.speed < kph / 3.6 ? 1 : 0, steer }); } return p.arrived;
  };
  for (const kph of [TWIST.kph + 5, 135]) for (const side of [-1.5, 0, 1.5]) assert.ok(run(kph, false, side), `${kph} ${side}`); assert.ok(!run(55, true, 0)); g.car.assist = true; g.leaveEvent();
});
test('the dial shows an upper limit up to the end of the bank, and a lower one only for the corkscrew', () => {
  g.startPipe(); const p = g.pipe!, at = (s: number) => { p.phase = 'run'; p.spot = { ...p.spot, s }; return p.takes; }; assert.equal(at(T.to), null); for (const s of [T.to + 60, T.bend[0], T.bend[1] - 5]) assert.deepEqual(at(s), [0, BANK.kph]); assert.deepEqual(at(T.bend[1] + 5), [TWIST.kph, 999]); assert.equal(at(T.twist[0] + 20), null); g.leaveEvent();
});
test('a stunt like the others: counted, with medals by time, the best of any car, and none without getting through', () => {
  const h = new Game(), end = (t: number, through = true) => { h.startPipe(); const p = h.pipe!; p.phase = 'run'; p.t = t; for (const r of p.rigs) r.past = true; p.rolled = true; const f = T.line.findLast((q) => q.s < T.end + (through ? 4 : -200))!; h.car.place(f.p.clone(), f.t, f.u); p.spot = T.locate(h.car.pos); h.update(1 / 60, idle); if (!through) p.t = PIPE.time; h.update(1 / 60, idle); return p; };
  assert.ok(!h.bays.find((b) => b.name === 'pipe')!.extra); assert.equal(h.done('pipe'), 0); let p = end(PIPE.time, false); assert.ok(p.phase === 'done' && !p.arrived && p.medal === 0); assert.equal(h.pipeBest, null); p = end(130); assert.ok(p.arrived && p.record && p.medal === 0); assert.equal(h.done('pipe'), 0);
  for (const [t, m] of [[110, 1], [80, 2], [60, 3]]) { assert.equal(end(t).medal, m); assert.equal(h.done('pipe'), m); } h.herdBest = { n: 8, t: 60 }; h.leaveEvent(); h.setCar('pickup'); assert.equal(h.pipeBest, null, 'each car has its own best'); assert.equal(end(100).medal, 1); assert.equal(h.done('pipe'), 3);
});

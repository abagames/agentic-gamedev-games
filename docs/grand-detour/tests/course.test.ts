import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { Game } from '../src/game.ts';
import { Autopilot } from '../src/autopilot.ts';
import { corners } from '../src/roadside.ts';
import { crashSample } from '../src/crash.ts';
import { COURSES } from '../src/track.ts';
import { DT, Vehicle } from '../src/vehicle.ts';

const g = new Game(); g.traffic.length = 0; const C = g.world.course;
const idle = { steer: 0, throttle: 0, brake: 0, hand: false };
const put = (n: (typeof COURSES)[number], i: number, cp: number) => { const R = C.routes[n], f = R[i]; g.newGame({ course: n, timed: true }); g.race = { ...g.race!, pre: false, cp, left: 60 }; g.car.place(f.p, f.t, f.u, 5); Object.assign(g, { ri: i, safe: i }); g.update(1 / 60, idle); };
const onCourse = (n: (typeof COURSES)[number]) => { let b = 1e9, k = 0; C.routes[n].forEach((f, i) => { const d = f.p.distanceTo(g.car.pos); if (d < b) { b = d; k = i; } }); const f = C.routes[n][k]; return { d: b, i: k, ahead: g.car.fwd.dot(f.t) }; };

test('every corner has a board before it, and its speed gets a car round on the road', () => {
  let slack = 0, n = 0, wide = 0;
  for (const name of COURSES) for (const c of corners(C.routes[name])) {
    const R = C.routes[name], b = g.signs.find((q) => q.kph === c.kph && q.way === c.way && (() => { let i = c.from, m = 1e9; for (; i > 0 && R[c.from].s - R[i].s < 135; i--) m = Math.min(m, R[i].p.distanceTo(q.p)); return m < 12; })());
    assert.ok(b, `${name} corner at ${R[c.from].s.toFixed(0)} m, ${c.kph} kph: no board`);
    const from = Math.max(0, c.from - 14), v = c.kph / 3.6, line = R.slice(from, c.to + 16), car = new Vehicle(g.world), ap = new Autopilot(line, { max: v }); ap.limits.fill(v); car.place(line[0].p, line[0].t, line[0].u, v);
    let off = 0; for (let t = 0; t < 14 && !ap.done; t += DT) { car.step(ap.drive(car)); const f = line[ap.i]; off = Math.max(off, Math.abs(car.pos.clone().sub(f.p).dot(f.r))); assert.ok(car.impact < 6); car.impact = 0; }
    assert.ok(ap.done && off < 4.2, `${name} at ${R[c.from].s.toFixed(0)} m: ${off.toFixed(1)} m wide at ${c.kph}`); slack = Math.max(slack, off); n++; if (c.kph < 90) wide++;
  }
  console.log(`corners ${n} (${wide} under 90 kph), boards ${g.signs.length}, worst offset ${slack.toFixed(1)} m`); assert.ok(n > 15);
});
test('boards and gates stand clear of the roads', () => {
  for (const b of g.signs) for (const r of C.roads) for (const f of r.frames) if (Math.abs(f.p.y - b.p.y) < 6) assert.ok(Math.hypot(f.p.x - b.p.x, f.p.z - b.p.z) > f.hw + 1.9, `${b.sub}${b.kph} at ${b.p.toArray()} on ${r.name}`);
  for (const n of COURSES) assert.equal(g.cps[n].length, Math.round(C.routes[n].at(-1)!.s / 1000) - 1);
});
test('R after taking the wrong road returns to the course, facing along it', () => {
  for (const n of COURSES) for (const fork of C.forks) {
    const R = C.routes[n], i = R.findIndex((f) => f.p.distanceTo(fork.f.p) < 4); if (i < 0) continue;
    const cp = g.cps[n].filter((f) => R.indexOf(f) <= i + 12).length; put(n, i, cp); // then find a road that is not on this course
    const w = C.roads.flatMap((r) => r.frames).find((f) => { const d = f.p.distanceTo(fork.f.p); return d > 160 && d < 400 && R.every((q) => q.p.distanceTo(f.p) > 50) && f.kind === 'road'; }); if (!w) continue;
    g.car.place(w.p, w.t.clone().negate(), w.u, 20); for (let k = 0; k < 30; k++) g.update(1 / 60, idle);
    g.respawn(); const o = onCourse(n); assert.ok(o.d < 4 && o.ahead > 0.95 && Math.abs(o.i - i) < 60, `${n} at ${fork.ahead}: ${JSON.stringify(o)} wanted ${i}`);
  }
});
test('R never skips a missed checkpoint, and turns a car round that faces the wrong way', () => {
  for (const n of COURSES) {
    const R = C.routes[n], k = R.indexOf(g.cps[n][0]); put(n, k + 40, 0); g.respawn(); const o = onCourse(n); assert.ok(o.i < k && k - o.i < 60, `${n} ${o.i} vs ${k}`);
    put(n, 40, 0); g.car.place(R[40].p, R[40].t.clone().negate(), R[40].u, 10); g.update(1 / 60, idle); g.respawn(); assert.ok(onCourse(n).ahead > 0.95);
  }
});
test('free driving with no course under way returns to the nearest road', () => {
  g.newGame({ course: 'harvest' }); const f = C.roads.find((r) => r.name === 'gorge')!.frames[120]; g.car.place(f.p.clone().addScaledVector(f.r, 14).add(new Vector3(0, 1, 0)), f.t, f.u, 0); g.respawn();
  assert.ok(g.car.pos.distanceTo(f.p) < 20); assert.equal(g.gates, null);
});
test('crossing the painted line counts, not before it; gate posts are solid only on their own course', () => {
  put('harbor', C.routes.harbor.indexOf(g.cps.harbor[0]), 0); const f = g.cps.harbor[0];
  g.race!.cp = 0; g.car.place(f.p.clone().addScaledVector(f.t, -5), f.t, f.u, 10); g.update(1 / 60, idle); assert.equal(g.race!.cp, 0);
  for (let k = 0; k < 40; k++) g.update(1 / 60, idle); assert.equal(g.race!.cp, 1);
  assert.equal(g.world.obstacles.filter((o) => o.off === false).length, 2 * g.cps.harbor.length);
});
test('a board folds instead of wrecking the car', () => {
  const s = g.signs[5]; g.newGame({ course: 'harvest' }); g.car.place(s.p.clone().addScaledVector(s.t, -6), s.t, new Vector3(0, 1, 0), 20); for (let k = 0; k < 30; k++) g.update(1 / 60, idle);
  assert.ok(s.down); assert.equal(g.mode, 'drive');
});
test('crash sample: a heavy blow first, crunch after it, nothing ringing on', () => {
  const sr = 32000;
  for (const seed of [3, 14, 25]) {
    const x = crashSample(sr, seed), rms = (a: number, b: number) => Math.sqrt(x.slice(a * sr, b * sr).reduce((q, v) => q + v * v, 0) / ((b - a) * sr));
    const tone = (a: number, b: number) => { let z = 0; for (let i = a * sr; i < b * sr; i++) if (x[i] * x[i - 1] < 0) z++; return z / 2 / (b - a); };
    // share of the energy below about 500 Hz: zero crossings of noise say little about weight
    const low = (a: number, b: number) => { let l = 0, m = 0, p = 0, q = 0; const k = 1 - Math.exp((-2 * Math.PI * 500) / sr); for (let i = a * sr; i < b * sr; i++) { l += (x[i] - l) * k; m += (l - m) * k; p += m * m; q += x[i] * x[i]; } return p / q; };
    console.log(`crash ${seed}: ${[0, 0.07, 0.15, 0.3, 0.5, 0.8, 1.2, 1.7].map((t) => rms(t, t + 0.06).toFixed(3)).join(' ')} | low ${low(0, 0.06).toFixed(2)} then ${low(0.25, 0.6).toFixed(2)} | mean pitch ${tone(0.005, 0.06).toFixed(0)} then ${tone(0.1, 0.6).toFixed(0)} Hz`);
    assert.ok(rms(0, 0.05) > 0.25 && rms(0.1, 0.2) > 0.08 && rms(0.4, 0.6) < rms(0, 0.05) / 4 && rms(0.8, 1) > 0.002 && low(0, 0.06) > 0.25 && low(0, 0.06) > low(0.25, 0.6) && tone(0.1, 0.4) > 500 && tone(0.1, 0.4) < 3000);
  }
});

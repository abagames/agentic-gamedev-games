/** The COMET's thrusters: they right it and brake its fall, leave ordinary jumps alone, and a leap of MESA RUN flown on them counts nothing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Quaternion } from 'three';
import { CARS, CAR_NAMES, tuneOf, type CarName } from '../src/cars.ts';
import { Vehicle, DT } from '../src/vehicle.ts';
import { World } from '../src/world.ts';
import { TUNE } from './lab-car.ts';
import { play, single } from './leap-lab.ts';

const w = new World(), H = w.course.routes.harvest, flat = H.find((f) => f.kind === 'road' && Math.abs(f.t.y) < 0.01 && f.s > 200)!, idle = { steer: 0, throttle: 0, brake: 0, hand: false };
const coast = (c: Vehicle, T: number) => { let low = 1, fired = 0; for (let t = 0; t < T; t += DT) { c.step(idle); low = Math.min(low, c.up.y); fired = Math.max(fired, c.jets.level); if (c.impact > 9 || c.stuckT > 1.2) return { ok: false, low, fired }; c.impact = 0; } return { ok: c.up.y > 0.8, low, fired }; };
const drop = (car: CarName, h: number, turn: number, roll: boolean, v: number) => { const c = new Vehicle(w); c.tune = tuneOf(car); c.place(flat.p, flat.t, flat.u, v); c.pos.y += h; c.quat.premultiply(new Quaternion().setFromAxisAngle(roll ? flat.t : c.right.clone(), turn)); return coast(c, 5); };

test('only the COMET has thrusters', () => assert.deepEqual(CAR_NAMES.filter((c) => tuneOf(c).jets), ['comet']));
test('dropped upside down, on its side or nose first, it lands on its wheels; the DAREDEVIL mostly breaks', () => {
  let n = 0, dare = 0; for (const h of [4, 8, 14]) for (const roll of [true, false]) for (const turn of [Math.PI / 2, Math.PI, -Math.PI / 2]) for (const v of [0, 25]) { n++; assert.ok(drop('comet', h, turn, roll, v).ok, `${h} m, ${roll ? 'roll' : 'pitch'} ${turn.toFixed(1)}, ${v} m/s`); if (drop('dare', h, turn, roll, v).ok) dare++; }
  console.log({ n, dare }); assert.ok(dare < n / 3, `${dare} of ${n}`);
});
const entry = H[H.findIndex((q) => q.kind === 'loop') - 6];
const into = (v: number, assist: boolean, jets: boolean, T = 8) => { const c = new Vehicle(w); c.assist = assist; c.tune = { ...tuneOf('comet'), jets }; c.place(entry.p, entry.t, entry.u, v); return coast(c, T); };
test('too slow for the loop it falls from the top and drives on', () => {
  for (const v of [22, 23]) for (const assist of [true, false]) { const r = into(v, assist, true); assert.ok(r.ok && r.low < -0.5 && r.fired > 0.3, `${v} ${assist} ${JSON.stringify(r)}`); assert.ok(!into(v, assist, false).ok, `${v} ${assist} without`); }
});
test('round the loops at speed, and over a jump inside its limits, they stay silent', () => {
  const r = into(32, true, true, 3); assert.ok(r.low < -0.9 && r.fired < 0.05, JSON.stringify(r));
  const spec = CARS.comet as { jets: boolean }; for (const [j, k] of w.course.mesa.jumps.entries()) { const v = k.hard! - 5, on = single(j, v, 'comet').dist; spec.jets = false; const off = single(j, v, 'comet').dist; spec.jets = true; assert.ok(on > 0 && on === off, `${k.name} at ${v}: ${on} ${off}`); }
});
test('too fast for a leap of MESA RUN it survives on its thrusters, and the leap counts nothing', () => {
  for (const [j, k] of w.course.mesa.jumps.entries()) if (k.name !== 'ELBOW') /* no car gets that fast out of its bend */ assert.equal(single(j, k.hard! + 5, 'comet').dist, 0, k.name);
  Object.assign(TUNE, tuneOf('comet')); const g = play({ aim: Array(7).fill(150), err: 0 }, 1); assert.ok(g.wrecks <= 1); assert.ok(g.marks.filter((m) => m === 0).length >= 4);
});

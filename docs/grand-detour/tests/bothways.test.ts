/** In free driving every road can be entered from either end. A new road is tested both ways without being listed here. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Autopilot } from '../src/autopilot.ts';
import type { Frame } from '../src/track.ts';
import { DT, Vehicle } from '../src/vehicle.ts';
import { World } from '../src/world.ts';

/** Built as steps down: the other way each jump is a wall. Add a road here only if that is meant. */
const ONE_WAY = ['mesa', 'bypass', 'pier'];
const world = new World(), run = (F: Frame[], back: boolean) => { let s = 0; return (back ? [...F].reverse().map((f) => ({ ...f, t: f.t.clone().negate(), r: f.r.clone().negate() })) : F).map((f, i, A) => { if (i) s += f.p.distanceTo(A[i - 1].p); return { ...f, s }; }); };
for (const r of world.course.roads) if (!ONE_WAY.includes(r.name)) test(`${r.name}: open both ways, with and without the aid`, () => {
  for (const back of [false, true]) for (const assist of [true, false]) {
    const R = run(r.frames, back), car = new Vehicle(world), ap = new Autopilot(R, { max: 27, stunt: 29, latG: 0.7 }); car.assist = assist; car.place(R[4].p, R[4].t, R[4].u, 18); ap.i = 4;
    for (let k = 0; k < 400 / DT && ap.i < R.length - 6; k++) { car.step(ap.drive(car)); const p = car.pos; assert.ok(car.impact < 9 && !car.wet && car.stuckT < 1 && !world.inGap(p), `${back ? 'backwards' : 'forwards'}, aid ${assist}: ${R[ap.i].kind} at ${p.x.toFixed(0)},${p.z.toFixed(0)}, hit ${car.impact.toFixed(0)}`); car.impact = 0; }
    assert.ok(ap.i >= R.length - 6, `${back ? 'backwards' : 'forwards'}, aid ${assist}: did not arrive`);
  }
});

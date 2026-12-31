import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { newHit, region, SURF, World } from '../src/world.ts';
import { Vehicle, DT } from '../src/vehicle.ts';
import { Autopilot } from '../src/autopilot.ts';
import type { Frame } from '../src/track.ts';

const world = new World();
const { harvest, quarry, harbor } = world.course.routes, main = world.course.main;
const lap = (route: Frame[], o: { stunt?: number; from?: number; v0?: number; until?: number; assist?: boolean; max?: number; coast?: boolean } = {}) => {
  const car = new Vehicle(world); car.assist = o.assist ?? true;
  const ap = new Autopilot(route, o), i0 = o.from ?? 0, end = o.until ?? route.length - 2;
  ap.i = i0; car.place(route[i0].p, route[i0].t, route[i0].u, o.v0 ?? 0);
  let t = 0, impact = 0, air = 0, vmax = 0, loopTop = false, where = '';
  while (t < 300 && ap.i < end) {
    const c = ap.drive(car); if (o.coast) c.throttle = c.brake = 0;
    car.step(c); t += DT;
    if (car.impact > impact) { impact = car.impact; where = `${route[ap.i].kind}@s=${route[ap.i].s.toFixed(0)}`; }
    car.impact = 0; air = Math.max(air, car.airTime); vmax = Math.max(vmax, car.speed);
    if (car.onLoop && car.up.y < -0.9 && car.grounded >= 2) loopTop = true;
    if (impact > 9 || car.wet || car.stuckT > 1 || !Number.isFinite(car.pos.x)) break;
  }
  return { t, impact, where, air, vmax, loopTop, ok: ap.i >= end && impact < 9, i: ap.i, wet: car.wet, y: car.pos.y };
};
const idx = (r: Frame[], k: string) => r.findIndex((f) => f.kind === k), lastIdx = (r: Frame[], k: string) => r.findLastIndex((f) => f.kind === k);
const show = (n: string, r: object) => console.log(n, JSON.stringify(r, (_, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));

test('car at rest stays put', () => {
  const car = new Vehicle(world); const f = harbor.find((q) => q.p.x < 830 && Math.abs(q.p.z - 600) < 1)!; car.place(f.p, f.t, f.u);
  for (let i = 0; i < 240 * 5; i++) car.step({ steer: 0, throttle: 0, brake: 0, hand: false });
  show('rest', { d: car.pos.distanceTo(f.p), v: car.vel.length() });
  assert.ok(car.vel.length() < 0.02 && car.pos.distanceTo(f.p) < 0.7 && car.up.y > 0.999);
});
test('acceleration, top speed and braking are in a sports-car range', () => {
  const car = new Vehicle(world), a = main.findIndex((f) => f.p.x < -800 && f.p.z < 210 && f.p.z > 0), line = main.slice(a, a + 150).map((f, i) => ({ ...f, s: i * 3 })); car.place(line[0].p, line[0].t, line[0].u);
  const ap = new Autopilot(line, { max: 90 });
  let t = 0; while (car.speed < 27.8 && t < 20) { car.step({ ...ap.drive(car), throttle: 1, brake: 0 }); t += DT; }
  let d = 0; const x0 = car.pos.clone(); while (car.speed > 0.5 && d < 10) { car.step({ steer: 0, throttle: 0, brake: 1, hand: false }); d += DT; }
  show('0-100 / stop', { t, stop: car.pos.distanceTo(x0) });
  assert.ok(t > 3 && t < 7 && car.pos.distanceTo(x0) < 60);
});
for (const [name, route] of Object.entries(world.course.routes)) test(`${name}: full lap${name === 'harvest' ? ', with and without the driving aid' : ''}`, () => {
  for (const assist of name === 'harvest' ? [true, false] : [true]) { const r = lap(route, { assist }); show(`${name} aid ${assist}`, r); assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.loopTop, route.some((f) => f.kind === 'loop')); }
});
test('the twin loops go round the other way too, with and without the aid, from either side of the lane', () => {
  const H = world.course.roads.find((r) => r.name === 'harbor')!.frames; let s = 0; const back = H.slice(idx(H, 'loop') - 45, lastIdx(H, 'loop') + 45).reverse().map((f, i, A) => { if (i) s += f.p.distanceTo(A[i - 1].p); return { ...f, t: f.t.clone().negate(), r: f.r.clone().negate(), s }; });
  for (const assist of [true, false]) for (const lane of [-2, 0, 2]) for (const v of assist ? [22, 28, 36] : [22, 28, 32] /* by hand about 115 km/h is the limit, either way round */) { const car = new Vehicle(world), ap = new Autopilot(back, { max: v, stunt: v }); car.assist = assist; car.place(back[4].p.clone().addScaledVector(back[4].r, lane), back[4].t, back[4].u, v); ap.i = 4; let tops = 0, up = true, hit = 0; for (let k = 0; k < 25 / DT && ap.i < back.length - 6; k++) { car.step(ap.drive(car)); hit = Math.max(hit, car.impact); const over = car.onLoop && car.up.y < -0.9; if (over && up) tops++; up = !over && (up || car.up.y > 0); } assert.ok(ap.i >= back.length - 6 && hit < 9 && tops === 2, `aid ${assist} lane ${lane} v ${v}: frame ${ap.i} tops ${tops} hit ${hit}`); }
});
test('twin loops need speed: no hidden adhesion when coasting, normal range holds', () => {
  const from = idx(harvest, 'loop') - 4, until = lastIdx(harvest, 'loop') + 6;
  for (const v of [16, 20]) assert.ok(!lap(harvest, { from, until, v0: v, coast: true }).loopTop, `coast ${v}`);
  for (const v of [28, 32]) assert.ok(lap(harvest, { from, until, v0: v, coast: true }).loopTop, `coast ${v}`);
  for (const v of [25, 28, 32, 38]) { const r = lap(harvest, { from: from - 8, until, v0: v, stunt: v }); show(`loops ${v}`, r); assert.ok(r.ok && r.loopTop); }
});
for (const [name, route] of [['bridge', harbor], ['trench', quarry]] as const) test(`${name}: too slow drops in, the posted range lands`, () => {
  const from = idx(route, 'ramp') - 4, until = lastIdx(route, 'ramp') + 12;
  const res = [10, 24, 28, 32].map((v) => { const r = lap(route, { from, until, v0: v, stunt: v + 2, max: v }); show(`${name} ${v}`, r); return r.ok; });
  assert.deepEqual(res, [false, true, true, true]);
});
test('every road surface is continuous and unobstructed, junctions and crossings included', () => {
  const h = newHit(), down = new Vector3(0, -1, 0), bad: string[] = [];
  for (const r of world.course.roads) for (const f of r.frames) if (f.kind !== 'loop' && f.kind !== 'ramp' && !world.course.pier.jumps.some((k) => f.p.distanceTo(k.lip) < 7) /* a drop, with a chute under it */) for (const o of [-4.5, -2, 0, 2, 4.5]) {
    if (Math.abs(o) > f.hw - 0.4) continue; const p = f.p.clone().addScaledVector(f.r, o), y = p.y; p.y += 1.8;
    const hit = world.raycast(p, down, 4, h), top = p.y - h.t; if (!hit || h.surf === SURF.wall || h.ground || Math.abs(top - y) > 0.14) bad.push(`${r.name} (${f.p.x.toFixed(0)},${f.p.z.toFixed(0)}) o=${o} dy=${(top - y).toFixed(2)}`);
  }
  assert.deepEqual(bad.slice(0, 12), []);
});
test('running wide off a banked corner never rolls the car', () => {
  const seen = new Set<string>();
  for (const route of Object.values(world.course.routes)) route.forEach((f, i) => {
    const k = `${f.p.x},${f.p.z}`; if (i % 12 || f.kind !== 'road' || Math.abs(f.r.y) < 0.06 || region(f.p.x, f.p.z) === 'pit' || seen.has(k)) return; seen.add(k);
    const out = f.r.y < 0 ? -1 : 1, car = new Vehicle(world), dir = f.t.clone().addScaledVector(f.r, out * 0.35).normalize();
    car.place(f.p, dir, f.u, 34); let min = 1;
    for (let q = 0; q < 240 * 1.6; q++) { car.step({ steer: 0, throttle: 0, brake: 0.3, hand: false }); if (car.impact > 6 || car.wet) break; min = Math.min(min, car.up.y); }
    assert.ok(min > 0.7, `(${f.p.x.toFixed(0)},${f.p.z.toFixed(0)}) up=${min.toFixed(2)}`);
  });
});

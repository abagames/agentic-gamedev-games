/** Drives a real Vehicle along a route. Used by the title demo and by the automated tests. */
import { Quaternion, Vector3 } from 'three';
import { clamp } from './math.ts';
import type { Frame } from './track.ts';
import type { Controls, Vehicle } from './vehicle.ts';

/** Speed limit per frame from curvature, with braking distance propagated backwards. */
export function speedProfile(route: Frame[], latG = 0.95, max = 58, stunt = 29, brake = 6.5): number[] {
  const v = route.map((f, i) => {
    if (f.kind === 'loop') return stunt;
    if (f.kind === 'ramp') return stunt - 2;
    const a = route[Math.max(0, i - 3)], b = route[Math.min(route.length - 1, i + 3)];
    const turn = Math.abs(Math.atan2(a.t.x * b.t.z - a.t.z * b.t.x, a.t.x * b.t.x + a.t.z * b.t.z));
    const k = turn / Math.max(1, b.s - a.s), bank = Math.abs(f.r.y);
    return Math.min(max, Math.sqrt(((latG + bank) * 9.81) / Math.max(k, 1e-4)));
  });
  for (let i = v.length - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * brake * (route[i + 1].s - route[i].s)));
  return v;
}

export class Autopilot {
  i = 0; route: Frame[]; limits: number[]; loop: boolean;
  /** Metres right of the centre line to aim for, a factor on the speed limits, and extra metres of looking ahead. */
  lane = 0; pace = 1; ahead = 0;
  /** Overrides the target speed on stunt sections (tests). */
  constructor(route: Frame[], opts: { stunt?: number; max?: number; loop?: boolean; latG?: number; /** How hard it plans to brake, m/s2: the lower, the sooner it starts. */ brake?: number } = {}) {
    this.route = route; this.loop = opts.loop ?? false;
    this.limits = speedProfile(route, opts.latG ?? 0.85, opts.max ?? 52, opts.stunt ?? 29, opts.brake);
  }
  get done() { return this.i >= this.route.length - 2; }
  drive(car: Vehicle): Controls {
    const R = this.route;
    if (this.done && this.loop) this.i = 0;
    let best = Infinity, bi = this.i;
    for (let j = this.i; j < Math.min(R.length, this.i + 12); j++) {
      const d = R[j].p.distanceToSquared(car.pos);
      if (d < best) { best = d; bi = j; }
    }
    this.i = bi;
    const v = Math.max(0, car.speed), look = 6 + v * 0.38 + this.ahead;
    let j = bi;
    while (j < R.length - 1 && R[j].s - R[bi].s < look) j++;
    p.copy(R[j].p).addScaledVector(R[j].t, Math.max(0, look - (R[j].s - R[bi].s))).addScaledVector(R[j].r, this.lane).sub(car.pos).applyQuaternion(q.copy(car.quat).conjugate());
    const delta = Math.atan((2 * 2.55 * p.z) / Math.max(9, p.lengthSq()));
    const max = Math.min(0.6, Math.atan((2.55 * 1.15 * 9.81) / Math.max(v * v, 1)) + 0.13);
    const e = this.limits[Math.min(R.length - 1, bi + 2)] * this.pace - v;
    return { steer: clamp((delta / max) * 1.15, -1, 1), throttle: clamp(e * 0.6 + 0.25, 0, 1), brake: clamp(-e * 0.35 - 0.2, 0, 1), hand: false };
  }
}
const p = new Vector3(), q = new Quaternion();

/** Thrusters of a car that has them (`jets` in `cars.ts`): off the ground they turn it wheels down for where it is going to land, and brake a fall that would break it.
 *  They fire by themselves, and only when the landing ahead is a bad one, so an ordinary jump flies as in any other car. They have limits: too low or too fast and it still wrecks. */
import type { Vector3 } from 'three';
import { Vector3 as V } from 'three';
import { clamp } from './math.ts';
import { newHit, type World } from './world.ts';

export const JETS = {
  /** Seconds in the air before they may fire. */ wait: 0.1,
  /** Turning: hardest, rad/s2, and fastest, rad/s. */ turn: 26, spin: 5.5,
  /** Hardest push against a fall, m/s2: not quite twice the weight. */ push: 18,
  /** They fire for a landing this near, m/s, to what breaks the car, and brake down to `soft` of what its wheels take unhurt. */ spare: 0.3, soft: 0.55,
  /** Leaning further than this from the ground it will meet (cosine), it is righted. */ lean: 0.8,
  /** The road still this near under the wheels, m: a hop inside a loop, no fall. */ hold: 3,
};
/** How hard a car may meet the ground with its wheels, m/s: unhurt, times `firm`, and how much harder until it breaks (see `impact` in `vehicle.ts`). */
const STANDS = 9, BREAKS = 2.5;
const LOOK = 1 / 30, STEP = 0.1, FAR = 50;

export class Jets {
  /** How hard they fire, 0 to 1: for the eye and the ear. */
  level = 0;
  /** At work since the car left the ground. */
  on = false; private braking = false; private wait = 0;
  /** What was seen last: ground ahead or not, its slope, seconds until then. */
  private sees = false; private n = new V(0, 1, 0); private t = 0;
  off(dt: number) { this.on = this.braking = false; this.wait = 0; this.level = Math.max(0, this.level - dt * 6); }
  reset() { this.off(1); this.sees = false; }

  /** One step in the air. Changes `vel` and `ang`; true while they steer the car, and nothing else may turn it then. */
  step(w: World, c: { pos: Vector3; vel: Vector3; ang: Vector3; fwd: Vector3; up: Vector3; airTime: number; firm: number }, nose: boolean, dt: number): boolean {
    if (c.airTime < JETS.wait) { this.level = Math.max(0, this.level - dt * 6); return false; }
    if ((this.wait -= dt) <= 0) { this.wait = LOOK; this.look(w, c.pos, c.vel); this.t += LOOK; }
    this.t -= dt; let fire = 0;
    if (!this.on) {
      const held = c.up.y < 0.6 && w.raycast(c.pos, d.copy(c.up).negate(), JETS.hold, hit) && !!hit.frame;
      const stands = STANDS * c.firm + BREAKS - JETS.spare; v.copy(c.vel); v.y -= G * this.t;
      this.on = !held && this.sees && (c.up.dot(this.n) < JETS.lean || -v.dot(this.n) > stands || nose);
      if (!this.on) { this.level = Math.max(0, this.level - dt * 6); return false; }
    }
    // ---- turn: wheels to the ground, and the nose along the way it flies, or the tail if that is nearer
    axis.crossVectors(c.up, this.n); const s = axis.length(), a = Math.atan2(s, c.up.dot(this.n)); if (s > 0.05) axis.multiplyScalar(1 / s); else if (a > 1) axis.copy(c.fwd); // right on its back: over the side
    want.copy(axis).multiplyScalar(Math.min(JETS.spin, Math.sqrt(a * JETS.turn), a * 9)); // no faster than it can stop
    if (a < 0.8) { d.copy(c.vel).addScaledVector(this.n, -c.vel.dot(this.n)); if (d.length() > 6) { d.normalize(); const x = c.fwd.dot(d), yaw = v.crossVectors(c.fwd, d).dot(this.n) * (x < 0 ? -1 : 1); want.addScaledVector(this.n, yaw * 3); } }
    v.subVectors(want, c.ang); const need = v.length() / dt; v.clampLength(0, JETS.turn * dt); c.ang.add(v); fire = a > 0.3 ? 0.4 + 0.4 * clamp(need / JETS.turn, 0, 1) : a > 0.06 ? 0.25 : 0;
    // ---- push: as late as will do, and only once it points up
    if (this.sees && c.up.y > 0.4) {
      const down = -c.vel.y, slope = Math.max(0.5, this.n.y), h = Math.max(0.3, down * this.t + 0.5 * G * this.t * this.t), soft = (STANDS * c.firm * JETS.soft - Math.max(0, -(c.vel.x * this.n.x + c.vel.z * this.n.z))) / slope;
      const pull = down > soft ? (down * Math.abs(down) - Math.max(0, soft) ** 2) / (2 * h) + G : 0; if (pull > JETS.push * 0.75) this.braking = true; else if (pull === 0) this.braking = false;
      if (this.braking) { const p = Math.min(JETS.push, pull); c.vel.addScaledVector(c.up, p * dt); fire = Math.max(fire, p / JETS.push); }
    }
    this.level += (fire - this.level) * Math.min(1, dt * 25); return true;
  }
  /** Follows the fall to the ground. */
  private look(w: World, pos: Vector3, vel: Vector3) {
    p.copy(pos); v.copy(vel); this.sees = false;
    for (let k = 0; k < FAR; k++) {
      d.copy(v).multiplyScalar(STEP); d.y -= 0.5 * G * STEP * STEP; const len = d.length(); if (len > 1e-4) { d.multiplyScalar(1 / len); if (w.raycast(p, d, len, hit)) { this.sees = true; this.n.copy(hit.n); if (this.n.y < 0.35) this.n.set(0, 1, 0); /* a wall is nothing to stand on */ this.t = (k + hit.t / len) * STEP; return; } p.addScaledVector(d, len); }
      v.y -= G * STEP;
    }
    this.n.set(0, 1, 0); this.t = FAR * STEP;
  }
}
const G = 9.81, hit = newHit(), p = new V(), v = new V(), d = new V(), axis = new V(), want = new V();

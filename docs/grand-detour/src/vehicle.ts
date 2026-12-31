/** Rigid-body car on four ray-cast wheels. No magnetism: loops are held purely by speed. */
import { Quaternion, Vector3 } from 'three';
import { Jets } from './jets.ts';
import { clamp, damp, lerp } from './math.ts';
import { inWater, newHit, SURF, type Hit, type World } from './world.ts';

export interface Controls { steer: number; throttle: number; brake: number; hand: boolean }
export const DT = 1 / 240;
export const MASS = 1300;
const G = 9.81, WHEEL_R = 0.33, MOUNT_Y = 0.3, RAY = 0.98;
const K = 32000, DAMP = 3900, BUMP_AT = 0.2, K_BUMP = 200000;
const INV_I = new Vector3(1 / 620, 1 / 2150, 1 / 1900); // x = roll, y = yaw, z = pitch (car faces +X)
const WB = 2.55;
export const GEARS = [3.2, 2.12, 1.52, 1.17, 0.93];
const FINAL = 3.6, REDLINE = 7000;
/** Drawbridge take-off speed (m/s) above which the nose starts to drop. */
export const NOSE_FROM = 31;
const BODY = [
  [2.05, -0.22, 0.86], [2.05, -0.22, -0.86], [-2.05, -0.22, 0.86], [-2.05, -0.22, -0.86],
  [2.1, 0.12, 0.8], [2.1, 0.12, -0.8], [-2.1, 0.2, 0.8], [-2.1, 0.2, -0.8],
  [0, 0, 0.92], [0, 0, -0.92], [0.4, 0.72, 0.6], [0.4, 0.72, -0.6], [-0.9, 0.72, 0.6], [-0.9, 0.72, -0.6],
].map((v) => new Vector3(...(v as [number, number, number])));

export interface Wheel { local: Vector3; hit: Hit; contact: boolean; comp: number; spin: number; slip: number; load: number }

export class Vehicle {
  pos = new Vector3(); vel = new Vector3(); quat = new Quaternion(); ang = new Vector3();
  prevPos = new Vector3(); prevQuat = new Quaternion();
  fwd = new Vector3(1, 0, 0); up = new Vector3(0, 1, 0); right = new Vector3(0, 0, 1);
  wheels: Wheel[] = [[1.3, 0.8], [1.3, -0.8], [-1.25, 0.8], [-1.25, -0.8]].map(([x, z]) => ({
    local: new Vector3(x, MOUNT_Y, z), hit: newHit(), contact: false, comp: 0, spin: 0, slip: 0, load: 0,
  }));
  steer = 0; gear = 1; rpm = 900; manual = false; assist = true;
  shiftT = 0; airTime = 0; grounded = 4; load = 0;
  /** Hardest hit this step, m/s into the surface. Drained by the game. */
  impact = 0; wet = false; stuckT = 0;
  onLoop = false; /** On the wall of the pipe. */ inPipe = false; private touch = 0;
  /** Speed at which the car last left a drawbridge ramp; 0 once it is back on anything else. */
  rampV = 0; nose = false;
  /** 0-1: how much of another car's slipstream this one sits in. */
  draft = 0;
  /** What sets one car apart from another. */
  tune: { power: number; grip: number; tail: number; /** Grip off the road, on top of `grip`. */ soft?: number; /** Weight against another car's when they touch. */ heavy?: number; /** How much harder it may come down, and faster fly, before it breaks. */ firm?: number; /** Thrusters that right it in the air. */ jets?: boolean } = { power: 1, grip: 1, tail: 1 };
  jets = new Jets(); /** Wrecked: no thrusters any more. */ broken = false;
  get firm() { return this.tune.firm ?? 1; }
  /** Take-off speed, m/s, from which the nose drops. */
  get noseFrom() { return NOSE_FROM * this.firm; }
  get heavy() { return this.tune.heavy ?? 1; }
  private world: World;
  constructor(world: World) { this.world = world; }

  /** Slowing down on the brake, which is reverse too: what the brake lamps show. Short lifts of the foot do not make them flicker. */
  get braking() { return this.stopT > 0; }
  private stopT = 0;
  get speed() { return this.vel.dot(this.fwd); }

  place(p: Vector3, fwd: Vector3, up: Vector3, speed = 0) {
    const r = new Vector3().crossVectors(fwd, up).normalize(), u = new Vector3().crossVectors(r, fwd).normalize();
    basis(this.quat, fwd, u, r);
    this.pos.copy(p).addScaledVector(u, 0.6);
    this.vel.copy(fwd).multiplyScalar(speed); this.ang.set(0, 0, 0);
    this.steer = 0; this.gear = 1; this.airTime = 0; this.impact = 0; this.stuckT = 0; this.wet = false; this.rampV = 0; this.nose = false; this.draft = 0; this.inPipe = false; this.jets.reset();
    while (!this.manual && this.gear < 5 && speed > this.gearTop(this.gear) * 0.8) this.gear++;
    this.axes(); this.prevPos.copy(this.pos); this.prevQuat.copy(this.quat);
  }
  private axes() {
    this.fwd.set(1, 0, 0).applyQuaternion(this.quat); this.up.set(0, 1, 0).applyQuaternion(this.quat);
    this.right.set(0, 0, 1).applyQuaternion(this.quat);
  }
  private gearTop(g: number) { return ((REDLINE / 60) * 2 * Math.PI * WHEEL_R) / (GEARS[g - 1] * FINAL); }

  /** Applies an instant momentum change at a world-space offset from the centre of mass. */
  impulse(j: Vector3, r: Vector3) {
    this.vel.addScaledVector(j, 1 / MASS);
    this.ang.add(this.invI(tA.crossVectors(r, j)));
  }
  private invI(v: Vector3) {
    return v.applyQuaternion(tQ.copy(this.quat).conjugate()).multiply(INV_I).applyQuaternion(this.quat);
  }

  shift(d: number) {
    const g = clamp(this.gear + d, -1, 5);
    if (g !== this.gear) { this.gear = g === 0 ? this.gear + 2 * d : g; this.gear = clamp(this.gear, -1, 5); this.shiftT = 0.16; }
  }

  step(c: Controls) {
    const dt = DT, w = this.world;
    this.prevPos.copy(this.pos); this.prevQuat.copy(this.quat);
    this.axes();
    const v = this.speed, av = Math.abs(v);
    this.stopT = c.brake > 0.15 && v > 1 ? 0.3 : Math.max(0, this.stopT - dt);

    // ---- steering: full lock when slow, just past peak grip when fast
    const grip = Math.atan((WB * 1.15 * G) / Math.max(av * av, 1)) + 0.13;
    let steerIn = c.steer;
    this.onLoop = false;
    const guide = this.wheels.find((q) => q.contact && q.hit.frame)?.hit.frame ?? null;
    if (guide) this.inPipe = guide.kind === 'pipe';
    if (guide && guide.kind === 'loop') {
      this.onLoop = true;
      if (this.assist && v > 5) {
        // Lane keeping only: helps aim, never adds speed or adhesion.
        const way = this.fwd.dot(guide.t) < 0 ? -1 : 1; // the road's right is the car's left when it is driven the other way
        const off = tA.subVectors(this.pos, guide.p).dot(guide.r) * way, yaw = this.fwd.dot(guide.r) * way;
        steerIn = clamp(steerIn * 0.45 - yaw * 5 - off * 0.35, -1, 1);
      }
    }
    const target = steerIn * Math.min(0.6, grip);
    this.steer += (target - this.steer) * damp(14, dt);

    // ---- drivetrain
    const rev = this.gear < 0;
    let gas = rev && !this.manual ? c.brake : c.throttle, brk = rev && !this.manual ? c.throttle : c.brake;
    if (!this.manual) {
      if (!rev && c.brake > 0.1 && v < 0.6 && this.grounded) this.gear = -1;
      else if (rev && c.throttle > 0.1 && v > -0.6) this.gear = 1;
    }
    const ratio = (this.gear < 0 ? 3.2 : GEARS[this.gear - 1]) * FINAL;
    const wheelRpm = (av / WHEEL_R) * ratio * 9.549;
    const clutch = clamp(1 - wheelRpm / 2600, 0, 1);
    const spinSlip = Math.max(this.wheels[2].slip, this.wheels[3].slip) * gas * 1400;
    const goal = Math.max(900, wheelRpm + clutch * gas * 2400 + spinSlip * (this.gear === 1 ? 1 : 0.3), this.grounded ? 0 : gas * 6200);
    this.rpm += (Math.min(goal, REDLINE + 200) - this.rpm) * damp(this.shiftT > 0 ? 9 : 22, dt);
    this.shiftT = Math.max(0, this.shiftT - dt);
    if (!this.manual && this.gear > 0 && this.shiftT === 0) {
      if (this.gear < 5 && v > this.gearTop(this.gear) * 0.93 && this.grounded) { this.gear++; this.shiftT = 0.14; }
      else if (this.gear > 1 && v < this.gearTop(this.gear - 1) * (gas > 0.5 ? 0.72 : 0.5)) { this.gear--; this.shiftT = 0.1; }
    }
    const x = wheelRpm / 1000;
    let torque = wheelRpm > REDLINE ? 0 : 385 * this.tune.power * clamp(0.72 + 0.115 * x - 0.0125 * x * x, 0, 1);
    torque *= this.shiftT > 0 ? 0 : gas;
    const engBrake = gas < 0.05 && this.gear !== 0 ? 0.35 * Math.min(1, av / 5) * (6 - Math.abs(this.gear)) * 160 : 0;
    const drive = (torque * ratio * 0.88) / WHEEL_R * (rev ? -1 : 1);

    // ---- forces
    F.set(0, -G * MASS, 0); T.set(0, 0, 0);
    const sp = this.vel.length();
    F.addScaledVector(this.vel, -0.78 * sp * (1 - 0.9 * this.draft));
    this.grounded = 0; this.load = 0;
    for (let i = 0; i < 4; i++) {
      const W = this.wheels[i], front = i < 2;
      r0.copy(W.local).applyQuaternion(this.quat);
      o.addVectors(this.pos, r0); dn.copy(this.up).negate();
      W.contact = w.raycast(o, dn, RAY, W.hit) && W.hit.n.dot(this.up) > 0.35 && W.hit.surf !== SURF.wall;
      if (!W.contact) { W.comp = 0; W.load = 0; W.slip *= 0.98; W.spin += (v / WHEEL_R) * dt; continue; }
      this.grounded++;
      const n = W.hit.n;
      W.comp = RAY - W.hit.t;
      r1.copy(r0).addScaledVector(dn, W.hit.t);
      pv.crossVectors(this.ang, r1).add(this.vel);
      const vn = pv.dot(n);
      if (-vn > 9 * this.firm) this.impact = Math.max(this.impact, (-vn - 9 * this.firm) * 2 + 4);
      let N = K * W.comp - DAMP * vn;
      if (W.comp > BUMP_AT) N += K_BUMP * (W.comp - BUMP_AT);
      N = clamp(N, 0, 60000);
      W.load = N; this.load += N;
      // tyre axes in the contact plane
      const st = front ? this.steer : 0;
      tf.copy(this.fwd).multiplyScalar(Math.cos(st)).addScaledVector(this.right, Math.sin(st));
      tf.addScaledVector(n, -tf.dot(n)).normalize(); ts.crossVectors(tf, n);
      const vl = pv.dot(tf), vs = pv.dot(ts);
      const soft = W.hit.surf === SURF.soft, bite = this.tune.soft ?? 1;
      const mu = (soft ? (this.assist ? 0.8 : 0.72) * bite : this.assist ? 1.28 : 1.18) * this.tune.grip * (front ? 1 : 1.07 * this.tune.tail), lim = mu * N;
      const stop = (0.35 * MASS * 0.25) / dt; // never reverse a wheel's motion within one step
      let fx = drive * (front ? 0.2 : 0.3);
      let brake = brk * MASS * G * (front ? 0.36 : 0.23) + engBrake + (soft ? 0.05 / (bite * bite) : 0.012) * N;
      const locked = c.hand && !front;
      if (locked) brake = lim;
      fx -= Math.sign(vl) * Math.min(brake, stop * Math.abs(vl));
      let side = lim;
      W.slip = 0;
      if (locked) { fx = clamp(fx, -lim * 0.75, lim * 0.75); side = lim * 0.45; W.slip = clamp(av / 8, 0, 1); }
      else if (Math.abs(fx) > lim * (this.assist ? 0.88 : 1)) {
        W.slip = this.assist ? 0.15 : clamp(Math.abs(fx) / (lim + 1) - 0.8, 0, 1);
        fx = Math.sign(fx) * lim * (this.assist ? 0.88 : 0.86);
        side = Math.sqrt(Math.max(0, lim * lim - fx * fx)) * (this.assist ? 1 : 0.75);
      } else side = Math.sqrt(lim * lim - fx * fx);
      const alpha = Math.atan2(vs, Math.abs(vl) + 1.2);
      let fy = -side * Math.sin(1.5 * Math.atan(12 * alpha));
      fy = clamp(fy, -stop * Math.abs(vs), stop * Math.abs(vs));
      if (Math.hypot(vl, vs) > 4) W.slip = Math.max(W.slip, clamp((Math.abs(alpha) - 0.11) * 5, 0, 1));
      f.copy(n).multiplyScalar(N).addScaledVector(tf, fx).addScaledVector(ts, fy);
      F.add(f);
      // Raise the grip force's line of action a little: less body roll, no surprise rollovers.
      f.copy(n).multiplyScalar(N); T.add(tA.crossVectors(r1, f));
      f.copy(tf).multiplyScalar(fx).addScaledVector(ts, fy);
      r1.addScaledVector(this.up, 0.27); T.add(tA.crossVectors(r1, f));
      W.spin += ((locked ? 0 : vl) / WHEEL_R + W.slip * gas * 20) * dt;
    }

    if (this.grounded === 0) {
      this.airTime += dt;
      const over = clamp((this.rampV - this.noseFrom) / 6, 0, 1.1); A.set(0, 0, 0);
      if (this.assist && sp > 6) {
        // Weather-vane the nose along the flight path and keep the wheels down.
        const d = tB.copy(this.vel).normalize();
        A.addScaledVector(tA.crossVectors(this.fwd, d), 5200);
        if (this.inPipe && w.pipe?.landing(this.pos, this.vel, tC)) A.addScaledVector(tA.crossVectors(this.up, tC), 5200).addScaledVector(this.ang, 1300);
        else if (this.up.y > 0.3) A.addScaledVector(tA.crossVectors(this.up, tB.set(0, 1, 0)), 2600);
        A.addScaledVector(this.ang, -2600);
      }
      if (over > 0) {
        // Too fast off the drawbridge: nothing holds the nose up any more, whatever the assist says.
        A.addScaledVector(this.right, -A.dot(this.right) + (-0.78 * over - this.ang.dot(this.right)) * 7000);
      }
      // In the pipe the driving aid knows the wall; everywhere else thrusters, where there are any, take over from all of this.
      if (this.broken) this.jets.off(dt); if (!this.tune.jets || this.broken || (this.inPipe && w.pipe?.landing(this.pos, this.vel, tC)) || !this.jets.step(w, this, this.rampV > this.noseFrom, dt)) T.add(A); else T.set(0, 0, 0);
    } else {
      this.jets.off(dt);
      this.airTime = 0; this.rampV = this.wheels.some((q) => q.contact && q.hit.frame?.kind === 'ramp') ? v : 0;
      F.addScaledVector(this.up, -0.45 * v * v); // downforce
      if (this.assist && this.grounded >= 3 && av > 6) {
        const want = clamp((v * Math.tan(this.steer)) / WB, -(13 / av), 13 / av);
        const yaw = -this.ang.dot(this.up); // right turn is positive
        T.addScaledVector(this.up, (yaw - want) * 5200 * (c.hand ? 0.15 : 1));
      }
      T.addScaledVector(this.ang, -260);
    }

    this.vel.addScaledVector(F, dt / MASS);
    this.ang.add(this.invI(T).multiplyScalar(dt));
    this.ang.clampLength(0, 14);
    this.collide();
    this.pos.addScaledVector(this.vel, dt);
    const a = this.ang;
    tQ.set(a.x * dt * 0.5, a.y * dt * 0.5, a.z * dt * 0.5, 0).multiply(this.quat);
    this.quat.set(this.quat.x + tQ.x, this.quat.y + tQ.y, this.quat.z + tQ.z, this.quat.w + tQ.w).normalize();

    if (inWater(this.pos)) this.wet = true;
    this.touch = Math.max(0, this.touch - dt);
    // On its roof or side: at rest, or sliding along on bodywork.
    this.stuckT = this.up.y < 0.35 && this.grounded < 2 && (sp < 4 || this.touch > 0) ? this.stuckT + dt : Math.max(0, this.stuckT - dt);
  }

  private collide() {
    for (let i = 0; i < BODY.length; i++) {
      const b = BODY[i];
      r0.copy(b).applyQuaternion(this.quat);
      const len = r0.length();
      dn.copy(r0).multiplyScalar(1 / len);
      if (!this.world.raycast(this.pos, dn, len, bh)) continue;
      const n = bh.n, pen = (len - bh.t) * Math.max(0.1, -dn.dot(n));
      const dive = (i < 2 || i === 4 || i === 5) && this.fwd.dot(n) < -0.45 && this.rampV > this.noseFrom;
      if (dive) this.nose = true;
      this.contact(r0, n, pen, 0.12, bh.surf === SURF.wall ? 1 : (dive ? 1.3 : 0.75) / this.firm);
    }
    this.world.nearObstacles(this.pos.x, this.pos.z, (ob) => {
      if (ob.off || this.pos.y - this.world.height(ob.x, ob.z) > ob.h) return;
      // closest point of the car's footprint to the trunk
      const dx = ob.x - this.pos.x, dz = ob.z - this.pos.z;
      if (dx * dx + dz * dz > 25) return;
      const lx = clamp(dx * this.fwd.x + dz * this.fwd.z, -2.1, 2.1), lz = clamp(dx * this.right.x + dz * this.right.z, -0.9, 0.9);
      r0.copy(this.fwd).multiplyScalar(lx).addScaledVector(this.right, lz);
      const nx = this.pos.x + r0.x - ob.x, nz = this.pos.z + r0.z - ob.z, d = Math.hypot(nx, nz);
      if (d > ob.r) return;
      if (d > 0.01) cn.set(nx / d, 0, nz / d); else cn.set(-dx, 0, -dz).normalize();
      this.contact(r0, cn, ob.r - d, 0.1, 1);
    });
  }

  contact(r: Vector3, n: Vector3, pen: number, rest: number, severity: number) {
    pv.crossVectors(this.ang, r).add(this.vel);
    const vn = pv.dot(n);
    this.pos.addScaledVector(n, Math.min(pen, 0.3) * 0.25);
    this.touch = 0.3;
    if (vn >= 0) return;
    this.impact = Math.max(this.impact, -vn * severity);
    const jn = (-(1 + rest) * vn) / this.effMass(r, n);
    ft.copy(pv).addScaledVector(n, -vn);
    const vt = ft.length();
    f.copy(n).multiplyScalar(jn);
    if (vt > 0.01) { ft.multiplyScalar(1 / vt); f.addScaledVector(ft, -Math.min(0.3 * jn, vt / this.effMass(r, ft))); }
    this.impulse(f, r);
  }
  private effMass(r: Vector3, n: Vector3) {
    tB.crossVectors(r, n); tC.copy(tB);
    return 1 / MASS + this.invI(tC).dot(tB);
  }
  /** Interpolated pose for rendering between physics steps. */
  pose(alpha: number, p: Vector3, q: Quaternion) {
    p.lerpVectors(this.prevPos, this.pos, alpha); q.slerpQuaternions(this.prevQuat, this.quat, alpha);
  }
  lateralLoad() { return lerp(0, 1, clamp(this.load / (MASS * G * 3), 0, 1)); }
}

export function basis(q: Quaternion, f: Vector3, u: Vector3, r: Vector3) {
  // rotation matrix columns = f, u, r
  const m00 = f.x, m10 = f.y, m20 = f.z, m01 = u.x, m11 = u.y, m21 = u.z, m02 = r.x, m12 = r.y, m22 = r.z;
  const tr = m00 + m11 + m22;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); q.set((m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s); }
  else if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); q.set(0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s); }
  else if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); q.set((m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s); }
  else { const s = 2 * Math.sqrt(1 + m22 - m00 - m11); q.set((m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s); }
  return q.normalize();
}
const A = new Vector3(), F = new Vector3(), T = new Vector3(), f = new Vector3(), r0 = new Vector3(), r1 = new Vector3(), o = new Vector3(),
  dn = new Vector3(), pv = new Vector3(), tf = new Vector3(), ts = new Vector3(), tA = new Vector3(), tB = new Vector3(),
  tC = new Vector3(), ft = new Vector3(), cn = new Vector3(), tQ = new Quaternion(), bh = newHit();

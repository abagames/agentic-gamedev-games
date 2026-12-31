/** BOWL OVER, an extra: racks of giant pins on the grass by the fairground, knocked over with the car. How pins fall and knock each other, the racks, the clock. DOM-free. */
import { Quaternion, Vector3 } from 'three';
import type { Prop } from './game.ts';
import { clamp } from './math.ts';
import { MASS, type Vehicle } from './vehicle.ts';

/** Metres and kilograms. `tall` and `r`: a pin standing. `lift`: share of a blow that sends a pin up; one that flies passes over its neighbours. */
export const PIN = { tall: 2.5, r: 0.42, mass: 95, bounce: 0.35, clash: 0.7, drag: 6.5, lift: 0.011, tip: 1.1 };
/** `at once`: seconds from the first pin of a rack to the last for the whole to count double. */
export const BOWL = { time: 75, once: 2.5, medals: [36, 52, 66] as const, start: { x: 291, z: 512, way: Math.PI } };
export interface Rack { name: string; pins: [number, number][] }
const turned = (x: number, z: number, way: number, P: [number, number][]): [number, number][] => P.map(([a, b]) => [x + Math.cos(way) * a - Math.sin(way) * b, z + Math.sin(way) * a + Math.cos(way) * b]);
/** Rows of 1, 2, 3... behind the first pin. */
const triangle = (rows: number, gap: number): [number, number][] => Array.from({ length: rows }, (_, i) => Array.from({ length: i + 1 }, (_, k): [number, number] => [i * gap * 0.87, (k - i / 2) * gap])).flat();
/** Heaps this wide do not go down to a car driven straight at them, but do to one that arrives sideways. No two racks ask for the same way in: a heap, a line to be driven along, two heaps a car's length apart, a bow to be driven round, and a wider heap. */
export const RACKS: Rack[] = [
  { name: 'TEN PINS', pins: turned(232, 512, Math.PI, triangle(4, 2.6)) },
  { name: 'THE LINE', pins: turned(166, 462, -Math.PI / 2 - 0.35, Array.from({ length: 7 }, (_, i): [number, number] => [i * 2.6, 0])) },
  { name: 'THE SPLIT', pins: turned(206, 408, 0, [-1, 1].flatMap((s) => [[0, s * 2.1], [1.7, s * 1.9], [1.7, s * 3.6]] as [number, number][])) },
  { name: 'THE BOW', pins: Array.from({ length: 7 }, (_, i): [number, number] => { const a = -Math.PI / 2 + 0.25 + i * 0.19; return [258 + Math.cos(a) * 17, 424 + Math.sin(a) * 17]; }) },
  { name: 'LAST TEN', pins: turned(236, 468, Math.PI, triangle(4, 2.8)) },
];
/** The grass that is kept clear for it. */
export const GREEN = { x0: 138, x1: 302, z0: 386, z1: 530 };

export interface Pin { prop: Prop; rack: number; x: number; z: number; /** Height of its foot above the ground. */ y: number; vx: number; vz: number; vy: number; /** Lean, and the way it falls. */ lean: number; spin: number; way: number; down: boolean; still: boolean }
export type BowlEvent = 'light' | 'go' | 'finish' | { rack: number; pins: number; strike: boolean };
const j = new Vector3(), at = new Vector3(), axis = new Vector3(), q = new Quaternion();

export class Bowl {
  readonly name = 'bowl' as const; phase: 'grid' | 'run' | 'done' = 'grid'; t = -3; pins: Pin[]; /** A new best; the first medal, which wins the hot rod. */ record = false; first = false;
  /** When the first pin of each rack fell; whether it went at once; whether it is all down. */
  since: (number | null)[] = RACKS.map(() => null); strikes = RACKS.map(() => false); clear = RACKS.map(() => false);
  private ground: (x: number, z: number) => number; /** Pins struck since last asked. */ struck: Vector3[] = [];
  constructor(props: Prop[], ground: (x: number, z: number) => number) {
    this.ground = ground; let i = 0;
    this.pins = RACKS.flatMap((r, rack) => r.pins.map(([x, z]): Pin => ({ prop: props[i++], rack, x, z, y: 0, vx: 0, vz: 0, vy: 0, lean: 0, spin: 0, way: 0, down: false, still: true })));
    for (const p of this.pins) this.pose(p);
  }
  get left() { return Math.max(0, BOWL.time - Math.max(0, this.t)); }
  get down() { return this.pins.filter((p) => p.down).length; }
  /** Pins down, and those of a rack that went at once over again. */
  get score() { return this.pins.reduce((n, p) => n + (p.down ? (this.strikes[p.rack] ? 2 : 1) : 0), 0); }
  static get most() { return RACKS.reduce((n, r) => n + r.pins.length * 2, 0); }
  get medal() { return BOWL.medals.filter((m) => this.score >= m).length; }
  /** Off the grass until the next time. */
  put(away: boolean) { if (away) for (const p of this.pins) p.prop.pos.copy(p.prop.home); }

  /** One step of the car: what it hits, and what those hit. */
  step(car: Vehicle, dt: number) {
    const P = this.pins; if (this.phase === 'grid') return;
    for (const p of P) {
      if (!p.still) this.move(p, dt);
      const dx = p.x - car.pos.x, dz = p.z - car.pos.z; if (dx * dx + dz * dz > 12 || p.y > 1.5 || car.pos.y - 0.6 > this.ground(p.x, p.z) + PIN.tall) continue;
      // nearest point of the car's outline to the pin
      const m = Math.hypot(car.fwd.x, car.fwd.z) || 1, fx = car.fwd.x / m, fz = car.fwd.z / m, a = dx * fx + dz * fz, b = -dx * fz + dz * fx, ca = clamp(a, -2.1, 2.1), cb = clamp(b, -0.9, 0.9); let na = a - ca, nb = b - cb, d = Math.hypot(na, nb); const reach = this.reach(p); if (d > reach) continue;
      if (d < 1e-4) { if (2.1 - Math.abs(a) < 0.9 - Math.abs(b)) { na = Math.sign(a) || 1; nb = 0; } else { na = 0; nb = Math.sign(b) || 1; } d = 0; } else { na /= d; nb /= d; }
      const nx = na * fx - nb * fz, nz = na * fz + nb * fx; at.set(ca * fx - cb * fz, 0, ca * fz + cb * fx); p.x += nx * (reach - d); p.z += nz * (reach - d);
      const vx = car.vel.x - car.ang.y * -at.z, vz = car.vel.z - car.ang.y * at.x, vn = (vx - p.vx) * nx + (vz - p.vz) * nz; if (vn <= 0) continue;
      const arm = at.x * nz - at.z * nx, imp = ((1 + PIN.bounce) * vn) / (1 / PIN.mass + (1 / MASS + (arm * arm) / 2150) / car.heavy); car.impulse(j.set(-nx * imp, 0, -nz * imp).multiplyScalar(1 / car.heavy), at); if (vn > 1.5 && !p.down) this.struck.push(new Vector3(p.x, this.ground(p.x, p.z) + 1.2, p.z));
      this.shove(p, (nx * imp) / PIN.mass, (nz * imp) / PIN.mass, vn);
    }
    for (let i = 0; i < P.length; i++) for (let k = 0; k < i; k++) {
      const a = P[i], b = P[k]; if (a.still && b.still) continue; const dx = b.x - a.x, dz = b.z - a.z, reach = this.reach(a) + this.reach(b), d2 = dx * dx + dz * dz; if (d2 > reach * reach || Math.abs(a.y - b.y) > 1.6) continue;
      const d = Math.sqrt(d2) || 0.01, nx = dx / d, nz = dz / d, vn = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (a.down && b.down && vn < 1) continue; // those lying about may overlap
      const o = (reach - d) / 2; if (!a.down || !b.down) { a.x -= nx * o; a.z -= nz * o; b.x += nx * o; b.z += nz * o; } if (vn <= 0) continue; const h = (vn * (1 + PIN.clash)) / 2; if (vn > 3 && !(a.down && b.down)) this.struck.push(new Vector3((a.x + b.x) / 2, this.ground(a.x, a.z) + 1.2, (a.z + b.z) / 2)); this.shove(a, -nx * h, -nz * h, 0); this.shove(b, nx * h, nz * h, vn * 0.5);
    }
  }
  /** A pin on its side takes up more room than one standing. */
  private reach(p: Pin) { return PIN.r + 0.3 * Math.abs(Math.sin(p.lean)); }
  private shove(p: Pin, vx: number, vz: number, blow: number) {
    p.vx += vx; p.vz += vz; p.still = false; const v = Math.hypot(p.vx, p.vz); if (blow) p.vy = Math.max(p.vy, blow * blow * PIN.lift);
    if (!p.down && v > PIN.tip) { p.down = true; p.way = Math.atan2(p.vz, p.vx); p.spin = 3 + v * 0.45; const r = p.rack; this.since[r] ??= this.t; }
  }
  private move(p: Pin, dt: number) {
    const air = p.y > 0 || p.vy > 0; if (air) { p.vy -= 14 * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = p.vy < -4 ? -p.vy * 0.25 : 0; } } else { const v = Math.hypot(p.vx, p.vz), k = Math.max(0, 1 - (PIN.drag * dt) / Math.max(v, 1e-6)); p.vx *= k; p.vz *= k; }
    p.x += p.vx * dt; p.z += p.vz * dt; const flat = Math.PI / 2;
    if (p.down) { p.lean += p.spin * dt; if (!air) { const n = Math.max(0, Math.round(p.lean / Math.PI - 0.5)), rest = flat + n * Math.PI; if (p.lean >= rest - 0.05) { p.lean += (rest - p.lean) * Math.min(1, 14 * dt); p.spin = 0; } else p.spin = Math.max(p.spin, 4); } }
    if (!air && Math.hypot(p.vx, p.vz) < 0.05 && p.vy === 0 && (!p.down || p.spin === 0)) { p.vx = p.vz = 0; p.still = true; if (p.down) p.lean = flat + Math.round(p.lean / Math.PI - 0.5) * Math.PI; }
    this.pose(p);
  }
  /** Where it is drawn: it turns about its middle, which sinks to the ground as it falls. */
  private pose(p: Pin) {
    const up = Math.abs(Math.cos(p.lean)), h = (PIN.tall / 2) * up + PIN.r * Math.abs(Math.sin(p.lean)); p.prop.pos.set(p.x, this.ground(p.x, p.z) + p.y + h, p.z);
    p.prop.quat.copy(q.setFromAxisAngle(axis.set(Math.sin(p.way), 0, -Math.cos(p.way)), p.lean));
  }
  update(dt: number): BowlEvent[] {
    const ev: BowlEvent[] = [], was = this.t; if (this.phase === 'done') return ev; this.t += dt;
    if (this.phase === 'grid') { if (this.t < 0) { if (Math.ceil(-was) !== Math.ceil(-this.t)) ev.push('light'); return ev; } this.phase = 'run'; this.t = 0; ev.push('go'); }
    RACKS.forEach((r, i) => { if (this.clear[i] || !this.pins.every((p) => p.rack !== i || p.down)) return; this.clear[i] = true; this.strikes[i] = this.t - this.since[i]! <= BOWL.once + dt; ev.push({ rack: i, pins: r.pins.length, strike: this.strikes[i] }); });
    if (this.left <= 0 || this.clear.every(Boolean)) { this.phase = 'done'; ev.push('finish'); }
    return ev;
  }
}

/** ROUND UP, an extra: cows driven into a pen with the car. How the herd moves, the pen, the clock. DOM-free. */
import { clamp, damp, rng } from './math.ts';
import type { Cow } from './game.ts';
import { PASTURE } from './statics.ts';
import type { Vehicle } from './vehicle.ts';

/** The pen stands at the west end of the pasture; its opening faces the cows. */
export const PEN = { x0: -616, x1: -594, z0: 114, z1: 138, /** Opening in the east side. */ gate: [119, 133] as const };
/** Two groups graze apart: fetch the far one first and sweep up the rest, or go twice. */
const NEAR = [-540, 146], FAR = [-486, 106];
export const HERD = { cows: 8, near: 5, time: 75, medals: [4, 6, 8] as const, start: { x: -582, z: 104 } };
/** Walking away from the car, and running wild. m/s */
const WALK = 5, RUN = 8.5;
export interface Beast { cow: Cow; v: number; /** Seconds of panic left, and the way it bolted. */ wild: number; way: number; /** Seconds it goes on walking once pushed. */ go: number; in: boolean }
export type HerdEvent = 'light' | 'go' | 'in' | 'scatter' | 'finish';

const wrap = (a: number) => a - Math.round(a / 6.2832) * 6.2832;
export class Herd {
  readonly name = 'herd' as const; phase: 'grid' | 'run' | 'done' = 'grid'; t = -3; beasts: Beast[]; /** A new best; the first medal, which wins the pickup. */ record = false; first = false; /** Panics so far. */ scatters = 0;
  private rand: () => number; private was: { cow: Cow; at: Partial<Cow> }[];
  constructor(cows: Cow[], seed = 1) {
    this.rand = rng(seed * 977 + 5); this.was = cows.map((cow) => ({ cow, at: { ...cow } }));
    const own = cows.slice(0, HERD.cows); for (const c of cows.slice(HERD.cows)) { c.x = PASTURE.x1 + 30 + this.rand() * 30; c.z = PASTURE.z0 + 20 + this.rand() * 40; c.home = [c.x, c.z, 8]; c.state = 'graze'; }
    this.beasts = own.map((cow, i) => { const [x, z] = i < HERD.near ? NEAR : FAR; cow.x = x + (this.rand() - 0.5) * 18; cow.z = z + (this.rand() - 0.5) * 16; cow.heading = this.rand() * 6.28; cow.state = 'graze'; cow.t = 9; return { cow, v: 0, wild: 0, way: 0, go: 0, in: false }; });
  }
  get left() { return Math.max(0, HERD.time - Math.max(0, this.t)); }
  get count() { return this.beasts.filter((b) => b.in).length; }
  get medal() { return HERD.medals.filter((m) => this.count >= m).length; }
  has(c: Cow) { return this.beasts.find((b) => b.cow === c); }
  /** The cows go back to where they grazed. */
  restore() { for (const { cow, at } of this.was) Object.assign(cow, at); }

  update(dt: number): HerdEvent[] {
    const ev: HerdEvent[] = this.news.splice(0), was = this.t; if (this.phase === 'done') return ev; this.t += dt;
    if (this.phase === 'grid') { if (this.t < 0) { if (Math.ceil(-was) !== Math.ceil(-this.t)) ev.push('light'); return ev; } this.phase = 'run'; this.t = 0; ev.push('go'); }
    for (const b of this.beasts) if (!b.in && b.cow.state !== 'air' && b.cow.x < PEN.x1 - 1.5 && b.cow.x > PEN.x0 && b.cow.z > PEN.z0 && b.cow.z < PEN.z1) { b.in = true; b.wild = 0; ev.push('in'); }
    if (this.left <= 0 || this.count === HERD.cows) { this.phase = 'done'; ev.push('finish'); }
    return ev;
  }
  private news: HerdEvent[] = [];
  private scare(b: Beast, dx: number, dz: number) { if (b.wild <= 0) { this.scatters++; if (!this.news.includes('scatter')) this.news.push('scatter'); } b.wild = 1.6 + this.rand() * 0.8; b.way = Math.atan2(dz, dx) + (this.rand() - 0.5) * 2.4; }
  /** The horn moves cows far ahead and frightens those close by. */
  horn(car: Vehicle) {
    for (const b of this.beasts) { const dx = b.cow.x - car.pos.x, dz = b.cow.z - car.pos.z, d = Math.hypot(dx, dz); if (b.in || d > 38) continue; if (d < 13) this.scare(b, dx, dz); else if ((dx * car.fwd.x + dz * car.fwd.z) / d > 0.6) { b.go = 2.2; b.way = Math.atan2(dz, dx); } }
  }
  /** One cow for one frame. Landing after a knock is a fright too. */
  move(b: Beast, car: Vehicle, dt: number) {
    const c = b.cow; if (c.state === 'air') { b.wild = 0.01; return; }
    if (b.in) { const cx = (PEN.x0 + PEN.x1) / 2 - 3, cz = (PEN.z0 + PEN.z1) / 2; const far = Math.hypot(cx - c.x, cz - c.z) > 6.5; this.walk(b, far ? Math.atan2(cz - c.z, cx - c.x) : c.heading, far ? 1.6 : 0, dt); return; }
    const dx = c.x - car.pos.x, dz = c.z - car.pos.z, d = Math.hypot(dx, dz), sp = car.vel.length(), close = (car.vel.x * dx + car.vel.z * dz) / Math.max(1, d);
    if (this.phase !== 'grid' && sp > 1.2 && (d < 5 || (d < 6 + close * 0.8 && close > 8.5))) this.scare(b, dx, dz);
    if (b.wild > 0) { b.wild -= dt; if (b.wild <= 0) b.go = 0.4; this.walk(b, b.way, RUN, dt); return; }
    // Pushed from behind it walks straight away from the car; the ones beside it are carried along.
    const reach = clamp(10 + sp * 0.8, 10, 19), fear = sp > 0.8 && d < reach ? 1 - d / reach : 0; let hx = 0, hz = 0, push = 0;
    if (fear > 0) { hx = dx / d; hz = dz / d; push = 0.55 + fear; b.go = 1.2; b.way = Math.atan2(dz, dx); } else if (b.go > 0) { b.go -= dt; hx = Math.cos(b.way); hz = Math.sin(b.way); push = 0.5; }
    let mx = 0, mz = 0, n = 0, ax = 0, az = 0, moving = 0;
    for (const o of this.beasts) { if (o === b || o.in || o.wild > 0 || o.cow.state === 'air') continue; const ox = o.cow.x - c.x, oz = o.cow.z - c.z, e = Math.hypot(ox, oz); if (e > 20) continue; if (e < 3.2) { hx -= (ox / Math.max(0.5, e)) * 0.9; hz -= (oz / Math.max(0.5, e)) * 0.9; } n++; mx += ox; mz += oz; if (o.v > 1.5) { moving++; ax += Math.cos(o.cow.heading); az += Math.sin(o.cow.heading); } }
    if (n && (push > 0 || moving)) { const m = Math.hypot(mx, mz) || 1, k = Math.min(1, m / n / 8) * 0.55; hx += (mx / m) * k; hz += (mz / m) * k; }
    if (moving) { const m = Math.hypot(ax, az) || 1; hx += (ax / m) * 0.45; hz += (az / m) * 0.45; if (!push && moving >= 1) push = 0.45; }
    // An open gate close ahead draws them in.
    const gz = (PEN.gate[0] + PEN.gate[1]) / 2, gx = PEN.x1 - 4 - c.x; if (push > 0 && gx < 0 && gx > -22 && Math.abs(c.z - gz) < 13) { const m = Math.hypot(gx, gz - c.z); hx += (gx / m) * 0.7; hz += ((gz - c.z) / m) * 0.7; }
    this.walk(b, push > 0 ? Math.atan2(hz, hx) : c.heading, WALK * Math.min(1, push), dt);
  }
  private walk(b: Beast, way: number, v: number, dt: number) {
    const c = b.cow; b.v += (v - b.v) * damp(v > b.v ? 4 : 2, dt); if (b.v < 0.15) b.v = v ? b.v : 0; c.heading += wrap(way - c.heading) * damp(b.wild > 0 ? 8 : 4.5, dt);
    c.state = b.v > 4.4 ? 'flee' : b.v > 0.3 ? 'walk' : 'graze'; let x = c.x + Math.cos(c.heading) * b.v * dt, z = c.z + Math.sin(c.heading) * b.v * dt;
    x = clamp(x, PASTURE.x0 + 1.5, PASTURE.x1 - 1.5); z = clamp(z, PASTURE.z0 + 1.5, PASTURE.z1 - 1.5); // along the fences, never through them
    const P = PEN, inside = (q: number, r: number) => q > P.x0 && q < P.x1 && r > P.z0 && r < P.z1;
    if (inside(c.x, c.z)) { x = clamp(x, P.x0 + 1, P.x1 - 1); z = clamp(z, P.z0 + 1, P.z1 - 1); } else if (inside(x, z) && !(c.x >= P.x1 && z > P.gate[0] && z < P.gate[1])) { if (c.x >= P.x1 || c.x <= P.x0) x = c.x; else z = c.z; }
    c.x = x; c.z = z;
  }
}
/** Fence posts of the pen: x, z. */
export const penPosts = (): [number, number][] => { const P = PEN, out: [number, number][] = [], run = (x0: number, z0: number, x1: number, z1: number) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 2)); for (let i = 0; i <= n; i++) out.push([x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n]); }; run(P.x0, P.z0, P.x1, P.z0); run(P.x0, P.z1, P.x1, P.z1); run(P.x0, P.z0 + 2, P.x0, P.z1 - 2); run(P.x1, P.z0 + 2, P.x1, P.gate[0]); run(P.x1, P.gate[1], P.x1, P.z1 - 2); return out; };

/** What the driver feels through a gamepad's two motors. DOM-free: `out` is told what to play. The heavy motor has blows and rough ground, the light one tyres, gears and things close by; an even road and the air are still. */
import { clamp } from './math.ts';

export interface Feel { /** Driving, not paused, not a replay. */ active: boolean; speed: number; slip: number; /** Share of the wheels off the road. */ soft: number; air: boolean; /** Thrusters, 0 to 1. */ jets?: number; loop: boolean; gear: number }
interface Kick { strong: number; weak: number; t: number; len: number }
/** Seconds between orders to the pad, and how long each one lasts if no other follows. */
export const EVERY = 0.05, HOLD = 0.12;
/** Below this a motor does not turn at all, so the faintest feeling starts here. */
const FLOOR = 0.12, real = (v: number) => (v < 0.03 ? 0 : FLOOR + (1 - FLOOR) * clamp(v, 0, 1));

export class Rumble {
  on = true; private kicks: Kick[] = []; private wait = 0; private going = false; private t = 0; private gear = 1;
  out: (strong: number, weak: number, ms: number) => void; stop: () => void;
  constructor(out: Rumble['out'], stop: Rumble['stop']) { this.out = out; this.stop = stop; }
  /** A blow that dies away over `len` seconds. */
  kick(strong: number, weak: number, len: number) { if (!this.on) return; this.kicks.push({ strong: clamp(strong, 0, 1), weak: clamp(weak, 0, 1), t: 0, len }); if (this.kicks.length > 12) this.kicks.shift(); this.wait = 0; }
  crash() { this.kick(1, 1, 0.9); }
  bump(force: number) { const f = clamp(force / 12, 0.1, 1); this.kick(f, f * 0.6, 0.12 + f * 0.2); }
  land(force: number) { const f = clamp(0.2 + force * 0.45, 0, 1); this.kick(f, f * 0.4, 0.12 + f * 0.22); }
  prop() { this.kick(0.35, 0.6, 0.14); }
  /** A car missed by a hair, a light of the start. */
  tick(weak = 0.4) { this.kick(0, weak, 0.1); }
  quiet() { this.kicks.length = 0; if (this.going) { this.going = false; this.stop(); } }
  /** The steady part, 0 to 1 for each motor. */
  steady(f: Feel): [number, number] {
    if (!f.active) return [0, 0]; if (f.air) return [0, 0.45 * (f.jets ?? 0)]; const v = clamp(f.speed / 25, 0, 1), rough = 0.6 + 0.25 * Math.sin(this.t * 23) + 0.15 * Math.sin(this.t * 37.7);
    return [Math.max(f.soft * v * rough * 0.5, f.loop ? 0.12 * v : 0), clamp((f.slip - 0.2) / 0.8, 0, 1) * clamp(f.speed / 8, 0, 1) * (1 - f.soft * 0.7) * 0.55];
  }
  update(dt: number, f: Feel, held = false) {
    if (!this.on || held) return this.quiet();
    this.t += dt; if (f.active && f.gear !== this.gear && f.gear > 0 && this.gear > 0) this.kick(0, 0.3, 0.07); this.gear = f.gear;
    let [s, w] = this.steady(f); for (const k of this.kicks) { const e = 1 - k.t / k.len; s = Math.max(s, k.strong * e); w = Math.max(w, k.weak * e); k.t += dt; }
    this.kicks = this.kicks.filter((k) => k.t < k.len); if ((this.wait -= dt) > 0) return; this.wait = EVERY;
    s = real(s); w = real(w); if (s || w) { this.going = true; this.out(s, w, HOLD * 1000); } else if (this.going) { this.going = false; this.stop(); }
  }
}

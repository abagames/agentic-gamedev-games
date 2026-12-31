/** An ordinary car crash as a sampled effect: a heavy blow, bodywork crumpling, a window going, bits dropping. Built once at start-up. */
import { rng } from './math.ts';

export const CRASH_LEN = 2;
export function crashSample(rate: number, seed: number): Float32Array {
  const R = rng(seed), N = Math.floor(rate * CRASH_LEN), hit = new Float32Array(N), out = new Float32Array(N);
  /** Short burst of noise around a centre frequency: one fold, scrape or knock. */
  const burst = (to: Float32Array, at: number, f: number, q: number, amp: number, decay: number) => {
    const a = Math.floor(at * rate), n = Math.min(N - a, Math.floor(decay * 7 * rate)), w = (2 * Math.PI * Math.min(f, rate * 0.42)) / rate, al = Math.sin(w) / (2 * q), k = 1 / (1 + al), b1 = -2 * Math.cos(w) * k, b2 = (1 - al) * k, g0 = al * k * Math.sqrt(q * (rate / f) * 0.5);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const x = R() * 2 - 1, y = g0 * (x - x2) - b1 * y1 - b2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; to[a + i] += y * amp * Math.min(1, i / (0.0012 * rate)) * Math.exp(-i / (decay * rate)); }
  };
  const thump = (at: number, f0: number, f1: number, amp: number, decay: number) => { const a = Math.floor(at * rate); let p = 0; for (let i = 0; i < decay * 6 * rate && a + i < N; i++) { const t = i / rate; p += (2 * Math.PI * (f1 + (f0 - f1) * Math.exp(-t / 0.035))) / rate; out[a + i] += Math.sin(p) * amp * Math.min(1, t / 0.002) * Math.exp(-t / decay); } };

  // the blow, and the car settling onto it
  thump(0, 170, 58, 0.62, 0.07); thump(0.13, 120, 50, 0.26, 0.07);
  burst(hit, 0, 420, 0.6, 1.5, 0.05); burst(hit, 0, 1600, 0.6, 1.1, 0.035); burst(hit, 0.002, 3600, 0.7, 0.6, 0.018);
  // steel folding: a crowd of small random crunches, thick at first, then breaking up
  for (let t = 0.012; t < 0.75; t += -Math.log(1 - R()) / (190 * Math.exp(-t / 0.2) + 9)) burst(hit, t, 380 * 2 ** (R() * 3.6), 0.8 + R() * 1.6, (0.3 + 1.2 * R() ** 2) * Math.exp(-t / 0.27), 0.006 + R() * 0.028);
  burst(hit, 0.02, 1500, 0.5, 0.75, 0.13); burst(hit, 0.17, 700, 0.6, 0.6, 0.06);
  // a body shell is a damped box: it colours the crunch but never rings on
  for (let m = 0; m < 16; m++) {
    const f = 130 * 1.2 ** m * (0.94 + R() * 0.12), d = 0.075 * (130 / f) ** 0.3, r = Math.exp(-1 / (d * rate)), c = 2 * r * Math.cos((2 * Math.PI * f) / rate), g = 0.55 * (1 - r) * (f / 130) ** 0.35 * (0.5 + R() * 0.7); let y1 = 0, y2 = 0;
    for (let i = 0; i < N; i++) { const y = hit[i] * g + c * y1 - r * r * y2; y2 = y1; y1 = y; out[i] += y; }
  }
  for (let i = 0; i < N; i++) out[i] += hit[i] * 0.9;
  // one window
  burst(out, 0.045, 5200, 0.6, 0.42, 0.07); burst(out, 0.09, 6500, 0.7, 0.24, 0.14);
  for (let i = 0; i < 34; i++) { const k = R() ** 1.6; burst(out, 0.08 + k * 0.85, 3200 + R() * 5000, 14, 0.2 * (1 - k * 0.75) * (0.3 + R()), 0.006 + R() * 0.012); }
  // loose pieces landing
  for (let i = 0, t = 0.62 + R() * 0.08; i < 5; i++) { const v = 0.36 * 0.72 ** i; burst(out, t, 480 + R() * 500, 2.5, v, 0.022); burst(out, t, 1700 + R() * 1200, 3, v * 0.8, 0.014); t += 0.2 * 0.8 ** i * (0.8 + R() * 0.4); }

  let peak = 0; for (let i = 0; i < N; i++) { out[i] = Math.tanh(out[i] * 1.1); peak = Math.max(peak, Math.abs(out[i])); }
  for (let i = 0; i < N; i++) out[i] = Math.round((out[i] / peak) * Math.min(1, (N - i) / (0.1 * rate)) * 511) / 511; // sample-ROM grain
  return out;
}

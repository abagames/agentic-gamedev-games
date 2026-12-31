// Simulated drivers at BOWL OVER. Usage: node tests/bowl-lab.ts racks [rack] | <seeds> [policy...]
import { Vector3 } from 'three';
import { BOWL, Bowl, RACKS } from '../src/bowl.ts';
import { Game } from '../src/game.ts';
import { rng } from '../src/math.ts';
import { HOLD, TUNE } from './lab-car.ts';

const g = new Game(), up = new Vector3(0, 1, 0), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)); (g as unknown as { record(): void }).record = () => {}; g.car.tune = TUNE; g.traffic.length = 0; g.cows.length = 0; // neither comes near the green
export const middle = (i: number) => { const P = RACKS[i].pins; return [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length]; };
/** One go at one rack: from which way, how fast, how far beside its middle, and with a slide begun this many metres before it. */
export function go(rack: number, way: number, v: number, off: number, slide: number) {
  g.startBowl(); const b = g.bowl!; b.t = -0.001; g.update(1 / 60, { steer: 0, throttle: 0, brake: 0, hand: false }); const [mx, mz] = middle(rack), d = 60, x = mx - Math.cos(way) * d - Math.sin(way) * off, z = mz - Math.sin(way) * d + Math.cos(way) * off; g.car.place(new Vector3(x, g.groundY(x, z) + 0.1, z), new Vector3(Math.cos(way), 0, Math.sin(way)), up, v); b.pins.forEach((p) => { if (p.rack !== rack) p.x += 9999; });
  for (let k = 0; k < 60 * 5; k++) { const a = (g.car.pos.x - mx) * Math.cos(way) + (g.car.pos.z - mz) * Math.sin(way); if (g.mode !== 'drive') break; g.update(1 / 60, slide && a > -slide ? { steer: 1, throttle: 0, brake: 0, hand: true } : { steer: 0, throttle: g.car.speed < v ? 1 : 0, brake: 0, hand: false }); }
  return { n: b.pins.filter((p) => p.rack === rack && p.down).length, strike: b.strikes[rack], v: g.car.vel.length(), crash: g.mode !== 'drive' };
}
if (process.argv[2] === 'racks') {
  const only = process.argv[3], gap = Number(process.env.GAP ?? 0); if (gap) for (const r of [0, 4]) { const [x, z] = RACKS[r].pins[0]; RACKS[r].pins.forEach((p) => { p[0] = x + ((p[0] - x) * gap) / 2.2; p[1] = z + ((p[1] - z) * gap) / 2.2; }); }
  const ways: [number, string, number][] = [[0, 'front', Math.PI], [1, 'along', -Math.PI / 2 - 0.35], [1, 'across', Math.PI - 0.35], [2, 'front', 0], [2, 'side', Math.PI / 2], [3, 'across', Math.PI / 2 - 0.9 + Math.PI], [4, 'front', Math.PI]];
  for (const [r, n, w] of ways) if (!only || r === Number(only)) for (const s of [0, 15, 22, 30]) { console.log(`${RACKS[r].name} ${n} ${s ? `slide ${s}` : 'straight'}`.padEnd(28), [12, 18, 24, 30, 36].map((v) => `${Math.round(v * 3.6)}: ${[-2, -1, 0, 1, 2].map((o) => { const q = go(r, w, v, o, s); return `${q.n}${q.strike ? '*' : ' '}${q.crash ? '!' : ''}`; }).join(' ')}`).join(' | ')); }
}

type Pt = { x: number; z: number; /** Speed wanted here. */ v: number; /** On the run at the rack, past the way there. */ run?: boolean };
const TAU = Math.PI * 2, mod = (a: number) => ((a % TAU) + TAU) % TAU;
/** Shortest way for a car that cannot turn tighter than r: arcs and a straight (Dubins). */
export function route(x: number, z: number, a: number, X: number, Z: number, A: number, r: number, fast: number, slow: number): { pts: Pt[]; len: number } {
  let best = { len: Infinity, t: 0, p: 0, q: 0, w: [1, 1] }; const D = Math.hypot(X - x, Z - z) / r, th = mod(Math.atan2(Z - z, X - x)), al = mod(a - th), be = mod(A - th), sa = Math.sin(al), sb = Math.sin(be), ca = Math.cos(al), cb = Math.cos(be), cab = Math.cos(al - be);
  const put = (t: number, p2: number, q: number, w: number[]) => { if (p2 < 0) return; const p = Math.sqrt(p2), len = t + p + q; if (len < best.len) best = { len, t, p, q, w }; };
  { const p2 = 2 + D * D - 2 * cab + 2 * D * (sa - sb), k = Math.atan2(cb - ca, D + sa - sb); put(mod(-al + k), p2, mod(be - k), [1, 1]); } { const p2 = 2 + D * D - 2 * cab + 2 * D * (sb - sa), k = Math.atan2(ca - cb, D - sa + sb); put(mod(al - k), p2, mod(-be + k), [-1, -1]); }
  { const p2 = -2 + D * D + 2 * cab + 2 * D * (sa + sb), p = Math.sqrt(Math.max(0, p2)), k = Math.atan2(-ca - cb, D + sa + sb) - Math.atan2(-2, p); put(mod(-al + k), p2, mod(-mod(be) + k), [1, -1]); } { const p2 = D * D - 2 + 2 * cab - 2 * D * (sa + sb), p = Math.sqrt(Math.max(0, p2)), k = Math.atan2(ca + cb, D - sa - sb) - Math.atan2(2, p); put(mod(al - k), p2, mod(be - k), [-1, 1]); }
  const pts: Pt[] = []; let h = a; const arc = (n: number, w: number) => { for (let k = 0; k < Math.floor(n * r); k++) { x += Math.cos(h); z += Math.sin(h); h += w / r; pts.push({ x, z, v: slow }); } }; arc(best.t, best.w[0]); for (let k = 0; k < Math.floor(best.p * r); k++) { x += Math.cos(h); z += Math.sin(h); pts.push({ x, z, v: fast }); } arc(best.q, best.w[1]); return { pts, len: best.len * r };
}
/** Slows down early enough for what comes, on grass. */
const paced = (P: Pt[]) => { for (let i = P.length - 2; i >= 0; i--) P[i].v = Math.min(P[i].v, Math.sqrt(P[i + 1].v ** 2 + 2 * 4 * Math.hypot(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z))); return P; };
/** How a rack is taken: from which way, at what speed, how far beside its middle, a slide begun this far before it, how much run-up. */
interface Take { way: number; v: number; off: number; slide: number; run: number }
const S = (way: number, v: number, slide = 0, off = 0, run = 32): Take => ({ way, v, off, slide, run }), LINE = -Math.PI / 2 - 0.35;
/** slides: heaps and the split sideways. back: stays with a rack until it is down. sweep: leftovers once all racks have been met. off, late: error of aim (m) and of the moment to slide (m). lag: seconds behind. slack: share of the speeds. */
interface Policy { slides: boolean; back?: boolean; sweep?: boolean; near?: boolean; off?: number; late?: number; lag?: number; slack?: number }
export const POLICIES: Record<string, Policy> = {
  near: { slides: false, near: true }, nearSlow: { slides: false, near: true, slack: 0.6 }, straight: { slides: false, sweep: true }, slide: { slides: true, sweep: true }, slideOnly: { slides: true }, back: { slides: true, back: true, sweep: true }, straightBack: { slides: false, back: true, sweep: true },
  humanStraight: { slides: false, sweep: true, off: 0.8, lag: 0.2, slack: 0.85 }, humanSlide: { slides: true, sweep: true, off: 0.8, late: 3, lag: 0.2, slack: 0.85 }, humanNear: { slides: false, near: true, off: 0.6, lag: 0.2, slack: 0.85 }, humanBack: { slides: true, back: true, sweep: true, off: 0.8, late: 3, lag: 0.2, slack: 0.85 }, noviceSlide: { slides: true, sweep: true, off: 1.4, late: 5, lag: 0.3, slack: 0.7 },
};
const take = (r: number, slides: boolean): Take => [slides ? S(Math.PI, 21, 23, -1.4, 38) : S(Math.PI, 22, 0, 1), S(LINE, 20, 0, 0, 30), slides ? S(0, 22, 22, -1.6, 34) : S(0, 20, 0, 2.6, 16), S(0, 10, 0), slides ? S(Math.PI, 21, 23, -1, 40) : S(Math.PI, 22, 0, 1)][r];
export function play(name: string, seed: number) {
  const P = POLICIES[name], R = rng(seed * 131 + 7), err = () => (R() + R() + R() - 1.5) * 1.63, slack = P.slack ?? 1; g.startBowl(); const b = g.bowl!, car = g.car; b.t = -0.001; let k = 0, i = 0, late = 0, sliding = false, crash = 0, at = 0, t0 = 0, job = -1, tries = 0; let path: Pt[] = []; const q: { steer: number; throttle: number; brake: number; hand: boolean }[] = [], got: string[] = [];
  const yaw = () => Math.atan2(car.fwd.z, car.fwd.x), begin = (p: Pt[], j: number) => { path = paced(p); at = 0; t0 = b.t; job = j; sliding = false; late = err() * (P.late ?? 0); };
  /** At a whole rack along its own line. */
  const attack = (r: number) => {
    const T = take(r, P.slides), aim = err() * (P.off ?? 0); let run: Pt[]; if (r === 3) run = Array.from({ length: 34 }, (_, n) => { const w = -Math.PI / 2 - 0.35 + n * 0.062, m = 17 + aim * 0.5; return { x: 258 + Math.cos(w) * m, z: 424 + Math.sin(w) * m, v: 10, run: true }; });
    else { const [mx, mz] = middle(r), c = Math.cos(T.way), s = Math.sin(T.way), o = T.off + aim; run = Array.from({ length: T.run + 12 }, (_, n) => ({ x: mx + c * (n - T.run) - s * o, z: mz + s * (n - T.run) + c * o, v: T.v, run: true })); }
    const h = r === 3 ? -0.35 : T.way; begin([...route(car.pos.x, car.pos.z, yaw(), run[0].x, run[0].z, h, 13, 21, 8.6).pts, ...run], r);
  };
  /** Straight over the standing pin that is soonest reached. */
  const chase = (O: typeof b.pins) => { let best: ReturnType<typeof route> | null = null; for (const o of O) for (let n = 0; n < 8; n++) { const h = (n * TAU) / 8, e = 7, w = route(car.pos.x, car.pos.z, yaw(), o.x - Math.cos(h) * e, o.z - Math.sin(h) * e, h, 10, 18, 7.6); if (!best || w.len < best.len) { const a = err() * (P.off ?? 0); best = { len: w.len, pts: [...w.pts, ...Array.from({ length: e + 4 }, (_, m) => ({ x: o.x + Math.cos(h) * (m - e) - Math.sin(h) * a, z: o.z + Math.sin(h) * (m - e) + Math.cos(h) * a, v: 16 }))] }; } } begin(best!.pts, -1); };
  const next = () => { const up = b.pins.filter((o) => !o.down); if (!up.length) return; if (P.near) return chase(up); if (job >= 0 && !got[job]) { got[job] = String(b.pins.filter((o) => o.rack === job && o.down).length); tries = 0; } const L = i ? up.filter((o) => o.rack === i - 1) : []; if (P.back && L.length && tries++ < 4) return chase(L); while (i < 5 && b.clear[i]) { got[i] ??= '-'; i++; } if (i < 5) return attack(i++); if (P.sweep) chase(up); else path = []; };
  next();
  for (; k < 60 * 100 && b.phase !== 'done'; k++) {
    const p = car.pos, v = car.speed, y = yaw(); if (path.length) { let bd = 1e9, bi = at; for (let n = at; n < Math.min(path.length, at + 14); n++) { const d = Math.hypot(path[n].x - p.x, path[n].z - p.z); if (d < bd) { bd = d; bi = n; } } at = bi; if (at >= path.length - 3 || b.t - t0 > 16 || (sliding && car.vel.length() < 2.5) || (bd > 12 && !sliding)) next(); }
    if (!path.length) { g.update(1 / 60, { steer: 0, throttle: 0, brake: 0, hand: true }); continue; }
    const T = job >= 0 ? take(job, P.slides) : null, far = path[Math.min(path.length - 1, at + Math.round(4 + Math.max(0, v) * 0.3))], e = wrap(Math.atan2(far.z - p.z, far.x - p.x) - y), want = path[at].v * slack; if (T?.slide && path[at].run && at - path.findIndex((n) => n.run) > T.run - T.slide * (v / 21) - late && v > 10) sliding = true;
    const c0 = sliding ? { steer: 1, throttle: 0, brake: 0, hand: true } : { steer: Math.max(-1, Math.min(1, (e * 2.2 + car.ang.y * 0.3) * (v < -0.5 ? -1 : 1))), throttle: v > want ? 0 : Math.abs(e) > 0.4 ? 0.6 : 1, brake: v > want + 1.5 ? 0.7 : 0, hand: false };
    if (process.env.TRACE && k % 30 === 0) console.log(b.t.toFixed(1), job, sliding ? 'slide' : path[at].run ? 'run' : '', `${p.x.toFixed(0)},${p.z.toFixed(0)}`, `yaw ${(y * 57.3).toFixed(0)}`, `v ${v.toFixed(0)}/${want.toFixed(0)}`, `on ${path[at].x.toFixed(0)},${path[at].z.toFixed(0)}`, b.down);
    q.push(c0); const c = q.length > (P.lag ?? 0) * 60 ? q.shift()! : q[0]; g.update(1 / 60, c); for (const x of g.events.splice(0)) if (x.type === 'crash') crash++; if (g.mode === 'replay') { g.respawn(); next(); }
  }
  return { score: b.score, down: b.down, strikes: b.strikes.map(Number).join(''), n: b.strikes.filter(Boolean).length, t: b.t, crash, got: got.join('/'), medal: b.medal };
}
if (Number(process.argv[2]) > 0) {
  const N = Number(process.argv[2]), ps = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(POLICIES); if (process.env.TIME) (BOWL as { time: number }).time = Number(process.env.TIME);
  for (const p of ps) { const o = Array.from({ length: N }, (_, s) => play(p, s)), m = (f: (r: (typeof o)[0]) => number) => (o.reduce((s, r) => s + f(r), 0) / N).toFixed(1); console.log(p.padEnd(14), 'score', m((r) => r.score).padStart(5), `(${Math.min(...o.map((r) => r.score))}-${Math.max(...o.map((r) => r.score))})`.padEnd(8), 'down', m((r) => r.down), 'strikes', m((r) => r.n), 'time', m((r) => r.t), 'crash', m((r) => r.crash), 'medals', o.map((r) => r.medal).join(''), '|', o.slice(0, 3).map((r) => `${r.strikes} ${r.got}`).join('  ')); }
}

// Simulated drivers at ROUND UP. Usage: node tests/herd-lab.ts <seeds> [policy...] | trace <policy> [seed]
import { fork } from 'node:child_process';
import { Game } from '../src/game.ts';
import { HERD, PEN } from '../src/herd.ts';
import type { Controls } from '../src/vehicle.ts';

/** what: who is driven. calm: how fast it closes in, m/s. off: how far behind the cows it stays, m. */
interface Policy { what: 'idle' | 'rush' | 'one' | 'herd' | 'near'; calm: number; off: number; delay?: number; horn?: 'far' | 'all' }
export const POLICIES: Record<string, Policy> = {
  idle: { what: 'idle', calm: 0, off: 0 }, rush: { what: 'rush', calm: 16, off: 0 }, rushSlow: { what: 'rush', calm: 7, off: 0 }, hornOnly: { what: 'idle', calm: 0, off: 0, horn: 'all' },
  one: { what: 'one', calm: 6, off: 8 }, oneFast: { what: 'one', calm: 9, off: 8 }, herd: { what: 'herd', calm: 6, off: 9 }, herdFast: { what: 'herd', calm: 9, off: 8 }, herdHorn: { what: 'herd', calm: 6, off: 9, horn: 'far' }, near: { what: 'near', calm: 6, off: 9 }, nearFast: { what: 'near', calm: 8, off: 9 }, herdMid: { what: 'herd', calm: 7.5, off: 9 }, nearHuman: { what: 'near', calm: 6, off: 9, delay: 0.3 }, herdHuman: { what: 'herd', calm: 6, off: 9, delay: 0.3 },
};
let shared: Game | null = null;
const lean = () => { const g = new Game(); g.traffic.length = 0; (g as unknown as { record(): void }).record = () => {}; return g; };
export function play(name: string, seed: number, trace = false) {
  const P = POLICIES[name], g = (shared ??= lean()); g.startHerd(seed); const h = g.herd!, q: Controls[] = [], gx = PEN.x1 - 3, gz = (PEN.gate[0] + PEN.gate[1]) / 2; let hits = 0, crashes = 0, rev = 0, stuck = 0, hornT = 0, first = -1;
  for (let t = 0; t < HERD.time + 6 && h.phase !== 'done'; t += 1 / 60) {
    const car = g.car, out = h.beasts.filter((b) => !b.in); let c: Controls = { steer: 0, throttle: 0, brake: 0, hand: false }; if (h.count && first < 0) first = h.t;
    if (P.what !== 'idle' && h.phase === 'run' && out.length) {
      const near = out.reduce((a, b) => (Math.hypot(a.cow.x - gx, a.cow.z - gz) < Math.hypot(b.cow.x - gx, b.cow.z - gz) ? a : b)).cow; let tx: number, tz: number, want: number;
      if (P.what === 'rush') { const n = out.reduce((a, b) => (Math.hypot(a.cow.x - car.pos.x, a.cow.z - car.pos.z) < Math.hypot(b.cow.x - car.pos.x, b.cow.z - car.pos.z) ? a : b)).cow; tx = n.x; tz = n.z; want = P.calm; }
      else {
        // the group: everyone near enough the middle; the one furthest from the pen decides where to stand behind
        let S = [near]; if (P.what === 'herd') { const mx = out.reduce((s, b) => s + b.cow.x, 0) / out.length, mz = out.reduce((s, b) => s + b.cow.z, 0) / out.length; const G = out.filter((b) => Math.hypot(b.cow.x - mx, b.cow.z - mz) < 60).map((b) => b.cow); if (G.length) S = G; }
        if (P.what === 'near') S = out.map((b) => b.cow).filter((a) => Math.hypot(a.x - near.x, a.z - near.z) < 24);
        const mx = S.reduce((s, a) => s + a.x, 0) / S.length, mz = S.reduce((s, a) => s + a.z, 0) / S.length, D = Math.hypot(gx - mx, gz - mz) || 1, ux = (gx - mx) / D, uz = (gz - mz) / D;
        const along = (a: { x: number; z: number }) => (a.x - mx) * ux + (a.z - mz) * uz, side = (a: { x: number; z: number }) => -(a.x - mx) * uz + (a.z - mz) * ux, back = Math.min(...S.map(along)), lag = S.reduce((a, b) => (along(a) < along(b) ? a : b)), wide = S.reduce((a, b) => (Math.abs(side(a)) > Math.abs(side(b)) ? a : b));
        const s = Math.abs(side(wide)) > 9 ? side(wide) * 0.9 : side(lag) * 0.6; const px = mx + ux * (back - P.off) - uz * s, pz = mz + uz * (back - P.off) + ux * s; // stand behind the stray
        const me = along({ x: car.pos.x, z: car.pos.z }), ms = side({ x: car.pos.x, z: car.pos.z }), behind = me < back - P.off * 0.45;
        if (behind) { const f = 8; tx = px + ux * f; tz = pz + uz * f; want = Math.hypot(px - car.pos.x, pz - car.pos.z) > 14 && me < back - 16 ? 11 : P.calm * (me > back - P.off * 0.75 ? 0.55 : 1); }
        else { const sd = ms >= 0 ? 1 : -1, clear = Math.max(...S.map((a) => sd * side(a))) + 15; const wx = mx + ux * (back - P.off - 6) - uz * sd * (me > back - 2 ? clear : 3), wz = mz + uz * (back - P.off - 6) + ux * sd * (me > back - 2 ? clear : 3); tx = wx; tz = wz; want = 12; } // round the outside
      }
      const dx = tx - car.pos.x, dz = tz - car.pos.z, a = Math.atan2(dx * -car.fwd.z + dz * car.fwd.x, dx * car.fwd.x + dz * car.fwd.z), v = car.speed; if (Math.abs(a) > 1.2) want = Math.min(want, 6);
      stuck = Math.abs(v) < 0.5 && rev <= 0 ? stuck + 1 / 60 : 0; if (stuck > 0.8) { rev = 1.2; stuck = 0; } if (rev > 0) { rev -= 1 / 60; c = { steer: -Math.sign(a), throttle: 0, brake: 0.8, hand: false }; } else c = { steer: Math.max(-1, Math.min(1, a * 1.8)), throttle: v < want ? Math.min(1, (want - v) * 0.4 + 0.15) : 0, brake: v > want + 1.5 ? Math.min(1, (v - want) * 0.3) : 0, hand: false };
      hornT -= 1 / 60; if (P.horn === 'far' && hornT <= 0 && out.some((b) => { const x = b.cow.x - car.pos.x, z = b.cow.z - car.pos.z, d = Math.hypot(x, z); return d > 18 && d < 38 && (x * car.fwd.x + z * car.fwd.z) / d > 0.8 && (x * (gx - car.pos.x) + z * (gz - car.pos.z)) > 0; }) && !out.some((b) => Math.hypot(b.cow.x - car.pos.x, b.cow.z - car.pos.z) < 13)) { hornT = 1.5; g.horn(); }
    }
    if (P.horn === 'all') { hornT -= 1 / 60; if (hornT <= 0) { hornT = 0.5; g.horn(); } }
    if (P.delay) { q.push(c); c = q.length > P.delay * 60 ? q.shift()! : q[0]; }
    g.update(1 / 60, c); if (g.mode === 'replay') g.respawn(); for (const e of g.events.splice(0)) { if (e.type === 'crash') crashes++; if (e.type === 'moo' && e.scared) hits++; }
    if (trace && Math.round(t * 60) % 120 === 0) console.log(h.t.toFixed(0).padStart(3), 'car', car.pos.x.toFixed(0), car.pos.z.toFixed(0), 'v', car.speed.toFixed(1), 'in', h.count, 'wild', h.beasts.filter((b) => b.wild > 0).length, out.map((b) => `${b.cow.x.toFixed(0)},${b.cow.z.toFixed(0)}`).join(' '), g.mode);
  }
  return { n: h.count, t: h.t, hits, crashes, scatters: h.scatters, first };
}
if (process.argv[1]?.endsWith('herd-lab.ts')) {
  if (process.send) process.on('message', ([p, n]: [string, number]) => { process.send!(Array.from({ length: n }, (_, i) => play(p, i + 1))); process.disconnect(); });
  else if (process.argv[2] === 'trace') console.log(play(process.argv[3], Number(process.argv[4] ?? 1), true));
  else {
    const n = Number(process.argv[2] ?? 10), names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(POLICIES), queue = [...names], out: Record<string, ReturnType<typeof play>[]> = {}, m = (a: number[]) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
    await Promise.all(Array.from({ length: Math.min(6, names.length) }, async () => { for (let p; (p = queue.shift()); ) out[p] = await new Promise((ok) => { const c = fork(process.argv[1]); c.on('message', ok); c.send([p, n]); }); }));
    for (const p of names) { const r = out[p]; console.log(p.padEnd(10), `cows ${m(r.map((q) => q.n))}  (${r.map((q) => q.n).join('')})  time ${m(r.map((q) => q.t))}  first in ${m(r.filter((q) => q.first >= 0).map((q) => q.first).concat(r.every((q) => q.first < 0) ? [0] : []))}s  hit ${m(r.map((q) => q.hits))}  panics ${m(r.map((q) => q.scatters))}  wrecks ${m(r.map((q) => q.crashes))}`); }
  }
}

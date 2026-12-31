/** Speed boards: what to slow down to, worked out from the road itself. */
import { Vector3 } from 'three';
import { JUMPS, LOOPS, type Course, type CourseName, type Frame } from './track.ts';

/** `kph` is a speed an ordinary driver can hold right through. `way` is the bend: -1 left, 1 right, 0 none. */
export interface Board { p: Vector3; t: Vector3; kph: number; way: -1 | 0 | 1; sub: string }
export interface Corner { from: number; to: number; way: -1 | 1; kph: number; apex: Vector3 }

const LAT = 0.72;
export function corners(R: Frame[]): Corner[] {
  const k = R.map((f, i) => { if (f.kind === 'loop' || f.kind === 'ramp') return 0; const a = R[Math.max(0, i - 3)], b = R[Math.min(R.length - 1, i + 3)]; return Math.atan2(a.t.x * b.t.z - a.t.z * b.t.x, a.t.x * b.t.x + a.t.z * b.t.z) / Math.max(1, b.s - a.s); });
  const out: Corner[] = [];
  for (let i = 0; i < R.length; i++) {
    if (Math.abs(k[i]) < 1 / 140) continue; const way = k[i] > 0 ? 1 : -1, from = i; let v = Infinity, at = i;
    for (; i < R.length && k[i] * way > 1 / 220; i++) { const q = Math.sqrt(((LAT + Math.abs(R[i].r.y)) * 9.81) / (k[i] * way)); if (q < v) { v = q; at = i; } }
    if (R[i - 1].s - R[from].s > 12) out.push({ from, to: i - 1, way, kph: Math.floor((v * 3.6) / 10) * 10, apex: R[at].p });
  }
  return out;
}

export function boards(C: Course): Board[] {
  const out: Board[] = [], done: { p: Vector3; way: number }[] = [];
  const clear = (p: Vector3) => C.roads.every((r) => r.frames.every((q) => Math.abs(q.p.y - p.y) > 6 || Math.hypot(q.p.x - p.x, q.p.z - p.z) > q.hw + 2.2)) && out.every((b) => b.p.distanceTo(p) > 16) && [...C.forks.map((k) => k.f), ...Object.values(C.routes).map((r) => r[0])].every((f) => f.p.distanceTo(p) > 16);
  const near = (road: string, x: number, z: number) => C.roads.find((r) => r.name === road)!.frames.reduce((a, b) => (Math.hypot(b.p.x - x, b.p.z - z) < Math.hypot(a.p.x - x, a.p.z - z) ? b : a));
  for (const [f, kph, sub] of [[near('harbor', JUMPS.bridge.x + 90, 600), 100, 'BRIDGE'], [near('quarry', JUMPS.quarry.x - 82, -930), 100, 'JUMP'], [near('harbor', LOOPS[0].x + 42, 600), 110, 'LOOPS']] as const) out.push({ p: f.p.clone().addScaledVector(f.r, 9.4), t: f.t, kph, way: 0, sub });
  for (const n of Object.keys(C.routes) as CourseName[]) {
    const R = C.routes[n], last = R[R.length - 1].s;
    for (const c of corners(R)) {
      if (done.some((d) => d.way === c.way && d.p.distanceTo(c.apex) < 25)) continue;
      const v = c.kph / 3.6, want = Math.min(120, Math.max(55, (45 * 45 - v * v) / 13)); let hit: Board | null = null;
      // as far out as it takes to brake from full speed; closer if a junction or another board is in the way
      for (let d = want; d >= 22 && !hit; d -= 5) {
        const s = (R[c.from].s - d + last) % last, f = R.find((q) => q.s >= s)!; if (f.kind !== 'road' && f.kind !== 'deck') continue; const deck = f.kind === 'deck'; // on a bridge it is bolted to the parapet
        for (const side of [1, -1]) { const p = f.p.clone().addScaledVector(f.r, side * (f.hw + (deck ? 3.4 : 2.8))); if (!hit && clear(p)) hit = { p, t: f.t, kph: c.kph, way: c.way, sub: '' }; }
      }
      if (hit) { out.push(hit); done.push({ p: c.apex, way: c.way }); }
    }
  }
  // The mesa road has its own: a name and a speed that carries for every jump, then its bends.
  const place = (R: Frame[], s: number, kph: number, way: Board['way'], sub: string) => { for (let d = 0; d < 45; d += 4) { const f = R.find((q) => q.s >= s - d); for (const side of [1, -1]) if (f) { const p = f.p.clone().addScaledVector(f.r, side * (f.hw + 2.8)); if (f.kind === 'road' && clear(p)) { out.push({ p, t: f.t, kph, way, sub }); return; } } } };
  for (const c of corners(C.pier.line)) for (let d = 60; d > 20; d -= 5) { const R = C.pier.line, f = R.find((q) => q.s >= R[c.from].s - d)!, p = f.p.clone().addScaledVector(f.r, -c.way * (f.hw + 3.4)); if (clear(p)) { out.push({ p, t: f.t, kph: c.kph, way: c.way, sub: '' }); break; } }
  for (const R of [C.mesa.line, C.mesa.easy]) {
    for (const k of C.mesa.jumps) { const a = R.reduce((b, f, i) => (f.p.distanceToSquared(k.lip) < R[b].p.distanceToSquared(k.lip) ? i : b), 0); if (R[a].p.distanceTo(k.lip) < 1 && !out.some((b) => b.sub === k.name)) place(R, R[a].s - 78, Math.min(120, Math.floor((k.max - 4) / 5) * 5), 0, k.name); }
    for (const c of corners(R)) if (!done.some((d) => d.way === c.way && d.p.distanceTo(c.apex) < 25)) { const v = c.kph / 3.6; place(R, R[c.from].s - Math.min(110, Math.max(45, (38 * 38 - v * v) / 13)), c.kph, c.way, ''); done.push({ p: c.apex, way: c.way }); }
  }
  return out;
}

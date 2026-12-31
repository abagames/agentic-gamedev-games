/** Where the replay is filmed from: beside the crash, at the first spot that has a clear view of it. */
import { Vector3 } from 'three';
import { newHit, type World } from './world.ts';

/** Out to the side, on past the crash, and up: the usual spot first, then nearer, higher, and along the road for barns, streets and gorges. */
const SPOTS = [[21, 5, 12.5], [-21, 5, 12.5], [14, 5, 8], [-14, 5, 8], [16, 5, 22], [-16, 5, 22], [5, 17, 6], [-5, 17, 6], [4, -17, 6], [-4, -17, 6], [8, 3, 34], [-8, 3, 34], [3, 12, 3], [3, -12, 3]] as const;
/** The camera drifts this far to either side along x. */
export const SWAY = 5;
const hit = newHit(), d = new Vector3(), q = new Vector3();
/** Nothing solid and no hill between two points. */
export function clearView(w: World, from: Vector3, to: Vector3) {
  d.subVectors(to, from); const L = d.length(); if (L < 0.5) return true; d.divideScalar(L); if (from.y < w.height(from.x, from.z) + 0.5) return false;
  for (let s = 2; s < L - 1; s += 2) { q.copy(from).addScaledVector(d, s); if (q.y < w.height(q.x, q.z)) return false; }
  return !w.raycast(from, d, L - 0.5, hit, false);
}
/** `path` is the way of the car up to and after the crash, one entry a frame. */
export function replaySpot(w: World, path: Vector3[], crash: Vector3): Vector3 {
  const a = path[Math.max(0, path.length - 200)], l = Math.hypot(crash.x - a.x, crash.z - a.z), tx = l > 0.5 ? (crash.x - a.x) / l : 1, tz = l > 0.5 ? (crash.z - a.z) / l : 0;
  const look = [crash, path[path.length - 1], ...[30, 60, 90, 120, 150, 180].map((k) => path[Math.max(0, path.length - k)])].map((p) => p.clone().setY(p.y + 0.9)); let best = -1; const out = new Vector3(), c = new Vector3(), e = new Vector3();
  for (const [side, on, up] of SPOTS) {
    c.set(crash.x - tz * side + tx * on, 0, crash.z + tx * side + tz * on); const g = w.height(c.x, c.z); c.y = Math.max(g, crash.y - 2) + up; if (g > crash.y + 14) continue; // up on a cliff
    let n = 0; look.forEach((p, i) => { for (const s of [-SWAY, 0, SWAY]) if (clearView(w, e.copy(c).setX(c.x + s), p)) n += i < 2 ? 3 : 1; }); const k = n / 36; // the crash itself counts most
    if (k > best + 0.02) { best = k; out.copy(c); } if (k > 0.95) break;
  }
  if (best < 0) out.set(crash.x, crash.y + 34, crash.z + 6); return out;
}

/** Slower and oncoming cars on a race road, and how a driver picks a way between them. DOM-free. */
import { clamp } from './math.ts';

/** A car met at `at` metres along the route by whoever leads. Lane in metres right of the centre line; dir -1 comes towards the racers. */
export interface Meet { at: number; dir: 1 | -1; lane: number; v: number; lorry?: boolean }
/** What a driver sees of one of them. */
export interface Seen { s: number; lane: number; /** Speed along the route: negative when oncoming. */ v: number; half: number; wide: number }
/** Metres of the leader's approach during which a car is already rolling towards its meeting place. */
export const RUN = 380, PACE = 38;
export const startOf = (m: Meet) => m.at - (m.dir * m.v * RUN) / PACE;

/** What to do now: the lane to head for, and whether to brake for it. */
export interface Way { lane: number; brake: number; /** Seconds until a touch if nothing better is found. */ hit: number }
/**
 * Plays every lane forward a few seconds, at full pace and braking, and takes the best. `keen` is how far ahead the driver reads the road.
 * The car answers a little late and moves across at `side` metres a second.
 */
export function weave(cars: Seen[], s: number, lane: number, v: number, ideal: number, keen: number, o: { room?: number; side?: number; lag?: number; gap?: number; /** How strongly it is drawn to `ideal`. */ pull?: number } = {}): Way {
  const room = o.room ?? 4.6, side = o.side ?? 4, lag = o.lag ?? 0.5, gap = o.gap ?? 0.6, D = 0.1; let best: Way = { lane, brake: 0, hit: 0 }, low = Infinity;
  const near = cars.filter((c) => { const d = c.s - s; if (Math.abs(d) < c.half + 2.3 && Math.abs(c.lane - lane) < c.wide + 0.92) return false; /* already touching: just get on */ return d > -12 && d < Math.max(20, (v - c.v) * keen + 15); });
  for (const brake of [0, 0.5, 1]) for (let q = -room; q <= room + 0.01; q += room / 8) {
    let x = lane, y = s, w = v, hit = keen, tight = 0;
    for (let t = D; t <= keen; t += D) {
      w = Math.max(4, w - brake * 8 * D); const across = Math.min(side, w * 0.16) * D; if (t > lag) x += clamp(q - x, -across, across); y += w * D; let bad = false;
      for (const c of near) { const a = Math.abs(c.s + c.v * t - y) - c.half - 2.3; if (a > 0) continue; const b = Math.abs(c.lane - x) - c.wide - 0.92; if (b < 0) { bad = true; break; } if (b < gap) tight = Math.max(tight, gap - b); }
      if (bad) { hit = t; break; }
    }
    const cost = (hit < keen ? 40 + (keen - hit) * 20 : 0) + tight * 9 + brake * 5 + Math.abs(q - lane) * 0.2 + Math.abs(q - ideal) * (o.pull ?? 0.1);
    if (cost < low) { low = cost; best = { lane: q, brake, hit }; }
  }
  return best;
}

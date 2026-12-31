// How long the drives between events take for an ordinary driver. Usage: node tests/trip-lab.ts
import { Autopilot } from '../src/autopilot.ts';
import { Game } from '../src/game.ts';
import type { Frame } from '../src/track.ts';

const g = new Game(), C = g.world.course, H = C.routes.harvest, road = C.roads.find((r) => r.name === 'mesa')!.frames, main = C.roads.find((r) => r.name === 'main')!.frames; g.traffic.length = 0; (g as unknown as { record(): void }).record = () => {};
const near = (R: Frame[], f: Frame) => R.reduce((b, q, i) => (q.p.distanceToSquared(f.p) < R[b].p.distanceToSquared(f.p) ? i : b), 0);
const [farm, mesa] = g.bays, j = near(main, road[0]), h0 = near(main, H[0]), climb = road.slice(0, near(road, mesa.f) + 1), n = main.length;
const ring = (a: number, b: number) => { const f: Frame[] = [], d = (b - a + n) % n < n / 2 ? 1 : -1; for (let i = a; i !== b; i = (i + d + n) % n) f.push(d > 0 ? main[i] : { ...main[i], t: main[i].t.clone().negate(), r: main[i].r.clone().negate() }); return f; };
const fromFinish = H.slice(H.findIndex((f) => f.s >= 1500), near(H, farm.f) + 1), down = [...C.mesa.line];
const trips: [string, Frame[]][] = [['start of free driving - farm bay', H.slice(H.findIndex((f) => f.s > H[H.length - 1].s - 170), near(H, farm.f) + 1)], ['farm finish - farm bay', fromFinish], ['farm bay - mesa bay', [...ring(h0, j), ...climb]]];
for (const [name, R] of trips) {
  let s = 0; const line = R.map((f, i) => { if (i) s += f.p.distanceTo(R[i - 1].p); return { ...f, s }; }), jump = Math.max(...line.slice(1).map((f, i) => f.p.distanceTo(line[i].p)));
  g.newGame({}); g.car.place(line[1].p, line[1].t, line[1].u, 0); const ap = new Autopilot(line, { latG: 0.7, max: 42 }); let t = 0, falls = 0; for (; t < 240 && ap.i < line.length - 6; t += 1 / 60) { g.update(1 / 60, ap.drive(g.car)); if (g.mode === 'replay') { falls++; break; } g.events.length = 0; }
  console.log(`${name}: ${(s / 1000).toFixed(2)} km, ${t.toFixed(0)} s${falls ? ', wrecked' : ''}  (largest step in the line ${jump.toFixed(0)} m)`);
}
console.log(`mesa finish: ${Math.round(down[down.length - 1].p.distanceTo(farm.f.p))} m from the farm bay as the crow flies`);

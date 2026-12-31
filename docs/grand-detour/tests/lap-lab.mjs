// Every car alone on the road of the two races, at four levels of cornering: seconds, metres run wide, crashes.
// Usage: node tests/lap-lab.mjs ['{"taxi":{"power":0.95}}'] - the argument tries other settings.
import { Game } from '../src/game.ts';
import { Autopilot } from '../src/autopilot.ts';
import { CARS } from '../src/cars.ts';
import { DUELS } from '../src/duel.ts';
const g = new Game(), tune = JSON.parse(process.argv[2] ?? '{}'); g.traffic.length = 0; g.record = () => {};
for (const { title, route, to } of Object.values(DUELS)) {
  console.log(title);
  for (const [n, c] of Object.entries(CARS)) {
    let o = n.padEnd(6); const { power, grip, tail } = { ...c, ...tune[n] }; g.car.tune = { power, grip, tail };
    for (const lat of [0.9, 1.1, 1.25, 1.4]) {
      const R = g.world.course.routes[route]; g.newGame({ course: route }); const ap = new Autopilot(R, { max: 60, latG: lat }); g.car.place(R[2].p, R[2].t, R[2].u, 0); ap.i = 2; let s = 0, crash = 0, wide = 0;
      for (; s < 80 && R[ap.i].s < to; s += 1 / 60) { g.update(1 / 60, ap.drive(g.car)); if (g.mode === 'replay') { g.respawn(); crash++; ap.i = R.reduce((b, f, i) => (f.p.distanceToSquared(g.car.pos) < R[b].p.distanceToSquared(g.car.pos) ? i : b), 0); } const f = R[ap.i]; wide = Math.max(wide, Math.abs(g.car.pos.clone().sub(f.p).dot(f.r))); }
      o += `  ${lat}g: ${s.toFixed(1)}s wide ${wide.toFixed(1)} crash ${crash}`;
    }
    console.log(o);
  }
}

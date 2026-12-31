// RACE against scripted keyboard drivers: 0.15 s late, with lapses, pressing R for a missed gate. No other traffic: they cannot dodge.
// node tests/lab-race.ts [games=8] [course...]   CAR=van   RULES='{"rival":1.02,"slack":[1.5,1.36,1]}' tries other settings
import { Autopilot } from '../src/autopilot.ts';
import { CARS, tuneOf, type CarName } from '../src/cars.ts';
import { Game, RACE } from '../src/game.ts';
import { COURSES, type CourseName } from '../src/track.ts';

Object.assign(RACE, JSON.parse(process.env.RULES ?? '{}'));
const games = Number(process.argv[2] ?? 8), asked = process.argv.slice(3), car = (process.env.CAR ?? 'red') as CarName;
if (!(car in CARS)) throw new Error(`no car ${car}`);
/** Grip used in bends, top speed, seconds between lapses, length of one. */
const LEVELS: Record<string, [number, number, number, number]> = { slow: [0.5, 34, 12, 1], middling: [0.62, 40, 10, 0.8], good: [0.75, 48, 12, 0.6], best: [0.9, 60, 22, 0.45] };
let seed = 1; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647; Math.random = rnd;
const mid = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1];

for (const n of COURSES.filter((c) => !asked.length || asked.includes(c)) as CourseName[]) {
  const g = new Game(), R = g.world.course.routes[n]; g.lent.add(car);
  for (const [level, [latG, max, every, len]] of Object.entries(LEVELS)) {
    const laps: number[] = [], best: number[] = [], score: number[] = []; let qualified = 0, clock = 0, all = 0, crashes = 0, time = 0;
    for (let k = 0; k < games; k++) {
      seed = 1000 + k * 77; g.setCar(car); g.car.tune = tuneOf(car); g.bests[car] = {}; g.newGame({ timed: true, course: n }); g.traffic.length = 0;
      const ap = new Autopilot(R, { loop: true, max, latG }), near = () => { let b = Infinity; R.forEach((f, i) => { const d = f.p.distanceToSquared(g.car.pos); if (d < b) { b = d; ap.i = i; } }); }; near();
      let q: ReturnType<Autopilot['drive']>[] = [], steer = 0, t = 0, lapse = 0, next = rnd() * every * 2, miss = 0, held = ap.drive(g.car);
      for (; !g.over && t < 1500; t += 1 / 60) {
        q.push(ap.drive(g.car)); let c = q.length > 9 ? q.shift()! : q[0];
        if ((next -= 1 / 60) < 0 && !lapse) { lapse = len; next = rnd() * every * 2; held = { ...c, steer: rnd() < 0.5 ? c.steer : 0, throttle: rnd() < 0.5 ? 0 : 1, brake: 0 }; }
        if (lapse) { lapse = Math.max(0, lapse - 1 / 60); c = held; }
        const want = c.steer > steer + 0.12 ? 1 : c.steer < steer - 0.12 ? -1 : Math.abs(c.steer) < 0.12 ? 0 : Math.sign(steer), rate = want === 0 ? 7 : Math.sign(want) !== Math.sign(steer) ? 9 : 3.4; steer += (want - steer) * (1 - Math.exp(-rate / 60));
        g.update(1 / 60, { steer, throttle: c.throttle > 0.3 ? 1 : 0, brake: c.brake > 0.3 ? 1 : 0, hand: false });
        const back = () => { near(); q = []; steer = 0; miss = 0; };
        for (const e of g.events.splice(0)) { if (e.type === 'crash') crashes++; if (e.type === 'respawn') back(); if (e.type === 'msg' && e.text === 'QUALIFIED!') qualified++; if (e.type === 'timeup') clock++; }
        if (g.mode === 'replay') g.respawn(); miss = g.missedGate ? miss + 1 / 60 : 0; if (g.mode === 'drive' && (g.lost > 4 || miss > 1)) { g.respawn(); back(); }
      }
      laps.push(g.laps); score.push(g.score); time += t / 60; if (g.rivalWins[n] > RACE.most - RACE.laps) all++; const b = g.bests[car][n]; if (b) best.push(b);
    }
    const share = (x: number) => `${Math.round((100 * x) / games)}%`, done = (l: number) => share(laps.filter((x) => x >= l).length);
    console.log(`${n.padEnd(8)}${level.padEnd(9)} laps done: 1 ${done(1)}, 2 ${done(2)}, 3 ${done(3)} | qualified ${share(qualified)}, all beaten ${share(all)}, out of time ${share(clock)} | best lap ${best.length ? mid(best).toFixed(0) : '-'} s against ${g.par[n].rival.toFixed(0)} | crashes ${(crashes / games).toFixed(1)}, ${(time / games).toFixed(1)} min, score ${mid(score)}`);
  }
}

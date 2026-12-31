/** The two cars that several events win together: DAREDEVIL for a medal in every stunt, COMET for everything there is. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CAR_NAMES } from '../src/cars.ts';
import { DUELS, type DuelName } from '../src/duel.ts';
import { Game, STUNTS } from '../src/game.ts';
import { LEAPS, type LeapName } from '../src/leap.ts';
import { single } from './leap-lab.ts';

const idle = { steer: 0, throttle: 0, brake: 0, hand: false }, g = new Game(), T = g.tube; g.traffic.length = 0;
const clear = () => { for (const c of CAR_NAMES) { g.records[c].duels = {}; g.records[c].leaps = {}; } g.pipeBests = {}; g.herdBest = g.fishBest = g.bowlBest = null; g.leaveEvent(); g.fresh = null; g.setCar('red'); };
const leaps = (names: LeapName[]) => { for (const n of names) g.records.red.leaps[n] = LEAPS[n].medals[0]; };
/** Through WATERWORKS in so many seconds, by the finish. */
const pipe = (t: number) => { g.startPipe(); g.update(1 / 60, idle); const p = g.pipe!; p.phase = 'run'; p.t = t; for (const r of p.rigs) r.past = true; p.rolled = true; g.update(1 / 60, idle); const f = T.line.findLast((q) => q.s < T.end + 4)!; g.car.place(f.p.clone(), f.t, f.u); p.spot = T.locate(g.car.pos); for (let k = 0; k < 5; k++) g.update(1 / 60, idle); assert.equal(p.phase, 'done'); };
const extras = () => { g.herdBest = g.fishBest = g.bowlBest = { n: 80, t: 60 }; };

test('a medal in every stunt wins the DAREDEVIL, told once, and the player leaves in it', () => {
  clear(); assert.equal(STUNTS.length, 4); leaps(['mesa', 'pier']); pipe(100); assert.equal(g.medals, 3); assert.ok(!g.won('dare')); assert.deepEqual(g.gifts, []); clear();
  leaps(['mesa', 'pier', 'loops']); pipe(140); assert.ok(!g.won('dare'), 'getting through is not a medal yet'); pipe(100); assert.ok(g.won('dare') && !g.won('comet')); assert.deepEqual(g.gifts, ['dare']); g.leaveEvent(); g.update(1 / 60, idle); assert.equal(g.carName, 'dare'); assert.deepEqual(g.gifts, []); pipe(60); assert.deepEqual(g.gifts, [], 'only the first time');
});
test('everything won, races, stunts and extras, wins the COMET; one missing does not', () => {
  clear(); extras(); leaps(['mesa', 'pier', 'loops']); for (const n of Object.keys(DUELS) as DuelName[]) if (n !== 'final') g.records.red.duels[n] = 60; pipe(100); assert.deepEqual(g.gifts, ['dare']); assert.ok(!g.won('comet')); g.leaveEvent();
  g.pipeBests = {}; g.records.red.duels.final = 60; pipe(100); assert.deepEqual(g.gifts, ['dare', 'comet'], 'both at once'); g.leaveEvent(); assert.equal(g.carName, 'comet'); g.fishBest = null; assert.ok(!g.won('comet')); clear(); assert.ok(!g.owns('dare') && !g.owns('comet'));
});
test('the DAREDEVIL lands what breaks the red car, and each jump holds up to the speed its dial shows', () => {
  const J = g.world.course.mesa.jumps; for (const [j, k] of J.entries()) assert.ok(single(j, k.max - 2).dist > 0, k.name); assert.ok(single(0, 140).dist <= 0);
  g.lent.add('dare'); g.setCar('dare'); assert.ok(g.car.firm > 1); for (const [j, k] of J.entries()) { assert.ok(k.hard! > k.max); assert.ok(single(j, k.hard! - 2, 'dare').dist > 0, `${k.name} at ${k.hard! - 2}`); }
});

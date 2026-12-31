/** Lay-bys where an event is waiting, stop in one and its card comes up; and the places the county map leads back to. */
import type { Vector3 } from 'three';
import type { EventName } from './game.ts';
import type { Course, Frame } from './track.ts';

export interface Bay { name: EventName; title: string; lines: [string, string]; prize: string; f: Frame; /** Side of the road: 1 right, -1 left. */ side: 1 | -1; /** Outside the events: its own sign, not counted, not pointed at. */ extra?: true }
/** Along the road from the middle, and out from the centre line: near and far edge. */
export const BAY = { half: 9, near: 6, far: 13.5 };
export function bays(C: Course): Bay[] {
  const H = C.routes.harvest, L = H[H.length - 1].s, before = H.find((f) => f.s >= L - 34)!;
  const T = C.routes.harbor, quay = T.find((f) => f.s >= T[T.length - 1].s - 34)!;
  return [
    { name: 'farm', title: 'BARN DASH', lines: ['RACE BUCK', 'TO THE FAIRGROUND'], prize: "WIN: BUCK'S CAR", f: before, side: 1 },
    { name: 'mesa', title: 'MESA RUN', lines: ['7 LEAPS, ONE RUN,', 'ADD UP THE METRES'], prize: 'MEDALS FROM 220M', f: C.mesa.line[0], side: -1 },
    { name: 'city', title: 'NIGHT FARE', lines: ['RACE GUS THROUGH', 'THE NIGHT TRAFFIC'], prize: "WIN: GUS'S TAXI", f: quay, side: 1 },
    { name: 'pier', title: 'DOCK DROPS', lines: ['6 DROPS, ONE RUN,', 'LAND ON THE TARGETS'], prize: 'MEDALS FROM 380 PTS', f: C.pier.line[0], side: -1 },
    { name: 'pit', title: 'ROCK RUN', lines: ['STAY AHEAD OF FLINT', 'TO THE DAM'], prize: 'WIN: A PLACE IN THE FINAL', f: C.routes.quarry.find((f) => f.s >= 2308)!, side: -1 },
    { name: 'loops', title: 'LOOP THE LOOP', lines: ['4 LOOPS, ONE RUN,', 'MATCH THE SPEED AT THE TOP'], prize: 'MEDALS FROM 200 PTS', f: C.loops.line[0], side: -1 },
    { name: 'pines', title: 'PINE PASS', lines: ['RACE WADE TO THE FARMS,', 'FIRST INTO EVERY GAP'], prize: 'WIN: A PLACE IN THE FINAL', f: C.main.reduce((a, b) => (Math.hypot(b.p.x + 60, b.p.z - 507) < Math.hypot(a.p.x + 60, a.p.z - 507) ? b : a)), side: 1 },
    { name: 'final', title: 'GRAND DETOUR', lines: ['RACE BUCK, GUS AND FLINT', 'DOWN THE GORGE'], prize: "WIN: FLINT'S CAR", f: C.main.reduce((a, b) => (Math.hypot(b.p.x - 522, b.p.z + 640) < Math.hypot(a.p.x - 522, a.p.z + 640) ? b : a)), side: -1 },
    { name: 'herd', title: 'ROUND UP', lines: ['DRIVE 8 COWS INTO THE PEN', 'IN 75 SECONDS'], prize: 'WIN: A FARM PICKUP', f: H.reduce((a, b) => (Math.hypot(b.p.x + 545, b.p.z - 59) < Math.hypot(a.p.x + 545, a.p.z - 59) ? b : a)), side: 1, extra: true },
    { name: 'fish', title: 'FRESH FISH', lines: ['12 CRATES TO THE FARMS', 'IN 105 SECONDS'], prize: 'WIN: THE FISH VAN', f: C.main.reduce((a, b) => (Math.hypot(b.p.x - 940, b.p.z - 165) < Math.hypot(a.p.x - 940, a.p.z - 165) ? b : a)), side: 1, extra: true },
    { name: 'bowl', title: 'BOWL OVER', lines: ['40 GIANT PINS IN 75 SECONDS,', 'A RACK AT ONCE COUNTS DOUBLE'], prize: 'WIN: A HOT ROD', f: C.roads.find((r) => r.name === 'farm')!.frames.reduce((a, b) => (Math.hypot(b.p.x - 315, b.p.z - 470) < Math.hypot(a.p.x - 315, a.p.z - 470) ? b : a)), side: 1, extra: true },
    { name: 'pipe', title: 'WATERWORKS', lines: ['6 RIGS IN THE PIPE,', 'PASS THEM UP THE WALL'], prize: 'MEDALS FROM 2 MINUTES', f: C.roads.find((r) => r.name === 'works')!.frames.at(-30)!, side: 1 },
  ];
}
/** A place on the road, one for each region. Driving past it puts it on the map for good. */
export interface Place { name: PlaceName; title: string; f: Frame }
export const PLACE_NAMES = ['farm', 'mesa', 'quarry', 'dam', 'city', 'docks', 'fair', 'pines'] as const;
export type PlaceName = (typeof PLACE_NAMES)[number];
/** The place on the way to each event, some ten seconds before its lay-by. */
export const PLACE_OF: Record<EventName, PlaceName> = { farm: 'farm', mesa: 'mesa', city: 'city', pier: 'docks', pit: 'quarry', loops: 'fair', final: 'dam', pines: 'fair', herd: 'farm', fish: 'docks', bowl: 'fair', pipe: 'dam' };
export function places(C: Course): Place[] {
  const road = (n: string) => C.roads.find((r) => r.name === n)!.frames, by = (R: Frame[], x: number, z: number) => R.reduce((a, b) => (Math.hypot(b.p.x - x, b.p.z - z) < Math.hypot(a.p.x - x, a.p.z - z) ? b : a)), before = (R: Frame[], m: number) => R.find((f) => f.s >= R[R.length - 1].s - m)!;
  const at: Record<PlaceName, [string, Frame]> = {
    farm: ['FARM', before(C.routes.harvest, 150)], mesa: ['MESA', by(road('mesa'), -905, -840)], quarry: ['QUARRY', by(road('quarry'), -560, -1060)], dam: ['DAM', by(C.main, 625, -640)],
    city: ['CITY', before(C.routes.harbor, 270)], docks: ['DOCKS', by(road('harbor'), 940, 330)], fair: ['FAIRGROUND', by(C.main, 40, 430)], pines: ['PINE PASS', by(C.main, -880, 700)],
  };
  return PLACE_NAMES.map((name) => ({ name, title: at[name][0], f: at[name][1] }));
}
/** Where a point is in a bay: along the road and out from its edge. */
export const inBay = (b: Bay, p: Vector3) => { const x = p.x - b.f.p.x, z = p.z - b.f.p.z, a = x * b.f.t.x + z * b.f.t.z, o = (x * b.f.r.x + z * b.f.r.z) * b.side; return Math.abs(a) < BAY.half && o > BAY.near && o < BAY.far && Math.abs(p.y - b.f.p.y) < 3; };

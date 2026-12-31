/** Everything flat: instrument panel, attract pages, select, initials, scores. Drawn at 684x384 with hard edges only.
 *  Everything but the dash is laid out around x = 256: draw() moves the origin OX to the right, so -OX is the left edge and RW - OX the right one. */
import { DUELS, foeCar, type Duel, type DuelName, type Foe } from './duel.ts';
import { PIPE } from './pipe.ts';
import { Pack } from './pack.ts';
import { FISH } from './fish.ts';
import { Bowl, BOWL, GREEN, RACKS } from './bowl.ts';
import { HERD, PEN } from './herd.ts';
import { PASTURE } from './statics.ts';
import { LEAPS, type LeapName } from './leap.ts';
import { CAR_NAMES, CARS, INK, TRIM, type CarName, type CarSpec } from './cars.ts';
import { clamp } from './math.ts';
import { carBody } from './models.ts';
import { portrait } from './portrait.ts';
import { fmt, TITLES, type EventName, type Game, RACE, STUNTS } from './game.ts';
import { COURSES, LAKE, RIVER, type CourseName, type Frame, type Leapt } from './track.ts';
import type { Arcade } from './arcade.ts';
import { LETTERS } from './arcade.ts';
import { disc, line, poly, text } from './font.ts';
import type { View } from './view.ts';

export const RW = 684, RH = 384, PANEL = 296; const OX = (RW - 512) / 2;
/** Where the instruments stand on the panel, from the left edge of the picture. */
const INFO = 28, RPM = 236, KPH = 358, GEAR = 450, MAPX = 578, WHEEL = 297;
const YEL = '#ffe000', WHT = '#ffffff', RED = '#ff2010', CYN = '#20e0ff', GRN = '#20e020', ORG = '#ff8000', GRY = '#8890a0', BLK = '#000000';
/** Extras: their signs and marks. */
const BRN = '#e0a060', ORDINAL = ['1ST', '2ND', '3RD', '4TH'];
export interface Settings { crt: boolean; bgm: boolean; aid: boolean; /** Of a gamepad. */ rumble: boolean; manual: boolean; car: CarName; /** Used last in RACE. */ racer: CarName }
export const MENU = ['CONTINUE', 'MAP', 'CAR', 'SETTINGS', 'CONTROLS', 'QUIT GAME'], SETTINGS = ['TIME OF DAY', 'GEARBOX', 'DRIVING AID', 'MUSIC', 'VIBRATION', 'MONITOR', 'BACK'];
/** The menu as it stands: only an event under way, or the one just left, can be started over. */
export const menuItems = (again: boolean) => (again ? ['CONTINUE', 'RESTART', ...MENU.slice(1)] : MENU);
export type Page = 'menu' | 'settings' | 'controls' | 'chart';

const LEVEL: Record<CourseName, number> = { harvest: 1, quarry: 3, harbor: 2, tour: 4 };

/** A total of a stunt event in its own unit. */
const cows = (b: { n: number; t: number } | null) => (b ? `${b.n} IN ${fmt(b.t)}` : '---');
const sum = (n: LeapName, v: number) => (LEAPS[n].unit === 'M' ? `${v.toFixed(1)}M` : `${Math.round(v)} PTS`);
export class Hud {
  el = document.createElement('canvas'); private c: CanvasRenderingContext2D; private g: Game; private a: Arcade; private T = 0;
  private msg: { text: string; sub: string; tone: string; t: number } | null = null; private pops: { text: string; t: number }[] = [];
  private panels: Record<CarName, HTMLCanvasElement>; private maps = new Map<string, HTMLCanvasElement>(); private cracks: number[][] = [];
  constructor(g: Game, a: Arcade) { this.el.width = RW; this.el.height = RH; this.c = this.el.getContext('2d')!; this.g = g; this.a = a; this.panels = Object.fromEntries(CAR_NAMES.map((n) => [n, this.makePanel(n)])) as Record<CarName, HTMLCanvasElement>; }
  message(t: string, sub = '', tone = 'info') { this.msg = t ? { text: t, sub, tone, t: 0 } : null; }
  pop(t: string) { this.pops.unshift({ text: t, t: 0 }); this.pops.length = Math.min(3, this.pops.length); }
  clear() { this.msg = null; this.pops.length = 0; }
  crack() {
    this.cracks = []; const x = 200 + Math.random() * 110, y = 110 + Math.random() * 60;
    for (let i = 0; i < 13; i++) { let a = (i / 13) * 6.28 + Math.random() * 0.3, px = x, py = y; for (let k = 0; k < 6; k++) { const l = 12 + Math.random() * 34, nx = px + Math.cos(a) * l, ny = py + Math.sin(a) * l; this.cracks.push([px, py, nx, ny]); if (k && Math.random() < 0.5) this.cracks.push([nx, ny, nx + Math.cos(a + 1.9) * l * 0.8, ny + Math.sin(a + 1.9) * l * 0.8]); px = nx; py = ny; a += (Math.random() - 0.5) * 0.7; } }
  }

  // ---- instrument panel: fixed art drawn once
  private ang = (q: number) => Math.PI * (0.75 + 1.5 * q);
  private mx = (x: number) => MAPX + clamp((x + 1290) / 2280, 0, 1) * 76; private mz = (z: number) => 304 + clamp((z + 1210) / 2090, 0, 1) * 72;
  private makePanel(car: CarName) {
    const [face, edge] = TRIM[car];
    const m = document.createElement('canvas'); m.width = RW; m.height = RH; const c = m.getContext('2d')!, R = (x: number, y: number, w: number, h: number, q: string) => { c.fillStyle = q; c.fillRect(x, y, w, h); };
    R(0, PANEL, RW, RH - PANEL, face); R(0, PANEL, RW, 3, edge); R(0, RH - 3, RW, 3, '#282c34');
    const box = (x: number, y: number, w: number, h: number) => { R(x - 2, y - 2, w + 4, h + 4, '#282c34'); R(x, y, w + 2, h + 2, edge); R(x, y, w, h, BLK); };
    box(INFO, 304, 108, 72); box(GEAR, 304, 58, 72); box(MAPX - 2, 302, 80, 76);
    for (const [x, max, step, div, red, lab] of [[RPM, 8000, 1000, 1000, 0.875, 'RPM'], [KPH, 240, 40, 1, 2, 'KPH']] as const) {
      disc(c, x, 341, 42, '#282c34'); disc(c, x, 341, 40, '#d0d8e0'); disc(c, x, 341, 38, '#080808');
      if (red < 1) for (let q = red; q <= 1; q += 0.004) { const a = this.ang(q); R(Math.round(x + Math.cos(a) * 33), Math.round(341 + Math.sin(a) * 33), 3, 3, RED); }
      for (let v = 0; v <= max; v += step / 2) { const a = this.ang(v / max), big = v % step === 0; line(c, x + Math.cos(a) * (big ? 31 : 34), 341 + Math.sin(a) * (big ? 31 : 34), x + Math.cos(a) * 36, 341 + Math.sin(a) * 36, WHT, 1); if (big && (div > 1 || v === 80 || v === 160)) text(c, String(v / div), x + Math.cos(a) * 24, 341 + Math.sin(a) * 23 - 3, WHT, 1, 'c'); }
      text(c, lab, x, 368, YEL, 1, 'c');
    }
    text(c, 'SCORE', INFO + 4, 307, CYN); text(c, 'LAP', INFO + 4, 331, CYN); text(c, 'GEAR', GEAR + 29, 307, CYN, 1, 'c');
    return m;
  }
  /** The rival's colour: whoever takes a rival's own car meets them in a red one. */
  private foeInk(own?: CarName) { const d = this.g.duel, n = d && foeCar(d.spec, this.g.carName, own ?? (d instanceof Pack ? d.focus.own : undefined)).name; return !d ? WHT : n && n !== 'orange' ? INK[n] : !n ? '#f0ead8' : ORG; }
  /** Plan of the whole county with one course picked out. */
  private map(n: CourseName | 'final' | 'pines' | 'mesa' | 'pier' | 'loops' | null, w: number, h: number, big = false) {
    const k = `${n},${w}`, got = this.maps.get(k); if (got) return got; const m = document.createElement('canvas'); m.width = w; m.height = h; const c = m.getContext('2d')!, W = this.g.world.course;
    const X = (x: number) => clamp((x + 1290) / 2280, 0, 1) * w, Z = (z: number) => clamp((z + 1210) / 2090, 0, 1) * h, t = big ? 2 : 1;
    if (big) { c.fillStyle = '#2060a0'; c.fillRect(X(400), Z(665), w, h); c.fillRect(X(LAKE.x - LAKE.hx), Z(LAKE.z - LAKE.hz), X(LAKE.hx * 2) - X(0), Z(LAKE.hz * 2) - Z(0)); RIVER.forEach((p, i) => { if (i) line(c, X(RIVER[i - 1][0]), Z(RIVER[i - 1][1]), X(p[0]), Z(p[1]), '#2060a0', 3); }); }
    const road = (fs: Frame[], q: string, th: number, close = false) => { for (let i = 0; i < fs.length - (close ? 0 : 1); i += 4) { const a = fs[i], b = fs[Math.min(i + 4, fs.length - 1)]; line(c, X(a.p.x), Z(a.p.z), X(b.p.x), Z(b.p.z), q, th); } };
    road(this.g.tube.line, n ? '#586878' : ORG, 1); for (const r of W.roads) road(r.frames, n ? '#586878' : r.name === 'main' ? '#d0d8e0' : r.name === 'lane' ? '#906030' : ORG, 1, r.closed); if (n) { const R = n === 'mesa' || n === 'pier' || n === 'loops' ? W[n].line : n === 'final' ? W.final.filter((f) => f.s <= DUELS.final.to) : n === 'pines' ? W.pines.filter((f) => f.s <= DUELS.pines.to) : W.routes[n]; if (n === 'mesa') road(W.mesa.easy, ORG, t); road(R, ORG, t); const s = R[0].p; c.fillStyle = GRN; c.fillRect(Math.round(X(s.x)) - 1 - t, Math.round(Z(s.z)) - 1 - t, 2 + t * 2, 2 + t * 2); }
    if (big) for (const [s, x, z] of [['FARM', -480, 160], ['QUARRY', -480, -790], ['DAM', 285, -560], ['CITY', 760, 90], ['PORT', 760, 700], ['FAIR', 80, 690], ['PINES', -760, 540], ['MESA', -1130, -330]] as const) text(c, s, X(x), Z(z), WHT, 1, 'c', BLK);
    this.maps.set(k, m); return m;
  }
  private dash(cockpit: boolean) {
    const c = this.c, g = this.g, car = g.car, { hood, shape }: CarSpec = CARS[g.carName], foe = this.foeInk(), kmh = Math.abs(car.speed) * 3.6, blink = this.T % 0.4 < 0.2, L0 = INFO + 4, R0 = INFO + 106; c.save(); c.translate(-OX, 0);
    if (cockpit) { // hood, pillars, and the top of the wheel behind the panel
      poly(c, [182, PANEL, 214, 268, 470, 268, 502, PANEL], hood[0]); poly(c, [214, 268, 236, 262, 448, 262, 470, 268], hood[1]); if (shape !== 'rod') poly(c, [332, 262, 352, 262, 358, PANEL, 326, PANEL], hood[2]);
      if (shape === 'pickup') { for (const s of [-1, 1]) { const X = (q: number) => 342 + s * q; poly(c, [X(0), 254, X(26), 250, X(46), 238, X(50), 222, X(56), 240, X(44), 258, X(24), 264, X(0), 264], '#e8dcc0'); poly(c, [X(50), 222, X(56), 240, X(51), 247, X(47), 236], '#806040'); } } // cattle horns on the bonnet
      if (shape === 'van') { poly(c, [214, 268, 236, 262, 448, 262, 470, 268, 476, 274, 208, 274], hood[2]); poly(c, [398, 285, 412, 278, 430, 278, 441, 284, 453, 278, 453, 292, 441, 287, 430, 292, 412, 292], '#285890'); c.fillStyle = WHT; c.fillRect(407, 282, 3, 3); } // a fish on a blunt nose
      if (shape === 'rod') { for (const x of [272, 396]) poly(c, [x + (x < 342 ? 6 : 0), 262, x + (x < 342 ? 14 : 8), 262, x + (x < 342 ? 8 : 24), PANEL, x + (x < 342 ? -8 : 8), PANEL], hood[2]); poly(c, [304, PANEL, 308, 248, 376, 248, 380, PANEL], '#a8b0bc'); poly(c, [308, 248, 314, 234, 370, 234, 376, 248], '#d8e0e8'); c.fillStyle = '#181818'; for (const x of [318, 335, 352]) c.fillRect(x, 238, 14, 8); c.fillStyle = '#687080'; for (let y = 256; y < PANEL; y += 8) c.fillRect(308, y, 68, 3); } // the engine stands out of the bonnet
      if (shape === 'dare') { for (const s of [-1, 1]) { const X = (q: number) => 342 + s * q; poly(c, [X(38), 262, X(54), 262, X(66), PANEL, X(46), PANEL], s < 0 ? '#d82a20' : '#2848b0'); poly(c, [X(98), 240, X(104), 240, X(106), 264, X(98), 264], '#a8b0b8'); } c.fillStyle = '#d8e0e8'; c.fillRect(238, 236, 208, 6); } // stripes, and the bull bar over the nose
      if (shape === 'comet') for (const s of [-1, 1]) { const X = (q: number) => 342 + s * q; poly(c, [X(106), 262, X(128), 268, X(160), PANEL, X(150), PANEL], '#f0c030'); poly(c, [X(96), 262, X(104), 254, X(118), 256, X(128), 268], '#7a34d0'); } // gold edges over the wings
      for (const s of [0, 1]) { const X = (q: number) => (s ? RW - q : q); poly(c, [X(0), 0, X(34), 0, X(8), PANEL, X(0), PANEL], '#181818'); poly(c, [X(34), 0, X(38), 0, X(12), PANEL, X(8), PANEL], '#404448'); }
      const st = car.steer * 4.5; for (let i = -46; i <= 46; i++) { const a = -Math.PI / 2 + i * 0.025, x = WHEEL + Math.cos(a) * 92, y = 352 + Math.sin(a) * 84; if (y < PANEL + 2) { disc(c, Math.round(x), Math.round(y), 5, TRIM[g.carName][2]); } }
      for (let i = -46; i <= 46; i++) { const a = -Math.PI / 2 + i * 0.025, x = WHEEL + Math.cos(a) * 94, y = 352 + Math.sin(a) * 86; if (y < PANEL) { c.fillStyle = TRIM[g.carName][3]; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); } }
      const k = -Math.PI / 2 + clamp(st, -0.8, 0.8); disc(c, Math.round(WHEEL + Math.cos(k) * 92), Math.round(352 + Math.sin(k) * 84), 5, YEL);
    }
    c.drawImage(this.panels[g.carName], 0, 0); c.drawImage(this.map(g.leap ? g.leap.spec.road : g.duel ? g.duel.spec.route : g.timed || g.race ? g.race?.route ?? g.course : null, 76, 72), MAPX, 304);
    const L = g.leap, K = L?.ahead(car.pos) ?? g.duel?.jump ?? (g.pipe?.takes ? { min: 0, max: 999, targets: [{ kph: g.pipe.takes }] } : null); if (K) for (let k = K.min; k <= 240; k += 2) { const a = this.ang(k / 240); c.fillStyle = ((T) => T ? T.some((t) => k > t.kph[0] && k < t.kph[1]) : k < (car.firm > 1 ? (K as Partial<Leapt>).hard ?? K.max : K.max))((K as Partial<Leapt>).targets) ? GRN : RED; c.fillRect(Math.round(KPH + Math.cos(a) * 33), Math.round(341 + Math.sin(a) * 33), 3, 3); } // speeds the next jump takes, and where it blows up
    for (const [x, q] of [[RPM, car.rpm / 8000], [KPH, kmh / 240]]) { const a = this.ang(clamp(q, 0, 1.02)); line(c, x, 341, x + Math.cos(a) * 32, 341 + Math.sin(a) * 32, RED, 2); disc(c, x, 341, 4, RED); }
    text(c, String(Math.round(kmh)), KPH, 353, WHT, 1, 'c');
    const r = g.race, D = g.duel; if (D) { c.fillStyle = BLK; c.fillRect(INFO, 304, 108, 72); text(c, 'TIME', L0, 307, CYN); text(c, fmt(Math.max(0, D.t)), R0, 318, WHT, 1, 'r'); text(c, 'BEST WIN', L0, 331, CYN); const b = g.duelBest[D.name]; text(c, b ? fmt(b) : '-:--.--', R0, 342, WHT, 1, 'r'); text(c, D instanceof Pack ? D.focus.name : D.spec.rival.name, L0, 355, this.foeInk()); text(c, `${D.lead ? '+' : '-'}${Math.round(Math.abs(D.gap))}M`, R0, 366, WHT, 1, 'r'); }
    else if (L) { c.fillStyle = BLK; c.fillRect(INFO, 304, 108, 72); [['TOTAL', sum(L.name, L.total)], ['BEST', g.leapBest[L.name] ? sum(L.name, g.leapBest[L.name]!) : '---'], ['TIME', fmt(L.left)]].forEach(([k, v], i) => { text(c, k, L0, 307 + i * 24, CYN); text(c, v, R0, 318 + i * 24, WHT, 1, 'r'); }); }
    else text(c, String(g.score), R0, 318, WHT, 1, 'r');
    if (g.free) { c.fillStyle = BLK; c.fillRect(INFO, 304, 108, 72); text(c, 'EVENTS', L0, 313, CYN); text(c, `${g.bays.filter((b) => !b.extra && g.done(b.name)).length}/${g.bays.filter((b) => !b.extra).length}`, R0, 325, WHT, 1, 'r'); text(c, 'CAR', L0, 346, CYN); text(c, CARS[g.carName].title, R0, 358, INK[g.carName], 1, 'r'); }
    else if (!D && !L) text(c, r && !r.pre ? fmt(r.t) : '-:--.--', R0, 342, WHT, 1, 'r');
    if (D || L) { /* drawn above */ } else if (r?.duel) { text(c, 'CHALLENGER', L0, 355, RED); text(c, fmt(g.rivalTime(r.duel)), R0, 366, WHT, 1, 'r'); }
    else if (r) { const q = g.laps ? g.best[r.route] : g.par[r.route].qualify; text(c, g.laps ? 'BEST' : 'BEAT', L0, 355, CYN); text(c, q ? fmt(q) : '-:--.--', R0, 366, WHT, 1, 'r'); }
    text(c, car.gear < 0 ? 'R' : String(car.gear), GEAR + 29, 324, car.rpm > 6800 && car.manual && blink ? RED : YEL, 4, 'c'); text(c, car.manual ? 'MANUAL' : 'AUTO', GEAR + 29, 364, GRN, 1, 'c');
    if (g.herd) { c.fillStyle = BLK; c.fillRect(INFO, 304, 108, 72); text(c, 'COWS IN', L0, 313, CYN); text(c, `${g.herd.count}/${g.herd.beasts.length}`, R0, 325, WHT, 1, 'r'); text(c, 'TIME LEFT', L0, 346, CYN); text(c, g.herd.left.toFixed(1), R0, 358, WHT, 1, 'r');}
    if (g.bowl) { c.fillStyle = BLK; c.fillRect(INFO, 304, 108, 72); text(c, 'PINS DOWN', L0, 313, CYN); text(c, `${g.bowl.down}/${g.bowl.pins.length}`, R0, 325, WHT, 1, 'r'); text(c, 'TIME LEFT', L0, 346, CYN); text(c, g.bowl.left.toFixed(1), R0, 358, WHT, 1, 'r'); }
    if (g.pipe) { c.fillStyle = BLK; c.fillRect(INFO, 304, 108, 72); text(c, 'RIGS PASSED', L0, 313, CYN); text(c, `${g.pipe.passed}/${g.pipe.rigs.length}`, R0, 325, WHT, 1, 'r'); text(c, 'TIME', L0, 346, CYN); text(c, fmt(Math.max(0, g.pipe.t)), R0, 358, WHT, 1, 'r'); }
    if (g.fish) { c.fillStyle = BLK; c.fillRect(INFO, 304, 108, 72); text(c, 'CRATES', L0, 313, CYN); text(c, `${g.fish.count}/${FISH.crates}`, R0, 325, WHT, 1, 'r'); text(c, 'TIME LEFT', L0, 346, CYN); text(c, g.fish.left.toFixed(1), R0, 358, WHT, 1, 'r'); }
    const dot = (p: { x: number; z: number }, q: string, s = 2) => { c.fillStyle = q; c.fillRect(Math.round(this.mx(p.x) - s / 2), Math.round(this.mz(p.z) - s / 2), s, s); };
    if (g.rival) dot(g.rival.pos, CYN, 4); if (D) { dot(D.finish.p, GRN, 3); for (const f of D.foes) dot(f.car.pos, D instanceof Pack ? this.foeInk(f.own) : foe, 4); } if (g.free) for (const b of g.bays) { if (g.done(b.name) || g.needs(b.name).length) continue; /* only where there is something to do now; the county map has them all */ dot(b.f.p, BLK, 9); dot(b.f.p, b.extra ? BRN : blink ? RED : '#901008', 7); } { // the car: an arrowhead the way it points, white on black so that it stands out from roads and marks
      const f = car.fwd, m = Math.hypot(f.x, f.z) || 1, u = f.x / m, v = f.z / m, x = this.mx(car.pos.x), z = this.mz(car.pos.z), T = (k: number) => [[6, 0], [-4, 4.5], [-2, 0], [-4, -4.5]].flatMap(([a, b]) => [x + (u * a - v * b) * k, z + (v * a + u * b) * k]);
      poly(c, T(1.45), BLK); poly(c, T(1), WHT);
    } c.restore();
  }
  /** Result stays up long enough to be read before ENTER counts. */
  get settled() { return this.doneT > 0.8; }
  private doneT = 0;
  /** What ESC does at a result. */
  private get esc() { return `ESC: ${this.a.event ? 'MENU' : 'LEAVE'}`; }
  /** A small mirror, up only while somebody is close behind: which side, and how near. */
  private glance(y: number, gap: number, side: number, ink: string) {
    const c = this.c, x = 256 - 48; c.fillStyle = BLK; c.fillRect(x - 2, y, 100, 24); c.fillStyle = '#30343c'; c.fillRect(x, y + 2, 96, 20); const s = Math.round(clamp(150 / (gap + 6), 4, 17)), q = 256 + clamp(side * 6, -40, 40); c.fillStyle = ink; c.fillRect(Math.round(q - s * 0.8), y + 21 - s, Math.round(s * 1.6), s); c.fillStyle = WHT; for (const k of [-1, 1]) c.fillRect(Math.round(q + k * s * 0.5) - 1, y + 21 - Math.ceil(s / 2), 2, 2);
  }
  private duel(dt: number) {
    const c = this.c, g = this.g, d = g.duel!, pack = d instanceof Pack ? d : null, name = pack ? pack.focus.name : d.spec.rival.name, gap = d.gap, m = `${Math.abs(gap) < 9.95 ? Math.abs(gap).toFixed(1) : Math.round(Math.abs(gap))}M`; this.doneT = d.phase === 'done' ? this.doneT + dt : 0;
    if (d.phase === 'grid') {
      this.lights(d.t);
      text(c, d.spec.title, 256, 26, YEL, 3, 'c', BLK); text(c, pack ? 'YOU  VS  FLINT, BUCK, GUS' : `YOU  VS  ${name}`, 256, 60, WHT, 2, 'c', BLK); if (d.spec.hint) text(c, d.spec.hint, 256, 79, WHT, 1, 'c', BLK); return;
    }
    if (d.phase === 'done') {
      if (pack) { this.standings(pack); return; }
      this.card(d.win);
      text(c, d.win ? 'YOU WIN!' : `${name} WINS`, 256, 74, d.win ? YEL : RED, 4, 'c'); const best = g.duelBest[d.name];
      [[d.win ? 'TIME' : `${name}'S TIME`, fmt(d.t)], [d.win ? 'WON BY' : 'BEHIND BY', m], ['BEST WIN', best ? fmt(best) : '-:--.--']].forEach(([k, v], i) => { text(c, k, 136, 122 + i * 20, CYN); text(c, v, 376, 122 + i * 20, WHT, 1, 'r'); });
      if (this.settled && this.T % 1 < 0.7) text(c, `ENTER: RACE AGAIN   ${this.esc}`, 256, 204, WHT, 1, 'c');
      if (d.prize) { text(c, `${CARS[d.spec.prize!].title} IS YOURS!`, 256, 178, GRN, 1, 'c'); text(c, this.a.event ? 'DRIVE IT IN FREE' : 'LEAVE AND YOU ARE IN IT', 256, 190, WHT, 1, 'c'); } else if (d.win && d.spec.won) text(c, d.spec.won, 256, 182, GRN, 1, 'c'); return;
    }
    text(c, ORDINAL[d.place - 1], 74 - OX, 12, d.place === 1 ? YEL : WHT, 4, 'c', BLK); text(c, `${name} ${d.lead ? '+' : '-'}${m}`, 74 - OX, 46, CYN, 1, 'c', BLK); if (g.car.draft > 0.5) text(c, 'SLIPSTREAM', 74 - OX, 60, GRN, 1, 'c', BLK);
    if (d.spec.head < 0 || pack) this.mirror(d);
    else if (gap > 2 && gap < 45 && d.out === 0) { // what the mirror would show: which side it is on, and how close
      this.glance(8, gap, d.it.lane - d.me.lane, this.foeInk());
    }
    if ((d.missed || g.lost > 1.5) && this.T % 0.5 < 0.34) text(c, d.missed ? 'MISSED THE GATE - PRESS R' : 'OFF COURSE - PRESS R', 256, 62, RED, 2, 'c', BLK);
  }
  /** Wide mirror of a race that is defended: the road behind, and the rival where he is on it. */
  /** The result of the final: everyone in the order they came in, and for a win the car and the title. */
  private standings(d: Pack) {
    const c = this.c, g = this.g, best = g.duelBest[d.name]; this.card(d.win); text(c, d.win ? 'YOU WIN!' : `YOU ARE ${ORDINAL[d.place - 1]}`, 256, d.win ? 66 : 70, d.win ? YEL : RED, d.win ? 4 : 3, 'c');
    d.order.forEach((q, i) => { const y = 106 + i * 15, me = q.name === 'YOU'; text(c, ORDINAL[i], 176, y, WHT); text(c, q.name, 226, y, me ? WHT : this.foeInk(q.own)); if (me) { c.fillStyle = YEL; c.fillRect(164, y, 5, 7); c.fillRect(343, y, 5, 7); } });
    if (d.win) { text(c, 'TIME', 136, 169, CYN); text(c, fmt(d.t), 246, 169, WHT, 1, 'r'); } text(c, 'BEST WIN', 266, 169, CYN); text(c, best ? fmt(best) : '-:--.--', 376, 169, WHT, 1, 'r');
    if (d.win) text(c, 'FASTEST DRIVER IN THE COUNTY', 256, 183, GRN, 1, 'c'); if (d.prize) text(c, `${CARS[d.spec.prize!].title} IS YOURS!`, 256, 194, GRN, 1, 'c');
    if (this.settled && this.T % 1 < 0.7) text(c, `ENTER: RACE AGAIN   ${this.esc}`, 256, 208, WHT, 1, 'c');
  }
  private mirror(d: Duel) {
    const c = this.c, W = 168, H = 36, x = 256 - W / 2, y = 8, X = (lane: number, k: number) => 256 + clamp((lane - d.me.lane * 0.6) * k, -W / 2 - 30, W / 2 + 30);
    c.fillStyle = BLK; c.fillRect(x - 2, y - 2, W + 4, H + 4); c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip(); c.fillStyle = '#7888a0'; c.fillRect(x, y, W, 10); c.fillStyle = '#80583c'; c.fillRect(x, y + 10, W, H - 10);
    poly(c, [X(-6, 1.2), y + 10, X(6, 1.2), y + 10, X(6, 13), y + H, X(-6, 13), y + H], '#4a4e58');
    for (const f of [...d.foes].sort((a: Foe, b: Foe) => a.it.s - b.it.s)) { // the nearer, the lower and the larger
      const gap = d.me.s - f.it.s; if (gap <= 1 || gap >= 70 || f.out > 0) continue; const n = clamp(8 / (gap + 4), 0.1, 1), k = 1.2 + 11.8 * n, w = Math.max(4, 1.9 * k), h = w * 0.62, q = Math.round(X(f.it.lane, k)), b = Math.round(y + 10 + (H - 10) * Math.min(1, n * 1.05)); c.fillStyle = this.foeInk(f.own); c.fillRect(Math.round(q - w / 2), Math.round(b - h), Math.round(w), Math.round(h)); c.fillStyle = '#24303c'; c.fillRect(Math.round(q - w * 0.36), Math.round(b - h * 0.92), Math.round(w * 0.72), Math.max(1, Math.round(h * 0.34))); c.fillStyle = '#ffffc0'; const l = Math.max(1, Math.round(w * 0.14)); for (const s of [-1, 1]) c.fillRect(Math.round(q + s * w * 0.36 - l / 2), Math.round(b - h * 0.45), l, l);
    }
    c.restore();
  }
  private leap(dt: number) {
    const c = this.c, g = this.g, l = g.leap!, best = g.leapBest[l.name]; this.doneT = l.phase === 'done' ? this.doneT + dt : 0;
    if (l.phase === 'grid') { this.lights(l.t); text(c, l.spec.title, 256, 26, YEL, 3, 'c', BLK); text(c, `${l.marks.length} ${l.spec.noun} - ${l.spec.brief[0]}`, 256, 60, WHT, 1, 'c', BLK); text(c, l.spec.brief[1], 256, 74, WHT, 1, 'c', BLK); return; }
    if (l.phase === 'done') {
      const name = ['NO MEDAL', 'BRONZE', 'SILVER', 'GOLD'][l.medal], next = l.spec.medals[l.medal]; this.card(l.medal > 0); text(c, name, 256, 70, [GRY, '#e08840', '#d8e0f0', YEL][l.medal], 4, 'c');
      text(c, sum(l.name, l.total), 256, 106, WHT, 3, 'c'); if (l.record && this.T % 0.5 < 0.34) text(c, 'NEW BEST', 256, 134, GRN, 1, 'c'); if (!l.record && best) text(c, `BEST ${sum(l.name, best)}`, 256, 134, CYN, 1, 'c');
      this.strip(150); if (next) text(c, `${['BRONZE', 'SILVER', 'GOLD'][l.medal]} AT ${next}${l.spec.unit === 'M' ? 'M' : ' PTS'}`, 256, 184, CYN, 1, 'c'); if (this.settled && this.T % 1 < 0.7) text(c, `ENTER: AGAIN   ${this.esc}`, 256, 204, WHT, 1, 'c'); return;
    }
    const k = l.ahead(g.car.pos), lead = g.leapLead; text(c, 'TOTAL', 74 - OX, 8, WHT, 1, 'c', BLK); text(c, sum(l.name, l.total), 74 - OX, 20, YEL, 2, 'c', BLK); if (lead !== null) text(c, `${lead < 0 ? '-' : '+'}${sum(l.name, Math.abs(lead))}`, 74 - OX, 40, lead < 0 ? RED : GRN, 1, 'c', BLK);
    if (l.turn) { if (this.T % 0.6 < 0.42) text(c, 'TURN ROUND', 256, 10, YEL, 3, 'c', BLK); text(c, 'BACK THROUGH BOTH LOOPS', 256, 36, WHT, 1, 'c', BLK); } else if (k && !l.pending) { text(c, `${k.slot + 1} ${k.name}`, 256, 10, WHT, 2, 'c', BLK); text(c, k.top ? `${k.top} KPH AT THE TOP` : k.targets ? k.targets.length > 1 ? 'NEAR 100 OR FAR 200' : `TARGET ${k.targets[0].lane < -1 ? 'LEFT' : k.targets[0].lane > 1 ? 'RIGHT' : 'MIDDLE'}` : `${Math.ceil((k.min + 1) / 5) * 5}-${Math.floor(((g.car.firm > 1 ? k.hard ?? k.max : k.max) - 1) / 5) * 5} KPH`, 256, 30, GRN, 1, 'c', BLK); }
    if (l.left < 20 && this.T % 0.3 < 0.2) { text(c, 'TIME', 440 + OX, 8, WHT, 1, 'c', BLK); text(c, String(Math.ceil(l.left)), 440 + OX, 19, l.left < 10 ? RED : YEL, 4, 'c', BLK); }
    if (g.lost > 1.5 && this.T % 0.5 < 0.34) text(c, 'OFF COURSE - PRESS R', 256, 62, RED, 2, 'c', BLK);
  }
  /** Metres of every jump, side by side. */
  /** The pasture from above, at the top right, since a driver sees neither beside nor behind: pen, cows, car. */
  private plan() {
    const c = this.c, g = this.g, h = g.herd!, P = PASTURE, k = 144 / (P.x1 - P.x0), x0 = 512 + OX - 44 - 144, y0 = 10, X = (x: number) => Math.round(x0 + (x - P.x0) * k), Z = (z: number) => Math.round(y0 + (z - P.z0) * k);
    c.fillStyle = BLK; c.fillRect(x0 - 2, y0 - 2, 148, Math.round((P.z1 - P.z0) * k) + 4); c.fillStyle = '#205020'; c.fillRect(x0, Z(P.z0), 144, Math.round((P.z1 - P.z0) * k)); c.fillStyle = WHT; const l = X(PEN.x0), r = X(PEN.x1), t = Z(PEN.z0), b = Z(PEN.z1), a = Z(PEN.gate[0]), e = Z(PEN.gate[1]); for (const [x, y, w, d] of [[l, t, r - l, 1], [l, b, r - l + 1, 1], [l, t, 1, b - t], [r, t, 1, a - t], [r, e, 1, b - e]]) c.fillRect(x, y, w, d);
    for (const q of h.beasts) { c.fillStyle = q.in ? GRN : q.wild > 0 ? RED : WHT; c.fillRect(X(q.cow.x) - 2, Z(q.cow.z) - 2, 4, 4); }
    const f = g.car.fwd, x = clamp(X(g.car.pos.x), x0, x0 + 144), y = clamp(Z(g.car.pos.z), y0, Z(P.z1)), T = (u: number, v: number) => [x + f.x * u - f.z * v, y + f.z * u + f.x * v]; poly(c, [...T(7, 0), ...T(-4, 4), ...T(-4, -4)], YEL);
  }
  /** Both ways to the farms from above, the goal and the car. */
  private roads() {
    const c = this.c, g = this.g, W = g.fish!.ways, k = 150 / 2000, x0 = 512 + OX - 44 - 150, y0 = 10, X = (x: number) => x0 + (x + 1030) * k, Z = (z: number) => y0 + 12 + (z - 50) * k; c.fillStyle = BLK; c.fillRect(x0 - 4, y0 - 2, 158, 74);
    for (const [F, q] of [[W.county, WHT], [W.coast, ORG]] as const) for (let i = 0; i < F.length - 1; i += 5) { const a = F[i].p, b = F[Math.min(i + 5, F.length - 1)].p; line(c, X(a.x), Z(a.z), X(b.x), Z(b.z), q, 1); }
    const e = g.fish!.goal.p, p = g.car.pos; c.fillStyle = GRN; c.fillRect(X(e.x) - 3, Z(e.z) - 3, 7, 7); text(c, 'FARMS', X(e.x) + 7, Z(e.z) - 9, GRN); c.fillStyle = this.T % 0.4 < 0.2 ? YEL : RED; c.fillRect(X(p.x) - 2, Z(p.z) - 2, 5, 5);
  }
  /** The crates in the back, as seen from behind, and a ring with the lean in it: outside the ring they go. */
  private crates() {
    const c = this.c, f = this.g.fish!, s = f.stack, q = s.strain, hot = q > 1 ? RED : q > 0.75 ? YEL : '#d8a060', x0 = 74 - OX, y0 = 112; c.fillStyle = BLK; c.fillRect(x0 - 62, 8, 124, 160);
    text(c, String(s.n), x0 - 24, 14, f.since < 1 && this.T % 0.2 < 0.12 ? RED : WHT, 4, 'c'); text(c, 'CRATES', x0 + 28, 26, CYN, 1, 'c'); c.fillStyle = GRY; c.fillRect(x0 - 40, y0, 80, 3);
    for (let i = 0; i < s.n; i++) { const row = Math.floor(i / 3), x = Math.round(x0 - 33 + (i % 3) * 22 + s.side * row * 9), y = y0 - 15 - row * 15; c.fillStyle = hot; c.fillRect(x, y, 21, 14); c.fillStyle = BLK; c.fillRect(x + 2, y + 6, 17, 2); }
    const cx = x0, cy = 142, R = 18; for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; c.fillStyle = q > 1 ? RED : WHT; c.fillRect(Math.round(cx + Math.cos(a) * R) - 1, Math.round(cy + Math.sin(a) * R) - 1, 2, 2); } const m = Math.min(1, 1.3 / Math.max(q, 0.01)) / s.bears; disc(c, cx + s.side * m * R, cy - s.long * m * R, 4, hot);
  }
  private fish(dt: number) {
    const c = this.c, f = this.g.fish!; this.doneT = f.phase === 'done' ? this.doneT + dt : 0;
    if (f.phase === 'grid') { this.lights(f.t); this.roads(); this.crates(); text(c, 'FRESH FISH', 256, 26, YEL, 3, 'c', BLK); text(c, `${FISH.crates} CRATES, ${FISH.time} SECONDS`, 256, 60, WHT, 2, 'c', BLK); text(c, 'EASY ROUND BENDS. EASY ON THE BRAKE.', 256, 79, WHT, 1, 'c', BLK); return; }
    if (f.phase === 'done') {
      const m = f.medal; this.card(m > 0); text(c, m ? ['BRONZE', 'SILVER', 'GOLD'][m - 1] : f.arrived ? 'NO MEDAL' : f.count ? 'TOO LATE' : 'ALL LOST', 256, 74, m ? YEL : RED, 4, 'c'); [['CRATES', `${f.count} OF ${FISH.crates}`], ['TIME', fmt(Math.min(f.t, FISH.time))], ['BEST', cows(this.g.fishBest)], ['MEDALS FROM', FISH.medals.join('  ')]].forEach(([k, v], i) => { text(c, k, 136, 116 + i * 16, CYN); text(c, v, 376, 116 + i * 16, WHT, 1, 'r'); }); if (f.first) this.won('van'); else if (f.record) text(c, 'NEW BEST', 256, 186, GRN, 1, 'c');
      if (this.settled && this.T % 1 < 0.7) text(c, `ENTER: GO AGAIN   ${this.esc}`, 256, 204, WHT, 1, 'c'); return;
    }
    const s = Math.ceil(f.left); text(c, String(s), 256, 12, s <= 10 ? RED : WHT, 4, 'c', BLK); this.roads(); this.crates(); if (f.since < 1.2) text(c, f.lost > 1 ? `${f.lost} CRATES GONE` : 'A CRATE GONE', 256, 52, RED, 2, 'c', BLK);
  }
  /** The first medal of an extra: the car it brings. */
  private won(n: CarName) { text(this.c, `${CARS[n].title} IS YOURS! ${this.a.event ? '' : 'LEAVE AND YOU ARE IN IT'}`.trim(), 256, 186, GRN, 1, 'c'); }
  private herd(dt: number) {
    const c = this.c, h = this.g.herd!, all = h.beasts.length; this.doneT = h.phase === 'done' ? this.doneT + dt : 0;
    if (h.phase === 'grid') { this.lights(h.t); this.plan(); text(c, 'ROUND UP', 256, 26, YEL, 3, 'c', BLK); text(c, `${all} COWS, ${HERD.time} SECONDS`, 256, 60, WHT, 2, 'c', BLK); text(c, 'THEY WALK AWAY FROM YOU. GO EASY.', 256, 79, WHT, 1, 'c', BLK); return; }
    if (h.phase === 'done') {
      const m = h.medal; this.card(m > 0); text(c, m ? ['BRONZE', 'SILVER', 'GOLD'][m - 1] : 'NO MEDAL', 256, 74, m ? YEL : RED, 4, 'c'); [['COWS IN', `${h.count} OF ${all}`], ['TIME', fmt(Math.min(h.t, HERD.time))], ['BEST', cows(this.g.herdBest)], ['MEDALS FROM', HERD.medals.join('  ')]].forEach(([k, v], i) => { text(c, k, 136, 116 + i * 16, CYN); text(c, v, 376, 116 + i * 16, WHT, 1, 'r'); }); if (h.first) this.won('pickup'); else if (h.record) text(c, 'NEW BEST', 256, 186, GRN, 1, 'c');
      if (this.settled && this.T % 1 < 0.7) text(c, `ENTER: GO AGAIN   ${this.esc}`, 256, 204, WHT, 1, 'c'); return;
    }
    text(c, `${h.count}/${all}`, 74 - OX, 12, h.count === all ? YEL : WHT, 4, 'c', BLK); text(c, 'COWS IN', 74 - OX, 46, CYN, 1, 'c', BLK); const s = Math.ceil(h.left); text(c, String(s), 256, 12, s <= 10 ? RED : WHT, 4, 'c', BLK); this.plan();
  }
  /** The green from above: pins still up, racks that went at once, the car. */
  private green() {
    const c = this.c, g = this.g, b = g.bowl!, G = GREEN, k = 0.72, w = Math.round((G.x1 - G.x0) * k), h = Math.round((G.z1 - G.z0) * k), x0 = 512 + OX - 44 - w, y0 = 10, X = (x: number) => Math.round(x0 + (x - G.x0) * k), Z = (z: number) => Math.round(y0 + (z - G.z0) * k); c.fillStyle = BLK; c.fillRect(x0 - 2, y0 - 2, w + 4, h + 4); c.fillStyle = '#205020'; c.fillRect(x0, y0, w, h);
    RACKS.forEach((r, i) => { if (!b.clear[i]) return; const m = (n: 0 | 1) => r.pins.reduce((s, p) => s + p[n], 0) / r.pins.length; text(c, b.strikes[i] ? 'X2' : 'OK', X(m(0)), Z(m(1)) - 3, b.strikes[i] ? YEL : GRN, 1, 'c'); });
    c.fillStyle = WHT; for (const p of b.pins) if (!p.down) c.fillRect(clamp(X(p.x), x0, x0 + w - 2), clamp(Z(p.z), y0, y0 + h - 2), 2, 2);
    const f = g.car.fwd, x = clamp(X(g.car.pos.x), x0, x0 + w), y = clamp(Z(g.car.pos.z), y0, y0 + h), T = (u: number, v: number) => [x + f.x * u - f.z * v, y + f.z * u + f.x * v]; poly(c, [...T(6, 0), ...T(-4, 4), ...T(-4, -4)], ORG);
  }
  private bowl(dt: number) {
    const c = this.c, b = this.g.bowl!; this.doneT = b.phase === 'done' ? this.doneT + dt : 0;
    if (b.phase === 'grid') { this.lights(b.t); this.green(); text(c, 'BOWL OVER', 256, 26, YEL, 3, 'c', BLK); text(c, 'ALL AT ONCE: X 2', 256, 60, WHT, 2, 'c', BLK); text(c, 'HANDBRAKE: A CAR IS WIDER SIDEWAYS', 256, 79, WHT, 1, 'c', BLK); return; }
    if (b.phase === 'done') {
      const m = b.medal; this.card(m > 0); text(c, m ? ['BRONZE', 'SILVER', 'GOLD'][m - 1] : 'NO MEDAL', 256, 72, m ? YEL : RED, 4, 'c'); [['POINTS', `${b.score} OF ${Bowl.most}`], ['PINS DOWN', `${b.down} OF ${b.pins.length}`], ['RACKS AT ONCE', `${b.strikes.filter(Boolean).length} OF ${RACKS.length}`], ['BEST', cows(this.g.bowlBest)], ['MEDALS FROM', BOWL.medals.join('  ')]].forEach(([k, v], i) => { text(c, k, 136, 110 + i * 15, CYN); text(c, v, 376, 110 + i * 15, WHT, 1, 'r'); }); if (b.first) this.won('rod'); else if (b.record) text(c, 'NEW BEST', 256, 188, GRN, 1, 'c');
      if (this.settled && this.T % 1 < 0.7) text(c, `ENTER: GO AGAIN   ${this.esc}`, 256, 204, WHT, 1, 'c'); return;
    }
    text(c, String(b.score), 74 - OX, 12, YEL, 4, 'c', BLK); text(c, 'POINTS', 74 - OX, 46, CYN, 1, 'c', BLK); const s = Math.ceil(b.left); text(c, String(s), 256, 12, s <= 10 ? RED : WHT, 4, 'c', BLK); this.green();
  }
  /** WATERWORKS: time left, then the medal. */
  private pipe(dt: number) {
    const c = this.c, p = this.g.pipe!, best = this.g.pipeBest; this.doneT = p.phase === 'done' ? this.doneT + dt : 0;
    if (p.phase === 'grid') { this.lights(p.t); text(c, 'WATERWORKS', 256, 26, YEL, 3, 'c', BLK); text(c, 'PASS THEM UP THE WALL', 256, 60, WHT, 2, 'c', BLK); return; }
    if (p.phase === 'done') {
      const m = p.medal, next = PIPE.medals[m]; this.card(m > 0); text(c, p.arrived ? ['NO MEDAL', 'BRONZE', 'SILVER', 'GOLD'][m] : 'TIME UP', 256, 74, p.arrived ? [GRY, '#e08840', '#d8e0f0', YEL][m] : RED, 4, 'c'); [['TIME', fmt(p.t)], ['BEST', best === null ? '-:--.--' : fmt(best)], ['RIGS PASSED', `${p.passed} OF ${p.rigs.length}`], ['WRECKS', String(p.wrecks)]].forEach(([k, v], i) => { text(c, k, 136, 116 + i * 16, CYN); text(c, v, 376, 116 + i * 16, WHT, 1, 'r'); }); text(c, [p.record ? 'NEW BEST' : '', next ? `${['BRONZE', 'SILVER', 'GOLD'][m]} AT ${fmt(next)}` : ''].filter(Boolean).join('   '), 256, 186, p.record ? GRN : CYN, 1, 'c');
      if (this.settled && this.T % 1 < 0.7) text(c, `ENTER: GO AGAIN   ${this.esc}`, 256, 204, WHT, 1, 'c'); return;
    }
    const s = Math.ceil(p.left); text(c, String(s), 256, 12, s <= 10 ? RED : WHT, 4, 'c', BLK);
  }
  private strip(y: number) { const c = this.c, l = this.g.leap!; l.marks.forEach((m, i) => { const x = 256 - l.marks.length * 21 + i * 42 + 3; c.fillStyle = m ? '#186030' : m === null ? '#303840' : '#702018'; c.fillRect(x, y, 38, 24); text(c, String(i + 1), x + 19, y + 3, '#d0e0f0', 1, 'c'); text(c, m === null ? '-' : m ? (l.spec.unit === 'M' ? m.toFixed(1) : String(m)) : 'X', x + 19, y + 13, WHT, 1, 'c'); }); }
  /** Way to the nearest event not done yet, as the crow flies. */
  private guide() {
    const c = this.c, g = this.g, p = g.car.pos, d = (f: Frame) => Math.hypot(f.p.x - p.x, f.p.z - p.z), b = g.bays.filter((q) => !q.extra && !g.done(q.name) && !g.needs(q.name).length).sort((x, y) => d(x.f) - d(y.f))[0]; if (!b) return; const m = d(b.f), a = Math.atan2(b.f.p.z - p.z, b.f.p.x - p.x) - Math.atan2(g.car.fwd.z, g.car.fwd.x) - Math.PI / 2;
    const P = (x: number, y: number) => [32 - OX + Math.cos(a) * x - Math.sin(a) * y, 36 + Math.sin(a) * x + Math.cos(a) * y], T = [...P(11, 0), ...P(-7, 7), ...P(-3, 0), ...P(-7, -7)]; poly(c, T.map((v) => v + 2), BLK); poly(c, T, ORG);
    text(c, b.title, 50 - OX, 28, WHT, 1, 'l', BLK); text(c, m < 950 ? `${Math.round(m / 10) * 10}M` : `${(m / 1000).toFixed(1)}KM`, 50 - OX, 40, CYN, 1, 'l', BLK);
  }
  private stopCard() {
    const c = this.c, g = this.g, b = g.stop!, k = CARS[g.carName], duel = g.records[g.carName].duels, leap = g.records[g.carName].leaps, race = b.name in DUELS, mine = duel[b.name as DuelName], best = b.name === 'herd' ? cows(g.herdBest) : b.name === 'fish' ? cows(g.fishBest) : b.name === 'bowl' ? cows(g.bowlBest) : b.name === 'pipe' ? (g.pipeBest === null ? '-:--.--' : fmt(g.pipeBest)) : race ? (mine ? fmt(mine) : '-:--.--') : leap[b.name as LeapName] ? sum(b.name as LeapName, leap[b.name as LeapName]!) : '---'; this.card(true);
    text(c, b.title, 256, 68, YEL, 3, 'c'); b.lines.forEach((l, i) => text(c, l, 256, 98 + i * 13, WHT, 1, 'c')); text(c, race && g.done(b.name) ? 'BEAT YOUR BEST TIME' : b.prize, 256, 128, GRN, 1, 'c'); if (STUNTS.includes(b.name) && !g.won('dare')) text(c, `ALL ${STUNTS.length} STUNTS WIN A CAR: ${g.medals}/${STUNTS.length}`, 256, 141, CYN, 1, 'c');
    const needs = g.needs(b.name); if (needs.length) { text(c, 'STILL TO WIN FIRST:', 256, 144, CYN, 1, 'c'); needs.forEach((n, i) => text(c, DUELS[n].title, 256, 157 + i * 12, WHT, 1, 'c')); return; }
    text(c, 'CAR', 136, 159, CYN); text(c, k.title, 376, 159, INK[g.carName], 1, 'r'); text(c, b.extra ? 'BEST' : 'BEST IN IT', 136, 175, CYN); text(c, best, 376, 175, WHT, 1, 'r');
    if (this.T % 1 < 0.7) text(c, 'ENTER: START', 256, 198, YEL, 1, 'c');
  }
  private lights(t: number) { const c = this.c, lit = Math.min(3, 3 - Math.floor(Math.max(0, -t - 0.001))); c.fillStyle = BLK; c.fillRect(196, 92, 120, 44); for (let i = 0; i < 3; i++) disc(c, 218 + i * 38, 114, 14, i < lit ? RED : '#401810'); }
  private card(bright: boolean) { const c = this.c; c.fillStyle = BLK; c.fillRect(96, 56, 320, 168); c.fillStyle = bright ? YEL : GRY; for (const [x, y, w, h] of [[96, 56, 320, 3], [96, 221, 320, 3], [96, 56, 3, 168], [413, 56, 3, 168]]) c.fillRect(x, y, w, h); }
  private popups(dt: number) {
    const c = this.c; this.pops = this.pops.filter((p) => (p.t += dt) < 1.8); this.pops.forEach((p, i) => { if (p.t < 1.4 || p.t % 0.12 < 0.06) text(c, p.text, 256, 232 - i * 12, YEL, 1, 'c', BLK); });
    if (this.msg && (this.msg.t += dt) < 2.6) { const m = this.msg; if (m.tone !== 'good' || m.t % 0.24 < 0.17) text(c, m.text, 256, 84, m.tone === 'good' ? GRN : m.tone === 'bad' ? RED : WHT, 4, 'c', BLK); if (m.sub) text(c, m.sub, 256, 122, YEL, 1, 'c', BLK); }
  }

  private arrow(way: string, dist: number) {
    if (dist > 40 && this.T % 0.36 > 0.24) return; const c = this.c, m = way === 'left' ? -1 : 1, X = (q: number) => 432 + OX + q * m, up = [-7, 78, -7, 54, -18, 54, 0, 34, 18, 54, 7, 54, 7, 78], side = [-16, 78, -16, 56, -9, 49, 8, 49, 8, 38, 28, 55, 8, 72, 8, 61, -3, 61, -3, 78];
    for (const [d, q] of [[2, BLK], [0, YEL]] as const) poly(c, (way === 'ahead' ? up : side).map((v, i) => (i % 2 ? v : X(v)) + d), q);
  }

  // ---- full pages
  private fill(q: string) { this.c.fillStyle = q; this.c.fillRect(-OX, 0, RW, RH); }
  private logo(y: number) { const c = this.c; for (let i = 6; i > 0; i--) { text(c, 'GRAND', 256 + i, y + i, '#701000', 9, 'c'); text(c, 'DETOUR', 256 + i, y + 74 + i, '#701000', 9, 'c'); } text(c, 'GRAND', 256, y, ORG, 9, 'c'); text(c, 'DETOUR', 256, y + 74, YEL, 9, 'c'); }
  private prompt(y = 344) { const c = this.c; if (this.T % 1 < 0.62) text(c, 'PRESS ENTER', 256, y, WHT, 2, 'c', BLK); }
  private scores() {
    const c = this.c, a = this.a, q = [YEL, WHT, WHT, WHT, WHT]; this.fill('#000048'); text(c, "TODAY'S DRIVERS", 256, 34, ORG, 3, 'c', '#401000');
    a.table.forEach((e, i) => { const y = 92 + i * 30, me = a.phase === 'table' && i === a.rank, col = me && this.T % 0.3 < 0.15 ? RED : q[i]; text(c, `${i + 1}`, 104, y, col, 2); text(c, e.name, 168, y, col, 2); if (e.car) { c.fillStyle = INK[e.car]; c.fillRect(232, y + 3, 12, 8); } text(c, String(e.pts), 408, y, col, 2, 'r'); });
    text(c, 'BEST LAPS', 256, 254, CYN, 2, 'c'); COURSES.forEach((n, i) => { text(c, TITLES[n], 136, 280 + i * 13, WHT); const b = this.g.fastest(n); text(c, b ? fmt(b.t) : '-:--.--', 376, 280 + i * 13, WHT, 1, 'r'); if (b) { c.fillStyle = INK[b.car]; c.fillRect(384, 280 + i * 13, 9, 7); } });
  }
  /** How to drive: a page of the attract loop, and CONTROLS in the menu. */
  howto(menu = false) {
    const c = this.c; this.fill('#003018'); text(c, 'HOW TO DRIVE', 256, 26, YEL, 3, 'c', BLK);
    [['ARROWS', 'STEER / GAS / BRAKE'], ['SPACE', 'HAND BRAKE'], ['C', 'CHANGE VIEW'], ['Q  E', 'SHIFT (MANUAL)'], ['H', 'HORN (COWS ANSWER)'], ['R', 'BACK TO THE ROAD'], ['ENTER', 'START / AGAIN / SKIP REPLAY'], ['ESC  P', 'MENU: MAP, CAR, SETTINGS'], ['F', 'FULLSCREEN']].forEach(([k, v], i) => { text(c, k, 180, 94 + i * 26, CYN, 1, 'r'); text(c, v, 208, 94 + i * 26, WHT); });
    if (menu) text(c, 'ENTER: DRIVE   ESC: BACK', 256, 350, CYN, 1, 'c');
  }
  private select() {
    const c = this.c, a = this.a, s = a.step; this.fill(BLK); text(c, ['CHOOSE YOUR DRIVE', 'CHOOSE A COURSE', 'CHOOSE A CAR', 'CHOOSE TRANSMISSION'][s], 256, 36, WHT, 3, 'c'); text(c, `${s === 1 ? 'UP / DOWN' : 'LEFT / RIGHT'} TO CHOOSE - ENTER TO GO`, 256, 72, YEL, 1, 'c'); text(c, String(Math.max(0, Math.ceil(a.left))), 256, 96, RED, 3, 'c');
    if (s === 1) return this.coursePage(); if (s === 2) return this.carPage();
    const opt = s ? [['AUTO', ''], ['MANUAL', 'SHIFT WITH Q / E']] : [['RACE', ''], ['FREE', '']];
    opt.forEach(([t, u], i) => {
      const x = i ? 372 : 140, on = a.pick[s] === i, q = on ? YEL : '#a0a8b8'; if (on && this.T % 0.4 < 0.3) { for (const [px, py, w, h] of [[x - 92, 140, 184, 3], [x - 92, 293, 184, 3], [x - 92, 140, 3, 156], [x + 89, 140, 3, 156]]) { c.fillStyle = WHT; c.fillRect(px, py, w, h); } }
      text(c, t, x, 156, q, 4, 'c'); text(c, u, x, 194, on ? WHT : q, 1, 'c');
      if (s) { // shift gate
        for (const dx of i ? [-24, 0, 24] : [0]) line(c, x + dx, 218, x + dx, 270, q, 3); if (i) line(c, x - 24, 244, x + 24, 244, q, 3); (i ? [['1', -24, 214], ['2', -24, 268], ['3', 0, 214], ['4', 0, 268], ['5', 24, 214]] : [['D', 0, 214], ['R', 0, 268]]).forEach(([l, dx, y]) => { c.fillStyle = on ? '#b01810' : '#303440'; c.fillRect(x + (dx as number) - 8, (y as number) - 2, 17, 14); text(c, l as string, x + (dx as number) + 1, (y as number) + 1, WHT, 1, 'c'); });
      } else if (i) { c.fillStyle = WHT; c.fillRect(x - 24, 226, 44, 24); c.fillRect(x + 18, 218, 18, 16); c.fillStyle = BLK; c.fillRect(x - 16, 226, 14, 12); c.fillRect(x + 4, 236, 12, 14); c.fillRect(x + 24, 222, 3, 3); c.fillStyle = '#ff90a0'; c.fillRect(x + 30, 227, 8, 7); c.fillStyle = WHT; for (const d of [-22, -12, 6, 14]) c.fillRect(x + d, 250, 5, 16); }
      else { for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 8; xx++) { c.fillStyle = (xx + yy) % 2 ? WHT : '#202020'; c.fillRect(x - 32 + xx * 8, 216 + yy * 8, 8, 8); } c.fillStyle = GRY; c.fillRect(x - 36, 212, 4, 66); }
    });
  }
  private coursePage() {
    const c = this.c, a = this.a, g = this.g, n = COURSES[a.pick[1]], R = g.world.course.routes[n];
    c.fillStyle = '#0c2030'; c.fillRect(40, 126, 210, 204); c.drawImage(this.map(n, 198, 192, true), 46, 132);
    COURSES.forEach((k, i) => { const on = k === n; if (on) { c.fillStyle = '#b01810'; c.fillRect(272, 130 + i * 26, 210, 20); } text(c, TITLES[k], 280, 137 + i * 26, on ? YEL : GRY); });
    const level = LEVEL[n]; text(c, `${(R[R.length - 1].s / 1000).toFixed(1)} KM`, 280, 246, WHT, 2); text(c, 'LEVEL', 400, 242, CYN); for (let i = 0; i < 4; i++) { c.fillStyle = i < level ? RED : '#303848'; c.fillRect(400 + i * 13, 254, 10, 8); } const b = g.fastest(n); text(c, `BEST ${b ? fmt(b.t) : '-:--.--'}`, 280, 282, GRN); if (b) text(c, CARS[b.car].title, 482, 282, INK[b.car], 1, 'r');
  }
  private bodies = {} as Record<CarName, ReturnType<typeof carBody>>; private big: HTMLCanvasElement | null = null; private small = new Map<string, HTMLCanvasElement>();
  /** Every car there is: those not won yet stand in grey and say where to win them. */
  private carPage() {
    const c = this.c, g = this.g, a = this.a, n = a.choice, mine = g.owns(n), course = COURSES[a.pick[1]], best = g.bests[n][course], body = (k: CarName) => (this.bodies[k] ??= carBody(CARS[k], true)), sheet = (w: number, h: number) => { const m = document.createElement('canvas'); m.width = w; m.height = h; return m; };
    portrait((this.big ??= sheet(250, 122)), body(n), this.T * 0.7, 34, mine ? undefined : [92, 98, 112]); c.drawImage(this.big, 131, 116);
    text(c, CARS[n].title, 256, 246, mine ? INK[n] : '#a0a8b8', 2, 'c');
    if (mine) { text(c, CARS[n].note, 256, 268, WHT, 1, 'c'); text(c, `BEST ${best ? fmt(best) : '-:--.--'}`, 256, 282, GRN, 1, 'c'); } else { text(c, g.wonBy(n), 256, 268, YEL, 1, 'c'); }
    CAR_NAMES.forEach((k, i) => {
      const own = g.owns(k), id = `${k},${own}`, x = 256 + (i - 4) * 72; let m = this.small.get(id); if (!m) { m = sheet(76, 40); portrait(m, body(k), -0.6, 12.5, own ? undefined : [70, 76, 90]); this.small.set(id, m); }
      c.drawImage(m, x - 38, 306); if (k === n && this.T % 0.4 < 0.3) { c.fillStyle = WHT; for (const [px, py, w, h] of [[x - 35, 302, 70, 2], [x - 35, 348, 70, 2], [x - 35, 302, 2, 48], [x + 33, 302, 2, 48]]) c.fillRect(px, py, w, h); }
    });
  }
  private entry() {
    const c = this.c, a = this.a, n = LETTERS.length; this.fill('#280038'); text(c, 'GREAT DRIVING!', 256, 40, YEL, 3, 'c', BLK); text(c, `SCORE ${this.g.score}`, 256, 80, WHT, 2, 'c'); text(c, 'ENTER YOUR INITIALS', 256, 112, CYN, 1, 'c');
    for (let i = 0; i < 3; i++) { const x = 176 + i * 80, now = i === a.name.length, ch = now ? LETTERS[a.cur] : a.name[i] ?? ''; if (!now || this.T % 0.4 < 0.28) text(c, ch, x, 144, now ? YEL : WHT, 8, 'c'); c.fillStyle = now ? RED : GRY; c.fillRect(x - 26, 208, 52, 4); }
    for (let k = -6; k <= 6; k++) { const ch = LETTERS[(a.cur + k + n) % n]; text(c, ch === ' ' ? '_' : ch, 256 + k * 32, 246, k ? '#9080b0' : WHT, k ? 2 : 3, 'c'); }
    text(c, 'LEFT / RIGHT: LETTER   ENTER: SET   DOWN: ERASE', 256, 298, WHT, 1, 'c'); text(c, String(Math.ceil(a.left)), 256, 326, RED, 3, 'c');
  }
  /** The county map: places already driven past can be gone back to. */
  chart(sel: number) {
    const c = this.c, g = this.g, x0 = 24 - OX, y0 = 50, w = 318, h = 292, X = (x: number) => x0 + clamp((x + 1290) / 2280, 0, 1) * w, Z = (z: number) => y0 + clamp((z + 1210) / 2090, 0, 1) * h, L = 286, R = 652 - OX;
    this.fill(BLK); text(c, 'COUNTY MAP', 256, 16, ORG, 3, 'c'); c.fillStyle = '#0c2030'; c.fillRect(x0 - 4, y0 - 4, w + 8, h + 8); c.drawImage(this.map(null, w, h, true), x0, y0);
    const box = (x: number, y: number, s: number, q: string) => { c.fillStyle = q; c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); }, INKS = ['#ff7060', GRN, '#d8e0f0', YEL];
    for (const b of g.bays) { const x = X(b.f.p.x), y = Z(b.f.p.z); box(x, y, 11, BLK); box(x, y, 7, b.extra && !g.done(b.name) ? BRN : INKS[g.done(b.name)]); }
    g.places.forEach((p, i) => { const x = Math.round(X(p.f.p.x)), y = Math.round(Z(p.f.p.z)), on = i === sel; if (on) disc(c, x, y, 9, WHT); disc(c, x, y, 6, BLK); disc(c, x, y, 4, g.known.has(p.name) ? '#58a0ff' : '#687080'); });
    { const p = g.car.pos, a = Math.atan2(g.car.fwd.z, g.car.fwd.x), P = (u: number, v: number) => [X(p.x) + Math.cos(a) * u - Math.sin(a) * v, Z(p.z) + Math.sin(a) * u + Math.cos(a) * v]; poly(c, [...P(9, 0), ...P(-6, 6), ...P(-6, -6)], BLK); poly(c, [...P(7, 0), ...P(-4, 4), ...P(-4, -4)], CYN); }
    text(c, 'GO TO', L, 50, CYN); g.places.forEach((p, i) => { const y = 66 + i * 15, on = i === sel, known = g.known.has(p.name); if (on) { c.fillStyle = '#b01810'; c.fillRect(L - 8, y - 4, R - L + 16, 15); } disc(c, L + 3, y + 3, 4, known ? '#58a0ff' : '#687080'); text(c, p.title, L + 16, y, on ? YEL : known ? WHT : '#b0b8c4'); if (!known) text(c, 'NOT FOUND YET', R, y, on ? YEL : '#b0b8c4', 1, 'r'); });
    text(c, 'EVENTS', L, 193, CYN); if (!g.won('comet')) text(c, `ALL ${g.bays.length} WIN A CAR: ${g.bays.filter((b) => g.done(b.name)).length}/${g.bays.length}`, R, 193, CYN, 1, 'r'); const kind = (b: { name: EventName; extra?: unknown }) => (b.extra ? 2 : STUNTS.includes(b.name) ? 1 : 0); /* races, stunts, extras, a little apart */ [...g.bays].sort((a, b) => kind(a) - kind(b)).forEach((b, i) => { const y = 205 + i * 10 + kind(b) * 7, k = g.done(b.name), shut = g.needs(b.name).length > 0; box(L + 3, y + 3, 7, shut ? '#a0a8b4' : b.extra && !k ? BRN : INKS[k]); text(c, b.title, L + 16, y, WHT); if (shut) text(c, 'WIN 4 RACES', R, y, '#c0c8d4', 1, 'r'); else if (b.extra && !k) text(c, 'EXTRA', R, y, BRN, 1, 'r'); else text(c, [kind(b) ? 'STUNT' : 'RACE', b.name in DUELS ? 'WON' : 'BRONZE', 'SILVER', 'GOLD'][k], R, y, INKS[k], 1, 'r'); });
    poly(c, [L + 9, 344, L - 2, 339, L - 2, 349], CYN); text(c, 'YOU', L + 16, 341, WHT); text(c, 'UP / DOWN: CHOOSE   ENTER: GO   ESC: BACK', 256, 362, WHT, 1, 'c');
  }
  menu(sel: number, page: Page, o: Settings, hour: string) {
    const c = this.c, g = this.g, set = page === 'settings', list: string[] = set ? SETTINGS : menuItems(!!(g.eventName ?? g.last)), y0 = 56, h = 186 /* covers a card behind it */; c.fillStyle = BLK; c.fillRect(96, y0, 320, h); c.fillStyle = WHT; for (const [x, y, w, d] of [[96, y0, 320, 2], [96, y0 + h - 2, 320, 2], [96, y0, 2, h], [414, y0, 2, h]]) c.fillRect(x, y, w, d);
    text(c, set ? 'SETTINGS' : 'PAUSE', 256, y0 + 14, ORG, 3, 'c'); const out = g.eventPhase && !this.a.event, car = CARS[g.carName].title, pick = g.canSwap && g.garage.length > 1;
    const v = set ? [hour, g.car.manual ? 'MANUAL' : 'AUTO', o.aid ? 'ON' : 'OFF', o.bgm ? 'ON' : 'OFF', o.rumble ? 'ON' : 'OFF', o.crt ? 'CRT' : 'FLAT', ''] : list.map((m) => (m === 'MAP' && !g.free ? 'IN FREE DRIVE' : m === 'RESTART' && g.last ? g.bays.find((b) => b.name === g.last)!.title : m === 'CAR' ? (pick ? `< ${car} >` : car) : ''));
    list.forEach((m, i) => { const y = y0 + (set ? 44 : 48) + i * (set ? 15 : 16), on = i === sel, q = on ? YEL : WHT; if (on) text(c, '>', 116, y, RED); text(c, m === 'QUIT GAME' && out ? 'LEAVE EVENT' : m, 136, y, q); text(c, set && on && v[i] ? `< ${v[i]} >` : v[i], 396, y, q, 1, 'r'); });
    if (!set && list[sel] === 'CAR' && pick) text(c, CARS[g.carName].note, 256, y0 + h - 34, INK[g.carName], 1, 'c');
    text(c, set ? 'ENTER: DRIVE   ESC: BACK' : 'UP / DOWN: CHOOSE   ENTER: OK', 256, y0 + h - 18, CYN, 1, 'c');
  }

  draw(dt: number, view: View) {
    const c = this.c, g = this.g, a = this.a; this.T += dt; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, RW, RH); c.translate(OX, 0);
    if (a.phase === 'select') return this.select(); if (a.phase === 'entry') return this.entry(); if (a.phase === 'table') return this.scores();
    if (a.phase === 'attract') {
      if (a.sceneName === 'scores') this.scores(); else if (a.sceneName === 'howto') this.howto();
      else if (a.sceneName === 'title') { this.logo(66); if (a.event) text(c, 'EVENT TRIAL', 256, 224, WHT, 1, 'c', BLK); }
      else { if (g.mode !== 'replay') this.dash(view.cockpit); text(c, 'DEMONSTRATION', 256, 20, this.T % 1 < 0.6 ? RED : YEL, 2, 'c', BLK); return this.prompt(210); }
      return this.prompt();
    }
    if (g.mode === 'replay') { if (this.T % 1 < 0.7) text(c, 'INSTANT REPLAY', 256, 24, WHT, 3, 'c', BLK); text(c, 'ENTER / R: SKIP', 504 + OX, 372, YEL, 1, 'r', BLK); return; }
    if (g.mode === 'crash' && view.cockpit) for (const [x0, y0, x1, y1] of this.cracks) { line(c, x0 + 1, y0 + 1, x1 + 1, y1 + 1, '#405060'); line(c, x0, y0, x1, y1, WHT); }
    this.dash(view.cockpit);
    if (g.gifts.length) { c.fillStyle = BLK; c.fillRect(96, 230, 320, 8 + g.gifts.length * 14); c.fillStyle = GRN; c.fillRect(96, 230, 320, 2); g.gifts.forEach((n, i) => text(c, `${CARS[n].title} IS YOURS! ${i === g.gifts.length - 1 && !a.event ? 'LEAVE AND YOU ARE IN IT' : ''}`.trim(), 256, 238 + i * 14, GRN, 1, 'c')); }
    const r = g.race;
    if (a.phase === 'over') { const n = g.rivalWins[g.course]; if (g.finished === null) text(c, 'GAME OVER', 256, 120, RED, 5, 'c', BLK); else { text(c, 'FINISH', 256, 100, YEL, 5, 'c', BLK); text(c, fmt(g.finished), 256, 146, WHT, 2, 'c', BLK); if (n > RACE.most - RACE.laps) { if (this.T % 0.4 < 0.28) text(c, 'ALL CHALLENGERS BEATEN!', 256, 172, GRN, 2, 'c', BLK); return; } if (r?.duel) text(c, 'THE CHALLENGER WINS', 256, 170, RED, 1, 'c', BLK); } if (n) text(c, `CHALLENGERS BEATEN ${n}`, 256, 186, GRN, 1, 'c', BLK); return; }
    if (g.bowl) { this.bowl(dt); if (g.bowl.phase === 'run') this.popups(dt); return; }
    if (g.pipe) { this.pipe(dt); return; }
    if (g.herd) { this.herd(dt); return; }
    if (g.fish) { this.fish(dt); if (g.fish.phase === 'run') this.popups(dt); return; }
    if (g.leap) { this.leap(dt); if (g.leap.phase === 'run') this.popups(dt); return; }
    if (g.duel) { this.duel(dt); if (g.duel.phase === 'race') this.popups(dt); return; }
    if (r) { text(c, `LAP ${g.laps + 1}/${g.lapsDue}`, 440 + OX, 8, g.laps + 1 === g.lapsDue ? YEL : WHT, 1, 'c', BLK); const low = r.left < 10; text(c, 'TIME', 74 - OX, 8, WHT, 1, 'c', BLK); if (!low || this.T % 0.3 < 0.2) text(c, String(Math.max(0, Math.ceil(r.left))), 74 - OX, 19, low ? RED : YEL, 4, 'c', BLK); if (r.pre && this.T % 1 < 0.6) text(c, 'DRIVE THROUGH THE RED GATE', 256, 14, WHT, 1, 'c', BLK); }
    else { text(c, 'FREE DRIVE', 80 - OX, 10, YEL, 1, 'c', BLK); if (!g.stop) text(c, 'ESC / P: MENU', 416 + OX, 10, WHT, 1, 'c', BLK); if (!g.stop) this.guide(); }
    if (g.stop) return this.stopCard();
    const missed = g.missedGate; if ((missed || g.lost > 2) && a.phase === 'play' && this.T % 0.5 < 0.34) text(c, missed ? 'MISSED THE GATE - PRESS R' : 'OFF COURSE - PRESS R', 256, 62, RED, 2, 'c', BLK);
    else if (g.turn && r && !r.pre) this.arrow(g.turn.way, g.turn.dist);
    const D = g.lead; if (D) {
      const sign = (v: number, t: string) => `${v < 0 ? '-' : '+'}${t}`; text(c, `CHALLENGER ${sign(D.sec, Math.abs(D.sec).toFixed(1))} SEC${D.m === null ? '' : `  ${sign(D.sec, String(Math.round(Math.abs(D.m))))}M`}`, 256, 14, D.sec < 0 ? '#ff7060' : GRN, 1, 'c', BLK);
      if (D.m !== null && D.m > 2 && D.m < 45) this.glance(26, D.m, D.side, CYN);
    }
    this.popups(dt);
  }
}

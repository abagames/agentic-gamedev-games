import { Vector3 } from 'three';
import { Arcade, type Button, type Cue } from './arcade.ts';
import { Sound } from './audio.ts';
import { Autopilot } from './autopilot.ts';
import { Game, type EventName } from './game.ts';
import { CAR_NAMES, CARS, type CarName } from './cars.ts';
import { weave } from './weave.ts';
import { Pack } from './pack.ts';
import { DUELS, foeCar, type DuelName, type DuelSpec } from './duel.ts';
import { LEAPS, type LeapName } from './leap.ts';
import { Rumble } from './rumble.ts';
import { Hud, menuItems, SETTINGS, type Page, type Settings } from './hud.ts';
import { PLACE_NAMES, PLACE_OF, type PlaceName } from './places.ts';
import { clamp, damp } from './math.ts';
import type { CourseName } from './track.ts';
import type { Controls } from './vehicle.ts';
import { View, type Cam } from './view.ts';

const game = new Game();
const arcade = new Arcade(game), hud = new Hud(game, arcade), view = new View(document.getElementById('gl') as HTMLCanvasElement, game, hud.el), sound = new Sound();
const opt: Settings = { crt: true, bgm: true, aid: true, rumble: true, manual: false, car: 'red', racer: 'red' }; let paused = false, page: Page = 'menu', sel = 0, userCam: Cam = 'cockpit', demo = new Autopilot(game.world.course.routes.tour, { loop: true });

// ---- battery-backed memory (best effort: private windows may refuse storage)
const SAVE = 'grand-detour-v1';
try { const s = JSON.parse(localStorage.getItem(SAVE) ?? 'null'); if (s) { Object.assign(game.bests.red, s.best); for (const c of CAR_NAMES) Object.assign(game.bests[c], s.bests?.[c]); /* once every lap was in the red car */ const R = s.records ?? { red: { duels: s.duels, mesa: s.mesa } }; // the older form had one car
  for (const c of CAR_NAMES) { const q = R[c], k = game.records[c]; if (!q) continue; for (const d of Object.keys(DUELS) as DuelName[]) if (typeof q.duels?.[d] === 'number') k.duels[d] = q.duels[d]; for (const l of Object.keys(LEAPS) as LeapName[]) if (Array.isArray(q[l])) { k.marks[l] = q[l]; k.leaps[l] = Math.round(q[l].reduce((a: number, b: number) => a + b, 0) * 10) / 10; } }
  for (const n of PLACE_NAMES) if (s.places?.includes(n)) game.known.add(n);
  for (const b of game.bays) if (s.seen?.includes(b.name) || game.done(b.name)) game.known.add(PLACE_OF[b.name]); // older saves knew the lay-bys instead
  if (typeof s.herd?.n === 'number' && typeof s.herd.t === 'number') game.herdBest = { n: s.herd.n, t: s.herd.t }; if (typeof s.fish?.n === 'number' && typeof s.fish.t === 'number') game.fishBest = { n: s.fish.n, t: s.fish.t }; arcade.real = s.rules === 2 ? s.scores : []; /* scores from before RACE had an end are not to be compared */ if (typeof s.bowl?.n === 'number' && typeof s.bowl.t === 'number') game.bowlBest = { n: s.bowl.n, t: s.bowl.t }; if (typeof s.pipe === 'number') game.pipeBests.red = s.pipe; /* one for all cars at first */ else for (const c of CAR_NAMES) if (typeof s.pipe?.[c] === 'number') game.pipeBests[c] = s.pipe[c]; for (const k of ['cow', 'pink', 'paint']) delete s.opt?.[k]; /* the extras used to win a horn and paints */ Object.assign(opt, s.opt); } } catch { /* start fresh */ }
let kept = opt.car, keptRacer = opt.racer; // the car last used, while another is only lent
const save = () => { if (game.won(opt.car)) kept = opt.car; if (game.won(opt.racer)) keptRacer = opt.racer; try { localStorage.setItem(SAVE, JSON.stringify({ bests: game.bests, records: Object.fromEntries(CAR_NAMES.map((c) => [c, { duels: game.records[c].duels, ...game.records[c].marks }])), rules: 2, scores: arcade.real, opt: { ...opt, car: kept, racer: keptRacer }, places: [...game.known], herd: game.herdBest, fish: game.fishBest, bowl: game.bowlBest, pipe: game.pipeBests })); } catch { /* ignore */ } };
const padNow = () => navigator.getGamepads?.().find((p) => p?.mapping === 'standard') ?? null; let byPad = false; // a pad lying on the desk is left alone while the keys are used
const rumble = new Rumble((strongMagnitude, weakMagnitude, duration) => { padNow()?.vibrationActuator?.playEffect?.('dual-rumble', { startDelay: 0, duration, strongMagnitude, weakMagnitude }).catch(() => {}); }, () => { padNow()?.vibrationActuator?.reset?.().catch(() => {}); });
const apply = () => { rumble.on = opt.rumble; view.post.uniforms.crt.value = opt.crt ? 1 : 0; sound.musicOn = opt.bgm; game.car.assist = opt.aid; arcade.manual = opt.manual; arcade.car = opt.car in CARS ? opt.car : 'red'; arcade.racer = opt.racer in CARS ? opt.racer : 'red'; }; apply();

{ const c = new URLSearchParams(location.search).get('car')?.toLowerCase(); if (c === 'all') for (const n of CAR_NAMES) game.lent.add(n); else if (c && CAR_NAMES.includes(c as CarName)) { if (!game.won(c as CarName)) game.lent.add(c as CarName); arcade.car = opt.car = arcade.racer = opt.racer = c as CarName; } }
{ const e = new URLSearchParams(location.search).get('event'); if (e && (e in DUELS || e in LEAPS || e === 'herd' || e === 'fish' || e === 'bowl' || e === 'pipe')) arcade.event = e as EventName; }

// ---- controls
const keys = new Set<string>(); let steer = 0, padPrev: boolean[] = [], padX = 0, padY = 0, lever = 0, fsKey = false, fsLeft = -1e9;
const down = (...k: string[]) => k.some((q) => keys.has(q));
const items = () => menuItems(!!(game.eventName ?? game.last)), toMenu = (it: string) => turnTo('menu', items().indexOf(it));
const setPaused = (v: boolean) => { paused = v; page = 'menu'; sel = v && game.eventPhase === 'done' ? items().length - 1 : 0; sound.duck(v); };
const turnTo = (p: Page, i = 0) => { page = p; sel = i; };
const move = (b: Button, n: number) => { sel = (sel + (b === 'down' ? 1 : n - 1)) % n; sound.cue('move'); };
/** The county map: where to go back to. */
function chartKey(b: Button) {
  if (b === 'back') { toMenu('MAP'); sound.cue('back'); return; }
  if (b !== 'start') { move(b === 'right' ? 'down' : b, game.places.length); return; }
  if (!game.travel(game.places[sel].name)) { sound.cue('back'); return; } setPaused(false); hud.clear(); steer = 0; sound.cue('ok');
}
/** Drive on from an event, in the car just won if there is one. */
const leave = () => { game.leaveEvent(); arcade.car = opt.car = game.carName; save(); };
function menuKey(b: Button) {
  const it = items()[sel]; if (b === 'up' || b === 'down') return move(b, items().length);
  if (b === 'back' || (b === 'start' && (it === 'CONTINUE' || it === 'CAR'))) return setPaused(false);
  if (it === 'CAR') { if (!game.canSwap || !game.swapCar(b === 'left' ? -1 : 1)) return; opt.car = game.carName; apply(); save(); sound.cue('ok'); return; }
  if (b !== 'start') return;
  if (it === 'MAP') { if (!game.canTravel) { sound.cue('back'); return; } const d = (n: PlaceName) => game.places.find((q) => q.name === n)!.f.p.distanceTo(game.car.pos), k = PLACE_NAMES.findIndex((n) => game.known.has(n) && d(n) > 60); turnTo('chart', Math.max(0, k)); }
  if (it === 'SETTINGS') turnTo('settings'); if (it === 'CONTROLS') turnTo('controls', sel);
  if (it === 'RESTART') { const n = (game.eventName ?? game.last)!; setPaused(false); view.clearBlast(); hud.clear(); steer = 0; arcade.startEvent(n); return; }
  if (it === 'QUIT GAME') { setPaused(false); if (game.eventPhase && !arcade.event) leave(); else arcade.quit(); hud.clear(); steer = 0; }
  sound.cue('ok');
}
function controlsKey(b: Button) { if (b === 'start') setPaused(false); if (b === 'back') { toMenu('CONTROLS'); sound.cue('back'); } }
let try1 = 0;
function settingsKey(b: Button) {
  const it = SETTINGS[sel]; if (b === 'up' || b === 'down') return move(b, SETTINGS.length);
  if (b === 'back' || (b === 'start' && it === 'BACK')) { toMenu('SETTINGS'); sound.cue('back'); return; }
  if (b === 'start') return setPaused(false); if (it === 'BACK') return;
  if (it === 'TIME OF DAY') view.turnHour(b === 'left' ? -1 : 1); if (it === 'DRIVING AID') opt.aid = !opt.aid;
  if (it === 'GEARBOX') { game.car.manual = !game.car.manual; if (!game.timed) opt.manual = game.car.manual; } if (it === 'MUSIC') opt.bgm = !opt.bgm; if (it === 'VIBRATION') opt.rumble = !opt.rumble; if (it === 'MONITOR') opt.crt = !opt.crt;
  sound.cue('ok'); apply(); save(); if (it === 'VIBRATION' && opt.rumble) try1 = 0.35; // felt at once
}
function action(a: string) {
  sound.start(); const play = arcade.phase === 'play';
  if (paused) { const m = ({ ok: 'start', left: 'left', right: 'right', gas: 'up', brake: 'down', pause: 'back' } as Record<string, Button>)[a]; if (m) ({ menu: menuKey, settings: settingsKey, controls: controlsKey, chart: chartKey })[page](m); return; }
  if (!arcade.driving) { const b = ({ ok: 'start', left: 'left', right: 'right', gas: 'up', brake: 'down', pause: 'back', back: 'back' } as Record<string, Button>)[a]; if (b) arcade.press(b); return; }
  if (!play) return;
  const E = game.eventPhase; if (E === 'done' && a === 'ok' && hud.settled) { hud.clear(); steer = 0; arcade.startEvent(game.eventName!); return; }
  if (E === 'done' && a === 'pause' && game.mode !== 'replay' && !arcade.event) { if (hud.settled) { leave(); hud.clear(); steer = 0; sound.cue('ok'); } return; } // straight back to the road; a trial has none to go back to
  if (game.stop && a === 'ok') { if (game.needs(game.stop.name).length) { sound.cue('back'); return; } hud.clear(); steer = 0; arcade.startEvent(game.stop.name); return; } if ((E === 'grid' || E === 'done') && a === 'reset') return;
  if (a === 'pause') return setPaused(true); if (a === 'ok' && game.mode === 'replay') game.respawn();
  if (a === 'cam') userCam = ({ chase: 'far', far: 'cockpit', cockpit: 'chase' } as Record<Cam, Cam>)[userCam];
  if (a === 'reset' && game.mode !== 'crash') game.respawn(); /* skips a replay too */ if (a === 'horn') game.horn();
  if (a === 'up' && game.car.manual) game.car.shift(1); if (a === 'down' && game.car.manual) game.car.shift(-1);
}
const MAP: Record<string, string> = { Enter: 'ok', Digit1: 'ok', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', KeyC: 'cam', KeyR: 'reset', KeyH: 'horn', KeyE: 'up', KeyQ: 'down', Escape: 'pause', KeyP: 'pause', Backspace: 'back' };
sound.start(); // heard at once where the browser allows it, otherwise from the first key of any kind
/** F. A browser that refuses just leaves the page as it is. */
function fullscreen() { if (document.fullscreenElement) { fsKey = true; document.exitFullscreen().catch(() => {}); } else document.documentElement.requestFullscreen?.().catch(() => {}); }
// Browsers keep the Esc that leaves fullscreen to themselves: it opens the menu here, as it would have done in a window. F just changes the picture.
document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) return; const byKey = fsKey; fsKey = false; if (byKey) return; fsLeft = performance.now(); if (arcade.phase === 'play' && !paused && game.eventPhase !== 'done') setPaused(true); });
addEventListener('keydown', (e) => { byPad = false; sound.start(); if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'KeyF') { if (!e.repeat) fullscreen(); return; } if (e.code === 'Escape' && performance.now() - fsLeft < 400) return; /* some browsers pass it on as well */ if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); const a = MAP[e.code]; if (a && (!e.repeat || (arcade.phase === 'entry' && (a === 'left' || a === 'right')))) action(a); keys.add(e.code); });
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); if (arcade.phase === 'play' && !paused) setPaused(true); });
addEventListener('pointerdown', () => action('ok')); addEventListener('resize', () => view.resize());

function controls(dt: number): Controls {
  let t = down('ArrowUp', 'KeyW') ? 1 : 0, b = down('ArrowDown', 'KeyS') ? 1 : 0, hand = down('Space');
  const pad = padNow(), cross = (i: number) => !!pad?.buttons[i]?.pressed;
  const want = (down('ArrowRight', 'KeyD') || cross(15) ? 1 : 0) - (down('ArrowLeft', 'KeyA') || cross(14) ? 1 : 0);
  // Keys and the d-pad ramp towards full lock; releasing or reversing recentres faster than turning in.
  const rate = want === 0 ? 7 : Math.sign(want) !== Math.sign(steer) ? 9 : 4.1; steer += (want - steer) * damp(rate, dt); if (!want && Math.abs(steer) < 0.01) steer = 0;
  let s = steer;
  if (pad) {
    const x = pad.axes[0], y = pad.axes[1] ?? 0, a = Math.max(0, Math.abs(x) - 0.1) / 0.9; if (a > 0) s = Math.sign(x) * a ** 1.5; t = Math.max(t, pad.buttons[7].value); b = Math.max(b, pad.buttons[6].value); hand ||= pad.buttons[1].pressed;
    if (Math.abs(x) > 0.3 || Math.abs(y) > 0.3 || Math.abs(pad.axes[3] ?? 0) > 0.3 || pad.buttons.some((q) => q.pressed || q.value > 0.2)) byPad = true;
    const now = pad.buttons.map((q) => q.pressed), hit = (i: number) => now[i] && !padPrev[i], menu = paused || !arcade.driving, sx = Math.abs(x) > 0.6 && Math.abs(x) >= Math.abs(y) ? Math.sign(x) : 0, sy = Math.abs(y) > 0.6 && Math.abs(y) > Math.abs(x) ? Math.sign(y) : 0;
    if (hit(0)) action('ok'); if (hit(3)) action('cam'); if (hit(8) && arcade.driving) action('reset'); if (hit(2)) action('horn'); if (hit(9)) action(arcade.driving ? 'pause' : 'ok'); if (hit(5)) action('up'); if (hit(4)) action('down');
    const ry = pad.axes[3] ?? 0, push = Math.abs(ry) > 0.6 && Math.abs(ry) > Math.abs(pad.axes[2]) ? Math.sign(ry) : 0; if (push && !lever) { action(push < 0 ? 'up' : 'down'); lever = push; } else if (Math.abs(ry) < 0.3) lever = 0; // the right stick as a gear lever: one gear a push, then back to the middle
    if (menu) { if (hit(14) || (sx < 0 && padX >= 0)) action('left'); if (hit(15) || (sx > 0 && padX <= 0)) action('right'); if (hit(12) || (sy < 0 && padY >= 0)) action('gas'); if (hit(13) || (sy > 0 && padY <= 0)) action('brake'); if (hit(1)) action('pause'); } padX = sx; padY = sy; padPrev = now;
  }
  return { steer: clamp(s, -1, 1), throttle: t, brake: b, hand };
}

function fireball(p: Vector3) {
  view.explode(p);
}
function events() {
  const loud = arcade.driving;
  for (const e of game.events.splice(0)) {
    if (e.type === 'crash') { view.shake = 1.4; fireball(e.pos); hud.crack(); if (loud) { sound.crash(); rumble.crash(); } }
    if (e.type === 'boom') { fireball(e.pos); if (loud) { sound.crash(); rumble.kick(0.6, 0.4, 0.4); } }
    if (e.type === 'splash') { view.burst(e.pos, 26, { c: [0xd8f0ff, 0x8fc8ea, 0xffffff], v: 6, up: 11, s: 0.65, life: 1.2 }); if (loud) { sound.splash(); rumble.kick(0.8, 0.5, 0.6); } }
    if (e.type === 'prop') view.burst(e.pos, 8, { c: [0xe8dcc0, 0xd9b24a], v: 4, up: 4, s: 0.16, life: 0.8 });
    if (e.type === 'respawn') view.clearBlast();
    if (e.type === 'respawn' && !loud) { let b = Infinity; demo.route.forEach((f, i) => { const d = f.p.distanceToSquared(game.car.pos); if (d < b) { b = d; demo.i = i; } }); }
    if (!loud) continue;
    if (e.type === 'moo') { const c = view.camera, d = new Vector3().subVectors(e.pos, c.position), r = new Vector3(1, 0, 0).applyQuaternion(c.quaternion); sound.moo(d.length(), e.scared, d.normalize().dot(r)); }
    if (e.type === 'place') { hud.message(e.title, 'NOW ON YOUR MAP'); sound.cue('place'); }
    if (e.type === 'msg') hud.message(e.text, e.sub, e.tone); if (e.type === 'score') { hud.pop(`${e.text} ${e.pts}`); if (e.text === 'NEAR MISS') rumble.tick(0.5); }
    if (e.type === 'bump') { view.shake = Math.max(view.shake, clamp(e.force / 10, 0, 0.8)); sound.bump(e.force); rumble.bump(e.force); }
    if (e.type === 'land') { view.shake = Math.max(view.shake, clamp(e.force * 0.5, 0, 0.8)); sound.bump(4 + e.force * 5); rumble.land(e.force); }
    if (e.type === 'fish' && e.now === 'fell') { sound.prop(); sound.bump(5); }
    if (e.type === 'rack') { if (e.strike) sound.jingle('checkpoint'); else sound.cue('ok'); }
    if (e.type === 'prop') { sound.prop(); rumble.prop(); } if (e.type === 'checkpoint') sound.jingle('checkpoint'); if (e.type === 'start') { sound.jingle('go'); rumble.kick(0.4, 0.4, 0.25); } if (e.type === 'horn') sound.horn(game.carName);
    if (e.type === 'leap') { const n = e.now; if (n.e === 'leap') sound.leap(n.slot, n.note ? (n.full ? 70 : n.dist > 60 ? 50 : 30) : n.dist); }
    if (e.type === 'light') { sound.cue('tick'); rumble.tick(); } if (e.type === 'passed') sound.cue(e.ahead ? 'ok' : 'back'); if (e.type === 'wreck') { view.burst(e.pos, 20, { c: [0x5a5048, 0xffa818, game.duel ? foeCar(game.duel.spec, game.carName, e.own).color : CARS.red.color], v: 6, up: 6, s: 0.5, life: 1 }); sound.bump(9); }
    if (e.type === 'finish') { sound.jingle(e.win ? 'win' : 'lap'); save(); }
  }
}

/** Hour of the day each course is seen at. */
const TOD: Record<CourseName, number> = { harvest: 0.08, quarry: 0.3, harbor: 0.62, tour: 0.38 };
/** Demo drives begin just before the interesting part. */
function startDemo(scene: string) {
  const n: CourseName = scene === 'demo' ? 'harbor' : scene === 'demo2' ? 'quarry' : 'harvest', R = game.world.course.routes[n], k = scene === 'title' ? -1 : R.findIndex((f) => f.gap); demo = new Autopilot(R, { loop: true }); view.tod = TOD[n];
  if (k >= 0) { demo.i = k - 95; const f = R[demo.i]; game.car.place(f.p, f.t, f.u, 24); game.traffic.forEach((t) => { if (t.pos.distanceTo(f.p) < 80) t.s += 200; }); }
}
/** Seconds to the next firework after the final is won. */ let cheer = 0;
let last = performance.now(), beep = 0, phase = ''; const stats = { frames: 0, cpu: 0 };
function step(dt: number, draw = true) {
  const c = controls(dt);
  if (!paused) {
    arcade.update(dt); const p = arcade.phase, scene = arcade.sceneName, page = p === 'select' || p === 'entry' || p === 'table' || (p === 'attract' && (scene === 'scores' || scene === 'howto'));
    const key = p + (p === 'attract' ? scene : ''); if (key !== phase) { if (key.startsWith('attractdemo') || key === 'attracttitle') startDemo(scene); if (p === 'play') { hud.clear(); steer = 0; view.tod = TOD[game.course]; if (game.timed) { opt.racer = arcade.racer; save(); } } if (p === 'table') save(); phase = key; }
    for (const q of arcade.cues.splice(0)) sound.cue(q as Cue);
    view.blank = page; view.orbit = p === 'attract' && scene === 'title'; view.cam = arcade.driving ? userCam : scene === 'demo2' ? 'chase' : 'cockpit';
    if (!page) {
      const go = (h: number) => game.update(h, p === 'attract' ? demo.drive(game.car) : p === 'over' ? { steer: c.steer, throttle: 0, brake: game.car.speed > 2 ? 0.6 : 0, hand: game.car.speed <= 2 } : c);
      const hour = (game.duel?.spec as DuelSpec | undefined)?.tod; if (hour !== undefined && game.eventPhase === 'grid') view.tod = hour; // a night race is run at night
      const known = game.known.size; go(dt); events(); if (game.known.size > known) save();
      if (game.duel instanceof Pack && game.duel.win && !page && (cheer -= dt) < 0) { cheer = 0.45; const { pos, fwd, right } = game.car; view.burst(pos.clone().addScaledVector(fwd, 24 + Math.random() * 8).addScaledVector(right, (Math.random() < 0.5 ? -1 : 1) * (11 + Math.random() * 7)).setY(pos.y + 7 + Math.random() * 5), 60, { c: [[0xffe040, 0xffffff], [0x60d0ff, 0xffffff], [0xff7060, 0xffe040]][Math.floor(Math.random() * 3)], v: 7, up: 7, s: 0.5, life: 1.3, grav: 6 }); }
    }
    const r = game.race ?? (game.leap?.phase === 'run' ? game.leap : game.herd?.phase === 'run' ? game.herd : game.fish?.phase === 'run' ? game.fish : game.bowl?.phase === 'run' ? game.bowl : game.pipe?.phase === 'run' ? game.pipe : null), n = r && p === 'play' && game.mode === 'drive' ? Math.ceil(r.left) : 99; if (n < 10 && n !== beep) sound.cue('tick'); beep = n;
  }
  const car = game.car, live = arcade.driving && game.mode !== 'replay'; if (try1 > 0) { try1 -= dt; rumble.kick(0.6, 0.6, 0.1); }
  rumble.update(dt, { active: live && game.mode === 'drive', speed: car.vel.length(), slip: Math.max(...car.wheels.map((w) => w.slip)), soft: car.wheels.filter((w) => w.contact && w.hit.surf === 1).length / 4, air: car.airTime > 0.1, jets: car.jets.level, loop: car.onLoop, gear: car.gear }, !byPad || !(live && !paused) && try1 <= 0);
  if (!draw) return;
  hud.draw(paused ? 0 : dt, view); if (paused) { if (page === 'chart') hud.chart(sel); else if (page === 'controls') hud.howto(true); else hud.menu(sel, page, opt, view.hour[0]); } view.frame(paused ? 0 : dt);
  const near = [...game.traffic, ...(game.duel ? game.duel.foes.map((f) => f.car) : [])].reduce((a, b) => (a.pos.distanceToSquared(car.pos) < b.pos.distanceToSquared(car.pos) ? a : b)), d = new Vector3().subVectors(near.pos, car.pos), dist = d.length();
  sound.update({ car: game.carName, rpm: car.rpm, gas: c.throttle, speed: car.vel.length(), slip: Math.max(...car.wheels.map((w) => w.slip)), soft: car.wheels.filter((w) => w.contact && w.hit.surf === 1).length / 4, air: car.airTime > 0.1, jets: car.jets.level, active: arcade.driving && game.mode === 'drive' && !paused, near: dist < 60 ? { d: dist, v: d.normalize().dot(new Vector3().subVectors(near.vel, car.vel)) } : null, song: arcade.phase === 'play' ? (game.mode === 'replay' && !paused ? 'drive' : '') : arcade.phase === 'select' || arcade.phase === 'entry' || arcade.phase === 'table' ? 'select' : arcade.phase === 'attract' ? 'attract' : '' });
}
let hold = false;
function tick(now: number) {
  requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (hold) return;
  const t0 = performance.now(); step(dt); stats.frames++; stats.cpu += performance.now() - t0;
}
// Test hooks: deterministic staging for screenshots and probes.
Object.assign(window, { __detour: { game, arcade, view, hud, sound, stats, opt, Vector3, Autopilot, weave, action, step, setHold: (v: boolean) => { hold = v; }, setCam: (c: Cam) => { userCam = c; view.cam = c; }, isPaused: () => paused, menuAt: () => [page, (page === 'chart' ? PLACE_NAMES : page === 'settings' ? SETTINGS : items())[sel]] } });
requestAnimationFrame(tick);

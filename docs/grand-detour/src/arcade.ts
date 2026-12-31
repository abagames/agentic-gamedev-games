/** Cabinet flow around the driving game: attract, select, play, game over, initials, high scores. DOM-free. */
import { COURSES } from './track.ts';
import { CAR_NAMES, type CarName } from './cars.ts';
import type { EventName, Game } from './game.ts';

export type Phase = 'attract' | 'select' | 'play' | 'over' | 'entry' | 'table';
export type Button = 'start' | 'left' | 'right' | 'up' | 'down' | 'back';
export type Cue = 'coin' | 'move' | 'ok' | 'ignition' | 'gameover' | 'entry' | 'back' | 'tick';
export interface Score { name: string; pts: number; /** Driven in; the built-in ones have none. */ car?: CarName }
/** Attract loop: scene and seconds on screen. */
export const SCENES = [['title', 9], ['demo', 16], ['scores', 7], ['demo2', 14], ['howto', 9]] as const;
export type Scene = (typeof SCENES)[number][0];
export const FACTORY: Score[] = [{ name: 'COW', pts: 40000 }, { name: 'MOO', pts: 25000 }, { name: 'HAY', pts: 15000 }, { name: 'BAL', pts: 8000 }, { name: 'ACE', pts: 3000 }];
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-! ';
const GRACE = 0.3, SELECT_T = 15, ENTRY_T = 30, OVER_T = 4.5, TABLE_T = 7;

export class Arcade {
  phase: Phase = 'attract'; t = 0; scene = 0;
  /** Select screen: step 0 picks the game, 1 the course, 2 the car, 3 the gearbox. */
  step = 0; pick = [0, 0, 0, 0]; left = SELECT_T;
  real: Score[] = []; name = ''; cur = 0; rank = -1; cues: Cue[] = [];
  /** Trial of one event: ENTER goes straight to it, past the menus. */
  event: EventName | null = null;
  private g: Game;
  constructor(g: Game) { this.g = g; g.newGame({ demo: true, course: 'harvest' }); }
  /** Factory scores are merged on read and never saved. New scores win ties. */
  get table(): Score[] { return [...this.real, ...FACTORY].sort((a, b) => b.pts - a.pts).slice(0, 5); }
  get sceneName(): Scene { return SCENES[this.scene][0]; }
  get driving() { return this.phase === 'play' || this.phase === 'over'; }
  private go(p: Phase) { this.phase = p; this.t = 0; }
  /** Car used last in free driving. */
  car: CarName = 'red';
  toAttract(scene = 0) { this.go('attract'); this.scene = scene; this.g.fresh = null; this.g.setCar('red'); this.g.car.manual = false; this.g.newGame({ demo: true, course: SCENES[scene][0] === 'demo' ? 'harbor' : SCENES[scene][0] === 'demo2' ? 'quarry' : 'harvest' }); }

  /** Car used last in RACE. */
  racer: CarName = 'red';
  /** The car the list of cars stands at, won or not. */
  get choice() { return CAR_NAMES[this.pick[2]]; }
  /** Gearbox outside RACE games. */
  manual = false;
  startEvent(name = this.event!) { this.g.setCar(this.car); this.g.car.manual = this.manual; this.g.startEvent(name); this.cues.push('ok'); this.go('play'); }
  press(b: Button) {
    if (this.event && this.phase === 'attract') { if (b === 'start') this.startEvent(); return; }
    // The course list runs down the screen; the other choices sit side by side. Entering initials, down rubs out a letter.
    if (b === 'up' || b === 'down') { if (this.phase === 'select' && this.step === 1) b = b === 'down' ? 'right' : 'left'; else if (this.phase === 'entry' && b === 'down') b = 'back'; else return; }
    if (this.phase === 'attract' || this.phase === 'table') {
      if (b !== 'start' || (this.phase === 'table' && this.t < GRACE)) return;
      this.cues.push('coin'); this.step = 0; this.pick[2] = Math.max(0, CAR_NAMES.indexOf(this.g.owns(this.racer) ? this.racer : 'red')); this.left = SELECT_T; this.go('select'); return;
    }
    if (this.t < GRACE) return;
    if (this.phase === 'select') {
      if (b === 'left' || b === 'right') { const s = this.step, list = s === 1 || s === 2, n = s === 1 ? COURSES.length : CAR_NAMES.length, v = list ? (this.pick[s] + (b === 'right' ? 1 : n - 1)) % n : b === 'right' ? 1 : 0; if (this.pick[this.step] !== v) { this.pick[this.step] = v; this.cues.push('move'); } }
      else if (b === 'back') { if (this.step) { this.step--; this.left = SELECT_T; this.t = 0; this.cues.push('back'); } else this.toAttract(); }
      else if (this.step === 2 && !this.g.owns(this.choice)) this.cues.push('back'); // it can be looked at, not driven
      else this.confirm();
    } else if (this.phase === 'entry') {
      const n = LETTERS.length;
      if (b === 'left' || b === 'right') { this.cur = (this.cur + (b === 'right' ? 1 : n - 1)) % n; this.cues.push('move'); }
      else if (b === 'back') { this.name = this.name.slice(0, -1); this.cues.push('back'); }
      else { this.name += LETTERS[this.cur]; this.cues.push('ok'); if (this.name.length >= 3) this.commit(); }
    }
  }
  private confirm() {
    this.t = 0;
    if (!this.step && this.pick[0]) { this.g.setCar(this.car); this.g.newGame({ course: 'harvest', back: 170 }); this.g.car.manual = this.manual; this.cues.push('ignition'); this.go('play'); return; } // free driving: straight off, in the car last used
    if (this.step === 2) { if (this.g.owns(this.choice)) this.racer = this.choice; else this.pick[2] = CAR_NAMES.indexOf(this.g.owns(this.racer) ? this.racer : (this.racer = 'red')); } // time ran out over a car not won yet
    if (this.step < 3) { this.step++; this.left = SELECT_T; this.cues.push('ok'); return; }
    this.g.setCar(this.racer); this.g.car.manual = this.pick[3] === 1; this.g.newGame({ timed: true, course: COURSES[this.pick[1]] }); this.cues.push('ignition'); this.go('play');
  }
  private commit() {
    const e = { name: this.name.padEnd(3, '.').slice(0, 3), pts: this.g.score, car: this.g.carName };
    this.real = [e, ...this.real].sort((a, b) => b.pts - a.pts).slice(0, 5); this.rank = this.table.indexOf(e);
    this.go('table');
  }
  /** Walk away from a running game (pause menu). */
  quit() { if (this.driving) this.toAttract(); }

  update(dt: number) {
    this.t += dt;
    switch (this.phase) {
      case 'attract': if (this.t > SCENES[this.scene][1]) { const s = (this.scene + 1) % SCENES.length; if (SCENES[s][0].startsWith('demo')) this.toAttract(s); else { this.t = 0; this.scene = s; } } break;
      case 'select': { const was = Math.ceil(this.left); this.left -= dt; if (Math.ceil(this.left) < was && this.left < 5) this.cues.push('tick'); if (this.left <= 0) this.confirm(); break; }
      case 'play': if (this.g.over) { this.go('over'); if (this.g.finished === null) this.cues.push('gameover'); } break;
      case 'over':
        if (this.t < OVER_T) break;
        if (this.g.score > 0 && this.g.score >= this.table[4].pts) { this.name = ''; this.cur = 0; this.left = ENTRY_T; this.go('entry'); this.cues.push('entry'); } else { this.rank = -1; this.go('table'); }
        break;
      case 'entry': this.left -= dt; if (this.left <= 0) this.commit(); break;
      case 'table': if (this.t > TABLE_T) this.toAttract(); break;
    }
  }
}

/** Original tunes. Tracks are one step per sixteenth: note name, '-' to hold, '.' to rest. */
export type Voice = 'bass' | 'lead' | 'bell' | 'chop' | 'brass' | 'growl' | 'power' | 'pad';
const N: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export const note = (s: string) => (s === '-' ? -1 : s === '.' ? 0 : 12 * (Number(s.at(-1)) + 1) + N[s[0]] + (s[1] === '#' ? 1 : 0));
const seq = (s: string) => s.trim().split(/\s+/).map(note);
const rep = (s: string, n: number) => Array(n).fill(s).join(' ');
/** Driving eighth-note bass with an octave kick on the offbeats. */
const bass = (...roots: string[]) => roots.map((r) => { const o = `${r.slice(0, -1)}${Number(r.at(-1)) + 1}`; return `${r} . ${r} ${r} ${o} . ${r} . ${r} . ${r} ${r} ${o} . ${o} .`; }).join(' ');
const chop = (...ch: string[]) => ch.map((n) => `. . ${n} . . . ${n} ${n} . . ${n} . . ${n} . .`).join(' ');
const R16 = rep('.', 16);
/** The title's bass: a gallop on the root. */
const gallop = (...roots: string[]) => roots.map((r) => `${r} - ${r} ${r} . ${r} ${r} . ${r} - ${r} ${r} . ${r} ${r.slice(0, -1)}${Number(r.at(-1)) + 1} .`).join(' ');
const hold = (...ch: string[]) => ch.map((n) => `${n} - - - - - . ${n} - - - - - - . .`).join(' ');
const pad = (...ch: string[]) => ch.map((n) => `${n} ${rep('-', 15)}`).join(' ');
const stab = (...ch: string[]) => ch.map((n) => `${n} - . . . . ${n} - . . . . ${n} - ${n} -`).join(' ');
const up = (p: number[], by: number) => p.map((n) => (n > 0 ? n + by : n));
const RIFF = rep('d2 . d2 d2 . . f2 - . d2 . g2 - f2 c2 -', 4), VERSE = ['d2', 'd2', 'f2', 'c2', 'd2', 'd2', 'g1', 'a1'], BRIDGE = ['f2', 'c2', 'g1', 'd2', 'f2', 'c2', 'a1', 'a1'], PEDAL = ['a1', 'a1', 'a1', 'a1'];
const LOW = seq(`${RIFF} ${gallop(...VERSE, ...VERSE, ...BRIDGE, ...PEDAL)}`), GUITAR = seq(`${RIFF} ${hold(...VERSE, ...VERSE, ...BRIDGE, ...PEDAL)}`);
/** Kept level on purpose: one short figure within a fifth, long notes and rests, no climax. */
const CELL = 'd4 - - - - - f4 - - - - - e4 - d4 -', still = (n: string) => `${n} ${rep('-', 11)} . . . .`;
const THEME = `${CELL} ${still('d4')} ${CELL} ${still('e4')} ${CELL} a4 - - - - - g4 - f4 - - - . . . .  g4 - - - - - e4 - d4 - - - - - . .  ${still('e4')}`;
export const SONGS: Record<'attract' | 'drive' | 'select', { bpm: number; /** Loudness against the others. */ vol?: number; parts: [Voice, number[]][]; drums: string }> = {
  // Title and demos, 71 s in D, minor with major chords around it: a riff in unison, the theme on low brass, the theme in two voices, a quiet bridge, then stabs over a held bass.
  attract: {
    bpm: 108, vol: 0.6,
    parts: [
      ['growl', LOW], ['power', up(GUITAR, 12)], ['power', up(GUITAR, 19)],
      ['brass', seq(`${rep(R16, 4)} ${THEME} ${THEME} ${rep(R16, 8)} ${stab('e4', 'f#4', 'e4', 'e4')}`)],
      ['brass', seq(`${rep(R16, 20)} ${rep(R16, 8)} ${stab('c#4', 'd4', 'c#4', 'c#4')}`)],
      ['lead', seq(`${rep(R16, 12)} ${THEME}
        ${still('f4')} g4 - - - - - - - e4 - - - . . . .  ${still('g4')} a4 - - - - - - - f4 - - - . . . .  ${still('a4')} g4 - - - - - - - e4 - - - . . . .  ${still('e4')} ${still('e4')} ${rep(R16, 4)}`)],
      ...([['f3', 'f3', 'f3', 'e3', 'f3', 'f3', 'd3', 'e3', 'f3', 'g3', 'g3', 'f3', 'f3', 'e3', 'g3', 'g3'], ['a3', 'a3', 'a3', 'g3', 'a3', 'a3', 'g3', 'a3', 'a3', 'c4', 'b3', 'a3', 'a3', 'g3', 'a3', 'a3'], ['d4', 'd4', 'c4', 'c4', 'd4', 'd4', 'b3', 'c#4', 'c4', 'e4', 'd4', 'd4', 'c4', 'c4', 'c#4', 'c#4']]
        .map((c) => ['pad', seq(`${rep(R16, 12)} ${pad(...c)} ${rep(R16, 4)}`)] as [Voice, number[]])),
    ],
    drums: ['C...S..BB.B.S...', rep('B...S..BB.B.S...', 2), 'B...S..BS.TTUUUU', rep(`C.h.S.hBB.h.S.h. ${rep('B.h.S.hBB.h.S.h.', 6)} B.h.S.hBS.TTUUUU`, 2),
      'C.h.h.h.S.h.h.B.', rep('B.h.h.h.S.h.h.B.', 6), 'B.h.h.h.S.T.T.U.', 'C.....B.....B.B.', rep('B.....B.....B.B.', 2), 'S.S.S.S.SSSSSSSS'].join('').replace(/\s/g, ''),
  },
  drive: {
    bpm: 144,
    parts: [
      ['bass', seq(bass('e2', 'e2', 'g2', 'a2', 'e2', 'e2', 'c2', 'd2'))],
      ['chop', seq(chop('g4', 'g4', 'b4', 'c#5', 'g4', 'g4', 'g4', 'a4'))], ['chop', seq(chop('b4', 'b4', 'd5', 'e5', 'b4', 'b4', 'e5', 'f#5'))],
      ['lead', seq(`${rep(R16, 8)}
        e5 - - g5 - - a5 - b5 - - - a5 - g5 -  e5 - - - - - d5 - e5 - - - . . . .  d5 - - g5 - - b5 - d6 - - - b5 - g5 -  a5 - - - - - e5 - c#5 - - - . . . .
        e5 - - g5 - - a5 - b5 - - - d6 - b5 -  e6 - - - - - d6 - b5 - - - . . . .  c6 - b5 - g5 - e5 - g5 - - - e5 - g5 -  a5 - - - f#5 - - - d5 - e5 - f#5 - a5 -`)],
    ],
    drums: `${rep('k.h.s.hkk.h.s.h.', 7)}k.h.s.hkttk.s.ss`.replace(/\s/g, ''),
  },
  select: { bpm: 126, parts: [['bass', seq(bass('a2', 'f2', 'g2', 'e2'))], ['bell', seq(`a4 . c5 . e5 . c5 . a5 . e5 . c5 . e5 .  a4 . c5 . f5 . c5 . a5 . f5 . c5 . f5 .  b4 . d5 . g5 . d5 . b5 . g5 . d5 . g5 .  g#4 . b4 . e5 . b4 . g#5 . e5 . b4 . e5 .`)]], drums: 'k.h.s.h.k.k.s.h.' },
};
type Step = [number | number[], number]; const j = (s: string): Step[] => s.trim().split(/\s+/).map((q) => { const [n, l] = q.split(':'); return [n.includes('+') ? n.split('+').map(note) : note(n), Number(l)]; });
export const JINGLES: Record<'go' | 'checkpoint' | 'lap' | 'win' | 'gameover' | 'entry', { bpm: number; parts: [Voice, Step[]][] }> = {
  go: { bpm: 150, parts: [['brass', j('e5:1 .:1 e5:1 .:1 b5:6')], ['bass', j('e2:2 e2:2 e2:6')]] },
  checkpoint: { bpm: 160, parts: [['brass', j('g4+b4:2 a4+c#5:2 b4+d5+g5:2 .:1 d5+g5+b5:7')], ['bass', j('g2:2 a2:2 g2:3 g2:7')]] },
  lap: { bpm: 150, parts: [['brass', j('e4+g4+b4:3 d4+f#4+a4:3 e4+g4+b4:8')], ['bass', j('e2:3 d2:3 e2:8')]] },
  win: { bpm: 160, parts: [['brass', j('d5:2 d5:1 d5:1 g5+b5:4 e5+c6:3 f#5+d6:3 g5+b5+g6:12')], ['bass', j('g2:4 g2:4 c3:3 d3:3 g2:12')], ['bell', j('.:14 g6:2 d6:2 b5:2 g5:6')]] },
  gameover: { bpm: 104, parts: [['brass', j('e5:3 d5:3 b4:2 c5:3 b4:3 g4:2 e4+g4+b4:10')], ['bass', j('e2:8 a2:4 b2:4 e2:10')]] },
  entry: { bpm: 150, parts: [['bell', j('a5:1 c6:1 e6:1 a6:5')], ['bass', j('a2:8')]] },
};

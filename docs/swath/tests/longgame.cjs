// node tests/longgame.cjs [sequences] — X4: the long game simulated, for M4 (how many runs to the first unlock, to
// everything, to the top level). A sequence is one player's runs one after another; each run's outcome is drawn from
// measured runs, not played: the families table of session 20 (evidence/families-s20.json: 42 ships x 5 family
// shoppers x 48 seeds, the wave each run was lost in, 21 a clear) at level 0, and N1's level measurement for the levels
// above (evidence/n1/trial-ramp05-soon1.txt, the adopted rules): at level L a clear stays a clear with LV_CLEAR[L],
// and a loss comes LV_DROP[L] waves sooner.
//
// Players (profiles):
//   best      builds each ship's best family (the strongest shopper on that ship)
//   any       builds a family at random (the five shoppers pooled)
//   person    as 'any', with clears thinned to about one run in five at level 0 (the person's sessions s12 to s22 on
//             recent rules: two clears in about nine runs at levels 0 and 1; a rough stand-in, not a fitted rung)
// Ship choice: half the runs a ship not yet cleared at level 0 (the newest unlocked first), half the player's
// favourite (the unlocked ship with the most clears so far, its highest opened level). N2: a ship's level L+1 opens
// when it clears L.
//
// Currency (M1, decided 2026-11-17): first clears per (ship, level), and achievements that point at builds (U1). The
// achievements counted here: first clear with each family (5), first wave 10 reached with each family as MAIN (5),
// first wave 15 likewise (5), a clear without repair is not modelled (no data per run). A mark is one of these.
// Unlocks (G3): START ships open at the start; every mark opens PER more ships in SHIPS order (parts follow ships, not
// modelled). Schemes are listed in SCHEMES below; MIN_PER_RUN minutes a run (lost runs half as long as a clear).
const path = require('path'), fs = require('fs');
const S = require('../core.js');
const SEQ = +process.argv[2] || 300, CAP = 3000;
const T = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'evidence', 'families-s20.json'), 'utf8')).cells;
const FAMS = ['stream', 'blast', 'field', 'edge', 'hoard'];
// N1 adopted (fitHunter, fam_stream, hunter pooled, 144 runs a level): clears 60, 42, 24, 27, 15, 2; mean wave 16.2,
// 13.9, 10.6, 10.0, 8.3, 4.8 (level 3's clears pooled with level 2's: within noise, and a level is never easier)
const LV_CLEAR = [1, 42 / 60, 25.5 / 60, 25.5 / 60, 15 / 60, 2 / 60], LV_DROP = [0, 2.3, 5.6, 6.1, 7.9, 11.4];
const MIN_CLEAR = 18, MIN_PER_WAVE = 0.85;   // a clear about 18 minutes (s6, s12, s17); a loss in wave w about 0.85 w
const SCHEMES = [
  { name: 'start 6, 3 ships a mark', start: 6, per: 3 },
  { name: 'start 6, 2 ships a mark', start: 6, per: 2 },
  { name: 'start 3, 1 ship a mark', start: 3, per: 1 },
  { name: 'start 12, 6 ships a mark', start: 12, per: 6 },
];
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const ships = S.SHIPS.map(s => s.id);
const cell = (ship, fam) => T[ship + '/fam_' + fam];
const bestFam = Object.fromEntries(ships.map(id => [id, FAMS.slice().sort((a, b) => cell(id, b).wave - cell(id, a).wave)[0]]));
const clear0 = { any: 0 }; { let c = 0, n = 0; for (const id of ships) for (const f of FAMS) { c += cell(id, f).clear; n += cell(id, f).seeds; } clear0.any = c / n; }
const PERSON_CLEAR = 0.2, THIN = Math.min(1, PERSON_CLEAR / clear0.any);
function run(profile, ship, level, r) {
  const fam = profile === 'best' ? bestFam[ship] : FAMS[Math.floor(r() * 5)], ws = cell(ship, fam).wses;
  let w = ws[Math.floor(r() * ws.length)];
  if (w >= 21 && profile === 'person' && r() > THIN) w = 15 + Math.floor(r() * 6);   // a clear thinned into a late loss
  if (w >= 21) { if (r() > LV_CLEAR[level]) w = 12 + Math.floor(r() * 8) - Math.round(LV_DROP[level] / 2); }
  else w = Math.max(1, Math.round(w - LV_DROP[level]));
  return { fam, wave: Math.min(21, w), clear: w >= 21 };
}
function sequence(profile, sc, seed) {
  const r = rng(seed * 7919 + 17), open = new Set(ships.slice(0, sc.start)), lv = {}, clears = {}, got = new Set();
  const at = {}; let marks = 0, minutes = 0;
  const mark = (k) => { if (got.has(k)) return; got.add(k); marks++; for (let i = 0; i < sc.per; i++) { const nx = ships.find(id => !open.has(id)); if (nx) open.add(nx); } };
  for (let n = 1; n <= CAP; n++) {
    const list = ships.filter(id => open.has(id)), fresh = list.filter(id => !(clears[id + ':0']));
    const fav = list.slice().sort((a, b) => ((clears[b + ':all'] || 0) - (clears[a + ':all'] || 0)) || list.indexOf(a) - list.indexOf(b))[0];
    const ship = fresh.length && r() < 0.5 ? fresh[fresh.length - 1] : fav, level = lv[ship] || 0;
    const o = run(profile, ship, level, r);
    minutes += o.clear ? MIN_CLEAR : MIN_PER_WAVE * o.wave;
    if (o.wave >= 10) mark('w10:' + o.fam); if (o.wave >= 15) mark('w15:' + o.fam);
    if (o.clear) {
      mark('clear:' + o.fam); mark('first:' + ship + ':' + level);
      clears[ship + ':' + level] = (clears[ship + ':' + level] || 0) + 1; clears[ship + ':all'] = (clears[ship + ':all'] || 0) + 1;
      if (level < S.C.LEVELS) lv[ship] = level + 1;
    }
    const top = Math.max(0, ...Object.values(lv));
    const note = (k) => { if (at[k] === undefined) at[k] = { n, h: minutes / 60 }; };
    if (open.size > sc.start) note('first unlock');
    if (open.size >= ships.length / 2) note('half the ships');
    if (open.size >= ships.length) note('all ships');
    if (o.clear) note('first clear');
    if (top >= 3) note('level 3 open');
    if (top >= 5) note('level 5 open');
    if (o.clear && level === 5) { note('level 5 cleared'); break; }
  }
  return at;
}
const KEYS = ['first clear', 'first unlock', 'half the ships', 'all ships', 'level 3 open', 'level 5 open', 'level 5 cleared'];
const q = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
console.log(`X4: ${SEQ} sequences a cell, at most ${CAP} runs; runs (hours) as median [quarter, three quarters]; '>' not reached in a quarter or more`);
console.log(`level-0 clear rate per run: best ${(ships.reduce((s, id) => s + cell(id, bestFam[id]).clear / cell(id, bestFam[id]).seeds, 0) / ships.length).toFixed(2)}, any ${clear0.any.toFixed(2)}, person ${PERSON_CLEAR}`);
for (const sc of SCHEMES) {
  console.log('\n' + sc.name);
  for (const profile of ['best', 'any', 'person']) {
    const rows = []; for (let k = 0; k < SEQ; k++) rows.push(sequence(profile, sc, k + 1));
    const cells = KEYS.map(key => {
      const n = rows.map(r => r[key] ? r[key].n : Infinity).sort((a, b) => a - b), h = rows.map(r => r[key] ? r[key].h : Infinity).sort((a, b) => a - b);
      const f = (v) => v === Infinity ? '>' + CAP : String(v), fh = (v) => v === Infinity ? '-' : v.toFixed(0);
      return `${key} ${f(q(n, 0.5))} (${fh(q(h, 0.5))}h) [${f(q(n, 0.25))}, ${f(q(n, 0.75))}]`;
    });
    console.log('  ' + profile.padEnd(7) + cells.join(' | '));
  }
}

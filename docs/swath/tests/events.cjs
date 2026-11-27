// node tests/events.cjs — the event contract (presentation F3; group B template). Every event the rules emit
// (core.js ev(st, { type })) and every state the page derives has one row here: the sounds it plays, what it shows,
// and its class (one-shot, texture: so frequent it is part of the bed, jingle, or none with the reason). The test
// fails when the rules emit an event with no row, a row names an event that is gone, a row's sounds are not the ones
// react() plays for it, or a silent row gives no reason. A new event is carried through here (WORKING.md, the places).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
// type: [sounds, what it shows, class, reason when it has no sound]
const KIT = {
  // the wave: what the guns do
  fire: [['fire'], 'none (the bullets are the sight)', 'texture'],
  hit: [[], 'the body flashes pale for 4 frames', 'none', 'hundreds a second; the kill sound carries the guns'],
  kill: [['kill', 'down', 'hive'], 'sparks in the body\'s colour; a tough kind a ring; the lattice brightens with the rate (the final boss: none, its fall is the clear\'s)', 'texture'],
  blast: [['blast', 'surge'], 'two rings in the family\'s accent (V4); small bursts one ring', 'one-shot'],
  garrison: [['post'], 'a ring closing on the new turret, FIELD accent', 'one-shot'],
  guard: [['guard'], 'the EDGE ring breaks outward', 'one-shot'],
  glass: [[], 'GLASS CORE: a step lights on the HUD (the bell); a hit that takes the growth shatters in EDGE sparks and a ring, larger for more steps', 'none', 'its rise comes with the bell, its loss with a hit, each already sounded'],
  surge: [['surge'], 'the HOARD ring (drawn by its blast)', 'one-shot'],
  block: [['block'], 'sparks off the shield', 'one-shot'],
  shrug: [['shrug'], 'a ring on the DOME', 'one-shot'],
  // shards and overdrive
  shard: [['shard'], 'the shard flies to the ship', 'texture'],
  fade: [[], 'one dim spark', 'none', 'a shard lost is seen and never loud: many fade at once late in a wave'],
  od: [['od', 'odoff'], 'a gold ring closing on the ship, a note; on losing it the same ring dimmer', 'one-shot'],
  // enemies
  spawn: [[], 'the spawn ring (a telegraph drawn from the state)', 'none', 'the ring is the warning; a sound per spawn would be constant'],
  vanish: [[], 'sparks (more at the bell)', 'none', 'the bell or the escape carries the sound'],
  windup: [['windup'], 'the lunge line', 'one-shot'],
  dash: [['dash'], 'a ring where it left', 'one-shot'],
  launch: [['launch'], 'the dart leaves the launcher', 'one-shot'],
  brood: [['launch'], 'a ring on the hive', 'one-shot'],
  eat: [['eat'], 'gold sparks into the leech', 'one-shot'],
  escape: [['escape'], 'a ring and the note of what it took', 'one-shot'],
  mark: [['mark'], 'the BORER\'s ring on the ship\'s place', 'one-shot'],
  dig: [[], 'a few sparks', 'none', 'comes every few seconds; the mound on the move is the sight'],
  erupt: [['erupt'], 'rings, sparks, shake', 'one-shot'],
  sap: [['sap'], 'the floor piece breaks, a SAPPER ring', 'one-shot'],
  cast: [['cast'], 'the LOOM\'s ring round the ship (drawn from the state), a thread from the loom', 'one-shot'],
  mend: [['mend'], 'a ring closing on the ship, +1 HULL', 'one-shot'],
  throw: [['throw'], 'the trap flies in an arc; a ring marks where it lands (drawn from the state)', 'one-shot'],
  snap: [['snap'], 'a white crack along the line, the stake gone', 'one-shot'],
  sting: [['sting'], 'sparks in the FIELD accent where a turret threw something back', 'texture'],
  spines: [['spines'], 'a ring going out from a dead URCHIN as it throws its traps (Z5; its spines before)', 'one-shot'],   // (milestone 6)
  vortex: [['vortex'], 'a dashed ring closing on where the shell landed, in the BLAST accent', 'one-shot'],
  land: [['land'], 'a SAPPER ring where it lands (an URCHIN\'s trap: in its colour); it arms with a ring closing', 'one-shot'],
  soak: [['soak'], 'a few pale sparks; the SAPPER\'s shield of six plates is drawn while it stands planted (from the state)', 'texture'],
  pop: [['pop'], 'a SAPPER ring the size of the blast and sparks; in its last second the trap blinks and a ring closes on it (drawn from the state)', 'one-shot'],
  trap: [[], 'sparks and a SAPPER ring where it went off', 'none', 'it goes off only on the ship: the hit\'s own sound carries it'],
  dodge: [[], 'a flick of sparks in the HOUND\'s colour', 'none', 'several a second under fire; the sidestep itself is the sight'],
  stun: [['stun'], 'sparks, shake', 'one-shot'],
  bossphase: [['bossphase'], 'rings, shake', 'jingle'],
  // the ship
  hurt: [['hurt'], 'hit-stop, rings closing on the attacker, red flash, shake, the attacker\'s name the first time its kind hits in a run (S14-2)', 'one-shot'],
  // the run
  wave: [['wave'], 'the banner', 'jingle'],
  sweep: [['sweep', 'bell'], 'the whole field goes: rings, white, shake, banner (the largest effect)', 'jingle'],
  full: [['full'], 'a ring: hull full', 'one-shot'],
  clear: [['bossbreak'], 'the final blow: a white flash and shake; the boss\'s fall plays out (state outro), then the clear screen', 'one-shot'],
  onward: [[], 'the shop opens again (C7, endless after the boss)', 'none', 'the person chose it on the clear screen; the next wave\'s bell and banner announce what follows'],
  over: [['over'], 'shake, the end screen', 'jingle'],
  // the shop
  shop: [[], 'the shop screen', 'none', 'the bell announces it a moment before'],
  nav: [['nav'], 'the cursor', 'one-shot'],
  pick: [['pick'], 'the cursor', 'one-shot'],
  buy: [['buy', 'repair'], 'the card flashes NEW (a repair: the hull figure)', 'one-shot'],
  sell: [['sell'], 'the weapons row', 'one-shot'],
  reroll: [['reroll'], 'every unkept card flashes NEW', 'one-shot'],
  deepen: [['merge', 'buy'], 'the build readout', 'one-shot'],
  lock: [['lock'], 'KEPT in gold', 'one-shot'],
  deny: [['deny'], 'none (the price is already red)', 'one-shot'],
};
// states the page derives from the rules' state, not events (react() does not see them)
const STATES = {
  low: [['low'], 'a red frame round the field, beating faster at 1 hull', 'texture', 'main.js: hull 3 or less'],
  lockon: [['lockon'], 'the lunge line turns solid', 'one-shot', 'main.js: a charger whose line has just locked'],
  merge: [['merge'], 'the weapons row answers in gold; the slot opens outward', 'one-shot', 'main.js: a buy that merged'],
  outro: [['bossblast', 'bossdown', 'clear'], 'the boss shaking and flashing, five blasts across it, the fall with a ring that takes the field\'s enemies; then the end screen', 'jingle', 'main.js: the 132 frames after the final boss falls'],
  wipe: [['wipe'], 'the new screen uncovered left to right behind a bright edge (K5)', 'one-shot', 'main.js: the screen changes (not to the end screen, not the pause)'],
};
const core = fs.readFileSync(path.join(ROOT, 'core.js'), 'utf8'), main = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
const emitted = new Set([...core.matchAll(/ev\(st, \{ type: '([a-z]+)'/g)].map(m => m[1]));
const react = main.slice(main.indexOf('function react'), main.indexOf('\n  }\n', main.indexOf('function react')));
// the body of each case, following fall-through (case 'a': case 'b': body)
const cases = {}; { const re = /case '([a-z]+)':/g; let m, open = []; const marks = [];
  while ((m = re.exec(react))) marks.push([m[1], m.index, m.index + m[0].length]);
  marks.forEach(([t, , end], i) => { const next = marks[i + 1]; const body = react.slice(end, next ? next[1] : react.length); cases[t] = body; });
  for (let i = marks.length - 2; i >= 0; i--) if (!cases[marks[i][0]].trim()) cases[marks[i][0]] = cases[marks[i + 1][0]]; }
const sounds = (body) => { const b = body.split(/\bbreak;/)[0]; return new Set([...b.matchAll(/'([a-z]+)'/g)].map(m => m[1])); };
const bad = [];
for (const t of emitted) if (!KIT[t]) bad.push(t + ': emitted by the rules, no row');
for (const t of Object.keys(KIT)) {
  const [se, vis, cls, why] = KIT[t];
  if (!emitted.has(t)) bad.push(t + ': a row, but the rules no longer emit it');
  if (!cases[t]) { bad.push(t + ': no case in react()'); continue; }
  if (!['one-shot', 'texture', 'jingle', 'none'].includes(cls)) bad.push(t + ': class ' + cls);
  if (!se.length && !why) bad.push(t + ': silent with no reason');
  if (!vis) bad.push(t + ': nothing said about what it shows');
  const body = cases[t], named = sounds(body), plays = /SFX\.play/.test(body.split(/\bbreak;/)[0]);
  if (se.length && !plays) bad.push(t + ': the row says ' + se.join(',') + ', react() plays nothing');
  if (!se.length && plays) bad.push(t + ': react() plays a sound the row does not name');
  for (const s of se) if (!named.has(s)) bad.push(t + ': the row names ' + s + ', not found in its case');
}
const audio = fs.readFileSync(path.join(ROOT, 'audio.js'), 'utf8');
for (const [t, [se]] of [...Object.entries(KIT), ...Object.entries(STATES)]) for (const s of se) if (!new RegExp('\\b' + s + ':').test(audio)) bad.push(t + ': sound ' + s + ' is not in the kit (audio.js)');
for (const [t, [se]] of Object.entries(STATES)) for (const s of se) if (!main.includes("SFX.play('" + s + "'")) bad.push('state ' + t + ': main.js never plays ' + s);
// (S7) every weapon has its firing voice in audio.js's VOICE table, and no voice belongs to a weapon that is gone
{ const S = require('../core.js'), v = audio.slice(audio.indexOf('const VOICE = {'), audio.indexOf('\n    };', audio.indexOf('const VOICE = {')));
  const voices = new Set([...v.matchAll(/^\s+([a-z]+): \(\) =>/gm)].map(m => m[1]));
  for (const k of Object.keys(S.WEAPONS)) if (!voices.has(k)) bad.push('weapon ' + k + ': no firing voice (audio.js VOICE)');
  for (const k of voices) if (!S.WEAPONS[k]) bad.push('voice ' + k + ': no such weapon'); }
if (bad.length) { console.log('events FAIL\n' + bad.join('\n')); process.exit(1); }
const n = (c) => Object.values(KIT).filter(r => r[2] === c).length;
console.log(`events ok (${emitted.size} events, ${Object.keys(STATES).length} states; one-shot ${n('one-shot')}, texture ${n('texture')}, jingle ${n('jingle')}, none ${n('none')})`);

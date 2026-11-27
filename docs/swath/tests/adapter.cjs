// Thin wrapper for tools/ladder.mjs, audit.mjs, calibrate.mjs and the replay tools.
const S = require('../core.js'), B = require('../bots.js');

const HUNT = { greed: 10, hunt: ['leech', 'hive', 'sapper', 'dome'] };   // (a sapper only near and only while there is a floor: A6)
const X = process.env.BOT ? JSON.parse(process.env.BOT) : {};
if (process.env.PATCH) Object.assign(S.C, JSON.parse(process.env.PATCH));   // a trial: rule constants laid over the build's (children inherit it)   // a trial: options laid over the fit_ policies
const one = (k) => (st) => { st.weapons = [{ k, tier: 1, cd: 20, a: 0 }]; S.derive(st); };
const plus = (k) => (st) => { st.weapons.push({ k, tier: 1, cd: 20, a: 0 }); S.derive(st); };
module.exports = {
  tickS: 1 / 60,
  intent: { core: 'shard', primaryThreat: 'chaser', threats: ['chaser', 'charger', 'launcher', 'splitter', 'bulwark', 'boss', 'dart'] },
  create: (seed, opts) => S.create(seed, opts && opts.start),   // T1: opts.start, a run's start condition
  step: (st, input) => S.step(st, input),
  ended: (st) => st.over || st.t >= 60 * 60 * 40,
  elementStats: (rows) => { const tot = {}; let all = 0; for (const r of rows) for (const k in r.stats.dmg) { tot[k] = (tot[k] || 0) + r.stats.dmg[k]; all += r.stats.dmg[k]; } return 'dmg% ' + Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (100 * v / all).toFixed(0)).join(' ') + ' | stolen ' + (rows.reduce((s, r) => s + r.stats.stolen, 0) / rows.length).toFixed(0) + ' earned ' + (rows.reduce((s, r) => s + r.stats.earned, 0) / rows.length).toFixed(0); },
  result: (st) => ({ score: st.score, progress: st.clear ? 21 : st.wave, success: st.clear, failures: st.cause ? { [st.cause]: 1 } : {} }),
  events(st) {
    const out = [];
    for (const e of st.events) {
      if (e.type === 'shard') out.push({ type: 'action', source: 'shard' });
      else if (e.type === 'kill') out.push({ type: 'score', source: 'kill', amount: e.pts });
      else if (e.type === 'buy' || e.type === 'merge') out.push({ type: 'action', source: e.type });
      else if (e.type === 'reroll' || e.type === 'lock' || e.type === 'sell') out.push({ type: 'action', source: e.type });
      else if (e.type === 'spawn') out.push({ type: 'threat_appear', id: e.kind });
      else if (e.type === 'dash') out.push({ type: 'threat_fire', id: 'charger' });
      else if (e.type === 'launch') out.push({ type: 'threat_fire', id: 'dart' });
      else if (e.type === 'hurt') out.push({ type: 'threat_hit', id: e.cause });
      else if (e.type === 'over') out.push({ type: 'failure', cause: e.cause });
    }
    return out;
  },
  region: (st) => st.phase === 'wave' ? (st.wave <= 6 ? 'early' : st.wave <= 13 ? 'mid' : st.wave <= 19 ? 'late' : 'boss') : 'menu',
  threatPresent: (st, id) => st.enemies.length > 0,
  clone: (st) => S.clone(st),
  hash: (st) => S.hash(st),
  player: (st) => ({ x: st.p.x, y: st.p.y }),
  threats: (st) => st.enemies.map(e => ({ id: e.dart ? 'dart' : e.kind, x: e.x, y: e.y })),
  // variants change the state right after the ship is picked: one element on, off or forced
  variants: {
    nosep: (st) => { st.off.sep = true; },   // (s20) the tough kinds keep only their collision distance apart, as before
    noLeech: (st) => { st.off.leech = true; },
    noSapper: (st) => { st.off.sapper = true; },
    noDome: (st) => { st.off.dome = true; },
    noBorer: (st) => { st.off.borer = true; },
    noHound: (st) => { st.off.hound = true; },
    noLoom: (st) => { st.off.loom = true; },     // S11-4
    noPhalanx: (st) => { st.off.phalanx = true; },   // S11-4, milestone 5
    noUrchin: (st) => { st.off.urchin = true; },     // milestone 6
    noWard: (st) => { st.off.ward = true; },     // S11-1 off: tough kinds arrive open
    // C2: the difficulty levels (applied as the run begins; the arenas were removed, 2026-11-21)
    // (milestone 7) C6: the wave modifiers all off, or one at a time
    noMods: (st) => { st.off.mods = true; },
    ...Object.fromEntries(Object.values(S.C.MODS).map(id => ['noMod_' + id, (st) => { st.off['mod_' + id] = true; }])),
    oldBorer: (st) => { st.off.oldBorer = true; },
    oldGuard: (st) => { st.off.oldGuard = true; },     // (Z1) GUARD without its GUARD_INV ticks
    oldSpines: (st) => { st.off.oldSpines = true; },   // (Z5) the URCHIN's spines as before (fly and are gone), no traps
    oldLoom: (st) => { st.off.oldLoom = true; },       // (Z4) LOOM rings cast without looking at the other rings   // (s24) the BORER before its lead and burning zone
    oldDebut: (st) => { st.off.oldDebut = true; },     // (Z7) the kinds' first waves as before (3 to 17), no spotlight
    noSpot: (st) => { st.off.noSpot = true; },         // (Z7) the new debut table without the spotlight
    oldPace: (st) => { st.off.oldPace = true; },       // (Z8) the swarm's pace as before (no slower start)
    ...Object.fromEntries(['mods', 'finale', 'bell', 'double', 'soon'].map(id => ['only_' + id, (st) => { st.only = id; S.startWave(st, 1); }])),   // N1: one level's condition alone, at level 0 (a measurement)
    ...Object.fromEntries([1, 2, 3, 4, 5].map(n => ['level' + n, (st) => { st.level = n; S.startWave(st, 1); }])),
    noMini: (st) => { st.off.boss = true; },   // (C3) without the bosses of waves 12 and 16 (the last one comes by its own route)
    noHive: (st) => { st.off.hive = true; },
    // one copy of an item from the start (A3: what a weapon's own stat is worth against plain damage)
    ...Object.fromEntries(S.IKEYS.map(k => ['give_' + k, (st) => { st.items[k] = (st.items[k] || 0) + 1; S.derive(st); }])),
    // the same run on another ship (the policy picks VECTOR; the ship is swapped as the run begins)
    ...Object.fromEntries(S.SHIPS.map((sh, i) => ['ship_' + sh.id, (st) => { st.ship = i; st.traits = (sh.traits || []).slice(); st.weapons = sh.start.split(',').map(k => ({ k, tier: 1, cd: 20, a: 0 })); S.derive(st); st.p.hp = st.d.maxhp; S.startWave(st, 1); }])),
    // D2: one weapon alone from the start (with the solo_/fit_ policies, which buy no other kind)
    ...Object.fromEntries(S.WKEYS.map(k => ['start_' + k, one(k)])),
    ...Object.fromEntries(S.WKEYS.map(k => ['plus_' + k, plus(k)])),
  },
  policies: {
    idle: { profile: 'baseline', make: B.idle },
    circle: { profile: 'baseline', make: B.circle },
    greedy: { profile: 'baseline', make: B.greedy },
    fleer: { profile: 'precise', role: 'survive_only', make: B.fleer },
    // human: cautious about shards; human20: goes for them. Same reaction limits.
    human: { profile: 'human-limited', make: (seed) => B.human(seed) },
    // strong: dodges first and takes only free shards; strong10 weighs shards ten times as much
    strong: { profile: 'oracle', role: 'timid_probe', make: (seed) => B.strong(seed) },
    human20: { profile: 'human-limited', make: (seed) => B.human(seed, { greed: 20 }) },
    strong10: { profile: 'oracle', make: (seed) => B.strong(seed, { greed: 10 }) },
    strong25: { profile: 'oracle', role: 'greed_probe', make: (seed) => B.strong(seed, { greed: 25 }) },
    // probes: the shard-seeking full-knowledge player buying one stackable item at every chance
    maxOver: { profile: 'oracle', role: 'build_probe', make: (seed) => B.strong(seed, { greed: 10, only: 'over' }) },
    maxCaliber: { profile: 'oracle', role: 'build_probe', make: (seed) => B.strong(seed, { greed: 10, only: 'caliber' }) },
    maxPlate: { profile: 'oracle', role: 'build_probe', make: (seed) => B.strong(seed, { greed: 10, only: 'plate' }) },
    maxHot: { profile: 'oracle', role: 'build_probe', make: (seed) => B.strong(seed, { greed: 10, only: 'hot' }) },
    maxPierce: { profile: 'oracle', role: 'build_probe', make: (seed) => B.strong(seed, { greed: 10, only: 'pierce' }) },
    maxBait: { profile: 'oracle', role: 'build_probe', make: (seed) => B.strong(seed, { greed: 10, only: 'bait' }) },
    maxThrust: { profile: 'oracle', role: 'build_probe', make: (seed) => B.strong(seed, { greed: 10, only: 'thrust' }) },
    // D2: the same shopper held to one weapon kind, with the plain movement (solo_) and with movement that suits
    // the loadout (fit_). fitHunter is the hunting policy with that movement and the plain shopper.
    ...Object.fromEntries(S.WKEYS.flatMap(k => [
      ['solo_' + k, { profile: 'oracle', role: 'weapon_probe', make: (seed) => B.strong(seed, { ...HUNT, wonly: [k] }) }],
      ['fit_' + k, { profile: 'oracle', role: 'weapon_probe', make: (seed) => B.strong(seed, { ...HUNT, wonly: [k], fit: true, ...X }) }]])),
    // ... and as a second weapon beside PULSE: the shopper buys only those two kinds
    ...Object.fromEntries(S.WKEYS.flatMap(k => [
      ['pair_' + k, { profile: 'oracle', role: 'weapon_probe', make: (seed) => B.strong(seed, { ...HUNT, wonly: ['pulse', k] }) }],
      ['pairfit_' + k, { profile: 'oracle', role: 'weapon_probe', make: (seed) => B.strong(seed, { ...HUNT, wonly: ['pulse', k], fit: true, ...X }) }]])),
    // D1: one shopper per family (the movement follows the loadout), a shopper with no preference, and the plain one
    ...Object.fromEntries(S.FKEYS.map(f => ['fam_' + f, { profile: 'oracle', role: 'family', make: (seed) => B.strong(seed, { ...HUNT, fit: true, fam: f, ...X }) }])),
    ...Object.fromEntries(S.FKEYS.map(f => ['humfam_' + f, { profile: 'human-limited', role: 'family', make: (seed) => B.human(seed, { greed: 20, hunt: ['leech', 'hive', 'sapper', 'dome'], fit: true, fam: f }) }])),
    // A9: the same committed shoppers deepening at every chance (deep_) or never (flat_), to see what depth is worth
    ...Object.fromEntries(S.FKEYS.flatMap(f => [['deep_' + f, { profile: 'oracle', role: 'family', make: (seed) => B.strong(seed, { ...HUNT, fit: true, fam: f, deep: 9, ...X }) }], ['flat_' + f, { profile: 'oracle', role: 'family', make: (seed) => B.strong(seed, { ...HUNT, fit: true, fam: f, deep: -99 }) }]])),
    // E1: one family's shopper buying only one of that family's weapons (which weapon is each family's best, per ship)
    ...Object.fromEntries(S.FKEYS.flatMap(f => S.WKEYS.filter(k => S.WEAPONS[k].tags.includes(f)).map(k => ['famw_' + f + '_' + k, { profile: 'oracle', role: 'weapon_probe', make: (seed) => B.strong(seed, { ...HUNT, fit: true, fam: f, wonly: [k], ...X }) }]))),
    randomShop: { profile: 'oracle', role: 'family', make: (seed) => B.strong(seed, { ...HUNT, fit: true, shop: 'random' }) },
    // D3: the plain shopper with one item forbidden
    ...Object.fromEntries(S.IKEYS.map(k => ['ban_' + k, { profile: 'oracle', role: 'ablation', make: (seed) => B.strong(seed, { ...HUNT, fit: true, ban: [k] }) }])),
    // the plain shopper wanting one item at every chance: with ban_, the one-element-at-a-time judgment of an item
    ...Object.fromEntries(S.IKEYS.map(k => ['prefer_' + k, { profile: 'oracle', role: 'ablation', make: (seed) => B.strong(seed, { ...HUNT, fit: true, pref: { [k]: 1 } }) }])),
    // D4: the plain shopper wanting two stackable items at every chance (duo_X_Y; pair_ is taken by the weapon probes);
    // about 1,950 policies with fduo_ below, made only with DUO=1 in the environment (H3)
    ...(process.env.DUO ? Object.fromEntries(S.IKEYS.filter(k => (S.ITEMS[k].max || 1) >= 2).flatMap((a, i, st) => st.slice(i + 1).map(b => ['duo_' + a + '_' + b, { profile: 'oracle', role: 'ablation', make: (seed) => B.strong(seed, { ...HUNT, fit: true, pref: { [a]: 1, [b]: 1 } }) }]))) : {}),
    // ... and the family shopper wanting them (fduo_<family>_X_Y): a pair inside a committed build (DUO=1)
    ...(process.env.DUO ? Object.fromEntries(S.FKEYS.flatMap(f => S.IKEYS.filter(k => (S.ITEMS[k].max || 1) >= 2).flatMap((a, i, st) => st.slice(i + 1).map(b => ['fduo_' + f + '_' + a + '_' + b, { profile: 'oracle', role: 'ablation', make: (seed) => B.strong(seed, { ...HUNT, fit: true, fam: f, ...X, pref: { [a]: 1, [b]: 1 } }) }])))) : {}),
    ...Object.fromEntries(S.IKEYS.map(k => ['want_' + k,{ profile: 'oracle', role: 'ablation', make: (seed) => B.strong(seed, { ...HUNT, fit: true, want: [k] }) }])),
    fitHunter: { profile: 'oracle', make: (seed) => B.strong(seed, { ...HUNT, fit: true }) },
    // (s9) a fortress: FIELD on the shopper's side, holding the middle and leaving it only for danger (the person's
    // waves 13-17, still 80-91% of the time); fortressBlind does not see a borer's mark (does moving off it pay?)
    fortress: { profile: 'oracle', role: 'build_probe', make: (seed) => B.strong(seed, { ...HUNT, fit: true, fam: 'field', hold: 0.25, greed: 3, ...X }) },
    hunter: { profile: 'oracle', make: (seed) => B.strong(seed, { greed: 10, hunt: ['leech', 'hive'] }) },
    humanHunter: { profile: 'human-limited', make: (seed) => B.human(seed, { greed: 20, hunt: ['leech', 'hive'] }) },
  },
};

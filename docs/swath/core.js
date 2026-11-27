// SWATH — rules core (browser global SWATH / Node module). Deterministic, 60 ticks per second, no rendering.
// Move only; weapons fire themselves. Kills drop shards that fade: each one is score multiplier and shop money.
// Nothing shoots bullets at the ship: every threat is a body that can be destroyed.
// The whole run (ship select, waves, shop) advances through step(state, input), so a replay covers all of it.
(function (root) {
  'use strict';
  const C = {
    W: 960, H: 640,
    PR: 7, PSPEED: 3.8, INV: 70,          // ship radius, speed (units/tick), invulnerable ticks after a hit
    SHOCK_R: 130, SHOCK_V: 10, SHOCK_K: 7, RELAY_R: 140, WARD_R: 100, SPARK_TICK: 6, SPARK_DMG: 1.2, PICKPOCKET: 1.5,   // (SHOCK_K: SHOCKWAVE's throw at a blast's centre; RELAY_R: RELAY's reach)            // a hit shoves nearby enemies away
    SHARD_LIFE: 210, PICK: 60, PULL: 12,  // shard lifetime (ticks), pickup reach, speed of a pulled shard
    MULT_BASE: 0.5, MULT_RATE: 0.035,     // multiplier lost per second: BASE + RATE * multiplier
    OD0: 20, OD_STEP: 10, OD_STEP2: 1.5, OD_RATE: 1.3,   // overdrive: while the multiplier is at least OD0 + OD_STEP * wave + OD_STEP2 * wave^2, guns fire OD_RATE times as fast
    WARN_T: 50, SWEEP_T: 100,             // spawn telegraph; free collecting time after a wave
    CLEAR: 150,                           // nothing appears nearer the ship than this: a spawn ring the ship is in slides away from it
    WAVES: 20,
    TIER: [0, 1, 1.25, 1.6, 2, 2.5],      // damage per projectile by tier; a tier also adds projectiles
    TOP: 5,                               // highest tier; the shop sells up to III, the rest is merging
    WPRICE: [0, 45, 110, 240, 450, 850], ITEM_K: 0.75, INFL: 0.16,
    DEAR: 0, COPY: 0.35,                  // DEAR: every purchase raised all prices (0.03 until 20: B3, late shops of one or two purchases); each copy owned raises that item's by COPY
    REPAIR: 4, REPAIR_PRICE: 30, REPAIR_UP: 0.3,   // the shop always sells REPAIR hull; each one bought costs REPAIR_UP more
    BOUNTY: 25, BOUNTY_STEP: 10,          // the bounty of every bell survived: a floor under a bad wave
    CACHE_V: 5, CACHE_T: 180, CACHE_PILES: 3, // BELL CACHE: the bounty is laid on the field in CACHE_PILES piles of shards worth CACHE_V coins each, there for CACHE_T ticks of empty field (B2)
    SHATTER_R: 40, SHATTER_DMG: 0.6,
    ARC_R: 130, THORN_LIFE: 420, THORN_T: 12,   // ARC's jump; BRAMBLE's patch: how long it lasts, how often it cuts
    COFFER_FULL: 800, TRACER_R: 150, NEST_R: 150,   // (milestone 1) COFFER's full purse; TRACER's clear ring; NEST's reach from a turret      // SHATTER (a trait): the blast a bullet's kill sets off, radius and damage in chaser healths
    BURST: 0.25, BURST_R: 34,             // a burst (BLAST family): share of the victim's health dealt to its neighbours, and how far
    FAM_AT: [2, 4, 6],                    // parts of one family owned for its first, second and third effect
    LEAN: 0.6, LEAN_CAP: 3, BIAS: 1.5,    // the shop leans toward families already owned (per part, up to LEAN_CAP) and toward the ship's own
    GRAZE_N: 20, GRAZE_WAVE: 4, MEND_WAVE: 2,   // GRAZE (RAZOR): close kills per point of hull mended; GRAZE and NO DOCK mend at most so many a wave (m2: unbounded, RAZOR and PEDLAR took 40 to 260 hits a run and cleared)
    PATROL_R: 180, PATROL_X: 2,   // GARRISON's patrol (s26, the person): with FIELD MAIN a turret within PATROL_R of the ship fires PATROL_X as fast
    GLASS_STEP: 0.25, GLASS_MAX: 4,   // GLASS CORE (2026-11-24, the person): +25% more damage for every wave ended without a hit, four steps at most; a hit takes them all
    PAST: 400, PAST_MAX: 8, COIN_PTS: 10000,   // M2: DEEPEN past the bounds, first part's price (doubling each part), most parts; M3: points a coin left at the run's end is worth (as a hull point at the clear; 1000 to 10000 on 2026-11-24, B1: keeping coins is a choice against DEEPEN, not a rounding error)
    DEEP: 50, DEEP_UP: 1.22, DEEP_MAX: 12,   // DEEPEN: first part's price, how much dearer each part is, most parts one DEEPEN looks ahead for a change
    GUARD: 240, GUARD_KILL: 30, NEAR: 110, // EDGE: ticks for the guard to return; after a close kill (third effect); what counts as close
    GUARD_INV: 15,                        // (Z1, 2026-11-24) the guard taking a touch leaves the ship untouchable this many ticks, so a second body in the same press does not land
    SURGE_R: 160, SURGE_CD: 120, SURGE_N: 25, GILD_N: 3, GILD_MAX: 3,   // HOARD: the ring's reach, its beat in overdrive and in shards taken; a bolt every GILD_N shards outside overdrive; bolts per tick at most
    FREELANCE_MAX: 8, FREELANCE_PAY: 0.75, CATCH_ADD: 0.5, VAULT_ADD: 1.5, SCAV_TOUGH: 1.6,   // (2026-11-24: FREELANCE_MAX 4 to 8, LEDGER's FIELD build back; HOARD unmoved) (s20: the HOARD ships tightened on their economy and multiplier, hull untouched: were 2 (catch, the shard's own 1 + 1), 2, x2)
    TURRET_N: 0.08, TURRET_MAX: 1, SOW: 180, LINK: 380, LINK_DMG: 0.8, GAR0: 2, GAR_MAX: 10, BURST0: 0.2, BURST_N: 0.03, BURST_MAX: 0.75, ECHO0: 0.5,   // (s20: FIELD and BLAST lifted; were SOW 240, LINK_DMG 0.5, garrison 1 + n/2 to 8, burst 0.15 + 0.025 n to 0.6, echo 0.4)
    LINK_CD: 12, FLOOR_R: 100, GARRISON: 360,   // FIELD
    HIT_MULT: 0.5,                        // a hit also takes this share of the multiplier
    FODDER_DROP: 0.035, FODDER_DROP_MIN: 0.3,   // a chaser's chance to drop its shard falls by FODDER_DROP per wave
    TOUGH_DROP: 0.25,                     // the tough kinds drop this much more per wave: late shards lie where they died // weapon price by tier; all prices rise by INFL per wave
    FODDER_RAMP: 0.06, FODDER_RAMP2: 0.03,  // chasers stay a few shots all run if damage keeps pace
    HP_RAMP: 0.2, HP_RAMP2: 0.06,         // the tough kinds grow: 1 + RAMP * (wave-1) + RAMP2 * (wave-1)^2
    SP_RAMP: 0.012,
    PACE0: 0.9,   // Z8 (the person, after s30): the swarm starts at 90% of its old pace and reaches the old pace by wave 20
    SWARM_RAMP: 0.07, SWARM_RAMP2: 0.016,
    BEATS: 8,                             // at least this many chaser packs per wave
    FINALE: 0.12, FINALE_STEP: 0.035, FINALE_AT: [0.72, 0.8, 0.87, 0.93, 0.99],  // extra chasers (share of the wave's own: FINALE + STEP per wave) over the last quarter; the last pack lands as the bell goes                      // chasers per wave grow by this share of the table per wave, on top of the table
    PICK_CAP: 2, LIFE_CAP: 2,             // pickup reach and shard life never exceed twice the ship's own
    MINI: { 12: 2200, 16: 5000 }, MINI_R: 34,   // C3: the boss comes early in these waves with this health, smaller; still standing at the bell, it leaves and pays nothing
    BOSS_HP: 24000, BOSS_MIX: 0.4, BOSS_MIX_AT: 260,   // the boss's health (36000 until 14: a 97 s fight in s6; s24: it falls in 7 to 14 s, and 48000 added only 1.4 s, so it stays); wave 19's mix at this share through the boss fight, from this tick (C8)
    CELL: 40, SEP_TOUGH: 1.6,   // (s20) two tough bodies keep (r1 + r2) x SEP_TOUGH apart, at most CELL (the grid's reach); the fodder keeps r1 + r2
    ANCHOR_T: 120,
    // (E4: arenas removed, 2026-11-21, the person: PILLARS and RIVER changed neither the best family nor the best movement; history)
    // C6, milestone 7: wave modifiers, one wave each, the same in every run (as the campaign is); MOD below says what each does
    // C7: endless, after the boss (the person chooses to go on): the tables of waves 13, 14, 15, 17, 18, 19 in turn, every
    // kind but the fodder END_UP more each wave past 20 (the fodder's count and finale stay at wave 20's size), a modifier on
    // every other wave; every kind END_SP faster per wave past 20 (at most END_SPMAX), the tough kinds END_HP tougher per wave
    END_T: [13, 14, 15, 17, 18, 19], END_UP: 0.12, END_SP: 0.07, END_SPMAX: 2, END_HP: 0.15, END_HIT: 2, END_MODS: ['swarm', 'famine', 'fog', 'iron', 'rush', 'stampede'],
    MODS: { 4: 'swarm', 7: 'famine', 9: 'fog', 11: 'iron', 14: 'rush', 18: 'stampede' },
    // (s18, the person: a layout per level, fixed, so a level is learnt and its records compare.) N1 (2026-11-23, the
    // person): each level keeps everything below it and adds one condition a player can name, in LV_ORDER (measured
    // alone at level 0 and ordered from the smallest to the largest; history, "N1"):
    //   mods   MORE MODIFIED WAVES (MOD10: ten instead of six)      finale THE FINALES COME EARLIER (FINALE_AT_EARLY)
    //   bell   THE BELL TAKES THE SHARDS (FROZEN's rule for all)    double DOUBLE MODIFIERS (MOD10D: five of the ten doubled)
    //   soon   THE TOUGH KINDS COME A WAVE SOONER (LV_SOON; two waves was a cliff)
    // 'a+b': both at once. Of C2's percentages only the toughness step stays (LV_RAMP: every kind as tough as half a
    // wave later per level, named on the level step); LV_FINALE, LV_SPEED, LV_BOSS are 0, kept for a trial (PATCH).
    LV_ORDER: ['mods', 'finale', 'bell', 'double', 'soon'],
    LV_TEXT: { mods: 'MORE MODIFIED WAVES', finale: 'THE FINALES COME EARLIER', bell: 'THE BELL TAKES THE SHARDS', double: 'DOUBLE MODIFIERS', soon: 'THE TOUGH KINDS COME A WAVE SOONER' },
    MOD10: { 3: 'stampede', 5: 'swarm', 6: 'rush', 8: 'iron', 9: 'fog', 10: 'famine', 13: 'fog', 15: 'iron', 17: 'swarm', 18: 'stampede' },
    MOD10D: { 3: 'stampede', 5: 'swarm+fog', 6: 'rush', 8: 'iron', 9: 'fog', 10: 'famine+swarm', 13: 'fog+stampede', 15: 'iron+famine', 17: 'swarm+rush', 18: 'stampede' },
    LV_SOON: 1, FINALE_AT_EARLY: [0.55, 0.66, 0.77, 0.88, 0.99],
    SHIP_COLS: 14,   // (milestone 6: 42 ships, three rows of 14; milestone 5 had two rows of 18)
    // milestone 4: LEASH's stakes (how long, how often a line cuts the same body), VORTEX's draw (ticks, pull a tick,
    // reach as a share of its blast), CRATER's thorns, SPILLWAY's blasts, PERIMETER's throw, BENCHMARK's turrets, GOAD's swarm
    STAKE_LIFE: 300, LEASH_CD: 12, VORTEX_T: 36, VORTEX_PULL: 0.4, VORTEX_R: 2.2, CRATER_LIFE: 120, CRATER_N: 6, SPILL_N: 8, PERIM_CD: 30,
    // milestone 6: PALISADE's walls (life, half-length, how often a wall cuts the same body), CAIRN's draw (reach, most
    // shards one holds, pull speed), MUSTER's turrets (every so many ticks on the move, how long each stands), FOOTHOLD's
    // (a blast that kills so many leaves one, one every so many ticks, so many stand), TENDER's creep, URCHIN's spines
    FENCE_LIFE: 360, FENCE_L: 36, FENCE_CD: 12, CAIRN_R: 90, CAIRN_MAX: 40, CAIRN_V: 4, MUSTER_CD: 180, MUSTER_LIFE: 300,
    FOOT_K: 4, FOOT_CD: 120, FOOT_N: 4, TEND_V: 0.6, TEND_NEAR: 70, SALVAGE_N: 4,
    NET_R: 18, NET_N: 3,                  // milestone 5: DRAGNET's (and TRAWL's) reach from a bolt to a shard; most shards one DRAGNET bolt counts
    BENCH_T: 30, BENCH_CD: 90, BENCH_N: 5,   /* (s20: SURVEYOR lifted; were 45, 120, 3) */ GOAD_SP: 1.15, SNAP_K: 4,          // S14-1: ships a row on the ship select; the drawing and the keys share it
    // C2: levels after a clear (each one on top of the last): finales denser, kinds tougher as if later in the run,
    // repair dearer
    LEVELS: 5, LV_FINALE: 0, LV_RAMP: 0.5, LV_SPEED: 0, LV_BOSS: 0,   // (N1: were 0.25, 0.5, 0.03 and 0.1 a level; only the toughness step stays, shown as a figure: the named conditions alone left levels 2 to 4 flat)
    RAMP0: 1.0,                           // every kind as tough as so many waves later, at every level (s10: level 0 is the difficulty of 19, before B3's cheaper shop)                        // ANCHOR: ticks standing still to reach full strength (x4)
  };
  const PI = 3.141592653589793, R2 = 0.7071067811865476;

  // sin/cos from + - * / only, so a replay computes the same bits in every engine
  function sinPoly(x) { const x2 = x * x; return x * (1 + x2 * (-1 / 6 + x2 * (1 / 120 + x2 * (-1 / 5040 + x2 * (1 / 362880 + x2 * (-1 / 39916800 + x2 / 6227020800)))))); }
  function cosPoly(x) { const x2 = x * x; return 1 + x2 * (-1 / 2 + x2 * (1 / 24 + x2 * (-1 / 720 + x2 * (1 / 40320 + x2 * (-1 / 3628800 + x2 / 479001600))))); }
  function reduce(a) { const q = Math.round(a / (PI / 2)); return [a - q * (PI / 2), ((q % 4) + 4) % 4]; }
  // log2 from arithmetic alone (Math.log2 may differ between engines, and a review replay must not desynchronise):
  // halve or double into [1, 2), then 2 atanh((x - 1) / (x + 1)) / ln 2 by its series (error below 1e-12)
  function log2(x) {
    if (!(x > 0)) return -Infinity; let e = 0; while (x >= 2) { x /= 2; e++; } while (x < 1) { x *= 2; e--; }
    const y = (x - 1) / (x + 1), y2 = y * y; let t = y, s = 0; for (let k = 1; k < 40; k += 2) { s += t / k; t *= y2; }
    return e + 2 * s / 0.6931471805599453;
  }
  function sin(a) { const [r, q] = reduce(a); return q === 0 ? sinPoly(r) : q === 1 ? cosPoly(r) : q === 2 ? -sinPoly(r) : -cosPoly(r); }
  function cos(a) { const [r, q] = reduce(a); return q === 0 ? cosPoly(r) : q === 1 ? -sinPoly(r) : q === 2 ? -cosPoly(r) : sinPoly(r); }
  function mul32(s) { let a = (s + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
  function rnd(st) { const r = mul32(st.rs); st.rs = r[0]; return r[1]; }   // shop, level-ups, drops: differs per run
  function wrnd(st) { const r = mul32(st.ws); st.ws = r[0]; return r[1]; }  // wave layout: the same every run
  const clampX = (x, m) => x < m ? m : x > C.W - m ? C.W - m : x, clampY = (y, m) => y < m ? m : y > C.H - m ? C.H - m : y;

  // ---- ships: each one a different constraint
  const SHIPS = [
    // each ship: one thing it has, one thing it lacks, and one parameter of the run that only it changes.
    // base: the stats (STATS below) it starts from; bias: the families its shop leans toward
    // A ship is a row (backlog P4): base stats (STATS below), traits (TRAITS below), start weapons, the families its
    // shop leans to, and the build it is for. Its card on the select screen is made from the row (shipCard).
    { id: 'vector', name: 'VECTOR', base: { maxhp: 10, slots: 4 }, traits: ['bounty', 'nolock'], bias: ['stream'], start: 'pulse', build: 'MANY GUNS, PAID BY THE WAVE' },
    { id: 'anvil', name: 'ANVIL', base: { maxhp: 18, slots: 5, speed: 0.94, pick: 0.9 }, traits: ['drydock'], bias: ['field'], start: 'scatter,pulse', build: 'TAKES THE HITS AND HOLDS ITS GROUND' },
    { id: 'needle', name: 'NEEDLE', base: { maxhp: 11, slots: 2, speed: 1.12, dmg: 1.7 }, traits: ['trigger'], bias: ['hoard'], start: 'pulse', build: 'FEW GUNS, LIVES IN OVERDRIVE' },
    // P5's first ships (2026-11-17): one straight at each family that was best on no ship (FIELD, EDGE)
    { id: 'warden', name: 'WARDEN', base: { maxhp: 16, slots: 4 }, traits: ['fieldonly', 'foundry'], bias: ['field'], start: 'post', build: 'LAYS GROUND AND HOLDS IT' },
    { id: 'razor', name: 'RAZOR', base: { maxhp: 12, slots: 4, speed: 1.05, pick: 0.9 }, traits: ['brawler', 'graze'], bias: ['edge'], start: 'blades', build: 'FAST, CLOSE AND SHARP' },
    // milestone 1 (2026-11-17): CINDER goes straight at BLAST (ANVIL reaches it but leans to FIELD); one ship reaches
    // each family sideways, starting in another and carried over by a conversion (FLINT: STREAM kills become blasts;
    // HARROW: EDGE's close kills become a minefield; SKIFF: a STREAM hose that has to fight at EDGE's range; DREDGE:
    // BLAST kills become shards to gather; GILT: HOARD's gathering becomes fire rate); DRIFTER leans to nothing.
    { id: 'cinder', name: 'CINDER', base: { maxhp: 14, slots: 4, speed: 0.96 }, traits: ['demolition', 'wound'], bias: ['blast'], start: 'mortar', build: 'SETS THE CROWD ALIGHT' },
    { id: 'flint', name: 'FLINT', base: { maxhp: 11, slots: 4, pick: 0.9 }, traits: ['shatter'], bias: ['stream'], start: 'pulse', build: 'BULLETS THAT BREAK INTO FIRE' },
    { id: 'harrow', name: 'HARROW', base: { maxhp: 14, slots: 4, speed: 1.03, range: 0.85 }, traits: ['outpost'], bias: ['edge'], start: 'scatter', build: 'SOWS MINES WHERE IT FIGHTS' },
    { id: 'skiff', name: 'SKIFF', base: { maxhp: 9, slots: 4, speed: 1.08 }, traits: ['short'], bias: ['stream'], start: 'pulse', build: 'A HOSE AT ARM\'S LENGTH' },
    { id: 'dredge', name: 'DREDGE', base: { maxhp: 13, slots: 4, pick: 1.1, speed: 0.95 }, traits: ['spoil'], bias: ['blast'], start: 'mortar', build: 'BLOWS THE CROWD INTO COIN' },
    { id: 'gilt', name: 'GILT', base: { maxhp: 11, slots: 4, dmg: 0.9 }, traits: ['coinfire'], bias: ['hoard'], start: 'pulse,censer', build: 'EVERY SHARD SPEEDS THE GUNS' },
    { id: 'drifter', name: 'DRIFTER', base: { maxhp: 10, slots: 5 }, traits: ['arsenal', 'nolock'], bias: [], start: 'pulse', build: 'TAKES WHAT THE SHOP GIVES' },
    // milestone 2 (2026-11-18): HOARD straight (MAGPIE) and sideways from FIELD (LEDGER), then a second ship for each
    // of the other families, each built from traits no ship had used: BRACE (STREAM: few guns, two bullets each),
    // COMET (EDGE: speed is its damage), GLACIER (FIELD: holds its ground and gathers later), PEDLAR (BLAST: cheap goods, no dock)
    { id: 'magpie', name: 'MAGPIE', base: { maxhp: 9, slots: 4 }, traits: ['purse', 'magpie'], bias: ['hoard'], start: 'pulse', build: 'KEEPS ITS COINS, AND THEY KEEP ITS REACH' },
    { id: 'ledger', name: 'LEDGER', base: { maxhp: 13, slots: 4, speed: 0.97 }, traits: ['nobounty'], bias: ['hoard'], start: 'post,pulse', build: 'ITS TURRETS COLLECT THE BOUNTY' },
    { id: 'brace', name: 'BRACE', base: { maxhp: 9, slots: 4 }, traits: ['twin', 'spare'], bias: ['stream'], start: 'pulse', build: 'FEW GUNS, TWO BULLETS EACH' },
    { id: 'comet', name: 'COMET', base: { maxhp: 16, slots: 4, speed: 1.05, pick: 0.9 }, traits: ['hull', 'swift'], bias: ['edge'], start: 'scatter,pulse', build: 'ITS SPEED IS ITS DAMAGE' },
    { id: 'glacier', name: 'GLACIER', base: { maxhp: 13, slots: 4, speed: 0.97 }, traits: ['frozen', 'steady'], bias: ['field'], start: 'post', build: 'HOLDS ITS GROUND, GATHERS LATER' },
    // milestone 3 (2026-11-19): a third straight ship for BLAST (KILN), FIELD (BASTION) and HOARD (MOTH, with SIPHON),
    // and three that reach a family sideways: WISP (STREAM guns made EDGE's by range), SPARK (BLAST kills become
    // STREAM bolts), CUTPURSE (EDGE's close kills become HOARD's shards)
    { id: 'kiln', name: 'KILN', base: { maxhp: 13, slots: 4, pick: 0.9 }, traits: ['charged'], bias: ['blast'], start: 'mortar,pulse', build: 'FEW BLASTS, EACH A HEAVY ONE' },
    { id: 'bastion', name: 'BASTION', base: { maxhp: 14, slots: 4, speed: 0.96 }, traits: ['wardline'], bias: ['field'], start: 'post,pulse', build: 'FIGHTS BESIDE ITS TURRETS' },
    { id: 'moth', name: 'MOTH', base: { maxhp: 11, slots: 4, pick: 0.9 }, traits: ['scavenger'], bias: ['hoard'], start: 'siphon,pulse', build: 'LIVES ON THE TOUGH ONES' },
    { id: 'wisp', name: 'WISP', base: { maxhp: 9, slots: 4, speed: 1.06 }, traits: ['closeguard'], bias: ['edge'], start: 'pulse', build: 'A STREAM THAT BITES ONLY UP CLOSE' },
    { id: 'spark', name: 'SPARK', base: { maxhp: 12, slots: 4, range: 0.85 }, traits: ['sparks'], bias: ['stream'], start: 'mortar', build: 'EVERY BLAST THROWS BOLTS' },
    { id: 'cutpurse', name: 'CUTPURSE', base: { maxhp: 11, slots: 3, speed: 1.04 }, traits: ['pickpocket'], bias: ['hoard'], start: 'scatter', build: 'ROBS WHAT IT KILLS UP CLOSE' },
    { id: 'pedlar', name: 'PEDLAR', base: { maxhp: 12, slots: 4, speed: 0.95 }, traits: ['third', 'norepair'], bias: ['blast'], start: 'rampart', build: 'CHEAP GOODS, NO DOCK' },
    // milestone 4 (2026-11-19): LEASH's two ships (TETHER, FIELD; WHIP, EDGE) and VORTEX's (EDDY, BLAST); two sideways
    // ships between FIELD and BLAST, one each way (SURVEYOR: standing still becomes turrets; PETARD: turrets become
    // blasts); and GOAD, the first ship whose trait reaches the wave itself (P8): a faster swarm for harder hits
    { id: 'tether', name: 'TETHER', base: { maxhp: 12, slots: 4, speed: 0.97 }, traits: ['taut'], bias: ['field'], start: 'leash,pulse', build: 'SWINGS A LINE ROUND ITS STAKES' },
    { id: 'eddy', name: 'EDDY', base: { maxhp: 13, slots: 4, range: 0.9 }, traits: ['undertow'], bias: ['blast'], start: 'vortex,pulse', build: 'DRAWS THE CROWD INTO ONE PLACE' },
    { id: 'surveyor', name: 'SURVEYOR', base: { maxhp: 12, slots: 4, pick: 0.9 }, traits: ['benchmark'], bias: ['field'], start: 'pulse', build: 'STOPS, AND LEAVES A TURRET' },
    { id: 'petard', name: 'PETARD', base: { maxhp: 14, slots: 4, speed: 0.97 }, traits: ['detonate'], bias: ['blast'], start: 'post,pulse', build: 'ITS TURRETS END AS BOMBS' },
    { id: 'whip', name: 'WHIP', base: { maxhp: 13, slots: 4, speed: 1.04, pick: 0.9 }, traits: ['snap'], bias: ['edge'], start: 'leash,scatter', build: 'CRACKS ITS LINE ACROSS THE CROWD' },
    { id: 'goad', name: 'GOAD', base: { maxhp: 12, slots: 4, range: 0.9 }, traits: ['goad'], bias: [], start: 'pulse', build: 'CALLS THE SWARM ON, AND HITS BACK HARDER' },
    // milestone 5 (2026-11-19), appended after GOAD so the saved states' ship indices hold: FLARE's ship (HALO, BLAST, fights at range), DRAGNET's (SEINE, STREAM: its bolts gather
    // for the multiplier), FENCER (EDGE straight, GLAIVE), and three sideways: TRAWLER (STREAM bullets gather: HOARD),
    // PLINTH (FIELD's standing still made STREAM's fire rate), CLAYMORE (EDGE's close kills made BLAST's bursts)
    { id: 'halo', name: 'HALO', base: { maxhp: 13, slots: 4, range: 1.1, pick: 0.9 }, traits: ['keepaway'], bias: ['blast'], start: 'flare,pulse', build: 'KEEPS THE CROWD AT ARM\'S LENGTH AND BURNS IT THERE' },
    { id: 'seine', name: 'SEINE', base: { maxhp: 11, slots: 4, speed: 0.97 }, traits: ['catch'], bias: ['stream'], start: 'dragnet,pulse', build: 'ITS BOLTS HAUL IN THE SHARDS' },
    { id: 'fencer', name: 'FENCER', base: { maxhp: 12, slots: 4, speed: 1.04, range: 0.9 }, traits: ['feint'], bias: ['edge'], start: 'glaive,pulse', build: 'STRIKES GOING IN, NOT COMING OUT' },
    { id: 'trawler', name: 'TRAWLER', base: { maxhp: 12, slots: 4, speed: 0.97 }, traits: ['trawl'], bias: ['hoard'], start: 'pulse', build: 'ITS STREAM SWEEPS THE FLOOR CLEAN' },
    { id: 'plinth', name: 'PLINTH', base: { maxhp: 14, slots: 4, speed: 0.95 }, traits: ['rooted'], bias: ['stream'], start: 'anchor,pulse', build: 'STANDS, AND POURS IT ON' },
    { id: 'claymore', name: 'CLAYMORE', base: { maxhp: 13, slots: 4, speed: 1.02, range: 0.85 }, traits: ['pointcharge'], bias: ['blast'], start: 'scatter', build: 'WHAT DIES NEAR IT GOES UP' },
    // milestone 6 (2026-11-20), the last ship batch, appended after CLAYMORE: three aimed at FIELD (best on no ship at
    // milestone 5): DROVER straight (turrets left on the move, for a ship that cannot stand), MASON straight (PALISADE's
    // walls), BRAZIER sideways from BLAST (a blast's kills raise turrets); BURSAR (HOARD sideways from FIELD, CAIRN),
    // MIRE (EDGE: close ground is slow ground), FURNACE (BLAST: blasts near the ship are larger)
    { id: 'drover', name: 'DROVER', base: { maxhp: 13, slots: 4, pick: 0.9 }, traits: ['muster'], bias: ['field'], start: 'post,pulse', build: 'LEAVES TURRETS IN ITS WAKE' },
    { id: 'mason', name: 'MASON', base: { maxhp: 14, slots: 4, speed: 0.97 }, traits: ['mortise'], bias: ['field'], start: 'palisade,pulse', build: 'WALLS OFF WHAT FOLLOWS IT' },
    { id: 'brazier', name: 'BRAZIER', base: { maxhp: 13, slots: 4, speed: 0.97 }, traits: ['foothold'], bias: ['field'], start: 'mortar,pulse', build: 'WHERE ITS SHELLS BURN, TURRETS RISE' },
    { id: 'bursar', name: 'BURSAR', base: { maxhp: 12, slots: 4, speed: 0.97 }, traits: ['vault'], bias: ['hoard'], start: 'cairn,pulse', build: 'BANKS ITS SHARDS IN CAIRNS' },
    { id: 'mire', name: 'MIRE', base: { maxhp: 14, slots: 4, speed: 0.98 }, traits: ['underfoot'], bias: ['edge'], start: 'scatter,pulse', build: 'WHAT COMES CLOSE WADES' },
    { id: 'furnace', name: 'FURNACE', base: { maxhp: 13, slots: 4, pick: 0.9 }, traits: ['backdraft'], bias: ['blast'], start: 'mortar,pulse', build: 'ITS FIRES BURN HOTTEST AT HAND' },
  ];

  // ---- weapons. aim: near / far / dense (largest crowd) / orbit / trail. A tier adds projectiles: count[tier].
  const WEAPONS = {
    pulse: { name: 'PULSE', aim: 'near', cd: 8, dmg: 1, sp: 11, range: 300, count: [0, 1, 2, 3, 4, 5], unit: 'BARREL', text: 'A STREAM AT THE NEAREST', tags: ['stream'], grows: 'FIRE RATE' },
    scatter: { name: 'SCATTER', aim: 'near', cd: 30, dmg: 0.8, sp: 9, range: 170, count: [0, 6, 9, 12, 15, 18], unit: 'PELLET', text: 'A SHORT WIDE FAN, HARDEST UP CLOSE', tags: ['edge'], grows: 'CLOSENESS', close: 0.5 },
    lance: { name: 'LANCE', aim: 'far', cd: 50, dmg: 5, sp: 16, range: 520, count: [0, 1, 2, 3, 4, 5], pierce: 6, unit: 'BOLT', text: 'PIERCING BOLTS AT THE FARTHEST', tags: ['stream'], grows: 'GUN RANGE' },
    blades: { name: 'BLADES', aim: 'orbit', dmg: 2.5, orbit: 60, w: 0.1, count: [0, 2, 3, 4, 5, 6], unit: 'BLADE', text: 'ORBITING EDGES / IGNORE SHIELDS', tags: ['edge'], grows: 'SHIP SPEED' },
    mortar: { name: 'MORTAR', aim: 'dense', cd: 70, dmg: 2.5, range: 400, rad: 62, fly: 30, count: [0, 1, 2, 3, 4, 5], unit: 'SHELL', text: 'SHELLS INTO THE THICKEST CROWDS', tags: ['blast'], grows: 'BLAST RADIUS' },
    post: { name: 'POST', aim: 'post', cd: 300, dmg: 1, sp: 11, range: 260, fire: 6, count: [0, 1, 2, 3, 4, 5], unit: 'TURRET', text: 'A TURRET LEFT WHERE YOU WERE; IT STAYS AND FIRES', tags: ['field', 'stream'], grows: 'TURRETS STANDING' },
    // (E1) five more, so that every family has two of its own; HOARD had none
    glaive: { name: 'GLAIVE', aim: 'near', cd: 40, dmg: 3.2, sp: 8, range: 210, count: [0, 1, 2, 2, 3, 4], ret: true, pierce: 99, unit: 'GLAIVE', text: 'THROWN AND CAUGHT / CUTS GOING AND COMING BACK', tags: ['edge'], grows: 'PICKUP REACH' },
    anchor: { name: 'ANCHOR', aim: 'near', cd: 36, dmg: 3.4, sp: 14, range: 340, count: [0, 1, 2, 3, 4, 5], pierce: 2, unit: 'BEAM', text: 'BEAMS THAT HIT HARDER THE LONGER YOU STAND STILL (x4)', tags: ['field'], grows: 'TIME STANDING STILL' },
    rampart: { name: 'RAMPART', aim: 'wall', cd: 36, dmg: 6, sp: 12, range: 220, rad: 40, count: [0, 1, 2, 3, 4, 5], unit: 'BOLT', text: 'FIRED FROM THE WALLS AT WHAT IS NEAR THEM; BURSTS', tags: ['blast'], grows: 'GUN RANGE' },
    censer: { name: 'CENSER', aim: 'near', cd: 12, dmg: 0.45, sp: 10, range: 260, count: [0, 1, 2, 3, 4, 5], unit: 'BARREL', text: 'A STREAM THAT GROWS WITH THE MULTIPLIER', tags: ['hoard'], grows: 'MULTIPLIER' },
    toll: { name: 'TOLL', aim: 'toll', dmg: 4, rad: 95, count: [0, 14, 12, 10, 8, 6], unit: 'SHARD', text: 'A RING OF FIRE ROUND THE SHIP EVERY SO MANY SHARDS', tags: ['hoard', 'blast'], grows: 'SHARDS TAKEN' },
    // (milestone 1) HOARD's third weapon, and a sink for the purse while the wave runs (B1)
    coffer: { name: 'COFFER', aim: 'near', cd: 22, dmg: 2.4, sp: 10, range: 280, count: [0, 1, 2, 3, 4, 5], unit: 'BARREL', text: 'FIRES YOUR COINS: A COIN A VOLLEY, UP TO TWICE AS HARD WITH A FULL PURSE', tags: ['hoard'], grows: 'COINS KEPT' },
    // (milestone 1) STREAM's and FIELD's fourth: a bolt that jumps on, and ground that hurts what stands on it
    // (milestone 3) HOARD's fourth weapon: close work that pays
    siphon: { name: 'SIPHON', aim: 'near', cd: 14, dmg: 1.6, sp: 12, range: 170, count: [0, 1, 2, 3, 4, 5], unit: 'BOLT', text: 'SHORT BOLTS; WHAT THEY KILL DROPS ONE SHARD MORE', tags: ['hoard', 'edge'], grows: 'BOLTS' },
    arc: { name: 'ARC', aim: 'near', cd: 18, dmg: 1.5, sp: 13, range: 300, count: [0, 1, 2, 3, 4, 5], jump: [0, 2, 3, 3, 4, 4], unit: 'BOLT', text: 'A BOLT THAT JUMPS FROM EACH ONE IT HITS TO THE NEAREST NEXT', tags: ['stream'], grows: 'JUMPS' },
    bramble: { name: 'BRAMBLE', aim: 'patch', cd: 100, dmg: 1.3, rad: 50, count: [0, 2, 3, 4, 5, 6], unit: 'PATCH', text: 'THORNS LEFT WHERE YOU WERE: THEY CUT WHAT STANDS IN THEM', tags: ['field', 'edge'], grows: 'BLAST RADIUS' },
    // (milestone 4) FIELD's and BLAST's fifth: a line swung round a stake, and a shell that gathers the crowd first
    leash: { name: 'LEASH', aim: 'leash', cd: 75, dmg: 3, range: 230, count: [0, 1, 2, 2, 3, 3], unit: 'STAKE', text: 'A STAKE WHERE YOU WERE; A LINE FROM IT TO THE SHIP CUTS WHAT IT CROSSES; STRETCHED, IT DRAGS THE STAKE', tags: ['field', 'edge'], grows: 'GUN RANGE' },
    vortex: { name: 'VORTEX', aim: 'dense', cd: 100, dmg: 3.2, range: 380, rad: 55, fly: 30, count: [0, 1, 2, 2, 3, 4], unit: 'SHELL', text: 'A SHELL THAT DRAWS THE CROWD TOGETHER, THEN BURSTS', tags: ['blast', 'field'], grows: 'BLAST RADIUS' },
    // (milestone 5) STREAM's fifth and HOARD's fifth: a bolt through everything that bursts where its range ends, and
    // bolts that bring back the shards they cross and hit harder for each
    flare: { name: 'FLARE', aim: 'near', cd: 45, dmg: 0.7, sp: 9, range: 250, rad: 46, flare: 4, count: [0, 1, 2, 2, 3, 4], pierce: 99, unit: 'FLARE', text: 'A BOLT THROUGH EVERYTHING; IT BURSTS WHERE ITS RANGE ENDS', tags: ['stream', 'blast'], grows: 'GUN RANGE' },
    dragnet: { name: 'DRAGNET', aim: 'near', cd: 12, dmg: 1.3, sp: 10, range: 280, count: [0, 1, 2, 3, 4, 5], unit: 'BOLT', text: 'BOLTS BRING YOU THE SHARDS THEY CROSS, AND HIT 25% HARDER FOR EACH (X2 AT MOST)', tags: ['hoard', 'stream'], grows: 'PICKUP REACH' },
    // (milestone 6) FIELD's sixth and seventh, both for a ship on the move (every FIELD weapon cell was 0/8 at
    // milestone 5): walls across the ship's wake that hold back and cut what follows, and a turret that banks shards
    palisade: { name: 'PALISADE', aim: 'fence', cd: 60, dmg: 2.2, count: [0, 2, 3, 4, 5, 6], unit: 'WALL', text: 'A WALL ACROSS YOUR WAKE: IT HOLDS BACK AND CUTS WHAT RUNS INTO IT', tags: ['field', 'edge'], grows: 'BLAST RADIUS' },
    cairn: { name: 'CAIRN', aim: 'cairn', cd: 480, dmg: 1, sp: 11, range: 240, fire: 6, count: [0, 1, 1, 2, 2, 3], unit: 'CAIRN', text: 'A TURRET THAT GATHERS THE SHARDS NEAR IT AND FIRES FASTER FOR EACH (X3); FLY BY TO TAKE THEM', tags: ['field', 'hoard'], grows: 'SHARDS HELD' },
    mine: { name: 'MINE', aim: 'trail', cd: 45, dmg: 3, rad: 50, count: [0, 1, 2, 3, 4, 5], unit: 'MINE', text: 'LAID BEHIND YOU AS YOU FLY', tags: ['blast', 'field'], grows: 'MINES LAID' },
  };
  const WKEYS = Object.keys(WEAPONS);

  // ---- families: every weapon and item belongs to one or two. Owning 2 / 4 / 6 different parts of a family
  // (C.FAM_AT) switches on its effects in turn. An effect is a rule, not a percentage.
  // Only the ship's MAIN family is on (see derive).
  // Each effect has a size that grows with every further part of the family, without a last step (famFx below);
  // the third entry puts that size in words.
  const pct = (v) => Math.round(v * 100) + '%', sec = (t) => (Math.round(t / 6) / 10) + ' S';
  const FAMS = {
    stream: { name: 'STREAM', th: [
      ['FOLLOW-THROUGH', 'A BULLET THAT KILLS FLIES ON', (x) => 'ON PAST ' + x.through + (x.through > 1 ? ' KILLS' : ' KILL')],
      ['CROSSFIRE', 'EVERY GUN ALSO FIRES BEHIND ITS AIM', (x) => x.back + ' BEHIND'],
      ['STORM', 'EVERY GUN FIRES HALF ITS BARRELS AT MORE TARGETS', (x) => x.storm + ' MORE TARGETS']] },
    blast: { name: 'BLAST', th: [
      ['VOLATILE', 'WHAT A BLAST KILLS BURSTS', (x) => 'BURSTS ' + pct(x.burst)],
      ['CHAIN', 'EVERYTHING YOUR WEAPONS KILL BURSTS', (x) => 'BURSTS ' + pct(x.burst)],
      ['AFTERSHOCK', 'EVERY BLAST GOES OFF A SECOND TIME', (x) => 'AGAIN AT ' + pct(x.echo)]] },
    field: { name: 'FIELD', th: [
      ['GARRISON', 'EVERY 6 SECONDS A TURRET IS LEFT WHERE YOU ARE; EVERY FIELD PART MAKES TURRETS HIT HARDER; TURRETS NEAR YOU FIRE TWICE AS FAST', (x) => x.garrison + ' TURRETS STAND, +' + pct(x.turret)],
      ['CROSSLINK', 'A CUTTING BEAM JOINS EACH TURRET TO THE NEXT', (x) => 'CUTS ' + pct(x.link / C.LINK_DMG)],
      ['SOWER', 'TURRETS LAY MINES AT THEIR FEET', (x) => 'A MINE EVERY ' + sec(x.sow)]] },
    edge: { name: 'EDGE', th: [
      ['GUARD', 'A CHASER THAT TOUCHES YOU DIES INSTEAD', (x) => 'GUARD BACK IN ' + sec(x.guard)],
      ['POINT BLANK', 'WHAT IS INSIDE YOUR RING TAKES DOUBLE DAMAGE', (x) => 'RING ' + Math.round(x.near)],
      ['BLOOD GUARD', 'A KILL INSIDE YOUR RING BRINGS THE GUARD BACK AND ITS SHARDS FLY TO YOU', (x) => 'GUARD IN ' + sec(x.guardKill) + ' AFTER KILL']] },
    hoard: { name: 'HOARD', th: [
      ['SURGE', 'EVERY 25 SHARDS TAKEN A RING CLEARS THE CHASERS AROUND YOU; IN OVERDRIVE ALSO EVERY 2 SECONDS', (x) => 'RING ' + Math.round(x.surge)],
      ['GILDED', 'EVERY THIRD SHARD TAKEN FIRES A BOLT; IN OVERDRIVE EVERY SHARD', (x) => 'BOLT ' + pct(x.gild)],
      ['MOTHERLODE', 'IN OVERDRIVE THE TOUGH KINDS DROP MORE', (x) => 'TOUGH DROP X' + x.lode]] },
  };
  const FKEYS = Object.keys(FAMS);

  // ---- items: every one states its minus, and no bullet-changing item pays for itself in damage.
  // They are the only way the ship grows. apply(d, n) edits the derived stats; n = copies owned.
  // max 99 = no cap: the price of each further copy is what stops it.
  const pw = (k, n) => { let v = 1; for (let i = 0; i < n; i++) v *= k; return v; };
  const ITEMS = {
    over: { name: 'OVERCLOCK', tags: ['stream'], plus: '+20% FIRE RATE', minus: '-1 MAX HULL', max: 99, price: 60, apply: (d, n) => { d.rate *= 1 + 0.2 * n; d.maxhp -= n; } },
    caliber: { name: 'CALIBER', tags: ['blast'], plus: '+25% DAMAGE', minus: '-6% FIRE RATE', max: 99, price: 60, apply: (d, n) => { d.dmg *= 1 + 0.25 * n; d.rate *= pw(0.94, n); } },
    hot: { name: 'HOT SHOT', tags: ['blast'], plus: '+30% DAMAGE', minus: 'SHARDS FADE 10% SOONER', max: 5, price: 65, apply: (d, n) => { d.dmg *= 1 + 0.3 * n; d.life *= pw(0.9, n); } },
    heavy: { name: 'HEAVY ROUNDS', tags: ['stream'], plus: '+25% DAMAGE', minus: '-15% BULLET SPEED', max: 4, price: 60, apply: (d, n) => { d.dmg *= 1 + 0.25 * n; d.bspeed *= pw(0.85, n); } },
    glass: { name: 'GLASS CORE', tags: ['edge'], plus: '+50% DAMAGE; +25% MORE FOR EACH WAVE WITHOUT A HIT (UP TO +150%)', minus: 'EVERY HIT COSTS 2 HULL AND ALL THE GROWTH', max: 1, price: 95, apply: (d, n, st) => { d.dmg *= 1.5 + C.GLASS_STEP * Math.min(C.GLASS_MAX, (st && st.glassN) || 0); d.hitCost = 2; } },
    plate: { name: 'PLATING', tags: ['field'], plus: '+3 MAX HULL', minus: '-5% SPEED', max: 99, price: 55, apply: (d, n) => { d.maxhp += 3 * n; d.speed *= pw(0.95, n); } },
    thrust: { name: 'THRUSTER', tags: ['edge'], plus: '+10% SPEED', minus: '-1 MAX HULL', max: 4, price: 55, apply: (d, n) => { d.speed *= 1 + 0.1 * n; d.maxhp -= n; } },
    barrel: { name: 'LONG BARREL', tags: ['stream'], plus: '+15% GUN RANGE', minus: '-5% FIRE RATE', max: 4, price: 50, apply: (d, n) => { d.range *= 1 + 0.15 * n; d.rate *= pw(0.95, n); } },
    // (its minus was OVERDRIVE MARK 20% HIGHER until build 14: in s6 it kept the person out of overdrive for waves 9 to
    // 15, so the plus never ran. Now both halves act only in overdrive)
    reactor: { name: 'REACTOR', tags: ['hoard'], plus: 'OVERDRIVE FIRES 15% FASTER STILL', minus: 'IN OVERDRIVE ENEMIES ARE 10% FASTER', max: 3, price: 70, apply: (d, n) => { d.odRate += 0.15 * n; d.odHaste += 0.1 * n; } },
    split: { name: 'SPLITTER', tags: ['stream'], plus: 'BULLETS SPLIT IN TWO ON HIT', minus: 'SHARDS FADE 15% SOONER', max: 2, price: 90, apply: (d, n) => { d.split += n; d.life *= pw(0.85, n); } },
    bounce: { name: 'RICOCHET', tags: ['stream'], plus: 'BULLETS BOUNCE OFF WALLS TWICE', minus: '-10% PICKUP REACH', max: 2, price: 70, apply: (d, n) => { d.bounce += 2 * n; d.pick *= pw(0.9, n); } },
    pierce: { name: 'PIERCER', tags: ['stream'], plus: 'BULLETS PASS THROUGH +1 ENEMY', minus: '-5% SPEED', max: 6, price: 75, apply: (d, n) => { d.pierce += n; d.speed *= pw(0.95, n); } },
    homing: { name: 'SEEKER', tags: ['stream'], plus: 'BULLETS CURVE TOWARD WHAT IS NEAR THEM', minus: '-20% BULLET SPEED', max: 1, price: 85, apply: (d) => { d.homing = 1; d.bspeed *= 0.8; } },
    far: { name: 'FAR SIGHT', tags: ['stream'], plus: 'GUNS AIM AT THE FARTHEST / +25% RANGE', minus: 'NEAR ENEMIES ARE IGNORED', max: 1, price: 65, aim: true, apply: (d) => { d.target = 'far'; d.range *= 1.25; } },
    weak: { name: 'CULLER', tags: ['edge'], plus: 'GUNS AIM AT THE WEAKEST / +20% DAMAGE', minus: '-20% RANGE', max: 1, price: 65, aim: true, apply: (d) => { d.target = 'weak'; d.dmg *= 1.2; d.range *= 0.8; } },
    head: { name: 'BOWSPRIT', tags: ['edge'], plus: 'GUNS FIRE WHERE YOU FLY / +50% DAMAGE', minus: 'NO AUTO-AIM', max: 1, price: 65, aim: true, apply: (d) => { d.heading = true; d.dmg *= 1.5; } },
    magnet: { name: 'MAGNET', tags: ['hoard'], plus: '+40% PICKUP REACH', minus: 'SHARDS FADE 15% SOONER', max: 2, price: 55, apply: (d, n) => { d.pick *= 1 + 0.4 * n; d.life *= pw(0.85, n); } },
    amber: { name: 'AMBER', tags: ['hoard'], plus: 'SHARDS LAST 40% LONGER', minus: '-15% PICKUP REACH', max: 2, price: 55, apply: (d, n) => { d.life *= 1 + 0.4 * n; d.pick *= pw(0.85, n); } },
    bait: { name: 'BAIT', tags: ['hoard'], plus: '+30% SHARDS FROM KILLS', minus: 'ENEMIES 8% FASTER', max: 3, price: 85, apply: (d, n) => { d.drop += 0.3 * n; d.espeed *= 1 + 0.08 * n; } },
    keel: { name: 'KEEL', tags: ['hoard'], plus: 'MULTIPLIER DECAYS 40% SLOWER', minus: '-6% SPEED', max: 3, price: 50, apply: (d, n) => { d.decay *= pw(0.6, n); d.speed *= pw(0.94, n); } },
    mend: { name: 'MENDER', tags: ['field'], plus: '+1 HULL AFTER EACH WAVE', minus: '-6% SPEED', max: 3, price: 80, apply: (d, n) => { d.regen += n; d.speed *= pw(0.94, n); } },
  };
  Object.assign(ITEMS, {
    // BLAST
    payload: { name: 'PAYLOAD', tags: ['blast'], plus: 'BLASTS 10% WIDER FOR EVERY POINT OF HULL MISSING (UP TO +80%)', minus: '-1 MAX HULL', max: 1, price: 65, hurt: true, apply: (d) => { d.maxhp -= 1; } },   // (A4, 2026-11-17; was +25% radius, -8% fire rate: moved nothing measurable)
    fuse: { name: 'SHORT FUSE', tags: ['blast'], plus: 'SHELLS LAND AND MINES ARM TWICE AS FAST', minus: '-10% GUN RANGE', max: 1, price: 60, apply: (d) => { d.fuse = 0.5; d.range *= 0.9; } },
    frag: { name: 'FRAGMENTS', tags: ['blast', 'stream'], plus: 'IN OVERDRIVE EVERY BLAST THROWS 8 BULLETS', minus: '-12% BLAST RADIUS', max: 2, price: 85, apply: (d, n) => { d.frag += n; d.blast *= pw(0.88, n); } },
    reactive: { name: 'REACTIVE HULL', tags: ['blast', 'edge'], plus: 'A HIT ON YOU SETS OFF A WIDE BLAST THAT CLEARS THE CHASERS AROUND THE SHIP', minus: '-1 MAX HULL', max: 1, price: 70, apply: (d) => { d.reactive = 1; d.maxhp -= 1; } },
    // FIELD
    depot: { name: 'DEPOT', tags: ['field'], plus: '+1 TURRET PER POST / +1 MINE PER DROP', minus: '-6% SPEED', max: 3, price: 80, apply: (d, n) => { d.floor += n; d.speed *= pw(0.94, n); } },
    snare: { name: 'SNARE', tags: ['field', 'edge'], plus: 'ENEMIES NEAR YOUR TURRETS AND MINES ARE 30% SLOWER', minus: '-10% PICKUP REACH', max: 1, price: 70, apply: (d) => { d.snare = 0.3; d.pick *= 0.9; } },
    beacon: { name: 'BEACON', tags: ['field', 'hoard'], plus: '+6% DAMAGE FOR EVERY TURRET AND MINE YOU HAVE OUT (UP TO +60%)', minus: '-6% SPEED', max: 1, price: 75, apply: (d) => { d.beacon = 1; d.speed *= 0.94; } },   // (A4; was: shards near the floor fade half as fast)
    // EDGE
    choke: { name: 'CHOKE', tags: ['edge'], plus: '+60% DAMAGE AT POINT BLANK, FADING WITH DISTANCE', minus: '-10% GUN RANGE', max: 3, price: 60, apply: (d, n) => { d.close += 0.6 * n; d.range *= pw(0.9, n); } },
    // HOARD
    prism: { name: 'PRISM', tags: ['hoard'], plus: 'A SHARD TAKEN IN OVERDRIVE ADDS 2 TO THE MULTIPLIER', minus: 'OUT OF OVERDRIVE THE MULTIPLIER FADES 30% FASTER', max: 1, price: 70, apply: (d) => { d.prism = 1; } },   // (A4, E2: its old minus, mark +15%, was REACTOR's kind)
    rack: { name: 'EMPTY RACK', tags: ['stream'], plus: '+30% FIRE RATE FOR EVERY EMPTY WEAPON SLOT', minus: '-10% DAMAGE', max: 1, price: 60, apply: (d) => { d.dmg *= 0.9; } },   // (A4) finished in derive: it reads the slots
    grudge: { name: 'GRUDGE', tags: ['edge'], plus: '+8% DAMAGE FOR EVERY POINT OF HULL MISSING (UP TO +80%)', minus: 'REPAIRS COST 50% MORE', max: 1, price: 65, hurt: true, apply: (d) => { d.repairPrice *= 1.5; } },   // (A4) finished in derive: it reads the hull
    lode: { name: 'LODE', tags: ['hoard'], plus: 'TOUGH KINDS DROP 50% MORE SHARDS', minus: 'CHASERS DROP 25% FEWER', max: 2, price: 75, apply: (d, n) => { d.dropTough *= 1 + 0.5 * n; d.dropFodder *= pw(0.75, n); } },
  });
  // (milestone 1) items the new ships' builds lean on: most are conditional (where the ship is, what the target is,
  // what the wave has gathered) or turn one family's product into another's
  Object.assign(ITEMS, {
    tracer: { name: 'TRACER', tags: ['stream'], plus: '+40% FIRE RATE WHILE NOTHING IS WITHIN 150 OF THE SHIP', minus: '-1 MAX HULL', max: 2, price: 65, apply: (d, n) => { d.maxhp -= n; } },
    hollow: { name: 'HOLLOW POINT', tags: ['stream', 'edge'], plus: '+50% DAMAGE TO AN ENEMY NOT YET HURT', minus: '-10% FIRE RATE', max: 1, price: 70, apply: (d) => { d.rate *= 0.9; } },
    powder: { name: 'POWDER', tags: ['blast', 'hoard'], plus: 'BLASTS 5% WIDER FOR EVERY 100 COINS KEPT WHEN A WAVE STARTS (UP TO +40%)', minus: '-10% PICKUP REACH', max: 1, price: 60, apply: (d) => { d.pick *= 0.9; } },
    nest: { name: 'NEST', tags: ['field'], plus: '+40% FIRE RATE WITHIN 150 OF ONE OF YOUR TURRETS', minus: '-6% SPEED', max: 2, price: 70, apply: (d, n) => { d.speed *= pw(0.94, n); } },
    scrap: { name: 'SCRAP', tags: ['field', 'hoard'], plus: 'EVERY MINE THAT GOES OFF DROPS A SHARD', minus: '-10% PICKUP REACH', max: 1, price: 65, apply: (d) => { d.pick *= 0.9; } },
    spur: { name: 'SPUR', tags: ['edge'], plus: '+40% DAMAGE WHILE MOVING', minus: '-30% DAMAGE WHILE STANDING STILL', max: 1, price: 65, apply: () => { } },
    tally: { name: 'TALLY', tags: ['hoard', 'stream'], plus: '+1% DAMAGE FOR EVERY 4 SHARDS TAKEN THIS WAVE (UP TO +50%)', minus: 'SHARDS FADE 10% SOONER', max: 1, price: 70, apply: (d, n, st) => { d.life *= 0.9; d.dmg *= 1 + Math.min(0.5, 0.01 * Math.floor(Math.max(0, st.stats.got - (st.got0 || 0)) / 4)); } },
    // (milestone 1, second batch) for the sideways ships that went elsewhere: FLINT, HARROW, SKIFF
    tinder: { name: 'TINDER', tags: ['blast', 'stream'], plus: 'SMALL BLASTS (BURSTS AND SHATTERS) 40% WIDER', minus: '-10% FIRE RATE', max: 1, price: 65, apply: (d) => { d.small *= 1.4; d.rate *= 0.9; } },
    // (milestone 3) two for BLAST and two for FIELD, the families with the fewest items
    shock: { name: 'SHOCKWAVE', tags: ['blast', 'edge'], plus: 'BLASTS THROW WHAT THEY HIT OUTWARD', minus: '-15% BLAST DAMAGE', max: 1, price: 65, apply: () => { } },
    cluster: { name: 'CLUSTER', tags: ['blast'], plus: 'A SHELL BREAKS INTO THREE SMALL BLASTS ROUND WHERE IT LANDS', minus: '-25% SHELL DAMAGE', max: 1, price: 70, apply: () => { } },
    relay: { name: 'RELAY', tags: ['field', 'stream'], plus: 'TURRETS WITHIN 140 OF THE SHIP FIRE 60% FASTER', minus: 'TURRETS FARTHER OFF FIRE 30% SLOWER', max: 1, price: 70, apply: () => { } },
    tripwire: { name: 'TRIPWIRE', tags: ['field', 'blast'], plus: 'MINES ARM AT ONCE AND GO OFF FROM TWICE AS FAR', minus: '-25% MINE DAMAGE', max: 1, price: 60, apply: () => { } },
    // (milestone 4) ground left by a blast, faded shards that still pay in damage, turrets that throw back what touches them
    crater: { name: 'CRATER', tags: ['blast', 'field'], plus: 'A BLAST LEAVES THORNS WHERE IT WENT OFF FOR 2 S', minus: '-15% BLAST DAMAGE', max: 1, price: 70, apply: () => { } },
    spill: { name: 'SPILLWAY', tags: ['hoard', 'blast'], plus: 'A SHARD THAT FADES GOES OFF AS A SMALL BLAST', minus: '-10% PICKUP REACH', max: 1, price: 60, apply: (d) => { d.pick *= 0.9; } },
    perimeter: { name: 'PERIMETER', tags: ['field', 'edge'], plus: 'WHAT TOUCHES ONE OF YOUR TURRETS IS THROWN BACK AND STUNG', minus: '-15% DAMAGE', max: 1, price: 65, apply: (d) => { d.dmg *= 0.85; } },
    caltrops: { name: 'CALTROPS', tags: ['field', 'edge'], plus: 'MINES WITHIN 110 OF THE SHIP HIT 50% HARDER', minus: '-6% SPEED', max: 1, price: 65, apply: (d) => { d.speed *= 0.94; } },
    strafe: { name: 'STRAFE', tags: ['edge', 'stream'], plus: '+30% FIRE RATE WHILE MOVING', minus: '-20% FIRE RATE WHILE STANDING STILL', max: 1, price: 60, apply: () => { } },
    // (milestone 5) range paid in damage, gathering paid in speed, overdrive paid in blast size
    longshot: { name: 'LONG SHOT', tags: ['stream'], plus: 'BULLETS HIT HARDER THE FARTHER THEY HAVE FLOWN (UP TO +60%)', minus: '-10% FIRE RATE', max: 1, price: 65, apply: (d) => { d.rate *= 0.9; } },
    quick: { name: 'QUICKSILVER', tags: ['hoard', 'edge'], plus: '+4% SPEED FOR EVERY 10 SHARDS TAKEN THIS WAVE (UP TO +32%)', minus: '-1 MAX HULL', max: 1, price: 65, apply: (d, n, st) => { d.maxhp -= 1; d.speed *= 1 + Math.min(0.32, 0.04 * Math.floor(Math.max(0, st.stats.got - (st.got0 || 0)) / 10)); } },
    kindle: { name: 'KINDLING', tags: ['blast', 'hoard'], plus: 'IN OVERDRIVE BLASTS ARE 35% WIDER', minus: 'OUT OF OVERDRIVE BLASTS ARE 15% SMALLER', max: 1, price: 65, apply: () => { } },
    greed: { name: 'GREED', tags: ['hoard'], plus: 'A SHARD TAKEN IN OVERDRIVE IS WORTH 2 COINS', minus: 'OUT OF OVERDRIVE THE MULTIPLIER FADES 20% FASTER', max: 1, price: 65, apply: () => { } },
  });
  // (milestone 6) four for FIELD, the family best on no ship (turrets that follow, that guard the ship, that warm up,
  // that pay when lost), one against the shielded kinds, one for gathering in the thick of it
  Object.assign(ITEMS, {
    tender: { name: 'TENDER', tags: ['field'], plus: 'YOUR TURRETS CREEP AFTER THE SHIP', minus: 'TURRETS FIRE 15% SLOWER', max: 1, price: 65, apply: () => { } },
    overwatch: { name: 'OVERWATCH', tags: ['field', 'stream'], plus: 'TURRETS SHOOT WHAT IS NEAREST THE SHIP', minus: '-10% DAMAGE', max: 1, price: 65, apply: (d) => { d.dmg *= 0.9; } },
    groundwork: { name: 'GROUNDWORK', tags: ['field'], plus: 'TURRETS FIRE FASTER THE LONGER THEY STAND (+60% AFTER 6 S)', minus: 'MINES 20% WEAKER', max: 1, price: 60, apply: () => { } },
    salvage: { name: 'SALVAGE', tags: ['hoard', 'field'], plus: 'A TURRET TAKEN DOWN OR REPLACED DROPS 4 SHARDS', minus: '-10% PICKUP REACH', max: 1, price: 60, apply: (d) => { d.pick *= 0.9; } },
    crowbar: { name: 'CROWBAR', tags: ['edge', 'blast'], plus: '+80% DAMAGE TO THE SHIELDED KINDS (BULWARK, PHALANX, THE BOSS)', minus: '-10% DAMAGE TO EVERYTHING ELSE', max: 1, price: 60, apply: () => { } },
    hands: { name: 'QUICK HANDS', tags: ['hoard', 'edge'], plus: 'A SHARD TAKEN WITHIN 1 S OF ITS DROP ADDS 2 MORE TO THE MULTIPLIER', minus: 'SHARDS FADE 15% SOONER', max: 1, price: 65, apply: (d) => { d.life *= 0.85; } },
  });
  // (milestone 7) the stats only one item raised (s17's audit): bullet speed (none), pickup reach (MAGNET), shard life
  // (AMBER), fire rate (OVERCLOCK); each with a minus of its own
  Object.assign(ITEMS, {
    rifling: { name: 'RIFLING', tags: ['stream'], plus: '+30% BULLET SPEED', minus: '-5% DAMAGE', max: 3, price: 50, apply: (d, n) => { d.bspeed *= 1 + 0.3 * n; d.dmg *= pw(0.95, n); } },
    grapnel: { name: 'GRAPNEL', tags: ['hoard', 'edge'], plus: '+35% PICKUP REACH', minus: '-1 MAX HULL', max: 2, price: 55, apply: (d, n) => { d.pick *= 1 + 0.35 * n; d.maxhp -= n; } },
    resin: { name: 'RESIN', tags: ['hoard', 'field'], plus: 'SHARDS LAST 35% LONGER', minus: '-8% FIRE RATE', max: 2, price: 55, apply: (d, n) => { d.life *= 1 + 0.35 * n; d.rate *= pw(0.92, n); } },
    loader: { name: 'AUTOLOADER', tags: ['stream', 'edge'], plus: '+18% FIRE RATE', minus: '-12% GUN RANGE', max: 3, price: 55, apply: (d, n) => { d.rate *= 1 + 0.18 * n; d.range *= pw(0.88, n); } },
  });
  const IKEYS = Object.keys(ITEMS);

  // ---- traits (backlog P2): small rules a ship carries, written once and shared by every ship that has them.
  // Four kinds: restrict (a thing the ship may not do), convert (one quantity becomes another), switch (a rule of the
  // run changed), shop. apply(d, st) runs in derive after the items and before the bounds; flags are read as d.tr.<id>
  // where a rule elsewhere depends on them. No ship of the present three carries one yet (P4 gives ships their rows).
  const TRAITS = {
    // the present ships' own: base sets stats with the ship's base, before the items (so the numbers are those the
    // rows held before P4); sign is how a ship card shows it (+ helps, - costs, otherwise a trade)
    bounty: { name: 'BOUNTY HUNTER', kind: 'shop', sign: '+', text: 'WAVE BOUNTY +50%', base: { bounty: 1.5 } },
    nolock: { name: 'NO HOLD', kind: 'restrict', sign: '-', text: 'CANNOT KEEP SHOP OFFERS', base: { lock: 0 } },
    drydock: { name: 'DRYDOCK', kind: 'shop', sign: '+', text: 'REPAIRS AT HALF PRICE', base: { repairPrice: 0.5 } },
    trigger: { name: 'HAIR TRIGGER', kind: 'switch', sign: '+', text: 'OVERDRIVE COMES 30% SOONER AND FIRES 45% FASTER, NOT 30%', base: { odMark: 0.7, odRate: 1.45 } },
    // restrict
    fieldonly: { name: 'FIELDWORK', kind: 'restrict', sign: '-', text: 'ONLY FIELD WEAPONS ARE SOLD' },
    norepair: { name: 'NO DOCK', kind: 'restrict', text: 'NO REPAIRS; EVERY 50 SHARDS TAKEN MEND 1 HULL, 2 A WAVE AT MOST' },
    // convert: one quantity becomes another, or is traded for one that some families lean on and others do not
    spare: { name: 'LIGHT LOAD', kind: 'convert', text: '+30% FIRE RATE FOR EVERY EMPTY WEAPON SLOT', apply: (d, st) => { d.rate *= 1 + 0.3 * Math.max(0, d.slots - st.weapons.length); } },
    wound: { name: 'WOUNDED', kind: 'convert', text: 'BLASTS 6% WIDER FOR EVERY POINT OF HULL MISSING (UP TO 60%)', apply: (d, st) => { d.blast *= 1 + Math.min(0.6, 0.06 * Math.max(0, d.maxhp - st.p.hp)); } },
    hull: { name: 'STRIPPED', kind: 'convert', text: 'HULL ABOVE 10 BECOMES SPEED, 3% A POINT', apply: (d) => { if (d.maxhp > 10) { d.speed *= 1 + 0.03 * (d.maxhp - 10); d.maxhp = 10; } } },
    purse: { name: 'MISER', kind: 'convert', text: 'PICKUP REACH +1% FOR EVERY 10 COINS KEPT WHEN A WAVE STARTS (UP TO 60%)', apply: (d, st) => { d.pick *= 1 + Math.min(0.6, Math.floor(st.money / 10) / 100); } },
    swift: { name: 'SLIPSTREAM', kind: 'convert', text: 'GUNS HIT AS HARD AS THE SHIP IS FAST: DAMAGE X SPEED SQUARED', apply: (d) => { d.dmg *= d.speed * d.speed; } },
    twin: { name: 'TWIN BORE', kind: 'convert', text: 'EVERY GUN THAT FIRES BULLETS FIRES ONE MORE; -20% DAMAGE', apply: (d) => { d.dmg *= 0.8; } },
    demolition: { name: 'DEMOLITION', kind: 'convert', text: 'BLASTS 40% WIDER; GUNS\' BULLETS 30% WEAKER', apply: (d) => { d.blast *= 1.4; } },
    foundry: { name: 'FOUNDRY', kind: 'convert', text: '+1 TURRET PER POST AND +1 MINE PER DROP; ONE WEAPON SLOT FEWER', apply: (d) => { d.floor += 1; d.slots -= 1; } },
    brawler: { name: 'BRAWLER', kind: 'convert', text: '+50% DAMAGE TO WHAT IS WITHIN 110 OF THE SHIP; GUN RANGE -30%', apply: (d) => { d.range *= 0.7; } },
    frame: { name: 'LIGHT FRAME', kind: 'convert', text: '+10% SPEED; BLASTS 30% SMALLER', apply: (d) => { d.speed *= 1.1; d.blast *= 0.7; } },
    // (milestone 1) the sideways ships' conversions: each turns what one family produces into what another uses
    shatter: { name: 'SHATTER', part: 'blast', kind: 'convert', text: 'A BULLET THAT KILLS SETS OFF A SMALL BLAST; -15% DAMAGE', apply: (d) => { d.dmg *= 0.85; } },
    outpost: { name: 'OUTPOST', part: 'field', kind: 'convert', text: 'A KILL WITHIN 110 OF THE SHIP LEAVES A MINE, ONE A SECOND AT MOST' },
    short: { name: 'SHORT BARREL', part: 'edge', kind: 'convert', text: 'GUN RANGE -40%; +50% FIRE RATE', apply: (d) => { d.range *= 0.6; d.rate *= 1.5; } },
    spoil: { name: 'SPOILS', part: 'hoard', kind: 'convert', text: 'WHAT A BLAST KILLS DROPS TWICE THE SHARDS; THEY FADE TWICE AS FAST' },
    coinfire: { name: 'COIN FIRE', part: 'stream', kind: 'convert', text: '+3% FIRE RATE FOR EVERY 10 SHARDS TAKEN THIS WAVE (UP TO +60%)', apply: (d, st) => { d.rate *= 1 + Math.min(0.6, 0.03 * Math.floor(Math.max(0, st.stats.got - (st.got0 || 0)) / 10)); } },
    // (milestone 2) RAZOR's rework (S11-8: its traits changed nothing): close work mends
    graze: { name: 'GRAZE', kind: 'convert', sign: '+', text: 'EVERY 20 KILLS WITHIN 110 OF THE SHIP MEND 1 HULL, 4 A WAVE AT MOST' },
    // (milestone 3)
    charged: { name: 'CHARGED', kind: 'convert', text: 'BLASTS HIT 50% HARDER; WEAPONS FIRE 15% SLOWER', apply: (d) => { d.rate *= 0.85; } },
    wardline: { name: 'WARD LINE', kind: 'convert', text: 'WHAT IS WITHIN 100 OF ONE OF YOUR TURRETS TAKES TWICE THE DAMAGE; -20% DAMAGE', apply: (d) => { d.dmg *= 0.8; } },
    // (milestone 6, P6: MOTH did better without it at milestones 3 to 5, 52 against 34 clears at 24 seeds) fodder 0.5 -> 0.75
    scavenger: { name: 'SCAVENGER', kind: 'switch', text: 'THE TOUGH KINDS DROP 60% MORE SHARDS; FODDER 25% FEWER', base: { dropTough: C.SCAV_TOUGH, dropFodder: 0.75 } },
    closeguard: { name: 'CLOSE GUARD', part: 'edge', kind: 'convert', text: 'BULLETS HIT TWICE AS HARD WITHIN 120 OF THE SHIP, HALF AS HARD BEYOND 240' },
    sparks: { name: 'SPARKS', part: 'stream', kind: 'convert', text: 'WHAT A BLAST KILLS FIRES A BOLT AT THE NEAREST ENEMY' },
    pickpocket: { name: 'PICKPOCKET', part: 'hoard', kind: 'convert', text: 'WHAT YOUR WEAPONS KILL WITHIN 110 OF THE SHIP DROPS 50% MORE SHARDS' },
    // switch
    frozen: { name: 'FROZEN', kind: 'switch', text: 'SHARDS NEVER FADE, BUT THE BELL TAKES ALL OF THEM' },
    steady: { name: 'STEADY', kind: 'switch', text: 'ALWAYS IN OVERDRIVE, AT A THIRD OF ITS STRENGTH', apply: (d) => { d.odRate = 1 + (d.odRate - 1) / 3; } },
    nobounty: { name: 'FREELANCE', part: 'hoard', kind: 'switch', text: 'NO BOUNTY ON THE FIELD; EVERY TURRET STANDING AT THE BELL PAYS THREE QUARTERS OF IT INSTEAD, EIGHT AT MOST', apply: (d) => { d.bounty = 0; } },
    magpie: { name: 'MAGPIE', kind: 'switch', text: 'EVERY SHARD ADDS 2 TO THE MULTIPLIER; SHARDS FADE 30% SOONER', apply: (d) => { d.life *= 0.7; } },
    // (milestone 4)
    taut: { name: 'TAUT', kind: 'convert', text: 'A LINE CUTS HARDER THE FARTHER THE SHIP IS FROM ITS STAKE (UP TO X2); STAKES LAST HALF AS LONG' },
    undertow: { name: 'UNDERTOW', kind: 'convert', text: 'WHAT A BLAST DOES NOT KILL IS DRAWN TO ITS CENTRE; -15% BLAST DAMAGE' },
    benchmark: { name: 'BENCHMARK', part: 'field', kind: 'convert', text: 'STANDING STILL FOR 0.5 S LEAVES A TURRET, ONE EVERY 1.5 S, FIVE STAND' },
    detonate: { name: 'DETONATE', part: 'blast', kind: 'convert', text: 'A TURRET YOU REPLACE GOES OFF AS A BLAST; TURRETS FIRE 10% SLOWER' },
    snap: { name: 'SNAP', kind: 'convert', text: 'A LINE STRETCHED PAST ITS REACH SNAPS, CUTTING ALL ALONG IT FOUR TIMES AS HARD; -15% DAMAGE', apply: (d) => { d.dmg *= 0.85; } },
    // (milestone 5)
    keepaway: { name: 'KEEPAWAY', kind: 'convert', text: '+40% DAMAGE TO WHAT IS FARTHER THAN 200 FROM THE SHIP; -20% WITHIN 100' },
    trawl: { name: 'TRAWL', part: 'hoard', kind: 'convert', text: 'EVERY BULLET BRINGS YOU THE SHARDS IT PASSES OVER; PICKUP REACH -25%', apply: (d) => { d.pick *= 0.75; } },
    feint: { name: 'FEINT', kind: 'convert', text: '+50% DAMAGE TO WHAT YOU FLY TOWARD; -25% TO WHAT YOU FLY AWAY FROM' },
    rooted: { name: 'ROOTED', part: 'stream', kind: 'convert', text: 'STANDING STILL, GUNS FIRE 50% FASTER; MOVING, 10% SLOWER' },
    pointcharge: { name: 'POINT CHARGE', part: 'blast', kind: 'convert', text: 'WHAT YOUR WEAPONS KILL WITHIN 110 OF THE SHIP BURSTS' },
    catch: { name: 'CATCH', kind: 'convert', text: 'A SHARD YOUR BOLTS BRING IN ADDS 1.5 TO THE MULTIPLIER; PICKUP REACH -30%', apply: (d) => { d.pick *= 0.7; } },
    goad: { name: 'GOAD', kind: 'switch', text: 'THE SWARM IS 15% FASTER; +35% DAMAGE', apply: (d) => { d.dmg *= 1.35; } },
    // (milestone 6)
    muster: { name: 'MUSTER', part: 'field', kind: 'convert', text: 'ON THE MOVE A TURRET IS LEFT BEHIND EVERY 3 S; EACH STANDS 5 S; -15% DAMAGE', apply: (d) => { d.dmg *= 0.85; } },
    mortise: { name: 'MORTISE', part: 'field', kind: 'convert', text: 'WHAT YOUR WALLS HOLD BACK TAKES 60% MORE DAMAGE FOR 1 S; -5% SPEED', apply: (d) => { d.speed *= 0.95; } },
    foothold: { name: 'FOOTHOLD', part: 'field', kind: 'convert', text: 'A BLAST THAT KILLS 4 OR MORE RAISES A TURRET WHERE IT WENT OFF, ONE EVERY 2 S, FOUR STAND' },
    vault: { name: 'VAULT', part: 'hoard', kind: 'convert', text: 'A SHARD TAKEN FROM A CAIRN ADDS 1.5 MORE TO THE MULTIPLIER; PICKUP REACH -10%', apply: (d) => { d.pick *= 0.9; } },
    underfoot: { name: 'UNDERFOOT', kind: 'convert', text: 'ENEMIES WITHIN 110 OF THE SHIP ARE 25% SLOWER; GUN RANGE -20%', apply: (d) => { d.range *= 0.8; } },
    backdraft: { name: 'BACKDRAFT', kind: 'convert', text: 'BLASTS WITHIN 150 OF THE SHIP 40% WIDER; BEYOND 300, 20% SMALLER' },
    // shop
    arsenal: { name: 'ARSENAL', kind: 'shop', text: 'WEAPONS AT HALF PRICE; ITEMS 30% DEARER', apply: (d) => { d.wprice *= 0.5; d.iprice *= 1.3; } },
    third: { name: 'THIRD FREE', kind: 'shop', text: 'EVERY THIRD PURCHASE IS FREE' },
    // Dropped after measurement (history, P2): ANCHOR (no one survives standing still); ONE OF EACH, SHALLOW, LONG ARM,
    // CALM, RESTLESS, HARVEST, FIXED SHELF, LOYAL, DEEP POCKETS (each lifted or sank every family alike, or nothing).
  };
  const TKEYS = Object.keys(TRAITS);

  // ---- the stat vocabulary: every number a ship or an item may change. name: [base, least, most]
  const STATS = {
    dmg: [1, 0.1, 999], rate: [1, 0.2, 30], bspeed: [1, 0.3, 3], range: [1, 0.4, 3], speed: [1, 0.5, 2], maxhp: [10, 1, 99], slots: [4, 1, 6],
    pick: [1, 0.3, C.PICK_CAP], life: [1, 0.3, C.LIFE_CAP],                       // shards always have to be gone for
    drop: [0, 0, 3], dropTough: [1, 0, 4], dropFodder: [1, 0, 4], decay: [1, 0.05, 4], odMark: [1, 0.3, 4], odRate: [C.OD_RATE, 1, 3],
    pierce: [0, 0, 12], bounce: [0, 0, 8], split: [0, 0, 3], homing: [0, 0, 1], hitCost: [1, 1, 5], espeed: [1, 0.5, 2], odHaste: [0, 0, 0.5], regen: [0, 0, 10],
    blast: [1, 0.5, 2.5], small: [1, 0.5, 2], close: [0, 0, 3], floor: [0, 0, 4], fuse: [1, 0.25, 1], frag: [0, 0, 2], reactive: [0, 0, 1], snare: [0, 0, 0.6], beacon: [0, 0, 1], prism: [0, 0, 1],
    bounty: [1, 0, 3], repairPrice: [1, 0.25, 4], repairAmt: [C.REPAIR, 1, 12], rerollPrice: [1, 0.25, 4], wprice: [1, 0.4, 3], iprice: [1, 0.4, 3],
    hitMult: [C.HIT_MULT, 0, 1], grace: [1, 0.5, 3], lock: [1, 0, 1],
  };
  const SKEYS = Object.keys(STATS);
  // a ship's card, from its row alone (backlog P4): stats against the plain ship, then its traits by sign
  const STAT_WORDS = { dmg: 'DAMAGE', rate: 'FIRE RATE', speed: 'SPEED', pick: 'PICKUP REACH', range: 'GUN RANGE', life: 'SHARD LIFE' };
  function shipCard(sh) {
    const plus = [], minus = [], trade = [], b = sh.base;
    if (b.maxhp !== undefined) (b.maxhp >= STATS.maxhp[0] ? plus : minus).push(b.maxhp + ' HULL');
    if (b.slots !== undefined) (b.slots >= STATS.slots[0] ? plus : minus).push(b.slots + ' WEAPON SLOTS');
    for (const k in b) if (STAT_WORDS[k] && b[k] !== STATS[k][0]) { const p = Math.round((b[k] / STATS[k][0] - 1) * 100); (p > 0 ? plus : minus).push((p > 0 ? '+' : '') + p + '% ' + STAT_WORDS[k]); }
    for (const t of sh.traits || []) { const T = TRAITS[t], line = T.name + ': ' + T.text + (T.part ? '; COUNTS AS ' + (/^[AEIOU]/.test(FAMS[T.part].name) ? 'AN ' : 'A ') + FAMS[T.part].name + ' PART' : ''); (T.sign === '+' ? plus : T.sign === '-' ? minus : trade).push(line); }
    return { plus, minus, trade };
  }
  // parts of each family owned: different weapon kinds, different item kinds, and what DEEPEN added to MAIN
  function famCount(st) {
    const n = {}, seen = {}; for (const f of FKEYS) n[f] = 0;
    for (const w of st.weapons) if (!seen[w.k]) { seen[w.k] = 1; for (const t of WEAPONS[w.k].tags) n[t]++; }
    for (const k of IKEYS) if (st.items[k]) for (const t of ITEMS[k].tags) n[t]++;
    if (st.main) n[st.main] += st.deep;   // DEEPEN (the shop): parts of the MAIN family bought outright
    // S11-8: a sideways ship's conversion counts as one part of the family it carries the ship toward
    for (const t of st.traits || []) if (TRAITS[t] && TRAITS[t].part) n[TRAITS[t].part]++;
    return n;
  }
  // how large each effect is with n parts of the family. Every part past an effect's own step makes it larger;
  // each has a bound, so nothing here can feed itself without end (rules tests hold them).
  // past: parts bought past the bounds (M2, S11-5, the person after s12): each moves every size a little further, by
  // its own step, to at most C.PAST_MAX parts (so every size has a second, outer bound)
  function famFx(n, past) {
    const a = Math.max(0, n - C.FAM_AT[0]), b = Math.max(0, n - C.FAM_AT[1]), c = Math.max(0, n - C.FAM_AT[2]);
    const x = famIn(a, b, c, n), q = Math.min(C.PAST_MAX, past || 0);
    if (!q) return x;
    x.through += q; x.back += q >> 1; x.storm += Math.floor(q / 3); x.burst += 0.025 * q; x.echo += 0.05 * q;
    x.garrison += q; x.link += C.LINK_DMG * 0.25 * q; x.sow = Math.max(30, x.sow - 4 * q);
    x.guard = Math.max(30, x.guard - 4 * q); x.near += 6 * q; x.guardKill = Math.max(2, x.guardKill - 0.5 * q);
    x.surge += 10 * q; x.gild += 0.25 * q; x.lode += 0.25 * q;
    return x;
  }
  function famIn(a, b, c, n) {
    return {
      through: Math.min(8, 1 + (a >> 1)), back: Math.min(4, 1 + (b >> 2)), storm: Math.min(3, 1 + Math.floor(c / 5)),   // (STREAM has the most parts of its own: its steps are the longest)
      burst: Math.min(C.BURST_MAX, C.BURST0 + C.BURST_N * n), echo: Math.min(1, C.ECHO0 + 0.1 * c),
      garrison: Math.min(C.GAR_MAX, C.GAR0 + (n >> 1)), turret: Math.min(C.TURRET_MAX, C.TURRET_N * n), link: C.LINK_DMG * Math.min(4, 1 + 0.25 * b), sow: Math.max(60, Math.round(C.SOW / (1 + 0.25 * c))),
      guard: Math.max(60, C.GUARD - 20 * a), near: Math.min(190, C.NEAR + 8 * b), guardKill: Math.max(6, C.GUARD_KILL - 4 * c),
      surge: Math.min(280, C.SURGE_R + 10 * a), gild: Math.min(4, 1 + 0.25 * b), lode: Math.min(4, 2 + 0.25 * c),
    };
  }
  const famLevel = (n) => n >= C.FAM_AT[2] ? 3 : n >= C.FAM_AT[1] ? 2 : n >= C.FAM_AT[0] ? 1 : 0;
  const fodderHp = (w) => ENEMIES.chaser.hp * (1 + C.FODDER_RAMP * (w - 1) + C.FODDER_RAMP2 * (w - 1) * (w - 1));

  // ---- enemies: the shape tells the behaviour. All of them attack by touch.
  const ENEMIES = {
    chaser: { hp: 2, sp: 2.8, r: 9, sh: 1, pts: 10 },       // triangle: comes straight at you; the fodder
    charger: { hp: 6, sp: 1.6, r: 11, sh: 3, pts: 30 },     // arrow: stops, aims a line, lunges along it
    launcher: { hp: 6, sp: 1.5, r: 11, sh: 3, pts: 30 },    // square: keeps its distance and throws darts (small fast chasers, worth nothing)
    splitter: { hp: 16, sp: 1.05, r: 17, sh: 4, pts: 50 },  // hexagon: slow, bursts into three chasers
    bulwark: { hp: 14, sp: 1.25, r: 15, sh: 5, pts: 60 },   // half-disc: its curved front stops bullets, it turns slowly
    leech: { hp: 8, sp: 3.2, r: 10, sh: 0, pts: 40 },       // open ring: goes for your shards, eats them, and leaves with them; kill it to get them back
    hive: { hp: 40, sp: 0, r: 20, sh: 12, pts: 150 },       // pentagon: does not move; breeds chasers faster and faster until it is destroyed
    sapper: { hp: 10, sp: 1.9, r: 12, sh: 3, pts: 40 },     // pick: goes for your turrets and mines and takes them apart; a mine does not go off under it (A6)
    dome: { hp: 14, sp: 1.3, r: 17, sh: 4, pts: 50 },       // dome: keeps its distance and breeds; its shell opens only when the ship is near, and nothing hurts it shut (s8: rework)
    hound: { hp: 30, sp: 3.65, r: 12, sh: 4, pts: 60 },      // double chevron: runs straight at the ship nearly as fast as it flies, and never stops (A6: slow hulls cannot outrun it)
    borer: { hp: 14, sp: 2.0, r: 13, sh: 4, pts: 50 },
    loom: { hp: 12, sp: 1.4, r: 13, sh: 4, pts: 50 },       // spindle: keeps its distance and casts a ring round the ship that closes, with one gap, toward itself; the ring outlives it (S11-4)      // drill: digs under the floor to the ship and bursts up where it stood (s9: a counter to standing still)
    phalanx: { hp: 10, sp: 0.9, r: 14, sh: 1, pts: 20 },    // shield: one of a column that marches from one wall to the other with one gap; its face stops bullets; it leaves at the far wall (S11-4, milestone 5)
    urchin: { hp: 12, sp: 1.15, r: 13, sh: 4, pts: 50 },    // burr: drifts at the ship turning slowly; killed, it throws its spines straight out, and they fly a short way (milestone 6)
    boss: { hp: C.BOSS_HP, sp: 1.0, r: 44, sh: 80, pts: 5000 },
  };
  // urchin (milestone 6): n spines (darts of 1 health) thrown straight out from where it died, along the directions it
  // was facing (it turns spin a tick), at sp for fly ticks (about 140 units), then gone. Killed from afar it is safe;
  // killed close, the ship stands where the spines go unless it stands between them
  // (Z5, 2026-11-24) unless st.off.oldSpines (its spines as before): killed, an URCHIN throws traps traps (the SAPPER's
  // kind, in its own colour) that land at about dist from where it died, along the directions its spines point; a
  // field holds at most cap of them, apart from the SAPPERs' (theirs are never pushed out by these)
  const UR = { n: 8, sp: 4.2, fly: 34, spin: 0.012, traps: 3, dist: 70, cap: 9 };
  // phalanx (S11-4, milestone 5): a column of n shields spaced over the field's height with a gap of gap places; it
  // marches straight across, each shield held to its own lane, and leaves at the far wall unpaid. A column that would
  // appear within CLEAR of the ship appears at the other wall instead.
  const PH = { gap: 3, lane: 0.1 };
  const CH = { wind: 42, lock: 32, dash: 38, rest: 40, dashSp: 9.5, range: 300 };
  const LA = { far: 330, near: 220, cd: 100, range: 480, dartSp: 3.5, ttl: 300 };
  // leech (S11-11): it goes for the shard that scores highest on (far from the ship) - pick * (far from itself), choosing
  // again every retarget ticks; within shy of the ship it backs away at back of the ship's plain speed (it can be run down)
  const LE = { full: 30, bite: 10, pick: 0.5, retarget: 15, shy: 170, back: 0.8 };
  // sapper: reach, work, idle as before; (S11-10) with no floor of the ship's out it throws a trap where the ship is
  // heading (lead ticks of the ship's way ahead), first after first ticks, then every gap, within range; a trap flies
  // fly ticks, arms arm ticks after landing, lasts life ticks, and hurts a ship within r; at most per of one sapper's
  // and cap on the field (the oldest goes); they outlive the sapper and are gone at the bell. (S13-1) In its last warn
  // ticks it blinks and a ring closes on it; then it goes off in a blast of radius boom, which hurts a ship inside it
  const SA = { plant: 30, walk: 60, reach: 10, work: 40, idle: 0.6, first: 20, gap: 80, range: 380, lead: 26, fly: 60, arm: 30, life: 240, warn: 60, boom: 35, r: 9, per: 3, cap: 12 };
  // hound (S11-9): a ship's bullet coming at it within look and passing within miss of its body makes it sidestep
  // across the bullet's line for dodge ticks, at side of its pace across and fwd along its run (fwd 0.55 was tried: a
  // dodge that slowed its run let it reach the ship in 3 to 18% of encounters against 35 to 79% warded; at 1.0, 27 to 61%)
  const HO = { look: 130, miss: 16, dodge: 12, side: 0.95, fwd: 1.0 };
  // the floor's damage (turrets, mines, the links, the thorns) never reaches a SAPPER (S11-10)
  const FLOOR = { post: 1, mine: 1, link: 1, bramble: 1, cairn: 1 };   // (milestone 6: a CAIRN is a turret)
  // S11-1: a tough kind arrives warded (nothing hurts it) until it has done its thing once, or for at most so many ticks:
  // the CHARGER its first lunge, the LAUNCHER its first dart. (S11-9 to 11: the HOUND, SAPPER and LEECH lost theirs for
  // behaviours of their own: the person could not see what ended a ward on a timer)
  const WARD = { charger: 330, launcher: 180, mini: 600 };   // mini: the boss of waves 12 and 16, until its first lunge has left it stunned
  const SPLIT = { v: 3.6, fly: 13, ward: 14 };   // S11-2: a SPLITTER's children fly out so far (about 47 units) and cannot be hurt for so many ticks
  const DO = { open: 130, far: 300, near: 220, back: 0.8, brood: 160, n: 2 };   // dome: within this of the ship its shell is open; the distance it keeps; darts every so many ticks, so many at a time   // sapper: how near it takes a piece apart, ticks it stops to do it, its pace with no floor
  // borer: under the floor it is out of everything's reach; within lock of the ship it marks the ship's spot and comes up
  // there rise ticks later, hitting a ship within hit; it stays up (and can be killed) for up ticks, then digs again,
  // and cannot mark a spot for dig ticks after going under
  const BU = { lock: 90, rise: 60, hit: 34, up: 170, dig: 60, fast: 2.5, lead: 30, zone: 60, burn: 120 };   // (s24, the person: too weak to zone) lead: it marks where the ship will be so many ticks on; zone, burn: the ground it comes up through burns that wide for so long
  // loom (S11-4): keeps between near and far of the ship; first ticks after it arrives (then gap after its ring has
  // gone) it casts a ring of radius R round where the ship is, if within range; the ring is shown for tele ticks, then
  // closes by shrink a tick, hurting a ship that crosses it (within band) anywhere but its gap (half-width arc, in
  // radians, facing where the loom was); spent on a hit; at most cap rings on the field
  const LO = { far: 330, near: 230, first: 20, gap: 150, range: 560, R: 165, tele: 45, shrink: 1.15, band: 6, arc: 0.6, cap: 6 };
  const HV = { first: 90, gap: 150, min: 50, quicken: 12, brood: 4 };
  const BW = { turn: 0.018, arc: 0.34 };
  const BO = { stalk: 400, wind: 60, lock: 45, dash: 55, stun: 170, dashSp: 8.5, ring: 150, ringN: 16, ringSp: 3.2, ringFly: 45, ringHp: 3, turn: 0.012, arc: 0.2 };
  const TURN_BW = [cos(BW.turn), sin(BW.turn)], TURN_BO = [cos(BO.turn), sin(BO.turn)], TURN_BO2 = [cos(BO.turn * 2.5), sin(BO.turn * 2.5)];

  // C6 (milestone 7): what each wave modifier does. n: chasers (the swarm) in the wave's groups and finale, times;
  // hp, sp: a chaser's health and pace, times; range: the ship's gun range; fodder, tough: shards dropped by the swarm
  // and by the tough kinds, times; all: every chaser drops (the drop chance that falls with the waves is not used);
  // life: how long shards last. Each is a trade, not the wave made easier.
  const MOD = {
    swarm: { name: 'SWARM', text: 'TWICE THE SWARM, HALF AS TOUGH', n: 2, hp: 0.5 },
    famine: { name: 'FAMINE', text: 'NO SHARDS FROM THE SWARM; THE TOUGH KINDS DROP 3X', fodder: 0, tough: 3 },
    fog: { name: 'FOG', text: 'YOUR GUNS REACH HALF AS FAR', range: 0.5 },
    iron: { name: 'IRONCLAD', text: 'HALF THE SWARM, THREE TIMES AS TOUGH', n: 0.5, hp: 3 },
    rush: { name: 'GOLD RUSH', text: 'THE SWARM ALWAYS DROPS A SHARD; SHARDS FADE 2X AS FAST', all: true, life: 0.5 },
    stampede: { name: 'STAMPEDE', text: 'THE SWARM RUNS 60% FASTER', n: 0.8, sp: 1.6 },
  };
  // the modifier of wave w in this run (none if switched off for a comparison: st.off.mods, or st.off.mod_<id>)
  // N1: the modifier layout of a level (the first six; ten from 'mods'; the ten with five doubled from 'double')
  // a level's condition k is on from level k up; st.only (a measurement only, never in play) puts one condition on alone
  const lvAt = (id) => C.LV_ORDER.indexOf(id) + 1;   // the level a condition comes in at
  const lvHas = (st, id) => st.only ? st.only === id : (st.level || 0) >= lvAt(id);
  const layoutOf = (lv, only) => (only ? only === 'double' : (lv || 0) >= lvAt('double')) ? C.MOD10D : (only ? only === 'mods' : (lv || 0) >= lvAt('mods')) ? C.MOD10 : C.MODS;
  const modOf = (st, w) => { if (st.off.mods) return null; const key = w > C.WAVES ? ((w - C.WAVES) % 2 ? null : C.END_MODS[((w - C.WAVES) / 2 - 1) % C.END_MODS.length]) : layoutOf(st.level, st.only)[w]; if (!key) return null; const ids = key.split('+').filter(id => !st.off['mod_' + id]); return ids.length ? ids.join('+') : null; };
  // what a key does: one modifier, or two at once (multipliers multiply; GOLD RUSH's every-kill holds for both)
  const MODFX = {};
  const modFx = (key) => { if (!key) return null; if (MODFX[key]) return MODFX[key]; const ids = key.split('+'), o = { ids, name: ids.map(id => MOD[id].name).join(' + '), texts: ids.map(id => MOD[id].text) };
    for (const id of ids) { const M = MOD[id]; for (const k of ['n', 'hp', 'sp', 'range', 'life', 'fodder', 'tough']) if (M[k] !== undefined) o[k] = (o[k] === undefined ? 1 : o[k]) * M[k]; if (M.all) o.all = true; }
    return (MODFX[key] = o); };

  // ---- the fixed campaign: [seconds, [kind, total, pack size, from, to, shapes] ...]
  // from/to are shares of the wave; shapes cycle per pack: l line, r ring, w wall along an edge, b blob
  const WAVE_DEFS0 = [
    [25, ['chaser', 70, 18, 0, 0.8, 'lbrb']],
    [28, ['chaser', 100, 20, 0, 0.8, 'rwlb']],
    [30, ['chaser', 95, 19, 0, 0.8, 'lrb'], ['charger', 4, 1, 0.15, 0.8]],
    [30, ['chaser', 115, 23, 0, 0.8, 'wbrl'], ['charger', 6, 2, 0.2, 0.8]],
    [32, ['chaser', 110, 22, 0, 0.8, 'rlb'], ['launcher', 5, 1, 0.1, 0.7]],
    [32, ['chaser', 135, 27, 0, 0.8, 'lwrb'], ['charger', 6, 2, 0.2, 0.8], ['launcher', 6, 2, 0.1, 0.7], ['leech', 3, 1, 0.2, 0.8]],
    [35, ['chaser', 150, 30, 0, 0.8, 'rbl'], ['splitter', 8, 2, 0.05, 0.7], ['launcher', 6, 2, 0.3, 0.75]],
    [35, ['chaser', 210, 42, 0, 0.8, 'wrlb'], ['charger', 12, 3, 0.1, 0.8], ['splitter', 6, 2, 0.2, 0.7], ['leech', 4, 2, 0.2, 0.8], ['sapper', 4, 2, 0.15, 0.75]],
    [35, ['chaser', 180, 36, 0, 0.8, 'lrb'], ['bulwark', 6, 1, 0.05, 0.6], ['launcher', 9, 3, 0.2, 0.75]],
    [38, ['chaser', 250, 50, 0, 0.8, 'rwbl'], ['charger', 15, 5, 0.3, 0.75], ['bulwark', 6, 2, 0.1, 0.6], ['splitter', 6, 2, 0.1, 0.7], ['dome', 6, 2, 0.15, 0.75]],
    [38, ['chaser', 250, 36, 0, 0.8, 'blr'], ['launcher', 16, 4, 0.05, 0.75], ['splitter', 9, 3, 0.2, 0.7], ['leech', 5, 1, 0.15, 0.8], ['hive', 2, 1, 0.1, 0.5]],
    [40, ['charger', 36, 6, 0.05, 0.8], ['chaser', 230, 46, 0, 0.8, 'wlrb'], ['bulwark', 8, 2, 0.1, 0.65], ['sapper', 6, 2, 0.1, 0.75], ['boss', 1, 1, 0.2, 0.2]],
    [40, ['chaser', 310, 52, 0, 0.8, 'rlbw'], ['splitter', 15, 3, 0.05, 0.7], ['launcher', 12, 3, 0.2, 0.75], ['leech', 6, 2, 0.15, 0.8], ['hive', 3, 1, 0.1, 0.55], ['dome', 8, 2, 0.1, 0.75], ['hound', 8, 2, 0.1, 0.75]],
    [40, ['bulwark', 15, 3, 0.05, 0.65], ['chaser', 290, 42, 0, 0.8, 'lrb'], ['charger', 15, 3, 0.2, 0.8], ['launcher', 9, 3, 0.3, 0.75], ['borer', 4, 1, 0.1, 0.75]],
    [42, ['launcher', 28, 7, 0.05, 0.75], ['chaser', 350, 44, 0, 0.8, 'wrbl'], ['splitter', 9, 3, 0.2, 0.7], ['leech', 8, 2, 0.15, 0.8], ['hive', 3, 1, 0.1, 0.55], ['sapper', 8, 2, 0.1, 0.75], ['hound', 10, 2, 0.1, 0.75], ['loom', 4, 2, 0.15, 0.75]],
    [42, ['chaser', 410, 52, 0, 0.8, 'rlwb'], ['charger', 24, 6, 0.1, 0.8], ['bulwark', 12, 3, 0.1, 0.65], ['splitter', 9, 3, 0.2, 0.7], ['hive', 4, 1, 0.1, 0.6], ['dome', 10, 2, 0.1, 0.75], ['urchin', 8, 2, 0.1, 0.75], ['boss', 1, 1, 0.2, 0.2]],
    [45, ['splitter', 24, 6, 0.05, 0.7], ['chaser', 390, 44, 0, 0.8, 'lbrw'], ['launcher', 18, 3, 0.1, 0.75], ['charger', 12, 3, 0.3, 0.8], ['leech', 10, 2, 0.15, 0.8], ['borer', 6, 2, 0.1, 0.75], ['loom', 4, 2, 0.1, 0.75], ['phalanx', 32, 16, 0.15, 0.7, 'p']],
    [45, ['chaser', 490, 62, 0, 0.8, 'wrlb'], ['bulwark', 15, 3, 0.05, 0.65], ['charger', 24, 6, 0.2, 0.8], ['launcher', 18, 6, 0.1, 0.75], ['leech', 10, 2, 0.15, 0.8], ['hive', 5, 1, 0.1, 0.6], ['sapper', 10, 2, 0.1, 0.75], ['hound', 12, 3, 0.1, 0.75], ['loom', 4, 2, 0.15, 0.75], ['urchin', 8, 2, 0.1, 0.75], ['phalanx', 32, 16, 0.1, 0.7, 'p']],
    [45, ['chaser', 550, 56, 0, 0.8, 'rwlb'], ['splitter', 18, 3, 0.05, 0.7], ['charger', 24, 6, 0.1, 0.8], ['launcher', 20, 4, 0.1, 0.75], ['bulwark', 12, 3, 0.1, 0.65], ['leech', 12, 3, 0.15, 0.8], ['hive', 5, 1, 0.1, 0.6], ['dome', 10, 2, 0.1, 0.75], ['borer', 6, 2, 0.1, 0.75], ['loom', 6, 2, 0.1, 0.75], ['urchin', 10, 2, 0.1, 0.75], ['phalanx', 48, 16, 0.1, 0.75, 'p']],
    [300, ['chaser', 720, 12, 0.02, 1, 'blr']],   // boss: escorts keep arriving until it falls
  ];
  // Z7 (the person, after s29): each kind first comes 1 to 3 waves sooner, in the same order, one new kind per wave,
  // done by wave 15 (16 to 19 press with the mix). A small debut group is added to the wave; the kind's later waves
  // keep the tables above (WAVE_DEFS0, which `st.off.oldDebut` plays again for the comparison).
  const DEBUT = {
    2: ['charger', 3, 1, 0.15, 0.8], 3: ['launcher', 3, 1, 0.1, 0.7], 4: ['leech', 2, 1, 0.2, 0.8], 5: ['splitter', 4, 1, 0.05, 0.7],
    6: ['sapper', 3, 1, 0.15, 0.75], 7: ['bulwark', 3, 1, 0.05, 0.6], 8: ['dome', 3, 1, 0.15, 0.75], 9: ['hive', 1, 1, 0.1, 0.5],
    10: ['hound', 4, 2, 0.1, 0.75], 11: ['borer', 2, 1, 0.1, 0.75], 13: ['loom', 2, 1, 0.15, 0.75], 14: ['urchin', 4, 2, 0.1, 0.75],
    15: ['phalanx', 16, 16, 0.15, 0.7, 'p'],
  };
  const WAVE_DEFS = WAVE_DEFS0.map((d, i) => DEBUT[i + 1] ? d.concat([DEBUT[i + 1]]) : d);
  const firstOf = (defs) => { const f = {}; defs.forEach((d, i) => { for (const g of d.slice(1)) if (!(g[0] in f)) f[g[0]] = i + 1; }); return f; };
  const FIRST = firstOf(WAVE_DEFS), FIRST0 = firstOf(WAVE_DEFS0);
  // Z7's spotlight: in a kind's debut wave its first pack comes at SPOT.first of the wave with the swarm alone, and the
  // wave's other tough kinds start from SPOT.rest (the mini boss keeps its time); off with `st.off.noSpot`
  const SPOT = { first: 0.03, rest: 0.25 };

  // scale and cycle are for the boss wave, which runs wave 19's table again and again at C.BOSS_MIX of its size
  const tableOf = (w) => w > C.WAVES ? C.END_T[(w - C.WAVES - 1) % C.END_T.length] : w;   // C7: endless waves reuse the late tables
  function buildSpawns(st, w, scale, cycle) {
    const DEFS = st.off.oldDebut ? WAVE_DEFS0 : WAVE_DEFS, def = DEFS[tableOf(w) - 1], len = def[0] * 60, out = [];
    st.ws = (w * 7919 + 13 + (cycle || 0) * 104729) | 0; scale = scale || 1;
    let groups = def.slice(1).filter(q => !(st.off['nodebut_' + q[0]] && q === DEBUT[tableOf(w)]));   // (Z7 measurement: one debut group left out)
    // N1 (soon): the tough kinds of the table LV_SOON waves on (not past wave 19's, and never its mini boss);
    // the chasers, the wave's length and its own mini boss stay
    // (Z7: wave 1 now takes wave 2's CHARGERs at this level; leaving wave 1 out would put two new kinds on wave 2)
    let tbl = tableOf(w);
    if (lvHas(st, 'soon') && w < C.WAVES) {
      tbl = Math.min(w + C.LV_SOON, C.WAVES - 1); const on = DEFS[tbl - 1];
      groups = groups.filter(q => q[0] === 'chaser' || q[0] === 'boss').concat(on.slice(1).filter(q => q[0] !== 'chaser' && q[0] !== 'boss'));
    }
    // Z7's spotlight: the kinds whose first table this is (not past wave 19, not the boss)
    if (!st.off.oldDebut && !st.off.noSpot && w < C.WAVES) {
      const deb = groups.filter(q => q[0] !== 'chaser' && q[0] !== 'boss' && FIRST[q[0]] === tbl).map(q => q[0]);
      if (deb.length) groups = groups.map(q => q[0] === 'chaser' || q[0] === 'boss' ? q : deb.includes(q[0]) ? [q[0], q[1], q[2], SPOT.first].concat(q.slice(4)) : q[3] < SPOT.rest ? [q[0], q[1], q[2], SPOT.rest].concat(q.slice(4)) : q);
    }
    const FAT = lvHas(st, 'finale') ? C.FINALE_AT_EARLY : C.FINALE_AT;   // N1: the finales come earlier
    if (w !== C.WAVES) {
      // the finale: walls and rings that are still arriving when the bell goes
      const c = groups.find(q => q[0] === 'chaser'), n = Math.max(5, Math.round(c[1] * (C.FINALE + C.FINALE_STEP * (Math.min(w, C.WAVES) - 1)) * (1 + C.LV_FINALE * (st.level || 0)) / FAT.length));
      FAT.forEach((f, i) => groups.push(['chaser', n, n, f, f, 'wrwrw'[i], true]));
    }
    for (let g = 0; g < groups.length; g++) {
      if (st.off[groups[g][0]]) continue;   // a kind switched off for a comparison run
      const [kind, tot, pk, from, to0, shapes, finale] = groups[g], to = finale || w === C.WAVES ? to0 : Math.min(0.93, to0 + 0.12), wg = Math.min(w, C.WAVES), grow = kind === 'chaser' && w !== C.WAVES ? (1 + C.SWARM_RAMP * (wg - 1) + C.SWARM_RAMP2 * (wg - 1) * (wg - 1)) : 1;
      const mf = kind === 'chaser' ? modFx(modOf(st, w)) : null, mn = mf && mf.n ? mf.n : 1;   // C6: SWARM, IRONCLAD, STAMPEDE
      const total = Math.round(tot * grow * scale * mn * (kind !== 'chaser' && w > C.WAVES ? 1 + C.END_UP * (w - C.WAVES) : 1)), pack = Math.round(pk * (1 + (grow - 1) / 2));
      // chasers come in a steady beat of many packs, evenly spaced, each one larger than the last:
      // the field is never left empty, and the wave still builds
      const steady = kind === 'chaser' && !finale && w !== C.WAVES;
      const packs = steady ? Math.max(C.BEATS, Math.ceil(total / pack) * 2) : Math.ceil(total / pack);
      let left = total;
      for (let i = 0; i < packs; i++) {
        const u = (i + wrnd(st) * (i ? (steady ? 0.3 : 0.6) : 0)) / packs;   // the first pack of every group is on time
        const t = Math.min(len - C.WARN_T - 20, Math.floor((from + (to - from) * u) * len));
        const share = steady ? (0.5 + i / (packs - 1)) / packs : 0;          // sizes rise from half to one and a half of the mean
        const n = i === packs - 1 ? left : steady ? Math.min(left, Math.max(1, Math.round(total * share))) : Math.min(pack, left); left -= n;
        const shape = shapes ? shapes[i % shapes.length] : 'b';
        const cx = 80 + wrnd(st) * (C.W - 160), cy = 80 + wrnd(st) * (C.H - 160), a0 = wrnd(st) * 2 * PI;
        const edge = Math.floor(wrnd(st) * 4);
        for (let j = 0; j < n; j++) {
          let x, y;
          if (shape === 'l') { const k = (j - (n - 1) / 2) * 20; x = cx + cos(a0) * k; y = cy + sin(a0) * k; }
          else if (shape === 'r') { const rad = Math.min(250, 110 + n * 2.4), a = a0 + j * 2 * PI / n; x = cx + cos(a) * rad; y = cy + sin(a) * rad; }
          else if (shape === 'p') { const m = n + PH.gap, g = Math.floor(a0 / (2 * PI) * (n + 1)), jj = j >= g ? j + PH.gap : j; x = edge % 2 ? C.W - 24 : 24; y = 20 + jj * (C.H - 40) / (m - 1); }
          else if (shape === 'w') { const k = (j + 0.5) / n; if (edge < 2) { x = 20 + k * (C.W - 40); y = edge ? C.H - 24 : 24; } else { y = 20 + k * (C.H - 40); x = edge === 2 ? 24 : C.W - 24; } }
          else { const s = n > 1 ? 60 + n * 2 : 0; x = cx + (wrnd(st) - 0.5) * s; y = cy + (wrnd(st) - 0.5) * s; }
          const o = { t, kind, x: clampX(x, 16), y: clampY(y, 16) }; out.push(o);
        }
      }
    }
    // C8 (the person, after s3 and s6): the boss fights inside a full wave. From BOSS_MIX_AT ticks into wave 20, wave
    // 19's table at BOSS_MIX of its size, one cycle after another (each laid out afresh), until the boss falls
    if (w === C.WAVES && C.BOSS_MIX > 0) {
      const l19 = WAVE_DEFS[C.WAVES - 2][0] * 60;
      for (let c = 0; C.BOSS_MIX_AT + c * l19 < len; c++) for (const q of buildSpawns(st, C.WAVES - 1, C.BOSS_MIX, c + 1)) out.push({ t: q.t + C.BOSS_MIX_AT + c * l19, kind: q.kind, x: q.x, y: q.y });
    }
    out.sort((a, b) => a.t - b.t);
    return out;
  }

  // ---- derived stats
  function derive(st) {
    const sh = SHIPS[st.ship], d = { target: 'near', heading: false };
    for (const k of SKEYS) d[k] = STATS[k][0];
    Object.assign(d, sh.base);
    for (const t of st.traits) if (TRAITS[t].base) Object.assign(d, TRAITS[t].base);
    for (const k of IKEYS) if (st.items[k]) ITEMS[k].apply(d, st.items[k], st);
    d.tr = {}; for (const t of st.traits) { d.tr[t] = true; if (TRAITS[t].apply) TRAITS[t].apply(d, st); }
    // (A4) items whose size depends on the state of the run: hull missing, empty slots
    { const miss = Math.max(0, d.maxhp - st.p.hp);
      if (st.items.payload) d.blast *= 1 + Math.min(0.8, 0.1 * miss);
      if (st.items.grudge) d.dmg *= 1 + Math.min(0.8, 0.08 * miss);
      if (st.items.powder) d.blast *= 1 + Math.min(0.4, 0.05 * Math.floor((st.pow0 || 0) / 100));   // POWDER: the coins kept as the wave began
      if (st.items.rack) d.rate *= 1 + 0.3 * Math.max(0, d.slots - st.weapons.length); }
    if (st.mod) { const M = modFx(st.mod); if (M.range) d.range *= M.range; if (M.life) d.life *= M.life; }   // C6: FOG, GOLD RUSH (for the wave only)
    for (const k of SKEYS) { const q = STATS[k]; if (d[k] < q[1]) d[k] = q[1]; else if (d[k] > q[2]) d[k] = q[2]; }
    // only the MAIN family's effects are on: the family with the most parts (two at least). Until its second effect
    // it changes hands when another family has strictly more; from the second effect on it is held for the run.
    // So a build is one family, chosen in the first shops, and after that anything may be bought.
    d.fam = famCount(st);
    if (!st.held) for (const f of FKEYS) if (d.fam[f] >= C.FAM_AT[0] && (!st.main || d.fam[f] > d.fam[st.main])) st.main = f;
    if (st.main && d.fam[st.main] >= C.FAM_AT[1]) st.held = true;
    d.th = {}; for (const f of FKEYS) d.th[f] = f === st.main ? famLevel(d.fam[f]) : 0;
    d.fx = famFx(st.main ? d.fam[st.main] : 0, st.main ? st.past : 0);
    st.d = d;
    if (st.p.hp > d.maxhp) st.p.hp = d.maxhp;
  }

  // T1: a run's start condition, the conditions it is played under that come from outside the run (today the levels
  // this viewer has opened; later the unlocked pool, G3). Held in the state (st.start) and in the hash, so a replay or a
  // record names them. It enters either through create(seed, start) (the policies, the tools) or, from the page, as the
  // run's first input ({ start }), because the review kit records only the seed and the inputs: an input carrying a start
  // is honoured only on a run's first step. The ship select starts on the highest level opened.
  // (v2, N2 and G3) ships: how many ships are open, a prefix of SHIPS (all by default: the policies and the tools); lv:
  // per ship the highest level opened (N2: by clearing the one below with that ship), or null when the levels are opened
  // for every ship at once (open, as in v1)
  const lvl = (x) => Math.max(0, Math.min(C.LEVELS, Math.floor(+x) || 0));
  function startOf(s) {
    s = s || {}; const ships = s.ships === undefined ? SHIPS.length : Math.max(1, Math.min(SHIPS.length, Math.floor(+s.ships) || 1));
    const lv = Array.isArray(s.lv) ? SHIPS.map((_, i) => lvl(s.lv[i])) : null;
    // (v3, G3 by achievements) own: per ship 1 if open (any ships, not a prefix); ships is then their count
    const own = Array.isArray(s.own) ? SHIPS.map((_, i) => s.own[i] ? 1 : 0) : null;
    if (own && !own.some(x => x)) own[0] = 1;
    return { v: 3, open: lv ? Math.max(0, ...lv) : lvl(s.open), ships: own ? own.reduce((a, b) => a + b, 0) : ships, lv, own };
  }
  const shipOpen = (st, i) => i >= 0 && i < SHIPS.length && (!st.start || (st.start.own ? !!st.start.own[i] : i < st.start.ships));
  const lvTop = (st, i) => st.start && st.start.lv ? st.start.lv[i] || 0 : st.open || 0;   // the highest level open to ship i
  // the start in one number for the hash: 0 for the default start, so runs hash as before T1
  const startKey = (s) => { if (!s) return 0; let k = s.open + (s.ships === SHIPS.length ? 0 : 64 * s.ships); if (s.own) s.own.forEach((v, i) => { k += v * (i + 3) * 128; }); if (s.lv) s.lv.forEach((v, i) => { k += v * (i + 7) * 4096; }); return k; };
  function begin(st, s) { st.start = startOf(s); st.open = st.start.open; st.level = st.open; return st; }
  function create(seed, start) {
    return begin({
      seed, rs: (seed * 2654435761) | 0, ws: 0, t: 0, phase: 'ship', cur: { r: 0, c: 0 }, ship: -1,
      p: { x: C.W / 2, y: C.H / 2, hp: 0, inv: 0, fx: 0, fy: -1, mx: 0, my: 0, guard: 0, surge: 0, still: 0 }, level: 0, mod: null, d: null, items: {}, weapons: [],
      off: {}, wave: 0, wt: 0, wlen: 0, spawns: [], si: 0, sweep: 0, boss: false, left: 0, wk: 0, od: false, bursting: false, shq: [], thorns: [], stakes: [], vort: [], fences: [], must: 0, foot: -999, bench: 0, got0: 0, outT: -99, pow0: 0,
      traits: [], enemies: [], moles: [], burns: [], traps: [], loops: [], bullets: [], shards: [], mines: [], shells: [], warns: [], bq: [], posts: [], echo: [], gild: 0, gar: 0, sg: 0, deep: 0, past: 0, grz: 0, main: null, held: false,
      nid: 1, money: 0, repairs: 0, mult: 1, best: 1, score: 0,
      shop: null, events: [], over: false, clear: false, cause: null,
      stats: { got: 0, faded: 0, hits: 0, kills: 0, bought: 0, rerolls: 0, merges: 0, sold: 0, dropped: 0, odTicks: 0, waveTicks: 0, spent: 0, earned: 0, cached: 0, cacheGot: 0, stolen: 0, dmg: {}, offers: 0, dead: 0, shops: 0, left: 0, deepened: 0 },
    }, start);
  }
  const ev = (st, e) => st.events.push(e);
  // WOUNDED reads the hull: whatever moves the hull derives the stats again (only on a ship that has it)
  const hullMoved = (st) => { if (st.d.tr.wound || st.items.payload || st.items.grudge) derive(st); };
  const odNeed = (wave) => C.OD0 + C.OD_STEP * wave + C.OD_STEP2 * wave * wave;
  // prices follow the wave, and every purchase of the run makes the next one dearer
  const price = (st, base) => Math.round(base * (1 + C.INFL * (st.wave - 1)) * (1 + C.DEAR * st.stats.bought));
  // THIRD FREE: every third purchase costs nothing
  const cardK = (st) => st.d.tr.third && st.stats.bought % 3 === 2 ? 0 : 1;
  const itemPrice = (st, id) => price(st, ITEMS[id].price * C.ITEM_K * (1 + C.COPY * (st.items[id] || 0)) * st.d.iprice * cardK(st));
  const weaponPrice = (st, tier, id) => price(st, C.WPRICE[tier] * st.d.wprice * cardK(st));
  // a price of Infinity is a thing the ship cannot buy (NO DOCK)
  const repairCost = (st) => st.d.tr.norepair ? Infinity : price(st, C.REPAIR_PRICE * (1 + C.REPAIR_UP * st.repairs) * st.d.repairPrice);
  const rerollCost = (st) => Math.round((3 + st.wave) * (1 + st.shop.rerolls) * st.d.rerollPrice);
  // DEEPEN: parts of the MAIN family bought outright, on sale once there is one. It buys as many parts as the next
  // change on the shop's readout takes (an effect switched on, or a size that moves), never a part that changes
  // nothing (15: a STREAM part moved nothing at every other step, and the shop said so). Each part costs DEEP_UP
  // more than the last, on top of the wave's prices: it is never cheap twice. When every size is at its bound
  // (famFx) there is nothing left to buy and it is off the shelf.
  const famSay = (f, n, past) => { const lv = famLevel(n), x = famFx(n, past); return FAMS[f].th.slice(0, lv).map(q => q[2](x)); };
  // M2: once every size is at its bound (deepStep 0), DEEPEN sells a part past it, at a price doubling with each part
  const deepPast = (st) => !!st.main && st.held && deepStep(st) === 0 && (st.past || 0) < C.PAST_MAX;
  function deepStep(st) {
    if (!st.main) return 0;
    const f = st.main, n = st.d.fam[f], now = famSay(f, n).join('/');
    for (let k = 1; k <= C.DEEP_MAX; k++) if (famSay(f, n + k).join('/') !== now) return k;
    return 0;
  }
  // what the next DEEPEN changes, in the readout's words: an effect switched on, or the sizes that move
  function deepWhat(st) {
    const k = deepStep(st), past = deepPast(st); if (!k && !past) return [];
    const f = st.main, n = st.d.fam[f], a = famSay(f, n, st.past), b = past ? famSay(f, n, (st.past || 0) + 1) : famSay(f, n + k, st.past), T = FAMS[f].th;
    return b.map((s, i) => i >= a.length ? 'SWITCHES ON ' + T[i][0] : '').concat(b.map((s, i) => i < a.length && s !== a[i] ? s : '')).filter(s => s);   // an effect switched on first
  }
  function deepCost(st) {
    if (deepPast(st)) return Math.round(C.PAST * pw(2, st.past || 0) * (1 + C.INFL * (st.wave - 1)));
    const k = deepStep(st); if (!k) return Infinity;
    let p = 0; for (let j = 0; j < k; j++) p += pw(C.DEEP_UP, st.deep + j);
    return Math.round(C.DEEP * p * (1 + C.INFL * (st.wave - 1)));
  }

  // ---- menus
  function pickShip(st, i) {
    st.ship = i; const sh = SHIPS[i];
    st.traits = (sh.traits || []).slice();
    st.weapons = sh.start.split(',').map(k => ({ k, tier: 1, cd: 20, a: 0 }));
    derive(st); st.p.hp = st.d.maxhp; hullMoved(st);
    ev(st, { type: 'pick' });
    startWave(st, 1);
  }
  function startWave(st, w) {
    st.wave = w; st.mod = modOf(st, w); if (st.d) derive(st); st.wt = 0; st.wlen = WAVE_DEFS[tableOf(w) - 1][0] * 60; st.spawns = buildSpawns(st, w); st.si = 0; st.sweep = 0; st.wk = 0;
    st.boss = w === C.WAVES; st.phase = 'wave';
    if (st.items && st.items.glass) st.glassClean = true;   // GLASS CORE: this wave has not hit the ship yet
    st.enemies = []; st.moles = []; st.burns = []; st.bullets = []; st.shards = []; st.mines = []; st.shells = []; st.warns = []; st.bq = []; st.shq = []; st.thorns = []; st.stakes = []; st.vort = []; st.posts = []; st.echo = []; st.traps = []; st.loops = []; st.fences = []; st.must = 0; st.mendW = 0;
    st.got0 = st.stats.got; st.outT = -99; if (st.d && (st.d.tr.coinfire || st.items.tally || st.items.quick)) derive(st);   // COIN FIRE and TALLY count this wave's shards
    st.gar = 0; st.sg = 0; st.p.guard = 0; st.p.surge = 0;
    for (const wp of st.weapons) { wp.cd = 20; wp.at = 0; }
    if (st.boss) { st.warns.push({ x: C.W / 2, y: 110, kind: 'boss', t: 110 }); if (st.p.y < 300) st.p.y = 300; }
    ev(st, { type: 'wave', n: w, mod: st.mod });
  }
  function itemOk(st, k) {
    const I = ITEMS[k];
    const aimed = IKEYS.some(q => ITEMS[q].aim && st.items[q]);
    return (st.items[k] || 0) < I.max && !(I.aim && aimed);
  }
  // how strongly the shop leans toward a card: families already owned, and the ship's own
  function lean(st, tags) {
    let v = 1; const bias = SHIPS[st.ship].bias;
    for (const t of tags) { v += C.LEAN * Math.min(C.LEAN_CAP, st.d.fam[t]); if (bias.includes(t)) v += C.BIAS; }
    return v;
  }
  function weighted(st, keys, w) {
    let tot = 0; for (const k of keys) tot += w(k);
    let r = rnd(st) * tot; for (const k of keys) { r -= w(k); if (r < 0) return k; }
    return keys[keys.length - 1];
  }
  // no dead offers: a weapon is offered only if it can merge now or take a free slot
  function rollOffer(st, others) {
    const w = st.wave, free = st.weapons.length < st.d.slots;
    const pool = IKEYS.filter(k => itemOk(st, k) && !others.some(o => o && o.kind === 'item' && o.id === k));
    const kinds = WKEYS.filter(k => !(st.d.tr.fieldonly && !WEAPONS[k].tags.includes('field')) && (free || st.weapons.some(q => q.k === k && q.tier < C.TOP)));
    st.stats.offers++;
    if (kinds.length && (rnd(st) < (free ? 0.38 : 0.25) || !pool.length)) {
      const k = weighted(st, kinds, (q) => lean(st, WEAPONS[q].tags) * (st.weapons.some(o => o.k === q) ? 2 : 1));
      const own = st.weapons.filter(q => q.k === k && q.tier < C.TOP);
      let tier;
      if (own.length && (!free || rnd(st) < 0.5)) tier = own[Math.floor(rnd(st) * own.length)].tier;
      else { const r = rnd(st), t3 = Math.max(0, Math.min(0.25, (w - 9) * 0.04)), t2 = Math.max(0, Math.min(0.45, (w - 3) * 0.07)); tier = r < t3 ? 3 : r < t3 + t2 ? 2 : 1; }
      return { kind: 'weapon', id: k, tier, price: weaponPrice(st, tier, k), locked: false };
    }
    if (!pool.length) return { kind: 'item', id: 'over', tier: 0, price: itemPrice(st, 'over'), locked: false };   // (every item owned to its limit)
    const id = weighted(st, pool, (q) => lean(st, ITEMS[q].tags));
    return { kind: 'item', id, tier: 0, price: itemPrice(st, id), locked: false };
  }
  function openShop(st) {
    const old = st.shop ? st.shop.offers : [];
    const offers = [];
    for (let i = 0; i < 4; i++) offers.push(old[i] && old[i].locked ? old[i] : null);
    for (let i = 0; i < 4; i++) if (!offers[i]) offers[i] = rollOffer(st, offers);
    for (const o of offers) o.price = o.kind === 'weapon' ? weaponPrice(st, o.tier, o.id) : itemPrice(st, o.id);   // a kept card is priced for this wave
    st.shop = { offers, rerolls: 0 }; st.phase = 'shop'; st.cur = { r: 0, c: 0 };
    ev(st, { type: 'shop' });
  }
  function endWave(st) {
    if (st.mod) { st.mod = null; derive(st); }   // C6: the modifier ends with its wave
    if (st.items.glass && st.glassClean && (st.glassN || 0) < C.GLASS_MAX) { st.glassN = (st.glassN || 0) + 1; derive(st); ev(st, { type: 'glass', up: true, n: st.glassN }); }   // GLASS CORE: a wave without a hit
    if (st.d.regen && st.p.hp < st.d.maxhp) { st.p.hp = Math.min(st.d.maxhp, st.p.hp + st.d.regen); hullMoved(st); }
    st.bullets = []; st.shards = []; st.mines = []; st.shells = []; st.posts = []; st.stakes = []; st.vort = [];
    openShop(st);
  }
  // where a bought weapon would go: 'merge', 'slot' or null
  function weaponFit(st, k, tier) {
    if (tier < C.TOP && st.weapons.some(w => w.k === k && w.tier === tier)) return 'merge';
    return st.weapons.length < st.d.slots ? 'slot' : null;
  }
  function addWeapon(st, k, tier) {
    let merged = false;
    for (;;) {
      const i = tier < C.TOP ? st.weapons.findIndex(w => w.k === k && w.tier === tier) : -1;
      if (i < 0) break;
      st.weapons.splice(i, 1); tier++; merged = true; st.stats.merges++;
    }
    st.weapons.push({ k, tier, cd: 20, a: 0 });
    return merged;
  }
  const offerOk = (st, o) => o.kind === 'weapon' ? !!weaponFit(st, o.id, o.tier) : itemOk(st, o.id);
  // a purchase can make another card on the shelf unbuyable (a merge moved the tier, the last slot went, an aim was
  // chosen): such a card is replaced at once, unless it was locked on purpose
  function restock(st) {
    const of = st.shop.offers;
    for (let i = 0; i < 4; i++) if (of[i] && !of[i].locked && !offerOk(st, of[i])) { of[i] = null; of[i] = rollOffer(st, of); }
  }
  function shopAct(st, a) {
    const sh = st.shop;
    if (a.t === 'buy') {
      const o = sh.offers[a.i];
      if (!o || st.money < o.price) return ev(st, { type: 'deny' });
      if (o.kind === 'weapon') {
        if (!weaponFit(st, o.id, o.tier)) return ev(st, { type: 'deny' });
        const merged = addWeapon(st, o.id, o.tier);
        ev(st, { type: merged ? 'merge' : 'buy', id: o.id });
      } else {
        if (!itemOk(st, o.id)) return ev(st, { type: 'deny' });
        st.items[o.id] = (st.items[o.id] || 0) + 1;
        ev(st, { type: 'buy', id: o.id });
      }
      st.money -= o.price; st.stats.spent += o.price; st.stats.bought++;
      const before = st.d.maxhp; derive(st);
      if (st.d.maxhp > before) st.p.hp += st.d.maxhp - before;
      if (st.p.hp < 1) st.p.hp = 1;
      // the slot is refilled at once, and everything still on offer is repriced: the shop empties the purse, not the shelf
      sh.offers[a.i] = null; sh.offers[a.i] = rollOffer(st, sh.offers);
      restock(st);
      for (const q of sh.offers) q.price = q.kind === 'weapon' ? weaponPrice(st, q.tier, q.id) : itemPrice(st, q.id);
    } else if (a.t === 'repair') {
      const cost = repairCost(st);
      if (st.money < cost || st.p.hp >= st.d.maxhp) return ev(st, { type: 'deny' });
      st.money -= cost; st.stats.spent += cost; st.repairs++; st.p.hp = Math.min(st.d.maxhp, st.p.hp + st.d.repairAmt); hullMoved(st);
      ev(st, { type: 'buy', id: 'repair' });
    } else if (a.t === 'lock') {
      const o = sh.offers[a.i];
      if (!o || !st.d.lock) return ev(st, { type: 'deny' });
      o.locked = !o.locked; ev(st, { type: 'lock', on: o.locked });
    } else if (a.t === 'deepen') {
      const cost = deepCost(st), k = deepStep(st), past = deepPast(st);
      if ((!k && !past) || st.money < cost) return ev(st, { type: 'deny' });
      st.money -= cost; st.stats.spent += cost; if (past) st.past = (st.past || 0) + 1; else st.deep += k; st.stats.deepened++;
      const lv = st.d.th[st.main]; derive(st);
      ev(st, { type: 'deepen', up: st.d.th[st.main] > lv });
    } else if (a.t === 'reroll') {
      const cost = rerollCost(st);
      if (st.money < cost) return ev(st, { type: 'deny' });
      st.money -= cost; st.stats.spent += cost; sh.rerolls++; st.stats.rerolls++;
      for (let i = 0; i < 4; i++) if (!sh.offers[i].locked) sh.offers[i] = null;
      for (let i = 0; i < 4; i++) if (!sh.offers[i]) sh.offers[i] = rollOffer(st, sh.offers);
      ev(st, { type: 'reroll' });
    } else if (a.t === 'sell') {
      if (st.weapons.length < 2 || !st.weapons[a.i]) return ev(st, { type: 'deny' });
      const w = st.weapons.splice(a.i, 1)[0];
      st.money += Math.floor(C.WPRICE[w.tier] / 2); st.stats.sold++; derive(st); restock(st);
      if (st.cur.r === 3 && st.cur.c >= st.weapons.length) st.cur.c = st.weapons.length - 1;
      ev(st, { type: 'sell' });
    } else if (a.t === 'go') {
      // what the shop showed and could not be bought as it stood (measured: backlog A5)
      for (const o of sh.offers) if (!o.locked && !offerOk(st, o)) st.stats.dead++;
      st.stats.shops++; st.stats.left += st.money;
      st.pow0 = st.money; if (st.d.tr.purse || st.items.powder) derive(st);   // PURSE: the damage of the coins kept as the wave starts
      ev(st, { type: 'pick' });
      startWave(st, st.wave + 1);
    }
  }
  // cursor rows in the shop: 0 offers, 1 keep for each offer (only on a ship that can keep; S15-1: BAN removed), 2 repair / reroll / deepen / next wave, 3 own weapons (sell)
  function shopCols(st, r) { return r === 3 ? st.weapons.length : 4; }
  function menu(st, input) {
    const cur = st.cur, nav = input.nav;
    if (st.phase === 'shop') {
      if (input.act) return shopAct(st, input.act);
      if (nav) {
        const rows = st.d.lock ? [0, 1, 2, 3] : [0, 2, 3];
        let ri = rows.indexOf(cur.r);
        if (nav === 'u' && ri > 0) ri--; else if (nav === 'd' && ri < rows.length - 1) ri++;
        if (rows[ri] !== cur.r) {
          const from = shopCols(st, cur.r), to = shopCols(st, rows[ri]);
          cur.c = Math.min(to - 1, Math.floor(cur.c * to / from)); cur.r = rows[ri];
        }
        const n = shopCols(st, cur.r);
        if (nav === 'l') cur.c = (cur.c + n - 1) % n; else if (nav === 'r') cur.c = (cur.c + 1) % n;
        ev(st, { type: 'nav' });
      }
      if (input.ok) shopAct(st, cur.r === 0 ? { t: 'buy', i: cur.c } : cur.r === 1 ? { t: 'lock', i: cur.c } : cur.r === 2 ? { t: ['repair', 'reroll', 'deepen', 'go'][cur.c] } : { t: 'sell', i: cur.c });
      return;
    }
    // ship select, in two steps (s18, the person): row 0 the ships; OK on a ship goes to row 1, the level step (tiles 0 to
    // the highest opened), unless no level past 0 is open, when the run starts at once. In the level step left and right
    // move along the opened levels, OK starts, BACK (or up) returns to the ships. st.open: the levels this viewer has
    // opened, from the run's start condition (T1; until 38-s11 an input, act.open).
    // (S14-1, the person on 25-m3) the ships are drawn as a grid of SHIP_COLS a row, and the keys follow it: down from a
    // ship goes to the ship below (the last ship of a shorter last row); up retraces it, keeping the column. Left and
    // right step through the ships in reading order, as before.
    if (input.act && input.act.level !== undefined) st.level = input.act.level;
    const top = lvTop(st, cur.c);
    if (cur.r === 1) {
      if (nav === 'l' || nav === 'r') { const lv = Math.max(0, Math.min(top, st.level + (nav === 'l' ? -1 : 1))); if (lv !== st.level) { st.level = lv; ev(st, { type: 'nav' }); } }
      else if (nav === 'u' || input.back) { cur.r = 0; ev(st, { type: 'nav' }); }
      const choice = input.act && input.act.i !== undefined ? input.act.i : input.ok ? cur.c : -1;
      if (choice >= 0 && shipOpen(st, choice)) pickShip(st, choice);
      return;
    }
    const lastRow = Math.floor((SHIPS.length - 1) / C.SHIP_COLS);
    if (nav === 'd' && Math.floor(cur.c / C.SHIP_COLS) < lastRow) { cur.c = Math.min(SHIPS.length - 1, cur.c + C.SHIP_COLS); ev(st, { type: 'nav' }); }
    else if (nav === 'u') { if (cur.c >= C.SHIP_COLS) { cur.c -= C.SHIP_COLS; ev(st, { type: 'nav' }); } }
    else if (nav === 'l' || nav === 'r') { cur.c = (cur.c + SHIPS.length + (nav === 'l' ? -1 : 1)) % SHIPS.length; ev(st, { type: 'nav' }); }
    if (input.act && input.act.i !== undefined) { if (shipOpen(st, input.act.i)) pickShip(st, input.act.i); return; }   // (an act picks at once: the policies, the scenes; S11-6)
    // (G3) a ship not yet open is never picked (the page says why); (N2) the level step starts on the level last chosen, at most that ship's highest
    if (input.ok && shipOpen(st, cur.c)) { st.level = Math.min(st.level, top); if (top > 0) { cur.r = 1; ev(st, { type: 'nav' }); } else pickShip(st, cur.c); }
  }

  const spill = [];   // SPILLWAY: shards faded this tick (scratch)
  // ---- a grid over the field, rebuilt from the state each tick (scratch, not state)
  const GW = Math.ceil(C.W / C.CELL), GH = Math.ceil(C.H / C.CELL);
  const grid = []; for (let i = 0; i < GW * GH; i++) grid.push([]);
  let bigs = [];
  // only the cells filled last time are emptied (emptying all of them every tick was 39% of a run's time)
  const used = []; let nUsed = 0;
  function buildGrid(st) {
    for (let i = 0; i < nUsed; i++) grid[used[i]].length = 0;
    nUsed = 0;
    bigs = [];
    for (const e of st.enemies) {
      if (e.dead) continue;
      if (e.kind === 'boss') { bigs.push(e); continue; }
      const cx = Math.min(GW - 1, Math.max(0, Math.floor(e.x / C.CELL))), cy = Math.min(GH - 1, Math.max(0, Math.floor(e.y / C.CELL))), c = grid[cy * GW + cx];
      if (c.length === 0) used[nUsed++] = cy * GW + cx;
      c.push(e);
    }
  }
  // calls fn(e) for every enemy whose cell touches the box; fn returns true to stop
  function forNear(x0, y0, x1, y1, pad, fn) {
    const ax = Math.max(0, Math.floor((Math.min(x0, x1) - pad) / C.CELL)), bx = Math.min(GW - 1, Math.floor((Math.max(x0, x1) + pad) / C.CELL));
    const ay = Math.max(0, Math.floor((Math.min(y0, y1) - pad) / C.CELL)), by = Math.min(GH - 1, Math.floor((Math.max(y0, y1) + pad) / C.CELL));
    for (let cy = ay; cy <= by; cy++) for (let cx = ax; cx <= bx; cx++) { const c = grid[cy * GW + cx]; for (let i = 0; i < c.length; i++) if (fn(c[i])) return; }
    for (let i = 0; i < bigs.length; i++) if (fn(bigs[i])) return;
  }

  // where the ship's turrets and mines stand: cells within C.FLOOR_R of one (SNARE, BEACON). Scratch, rebuilt each tick.
  const floorG = new Uint8Array(GW * GH); let floorOn = false;
  function buildFloor(st) {
    floorOn = !!st.d.snare && (st.posts.length > 0 || st.mines.length > 0);
    if (!floorOn) return;
    floorG.fill(0);
    const k = Math.round(C.FLOOR_R / C.CELL), mark = (q) => { const cx = Math.floor(q.x / C.CELL), cy = Math.floor(q.y / C.CELL); for (let yy = cy - k; yy <= cy + k; yy++) for (let xx = cx - k; xx <= cx + k; xx++) if (xx >= 0 && yy >= 0 && xx < GW && yy < GH) floorG[yy * GW + xx] = 1; };
    for (const q of st.posts) mark(q); for (const m of st.mines) mark(m);
  }
  const onFloor = (x, y) => floorOn && floorG[Math.min(GH - 1, Math.max(0, Math.floor(y / C.CELL))) * GW + Math.min(GW - 1, Math.max(0, Math.floor(x / C.CELL)))] === 1;

  // ---- combat
  // Z8: the swarm's pace against the old curve (1 + SP_RAMP (w - 1)): PACE0 on wave 1, rising evenly to 1 on wave 20;
  // past wave 20 as before (the late firepower answers the swarm; early, nothing does)
  const paceOf = (w) => { if (w >= C.WAVES) return 1; const end = 1 + C.SP_RAMP * (C.WAVES - 1), r = (end / C.PACE0 - 1) / (C.WAVES - 1); return C.PACE0 * (1 + r * (w - 1)) / (1 + C.SP_RAMP * (w - 1)); };
  function spawnEnemy(st, kind, x, y, o) {
    o = o || {};
    const b = ENEMIES[kind], w = st.wave, fodder = kind === 'chaser';
    const v = w - 1 + C.RAMP0 + C.LV_RAMP * (st.level || 0);   // C2: a level makes every kind as tough as it would be so many waves later
    const ramp = kind === 'boss' ? 1 + C.LV_BOSS * (st.level || 0) : fodder ? 1 + C.FODDER_RAMP * v + C.FODDER_RAMP2 * v * v : 1 + C.HP_RAMP * v + C.HP_RAMP2 * v * v;
    const M = fodder && st.mod ? modFx(st.mod) : null;   // C6: the wave's modifier on the swarm
    const hp = (o.hp || (o.small ? 1 : b.hp)) * ramp * (M && M.hp ? M.hp : 1);
    const e = { id: st.nid++, kind, x, y, hp, max: hp, r: o.small ? 7 : b.r, sp: (o.sp || b.sp * (o.small ? 1.25 : 1)) * (1 + C.SP_RAMP * (w - 1)) * (1 + C.LV_SPEED * (st.level || 0)) * (st.d && st.d.tr && st.d.tr.goad ? C.GOAD_SP : 1), vx: 0, vy: 0, kx: 0, ky: 0, fx: 0, fy: 1, mode: 0, mt: 0, born: (o.small && !o.dart) || o.born ? 14 : 0, bcd: 0, lcd: 0, eaten: 0, flee: false, small: !!o.small, dart: !!o.dart, ttl: o.ttl || 0, sx: o.sx || 0, sy: o.sy || 0, fly: o.fly || 0, ward: o.ward || 0, dead: false };
    if (M && M.sp) e.sp *= M.sp;
    if (fodder && !o.sp && !st.off.oldPace) e.sp *= paceOf(w);   // Z8: the swarm slower early, as before from wave 20
    if (kind === 'hound') e.sp = C.PSPEED * 0.96 * (1 + C.LV_SPEED * (st.level || 0));   // HOUND: always just slower than a plain hull, faster than a heavy one (its pace does not grow with the waves)
    if (w > C.WAVES && kind !== 'boss') { const k = w - C.WAVES; e.sp *= Math.min(C.END_SPMAX, 1 + C.END_SP * k); if (!fodder) { e.hp *= pw(1 + C.END_HP, k); e.max = e.hp; } }   // C7: past the boss every kind is faster and the tough ones tougher, wave by wave
    if (WARD[kind] && !o.small && !st.off.ward) e.ward = WARD[kind];
    if (kind === 'launcher') e.mt = 40 + Math.floor(wrnd(st) * 60);
    if (kind === 'hive') e.mt = HV.first;
    if (kind === 'boss') { e.mode = 'stalk'; e.next = 0.75; e.ringK = 0; if (w < C.WAVES && C.MINI[w]) { e.mini = true; e.hp = e.max = C.MINI[w]; e.r = C.MINI_R; if (!st.off.ward) e.ward = WARD.mini; } }
    const dx = st.p.x - x, dy = st.p.y - y, l = Math.sqrt(dx * dx + dy * dy) || 1; e.fx = dx / l; e.fy = dy / l;
    if (kind === 'borer') { e.mt = BU.dig; st.moles.push(e); ev(st, { type: 'spawn', kind, x, y }); ev(st, { type: 'dig', x, y }); return e; }   // it goes straight under
    st.enemies.push(e); if (!o.dart) ev(st, { type: 'spawn', kind, x, y });
    return e;
  }
  // M3 (S11-5): coins still held when the run ends are added to the score
  function cashIn(st) { const v = st.money * C.COIN_PTS; st.stats.coinPts = v; st.score += v; }
  // C7: past the boss a hit costs one more hull every END_HIT waves (hull bought in the shop does not make the ship safe for good)
  const endHit = (w) => w > C.WAVES ? Math.floor((w - C.WAVES) / C.END_HIT) : 0;
  function hurt(st, cause, by) {
    const p = st.p;
    if (p.inv > 0) return;
    p.hp -= st.d.hitCost + endHit(st.wave); p.inv = C.INV; st.stats.hits++; hullMoved(st);
    if (st.items.glass) { st.glassClean = false; if (st.glassN) { const n = st.glassN; st.glassN = 0; derive(st); ev(st, { type: 'glass', up: false, n, x: p.x, y: p.y }); } }   // GLASS CORE: a hit takes the growth
    st.mult = Math.max(1, st.mult * st.d.hitMult);   // a hit is felt in the score and in overdrive, not only in the hull
    ev(st, { type: 'hurt', cause, x: p.x, y: p.y, ex: by ? by.x : p.x, ey: by ? by.y : p.y });   // ex, ey: where what hit you was (for the page; no rule reads it)
    for (const e of st.enemies) {
      const dx = e.x - p.x, dy = e.y - p.y, d2 = dx * dx + dy * dy;
      if (d2 < C.SHOCK_R * C.SHOCK_R && e.kind !== 'boss' && e.kind !== 'hive') {
        const l = Math.sqrt(d2) || 1; e.kx = dx / l * C.SHOCK_V; e.ky = dy / l * C.SHOCK_V;
        if (e.kind === 'charger' && e.mode === 2) { e.mode = 3; e.mt = 0; }
      }
    }
    if (p.hp <= 0) { p.hp = 0; st.over = true; st.cause = cause; st.phase = 'over'; cashIn(st); ev(st, { type: 'over', cause }); return; }
    // REACTIVE HULL: the hit sets off a blast around the ship
    if (st.d.reactive) blast(st, p.x, p.y, 170 * st.d.blast, 6 * fodderHp(st.wave) * st.d.dmg, false, 'reactive');
  }
  const BLASTS = { mortar: 1, mine: 1, reactive: 1, echo: 1, shatter: 1, flare: 1 };
  // what counts as a blast's kill for SPOILS (every source drawn as a blast but the HOARD ring)
  const BLASTY = { mortar: 1, mine: 1, reactive: 1, echo: 1, shatter: 1, burst: 1, rampart: 1, toll: 1, flare: 1 };
  const SHQ_MAX = 24;   // SHATTER: at most so many blasts a tick
  const near110 = (st, e) => { const dx = e.x - st.p.x, dy = e.y - st.p.y, rr = 110 + e.r; return dx * dx + dy * dy < rr * rr; };
  function kill(st, e, src) {
    e.dead = true; st.stats.kills++; st.wk++;
    const th = st.d.th, fx = st.d.fx, near = (e.x - st.p.x) * (e.x - st.p.x) + (e.y - st.p.y) * (e.y - st.p.y) < fx.near * fx.near;
    // BLAST: a burst deals a share of the victim's health to its neighbours. It softens a formation, it does not run
    // through it: a burst's own kills never burst (one that did emptied the field from one shot)
    if (!st.bursting && (th.blast >= 2 || (th.blast >= 1 && BLASTS[src]))) st.bq.push({ x: e.x, y: e.y, dmg: e.max * st.d.fx.burst });
    // POINT CHARGE (CLAYMORE, milestone 5): a kill of the ship's weapons close to the ship bursts as well
    else if (!st.bursting && st.d.tr.pointcharge && src !== 'guard' && near110(st, e)) st.bq.push({ x: e.x, y: e.y, dmg: e.max * Math.max(C.BURST, st.d.fx.burst || 0) });
    // EDGE, BLOOD GUARD: a kill close to the ship brings the guard back (never the guard's own kill)
    if (th.edge >= 3 && near && src !== 'guard' && st.p.guard > fx.guardKill) st.p.guard = fx.guardKill;
    // SHATTER: a bullet's kill blasts (and that blast's kills do not: its source is no bullet)
    if (st.d.tr.shatter && WEAPONS[src] && WEAPONS[src].sp && src !== 'rampart' && st.shq.length < SHQ_MAX) st.shq.push({ x: e.x, y: e.y });
    // OUTPOST: a kill close to the ship leaves a mine there, one a second at most
    if (st.d.tr.outpost && st.t - (st.outT || -99) >= 60) { const dx = e.x - st.p.x, dy = e.y - st.p.y, rr = 110 + e.r; if (dx * dx + dy * dy < rr * rr) { st.outT = st.t; layMine(st, e.x, e.y, WEAPONS.mine.dmg * C.TIER[Math.min(C.TOP, 1 + (st.wave >> 2))] * st.d.dmg); } }
    // SPARKS (SPARK): a blast's kill fires a bolt from where it died at the nearest enemy, SPARK_TICK a tick at most
    if (st.d.tr.sparks && BLASTY[src] && src !== 'reactive') { if (st.sparkT !== st.t) { st.sparkT = st.t; st.sparkN = 0; }
      if (st.sparkN < C.SPARK_TICK) { let best = null, bd = 260 * 260; for (const o of st.enemies) { if (o.dead || o === e) continue; const dx = o.x - e.x, dy = o.y - e.y, d2 = dx * dx + dy * dy; if (d2 < bd) { bd = d2; best = o; } }
        if (best) { st.sparkN++; const l = Math.sqrt(bd) || 1; bulletFrom(st, e.x, e.y, (best.x - e.x) / l, (best.y - e.y) / l, 'pulse', C.SPARK_DMG * fodderHp(st.wave) * st.d.dmg, 260, 'spark'); } } }
    // GRAZE: close kills mend the hull, one point for every C.GRAZE_N
    if (st.d.tr.graze) { const dx = e.x - st.p.x, dy = e.y - st.p.y, rr = 110 + e.r; if (dx * dx + dy * dy < rr * rr && ++st.grz >= C.GRAZE_N) { st.grz = 0; if (st.p.hp < st.d.maxhp && (st.mendW || 0) < C.GRAZE_WAVE) { st.mendW = (st.mendW || 0) + 1; st.p.hp++; hullMoved(st); ev(st, { type: 'mend', x: st.p.x, y: st.p.y }); } } }
    if (e.dart) { ev(st, { type: 'kill', kind: 'dart', x: e.x, y: e.y, r: e.r, pts: 0, small: true }); return; }   // a dart is worth nothing
    const b = ENEMIES[e.kind], m = Math.floor(st.mult), pts = (e.small ? 5 : b.pts) * m;
    st.score += pts;
    // fodder drops less and less often; the tough kinds drop more and more: late in a run the shards
    // lie where the tough ones died, and have to be gone for
    const w1 = st.wave - 1;
    const M = st.mod ? modFx(st.mod) : null;   // C6: FAMINE, GOLD RUSH
    let want = e.kind === 'chaser' ? (M && M.all ? 1 : Math.max(C.FODDER_DROP_MIN, 1 - C.FODDER_DROP * w1)) * st.d.dropFodder * (M && M.fodder !== undefined ? M.fodder : 1) : e.kind === 'boss' ? b.sh : b.sh * (1 + C.TOUGH_DROP * w1) * st.d.dropTough * (th.hoard >= 3 && st.od ? fx.lode : 1) * (M && M.tough ? M.tough : 1);   // (a leech has none of its own)
    want *= 1 + st.d.drop;
    const spoil = st.d.tr.spoil && BLASTY[src];   // SPOILS: a blast's kill drops twice, and they go twice as fast
    if (spoil) want *= 2;
    if (st.d.tr.pickpocket && WEAPONS[src] && near110(st, e)) want *= C.PICKPOCKET;   // PICKPOCKET (CUTPURSE): the ship's weapons only (first +1 on every kill, then x2: HOARD's shopper cleared 12/12 with 1,045 to 3,015 coins leaving a shop; x1.5: 7/12)
    let n = Math.floor(want); if (rnd(st) < want - n) n++;
    if (src === 'siphon') n++;   // SIPHON (milestone 3): its kills drop one shard more

    n += e.eaten;   // a leech gives back what it took
    const life = Math.round(C.SHARD_LIFE * st.d.life * (spoil ? 0.5 : 1));
    for (let i = 0; i < n; i++) {
      const sp = n > 1 ? 0.6 + rnd(st) * (n > 8 ? 3.4 : 2.2) : 0.4, a = rnd(st) * 2 * PI;
      st.shards.push({ x: e.x, y: e.y, vx: cos(a) * sp, vy: sin(a) * sp, life, max: life, pull: th.edge >= 3 && near });   // EDGE, BLOOD GUARD
    }
    st.stats.dropped += n;
    ev(st, { type: 'kill', kind: e.kind, x: e.x, y: e.y, r: e.r, pts, small: e.small });
    // SPLITTER (S11-2): the three children are thrown clear of the body, and cannot be hurt while they fly, so they are
    // never born inside the blast that killed their parent (in s11, 73 to 89% died on the tick they appeared)
    if (e.kind === 'splitter') for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5 + (st.t % 7) * 0.3; spawnEnemy(st, 'chaser', clampX(e.x + cos(a) * 12, 8), clampY(e.y + sin(a) * 12, 8), { small: true, sx: cos(a) * SPLIT.v, sy: sin(a) * SPLIT.v, fly: SPLIT.fly, ward: SPLIT.ward }); }
    // URCHIN (milestone 6): its spines go straight out from where it died and are gone after a short flight
    if (e.kind === 'urchin' && !st.off.oldSpines) { for (let i = 0; i < UR.traps; i++) { const a = (e.rot || 0) + i * 2 * PI / UR.traps; urchinTrap(st, e, clampX(e.x + cos(a) * UR.dist, 12), clampY(e.y + sin(a) * UR.dist, 12)); } ev(st, { type: 'spines', x: e.x, y: e.y, a: e.rot || 0 }); }   // (Z5)
    if (e.kind === 'urchin' && st.off.oldSpines) { for (let i = 0; i < UR.n; i++) { const a = (e.rot || 0) + i * 2 * PI / UR.n, c = cos(a), sn = sin(a); spawnEnemy(st, 'chaser', clampX(e.x + c * (e.r + 4), 8), clampY(e.y + sn * (e.r + 4), 8), { small: true, dart: true, hp: 1, sp: UR.sp, ttl: UR.fly, sx: c * UR.sp, sy: sn * UR.sp, fly: UR.fly + 5 }); } ev(st, { type: 'spines', x: e.x, y: e.y, a: e.rot || 0 }); }
    if (e.kind === 'boss' && !e.mini) {
      st.score += st.p.hp * 1000; cashIn(st);
      st.clear = true; st.over = true; st.phase = 'clear'; ev(st, { type: 'clear' });
    }
  }
  const domeOpen = (st, e) => { const dx = e.x - st.p.x, dy = e.y - st.p.y, rr = DO.open + e.r; return dx * dx + dy * dy < rr * rr; };
  function damage(st, e, dmg, x, y, src) {
    if (e.dead) return;
    // S13-3: the floor cannot hurt a SAPPER: its shield takes every such hit, and it plants it (stands still) for plant
    // ticks, then walks at least walk ticks before it plants again (or steady turret fire would hold it still for good)
    if (e.kind === 'sapper' && (FLOOR[src] || floorBlast)) { e.sht = st.t; if (!(e.pcd > st.t)) { e.sh = SA.plant; e.pcd = st.t + SA.plant + SA.walk; } st.stats.soak = (st.stats.soak || 0) + 1; if (src === 'post') st.stats.soakPost = (st.stats.soakPost || 0) + 1; if (!(e.scd > st.t)) { e.scd = st.t + 12; ev(st, { type: 'soak', x: e.x, y: e.y, r: e.r }); } return; }
    if (e.ward > 0) { if (!e.small && !e.bcd) { e.bcd = 45; ev(st, { type: 'shrug', x: e.x, y: e.y, r: e.r }); } return; }   // S11: a kind's arrival (or a SPLITTER's child thrown clear) cannot be hurt yet
    // DOME: shut, nothing hurts it; it opens only with the ship near (s8: the answer is to go in)
    if (e.kind === 'dome' && !domeOpen(st, e)) { if (!e.bcd) { e.bcd = 45; ev(st, { type: 'shrug', x: e.x, y: e.y, r: e.r }); } return; }
    // EDGE, POINT BLANK: inside the ring round the ship everything of the ship's hits twice as hard
    if (st.d.th.edge >= 2 && src !== 'guard') { const dx = e.x - st.p.x, dy = e.y - st.p.y, rr = st.d.fx.near + e.r; if (dx * dx + dy * dy < rr * rr) dmg *= 2; }
    if (st.d.tr.brawler) { const dx = e.x - st.p.x, dy = e.y - st.p.y, rr = 110 + e.r; if (dx * dx + dy * dy < rr * rr) dmg *= 1.5; }   // BRAWLER: close work hits harder
    if (st.d.beacon) dmg *= 1 + Math.min(0.6, 0.06 * (st.posts.length + st.mines.length));   // BEACON: the ship's own ground
    if (st.items.hollow && e.hp >= e.max) dmg *= 1.5;               // HOLLOW POINT: the first wound
    if (st.d.tr.wardline) for (const q of st.posts) { const dx = e.x - q.x, dy = e.y - q.y, rr = C.WARD_R + e.r; if (dx * dx + dy * dy < rr * rr) { dmg *= 2; break; } }   // WARD LINE (BASTION)
    if (st.d.tr.closeguard && WEAPONS[src] && WEAPONS[src].sp) { const dx = e.x - st.p.x, dy = e.y - st.p.y, d2 = dx * dx + dy * dy; if (d2 < 120 * 120) dmg *= 2; else if (d2 > 240 * 240) dmg *= 0.5; }   // CLOSE GUARD (WISP): the ship's bullets
    if (st.items.spur) dmg *= st.p.still ? 0.7 : 1.4;                // SPUR: moving or standing
    if (st.d.tr.keepaway && src !== 'guard') { const dx = e.x - st.p.x, dy = e.y - st.p.y, d2 = dx * dx + dy * dy; if (d2 > 200 * 200) dmg *= 1.4; else if (d2 < 100 * 100) dmg *= 0.8; }   // KEEPAWAY (HALO, milestone 5)
    if (st.d.tr.feint && (st.p.mx || st.p.my)) { const k = (e.x - st.p.x) * st.p.mx + (e.y - st.p.y) * st.p.my; if (k > 0) dmg *= 1.5; else if (k < 0) dmg *= 0.75; }   // FEINT (FENCER, milestone 5): toward it or away from it
    if (st.d.tr.mortise && e.pin > st.t) dmg *= 1.6;   // MORTISE (MASON, milestone 6): held back by a wall
    if (st.items.crowbar) dmg *= e.kind === 'bulwark' || e.kind === 'phalanx' || e.kind === 'boss' ? 1.8 : 0.9;   // CROWBAR (milestone 6)
    st.stats.dmg[src] = (st.stats.dmg[src] || 0) + Math.min(dmg, e.hp);
    e.hp -= dmg; ev(st, { type: 'hit', id: e.id, x, y });
    if (e.hp <= 0) kill(st, e, src);
  }
  // a blast reaches what was on the field when the tick began; what a kill releases is not caught in it
  let floorBlast = false;   // set while an AFTERSHOCK of a mine's blast goes off (it is still the floor's)
  function blast(st, x, y, r, dmg, small, src) {
    if (st.items.kindle) r *= st.od ? 1.35 : 0.85;   // KINDLING (milestone 5)
    if (st.d.tr.backdraft) { const dx = x - st.p.x, dy = y - st.p.y, d2 = dx * dx + dy * dy; if (d2 < 150 * 150) r *= 1.4; else if (d2 > 300 * 300) r *= 0.8; }   // BACKDRAFT (FURNACE, milestone 6)
    ev(st, { type: 'blast', x, y, r, small: !!small, src });
    const shock = st.items.shock && !small; if (st.items.shock) dmg *= 0.85;
    if (st.d.tr.charged) dmg *= 1.5;   // CHARGED (KILN)
    if (st.items.crater) dmg *= 0.85;  // CRATER (milestone 4): its minus
    const tow = st.d.tr.undertow && !small; if (st.d.tr.undertow) dmg *= 0.85;   // UNDERTOW (EDDY): survivors drawn in   // SHOCKWAVE (milestone 3): what a blast hits is thrown outward
    let kills = 0;
    forNear(x, y, x, y, r + 46, (e) => { if (e.dead) return; const dx = e.x - x, dy = e.y - y, rr = r + e.r; if (dx * dx + dy * dy < rr * rr) { damage(st, e, dmg, e.x, e.y, src); if (e.dead) kills++; if (shock && !e.dead && e.kind !== 'boss' && e.kind !== 'hive') { const l = Math.sqrt(dx * dx + dy * dy) || 1, k = C.SHOCK_K * (1 - l / rr); e.kx += dx / l * k; e.ky += dy / l * k; } if (tow && !e.dead && e.kind !== 'boss' && e.kind !== 'hive') { const l = Math.sqrt(dx * dx + dy * dy) || 1, k = C.SHOCK_K * 0.6 * (l / rr); e.kx -= dx / l * k; e.ky -= dy / l * k; } } });
    // FOOTHOLD (BRAZIER, milestone 6): a blast that kills FOOT_K or more raises a turret there (fix 4), one every FOOT_CD
    // ticks, FOOT_N standing (the oldest replaced). As strong as GARRISON's
    if (st.d.tr.foothold && kills >= C.FOOT_K && st.t - st.foot >= C.FOOT_CD && st.phase === 'wave') {
      st.foot = st.t;
      st.posts.push({ x: clampX(x, 10), y: clampY(y, 10), cd: 10, dmg: WEAPONS.post.dmg * C.TIER[Math.min(C.TOP, 1 + (st.wave >> 2))] * st.d.dmg, range: WEAPONS.post.range * st.d.range, fix: 4, sow: C.SOW });
      while (st.posts.filter(q => q.fix === 4).length > C.FOOT_N) dropPost(st, st.posts.findIndex(q => q.fix === 4));
      ev(st, { type: 'garrison', x, y });
    }
    // CRATER: thorns where a blast went off (not a small burst, nor the thorns' own kind of blast); CRATER_N at most
    if (st.items.crater && !small && src !== 'echo' && src !== 'surge') { st.thorns.push({ x, y, r: r * 0.6, dmg: 0.3 * dmg, life: C.CRATER_LIFE, t: 0, cr: 1 }); while (st.thorns.filter(q => q.cr).length > C.CRATER_N) st.thorns.splice(st.thorns.findIndex(q => q.cr), 1); }
    if (small || src === 'echo' || src === 'surge') return;
    // BLAST, AFTERSHOCK: the same blast again a moment later, at half strength (and that one is the end of it)
    if (st.d.th.blast >= 3) st.echo.push(src === 'mine' ? { x, y, r, dmg: dmg * st.d.fx.echo, t: 24, fl: 1 } : { x, y, r, dmg: dmg * st.d.fx.echo, t: 24 });
    // FRAGMENTS: bullets thrown outward, which take whatever the ship's bullets have
    for (let i = 0, n = st.od ? 8 * st.d.frag : 0; i < n; i++) { const a = (i + 0.5) * 2 * PI / n; bulletFrom(st, x, y, cos(a), sin(a), 'pulse', dmg * 0.4, 150, 'frag'); }
  }
  function shielded(e) { return e.kind === 'bulwark' || e.kind === 'phalanx' || (e.kind === 'boss' && e.mode !== 'stun'); }   // (milestone 5) a PHALANX's face, the way it marches, stops bullets as a BULWARK's does
  // the k best targets in range for an aiming rule
  function pickTargets(st, mode, range, k, ring) {
    const p = st.p, out = [];
    for (let j = 0; j < k; j++) {
      let best = null, bv = 0;
      for (const e of st.enemies) {
        if (e.dead || out.includes(e)) continue;
        const dx = e.x - p.x, dy = e.y - p.y, d2 = dx * dx + dy * dy, rr = range + e.r;
        if (d2 > rr * rr) continue;
        const v = mode === 'far' ? d2 : mode === 'weak' ? -e.hp * 1e6 - d2 : mode === 'ring' ? -Math.abs(Math.sqrt(d2) - ring) : -d2;   // ring: FLARE (s18), the body nearest the distance where it bursts
        if (!best || v > bv) { best = e; bv = v; }
      }
      if (!best) break;
      out.push(best);
    }
    return out;
  }
  function denseTargets(st, range, k) {
    const p = st.p, out = [];
    for (let j = 0; j < k; j++) {
      let best = null, bn = -1;
      for (const e of st.enemies) {
        if (e.dead) continue;
        const dx = e.x - p.x, dy = e.y - p.y;
        if (dx * dx + dy * dy > range * range) continue;
        if (out.some(o => (o.x - e.x) * (o.x - e.x) + (o.y - e.y) * (o.y - e.y) < 8100)) continue;   // shells spread over separate crowds
        let n = e.kind === 'boss' ? 12 : 0;
        const cx = Math.floor(e.x / C.CELL), cy = Math.floor(e.y / C.CELL);
        for (let yy = cy - 1; yy <= cy + 1; yy++) for (let xx = cx - 1; xx <= cx + 1; xx++) if (xx >= 0 && yy >= 0 && xx < GW && yy < GH) n += grid[yy * GW + xx].length;
        if (n > bn) { bn = n; best = e; }
      }
      if (!best) break;
      out.push(best);
    }
    return out;
  }
  function fireWeapons(st) {
    const p = st.p, d = st.d, rate = d.rate * (st.od ? d.odRate : 1);
    // (milestone 1) fire rate that depends on where the ship is: TRACER with nothing close, NEST beside a turret
    let near = 1;
    if (st.items.tracer) { let any = false; forNear(p.x, p.y, p.x, p.y, C.TRACER_R + 40, (e) => { if (e.dead) return false; const dx = e.x - p.x, dy = e.y - p.y, rr = C.TRACER_R + e.r; if (dx * dx + dy * dy < rr * rr) { any = true; return true; } return false; }); if (!any) near *= 1 + 0.4 * st.items.tracer; }
    if (st.items.strafe) near *= p.still ? 0.8 : 1.3;   // STRAFE
    if (d.tr.rooted) near *= p.still ? 1.5 : 0.9;       // ROOTED (PLINTH, milestone 5)
    if (st.items.nest && st.posts.some(q => (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y) < C.NEST_R * C.NEST_R)) near *= 1 + 0.4 * st.items.nest;
    for (const w of st.weapons) {
      const W = WEAPONS[w.k], n = W.count[w.tier] + (d.tr.twin && (W.aim === 'near' || W.aim === 'far') ? 1 : 0);   // TWIN BORE: one more bullet
      // each weapon grows with a stat of its own: LANCE with range, BLADES with ship speed (others below)
      const dmg = W.dmg * C.TIER[w.tier] * d.dmg * (w.k === 'lance' ? d.range * d.range : w.k === 'blades' ? d.speed * d.speed * (1 + 0.5 * d.close) : w.k === 'glaive' ? d.pick * d.pick
        : w.k === 'anchor' ? 1 + 3 * Math.min(1, p.still / C.ANCHOR_T) : w.k === 'censer' ? 1 + log2(1 + st.mult / 8) : w.k === 'rampart' || w.k === 'leash' || w.k === 'flare' ? d.range
        : w.k === 'coffer' ? 1 + Math.min(1, st.money / C.COFFER_FULL) : 1);
      if (w.k === 'coffer' && st.money < 1) continue;   // COFFER: an empty purse does not fire
      if (W.aim === 'toll') {
        // TOLL: every count[tier] shards taken, a ring of fire round the ship (the count is shards per ring)
        if (st.sg - (w.at || 0) >= n) { w.at = st.sg; blast(st, p.x, p.y, W.rad * d.blast, dmg, false, 'toll'); ev(st, { type: 'fire', k: w.k }); }
        continue;
      }
      if (W.aim === 'orbit') {
        w.a += W.w * (0.7 + 0.3 * rate) * d.speed * d.speed; if (w.a > 2 * PI) w.a -= 2 * PI;
        for (let i = 0; i < n; i++) {
          const a = w.a + i * 2 * PI / n, bx = p.x + cos(a) * W.orbit, by = p.y + sin(a) * W.orbit;
          forNear(bx, by, bx, by, 56, (e) => {
            if (e.dead || e.bcd > 0) return;
            const dx = e.x - bx, dy = e.y - by, rr = e.r + 10;
            if (dx * dx + dy * dy < rr * rr) { e.bcd = 10; damage(st, e, dmg, bx, by, 'blades'); }
          });
        }
        continue;
      }
      if (w.cd > 0) w.cd -= rate * near;
      if (w.cd > 0) continue;
      if (W.aim === 'patch') {
        // BRAMBLE: a patch of thorns where the ship is; each BRAMBLE keeps count[tier] of them, the oldest replaced
        if (!st.enemies.length) continue;
        st.thorns.push({ x: p.x, y: p.y, r: W.rad * d.blast, dmg, life: C.THORN_LIFE, t: 0 });
        let cap = 0; for (const q of st.weapons) if (q.k === 'bramble') cap += WEAPONS.bramble.count[q.tier] + d.floor;
        while (st.thorns.filter(q => !q.cr).length > cap) st.thorns.splice(st.thorns.findIndex(q => !q.cr), 1);
        w.cd += W.cd; ev(st, { type: 'fire', k: w.k });
        continue;
      }
      if (W.aim === 'fence') {
        // PALISADE (milestone 6): on the move, a wall across the ship's wake, a little behind it, at right angles to its
        // heading; each PALISADE keeps count[tier] walls, the oldest gone (tickFences)
        if (!st.enemies.length || (!p.mx && !p.my)) continue;
        const L = C.FENCE_L * d.blast, cx = p.x - p.fx * 22, cy = p.y - p.fy * 22, nx = -p.fy, ny = p.fx;
        st.fences.push({ x0: cx + nx * L, y0: cy + ny * L, x1: cx - nx * L, y1: cy - ny * L, life: C.FENCE_LIFE, dmg });
        let cap = 0; for (const q of st.weapons) if (q.k === 'palisade') cap += WEAPONS.palisade.count[q.tier] + d.floor;
        while (st.fences.length > cap) st.fences.shift();
        w.cd += W.cd; ev(st, { type: 'fire', k: w.k });
        continue;
      }
      if (W.aim === 'cairn') {
        // CAIRN (milestone 6): a turret (fix 'c') that draws loose shards to itself and holds them; it fires faster for
        // each it holds; the ship takes them by flying within reach of it. Each CAIRN keeps count[tier] cairns; one
        // replaced lets its shards go where they lie (they fade from then)
        if (!st.enemies.length) continue;
        st.posts.push({ x: p.x, y: p.y, cd: 10, dmg, range: W.range * d.range, fix: 'c', sow: C.SOW, id: st.nid++, held: 0 });
        let cap = 0; for (const q of st.weapons) if (q.k === 'cairn') cap += WEAPONS.cairn.count[q.tier] + d.floor;
        while (st.posts.filter(q => q.fix === 'c').length > cap) dropPost(st, st.posts.findIndex(q => q.fix === 'c'));
        w.cd += W.cd; ev(st, { type: 'fire', k: w.k });
        continue;
      }
      if (W.aim === 'post') {
        // a turret stays where the ship was; each POST weapon keeps count[tier] of them, the oldest replaced
        if (!st.enemies.length) continue;
        st.posts.push({ x: p.x, y: p.y, cd: 10, dmg, range: W.range * d.range, fix: false, sow: C.SOW });
        let cap = 0; for (const q of st.weapons) if (q.k === 'post') cap += WEAPONS.post.count[q.tier] + d.floor;   // DEPOT: one more per POST
        while (st.posts.filter(q => !q.fix).length > cap) dropPost(st, st.posts.findIndex(q => !q.fix));
        w.cd += W.cd; ev(st, { type: 'fire', k: w.k });
        continue;
      }
      if (W.aim === 'leash') {
        // LEASH (milestone 4): a stake where the ship is; while the ship stays within reach a line runs from it to the
        // ship and cuts what it crosses (fireLeash). Each LEASH keeps count[tier] stakes, the oldest pulled up
        if (!st.enemies.length) continue;
        st.stakes.push({ x: p.x, y: p.y, life: Math.round(C.STAKE_LIFE * (d.tr.taut ? 0.5 : 1)), dmg, reach: W.range * d.range });
        let cap = 0; for (const q of st.weapons) if (q.k === 'leash') cap += WEAPONS.leash.count[q.tier] + d.floor;
        while (st.stakes.length > cap) st.stakes.shift();
        w.cd += W.cd; ev(st, { type: 'fire', k: w.k });
        continue;
      }
      if (W.aim === 'trail') {
        if (!st.enemies.length) continue;
        const nm = n + d.floor;   // DEPOT: one more per drop
        for (let i = 0; i < nm; i++) { const k = (i - (nm - 1) / 2) * 30; layMine(st, clampX(p.x - p.fy * k, 8), clampY(p.y + p.fx * k, 8), dmg); }
        w.cd += W.cd; ev(st, { type: 'fire', k: w.k });
        continue;
      }
      if (W.aim === 'wall') {
        // RAMPART: from the wall nearest each target, a bolt straight in at it (targets: what is nearest a wall,
        // within range of it); it bursts at the first body
        const reach = W.range * d.range, ts = [];
        for (const e of st.enemies) { if (e.dead || e.dart) continue; const m = Math.min(e.x, C.W - e.x, e.y, C.H - e.y); if (m < reach) ts.push([m, e]); }
        if (!ts.length) continue;
        ts.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id);
        for (let i = 0; i < n && i < ts.length; i++) {
          const e = ts[i][1], m = ts[i][0], wx = m === e.x ? 0 : m === C.W - e.x ? C.W : e.x, wy = m === e.x || m === C.W - e.x ? e.y : m === e.y ? 0 : C.H;
          const dx = e.x - wx, dy = e.y - wy, l = Math.sqrt(dx * dx + dy * dy) || 1, sp = W.sp * d.bspeed, life = Math.ceil((m + 60) / sp);
          st.bullets.push({ x: wx, y: wy, vx: dx / l * sp, vy: dy / l * sp, dmg, life, max: life, close: 0, ft: 0, pierce: 0, bounce: 0, split: 0, last: 0, k: 'rampart', burst: W.rad * d.blast });
        }
        w.cd += W.cd; ev(st, { type: 'fire', k: w.k });
        continue;
      }
      if (W.aim === 'dense') {
        const ts = denseTargets(st, W.range * d.range, n);
        if (!ts.length) continue;
        const fly = Math.round(W.fly * d.fuse);
        for (const t of ts) st.shells.push({ x0: p.x, y0: p.y, x: t.x + t.vx * fly * 0.6, y: t.y + t.vy * fly * 0.6, t: fly, max: fly, dmg, rad: W.rad * d.blast, k: w.k });
        w.cd += W.cd; ev(st, { type: 'fire', k: w.k });
        continue;
      }
      // bullets
      const range = W.range * d.range, sp = W.sp * d.bspeed, life = Math.ceil(range * 1.1 / sp);
      const close = d.close + (W.close || 0), th = d.th.stream;
      const shot = (ux, uy, ox, oy) => st.bullets.push({ x: p.x + ox, y: p.y + oy, vx: ux * sp, vy: uy * sp, dmg: d.tr.demolition ? dmg * 0.7 : dmg, life: W.ret ? life * 3 : life, max: life, close, ft: th >= 1 ? d.fx.through : 0, pierce: (W.pierce || 0) + d.pierce, bounce: W.ret ? 0 : d.bounce, split: W.ret ? 0 : d.split, last: 0, k: w.k, ret: W.ret ? life >> 1 : 0, hit: W.ret ? [] : undefined, jump: W.jump ? W.jump[w.tier] : 0, flare: W.flare ? W.rad * d.blast : 0, net: w.k === 'dragnet' ? 1 : 0 });
      const aimAt = (t) => {
        // lead the target a little
        const dx0 = t.x - p.x, dy0 = t.y - p.y, tt = Math.sqrt(dx0 * dx0 + dy0 * dy0) / sp;
        const dx = dx0 + t.vx * tt * 0.8, dy = dy0 + t.vy * tt * 0.8, l = Math.sqrt(dx * dx + dy * dy) || 1;
        return [dx / l, dy / l];
      };
      // STREAM: CROSSFIRE adds one bullet straight behind the aim; STORM a second target
      if (w.k === 'lance' && !d.heading) {
        const ts = pickTargets(st, 'far', range, n + (th >= 3 ? Math.ceil(n / 2) * d.fx.storm : 0));
        if (!ts.length) continue;
        for (const t of ts) { const u = aimAt(t); shot(u[0], u[1], 0, 0); }
        if (th >= 2) { const u = aimAt(ts[0]); for (let i = 0; i < d.fx.back; i++) { const k = (i - (d.fx.back - 1) / 2) * 9; shot(-u[0], -u[1], u[1] * k, -u[0] * k); } }
      } else {
        const aims = [];
        if (d.heading) { if (!st.enemies.length) continue; aims.push([p.fx, p.fy]); if (th >= 3) for (const t of pickTargets(st, 'near', range, d.fx.storm)) aims.push(aimAt(t)); }
        else { const ts = W.flare ? pickTargets(st, 'ring', life * sp + W.rad * d.blast, th >= 3 ? 1 + d.fx.storm : 1, life * sp) : pickTargets(st, d.target, range, th >= 3 ? 1 + d.fx.storm : 1); if (!ts.length) continue; for (const t of ts) aims.push(aimAt(t)); }   // FLARE (s18): aimed at the body nearest where it will burst, not at the nearest
        for (let j = 0; j < aims.length; j++) {
          const ux = aims[j][0], uy = aims[j][1], m = j ? Math.ceil(n / 2) : n;   // the second target gets half the barrels
          if (w.k === 'scatter') for (let i = 0; i < m; i++) { const a = (i - (m - 1) / 2) * 0.11, c = cos(a), s = sin(a); shot(ux * c - uy * s, ux * s + uy * c, 0, 0); }
          else for (let i = 0; i < m; i++) { const k = (i - (m - 1) / 2) * 9; shot(ux, uy, -uy * k, ux * k); }   // barrels side by side
        }
        if (th >= 2) for (let i = 0; i < d.fx.back; i++) { const k = (i - (d.fx.back - 1) / 2) * 9; shot(-aims[0][0], -aims[0][1], aims[0][1] * k, -aims[0][0] * k); }
      }
      if (w.k === 'coffer') { st.money -= 1; st.stats.coffer = (st.stats.coffer || 0) + 1; }   // COFFER: the volley's coin
      w.cd += W.cd; ev(st, { type: 'fire', k: w.k });
    }
  }
  function bulletFrom(st, x, y, ux, uy, k, dmg, range, src) {
    const W = WEAPONS[k], d = st.d, sp = W.sp * d.bspeed, life = Math.ceil(range * 1.1 / sp);
    st.bullets.push({ x, y, vx: ux * sp, vy: uy * sp, dmg, life, max: life, close: 0, ft: d.th.stream >= 1 ? d.fx.through : 0, pierce: (W.pierce || 0) + d.pierce, bounce: d.bounce, split: d.split, last: 0, k: src || k });
  }
  function layMine(st, x, y, dmg) {
    if (st.items.tripwire) dmg *= 0.75;
    if (st.items.groundwork) dmg *= 0.8;   // GROUNDWORK (milestone 6): its minus   // TRIPWIRE (milestone 3): armed at once, set off from twice as far
    st.mines.push({ x, y, arm: st.items.tripwire ? 0 : Math.round(16 * st.d.fuse), life: 480, dmg, rad: WEAPONS.mine.rad * st.d.blast });
    while (st.mines.length > 40 + 12 * st.d.floor) st.mines.shift();
  }
  // FIELD, CROSSLINK: the beams, each turret to the next one laid, where they stand close enough
  function links(st) {
    const out = [];
    if (st.d && st.d.th.field >= 2) for (let i = 1; i < st.posts.length; i++) { const a = st.posts[i - 1], b = st.posts[i], dx = b.x - a.x, dy = b.y - a.y; if (dx * dx + dy * dy <= C.LINK * C.LINK && dx * dx + dy * dy > 1) out.push([a.x, a.y, b.x, b.y]); }
    return out;
  }
  function fireLinks(st) {
    for (const [x0, y0, x1, y1] of links(st)) {
      const sx = x1 - x0, sy = y1 - y0, sl = sx * sx + sy * sy;
      forNear(x0, y0, x1, y1, 48, (e) => {
        if (e.dead || e.lcd > 0) return false;
        let k = ((e.x - x0) * sx + (e.y - y0) * sy) / sl; k = k < 0 ? 0 : k > 1 ? 1 : k;
        const dx = x0 + sx * k - e.x, dy = y0 + sy * k - e.y, rr = e.r + 5;
        if (dx * dx + dy * dy < rr * rr) { e.lcd = C.LINK_CD; damage(st, e, st.d.fx.link * fodderHp(st.wave) * st.d.dmg, e.x, e.y, 'link'); }
        return false;
      });
    }
  }
  // LEASH: each stake's line to the ship; past its reach the line snaps and the stake is gone (WHIP's SNAP: cutting
  // all along it, once). A body is cut by a line at most once every LEASH_CD ticks (per body, any line).
  function fireLeash(st) {
    if (!st.stakes || !st.stakes.length) return;
    const p = st.p;
    for (const q of st.stakes) {
      q.life--;
      const sx = p.x - q.x, sy = p.y - q.y, sl = sx * sx + sy * sy, len = Math.sqrt(sl);
      if (len > q.reach) {
        if (st.d.tr.snap) {
          q.life = 0; ev(st, { type: 'snap', x: q.x, y: q.y, x2: p.x, y2: p.y });
          cutLine(st, q.x, q.y, sx, sy, sl, q.dmg * C.SNAP_K, true);
          continue;
        }
        // S15-2: a stretched line drags its stake after the ship, staying at full reach (only SNAP snaps)
        const k = (len - q.reach) / len; q.x += sx * k; q.y += sy * k; q.drag = 1;
        const tx = p.x - q.x, ty = p.y - q.y;
        cutLine(st, q.x, q.y, tx, ty, tx * tx + ty * ty, q.dmg * (st.d.tr.taut ? 2 : 1), false);
        continue;
      }
      q.drag = 0;
      if (sl < 1) continue;
      cutLine(st, q.x, q.y, sx, sy, sl, q.dmg * (st.d.tr.taut ? 1 + len / q.reach : 1), false);
    }
    st.stakes = st.stakes.filter(q => q.life > 0);
  }
  function cutLine(st, x0, y0, sx, sy, sl, dmg, all) {
    forNear(x0, y0, x0 + sx, y0 + sy, 48, (e) => {
      if (e.dead || (!all && e.qt > st.t)) return false;
      let k = ((e.x - x0) * sx + (e.y - y0) * sy) / sl; k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + sx * k - e.x, dy = y0 + sy * k - e.y, rr = e.r + 4;
      if (dx * dx + dy * dy < rr * rr) { e.qt = st.t + C.LEASH_CD; damage(st, e, dmg, e.x, e.y, 'leash'); }
      return false;
    });
  }
  // VORTEX: a landed shell draws in what is within its reach for VORTEX_T ticks, then bursts (not the boss or a hive)
  function tickVortex(st) {
    if (!st.vort || !st.vort.length) return;
    for (const v of st.vort) {
      const R = v.rad * C.VORTEX_R;
      forNear(v.x, v.y, v.x, v.y, R + 46, (e) => {
        if (e.dead || e.kind === 'boss' || e.kind === 'hive') return false;
        const dx = v.x - e.x, dy = v.y - e.y, d2 = dx * dx + dy * dy;
        if (d2 < R * R && d2 > 1) { const l = Math.sqrt(d2), k = C.VORTEX_PULL * Math.min(1, l / 30); e.kx += dx / l * k; e.ky += dy / l * k; }
        return false;
      });
      if (--v.t <= 0) blast(st, v.x, v.y, v.rad, v.dmg, false, 'vortex');
    }
    st.vort = st.vort.filter(v => v.t > 0);
  }
  // a turret taken off the field because a newer one replaced it (DETONATE: it goes off)
  function dropPost(st, i) {
    const q = st.posts[i]; st.posts.splice(i, 1); postGone(st, q);
    if (st.d.tr.detonate) blast(st, q.x, q.y, 70 * st.d.blast, 4 * fodderHp(st.wave) * st.d.dmg, false, 'detonate');
  }
  // SALVAGE (milestone 6): a turret replaced or taken apart drops SALVAGE_N shards (one that stood its time out does not)
  function postGone(st, q) {
    if (!st.items.salvage) return;
    const life = Math.round(C.SHARD_LIFE * st.d.life);
    for (let i = 0; i < C.SALVAGE_N; i++) { const a = i * 1.5708 + 0.4; st.shards.push({ x: q.x, y: q.y, vx: cos(a) * 1.4, vy: sin(a) * 1.4, life, max: life, pull: false }); }
    st.stats.dropped += C.SALVAGE_N; st.stats.salvage = (st.stats.salvage || 0) + 1;
  }
  // PALISADE's walls: a body touching one is put back on the side it came from and cut, once every FENCE_CD ticks (per
  // body, any wall); MORTISE marks it for 1 s. Not the boss, a hive or a phalanx's shield; the ship and bullets pass
  function tickFences(st) {
    if (!st.fences.length) return;
    for (const f of st.fences) {
      f.life--;
      const sx = f.x1 - f.x0, sy = f.y1 - f.y0, sl = sx * sx + sy * sy || 1;
      forNear(f.x0, f.y0, f.x1, f.y1, 48, (e) => {
        if (e.dead || e.kind === 'boss' || e.kind === 'hive' || e.kind === 'phalanx') return false;
        let k = ((e.x - f.x0) * sx + (e.y - f.y0) * sy) / sl; k = k < 0 ? 0 : k > 1 ? 1 : k;
        const cx = f.x0 + sx * k, cy = f.y0 + sy * k, dx = e.x - cx, dy = e.y - cy, d2 = dx * dx + dy * dy, rr = e.r + 3;
        if (d2 >= rr * rr) return false;
        // back out along the wall's normal, on the side the body was on (its last position decides when it is on the line)
        let nx = -sy, ny = sx; const nl = Math.sqrt(nx * nx + ny * ny) || 1; nx /= nl; ny /= nl;
        let side = (e.x - e.vx - e.kx - f.x0) * nx + (e.y - e.vy - e.ky - f.y0) * ny; if (side === 0) side = dx * nx + dy * ny || 1;
        const sg = side > 0 ? 1 : -1, d = Math.sqrt(d2);
        if (k > 0 && k < 1) { const off = (e.x - f.x0) * nx + (e.y - f.y0) * ny; e.x += nx * (sg * rr - off); e.y += ny * (sg * rr - off); }
        else if (d > 0) { e.x = cx + dx / d * rr; e.y = cy + dy / d * rr; }
        if (e.kind === 'charger' && e.mode === 2) { e.mode = 3; e.mt = 0; }   // a lunge stops at the wall
        e.pin = st.t + 60;
        if (!(e.fct > st.t)) { e.fct = st.t + C.FENCE_CD; damage(st, e, f.dmg, e.x, e.y, 'palisade'); }
        return false;
      });
    }
    st.fences = st.fences.filter(f => f.life > 0);
  }
  function firePosts(st) {
    const rate = st.d.rate * (st.od ? st.d.odRate : 1) * (st.d.tr.detonate ? 0.9 : 1) * (st.items.tender ? 0.85 : 1);   // DETONATE (PETARD): turrets 10% slower; TENDER 15%
    let gone = false;
    for (const q of st.posts) {
      if (q.ttl && --q.ttl <= 0) { q.gone = true; gone = true; continue; }   // MUSTER's turrets stand their time and go
      // TENDER (milestone 6): every turret creeps after the ship, stopping TEND_NEAR from it
      if (st.items.tender) { const dx = st.p.x - q.x, dy = st.p.y - q.y, l = Math.sqrt(dx * dx + dy * dy); if (l > C.TEND_NEAR) { q.x += dx / l * C.TEND_V; q.y += dy / l * C.TEND_V; } }
      let r = st.items.relay ? rate * ((q.x - st.p.x) * (q.x - st.p.x) + (q.y - st.p.y) * (q.y - st.p.y) < C.RELAY_R * C.RELAY_R ? 1.6 : 0.7) : rate;   // RELAY (milestone 3)
      if (st.d.th.field >= 1 && (q.x - st.p.x) * (q.x - st.p.x) + (q.y - st.p.y) * (q.y - st.p.y) < C.PATROL_R * C.PATROL_R) r *= C.PATROL_X;   // GARRISON's patrol (s26): a ship that keeps moving leads what chases it through its turrets
      if (st.items.groundwork) { q.age = (q.age || 0) + 1; r *= 1 + 0.6 * Math.min(1, q.age / 360); }   // GROUNDWORK (milestone 6)
      if (q.fix === 'c') r *= 1 + Math.min(2, (q.held || 0) / 10);   // CAIRN: faster for every shard it holds, x3 at most
      if (q.cd > 0) q.cd -= r;
      if (q.cd > 0) continue;
      let best = null, bd = (q.range + 20) * (q.range + 20);
      if (st.items.overwatch) {
        // OVERWATCH (milestone 6): of what the turret can reach, what is nearest the ship
        let sd = 1e18;
        for (const e of st.enemies) { if (e.dead) continue; const dx = e.x - q.x, dy = e.y - q.y, d2 = dx * dx + dy * dy; if (d2 >= bd) continue; const px = e.x - st.p.x, py = e.y - st.p.y, s2 = px * px + py * py; if (s2 < sd) { sd = s2; best = e; } }
        if (best) bd = (best.x - q.x) * (best.x - q.x) + (best.y - q.y) * (best.y - q.y);
      } else for (const e of st.enemies) { if (e.dead) continue; const dx = e.x - q.x, dy = e.y - q.y, d2 = dx * dx + dy * dy; if (d2 < bd) { bd = d2; best = e; } }   // (S13-3: a SAPPER too: its shield soaks the shot)
      if (!best) continue;
      st.stats.postShots = (st.stats.postShots || 0) + 1;
      const l = Math.sqrt(bd) || 1; bulletFrom(st, q.x, q.y, (best.x - q.x) / l, (best.y - q.y) / l, 'post', q.dmg * (q.fix !== 'c' && st.d.th.field >= 1 ? 1 + st.d.fx.turret : 1), q.range, q.fix === 'c' ? 'cairn' : undefined);
      q.cd += WEAPONS.post.fire;
    }
    if (gone) st.posts = st.posts.filter(q => !q.gone);
    // PERIMETER (milestone 4): what touches a turret is thrown back and stung (each body once every PERIM_CD ticks);
    // it is the turret's doing, so a SAPPER's shield takes it and the SAPPER is not thrown
    if (st.items.perimeter) for (const q of st.posts) forNear(q.x, q.y, q.x, q.y, 60, (e) => {
      if (e.dead || e.kind === 'boss' || e.kind === 'hive' || e.pt > st.t) return false;
      const dx = e.x - q.x, dy = e.y - q.y, rr = e.r + 12, d2 = dx * dx + dy * dy;
      if (d2 < rr * rr) { e.pt = st.t + C.PERIM_CD; const l = Math.sqrt(d2) || 1; if (e.kind !== 'sapper') { e.kx = dx / l * C.SHOCK_V; e.ky = dy / l * C.SHOCK_V; } ev(st, { type: 'sting', x: e.x, y: e.y }); damage(st, e, fodderHp(st.wave) * st.d.dmg, e.x, e.y, 'post'); }
      return false;
    });
    // FIELD, SOWER: every turret lays a mine at its foot now and then, as strong as the wave's chasers are tough
    if (st.d.th.field >= 3 && st.enemies.length) for (const q of st.posts) if (--q.sow <= 0) { q.sow = st.d.fx.sow; layMine(st, q.x, q.y, 1.5 * fodderHp(st.wave) * st.d.dmg); }
  }
  // DRAGNET and TRAWL: the shards near a point, from a grid built once per tick's bullets (s11: every bolt against
  // every shard was 2 million tests a tick with 1,700 bolts and 1,200 shards in late endless waves, 20 to 40 ms).
  // Which shards a bolt takes does not depend on the order they are visited in, so the results are those of the
  // full scan; shards dropped after the grid was built (kills by earlier bolts) are scanned one by one.
  const SG = 32, SGW = Math.ceil(C.W / SG), SGH = Math.ceil(C.H / SG), sgrid = []; for (let i = 0; i < SGW * SGH; i++) sgrid.push([]);
  let sgOf = null, sgN = 0; const sgOdd = [];
  function forShards(st, x, y, r, fn) {
    const sh = st.shards;
    if (sgOf !== sh) {
      for (const c of sgrid) c.length = 0; sgOdd.length = 0; sgOf = sh; sgN = sh.length;
      for (let i = 0; i < sgN; i++) { const q = sh[i]; if (!(q.x === q.x && q.y === q.y)) { sgOdd.push(q); continue; } sgrid[Math.min(SGH - 1, Math.max(0, Math.floor(q.y / SG))) * SGW + Math.min(SGW - 1, Math.max(0, Math.floor(q.x / SG)))].push(q); }
    }
    const ax = Math.max(0, Math.floor((x - r) / SG)), bx = Math.min(SGW - 1, Math.floor((x + r) / SG)), ay = Math.max(0, Math.floor((y - r) / SG)), by = Math.min(SGH - 1, Math.floor((y + r) / SG));
    for (let cy = ay; cy <= by; cy++) for (let cx = ax; cx <= bx; cx++) { const c = sgrid[cy * SGW + cx]; for (let i = 0; i < c.length; i++) fn(c[i]); }
    for (let i = 0; i < sgOdd.length; i++) fn(sgOdd[i]);
    for (let i = sgN; i < sh.length; i++) fn(sh[i]);
  }
  function moveBullets(st) {
    const add = []; sgOf = null;
    const homing = st.d.homing, trawl = st.d.tr.trawl, lshot = st.items.longshot;
    for (const b of st.bullets) {
      if (homing) {
        // SEEKER: turn a little toward the nearest enemy ahead
        let best = null, bd = 110 * 110;
        forNear(b.x, b.y, b.x, b.y, 110, (e) => { if (e.dead || e.id === b.last) return false; const dx = e.x - b.x, dy = e.y - b.y, d2 = dx * dx + dy * dy; if (d2 < bd && dx * b.vx + dy * b.vy > 0) { bd = d2; best = e; } return false; });
        if (best) {
          const sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy), l = Math.sqrt(bd) || 1, tx = (best.x - b.x) / l, ty = (best.y - b.y) / l;
          let nx = b.vx / sp + tx * 0.22, ny = b.vy / sp + ty * 0.22; const nl = Math.sqrt(nx * nx + ny * ny) || 1;
          b.vx = nx / nl * sp; b.vy = ny / nl * sp;
        }
      }
      // GLAIVE: out for half its range, then back to the ship, cutting again on the way (gone when caught)
      if (b.ret) {
        if (b.ret > 0 && --b.ret === 0) { b.ret = -1; b.last = 0; b.hit = []; }
        if (b.ret < 0) { const dx = st.p.x - b.x, dy = st.p.y - b.y, l = Math.sqrt(dx * dx + dy * dy) || 1, sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy); if (l < sp + 8) { b.life = 0; continue; } b.vx = dx / l * sp; b.vy = dy / l * sp; }
      }
      const x0 = b.x, y0 = b.y; b.x += b.vx; b.y += b.vy; b.life--;
      if (b.x < 0 || b.x > C.W) { if (b.bounce > 0) { b.bounce--; b.vx = -b.vx; b.x = b.x < 0 ? -b.x : 2 * C.W - b.x; b.last = 0; } else b.life = 0; }
      if (b.y < 0 || b.y > C.H) { if (b.bounce > 0) { b.bounce--; b.vy = -b.vy; b.y = b.y < 0 ? -b.y : 2 * C.H - b.y; b.last = 0; } else b.life = 0; }
      if (b.life <= 0) continue;
      // DRAGNET (milestone 5) and TRAWL (TRAWLER): a bolt that passes over a shard sends it to the ship; a DRAGNET bolt
      // hits 25% harder for each, four at most
      if ((b.net || trawl) && st.shards.length) { const rn = b.net ? C.NET_R * st.d.pick : C.NET_R, r2 = rn * rn; forShards(st, b.x, b.y, rn, (q) => { if (!q.pull && (q.x - b.x) * (q.x - b.x) + (q.y - b.y) * (q.y - b.y) < r2) { q.pull = true; q.net = 1; if (b.net && b.net <= C.NET_N) { b.net++; b.dmg *= 1.25; } } }); }
      const sx = b.x - x0, sy = b.y - y0, sl = sx * sx + sy * sy || 1;
      forNear(x0, y0, b.x, b.y, 48, (e) => {
        if (e.dead || e.id === b.last || (b.hit && b.hit.includes(e.id)) || (b.seen && b.seen.includes(e.id))) return false;
        // closest point of this tick's path to the enemy
        let k = ((e.x - x0) * sx + (e.y - y0) * sy) / sl; k = k < 0 ? 0 : k > 1 ? 1 : k;
        const cx = x0 + sx * k, cy = y0 + sy * k, dx = cx - e.x, dy = cy - e.y, rr = e.r + 3;
        if (dx * dx + dy * dy >= rr * rr) return false;
        if (shielded(e)) {
          const ox = x0 - e.x, oy = y0 - e.y, ol = Math.sqrt(ox * ox + oy * oy) || 1;
          if ((ox * e.fx + oy * e.fy) / ol > (e.kind === 'boss' ? BO.arc : BW.arc)) { b.life = 0; ev(st, { type: 'block', x: cx, y: cy }); return true; }
        }
        if (b.burst) { blast(st, cx, cy, b.burst, b.dmg, false, 'rampart'); b.life = 0; return true; }   // RAMPART: it bursts at the first body
        if (b.hit) b.hit.push(e.id);   // GLAIVE: each body once each way
        damage(st, e, (b.close ? b.dmg * (1 + b.close * b.life / b.max) : b.dmg) * (lshot ? 1 + 0.6 * Math.max(0, Math.min(1, 1 - b.life / b.max)) : 1), cx, cy, b.k);   // LONG SHOT (milestone 5)
        if (b.split > 0 && (b.vx || b.vy)) {   // (a bullet at rest split into two NaN bullets: m2, a hound sidestepping them broke the grid)
          const l = Math.sqrt(b.vx * b.vx + b.vy * b.vy), ux = b.vx / l, uy = b.vy / l;
          for (const sg of [-1, 1]) { const c = cos(0.5), s = sin(0.5) * sg; add.push({ x: cx, y: cy, vx: (ux * c - uy * s) * l, vy: (ux * s + uy * c) * l, dmg: b.dmg * 0.6, life: 18, max: 18, close: 0, ft: b.ft, pierce: b.pierce, bounce: b.bounce, split: b.split - 1, last: e.id, k: b.k }); }
          b.split = 0;
        }
        // ARC: the bolt turns to the nearest other body within reach and goes on (so many times)
        if (b.jump > 0) {
          (b.seen || (b.seen = [])).push(e.id); let best = null, bd = C.ARC_R * C.ARC_R; for (const q of st.enemies) { if (q.dead || q.dart || b.seen.includes(q.id)) continue; const qx = q.x - cx, qy = q.y - cy, d2 = qx * qx + qy * qy; if (d2 < bd) { bd = d2; best = q; } }
          if (best) { const l = Math.sqrt(bd) || 1, sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy); b.x = cx; b.y = cy; b.vx = (best.x - cx) / l * sp; b.vy = (best.y - cy) / l * sp; b.jump--; b.last = e.id; b.life = Math.max(b.life, Math.ceil(l / sp) + 4); return true; }
        }
        if (e.dead && b.ft > 0) { b.ft--; b.last = e.id; return false; }   // STREAM, FOLLOW-THROUGH: a kill does not spend the bullet (so many times)
        if (b.pierce > 0) { b.pierce--; b.last = e.id; return false; }
        b.life = 0; return true;
      });
    }
    // FLARE (milestone 5): where its range ends (or a wall stops it) the bolt bursts
    for (const b of st.bullets) if (b.flare && b.life <= 0) { blast(st, clampX(b.x, 2), clampY(b.y, 2), b.flare, b.dmg * WEAPONS.flare.flare, false, 'flare'); b.flare = 0; }
    st.bullets = st.bullets.filter(b => b.life > 0);
    for (const b of add) st.bullets.push(b);
  }
  function turnToward(e, ux, uy, T) {
    if (!ux && !uy) return;   // exactly on the ship: no direction to turn to
    const dot = e.fx * ux + e.fy * uy;
    if (dot > T[0]) { e.fx = ux; e.fy = uy; return; }
    const s = e.fx * uy - e.fy * ux >= 0 ? T[1] : -T[1];
    const nx = e.fx * T[0] - e.fy * s, ny = e.fx * s + e.fy * T[0], l = Math.sqrt(nx * nx + ny * ny);
    e.fx = nx / l; e.fy = ny / l;
  }
  // BORER under the floor: nothing of the ship's reaches it, and it touches nothing. It closes on the ship; near, it marks
  // where the ship is and comes up there a moment later. A ship still standing there is hit; a ship that has moved
  // leaves it up in the open (s9: waves cleared without moving; turrets and guns cannot stop it, only moving can)
  function updateMoles(st) {
    const p = st.p, k = st.d.espeed * (st.od ? 1 + st.d.odHaste : 1), keep = [];
    for (const m of st.moles) {
      if (m.mode === 0) {
        if (m.mt > 0) m.mt--;
        const dx = p.x - m.x, dy = p.y - m.y, l = Math.sqrt(dx * dx + dy * dy) || 1;
        m.x += dx / l * m.sp * k; m.y += dy / l * m.sp * k; m.fx = dx / l; m.fy = dy / l;
        if (m.mt <= 0 && l < BU.lock) { m.mode = 1; m.mt = BU.rise; const ld = st.off.oldBorer ? 0 : BU.lead; m.tx = clampX(p.x + p.mx * ld, 12); m.ty = clampY(p.y + p.my * ld, 12); ev(st, { type: 'mark', x: m.tx, y: m.ty }); }   // (s24) where the ship is heading, half a second on
        keep.push(m); continue;
      }
      const dx = m.tx - m.x, dy = m.ty - m.y, l = Math.sqrt(dx * dx + dy * dy), v = m.sp * k * BU.fast;
      if (l > v) { m.x += dx / l * v; m.y += dy / l * v; } else { m.x = m.tx; m.y = m.ty; }
      if (--m.mt > 0) { keep.push(m); continue; }
      // up: it comes out where the ship was marked
      m.x = m.tx; m.y = m.ty; m.mode = 0; m.mt = BU.up; m.born = 0; m.tx = undefined; m.ty = undefined;
      if (st.off.oldBorer) { ev(st, { type: 'erupt', x: m.x, y: m.y, r: BU.hit }); st.enemies.push(m); const qx = p.x - m.x, qy = p.y - m.y, rr = BU.hit + C.PR; if (qx * qx + qy * qy < rr * rr) { hurt(st, 'borer', m); if (st.over) { st.moles = keep; return; } } continue; }   // (the BORER before s24, for a comparison)
      st.enemies.push(m); ev(st, { type: 'erupt', x: m.x, y: m.y, r: BU.zone });
      (st.burns || (st.burns = [])).push({ x: m.x, y: m.y, life: BU.burn });   // (s24) the ground it came up through burns: a zone to keep out of for two seconds
    }
    st.moles = keep;
    // (s24) a burning zone hurts the ship inside it (the hit's own grace keeps it to one hit)
    if (st.burns && st.burns.length) {
      const rr = BU.zone + C.PR;
      st.burns = st.burns.filter(q => --q.life > 0);
      for (const q of st.burns) { const qx = p.x - q.x, qy = p.y - q.y; if (qx * qx + qy * qy < rr * rr && p.inv <= 0) { hurt(st, 'borer', q); if (st.over) return; } }
    }
  }
  // S11-10: a SAPPER's trap. It flies from the sapper to where the ship is heading, arms, and hurts the ship that
  // touches it once armed; nothing of the ship's removes it, and it outlives the sapper
  function throwTrap(st, e) {
    const p = st.p, tr = st.traps || (st.traps = []);
    e.thrown = (e.thrown || 0) + 1;
    let tx = p.x + p.mx * SA.lead, ty = p.y + p.my * SA.lead;
    tx = clampX(tx, 12); ty = clampY(ty, 12);
    let mine = 0; for (const q of tr) if (q.by === e.id) mine++;
    if (mine >= SA.per) { const j = tr.findIndex(q => q.by === e.id); tr.splice(j, 1); }
    if (tr.filter(q => !q.u).length >= SA.cap) tr.splice(tr.findIndex(q => !q.u), 1);   // (Z5) the cap counts SAPPERs' traps only
    tr.push({ x: e.x, y: e.y, x0: e.x, y0: e.y, tx, ty, fly: SA.fly, arm: SA.arm, life: SA.life, by: e.id });
    ev(st, { type: 'throw', x: e.x, y: e.y, tx, ty });
  }
  // (Z5) an URCHIN's trap: as a SAPPER's (flies, arms, hurts on touch, goes off), marked u; at most UR.cap of them
  function urchinTrap(st, e, tx, ty) {
    const tr = st.traps || (st.traps = []);
    if (tr.filter(q => q.u).length >= UR.cap) tr.splice(tr.findIndex(q => q.u), 1);
    tr.push({ x: e.x, y: e.y, x0: e.x, y0: e.y, tx, ty, fly: SA.fly, arm: SA.arm, life: SA.life, by: e.id, u: 1 });
  }
  function updateTraps(st) {
    const tr = st.traps; if (!tr || !tr.length) return;
    const p = st.p, keep = [];
    for (const q of tr) {
      if (q.fly > 0) { q.fly--; const k = 1 - q.fly / SA.fly; q.x = q.x0 + (q.tx - q.x0) * k; q.y = q.y0 + (q.ty - q.y0) * k; if (!q.fly) ev(st, { type: 'land', x: q.x, y: q.y, u: q.u }); keep.push(q); continue; }
      if (q.arm > 0) { q.arm--; keep.push(q); continue; }
      if (--q.life <= 0) {   // S13-1: its time is up: it goes off, and a ship inside the blast is hurt (once: the trap is gone)
        ev(st, { type: 'pop', x: q.x, y: q.y, r: SA.boom, u: q.u });
        const bx = p.x - q.x, by = p.y - q.y, br = SA.boom + C.PR;
        if (bx * bx + by * by < br * br && p.inv <= 0) { st.stats.trapHits = (st.stats.trapHits || 0) + 1; st.stats.popHits = (st.stats.popHits || 0) + 1; if (q.u) st.stats.utrapHits = (st.stats.utrapHits || 0) + 1; hurt(st, q.u ? 'urchin' : 'trap', q); if (st.over) { st.traps = keep; return; } }
        continue;
      }
      const dx = p.x - q.x, dy = p.y - q.y, rr = SA.r + C.PR;
      if (dx * dx + dy * dy < rr * rr && p.inv <= 0) { ev(st, { type: 'trap', x: q.x, y: q.y, u: q.u }); st.stats.trapHits = (st.stats.trapHits || 0) + 1; if (q.u) st.stats.utrapHits = (st.stats.utrapHits || 0) + 1; hurt(st, q.u ? 'urchin' : 'trap', q); if (st.over) { st.traps = keep; return; } continue; }
      keep.push(q);
    }
    st.traps = keep;
  }
  // S11-4: a LOOM's ring. Centred where the ship was, its gap toward the loom; it closes and hurts what crosses it
  // (Z4, 2026-11-24) would a ring cast round the ship now, its gap toward (gx, gy), open into another ring? The stretch
  // the ship leaves through (the gap's arc, from part way out to just past the ring) is sampled against each ring's
  // disc, widened by its band and the ship: a ship that went out by the gap would have to cross that ring. The LOOM
  // then holds its cast and looks again next tick, as it does while the ship is inside a ring
  const GAP_T = [-1, -0.5, 0, 0.5, 1], GAP_R = [0.35, 0.55, 0.75, 0.95, 1.05];
  function gapBlocked(st, gx, gy) {
    const L = st.loops; if (!L || !L.length) return false;
    const p = st.p;
    for (const t of GAP_T) {
      const c = cos(t * LO.arc), sn = sin(t * LO.arc), dx = gx * c - gy * sn, dy = gx * sn + gy * c;
      for (const k of GAP_R) { const x = p.x + dx * LO.R * k, y = p.y + dy * LO.R * k;
        for (const q of L) { const R = q.R + LO.band + C.PR, ax = x - q.x, ay = y - q.y; if (ax * ax + ay * ay < R * R) return true; } }
    }
    return false;
  }
  function castLoop(st, e, ux, uy) {
    (st.loops || (st.loops = [])).push({ x: st.p.x, y: st.p.y, R: LO.R, t: 0, gx: -ux, gy: -uy, by: e.id });
    e.cast = (e.cast || 0) + 1; e.mt = LO.gap;
    ev(st, { type: 'cast', x: st.p.x, y: st.p.y, r: LO.R, ex: e.x, ey: e.y });
  }
  const LO_COS = cos(LO.arc);
  // is (x, y) inside a ring's gap (seen from its centre)?
  const inGap = (q, x, y) => { const dx = x - q.x, dy = y - q.y, l = Math.sqrt(dx * dx + dy * dy) || 1; return (dx * q.gx + dy * q.gy) / l > LO_COS; };
  function updateLoops(st) {
    const L = st.loops; if (!L || !L.length) return;
    const p = st.p, keep = [];
    for (const q of L) {
      q.t++;
      if (q.t > LO.tele) { q.R -= LO.shrink; if (q.R <= 6) continue; }
      if (q.t > LO.tele && p.inv <= 0) {
        const dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
        if (Math.abs(d - q.R) < LO.band + C.PR && !inGap(q, p.x, p.y)) { st.stats.loopHits = (st.stats.loopHits || 0) + 1; hurt(st, 'loom', { x: q.x + dx / (d || 1) * q.R, y: q.y + dy / (d || 1) * q.R }); if (st.over) { st.loops = keep; return; } continue; }
      }
      keep.push(q);
    }
    st.loops = keep;
  }
  function updateEnemies(st) {
    const p = st.p, es = st.enemies, k = st.d.espeed * (st.od ? 1 + st.d.odHaste : 1), n0 = es.length, snare = st.d.snare;
    for (let i = 0; i < n0; i++) {
      const e = es[i];
      if (e.dead) continue;
      if (e.born > 0) e.born--;
      if (e.ward > 0) e.ward--;
      if (e.bcd > 0) e.bcd--;
      if (e.lcd > 0) e.lcd--;
      if (e.ttl > 0 && --e.ttl === 0) { e.dead = true; ev(st, { type: 'vanish', x: e.x, y: e.y, r: e.r }); continue; }
      const dx = p.x - e.x, dy = p.y - e.y, dist = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / dist, uy = dy / dist, sp = e.sp * k * (snare && onFloor(e.x, e.y) ? 1 - snare : 1) * (st.d.tr.underfoot && dist < 110 + e.r ? 0.75 : 1);   // UNDERFOOT (MIRE, milestone 6)
      let vx = 0, vy = 0;
      if (e.kind === 'chaser' || e.kind === 'splitter' || e.kind === 'urchin') {
        if (e.kind === 'urchin') e.rot = (e.rot || 0) + UR.spin;   // URCHIN: it turns, and its spines with it
        if (e.fly > 0) { e.fly--; vx = e.sx; vy = e.sy; }   // a thrown dart flies out before it turns on you
        else { vx = ux * sp; vy = uy * sp; e.fx = ux; e.fy = uy; }
      } else if (e.kind === 'hound') {
        // S11-9: it runs at the ship, and a bullet about to strike it sends it across the bullet's line (straight shots
        // miss more; blasts, blades, mines and the floor still reach it)
        if (e.dg > 0) e.dg--;
        else if ((st.t + e.id) % 2 === 0) {
          const lk = HO.look * HO.look;
          for (const b of st.bullets) {
            const qx = e.x - b.x, qy = e.y - b.y, q2 = qx * qx + qy * qy;
            if (q2 > lk) continue;
            const bv = b.vx * b.vx + b.vy * b.vy; if (!(bv >= 1e-6)) continue;   // (a bullet at rest, or one whose speed is not a number: m2 found one)
            const along = qx * b.vx + qy * b.vy; if (along <= 0) continue;                 // going away from it
            const cr = qx * b.vy - qy * b.vx, off2 = cr * cr / bv, mr = e.r + HO.miss;      // its distance from the bullet's line
            if (off2 > mr * mr) continue;
            const bl = Math.sqrt(bv), sgn = cr >= 0 ? 1 : -1;                                  // the side of the line it is on
            e.ox = b.vy / bl * sgn; e.oy = -b.vx / bl * sgn; e.dg = HO.dodge; e.dodges = (e.dodges || 0) + 1;
            ev(st, { type: 'dodge', id: e.id, x: e.x, y: e.y });
            break;
          }
        }
        if (e.dg > 0) { vx = (ux * HO.fwd + e.ox * HO.side) * sp; vy = (uy * HO.fwd + e.oy * HO.side) * sp; }
        else { vx = ux * sp; vy = uy * sp; }
        e.fx = ux; e.fy = uy;
      } else if (e.kind === 'charger') {
        e.mt++;
        if (e.mode === 0) { vx = ux * sp; vy = uy * sp; e.fx = ux; e.fy = uy; if (dist < CH.range || e.mt > 240) { e.mode = 1; e.mt = 0; ev(st, { type: 'windup', id: e.id }); } }
        else if (e.mode === 1) { if (e.mt <= CH.lock) { e.fx = ux; e.fy = uy; } if (e.mt >= CH.wind) { e.mode = 2; e.mt = 0; ev(st, { type: 'dash', x: e.x, y: e.y }); } }
        else if (e.mode === 2) { vx = e.fx * CH.dashSp * k; vy = e.fy * CH.dashSp * k; if (e.mt >= CH.dash) { e.mode = 3; e.mt = 0; e.ward = 0; } }
        else { e.ward = 0; if (e.mt >= CH.rest) { e.mode = 0; e.mt = 0; } }   // at rest after its lunge (or after a hit threw it back): its ward is over
      } else if (e.kind === 'launcher') {
        e.fx = ux; e.fy = uy;
        if (dist > LA.far) { vx = ux * sp; vy = uy * sp; } else if (dist < LA.near) { vx = -ux * sp * 0.7; vy = -uy * sp * 0.7; }
        if (--e.mt <= 0 && dist < LA.range) {
          e.mt = LA.cd;
          spawnEnemy(st, 'chaser', e.x + ux * 14, e.y + uy * 14, { small: true, dart: true, sp: LA.dartSp, ttl: LA.ttl });
          ev(st, { type: 'launch', x: e.x, y: e.y }); e.ward = 0;
        }
      } else if (e.kind === 'bulwark') { turnToward(e, ux, uy, TURN_BW); vx = e.fx * sp; vy = e.fy * sp; }
      else if (e.kind === 'leech') {
        if (e.flee) {
          // full: straight for the nearest wall, and gone with the shards
          const l = e.x, r = C.W - e.x, t = e.y, b = C.H - e.y, m = Math.min(l, r, t, b);
          e.fx = m === l ? -1 : m === r ? 1 : 0; e.fy = m === t ? -1 : m === b ? 1 : 0; if (e.fx) e.fy = 0;
          vx = e.fx * sp; vy = e.fy * sp;
          if (m < e.r + 2) { e.dead = true; st.stats.stolen += e.eaten; ev(st, { type: 'escape', x: e.x, y: e.y, n: e.eaten }); continue; }
        } else {
          // S11-11: it steals where the ship is not: the shard far from the ship (and not too far from itself), chosen
          // again now and then; and it keeps away from the ship, slower than a plain hull, so it can be run down
          let best = e.tg && e.tg.life > 0 && !e.tg.pull ? e.tg : null;
          if (!best || --e.mt <= 0) {
            e.mt = LE.retarget; best = null; let bs = -1e18;
            for (const sh of st.shards) { if (sh.pull || sh.life <= 0) continue; const ax = sh.x - p.x, ay = sh.y - p.y, qx = sh.x - e.x, qy = sh.y - e.y, sc = Math.sqrt(ax * ax + ay * ay) - LE.pick * Math.sqrt(qx * qx + qy * qy); if (sc > bs) { bs = sc; best = sh; } }
            e.tg = best;
          }
          let tx = 0, ty = 0, q = 1e9;
          if (best) { const qx = best.x - e.x, qy = best.y - e.y; q = Math.sqrt(qx * qx + qy * qy) || 1; tx = qx / q; ty = qy / q; }
          if (dist < LE.shy) {
            // backing off: away from the ship, still leaning to its shard
            let ax = -ux + tx * 0.5, ay = -uy + ty * 0.5; const al = Math.sqrt(ax * ax + ay * ay) || 1; ax /= al; ay /= al;
            const bsp = Math.min(sp, C.PSPEED * LE.back); vx = ax * bsp; vy = ay * bsp; e.fx = -ux; e.fy = -uy; e.shy = (e.shy || 0) + 1;
          } else if (best) { e.fx = tx; e.fy = ty; vx = tx * sp; vy = ty * sp; }
          else if (dist > 220) { e.fx = ux; e.fy = uy; vx = ux * sp * 0.5; vy = uy * sp * 0.5; }
          if (best && q < e.r + LE.bite) { best.life = 0; e.tg = null; e.eaten++; ev(st, { type: 'eat', x: best.x, y: best.y }); if (e.eaten >= LE.full) { e.flee = true; ev(st, { type: 'full', x: e.x, y: e.y }); } }
        }
      } else if (e.kind === 'dome') {
        // keeps its distance (slower than the ship: it can be caught) and breeds; shut, it cannot be hurt
        e.fx = ux; e.fy = uy;
        if (dist > DO.far) { vx = ux * sp; vy = uy * sp; } else if (dist < DO.near) { vx = -ux * sp * DO.back; vy = -uy * sp * DO.back; }
        // it throws darts (worth nothing, like a launcher's): left alone it is pure pressure; a launcher is shot from afar, a dome has to be gone in on
        if (++e.mt >= DO.brood) { e.mt = 0; for (let j = 0; j < DO.n; j++) { const a = (j - (DO.n - 1) / 2) * 0.5; spawnEnemy(st, 'chaser', e.x + (ux * cos(a) - uy * sin(a)) * (e.r + 8), e.y + (uy * cos(a) + ux * sin(a)) * (e.r + 8), { small: true, dart: true, sp: LA.dartSp, ttl: LA.ttl }); } ev(st, { type: 'launch', x: e.x, y: e.y }); }
      } else if (e.kind === 'borer') {
        // up: it stands where it came up, turning to the ship, open to everything; then under again (s9)
        e.fx = ux; e.fy = uy;
        if (--e.mt <= 0) { e.dead = true; const m = Object.assign({}, e, { dead: false, mode: 0, mt: BU.dig, kx: 0, ky: 0 }); st.moles.push(m); ev(st, { type: 'dig', x: e.x, y: e.y }); continue; }
      } else if (e.kind === 'sapper') {
        // the ship's floor first: the nearest turret or mine, taken apart on contact; with no floor, slowly at the ship,
        // throwing traps where the ship is heading (S11-10)
        e.lay = (e.lay || 0) + 1;
        if (e.sh > 0) { e.sh--; e.fx = ux; e.fy = uy; }   // S13-3: shielding against the floor's fire, it stands where it is
        else if (e.mt > 0) e.mt--;
        else {
          let bx = 0, by = 0, bd = 1e18, arr = null, bi = -1;
          for (let j = 0; j < st.posts.length; j++) { const q = st.posts[j], qx = q.x - e.x, qy = q.y - e.y, d2 = qx * qx + qy * qy; if (d2 < bd) { bd = d2; bx = q.x; by = q.y; arr = st.posts; bi = j; } }
          for (let j = 0; j < st.mines.length; j++) { const q = st.mines[j], qx = q.x - e.x, qy = q.y - e.y, d2 = qx * qx + qy * qy; if (d2 < bd) { bd = d2; bx = q.x; by = q.y; arr = st.mines; bi = j; } }
          if (arr) {
            const q = Math.sqrt(bd) || 1; e.fx = (bx - e.x) / q; e.fy = (by - e.y) / q; vx = e.fx * sp; vy = e.fy * sp; e.tx = bx; e.ty = by;   // (tx, ty: what it is going for, for the page)
            if (q < e.r + SA.reach) { const gq = arr.splice(bi, 1)[0]; if (arr === st.posts) postGone(st, gq); e.mt = SA.work; vx = vy = 0; ev(st, { type: 'sap', x: bx, y: by }); }
          } else {
            e.fx = ux; e.fy = uy; vx = ux * sp * SA.idle; vy = uy * sp * SA.idle; e.tx = undefined;
            if (e.lay >= SA.first && dist < SA.range && (e.thrown || 0) * SA.gap + SA.first <= e.lay) throwTrap(st, e);
          }
        }
      } else if (e.kind === 'phalanx') {
        if (e.dir === undefined) { e.dir = e.x < C.W / 2 ? 1 : -1; e.lane = e.y; }
        vx = e.dir * sp; vy = (e.lane - e.y) * PH.lane; e.fx = e.dir; e.fy = 0; e.kx = e.ky = 0;   // nothing throws it off its line
        if (e.dir > 0 ? e.x >= C.W - e.r - 1 : e.x <= e.r + 1) { if (e.mt++ > 0) { e.dead = true; ev(st, { type: 'vanish', x: e.x, y: e.y, r: e.r }); continue; } }
      } else if (e.kind === 'loom') {
        e.fx = ux; e.fy = uy;
        if (dist > LO.far) { vx = ux * sp; vy = uy * sp; } else if (dist < LO.near) { vx = -ux * sp * 0.8; vy = -uy * sp * 0.8; }
        if (e.mt === 0 && !e.cast) e.mt = LO.first;
        const mine = (st.loops || []).some(q => q.by === e.id);
        // (never while the ship is inside a ring already: two rings on one centre cover each other's gap)
        if (!mine && --e.mt <= 0 && dist < LO.range && (st.loops || []).length < LO.cap && !(st.loops || []).some(q => (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y) < (q.R + 30) * (q.R + 30)) && (st.off.oldLoom || !gapBlocked(st, -ux, -uy))) castLoop(st, e, ux, uy);   // (Z4) nor where its gap would open into another ring
      } else if (e.kind === 'hive') {
        e.mode++;   // age
        if (--e.mt <= 0) {
          e.mt = Math.max(HV.min, HV.gap - Math.floor(e.mode / HV.quicken));
          for (let j = 0; j < HV.brood; j++) { const a = j * 1.5708 + e.mode * 0.01; spawnEnemy(st, 'chaser', clampX(e.x + cos(a) * (e.r + 10), 10), clampY(e.y + sin(a) * (e.r + 10), 10), { born: true }); }
          ev(st, { type: 'brood', x: e.x, y: e.y });
        }
      }
      else if (e.kind === 'boss') {
        e.mt++;
        const rage = e.hp < e.max / 2;
        if (e.mode === 'stalk') {
          turnToward(e, ux, uy, TURN_BO);
          if (dist > 130) { vx = ux * sp; vy = uy * sp; }
          if (e.mt % (rage ? 100 : BO.ring) === 60) {
            // a ring of darts: destructible, so the guns open a gap where the ship stands
            e.ringK++;
            for (let j = 0; j < BO.ringN; j++) {
              const a = (j + (e.ringK % 2) * 0.5) * 2 * PI / BO.ringN, c = cos(a), s = sin(a);
              spawnEnemy(st, 'chaser', clampX(e.x + c * (e.r + 6), 8), clampY(e.y + s * (e.r + 6), 8), { small: true, dart: true, hp: BO.ringHp, sp: LA.dartSp, ttl: 360, sx: c * BO.ringSp, sy: s * BO.ringSp, fly: BO.ringFly });
            }
            ev(st, { type: 'launch', x: e.x, y: e.y, ring: true });
          }
          if (e.mt >= (rage ? 300 : BO.stalk)) { e.mode = 'wind'; e.mt = 0; ev(st, { type: 'windup', id: e.id }); }
        } else if (e.mode === 'wind') {
          if (e.mt <= BO.lock) turnToward(e, ux, uy, TURN_BO2);
          if (e.mt >= BO.wind) { e.mode = 'dash'; e.mt = 0; ev(st, { type: 'dash', x: e.x, y: e.y }); }
        } else if (e.mode === 'dash') {
          vx = e.fx * BO.dashSp; vy = e.fy * BO.dashSp;
          const nx = e.x + vx, ny = e.y + vy, wall = nx < e.r || nx > C.W - e.r || ny < e.r || ny > C.H - e.r;
          if (wall || e.mt >= BO.dash) { e.mode = 'stun'; e.mt = 0; vx = vy = 0; e.ward = 0; ev(st, { type: 'stun', x: e.x, y: e.y, wall }); }
        } else if (e.mt >= BO.stun) { e.mode = 'stalk'; e.mt = 0; }
        if (e.hp / e.max < e.next) {
          e.next -= 0.25;
          for (let j = 0; j < 20; j++) { const a = j * 0.31416; st.warns.push({ x: clampX(e.x + cos(a) * 160, 20), y: clampY(e.y + sin(a) * 160, 20), kind: j % 10 === 0 ? 'launcher' : 'chaser', t: C.WARN_T }); }
          ev(st, { type: 'bossphase' });
        }
      }
      e.vx = vx; e.vy = vy;
      e.x += vx + e.kx; e.y += vy + e.ky; e.kx *= 0.85; e.ky *= 0.85;
      if (e.kx * e.kx + e.ky * e.ky < 0.01) e.kx = e.ky = 0;
      if (e.x < e.r) e.x = e.r; else if (e.x > C.W - e.r) e.x = C.W - e.r;
      if (e.y < e.r) e.y = e.r; else if (e.y > C.H - e.r) e.y = C.H - e.r;
    }
    // bodies keep apart (a lunging charger and the boss push through)
    buildGrid(st);
    const apart = (a, b) => {
      if (b.kind === 'charger' && b.mode === 2) return;
      const dx = b.x - a.x, dy = b.y - a.y, rr = a.kind !== 'chaser' && b.kind !== 'chaser' && !a.small && !b.small && !st.off.sep ? Math.min(C.CELL, (a.r + b.r) * C.SEP_TOUGH) : a.r + b.r;   // (s20) the tough kinds keep the room their drawn shapes take: a pack reads as several
      if (dx > rr || dx < -rr || dy > rr || dy < -rr) return;
      const d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr || d2 === 0) return;
      const d = Math.sqrt(d2), push = (rr - d) * 0.25, px = dx / d * push, py = dy / d * push;
      const fa = a.kind === 'hive' || a.kind === 'phalanx', fb = b.kind === 'hive' || b.kind === 'phalanx';   // a hive is not shoved aside, nor a phalanx's shield (it shoves: milestone 5)
      if (!fa) { a.x -= px; a.y -= py; } if (!fb) { b.x += px; b.y += py; }
    };
    for (let cy = 0; cy < GH; cy++) for (let cx = 0; cx < GW; cx++) {
      const c = grid[cy * GW + cx];
      for (let i = 0; i < c.length; i++) {
        const a = c[i]; if (a.kind === 'charger' && a.mode === 2) continue;
        for (let j = i + 1; j < c.length; j++) apart(a, c[j]);
        if (cx + 1 < GW) { const o = grid[cy * GW + cx + 1]; for (let j = 0; j < o.length; j++) apart(a, o[j]); }
        if (cy + 1 < GH) for (let xx = cx - 1; xx <= cx + 1; xx++) if (xx >= 0 && xx < GW) { const o = grid[(cy + 1) * GW + xx]; for (let j = 0; j < o.length; j++) apart(a, o[j]); }
      }
    }
    for (const e of es) {
      if (e.dead || e.born > 0) continue;
      const dx = p.x - e.x, dy = p.y - e.y, rr = e.r + C.PR - 2;
      if (dx * dx + dy * dy < rr * rr) {
        // EDGE, GUARD: a chaser (or a dart) that touches the ship dies instead, and the guard is spent for a while
        if (st.d.th.edge >= 1 && p.guard <= 0 && p.inv <= 0 && e.kind === 'chaser') { p.guard = st.d.fx.guard; if (!st.off.oldGuard) p.inv = C.GUARD_INV; ev(st, { type: 'guard', x: e.x, y: e.y }); damage(st, e, e.hp, e.x, e.y, 'guard'); continue; }
        if (e.dart) e.dead = true; hurt(st, e.dart ? 'dart' : e.kind, e); if (st.over) return;
      }
    }
  }
  function wave(st, input) {
    const p = st.p, d = st.d;
    // move
    let mx = input.x > 0 ? 1 : input.x < 0 ? -1 : 0, my = input.y > 0 ? 1 : input.y < 0 ? -1 : 0;
    if (mx && my) { mx *= R2; my *= R2; }
    if (mx || my) { p.fx = mx; p.fy = my; }
    const sp = C.PSPEED * d.speed;
    p.mx = mx * sp; p.my = my * sp; p.still = mx || my ? 0 : (p.still || 0) + 1;   // ANCHOR: ticks without moving
    p.x = Math.max(C.PR, Math.min(C.W - C.PR, p.x + p.mx)); p.y = Math.max(C.PR, Math.min(C.H - C.PR, p.y + p.my));
    if (p.inv > 0) p.inv--;
    if (p.guard > 0) p.guard--;
    if (p.surge > 0) p.surge--;

    buildGrid(st); buildFloor(st);
    if (st.sweep === 0) {
      while (st.si < st.spawns.length && st.spawns[st.si].t <= st.wt) { const s = st.spawns[st.si++]; st.warns.push({ x: s.x, y: s.y, kind: s.kind, t: C.WARN_T }); }
      // nothing appears on top of the ship: a spawn ring nearer than C.CLEAR is pushed out to that distance as the
      // ship moves (away from the ship; along the wall where a wall is in the way), so the ring shown is still
      // where the enemy will be (session s4: 14 of 29 hits came from what appeared within 150 of the ship)
      for (const w of st.warns) {
        if (w.kind === 'boss') continue;
        if (w.kind === 'phalanx') { if (!w.side && Math.abs(w.x - p.x) < C.CLEAR) w.x = C.W - w.x; w.side = 1; continue; }   // a column comes in whole, from the wall away from the ship
        let dx = w.x - p.x, dy = w.y - p.y, l = Math.sqrt(dx * dx + dy * dy);
        if (l >= C.CLEAR) continue;
        if (l < 1) { dx = 1; dy = 0; l = 1; }
        let x = p.x + dx / l * C.CLEAR, y = p.y + dy / l * C.CLEAR;
        if (x < 16 || x > C.W - 16) { x = clampX(x, 16); const k = Math.sqrt(C.CLEAR * C.CLEAR - (x - p.x) * (x - p.x)); y = p.y + (dy >= 0 === (p.y + k <= C.H - 16) ? k : -k); }
        if (y < 16 || y > C.H - 16) { y = clampY(y, 16); const k = Math.sqrt(Math.max(0, C.CLEAR * C.CLEAR - (y - p.y) * (y - p.y))); x = clampX(p.x + (dx >= 0 === (p.x + k <= C.W - 16) ? k : -k), 16); }
        w.x = x; w.y = y;
      }
      for (const w of st.warns) if (--w.t <= 0) spawnEnemy(st, w.kind, w.x, w.y);
      st.warns = st.warns.filter(w => w.t > 0);
      const od = d.tr.steady || st.mult >= odNeed(st.wave) * d.odMark;   // STEADY: always on, at a third of the strength
      if (od !== st.od) {
        st.od = od; ev(st, { type: 'od', on: od });
      }
      // HOARD, SURGE: a ring goes out from the ship and takes the chasers in it: once for every SURGE_N shards taken,
      // and in overdrive on a steady beat as well. (Gathering has to pay before overdrive is reached: in session s5 a
      // HOARD build never reached it after wave 3 and none of the family's effects ever ran.)
      if (d.th.hoard >= 1 && (st.sg >= C.SURGE_N || (od && p.surge <= 0))) { if (st.sg >= C.SURGE_N) st.sg -= C.SURGE_N; else p.surge = C.SURGE_CD; ev(st, { type: 'surge', x: p.x, y: p.y }); blast(st, p.x, p.y, d.fx.surge, 1.5 * fodderHp(st.wave), false, 'surge'); }
      st.gild = 0;
      st.stats.waveTicks++; if (od) st.stats.odTicks++;
      // FIELD, GARRISON: a turret of the ship's own, left where the ship is at the wave's start and every 6 seconds
      // after; the newest few (famFx) stand beside whatever POST lays. It is as strong as a POST of the wave's tier.
      if (d.th.field >= 1 && --st.gar <= 0) {
        st.gar = C.GARRISON;
        st.posts.push({ x: p.x, y: p.y, cd: 10, dmg: WEAPONS.post.dmg * C.TIER[Math.min(C.TOP, 1 + (st.wave >> 2))] * d.dmg, range: WEAPONS.post.range * d.range, fix: true, sow: C.SOW });
        while (st.posts.filter(q => q.fix === true).length > d.fx.garrison) dropPost(st, st.posts.findIndex(q => q.fix === true));
        ev(st, { type: 'garrison', x: p.x, y: p.y });
      }
      // BENCHMARK (SURVEYOR): standing still BENCH_T ticks leaves a turret where the ship is, one every BENCH_CD ticks;
      // BENCH_N of them stand (the oldest replaced). As strong as GARRISON's.
      if (d.tr.benchmark) { if (st.bench > 0) st.bench--;
        if (p.still >= C.BENCH_T && st.bench <= 0 && st.enemies.length) {
          st.bench = C.BENCH_CD;
          st.posts.push({ x: p.x, y: p.y, cd: 10, dmg: WEAPONS.post.dmg * C.TIER[Math.min(C.TOP, 1 + (st.wave >> 2))] * d.dmg, range: WEAPONS.post.range * d.range, fix: 2, sow: C.SOW });
          while (st.posts.filter(q => q.fix === 2).length > C.BENCH_N) dropPost(st, st.posts.findIndex(q => q.fix === 2));
          ev(st, { type: 'garrison', x: p.x, y: p.y });
        } }
      // MUSTER (DROVER, milestone 6): on the move, a turret left where the ship is every MUSTER_CD ticks; each stands
      // MUSTER_LIFE ticks. As strong as GARRISON's
      if (d.tr.muster) { if (st.must > 0) st.must--;
        if (!p.still && st.must <= 0 && st.enemies.length) {
          st.must = C.MUSTER_CD;
          st.posts.push({ x: p.x, y: p.y, cd: 10, dmg: WEAPONS.post.dmg * C.TIER[Math.min(C.TOP, 1 + (st.wave >> 2))] * d.dmg, range: WEAPONS.post.range * d.range, fix: 3, ttl: C.MUSTER_LIFE, sow: C.SOW });
          ev(st, { type: 'garrison', x: p.x, y: p.y });
        } }
      fireWeapons(st);
      firePosts(st);
      // BRAMBLE: every so many ticks the thorns cut what stands in them; they wither
      for (const q of st.thorns) { q.life--; if (++q.t % C.THORN_T) continue; forNear(q.x, q.y, q.x, q.y, q.r + 46, (e) => { if (e.dead) return; const dx = e.x - q.x, dy = e.y - q.y, rr = q.r + e.r; if (dx * dx + dy * dy < rr * rr) damage(st, e, q.dmg, e.x, e.y, q.cr ? 'crater' : 'bramble'); }); }
      st.thorns = st.thorns.filter(q => q.life > 0);
      fireLinks(st);
      fireLeash(st);
      tickFences(st);
    }
    moveBullets(st);
    for (const s of st.shells) if (--s.t <= 0) {
      if (st.items.cluster && s.k !== 'vortex') { blast(st, s.x, s.y, s.rad, s.dmg * 0.75, false, 'mortar'); for (let j = 0; j < 3; j++) { const a = j * 2.0944 + (st.t % 5) * 0.4; blast(st, clampX(s.x + cos(a) * s.rad * 0.9, 4), clampY(s.y + sin(a) * s.rad * 0.9, 4), s.rad * 0.5, s.dmg * 0.4, true, 'mortar'); } }   // CLUSTER (milestone 3)
      else if (s.k === 'vortex') { (st.vort || (st.vort = [])).push({ x: s.x, y: s.y, t: C.VORTEX_T, rad: s.rad, dmg: s.dmg }); ev(st, { type: 'vortex', x: s.x, y: s.y, r: s.rad * C.VORTEX_R }); }
      else blast(st, s.x, s.y, s.rad, s.dmg, false, 'mortar');
    }
    tickVortex(st);
    st.shells = st.shells.filter(s => s.t > 0);
    if (st.echo.length) { const due = st.echo.filter(q => --q.t <= 0); st.echo = st.echo.filter(q => q.t > 0); for (const q of due) { floorBlast = !!q.fl; blast(st, q.x, q.y, q.r, q.dmg, false, 'echo'); floorBlast = false; } }
    for (const m of st.mines) {
      m.life--; if (m.arm > 0) { m.arm--; continue; }
      let hit = false;
      forNear(m.x, m.y, m.x, m.y, 56, (e) => { if (e.dead) return false;   // (S13-3: it goes off under a SAPPER too, and is spent on its shield)
 const dx = e.x - m.x, dy = e.y - m.y, rr = e.r + (st.items.tripwire ? 20 : 10); if (dx * dx + dy * dy < rr * rr) { hit = true; return true; } return false; });
      if (hit) { m.life = 0; const cal = st.items.caltrops && (m.x - st.p.x) * (m.x - st.p.x) + (m.y - st.p.y) * (m.y - st.p.y) < 110 * 110 ? 1.5 : 1; blast(st, m.x, m.y, m.rad, m.dmg * cal, false, 'mine');
        if (st.items.scrap) { const life = Math.round(C.SHARD_LIFE * d.life); st.shards.push({ x: m.x, y: m.y, vx: 0, vy: 0, life, max: life, pull: false }); st.stats.dropped++; } }   // SCRAP
    }
    st.mines = st.mines.filter(m => m.life > 0);
    // BLAST: what was killed this tick bursts once
    // SHATTER: the bullets' kills of this tick blast (before the bursts, so a shattered kill can burst too)
    if (st.shq.length) { const q = st.shq; st.shq = []; for (const b of q) blast(st, b.x, b.y, C.SHATTER_R * d.blast * d.small, C.SHATTER_DMG * fodderHp(st.wave) * d.dmg, false, 'shatter'); st.shq = []; }
    st.bursting = true;
    for (let i = 0; i < st.bq.length; i++) blast(st, st.bq[i].x, st.bq[i].y, C.BURST_R * d.blast * d.small, st.bq[i].dmg, true, 'burst');
    st.bursting = false; st.bq = [];
    if (st.over) return;   // the boss fell
    updateEnemies(st);
    st.enemies = st.enemies.filter(e => !e.dead);
    if (st.over) return;
    updateTraps(st);
    if (st.over) return;
    updateLoops(st);
    if (st.over) return;
    updateMoles(st);
    if (st.over) return;
    // shards
    const reach = C.PICK * d.pick, r2 = reach * reach;
    // CAIRN (milestone 6): what each cairn holds is counted afresh every tick
    let cmap = null; for (const q of st.posts) if (q.fix === 'c') { (cmap || (cmap = {}))[q.id] = q; q.held = 0; }
    if (cmap) for (const s of st.shards) if (s.hold && s.life > 0 && cmap[s.hold]) cmap[s.hold].held++;   // counted before any is drawn, so CAIRN_MAX holds
    for (const s of st.shards) {
      if (s.life <= 0) continue;   // eaten this tick
      if (s.hold) {
        const q = cmap && cmap[s.hold];
        if (!q) s.hold = 0;   // its cairn is gone: loose again, fading from here (a cairn replaced, or taken apart)
        else {
          const qx = p.x - q.x, qy = p.y - q.y, rq = reach + 16;
          if (qx * qx + qy * qy < rq * rq) { s.hold = 0; s.pull = true; s.cairn = 1; q.held--; }   // the ship flies by: it takes them
          else { s.x = q.x + s.ox; s.y = q.y + s.oy; continue; }                         // held: it does not fade
        }
      } else if (cmap && !s.pull && !s.v) {
        // a loose shard near a cairn with room is drawn to it
        for (const id in cmap) { const q = cmap[id]; if (q.held >= C.CAIRN_MAX) continue; const qx = q.x - s.x, qy = q.y - s.y, q2 = qx * qx + qy * qy;
          if (q2 < C.CAIRN_R * C.CAIRN_R) { const l = Math.sqrt(q2); if (l < 10) { s.hold = q.id; q.held++; const a = q.held * 2.4, rr = 10 + (q.held % 4) * 4; s.ox = cos(a) * rr; s.oy = sin(a) * rr; s.x = q.x + s.ox; s.y = q.y + s.oy; } else { s.x += qx / l * C.CAIRN_V; s.y += qy / l * C.CAIRN_V; } break; } }
        if (s.hold) continue;
      }
      const dx = p.x - s.x, dy = p.y - s.y, d2 = dx * dx + dy * dy;
      if (s.pull || d2 < r2) {
        s.pull = true;
        const l = Math.sqrt(d2);
        if (l < C.PULL + 4) {
          const v = s.v || (st.od && st.items.greed ? 2 : 1), age = s.max - s.life; s.life = 0; /* GREED: a shard in overdrive pays twice */ st.money += v; st.stats.earned += v; if (s.v) st.stats.cacheGot += v; else { st.stats.got++; if (((d.tr.coinfire || st.items.quick) && (st.stats.got - st.got0) % 10 === 0) || (st.items.tally && (st.stats.got - st.got0) % 4 === 0)) derive(st); } st.mult += (st.od && d.prism ? 2 : 1) + (d.tr.magpie ? 1 : 0) + (s.net && d.tr.catch ? C.CATCH_ADD : 0) + (s.cairn && d.tr.vault ? C.VAULT_ADD : 0) + (st.items.hands && !s.cairn && age < 60 ? 2 : 0); if (s.cairn) st.stats.cairnGot = (st.stats.cairnGot || 0) + 1; if (st.mult > st.best) st.best = st.mult;   // CATCH (SEINE, milestone 5); VAULT, QUICK HANDS (milestone 6). (The best multiplier went untracked from milestone 5 to 6: a comment had swallowed it)
          ev(st, { type: 'shard', cache: !!s.v });
          if (!s.v && d.tr.norepair && st.stats.got % 50 === 0 && p.hp < d.maxhp && (st.mendW || 0) < C.MEND_WAVE) { st.mendW = (st.mendW || 0) + 1; p.hp++; hullMoved(st); ev(st, { type: 'mend', x: p.x, y: p.y }); }   // NO DOCK: gathering mends
          st.sg++;
          // HOARD, GILDED: every third shard taken (in overdrive every one) fires a bolt at the nearest enemy, strong enough for a chaser
          if (!s.v && d.th.hoard >= 2 && (st.od || st.stats.got % C.GILD_N === 0) && st.gild < C.GILD_MAX) { const ts = pickTargets(st, 'near', 320, 1); if (ts.length) { st.gild++; const gx = ts[0].x - p.x, gy = ts[0].y - p.y, gl = Math.sqrt(gx * gx + gy * gy) || 1; bulletFrom(st, p.x, p.y, gx / gl, gy / gl, 'pulse', fodderHp(st.wave) * d.fx.gild, 320, 'gild'); } }
        } else { s.x += dx / l * C.PULL; s.y += dy / l * C.PULL; }
      } else {
        s.x += s.vx; s.y += s.vy; s.vx *= 0.9; s.vy *= 0.9;
        if (s.x < 6) s.x = 6; else if (s.x > C.W - 6) s.x = C.W - 6;
        if (s.y < 6) s.y = 6; else if (s.y > C.H - 6) s.y = C.H - 6;
        if (d.tr.frozen) continue;                                     // FROZEN: shards do not age at all (the bell takes them)
        if (--s.life <= 0) { st.stats.faded++; ev(st, { type: 'fade', x: s.x, y: s.y }); if (st.items.spill && spill.length < C.SPILL_N) spill.push(s); }   // SPILLWAY (milestone 4)
      }
    }
    st.shards = st.shards.filter(s => s.life > 0);
    // SPILLWAY: the shards that faded this tick go off as small blasts (SPILL_N a tick at most; a small blast sets off nothing)
    for (const s of spill) blast(st, s.x, s.y, 36 * d.blast * d.small, 1.2 * fodderHp(st.wave) * d.dmg, true, 'spill');
    spill.length = 0;
    st.mult -= (C.MULT_BASE + C.MULT_RATE * st.mult) * st.d.decay * (st.d.prism && !st.od ? 1.3 : 1) * (st.items.greed && !st.od ? 1.2 : 1) / 60; if (st.mult < 1) st.mult = 1;

    if (st.sweep > 0) { if (--st.sweep === 0) endWave(st); return; }
    st.wt++;
    if (!st.boss && st.wt >= st.wlen) {
      // the bell: whatever is still standing is blown away, and leaves nothing
      for (const e of st.enemies) ev(st, { type: 'vanish', x: e.x, y: e.y, r: e.r, kind: e.dart ? 'dart' : e.kind, bell: true });
      for (const m of st.moles) ev(st, { type: 'vanish', x: m.x, y: m.y, r: m.r, kind: 'borer', bell: true });
      st.left = st.enemies.length + st.moles.length;
      for (const q of st.traps || []) ev(st, { type: 'vanish', x: q.x, y: q.y, r: SA.r, kind: 'trap', bell: true });
      st.enemies = []; st.moles = []; st.burns = []; st.warns = []; st.traps = []; st.loops = []; st.sweep = Math.round(C.SWEEP_T * d.grace);
      if (d.tr.frozen || lvHas(st, 'bell')) { for (const s of st.shards) { st.stats.faded++; ev(st, { type: 'fade', x: s.x, y: s.y }); } st.shards = []; }   // FROZEN: the bell takes every shard
      // FREELANCE: no bounty; each turret still standing pays as the bell goes (the wave's turrets are cleared after the sweep)
      if (d.tr.nobounty && st.posts.length) { const pay = Math.round(Math.min(C.FREELANCE_MAX, st.posts.length) * (C.BOUNTY + C.BOUNTY_STEP * st.wave) * C.FREELANCE_PAY);   /* (s20: at most FREELANCE_MAX turrets pay: GARRISON's larger count made it run away) */ /* (m2: 10 + 2 a wave each, then half a bounty, left LEDGER dead by wave 5 to 10) */ st.money += pay; st.stats.earned += pay; }
      // BELL CACHE (backlog B2, the person's choice 2026-11-16): the bounty is not paid; it is laid across the field as
      // large shards, and the empty field stays open long enough to go for them. A ship that does not gather gets none
      // of it (it was most of the early income: without it every policy died by wave 4 to 10)
      const bounty = Math.round((C.BOUNTY + C.BOUNTY_STEP * st.wave) * d.bounty);
      let cache = 0;
      if (bounty > 0) {
        cache = Math.ceil(bounty / C.CACHE_V);
        // in a few piles, so that going to one is worth it: a pile is inside the pickup reach of a ship that reaches it
        const piles = []; for (let k = 0; k < C.CACHE_PILES; k++) piles.push([80 + rnd(st) * (C.W - 160), 80 + rnd(st) * (C.H - 160)]);
        for (let i = 0; i < cache; i++) { const [px, py] = piles[i % C.CACHE_PILES], a = rnd(st) * 2 * PI, r = 6 + rnd(st) * 22; st.shards.push({ x: px + cos(a) * r, y: py + sin(a) * r, vx: 0, vy: 0, life: C.CACHE_T, max: C.CACHE_T, pull: false, v: Math.floor(bounty / cache) + (i < bounty % cache ? 1 : 0) }); }
        st.sweep = Math.max(st.sweep, C.CACHE_T); st.stats.cached += bounty;
      }
      ev(st, { type: 'sweep', n: st.wave, kills: st.wk, secs: st.wlen / 60, left: st.left, bounty, cache });
    }
  }

  // C7: after the boss falls the run is over and counted as a clear; the person may go on (input.on) into endless waves.
  // The coins cashed as score at the clear are taken back (they are cashed again when the ship is lost)
  function goOn(st) {
    st.over = false; st.endless = true; st.score -= st.stats.coinPts || 0; st.stats.coinPts = 0;
    ev(st, { type: 'onward' }); endWave(st);
  }
  function step(st, input) {
    st.events = [];
    input = input || {};
    if (input.start && st.t === 0) begin(st, input.start);   // T1: the page's start condition, on the first step only
    if (st.over && st.phase === 'clear' && !st.endless && input.on) { st.t++; goOn(st); return; }
    if (st.over) return;
    st.t++;
    if (st.phase === 'wave') wave(st, input); else menu(st, input);
  }

  function clone(st) { return JSON.parse(JSON.stringify(st)); }
  function hash(st) {
    let h = 2166136261 | 0;
    const f = (v) => { h = Math.imul(h ^ (Math.round(v * 4096) | 0), 16777619); };
    f(st.t); f(st.rs); f(st.ws); f(st.wave); f(st.wt); f(st.money); f(st.score); f(st.mult); f(st.repairs); f(st.stats.bought);
    f(st.p.x); f(st.p.y); f(st.p.hp); f(st.p.inv); f(st.level || 0); f(startKey(st.start));   /* (the arena's place, removed 2026-11-21, now the start condition: T1) */ f(st.cur.r); f(st.cur.c); f(st.phase.length); f(st.ship);
    for (const e of st.enemies) { f(e.id); f(e.x); f(e.y); f(e.hp); f(e.ward || 0); }
    for (const q of st.traps || []) { f(q.x); f(q.y); f(q.life); }
    for (const q of st.loops || []) { f(q.x); f(q.y); f(q.R); }
    for (const m of st.moles || []) { f(m.id); f(m.x); f(m.y); f(m.mode); f(m.mt); }
    for (const q of st.burns || []) { f(q.x); f(q.y); f(q.life); }   /* (s24) */
    for (const b of st.bullets) { f(b.x); f(b.y); }
    for (const s of st.shards) { f(s.x); f(s.y); f(s.life); }
    for (const w of st.weapons) { f(w.k.length); f(w.tier); f(w.cd); }
    for (const k of IKEYS) f(st.items[k] || 0);
    if (st.shop) for (const o of st.shop.offers) { f(o.price); f(o.kind.length + o.id.length + o.tier); f(o.locked ? 2 : 0); }
    f(st.mines.length); f((st.thorns || []).length); f(st.shells.length); f(st.warns.length); f(st.echo.length); f(st.deep); f(st.main ? st.main.length + FKEYS.indexOf(st.main) : 0); f(st.held ? 1 : 0); f(st.p.guard); f(st.gar); f(st.sg); for (const q of st.posts) { f(q.x); f(q.cd); } for (const q of st.fences || []) { f(q.x0); f(q.y0); f(q.life); }    return (h >>> 0).toString(16);
  }

  C.LV_SAY = ['THE CAMPAIGN AS IT WAS FIRST MADE'].concat(C.LV_ORDER.map(id => C.LV_TEXT[id]));   // N1: what each level adds, in its order
  const api = { MOD, modOf, layoutOf, modFx, UR, PH, gapBlocked, layMine, log2, damage, blast, domeOpen, DO, SA, HO, FLOOR, LO, inGap, BU, WARD, SPLIT, C, SHIPS, WEAPONS, WKEYS, ITEMS, IKEYS, ENEMIES, paceOf, WAVE_DEFS, WAVE_DEFS0, DEBUT, FIRST, FIRST0, SPOT, CH, LA, LE, HV, BW, BO, create, startOf, shipOpen, lvTop, step, clone, hash, sin, cos, odNeed, rerollCost, repairCost, itemPrice, weaponPrice, deepCost, deepStep, deepWhat, deepPast, weaponFit, itemOk, shielded, shopCols, derive, startWave, openShop, spawnEnemy, endHit, hurt, FAMS, FKEYS, STATS, TRAITS, TKEYS, shipCard, famCount, famLevel, famFx, links, fodderHp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SWATH = api;
})(typeof self !== 'undefined' ? self : this);

# Revision history

## Intent

A move-only arena shooter in which the recurring decision is whether to go into the swarm for shards that fade.
Still at the slice stage: changes below are structural, asked for by the person after the first build.

## 01-first-playable (build `first-playable`)

Built from the brief. Tuning before hand-over, all on simulated players:

- First version: full-knowledge player cleared every run almost unhit while collecting half the shards. Cause:
  enemy health did not outgrow an unimproved build. Raised density, a quadratic health ramp and price inflation.
- Shop showed the same item three times; items past their cap could be offered. Fixed; PATCH likelier at low hull.
- A level restores 1 hull (healing was otherwise a 1-in-17 shop roll).
- ANVIL given two starting guns after clearing 2 of 12.

No play session. The person's comment on reading the report: the skeleton is good; wanted the feel of destroying
overwhelming numbers at speed, power inflation felt wave by wave, and asked whether enemies should stop shooting.

## 02-swarm (build `swarm`)

Asked for: mass, inflation and no enemy bullets, in one build.

**Finding behind it** (from the first build's numbers): enemy health grew x10 over a run while a weapon tier gave
x3.1, so time-to-kill stayed flat. Neither mass nor inflation could be felt.

Changed:

- Difficulty moved from health to count. Chasers per wave 70 -> ~3,400 (table x quadratic growth), spawned as
  lines, rings, walls and clumps. Chaser health ramps gently; the four tough kinds ramp steeply.
- Guns fire faster with lighter shots (PULSE every 8 ticks instead of 22). Ship, chasers and shard pull are about
  20% faster; shards last 3.5 s instead of 5.
- A tier adds projectiles (barrels, pellets, bolts, blades, shells, mines) and x1.25 / x1.6 damage each.
- Bullet items no longer cost damage; caps raised; new item VOLATILE (kills burst and chain).
- Level: +3% fire rate immediately; picks enlarged (damage +10%, fire rate +8%, hull +3, reach +20%).
- Overdrive: multiplier above a per-wave mark gives +30% fire rate.
- End-of-wave banner reports kills and kills per second.
- Enemy bullets removed. The gunner became the launcher (throws darts: homing bodies, no shards, no score, 5 s
  life). The boss throws rings of darts. Darts give nothing so a launcher cannot be kept alive as a farm.
- Collision and separation moved to a grid (was every pair); results are otherwise the same rules.
- Presentation that follows from the above: chasers drawn as batched paths, kill pitch climbs with the streak,
  background brightens with the kill rate, small shake on eight or more kills in a tick.

Evidence (16 seeds, `reports/ladder.json`; per-wave from `tests/waves.cjs`):

| | first-playable | swarm |
|---|---|---|
| kills/s, full-knowledge player, wave 1 -> 19 | about 1 -> 6 | 2.8 -> 80 |
| purchases per shop, early / late | 1 / 1-2 | 1 / 5 |
| human-limited, cautious / shard-seeking, clears | 0% / 25% | 31% / 56% |
| full-knowledge, shard-seeking, clears | 69% | 94% |

Tried and not adopted:

- Linear swarm growth (x1.1 and x1.18 per wave): early waves became the wall (human-limited died in waves 3-5)
  while late waves stayed empty. Replaced by a low linear plus quadratic term and a lighter table for waves 1-6.
- Flat chaser health: by wave 9 nothing reached the ship. A gentle quadratic ramp was added; it did not restore
  late pressure either (see below).
- Overdrive mark linear in the wave: on 100% of the time from wave 7. Made quadratic.

Left open, measured and not solved:

- The full-knowledge player is not pressed after about wave 9 (0 to 0.8 hits per wave, field emptied every bell).
- Shards are abundant late: a full-knowledge player taking only free shards clears as often as one that goes for
  them (94% each). The first build separated them (31% against 69%). Mass and inflation were bought partly with
  the core decision's late-game weight.
- ANVIL trails the other ships (56%).

Never measured: frame rate on real hardware with 400+ shapes; each item's worth; whether a person reads a late
wave; anything about how this build feels to play.

Held for finishing: presentation passes (visuals, feel, sound), per-item balance, late-wave pressure.

## 03-crescendo (build `crescendo`)

Asked for: each wave should end at its heaviest, with many enemies still on the field; the person then plays with `?review=1`.

Changed: packs arrive at sqrt(share) of the wave (thin first, thick last), the first pack of each group at tick 0;
an extra finale of chasers (12% of the wave's own, +3.5% per wave, at least 5 per pack) in five walls and rings over
the last quarter, the last one landing 20 ticks before the bell; the bell blows away what is left (no shards, no
score) with the largest effect in the game; the banner adds the number swept away. Waves 1-10 thinned (x0.7 rising
to x1), early prices cut (weapon I 35, items x0.6), overdrive mark lowered.

Evidence (tests/balance.cjs, 12 seeds, before the last two small fixes): human-limited cautious 1/12 clears,
shard-seeking 6/12, full-knowledge shard-seeking 10/12; enemies left at the bell for the full-knowledge player
3-46 in waves 1-9, 33-238 in waves 11-19 (was 0).

Final figures for the build as snapshotted (16 seeds, `reports/ladder.json`): human-limited cautious 25%,
shard-seeking 56%; full-knowledge taking only free shards 75%, shard-seeking 94%; ANVIL 75%, NEEDLE 100%.
Enemies left at the bell for the full-knowledge player: about 15 in waves 1-5, 56 in wave 9, 100 in wave 13,
260 in wave 19. Kills per second 2.2 -> 133.

Side effect worth keeping: the two full-knowledge players separate again (75% against 94%; 02-swarm had 94% for
both), so going for shards pays at the top as well.

Left open: under one hit per wave for the full-knowledge player from wave 9; shards abundant late; snowball.
Difficulty is uncalibrated: no play session yet.

## 04-steady (build `steady`)

**Play comment on 03-crescendo** (the person, in chat; no review zip yet): after the first pack appears there is a
long time in which no enemy appears.

Cause, confirmed by measurement: 03 placed packs at sqrt(share) of the wave to thicken the end, with the first pack
pinned to tick 0. With three or four packs that put the second one past the middle. Longest gap between spawns:
14.0 s in wave 1, 14.2 s in wave 2, 4.2 to 10.0 s in waves 3-19.

Changed: chaser packs are evenly spaced, at least 8 per wave and twice as many as before, and the build-up comes
from pack size instead of timing (each pack larger than the last, half to one and a half of the mean). The finale
is unchanged. Longest gap between spawns is now 3.6 s (wave 1), 1.8 to 3.2 s elsewhere; a rules test fails above
4 s. In simulated play the longest stretch with no enemy on the field is 2.8 s (wave 1) and 1.5 to 2.4 s after.

Smaller packs were much easier (human-limited shard-seeking 11/12, then 12/12 clears), so the compensations made in
03 for concentrated packs were undone: early thinning removed, prices and overdrive mark back to 02's, and the
linear swarm growth raised from 0.08 to 0.14 per wave.

Evidence (16 seeds, `reports/ladder.json`): human-limited cautious 13%, shard-seeking 75%; full-knowledge 94%
whether it goes for shards or not; ANVIL 75%, NEEDLE 100%. Left at the bell (full-knowledge): about 30 in waves
1-7, 90 in wave 11, 160 in wave 15, 370 in wave 19. Kills per second 2.7 -> 154.

Lost again: 03 had separated the two full-knowledge players (75% against 94%); with small steady packs they are
level. Not adopted to fix it: larger packs (that is what made the gaps).

Left open: full-knowledge player takes about one hit per wave or fewer throughout; shards abundant late; snowball.
Difficulty is uncalibrated: one chat comment, no recorded session.

## Session s1 (build 04-steady) and 05-bounded (build `bounded`)

**Session s1**: `tmp/playtests/gleaner/s1/gleaner-04-steady-20261114-0532.zip`, 1 run, seed 220247, 68,709 ticks
(19:05), replayed on snapshot 04-steady with all 1,146 hashes matching. NEEDLE; cleared; score 1,646,306,185;
38 hits; 48,099 of 54,892 shards (88%); level 65; best multiplier x11,240; ended with PULSE III + MINE III,
BOWSPRIT from wave 2, VOLATILE from wave 3 (two copies by wave 7), hull 32/32 at the boss.

**The person's comment**: with an ability that spreads an attack to nearby enemies, destroying one spot of a
formation destroys all of it; the game does not hold.

Findings:

1. **VOLATILE chained without limit.** Cause: a burst that killed queued another burst, burst damage scaled with
   the damage stat (always more than a chaser's health), and formation spacing (20) was inside the burst radius.
   One kill ran through any formation. Evidence: the comment; the rule as written; the old test asserted exactly
   this ("chains through a packed line").
2. **Pickup reach stacked until nothing had to be gone for** (found in the replay, not in the comment). The run
   took the reach pick 12 times and shard life 7 times, with two MAGNETs: reach x4.7, about 280 px. Evidence: on
   the same seed and build the simulated players collect 22-27% however shard-hungry they are made (three
   attempts: greed 60, greed 60 with a smaller margin, greed 200); given reach-first picks they collect 89-90%
   and reach level 71, against the person's 88% and level 65. The loop is reach -> shards -> levels -> reach.
   The simulated shopper ranked reach last, so no ladder had shown it.

Where the person sits (one run, weak evidence): input changes 3.8/s and median hold 0.13 s, the same as the
human-limited policy (3.7/s, 0.15 s); hits 38 against 45 (human-limited with reach picks) and 27 (full-knowledge
with reach picks). Between the two on dodging. No rung was fitted: what separated the person from the policies was
the choice of picks, and that choice no longer exists in 05.

Changed in 05-bounded:

- VOLATILE: only a weapon's kill bursts, once; neighbours take half the victim's health; a second copy widens the
  burst. No chain.
- Level picks REACH and SHARD LIFE removed (replaced by GUN RANGE +10% and MULTIPLIER DECAY -10%). Pickup reach and
  shard life are capped at twice the ship's own; MAGNET and AMBER stack twice instead of four times.
- Levels cost more (step 22 -> 30), since level count had been set against players who collected a quarter.

Evidence (16 seeds, `reports/ladder.json`): human-limited cautious 13%, shard-seeking 31%; full-knowledge 94%
taking free shards only, 100% going for them; ANVIL 88%, NEEDLE 88%.

Not done, and why: no difficulty change on the strength of this run. It was cleared comfortably, but on rules
that are gone; the next session decides.

Held for finishing: per-item balance (BOWSPRIT was the person's first purchase and is never bought by the
simulated shopper); a simulated shopper that explores builds; late-wave pressure.

## 06-ledger (build `ledger`)

**Play comment on 05-bounded** (the person, in chat; no zip for that build): still not enough tension, and money
piles up in the second half. After proposals they asked for: levels removed with all growth through the shop,
inflation kept; a standing repair with a rising price; a hit halving the multiplier; shards shifted toward the
tough enemies; prices rising with every purchase.

Causes as read from 05's figures: a level repaired 1 hull (30 or more free repairs a run) and gave free power with
no minus; income grew with the square of the wave while prices grew linearly and item caps ended buying by wave 18.

Changed:

- Levels, experience and the level-up menu are gone. Shards are multiplier and money (the brief's third role,
  experience, is dropped at the person's request).
- Shop: a bought slot refills at once; every purchase raises all prices 3%; each copy of an item raises its own
  price 35%; OVERCLOCK, CALIBER, PLATING uncapped; new CALIBER, HOT SHOT, LONG BARREL, REACTOR; PATCH replaced by a
  standing REPAIR (+4 hull, +20% dearer each time); weapon tiers IV and V by merging.
- A hit halves the multiplier.
- Chaser drop chance falls 3.5% per wave (floor 30%); tough kinds drop 25% more per wave.
- Bounty at each bell (25 + 10 per wave), added during tuning: without free repair or levels, one poor wave left
  the human-limited player with no purchase and it died by wave 5 every time.
- OVERCLOCK and VOLATILE cost 1 hull instead of 2 (hull no longer grows by itself); tough-kind health ramp
  lowered (quadratic term 0.1 -> 0.06) and swarm growth reshaped (linear 0.14 -> 0.07, quadratic 0.012 -> 0.016)
  after waves 9-13 became a wall for every policy; NEEDLE hull 6 -> 8, ANVIL 14 -> 18.

Evidence (16 seeds, `reports/ladder.json`): human-limited 13% / 38% (cautious / shard-seeking); full-knowledge
38% / 50%; NEEDLE 19%, ANVIL 0%. Full-knowledge player per wave: hits under 1 through wave 9, 3 to 4 after;
purchases 1 to 3 per shop with 15 to 250 coins left; overdrive on 20 to 45% of the time (was 100% late);
kills per second 2.6 -> 148 (05: about 3 -> 119).

Probes for runaway builds (8 seeds each, full-knowledge shard-seeking player buying one item at every chance):
OVERCLOCK 3/8 clears, CALIBER 3/8, PLATING 4/8, HOT SHOT 4/8, PIERCER 4/8, BAIT 4/8, THRUSTER 0/8, against 4/8
for the plain shopper. None runs away; each got only 0 to 6 copies, so the test is weak.

Tried and not adopted: repair at +3 hull for 18 with +50% per purchase (human-limited died in wave 4-5); no bounty
(same); tough-kind quadratic ramp 0.1 (full-knowledge 2/8).

Left open: NEEDLE and ANVIL far behind VECTOR for the simulated player; a pure dodger reaches wave 10 on bounties;
the hit -> multiplier -> overdrive spiral; snowball. Difficulty is uncalibrated: no session on this build.

## Session s2 (build 06-ledger)

`tmp/playtests/gleaner/s2/gleaner-06-ledger-20261114-0708.zip`: 1 run, seed 453907, 39,596 ticks (11:00), replayed
on snapshot 06-ledger with all 660 hashes matching. ANVIL; died in wave 12 to a chaser; score 6,867,870; 18 hits;
2,659 of 5,625 shards (47%; 80 to 95% in waves 1-2, 25 to 40% in waves 10-12); 17 purchases, 0 repairs, 0 rerolls;
744 coins unspent at death.

**The person's comment**: tension is better. Asked whether to go on to more ship parameters, weapons, items and
enemy kinds.

Findings (read from the replay; none is from the comment):

1. **REPAIR was never bought.** The run entered wave 11 with hull 7/16 and 367 coins, wave 12 with hull 2/16 and
   484 coins (repair cost at most a few dozen), and died there. Either the button was not seen or its use was not
   understood; which is not known. Evidence: `repairs 0`, purse and hull at each wave start (probe).
2. Hits were 0 to 2 per wave through wave 9, then 5, 5, 2 in waves 10 to 12: the same place the simulated players
   start taking 3 to 4. Overdrive was on 0 to 35% of the time and 0% from wave 10.
3. Coins were left over in most shops from wave 6 (105 to 484 at wave start) with 1 to 3 purchases per shop and
   no reroll. The refill of a bought slot may not have been noticed either; not known.

Where the person sits (one run): reached wave 12 on ANVIL, where the full-knowledge policy on ANVIL reaches 12.6
on average and clears 0 of 16. Early shard share above every policy (the policies collect about 75% in waves 1-2).
No rung fitted: the run is bracketed closely enough by that policy for the question at hand, and one run is thin.

Done with it: nothing changed in the rules. Held: making REPAIR and the purse impossible to miss in the shop
(a presentation finding, for finishing); ANVIL's weakness, now seen in play as well as in the ladder.

## Finishing begins: 07-roster (build `roster`)

The person, after s2: tension is better; REPAIR was skipped on purpose (to get to the next run sooner), so it is
not a finding; go on through the fixes and the content, checking each step in simulation, and hand over one build
with all of it. Finding 1 of s2 is withdrawn accordingly. The shop changes below were still made (purse, hull,
NEW mark, REPAIR turning red at half hull): cheap, and finding 3 (coins left over, no reroll) stands unexplained.

Loop entry (`refining-game-prototypes`): intent and run structure as in the README; evidence = rules tests,
ladder, `tests/element.cjs` (new: the same policies and seeds with one element on, off or forced).

### Structure

- **ANVIL could not clear** (0/16 full-knowledge; the person's wave 12). Cause found by switching one parameter at
  a time (12 seeds): speed 0.94 -> 1.0 changed nothing (0/12, wave 12.6 -> 13.3); pickup reach 0.75 -> 1.0 gave
  6/12, wave 18.4. Reach set to 0.9: 3/12, wave 15.8.
- **NEEDLE** 2/12: a third slot gave wave 15.3, hull 10 gave 14.8, neither closed it. Left for its own parameter.

### Content, one element at a time (keep only if seen, changes the best action, and is not the game made easier)

| Element | Result | Evidence (12-16 seeds, `tests/element.cjs`) |
|---|---|---|
| Hive (enemy) | **kept** | With hives only: a policy that goes for them clears 10/12, one that does not 5/12; without hives 6/12. |
| Leech (enemy), 1st form: eats shards, drops its own plus what it ate | rejected | Stole 3% of income (it ate shards that would have faded anyway) and paid out: clears rose 6/12 -> 8/12. Easier game, no change in best action (hunting 6/12 against 8/12). |
| Leech, 2nd form: drops only what it ate, holds 30, faster | **kept** | Not hunting 2/12, hunting 6/12; without leeches 6/12. |
| POST (weapon), 1st form: turret at pulse rate | not shown | Staying near turrets no better (wave 8.2 against 9.1 as only weapon). |
| POST, 2nd form: turret at twice pulse rate | **kept, weak** | As a second weapon: staying near turrets 10/16, score 165M; ignoring them 9/16, 123M. 16-20% of damage. |
| TITHE (weapon): a ring of fire per 6 shards taken | **removed** | No difference between shard-seeking and cautious policies (4/12 each); useless alone (no shards, no fire). It also repeats overdrive's role. |
| SEEKER (item): bullets curve | **kept, weak** | Visible. Forced 4/12, forbidden 2/12, plain 4/12: within noise. Kept as a bullet-behaviour item the brief asks for. |
| SHRAPNEL (item): pulled shards cut | **removed** | 0-1% of damage: cannot be seen. |
| Ship parameters | **kept** | VECTOR bounty +50%, ANVIL half-price repair, NEEDLE earlier and stronger overdrive. Clears 56% / 44% / 25% (were 50% / 0% / 19%). |

Existing items looked at with forced-purchase probes (12 seeds, plain shopper 4/12): CULLER 6/12, KEEL 5/12,
FAR SIGHT 3/12, VOLATILE forbidden 2/12. BOWSPRIT cannot be judged by these policies (they do not aim by flying);
it was the person's first purchase in s1 and stays.

Found on the way and changed:

- **VOLATILE was 46-57% of all damage** at half the victim's health. Set to a quarter: 31-44%. Still the largest
  single source; a tough enemy's burst clears the fodder round it.
- **Weapons were far apart** as a second starting weapon (MINE 10/12 ... BLADES 0/12). MINE damage 4 -> 3 and
  radius 58 -> 50, MORTAR 3 -> 2.5, BLADES 1.5 -> 2.5 and orbit 52 -> 60. Not re-measured as a table.
- Hives are not pushed by other bodies or by the hit shockwave (a test found one drifting).

One new kind per wave at most: charger 3, launcher 5, leech 6, splitter 7, bulwark 9, hive 11 (a rules test).

### Evidence for the build (16 seeds, `reports/ladder.json`)

idle wave 1, greedy wave 1, fixed loop wave 3, pure dodging wave 11 (6%); human-limited 13% cautious, 38%
shard-seeking, 50% also hunting leeches and hives; full-knowledge 56% / 50% (plain / hunting); ANVIL 44%, NEEDLE
25%. Full-knowledge per wave: hits about 1 through wave 9, 1 to 2 after; kills per second 2.6 -> 150; 2 to 3
purchases per shop; overdrive on about half the time.

### Blind-spot checks

Run: real key presses through title, ship, wave, shop (buy, lock, repair, reroll, next), death, restart
(`tests/browser.cjs`); each run starts clean (same test, restart); collisions over the whole step (bullets test a
segment; rules tests); player-facing text read against the rules after each change (ship cards, item texts,
VOLATILE's fraction, shop notes); promised events never stop (spawn gap test, at most 4 s); stackable effects
bounded (reach and life caps, VOLATILE single burst; rules tests); browser and Node agree (`tests/parity.cjs`).
Not run: an outside reader on the new shapes and the shop (no frames manifest); audio levels at the output;
frame pacing on real hardware; the reference check (the references were given by the person and only their
mechanics are used).

### Open

- Unresolved `no`: top play is not separated from good play in clears (full-knowledge 50-56%, best human-limited
  50%). Candidates not yet tried: a shopper per policy; an aiming policy for BOWSPRIT. Belongs to difficulty.
- The bounty lets a pure dodger reach wave 11. Candidate: pay it per shard share instead of flat. Not tried.
- NEEDLE at 25%.
- Difficulty uncalibrated: no session on this build.
- Stages not started: presentation, cleanup.

## Session s3 (build 07-roster)

`tmp/playtests/gleaner/s3/gleaner-07-roster-20261114-1040.zip`: 1 run, seed 625494, 72,645 ticks (20:11), replayed
on snapshot 07-roster with all 1,211 hashes matching. NEEDLE; **cleared**; score 230,076,800; 31 hits; 19,675 of
39,242 shards (50%; over 90% in waves 1-3, about 40% from wave 14); 29 purchases, 8 repairs, 3 rerolls; hull
never below 5.

**The person's comment**: the base is good. Asked for a backlog of what a full game needs, clear build strategies
first. Written as `BACKLOG.md`.

Findings (from the replay):

1. **Money piled up again.** Purse at wave start above 1,400 from wave 11, 6,684 unspent at the end, 1 to 2
   purchases per shop. Cause: with two slots, both weapons were at tier V by wave 17 (PULSE V + POST V) and every
   weapon offer after that could neither merge nor take a slot; the item offers were not wanted. The per-purchase
   price rise of 06 does nothing when nothing is bought. (Backlog A5, B1.)
2. **VOLATILE was 46% of the damage dealt** over the run though bought only at wave 14 (burst 324,731; POST
   192,518; PULSE 181,102; MINE 2,266). (Backlog A2.)
3. **POST was taken up**: merged to tier V and level with PULSE in damage. The weak simulated evidence for it is
   now backed by play.
4. **Overdrive was on 100% of waves 2 to 11** (NEEDLE's lower mark, REACTOR bought in shop 1), then 20 to 60%
   once hits began (5 hits in waves 12 and 16). (Backlog C4, C5.)
5. Hits by wave: 0 to 1 through wave 10, then 2, 5, 3, 3, 2, 5, 0, 4, 1, 2.

Where the person sits: cleared NEEDLE at the first attempt on this build, where the full-knowledge policy clears
25% (4 of 16) and the human-limited ones 13 to 50% on VECTOR. With s1 (88% of shards through a build no policy
tried) this fixes the direction of the policies' error: they under-build. No rung fitted yet; that is backlog C1,
on s2 and s3 together.

Done with it: no rule change. Everything is in `BACKLOG.md`.

## Renamed SWATH and moved to `docs/swath/` (build `renamed`, snapshot 08-renamed)

The person chose the title SWATH (the strip a mower cuts in one pass: what the guns do to the swarm) in place of
the working title GLEANER, and asked for the game to be developed under version control in `docs/swath/` on the
`swath` branch, before it is finished. `AGENTS.md` in this directory records how that differs from the
repository's rules.

- Changed: the title on the title screen and the page; the globals (`SWATH`, `SWATH_BOTS`); the review kit's slug
  (`swath`); the best-score key (`swath.hi`; a best score stored under `gleaner.hi` is not carried over); paths in
  the tests, `package.json` and the backlogs. No rule changed: `tests/parity.cjs` prints the same hash as 07-roster.
- Not moved: `evidence/` (test output, not tracked), snapshots 01 to 07 (`tmp/snapshots/gleaner/`) and sessions
  s1 to s3 (`tmp/playtests/gleaner/`). The paths above this section are as they were written. The zips of those
  sessions replay on the snapshots they name, under the old slug.
- New snapshots go to `tmp/snapshots/swath/`, numbered on from 08. `tmp/games/gleaner/` is the copy as it was
  before the move and is no longer worked on.
- Title candidates considered and not taken: BELLSWEEP, GLEANER (kept), TOLLSWEEP, GOLDSWEEP, WINDROW, MOWDOWN,
  THRESHER. A web search for a game called "Swath" found none; LAST BELL and SHARDLIGHT were dropped as existing
  titles.
- Not measured: `reports/ladder.json` is the 07-roster report with the game name edited, not a rerun.

## Presentation begins: measurement and a renderer boundary (working copy; no snapshot, not handed over)

The person asked (2026-11-15) for `BACKLOG_PRESENTATION.md` to be worked through in order. Its first step: H1,
S0, S1, R3. No rule changed: `tests/parity.cjs` prints `2a49c76` as before, and
`ladder.mjs --compare reports/before.json` (idle, human20, strong10, 16 seeds) reports all 48 runs identical.

**H1, frame time: the tool is built, the figures are not in.** `index.html?perf=1` plays three scenes by itself
and shows, per scene, the time from frame to frame, the time in the rules and the time in drawing (mean, 95%,
worst), drawing split by part, and the peak counts; C copies the lines. `tests/perf.cjs` runs it headless and
checks the counts only.

- The scenes: wave 19 from 55% of the wave for 10 s (PULSE, SCATTER, LANCE, MORTAR at tier V; peak about 750
  enemies, 130 bullets, 380 shards, 1,100 particles); the wave-19 bell (PULSE V and POST V; about 630 swept
  away, particles at their cap of 1,400); the boss from 25 s for 10 s (about 40 enemies).
- Found while building them: the hull is kept full so the scene lasts, and a weak ship that cannot die is buried
  under 7,000 enemies with its bullets dying at the muzzle. No run reaches that; the builds were chosen under
  Node so the field stays at what a late run holds.
- Found: the boss wave is the lightest of the three, not one of the heaviest (escorts arrive twelve at a time).
- Headless Chromium draws in software. Its figures (rules 0.4 ms mean, 2 ms worst; the script side of drawing
  under 1 ms; 20 to 40 late frames in the two dense scenes) say only that the rules are cheap. The time the
  script spends issuing canvas calls is not the time the browser spends drawing them, which is why the test
  reports the frame-to-frame time. **Not measured: the person's machine.** R4's target rests on it.

**S1, the mix at the output: measured, and it does not clip.** `SFX.render` renders the page's own kit offline
from the list of events a scene really produced (`tests/mix.cjs`, the same three scenes).

| Scene | Calls per second (largest) | No master chain: peak, loudest 400 ms | With the chain: peak, loudest 400 ms |
|---|---|---|---|
| wave 19 | kill 158, block 41, shard 38, fire 18 | -12.3 dBFS, -29.5 dB | -7.0 dBFS, -22.2 dB |
| bell | kill 152, shard 9 | -9.3 dBFS, -24.5 dB | -5.1 dBFS, -18.1 dB |
| boss | fire 7, kill 2 | -15.9 dBFS, -30.6 dB | -8.8 dBFS, -22.7 dB |

- The backlog expected clipping. There is none: the minimum gaps (kill 30 ms, shard 28 ms) let through at most
  33 of the 158 kill calls a second, and each sound is quiet. The mix is low, not hot.
- A master chain was added all the same, because S4, S5 and music will add to the sum: a compressor (threshold
  -18 dB, ratio 8, attack 3 ms, release 120 ms) and after it a soft ceiling that bends above 0.7 and cannot reach
  full scale. In these scenes no sample is above 0.7, so the ceiling is idle; the compressor's own make-up gain
  is what raises the level by about 6 dB. The test fails if any sample reaches full scale.
- The levels are RMS over 400 ms, not weighted loudness. Not measured: how it sounds. Nobody has listened.
- `audio.js` was rebuilt for this: one kit built on a context (the page's or an offline one), sounds started at
  the time passed in, gaps counted on the audio clock. The sounds themselves are unchanged.
- Found: the kit's noise bursts call `Math.random`, as does the particle code, and whether a kill sound passes
  its gap depends on real time. So particle positions in a captured scene differ from run to run (388 pixels in
  `wave13`). Harmless, but a screenshot comparison has to switch sound off.

**S0, the sound character: proposed, not agreed.** A paragraph is in the README's design section. It waits for
the person.

**R3, the renderer boundary: done.** `main.js` no longer holds a canvas call. Each frame it builds a description
(`arenaFrame`, the `ui` list) and `render.js` draws it. The large counts (chasers by role, shards, bullets) are
packed in reused `Float32Array`s, which is the form an instanced renderer takes; the tough kinds are small
objects with a kind, a colour and one parameter; menus and the HUD are a list of text, rectangle and polygon
operations. Jitter and shake are decided in the description, so two renderers given the same frame draw the same
thing. `window.__test.frame()` returns the last frame as JSON (what F6 needs).

- Checked: every scene captured before and after with `Math.random` seeded and sound off. Eight of ten are
  identical in every pixel; `wave16` differs in 15 pixels and `wave13`, `boss`, `wave9` by at most 6 levels, all
  on the edges of chaser triangles (positions now pass through 32-bit floats).
- Removed: a shake applied to the boss after it was drawn, which did nothing.
- Lunge lines are now drawn after all the tough kinds instead of each after its owner. Under additive blending
  the result is the same.
- Not done: the description is not yet used by a second renderer, so nothing proves it is sufficient. R1 is
  that proof.

**R1, the backend: a WebGL2 renderer exists as a spike; nothing is chosen yet.** `render-gl.js` draws the same
frame description, selected with `?r=gl` (Canvas 2D stays the default, and what the tests run). The field's light
is one instanced draw of line segments and one of triangles under additive blending; text, menus, banners and
the flash of a hit are drawn by the Canvas 2D renderer on a canvas of its own and laid over as one texture, so
there is one visible canvas and no second layout. Shaders are inline; the page still opens as a file. About 190
lines against the Canvas renderer's 165.

- It needed nothing added to the description, which is the evidence that R3's boundary is sufficient.
- To the eye it matches the Canvas renderer in every scene. Known differences: polygon corners are two
  overlapping segment ends instead of a mitre, and dashes on a circle are straight pieces.
- Headless WebGL2 is software: its figures (the 2D layer's upload 5 ms a frame, 100 ms between frames in the
  dense scenes) are not evidence either way. `?perf=1&r=gl` on the person's machine against `?perf=1` is the
  comparison R1 asks for. The upload of the 2D layer every frame is the known cost; it can be skipped when the
  layer has not changed (R4).
- WebGPU: not built. Reasons to leave it out unless the figures say otherwise: the rules take 0.4 ms a frame and
  particles are capped at 1,400, so nothing here needs simulating on the GPU; headless tests cannot start it
  without flags; its API must be looked up, not recalled. This departs from the backlog's "three ways" and is
  the person's to overrule.
- R2 follows from the choice: if WebGL2 is taken, Canvas 2D is already the fallback (the page falls back by
  itself when the context is refused) and stays the 2D layer, so it cannot rot.

**H1, the person's machine (2026-11-15; Chrome 157 on Windows, 960 x 700 at a device pixel ratio of 1.25).**

| Scene | Renderer | Frame to frame: mean / 95% / worst (ms) | Late frames | Rules: mean / worst | Drawing (script side): mean / worst |
|---|---|---|---|---|---|
| wave 19 (793 enemies, 400 shards, 1,306 particles) | Canvas 2D | 16.67 / 16.9 / 17.4 | 0 of 592 | 0.43 / 1.4 | 0.85 / 2.3 |
| | WebGL2 | 16.67 / 16.9 / 17.2 | 0 of 592 | 0.40 / 1.4 | 1.09 / 2.7 |
| bell (628 and 656 swept) | Canvas 2D | 16.67 / 16.9 / 17.1 | 0 of 252 | 0.40 / 2.3 | 0.99 / 8.4 |
| | WebGL2 | 16.67 / 16.9 / 17.5 | 0 of 252 | 0.33 / 2.4 | 0.95 / 2.3 |
| boss | Canvas 2D | 16.67 / 16.8 / 17.2 | 0 of 595 | 0.13 / 0.7 | 0.34 / 0.6 |
| | WebGL2 | 16.67 / 16.9 / 17.2 | 0 of 595 | 0.13 / 0.9 | 0.46 / 1.0 |

- Neither renderer drops a frame in any scene. The display's 60 Hz caps the frame-to-frame figure, so it shows
  that there is room, not how much. Script time is about 1.5 ms of a 16.7 ms frame in the densest scene.
- Canvas 2D's largest parts: shards 0.22 ms, chasers 0.14 to 0.25, lattice 0.12. Its one outlier is 8.4 ms at
  the bell. WebGL2's cost is building the batches in script (0.5 to 0.6 ms) and the 2D layer (0.27 ms).
- So H1 is answered and R4's target (no frame over 16 ms' worth, i.e. none late) is met by both as they stand.
  No further instancing work is needed for speed. Not measured: a slower machine, a 120 Hz display, the
  browser's own raster and compositing time beyond what a late frame would show.

**R1, decided: WebGL2, for what it allows, not for speed.** The figures do not separate the two. What does:
bloom and other whole-screen passes (V1, V6) are a few lines in WebGL2 and a per-frame filter in Canvas 2D.
WebGPU was not built, for the reasons above; the figures give no reason to (the person has not yet said
otherwise).

**R2, the fallback: Canvas 2D is kept.** WebGL2 is the default. The page uses Canvas 2D when the browser has no
WebGL2, when a shader or framebuffer fails at start-up, when the context is lost during play (the canvas is
replaced, since a canvas keeps its first kind of context), and with `?r=2d`. The fallback has no bloom and draws
the old two-stroke glow. The Canvas renderer also draws the 2D layer in the WebGL2 one, so it is exercised
every frame. `npm test` plays the browser run on both and loses the context on purpose. The page still opens as
a file; headless Chromium starts WebGL2 without flags.

**R4: nothing more to do.** Chasers, darts, bullets, shards and particles are instances of one draw call in the
WebGL2 renderer already, and the target is met.

**V1, bloom: a first setting, waiting for the person's eye.** The field's light is drawn into a texture with a
second output holding the share of each thing that blooms; that share is blurred at half and quarter size and
added back. A stroke is now one line, not a wide faint one under a thin one. `?bloom=0` shows the old look in
the same renderer.

- Shares: the ship's fire, shards and a locked lunge line 0.9 to 1; darts 0.7; the ship's outline 0.55; enemy
  bodies 0.45; particles and rings 0.5; hit flashes 0.45; telegraph circles 0.4. The lattice does not bloom.
- Tried and changed: equal weights with no lift were invisible (a 2-pixel line spread over 30 pixels); a lift
  of 2.2 with the ship and hit flashes at full share turned the ship and anything just hit into white blobs,
  which is the reference's known weakness. The ship's share was lowered for that reason.
- **Not done: the guard.** F1's and F7's outside-reader tests have not been run with bloom on. In `wave13` the
  ship sits inside a cluster of chasers that saturates to white; whether it can still be found is exactly what
  those tests ask. Nobody but the author has seen any of this.
- The targets are 8 bits a channel: dense light clips to white instead of keeping its colour. A 16-bit float
  target would keep it; it needs an extension and was left out until the look is agreed.

**The person's answers (2026-11-15).** Bloom as set: accepted. The sound character paragraph: accepted (S0 is
done; the kit does not follow it yet, that is S4, S5 and F3). A subagent may be the outside reader. They asked
whether the visual work includes a field enlarged by a little scrolling, and particles: particles yes (F2, V5);
scrolling no, because it changes the rules. It is recorded in `BACKLOG.md` as an undecided rules item.

**F1 and F7, the outside reader with bloom on: two rounds, two different readers (subagents given four frames
and seven questions, nothing else).** Frames: wave 19 with five chargers (two winding up), four launchers, three
leeches, two hives, 167 chasers and 217 shards; the wave-19 crowd before the bell (727 chasers); the bell
itself; the boss winding up with 16 darts out. Chosen by a script that steps each `?perf=1` scene and keeps the
frame with the ship drawn and the most kinds of threat. What each frame holds was read from
`window.__test.frame()` and compared with the reader's list.

| | Round 1 (bloom as first set) | Round 2 (after the changes below) |
|---|---|---|
| Roles: what hurts, what to collect, what is yours | right in all four frames | right in all four |
| The ship | found in three frames at 65 to 70% sure, "by elimination", confused with white triangles; **not found in the boss frame** (40%, under a pile of escorts) | found in all four at 65 to 75% sure; still called the hardest thing to find |
| Wave 19: tough kinds | hives 2 of 2, leeches 3 of 3, launchers 2 of 4 and one read as "a white square, cannot tell whose", **chargers 0 of 5** | hives 2 of 2, leeches 3 of 3, launchers 4 of 4, chargers 4 of 5 |
| Lunge lines | 3 of 3, the source of two "inside a white blob" | 3 of 3, traced to the chargers |
| Darts (boss frame) | 16 of 16 | 16 of 16 |

- Causes found in round 1, and what was changed (draw order and thinner effects, no markers):
  - A hit turned a body white and the white bloomed: three chargers were one white blob, and white triangles
    looked like the ship. Now a hit lightens a body 60% toward white and keeps its hue, with a body's bloom
    share; hit chasers are pale pink. A white outline is the ship's alone.
  - Light is additive, so anything under enough of it is gone. The WebGL2 renderer now draws darts, the tough
    kinds, lunge lines and the ship a second time over the finished light, as paint on dark casings (all casings
    first, so none cuts a neighbour). They still bloom underneath.
  - The ship's hull is painted, not added as light (both renderers); on top its outline is white and 2.6 wide.
  - Shards' bloom share went from 0.9 to 0.6: their glow was covering bodies.
  - After round 2: MORTAR's blast was a filled disc of light; it is two rings now.
- What round 2 still reports, not fixed:
  - One charger of five uncounted: two overlap, and a kill pile beside them saturates to white (pink particles
    over gold shards in an 8-bit target). Draw order no longer hides them; overlap of like bodies does.
  - The ship is "small, thin, less bright than the yellow diamonds and the explosions". Its size is its
    collision size. Candidates: M3 (thrust trail and lean), a float target so piles keep their colour.
  - Shards over the banner's second and third lines, and chasers over the weapons line at the bottom, make the
    text hard to read (F6).
  - Ring formations of several hundred chasers and the field of spawn circles were not understood as either
    (V3, F5).
  - In the boss frame escorts sit on the ship: the test's unbreakable hull lets them, a run does not.
- The changes after round 2 (rings for the blast, the white outline) were looked at by the author only. No
  reader has seen them, and no person has seen any of it.
- The Canvas 2D fallback has the hull and the hit colour but no top pass.

**A camera: the field shown enlarged around the ship (the person's instruction, 2026-11-15).** Their correction to
the scrolling question above: the field keeps its size; the view shows the surroundings of the ship a little
enlarged and follows it, as Geometry Wars and Brotato do. Checked by search: Retro Evolved's playfield is
slightly larger than the screen and the camera follows the player (encyclopedia article, a review); for Brotato
the search found nothing either way.

- Built as presentation only: `cam { x, y, z }` in the frame description, applied by both renderers. Enlargement
  1.25 (the view is 768 x 512 of the 960 x 640 field), centred on the ship, eased toward it by 12% a tick,
  stopped at the walls so nothing outside the field is ever shown. The walls are drawn in the field, so they
  appear when the view reaches them; the frame round the screen is gone. `?zoom=1` shows the whole field as
  before; `?zoom=` takes 1 to 2. The parity hash is unchanged.
- The rule item recorded in `BACKLOG.md` for a larger field is withdrawn: nothing in the rules changes.
- What it costs, not yet dealt with: **36% of the field is always off screen** (the view is 64% of its area:
  a fifth of the width and a fifth of the height are out of sight, on one side or split between two). Spawn rings, a charger
  winding up and shards can be outside the view; a lunge line still crosses into it. No cue at the edge exists
  yet (new item V7). The simulated players see the whole field, so every statement about difficulty made from
  them is now about a slightly different game from the one on screen; a session is needed.
- What it gives: everything is a quarter larger, the ship included, which is the reader's remaining complaint.
- Not checked: how the easing feels in play (nobody has moved the ship under it), the reader tests at this
  enlargement, text and banner sizes (unchanged, they are in screen pixels).

**The camera after the person tried it (2026-11-15).** Two points, both acted on:

- "The edge cannot be told unless the view scrolls a little past it." The view now runs 56 field units past each
  wall, so a wall is seen as a line with nothing beyond it. The wall is 3 wide in a brighter blue of its own
  (`COL.wall`) and blooms a little; the lattice stops at it.
- "The grid may be faint but must always be there, or movement cannot be seen." The lattice was dots of
  `#151b30` on `#05060c`, close to invisible once enlarged. Now: faint lines every cell (`#0d1224`) with a
  brighter dot (`#2b3763`) at each crossing. It still brightens with the kill rate. This goes back on the
  earlier note that the lattice stays dots and not a line grid; the person's word outranks it.
- Not checked: whether the grid is now too present behind a dense wave (F7's readers have not seen it).

**F2, the event list; M1, a hit that can be read; V7, marks at the edge of the view (with `maximizing-game-feel`;
register: abstract, so light, rings and restrained particles, no squash or faces).** Every event the rules emit
and every state the page derives, with its response. New or changed in this pass is marked *new*.

| Event or state | Meaning | Response on screen | Strength |
|---|---|---|---|
| `fire` | a weapon fires | none (the shot is the response) | - |
| `hit` | a shot lands | the body pales for 4 ticks, keeping its hue | small |
| `block` | a shield stops a shot | 2 pale sparks | small |
| `kill`, chaser or dart | fodder down | 3 particles in its colour; streak and lattice rise; shake when 8 or more go in one tick | small, by count |
| `kill`, tough kind | a threat removed | *new*: a ring in its colour, 3.2 times its size, over the particles | medium |
| `kill`, hive | no more broods | *new*: 30 particles, a ring to 110, shake 6 | medium-large |
| `kill`, boss | the run is won | 80 particles, ring to 420, shake 24 | largest but one |
| `vanish` | swept by the bell, or gone | 4 particles in its colour (bell), 3 dim ones otherwise | small |
| `shard` | collected | the multiplier pops | small |
| `fade` | a shard lost | *new*: one dim spark (none above 1,200 particles) | smallest |
| `blast` | MORTAR, MINE | two rings (was a filled disc) | medium |
| `blast`, small | VOLATILE's chain | *changed*: a brief ring, at most 60 alive (was 120, longer: a chain read as one white smear) | small |
| `hurt` | the ship is hit | red flash, white shock ring, shake 12, the multiplier flashes; *new* (M1): a stroke in the attacker's colour from where it was through the ship, and its name over the ship | large |
| `windup` | a charger or the boss takes aim | the dashed line (drawn from state) | - |
| `dash` | the lunge leaves | *new*: a ring closing on where it left from | small |
| `launch`, `brood` | a dart or a brood is out | a ring at the hive (brood); none for a dart (the dart is the response) | small |
| `eat`, `full`, `escape` | a leech takes shards, is full, gets away | 2 gold sparks; a gold ring; a ring and "N SHARDS CARRIED OFF" | small, small, medium |
| `od` on | overdrive gained | "OVERDRIVE", a gold ring opening from the ship | medium |
| `od` off | overdrive lost | *new*: "OVERDRIVE LOST", the same ring closing, dimmer (not at the bell) | medium |
| `stun` | the boss hits a wall | 24 sparks, shake 14 (6 without a wall) | large |
| `bossphase` | the boss changes phase | *new*: two rings from the boss, shake 10 | large |
| `wave` | a wave starts | banner | medium |
| `sweep` | the bell | two rings across the field, white flash, shake by the number swept, banner with the count | largest |
| `spawn` | an enemy arrives | none: the spawn ring before it is the telegraph | - |
| `shop` | the shop opens | none: the bell announces it (the transition is K5) | - |
| `nav`, `pick`, `lock`, `deny` | menu | sound only | - |
| `buy`, `sell`, `reroll` | a purchase | the new card's frame flashes, "NEW" | small |
| `merge` | two weapons become one of the next tier | *new*: the card's frame opens outward in gold and every weapon slot is framed in gold | medium |
| hull at 3 or less (derived) | close to losing | hull cells turn red; *new*: the frame of the view pulses red, faster on the last point | persistent |
| `over`, `clear` | the run ends | shake 20; the end screen | large |
| tier-up of a weapon in play | - | does not exist: weapons only merge in the shop | - |

- The strongest responses are the bell, the boss's death, a hit and the boss's stun, in that order: unchanged,
  and nothing new outranks a hit.
- M1 needed where the attacker was. The rules' `hurt` event now carries `ex, ey` (the backlog's rule: add to an
  event, never to the state). The parity hash is unchanged, the ladder comparison identical.
- Notes over the ship are now a stack of up to three, so a hit's name and "OVERDRIVE LOST" can both show.
- V7: outside the view, the boss, a charger taking aim (blinking), the other tough kinds (smaller, fainter) and
  spawn rings of tough kinds get an arrowhead on the edge toward them, in their colour, at most 28. Chasers
  never do. The marks are in the 2D layer, so both renderers draw them.
- Not done: M2 (hit-stop), M3 (lean and thrust trail), V5 (trails and fragments). Nothing here has been seen in
  motion by anyone; the frames captured show the pieces drawn, not how they feel.

**S4 and S5, the mix: classes, ducking, voice limits, and rates as texture (with
`building-era-authentic-game-audio` for its procedure: event boundary, arbitration, measured output; its 1978 to
1985 hardware limits were not taken, as the backlog says).** `audio.js` was rewritten around the agreed
character.

- **Three classes, each on its own bus.** Must be heard: `hurt`, `windup`, `dash`, `od`, `odoff`, `low`, `stun`,
  `bossphase`, `bell`, `sweep`, `over`. Feedback: `blast`, `down`, `hive`, `eat`, `full`, `escape`, `launch`,
  `wave`, the shop sounds, `clear`. Texture: `fire`, `block`, `kill`, `shard`. A must-be-heard sound pulls the
  texture bus to 0.3 for its length (8 ms down, 100 ms back). Voice limits: texture 7, feedback 6; a sound over
  its class's limit is not played; must-be-heard is never refused.
- **Rates as texture.** The kit counts kills and shards over the last half second. Under 8 kills a second each
  kill is the old one-shot. Above, the ticks thin (from one per 50 ms to one per 120 ms at 120 kills a second)
  and drop to 55% while a looped noise bed comes up under them, its band opening from 500 Hz to 3.1 kHz and its
  level rising with the square root of the rate. Shards the same from 6 a second: fewer glints, and two sines
  7 cents apart at one and a half times the shard pitch, so the multiplier is heard as a held tone. Both fall
  silent 0.3 s after the events stop. Tough kinds keep a sound of their own at any rate (`down`, `hive`).
- **New sounds** for what had none: `dash`, `odoff`, `low` (a heartbeat every 56 ticks at 3 hull or less, every
  32 on the last point), `down`, `hive`, `bossphase`, `escape` (was the menu's refusal), `full` (was `windup`).
  `fade`, `spawn` and `shop` are silent by decision: a lost shard is the shimmer thinning, the spawn ring is
  visual, the shop follows the bell.
- **Character applied:** fire is a triangle tick at a third of its old level's harshness (was a square);
  overdrive gained is triangle and sine (was a saw: saw and noise are for threats); the menu's refusal is a
  square.
- **Measured** (`tests/mix.cjs`, offline, the page's kit on the events each scene produced):

| Scene | Peak with the chain | Loudest 400 ms | Texture alone, mean | A hit against the texture under it |
|---|---|---|---|---|
| wave 1 (scene `wave1`, 7 s) | -8.4 dBFS | -24.3 dB | -35.8 dB | +22.6 dB |
| wave 19 | -6.4 dBFS | -17.8 dB | -21.4 dB | +8.3 dB (least +7.0) |
| bell | -5.4 dBFS | -17.3 dB | -23.8 dB | +8.4 dB |
| boss | -7.4 dBFS | -23.0 dB | -38.7 dB | +27.4 dB (least +10.7) |

  No sample at full scale or above 0.7 in any scene. Wave 19's texture is 14.3 dB above wave 1's. The test fails
  if a hit in the two dense scenes is under 6 dB above the texture, if wave 19 is under 6 dB above wave 1, if
  the output reaches full scale, or if the game asks for a sound the kit does not have.
- A first form of the hit test compared the whole output with and without the hit and read -0.8 dB: the duck
  takes out about what the hit puts in, and the compressor levels the rest. That figure measured the wrong thing
  and was replaced; it does say that a hit does not make wave 19 *louder*, only different.
- **Found by this test, in the picture:** a comment put in the middle of a line had cut off the end of the
  `blast` case, so every MORTAR blast ran on into the code for a hit (red flash, shake, a stroke). It was in
  the working copy for one step and never in a build handed over.
- **Not done, and not known:** nobody has heard any of it. S4's and S5's real tests are the person's ear (telling
  a hit and overdrive lost with eyes closed; ordering recordings of waves 1, 10, 19). Levels are RMS, not
  weighted loudness. No stereo yet (S6). Whether the noise bed is a roar or a hiss is a matter of taste the
  figures do not reach. `?perf=1` plays the three dense scenes with sound, which is the quickest way to listen.

**The person listened and looked (2026-11-15). Two things were wrong, both remade.**

1. **Sound: "a high whine and a hissing noise run all the time; they do not suit the game at all."** Those were
   S5's two continuous voices (the pair of sines for shards, the noise bed for kills). Both are removed. The
   idea they came from, a crowd as one sustained texture, is dropped with them, and the README's paragraph is
   rewritten where it said "grain", "roar" and "shimmer". Now a crowd is a rhythm: above 8 kills a second, kills
   go onto a pulse of one triangle thump per sixteenth of a second, heavier the more died in that sixteenth,
   every fourth lower and longer; above 6 shards a second, shards are a run of plucked sine notes on a five-note
   scale, one per twelfth of a second, up and back, starting higher as the multiplier grows. A single kill is a
   soft knock with no noise in it; noise bursts now occur only in blasts and threats.
   Measured again: no sample near full scale; wave 19's texture 8.2 dB above wave 1's (was 14.3 with the bed);
   a hit 15.9 to 19.1 dB above the texture under it in wave 19 and 15.1 at the bell (was 7 to 8). Not known:
   whether this suits the game. That is the person's ear again.
2. **The hit display: "I do not really understand it."** The stroke through the ship and the name over the ship
   did not say which body had hit. Remade: on a hit the rules stop for 10 ticks (a sixth of a second; effects go
   on, input is kept, the recorded run is untouched because no step is taken), two rings close on where the
   attacker was, the stroke runs from there to the ship, and the name stands beside the attacker, not the ship.
   This is M2's hit-stop used for the one event it is most justified for; it fires once per hit, and hits are
   seconds apart. Not checked by anyone in motion.
3. Their third point was a misreading of a word in the report and stands withdrawn; the edge marks are accepted.
   (Looking for it, a count of green pixels in four dense frames found at most 97, where gold and cyan halos
   overlap: nothing that reads as a colour of its own.)

**S2, music, and the sound concept decided with it (2026-11-15).** The person found the remade effects light
overall and asked whether the whole sound should be decided together with music, on a techno base. Four concepts
and a structure were put to them (A: the swarm as sequencer, minimal; B: acid; C: dub techno; D: hard and
industrial; E: each wave as an arc). They took the recommendation: **A as the base, E as the structure, B's acid
line during overdrive only.** Not taken: C (weight through reverb, against "dry"), D (masks threats, tiring over
a twelve-minute run), B as the whole (tiring; kept for the one state it should mark). Tempo 130, dry: chosen by
the author when none was named. The README's paragraph is rewritten as the concept.

- **Why the effects were light:** nothing had a low end or lasted. No effect is asked to supply that now; the
  kick and bass do.
- **Built** in `audio.js`, generated, no assets: a step every sixteenth (0.115 s) from the state the page
  reports each frame (`SFX.music`: title, ship select, wave with its number, how far in, multiplier against the
  overdrive mark, overdrive, low hull; bell; shop; end).
  - Wave: kick on the beat; off-beat saw bass in A minor through a filter that opens with the multiplier;
    off-beat hat after a fifth of the wave (always from wave 4); sixteenth hats from wave 8; clap from 45% of
    the wave; chord stabs from wave 12; over the last quarter a snare roll and a rising noise that grow to the
    bell. Each wave starts on a bar.
  - Bell and end of run: the music is cut in 15 ms. Shop and ship select: one quiet chord a bar. Title: a soft
    kick and bass. Boss: every layer, bass on every sixteenth off the kick, a loop (no arc: no fixed length).
  - Overdrive: a sixteenth-note acid line (resonant filter, opening with the multiplier), present exactly while
    overdrive is.
  - Low hull: the whole music through a low-pass at 650 Hz.
  - The kick ducks everything else, effects' texture included, by half for 0.2 s (the pump).
- **Effects moved onto the grid.** Kills and shards always fall on the next sixteenth (at most 115 ms late):
  a kill is a sine tom with a stick click, lower on the beat, heavier with the number that died in that
  sixteenth, pitch rising with the streak; shards are sine notes on A minor's five-note scale, a run up and
  back when they are many. The one-thump-per-1/16-second pulse of the step before is gone.
- **A hit against the music.** The first measurement had a hit 0.6 dB *below* what played under it: the kick
  alone outweighed it. Now a hit, the bell, the end, overdrive lost and a boss phase push the music to 0.18
  while they sound (other must-be-heard sounds to 0.6, so a charger taking aim does not make the music stutter),
  and the hit has a sub-bass body of its own.
- **Measured** (`tests/mix.cjs`): mean level with the chain -18.1 dB in wave 1, -17.8 in wave 19, -20.1 at the
  bell, -17.0 at the boss (before music: -33 to -21); peaks -4.1 to -3.4 dBFS; no sample at full scale or above
  0.7. A hit is 13.9 to 15.0 dB above everything under it in wave 19, 14.3 at the bell, at least 10.7 at the
  boss. Wave 19's effects texture is 6.3 dB above wave 1's. Music alone: -18 to -22 dB in every scene. The test
  now also fails when a scene has no music.
- **Not known:** how any of it sounds. Whether wave 1 and wave 19 differ enough by ear now that the same kick
  runs under both (the arc and the layers are meant to do that; the figures cannot say). Whether 115 ms of
  quantising is felt as lag on a single kill. Whether the loop tires over a whole run: there are two bars of
  bass and one acid pattern. Nothing has been heard by anyone.
- Not done: S6 (telegraphs by ear, stereo), S7 (weapons), S8 beyond shop and bell, S9 (levels, remembered
  mute), F3's full contract. The tab losing focus stops the music within 0.15 s because scheduling runs with the
  frame.

**The music after the person heard it (2026-11-15): "fine as a base", and they asked whether it changes enough
for wave 19's intensity.** It did not: between wave 1 and wave 19 only sixteenth hats (from wave 8) and chord
stabs (from wave 12) arrived, with the same tempo, kick and bass, and the measured level of the music was the
same in both. Now the music is built from how far into the run the wave is (h, 0 in wave 1 to 1 in wave 19 and
for the boss):

| From | What changes |
|---|---|
| every wave | tempo: 124 beats a minute in wave 1, one more per wave, 142 in wave 19, 146 for the boss (130 on the title and in the shop); the kick's attack and pitch sharpen; hats and clap a little louder |
| wave 7 | the bass runs in sixteenths between the off-beats; the kick gains a square edge |
| wave 8 | sixteenth hats (as before) |
| wave 10 | the off-beat hat opens (three times as long) |
| wave 12 | the bass jumps octaves; a low rumble between kicks; chord stabs on the bar (as before) |
| wave 14 | a ride on every sixteenth |
| wave 15 | a pushed kick before each bar; chord stabs syncopated; a square lead figure over the second half of the wave |

- Kills and shards follow the tempo, since they fall on its sixteenths (0.121 s in wave 1, 0.106 in wave 19).
- Measured: still no sample near full scale; a hit 12.8 dB or more above what plays under it in wave 19, 13.7
  at the bell, 10.3 at least at the boss. The mean level of the music is about the same in every wave (-18 to
  -21 dB): the master chain holds it there, so the escalation is in tempo, density and brightness, not loudness.
  No figure here says whether it is enough; that is the person's ear.
- Not done: the stages are steps of the author's choosing, none tuned by listening. One bass figure, one acid
  figure and one lead figure serve the whole run.

**Presentation paused; work returns to `BACKLOG.md` (the person, 2026-11-15).** They judged the visual work at a
resting point and chose to move to the build layer (A1 to A5) before the rest. The first pass is commit
`d81a6c3`. What is done, accepted, unjudged and left over is listed at the top of `BACKLOG_PRESENTATION.md`;
what the pass changes for rule work (the camera, the four places a new element must be carried through) is in
`BACKLOG.md`, "Picking this up in a new session". More variation in the music is S11 there, for later.

**Order of the main backlog changed (2026-11-15).** D2 first; D1 with A1; C1 after the build layer and a session
on it. The reasons are beside the suggested order in `BACKLOG.md`.

## The build layer: 09-families (build `families`)

Work through `BACKLOG.md` from its step 1 (the person, 2026-11-15: "D2 first, then the build layer A1 to A5 with
D1 built alongside A1"). Rules changed for the first time since 07-roster: `tests/parity.cjs` now prints
`c4cbebc3` (was `2a49c76`). `reports/before.json` is no longer a baseline for anything. Not played by the person.

**D2, movement that suits a weapon (on the rules of 07-roster, before anything else changed).** `bots.js` gained
four terms, switched on by `fit: true` from the loadout: a distance band to keep enemies in (BLADES, SCATTER), the
move as the aim (BOWSPRIT), mines kept between the ship and what follows it (MINE), ground near turrets (POST, as
before). Measured three ways.

- *Alone, with a shop that sells no other weapon kind* (12 seeds, mean wave reached, plain movement / fitted):
  PULSE 13.2 / 13.2, MINE 13.3 / 16.1, LANCE 9.1 / 9.1, SCATTER 7.8 / 7.7, POST 7.7 / 6.7, MORTAR 7.0 / 7.0,
  BLADES 6.2 / 6.1. Five settings of the BLADES movement (band weight 0 to 30, margin 26 to 44, stand-off) all
  ended between 5.9 and 6.6.
- *Alone, without any shop, hull kept full* (`tests/weapon.cjs`, 6 seeds, waves 1 to 5): tier-I PULSE deals the
  least damage of the seven (864 in all against 1,141 to 1,908). So the result above is not about damage.
  Per wave, BLADES, SCATTER and POST runs take 4 to 7 hits from wave 5 where PULSE takes 1.
  **Cause: only PULSE (the nearest) and MINE (laid at the ship) kill what is about to touch the ship.** The others
  kill elsewhere. No movement fixes that; it is a property of the weapons.
- *As a second weapon beside PULSE, the shopper buying only those two kinds* (16 seeds, clears, plain / fitted):
  PULSE+PULSE 6 / 6, SCATTER 4 / 5, LANCE 6 / 6, BLADES 4 / 6, MORTAR 7 / 7, POST 10 / 11, MINE 14 / **16 of 16**.
  This is the weapon table the 07-roster history left unmeasured after its rebalance.
- BOWSPRIT bought at the first chance (16 seeds): 2 clears without the aiming term, 4 with it, 8 for the same
  policy never buying it. Four settings of the aiming weight gave 2 to 4 of 12.

D2's bar ("each has a policy under which it is at least as good as PULSE"): met as a second weapon for all six;
not met alone for five of them, for the reason above; **not met for BOWSPRIT**, which stays a loss for every policy
tried. BOWSPRIT was the person's first purchase in s1. It is left as it is and goes to E2 / A4 (it is a
conversion in all but name). MINE at 16 of 16 is too strong and was not changed here (see open points).

**A1, families (four rule designs tried; the fourth is in the build).** Every weapon and item has one or two of
five tags: STREAM (bullets), BLAST (area), FIELD (turrets and mines), EDGE (close fighting), HOARD (shards and
overdrive). Parts are counted by different kinds, not copies. Each family has three effects at 2, 4 and 6 parts.

1. *All families on at once.* 12 seeds, VECTOR: the plain shopper 12/12 with 3 hits a run (7 to 8 of 12 and 30
   hits before); every shopper ended with 7 to 10 STREAM parts and 4 to 7 BLAST whatever it was committed to.
   With 45 purchases and 32 kinds a run owns nearly everything: nothing was chosen. Rejected.
2. *First effect for every family, the rest only for the largest.* Families came apart (each committed shopper's
   MAIN was its own in 11 to 12 of 12), the plain shopper still 12/12 with every family's first effect free.
   Rejected.
3. *Only the largest family is on, and it can be overtaken at any time.* Committed shoppers had to refuse every
   good card of a larger family for the whole run: 26 to 31 purchases against 47, FIELD 0/12, EDGE 0 to 2,
   HOARD 1. The cost of the commitment was larger than any effect. Rejected.
4. **Only the MAIN family is on; MAIN is the family with the most parts (two at least), it can be overtaken until
   it reaches its second effect (four parts), and from then it is held for the run.** The choice is made in the
   first shops and after it anything may be bought. Kept.

Effects (each a rule; where it shows on screen in brackets):

| Family | 2 parts | 4 parts | 6 parts |
|---|---|---|---|
| STREAM | FOLLOW-THROUGH: a bullet that kills flies on | CROSSFIRE: every gun also fires one bullet behind its aim | STORM: every gun fires half its barrels at a second target |
| BLAST | VOLATILE: what a blast kills bursts | CHAIN: every weapon kill bursts | AFTERSHOCK: every blast goes off again at half strength |
| FIELD | GARRISON: a turret is left where the ship is every 6 s; three stand | CROSSLINK: a cutting beam between each turret and the next (drawn) | SOWER: turrets lay mines |
| EDGE | GUARD: a chaser that touches the ship dies instead; back in 4 s (a ring worn close) | POINT BLANK: inside a ring of 110 everything of the ship's hits double (the ring is drawn) | BLOOD GUARD: a kill inside the ring brings the guard back and pulls its shards in |
| HOARD | SURGE: in overdrive a gold ring clears chasers round the ship every 2 s | GILDED: every shard taken in overdrive fires a bolt | MOTHERLODE: in overdrive tough kinds drop double |

Effects tried and replaced on the way: EDGE "shards from close kills fly to you" as its own step (no offence; now
part of BLOOD GUARD); HOARD "every 100 shards mend 1 hull" (a HOARD run died in the middle of the run all the
same; replaced by GILDED); FIELD with one turret at the wave's start and beams only at six parts (beams were 0 to
3% of damage); SURGE only on entering overdrive (1% of damage); STORM with a full second volley (plain shopper
11/12 with 8 hits).

**A2, VOLATILE.** The item is gone. Its burst is the BLAST family's first two effects, bounded as before (a
burst's kills never burst; rules tests). No single source is a third of the damage for a shopper that does not
hold BLAST; for one that does, bursts are 44 to 49%: that is now a build, not a card. `tests/ablate.cjs`
(new; D3) forbids each item in turn for the plain shopper, VECTOR, 12 seeds, plain 10/12: HOT SHOT 6, OVERCLOCK 7,
FRAGMENTS 7, DEPOT 7, all others 8 to 11. **A2's bar (no ban costs more than 10 points) is not shown**: four items
cost 25 to 33 points on 12 seeds, where one or two clears is noise. Not tuned on that.

**A3, each weapon grows with a stat of its own.** PULSE fire rate (as before); LANCE damage with the square of gun
range; BLADES damage and spin with the square of ship speed; MORTAR and MINE radius with blast radius (new stat;
PAYLOAD); MINE and POST with DEPOT (one more mine per drop, one more turret per POST); SCATTER with closeness
(pellets hit up to 50% harder at the muzzle; CHOKE adds 60% per copy for every bullet). Damage over waves 1 to 5
without a shop, one copy of the weapon's own item against one CALIBER (6 seeds, hull kept full):

| Weapon | none | its own item | CALIBER |
|---|---|---|---|
| PULSE | 864 | OVERCLOCK 1,232 | 988 |
| LANCE | 1,419 | LONG BARREL 1,619 | 1,385 |
| BLADES | 1,584 | THRUSTER 1,673 | 1,589 |
| MORTAR | 1,908 | PAYLOAD 2,047 | 1,930 |
| MINE | 1,816 | DEPOT 2,206 | 1,926 |
| POST | 788 | DEPOT 2,075 | 869 |
| SCATTER | 1,141 | CHOKE 1,326 | 1,231 |

The own item wins for every weapon at a similar price (50 to 80 against 60). DEPOT on POST I is far ahead (it
doubles the turrets); CALIBER does nothing for LANCE and BLADES at tier I because its fire-rate minus cancels it.

**New items (10) and crests (5).** PAYLOAD, SHORT FUSE, FRAGMENTS, REACTIVE HULL (BLAST); DEPOT, SNARE, BEACON
(FIELD); CHOKE (EDGE); PRISM, LODE (HOARD). 31 items and 7 weapons; each family has 7 to 12 parts. A crest counts
as one more part of its family and does nothing else; it is offered only for a family with two real parts and only
up to six. Not judged one by one with the three questions of the content stage: they were added as the parts the
families need, and the ablation table is the only evidence for each. That is owed (E2).

**A5, the shop.** No dead offers: a weapon is offered only if it can merge now or a slot is free, and a purchase
that makes another card on the shelf unbuyable replaces it (found by measuring: 26 to 38% of NEEDLE's offers were
dead at the moment of leaving before the second half of that rule). Offers lean toward families owned (60% per
part, up to three) and toward the ship's own (P3: VECTOR STREAM, ANVIL FIELD, NEEDLE HOARD). BAN: pay 8 + 2 per
wave, doubling each time, to take a card out of the run (twelve at most; not a weapon in use). The row under the
cards is now KEEP and BAN for each; VECTOR still cannot keep. Measured (12 seeds, every ship, every shopper):
**0.0% dead offers** (bar: under 5%); in the arranged state of session s3 (two slots, both at tier V, wave 17) a
rules test finds none in 1,400 offers.

**B1, the sink.** Adopted: crests (above), beside the three items with no cap. Not taken: selling items back
(returns money, sinks nothing), paying to raise an item's tier (a second price ladder beside copies). Coins left
when leaving a shop, mean over a run: VECTOR 55 to 86, ANVIL 103 to 205, NEEDLE 214 to 309 (s3: above 1,400 from
wave 11). **Unconfirmed until a recorded run**: the policies under-collect, so this bar cannot be read off them.

**P1, the stat table.** `STATS` in `core.js`: 37 stats with base and bounds; `derive()` starts from it, lays the
ship's row and the items over it and clamps. New and wired: blast radius, closeness, things on the floor, fuse,
bounty share, repair price and amount, reroll price, weapon and item price, what a hit takes from the multiplier,
bell grace, shard drop by source (tough, fodder), lock. Not wired: shop size, weapon tier cap (the shop's four
slots and tier V are assumed by the page).
**P4 in part**: a ship is a row of base stats and a bias; ship-specific code is gone from the rules.
**P2 not started**: there is no trait vocabulary yet; the three ships differ by numbers only.

**D1, shoppers.** `fam_<family>` (commits until the family is held, bans what belongs elsewhere, then shops as the
plain one does), `randomShop`, and `fitHunter` (the plain shopper with fitted movement); `tests/families.cjs`
prints the matrix (`reports/families.txt`). 12 seeds, clears, and how often the family's third effect was reached:

| | STREAM | BLAST | FIELD | EDGE | HOARD | plain | random |
|---|---|---|---|---|---|---|---|
| VECTOR | 7 (11) | 9 (10) | 7 (8) | 7 (8) | 2 (5) | 10 | 4 |
| ANVIL | 3 (10) | 8 (7) | 2 (4) | 3 (8) | 2 (6) | 3 | 5 |
| NEEDLE | 0 (7) | 3 (2) | 1 (2) | 1 (2) | 2 (7) | 2 | 3 |

What it says, and does not:

- A1's bar, "a committed policy beats the plain shopper": **not met**. On VECTOR the plain shopper (which lands in
  STREAM in 10 of 12 runs) is level with or ahead of every committed one; on ANVIL only BLAST is ahead.
- **HOARD is weak** (2 of 12 on every ship). Its runs die in waves 8 to 11; the three of eight that pass wave 11
  then take no hits with overdrive on all the time. It buys economy before power.
- P3's bar (the ship's own family reaches its third effect in more than half the runs): VECTOR STREAM 11/12 yes,
  NEEDLE HOARD 7/12 yes, ANVIL FIELD 4/12 no.
- The ships are far apart (VECTOR 2 to 10, NEEDLE 0 to 3). They were at 56 / 44 / 25% before; nothing was done
  for it here.
- The oracle is still at risk of failing on every ship (the pressure check): best cell 10 of 12.
- These are policies that under-build. The person out-built every policy in s1 and s3.

**Page.** Shop: family names on each card (gold when it is the MAIN family), what the purchase would switch on,
"GROWS WITH" on weapon cards, KEEP and BAN under each card, a row of the five families with their parts, the MAIN
family's three effects, and one line on the family of the card under the cursor. Wave: the MAIN family and its
effects in the corner; the guard as a ring worn close and breaking outward when it takes a touch; the point-blank
ring; beams; a gold ring for SURGE; a dimmer second ring for AFTERSHOCK; a ring closing on a turret set down.
Four sounds added (`guard`, `surge`, `post`, `ban`); `tests/mix.cjs` passes. Scenes `shopBuild`, `famField`,
`famEdge`, `famHoard`, `famStream`, `famBlast`. Nothing here was shown to an outside reader (A8's bar).

**Found on the way.** A bulwark standing exactly on the ship turned to NaN (`turnToward` with no direction); it
could not happen in play before the guard made a body survive a touch. Fixed, and the test helper no longer
assumes an enemy outlives its first tick.

**Open after this build.**

- The plain shopper is not beaten by commitment; HOARD and (off VECTOR) FIELD and EDGE trail. A session should
  say whether the person finds a build to aim for before more tuning is done on policies that under-build.
- MINE as a second weapon clears 16 of 16; DEPOT doubles POST I; four items cost three to four clears when
  forbidden. None tuned.
- BOWSPRIT loses under every policy tried.
- The five weapons that do not defend the ship are weak alone. EDGE's guard is the only answer so far.
- Never measured: the ten new items one at a time; pairs of stackable items with the new ones (D4); the human-
  limited family shoppers on ANVIL and NEEDLE; whether the shop's new text can be read (A8).
- Difficulty is uncalibrated: no session on these rules. C1 is next after one.

**Ladder for the build (16 seeds, VECTOR, `reports/ladder.json`).** idle and greedy wave 1, fixed loop wave 3, pure
dodging wave 13 (6%); human-limited 13% plain, 25% hunting, 31% committed to STREAM, 56% committed to BLAST;
full-knowledge 69 to 88% plain (88% with fitted movement), STREAM 63%, BLAST 69%, FIELD 56%, EDGE 50%, HOARD 13%,
random 38%. **The build is easier than 07-roster for the policies** (plain full-knowledge 56% then, 88% now): no
dead offers, the lean and a free family's effects all add power, and nothing was taken away in exchange. Left as
it is until a session: the person cleared 07 at the first attempt, so the direction of a correction is known
(harder), its size is not. For the human-limited policy, committing to BLAST is the one case where commitment
beats the plain shopper (56% against 25%).

## After 09-families, first question (working copy `held`; never snapshotted): no crest for a family that cannot switch on

**The person's question on 09-families, before playing it (2026-11-16):** once the MAIN family is held, is it
right to aim for the other families? No: their effects stay off for the run. The right play is the MAIN family to
six parts, then cards for what they do themselves. The question showed two things wrong in the build:

1. **A trap.** Crests of the other families were still offered after MAIN was held. A crest only counts as a part,
   so such a card did nothing at all. Now `itemOk` refuses a crest of any family but MAIN once MAIN is held
   (before that it can still help a family overtake). Rules test added (288 checks).
2. **The shop invited the reading.** The other families' gauges kept filling in the same colour. After MAIN is
   held they are drawn dim and marked OFF.

`tests/parity.cjs` prints `7ee83486` (was `c4cbebc3`): the shop's pool changed, so runs differ from 09 after the
first held shop. Rerun on these rules: tests, parity, the ladder. **Not rerun**: `reports/families.txt`,
`reports/ablation.txt` and the A3 table, which are from 09-families; the change removes cards no shopper valued
above the lowest, but that was not measured.

Still open from the question: nothing on screen says "held" means "the others are closed for good" until the
cursor is on a card of another family. An outside reader has not seen the shop (A8).

## 10-deepen (build `deepen`): the family has no last step

**The person's second question on 09-families, before playing it (2026-11-16):** the MAIN family can have its six
parts within five waves; does it then stop mattering to the build? Measured on the working copy `held` (12 seeds,
VECTOR): the STREAM shopper had its third effect after wave 5 (median; 3 to 6) and made 34 purchases after it; the
plain shopper after wave 7, 34 after; the others after waves 10 to 12 with 13 to 36 after. So yes: from there a
purchase was judged as before the families existed. Recorded as backlog A9. Of three candidates the person chose
to have (a) built before the first session: every further part makes the MAIN family's effects larger.

**What was built.**

- **Sizes.** Each of the fifteen effects has a size that grows with the parts of the MAIN family and a bound
  (`famFx` in `core.js`; rules tests hold the bounds and that a seventh part changes ten of fourteen sizes):
  FOLLOW-THROUGH kills flown through (1, +1 per two parts, 8 at most), CROSSFIRE bullets behind (1, +1 per four,
  4), STORM further targets (1, +1 per five, 3); burst share of the victim's health (15% + 2.5% per part, 60%),
  AFTERSHOCK strength (40%, +10% per part, 100%); GARRISON turrets standing (1 + half the parts, 8), beam damage
  (+25% per part, x4), SOWER interval (240 ticks, shorter by a quarter per part, 60); GUARD's return (4 s, 0.33 s
  less per part, 1 s), the POINT BLANK ring (110, +8 per part, 190), BLOOD GUARD's return (0.5 s, less per part,
  0.1 s); SURGE's ring (160, +10 per part, 280), GILDED's bolt (+25% per part, x4), MOTHERLODE (x2, +0.25 per
  part, x4).
- **First form, crests without a cap: not kept.** Shoppers that valued crests highly still ended with 5.7 to 6.5
  parts (STREAM 11.6, from its own twelve kinds), and 6 to 12% of late purchases enlarged the family: a crest came
  up in one offer in fifteen or so and cost over 500 by wave 12. A card that may not appear is not a decision made
  in every shop.
- **DEEPEN, kept.** A fourth button beside REPAIR, REROLL and NEXT WAVE: one more part of the MAIN family, on sale
  in every shop once there is a MAIN family, 50 coins at wave 1 prices and 22% dearer each time. It also carries a
  family to its next effect and to being held. Crest cards are gone; B1's sink is now this.
- **STREAM's steps lengthened** after the first measurement: with twelve kinds of its own it reached depth without
  paying (the shopper that never deepens cleared 12 of 12 with 10.7 parts).

**Evidence (12 seeds, VECTOR; default shopper / one that never deepens / one that deepens at every chance).**

| | clears, default | never | parts at the end, default | never | late purchases that enlarge the family, default | never |
|---|---|---|---|---|---|---|
| STREAM | 11 | 9 | 17.5 | 10.4 | 29% | 9% |
| BLAST | 7 | 8 | 12.4 | 6.3 | 25% | 5% |
| FIELD | 7 | 8 | 11.1 | 4.9 | 25% | 4% |
| EDGE | 4 | 4 | 10.3 | 4.5 | 19% | 5% |
| HOARD | 7 | 3 | 15.6 | 5.3 | 29% | 6% |

Deepening at every chance: BLAST 3 of 12 (2 before STREAM was changed; FIELD 1, EDGE 0, HOARD 0 on that earlier
measurement): the hull and the guns go unbought. "Late" is the shops before waves 11 to 19. The third effect now
comes after waves 4 to 8 for every family (12 of 12 runs), earlier than before, because DEEPEN reaches it.

What this says: depth is a trade the shoppers make in a fifth to a third of late purchases, it helps STREAM and
HOARD, changes nothing for BLAST, FIELD and EDGE within noise, and loses when overdone. **A9's bar (above a third
of late purchases) is not met**: 19 to 29%. Human-limited, committed to BLAST: 2 of 12 here against 9 of 16 in the
ladder of 09-families; different seed counts, not explained, not looked into.

`tests/parity.cjs` prints `6698bf90`. Rules tests 283 (the crest tests went, the size and DEEPEN tests came).
The figures of the 09-families section (matrix, ablation, ladder) are from before this change; the rerun is below.

**The rerun on 10-deepen** (`reports/families.txt`, `reports/ablation.txt`, `reports/ladder.json`).

Clears of 12, full-knowledge, each ship against each family's shopper (in brackets: third effect reached):

| | STREAM | BLAST | FIELD | EDGE | HOARD | plain | random |
|---|---|---|---|---|---|---|---|
| VECTOR | 11 (12) | 7 (6) | 7 (4) | 4 (4) | 7 (5) | 11 | 2 |
| ANVIL | 5 (12) | 7 (9) | 3 (6) | 7 (10) | 3 (6) | 5 | 3 |
| NEEDLE | 4 (12) | 2 (4) | 2 (3) | 0 (3) | 8 (11) | 2 | 5 |

- **Each ship now has a different best family**: VECTOR STREAM, ANVIL BLAST or EDGE, NEEDLE HOARD (8 of 12 where
  its plain shopper clears 2). For NEEDLE and ANVIL a committed shopper beats the plain one; on VECTOR the plain
  one is itself a STREAM build and ties with it. ANVIL's own bias (FIELD) is its worst family with HOARD.
- Dead offers 0.0% everywhere; coins left on leaving a shop 53 to 144 (was 55 to 309): DEEPEN takes them.
- Ablation (VECTOR, plain 11 of 12): HEAVY ROUNDS 6, HOT SHOT 7, SPLITTER 7, OVERCLOCK 8, PLATING 8, SEEKER 8;
  the rest 9 to 12. All of the first four are STREAM or damage for a STREAM build. A2's bar still not shown.
- Ladder (16 seeds, VECTOR): idle and greedy wave 1, fixed loop wave 3, pure dodging wave 12.5 (0%);
  human-limited 13% cautious, 50% going for shards, 50% hunting, 63% committed to STREAM, **13% committed to
  BLAST** (56% on 09-families: with DEEPEN on sale this shopper ends with 9 parts and too little hull; the
  human-limited policy cannot afford what the full-knowledge one can); full-knowledge 88 to 94% plain or STREAM,
  BLAST 56%, FIELD 56%, HOARD 44%, EDGE 38%, random 19%.
- **VECTOR with STREAM is too easy for the full-knowledge policy** (94%), and easier than 07-roster (56%). Left
  for C1: the pressure check holds on the other fourteen cells of the matrix, not on that one.

## Session s4 (build 10-deepen) and 11-clear (build `clear`)

`tmp/playtests/swath/s4/swath-deepen-20261115-2345.zip`: 1 run, seed 723702, 36,175 ticks (10:03, 45% of it in
menus). The zip names its build `deepen` with source `game`: the page was not opened from a path the kit reads as
a snapshot. `tools/replay.mjs` therefore refuses snapshot `10-deepen` by name. Replayed on a copy of that snapshot
labelled `deepen` (the working copy's rules files were byte-identical to it): **all 603 hashes match**, so the run
is evidence about 10-deepen.

VECTOR; **died in wave 10** to a chaser; score 3,008,720; 30 hits (24 chasers, 3 splitters, 1 charger, 1 bulwark,
1 unattributed); 2,164 of 3,625 shards (60%); 17 purchases, 1 DEEPEN, 0 bans, 5 repairs, 1 reroll. Build at the
end: PULSE III, POST III, BLADES III, MORTAR I; FRAGMENTS, LONG BARREL x3, PIERCER x2, SPLITTER, FAR SIGHT;
STREAM main with 8 parts; hull never above 10; ship speed 90% (two PIERCERs) against chasers at 82% of the ship's
base speed by wave 10. Damage: PULSE 10,361, POST 9,408, MORTAR 2,522, BLADES 2,244, FRAGMENTS 960.

**The person's comment**: the balance feels good. As a cause of death, is "being on a pink arrow's spawn point and
being caught" standing out?

**Finding 1 (the question): yes.** Probe over the replay, each hit against where its attacker appeared and when:
**14 of 29 attributed hits came from an enemy that appeared within 150 of the ship, 10 of them within 0.3 seconds
of its appearing** (7 within 0.1 s); 21 of 29 from an enemy on the field under 2 seconds. Cause: a pack's place is
fixed by the campaign and takes no account of the ship, and an enemy can hurt on the tick it appears; the ring
that announces it lasts 0.83 s and, in a crowd and with the view showing 64% of the field, is not a warning one
can act on. Speed was not the cause: early on the ship was 36% faster than a chaser and the hits were the same
kind (waves 3 to 6); by wave 10 it was 11% faster, which makes any such hit harder to leave but does not make it.
This is a failure that reads as arbitrary, in the tuning list of the repository's instructions.

**Changed (11-clear): nothing appears nearer the ship than 150.** A spawn ring nearer than that is pushed out to
150 as the ship moves, along the wall where a wall is in the way, so the ring drawn is still where the enemy will
be. The campaign's schedule is untouched; only places near the ship move. Not taken: a time after appearing in
which an enemy cannot hurt (it would also protect an enemy the ship flies into far from its ring, and needs a
drawn state for thousands of chasers); a longer telegraph (slows every wave). Rules tests: 31 arranged positions,
corners and walls included, least distance 150. `tests/parity.cjs` prints `1dac75b7`.

**Finding 2: DEEPEN was bought once.** One in 18 purchases, at wave 8, when STREAM was at five parts; the third
effect came from it. A9 cannot be judged from a run that ended at wave 10: its bar is about waves 11 to 19.

**Finding 3: hull.** Maximum hull stayed at 10 for ten waves with 5 repairs; no PLATING. The simulated plain
shopper values PLATING by the wave; the person did not buy it. Not a defect; it is where the run was lost besides
finding 1.

**Where the person sits (this run only; `tools/replay-stats.mjs`, same seed, 600 s of play):** hits per minute
3.0, the same as the cautious human-limited policy (3.0; shard-seeking 1.2, committed to STREAM 2.0, full
knowledge 0.1); shards per minute 215 against 571 to 774; purchases 16 against 27 to 30. Every policy was alive
at 600 s on this seed. **On this run the person is below the lowest human-limited policy**, where in s3 (07-roster,
NEEDLE) they cleared at the first attempt above every policy. One run each way: no rung fitted, C1 not done.
Difficulty stays uncalibrated; the person's own judgment of this build is "good balance", and that outranks the
policies in either direction.

**Done with the comment and the findings:** finding 1 changed the rules (above). Balance left as it is, on the
person's word. Nothing else changed.

**The person's next question (2026-11-16): is the hull repair too cheap?** Yes. From the replay of s4, shop by
shop: REPAIR (+4 hull) cost 12, 14, 17, 20 before waves 2 to 5 with 121 to 448 coins held and the cheapest card at
45 to 77; from 2 of 10 hull a full repair was 45 coins, a tenth of the purse. A hit cost 3 to 5 coins of hull.
Per point of hull REPAIR was four to five times cheaper than PLATING, and ANVIL's half price was half of little.
**Changed in 11-clear: base price 12 to 30, rise per repair 20% to 30%.** The five repairs of s4 would have cost
about 340 coins instead of about 100 (14% of what was earned instead of 4%).

**Ladder, three builds (16 seeds, VECTOR, clear rate).**

| Policy | 10-deepen | + spawn rings slide away | + repair price (11-clear) |
|---|---|---|---|
| pure dodging | 0% | 19% | 6% |
| human-limited, cautious | 13% | 56% | 50% |
| human-limited, shard-seeking | 50% | 81% | 75% |
| human-limited, hunting | 50% | 75% | 63% |
| human-limited, STREAM | 63% | 81% | 88% |
| human-limited, BLAST | 13% | 50% | 50% |
| full knowledge, plain (three variants) | 63 to 94% | 75 to 94% | 88 to 94% |
| full knowledge, STREAM | 94% | 94% | 100% |
| full knowledge, BLAST / FIELD / EDGE / HOARD | 56 / 56 / 38 / 44% | 44 / 44 / 44 / 19% | 38 / 44 / 44 / 19% |
| random shopper | 19% | 50% | 50% |

- **The spawn change is a large easing for the human-limited policies** (13 to 63% became 50 to 81%): they do not
  read spawn rings at all (`warns: false`), so they were dying of exactly what the person described. The
  full-knowledge policy avoided rings already and hardly moves.
- **The repair price takes little of it back** (0 to 12 points, inside the noise of 16 seeds): the policies repair
  only below 60% hull and plate by the wave, so they were not living on cheap repairs. The person repaired five
  times in ten waves and bought no PLATING; for that way of playing the price matters more than this table shows.
- **STREAM on VECTOR clears 100% for the full-knowledge policy and 88% human-limited: the pressure check fails on
  that cell.** Not corrected here. The person judged 10-deepen "good balance" in a run that ended at wave 10 with
  half its hits from the cause now removed; how hard 11-clear is for them is not known, and the size of any
  correction should come from a run on it (C1), not from policies that were dying of something else.

Not rerun on 11-clear: `reports/families.txt` and `reports/ablation.txt` (from 10-deepen).

`tests/parity.cjs` still prints `1dac75b7` after the repair change: its policy buys no repair in the 20,000 ticks
it runs. The rules did change (rules test on the repair price; the ladder above).

## Session s5 (build 11-clear) and 12-gather (build `gather`)

`tmp/playtests/swath/s5/swath-clear-20261116-0116.zip`: 1 run, seed 664674, 22,229 ticks (6:10). Again named
`clear` with source `game` (the page was not opened from a path the kit reads as a snapshot; why is not known:
the link given was the snapshot's own). Replayed on a copy of 11-clear labelled `clear`, rules files
byte-identical: **all 371 hashes match.**

ANVIL; **died in wave 7** to a chaser; score 410,345; 30 hits; 951 of 1,167 shards (81%); 10 purchases, 1 DEEPEN,
3 repairs, 1 reroll; 197 coins unspent. Build: SCATTER II, PULSE III; REACTOR, BAIT, AMBER, MAGNET, BEACON, KEEL,
PRISM: seven HOARD items by wave 5, HOARD main with 8 parts, **no item that raises damage or fire rate** (both at
100% at the end). Damage: PULSE 2,051, SCATTER 1,846, SURGE 18.

**The person's comment**: the balance is fine. In this run the build was a mistake and firepower fell short. Or is
HOARD weak?

**Finding 1: both, and the second is the larger.** The firepower: 6.9 kills a second in waves 6 and 7, where the
simulated shoppers have 9 to 12. But the family did nothing at all for the run: **overdrive was on 14% of wave 1,
5% of wave 3 and 0% of every other wave**, and every one of HOARD's three effects ran only in overdrive. SURGE
dealt 18 points of damage in seven waves. Why overdrive never came: REACTOR and PRISM raise its mark by 38%
together, every hit halves the multiplier, and the run took 4 to 12 hits a wave from wave 4. So HOARD's effects
were a reward for already being ahead, bought with parts that add no power: a family that cannot recover. The
simulated shoppers showed the same from the start (2 of 12 on VECTOR and ANVIL in 09; the runs that passed wave
11 then took no hits): it was recorded as "HOARD trails" and not understood until this run.

**Changed (12-gather): HOARD pays for gathering, not only for overdrive.** SURGE's ring goes out once for every 25
shards taken, and in overdrive every 2 seconds as before. GILDED fires a bolt for every third shard taken, in
overdrive for every one. MOTHERLODE stays an overdrive effect. Not taken: lowering the overdrive mark for HOARD
(it would make overdrive permanent for NEEDLE, backlog C4); an item of damage inside HOARD (the family would
become STREAM with a different name). Committed HOARD shopper, 12 seeds, before and after: VECTOR 3 to 6 clears,
ANVIL 1 to 2, NEEDLE 9 to 10; SURGE is now 24 to 39% of that shopper's damage (was 1 to 7%). Human-limited on
ANVIL after: 4 of 12. ANVIL stays the weak ship for every shopper (plain 4 to 5 of 12).

**Finding 2: the spawn change did what it was for.** Hits from an enemy that appeared within 150 of the ship: 2
of 29 (14 of 29 in s4); from one on the field under 2 seconds: 11 (21).

**Finding 3: the ship could not outrun a chaser.** ANVIL (94%) with KEEL (-6%) flew at 3.34 a tick; chasers in
wave 7 with BAIT (+8%) at 3.24. Twelve hits in wave 6. Every one of those minuses is stated on its card, and the
person named the build as the mistake; nothing changed. Worth knowing for A7 and P2: on the slow ship two common
HOARD parts remove the ability to leave.

**Finding 4: DEEPEN bought once again** (wave 6). Two runs, neither past wave 10: A9 still cannot be judged.

**Where the person sits:** two runs on this layer, wave 10 on VECTOR and wave 7 on ANVIL, both below the cautious
human-limited policy (50% clears on 11-clear, VECTOR). The person calls the balance fine in both. No rung fitted:
both runs were lost to things since changed (s4: spawns; s5: a family that did nothing), so a rung fitted to them
would be fitted to those. C1 waits for a run that is lost or won on the game as it now is. C9 (VECTOR with STREAM
at 88 to 100% for the policies) stays open and untouched for the same reason, and because the person's word is
that the balance is right.

`tests/parity.cjs` prints `3063df15`. Rules tests 318.

**Ladder for 12-gather (16 seeds, VECTOR, `reports/ladder.json`).** Committed to HOARD: full-knowledge 19% on
11-clear, **50%** here; human-limited 38% (not measured before). Every other row is identical to 11-clear, as it
should be: no other policy holds HOARD as its MAIN family on VECTOR. Idle wave 2, greedy wave 1, fixed loop wave
3, pure dodging 6%; human-limited 50% cautious, 75% shard-seeking, 63% hunting, 88% STREAM, 50% BLAST;
full-knowledge 88 to 94% plain, STREAM 100%, BLAST 38%, FIELD 44%, EDGE 44%, random 50%.

## Judging items in batches (2026-11-16, no new build)

**Why.** The person asked whether judging every new element one at a time costs too much now that each judgment
takes long, and authorised an exception to the root `AGENTS.md` for this game if needed. The backlog has about
ten more weapons, ten items, twenty traits and nine ships ahead, each owed a judgment.

**Where the time went.** One run of the plain shopper takes 3 to 5 s; 85 to 99% of it is the rules' `step`, not
the policy. A profile put 39% in `buildGrid`, which emptied all 384 cells of the collision grid twice a tick for
about 35 enemies. It now empties only the cells it filled: runs are about 30% faster, and the parity hash is
unchanged (`3063df15`; the order inside each cell is the same). The rest is spread over bullets and enemies
(`forNear` 24%, `moveBullets` 19%, `updateEnemies` 13%); not pursued. The larger cost is the number of runs:
one item at 12 seeds is 24 runs and too noisy (below); at 96 seeds it is 192 runs.

**The screen (`tests/screen.cjs`).** Every run draws, for each item, whether the plain shopper bans it (a
quarter), prefers it (a quarter: worth 5 more, still below a weapon merge, never where the shopper refuses an
item to keep its hull) or treats it as usual, and the ship and the family it commits to; one least-squares fit
over all runs gives every item's "missed if banned" and "gain if preferred" with standard errors. New options:
`pref` in `bots.js` (no existing policy changes: same purchases, same parity hash), `prefer_X` and `want_X`
policies in the adapter.

**First design, not kept.** Each item banned, usual or *wanted at every chance* (the `want` probe's value 20), a
third each. With ten items wanted at once the shopper bought them ahead of weapon merges and hull: on VECTOR it
cleared 26% where the plain shopper clears 80%. It measured items inside a crippled shopper.

**Validation of the second design**, on VECTOR with no family (`SHIP=0 FAM=none`, the per-item method's own
setting). Reference: `element.cjs` at 96 seeds per arm. Evidence in `evidence/screen/`.

- The ten items of 09 (PAYLOAD to LODE): in the reference none is missed when banned by more than 0.3 waves, and
  preferring any of them gains nothing (+0.0) or loses up to 0.7 waves. Mean distance from the reference: screen
  at 960 runs 0.18 waves (missed) and 0.27 (preferred); per item at 12 seeds 0.14 and **0.83**, with errors up to
  2 waves (SNARE preferred -2.6 against -0.5; PAYLOAD -2.1 against -0.7; BEACON -1.6 against -0.2). The screen at
  240 runs is no better than 12 seeds per item (0.85 and 0.52). Correlations are low for every method because the
  true effects are about nothing: this set cannot tell methods apart by ranking.
- So five items the screen flagged were checked at 96 seeds too (reference → screen, waves): missed if banned
  HEAVY +1.4 → +1.8, SEEKER +1.6 → +1.2, SPLITTER +1.3 → +1.1, OVERCLOCK +0.6 → +1.3; gain if preferred HEAVY 0.0
  → +0.9, SEEKER +0.3 → +1.5, SPLITTER +0.5 → +1.0, LONG BARREL -1.2 → -0.8. Every sign agrees; "missed" agrees
  in size; **"gain if preferred" is overstated**, because the screen's shopper, with a quarter of all items
  banned, clears 47% where the plain one clears 83%, and a strong item has more room to help a weaker shopper.

**Cost.** Screen at 960 runs: 9 minutes for all 31 items, both arms. Per item at 96 seeds: 11 cells took 15
minutes, so all 31 items with both arms would take about 1.5 hours. Per item at 12 seeds: 4 minutes for 21
cells, but too noisy to decide on.

**Adopted** (recorded as an exception in this directory's `AGENTS.md`): items are screened together, and
confirmed at 96 seeds where the verdict rests on the size of an effect. Enemies, wave and rule changes and
non-shop traits are still judged one at a time.

**State probe (`tests/probe-buy.cjs`), not adopted as a judgment.** From saved shop states (3 ships x 6 seeds,
after waves 3 to 15) each item is given free, the next wave is played, and the wave is scored as coins earned
minus the price of the hull lost. 90 seconds for 84 states x 31 items. A half-pixel nudge of the ship moves a
wave's score by ±242 coins (twice the rms), so most items rarely clear that floor; a wave scored in coins favours
the economy (BAIT best in 45% of states, LODE third), and the "situational" flag fires on single states. Kept as a
tool for A4 (conditional items), where it needs several nudged replicates per gift or a shorter horizon before
its calls mean anything.

**Findings on the items themselves** (VECTOR, plain shopper; to be read with the backlog, not acted on yet):
none of the ten items of 09 changes a VECTOR run with the plain shopper by more than 0.7 waves either way; the
plain shopper is near its ceiling there (83% clears), so an item's value has to be judged on the other ships and
with the family shoppers, which is the screen's own setting (ship and family drawn). SEEKER, HEAVY and SPLITTER
cost 18 to 31 points of clear rate when banned (96 seeds) (A2's bar is 10): three must-buys for this shopper on
VECTOR. Preferring LONG BARREL costs 16 points.

**Never measured.** The screen in its own setting (ships and families drawn) against a reference; weapons in the
screen; the screen with a lower ban share (less bias, more noise). `reports/ladder.json` is older than `core.js`
and `bots.js` now; neither change alters a policy's result (parity and purchases identical), but rerun it before
the next hand-over as the backlog requires.

## The backlog split in three (2026-11-16)

At the person's question whether the backlog had grown too long: it was 411 lines, with the state of one item in
up to three places (the original tables, a status table, paragraphs added on the way), finished items still in
the tables, and standing working knowledge mixed with things to do. Now: `BACKLOG.md` (192 lines: where things
stand, what comes next, one table of open items with state and bar), `WORKING.md` (files, commands,
authorisation, judging an element, hand-over and play-session procedures, things that cost time) and
`BACKLOG_DONE.md` (finished items with what met their bar, the 07-roster evidence, ideas not to retry, why
section P exists). Item IDs are unchanged. Every ID of the old file is in one of the two backlog files.

## P2, the trait vocabulary (2026-11-16, in progress, no new build)

**What was built.** `TRAITS` in `core.js`: small rules a ship carries, written once for every ship. Restrict:
FIELDWORK (only FIELD weapons are sold), NO DOCK (no repairs), ONE OF EACH, SHALLOW (no DEEPEN). Convert: LIGHT LOAD
(+30% fire rate per empty slot), WOUNDED (+10% damage per hull missing, up to +150%), LONG ARM (pickup reach above
the ship's own becomes range), STRIPPED (hull above 10 becomes speed), MISER (+1% damage per 10 coins kept as a
wave starts, up to +100%), SLIPSTREAM (damage times speed squared). Switch: FROZEN (shards never fade, the bell
takes them all), CALM (a hit spares the multiplier, which fades twice as fast), FREELANCE (no bounty, tough kinds
drop double), STEADY (always in overdrive at a third of its strength), RESTLESS (guns fire only on the move, +40%
fire rate), HARVEST (the bell calls every shard in, shards fade 30% sooner). Shop: FIXED SHELF (no rerolls, items
20% cheaper), ARSENAL (weapons half price, items 30% dearer), THIRD FREE, LOYAL (MAIN family's cards 30% cheaper,
the rest 30% dearer), DEEP POCKETS (DEEPEN half price, rising twice as fast). A price of Infinity is what a ship
cannot buy. Traits live in `st.traits`, taken from a ship row's `traits`; no ship has any, and the hash leaves
them out when there are none, so the parity hash is unchanged (`3063df15`). Rules tests 318 to 355. The movement
policy keeps moving under RESTLESS (`evalDir`).

**Dropped: ANCHOR** (guns fire only while the ship stands still, at double rate). The policies were given a
reason to stand still (60 in `evalDir`); every shopper on VECTOR and ANVIL died by wave 8 (12 seeds each). Standing
still in a swarm is death, for a person as much as for a policy; a rework would have to fire at some rate on the
move, which is a percentage, not a rule.

**First measurement, not conclusive** (`tests/traits.cjs`, VECTOR and ANVIL, five family shoppers and the plain
one, 12 seeds, 35 minutes; `evidence/traits/traits12.txt`). VECTOR is at its ceiling: STREAM and the plain
shopper clear 12 of 12 under almost every trait, so the best family can change only by great harm. And every
trait is compared with one 12-seed baseline, so its chance error moves all comparisons together: on VECTOR BLAST
"gained" under 17 of 22 traits, on ANVIL HOARD gained under nearly all and BLAST lost under most. Per-family
differences there are about ±2.3 waves of noise. What held despite that: RESTLESS's cost never bites (the bots
always move: it is a free +40% fire rate); FREELANCE costs VECTOR 5 to 8 waves for every shopper (the bounty is
VECTOR's own +50%); THIRD FREE lifts every shopper alike (economy, not a direction); FIELDWORK moves the best
family on both ships; STRIPPED costs ANVIL 1 to 4 waves (its 18 hull becomes 10).

**Second measurement, running**: ANVIL and NEEDLE (neither at its ceiling), the five family shoppers, 24 seeds,
per-seed results kept so each difference has a standard error. The bar is read as a family-specific effect: a
trait passes when it moves one family against the others by more than twice that error.

**Second measurement** (ANVIL and NEEDLE, the five family shoppers, 24 seeds, 50 minutes;
`evidence/traits/traits24.txt` and `.json`). Read as each family's change minus the average change over the five,
against its standard error (about 1 wave). Passed (some family moved against the others by more than twice its
error, on some ship): FIELDWORK (ANVIL: STREAM -1.9), LIGHT LOAD (ANVIL: HOARD +2.4, BLAST -1.8), SLIPSTREAM
(ANVIL: FIELD -2.3, HOARD +2.4), FROZEN (ANVIL: FIELD -2.1; NEEDLE: STREAM +1.9, EDGE -2.0), STRIPPED (NEEDLE:
STREAM +2.2), STEADY (NEEDLE: STREAM +2.1, FIELD -1.9), ARSENAL (NEEDLE: STREAM +2.0), THIRD FREE (ANVIL: HOARD
+2.0, BLAST -1.5). Failed: the other 13. No trait moved NEEDLE off HOARD (it leads by 2 waves). With 210 such
tests at two standard errors about 10 pass by chance, so the 8 are candidates, not results.

**What the failures had in common.** Each acted on something every family uses alike (damage, fire rate,
coins, the multiplier, the shop's prices), so it lifted or sank all five together: WOUNDED (damage) +2.0 waves
on ANVIL for everyone, RESTLESS (fire rate, never bitten) +1.8, FREELANCE -1.9, NO DOCK -1.1. A trait that is
to decide a build has to act through a quantity one family leans on and the others do not.

**Changes.** Dropped: ONE OF EACH, SHALLOW, LONG ARM, CALM, RESTLESS, HARVEST, FIXED SHELF, LOYAL, DEEP POCKETS.
Reworked: WOUNDED (the hull missing widens blasts, 6% a point, up to 60%: BLAST), MISER (coins kept as a wave
starts widen the pickup reach, 1% per 10, up to 60%: HOARD), NO DOCK (no repairs; every 50 shards mend 1 hull:
HOARD), FREELANCE (no bounty; every turret standing at the bell pays 10 + 2 x wave: FIELD). Added, one per
family: TWIN BORE (every bullet gun fires one more, -20% damage: STREAM), DEMOLITION (blasts 40% wider, guns'
bullets 30% weaker: BLAST), FOUNDRY (+1 turret per POST and mine per drop, one slot fewer: FIELD), BRAWLER (+50%
damage within 110 of the ship, range -30%: EDGE), MAGPIE (each shard adds 2 to the multiplier, shards fade 30%
sooner: HOARD). 17 traits; rules tests 351; parity hash unchanged.

**Tool changes.** `tests/traits.cjs` now prints each family's own part of the change with its error and a PASS
or fail per trait; it keeps the no-trait baseline at 48 seeds in `evidence/traits/baseline-<key>-48.json`, keyed
by a hash of how a traitless run plays (six thousand ticks per ship and shopper), so editing a trait does not
throw the baseline away; traits play seeds `TSEED`+1 on (default 100), so a second run on other seeds is
independent of the first.

**Third measurement** (ANVIL and NEEDLE, 17 traits on fresh seeds 101 to 124, baseline 48 seeds; 44 minutes;
`evidence/traits/traits24b.txt`). Confirmed (the same family moved the same way as in the second measurement):
FIELDWORK (STREAM -1.6 on ANVIL, -1.8 on NEEDLE), SLIPSTREAM (ANVIL: FIELD -2.0), FROZEN (NEEDLE: STREAM +1.5,
EDGE -1.6). Not repeated, so the second measurement's passes were chance: LIGHT LOAD, STRIPPED, STEADY, ARSENAL,
THIRD FREE. Passed once, not yet repeated: FREELANCE as reworked (ANVIL: FIELD +2.3 against the others, and FIELD
becomes the best family; all families -4.2 because there is no bounty) and BRAWLER (ANVIL: HOARD +1.8, not the EDGE
it was aimed at). The rest act on every family alike: NO DOCK as reworked +2.7 on ANVIL and +2.5 on NEEDLE for
everyone (the policies did better without repairs and with gathering mending the hull), THIRD FREE +2.8 and
+2.5, FOUNDRY -3.2 on NEEDLE (one slot left), DEMOLITION -1.5 on NEEDLE. No trait moves NEEDLE off HOARD.

**What this says about the bar.** After three rounds and 31 designs, three traits are confirmed to steer a
family, and every one of them does it by taking something away from a family (FIELDWORK removes STREAM's guns,
SLIPSTREAM's damage falls on the slow FIELD builds, FROZEN takes shards from EDGE at the bell). A conversion or
trade that should favour a family moves it by under 2 waves, inside the noise, while a trait's effect on every
family alike is often 2 to 4 waves. Given alone to a ship, a single trait rarely changes which family does best;
the bar as written ("each ... changes which family's shopper does best") is not met and may not be the right
place for it: a ship is a start loadout, a shop bias and two or three traits together (P4), and P6 measures
whether ships differ. Put to the person before going further.

**The person's decision** (2026-11-16, asked with the figures above): P2's bar moves from the single trait to
the ship. Whether traits change a ship's best family is now part of P6's bar (each ship's traits change its best
family against the same ship without them), measured with P4's rows; P2 is closed as a vocabulary of 17 traits
with rules tests and a measured effect alone (README, "Traits"). Traits that showed no clear effect alone stay in
the vocabulary, for giving ships their strengths and weaknesses. Not taken: strengthening the traits until twenty
pass alone (each round costs about 50 minutes, with no sign of how many rounds); one shop restriction per family
(FIELDWORK's mechanism, the one that steers reliably, five times over).

## A8: the shop's family readout put to outside readers (2026-11-16, no new build)

**Method** (adapted from `gating-intent-legibility`: a static menu has no motion to predict, so no prediction
gate; its firewall rules kept). `tests/shop-frames.cjs` takes shop frames by a rule fixed in advance: four
shoppers (plain, BLAST, FIELD, HOARD committed), seed 1, VECTOR, the shop as it opens after waves 2, 5 and 9 (two
shoppers died before 9: 10 frames), plus a control (the four wave-5 frames with the family row, the HELD sentence
and DEEPEN's label blacked out), shuffled under neutral names; the key (MAIN family, parts, next threshold) is
written before any reader runs. One isolated reader (Sonnet) per frame, shown only its image, asked in order:
the build the loadout is committed to; what its next step needs and gives; what about the build it cannot read.
Answers and scoring: `evidence/a8/answers.md`.

**Round 1 (12-gather's readout).** Family named 10 of 10, controls 0 of 4: the family row carries it. Next
threshold 6 of 10. The misses were after the first effect: readers took each pip for a level with its own perk,
could not tell which named effects were on, could not read "+2" past six pips or "1/3" beside a second family,
and nothing said that past six parts the effects only grow.
**Round 2** (pips in pairs, "n HELD", "+2 PARTS: X", "AT 6: Y", "ALL ON"): next threshold 1 of 10. "+2 PARTS:"
read as a bonus or a current effect. Not kept.
**Round 3, kept** (six pips as before; "n HELD" / "n MAIN" / "n OFF" / "n" beside each gauge in place of "+2"
and "1/3"; the MAIN line: "ON: " before the effects that are on, "NEXT AT n PARTS: X", "AT 6 PARTS: Y", and at the
top "ALL 3 EFFECTS ON: EACH FURTHER PART MAKES THE EFFECTS LARGER"): family 10 of 10, controls 0 of 4, next
threshold 8 of 10; the two misses were the top state, whose last line was then reworded (not re-read).
A drawing-only change in `main.js`; parity hash unchanged, browser tests pass.

**Side finding.** On VECTOR the shoppers committed to BLAST and to HOARD both had STREAM held as MAIN by wave 5
(seed 1): VECTOR starts with PULSE (STREAM) and its shop leans to STREAM, and the committed shopper refuses other
families' new parts only when they would take MAIN, so its early STREAM purchases decide it. Every "BLAST on
VECTOR" or "HOARD on VECTOR" figure from the family shoppers may be a STREAM build: check `main` in
`families.cjs`'s output before reading those cells (A1, P6).

## E2: every item in the screen's own setting (2026-11-16)

`tests/screen.cjs 960`, ship and family drawn per run (mean wave 15.6, clears 26%; 12 minutes;
`evidence/screen/e2_960.txt`). Missed when banned, beyond two standard errors: DEPOT +1.2 waves (+8 points of
clear rate), MAGNET +1.0 (+12), HOT SHOT +0.9 (+9), SEEKER +0.9 (+10). Gain when preferred: SHORT FUSE +0.8;
LONG BARREL -0.8 (it costs to prefer it). Nothing else beyond its error (about ±0.33 waves).
- The ten items of 09: DEPOT pulls its weight, SHORT FUSE helps when preferred; PAYLOAD, FRAGMENTS, REACTIVE
  HULL, SNARE, BEACON, CHOKE, PRISM and LODE move nothing measurable either way for these shoppers. They are
  family parts, and a family shopper buys them for the count; whether their own effect matters is not shown.
  Verdict deferred: a rework or removal is a content decision (E2), recorded here, not made.
- E2's bar (no item bought by no shopper, none by all): GLASS CORE and BOWSPRIT are bought by no shopper (their
  weights in `ITEM_W` are 0); the rest are bought in 15 to 51% of the runs where they are neither banned nor
  preferred. None by all.
- A2's bar (no single item missed by more than 10 points): MAGNET (12 ± 3) and SEEKER (10 ± 4) at the edge in
  this setting; on VECTOR with the plain shopper SEEKER, HEAVY ROUNDS and SPLITTER were 18 to 31 (96 seeds). A2 is
  not met on VECTOR and borderline across ships and families.

## P4: a ship is a row (2026-11-16, no new build)

The three ships' own parameters became named traits with a `base` (set with the ship's base stats, before the
items, so every number is what the rows held): BOUNTY HUNTER (wave bounty +50%) and NO HOLD (no keeping offers)
for VECTOR, DRYDOCK (repairs half price) for ANVIL, HAIR TRIGGER (overdrive mark x0.7, +45% instead of +30%) for
NEEDLE. A row now holds base stats, traits, start weapons, shop bias and the build in a few words; the select
card is made from the row by `shipCard` (stats against the plain ship, traits by their `sign`). Traits are left
out of the state hash (they follow from the ship, which is hashed): the parity hash is still `3063df15`, the proof
that the change moved nothing. Rules tests 353: the old numbers hold; a fourth row pushed into `SHIPS` is picked,
plays with its traits, and gets a card. The only ship code outside the table is the silhouette (`shipPts` in
`render.js`; an unknown id gets VECTOR's). The ship-swap variant in the adapter now swaps the traits too.

## P6 on the three ships, with and without their traits (2026-11-16)

`NOTRAITS=1 tests/families.cjs`: the same matrix with the ships' traits taken off. 24 seeds each,
`evidence/p6/with.txt`, `without.txt`. Best family by mean wave (with → without): VECTOR STREAM 21.0 (24 of 24)
→ STREAM 16.5 (7 of 24), level with BLAST 16.1; ANVIL BLAST 19.2 → 18.4; NEEDLE HOARD 19.3 → 18.5. The traits
change how strong a ship is, not which family it wants: P6's bar for traits is not met, as expected of traits that
are old numbers renamed. **VECTOR's 24 of 24 with STREAM rests on BOUNTY HUNTER**: without its +50% bounty the
same shopper clears 7. C9 (VECTOR with STREAM too safe for the strong policy) and B2 (the bounty pays for not
gathering) are one question. Other P6 bars: the best family leads the second by 4.1 waves on VECTOR, 2.3 on NEEDLE,
1.3 on ANVIL (inside the noise); FIELD and EDGE are best on no ship. VECTOR's BLAST-committed shopper ends with
STREAM held in 9 of 24 runs, HOARD's in 11.

## Build 13-cache: the bounty is gathered (B2 with C9; the person's choice, 2026-11-16)

**Why.** With the ships' traits taken off, VECTOR's STREAM shopper fell from 24 clears of 24 to 7: the +50%
bounty carried it (history, "P6 on the three ships"). Switching the bounty off in-process: pure dodging died at
wave 4 on all 8 seeds, the cautious human-limited player at 3 to 5, the full-knowledge shopper at 5 to 10. The
bounty was not "a floor under a bad wave"; it was most of the early income, and it paid for surviving, not for
gathering. Paying it by share of shards taken was looked at and not taken: a pure dodger takes 20 to 44% of the
shards by passing near them, the cautious player 22 to 40%, so a share does not tell them apart. Put to the person
with the figures; they chose to try the bounty as shards to be gathered.

**Rule (BELL CACHE).** At the bell the bounty (same size: 25 + 10 x wave, x1.5 for VECTOR) is not paid; it is laid
on the empty field as large shards worth 5 coins each (`C.CACHE_V`), in three piles (`CACHE_PILES`), and the
field stays empty for 3 seconds (`CACHE_T` = 180 ticks) instead of 1.7. A cache shard adds 1 to the multiplier
like any shard, counts in `stats.cacheGot`, not in `stats.got`, and does not mend (NO DOCK) or fire GILDED's bolts.
Left lying, it is gone when the shop opens. FREELANCE (no bounty) lays none. Drawn as a shard twice the size with a
ring, in both renderers; the bell banner says "BOUNTY n ON THE FIELD: GO AND GET IT". The movement policy weighs a
cache shard by its value.

**First layout, not kept:** the cache spread over the whole field. The gathering policies took 20 to 37% of it in
3 seconds; VECTOR's full-knowledge shopper fell from 8 clears of 8 to 2. In three piles they take 40 to 60% (30 to
76), a pure dodger 0 to 23%.

**Results** (8 seeds per ship, then the ladder). Pure dodging dies by wave 4 to 8 on VECTOR and NEEDLE, 7 to 12 on
ANVIL (18 hull, half-price repairs): B2's bar ("dies by wave 6") is met on two ships of three. Ladder (16 seeds,
VECTOR): pure dodging wave 4.8; human-limited 6% cautious, 19% shard-seeking, 25% hunting, 38% STREAM, 56% BLAST,
13% HOARD; full-knowledge 50% plain, 75% STREAM, 44% BLAST, 19% FIELD, 31% EDGE, 13% HOARD (12-gather: human-limited
50 and 75%, full-knowledge 88 to 100%). C9's pressure check now holds: no strong cell clears every run. The game is
much harder for every policy; the person gathers more than the policies (s1, s3), and a session decides.
Ablation (12 seeds, `reports/ablation.txt`): the plain shopper 5 of 12; without HEAVY ROUNDS 1, SEEKER 2,
CALIBER, HOT SHOT or PIERCER 3.

Parity hash `f558a1cc`. Rules tests 356. The browser test's ban step now makes the card it bans an item first (the
card refilled after a purchase could be the weapon in use, which cannot be banned: the shop roll moved with the
cache's draws).

## Session s6 on 13-cache, and build 14-boss (2026-11-16)

**The session.** One run, VECTOR, seed 574195, cleared all 20 waves (22:42, score 272,105,440); stored under
`tmp/playtests/swath/s6/`; replayed on `tmp/snapshots/swath/13-cache`, build verified, 1362 hashes match. The
person: "the balance is good", and three points: the boss has too much health; wave 20 is easy (the person put it
down to C8, the boss wave's ordinary enemies, not yet done); REACTOR's minus seems to make overdrive hard to reach
afterwards.

**What the run shows** (`tests/session-probe.cjs`, `tests/od-probe.cjs`, a cache probe).
- Build: PULSE and LANCE with POST, DEPOT, HEAVY ROUNDS, LONG BARREL x2, SEEKER, PIERCER, OVERCLOCK x3, SPLITTER x2,
  REACTOR (wave 9), RICOCHET, AMBER, BEACON, KEEL, PRISM; 31 purchases, 2 repairs, 2 rerolls, 313 coins left at
  the end. 9 hits in the run, none from wave 13 on. Damage: LANCE 54%, POST 27%, PULSE 20%. Its build was in the
  matrix: a STREAM build, MAIN STREAM (P7).
- Cache: 1,801 of 3,572 gathered (50%), where the policies take 40 to 60%: the bell cache weighs on the person as
  on the policies, and the person calls the balance good.
- REACTOR: before it (waves 2 to 8) overdrive 0 to 40% of each wave; from wave 9 to 15, 0%. With the mark it had
  without REACTOR's +20% the multiplier stood above it for 25% of wave 9, 31% of 13, 17 to 18% of 14 and 15
  (an estimate: overdrive feeds the multiplier). The plus (+15% overdrive fire rate) never ran while the minus held
  it off. The person's reading is right.
- Boss: 36,000 health, a 97-second fight at 372 damage a second; wave 20 had 0 hits and 7.8 kills a second, wave
  19 150.6.
- Among the policies (`replay-stats`, the same seed): 0.4 hits a minute, between the full-knowledge plain shopper
  (0.1) and strong10 (1.4), far under the shard-seeking human-limited one (1.7); the human-limited players die by
  wave 12 to 16 on this seed. No rung fitted: the policies bracket the person on hits, and no difficulty decision
  waits on a finer place (C1 stays open; the person calls the balance good).

**Changes (build 14-boss).**
- REACTOR's minus is now IN OVERDRIVE ENEMIES ARE 10% FASTER (`odHaste`, a new stat, bound 0.5): both halves act
  only in overdrive, so it no longer keeps a ship out. The movement policy's enemy forecast includes it. PRISM has
  the same kind of minus (mark +15%) and was not raised by the person: left, noted (E2).
- Boss health 36,000 to 24,000 (about 65 seconds at the person's damage).
- C8, the boss fights inside a full wave: from 260 ticks into wave 20 (2.5 s after the boss lands), wave 19's table
  at 40% of its size, cycle after cycle, each laid out afresh with its own seed, until the boss falls. Measured
  (16 seeds): hits a minute wave 19 → 20, VECTOR STREAM 0.6 → 2.0, full-knowledge plain 0.7 → 1.7, hunting 1.6 →
  2.5, NEEDLE HOARD 1.3 → 2.5; shard-seeking human-limited 2.2 → 1.0 (3 runs) and ANVIL BLAST 7.8 → 5.1 lower. Of
  the runs that reach wave 20, 1 or 2 in 8 to 12 now end there (before: none). C8's bar ("the boss wave ends the
  most runs that reach it, more than half clear") is not met: it is harder, not yet the hardest.
- New finding: the fight lasts 11 to 20 s for NEEDLE's HOARD build and 40 to 150 s for VECTOR's: one boss health
  for builds whose damage differs tenfold (C3).
Rules tests 361 (the boss wave carries every kind of wave 19 from its start tick, about 40% of a wave-19 cycle, the
same every run; REACTOR's haste in overdrive only). The parity hash is still `f558a1cc`: its run stops at wave
10 and buys no REACTOR.
Ladder for 14-boss (16 seeds, VECTOR): pure dodging wave 4.8; human-limited 6% cautious, 19% shard-seeking, 31%
hunting, 38% STREAM, 50% BLAST, 13% HOARD; full-knowledge 50% strong10, 50% hunting, 44% plain, 69% STREAM, 44%
BLAST, 13% FIELD, 31% EDGE, 19% HOARD; random shopper 0%. (13-cache: STREAM 75%, hunting 63%; the boss wave now
takes some runs.) Ablation: the plain shopper 4 of 12.

**s6's shops, read afterwards** (a shop probe on the replay; the bars the backlog asked a session to show).
- A1: STREAM became MAIN in the second shop and was held after wave 4: the ship's start and bias, straight on.
- A9: six DEEPENs in all, at waves 10 and 12 and four before the boss (wave 19's shop); none in waves 13 to 18,
  where nine cards were bought. Of the late purchases (shops after wave 13 on) 4 of 14 enlarged the family, and all
  four were the last shop's leftover. The bar ("the person weighs DEEPEN against a card in late shops") is not met.
- A5 / B1 / B3: coins left on leaving the shops after waves 13 to 18: 491, 939, 399, 601, 609, 336, against late
  prices of about 200 to 300 a purchase; 1 to 3 purchases a late shop. Purse coming into the shop rose from 1,015
  (wave 13) to 2,214 (wave 18). Late income outruns what the shop gives to buy: B1's bar (purse at wave start under
  two purchases' price) is not met, nor B3's (4 to 6 purchases a late shop).

## Build 15-step: DEEPEN buys a change, and says which (A9, B1; 2026-11-17)

**The question** (backlog "What comes next", 2.1): in s6 coins piled up from wave 13 (336 to 939 left on leaving
each shop) and DEEPEN was bought only with the last shop's leftover. Where should late coins go: DEEPEN's price
curve, more to buy per shop, or less late income?

**What the policies do with late coins** (8 seeds, 14-boss rules, a per-shop probe; VECTOR). They spend almost
everything: 60 to 310 left on leaving a late shop, against the person's 336 to 939, with about the same purse
coming in (fam_stream 1,100 to 1,900 in waves 13 to 19; the person 1,015 to 2,214). They make 1.5 to 2.6
purchases a late shop at 330 to 620 a purchase; rerolls almost never. DEEPEN's share of late purchases: STREAM
0.20, human-limited STREAM 0.22, fitHunter 0.07. So late income does not outrun the shelf for a shopper that
values what is on it: the person's leftover is a choice not to buy, not a shelf that ran out (rerolls cost 17 to
25 late; the person rerolled twice in the run).

**Why DEEPEN was passed over.** For STREAM, the person's family, a part past the sixth moves a size at only some
steps: from 6 parts, `.+.+++.+.+...` (a dot: the part changes nothing the readout shows; through +1 per two parts,
CROSSFIRE +1 per four, STORM +1 per five). With the cursor on DEEPEN at such a step the shop said "NOTHING GROWS
AT THIS STEP; THE NEXT ONE DOES", and the button itself said only "DEEPEN STREAM" and a price. The other families
move something at every step up to about 14 to 18 parts, by small amounts that the button did not name either.

**Decision: late coins go to DEEPEN, and DEEPEN always buys something that can be seen.** It now buys as many
parts as the next change takes (an effect switched on, or a size in the readout that moves; `deepStep`, at most
`DEEP_MAX` = 12 parts looked ahead), priced part by part as before (`DEEP` x `DEEP_UP`^n for each part, x the
wave's inflation). The button names the change ("SWITCHES ON GILDED", "THROUGH 8 KILLS ..."), the cursor line
gives all of it ("2 MORE STREAM PARTS: THROUGH 8 KILLS / 4 BEHIND / 3 MORE"), and when every size is at its bound
DEEPEN is off the shelf ("ALL AT THEIR LIMIT"; before, it went on selling parts that did nothing). The family
sizes (`famFx`) are unchanged, so a part is worth what it was; only the step that does nothing is gone.
Options not taken: a wider shelf (four cards plus cheap rerolls were not the limit: the person did not reroll);
less late income (purchases a late shop would fall further from B3's 4 to 6); a cheaper DEEPEN (it was already
priced like a card, 240 to 300 at wave 15, and was passed over for what it bought, not for its price).

**Simulated shoppers after the change** (same 8 seeds). Their DEEPEN value is fixed (3, plus 6 when it reaches a
threshold and 2 otherwise), so they cannot show legibility; what they show is cost: a two-part DEEPEN is twice the
price, and their late share falls (STREAM 0.20 to 0.14, human-limited STREAM 0.22 to 0.13, fitHunter 0.07 to
0.06); coins left and purchases a late shop are unchanged within noise; clears 6, 3 and 4 of 8 before and after.
Whether the person now weighs DEEPEN against a card (A9's bar) is for a session.

Rules tests 364 (each of a HOARD run's DEEPENs moves the readout and is priced part by part; off the shelf at every
bound; STREAM at 5 parts buys one part and names STORM first, at 6 buys two). Parity hash unchanged (`f558a1cc`:
its run deepens only where one part was already a change).

Ladder for 15-step (16 seeds, VECTOR): pure dodging wave 4.8; human-limited 13% cautious, 19% shard-seeking, 31%
hunting, 38% STREAM, 50% BLAST, 25% HOARD; full-knowledge 56% strong10, 63% hunting, 44% plain, 56% STREAM, 50%
BLAST, 13% FIELD, 31% EDGE, 19% HOARD; random shopper 0%. Every cell is within 16-seed noise of 14-boss (STREAM 69
to 56, HOARD human-limited 13 to 25 are the largest moves, two to three runs). The ablation was started and stopped
unread: banning an item cannot be moved by how DEEPEN is bought.

**Verification by tier** (the person, 2026-11-17, asking whether verification had become too frequent). This
build's ladder and ablation were the hand-over routine, not the question: the change leaves family sizes, combat
and income alone, its bar is the person's choice in the shop (which the policies, with fixed shop values, cannot
show), and 8 seeds already showed clears unchanged. From now on what a hand-over measures depends on what the
change can reach (`WORKING.md`, "How much to measure before a hand-over"); this build is tier 2.

## Session s7 on 15-step (2026-11-17)

**The session.** One run, VECTOR, seed 532299, lost in wave 16 to a chaser (18:37, score 88,809,585); stored
under `tmp/playtests/swath/s7/`; replayed on `tmp/snapshots/swath/15-step`, build verified, 1117 hashes match. No
comment from the person beyond the instruction to go on with the plan.

**What the run shows** (session, shop and overdrive probes, and a probe of each late shelf).
- Build: STREAM, MAIN from the third shop, held from the fourth (A1: straight on, as in s6). PULSE III x2, LANCE
  III, MORTAR II; REACTOR (wave 2), LONG BARREL, PIERCER, HEAVY ROUNDS x2, BEACON, HOT SHOT, SEEKER, KEEL, RICOCHET,
  DEPOT x2, FRAGMENTS x2, OVERCLOCK, BAIT. 27 purchases, 2 repairs, **no reroll, no DEEPEN**, 2,567 coins unspent
  at the end. Damage: LANCE 44%, POST 26%, PULSE 23%. In the matrix (P7).
- **DEEPEN was not bought at 130 to 162 with 795 to 1,739 in the purse.** From wave 11 its button read "2 MORE":
  STORM's size label, which alone reads as "2 more parts". The 15-step change named the change in words that need
  the effect's name beside them. Fixed (below).
- **The leftover was partly saving.** Wave 12's shop: 795 in, nothing bought; wave 13: 1,607 in, POST III bought
  for 1,332 (a merge to IV). Tier-III weapons cost 1,250 to 1,580 late and were on the shelf at waves 13 to 15. B1's
  "coins pile up" is, for this person, coins saved for a merge: a choice the shop offers, not idle money.
- Hull 4 to 5 of 9 from wave 13 to 15, repaired once at wave 15; wave 16 took 8 hits. Overdrive 65% of wave 7,
  then 88 to 100% of waves 8 to 15 (C4: on VECTOR too, not only NEEDLE).
- `od-probe.cjs`'s "without REACTOR" column assumed REACTOR's old minus (mark +20%); since 14 the two are the same.
  Fixed in the probe; s6's figures, read on 13-cache, stand.

**Change (working copy, a tier-1 change: words only, parity unchanged).** Every family size reads on its own:
"2 MORE TARGETS", "BURSTS 30%", "AGAIN AT 40%", "4 TURRETS STAND", "A MINE EVERY 4 S", "GUARD BACK IN 2.7 S",
"GUARD IN 0.5 S AFTER KILL", "TOUGH DROP X2" (and unchanged: "THROUGH 5 KILLS", "2 BEHIND", "CUTS 125%", "RING
126", "RING 180", "BOLT 150%").


## P5's first ships: WARDEN (FIELD) and RAZOR (EDGE) (2026-11-17, working copy)

**Aim** (P5, A7, P6): FIELD and EDGE were the best family on no ship. One ship straight at each, built from the
trait vocabulary, measured against every family's committed shopper with and without its traits
(`tests/families.cjs`; `evidence/p5/`).

**Tried** (12 seeds, mean wave of the best and second family shopper, with traits):
- WARDEN 14 hull, speed 0.92, FIELDWORK + FOUNDRY, starts POST: FIELD 16.3, fitHunter 15.7, BLAST 15.0; clears 1 to 3 of 12.
  At 16 hull and full speed: FIELD 17.2, BLAST 14.8. Kept.
- RAZOR 9 hull, 3 slots, speed 1.15, SLIPSTREAM + BRAWLER, starts BLADES: BLAST 14.1 best, EDGE 12.8. SLIPSTREAM
  raises every gun's damage, so it lifts the family with the strongest damage effects (BLAST's bursts), not EDGE.
  At 12 hull, 4 slots: SLIPSTREAM + BRAWLER, BLAST 17.4 over EDGE 15.3; SLIPSTREAM alone, a tie (15.2, 15.3); BRAWLER
  alone, EDGE 15.6 over BLAST 14.9 (inside the noise).
- New trait **LIGHT FRAME** (+10% speed; blasts 30% smaller): speed is what BLADES and THRUSTER turn into damage,
  and the minus is BLAST's. With BRAWLER, speed 1.05: EDGE 15.6, BLAST 13.3. Kept; RAZOR also gets -10% pickup
  reach (every ship card has a minus; not re-measured alone).

**Adopted** (16 seeds; with traits → without):
- WARDEN (16 hull, 4 slots, FIELDWORK, FOUNDRY, POST, leans FIELD): FIELD 16.8 (4 clears) → 16.3; BLAST 14.9 →
  15.9. The traits widen FIELD's lead from 0.4 to 1.9 waves. The random shopper does as well as FIELD here (16.9,
  9 clears; 11.1 without the traits): with only FIELD weapons on sale, buying at random is a FIELD build.
- RAZOR (12 hull, 4 slots, speed 1.05, reach 0.9, BRAWLER, LIGHT FRAME, BLADES, leans EDGE): EDGE 15.1 (4 clears)
  → 9.9; BLAST 11.8 → 10.0. **Without its traits EDGE and BLAST tie; with them EDGE leads by 3.3 waves**: the first
  ship whose traits decide its family (P6's trait clause).

**Where P6 stands.** Best family: VECTOR STREAM, ANVIL BLAST, NEEDLE HOARD, WARDEN FIELD, RAZOR EDGE: every
family is best on one ship (the bar asks two). A7's bar (clear rates within 15 points) is not met: the new ships'
best shoppers clear 25%, VECTOR's 56% (15-step ladder). Not tuned up yet: strength across ships is a difficulty
question for C1 and the next ships.

Screen: five cards share the select screen's width (168 each), text wraps to the card; navigation wraps over all
ships. Silhouettes: WARDEN a squat shield, RAZOR a swept blade. The movement policy stands closer with BRAWLER.
Rules tests 366.

## A4 with E2: the items that moved nothing become situational items (2026-11-17, working copy)

**Why together.** E2 left eight items of 09 that moved nothing measurable (PAYLOAD, FRAGMENTS, REACTIVE HULL, SNARE,
BEACON, CHOKE, PRISM, LODE); A4 asks for items whose worth depends on the state of the run. Rather than remove
content (the person's decision), five of the eight were reworked into situational items, keeping their names and
family tags (so no build loses a part), and two were added. Judged as a batch (this directory's `AGENTS.md`).

| Item | Family | Was | Now (plus / minus) | Worth it when |
|---|---|---|---|---|
| PAYLOAD | BLAST | +25% blast radius / -8% fire rate | blasts 10% wider per hull point missing, up to 80% / -1 max hull | hull is low and blasts carry the build |
| FRAGMENTS | BLAST, STREAM | every blast throws 6 bullets | in overdrive every blast throws 8 / -12% radius (as before) | the build lives in overdrive |
| REACTIVE HULL | BLAST, EDGE | a hit sets off a blast, 110 wide, 2.5 chasers' health | the same, 170 wide, 6 chasers' health / -1 max hull | the ship is being hit |
| BEACON | FIELD, HOARD | shards near the floor fade half as fast | +6% damage per turret and mine on the floor, up to 60% / -6% speed | the floor is full |
| PRISM | HOARD | +2 multiplier per shard in overdrive / overdrive mark +15% | the same plus / out of overdrive the multiplier fades 30% faster | the ship stays in overdrive (the old minus kept it out: REACTOR's kind) |
| EMPTY RACK (new) | STREAM | | +30% fire rate per empty weapon slot / -10% damage | slots stay empty |
| GRUDGE (new) | EDGE | | +8% damage per hull point missing, up to 80% / repairs 50% dearer | hull is low and the ship does not repair |

SNARE, CHOKE and LODE are already situational (the floor, the distance, the wave's kinds) and stay as they were.

**Measured.** Screen (`tests/screen.cjs 960`, five ships drawn; `evidence/screen/a4_960.txt`): with the old fixed
weights PAYLOAD gains +0.68 waves when preferred (beyond two errors); REACTIVE HULL +0.41 missed (within);
BEACON, PRISM, GRUDGE about 0; EMPTY RACK -0.49 and -0.55, FRAGMENTS -0.55, LODE -0.59 missed (within, leaning
harmful). The fixed-weight shopper bought EMPTY RACK with its slots full and BEACON with nothing on the floor.
So the shopper now values the seven by the state (`itemValue`; `blind: true` keeps the fixed weights) and the
two are compared on every ship (`families.cjs 16 ... fitHunter,fitBlind`; `evidence/screen/a4_aware.txt`):

| Ship | state-aware | blind (fixed weights) |
|---|---|---|
| VECTOR | 17.8 (11 of 16) | 15.5 (7) |
| ANVIL | 15.6 (3) | 15.2 (1) |
| NEEDLE | 15.3 (1) | 15.0 (1) |
| WARDEN | 14.9 (3) | 13.6 (1) |
| RAZOR | 10.7 (0) | 10.4 (0) |

A shopper that reads the state beats one that does not on every ship (+0.3 to +2.3 waves): as a group these items
change the best action. **Not shown**: each item alone in a state where it is best and in one where it is bad
(A4's bar; `tests/probe-buy.cjs` is too noisy for it as it stands), and whether each can be seen on screen
(PAYLOAD's and GRUDGE's sizes are in the stat line; FRAGMENTS and REACTIVE HULL have their own blasts and bullets;
BEACON's and EMPTY RACK's are only in the damage and fire-rate figures). Parity hash now `b5919df1`. Rules tests 379.

## C5, the hit spiral, read on the policies (2026-11-17)

`tests/spiral.cjs` (new): a hit's chance in the 5 s after a hit against any 5 s of wave time. 8 seeds: fitHunter
4.9 times, human20 4.8, the human-limited STREAM shopper 4.4. With a hit taking nothing of the multiplier
(`HITMULT=1`): fitHunter 6.9, human20 4.8. Hits cluster as much without the multiplier's loss: for the policies the
cluster is danger that comes in bunches (a pack, a wall), not a spiral through lost overdrive. No rule changed;
whether it is a spiral for the person (s5) needs the probe run on a recorded run.

## C4, overdrive, read on the policies (2026-11-17)

Share of wave time in overdrive (8 seeds, 15-step rules with the items above): fitHunter 0 to 67% by wave,
human20 0 to 56%; inside or under the bar's 30 to 70%. The person in s7: 88 to 100% from wave 8, with the
multiplier at 2 to 2.4 times the mark. Overdrive is free for a player who gathers like the person, not for the
policies. Options, put to the person (a feel decision): (a) the mark rises with the time spent in overdrive in a
wave (a heat that resets at the bell); (b) the mark follows the best multiplier of the last wave; (c) leave it:
the reward for gathering.

## Build 16-ships (2026-11-17)

Handed over: s7's label fix, WARDEN and RAZOR, the seven situational items, the shop's damage by source (A8: the
last wave's damage by weapon and effect, under the item list; the rules keep only run totals, so the page takes the
totals as each wave begins). Parity hash `b5919df1`. Rules tests 379. Ladder (16 seeds, VECTOR, main policies):
pure dodging wave 4.8; human-limited 6% cautious, 6% shard-seeking, 38% hunting, 44% STREAM; full-knowledge 50%
strong10, 69% fitHunter, 63% STREAM, 50% BLAST, 25% FIELD, 50% EDGE, 31% HOARD. fitHunter 44 → 69% is the
state-aware shopper; the rest is within 16-seed noise of 15-step. No ablation (this build's item question was
answered by the screen and the aware/blind comparison; `WORKING.md`, tier 4 asks for it: skipped as the screen
covers the same question, recorded here).


## A6, first enemy: the SAPPER (2026-11-17, working copy)

**Aim** (A6): an enemy that tests a floor build's weak side. Only the bulwark tested a build (against bullets).

**Rule.** SAPPER (pick shape: a diamond with a forward spike and a crossbar, `#ff7448`): 10 health (tough-kind
ramp), pace 1.9, 3 shards. It makes for the nearest turret or mine, takes it apart on contact (`sap` event; it
stops 40 ticks to do it), and a mine does not go off under it. With no floor it closes on the ship at 60% of its
pace. In waves 8 (4), 12 (6), 15 (8) and 18 (10); wave 8 introduced no kind before, so one new kind per wave
holds. Carried through the four places: frame and names (`TOUGH`, `NAMES`), both renderers, `react()` (sparks in
the ship's colour where the piece was, a ring in the sapper's), a sound (`sap`, a falling square pair, FEEDBACK
class; `test:mix` ok). Rules tests 383 (makes for the turret not the ship; takes it apart; takes a mine apart
without setting it off; 60% pace with no floor).

**Measured** (`element.cjs`, 16 and 24 seeds; WARDEN through the `ship_warden` and `wardenNoSapper` variants):
- VECTOR, 16 seeds, without → with: FIELD 12.9 → 12.6, STREAM 17.6 → 16.8, BLAST 16.1 → 16.4, fitHunter 17.8 →
  18.0: within the noise. Builds without a floor barely meet it.
- WARDEN, 24 seeds, FIELD shopper: 17.4 → **15.7** (8 → 6 clears of 24); the beams' share of damage falls (31% →
  23%): it takes what the build stands on.
- Does it change the best action? A FIELD shopper that goes for a sapper when one is near and there is a floor to
  lose: 16.8 (9 clears) against the plain FIELD shopper's 15.7 with sappers; both 17.4 without them. It recovers
  1.1 of the 1.7 waves. A first version that went for every sapper wherever it was did worse (15.8 against
  16.7, 16 seeds): leaving the floor to chase is the wrong answer, defending it near is the right one. Kept.
- The hunting policies (`HUNT`, the family shoppers) now count a near sapper while there is a floor; parity hash
  `37491a12`.
A6's bar (for each family a wave where its committed policy does worse than another family's) is not measured
per wave yet; the other two enemies (one against area builds, one against slow hulls) are still to come.

## A6, second enemy: SPORE tried and replaced by the DOME (2026-11-17, working copy)

**SPORE, not kept.** Meant to make area builds pay for area: a blast that touched it shook three small chasers
loose (at most three times); bullets killed it clean. Waves 10, 13, 16, 19. Measured (24 seeds, without → with):
BLAST on VECTOR 16.5 → 17.0, on ANVIL 17.8 → 18.3; STREAM on ANVIL 17.7 → 16.1. The opposite of the aim: the loose
chasers die in the next blast, drop shards and feed BLAST's bursts, so area builds gained from it.

**DOME, kept provisionally.** The bulwark's opposite: blasts, bursts, aftershocks, REACTIVE HULL and SURGE do
nothing to it; bullets, blades and beams do. 14 health, pace 1.3, 4 shards; a whole shell drawn in the shield
colour (the bulwark's covers only its front); a blast that glances off makes the shell flash (`shrug`, at most
every 45 ticks, a thin ping in the texture class). Same waves as SPORE. Rules tests 385 (three blasts do nothing,
a bullet does).
Measured (24 seeds, without → with): BLAST on VECTOR 16.5 → 15.5 (13 → 10 clears), on ANVIL 17.8 → 17.5; STREAM on
VECTOR 17.9 → 18.2. It presses BLAST and leaves STREAM alone, as meant, by about one wave: close to the noise.
**Not shown**: that it changes the best action (a BLAST shopper that values a bullet gun beside its blasts was
not built). Kept for the person to see in play; if a session shows nothing, it goes.

**Sound.** With domes in wave 13 the bell scene played louder under the hit: `test:mix` measured the hit 5.2 dB
over everything else (the bar is 6). Ducking the feedback bus under a hit was tried and does not show in that
measure (it renders "under" with the hit muted, so nothing ducks); reverted. The hit itself is now about 2 dB
louder (noise 0.55 → 0.68, saw 0.4 → 0.5, sine 0.5 → 0.62): bell 7.2 dB, wave 19 10.4, the busiest 6.4; no sample at
full scale.

## A6, third enemy: the HARRIER, tried and removed (2026-11-17)

Meant to test slow hulls: it went round to a point 150 behind the ship's heading at nearly the ship's speed (3.4,
growing with the wave), swerving round the ship rather than through it, and dived from there. Waves 14 and 17,
then 12, 14 and 17 with more health (6 → 10) and more of them. fitHunter, 24 seeds, without → with: ANVIL (slow)
15.5 → 15.5 and 15.5 → 15.7; NEEDLE (fast) 14.8 → 14.8 twice; VECTOR 16.7 → 17.0 and 16.7 → 17.2. Nothing; if
anything its shards helped. A body that comes in at the ship is what every chaser already is, and the guns that
kill chasers kill it. Removed from the rules, both renderers, the names and the tests. A threat to slow hulls
would have to be one the guns cannot answer by firing (A6 stays open on that point).

## C3, landmarks: the boss comes early in waves 12 and 16 (2026-11-17, working copy)

**Rule.** In waves 12 and 16 the boss arrives at a fifth of the wave, smaller (radius 34) and with less health
(`C.MINI`: 2,200 and 5,000; the last one has 24,000), with all its moves (stalk, ring of darts, the lunge, the
stun against a wall, the calls at each quarter). Killed, it drops its 80 shards and the run goes on; still
standing at the bell it leaves with everything else and pays nothing. Its health bar is the boss's. Waves 7 and 14
(the backlog's suggestion) each introduce a kind already; 12 and 16 introduce none, and 9 to 14 are where most runs
end. Rules tests 389 (it arrives with its health and size; killed it pays and the run goes on; at the bell it leaves).
`tests/mini.cjs` (new): per policy, runs that reach each, kills, fight length, hits from its arrival.

**Tuning.** At 4,000 and 9,000 from three tenths of the wave it was killed in 0 to 3 runs of 16 at wave 12 and 1
to 4 at wave 16: it came and went. At 2,200 and 5,000 from a fifth (16 seeds): killed in 4 to 7 of the 10 to 13
runs that reach wave 12, 3 to 7 of 4 to 12 at wave 16; fights of 17 to 25 s; 1 to 3.5 hits from its arrival.

**Effect** (24 seeds, without → with): fitHunter 16.7 → 16.4 (hits 15 → 19), human-limited STREAM 15.9 → 15.8,
BLAST 15.4 → 14.6. A little harder, within the noise. Not shown: a policy that goes for it against one that lets
it go (whether the 80 shards are worth the hits is the decision it is for).

## Build 17-landmarks (2026-11-17)

Handed over: 16-ships, plus the SAPPER (A6), the DOME (A6, provisional), the bosses of waves 12 and 16 (C3), a
louder hit sound, and H3's first cleanup (`EARLY`, `EARLY_STEP` and the offers' `sold` field removed: parity hash
unchanged). Parity hash `d9bab1a5`. Rules tests 389. Ladder (16 seeds, VECTOR, main policies): pure dodging wave
4.8; human-limited 0% cautious, 25% shard-seeking, 25% hunting, 50% STREAM; full-knowledge 44% strong10, 50%
fitHunter, 56% STREAM, 31% BLAST (the DOME ends 27% of its lost runs), 19% FIELD, 25% EDGE, 19% HOARD. Harder than
16-ships across the board (fitHunter 69 → 50%), within 16-seed noise cell by cell. No cell clears every run.


## Session s8 on 17-landmarks (2026-11-17)

**The session.** One run, WARDEN, seed 701943, **cleared all 20 waves** (21:38, score 103,897,405); stored under
`tmp/playtests/swath/s8/`; replayed on `tmp/snapshots/swath/17-landmarks`, build verified, 1299 hashes match. The
person asked whether the new enemies are set apart from the others and ask for different tactics.

**What the run shows** (session, shop, overdrive probes).
- Build: FIELD, MAIN from the second shop, held from the fourth. POST IV, MINE IV at the end; BEACON (wave 3),
  SPLITTER x2, SNARE, CHOKE, PRISM, DEPOT x3, OVERCLOCK x2, THRUSTER x3, CALIBER x2, CULLER, SHORT FUSE, PIERCER, HOT
  SHOT x2, EMPTY RACK, HEAVY ROUNDS. 33 purchases, 4 repairs, 2 rerolls, **3 DEEPENs** (waves 14, 17, 19; none in s7),
  771 unspent at the end; coins left on leaving the late shops 130 to 518. Damage: POST 65%, MINE 28%, CROSSLINK
  7%. 24 hits. In the matrix: WARDEN's FIELD cell (P7).
- Overdrive: 20 to 71% of waves 1 to 3, then 0 to 21% (0% in 12 of the last 15 waves): on WARDEN overdrive is not
  free; the C4 finding of s7 was VECTOR's STREAM build.
- The bosses: wave 12's killed after 27 s; wave 16's left at the bell; the last fight 29 s at 824 damage a second.
- A9: DEEPEN bought in three late shops, against a card each time it was bought (the first time the bar's
  behaviour is seen). B1: purse coming into the late shops 900 to 1,740, out 130 to 518: under two purchases' price
  in most late shops (the bar), not all.

## The person's question after s8: are the new enemies set apart, and do they ask for different tactics? (2026-11-17)

**From the run** (`tests/kinds-probe.cjs`, new: per kind, how many came, how they ended, life, the ship's distance
and whether it closed in, hits, kind-specific counts). On s8 (WARDEN, POST and MINE): SAPPER 28 came, all killed
in 2.5 s on average, **41 turrets and mines taken apart**; DOME 36 came, all killed in 3.0 s by the turrets'
bullets after shrugging off 45 blasts. The ship met both as it met the old kinds: within 150 of them 20 to 34% of
their life (others 7 to 29%), closing at 41 to 53 a second (others 3 to 101). Nothing in how the person played them
was different: the SAPPER did its harm, the DOME was an ordinary 14-health body to a build with bullets.

**Outside readers** (an isolated agent each time, given only frames; `AGENTS.md` authorises it). First reading,
on 17-landmarks: the SAPPER (orange pick) "same orange, same size, pointed as the charger; at speed I would treat
it as a charger"; the DOME (white ring round a core) "a stationary spawner or bomb", "looks like the player's
rings", "no visible weak side: I would not know where to hit it". Its whole white shell said "shielded all round",
the opposite of its rule (bullets passed).

**Changes** (working copy, build 18-kinds).
- SAPPER: pincers open forward instead of the pick; a dashed line in its colour to the turret or mine it is going
  for (`e.tx`, `e.ty`; drawn as an unlocked lunge line); tan (`#d2a679`, earth) instead of orange.
- DOME, reworked to ask for a tactic no other kind asks for: **shut, nothing hurts it; within 130 of the ship its
  shell opens** (`domeOpen`, `DO`). It keeps 220 to 300 from the ship, backing off slower than the ship can close,
  and throws two darts every 160 ticks (worth nothing, like a launcher's). A launcher is shot from afar; a dome has
  to be gone in on. Drawn as a core in two half-shells that split apart when open, no shield colour; near the ship
  a faint dashed ring shows the reach it opens within. Radius 17 (was 14).
  First version of the rework threw ordinary chasers: leaving it alone paid (their shards), and going in (16.2)
  was no better than leaving it (16.4). With darts: below.
- The hunting policies go in on a dome to inside its reach (`hunt` names `dome`); `fitNoDome` leaves it alone.

**Measured** (24 seeds, VECTOR, without domes → with): going in 17.1 → 17.1 (13 → 12 clears); leaving it alone
17.1 → **15.6** (13 → 8). The DOME costs 1.5 waves to a player who leaves it and almost nothing to one who goes in:
it changes the best action. The SAPPER (above, 16-17): defending the floor near it recovers 1.1 of 1.7 waves.

**Outside readers again** (two fresh agents on the reworked look). SAPPER: "trails dashed tethers to my cyan line
and nodes: it is draining my structure; I'd kill it quickly or move my line" and "defend the network against 7,
protect myself against 2": the tactic is read, and read as different from the charger's. DOME: open and shut told
apart ("the copies look different"), and with the reach ring: "I'd guess I have to go inside the circle to destroy
it; 3 and 5 have no such zone". Still paired at a glance: SAPPER with the charger in a crowd (small warm pointed
glyphs), DOME with the leech (small rings), bulwark with the boss (the same shield arc; meant).

Rules tests 392 (shut: a blast and a bullet do nothing; open within reach: a bullet does; backs off; throws darts).
Parity `cb775a87`. Ladder (16 seeds, VECTOR): human-limited 6% cautious, 25% shard-seeking, 6% hunting (it does
not go in on domes), 31% STREAM; full-knowledge 56% strong10, 63% fitHunter, 50% STREAM, 38% BLAST, 19% FIELD, 38%
EDGE, 25% HOARD.

## Session s9 on 18-kinds (2026-11-17)

`tmp/playtests/swath/s9/`; replayed on `tmp/snapshots/swath/18-kinds`, build verified, 1155 hashes match. One run,
RAZOR, died in wave 18 (to a chaser), score 271,223,260. Build: BLADES IV, SCATTER, POST V; THRUSTER x2, REACTIVE,
HOT x2, SNARE, CHOKE x2, GLASS, WEAK, EMPTY RACK, BEACON, DEPOT, PIERCE, OVERCHARGE, MENDER. 17 hits in all, none in
waves 11 to 15 and 17. Damage: POST 244k, BLADES 155k, SCATTER 63k.

**The person's comment:** some waves could be cleared without moving; such a build may exist, but one kind of enemy
that counters a ship standing still could be added.

**Measured** (`tests/still-probe.cjs`: share of each wave spent within 40 of where the ship was a second earlier):
waves 1 to 10 at 1 to 4%; wave 11 14%, 12 51%, **13 91%, 14 86%, 15 90%, 16 80%, 17 82%**, 18 46%; longest still
stretch 39 s (wave 13). No hits in 13, 14, 15, 17; overdrive 100%. The turrets, blades and SNARE killed everything
before it reached the ship, and the shards came to it: the core decision (go in for the shards or hold the line)
had gone. Nothing in the roster can reach a ship through its own ground: every threat is a body and every body
can be shot.

**Added: BORER** (waves 14, 17, 19: 4, 6, 6). Under the floor it is out of everything's reach (not among the
enemies: `st.moles`; no weapon, blast, mine or SNARE sees it) and touches nothing. It closes on the ship at speed
2.0; within 90 it marks the ship's spot and comes up there 60 ticks later, hitting a ship still within 34. Up, it is
an ordinary body for 170 ticks (it can be killed, and pays like a dome), then digs again and cannot mark for 60
ticks. The bell takes those under the floor. A ship that keeps moving is never where it comes up; a ship that holds
one spot is hit every time, whatever it has built round it. The answer is to move off and come back, which the
fortress can do, at the cost of standing still.

Drawn: under the floor, a small solid magenta ball with three dots trailing (first a small dashed ring: it read as
a spawn ring, which is dashed); marked, a filled ring of the hit radius where the ship was, brightening, with a
solid ring closing on it (an outsider read a dashed closing ring as "something will spawn on me"); up, a turning
four-point drill (`#e86cff`), fading as it sinks. Sound: a rising rumble at the mark (must be heard), a low thump
as it comes up (left out when it hits: the mix check found it under the hit), no sound going under (it would come
every few seconds). The hit sound is 0.5 dB louder (a hit at the bell among borers stood 5.9 dB over the rest).

**Does it counter standing still, and only that?** The bots cannot reach wave 14 on RAZOR or as a fortress from
scratch (they die by 7 to 11), so the person's own state was played on: from the s9 and s8 runs at the start of
waves 14 and 17, on the new rules (`still`: no input at all; `fortress`: holds the middle and leaves it only for
danger; `fortressBlind`: the same, not seeing the mark; with and without borers):

| from | still, no borers | still, borers | fortress | fortressBlind |
|---|---|---|---|---|
| s9 w14 | to wave 16 | **dead in 14** (4 borer hits) | to 19 (1 borer hit in 14) | to 17 |
| s9 w17 | clears | **dead in 17** (3) | to 18 | to 18 |
| s8 w14 | lives (6 hits) | **dead in 14** (8 hits, 3 borer) | lives, 0 hits | lives, 0 hits |
| s8 w17 | lives, 0 hits | lives, 3 borer hits | 0 hits | 0 hits |

On VECTOR over whole runs (24 seeds) the borer costs a moving policy nothing: `fitHunter` 17.1 → 17.0 waves, 12 →
12 clears; blind to the mark, 17.1 → 17.0. It changes the best action only for a ship that stands still, which is
what was asked. The bots' remaining borer hits came from being pinned against a wall in a crowd, where every move
out costs a hit (a bot first ignored the mark until 36 ticks before; then walked back into the circle for the
shards; its mark cost was raised to that of a lethal threat).

**Outside reader** (fresh agent, frames only): marked → "get out of the circle at once"; standing still and
building defences → "camping is being punished; I'd have to leave my position, lead the chain elsewhere and come
back later". Unsure whether the mark is fixed to the ground or follows the ship (one frame cannot show it). Read
the ball under the floor as a projectile or seeker rather than a creature, and unsure whether it can be shot;
guessed the leech's ring as its shape (the surfaced drill was not in the frames). Remaining glance-pairs it named:
leech with dome (small rings), the magenta ball among the pink chasers, the hive with the boss (size only).

Not changed: the waves where the person stood still are otherwise the same; the build that stands still still
exists (it must now step aside 4 to 6 times a wave in 14, 17 and 19). Never measured: a person meeting it.

Rules tests 400 (under the floor a blast does nothing; it marks the ship's spot; a ship still there is hit; one
that moved off is not, and the borer stands open to bullets; it digs again; the bell takes it). Parity `cb775a87`
(unchanged: the parity run ends before wave 14). Mix ok. Ladder (16 seeds, VECTOR): human-limited 6% cautious, 19%
shard-seeking, 13% hunting, STREAM 19%, BLAST 44%, HOARD 19%; full-knowledge 56% strong10, 63% fitHunter, 50%
STREAM, 31% BLAST, 19% FIELD, 38% EDGE, 25% HOARD (18-kinds: the same within 16-seed noise). No policy clears every
run.

## The rest of the backlog's open points (2026-11-17, build 20-arena)

The person, after the s9 report: overdrive is fine as it is (C4 closed, no change); finish what is not done: C2,
E1, E4, H2, a threat to slow hulls (A6) and B3. All tests (rules 422, both renderers, mix, display) pass; parity
`60aeea04` (the shop's pool and prices changed: every seeded run differs from 19).

**E1, weapons 7 → 12** (HOARD had no weapon of its own; now every family has at least two):

- GLAIVE (EDGE): thrown at the nearest, out for half its range and back to the ship, cutting each body once each
  way; grows with pickup reach (squared). Drawn as a turning white cross.
- ANCHOR (FIELD): piercing beams, up to four times as hard after 2 s without moving (`p.still`, `C.ANCHOR_T`).
- RAMPART (BLAST): bolts fired from the wall nearest what is within range of a wall, bursting on the first body.
- CENSER (HOARD): a stream at the nearest, times 1 + log2(1 + multiplier / 8).
- TOLL (HOARD, BLAST): a ring of fire round the ship every 14 to 6 shards taken (by tier). Gold ring.

Bar: each is some family's best weapon on some ship (`famw_<family>_<weapon>`: the family's shopper buying only that
weapon). First round (8 seeds): CENSER best HOARD weapon on ANVIL, NEEDLE (7 of 8 clears: the strongest cell
measured) and RAZOR; TOLL on VECTOR; GLAIVE, ANCHOR, RAMPART best nowhere (MINE, which is in both BLAST and FIELD,
beat them everywhere). Raised GLAIVE 2.2 → 3.2, ANCHOR 1.6 → 2.4 → 3.4, RAMPART 3 → 4.5 → 6 (cooldown 50 → 36).
Then: GLAIVE best EDGE weapon on ANVIL (12.1 waves against SCATTER 11.4, 8 seeds); ANCHOR best FIELD weapon on
RAZOR (9.0 against 8.2, 12 seeds); RAMPART level with MINE as BLAST's best on NEEDLE (12.7 waves both; 2 clears
against 3). MINE is still the best BLAST and FIELD weapon on every other ship. Bot fix found on the way: `WEAPON_W`
had no POST, so the plain shopper never put a POST in a free slot.

**A6, a threat to slow hulls: HOUND** (waves 13, 15, 18; 8, 10, 12). Straight at the ship and never stopping. First
version (health 9, pace growing with the waves like every kind): VECTOR 18.6 → 18.5, ANVIL 16.4 → 16.3, NEEDLE
17.4 → 17.2 (16 seeds): it died before it caught anything, as HARRIER did. Reworked: health 30, and a fixed pace of
96% of a plain hull's (faster than ANVIL at 94%, slower than VECTOR; it does not grow). Then (16 seeds, `fitHunter`):
**ANVIL 16.9 → 15.5 waves, 7 → 4 clears; VECTOR 18.8 → 18.9; NEEDLE 17.5 → 17.3**. It presses the slow hull and
nothing else. Drawn as two salmon chevrons, one behind the other; at a glance it is close to the charger's arrow
(not checked with an outside reader).

**B3, purchases per shop.** s9: purses of 2,000 to 2,800 left the late shops with one purchase each; cards cost about
270, a top merge 3,934: the person saved for merges. The simulated shoppers spent everything and still made 1.6, 2.0,
2.4 purchases per shop early, mid, late. The per-purchase rise (`DEAR` 3% of all prices per purchase of the run)
removed and the top weapon tiers made cheaper (`WPRICE` 270/650/1500 → 240/450/850): 1.9, 2.6, **4.2** for
`fitHunter` (8 seeds). Tried: `DEAR` 1% alone (3.2 late); with `INFL` 0.12 as well (3.6). Whether the person buys
more is for a session.

**E4, a second arena: PILLARS** (chosen on the ship select). Four pillars (radius 38): bullets stop on them; the ship
and every body but the boss go round them; nothing spawns inside one. Bar: the best family differs between arenas
(8 seeds): VECTOR open STREAM 18.3 / HOARD 18.4 / BLAST 17.5, pillars BLAST 16.0 / EDGE 15.5 / STREAM 14.4 (the bullet
family falls most); ANVIL EDGE best on both; NEEDLE HOARD best on both. The bots treat a pillar as a wall in the way.

**C2, levels after a clear** (five; chosen on the ship select; level n opens when level n-1 is cleared, kept in this
browser, `?levels=5` opens them all). Each level: finales 25% denser, every kind as tough as 0.7 waves later
(bosses +10%), repair 25% dearer. Clear rates, 16 seeds, VECTOR, level 0 to 5: `fitHunter` 75, 50, 31, 31, 13, 0%;
`humanHunter` 50, 31, 25, 13, 0, 0% (mean wave 16.0 → 12.5 → 11.2 → 8.9 → 6.7 → 5.3). The person has cleared level 0
on two ships; levels 4 and 5 are beyond every policy.

**H2.** The canvas now fills the window at the view's shape (it stayed at 960x700 on large screens) and holds as many
pixels as the screen shows there, up to twice the view (it was 960x700 always: blurred on a high-density screen).
Both renderers draw in view units (2D: a transform; WebGL: its targets follow the canvas size). `tests/display.cjs`:
800x600 to 2560x1440, density 1 to 2, resize while running, both renderers. Firefox and WebKit: downloaded, but they
need system libraries this machine lacks (newer NSS; GStreamer and others), which need `sudo`: **not run**.

**Ladder** (16 seeds, VECTOR, level 0, open floor): human-limited 19% cautious, 63% shard-seeking, 50% hunting, STREAM
63%, BLAST 31%, HOARD 44%; full-knowledge 75% strong10, 88% hunter, 75% fitHunter, STREAM 75%, BLAST 56%, FIELD 50%,
EDGE 50%, HOARD 50%; random shopper 13%. On 19-borer: 6 to 44% and 19 to 63%. **The game is easier at level 0**,
mostly from B3 (cheaper late shops buy more power); no policy clears every run (the pressure check holds), and the
levels give five steps above it. Not compensated: whether level 0 is now too easy for the person is for a session
(s8 and s9 were cleared or nearly, on the harder 17 and 18).

## Session s10 on 20-arena (2026-11-17)

`tmp/playtests/swath/s10/`; replayed on `tmp/snapshots/swath/20-arena`, build verified, 1167 hashes match. One run:
ANVIL, PILLARS arena, level 0, **cleared** all 20 waves, score 889,739,520, 24 hits (hull never below 8 of 11 to 18),
47 purchases (1 to 5 per shop; 4 in shop 9, 12, 5 in 19), 9,019 coins unspent at the end. Build: SCATTER V, PULSE
IV, GLAIVE V, LANCE V, TOLL V; BOUNCE x2 among 16 items. Damage: TOLL 397k (the most), LANCE 114k, PULSE 86k,
SCATTER 67k, GLAIVE 23k. Still 1 to 8% of every wave (moved throughout).

**The person's questions**, and what was done:

1. *Should shots bounce off the pillars as off the outer walls?* Yes: a bullet that bounces off the walls (BOUNCE)
   now bounces off a pillar too, spending a bounce (reflected about the pillar's normal); one without bounces still
   stops. (The person had BOUNCE x2 on PILLARS.)
2. *How are levels tuned?* They were: finales +25% per level, every kind as tough as 0.7 waves later per level,
   repair +25% per level, measured by the clear rates of two policies (above).
3. *Should prices stay fixed and enemies hit harder instead?* Yes: the repair term is gone (prices are the same at
   every level); each level makes every enemy faster instead (`LV_SPEED`, the HOUND included, which from level 1
   is faster than a plain hull).
4. *Should the old difficulty be level 0?* Yes: B3's cheaper shop had made level 0 much easier (ladder 19-63% /
   50-88%). Prices are kept (B3 holds: the person made 1 to 5 purchases per shop); the difficulty is bought back on
   the enemies: every kind is as tough as `RAMP0` = 1.0 waves later, at every level. Tried 0.6, 1.0, 1.4 (16 seeds,
   human20 / humanHunter / fitHunter / strong10): 25/38/38/44%, 0/25/56/69%, 19/13/31/25%; 1.0 is nearest 19-borer's
   ladder (noisy: 0.6 came out harder than 1.0 for the full-knowledge policies).

**Ladder at level 0** (16 seeds, VECTOR, open floor): human-limited 0% cautious, 0% shard-seeking, 25% hunting,
STREAM 38%, BLAST 19%, HOARD 19%; full-knowledge 69% strong10, 44% hunter, 56% fitHunter, STREAM 75%, BLAST 50%,
FIELD 38%, EDGE 19%, HOARD 38%; random shopper 19%. 19-borer: 6 to 44% and 19 to 63%. No policy clears every run.
Where the person sits: cleared on ANVIL in PILLARS at the easier 20-arena level 0, so above every policy there;
not placed on this build (no session yet).

**Levels**, first with the speed rule (toughness 0.7 waves and speed 5% per level, on top of `RAMP0`), clear rates
level 0 to 5: fitHunter 56, 31, 25, 0, 0, 0% (mean wave 16.6 → 3.5); humanHunter 25, 13, 6, 0, 0, 0%. Too steep: from
level 3 no policy clears, and level 5 ends in wave 3 or 4. Softened to 0.5 waves and 3% per level:
fitHunter 56, 25, 19, 13, 6, 6% (mean wave 16.6, 13.6, 12.8, 10.0, 9.1, 6.3); humanHunter 25, 19, 19, 0, 0, 0% (11.8,
11.5, 10.6, 6.3, 5.9, 3.6). Every level is lower than the one before for the full-knowledge policy and still
cleared by it. The person cleared 20-arena's (easier) level 0 with room to spare; levels are uncalibrated.

Rules tests 424 (a bouncing bullet comes back off a pillar; at level 3 prices are the same and enemies faster).
Build 21-level.

## Presentation group B: the templates (2026-11-17)

Drawing and sound only; `core.js` not touched. Parity `2b7fe5ad` before and after; rules 424, browser runs on both
renderers and `test:mix` pass. Done first because every element added to milestone 1 must otherwise be revisited
(`BACKLOG_PRESENTATION.md`, group B).

- **V4, the families' accents.** STREAM `#62e6ff` (the old shot cyan), BLAST `#4f9dff`, FIELD `#4dffa6`, EDGE
  `#e2f4ff`, HOARD `#b4ff4a`. Applied to bullets (a sixth number per packed bullet), mines, posts, shells, blades,
  blast rings by source, CROSSLINK, the GARRISON ring, the GUARD and POINT BLANK rings, the HUD's weapon line and
  MAIN readout, the shop's family names, card tags and weapon slots. A part of two families takes MAIN's accent when
  MAIN is one of them (`famOf`, `SRC_FAM` in `main.js`). Tried and changed: BLAST `#8f96ff` (lavender) read close
  to the SPLITTER's purple in a BLAST frame; moved to blue. HOARD's SURGE and TOLL rings were gold and are now lime:
  gold stays the shards' alone. Kept: gold pips for MAIN in the shop's gauges (what A8's outside readers read), and a
  gold underline under the MAIN family on a card (it was the gold colour of the whole tag). Not done: the ship's own
  outline is not tinted; no outside reader has tried to name a build from a frame (V4's bar).
- **U1, the icon grammar.** `render.js` `GLYPH` (30 glyphs in a unit box from seven stroke ops) and `ITEM_ICON`
  (item → raises, costs, condition). Weapons are drawn as on the field (PULSE three rows of dashes, MORTAR a shell
  arcing onto a dashed target, POST the turret's diamond, ...). On the card the icon sits beside the name; names
  over 10 letters shrink to leave it room. Seen on a sheet of all 45 icons and in shops with conditional items.
- **Two card faults found on the way and fixed.** RAMPART's gold line ("what buying it does to the family") was
  drawn at a fixed height and ran into its TAKES A SLOT line; it now follows the card's lines and is cut to what
  fits above the price. The shop said "EVERY PURCHASE RAISES ALL PRICES", untrue since `DEAR` became 0 in 20; it
  now says "PRICES RISE WITH THE WAVE AND WITH COPIES OWNED".
- **F3, the event contract**: `tests/events.cjs`, one row per event the rules emit (42) and per derived state (low
  hull, merge): sounds, what it shows, class (28 one-shot, 3 texture, 5 jingle, 6 silent with a reason). It fails on
  an emitted event with no row, a row for an event that is gone, a sound the row names that `react()` does not play
  for it, or a silent row without a reason (each failure checked by breaking a row on purpose).
- **S7, firing voices.** `audio.js` `VOICE`: one per weapon, timbre by family; `fire` now carries the weapon and
  its 70 ms gap is kept per weapon, so two weapons are two voices (the texture voice limit of 7 still caps the sum).
  Measured offline, each weapon firing every 70 ms, texture bus alone: -37 to -47 dB per voice (MORTAR and TOLL
  lowered after a first -34 / -36); all twelve at once -31 dB, peak -13 dB. `test:mix` unchanged in substance
  (texture wave 19 over wave 1: 8.1 dB, was 7.9; hits 6.8 dB or more above the rest). Not heard by anyone.
- **V3**: the template is a check (`tests/icons.cjs`): every kind in `ENEMIES` has a colour, a name for the hit
  display, an edge mark (`TOUGH`) and a branch in both renderers. The silhouettes themselves are unchanged and still
  unread by an outside reader.

Not measured: whether the accents survive bloom in the densest frames (F7's three scenes), whether a reader names a
build from a frame (V4) or a card from its icon (U1), and how the voices sit in a full late wave by ear.

## Milestone 1, first batch: ships 6 to 12, nine items, COFFER (2026-11-17)

Content first (this directory's `AGENTS.md`, third exception): each element got the cheap checks only; the
policy verdicts wait for milestone 1's balance pass. Parity `4926ae2a` (was `2b7fe5ad`); rules 471 (were 424);
`npm test`, `test:mix` pass. No snapshot, no play link (between milestones).

**Ships.** The plan of `BACKLOG.md` P5: one ship straight at BLAST (ANVIL reaches it but leans to FIELD) and one
that reaches each family sideways through a conversion, plus a generalist.

| Ship | Row | Meant to reach |
|---|---|---|
| CINDER | 14 hull, -4% speed; DEMOLITION, WOUNDED; MORTAR; leans BLAST | BLAST, straight |
| FLINT | 11 hull, -10% reach; SHATTER (new: a bullet's kill sets off a small blast, -15% damage); PULSE; leans STREAM | BLAST from STREAM |
| HARROW | 14 hull, +3% speed, -15% range; OUTPOST (new: a kill within 110 leaves a mine, one a second); SCATTER; leans EDGE | FIELD from EDGE |
| SKIFF | 9 hull, +8% speed; SHORT BARREL (new: range -40%, fire rate +50%); PULSE; leans STREAM | EDGE from STREAM |
| DREDGE | 13 hull, -5% speed, +10% reach; SPOILS (new: a blast's kill drops twice the shards, fading twice as fast); MORTAR; leans BLAST | HOARD from BLAST |
| GILT | 11 hull, -10% damage; COIN FIRE (new: +3% fire rate per 10 shards taken this wave, up to +60%); PULSE + CENSER; leans HOARD | STREAM from HOARD |
| DRIFTER | 10 hull, 5 slots; ARSENAL, NO HOLD; PULSE; leans to nothing | generalist |

Each new trait has rules tests, its bound included (SHATTER: at most 24 blasts a tick, and its blasts' kills never
shatter; OUTPOST: one mine a second; COIN FIRE: +60%, from nothing each wave). Each ship has a silhouette. The
ship select was rebuilt for twelve: a strip of tiles (silhouette and name) and one panel made from the row of the
ship under the cursor (five cards across no longer fit).

**Probe, 8 seeds, every family's committed shopper and `fitHunter`, with and without the traits**
(`evidence/m1/probe-*.txt`; best cell, clears of 8, mean wave):
- CINDER: BLAST 6/8 (20.3); without traits BLAST 4/8. Straight at its family, as meant.
- FLINT: STREAM 6/8 (19.9), HOARD 5/8, BLAST 4/8; without traits at most 1/8 anywhere. The trait carries the ship,
  but toward STREAM, not BLAST: not the sideways ship it was meant to be (yet).
- HARROW: EDGE 3/8 (16.9, top 8/8), every cell up 2 to 5 waves with OUTPOST. EDGE, not FIELD.
- SKIFF: STREAM 4/8 (17.4); without the trait 0 to 2/8. STREAM, not EDGE.
- DREDGE: BLAST 5/8, `fitHunter` 5/8 (19.0); HOARD 4/8 with SPOILS against 1/8 without: it moves toward HOARD.
- GILT, first row (start CENSER alone): the HOARD shopper bought 2 things in a run and died in wave 5; the trace:
  44 to 61 coins a wave, CENSER too weak to earn before the multiplier is up. Not a code fault: the opening. Changed
  to PULSE + CENSER: STREAM 5/8 (17.9), EDGE 5/8, HOARD 4/8.
- DRIFTER, first row (12 hull, PULSE + MINE, THIRD FREE): 48/48 clears with 1 to 4 hits a run, and 33/48 without
  the trait: a runaway in the base (MINE as a second weapon cleared 16/16 on 07). THIRD FREE changed to ARSENAL:
  44/48. Then MINE taken out and hull 10: EDGE 5/8 (16.9), the rest 0 to 2/8. Kept there.
- Read: every new trait changes its ship by 2 to 9 waves; of the five sideways ships, DREDGE moves toward its target
  and FLINT, HARROW, SKIFF go elsewhere. Not acted on: P6's verdict is the milestone pass's, at 12 or more seeds.

**Items** (nine; each with rules tests, an icon row, a bot weight set by hand): TRACER (+40% fire rate with nothing
within 150; -1 hull), HOLLOW POINT (+50% to an enemy not yet hurt; -10% fire rate), SHOCKWAVE (blasts throw chasers
back; -10% damage), POWDER (blasts +5% per 100 coins kept at the wave's start, up to +40%; -10% reach), NEST (+40%
fire rate within 150 of a turret; -6% speed), SCRAP (a mine that goes off drops a shard; -10% reach), SPUR (+40%
damage moving, -30% still), TALLY (+1% damage per 4 shards this wave, up to +50%; shards fade 10% sooner), GREED (a
shard in overdrive pays 2; out of overdrive the multiplier fades 20% faster). Probe (8 seeds, `fitHunter` and the
same preferring each, VECTOR): base 2/8 (13.4); SCRAP, SPUR, TALLY, SHOCKWAVE 3/8 (14.0 to 15.5); TRACER 1/8
(11.8); HOLLOW POINT 2/8; POWDER, NEST, GREED the base's median exactly: bought, and nothing for this shopper (NEST
needs turrets, POWDER coins kept, GREED overdrive). Inside 8 seeds' noise throughout.

**Weapon: COFFER** (HOARD's third): a stream at the nearest that spends a coin a volley and hits up to twice as
hard with 800 coins kept; an empty purse does not fire. A sink while the wave runs (B1). Probe, HOARD's shopper
buying only that weapon: on GILT COFFER 2/8 (9.9) against CENSER 4/8 (14.5); on NEEDLE 2/8 (10.5) against 3/8
(12.1). TOLL alone 0/8 on both. The shoppers spend the purse down, so COFFER fires weak or not at all: whether a
person keeps coins for it is a question for a session.

Mistake caught by the tests: GREED's comment put in the middle of the shard pickup line cut off the rest of the
line (`WORKING.md` warns of exactly this); six rules checks failed at once, fixed by a block comment.

## Milestone 1, second batch: ARC, BRAMBLE, three items (2026-11-17)

Parity `626f5b6a`; rules 490; `npm test`, `test:mix` pass.

- **ARC** (STREAM, fourth of its own counting POST): a bolt at the nearest that, on each hit, turns to the nearest
  body within 130 it has not hit yet and goes on; 2 to 4 jumps by tier. First version jumped back to the body it
  had just left (the nearest other body was often the one before); now a bolt remembers the bodies it has hit and
  passes through them. Bound: the jump count (rules test: a bolt with 2 jumps hits 3 bodies of 6 in a row).
- **BRAMBLE** (FIELD and EDGE): a patch of thorns (radius 50, grows with blast radius) left where the ship is every
  100 ticks; it cuts what stands in it every 12 ticks for 7 seconds; 2 to 6 patches stand, +1 per DEPOT. Drawn as a
  dashed ring with thorns turned in, brighter on the tick it cuts. Its damage is no bullet's, so SHATTER does not
  take it.
- Items for the three sideways ships that went to another family in the first probe: TINDER (BLAST and STREAM;
  bursts and shatters 40% wider, -10% fire rate) for FLINT; CALTROPS (FIELD and EDGE; mines within 110 of the ship
  hit 50% harder, -6% speed) for HARROW; STRAFE (EDGE and STREAM; +30% fire rate moving, -20% still) for SKIFF.

Content after milestone 1: 12 ships, 15 weapons (STREAM PULSE, LANCE, ARC and POST shared; BLAST MORTAR, RAMPART and
MINE and TOLL shared; FIELD POST, ANCHOR, BRAMBLE and MINE shared; EDGE SCATTER, BLADES, GLAIVE and BRAMBLE shared;
HOARD CENSER, COFFER and TOLL shared), 45 items. The milestone's balance pass follows.

## Milestone 1's balance pass (2026-11-17), build 22-m1

The root rule applied to every element added since 21-level (this directory's `AGENTS.md`, third exception).
Evidence in `evidence/m1/`. Parity of the build handed over: see the end of this section.

**Ships, every family's committed shopper, 12 seeds** (`families.cjs 12`, with and without traits). Best family
with traits (mean wave; lead over the second): VECTOR STREAM 18.9 (5.1), ANVIL EDGE 18.0 (1.8), NEEDLE STREAM 15.2
(0.6), WARDEN FIELD 17.3 (2.2), RAZOR EDGE 13.7 (3.1), CINDER BLAST 20.3 (3.0), FLINT STREAM 18.9 (3.4), HARROW EDGE
19.2 (5.3), SKIFF EDGE 15.7 (1.0), DREDGE EDGE 17.5 (0.4, BLAST 17.1), GILT STREAM 17.5 (4.4), DRIFTER BLAST 17.3
(0.2; `fitHunter` 19.1).
- P6, each family best on at least two ships: STREAM 4, EDGE 5, BLAST 1 (2 with DRIFTER's tie), FIELD 1, **HOARD 0**
  (NEEDLE, HOARD's ship until 17, now leans STREAM by 0.6: inside the noise). Not met.
- P6, traits change direction: on SKIFF (FIELD without, EDGE with), DREDGE (BLAST without, EDGE with, by 0.4) and
  GILT (HOARD without, STREAM with: its sideways move, as designed). They widen the lead on WARDEN, CINDER, FLINT,
  HARROW (FLINT 0.8 to 3.4, HARROW 1.3 to 5.3).
- Sideways ships against their targets: GILT reaches STREAM (met); DREDGE leaves BLAST but for EDGE, not HOARD;
  FLINT stays STREAM (BLAST, its target, its worst: 11.7); HARROW stays EDGE (FIELD 13.9); SKIFF reaches EDGE (its
  target; it went STREAM in the first 8-seed probe, before STRAFE).
- A7 (clear rates within 15 points): best cells range from RAZOR 2/12 to CINDER and HARROW 9/12. Not met. RAZOR is
  the weak ship again (it was 25% with its best shopper in 17).
- Kept: all seven ships. They differ (P6's no-two-alike half is met for best family plus traits on five of seven)
  and the misses are listed for the next milestone: HOARD has no ship, RAZOR is weak, FLINT and HARROW do not reach
  their targets.

**Items** (`screen.cjs 960`, 45 items, ±0.38 waves): nothing new separates in the mixed setting. Flagged and
confirmed at 96 seeds on VECTOR's plain shopper (`element.cjs 96`):
- SHOCKWAVE: 35 / 35 / 34 clears (base / banned / preferred); on CINDER at 48 seeds 23 / 23 / 21. Moves nothing.
  Reworked into IMPLOSION (blasts pull the chasers they leave toward their centre, so the next blast meets a
  packed crowd): on CINDER 23 / 23 / 22, hits up from 23 to 28. **Removed** (twice nothing).
- TINDER: on VECTOR 35 / 34 / 27 (preferred costs 7 clears: its -10% fire rate with no small blasts to widen); on
  FLINT at 48 seeds 11 / 9 / 13. **Kept**: a bad purchase in one state and a good one in another (A4's bar), noisy.
- The rest of the new items (TRACER, HOLLOW POINT, POWDER, NEST, SCRAP, SPUR, TALLY, GREED, CALTROPS, STRAFE):
  bought in 18 to 33% of the screen's runs, no measurable effect in the mixed setting; STRAFE is the one whose ban
  costs the plain shopper most in the ablation (3/12 against 6/12, 12 seeds). **Kept provisionally**, as E2's older
  items were: each is situational to some ship, and their verdicts per ship are the next milestone's (the screen
  draws ship and family at random, which dilutes a situational item).
- Ablation (VECTOR, `fitHunter`, 12 seeds): HEAVY ROUNDS, SEEKER, OVERCLOCK still the must-buys (2/12 banned
  against 6/12; A2), STRAFE 3/12. GLASS CORE and BOWSPRIT still bought by no shopper (E2).

**Weapons** (E1: each the best of some family on some ship; the family's shopper buying only that weapon, 8 seeds):
- ARC, first numbers (cd 34, damage 1.4, 1 to 3 bolts): last on VECTOR (9.0) and FLINT (13.0). Reworked (cd 18,
  damage 1.5, 1 to 5 bolts): best STREAM weapon on VECTOR (16.0 against LANCE 12.6, PULSE 12.3), second on FLINT
  (16.4 against PULSE 21.0). **Kept.**
- BRAMBLE, first numbers (damage 0.7): second on WARDEN (10.0 against POST 12.8) and HARROW. Damage 1.3: FIELD's
  better weapon on HARROW (10.0 against POST 8.4), second on WARDEN (11.6 against 12.8). **Kept**, at the bar.
- COFFER, damage 1.6 and then 2.4: below CENSER on GILT and NEEDLE both times (6.8 against 10.0 on the second). Its
  worth is coins kept, and the simulated shoppers spend down to nothing while the person kept 336 to 939 in late
  shops (s6): **kept for the session to decide** (a play session outranks the policies here, which cannot value
  saving).

**Runaway checks.** Every new stacking or self-feeding part has a bound and a rules test: SHATTER (24 blasts a
tick, and its blasts' kills never shatter), OUTPOST (a mine a second), COIN FIRE (+60%) and TALLY (+50%, from
nothing each wave), ARC (its jumps, and a bolt never hits a body twice), BRAMBLE (patches by tier), TRACER and NEST
(two copies), SCRAP (one shard per mine gone off). D4's pair probe was not run. DRIFTER's first row was a runaway
in the 8-seed probe and was changed before this pass.

**Outside reader** (a fresh agent given six frames, nothing else): the ship select read correctly (name, row,
start, lean), the silhouettes "barely" told apart (blob-like ANVIL, WARDEN, SKIFF, GILT; arrowheads VECTOR, RAZOR,
CINDER). Every shop card needed its text; minus badges were tied to the cost line only after reading it
(hull, fire rate, reach, speed); the condition badges meant nothing alone; TALLY's life badge and GREED's
multiplier badge unread. The family words were read as families, and their colours tied to the gauges, the weapon
names and the fire, but only by matching the HUD's text. Ship, threats and shards named in every play frame.
BRAMBLE's ring not understood ("can't tell"). For presentation: U1's icons do not yet carry a card without text;
V3/V5 the ship silhouettes; BRAMBLE's patch needs a clearer look.

**Not done in this pass:** D4's pairs; the per-ship screen for the new items; `families.cjs` with the human-limited
shoppers; HOUND, the BORER's mound, GLAIVE's cross, TOLL's ring and PILLARS for outside readers (held over from 21).
Difficulty is uncalibrated (C1).

**Ladder of 22-m1** (16 seeds, VECTOR, open floor, level 0): human-limited 13% cautious, 25% hunting, STREAM 63%;
full-knowledge 63% strong10, 56% hunter, 56% fitHunter, STREAM 88%, BLAST 31%, FIELD 31%, EDGE 38%, HOARD 25%;
random shopper 19%. (21-level: 0 to 38% and 19 to 75%.) The rise is the new items and weapons in VECTOR's shop
(ARC above all: best STREAM weapon there). No policy clears every run; STREAM on VECTOR stays the too-safe cell
(C9). Difficulty uncalibrated: no session on this build.

**Before the snapshot.** `check-done` found `Math.log2` inside the rules (CENSER's damage, there since 20): a
review replay could desynchronise between engines. Replaced by a log2 made of arithmetic alone (`core.js` `log2`;
a rules test holds it to the engine's within 1e-9; parity hash unchanged, `b824d27f`). The browser test's death
step waited in wave 2 for the ship to die at 1 hull; with the new shop it survived into wave 3's shop and sat
there: the test now leaves any shop it reaches (a test fault, not the game's). Rules 487.

## Session s11 (22-m1): investigation only (2026-11-17)

One run, FLINT, level 0, open floor: cleared, score 596,043,795, 3 hits, 20:16. `tools/replay.mjs`: build verified
(snapshot 22-m1), 1216 hashes match. The person: the run was quite easy, mid and late waves without tension; are
the enemies the threat they are meant to be (the SPLITTER seems killed right after splitting); the shop's weapon and
item text is dark and weapons and items are hard to tell apart. During the session the person also set a rule:
balance work must not remove build synergies; a synergy making the player strong is fine.

Probes (`session-probe`, `shop-probe`, `kinds-probe`, and `split-probe.cjs`, new): no hit in waves 8 to 17;
overdrive 95 to 100% of wave time from wave 2 but wave 7; damage FRAGMENTS 304k, SHATTER 283k, ARC 138k, PULSE 78k
(SHATTER's blasts throw FRAGMENTS' bullets in overdrive). Tough kinds alive about a second each (CHARGER 0.9 s,
HOUND 0.6, the mini bosses 4.2). SPLITTER children dead on their first tick: 73 to 89% per wave (mean life 1 to 7
ticks), against 8 to 34% (21 to 56 ticks) for six simulated builds (4 seeds each, waves 7 to 20). Every family size
at its bound by wave 14, DEEPEN off the shelf, nothing bought from wave 16, 11,497 coins at the end. The kind label
on shop cards is 12 px in the dim colour.

P7: the person's build (FLINT, STREAM) is in the matrix: FLINT's committed STREAM shopper, 7/12 clears and about 13
hits a run; the person is above every policy on this build. No fit (no difficulty decision rested on it in this
session). Nothing changed in the game; the proposals are in `BACKLOG.md`, "Session s11 on 22-m1" (S11-1 to S11-8).

## After s11: S11-1, S11-2, S11-6, S11-7 built; S11-3 tried and removed (2026-11-17, working copy)

The first four of the s11 proposals, in the backlog's order. Evidence in `evidence/s11/states/` (the s11 run's
states at the start of waves 5 to 19 and 12, 16, saved on 22-m1 with `state-probe.cjs`) and `evidence/s11b/`.
Method for the person's build: the policies cannot reach the late waves with FLINT's SHATTER × FRAGMENTS build, so
each saved state is played to its bell by the full-knowledge hunting policy (`fitHunter`'s movement), 2 or 3 seeds,
on 22-m1's rules and on the new ones (scratch scripts; the same as s9's "play on from the person's state").

**S11-2, SPLITTER's children live.** Killed, a SPLITTER throws its three children 47 units clear (3.6 units a tick
for 13 ticks) and nothing hurts them for 14 ticks (`SPLIT`; the same `ward` as S11-1, the same 14 ticks in which a
child cannot touch the ship). On the person's states: children dead on the tick they appeared 92 to 100% → 0%;
mean life 15 to 20 ticks. They now visibly split and fly, but under this build they die on the first tick they can
be hit: they are 1-health fodder in a field of SHATTER blasts and FRAGMENTS' bullets. Making them tougher would be
taking the build's strength away (the person's rule); their threat has to come from elsewhere (S11-4). Kept: the
split is now seen, which was the person's question.

**S11-1, every kind does its thing.** A tough kind arrives **warded** (nothing hurts it; a shot is shrugged off with
the DOME's own `shrug`; drawn shut in a closed ring of its colour, both renderers) until it has acted once: CHARGER
its first lunge (cap 330 ticks; the ward also ends if a hit throws it back), LAUNCHER its first dart (180), LEECH its
first bite (150), SAPPER its first piece (150), HOUND 60 ticks; the mini bosses of waves 12 and 16 until their first
lunge has left them stunned (600). Kinds with no act to protect (BULWARK, HIVE, DOME, BORER, SPLITTER) arrive open.
Weapons still aim at a warded body (as at a shut DOME): it soaks fire for what is behind it. Rules tests 501.
- Bar (each behaviour in at least half the encounters), on the person's states (waves 5 to 19, 2 seeds): CHARGER
  lunged 6% → 100%, LAUNCHER threw 34% → 100%, HOUND ran a second 22% → 100%, LEECH bit 76% → 98%, SAPPER 0 → 0
  (the person's build lays no floor: nothing to take apart, as designed). Mini bosses lunged 6/6 before and after.
  **Met.**
- Hits a minute for the full-knowledge policy on the person's build: 0.27 → 0.27 (waves 5 to 19); waves 12 and 16
  0 → 0.23. The acts happen, and a perfect dodger still dodges them; whether the person does is the session's.

**S11-3, pressure that follows the build's power: tried, removed.** The spawn queue had its own clock, run three
times as fast while fewer than 4 + 0.4 × wave bodies were within 200 of the ship (bounded at half a wave ahead; a
queue run dry before the bell laid the wave's table again at half size). What the person's build looks like first:
its field is as full as the hunting policy's on VECTOR (95 to 235 bodies alive or arriving late), but only 1 to 4
are within 200 of the ship (the policy: 7 to 17). Results:
- On the person's states: no change (0 hits a minute in every late wave). Pushed to three or four times the volume
  (floor 20 + wave, rate 6, three waves ahead, full cycles): late waves 0.4 hits a minute, while the person's weaker
  wave-9 build took 11 a minute. Volume falls on the weak moments, not on the peak build.
- On the policies from scratch (VECTOR, 16 seeds, `element.cjs`, press on against off): human-limited hunting 0/16
  (wave 5.9) against 3/16 (11.8); human-limited STREAM 1/16 (6.4) against 7/16 (14.9); full-knowledge hunting 2/16
  (9.6) against 6/16 (15.5); STREAM 5/16 (12.4) against 13/16 (19.6). An empty neighbourhood is as often a weak
  player running as a strong build clearing: the bar (human-limited not lowered by more than 10 points) fails by
  20 to 40 points.
- Removed from the rules. Not to retry as volume: a strong build turns more bodies into more score. Pressure on it
  has to be threats that killing does not remove (S11-4).

**S11-7, shop cards.** A weapon card is framed in its family's accent, with a header band of that accent, WEAPON in
white and its tier as pips; an item card stays plain, ITEM in the text colour. Each item line starts with the glyph
its icon's badge uses (plus line: the stat raised; minus line: the cost), so a badge is learnt from the text. The
cards' secondary lines (GROWS WITH, TAKES A SLOT, OWNED) one step brighter (`#9aa5c8`); long GROWS WITH lines
shrink to stay on the card (ANCHOR's ran past the edge). Drawing only.
- Outside reader (a fresh agent, three shop frames, nothing else): every card named weapon or item correctly;
  after one of each, told apart by the band and frame before reading the word. Misses: the selected card's white
  outline hid its colour (two cards needed the word); the tier pips were not read; the minus badge was learnt from
  the line glyph on every item (**met**), but the condition badge (top left) was read on no card, as no line carried
  its glyph. Changed: a selected weapon keeps its accent frame inside the white one; the tier is the numeral again,
  in white (`WEAPON II`); an item with a condition leads its plus line with the condition's glyph. Not re-read.
  Also seen by the reader, not changed: small, dark badges; DEEPEN's and the family line's text cut off with "...".

**S11-6, levels in front of a cleared player.** The ship select starts on the highest level opened (sent as the
run's first input, `act: { level }`, so a recorded run replays; an `act` with no ship now only sets the level or
the arena, a rules test); after a clear the end screen says the next level is open. Screenshot of the ship select
with two levels open checked; the end screen's line not seen on screen (a clear cannot be reached from a test scene).

**The ward's cost on the policies** (VECTOR, 16 seeds, `element.cjs`, ward on against `noWard`): human-limited
hunting 1/16 (wave 11.4) against 5/16 (12.3); human-limited STREAM 8/16 against 9/16; full-knowledge hunting 7/16
against 10/16; full-knowledge STREAM 14/16 against 14/16, but 14 hits a run against 6. It lands on the strong build
as hits (what it is for) and on the weak policies as clears. **Ladder of this build** (16 seeds, VECTOR, level 0):
human-limited 13% cautious, 6% hunting, STREAM 50%, BLAST 6%, HOARD 0%; full-knowledge 44% strong10, hunter and
fitHunter, STREAM 88%, BLAST 31%, FIELD 13%, EDGE 25%, HOARD 13%; random shopper 13%. (22-m1: human-limited 13 to
25%, full-knowledge 56 to 63%, STREAM 88%.) Not tuned: between milestones clear rates are not tuned on the
policies, and the person sits above every policy (s11); the session decides whether the ward is too much for the
weak and too little for the strong. Parity `1882d1dd`; rules 501; `test`, `test:mix` pass. Difficulty uncalibrated.

## The person on 23-ward's ward (2026-11-18)

The person could not tell what opens the ward of the SAPPER and the HOUND (timers the screen does not show). Their
view: the ward suits a first lunge, but HOUND and SAPPER have no reason to carry one. Options put to them (HOUND: a
runner that sidesteps the line of fire; packs that speed up when one falls; a short telegraphed leap. SAPPER: the
floor cannot touch it; with no floor it lays traps that outlive it; unhurtable only while it works). Chosen: HOUND
sidesteps (S11-9), SAPPER floor-proof and trap-laying (S11-10), to be built in the next new session; recorded in
`BACKLOG.md`, nothing built. An edit begun on the spot (SAPPER warded only with a floor out; a ring that drains with
the ward) was undone at the person's word: the working copy's rules and drawing equal 23-ward (parity `1882d1dd`).
LEECH (its ward ends at the first bite) was put to the person: options L1 farthest shard, L2 keeps away, L3 hard
only while fleeing full, L4 as it is. Chosen: L1 + L2, no ward (S11-11), for the next new session.

## Session s12 (23-ward, 2026-11-18): money piles up

One run: GILT, **level 1** (S11-6 put the person there), PILLARS, cleared, score 2,110,859,875, 30 hits (3 to 5 a
wave in 12, 15, 16, 18). `tools/replay.mjs`: verified on snapshot 23-ward, 1334 hashes. The person: "this run, above
all, money was left over". Evidence `evidence/s12/` (`shop-probe`, `session-probe`, a probe of late offers).

- Earned 118,166, spent 8,169, **unspent 103,078** at the end. Purse into the shop: under 210 to wave 5, 905 at wave
  6, 4,341 at 10, 26,981 at 14, 100,381 at 19. Income per wave from 10 on: 3,000 to 20,000; prices 120 to 1,600.
- Why so much: 1 coin a shard, 2 with GREED in overdrive, and overdrive was on 100% of every wave from 4; shards
  taken per wave 1,700 at 10, 5,800 at 15, 10,000 at 18 (MAGNET ×2, LODE, SPLITTER, the tough kinds' drops growing).
  HOARD held from wave 3; DEEPEN off the shelf from wave 11 (every size at its bound, 16 to 17 parts).
- Why it was not spent: no purchase in waves 15 to 19 with 27,000 to 100,000 in hand and a free weapon slot (3/4).
  The late offers (AMBER, FAR SIGHT, LONG BARREL, PLATING, GLAIVE, TOLL, CALIBER, PAYLOAD, CENSER IV at 1,602 ...)
  did not move the build; rerolls 0 to 1 a shop. The policies spend down to nothing because they buy anything.
- Damage: SURGE (HOARD's ring) 577k, CENSER 178k, GILD 113k, COFFER 41k: the HOARD money synergy (kept, by the
  person's rule). The ward gave 30 hits where s11 had 3.

P7: GILT's HOARD shopper is in the matrix. Same finding as B1 and S11-5, now at its extreme: once the family is at
its bound the purse has nothing to buy. Options put to the person: M1 a one-wave overcharge at a doubling price;
M2 DEEPEN past the bounds at a doubling price; M3 coins left over into score; M4 weapon slots and hull bought at a
rising price; M5 endless mode. Chosen: **M2 + M3**, recorded in `BACKLOG.md` (S11-5 and "Next session: start
here") for the next new session; nothing built.

## Session 13 work: S11-9 to 11, S11-5 (M2, M3), S11-4 (LOOM), milestone 2's ships, S11-8 (2026-11-18, working copy)

The person asked for a substantial batch of work before the next play session, not only the hand-over list. Built in
the backlog's order ("Next session: start here"), each with the cheap checks of this directory's `AGENTS.md`; the
policy measurements at the end belong to milestone 2 (below). Probes: `evidence/s13/` (screenshots), scratch probes
of encounters per kind (8 seeds, the 23-ward snapshot against the working copy).

**S11-9, HOUND.** Its ward is gone. A ship's bullet coming at it (within 130, passing within 16 of its body) sends it
across the bullet's line for 12 ticks, at 0.95 of its pace sideways and its full pace forward. A first try that slowed
the run while dodging (forward 0.55) let it reach within 60 of the ship in 3 to 18% of encounters (warded on 23-ward:
35 to 79%); at full forward pace 27 to 61%. Blasts, blades, mines and thorns still reach it (rules test). Seen as a
flick of sparks; no sound (several a second under fire).

**S11-10, SAPPER.** Its ward is gone. Turrets do not fire at it; turrets' bullets, mines (and their AFTERSHOCK),
CROSSLINK beams and BRAMBLE do not hurt it; only the ship's own guns do. With no floor out it throws traps where the
ship is heading (26 ticks of its way ahead; on a still ship, on the ship): 0.5 s in flight with a ring on the landing
spot, 0.5 s arming, then 20 s live; three per sapper, twelve on the field, gone at the bell; nothing of the ship's
removes them and they outlive the sapper. Policies (8 seeds): human-limited about one trap hit a run, full-knowledge
0 to 0.5. Look: four tan spikes and a ring, both renderers; sounds: a rising square (throw), a metallic double click
(land); the hit carries the trap's own going off.

**S11-11, LEECH.** Its ward is gone. It goes for the shard that scores best on distance from the ship minus half its
distance from itself (chosen again every 15 ticks), and within 170 of the ship it backs away at no more than 80% of a
plain hull's speed. Bit at least once: 99 to 100% warded on 23-ward, 47 to 87% now; coins stolen a run 105 to 274
→ 34 to 128.

**S11-5, M2 and M3.** Past every bound DEEPEN sells parts past the limit (eight at most; 400 coins at wave-1 prices,
doubling each part; each moves every size of MAIN by a stated step, every size with an outer bound; rules tests). On
the s12 run's shop states (waves 10 to 19, saved with `state-probe.cjs` from the s12 zip on 23-ward and played on
under the new rules by `deep_hoard`): four parts past the limit by wave 19, the purse leaving each shop at 5 to 359
against two cheapest offers of 265 to 523 (B1's bar, on this policy). Coins held when the run ends add 1,000 points
each (the same as a hull point at the clear), shown on the end screen. Policies' scores: 1.7×10⁸ to 3.6×10⁹ for a
cleared strong run; s12's 103,078 coins would have added 1.0×10⁸ to its 2.1×10⁹.

**S11-4, first element after the traps: the LOOM** (a new kind, wave 15, also 17, 18, 19). Keeps between 230 and 330
of the ship; 20 ticks after it arrives (then 150 ticks after its ring is gone) it casts a ring of radius 165 round
the ship's position, shown dashed for 45 ticks, then closing 1.15 a tick; crossing it anywhere but its gap (0.6 rad
either side of the direction of the loom) hurts, once. Killing the loom does not remove its ring. A first screenshot
showed two looms casting at once round the same spot, each ring covering the other's gap (an unavoidable hit): a loom
now never casts round a ship already inside a ring. Policies (8 seeds): 0.5 to 1.5 loom hits a run for those that
reach wave 15, clears unchanged against `noLoom`. On the person's s11 states (FLINT, waves 15 to 19, spawns rebuilt
under the new rules, 3 seeds each): it casts in 50 to 65% of encounters; full-knowledge hunting 0 hits a minute
before, 1.3 in wave 19 at the first setting (cast at 50 ticks) and 0 at 20 ticks, human-limited 2.2 and 0: too few
hits in three seeds to separate the two settings; 20 kept so that the kind casts. Before the LOOM, the full-knowledge
policy took no hit on these states in any wave from 5 to 19 (S11-4's bar: above zero, not met by the traps alone).

**Milestone 2's ships** (13 to 18), built from traits no ship had used: MAGPIE (HOARD straight: MISER, MAGPIE,
COFFER), LEDGER (HOARD sideways from FIELD: FREELANCE, POST), BRACE (STREAM: TWIN BORE, LIGHT LOAD), COMET (EDGE:
STRIPPED, SLIPSTREAM, BLADES), GLACIER (FIELD: FROZEN, STEADY, POST), PEDLAR (BLAST: THIRD FREE, NO DOCK, RAMPART).
Silhouettes for each; the ship select's strip wraps to a second row and its trait lines wrap at 80 letters (LEDGER's
ran off the card). No item or weapon added for them (recorded as open below).

**S11-8.** A sideways ship's conversion counts as one part of its target family (`part` in `TRAITS`: SHATTER BLAST,
OUTPOST FIELD, SHORT BARREL EDGE, SPOILS HOARD, COIN FIRE STREAM, FREELANCE HOARD); the card says so. RAZOR's LIGHT
FRAME (which changed nothing) is replaced by GRAZE: every 20 kills within 110 of the ship mend a point of hull (a
`mend` event, also sent by NO DOCK's mending: a ring closing on the ship, +1 HULL, two soft notes).

**S11-7's leftovers.** Badges a third larger, filled lighter and ringed in their own colour; the card's family line
at 10 px with 27 letters and a second line above the price; effects whose sizes read the same named together
(VOLATILE, CHAIN: BURSTS 28%), and DEEPEN's button the same (it said BURSTS 28% / BURSTS 28% and was cut).

**Two old faults found by the milestone run.** A bullet at rest that SPLITTER split gave two bullets with NaN speed
(any build with SPLITTER and a shot whose target sat on the ship); harmless until a HOUND sidestepped one and took
its NaN position into the collision grid, which threw. Split skipped for a bullet at rest; the hound's check skips a
bullet whose speed is not a positive number.

## Milestone 2's balance pass (2026-11-18), build 24-m2

Measured on the working copy after everything above, 12 seeds, full-knowledge shoppers unless named
(`evidence/m2/`). The person's rule holds: no synergy was cut; the runaways below were rules with no bound.

**`families.cjs 12`, all eighteen ships** (`families.txt`; the NOTRAITS pass was stopped to fix what follows and
not rerun). Best family per ship (clears/12): VECTOR STREAM 9; ANVIL EDGE 5; NEEDLE HOARD 6; WARDEN BLAST, EDGE,
HOARD 1 (FIELD 0); CINDER BLAST 7; FLINT EDGE 4 (BLAST 2, now MAIN BLAST in 12 of 12 runs of its BLAST shopper:
S11-8 met for FLINT; HARROW's FIELD shopper ends FIELD in 10); HARROW EDGE 2; SKIFF none (0 everywhere); DREDGE BLAST
4; GILT HOARD 6; DRIFTER FIELD, HOARD 3. New ships as first built: RAZOR 12/12 with every shopper and 128 to 261
hits a run (GRAZE without a bound), PEDLAR 9 to 11/12 everywhere with 43 to 78 hits (NO DOCK's mending without a
bound), MAGPIE dead in wave 3 having bought nothing (COFFER spends a coin a volley: the purse never filled), LEDGER
dead by wave 5 to 8 (FREELANCE paid 10 + 2 a wave per turret, a third of the bounty it replaced), COMET 0 to 1/12.

Changed, in two rounds (`families-fix.txt`, `families-fix2.txt`):
- GRAZE mends 4 a wave at most, NO DOCK 2 (`GRAZE_WAVE`, `MEND_WAVE`; both reset each wave; rules tests). RAZOR
  falls back to best 2/12 (HOARD; EDGE 0 to 1) with 52 to 73 hits: as weak as before milestone 2. PEDLAR 3 to 5/12
  on every family (BLAST 5, top effect 12/12): kept.
- MAGPIE starts with PULSE alone (COFFER can still be bought): best HOARD 2/12; weak.
- LEDGER starts with POST and PULSE; each turret standing at the bell pays the whole bounty (it is not laid on the
  field): FIELD 9/12, STREAM and HOARD 6, random shopper 9: strong, and its money may come too easily (unspent 457
  a shop for the HOARD shopper). Kept for the session.
- COMET 16 hull (10 after STRIPPED, +18% speed), SCATTER and PULSE: best 1/12; weak.

Not done at this milestone, carried: the NOTRAITS pass (P6, whether each ship's traits change its best family);
items and weapons for the new ships (none added: the six are built from existing parts); `screen.cjs` and
`ablate.cjs` (no item changed). A7 (ships within 15 points of each other) is further from its bar than at milestone
1: SKIFF, COMET, RAZOR, MAGPIE, WARDEN and HARROW at 0 to 2/12 against VECTOR's 9.

**Probes on the new enemy behaviours** (12 seeds): HOUND within 60 of the ship in 37% of encounters against the
BLAST shopper, 27% against STREAM: the opposite of what the sidestep is for, but the BLAST runs end earlier (wave 12
against 19), so the comparison is confounded; not shown. Chasing leeches (`fitHunter`) against letting them go
(`fitNoLeech`): 8/12 against 6/12, not separable at 12 seeds; the decision S11-11 asks for is not shown either way.
Hits by cause a run for the strong shoppers: LOOM 1.8 to 2.5, HOUND 1.8 to 2.3, trap 0.3 to 0.4.

**Ladder of this build** (VECTOR, level 0, 16 seeds, `reports/ladder.json`): idle, loop and greedy die in waves 1
to 2, pure dodging in wave 4; human-limited cautious 0%, shard-seeking 6%, hunting 13%, STREAM 50%, BLAST 6%, HOARD
0%; full-knowledge strong10 31%, hunter and fitHunter 56%, STREAM 75%, BLAST 25%, FIELD 13%, EDGE 19%, HOARD 6%;
random shopper 6%. (23-ward: human-limited 6 to 13%, STREAM 50%; full-knowledge 44%, STREAM 88%.) The top policy
still loses a quarter of its runs (the pressure check holds); not tuned further: the person sits above every policy
(s11, s12). `test`, `test:parity` (`8adc6762` over waves 1 to 10, unchanged: nothing new acts before wave 15 there),
`test:mix` pass; rules 543. Difficulty uncalibrated.

## The person on 24-m2's traps (2026-11-18)

Before playing 24-m2 the person said a SAPPER's trap staying for a long time (20 s) is stressful, and asked whether
it should go off in a small blast and vanish after a short while. Agreed (the trap is for the moment it lands);
recorded as S13-1 in `BACKLOG.md` with a proposal (about 4 s, a warning in the last second, a small blast) and two
options; nothing changed: the working copy equals 24-m2.

The person then asked whether the game shows that turrets and the floor do not hurt a SAPPER. It does not (no event,
no sound; a turret's stray bullet is even spent on it unseen); recorded as S13-2 in `BACKLOG.md`, nothing changed.
The person proposed instead that turrets and mines act on a SAPPER as on any enemy and it raises a shield that
absorbs them, giving it a second role (drawing and wasting the floor's fire). Recorded as S13-3, replacing S13-2's
first three points, with two questions left open (does it stop while shielding; does the shield cover its
neighbours); nothing changed.
S13-3's two open points were decided as recommended (it stands still while shielding; the shield covers its own
body only). The person asked why these pieces are called "the floor": an internal term never explained to the
player, and on screen the word also names the arena OPEN FLOOR. Recorded as S13-4 (one player-facing word, LAID
proposed); nothing changed.

## Session s13 (24-m2, 2026-11-18): lost in wave 15 to the new threats

One run: **COMET**, level 0, open floor, lost in wave 15 (35.8 s in) to a chaser, score 215,122,340, 19:11.
`tools/replay.mjs`: verified on snapshot 24-m2, 1152 hashes. Zip `tmp/playtests/swath/s13/`; probes
`evidence/s13/session/` (`session-probe`, `shop-probe`, `kinds-probe`, `od-probe`, `hits.txt` from a scratch probe
listing every hit). No comment from the person yet.

- Build: EDGE held from wave 3 (13 parts at the end, 3 DEEPENs; never at the bound, so M2 never offered), GLASS CORE
  from wave 3 (every hit costs 2 hull), REACTIVE HULL, GRUDGE, THRUSTER x4, SPUR, HOLLOW POINT, PRISM, TALLY,
  SPLITTER, SNARE; PULSE, SCATTER and BLADES to tier 4 to 5. Damage: PULSE 121k, SCATTER 72k, BLADES 38k. Overdrive
  98 to 100% of every wave from wave 2.
- Hits: 4 in waves 1 to 14 (chaser w1, w6; charger w10, w14). Then **wave 15, the first wave with SAPPER traps and
  LOOM rings together: trap at 6.3 s, trap at 10.5 s (inside a closing ring), the LOOM's ring at 25.9 s, and at
  35.8 s a chaser among 24 bodies within 120 with 12 traps on the field** (the field's cap). With GLASS CORE: hull
  7 → 5 → 3 → 1 → 0. The traps piled up across the wave (1, 2, 7, 12 on the field at those hits): the stress the
  person named before playing (S13-1), now with the run it cost.
- The other kinds: 18 hounds, none hit (within 150 for 55% of their lives, killed in 1.6 s); 18 sappers killed in
  2.1 s; 26 leeches, 78 shards eaten, none escaped (stolen 0); 4 looms, 1 hit.
- Economy: earned 12,661, spent 9,640, 3,021 unspent at the end (M3 added 3,021,000, 1.4% of the score); purse
  leaving a shop 1,090 to 1,194 in waves 12 to 14.
- P7, where the person sits: COMET's best policy (EDGE shopper, full knowledge) reaches wave 12.7 on average with
  0/12 clears and 25 hits a run; the person reached wave 15 with 8 hits: above every policy on this ship again.
  The person's build (EDGE held) is in the matrix.

Not acted on (the person's earlier instruction for this stretch: record, do not change); see `BACKLOG.md`, "Session s13".

The person on s13: **the late waves felt appropriately difficult** (first time since s10 that a session's late game
was not called too easy; s11 and s12 cleared with 3 and 30 hits). Read with the run: the difficulty came from wave
15's traps and LOOM rings on a GLASS CORE build; the trap pile-up (S13-1) is still to be fixed, and a fix should keep
the pressure, not remove it (re-check hits in waves 15 to 19 on the s13 and s11 states before and after).

## Session 14 work: S13-1 to S13-4, the PRESS tried and removed, milestone 3 (2026-11-19, working copy)

Built in the backlog's order ("Next session: start here"), each with the cheap checks of this directory's `AGENTS.md`.
Evidence `evidence/s14/` (probes, screenshots) and `evidence/m3/` (milestone 3's balance pass, below). New probe
`tests/late-probe.cjs`: plays on from saved states (the s11 run's waves 15, 17, 19 and the s13 run's wave 15, saved
with `state-probe.cjs`: `evidence/s14/states/s13w15-0.json`) to the end of wave 19, counting hits by wave and cause.

**S13-1, the trap goes off.** `SA.life` 1200 → 240 (4 s once armed). In its last second (`SA.warn` 60) it blinks
fast, its reach is drawn dashed and a ring closes on it (both renderers: `trap-warn-*.png`), then it goes off: a
`pop` event (a short dry crack, a ring the size of the blast), and a ship within `SA.boom` 35 of it is hurt once.
The policies see the warning and step out (`bots.js`: an expiring trap costs its blast's reach). Caps (3 a sapper,
12 on the field) kept: at 4 s they are rarely reached. Trap hits a run (8 seeds, full runs): human20 0.88 → 0.38,
strong10 0.75 → 0.38, fitHunter 0.38 → 0.25; no policy was caught by a blast. On the late states (4 seeds each,
3 policies) hits from wave 15 to 19 a run: strong10 1.63 → 1.56, human20 2.50 → 1.88 (traps 0.38 → 0), fitHunter
1.81 → 1.56. The person's s13 point (the late waves felt right) asked that the pressure stay: it stays for the
full-knowledge policies and falls by a quarter for the human-limited one. Throwing more often (`SA.gap` 80 → 60)
moved nothing measurable (human20 1.94, strong10 1.38): not adopted. Session 14's other late element (the PRESS,
below) was meant to carry the pressure; it did not, so the late game is a little easier for a human-limited player
than on 24-m2, and the person's next session judges it.

**S13-3, the SAPPER's shield** (replacing S13-2 (1) to (3)). Turrets fire at it, a mine goes off under it, links and
thorns reach it; its shield takes each such hit (a `soak` event: pale sparks and a dull thud, throttled; six pale
plates round it in both renderers, `sapper-shield-*.png`), and it does no damage. On a hit it plants the shield and
stands still for `SA.plant` 30 ticks, as decided. **A bound was needed:** the first build let every hit plant it
again, and under turret fire a SAPPER stood still for good (pieces it took apart fell from 75 to 99 a run to 7 to
10 for WARDEN's FIELD shoppers). Now after planting it walks at least `SA.walk` 60 ticks before it can plant again
(the shield still takes every hit; rules test). WARDEN's FIELD shoppers, 12 seeds (`fam_field`, `fieldSapper`):
1.7 to 2.6% of turret shots spent on SAPPERs; pieces taken apart 75 to 99 → 31 to 34 a run; mean wave 12.0 to 12.8
→ 12.0 to 12.5; clears 0/12 both (WARDEN is weak either way: A7). The turret's stray bullet spent unseen (S13-2's
finding) is now spent on a shield that shows it. A mine the SAPPER walks to is still taken apart first; one it walks
over on the way goes off on its shield.

**S13-4, the word.** Only BEACON's card used FLOOR for the laid pieces; it now reads "+6% DAMAGE FOR EVERY TURRET AND
MINE YOU HAVE OUT". The other cards already name the pieces ("YOUR TURRETS AND MINES"), so no new collective word
(LAID, proposed) was introduced: naming the pieces is plainer and already the cards' language. FLOOR on screen is
now only the arena OPEN FLOOR. The README's lines reworded; "the floor" defined once in `WORKING.md` as the
internal term. S13-2 (4)'s README line is the SAPPER row (it now describes the shield). Not done: the outside-reader
checks of S13-3 (what the shield means) and S13-4 (what BEACON counts).

**Also fixed:** GRAZE's and NO DOCK's cards had their caps swapped (GRAZE said 2 a wave, mends 4; NO DOCK said 4,
mends 2); a rules test now reads the caps from the constants.

**S11-4's next element, the PRESS: tried and removed.** In waves 17, 18 and 19 the walls closed in from 30% of the
wave to 75% (announced 2 s before with a dashed line where they stop, a klaxon and a note; closing over 5 s to 70%
of the field each way; turrets and mines caught outside crushed; enemies, shards and spawn rings pushed in; the
policies saw the walls' end position). Measured with and without (`noPress`), the s11 states' waves 15 to 19 at
6 seeds: hits a run strong10 0.72 → 0.44 with it, fitHunter 1.00 → 0.50, human20 1.33 → 1.44; full runs at 12 seeds,
clears unchanged (fitHunter 7/12 and 7/12, STREAM 9 and 8, FIELD 0 and 0). A smaller field packs the swarm into the
guns' reach (and the LOOM cannot keep its distance): it helped the ship. It failed "is the game harder or equal with
it" and was removed entirely (rules, drawing, sound, tests); screenshots kept (`press-*.png`). Not retried: a press
whose walls hurt, or one that closes from one side only, would answer a different question.

**Milestone 3** (ships 19 to 24, with a weapon and four items; the backlog's carried point "items and weapons for the
new ships"). HOARD had three weapons and BLAST and FIELD eight items each, the fewest:
- SIPHON (HOARD, EDGE): short bolts at the nearest within 170; what they kill drops one shard more.
- SHOCKWAVE (BLAST, EDGE): blasts throw what they hit outward (`SHOCK_K` 7 at the centre, none on the boss or a
  hive); -15% blast damage. CLUSTER (BLAST): a shell lands as its blast at 75% and three small blasts round it.
  RELAY (FIELD, STREAM): turrets within 140 of the ship fire 60% faster, farther ones 30% slower. TRIPWIRE (FIELD,
  BLAST): mines arm at once and go off from twice as far; -25% mine damage.
- Ships, each from one new trait: KILN (BLAST: CHARGED), BASTION (FIELD: WARD LINE), MOTH (HOARD: SCAVENGER, starts
  SIPHON), WISP (STREAM's guns into EDGE: CLOSE GUARD, an EDGE part), SPARK (BLAST's kills into STREAM: SPARKS, a
  STREAM part, six bolts a tick at most), CUTPURSE (EDGE's close kills into HOARD: PICKPOCKET, a HOARD part). Each
  has a minus on its card, a silhouette, and the fitted movement knows the traits that change where to stand
  (SIPHON's band, WARD LINE near the turrets, CLOSE GUARD and PICKPOCKET close in). The ship select holds 24 in two
  rows of twelve (`evidence/m3/ships*.png`).
- Rules tests for each (575 checks). The parity hash moves to `7809e4f2` (new cards change the shop's draws).

## Milestone 3's balance pass (2026-11-19), build 25-m3

Measured on the working copy after everything above, 12 seeds, full-knowledge shoppers unless named
(`evidence/m3/`). The person's rule holds: no synergy was cut; the runaway below was a rule feeding itself.

**First reading of the six new ships** (`families-new.txt`): KILN best 1/12 (a lone MORTAR with 25% slower fire:
nothing kills what reaches the ship), MOTH 0/12 everywhere (no fodder drops: 25 to 32 coins leaving a shop),
BASTION 4/12 (random shopper), WISP 4/12 (HOARD), SPARK 3/12 (STREAM), CUTPURSE 12/12 with HOARD and 1,045 coins
left at each shop. Changed (`families-fix.txt`, `cutpurse-*.txt`):
- KILN: CHARGED's slower fire 25% → 15%; starts MORTAR + PULSE; 13 hull. BLAST 4/12 (top effect 12/12).
- MOTH: SCAVENGER's fodder drop none → half; 11 hull, -10% pickup reach (its minus). HOARD 7/12.
- CUTPURSE: PICKPOCKET fed itself. +1 shard on every close kill, then x2: HOARD's SURGE ring kills the chasers round
  the ship, those kills are close, their shards feed the multiplier that feeds SURGE (without its traits the same
  shopper clears 1/12; with them 11 to 12/12, 2,574 to 3,015 coins leaving a shop, against NEEDLE's 624 and GILT's
  326). Now only the ship's weapons' kills count, at x1.5 (`C.PICKPOCKET`): HOARD 7/12, EDGE 3/12, plain 4/12.
  (x1.25: HOARD 5/12.) A rules test checks that SURGE's kills are not multiplied.

**`families.cjs 12`, all 24 ships** (`families.txt`, copied to `reports/families.txt`; 38 min). Best family per
ship (clears/12): VECTOR STREAM 9; ANVIL EDGE, HOARD 3; NEEDLE HOARD 6; WARDEN EDGE 1; RAZOR EDGE 4; CINDER BLAST 7;
FLINT STREAM 4; HARROW EDGE 2; SKIFF STREAM, HOARD 2; DREDGE BLAST, HOARD 4; GILT STREAM, HOARD 6; DRIFTER EDGE,
HOARD 3; MAGPIE HOARD 2; LEDGER HOARD 10 (FIELD 9); BRACE STREAM 2; COMET EDGE 2; GLACIER HOARD 6; KILN BLAST 4;
BASTION random 4 (EDGE 2, FIELD 0); MOTH HOARD 7; WISP HOARD 4; SPARK STREAM 3; CUTPURSE HOARD 7; PEDLAR STREAM 7.
Each family is best on some ship except FIELD (best on none: BASTION's FIELD shopper reaches wave 13.0 with 0
clears; WARDEN 0); HOARD is best on nine. A7 (within 15 points) is not met: 1 to 10 clears of 12. The new ships sit
inside the old spread (3 to 7). Not done: the NOTRAITS pass (P6), carried again.

**`screen.cjs 960`** (48 items; `screen.txt`). Of the new items: SHOCKWAVE's calls disagree (missed if banned +0.95
± 0.31 waves, preferred -0.90 ± 0.30); TRIPWIRE leans negative both ways (-0.41, -0.55); CLUSTER and RELAY inside
the noise. **Confirmed at 96 seeds** (`elem96.txt`, `fitHunter` on VECTOR): base 31/96, ban SHOCKWAVE 34, prefer
29; ban TRIPWIRE 31 (never bought by this shopper), prefer 30. Verdicts: all four move nothing measurable for the
plain shopper; kept as situational items for the families they name, as milestone 1 kept SNARE, CHOKE and LODE;
whether a BLAST or FIELD shopper's best purchase changes with them is not measured (each rests on the screen and,
for SHOCKWAVE and TRIPWIRE, the confirmation). SIPHON: on MOTH 20 to 29% of the damage, on CUTPURSE and WISP 6 to
17%; whether it is some family's best weapon on some ship (E1's bar) is not measured. Old items: MAGNET (+6 ±2
clear points when banned) and RACK, CHOKE at +4 are the nearest to a must-buy, none past A2's 10 points.

**`ablate.cjs 12`** (`reports/ablation.txt`; fitHunter on VECTOR, 8/12 base): banning SEEKER 1/12, HEAVY ROUNDS,
SPLITTER, TALLY 3/12, OVERCLOCK, MAGNET, GREED 5/12; the new items 7 to 8/12. As at milestone 1, SEEKER, HEAVY
ROUNDS and SPLITTER are this shopper's must-buys (A2: 96 seeds put them at 18 to 31 points); TALLY joins them at 12
seeds (not confirmed).

**Ladder of this build** (VECTOR, level 0, 16 seeds, `reports/ladder.json`): idle, loop and greedy die in waves 1
to 2, pure dodging in wave 4; human-limited cautious 0%, shard-seeking 13%, hunting 13%, STREAM 31%, BLAST 6%,
HOARD 0%; full-knowledge strong10 31%, hunter 50%, fitHunter 63%, STREAM 75%, BLAST 6%, FIELD 13%, EDGE 13%, HOARD
19%; random shopper 19%. (24-m2: human-limited 0 to 13%, STREAM 50%; full-knowledge 31 to 56%, STREAM 75%.) The top
policy still loses a quarter of its runs: the pressure check holds. `test` (576 rules checks), `test:parity`
(`7809e4f2`), `test:mix` pass. Difficulty uncalibrated: no session on this build.

## The person on 25-m3's ship select (2026-11-19)

After the hand-over the person said that on the ship select, down goes to the arena and level rows, and asked
whether it should go to the second row of ships first. It does skip it (the ship row is one list of 24 drawn as two
rows of twelve). Agreed; recorded as S14-1 in `BACKLOG.md` at their word; nothing changed: the working copy equals
25-m3.

The person then asked whether the enemy kind's name shown on a hit is needed. Mostly not (the rings and the stroke
show where the hit came from; the name helps only with kinds of close colour and with attackers off screen).
Recorded as S14-2 with three options, (b) "first hit by each kind in a run" recommended; nothing changed.

## Session s14 (25-m3, 2026-11-19): BASTION's FIELD build to wave 18; "the difficulty is appropriate"

One run: **BASTION**, level 0, open floor, lost in wave 18 to a bulwark, score 85,133,165, 20:04.
`tools/replay.mjs`: verified on snapshot 25-m3, 1204 hashes. Zip `tmp/playtests/swath/s14/`; probes
`evidence/s14/session/` (`session-probe`, `shop-probe`, `kinds-probe`, `od-probe`, `hits.txt`).

- Build: FIELD held (13 parts at the end, one DEEPEN); POST to tier 5, MINE 5, BRAMBLE 5, PULSE 3; items MENDER,
  SNARE, RELAY, SCRAP, TRIPWIRE, NEST x2, SPUR, CALTROPS, GRUDGE, TALLY, BEACON, DEPOT, REACTOR, CHOKE, THRUSTER,
  STRAFE. Damage: turrets 230k, mines 180k, thorns 98k, PULSE 54k, links 30k. Two of milestone 3's items (RELAY,
  TRIPWIRE) bought in waves 3 and 5 and kept. Overdrive 0 to 36% of most waves from wave 5 (100% in 3 and 4).
- Hits: 49 in all, chasers 27, chargers 11, darts, hounds and LOOM rings 3 each, a splitter, the bulwark that ended
  it. 23 in waves 15 to 18 (3 to 6 a wave); hull 6 to 8 of 14 from wave 11, five repairs.
- The new rules: no trap hit (the ship always had turrets or mines out, so SAPPERs went for them: 37 pieces taken
  apart, 26 sappers killed in 5.5 s on average). The SAPPER's shield took 2,107 hits; 1,364 of 45,035 turret shots
  (3.0%) were spent on it (WARDEN's policies: 1.7 to 2.6%). DOMEs shrugged 413 blasts.
- Economy: purse leaving a shop 18 to 458, 1,261 unspent at the end; DEEPEN at 178 to 217 from wave 13 not bought
  with 1,086 to 1,863 coming in.
- P7, where the person sits: BASTION's FIELD shopper (full knowledge) reaches wave 13.0, 0/12; its best policy, the
  random shopper, wave 14.3, 4/12. The person reached wave 18: above every policy on this ship again, and on the
  build the policies do worst with (FIELD is best on no ship for them). The person's build is in the matrix.

**The person: the difficulty is appropriate** (second session running, after s13's "the late waves felt
appropriately difficult"). Read with the run: the pressure came from the ordinary kinds (chasers and chargers,
38 of 49 hits), not from the new threats; the human-limited policy's quarter fewer late hits after S13-1 did not
make the late game feel easy to the person. Nothing changed on this session's account. Difficulty is still not
calibrated in C1's sense (no rung fitted); the person's own judgement on 24-m2 and 25-m3 is that it is right.

## Session 15 work: S14-1, S14-2, milestone 4 (2026-11-19, working copy)

The person asked for the work to continue and for a play build once a substantial batch was done. Built in the
backlog's order ("Next session: start here"), each element with the cheap checks of this directory's `AGENTS.md`;
the policy measurements belong to milestone 4's pass (below). Evidence `evidence/m4/`.

**S14-1, the ship select moves as it is drawn.** `C.SHIP_COLS` (15) is shared by the rules and the drawing: the 30
ships are two rows of 15 (with three rows of 12 the ship's panel would have lost a third of its height). Down from a
ship goes to the ship below, from the last row to the arena, then the level; up retraces it, keeping the column;
left and right step through the ships in reading order, as before. Rules tests (8). The old "down to the level and
the arena" test now starts on the last row. Menu input changes how a recorded run's inputs are read; earlier
builds' replays still replay on their own snapshots.

**S14-2, the hit's name only the first time** (option (b), recommended and not objected to): `fx.named` holds the
kinds that have hit the ship this run, emptied when a run starts; the stop, flash, rings and stroke are unchanged.
Drawing only; `tests/events.cjs`'s `hurt` row says so. Seen in `evidence/m4/leash-gl.png` (a BULWARK's first hit).

**Milestone 4: ships 25 to 30, two weapons, three items.** Chosen to help FIELD (best on no ship at milestone 3) and
to give the family pairs FIELD-BLAST and FIELD-EDGE weapons of their own:
- **LEASH** (FIELD, EDGE): a stake where the ship is every 75 ticks (count[tier] kept, oldest pulled up; DEPOT adds
  one); while the ship is within 230 of a stake a line runs from it to the ship and cuts what it crosses (a body once
  every 12 ticks, `LEASH_CD`); past its reach the line snaps (`snap`: a crack and a white line) and the stake is gone.
  Damage grows with gun range. A still ship has no line: the weapon is swung by moving round the stakes.
- **VORTEX** (BLAST, FIELD): a shell into the thickest crowd; landed, it draws in what is within 2.2 times its blast
  for 36 ticks (not the boss or a hive), then bursts (`vortex`: a falling whistle and a closing ring). CLUSTER does
  not split it.
- **CRATER** (BLAST, FIELD): a blast leaves thorns (60% of its radius, 30% of its damage every 12 ticks, 2 s; six at
  most, its own cap beside BRAMBLE's); -15% blast damage. **SPILLWAY** (HOARD, BLAST): a shard that fades goes off as a
  small blast (eight a tick at most; a small blast sets nothing off); -10% pickup reach. **PERIMETER** (FIELD, EDGE):
  what touches a turret is thrown back and stung (once every 30 ticks a body; a SAPPER's shield takes it and it is
  not thrown); -15% damage.
- Ships, each from one new trait: **TETHER** (FIELD, LEASH + PULSE; TAUT: a line cuts up to twice as hard stretched
  out, stakes last half as long), **EDDY** (BLAST, VORTEX + PULSE; UNDERTOW: blasts draw survivors in, -15% blast
  damage), **SURVEYOR** (FIELD sideways from STREAM, PULSE; BENCHMARK, a FIELD part: standing still 0.75 s leaves a
  turret, one every 3 s, three stand; guns 10% slower on the move), **PETARD** (BLAST sideways from FIELD, POST + PULSE;
  DETONATE, a BLAST part: a replaced turret goes off as a blast, turrets 10% slower), **WHIP** (EDGE, LEASH + SCATTER;
  SNAP: a snapped line cuts all along it four times as hard, -15% damage), **GOAD** (no lean; GOAD: the swarm 15%
  faster, +35% damage: the first trait that changes the wave itself, P8). Appended after PEDLAR so the saved states'
  ship indices hold. Silhouettes for each; the fitted movement keeps the crowd within LEASH's reach and stands still
  for BENCHMARK when it is safe.
- The four places and the templates: glyphs (LEASH, VORTEX), icon rows (three items), firing voices, three events
  (`snap`, `sting`, `vortex`) with sounds and rows, stakes drawn in both renderers (a diamond; the line is a beam
  brighter and thicker near its reach, white past 85%), CRATER's thorns in the BLAST accent. Screenshots
  `evidence/m4/ships-*.png`, `leash-*.png`, `vortex-*.png`.
- Rules tests for each, bounds included (stakes kept, snap once, crater thorns, spill blasts a tick, perimeter's
  cooldown, benchmark's three turrets): 622 checks. Parity `57826229` (new cards change the shop's draws).

**First reading, 8 seeds** (`families-new8.txt`): every new part acts (LEASH 11 to 37% of WHIP's damage, VORTEX 9 to
28% on EDDY, SPILLWAY 12 to 25% wherever bought, CRATER 14 to 17%). EDDY (BLAST, wave 14.6) and GOAD (STREAM, 14.9,
3/8) sit inside the old ships' spread; PETARD died in waves 6 to 7 (POST alone kills nothing that reaches the ship),
SURVEYOR in 8 to 9, WHIP 8 to 11. Changed (`families-fix8.txt`): PETARD starts POST + PULSE, 14 hull, turrets 10%
slower, not 20% (BLAST wave 17.3, top effect 8/8: its target family is its best); WHIP 12 hull and LEASH damage
2.4 → 3 (EDGE 12.8, its target, top 8/8); SURVEYOR 12 hull, a turret after 0.75 s not 1, one every 3 s not 4, guns
10% slower moving not 15% (best 10.8, FIELD and BLAST; still the weakest new ship: A7).

## Milestone 4's balance pass (2026-11-19), build 26-m4

Measured on the working copy after the fixes above, 12 seeds, full-knowledge shoppers unless named
(`evidence/m4/`, chain `pass.sh`, 121 min). No synergy was cut.

**`families.cjs 12`, all 30 ships** (`families.txt`, copied to `reports/families.txt`). Best clears/12 (family):
VECTOR 8 (STREAM); ANVIL 3 (BLAST); NEEDLE 7 (HOARD); WARDEN 3 (HOARD, random 3); RAZOR 3 (BLAST); CINDER 8
(BLAST); FLINT 4 (STREAM); HARROW 3 (HOARD); SKIFF 2; DREDGE 6 (fitHunter); GILT 6 (HOARD); DRIFTER 5 (STREAM);
MAGPIE 3; LEDGER 9 (FIELD); BRACE 2; COMET 2; GLACIER 5 (FIELD); KILN 2 (BLAST, wave 17.8); BASTION 2; MOTH 4;
WISP 3; SPARK 8 (BLAST); CUTPURSE 7 (HOARD); PEDLAR 8 (EDGE). New: TETHER 2 (EDGE, wave 12.8), EDDY 2 (BLAST, 15.1),
SURVEYOR 0 (best wave 11.0, BLAST), PETARD 2 (BLAST wave 16.8, its target), WHIP 1 (EDGE, 12.5), GOAD 4 (STREAM,
14.4). FIELD is now some ship's best (LEDGER, GLACIER). A7 (within 15 points) still not met: 0 to 9 of 12.
SURVEYOR, WHIP and TETHER are the three weakest ships in the game.

**NOTRAITS pass (P6, carried since milestone 2; `families-notraits.txt`).** The same shoppers with each ship's traits
removed after the pick. Best clears/12 without traits against with: CUTPURSE 1 vs 7, PEDLAR 1 vs 8, SPARK 1 vs 8,
VECTOR 2 vs 8, CINDER 3 vs 8, LEDGER 4 vs 9, NEEDLE 4 vs 7, DRIFTER 1 vs 5: these ships' traits carry them. MOTH
7 vs 4, ANVIL 5 vs 3, BASTION 5 vs 2, PETARD 4 vs 2: their traits cost more than they give to these shoppers (MOTH
and BASTION as at milestone 3; PETARD's slower turrets). Not acted on: the shoppers do not play to a trait's
condition except where taught (P6's question was whether traits matter at all; they do, both ways).

**Last fix, SURVEYOR and WHIP** (8 seeds): BENCHMARK one turret every 2 s, not 3, and no slower guns on the
move (`families-fix8b.txt`: SURVEYOR unchanged, best wave 11.1, FIELD top effect 8/8); WHIP 13 hull, not 12
(`families-fix8c.txt`: EDGE 12.5, top 8/8, others 9.1 to 11.0; the pickup minus is kept, because a ship card's minus
comes from its row and the rules test asks for one). Kept as simpler cards; both recorded under A7 as the weakest
ships. Cause, as far as read: the fitted movement rarely stands still long enough for BENCHMARK under pressure
(turrets 26 to 39% of its damage), and LEASH's damage is in the line, which the shoppers do not steer. Whether a
person plays them better is the session's question. Parity `57826229` unchanged (VECTOR's runs); `test` (622
checks, both renderers), `test:mix` pass.

**`screen.cjs 960`** (`screen.txt`): CRATER +0.28/+0.12, PERIMETER +0.04/-0.31, SPILLWAY -0.05/-0.19 waves (missed
if banned / gain if preferred): all within the noise. **96 seeds** (`elem96.txt`, fitHunter on VECTOR): base 24/96;
CRATER ban 25, prefer 27; SPILLWAY ban 18, prefer 26; PERIMETER ban 24, prefer 20. Verdicts:
- SPILLWAY kept. 10 to 42% of the damage wherever a shopper holds it (WARDEN's random shopper 42%); banning it costs
  6 clear points, the nearest to a must-buy among the new items, inside A2's 10.
- CRATER kept: 7 to 19% of the damage on BLAST and FIELD ships (HARROW, EDDY, GOAD, CINDER).
- PERIMETER kept as a situational FIELD item; its damage counts under `post`; the plain shopper's preference is
  -4 points (inside the noise at 96 seeds, ±5).
- LEASH kept (WHIP 22 to 52%, TETHER 8 to 16%, WARDEN 16%); VORTEX kept (EDDY 7 to 27%, WARDEN 13 to 20%, bought
  by FIELD shoppers on SURVEYOR, GOAD, PETARD).

**`ablate.cjs 12`** (`reports/ablation.txt`, fitHunter on VECTOR, 2/12 base): no new item moves more than one clear.

**Ladder of this build** (VECTOR, level 0, 16 seeds, `reports/ladder.json`): idle, loop and greedy die in waves 1
to 2, pure dodging in wave 4; human-limited 0 to 19% (STREAM 13%); full-knowledge strong10 38%, hunter 38%,
fitHunter 25%, STREAM 63%, BLAST 13%, FIELD 6%, EDGE 6%, HOARD 13%; random shopper 19%. The top policy loses over a
third of its runs: the pressure check holds. Difficulty uncalibrated: no session on this build.

## Session s15 (26-m4, 2026-11-19): WHIP to wave 15; "is LEASH too weak?"

One run (`tmp/playtests/swath/s15/swath-26-m4-20261119-0447.zip`), WHIP, level 0, lost in wave 15 to a hound;
803 s; replayed on `26-m4`, 804 hashes match. Build: LEASH + SCATTER, then BLADES (wave 2), BRAMBLE (3); SHOCKWAVE,
CHOKE, GRUDGE, SPUR, BOWSPRIT; EDGE held; no DEEPEN; 21 purchases. Damage over the run: BRAMBLE 41%, BLADES 35%,
LEASH 15% (at V from wave 11), SCATTER 9%.

The person asked whether LEASH is too weak, or whether they simply had not raised DAMAGE. Read with
`tools/replay-probe.mjs` (probes in the session's scratch): the damage multiplier was x1.6 to x1.9 from wave 9 and
applies to every weapon alike, so it is not the cause; a stake lived a median 81 ticks of 300 because the line
snaps once the ship is past its reach (207 px after CHOKE's -10% range), so 1.0 to 1.7 lines stood on average
against a cap of 3; tiers raise the cap but not the laying rate. Recorded as S15-2 (backlog), nothing changed. Not
read: where the person sits among the policies (`replay-stats.mjs`), and the hit by the hound.

## S15-1: BAN removed (2026-11-19, working copy, after 26-m4)

The person asked whether BAN does too little to be needed (backlog, "The person on BAN") and chose to remove it.
Evidence before: 5 bans in 9 recorded sessions, all in s8 and s9, none since; the `fam_` shoppers' off-family
offers 70 to 81% with and without bans (VECTOR, 12 seeds, 7 cells). Removed: `st.bans`, `banN`, `banCost`,
`C.BAN*`, the `ban` shop action, event, sound and events row, the `fam_` shoppers' ban step, the ban's rules tests
and browser step (an old `ban` action now does nothing: a rules test). KEEP is the only button under a card, the
card's width; a ship without KEEP (VECTOR) skips that cursor row (rules test). Frames `evidence/s15-1/shop-*.png`
(ANVIL and VECTOR, both renderers). `test` (619 checks, both renderers), `test:parity` (`f83532d3`; was `57826229`:
the hash no longer reads the ban count, and the shoppers no longer ban) pass.

**Re-measured** (`evidence/s15-1/families.txt`, 12 seeds, the six ships with the most clears at milestone 4):
`fitHunter` and the random shopper are identical to milestone 4 (they never banned: a check that nothing else
moved). The `fam_` shoppers move by 0 to 3 clears each way (best families: VECTOR STREAM 8 → 8, CINDER BLAST
8 → 5 and EDGE 5 → 7, LEDGER FIELD 9 → 11, NEEDLE HOARD 7 → 8, SPARK BLAST 8 → 5, PEDLAR EDGE 8 → 7): inside
12 seeds' noise, no direction. Each ship keeps its best family except CINDER (BLAST and EDGE now within two).

**Ladder after S15-1** (`evidence/s15-1/ladder.txt`, `reports/ladder.json`; VECTOR, 16 seeds; milestone 4 in
brackets): idle, loop, greedy, dodging unchanged; human-limited cautious 0% (0), shard-seeking 13% (13), hunting
19% (19), STREAM 19% (13), BLAST 0% (6), HOARD 0% (6); full-knowledge strong10 38% (38), hunter 38% (38),
fitHunter 25% (25), STREAM 69% (63), BLAST 13% (13), FIELD 13% (6), EDGE 13% (6), HOARD 6% (13); random 19% (19).
Only the `fam_` shoppers moved, each by one run in 16, both ways. The pressure check holds. Difficulty
uncalibrated on the working copy (s15 played 26-m4, with BAN).

## S15-2: LEASH drags its stake (2026-11-19, working copy, after 26-m4)

The person's choice after s15, option (a). A line stretched past its reach no longer snaps: the stake slides after
the ship and stays at full reach, and the line keeps cutting (with TAUT at x2, its full stretch). Only WHIP's SNAP
still snaps a line (its x4 cut along the whole line is the reason to). The line is drawn white near its reach only
on a SNAP ship, where white still means "about to snap". Rules tests: a stretched line drags its stake to full reach
and does not snap; a dragged line still cuts; with SNAP the line snaps and the stake is gone (650 checks with
milestone 5). LEASH's card says "STRETCHED, IT DRAGS THE STAKE".

Measured (`evidence/m5`, scratch probe `stakes.cjs`: stake lifetimes and LEASH's share of the damage, 8 to 12 seeds,
before = the same working copy with the old snap):
- TETHER: stake life median 114 to 140 ticks before, 149 after with every mover (TAUT halves the life to 150: the
  stakes now die only of age or the cap); lines standing 1.6 to 1.7 before, 1.8 to 1.9 after; LEASH's share 11 to 18%
  (human-limited 18 → 18, committed FIELD 14 → 11, full-knowledge FIELD 13 → 14).
- WARDEN (LEASH bought): median 219 → 199 (replacement by the cap), share 2 → 3%.
- WHIP: unchanged by design (SNAP): median 104, share 16% with the human-limited EDGE shopper. **The person's s15
  question was asked on WHIP, and on WHIP nothing changes**: its lines still snap, and LEASH there is still about a
  sixth of the damage. If WHIP's LEASH should also last, the choice is WHIP's (SNAP snapping only on a deliberate
  stretch, e.g. 1.5x reach), not LEASH's; held for the person.
- The bar (median above 150) cannot be read as written: on TETHER TAUT caps a stake's life at 150, and elsewhere the
  cap of stakes replaces them every 75 x cap ticks. What the bar was for (lines that do not die early) holds: no
  stake of a non-SNAP ship dies before its age or its replacement. The policies' LEASH share did not rise past
  BRAMBLE's on the same ships.

## Session 16 work: S11-4's PHALANX, milestone 5 (2026-11-19, working copy)

The person asked for the backlog's next steps to be carried through: S15-2 (above), the carried points, and one
milestone. Each element with the cheap checks of this directory's `AGENTS.md`; the policy measurements in milestone
5's pass (below). Evidence `evidence/m5/`.

**S11-4's next element: the PHALANX** (candidates were walls that hurt, a sweep from one side, darts that outlive their
source; built as the sweep, kept within "every threat is a body that can be destroyed"). A column of 16 shields at
one wall, spaced over the field's height with one gap four spacings wide (133 px), marching straight across at 0.9
(about 15 s a crossing in wave 17); each held to its own lane; at the far wall it leaves, unpaid. A column that would
appear within `CLEAR` of the ship appears at the other wall instead (it comes in whole, never slid apart). Waves 17
(2 columns), 18 (2), 19 (3; the boss wave's 40% mix brings one and a fragment). Pale coral, a tall shield with a bar
across its face; name, edge mark and first-hit name like the other tough kinds. Rules tests (5).
- First form, plain bodies (10 health, ramped as the tough kinds): the full-knowledge STREAM shopper met 384 in 3 runs
  reaching wave 17 and killed every one within 1.8 s on average; no hit by one. A late build deletes it: not S11-4's
  kind of threat.
- **Its face stops bullets** (as a BULWARK's arc; `shielded`): from ahead of the column the ship's stream is spent on
  it, from behind it hits. Life 4.3 s on the same runs; still no hit by one. Blades, blasts, mines and the floor reach
  it as they reach a bulwark.
- From the person's s14 state at wave 17 (BASTION, saved with `state-probe.cjs` on 25-m3, played on these rules,
  8 to 12 seeds, scratch `fromstate.cjs`): strong10, fortress and human20 never touch a phalanx (closest 88 px); hits
  a minute 11 to 16 with or without it. The policies treat a column as a body to keep clear of; what it does to
  them is take their fire. Whether it pins a person who sees 64% of the field is the session's question. The outside
  reader check (can a column and its gap be named off a frame) was not run.
- **Nothing shoves it** (as a hive): in a frame at the person's camera (`evidence/m5/cam17-*.png`) the crowd had bent
  the column into a fence with no visible gap. Now a body against a shield is pushed off it and the shield holds its
  line (and nothing throws it: SHOCKWAVE, UNDERTOW, VORTEX's pull, a hit's shove); a marching column pushes the crowd
  ahead of it. Rules test. The pass's PHALANX figures were taken before this (frozen copy) and rerun after (below).

**Milestone 5: ships 31 to 36, two weapons, three items** (appended after GOAD, so saved states' ship indices hold;
`C.SHIP_COLS` 18: two rows of 18 on the select). Chosen to bring STREAM and HOARD to five weapons each and to give
weapons no ship started with (GLAIVE, ANCHOR) a ship:
- **FLARE** (STREAM, BLAST): a slow bolt (9) at the nearest that passes through everything (pierce 99, 0.7) and bursts
  where its range ends (radius 46, x4 its damage), or where a wall, pillar or shield stops it; counts as a blast for
  VOLATILE, SPARKS and SPOILS. Grows with gun range. **DRAGNET** (HOARD, STREAM): bolts (1.3, every 12 ticks) at the
  nearest; every shard within 18 x pickup reach of a bolt flies to the ship, and the bolt hits 25% harder for each,
  four at most (x2.44; `C.NET_N`, a rules test). Grows with pickup reach.
- **LONG SHOT** (STREAM): a bullet hits up to 60% harder the farther it has flown (its share of its flight); -10% fire
  rate. **QUICKSILVER** (HOARD, EDGE): +4% speed for every 10 shards taken this wave, +32% at most; -1 hull.
  **KINDLING** (BLAST, HOARD): in overdrive blasts 35% wider, out of it 15% smaller.
- Ships, each from one new trait: **HALO** (BLAST; FLARE + PULSE; KEEPAWAY: +40% damage past 200 from the ship, -20%
  within 100), **SEINE** (STREAM; DRAGNET + PULSE; CATCH: a shard a bolt brings in adds 2 to the multiplier, pickup
  reach -30%), **FENCER** (EDGE; GLAIVE + PULSE; FEINT: +50% damage to what the ship flies toward, -25% to what it
  flies away from), **TRAWLER** (HOARD sideways from STREAM; PULSE; TRAWL, a HOARD part: every bullet brings in the
  shards it crosses, pickup reach -25%), **PLINTH** (STREAM sideways from FIELD; ANCHOR + PULSE; ROOTED, a STREAM part:
  standing still guns fire 50% faster, moving 10% slower), **CLAYMORE** (BLAST sideways from EDGE; SCATTER; POINT
  CHARGE, a BLAST part: what the ship's weapons kill within 110 of it bursts). Silhouettes for each.
- The templates and the four places: glyphs (FLARE, DRAGNET, and `dist` for LONG SHOT's condition), icon rows, firing
  voices; FLARE's burst is an ordinary blast (event, sound, drawing), DRAGNET's haul is the shards' own pull. The
  movement policy knows FLARE (keep the crowd near its burst), KEEPAWAY (past 200), ROOTED (stand while safe), POINT
  CHARGE and FEINT (close work). Item weights 3, weapon weights 5.
- Rules tests for each, bounds included (DRAGNET's four, QUICKSILVER's +32%, LONG SHOT's +60%); 650 checks. The shop's
  lean test now draws 100 seeds, not 30: with three more HOARD-tagged items it read 1.48x at 30 (1.59x at 200)
  against its 1.5x bar. The browser test accepts a DEEPEN of more than one part (the first card bought now differs).
  Parity `aad39c60` (was `f83532d3`: new cards change the shop's draws).

**First reading, 8 seeds** (`families-new8.txt`): FENCER (EDGE and STREAM 14.1 to 14.4) and CLAYMORE (EDGE 16.0, BLAST
11.8, top 8/8) sit inside the old ships' spread. SEINE died in wave 4 with every shopper, buying nothing: DRAGNET alone
fires at 60% of PULSE's rate and every early coin went to repairs; PLINTH (ANCHOR alone) the same in wave 6; HALO 7.4 to
9.1; TRAWLER 4.9 to 8.4. Changed (`families-fix8.txt`, `-fix8b.txt`): SEINE and PLINTH start with PULSE as well;
DRAGNET every 12 ticks at 1.3, not 16 at 1.2; HALO 13 hull, KEEPAWAY's minus -20% within 100, not -40%; TRAWLER 12
hull (its card's minus now -3% speed), TRAWL -25% reach, not -40%; ROOTED -10% moving, not -20%. After: SEINE 7/8
with STREAM and HOARD (wave 19.5); TRAWLER HOARD 13.5 (its target, 4/8); PLINTH STREAM 11.3 (its target, 2/8); HALO
STREAM 11.9, BLAST 10.5 (its target second). Left there: HALO and PLINTH join SURVEYOR, WHIP and TETHER as the weakest
ships (A7); fixing them further on 8 seeds would be tuning on the policies between sessions.

## Milestone 5's balance pass (2026-11-19), build 27-m5

Measured on a frozen copy of the working copy after the fixes above and before PHALANX became unshovable (chain
`evidence/m5/pass.sh`, about 4 h 10 min), 12 seeds and full-knowledge shoppers unless named. The new measurement
policy (BACKLOG, section E) was written during this pass; the pass itself still ran the full table. No synergy cut.

**`families.cjs 12`, all 36 ships** (`families.txt`, copied to `reports/families.txt`). Best clears/12: VECTOR 10,
ANVIL 2, NEEDLE 8, WARDEN 2, RAZOR 5, CINDER 5, FLINT 6, HARROW 3, SKIFF 5, DREDGE 6, GILT 10, DRIFTER 6, MAGPIE 6,
LEDGER 9, BRACE 7, COMET 4, GLACIER 5, KILN 4, BASTION 6, MOTH 8, WISP 4, SPARK 6, CUTPURSE 9, PEDLAR 5, TETHER 5,
EDDY 2, SURVEYOR 4, PETARD 4, WHIP 2, GOAD 5; new: HALO 1 (best wave 11.0, STREAM; its target BLAST 10.6), SEINE 11
(STREAM and HOARD, waves 20.0 and 20.1), FENCER 4 (EDGE 14.3, its target), TRAWLER 5 (best wave 13.7, STREAM and EDGE;
its target HOARD 12.1), PLINTH 3 (STREAM 11.8, its target), CLAYMORE 2 (EDGE 15.0; its target BLAST 11.8).
- A7 (within 15 points): not met, 1 to 11 of 12. The weakest by best wave: HALO 11.0, PLINTH 11.8, WHIP 12.5, EDDY
  13.4, SURVEYOR 13.5, TRAWLER 13.7. SEINE is now the strongest ship (HOARD shopper 11/12, 3,600 coins leaving a shop).
- Best family by wave: STREAM on 17 ships, EDGE 7, BLAST 6, HOARD 6, **FIELD on none** (LEDGER and GLACIER had it at
  milestone 4; both now lead with STREAM or HOARD). P6's "each family best on two ships" is not met for FIELD.

**NOTRAITS on MOTH, ANVIL, BASTION, PETARD, 24 seeds** (`families-notraits24.txt`, `-traits24.txt`; carried from
milestone 4, where 12 seeds said all four do better without). Clears summed over the seven shoppers, without/with
traits: MOTH 52/34 (HOARD 17/14, random 10/3): its traits cost it, as at milestones 3 and 4. ANVIL 20/18, PETARD
26/24: inside the noise; PETARD's own BLAST shopper 1 -> 4 with them. BASTION 22/26: its traits help (HOARD 3 -> 9).
So of the four only MOTH is confirmed; it is recorded under P6 for a rework, not changed between sessions.

**New items** (`screen.cjs 960`, `screen.txt`; `element.cjs 96`, fitHunter on VECTOR, `elem96.txt`, base 42/96):
LONG SHOT ban 42, prefer 44 (screen: preferred +5 clear points ±2, wave +0.30 ±0.32): a weak gain, kept. QUICKSILVER
ban 45, prefer 40, screen within the noise both ways: moves nothing for these shoppers. KINDLING ban 42, prefer 38,
screen preferred +0.45 ±0.33 waves: nothing past the noise. QUICKSILVER and KINDLING join E2's list of items that move
nothing measurable (a content decision at the next batch, items being judged in batches); nothing removed.
`ablate.cjs 12` (`reports/ablation.txt`, base 5/12): no item moves more than two clears.

**E1's weapon cells** (each family's committed shopper held to one weapon, 8 seeds, four ships a family; `e1-*.txt`).
Bar: each weapon is some family's best on some ship.
- SIPHON: EDGE's best on RAZOR (3/8, wave 14.5), FENCER and MOTH. Met.
- VORTEX: FIELD's best wave on EDDY (8.8) and BLAST's on CINDER (10.8, joint with TOLL). Met, narrowly.
- LEASH: best on no ship (WARDEN 9.8 against MINE 11.8; WHIP all EDGE weapons within 9.3 to 9.8). Not met.
- FLARE: best on no ship (SEINE 17.3 against DRAGNET 21.0; HALO's BLAST cells 6.6 to 8.5, all poor). Not met.
- DRAGNET: the best in STREAM on VECTOR (5/8, wave 15.8 against PULSE 2/8, 10.6) and SEINE (8/8), the best in HOARD on
  all four ships. Too far ahead: see below.
- FIELD: 0/8 with every weapon on every ship tried (WARDEN, TETHER, EDDY, GLACIER).

**DRAGNET's cap** (after the pass, working copy). The card says "X2 AT MOST" but `C.NET_N` 4 let a bolt reach x2.44:
now 3 (x1.95), as the card says. The rules test reads the constant. Remeasured (`families-net3.txt`, the changed ships
and the six reference ships, 12 seeds; `e1-net3.txt`, 8 seeds): VECTOR's DRAGNET cell 4/8, wave 14.3 (was 15.8;
PULSE 2/8, 10.6); SEINE's 6/8, 18.5 (was 8/8, 21.0); still STREAM's best, no longer by double. SEINE itself barely
moved (HOARD 12/12, STREAM 10/12): its strength is the haul and CATCH's multiplier, not the cap. Left there: the
strongest ship is a synergy, not an exploit (bought into, visible), and it is the session's question. The six
reference ships within one clear of the full table. Parity `aad39c60` unchanged (VECTOR's parity run never holds
DRAGNET); `test` (651 checks, both renderers) and `test:mix` pass.

**PHALANX after the unshovable change** (`phalanx24-wall.txt`, VECTOR, 24 seeds, with / without): strong10 13/14,
fam_stream 21/20, hunter 14/14 (the frozen form: 14/14, 21/20, 13/14). No change for the policies, which keep clear of
a column. Kept in the build for the person's session (S11-4's bar is a person's play; enemies are judged one at a
time): does a column pin a person, and can they find its gap. If it pins nobody it is removed, as the PRESS was.

**Ladder of this build** (VECTOR, level 0, 16 seeds, `reports/ladder.json`, after DRAGNET's cap): idle, loop and greedy
die in waves 1 to 2, pure dodging in wave 4; human-limited 6 to 25% (STREAM 63%, BLAST 0%, HOARD 25%); full-knowledge
strong10 56%, hunter 56%, fitHunter 50%, STREAM 81%, BLAST 6%, FIELD 6%, EDGE 13%, HOARD 50%; random shopper 6%. Against
milestone 4: STREAM 63 -> 81%, HOARD 13 -> 50%, the plain shoppers 25-38 -> 50-56%: DRAGNET (a STREAM and HOARD weapon
these shoppers buy) made VECTOR's run easier. The top policy still loses a fifth of its runs: the pressure check
holds, narrowly. Not tuned back between sessions: whether it is too easy is the person's to say. Difficulty
uncalibrated: no session on this build.

## Session s16 (27-m5, 2026-11-20): CLAYMORE to wave 6; "the difficulty is fine"

One run (`tmp/playtests/swath/s16/`, 5:48, seed 43040), replayed on `27-m5`: 348 hashes match. The person's comment:
"難度は問題ない" (the difficulty is fine). Evidence `evidence/s16/` (`session-probe`, `shop-probe`, `kinds-probe`,
`claymore-human.txt`).
- **The run.** CLAYMORE (new in milestone 5), died in wave 6 to a dart with 21 hits (darts 7, a charger 1, the rest
  chasers), two repairs, 66 coins unspent. Bought SPILLWAY, SHOCKWAVE, TRIPWIRE, SHORT FUSE, RAMPART, TOLL, MINE: MAIN
  BLAST held from wave 3 (8 parts, no DEEPEN). Damage: POINT CHARGE's bursts 1,333, RAMPART 1,091, SCATTER 934, MINE
  348: the trait did what it says, the largest share of the run. Launchers: 11 came, none killed (they keep their
  distance, SCATTER's range is short on a ship with -15% range); their darts ended the run.
- **Where the person sits** (CLAYMORE, 12 seeds, the human-limited policies): human 10.3, human20 11.8, humanHunter
  11.3, BLAST 11.3, STREAM 14.9 (best waves). The person's wave 6 is below all of them: one run, so not a placement,
  but on the side the memory records (the policies overestimate a person, most on a ship new to them). No difficulty
  decision depends on it (the person calls it fine), so no rung was fitted.
- **The family matrix (P7)**: CLAYMORE is in it (milestone 5's table: EDGE best, 15.0; its target BLAST 11.8).
- **Not reached**: every question this build was handed over with lies past wave 6 or on other ships (LEASH,
  PHALANX in waves 17 to 19, SEINE, HALO, PLINTH, QUICKSILVER and KINDLING were not seen). They stay open.
- Finding, held (not a rule change on one run): a short-range BLAST ship has no answer of its own to launchers until
  it buys range or a blast that reaches them; recorded under A7 with CLAYMORE's row.
- Difficulty: calibrated only in the person's word for this build and its early waves ("fine", s16, below the
  human-limited bracket on CLAYMORE); the late waves are uncalibrated on 27-m5.

## Session 17 work: milestone 6, the last ship batch (2026-11-20, working copy)

The person asked for SWATH's work to be continued. No play session had arrived since s16 (one run on 27-m5, wave 6),
so none of the backlog's session questions could be answered; the next step was milestone 6 ("What comes next",
step 4). Each element with the cheap checks of this directory's `AGENTS.md`; the policy measurements in milestone 6's
pass (below). Evidence `evidence/m6/`.

**Chosen to carry the open points**: FIELD was the best family on no ship and every FIELD weapon cell was 0/8 (P6,
E1). The policies (and most people) keep moving; FIELD's turrets stay where they were laid. So both new weapons and
four of the six items are FIELD parts that work for a ship on the move, and three of the six ships aim at FIELD.
- **PALISADE** (FIELD, EDGE): on the move, every 60 ticks, a wall across the ship's wake (22 behind it, at right angles
  to its heading, 72 long times blast radius); count[tier] walls stand (2 to 6, DEPOT +1), 6 s each. A body touching
  one is put back on the side it came from and cut (2.2 a tier, once every 12 ticks per body); a lunging charger stops
  at it. Not the boss, a hive or a phalanx's shield; the ship and bullets pass. Drawn as a bar in its accent with
  three stakes across it (CROSSLINK's beams are bars of the same accent).
- **CAIRN** (FIELD, HOARD): every 8 s a turret (`fix 'c'`, 1 to 3 standing) where the ship is. Loose shards within 90
  are drawn to it and held, unfading, 40 at most (`C.CAIRN_MAX`, a rules test); it fires faster for each, x3 at 20.
  The ship flying within its pickup reach (+16) of a cairn takes all it holds; a cairn replaced or taken apart lets its
  shards go where they lie (they fade from then). The decision it asks: go back to cash in (multiplier and coins)
  or leave the heap to feed the turret. First form had a bug: the cap was checked against a count made in the same
  pass, so one cairn banked 900 (found by a probe, fixed: counted before any is drawn).
- Items: **TENDER** (FIELD; turrets creep after the ship at 0.6 a tick, stopping 70 from it; turrets 15% slower),
  **OVERWATCH** (FIELD, STREAM; turrets shoot what is nearest the ship; -10% damage), **GROUNDWORK** (FIELD; turrets
  fire faster the longer they stand, +60% after 6 s; mines 20% weaker), **SALVAGE** (HOARD, FIELD; a turret replaced or
  taken apart drops 4 shards; one that stood its time out does not; -10% pickup reach), **CROWBAR** (EDGE, BLAST; +80%
  to the bulwark, phalanx and boss, -10% to the rest), **QUICK HANDS** (HOARD, EDGE; a shard taken within 1 s of its
  drop adds 2 more to the multiplier; held shards do not count; shards fade 15% sooner). 60 items.
- Ships, each from one new trait (appended after CLAYMORE; three rows of 14 on the select): **DROVER** (FIELD; POST +
  PULSE; MUSTER, a FIELD part: on the move a turret every 3 s, each standing 5 s; -15% damage), **MASON** (FIELD;
  PALISADE + PULSE; MORTISE: what a wall holds back takes 60% more for 1 s; -5% speed; made a FIELD part after the
  first reading, below), **BRAZIER** (FIELD sideways from BLAST; MORTAR + PULSE; FOOTHOLD, a FIELD part: a blast that
  kills 4 or more raises a turret there, one every 2 s, four stand), **BURSAR** (HOARD sideways from FIELD; CAIRN +
  PULSE; VAULT, a HOARD part: a shard from a cairn adds 2 more to the multiplier; pickup reach -25%), **MIRE** (EDGE;
  SCATTER + PULSE; UNDERFOOT: enemies within 110 are 25% slower; gun range -20%), **FURNACE** (BLAST; MORTAR + PULSE;
  BACKDRAFT: blasts within 150 of the ship 40% wider, beyond 300 20% smaller). DROVER and BURSAR were given a base
  minus (pickup reach, speed) when the card test found none. 42 ships: the final count of section E.
- **MOTH's rework** (P6: its traits cost it at milestones 3 to 5, 52 against 34 clears at 24 seeds): SCAVENGER's fodder
  0.5 -> 0.75 (the tough kinds still x2).
- **The 15th kind, the URCHIN** (one element, judged alone below): a burr (12 health, 1.15 speed) that drifts at the
  ship turning slowly; killed, it throws 8 spines straight out the way they point (darts of 1 health, 4.2 a tick, gone
  after 34 ticks, about 140 units). Killed from afar it is harmless; killed beside the ship, the ship is where the
  spines go unless it stands between two. It answers close kills (EDGE, BLAST's bursts, POINT CHARGE) with a threat
  that is still a body to destroy. Waves 16 (8), 18 (8), 19 (10): wave 16 had no new kind. Drawn turned the way its
  spines will fly; salmon (a first cream was too near the shards' gold).
- The fifth place (templates): glyphs for PALISADE, CAIRN and the conditions `shield` and `fresh`; six icon rows;
  firing voices (a dull knock; FIELD's blip with HOARD's bell after it); the `spines` event (a dry burst, a ring going
  out); URCHIN's colour, name, edge mark and silhouette in both renderers; six ship silhouettes. Bots: item weights 3,
  weapon weights 4; the turret items valued only with turrets, CROWBAR from wave 8; movement knows CAIRN (fight near
  the cairns; held shards draw it back as any shard), BACKDRAFT (the crowd within 150), UNDERFOOT (close work).
- **Found on the way, fixed**: since milestone 5 a `// CATCH` comment had swallowed `if (st.mult > st.best) st.best =
  st.mult;` on the pickup line, so the end screen's BEST MULTIPLIER read x1 on 27-m5 (drawing only: `best` is not in
  the hash; rules test added). QUICK HANDS first read the shard's age after it had been zeroed (rules test caught it).
- Rules tests 689 checks (were 651): every new element, the bounds (CAIRN_MAX, FOOT_N, MUSTER's two standing), the
  select grid's three rows. Parity `7ce701e2` before the pass's changes.

**First reading, 8 seeds** (`families-new8.txt`, the six new ships, seven shoppers): none broken (best waves 13.6 to
16.5, inside the old ships' spread). Best family by mean wave: DROVER FIELD 13.6 (its target), MASON EDGE / BLAST 14.8
(FIELD 14.3), BRAZIER EDGE 15.0 (FIELD 14.4), BURSAR HOARD 16.5 (its target, 5/8), MIRE HOARD 15.9 (target EDGE 14.6),
FURNACE BLAST 14.1 (its target). Changed: MORTISE counts as a FIELD part (so PALISADE + MORTISE make FIELD the MAIN
family from the start, as a sideways ship's conversion does). Nothing else tuned on 8 seeds.

## Milestone 6's balance pass (2026-11-20), build 28-m6

Measured on a frozen copy of the working copy after MORTISE became a FIELD part (chain `evidence/m6/pass.sh`, 4 h 35
min), 12 seeds and full-knowledge shoppers unless named. No synergy cut.

**`families.cjs 12`, all 42 ships** (`families.txt`, copied to `reports/families.txt`; the full table once, the last
ship batch). Best clears/12: VECTOR 10, ANVIL 5, NEEDLE 10, WARDEN 1, CINDER 6, RAZOR 4, FLINT 9, HARROW 4, SKIFF 5,
DREDGE 6, GILT 10, DRIFTER 4, MAGPIE 8, LEDGER 11, BRACE 8, COMET 2, GLACIER 4, KILN 4, BASTION 6, MOTH 10, WISP 4,
SPARK 5, CUTPURSE 10, PEDLAR 6, TETHER 2, EDDY 2, SURVEYOR 1, PETARD 4, WHIP 0, GOAD 5, HALO 1, SEINE 11, FENCER 2,
TRAWLER 4, PLINTH 1, CLAYMORE 2; new: DROVER 2, MASON 3, BRAZIER 5, BURSAR 8, MIRE 6, FURNACE 5.
- **P6, best family by wave: STREAM 11 ships, HOARD 12, EDGE 8, BLAST 6, FIELD 5** (LEDGER 20.1, PEDLAR 16.6, GLACIER
  14.0, DROVER 12.8, TRAWLER 11.5). For the first time every family is the best on two ships or more: P6's "each family
  best for at least two ships" is met. FIELD was best on none at milestone 5; FIELD's best wave rose on most FIELD-
  leaning ships (PALISADE and the turret items are bought by its shopper: `dmg%` rows). FIELD is still the worst family
  on 14 ships.
- The new ships against their targets: DROVER FIELD 12.8 (target, best); BRAZIER HOARD 15.6, FIELD 15.3 (target, within
  the noise); MASON HOARD 15.5, FIELD 13.6 (target, its worst); BURSAR HOARD 17.0 (target); MIRE HOARD 16.5, EDGE 13.9
  (target second); FURNACE BLAST 14.9 (target). Four of six reach or tie their target; "two of the six made so that
  FIELD is their best family" is met by DROVER and, inside the noise, BRAZIER. MASON misses: its wall pins well (E1
  below) but its shoppers win more by taking HOARD past it.
- **A7** (within 15 points): not met, 0 to 11 of 12 (milestone 5: 1 to 11). Weakest: WHIP 0, WARDEN, SURVEYOR, HALO,
  PLINTH 1. Strongest LEDGER and SEINE 11.

**NOTRAITS on the six new ships and MOTH, 24 seeds** (`families-notraits24.txt`, `-traits24.txt`; clears summed over
seven shoppers without/with traits, and the best family each way):
- MOTH 53/68 (HOARD 16 -> 20, EDGE 7 -> 13): **the rework works**; at milestone 5 its traits cost it (52/34). P6's
  carried MOTH point is closed.
- FURNACE 18/32: BACKDRAFT decides its family (best STREAM 13.3 without, BLAST 15.0 with: BLAST 1 -> 5 clears).
- DROVER 11/13 (inside the noise), but MUSTER decides the family: best STREAM 12.4 without, FIELD 12.8 with.
- BRAZIER 19/35: FOOTHOLD lifts FIELD 11.2 -> 15.5 (0 -> 5 clears), to within 0.5 of HOARD.
- MASON 13/25: MORTISE helps every family (+1 to 2 waves each), FIELD no more than the others; it steers nothing.
- BURSAR 39/44 over all shoppers, but its own HOARD shopper 17 -> 13 clears (17.6 -> 15.0): VAULT's -25% reach cost the
  family it is made for more than its +2 a cairn shard gave. Changed after the pass: reach -10% (below).
- MIRE 21/20: UNDERFOOT moves nothing measurable; HOARD is best either way, EDGE second-to-third. Held: a trait without
  a clear effect alone stays in the vocabulary (P2's decision); judged again by a person.
So five of the six new traits decide or lift their ship's family (P6's "traits change the best family" bar met on
FURNACE, DROVER, BRAZIER's FIELD); MORTISE and UNDERFOOT do not.

**The URCHIN, alone** (`urchin24.txt`, 24 seeds, with and without: strong10, fam_stream, fam_edge, hunter on VECTOR,
RAZOR and CLAYMORE, the two close-range ships): clears 12/11, 16/15, 3/3, 10/10 on VECTOR; RAZOR identical both ways;
CLAYMORE 2/3, 1/1, 3/4, 0/1. Hits per run equal within one. No change for the policies, which kill it at range and
outrun its spines; as for the PHALANX at milestone 5, it is kept for the person's session (E3's bar is the best action
on its wave: does a person stop killing it up close, or stand between spines). If it changes nothing for a person it is
removed.

**New items** (`screen.cjs 960`, `screen.txt`; `element.cjs 96`, fitHunter on VECTOR, `elem96.txt`, base 30/96).
- OVERWATCH: preferred +0.78 ±0.35 waves, +7 clear points (the screen's call `.+`); 96 seeds ban 33, prefer 28 (inside
  the noise). A gain when wanted: kept.
- CROWBAR: preferred +0.50 ±0.35, banned +0.19: a weak gain, kept.
- TENDER, SALVAGE, GROUNDWORK, QUICK HANDS: inside the noise both ways (GROUNDWORK and QUICK HANDS banned -0.54 ±0.35,
  i.e. a run without them did slightly better, not past two errors). They join E2's list of items that move nothing
  measurable for these shoppers; three of them are turret items, which fitHunter (STREAM) values at 0 without turrets,
  so the screen's mixed shoppers are their only reading. Nothing removed: items are judged in batches and the batch is
  the last one (E2's decision on the list is the content decision after the session).
- Every new item is bought by some shopper (screen `copies usual` 0.10 to 0.27); none by all. E2's bar holds for them.

**E1's weapon cells** (8 seeds, four ships a family; `e1-*.txt`). Bar: each weapon is some family's best on some ship.
- **PALISADE: met** in two families: FIELD's best on BRAZIER (1/8, wave 10.6), EDGE's best on MIRE (1/8, 12.1, against
  BRAMBLE 10.5) and FENCER (9.5).
- **CAIRN: not met.** HOARD on SEINE 4/8, 14.3 (DRAGNET 16.3); FIELD on WARDEN 10.3 (MINE 11.3); on BURSAR, its own
  ship, 10.6 against DRAGNET 14.4. It does its work as a second weapon (13% of BURSAR's HOARD damage, `families.txt`),
  not alone. Joins LEASH and FLARE under E1; not tuned on 8 seeds.
- FIELD's cells are no longer all 0/8: MASON POST 1/8, WARDEN MINE 1/8, BRAZIER PALISADE 1/8. FIELD as a single-weapon
  family is still the weakest (best waves 10 to 13 against HOARD's 13 to 16).

**After the pass** (working copy):
- **VAULT's minus -25% -> -10% pickup reach** (BURSAR; the trait cost its own family, above).
  Remeasured (`families-bursar-vault10.txt`, 24 seeds, traits on): HOARD 18/24, wave 18.1 (without traits 17, 17.6;
  with -25% 13, 15.0); all seven shoppers 58 clears (44 before, 39 without traits). HOARD stays its best family by
  3.8 waves; VAULT now helps the family it is made for. BURSAR becomes one of the stronger ships (A7's top end, as
  SEINE and LEDGER), left there: its strength is a bought synergy.
- **G2, per-ship records** (for A7's weakest ships, "a reason to be picked rather than tuned on the policies"): each
  ship keeps, per level and in this browser, its highest wave, clears and best score (`swath.rec.v1`, one versioned
  key; T2's save is not built). The select tile carries a gold bar when the ship has cleared the level shown and a dim
  one when it has been flown there; the panel names the record; the end screen says when a run set the ship's best.
  So a ship with no clear is an open record, which no tuning gives. Drawing only (not in the hash, parity unchanged).
  Whether that is reason enough to pick WHIP or HALO is the person's to say; the alternatives (an unlock or ascension
  mark per ship, M1's currency) wait for the meta work.

**Ladder of this build** (VECTOR, level 0, 16 seeds, `reports/ladder.json`, after VAULT's change; 27 min): idle,
loop and greedy die in waves 1 to 2, pure dodging in wave 4; human-limited 13 to 19% (STREAM 38%, BLAST 6%, HOARD
13%); full-knowledge strong10 50%, hunter 50%, fitHunter 31%, STREAM 75%, BLAST 13%, FIELD 0%, EDGE 13%, HOARD 56%;
random shopper 13%. Against milestone 5: STREAM 81 -> 75%, human-limited STREAM 63 -> 38%, fitHunter 50 -> 31%; six
more items and two weapons dilute VECTOR's STREAM offers. The top policy loses a quarter of its runs: the pressure
check holds. FIELD on VECTOR stays 0% (VECTOR's FIELD is its worst family in the table). Parity `7ce701e2` (VECTOR's
parity run touches none of the changes after the pass); `test` (689 checks, both renderers), `test:display` and
`test:mix` pass. Difficulty uncalibrated: no session on this build.

## Session s17 (28-m6, 2026-11-20): PLINTH cleared, standing still half the time

One run (`tmp/playtests/swath/s17/`, 21:38, seed 277689), replayed on `28-m6`: 1,298 hashes match. (The zip first
named, `swath-27-m5-20261119-2229.zip`, is byte for byte s16's; the 28-m6 zip on the same desktop is this session's.)
Evidence `evidence/s17/` (`session-probe`, `kinds-probe`, `shop-probe`, `hazard-probe`, `still`).
- **The run.** PLINTH (ROOTED: guns 50% faster standing still), **cleared all 20 waves**, score 497,508,125, 20 hits,
  4 repairs, 7,689 coins unspent. Bought OVERCLOCK x5, HOLLOW POINT, LONG SHOT, TINDER, FRAGMENTS, SPLITTER, PIERCER,
  QUICKSILVER, KINDLING, CRATER, TALLY, RICOCHET, CROWBAR, SPILLWAY, PLATING; weapons ANCHOR, PULSE, DRAGNET, FLARE all
  to V; MAIN STREAM. Damage: ANCHOR 395k, PULSE 202k, DRAGNET 171k, FRAGMENTS 131k, FLARE 122k. Overdrive held from
  wave 7 on.
- **Standing still**: 49% of wave time (32 to 68% per wave; most in waves 11 to 15). The policies never stand still,
  which is why PLINTH is among the weakest ships in the table (milestone 6: 1/12, best wave 9.3, the full-knowledge
  shoppers). On PLINTH the person is far above every policy: A7's "weakest" for PLINTH is the policies' blind spot, not
  the ship's. Recorded under A7; no policy fitted (no difficulty decision depends on it yet).
- **The person's points** (comments in the chat):
  1. *A stationary ship cannot avoid the SAPPER's traps landing on it; should the throw-to-landing be longer?* Both
     trap hits (wave 15) came after the ship had stood still 1.6 s and 2.8 s, on fields of 68 and 256 enemies; the
     trap took 0.5 s to fly and 0.5 s to arm, its landing mark a thin ring. **Done**: `SA.fly` 30 -> 60 (1 s of
     flight, 1.5 s from throw to armed), and while it flies a ring in the sapper's colour closes on the landing spot
     (36 -> 12, line 2, both renderers). The trap still asks a still ship to move; it now says so in time. Rules test
     (690 checks).
  2. *The LOOM's purple ring round the ship is hard to see among many enemies.* Four ring hits (waves 15, 17, 19, 19)
     on fields of 40 to 184; the ring was a 3-wide lilac line (1.5 dashed while it warns), lilac being near the
     splitter's purple and the borer's magenta. **Done** (drawing only): a dark band (9 wide, the field's colour)
     under every segment, the line 4 wide (2.5 while it warns, brighter). Frames checked in both renderers on a wave-18
     crowd of 84.
  3. *How many items raise bullet speed?* None. Two lower it as their minus: HEAVY ROUNDS (-15% each) and SEEKER (-20%).
     No weapon tier or trait raises it. Answered; recorded as an open point (E2: a STREAM item for bullet speed is the
     obvious gap, if the person wants one).
- Milestone 6's questions: the URCHIN came 28 times, killed 28, 2 hits (its spines; the person killed most at 254 on
  average, 32% within 150). PALISADE, CAIRN, the FIELD ships, the records: not met on PLINTH. They stay open.
- Difficulty: on 28-m6, PLINTH, the person cleared with 20 hits: above every policy on that ship. No calibration
  statement for other ships.
- **Ladder after the trap change** (`evidence/s17/ladder.log`, `reports/ladder.json`, VECTOR, 16 seeds): human-limited
  6 to 19% (STREAM 38%, BLAST 6%, HOARD 25%); full-knowledge strong10 63%, hunter 50%, fitHunter 31%, STREAM 56%,
  BLAST 13%, FIELD 0%, EDGE 13%, HOARD 50%; random 13%. Against 28-m6 the cells move both ways by one to three runs
  of 16 (STREAM 75 -> 56%, strong10 50 -> 63%): the change reaches waves 8 on and the runs diverge from there; no
  direction. The top policy still loses over a third of its runs. Parity `7ce701e2` (its run ends before the first
  sapper); `test` (690 checks, both renderers) passes. Snapshot `29-m6b`.

## Session 18 work: milestone 7, the third arena, wave modifiers, four items (2026-11-20, working copy)

The person asked for SWATH's work to be continued. 29-m6b was not played (the person, after s17), so the next step was
the backlog's: reach the remaining final targets of section E (the third arena, the six wave modifiers, items from 60
towards 70), then hand over one build. Evidence `evidence/m7/`. Parity `7ce701e2` -> `68193712` (the new items enter
the shop's draws; the modifiers change waves 4 to 18).

**Four items** (the stats only one item raised, s17's audit `evidence/s17/stat-gaps.txt`; each a flat stat with a minus
of its own, judged as a batch): **RIFLING** (STREAM; +30% bullet speed, -5% damage; three copies: the person's s17
question, no item raised bullet speed), **GRAPNEL** (HOARD, EDGE; +35% pickup reach, -1 hull; two: a second reach item
besides MAGNET, whose minus is shard life), **RESIN** (HOARD, FIELD; shards last 35% longer, -8% fire rate; two: a
second besides AMBER, whose minus is reach), **AUTOLOADER** (STREAM, EDGE; +18% fire rate, -12% gun range; three: a
second besides OVERCLOCK, whose minus is hull). Pickup reach and shard life keep their caps (twice the ship's own; a
rules test with GRAPNEL and MAGNET together). 64 items. Icons from existing glyphs; bot weights 3.

**The third arena, RIVER** (E4; one element, judged alone). Chosen over a ring or more pillars because PILLARS already
pushes against bullets; the river pushes against standing ground: a band across the middle (y 250 to 390) flows toward
the right wall at 1.3 a tick and carries the ship, every body but the boss, a hive and a phalanx column, and loose
shards; shots, shells, turrets, mines and anything laid stay where they are. So turrets and mines on its banks see the
swarm carried past them, shards dropped in it drift to the right wall, where the swarm also gathers, and a ship that
holds a spot in it has to fly against it. Drawn as a darker band with two banks and chevrons that flow at the
current's speed (both renderers); the ship select says "THE RIVER CARRIES YOU, THE SWARM AND THE SHARDS". The movement
policies know the current (the ship's, an enemy's and a shard's predicted place). The pillar checks now test
`arena === 1` (they tested any arena). Rules tests: the ship, a body and a shard in the band carried, a hive and a
turret not, nothing outside the band, no current on the open floor, no pillars in RIVER.

**Six wave modifiers** (C6; each one element, judged alone), on waves 4 SWARM (chasers x1.8, half as tough), 7 FAMINE
(chasers drop nothing, the tough kinds three times as much), 9 FOG (the ship's gun range x0.6), 11 IRONCLAD (chasers
x0.5, 2.2 times as tough), 14 GOLD RUSH (every kill drops a shard, shards last half as long), 18 STAMPEDE (chasers x0.8,
35% faster). Fixed per wave, as the campaign is; none on a boss wave. Each is a trade (the root rule: not the ordinary
game with pressure removed): more and weaker, fewer and tougher, shards in one place and not another, closer fighting,
faster gathering. Each pushes a family a different way: SWARM toward area (BLAST, FIELD); IRONCLAD toward damage on one
body (STREAM); FOG toward the close and laid families (EDGE, FIELD); FAMINE and GOLD RUSH at HOARD's gathering, one
starving the swarm's shards and one flooding them for a short life; STAMPEDE at standing builds. Shown three times:
the shop before it (NEXT WAVE, top right, in place of the standing note on prices: a modifier is something to buy
for), the wave's banner (its name and what it does, held 2.7 s instead of 1.5), and its name under the wave bar while
the wave lasts. Wave 4's modifier is on the first wave that has none of its own kinds, waves 7 to 18 share theirs
with a new kind or not (only 2, 4, 18 and 19 have no new kind). Rules tests: one per wave, the counts, health and pace,
FOG's range for its wave only (back in the shop), FAMINE's and GOLD RUSH's drops and shard life. New tool
`tests/modwave.cjs` (below). Rules 728 checks.

**Measured** (`evidence/m7/`; each on a frozen copy; the six reference ships, 24 seeds unless said).

*The four items* (the screen, `screen.txt`, 960 runs; `elem96.txt`, 96 seeds, `ban_X` and `prefer_X` against
fitHunter): none moves anything beyond two standard errors (RIFLING +0.15 missed / +0.34 preferred, AUTOLOADER
+0.11 / -0.31, RESIN +0.10 / -0.15, GRAPNEL +0.06 / -0.44, each ±0.33 waves). Each is bought in 21 to 27% of runs, so
E2's bar (none bought by no shopper, none by all) holds. Added to E2's list of items that move nothing measurable, as
milestone 6's were; kept, since each is the second source of a stat the person asked for.

*The six modifiers, first pass* (`modwave24.txt`; `tests/modwave.cjs`: at the start of each modifier's wave the run is
forked and the wave played with and without it, per family shopper, hull lost in the wave, a lost run counting the
hull it had). The tool's own reading (the family losing least hull with the modifier against without it) gave SWARM
5/6 ships changed, FAMINE 0, FOG 2, IRONCLAD 2, GOLD RUSH 1, STAMPEDE 0. Read with its noise (`modwave-sig.txt`, written
for this: a change counts only when the new best beats the old by two standard errors under the modifier), none
changes the best family on any ship: the per-wave hull loss is small (0 to 1.5 for the best families) and the leader
leads by more than any modifier moves it. What does show is that families are hit unequally: a family x modifier
difference beyond three standard errors on hull on 1 ship each for SWARM (STREAM gains, EDGE loses), FOG (STREAM
loses more than HOARD), IRONCLAD; on the coins earned in the wave on 1 to 3 ships for FAMINE (HOARD earns more, the
others less: it takes HOARD +1.0 to +1.4 hull to gather the tough kinds' shards), IRONCLAD and GOLD RUSH; STAMPEDE on
nothing.

*Strengthened once* (the four that act on the fight): SWARM x2 chasers (was 1.8, the text already said twice), FOG
gun range x0.5 (0.6), IRONCLAD three times as tough (2.2), STAMPEDE 60% faster (35%). FAMINE and GOLD RUSH, already
the whole of their lever (no shards at all, every kill a shard), unchanged. Second pass (`modwave2-24.txt`,
`modwave2-sig.txt`): SWARM changes the best family beyond noise on 1 ship of 6, the others on none; unequal hits on
hull or coins beyond three standard errors: SWARM 2 ships, FAMINE 3, FOG 2, IRONCLAD 2, GOLD RUSH 3, STAMPEDE 0.
**C6's bar is not met** by any modifier on the policies. Kept in the build, not removed: they are the concept's own
named content, and the person decides (AGENTS.md: a named element that fails its test is asked about before it is
dropped). The question for the session: does a modifier change what the person does on its wave, or buys before it
(the shop names it)? The policies' movement does not plan for a wave ahead, so the shop-side effect is not measured.
Parity 68193712 → 2489ba5b with the strengthened modifiers.

*RIVER: built, measured, removed.* First table (24 seeds, all seven shoppers, `fam-river24.txt` against
`fam-open24.txt` and `fam-pillars24.txt`): the best family seemed to move on CINDER (BLAST to FIELD), LEDGER (STREAM to
HOARD) and PEDLAR (HOARD to EDGE), each by 0.1 to 1.7 waves, inside the noise. At 48 seeds with each seed's wave kept
(`fam-open48.txt`, `fam-river48.txt`, the five family shoppers; `families.cjs` now writes `wses`) the best family is
the same in both arenas on all six ships, and no arena x family difference passes three standard errors (largest
LEDGER BLAST against EDGE, -3.0 waves, z 2.5). RIVER mostly made the game harder (VECTOR's STREAM 18.0 to 14.6).

The bot sanity check (evaluating-gameplay-balance) on the current found what decided it. A movement policy that
ignores the current (its predictions without the drift) against one that models it, 48 seeds: VECTOR fitHunter 14.5
blind, 12.3 aware; any one of the three terms alone (the ship's drift, the shards', the enemies') worse than none
(10.3 to 11.8). Over the six ships with fitHunter and fam_stream the blind policy clears 175 runs to 157, hits even.
One real bug was found and fixed on the way: the policy carried a chaser by the drift after closing it on the ship,
so a chaser that would reach the ship was predicted 40 units past it (now: drift first, then it closes); it did not
change the result. The policies replan every tick, so the drift is corrected as it happens; knowing it ahead buys
nothing. That is AGENTS.md's own test of an element (a policy that takes it into account against one that does not)
and RIVER fails it, as it fails E4. One rework: the current at 2.4 a tick (was 1.3; the ship flies 3.8), so that
holding a place in the band is costly and the band sweeps chasers aside: the blind policy still as good or better on
four ships (VECTOR fitHunter 11.7 to 10.5, PEDLAR fam_stream 15.8 to 13.7), and all waves lower. **Removed** (the
current, its drawing in both renderers, the arena entry, the variants and its rules tests); the pillar checks keep
their `arena === 1` form. RIVER was this session's choice, not a named one (E4 names pillars or a ring), so it is
removed without asking. Arenas stay at 2; the ring is the next candidate (BACKLOG E4). Rules 722 checks; parity
2489ba5b (RIVER never touched the open floor).

**Handed over as `30-m7`** (`BUILD = 'm7'`; parity 2489ba5b; rules 722 checks; review kit at the replay level). The
ladder (`evidence/m7/ladder.txt`, 16 seeds; `reports/ladder.json`): idle, circle and greedy lost by wave 1 or 2,
fleer 4; the oracle policies 15.7 to 17.8 waves (strong10 44% clears, hunter 44%, fitHunter 50%, fam_stream 63%);
the family shoppers BLAST, FIELD, EDGE 10.4 to 11.4 and HOARD 12.4; the human-limited ones 8.1 to 12.6 (human 9.0,
humfam_stream 12.6 with 31% clears). Difficulty uncalibrated on this build: no session on it (the last was s17, on
28-m6). Not measured: the modifiers' effect on the shop (no policy plans a wave ahead), and any of this build on a
person.

## Session s18 (2026-11-21, on 30-m7)

Zip `tmp/playtests/swath/s18/swath-30-m7-20261120-2323.zip`, two runs, both replayed (60 and 382 hashes match). Run 1
left at the ship select. Run 2: HALO, level 3, lost in wave 7 (FAMINE) to a chaser, 826,160 points, weapons MORTAR 1,
FLARE 2, PULSE 2, gun range x1.58.

The person: **"wave 7's character was clear, and it changed my play"** (FAMINE: the first modifier with a person's
verdict for C6; the policies saw it only in coins and HOARD's hull). **"Where does FLARE aim? Does it hit enemies?"**

FLARE (probe `flare.cjs`, on the run): it aims as a gun does (the nearest enemy in range, a little lead), pierces
everything, and bursts only where its range ends (1.1 x 250 x gun range: about 435 units from the ship with x1.58).
The burst (4x damage, radius 46) is the weapon's point, but it lands far behind what it was aimed at: of 572 bursts,
190 (33%) had any enemy in the blast; waves 1 and 2 only 3 of 27 and 7 of 40. HALO's trait keeps the crowd near and
its gun range is high, so its bursts go furthest past the crowd. FLARE still made 50% of the run's damage (the
pass-through hits and the bursts that landed). Finding: the burst point is set by range, not by the target, so the
person cannot see what it is aiming at and most bursts are wasted; a candidate is to burst where the target will be
(the bolt still pierces on the way), with range only limiting how far it reaches.

**Done on it (working copy, after 30-m7).** First tried: the bolt bursts on its target (its life cut to the target's
lead point). The person asked whether that makes it MORTAR (a blast put on enemies; MORTAR chooses the thickest crowd
and arcs over) and it does: what set FLARE apart was a burst at a fixed distance, to be held on the crowd (HALO's
"keeps the crowd at arm's length and burns it there"). Reverted. Adopted, on the person's proposal: **the burst stays
where the range ends, and the bolt is aimed at the body nearest that distance** (within it plus the blast radius),
not at the nearest. Rules test: a body 80 away and one at the burst distance, the burst on the far one (723 checks;
parity 2489ba5b unchanged, its run has no FLARE). HALO, 12 seeds, bursts with an enemy in the blast: fam_blast 37%
to 55%, fitHunter 34% to 52%; mean wave 10.8 to 11.4 and 9.8 to 9.6 (noise at 12 seeds); FLARE's share of damage
unchanged (12 to 13%, 32 to 36%). Then, at the person's choice (of a ring round the ship or a mark per bolt): **a mark where each bolt will burst**, if
nothing stops it first: a solid thin ring the blast's size and a small cross, in FLARE's family colour, from 0.25 to
0.7 alpha as the bolt nears (MORTAR's target ring is dashed, so the two read apart). Both renderers
(`evidence/m7/flare-mark.png`, `flare-mark-2d.png`: the two marks sit on the BULWARKs at the burst distance). Drawing
only: parity 2489ba5b and the browser runs unchanged. FLARE's and HALO's cells (E1) not rerun.

**Modifiers per level (the person, s18: "put it in the next build").** Fixed per level, so a level is learnt and its
records compare (records are per ship and level); not random. Level 0 keeps the six on 4, 7, 9, 11, 14, 18. Level 1
moves them (3 STAMPEDE, 6 GOLD RUSH, 8 IRONCLAD, 10 FAMINE, 13 FOG, 17 SWARM); 2 adds 5 SWARM and 15 IRONCLAD; 3 adds
9 FOG and 18 STAMPEDE (ten waves); 4 doubles three (10 FAMINE + SWARM, 13 FOG + STAMPEDE, 17 SWARM + GOLD RUSH); 5
doubles two more (5 SWARM + FOG, 15 IRONCLAD + FAMINE). Never on wave 1, a boss wave (12, 16, 20) or 19. Two at once:
multipliers multiply, GOLD RUSH's every-kill holds (`modFx`). Shown: the ship select lists the level's modified
waves under LEVEL ("++" two at once; the two hint lines moved down to make room); the shop's NEXT WAVE gives both
texts on two lines, started higher so they clear the cards; the banner gives both (the second in the first's colour;
gold stays the bounty's); the HUD names both. `tests/modwave.cjs` takes `LV=<level>`. Rules 730 checks (layouts
valid, the level picks the layout, counts per level, merging, one half switched off, FOG's range in a pair). Parity
2489ba5b (level 0 unchanged). Screens: `evidence/m7/lv4-select.png`, `lv4-shop.png`, `lv4-banner.png`.
Probe (VECTOR, fitHunter, 12 seeds; mean wave, old layout to new): level 1 12.1 to 12.3, 2 14.7 to 13.9, 3 11.8 to
8.1, 4 8.1 to 7.1, 5 6.2 to 6.0. Level 3 looks clearly harder (its added waves start at 3, 5 and 6); the rest within
12-seed noise. At levels 4 and 5 the policies rarely reach the doubled waves (10 onwards), so those are unmeasured.
Difficulty per level uncalibrated.

**PILLARS rechecked (E4; the person raised OPEN FLOOR only, 2026-11-21).** `evidence/m7/pass3.sh`, 48 seeds, the six
reference ships, per-seed errors (`pillars-e4.txt`, against `fam-open48`): the best family the same as on the open
floor on all six; one arena x family difference past three standard errors (VECTOR: STREAM loses 3.7 waves, BLAST
0.3; z 3.1); otherwise the pillars lower every family (VECTOR STREAM 18.0 to 14.3, NEEDLE HOARD 17.0 to 13.8). A
policy blind to the pillars (their cost removed from its movement; the rules still push it out of them) against
the one that sees them (`pillars-blind.txt`, fitHunter and fam_stream): blind 172.1 waves summed over 12 cells to
164.9, 171 clears to 143; no cell where seeing them helps beyond noise. Session 20's pass (on VECTOR, a reading
without errors) does not hold. PILLARS fails E4 and the aware-against-blind test, as RIVER did. It is a named
element (E4: "pillars that stop bullets, or a ring"), so the person decides.
**The person: the open floor only (2026-11-21).** PILLARS removed: the pillars, their drawing in both renderers, the
pillar checks on bullets, bodies, spawns and the ship, the policies' pillar cost, the arena row of the ship select
(the level is now row 1; the line of modified waves sits under it, the two hint lines back where they were), the
arena variants and the rules tests of pillars (rules 725 checks; one checks there is no arena). The state hash keeps
a 0 where the arena was, so parity is unchanged: 2489ba5b, the open floor plays exactly as before. E4 closed; the
arena target is one. s12's run (GILT on PILLARS, 23-ward) stays valid on its own snapshot.

**The level as a step of its own (the person, s18: "put it in the next build").** With the arena row gone, the
level row under the ships was the only thing below the grid, and easy to miss. Now: OK on a ship goes to a level
step ("CHOOSE A LEVEL"): tiles 0 to 5 drawn like the ships' (the unopened dark, not reachable), left and right along
the opened ones, the chosen level's terms and its modified waves by name under them, this ship's record per level as
the gold or dim bar under each tile; OK starts, Esc, Backspace or up go back to the ships with the same ship. While
no level past 0 is open the step is skipped and a ship starts at once (a first-time player sees no change). The ship
step says "ENTER: CHOOSE THIS SHIP, THEN THE LEVEL (0 TO n)". In the rules: `cur.r` 1 is the level step; the number
of opened levels comes from the page as an input (`act.open`, with the starting `act.level`), so a recorded run
replays; an `act.i` still picks at once (policies, scenes). The cursor starts on the highest opened level, as since
S11-6 (not the level last played with that ship, as first proposed: no record of that exists). Rules 729 checks (the
two steps, the bounds, back, skip at no level open, an act at once); parity 2489ba5b unchanged; screens
`evidence/m7/select-open3.png`, `level-open3.png`.

## Hand-over 31-m7b (2026-11-21)

Snapshot `tmp/snapshots/swath/31-m7b` (`BUILD = 'm7b'`): the working copy after s18 (FLARE aimed at the body nearest
its burst distance, with its mark; modifiers laid out per level; the open floor only; the level as a step of its
own). Rules 729 checks, parity 2489ba5b, mix ok, browser runs ok in both renderers. Ladder rerun (19 policies x 16
seeds, `--max-s 1500`, `evidence/ladder-m7b.txt`): mean wave / clears: human 9.3 / 19%, human20 10.8 / 6%,
humfam_stream 13.1 / 38%, strong10 15.7 / 44%, hunter 16.6 / 50%, fitHunter 16.6 / 44%, fam_stream 18.5 / 69%,
fam_blast 10.6 / 0%, fam_field 10.9 / 6%, fam_edge 11.5 / 0%, fam_hoard 12.4 / 25%; idle, circle, greedy lost in
waves 1 to 2, fleer in 4. Play link `tmp/snapshots/swath/31-m7b/index.html?review=1` (Live Server). Difficulty
uncalibrated. Not played.

## Session 19 work: C7 endless (2026-11-21, working copy, after 31-m7b)

**Rules.** Killing the final boss is a clear and ends the run as before (`over`, phase `clear`; tools and parity
unchanged: 2489ba5b). A new input `on`, accepted only in that state and only once, goes on (`goOn`): `st.endless`, the
coins cashed as score at the clear are taken back (cashed again at the loss), the shop opens. Waves past 20 use the
tables of waves 13, 14, 15, 17, 18, 19 in turn (`C.END_T`; 12 and 16 carry the mini boss), every kind but the fodder
`C.END_UP` (12%) more per wave past 20; the fodder count, health and speed and the tough kinds' health follow their
existing ramps on the wave number; a modifier on every even endless wave, the six in turn (`C.END_MODS`). Rules 758
checks (29 new: clear unchanged, only `on` goes on and once, coins and score, wave 21's table and no boss, counts grow
per wave and per cycle, no 4 s gap in waves 21 to 40, the modifier order, `on` ignored outside a clear).

**Page.** The end screen at a clear says "ENTER: GO ON PAST THE BOSS / ESC: END THE RUN"; the review kit's run is
ended only on Esc (or at the later loss), so a run that goes on replays as one run. HUD "WAVE n PAST THE BOSS"; the
shop names the next modifier; end screen "ALL 20 WAVES HELD, THEN k PAST THE BOSS"; records: best wave n (shown
"CLEAR +k"), a clear counted once; summary line `progress=` the wave lost in. Event `onward` (silent: the next bell
and banner carry it; row in `tests/events.cjs`). Scene `cleared`; `tests/browser.cjs` goes clear, Enter, shop, wave
21, loss, title, and clear, Esc, title (both renderers pass).

**Measured: too easy.** `tests/endless.cjs` (12 seeds, fam_stream, fitHunter, hunter) never finished: it printed
nothing and was gone some hours later. A trace of fam_stream, seed 1: waves 21 to 33 held with the hull at 64 to 68,
hardly a hit; endless finales reach 1,000 to 2,100 enemies, 10 to 20 s of simulation per wave. Not tuned; next
session (backlog, start-here).

## Session 20 work: C7 endless tuned (2026-11-21, working copy, after 31-m7b)

**The tool.** `tests/endless.cjs` rewritten: one child process per policy and seed, a line per seed as it ends
(wave lost in, minutes past the boss, hull at the start of each wave and hits taken in it), a wave cap (`CAP`,
default 40) reported as "held to the cap", and the state at the clear cached per policy and seed
(`evidence/endless-cache/`), so endless rules are tuned without replaying waves 1 to 20 (delete the cache when
anything before the boss changes; parity tells). A cached run makes its policy afresh at the clear.

**The cause.** Baseline (session 19's rules, 12 seeds, cap 30, `evidence/endless-base.txt`): of 20 clears by
fam_stream, fitHunter and hunter, 17 held to the cap. Hits past the boss were 0 to 8 a wave while the hull at the
start of each wave *rose*, from about 8 at the clear to 30 to 69 by wave 29: coins keep coming and buy PLATING and
repairs faster than hits take hull. Fodder counts and finales kept growing on their quadratic ramp, which the
STREAM build mows down and which cost 10 to 20 s of simulation a wave.

**Tried, in order** (all 12 seeds, the same three policies, cap 40; medians are waves held past the boss):

| | Rules past wave 20 | fam_stream | fitHunter | hunter | capped | file |
|---|---|---|---|---|---|---|
| v1 | fodder count and finale held at wave 20's; every kind +4%/wave speed (cap 1.6), tough kinds +12%/wave health | cap | cap | cap | 18 of 20 | `endless-v1.txt` |
| v2 | v1 and a hit costs one more hull every 3 waves | 17 | 18 | 17 | 4 | `endless-v2.txt` |
| v3 | every 2 waves, health +15%/wave | 17 | 16 | 10 | 0 | `endless-v3.txt` |
| v4 (kept) | v3 and speed +7%/wave (cap 2) | 11 | 14 | 6 | 1 | `endless-v4.txt` |

v1 alone changed little: the hull still climbed to 99 on some seeds; faster, tougher kinds raised hits by about one
a wave. v2 and v3 ended runs, but by the counter: hits stayed at 0 to 6 a wave to the end and the death came when
the hit cost passed the hull. v4's speed makes hits themselves grow (2 to 7 a wave by the 30s) and ends the
low-hull runs early (2 to 6 waves past). Deaths fall on the wave-19 and wave-18 tables (26, 31, 37, 38) to chargers
and looms; the wave-15 table (27, 33) is a breather with almost no hits. A run past the boss takes 1 to 14 minutes.

**Kept (v4).** `C.END_SP 0.07`, `C.END_SPMAX 2`, `C.END_HP 0.15`, `C.END_HIT 2`, fodder count and finale at wave
20's size. HUD: EACH HIT -n beside the hull label (the header's "HITS COST" first tried there ran into the coin
count); shop: the hit cost joins the next-wave block when the next wave makes it dearer (first drawn over the HUD's
hull bar; moved). Scenes `endlessShop`, `endless`. Rules 763 checks (5 new: the fodder the same a cycle later and
the tough kinds more; tough kinds faster and tougher per wave; the fodder faster; the speed bounded; the hit cost
per wave and taken from the hull). Parity 2489ba5b unchanged; browser tests pass in both renderers.

**Bar (C7).** Met in part: none of 20 runs is held to the cap but one (fam_stream seed 12); medians 6 to 14 against
the bar's 3 to 10; fitHunter's is above it on 4 clears only. Left as is: the high runs end at about 37 on the hit
cost, and the person has not yet played endless. **Not measured:** human-limited policies past the boss (they clear
6 to 38% of runs); levels past 0 in endless; whether the death by hit cost reads as fair.

## Session 20: outside reader on the final roster (F1, F7, V3; 2026-11-21, working copy)

**Frames.** `tests/field-frames.cjs` (new): three runs that reach the boss (fitHunter/3, fam_stream/1, hunter/7), and
per run three moments picked by a rule fixed in advance: CROWD (waves 17 to 19 before the finale, the most kinds of
tough enemy), BELL (wave 19, 4 ticks before its bell), BOSS (wave 20, the most darts). The page gets the state 120
ticks before and plays the recorded inputs through its own step (`__test.replay`), so effects build up as in play.
Bloom on, camera on. Seven of the nine frames went to one fresh agent with seven questions, nothing else
(`evidence/readers/`, key in `key.json`; the reader's frames f1 to f7 are 01, 04, 07, 05, 08, 03, 09).

**Read right.** The ship in all seven (80 to 90% sure; round 2 had 65 to 75%, "by elimination"). Shards everywhere
("the gold counter supports it"). The boss and its darts (13 and 14 counted, 13 and 13 there). The chargers' lunge
lines ("clearly aim lines, a shot along them is imminent"). Kinds told apart by look: urchin ("sun/gear"), loom
("star in a circle"), dome ("bullseye"; 5 of 5 and 8 of 8 in the bell frames, under their own hit glare), bulwark
("a circle with a slash, maybe shielded"), hive ("a pentagon, the only one"), the borers underground ("bubbles with a
dotted trail, a crawler"), the chaser walls and bands ("clearly dangerous").

**Missed or unsure.**
- **Stacked packs**: a pack of tough kinds lands at one spot and its bodies overlap for their first seconds, each in
  its arrival ward ring: 4 launchers read as "3 rings", 6 chargers as "about 4", 3 bulwarks in one crowd not named,
  the hive of f1 not found. The same as round 2's "overlap of like bodies". Not fixable by drawing: the pack's
  spread is a rule (`buildSpawns`, shape `b`: 60 + 2n). **Candidate rules change, not made** (`core.js` is not edited
  while the families table runs; spreading packs changes every hash): spread tough packs so bodies do not overlap.
- **The PHALANX column** read as "a ladder, a wall along the boundary" and once as off-screen markers: that it hurts
  and marches was not read. (It is meant to read as a wall; that it moves needs two frames, V3's bar.)
- **The spawn circles** (pink dashed, where the next packs land) read as "a snake's body, a hazard trail, a path
  marker": still not understood (round 2, F5).
- **The player's own pieces in cool colours** (family accents: blue rings, cyan diamonds, white LANCE streaks) were
  each "ambiguous: mine or theirs?", never called a threat outright. Without being told that cool is the ship's, the
  reader could not be sure.
- **Hidden**: whatever is inside the yellow and white kill piles (shards and particles where a pack died) and the
  STREAM beam around the ship; the dome reach rings, five overlapping, cannot be told apart by owner.

**Bars.** F1 (ship, danger, reward in a wave-19 and a bell frame): met. F7 (every tough enemy, dart and lunge line
marked): darts and lunge lines yes; tough enemies no, through overlap of like bodies, not through effects. V3 (a
kind's behaviour from two frames a second apart): not tried; single frames only.

**V3: behaviour from frame pairs a second apart** (same session; `PAIR=1 tests/field-frames.cjs`, two more fresh
readers). The first pairs (`evidence/readers-v3/`) caught the CROWD rule picking the second a pack *lands*: the
earlier frame held only spawn rings. That reader still learned from them that **the dashed rings are spawn warnings**
("replaced a second later by solid enemies of that colour", 70%): the first reading of them since round 2. The rule
now asks for no tough kind about to land and as many kinds a second earlier (`evidence/readers-v3b/`).
- Read from movement, right: the BORER underground ("the fastest movement on screen, straight at the ship, homing";
  it is), the URCHIN ("moved toward the ship, likely a chaser"), the charger's lunge lines ("orange = firing along
  lines, stay out of its beam line"), the DOME's zone ("avoid that circle", half right: it is the reach it opens
  within), the boss coming down with its shield arc turned ("hit it from the unshielded side"; it is a bulwark-like
  front), its darts as bullets.
- Wrong: the stacked LAUNCHERS and the stacked CHARGERS were taken for **one enemy in two states** ("red rosette turned
  orange"). Each pack still overlapped well after landing (six chargers within 25 units): **nothing pushes enemies
  apart** in the rules, so a pack of the same kind moves as one body all its life. The rosette came from the arrival
  ward ring (S11-1), drawn wider and brighter than the bodies' own strokes. The HIVE, which does not move, read as
  moving (the camera scrolled). The PHALANX column off the view's edge read as edge markers or "a zig-zag band".
- **Changed (drawing only):** the ward ring is thin and at half strength (WebGL2 1.1 wide at 0.5, was 2.2 at 1; the
  Canvas 2D fallback the same). Compared on the same frame (`evidence/readers-v3c/`): the launcher stack reads as
  squares and the charger stack as arrowheads, where both were rings. Not shown to a reader again.
- **Candidate rules change, not made:** a soft push apart between tough bodies of a pack (not the fodder), so a pack
  reads as several and is counted. Changes every hash, the ladder must be rerun; held until the families table is
  done, then to be judged one at a time (does it change play: chargers that lunge from several angles at once are
  a different threat from one stack).

**U1: the shop to an outside reader** (same session; scenes `shop`, `shopBuild`, `endlessShop`; a fresh agent, three
frames, five questions). Met: every card's effect, cost, whether it can be paid, whether it takes a slot, and how the
family gauges would move were read right; the orange badge was worked out as "the card has a cost" by matching it to
the minus line (slowly: "it looks like part of the art"); its purchases were sound (REPAIR at hull 5/16 and the
cheapest part to CROSSFIRE; POWDER and DEEPEN BLAST to AFTERSHOCK; RIFLING to get a MAIN and open DEEPEN). Not read: the
small white condition badge (top left of some icons), the multiplier's counter under its bar, OFF / HELD / MAIN
without being told, "NO LOCK" (VECTOR's trait: the ship cannot keep cards) against another frame's KEEP / KEPT.
- **Changed:** "NO LOCK" reads "CANNOT KEEP"; the shop's endless line "EACH HIT COSTS 4 HULL" against the HUD's EACH
  HIT -3 read as a contradiction, and now ends "(NOW 3)".
- Left: DEEPEN's effect line cut with "..." (by design, 22 characters), the condition badge, the counter.

**F6: the screen-readability manifest** (same session; `auditing-game-screen-readability`). `__test.frame()` now
also returns `elements`: every UI text and filled rectangle of the frame just drawn, from the same list the renderer
draws, in canvas pixels and draw order (`uiElements`). `node tools/shots.mjs docs/swath` captures all 19 scenes and
writes `evidence/shots/frames.json`; the skill's `check-screen-frames.mjs` (self-test passed here) read 490 readable
elements. Thresholds set in the manifest: `minScale` 1.33 (the 960 x 700 view in a 1280-wide window, as the person
plays it) and `glyphPx` 9 (the skill's 12 is for low-resolution pixel fonts; at 9 every text of 11 px or more passes,
the 10 px gold notes at 9.6). `faint` and `brief` are skipped (no background colour or lifetime is reported):
inspected by eye in the frames instead.
- Found and fixed: DEEPEN's price ran into its effect line (`shop`); a long weapon card (DRAGNET) pushed its gold
  "MAKES STREAM YOUR MAIN ..." note onto the price (`endlessShop`): when there is no room above the price, the note
  now goes beside it, two lines at most. Re-run: **no findings**.
- Not covered by the manifest: the field (world-anchored notes, banners over the swarm: round 2's "shards over the
  banner"), transient notes' lifetimes, contrast. The shots' shop scenes draw a random shop each time.

**F4: the run summary** (same session; drawing only). The end screen adds four lines under the result: BUILD (weapons
with tiers and the MAIN family with its parts), DAMAGE (share by source, 2% or more), HULL LOST TO (hits by cause,
counted in the page from the `hurt` events, no rule reads it) and SHARDS (taken, faded, carried off; the old
"SHARDS n" on the multiplier line removed as a repeat). Long lines end in "...". Checked: `tools/shots.mjs` on
`over` and `cleared` and the skill's checker, no findings; seen in the frame. Not built from F4: an attract loop
(replaying a recorded run on the title) and "where the hull went" by wave.

**The families table of all 42 ships was not run.** Started twice in the background (48 seeds, 294 cells); both
times Claude Code stopped it because the machine (7 GB) ran low on memory: ten children each held 48 whole end
states. `tests/families.cjs` now keeps only the figures it reports, takes `MAX` (children at once) and, with
`CELLS=<dir>`, saves each cell as it ends and skips it on a rerun. Not restarted (left to the person's word).

## Session 20: the tough kinds keep their drawn room apart (2026-11-21, working copy; rules change)

**Correction first.** After the V3 readers this history said (above, and BACKLOG) that "nothing pushes enemies apart".
Wrong: `updateEnemies` has always pushed bodies apart ("bodies keep apart", 0.25 of the overlap a tick, through the
grid; a lunging charger, the boss, a hive and a phalanx excepted). Measured on the reader's frame: the six chargers'
closest pair was 21.4 apart against a collision diameter of 22. The bodies were packed at contact, not overlapping;
what overlapped were their drawn shapes, which reach about twice the collision radius (a charger's nose 1.7 r, its
ward ring 1.25 r + 7). That is the "stack".

**The change (the person's choice, "A").** Two tough bodies (neither a chaser nor small) keep (r1 + r2) x
`C.SEP_TOUGH` (1.6) apart, at most `C.CELL` (40: the grid's reach); the fodder keeps r1 + r2. Two launchers left
alone 30 ticks: 35.2 apart (25.5 before). Variant `nosep` restores the old distance for comparisons. Rules 764
checks (one new); parity **f1b94241** (was 2489ba5b); mix ok; browser ok in both renderers. On screen
(`evidence/readers-sep/`): the launchers of a crowd read as separate squares, each with its own aim.

**Measured** (resumable job list `evidence/sep-s20/jobs.txt` through the new `tests/jobs.cjs`, 51 jobs, 42 minutes;
48 seeds, paired by seed, with minus without, waves):

| | fam_stream | fam_blast | fam_field | fam_edge | fam_hoard | fitHunter | randomShop | hunter | human |
|---|---|---|---|---|---|---|---|---|---|
| VECTOR | +0.48 (0.71) | +0.31 (0.49) | **-1.35 (0.41)** | **-1.40 (0.56)** | +0.69 (0.65) | -0.65 (0.71) | +0.92 (0.81) | -0.81 (0.86) | **-1.25 (0.54)** |
| CINDER | -0.98 (0.49) | -0.06 (0.75) | -1.04 (0.57) | +0.48 (0.67) | -0.06 (0.85) | +0.23 (0.61) | -0.31 (0.96) | | |

- Neither ship's best family changes (VECTOR STREAM 18.4, CINDER BLAST 16.1). BLAST, which caught a whole stack in one
  burst, is not measurably weaker. FIELD is weaker on both ships (turrets and mines met one cluster at a time
  before) and EDGE on VECTOR (close-range builds meet bodies from more angles).
- The human-limited policy loses 1.25 waves (2.3 SE; clears 6 to 2 of 48): spread chargers lunge from several angles.
- Ladder (16 seeds, `--max-s 1500`, per policy in `evidence/sep-s20/ladder-*.json`) against 31-m7b: oracle policies
  -0.35 waves on average, human-limited -0.06, every policy within 1.6 waves except hunter (16.56 to 13.69; at 48
  paired seeds -0.81 ± 0.86, noise). Idle, circle, greedy, fleer unchanged (1, 2, 1, 4).
- Kept, for the person to judge in play. Difficulty: slightly harder for a human-like player, uncalibrated.
- The endless tuning above was measured before this change; `evidence/endless-cache/` (states at the clear) is
  deleted. Endless not re-measured.

**Time per seed for the families table** (the same jobs, 8 at a time on 12 cores): 10.45 s a seed on average (4.6
to 25.3 by cell; VECTOR and CINDER, both strong ships, so an upper side). The full table, 42 ships x 7 shoppers x 48
seeds, is about 4 to 5 hours at 8 at a time; the five family shoppers alone about 3 to 3.5 hours. As a job list
(one job per cell) it can be stopped and resumed without loss.

**S6: telegraphs by ear** (same session; sound and page only, rules untouched). What existed: the charger's and the
boss's wind-up (`windup`, a rising saw) and lunge (`dash`), the launcher's dart (`launch`), all centred. Added:
- **Stereo by where it happened**: `SFX.play(name, arg, pan)` puts the sound through a stereo panner, pan = (x - ship
  x) / 360 within ±0.85. Placed: windup (the winding enemy, found by id), dash, launch and the hive's brood, hurt (by
  what hit).
- **The lock** (`lockon`, two short 1.5 kHz blips, feedback class): the moment a charger's line stops following the
  ship and turns solid, 0.15 s before it goes. The rules emit no event for it; the page plays it once per aim when
  the charger's count passes `CH.lock` (a third derived state in `tests/events.cjs`).
- Checked in the page on a state with two chargers either side of the ship: windup ±0.61 at tick 2, lockon ±0.61 at
  35, dash ±0.61 at 44, and again at 107/140/149. Mix ok (lockon 1.4 to 4.1 a second in the wave-19, bell and boss
  scenes, with windup and dash); events ok (3 derived states).
- A first test read no lockon at all: the `wave16` scene ends its run during its own setup, so the advance after it
  stepped nothing (the windups seen came from the setup's run, which skips the page's derived sounds).
- Not done: the boss's lock; a leech turning to flee; panning by the camera's view rather than the ship. S6's bar
  (the person calls a lunge before it goes, more often with sound) is the person's: a hand-over question.

**F5: wave 1 to a newcomer, `gating-intent-legibility`** (same session). Key frozen first (`evidence/f5/KEY.md`).
Driver: the `human` policy, VECTOR, seed 1 (a naive-track stand-in); 8 scenes at a fixed interval of 240 wave ticks
from tick 240 (waves 1 and 2), each three frames (t - 30, t, t + 60 ticks), made by `tests/intent-frames.cjs`:
the page replays the recorded inputs from 150 ticks before and every frame's state hash matched Node's (a first
version missed scene 8's last inputs and was caught by the hash). Control: the same scenes in grayscale, interleaved
under neutral names. One isolated Sonnet grader per scene (16), two lead-in frames only. Answers and stage B:
`evidence/f5/answers.md`.
- **Verdict: instrument-failure** (every axis void). The control was read as well as the real build: the goal (survive
  by flying, take the diamonds) recovered on 8 of 8 real and 8 of 8 grayscale scenes. In SWATH the roles are carried
  by shape (diamond, triangle, the ship's arrow) and by the HUD's counters as much as by colour, so grayscale does not
  destroy intent. A control that does (shapes made alike, or the shard counter and pickups hidden) is needed before a
  verdict.
- Observations, not verdicts (the instrument is not trusted yet): the guns firing by themselves read in about half
  the answers ("can't tell how the ship attacks" in 6); the camera following the ship read as "the wall advancing" or
  "the world scrolling" in 6; the pickup ring round the ship unexplained in all 16; that shards fade, named by none;
  the dashed spawn rings read as a warning of enemies to come in 5. Predictions: 3 matched, 5 partial, 0
  contradicted on the real scenes.

## Session 20: the families table of all 42 ships (2026-11-21 and 22)

**How it is run.** The person chose the five family shoppers (fam_stream, fam_blast, fam_field, fam_edge, fam_hoard)
and asked that an interruption must not mean starting again. 42 ships x 5 shoppers x 48 seeds as 840 jobs of 12 seeds
(`evidence/families-s20/jobs.txt`, `RAW=1 SEED0=k families.cjs 12 - - ship/shopper`), run by `tests/jobs.cjs` 8 at a
time and joined by `tests/families-merge.cjs` (a chunked cell and a whole one give the same per-seed waves, checked).
On the rules after `C.SEP_TOUGH` (parity f1b94241).

**What went wrong on the way, and what changed.**
- The first two attempts (whole cells, 10 at a time) were stopped by Claude Code for lack of memory: each child kept
  48 whole end states. `families.cjs` now keeps only what it reports (about 300 MB a child).
- During the third, a sandboxed `ps` showed no runner and it was reported to the person as stopped; it was alive (a
  sandboxed command cannot see another command's processes). A second runner was started and the first's .tmp files
  deleted, so for a few minutes the same eight jobs ran twice; the first runner was stopped from outside the sandbox.
  No output was harmed (a job's .out is written only on a clean exit). `tests/jobs.cjs` now holds a heartbeat lock
  (`runner.lock`, touched every 10 s; a second runner refuses while it is less than a minute old).
- The machine slept from about 13:52 to 22:48 UTC; the jobs in flight then resumed and finished (their logged times,
  about 32,250 s, include the sleep).

**Result** (840 of 840 jobs, none failed; `evidence/families-s20.json`, `.txt`, `-best.txt` from
`tests/families-best.cjs`: per ship the best family, the runner-up and the paired per-seed lead against 2 SE).
- **Most ships have two builds that hold:** on 29 of 42 the lead of the best family over the second is within 2 SE.
  The lead holds on 13: HOARD 9 (NEEDLE, DREDGE, GILT, MAGPIE, GLACIER, MOTH, CUTPURSE, TETHER, BURSAR), STREAM 2
  (VECTOR, HALO), BLAST 1 (KILN), EDGE 1 (WHIP).
- **HOARD is the strongest family across the roster:** in the top two on 36 ships, last on 1, mean 14.2 waves over all
  42; STREAM 13.3 (top two on 22), EDGE 12.8 (16), BLAST 11.7 (6, last on 16), FIELD 11.6 (4, last on 18). On their
  own ships: HOARD 17.5, STREAM 15.1, EDGE 13.6, BLAST 13.2, FIELD 12.2.
- **Best is not the ship's own family** (lead held): DREDGE and HALO were set as BLAST and play best as HOARD and
  STREAM; GLACIER and TETHER as FIELD and play best as HOARD. In ties, more FIELD ships lean elsewhere: ANVIL,
  BASTION, DROVER, MASON, BRAZIER.
- **Spread of ships** (best family): mean 14.9 waves; MOTH 20.5 (46/48 clears), LEDGER 20.0, SEINE and BURSAR 19.3
  (all HOARD); at the bottom PLINTH 9.0, SURVEYOR 10.3, FENCER 12.2, WARDEN 12.1 (1 clear), WHIP 12.5, WISP 12.8.
- Measured on the rules with `C.SEP_TOUGH` (FIELD lost about 1.2 waves to it on VECTOR and CINDER). These are the
  strong family shoppers, not people; the person's play outranks them. Not acted on: whether HOARD should be pulled
  back, FIELD and BLAST lifted, or the weakest ships helped is the person's decision (asked).

## Session 20: FIELD and BLAST lifted, the HOARD ships tightened, weak ships checked (2026-11-22, working copy)

The person's choice after the families table: lift FIELD and BLAST (2) and look at the weakest ships (3); then, asked
whether the measurement still lets a run fail on weak draws: tighten the HOARD ships one by one, but a ship that is
hard to knock off its build by the draws keeps that as its character; record the build at wave 10.

**Does the table fail runs on weak builds?** From the table's raw rows (210 cells, 10,080 runs): runs whose committed
family reached its third effect cleared 26% (mean wave 14.5); runs whose did not, 5% (10.4). 147 cells clear 9 or
fewer of 48; 4 clear 40 or more, all HOARD: MOTH 46 (47 of 48 runs built, 96% of them clear), BURSAR 41 (48 built),
LEDGER 42 and SEINE 40 (unbuilt runs still clear 30 to 40%). Caveat: a run that dies early cannot reach six parts,
so the split overstates the build's effect; `families.cjs` now records the build when wave 10 starts (`w10`), and
`tests/compare-cells.cjs` splits the runs alive at 10 by their build then.

**lift1 (FIELD and BLAST family sizes).** `C.GAR0` 2 and `GAR_MAX` 10 (garrison was 1 + n/2, at most 8), `LINK_DMG`
0.8 (0.5), `SOW` 180 (240); burst `BURST0` 0.2 + `BURST_N` 0.03 n, at most `BURST_MAX` 0.75 (0.15 + 0.025 n, 0.6),
echo `ECHO0` 0.5 (0.4). Rules tests read the constants. Measured (`evidence/lift1-compare.txt`, own family on the 18
FIELD and BLAST ships, 48 seeds paired with the table): BLAST +0.0 to +1.6 (CINDER +1.56 ± 0.65, clears 12 to 20;
KILN -0.71 ± 0.45, HALO 0); FIELD +0.0 to +1.2 (GLACIER +1.23 ± 0.41), clears still 0 to 5 of 48. FIELD ships
complete their build in 41 to 48 runs of 48 and clear 0 to 11% of those: the full FIELD build pays too little. No
cell's unbuilt runs clear 30% or more.

**lift2 (in progress).** FIELD: with FIELD MAIN every turret hits `TURRET_N` (8%) harder per FIELD part, at most
`TURRET_MAX` (+100%); GARRISON's line says so ("5 TURRETS STAND, +48%"); a cairn (HOARD's) is not a turret for it.
HOARD ships, by hull (their economy, and so their hold on the build, left alone): MOTH 11 to 9, BURSAR 12 to 10,
LEDGER 13 to 11, SEINE 11 to 9; LEDGER's FREELANCE pays for at most `FREELANCE_MAX` (6) turrets (unbounded before,
and GARRISON now stands more). Weak ships: PLINTH and SURVEYOR stand still by design and the shoppers do not (s17:
the person cleared PLINTH standing still 49% of the time); measured again with `BOT='{"hold":0.25}'` (the fortress
option: keeps the middle). Rules 767 checks.

**lift2 to lift4: results** (48 seeds, paired with the families table; `evidence/lift2-compare.txt`,
`lift3-compare.txt`, and `tests/compare-cells.cjs` on `lift4`, `lift3s15`, `lift3s30`, `lift4s15`, `lift2hold`).
- **FIELD (lift1 and the turret bonus):** every FIELD ship up, +0.7 to +1.8 waves (DROVER +1.79 ± 0.37, MASON +1.77 ±
  0.47, GLACIER +1.73 ± 0.52, ANVIL +1.15 ± 0.38); the turret bonus alone +0.1 to +1.2. Clears still 0 to 5 of 48:
  FIELD stays the weakest family on its own ships (about 13.4 against 12.2), closer to the others.
- **HOARD ships by hull: no effect, reverted.** MOTH 11 to 9 changed nothing on any seed; the shopper is hit 5 to 7
  times a run on these ships and their coins buy the repairs. Hull is not what makes them clear. (It might bite on a
  person, who is hit more; not measured.) Back to 11, 12, 13, 11.
- **HOARD ships by economy and multiplier** (the build's hold left alone, as the person asked): MOTH's SCAVENGER x2 to
  x1.6 (`C.SCAV_TOUGH`): clears 46 to 36, -2.60 ± 0.92; built at wave 10 in 37 of the 39 runs alive then (95%), but 9
  runs now die before wave 10 (2 before). BURSAR's VAULT +2 to +1.5 (`C.VAULT_ADD`): 41 to 36, -1.27 ± 0.96, built at
  10 in 41 of 41. SEINE's CATCH +1 extra to +0.5 (`C.CATCH_ADD`; the shard's 2 to 1.5): 40 to 38, -0.54 ± 0.92: left
  there (close to the band of 30 to 36; cutting more would empty the trait). LEDGER's FREELANCE: at most 6, then 4
  turrets pay, no change (42 to 43); then three quarters of the bounty each (`C.FREELANCE_PAY`): 42 to 36, -1.08 ±
  0.73. All four now in the band of the other strong ships (VECTOR 30, NEEDLE 33, DREDGE 34, CUTPURSE 35, GILT 36).
- **PLINTH:** with the fortress option (`hold` 0.25) +2.48 ± 0.82, clears 1 to 8: much of its weakness was the
  shoppers' (they do not stand), as s17 showed. Not changed.
- **SURVEYOR:** standing more made it worse on the shoppers (`still` 15: -2.0, 30: -3.3), so its weakness is not only
  the shoppers'. BENCHMARK lifted: 0.5 s still (0.75), a turret every 1.5 s (2), five stand (three)
  (`C.BENCH_T/CD/N`). On the moving shopper no change (11.0; it rarely stands 0.5 s), on `still` 15 +1.42 ± 0.38
  (9.0 to 10.5). Still the weakest ship with 0 clears on every shopper; how it plays for a person is a hand-over
  question (it is built to stand, which the shoppers do crudely).
- WARDEN +0.73 ± 0.35 from the FIELD lift, 1 clear.
- Rules 767 checks; parity f1b94241 unchanged (its 20,000 ticks on VECTOR to wave 10 touch none of these); browser,
  icons, events ok. README updated (family sizes, the five traits). The ladder must be rerun before a snapshot.

## Hand-over 32-s20 (2026-11-22)

Snapshot `tmp/snapshots/swath/32-s20` (`BUILD = 's20'`): session 20's work (endless tuned, tough kinds' spacing, the
presentation passes, FIELD and BLAST lifted, the HOARD ships tightened, BENCHMARK lifted). Rules 767 checks, parity
f1b94241, mix ok, browser ok in both renderers, check-done nothing missing. Ladder rerun as 19 jobs
(`evidence/ladder-s20/`, joined into `reports/ladder.json`; `evidence/ladder-s20.txt`), 16 seeds, `--max-s 1500`,
mean wave / clears: human 7.8 / 6%, human20 11.1 / 19%, humanHunter 11.5 / 19%, humfam_stream 11.9 / 25%,
humfam_blast 9.2 / 6%, humfam_hoard 9.8 / 19%, strong10 16.3 / 38%, hunter 13.7 / 19%, fitHunter 15.4 / 31%,
fam_stream 18.2 / 63%, fam_blast 10.3 / 6%, fam_field 11.1 / 0%, fam_edge 11.3 / 6%, fam_hoard 14.5 / 44%, randomShop
11.6 / 25%; idle, circle, greedy lost in waves 1 to 2, fleer in 4. Play link
`tmp/snapshots/swath/32-s20/index.html?review=1` (Live Server). Difficulty uncalibrated. Not played.

## Session s19 (32-s20, 2026-11-22): SURVEYOR at level 3 to wave 12; "the feel is good"

Zip `tmp/playtests/swath/s19/swath-32-s20-20261122-0345.zip`; replayed on `tmp/snapshots/swath/32-s20`, build
verified, 645 hashes match. One run: **SURVEYOR, level 3**, lost in wave 12 to a dart, 10:44, score 14,108,840, 24
hits (chaser 21, dart 2, bulwark 1), 18 bought, 3 repairs. Build: FIELD MAIN from wave 2, 10 FIELD parts at the end
(POST/ANCHOR/PALISADE turrets, VORTEX; PULSE), SALVAGE, PERIMETER, BEACON, QUICK HANDS, NEST, TENDER, CHOKE. Damage by
source: post 35,273, palisade 17,811, anchor 14,553, pulse 6,397. Evidence `tmp/playtests/swath/s19/` (`session.txt`,
`probe.txt`).

**The person:** "the feel is good"; "I could not really tell what changed in the sound".

**Findings.**
- **SURVEYOR in a person's hands.** Standing still 27 to 47% of waves 1 to 9 and 66 to 75% of waves 10 to 12;
  BENCHMARK laid its turrets in every wave (2 to 5 a wave). At level 3 (VECTOR's policies fall from 11.8 to 8.1 waves
  there, s18) the person reached wave 12; the shoppers reach 11.0 with SURVEYOR at level 0 and stand still crudely.
  The table's "weakest ship" is, as with PLINTH in s17, the shoppers' blind spot. BENCHMARK's lift (0.5 s, 1.5 s, five
  stand) was in this build; whether it is now too generous for a person is not known from one run. Kept.
- **FIELD felt worth taking**: the person chose FIELD from wave 2 and built it to 10 parts; turrets were 48% of the
  damage. The lift is not judged on one run.
- **Sound (S6): not noticed.** Chargers wound up 4 to 67 times a wave from wave 3 and the lock blip played 4 to 36
  times a wave; no hit came from a charger. Cause, read from the kit: the blip was 0.035 and 0.025 s at volume 0.05
  and 0.04, a feedback-class sound under dense fire and kills, and the panning reached full width only 360 units to a
  side. **Changed (working copy, after 32-s20):** the blip is two 0.05 s tones rising 1.2 to 1.6 kHz at 0.1 and 0.09;
  panning full at 220 units. Mix ok; how far the blip stands above the texture is not measured on its own. Whether
  the person hears it, and whether it helps (S6's bar), stays a question for the next build.
- Placement among the policies not made: no policy runs SURVEYOR at level 3.

## K1 to K4 and S9: console screens, pad, pause, options, sound levels (2026-11-22, working copy; drawing, sound and input only)

The person asked for K1 to K4 and S9 to be finished before presentation group C. Built in `main.js` (input layer,
menus, settings, prompts), `audio.js` (levels, fade-in, hold) and `index.html` (page CSS); `core.js` not touched.

- **Input (I1, I2).** Keys and pad read in one place; each gives the rules' movement in a wave and the actions u, d, l,
  r, ok, back, pause, mute elsewhere. The pad is the standard mapping; the stick gives eight sectors with a two-edge
  dead zone (0.4 in, 0.28 out) and 8 degrees of hysteresis at sector edges. Held directions repeat (16 ticks, then
  every 5). **Found while testing:** a direction held as a wave ended repeated into the shop and ran its cursor
  three cards (the old browser test failed on "lock" because of it); a direction still held across a screen change
  now does nothing until released.
- **Menus (K2, K4, I4).** Title (START, OPTIONS), pause (RESUME, RESTART with the same ship and level, OPTIONS, QUIT;
  restart and quit ask, NO first), OPTIONS (sound, music 0 to 10, effects 0 to 10, screen shake off / half / full,
  vibration, full screen, CONTROLS), end screen (AGAIN, OTHER SHIP, TITLE; at a clear GO ON or END). Back from the
  ships goes to the title; back in the shop opens the pause menu. Esc pauses in a wave and is back elsewhere; P pauses.
  A quit or restarted run is ended for the review kit with its line and `quit=1`. Paused: no rules step, no shake, no
  wave banner; music goes on behind the low-hull filter. Hidden tab, lost focus and a pad pulled out pause a wave.
  Considered and left: remembering the pause cursor (it opens on RESUME, so a reflex press does not quit); a first-run
  prompt to press a key (K5).
- **Prompts (K3).** Key caps for the keyboard; the pad drawn as its shape with the meant button lit (no maker's
  lettering assumed). The old key-name lines on the title, ship select and level step are gone.
- **Sound (S9).** Music and effects each through a gain of their own before the master (at 10 the chain is the one
  measured; `tests/mix.cjs` unchanged). The first sound fades in over 40 ms. Not met: a pad alone cannot start audio.
- **Page (K1).** No selection, context menu, wheel, pointer, tap highlight or overscroll; bars in the field's dark.

**Evidence.** `npm test` (rules 767, icons, events, browser on both renderers, new `tests/input.cjs`); parity
f1b94241 unchanged; `tests/mix.cjs` and `tests/display.cjs` pass; ladder idle, human20, strong10 at 16 seeds: all 48
runs identical before and after (the compare run overwrote `reports/ladder.json` with three policies; restored from
HEAD). `tests/input.cjs`: every screen with keys alone and with a synthetic pad alone; a pause of 91 ticks leaves the
hash and tick count of the run equal to the unpaused one; four review-kit runs (two with a pause, each with a restart
and a quit) replay under Node, 20 hashes. The browser test's end-screen step now walks to TITLE.

**Outside reader** (a subagent given only 11 frames: title, options, ships, a wave, pause, confirm, shop, end at
1600x900; pause, shop, options after pad input). Named nothing of the browser; read every prompt right on both
devices; found the pad's face-button glyphs small (enlarged) and a thin line at the right of the 960-wide pad frames
(the arena wall at the camera edge, not a browser element). Its other points are older and outside K1 to K4, left for
F6 and K6: the shop's "NEW" over a card's family tags (POWDER, "BLAST + HOARD" read as "HOMRD"); REPAIR's red frame
read as an error; several accent frames competing with the white cursor in the shop; "SWITCHES ON CROSSFIRE ..." cut
off; HULL with no bar on the ship select; "33 DOWN" faint and the ship's wreck behind SHIP LOST; the shop's small print
read as debug text; KEEP boxes read as disabled buttons.

**Not measured.** A real pad, vibration, full screen outside headless Chromium, the person's view of the screens.

## Hand-over 33-k4 (2026-11-22)

Snapshot `33-k4` (`BUILD = 'k4'`), asked for by the person after K1 to K4 and S9. Play link
`tmp/snapshots/swath/33-k4/index.html?review=1` (Live Server), download key N. Tier 1 (drawing, sound, input): `npm
test` with `tests/input.cjs`, parity f1b94241, mix; ladder identical to 32-s20's rules (idle, human20, strong10, 48
runs). Holds everything of 32-s20 (never played) plus S6's louder blip and wider panning, and K1 to K4, S9.
Difficulty uncalibrated. Questions: 32-s20's list; pause, OPTIONS and the end-screen menu; a real pad if the person
has one (stick, buttons, vibration); whether the music and effects levels are enough.

## Session s20 (33-k4, 2026-11-22): EDDY at level 3 to wave 10; "全般にOk" (all right overall)

Zip `tmp/playtests/swath/s20/swath-33-k4-20261122-0444.zip`: one run, build verified (snapshot 33-k4), 535 hashes
match. EDDY, level 3 (opened 3), lost in wave 10 to a chaser after 8:55; score 3,330,540; 29 hits; shards 2087 of
3385 taken, 90 carried off; 15 purchases, 4 repairs, 722 coins unspent. Build: PULSE, VORTEX, BRAMBLE, LEASH, POST
and GROUNDWORK, PERIMETER, STRAFE, RELAY, THRUST, PIERCER, SALVAGE; damage mostly turrets (POST 13,398, CROSSLINK
2,825), VORTEX 5,690, BRAMBLE 5,429. One run: no balance decision rests
on it.

**The person's verdict:** "全般にOk": K1 to K4 and S9 (pause, OPTIONS, menus, prompts, levels) accepted as built,
with no points raised. Pause, options and restarts leave nothing in the recording (paused ticks are not steps), so
whether they were used is not known from the zip. Not answered: the questions carried from 32-s20 (past the boss,
the lock blip, V4, the run summary), a real pad.

## Group C: F4's attract loop, S8, K5, F6 and K6 leftovers (2026-11-22, working copy; drawing, sound and text only)

The person asked to go on with presentation; `BACKLOG_PRESENTATION.md`'s open list, item 1 (group C) and item 3 (the
leftovers the outside reader named on 33-k4). `core.js` changed in one display string only (below); rules untouched.

- **F4, the attract loop** (`maximizing-game-feel`'s "the game shows itself"; the arcade-cabinet item of the root
  `AGENTS.md`). After 10 s on the title with nothing pressed, a simulated player (`bots.js` loaded in the page: the
  strong policy with `fit` and the hunting list, plain shopper) plays one wave of a run of its own. The run is played
  ahead out of sight while the title waits (90 ticks a frame; wave 12 is ready in about 4 s), so the wave shown is a
  later one with a build in hand: ships and waves in turn (VECTOR 6, WISP 9, CINDER 12, WARDEN 7, DREDGE 10, ANVIL 5);
  a run lost before its wave is skipped (1 of 12 in a Node check). It plays to the bell (about 35 to 43 s), silent
  but for the music; any press, key, pad or click, ends it and does nothing else. A strip at the foot: SWATH, DEMO
  (gold, pulsing), the ship, the PLAY prompt. It reaches no record, best score, level or review-kit recording.
  Considered and left: replaying a recorded run of the person's (the recording would desynchronise with any later
  rule change; a policy cannot); a high-score table between demos (no initials exist); sound effects in the demo.
- **S8, mix states** (`building-era-authentic-game-audio`). The music's level now follows the screen: paused, a third
  (with the filter already closed); run lost, cut by the jingle, then a low chord every two bars; run cleared, a
  half-time groove under a bright chord; attract, the title's groove with the wave's off-beat hat. Measured at the
  output, music alone, from 3 s (`tests/mix.cjs`, new section): wave -16.9 dB, pause -24.3, shop -25.2, title -21.1,
  attract -21.1, lost -28.4, cleared -29.3. The test fails if pause, shop, lost or cleared is not 6 dB under a wave,
  or any state is silent. The first version measured -120 everywhere: the offline renderer starts the music at the
  last scheduling time, so one state event at t = 0 plays nothing (a state every 50 ms now). Pause at 0.45 measured
  only 4.5 dB under a wave (the compressor gives back the rest): lowered to 0.3. Cleared was -41 dB: a bass added.
- **K5, the flow between screens.** A start-up card ("PRESS ANY BUTTON") on a page not opened for a test: a key or a
  click starts the sound; a pad's press leaves the card, and the title then shows a crossed speaker (and, on a pad,
  "A KEY OR A CLICK STARTS THE SOUND") until it starts. Screens give way with a wipe: the new one uncovered left to
  right behind a bright edge, 14 frames, with a soft rising sweep (`wipe`, a feedback-class sound; a state row in
  `tests/events.cjs`). Cuts kept: the pause (it must answer at once), the death and the boss's fall; the end screen
  fades in over them (veil 30 frames, text from frame 16 to 38). Input is never held during a wipe.
- **F6 and K6 leftovers.** The cursor is a white frame plus four corners standing off it, on every screen; accent
  frames (a weapon's family, KEPT, DEEPEN) are drawn at 55%. NEW is a white plate on the card's top edge, clear of the
  family names. KEEP is a box that is ticked; a ship that cannot keep says so in one line instead of four dead boxes.
  REPAIR's frame no longer flashes red (its words go red). DEEPEN's note: "ON: CROSSFIRE +1 MORE" instead of a cut
  list. The ship's figures under the shop: names dim, values bright, under the row name SHIP. The ship select has no
  run HUD (no empty HULL). The end screen's veil is darker (0.92) and "n DOWN" a step brighter.

**Outside reader** (a subagent given only nine frames: card, title, attract, ships, two shops, lost, cleared, endless
shop; key in the session's scratch). Read the card, title, ships and end screens right; told the attract frame was a
demo, from the strip only. Acted on: four frames read as selected in the shop (the accent frames halved, above); "ON:
FOLLOW-THROUGH THROUGH 1 KILL" (the effect's size now reads "ON PAST 1 KILL", a string in `core.js` `FAMS`, not
state; the one rules check that quoted it updated); a card's "BURSTS 35%" against the build line's 32% read as a contradiction (the card's note is what the part
would make it: now "THEN ... 35%"); DEMO made larger and gold; the speaker moved in from the edge. Not acted on, from
the test scenes rather than the game: SCORE 0 in shops and a clear with nothing taken (forced states), two equal
offers (a random shop). Left for later passes: the arena cut by the camera in the attract frame (the camera is the
person's accepted view); spiked ship silhouettes past their tiles; two-icon items crowding the family tags (TRACER,
FRAGMENTS); unexplained "x134" (the overdrive mark), "2 OFF / 4 HELD", "n DOWN"; four arrows shown for a two-item
menu; "DEEPEN: NO MAIN YET" read as disabled (it is); EDGE 2 named in the endless shop with an empty meter (to check).

**Evidence.** `npm test` with the new `tests/flow.cjs` (the card, an attract run from wave 6 that plays, ends on a
press and by itself, writes no record; music state per screen; the wipe in the live loop); parity f1b94241
unchanged; `tests/mix.cjs` with the S8 section; `tools/shots.mjs` (21 scenes, `boot` and `attract` added) and the
skill's checker at `minScale` 1.33, `glyphPx` 9: no findings. Ladder not rerun: `core.js` (one string), `bots.js`
and `tests/adapter.cjs` are the only files it loads, and the parity hash is unchanged.

**Not measured.** The attract run's frame time on the person's machine (the look-ahead runs inside a title frame);
the wipe and the music states by ear; whether the attract run is long enough or too long.

## Hand-over 34-c1 (2026-11-22)

Snapshot `34-c1` (`BUILD = 'c1'`), asked for by the person after group C. Play link
`tmp/snapshots/swath/34-c1/index.html?review=1` (Live Server), download key N. Tier 1 (drawing, sound, text): `npm
test` with `tests/flow.cjs`, parity f1b94241, mix with S8's section, the readability checker (no findings); the full
ladder (19 policies, 16 seeds, `--max-s 1500`) rerun because `core.js` changed in one display string: all 304 runs
identical to HEAD's `reports/ladder.json`. Holds everything of 33-k4 plus the start-up card, the attract run, the
wipes, the music by screen and the shop's leftovers. Difficulty uncalibrated. Questions: is the attract run worth
watching and of the right length; the wipes and the end screen's fade (too slow, too fast); the music after a loss,
after a clear and when paused; does the cursor now stand out in the shop; and those carried from 32-s20 (past the
boss, the lock blip, V4, the run summary).

## Hand-over 35-c2 (2026-11-22): the attract run from the start-up card

The person on 34-c1: "アトラクトデモは最初はタイトルから移行しない？" (does the attract demo not start at first?).
Confirmed in the live page: left on the start-up card, nothing happened (the idle count ran on the title only); after
a press, the demo came 10 s later. Now the attract run also starts after 10 s on the card, and goes back to the card
at its end until a press has been made; a press during it goes to the title (and, being a key or a click, starts
the sound). `tests/flow.cjs` checks both. Snapshot `35-c2` (`BUILD = 'c2'`), play link
`tmp/snapshots/swath/35-c2/index.html?review=1`, key N. Tier 1: `npm test`, parity f1b94241. `reports/ladder.json`
is older than `main.js` but not than `core.js` or `bots.js`, the only sources it reads: not rerun. 34-c1 was never
played; its questions carry to 35-c2.

## The person on 35-c2 (2026-11-22): group C accepted

No zip; a verdict in the chat: "アトラクト、ワイプ、フェードイン、音楽、ショップ、ロックオン音、ランのまとめ画面はOk"
(the attract run, the wipes, the fade-in, the music, the shop, the lock blip, the run summary: all right). Accepted
as built: F4, K5, S8, the shop after the F6 and K6 leftovers, S6's lock blip. Not answered: S7, M1, F2, the music's
escalation, past the boss, V4, frame time, a real pad. `BACKLOG_PRESENTATION.md` "Where this stands" rewritten for
the next session: K6's last pass with the outside reader's leftovers, then group A's rest (U3, S3, M2, M3, V5, S11),
F5 (ask first), input.

## K6's last pass, U3, and group A's rest: M2, M3, V5, S3, S11 (2026-11-22, working copy; drawing, sound and text only)

The person asked to go on with presentation; `BACKLOG_PRESENTATION.md`'s open list, items 1 and 2. `core.js` and
`bots.js` untouched; parity f1b94241 unchanged throughout.

- **K6, screen composition.** Ship tiles: the spikes past their tiles (NEEDLE, RAZOR, WISP, COMET, FENCER, WHIP) were
  not the shapes but the glow's wide stroke with miter joins, which draws a sharp tip far past its point: round joins on
  the menu's ships and on the 2D field ship. The large ship in the panel now fits between the panel's top and its name
  (long ones a little smaller). An item's icon moved down 5 px, so a condition badge no longer touches the family names
  (TRACER, CALTROPS, LONG SHOT); weapon cards set the family names smaller when WEAPON III and two families would run
  together. HUD: "x134" became "OVERDRIVE AT x134" to the left of the bar (the outside reader below still could not name
  the bare number with the word OVERDRIVE beside it). The family row: "3 MAIN / 4 HELD / 2 OFF" became MAIN alone, and the
  other families' pips go dim once a MAIN exists ("EFFECTS OFF" was tried and ran into the next family name). End
  screen: "n DOWN" is "n ENEMIES DESTROYED". DEEPEN without a MAIN says what opens it ("NEEDS A MAIN FAMILY FIRST")
  instead of "NO MAIN YET". The line under the family row for the card under the cursor reads "THIS CARD IS EDGE: AT 2
  PARTS, GUARD: ..." (it was "EDGE 2  GUARD", read as EDGE held at 2 with an empty meter; not a bug). A menu on one axis
  shows that axis only: two key caps, or the d-pad with the arms in use lit (title and pause vertical; end screen, level
  step, confirm horizontal; ship select, options and shop keep four). HUD and demo strip 24 px from the picture's edge
  (was 14). No HUD strip on the ship select. One type scale: 15, 17, 18, 26, 28, 40 snapped to 16, 16, 20, 24, 32, 44
  (`TYPOGRAPHY_DECISION.md`).
- **U3, typography** (`styling-web-game-typography`). Azeret Mono bold (SIL OFL 1.1) replaces Courier New: compared on one
  sheet with JetBrains Mono, Share Tech Mono, Space Mono and Martian Mono; chosen for square forms and the largest x-height
  (its advance is 0.65 em, not Courier's 0.6: corrected in the I3 entry below). Weight 700, ASCII only, 9.3 KB WOFF2, inline in `font.js` (works from a file and a
  server); provenance and hash in `THIRD_PARTY_LICENSES.md`, licence in `licenses/fonts/`. The face is a little wider than
  the layout's per-character estimates, so widths are now measured (`tw()`), and a line that would overrun is set smaller
  (`textW()`: the build line, the modifier lines at the top right, LEASH's six-line text a step smaller).
- **M2, hit-stop** (`maximizing-game-feel`). The last hull point: a 16-frame stop (other hits 10, unchanged), then 40
  frames at half speed (every other frame takes no rules step). The boss's stun: 6 frames, 10 against a wall. The bell:
  12 frames. The stun and the bell share a two-second cooldown (`stopFor`), so neither can become constant. The rules
  are not slowed, only the clock that steps them; review-kit recordings are per rules step (`tests/input.cjs` replays
  pass).
- **M3, ship motion.** The ship banks into a turn (its width narrows up to 32% with the turn rate, smoothed) and leaves
  a short thrust trail at speed (a particle every other frame from the tail). BOWSPRIT: a dashed line in EDGE's accent
  along the heading, as long as the longest gun's range. Not done: lean by speed alone (there is no acceleration in the
  rules to show).
- **V5, trails and fragments.** A tough kind or the boss breaks into the edges of a polygon with its number of sides
  (`SIDES`), at its size, flying apart and turning (at most 160 pieces). A lunging charger and the boss's dash leave
  afterimages (its body at 30%, fading in 8 frames). LANCE bolts not changed: they are already drawn as long streaks.
- **S3, shop sounds.** Purchase (a coin click on the rising pair), sale (the pair falling), repair (a triangle chord
  climbing), reroll (a four-step shuffle), refusal (a double buzz), KEEP (a latch). `buy`, `sell` and `reroll` became
  separate cases in `react()`; `tests/events.cjs` rows updated.
- **S11, music variation** (`building-era-authentic-game-audio`). The run in four acts: waves 1 to 6 in A, 7 to 13 in C,
  14 to 19 in D, the boss back in A on a figure with a flat second; past the boss the three acts come round, two waves
  each. Each act has its bass figure and its lead; the shards' notes follow the act's key. A fill (rising bandpass hits)
  closes every eighth bar outside the last quarter. Considered and left: a breakdown inside long waves (would empty the
  floor while the swarm is densest); figures by build family; a title piece of its own.

**Outside reader** (a subagent given only five frames: two shops, a wave, the end screen, the ship select). Read the
family row, MAIN, the build lines, DEEPEN's state and what opens it, the end screen and the ship panel right. Acted on:
the number at the bar's end (now "OVERDRIVE AT x196"), the endless shop's preview line (now "THIS CARD IS ..."), the
empty HUD strip on the ship select. Not acted on: a price of 532 against a purse of 900 read as orange (it is drawn
gold; the two 1162s are orange); "EACH HIT -3" against "NEXT WAVE ... COSTS 4 HULL (NOW 3)" (both right: the next wave
costs more); SCORE 0 in shops, an empty hull and no ship in a test scene (forced states); two-badge icons read as
overlapping (U1's grammar, accepted).

**Evidence.** `npm test`, parity f1b94241, `test:mix` (music by state: wave -17.0, pause -24.4, shop -25.2, title -21.1,
attract -21.1, lost -28.4, cleared -29.8 dB); `tools/shots.mjs` and the readability checker at `minScale` 1.33,
`glyphPx` 9: no findings; menu frames of `tests/input.cjs` by eye; an attract run captured for the trail, fragments and
BOWSPRIT-free play, no page errors. Ladder not rerun: none of the files it reads changed.

**Not measured.** All of it by ear and eye on the person's machine; the new face in other browsers (H2); frame time
with the afterimages and fragments (`?perf=1`); whether the half-speed after the last hull point helps or annoys; the
acts' keys over a whole run.

## Hand-over 36-p1 (2026-11-22)

Snapshot `36-p1` (`BUILD = 'p1'`), at the end of the batch above. Play link
`tmp/snapshots/swath/36-p1/index.html?review=1` (Live Server), download key N. Tier 1 (drawing, sound, text): `npm test`,
parity f1b94241, `test:mix`, the readability checker (no findings). `reports/ladder.json` is older than `main.js` but
not than `core.js` or `bots.js`, the only sources it reads: not rerun. Difficulty uncalibrated. Questions: the new face;
the stop and half speed on the last hull point; the ship's lean and trail, BOWSPRIT's line; fragments and afterimages
(too much in a crowd?); the shop sounds told apart without looking; the four acts of the music over a whole run.

## Session s21 (36-p1, 2026-11-22): TETHER at level 3 to wave 12; "改善は良い" (the improvements are good)

One run, stored in `tmp/playtests/swath/s21/`; `tools/replay.mjs` on 36-p1: build verified, 788 hashes match. TETHER at
level 3, 13 minutes, lost in wave 12 to a dart with 16,827,765 points; FIELD build (LEASH, POST, MINE, CAIRN, the
CROSSLINK beams), 30 hits over the run, 7 of them in wave 12, 26 purchases, 4 repairs, 1 reroll (`session-probe.cjs`).
The person's verdict in the chat: "改善は良い". Accepted as built: K6's last pass, U3 (Azeret Mono), M2, M3, V5, S3, S11.
No point raised; nothing changed. Whether the run reached 1 hull before its last hit (the last-point stop and half
speed) was not probed. Not answered: the questions carried from 32-s20 (S7, M1, F2,
past the boss, V4, frame time, a real pad).

## F5, first-run teaching: the gate rerun with a control that works (2026-11-22, working copy; drawing only)

The person, after s21: commit, then F5. Round 1 (2026-11-21) was `instrument-failure`: the grayscale control read as
well as the build. Round 2 changed only the control: the same scenes in grayscale **with the reward concealed** (a test
flag `?degrade=1` in `main.js`, address bar only: no shards, pickup ring, purse, multiplier or overdrive bar);
`tests/intent-frames.cjs` now makes the control in a second page. Driver, sampling, Δ, questions and key as round 1
(key carried over unrevised, `evidence/f5b/KEY.md`). 16 isolated Sonnet graders, one per scene, two lead-in frames each.
Results: `evidence/f5b/RESULT.md` and `answers.md`.

- **The control separated**: gathering the gold diamonds was named in 8 of 8 real scenes (6 in the goal answer) and in
  0 of 8 control scenes, which read "survive and destroy the swarm". The instrument is trusted for this protocol.
- **Intent: legible** (6 of 8; 2 weak, where the swarm took the goal answer and the gems came under options).
  Predictions on the real scenes: 6 matched, 2 partial, none contradicted. **Variety: collapse-not-measurable** (naive
  track): gather 4, evade 4; no grader chose to engage or to hold. Entry point not measured (no skilled track).
- Misses: how the ship attacks (clear in 2 of the 5 scenes where it fires); the pickup ring once read as an attack
  radius; shards fading named by none (two frames half a second apart cannot show a fade); the bounty cache after the
  bell read as hazards in its one scene; the camera read as a moving wall once (round 1: 6 of 16).
- **Repair tried: a spray of sparks where each shot leaves**, along its line, in its family's colour (on the rules'
  `fire` event; `react()` in `main.js`). Round 3 (`evidence/f5c`, the eight real scenes only, eight fresh graders, same
  protocol): the attack read clearly in 2 of 5, tentatively in 2: no measurable change. Kept, as the one response the
  `fire` event had lacked and a cheap one; whether it helps is the person's to judge.
- Held, not repaired: shards fading (a property of time, not of a frame; the person never found it unclear); the cache
  (one observation; its banner says "GO AND GET IT" at the bell); the ring's double reading (pickup in 4, attack in 1
  to 3 of 8).

**Verdict for the backlog.** F5's bar ("a reader who was told nothing states the goal, the options and the risk after
frames from wave 1") is met for wave 1 and 2: no first-run teaching is added. The first shop (refill and merge) was not
in the sample. **Evidence**: `npm test`, parity f1b94241 (the flag and the spray draw only). **Not measured**: the first
shop to a newcomer; a skilled track; the spray by eye on the person's machine.

## Input: touch (I3), remapping (I5), the tests per device (I6) (2026-11-22, working copy; input and drawing only)

The person: commit, then input. A real pad (I2) waits for the person's own; this builds what can be built and tested
here.

- **I3, touch.** In a wave a stick appears where the thumb lands: eight directions, a dead zone of 16 view pixels (out at
  10), sectors that hold 8 degrees past their edge (the pad's rule), the rim following a thumb dragged past 70 px; the
  rim and the thumb are drawn faintly. A pause button sits at the top right of the field (only while touch is the
  device in use). Everywhere else a tap works the elements the cursor visits: the first tap moves the cursor there, a
  tap on the element already under the cursor confirms. Considered: confirm on the first tap, as the backlog row first
  said ("a tap is cursor-and-confirm"); not taken, so that no purchase, sale or DEEPEN comes from a stray tap, and so
  touch keeps the one grammar of keys and pad (K2). On the shop and the ship select the cursor is the rules' own: a tap
  becomes the nav steps a key would make (`tapGoal`, one a tick), so a touch run records and replays like any other.
  The prompts become word buttons. A level row in OPTIONS is raised or lowered by its right or left half. The CONTROLS
  screen gained a line for touch. Both orientations: the picture keeps its aspect with bars; no notch handling beyond
  the browser's default (the page does not ask for `viewport-fit=cover`, so it stays inside the safe area).
- **I5, remapping**: CONTROLS > CHANGE KEYS AND BUTTONS. The letter keys of the four directions, confirm, back, pause and
  sound; the pad's confirm, back and pause (by pressing the button); the stick's dead zone (0 to 10, 4 = the old 0.4).
  Arrows, Enter, Space, Esc and Backspace always work (no binding can lock a player out); N, the review kit's download
  key, is refused; a key or button already bound swaps. Kept in `swath.opt.v1`. The CONTROLS table and the prompts
  show the bindings (a pad binding off the face buttons is named, "PAD L1"). Found on the way: a button just bound and
  still held counted as a press under its new binding and started listening again; the button state is now taken as
  bound.
- **I6**: one browser test per device drives a run (keys `browser.cjs`, pad `input.cjs`, touch `touch.cjs`); the touch
  run is replayed under Node (31 hashes). The review kit's `used` is built from the bindings at load.
- **Found and fixed with the touch test: measured widths.** The shop's family-preview line ran off the right edge. Two
  causes: a width measured before the face had loaded stayed in the cache (the cache is now cleared when the face
  loads), and a size scaled in proportion to the overrun still overran, because small sizes round each glyph's advance
  up (10 px measures 7.2 px a letter, not 6.5): `fitSize` now steps down by half pixels until the measured width fits.
  The face's advance is 0.65 em, not the 0.6 recorded for U3 (`TYPOGRAPHY_DECISION.md` corrected). A weapon card of five
  lines of text is now set a step smaller (CAIRN's slot line sat on its price). The shop's standing note on prices
  stays clear of the HULL figure.

**Evidence.** `npm test` with `tests/touch.cjs` and `tests/remap.cjs`; parity f1b94241; the readability checker on 21
scenes, no findings. **Not measured**: a real phone (a thumb's reach, the stick's feel, a tap on a card at a phone's
scale), a real pad (I2), a zip recorded by touch through `tools/replay.mjs`.

## Hand-over 37-i1 (2026-11-22)

Snapshot `37-i1` (`BUILD = 'i1'`): 36-p1 plus F5's shot spray, touch, remapping and the measured-width fixes. Tier 1
(input and drawing): `npm test` (with touch and remap), parity f1b94241. `reports/ladder.json` is older than `main.js`
but not than `core.js` or `bots.js`: not rerun. Difficulty uncalibrated. Questions: touch on a phone, if at hand (the
stick, select-then-confirm in the shop); a real pad, and remapping it; the shot spray.

## The person on 37-i1 (2026-11-22): the shot spray removed

"火花は武器の攻撃のように見え、誤解を生む。削除した方が良い？" (the sparks look like a weapon's attack and mislead;
should they go?). Removed: the spray had shown no measurable effect in F5's round 3 (attack read clearly in 2 of 5
scenes before and after), and the person reads it as a second attack. `react()`'s `fire` case plays its voice only, as
before F5. How the ship attacks stays a miss for a newcomer (F5 round 2); no other repair is tried until a play
session or a reader shows it matters. Tier 1: `npm test`, parity f1b94241.

## S11: the build in the music (2026-11-22, working copy; sound only)

The person asked for the music to change with the build, and agreed to the proposal: by the MAIN family's thresholds
(2, 4, 6 parts: effects on), not by every part, and with the family setting the voice and the thresholds how much.

- **What plays.** Over the act's music (key and bass from the act), a figure in the MAIN family's firing timbre (S7):
  STREAM a fast triangle arpeggio in sixteenths; BLAST heavy low eighths, a fifth added at three; FIELD square
  syncopation; EDGE noise-cut stabs with a click; HOARD bells with an inharmonic overtone and, at three, an echo. One
  effect on: sparse; two: the whole figure; three: doubled (an octave, a fifth, more hits or an echo). No MAIN: as
  before. The figure gives way to the closing roll in the last part of a wave; the overdrive acid line is unchanged
  and shared.
- **When it changes.** The family and its level are read at a wave's start (`setState` latches them with the tempo),
  so a purchase or a DEEPEN in the shop is heard on the first bar of the next wave, never mid-wave. `main.js` adds `fam`
  and `lv` to the wave's music state.
- **Levels** (`tests/mix.cjs`, new section; the figure rendered alone with `famOnly`, against the whole wave music
  without one, both RMS over 9 s): one / three effects on: STREAM -33.8 / -30.3, BLAST -33.5 / -27.3, FIELD -37.8 /
  -33.2, EDGE -38.5 / -32.9, HOARD -37.9 / -29.8; the whole music -17.1. The test fails if a figure at three effects
  is within 3 dB of the whole music or more than 18 dB under it, or if one effect is louder than three. First version:
  the figures sat 23 to 33 dB under (inaudible in a mix); raised. A first check on the whole mix's level (with and
  without a figure) moved by 0.2 dB at most and could not tell a figure that played from one that did not: replaced by
  the figure alone.
- Considered and left: figures for the overdrive acid line by family (two lines of one family's colour would crowd);
  changing a figure mid-wave on a threshold (none can be crossed in a wave).

**Evidence.** `test:mix` passes with the new section; `npm test`; parity f1b94241. **Not measured**: by ear, which is
the measure here; whether five figures are told apart.

## Hand-over 38-s11 (2026-11-22)

Snapshot `38-s11` (`BUILD = 's11'`): 37-i1 without the shot spray, with the build's figure in the music. Tier 1 (sound
only since 37-i1, and one drawing removed): `npm test`, parity f1b94241, `test:mix`. Difficulty uncalibrated.
Questions: is each family's figure heard and told apart, and does it suit the family; is the step from one effect to
three heard; is any figure too loud or tiring over a whole run.

## Session s22 (38-s11, 2026-11-22): HARROW to wave 15; "音はOk" (the sound is all right)

One run, stored in `tmp/playtests/swath/s22/`; `tools/replay.mjs` on 38-s11: build verified, 1,077 hashes match.
HARROW, 18 minutes, lost in wave 15 to a chaser with 164,405,545 points; an EDGE-led build (BLADES, SCATTER, LEASH,
MINE; BRAMBLE and BLADES the largest damage), overdrive held through waves 6 to 15, 26 hits over the run
(`session-probe.cjs`). The person's verdict in the chat: "音はOk". Accepted as built: S11's build figures (the family's
figure and its steps), and the removal of the shot spray. No point raised; nothing changed.

## F7 again: effects and threats after the spacing rule, V5 and M2 (2026-11-22, working copy; nothing changed)

The last F7 reader (session 20) missed tough kinds only in stacked packs, since solved by a rule (tough bodies keep
their drawn room apart); V5's fragments and afterimages and M3's trail came after it. Same instrument: `tests/field-frames.cjs`
(three runs that reach the boss, CROWD / BELL / BOSS picked by its fixed rule) into `evidence/readers-f7/`, nine frames
to one fresh agent asked, per frame, for every threat other than the swarm (shape, count, place), projectiles, lines
an enemy will charge along, and where effects could hide something.

- **Tough enemies in the view: all found.** Frame 1: 5 domes, the 5-cell PHALANX, the LOOM (key: 5, 5, 1). Frame 2:
  3 domes (the key's fourth is below the view's edge). Frame 4: the hive, a sapper, both hounds, launchers and a dart,
  the off-view PHALANX as its edge marks. Frame 6: the boss and 2 domes. Frame 7: the PHALANX wall, the hive, both
  urchins, the launchers. Frame 8: 9 or 10 domes (key 9). Boss frames: the boss and its darts, 14, 12 to 13 and 16
  counted against 13, 14 and 14. No threat lay under an effect; the top pass (threats redrawn over the light on dark
  casings, R/V1) holds with V5's fragments and the bell's glare.
- **Lunge lines: not in the sample** (none of the nine moments had a charger winding up); the session-20 reader read
  them right. Not re-tested.
- **Read wrong or unsure, not hidden:** the LOOM's cast ring round the ship (purple, two nodes) "could be friendly"
  (frame 1); the player's white LANCE streaks and EDGE's ice-white pieces "might be enemy shots" (frames 2, 4); the
  blue rings of the player's BLAST pieces taken for a hazard (frames 1, 2, 6). These are F1's question (whose is
  what), as in session 20: cool is the ship's, and a reader not told so cannot be sure of white and purple.
- Glare beside threats was flagged as "could hide something" in five frames (the bell's white, kill piles, the
  player's beams); in each, the key had nothing more there.

**Verdict.** F7's bar is met for tough enemies and darts in these frames; lunge lines rest on session 20. Nothing
changed. Open for the person: whether the LOOM's ring should read more plainly as a threat (it is the one enemy
shape drawn in a colour near the player's), and whether the ice-white of EDGE and LANCE is too near the colour of a
flash.
The person, the same day: "今のままでよい" (leave it as it is): the LOOM's ring and the white of LANCE and EDGE stay.

## V2: the lattice turns amber in overdrive (2026-11-22, working copy; drawing only)

`BACKLOG_PRESENTATION.md` V2, a background that carries state, each effect tied to something a player can use.
Candidates: the lattice tinted by overdrive; the lattice bending away from blasts and from the bell's wave. **Built:
the tint.** Overdrive is a state with a rule behind it (guns fire faster) and losing it is one of the game's
must-hear events; the background tells it at the edge of sight, where the player is not looking at the HUD. **Not
built: the bending.** It would repeat what the blast rings and the bell's rings already show, and moving the lattice
is what the camera already does (read as "moving walls" in F5 round 1): a second motion of the background would
compete with the one that tells the ship's own movement.

- The lattice's lines go from their night blue (13, 18, 36) to a dark amber (54, 42, 12) as overdrive comes on (about
  half a second) and drain back in about a second when it is lost or the bell rings (`fx.odT`, eased in `age()`;
  `F.od`; `gridRgb()` in `render.js`, used by both renderers). The dots stay blue (they carry the kill rate, and gold on
  the field is for shards and overdrive only). A first amber (74, 56, 14) competed with the charger's orange lunge line:
  lowered.
- **Outside reader** (a fresh agent, two frames half a second apart, overdrive switching on between them, asked only
  what changed and what it means): second of eleven changes named, "the grid lines went from faint red to gold: the
  whole screen confirms overdrive is on". It also read the first frame's background as a red danger tint (the hit
  flash of that moment), and named the OVERDRIVE note and the HUD bar. Bar met.

**Evidence.** `npm test`, parity f1b94241, the readability checker (no findings); attract frames by eye (the tint and
a lunge line together). **Not measured**: by the person; whether a whole run in overdrive (common in late waves) makes
the amber tiring.

## K6's leftovers: the field's text in the manifest, contrast and reading time (2026-11-22, working copy; drawing only)

- **The field's banners and notes in the manifest.** They are drawn by the renderer, not the UI layer, so the
  checker never saw them. `uiElements()` now reports them (under the UI, z -1), and two scenes put them on screen:
  `banner` (a two-modifier wave's banner, the widest kind) and `notes` (three notes stacked by the ship and two kind
  names beside it). The banner's size is fitted to the view's width (`fitSize`, 44 px at most), for the widest pairs.
- **Contrast.** Each text now carries the colour under it (the UI panels beneath it laid over the field's dark, in
  order; glare is not counted). First run: two findings, the "+" between two family names on a weapon card's header
  (dim on the accent band, 2.0:1 and 1.9:1, floor 3): now in the secondary text colour.
- **Reading time.** Banners and notes now carry how long they stay readable (alpha above 0.2) and their length; the
  checker asks 0.4 s and 50 ms a letter. Before, a note was readable about 1.1 s whatever its length ("3 SHARDS
  CARRIED OFF" needs 1.4 s) and a banner about 1.4 s (the bell's statistics line needs about 2.4 s): a note's fade
  rate and a banner's life now follow their longest line (`note()`, `bannerLife()`); short ones are unchanged.
- **Checker**: 23 scenes, 610 readable elements; no findings at `minScale` 1.33, `glyphPx` 9, contrast 3, with faint
  and brief now checked (601 static elements skipped for brief, as they do not fade).
- **K6's own bar, "text readable in a frame shown at half size": not met, by design.** At `minScale` 0.5, 576 of 610
  text elements fall under the 9 px floor; meeting it needs about 25 px text, double the information sizes of the
  shop, the HUD and the build lines (10 to 14 px now: 443 of 610). A decision about density for the person, not a fix.
  Sizes stay judged at the person's monitor (1.33).

**Evidence.** `npm test`, parity f1b94241, the checker as above.

## F5, the first shop (2026-11-22, working copy; a test control and a tool only)

F5's other half ("the first shop teaches refill and merge"), with the gate adapted to a menu: `tests/shop-intent.cjs`
(new) takes the first shop of `human` runs, the cursor on an affordable card, and withholds the frame after it is
confirmed; the control is a test flag `?degrade=2` in `main.js` (card texts, icons, names, the slot and merge notes,
NEW, the weapons row and the build lines taken away; the cursor kept). Key frozen first (`evidence/f5shop/KEY.md`);
eight isolated graders. Results: `evidence/f5shop/RESULT.md`.

- The goal ("spend the shards on upgrades before the next wave") is read by every grader, the control's included: SHOP,
  prices, purse and NEXT WAVE carry it. Options and risk separate cleanly (each card's plus and minus, slots, the family
  rule in 4 of 4 real; "blank cards, a blind choice" in 4 of 4 control).
- A purchase's effect on the purse, the slots or item line and the family pips: predicted right in 4 of 4. **The refill
  was predicted by none**: every reader expected the bought card to vanish or show as sold. It is shown when it
  happens (the slot refills under the NEW plate); nothing is lost by not knowing it beforehand, so no teaching is
  added. One reader put an item in a weapon slot.
- **Merging was not sampled**: no first shop in seeds 1 to 12 offered an affordable copy of an owned weapon. Protocol
  weakness: the chosen card was each time the first, so the two lead-in frames were the same picture.

**Verdict.** No change to the shop. F5 is closed for waves 1 and 2 and the first shop; merging to a newcomer stays
unmeasured. **Evidence**: `npm test`, parity f1b94241.

## V6 dropped; presentation at a pause (2026-11-22)

The person: "V6は実施しなくて良い" (V6 need not be done): the screen-space finish (chromatic split, vignette, scanlines)
is dropped. With it, every item of `BACKLOG_PRESENTATION.md` that can be done without the person's devices or ears is
done or decided. Left, all the person's: a real pad (I2) and a real phone (I3), with zips through `tools/replay.mjs`
(I6); the questions not yet answered (S7's firing voices, M1's hit display, F2's responses, the music's rise by wave,
play past the boss, V4 from a mid-wave frame, frame time with `?perf=1`); K6's half-size bar (a density decision).

## `?perf=1` again: a screen that stood still at the bell (2026-11-22, working copy; a test scene and a rules speed-up, results unchanged)

The person ran `?perf=1` on s11 (Chrome 157, Windows, 1003 x 732 at 1.25) and saw the screen stop changing part way.

| Scene | Frame to frame: mean / 95% / worst (ms) | Late | Rules: mean / 95% / worst | Peak enemies |
|---|---|---|---|---|
| wave 19 | 16.67 / 17.0 / 21.8 | 0 | 1.01 / 2.4 / 3.3 | 909 |
| bell | 66.1 / 300 / 317 | 24 | 50.2 / 297 / 322 | 4,920 (4,910 swept) |
| boss | 16.67 / 16.9 / 19.7 | 0 | 5.65 / 9.8 / 16.3 | 1,192 |

- **Cause: the bell scene's build had fallen behind the waves.** PULSE 5 and POST 5 held 628 at the bell on
  2026-11-15; with the content added since, the same build with a hull that cannot break is buried in 4,900
  (Node, seed 1: 4,893). The enemies pile on the ship, a few grid cells hold hundreds each, and the spacing rule is
  quadratic within a cell: 50 to 300 ms a tick. No run reaches this: the most a `strong10` run held, endless to
  wave 30, was 972; `human20` 542. Drawing stayed under 3 ms.
- **Fix:** the bell scene uses the wave-19 scene's build (PULSE, SCATTER, LANCE, MORTAR at 5; CALIBER 8, OVER 10,
  PIERCE 2, MAGNET, SPLIT): 651 to 690 at the bell, 626 to 642 swept (headless). `tests/perf.cjs` now also fails a
  scene past 1,500 enemies, so a build that falls behind again is caught.
- **Found on the way, in real play: DRAGNET and TRAWL scanned every shard for every bolt.** `strong10` in late endless
  waves fields 1,700 bolts over 1,200 shards: 2 million tests a tick, steps of 15 to 40 ms (Node; waves 19 to 24).
  The bolts now ask a shard grid built once per tick (`forShards`); which shards a bolt takes does not depend on the
  order they are visited in, and shards dropped after the grid is built are scanned one by one, so results are those
  of the full scan. Checked against the previous `core.js` step by step (hash every 60 ticks) on four whole runs to
  wave 27 (`strong10` seeds 2 and 4, `strong25` 5, `human20` 3): identical. Worst step on `strong10` seeds 1, 2, 4:
  15.7 / 39.6 / 25.3 ms before, 6.9 / 9.2 / 5.8 after; the late endless state 8.4 ms a step before, 0.6 after.
- **Left as it is:** the boss scene (about 1,190 enemies around a weak build; the boss now fights inside a full wave)
  costs 5.65 ms of rules on the person's machine, from the same crowding; within a frame, no late frames. The
  spacing rule's cost in a crushed crowd is not changed, since only an unbreakable hull reaches one; making it
  cheaper would change results.

**Evidence.** `npm test`; parity f1b94241 (unchanged); `tests/perf.cjs` (both renderers' scenes in range).

**The person's machine on the new scenes (2026-11-23; same machine, WebGL2).**

| Scene | Frame to frame: mean / 95% / worst (ms) | Late | Rules: mean / 95% / worst | Drawing: mean / 95% / worst | Peak enemies |
|---|---|---|---|---|---|
| wave 19 | 16.67 / 16.9 / 17.4 | 0 of 592 | 0.89 / 1.9 / 2.8 | 1.22 / 2.1 / 2.7 | 915 |
| bell | 16.67 / 17.0 / 17.1 | 0 of 252 | 0.58 / 2.1 / 3.3 | 0.91 / 1.7 / 3.7 | 666 (641 swept) |
| boss | 16.67 / 16.8 / 17.3 | 0 of 592 | 5.32 / 8.4 / 9.8 | 0.94 / 1.2 / 2.0 | 1,194 |

No late frame in any scene; the bell is back to its figures of 2026-11-15. The heaviest frame is the boss scene's,
about 12 ms of script in a 16.7 ms frame at worst, nearly all of it the spacing rule in the crowd around a weak
build. Left as it is (above). Not measured: a slower machine, a 120 Hz display.

## T1 and T2: a run's start condition, one versioned save (2026-11-23, working copy; not snapshotted)

The meta layer's plumbing (`BACKLOG_META.md`, X), on the person's order of 2026-11-22.

**T1, the start condition.** Before: the levels opened reached a run as an input inside the ship select (`act.open`),
was not in the hash, and nothing in a recording named it. The review kit records only `{ seed }` at run start and
the inputs, and `tools/lib/session.mjs` replays with `adapter.create(replay.seed)`: a condition passed to
`REVIEW.runStart` would be dropped, and changing the shared kit is outside `docs/swath`. So the condition rides in
the run's **first input**: `core.js` `startOf(s)` gives `{ v: 1, open }` (bounded 0 to `C.LEVELS`), held in
`st.start` and hashed; it enters by `create(seed, start)` (policies, tools; the adapter takes `opts.start`) or by an
input `{ start }`, honoured on a run's first step only. The ship select starts on the highest level opened, as before.
`act.open` is gone; `act.level` stays (a choice, as the policies use it). The page sends
`{ start, save }` as each run's first input (`save` names the save it came from, T2; the rules ignore it).
- Hash: the start's levels take the slot the removed arena kept as 0, so a default start hashes as before: **parity
  f1b94241 unchanged** on seed 11; a second parity run (seed 12, levels opened to 3, level 3) gives 5e13f690 in both
  Chromium and Node. Play is unchanged for every start (only the hash learns the condition): no ladder needed.
- Bar met: a run recorded with `?levels=3&review=1` on a scratch snapshot copy (`tools/snapshot.mjs --root`, the
  scratchpad), quit after 828 ticks and downloaded with N: `tools/replay.mjs` "build: verified ... replayed, 14
  hash(es) match". `tests/input.cjs` does the same in `npm test` (5 hashes, start and level named by the replay).
  Old recordings: s22's zip on `38-s11` replays (1077 hashes): snapshots keep their own code.
- Rules tests 773 (+6: create and first input agree, refused after the first step, bounds, in the hash, `act.open` no
  longer opens).

**T2, the save.** Before: four keys (`swath.hi`, `swath.level`, `swath.rec.v1`, `swath.opt.v1`), one versioned.
Now `save.js`: one object `{ v: 1, hi, opened, rec, opt, unlocks }` under one key per **slot**.
- Slots (the backlog's "snapshots and working copy kept apart"): `swath.save.play` when served from
  `.../snapshots/swath/NN-label/`, `swath.save` otherwise (working copy, a release). Options not taken: a key per
  build label (each hand-over would start with no records or levels; the meta layer's progress would never be played
  across builds); one key for all (the working copy under Live Server and the person's snapshots share an origin).
- Migration: a slot found empty is filled once from the old keys (each alone and all four tested; a damaged one gives
  an empty part); the old keys are left in place. Every load cleans the save to known fields of the right shape.
- A save of a newer version is refused: the build plays on a fresh save in memory, writes nothing, the SAVE screen
  says so, and the run's first input says `...:refused`.
- OPTIONS (from the title only) > SAVE: the save's figures, EXPORT TO A FILE (a download of a file of its own kind
  with the build named, its text also copied), IMPORT FROM A FILE, RESET RECORDS AND LEVELS (confirm). **Import
  without a file picker** (K1): the file dropped on the window, or its text pasted; a confirm names what it holds.
  The backlog asked the person to choose only if the browser's picker were the only way; it is not, so not asked.
  Not covered: a phone or tablet has no drop and no easy paste (export works; import from a phone is untested and
  likely unusable). Import and reset keep the settings (they belong to the machine).
- `?levels=n` still opens levels for that page only; a clear writes the save's levels only past what the save holds.
- `tests/save.cjs` (in `npm test`): 24 checks under Node, 23 in the page (old keys gathered, a clear kept and
  surviving a reload, export, reset NO and YES, import refused and by drop and by paste, no SAVE over a run, a newer
  save never written over, the review tag). Frames `evidence/save/` read: the SAVE screen and the import confirm fit
  and name their figures. `tests/flow.cjs` now checks the attract run against the save.
- Tests: `npm test` (all), `test:parity`, `test:mix` pass. `BUILD` still `'s11'`; no snapshot (between milestones).

## N1: levels that name their change (2026-11-23, working copy; the person's answers)

The person, on the proposal (BACKLOG_META, "N1: the proposal"): swap 4 and 5, drop the percentages; does the level
still rise? If not, add a percentage step back as a modifier; the order of the conditions may change as needed.

Built: `C.LV_ORDER` and `C.LV_TEXT` (each level keeps everything below it and adds one named condition), `layoutOf`,
`lvHas`; the conditions: **mods** (ten modified waves, `C.MOD10`), **finale** (`C.FINALE_AT_EARLY`), **bell** (what
lies on the floor at the bell is lost: FROZEN's rule for every ship), **double** (`C.MOD10D`: the same ten, five
doubled), **soon** (each wave's tough kinds from the table `C.LV_SOON` waves on; chasers, length and the mini bosses
stay). `st.only` and the adapter's variants `only_<id>` put one condition on alone at level 0 (a measurement only).
Level 0 is unchanged (parity f1b94241). Rules 781.

Measured (`tests/element.cjs 48`, fitHunter / fam_stream / hunter, mean wave lost, clear in 48; `evidence/n1/`).
Level 0: 14.8 / 18.4 / 15.3 (14, 30, 16 clears).

| Level | Old percentages | Conditions, proposal's order (soon first) | Reordered, no percentages | **Adopted: reordered + toughness 0.5 a level, soon one wave** |
|---|---|---|---|---|
| 1 | 12.6 / 14.5 / 12.4 | 10.5 / 11.5 / 10.4 | 14.6 / 16.1 / 14.4 | **12.5 / 16.6 / 12.5** (10, 24, 8) |
| 2 | 12.0 / 12.9 / 12.0 | 8.0 / 10.1 / 8.9 | 12.3 / 14.8 / 11.8 | **9.9 / 12.6 / 9.3** (4, 17, 3) |
| 3 | 8.7 / 9.0 / 9.0 | 9.0 / 9.6 / 9.7 | 12.5 / 15.7 / 12.3 | **10.0 / 10.4 / 9.7** (8, 11, 8) |
| 4 | 8.0 / 7.0 / 7.2 | 8.8 / 9.2 / 8.8 | 12.3 / 15.8 / 10.8 | **8.1 / 8.9 / 7.9** (2, 10, 3) |
| 5 | 4.5 / 3.5 / 4.8 | 8.6 / 8.8 / 8.5 | 8.6 / 8.8 / 8.5 | **4.6 / 5.0 / 4.7** (0, 2, 0) |

Each condition alone at level 0 (change in mean wave): soon (two waves) about -5.4, double -1.9, finale -1.4, bell
-1.2, mods -1.1. Why the named conditions alone did not climb: with soon first, runs end near wave 10 and the later
conditions act on waves the run no longer reaches; ordered from small to large, the small ones did not add (2 to 4
flat at about 12) and soon made a cliff at 5. Adopted: the order mods, finale, bell, double, soon; `LV_RAMP` 0.5
(every kind as tough as half a wave later per level, named on the level step as "KINDS AS TOUGH AS n WAVES LATER");
`LV_SOON` 1 (two waves was the cliff). Finales, speed and the boss's percentages stay 0.
- The climb is steady on fam_stream; on fitHunter and hunter level 3 (the bell) is level with 2 (within about ±0.6, a
  cell's error at 48 seeds). The policies gather little after the bell, so the bell's rule is underrated by them; for a
  person who gathers at the bell it should be a larger step. Left for play to judge.
- Level 5 holds the top-level bar of N3 on the policies (best 2 of 48).
- The level step names the condition and the toughness; the end screen names the level opened by its condition.
  The level-step frame's modified-waves line overran the screen at levels 4 and 5 (already so before N1): wrapped
  at 100 characters.

## X4: the long game simulated, for M4 (2026-11-23, a tool; nothing in the game changed)

`tests/longgame.cjs`: sequences of runs whose outcomes are drawn from measured runs (session 20's families table,
42 ships x 5 family shoppers x 48 seeds, at level 0; N1's adopted levels above it), with N2's rule (a ship's next
level opens by clearing the one below with that ship), M1's currency (first clear per ship and level; achievements:
first clear, first wave 10, first wave 15 with each family) and G3 candidates (START ships open, PER more a mark).
300 sequences a cell, output `evidence/n1/longgame.txt`. Medians, runs (hours):

| | first clear | all ships (6 + 3 a mark) | all ships (6 + 2 a mark) | level 5 open, one ship | level 5 cleared |
|---|---|---|---|---|---|
| best family per ship | 2 | 19 (4 h) | 28 (5 h) | 31 to 38 (6 to 7 h) | 105 to 127 (17 to 19 h) |
| a family at random | 3 to 4 | 18 (3 h) | 32 (5 h) | 78 to 91 (11 to 13 h) | 250 to 295 (29 to 34 h) |

- The wave-10 achievements fire on the first run (every family shopper reaches wave 10 often): the first unlock is
  always run 1, and with START 3 and one ship a mark the marks run out at about half the ships (all ships not reached
  in 3,000 runs): the 15 build achievements and the first clears are too few marks to carry 39 ships one at a time.
- The levels set the long tail, not the unlocks: level 5 open on one ship about 12 hours for a player building at
  random, and its clear about 30 hours (quarters 160 to 520 runs).
- Limits: the table predates session 20's HOARD tightening and FIELD lift; levels from three strong policies; the
  'person' profile (clears thinned to one in five) equals 'any', whose clear rate is already 0.17; parts are not
  unlocked in the model; a run's length is a guess (18 minutes a clear, 0.85 a wave lost).

**M4, the person (2026-11-23), asked with the table above:** every ship within three to five hours; the level pace
as it is (level 5 a long goal, about 30 hours for a player building at random).

## N2 and G3's ships: levels per ship, ships opened by marks (2026-11-23, working copy)

- **Start condition v2** (`core.js` `startOf`): `ships` (how many ships are open, a prefix of `SHIPS`; all by default,
  so the policies and tools are unchanged) and `lv` (each ship's highest level, or null for v1's one `open` for all).
  `shipOpen`, `lvTop`; a ship not open is never picked (OK or an act); the level step offers the chosen ship's levels.
  The hash takes `startKey(start)`, 0 for the default start: **parity f1b94241 unchanged**. Rules 790.
- **Save v2** (`save.js`): `marks` (U1's first three achievements per family: to wave 10, to wave 15, a clear, each with
  that family as MAIN) and the first clear of each (ship, level) in the records are **marks**; `UNLOCK` = 6 ships at
  first (VECTOR, ANVIL, NEEDLE, WARDEN, RAZOR, CINDER: all five families' leanings) and 3 more a mark (X4: about 18
  runs, 3 hours, to all 42). N2: a ship's level L+1 opens when that ship clears L (from the records).
  **A v1 save or the old keys keep everything** (`allShips`, and the levels opened stay open for every ship as a
  floor): the person's progress is not taken away; RESET RECORDS AND LEVELS gives a new player's start.
- Page: ships not open are dark tiles; on one, the panel says how many marks open it and a line under the panel says
  what a mark is; OK on it is refused with the deny sound. The end screen names the run's marks and the ships they
  opened ("MARKED: STREAM TO WAVE 10   NEW SHIPS: FLINT, HARROW, SKIFF"), and the level it opened on that ship.
  `?ships=n` opens n ships for the page only (as `?levels=n` does levels). Frames `evidence/save/ships-locked.png`,
  `end-news.png` read: the first had the mark explanation over SHOP LEANS TO (moved under the panel).
- `tests/save.cjs`: 37 checks under Node (marks, ships, per-ship levels, bounds, v1 grandfathered, reset), 27 in the
  page (old keys, per-ship levels in the start, a new player's six ships, a locked ship refused, a mark opening three).
- **Not done: G3's parts.** The backlog's bar ("a new player's first shop offers at most a dozen distinct things")
  needs the shop's pool narrowed for a new player, which changes what the shoppers can buy (a rule and balance
  change, measured with the start condition, X3). Next.

## G3's parts: built, measured, removed (2026-11-23; the person's decision)

Built: each ship brought parts in SHIPS order (the first six their starting weapons, CENSER for HOARD, one item of
each one's family: 12 parts; every later ship its starting weapons, a weapon and two items of its family), and the
shop drew only from the parts of the ships open (the default start kept every part). Measured on the six starting
ships with fam_stream, fam_hoard and fitHunter, 24 seeds a cell (432 runs a row; `evidence/n1/pool-*.txt`):

| Pool | Clears | Mean wave |
|---|---|---|
| every part (86) | 102 | 13.9 |
| the first 18 ships' (48) | 42 | 12.3 |
| the first 12 ships' (30) | 46 | 12.1 |
| a new player's (12) | 4 | 10.3 |

(All five family shoppers on the 12-part pool: 4 clears of 864.) Any narrowing about halved a run's power, so a new
player's first hours would have been the hardest. **The person (2026-11-23): every part from the start; only ships
unlock.** Removed from the rules (`core.js` as at 1e4bd4a). G3's bar "a new player's first shop offers at most a
dozen distinct things" is dropped: the shop shows four cards at a time, and the ship select's six open ships carry
the first run's smaller reading load.

## U1's last achievements and a records view (2026-11-23, working copy; drawing and the save only)

- **A clear without repair** is a mark of its own (`norepair`): reached by the policies (fam_stream 1 of 7 clears,
  fitHunter 1 of 3, 12 seeds each).
- **"A wave with nothing swept away" dropped**: no policy reaches it in either reading. Every enemy gone before the
  bell, from wave 10: 0 of 36 runs (fam_stream, fam_hoard, fitHunter; the finale's last pack lands as the bell goes,
  so it cannot be met by design). No shard faded in a wave from wave 5: 0 of 16 runs (fam_hoard, fitHunter). U1's bar
  is "each reachable by some policy".
- **RECORDS** on the title, after OPTIONS (the keys to OPTIONS unchanged): per ship open or not, the highest level
  cleared or the best wave; the ships open and the marks; each family's three marks; the repair-free clear. N2's bar
  (a records screen with each ship's highest level cleared) met. Frame `evidence/save/records.png` read.
- Rules unchanged (parity f1b94241). `tests/save.cjs` 38 + 30 checks.

## Hand-over 39-meta (2026-11-23)

`BUILD = 'meta'`; snapshot `tmp/snapshots/swath/39-meta/` (play link
`tmp/snapshots/swath/39-meta/index.html?review=1` through Live Server; download key N). Since 38-s11: T1, T2, N1, N2,
G3's ships, U1, RECORDS (history from "T1 and T2"). Parity f1b94241 (level 0 unchanged). Tests: `npm test` (rules
790; save 38 + 30), `test:parity`. Ladder rerun (`reports/ladder.json`, `evidence/ladder-meta.txt`): every policy's
progress and success equal to session 20's (human20 11.13, 19%; fitHunter 15.44, 31%; fam_stream 18.19, 63%), as
level 0's rules did not change. A run recorded on the snapshot with levels opened replays (`tools/replay.mjs`, 14
hashes). Difficulty uncalibrated (no session places the person on these rules' levels).

The person's save: served from a snapshot, the build reads `swath.save.play`, filled once from the old keys: every
ship stays open and the levels opened stay open on every ship. To see a new player's start: OPTIONS > SAVE > RESET
RECORDS AND LEVELS (export first to keep the records).

Questions for the session: does each level read as a step (above all 3, the bell taking the shards, which the
policies cannot judge); do the named conditions read on the level step; after a reset, does the pace of new ships
(three a mark) feel right, and do the marks read on the end screen; does RECORDS say what it should.

## Hand-over 40-meta2 (2026-11-23): the title's HIGH under its buttons

The person, before playing 39-meta: on the title, the high score lay under the menu's buttons. RECORDS made a
third button (448 + 2 x 50 + 40 = 588, over HIGH at 580). Now 46 a row from 444 (ends 576) and HIGH at 604; frame
read. Drawing only: parity f1b94241; `npm test` passes. `BUILD = 'meta2'`; snapshot `40-meta2` replaces 39-meta for
play (39-meta was never played); its questions carry over. The ladder is not rerun (rules unchanged since 39-meta).

## G3 again: every ship opens by an achievement of its own (2026-11-23, the person)

The person: besides marks, a ship could open on a particular achievement (a parameter, the score, the multiplier
reaching a figure), one that suits the ship's character. Then: draft the list; the 3-to-5-hour pace need not hold;
some ships may be hard to get; **achievements only** (no marks).

- `unlocks.js`: a tracker (`track(S)`: `step(st)` after each rules step, `end(st)`) gives a run's feats (wave, MAIN,
  multiplier, overdrive, kills, tough kills, kills within 110 of the ship, most kills in one second, shards, a wave from
  8 with 95% of its shards gathered, hitless waves and their modifiers, coins kept leaving a shop, coins earned in a
  wave, repairs, rerolls, locks, most weapons held, each weapon's highest tier, each family's most parts, blasts,
  turret and mine shares of the damage, the most of a wave from 8 spent standing still, the share of the run on the
  move, the weapons held at the end). `COND`: one condition per ship past the first six (36), each from the ship's
  build line and traits; a test and a progress figure for the panel.
- Measured (`tests/unlocks.cjs 8`: fam_stream, fam_blast, fam_field, fam_edge, fam_hoard, fitHunter, fortress,
  human20 on the first six ships, 384 runs at level 0). First thresholds: five far too easy (a multiplier of x300 in
  46% of runs, 1,000 kills near the ship 76%, a hitless SWARM or STAMPEDE wave 62% (wave 4's SWARM), 60 kills in a
  second 90%, 4,000 shards 37%) and COMET (99% of the run on the move) never. Raised to about the policies' top tenth
  (x50,000; 3,000; from wave 10; 1,000; 50,000), COMET to 90% (the policies' ninetieth percentile moves 89%).
  Second pass (`evidence/n1/unlocks-v2.txt`, COMET still at 95%): every condition between 0.3% (CLAYMORE) and 27%
  (SPARK) of runs except COMET; the hardest: CLAYMORE 0.3, BRAZIER 0.5, PLINTH 1.0, BURSAR 1.0, FURNACE 1.8, GOAD
  2.1, KILN 2.3, WHIP 2.3, SKIFF 2.6, PEDLAR 2.6, GILT 2.9. The stand-still ones (GLACIER, SURVEYOR, PLINTH) are met by
  the policies more than expected (they stop while gathering); the person may find them easier still.
- Save v3: `unlocks` (ship id -> 1), `prog` (the best towards each shut ship's achievement), `legacyOpen` (a v2 save's
  ships opened by marks stay open: 6 + 3 a mark); marks gone. v1 saves and the old keys keep every ship.
- Start condition v3: `own` (each ship open or not; not a prefix any more) in the hash; the default start unchanged
  (parity f1b94241).
- Page: a shut ship's panel says "BEST n OF target" and, under it, "OPENS WHEN: ..."; the end screen lists, in one
  block of at most three lines, the level the clear opened and the ships the run opened with their achievements
  ("NEW SHIP: GILT (A MULTIPLIER OF X50,000)"); RECORDS lists ships open. Frames read: `evidence/save/ships-locked.png`
  (GILT's panel), `end-news.png` (three new ships: the first layout put "AND n MORE" under the record line and the
  level line over the ships; one block now).
- Final thresholds measured (`evidence/n1/unlocks-v3.txt`): all 36 met by some policy, 0.3% (CLAYMORE) to 26.8%
  (SPARK); COMET at 90% on the move 3.1%. `npm test` passes (save 37 + 30), parity f1b94241.

## Hand-over 41-ach (2026-11-23)

`BUILD = 'ach'`; snapshot `tmp/snapshots/swath/41-ach/` (play link `tmp/snapshots/swath/41-ach/index.html?review=1`;
key N); replaces 40-meta2 (not played). Since 40-meta2: G3 by achievements. Rules at level 0 unchanged (parity
f1b94241; the ladder of 39-meta stands). A run recorded on the snapshot with levels opened replays (14 hashes).
The person's save keeps every ship (v1 or the old keys); to see the achievements: OPTIONS > SAVE > export, then RESET.
Questions: 39-meta's, and: do the achievements read as each ship's play; which feel out of reach or trivial for a
person (the policies' rates are no measure of a person's, above all the stand-still and multiplier ones).

## Session s23 (41-ach, 2026-11-23): GILT cleared and on to wave 25; "アンロック形式はOk"

One run (`tmp/playtests/swath/s23/`), replayed on 41-ach: 1,500 hashes match. The person had reset the save (12 ships
open: the first six and six opened since). GILT, level 0, STREAM MAIN (POST V, ARC V, PULSE V, CENSER V), 3 repairs,
best multiplier x4,513; cleared, went on past the boss, lost in wave 25 to a BULWARK; score 727,897,935; 25 minutes.
Achievements the run met (probe, `replay-probe.mjs`): COMET (wave 12), MAGPIE (13), DREDGE (14), MOTH (15), CUTPURSE
(the end); PEDLAR's "to wave 15 without a repair" held at wave 15 and was lost to a repair after it, because 41-ach
read the conditions only at the run's end. Not in the families matrix's terms (GILT STREAM, a person's build).

The person: the unlock form is all right; should the moment a ship opens show, small, at the foot of the screen, with
the ship and the achievement? **Done** (working copy): the shut ships' conditions are read every half second of a run
(`unlocks.js` `now`, `met`), a ship opens the moment its condition holds (so PEDLAR's case keeps it), and a card at
the foot of the field on the right says "SHIP OPEN: <ship>" over the achievement for five seconds (three at most,
newest lowest), with a short rising sound (`unlock`, three notes, effects class); the end screen still lists them.
Frame `evidence/save/toast.png` read. `tests/unlocks.cjs` counts a condition met at any moment too.
- Measured with conditions met at any moment (`evidence/n1/unlocks-v4.txt`): a few rise (PEDLAR 2.6 to 3.4%, DRIFTER
  4.7 to 7.0, HARROW 9.1 to 12.5, LEDGER 14.8 to 20.1), the rest unchanged. `npm test`, `test:mix` pass; parity f1b94241.

## Hand-over 42-ach2 (2026-11-23)

`BUILD = 'ach2'`; snapshot `tmp/snapshots/swath/42-ach2/` (play link `tmp/snapshots/swath/42-ach2/index.html?review=1`;
key N): 41-ach plus ships opening mid-run with a notice (s23). Rules unchanged. 41-ach's questions carry over.

## The achievements audited for misreadings like PEDLAR's (2026-11-23, the person: "should similar misjudgements be checked?")

Every condition's feats read for when they are counted against what the condition says. Three found, fixed:
- **TRAWLER** (a wave from 8 with 95% of its shards gathered) was counted at the bell: shards still on the floor then,
  swept away when the shop opens, counted as neither taken nor lost, so a wave could leave many and pass. Now
  counted when the shop opens: taken, faded, and left on the floor. Its rate fell 16.9% to 11.7%.
- **GLACIER, SURVEYOR, PLINTH** (a share of a wave standing still): the gathering after the bell was counted in the
  next wave's share. Now only the wave proper (GLACIER 4.9 to 5.5%).
- **The shut ship's BEST** was kept only at the run's end (a repair after wave 13 left PEDLAR's best at 0). Now kept
  as the run goes.
Found right: weapons held, tiers, families' parts, MAIN, multiplier, kills, kills near the ship and within a second,
coins kept and earned, hitless waves and their modifiers, repairs, rerolls, locks, blasts, damage shares; conditions
on "to wave N" now hold at the moment wave N is reached. Tests: five tracker checks on arranged waves in
`tests/save.cjs` (TRAWLER with and without shards left, the still share without the gathering, PEDLAR at waves 14 and
15). `npm test` passes; parity f1b94241; rates `evidence/n1/unlocks-v5.txt`.

## Hand-over 43-ach3 (2026-11-23)

`BUILD = 'ach3'`; `tmp/snapshots/swath/43-ach3/index.html?review=1` (key N): 42-ach2 plus the audit's three fixes.

## Session s24 (43-ach3, 2026-11-23): COMET cleared; PEDLAR opened; "the notice did not show for SPARK and PEDLAR"

Three runs (`tmp/playtests/swath/s24/`), all replayed on 43-ach3 (30, 20 and 1,172 hashes): a start left after 30 s,
one quit in wave 1, and COMET at level 0 cleared (19 min, score 875,992,270, 3 repairs all in the shop after wave 19).
16 ships open at the start. Opened in the run: TRAWLER (in the shop after wave 8), HALO (the shop after wave 10),
SPARK (wave 14, 13 s in), PEDLAR (wave 15, 0.5 s in: reached without a repair, kept though three repairs followed).

The person: the notice at the foot seemed not to show for SPARK and PEDLAR. **It showed**: the run's recorded
inputs fed through the page's own loop (a test hook `__test.tickWith(input)`, the live `tick()`; hashes match the
recording) put both cards up for their five seconds (`toasts` = ["spark"] at 48,660, ["pedlar"] at 51,900). But both
came mid-wave in overdrive, the field full and flashing; TRAWLER and HALO, read, came in the shop. The card also sat
over the build line at the foot, and in the shop over the run's figures. Changed: a ship opened in a wave still
shows at once, above the build line, and is **shown again in the shop after the wave**, right of the WEAPONS row
(one at a time, four seconds apart); the sound is of the class the mixer never drops (MUST, was FEED). Frames read
(the s24 run at SPARK's moment and in the shop after). Hand-over `44-ach4` (`tmp/snapshots/swath/44-ach4/`).

## The BORER leads and burns (2026-11-23, the person after s24: "too weak to work even as zoning")

Evidence first, from the person's replays: in s22, s23 and s24 the BORER came up 60 times and hit 0 times; the ship
was a median 150 to 260 from where it came up (the nearest tenth 77 to 94), its hit 34 wide. Built in s9 to punish a
ship standing in one place, it did nothing against a moving one and took no room away. The person chose, of four
(lead and a burning zone; a zone only; lead and a shockwave; faster only): **lead and a burning zone**.
- `BU.lead` 30: the mark is where the ship will be half a second on (its velocity times 30 ticks), clamped to the field.
- `BU.zone` 60, `BU.burn` 120: coming up, it leaves a zone of radius 60 burning for two seconds (`st.burns`, in the
  hash, cleared at the bell and at a new wave); a ship inside it is hurt (the hit's own grace keeps it to one). The
  mark's filled circle is drawn at the zone's size; the zone as a filled ring of the BORER's colour with a flickering
  edge, fading at its end (frame read: the mark and the zone read as one hazard in two stages).
- The movement policy knew the mark but not the zone: blind, human20 took 5.5 BORER hits a run that reached wave 14;
  taught (`bots.js`: the zone avoided while it burns), 1.5 (old BORER 0). `oldBorer` (adapter variant, `st.off`) puts
  the BORER before s24 back for a comparison.
- One element, 48 seeds (`evidence/borer-s24.txt`, new against old): fitHunter 14 / 15 clears (wave 15.0 / 14.9),
  fam_stream 31 / 32 (18.5 / 18.5), hunter 15 / 17 (15.3 / 15.3), human20 8 / 6 (11.1 / 11.1): outcomes within noise,
  hits up 1 to 2 a run. It takes room away without changing who clears. Rules 796; parity f1b94241 (the parity runs end
  before wave 14).

## Boss health against the firepower that reaches it (2026-11-23, the person: "is it right? no need to make it excessive")

Fights (from its arrival to its death): the person, s23 and s24: mini boss 12 (2,200) 10 to 15 s, mini boss 16 (5,000)
about 10 s, the boss (24,000) about 14 s; HARROW at level 3 took 31 s on wave 12's, TETHER at level 3 was lost in it.
The policies (12 seeds; `evidence/bossfights-s24.txt`), median when killed: wave 12 11 to 19 s (fitHunter kills it in
3 of 11: one still standing at the bell leaves, as meant), wave 16 9.5 to 11 s, the boss 7 to 18 s (fastest 4 s).
The mini bosses: right as they are. The boss: tried at 48,000 (`evidence/bossfights-48k.txt`, `boss48k.txt`): fights
7 to 9 s (fam_stream's median 7.0 to 8.4 s), clears unchanged (fam_stream 30 of 48 against 31, the others equal). Most
of the fight is its arrival; once it can be reached, a wave-20 build deals about 15,000 to 30,000 a second, much of it
past the shield (`$TMPDIR` probe: damage in and out of its stuns), so a longer fight by health alone needs about ten
times it. **The person: back to 24,000.** Not taken: 48,000 (1 to 2 s); phases at 75, 50, 25% (a new mechanic).

## Hand-over 45-borer (2026-11-23)

`BUILD = 'borer'`; `tmp/snapshots/swath/45-borer/index.html?review=1` (key N): 44-ach4 plus the BORER's lead and
burning zone (boss health unchanged). Ladder rerun (`reports/ladder.json`, `evidence/ladder-borer.txt`) against
39-meta's: human20 11.13 / 19% (equal), humfam_stream 11.5 / 19% (11.88 / 25%), fitHunter 15.69 / 31% (15.44 / 31%),
strong10 16.0 / 38% (16.25 / 38%), fam_stream 18.13 / 63% (18.19 / 63%): within noise. A run recorded on the snapshot
replays (14 hashes). Questions: does the BORER now take room away (the mark ahead of the ship, the burning zone), and
is it fair to read; 44-ach4's carry over.

## Levels open for every ship again (2026-11-23, the person after s24: "isn't the next level open? I cleared it")

It was, for the ship that cleared it: s24's runs started with GILT's level 1 open (s23's clear) and COMET's opened by
s24's; every other ship had level 0 only, and with no level past 0 a ship goes straight to the run, so no level step
showed. **The person: switch.** `save.js` `levelOf`: one above the highest level cleared with any ship (and the v1
floor); the end screen says "LEVEL n IS OPEN: ...". The start condition still carries a level per ship (all equal
now). `tests/save.cjs` adjusted (a clear with VECTOR opens ANVIL's level too). Page and save only; rules unchanged.
Hand-over `46-levels`.

## Session s25 (46-levels, 2026-11-23): TRAWLER cleared level 1; "no problems in play"

One run (`tmp/playtests/swath/s25/`), replayed on 46-levels (1,334 hashes): TRAWLER at level 1 (opened for every
ship by s23's and s24's clears), cleared in 22 minutes, score 9,150,371,130. 20 ships open at the start; opened in the
run: BURSAR (wave 15), SEINE (17), CLAYMORE (17: 1,000 kills within a second, the rarest on the policies at 0.3%). The
BORER after its change: 17 came up, 1 hit (the ship a median 171 from where one came up, nearest tenth 107: the
person kept clear of the zones). The person: no problems in play. Levels for every ship, the notice in the shop and
the BORER accepted as played; difficulty still uncalibrated (one run at level 1).

## D4: pairs of stackable items (2026-11-23, after s25; policies only, rules unchanged)

**Screen on the current rules** (`tests/screen.cjs 960`, `evidence/d4/screen.txt`; the last was m7's, before session
20's tightening): mean wave 11.9, clears 9%, residual sd 3.72. No item past two errors in either call except QUICK
HANDS missed if banned (+0.75 ±0.32), TINDER and MAGNET worse when preferred (-0.79, -0.75). Single effects lie within
±0.8 waves; the largest preferred gains among stackables are HOT SHOT +0.44, RICOCHET +0.42, REACTOR +0.40, RIFLING
+0.32 (all inside two errors).

**Pairs.** 26 items stack (`max` 2 or more). Pairs taken: those sharing a stat (fire rate OVER/TRACER/AUTOLOADER,
NEST with DEPOT; damage CALIBER/HOT/HEAVY/CHOKE; hits per bullet SPLITTER/RICOCHET/PIERCER; overdrive REACTOR/FRAGMENTS;
reach MAGNET/GRAPNEL; shard life AMBER/RESIN; hull PLATING/MENDER; shards BAIT/LODE, BAIT/KEEL), one that repairs the
other's minus (HEAVY/RIFLING) and the screen's largest stackables together (HOT/RICOCHET, REACTOR/RICOCHET): 20 pairs.
New policies in `tests/adapter.cjs`: `duo_X_Y` (fitHunter wanting both at every chance; `pair_` was taken by the
weapon probes) and `fduo_<family>_X_Y` (the family shopper wanting both).

**Uncommitted** (`duo_`, 24 seeds, `evidence/d4/pairs24.txt`), clears of 24 against the ship's best family shopper:
VECTOR 3 to 8 (fam_stream 14, fitHunter 5); CINDER 5 to 9 (fam_blast 8, fitHunter 6; AMBER+RESIN 9, +4 points); NEEDLE
2 to 7 (fam_hoard 19, fitHunter 5). No pair lifts the plain shopper to a committed family.

**Inside the committed build** (`fduo_`, 24 seeds, `evidence/d4/fpairs24.txt`), the family's own pairs: VECTOR
fam_stream 14/24, pairs 11 to 15 (OVER+AUTOLOADER 15); CINDER fam_blast 8/24, pairs 8 to 9; NEEDLE fam_hoard 19/24,
pairs 17 to 20 (REACTOR+RICOCHET 20, +4 points). The widest is +1 clear of 24: **D4 met** (bar: +15 points), no 96-seed
confirmation needed, no bound added. Not covered: items that feed themselves without stacking (bounded one at a time
before), triples, ships other than these three, the human-limited policy.

## The families table on the current rules (2026-11-23 and 24, after s25; findings only, no rule changed)

**Run.** 840 jobs (42 ships x 5 family shoppers x 48 seeds, chunks of 12; `evidence/families-s20/jobs.txt` reused) by
`tests/jobs.cjs` 8 at a time into `evidence/families-s24/`; none failed. The machine slept for about 7 hours in the
middle (the jobs in flight resumed). Rules of 46-levels (parity f1b94241): session 20's lifts and tightening, BENCHMARK,
the BORER's lead and burning zone. Joined by `families-merge.cjs` (`families-s24.json`, `.txt`, copied to
`reports/families.txt`), `families-best.cjs` (`families-s24-best.txt`), `compare-cells.cjs` against session 20's table
(`families-s24-compare.txt`), per family `families-s24-summary.txt`.

**Per family** (mean wave over the 42 ships; top two on how many; last on how many; on their own ships; clears of
2,016), session 20's table -> now:
- HOARD 14.2 -> 14.1; top two 36 -> 29; last 1 -> 0; own 17.5 -> 16.9; clears 803 -> 758.
- STREAM 13.3 -> 13.3; 22 -> 22; 5 -> 8; own 15.1 -> 15.4; 415 -> 408.
- EDGE 12.8 -> 12.8; 16 -> 16; 2 -> 5; own 13.6 -> 13.5; 213 -> 190.
- BLAST 11.7 -> 12.0; 6 -> 9; 16 -> 17; own 13.2 -> 13.7; 134 -> 123.
- FIELD 11.6 -> 12.2; 4 -> 8; 18 -> 12; own 12.2 -> 13.3; 116 -> 122.
The lifts and the tightening read across every cell as they did on the own-family cells in session 20: FIELD up on
every FIELD ship (DROVER +1.58 ±0.34, MASON +1.73, GLACIER +1.56), HOARD down on the four tightened ships. **FIELD is
still the weakest family on the shoppers** (last on 12 ships, 122 clears of 2,016: 6%), now level with BLAST by mean
wave; on its own nine ships it clears 0 to 4 of 48 except where HOARD-like traits carry it (TRAWLER 15).

**Best family per ship** (`families-s24-best.txt`): the lead over the second holds (2 SE) on 10 ships: HOARD 7
(DREDGE, MAGPIE, LEDGER, MOTH, CUTPURSE, TETHER, BURSAR), STREAM 2 (VECTOR, HALO), EDGE 1 (WHIP); 32 ties (13 held in
session 20; NEEDLE, GILT and KILN now ties). Best is not the ship's own family where the lead holds: DREDGE (BLAST ->
HOARD), TETHER (FIELD -> HOARD), HALO (BLAST -> STREAM), as before (GLACIER is now a tie with FIELD). Best family by
wave, ties included: HOARD 18 ships, STREAM 11, EDGE 6, FIELD 4 (WARDEN, TRAWLER, DROVER, MASON), BLAST 3 (CINDER,
KILN, PETARD): every family best on three or more.

**The questions the backlog asked:**
- **VECTOR's STREAM cell (C9):** 18.5 ±0.6, 31 of 48 clears (65%), unchanged from 30; lead over HOARD 4.6 ±1.1. Still
  the safest cell of a starting ship; C9 stays open (the person has called the balance fine).
- **SURVEYOR:** no longer 0 clears: HOARD 11.2 (7 clears), STREAM 11.0 (5; was 0), FIELD 11.0 (0). Up +1.3 to +1.6 on
  HOARD and STREAM (BENCHMARK's lift and the BORER, not separated). Second weakest by mean wave; its own FIELD still
  clears nothing. **PLINTH** 9.0 (3 clears), still the weakest (the shoppers' blind spot, A7).
- **HOARD ships' clears** (fam_hoard, of 48): LEDGER 38, GILT 37, SEINE 37 (its STREAM 34, best by wave), MOTH 36,
  BURSAR 36, CUTPURSE 35, NEEDLE 34, DREDGE 34, MAGPIE 28, TRAWLER 21. The four tightened in session 20 sit in the band
  of the strong ships, as measured then.
- **New, not seen in session 20's own-family cells:** LEDGER lost its second build. Its FIELD cell 18.7 -> 15.2
  (-3.52 ±0.74, clears 36 -> 17), STREAM -1.90, EDGE -1.56: FREELANCE's three-quarter pay and its cap of 4 turrets
  bit FIELD hardest, since FIELD is what fields turrets. LEDGER was one of the five ships whose best family was FIELD
  at milestone 6; it is now HOARD by 3.1 waves (held). MOTH's STREAM cell -2.17 (SCAVENGER cut, as expected: the
  trait feeds every build).
- Weakest by best family: PLINTH 9.0, SURVEYOR 11.2, FENCER 12.1, TRAWLER 12.1 (but 15 clears: few runs between),
  EDDY 12.2, WHIP 12.4, HALO 12.4.

These are the strong family shoppers, not people; s17 and s19 showed the stand-still ships play better in a person's
hands. Nothing changed: standing changes are the person's decision (BACKLOG, start-here 4).

**The person's answers (2026-11-24).** LEDGER: restore its FIELD build (keep the HOARD tightening). FIELD as a family:
wait for play (the shoppers do not stand still and underrate it; s19's person found it worth building); the next
hand-over asks for a run on a FIELD ship. C9: keep VECTOR as it is (the first ship stays the easy one); closed.

## LEDGER's FIELD build restored: FREELANCE pays for up to eight turrets (2026-11-24, working copy; a rules change)

Three arms against the table (LEDGER, fam_field, fam_hoard, fam_stream, 48 seeds paired; `PATCH` over the build;
`evidence/ledger-s26/{m6,m8,p1}`, `tests/compare-cells.cjs` against `families-s24`):
- `FREELANCE_MAX` 6: FIELD 15.2 -> 16.8 (+1.63 ±0.45, clears 17 -> 21); HOARD +0.21 (38 -> 39); STREAM +0.15.
- **`FREELANCE_MAX` 8: FIELD 15.2 -> 17.8 (+2.58 ±0.61, clears 17 -> 29); HOARD +0.21 (38 -> 39); STREAM +0.10.**
- `FREELANCE_PAY` 1 (cap 4): FIELD +1.40, HOARD +1.10 (38 -> 44), STREAM +1.75: undoes session 20's tightening
  everywhere; not taken.
**Adopted: eight.** The cap is what bit FIELD (a garrison stands up to 10 turrets; HOARD builds stand few, so the cap
never reached them, as in session 20 where 6 -> 4 changed nothing on HOARD). FIELD is again LEDGER's second build,
1.5 waves behind HOARD, at 29 clears inside the band of the strong ships; HOARD unmoved. Still bounded (eight of
GARRISON's ten). Trait text "EIGHT AT MOST"; README's two rows. Rules 796 checks (the cap test reads the constant),
parity f1b94241 unchanged (VECTOR), mix ok, `npm test` ok. The ladder is not affected (no ladder policy flies LEDGER).

## A9 and B1 read from the person's cleared runs (2026-11-24; no rule changed)

`tests/shop-purse-probe.cjs` (per shop: purse in and out, cards, DEEPEN parts within and past the bounds, cheapest
offer) over the three cleared runs since the meta layer (`evidence/a9b1/`): s23 GILT (41-ach, on to wave 25), s24
COMET (43-ach3), s25 TRAWLER (46-levels, level 1).
- **A9 (the family keeps mattering): met in play on two of three.** Late shops (wave 10 on), DEEPEN against cards:
  TRAWLER 10 DEEPENs to 19 cards (34%), COMET 8 to 18 (31%), GILT 5 to 15 (25%). DEEPEN is bought in shops that also
  buy cards (TRAWLER waves 7 to 17, COMET 12 to 17), not only as the last shop's leftover as in s6; past the bounds
  (M2) 4, 4 and 6 parts.
- **B1 (purse under two purchases' price at wave start): not met, by far.** Cheapest offer late 130 to 210; purse
  entering the shop from wave 12: GILT 2,400 to 18,200, COMET 4,100 to 22,700, TRAWLER 17,600 to 93,150. Cards bought
  late: 0 to 3 a shop (slots full). Past the bounds DEEPEN doubles from 400 (the eighth past part about 51,200);
  TRAWLER stopped at six with 51,374 and then 93,150 on hand. Left at the end: GILT 4,122, COMET 23,154, TRAWLER
  101,294 coins, worth 1,000 points each (M3): TRAWLER's 101 M of a 9,150 M score (1%).
- Reading: income grows wave on wave (TRAWLER x1.3 to x1.6 a wave, a HOARD ship), prices by the wave's step; late
  coins buy nothing that matters and are worth little as points. Whether that is a problem is the person's call
  (asked with options; the person's verdict on s25 was "no problems in play").

**The person's answers (2026-11-24, second round).** B1: make kept coins a real score choice. E2: nothing cut; the
turret items are judged with FIELD, on play.

## B1: a coin kept to the end is worth 10,000 points (2026-11-24, working copy; a scoring change, no wave changes)

`C.COIN_PTS` 1,000 -> 10,000. Why a flat value and not coins x the multiplier: on the three cleared runs a flat 10,000
makes the purse at the end 6% (GILT), 28% (COMET) and 11% (TRAWLER) of the final score; coins x floor(multiplier)
would give 1%, 6% and 30%, paying the HOARD ships twice (their multiplier and their income both come from gathering).
At 10,000 a late part past the limit (25,600 coins for the seventh) costs about 256 M points kept, against TRAWLER's
late waves scoring in the billions and GILT's in the tens of millions: the choice comes out differently by ship and
build. Early coins (hundreds) are worth a few million, nothing against dying, so starving the shop is no strategy.
Shown where the choice is made: under NEXT WAVE in the shop, "COINS KEPT: n PTS" (M past 10 M; it first went in the
shop's header, where it collided with the next wave's modifier notice: moved, frames checked on `shop` and
`endlessShop`); the end screen's line already reads the constant. Going on past the boss still takes the coins back
out of the score (C7). Rules 796, parity f1b94241 unchanged (no run end in its 20,000 ticks), `npm test` ok. The
policies spend as before (they do not weigh points), so the ladder's waves are unchanged; its scores rise by the
leftover. README updated. Not measured: whether a person keeps coins on purpose; the next hand-over asks.

## GLASS CORE grows while the ship is not hit (2026-11-24, working copy; the person's question and choice)

The person: does GLASS CORE have a return to match its risk? It did not: +50% damage (about two CALIBERs) for twice
the hull on every hit, all run, with hits dearer still past the boss; in s13 the person carried it from wave 3, was
hit 4 times in 14 waves and lost 7 hull in wave 15 to traps. Nothing grew while they flew well. Options put: grow
without hits, double kill points, a core that shatters instead of costing hull, a flat +100%. **Chosen: grow
without hits.**

**Rule.** Each wave ended without a hit adds `C.GLASS_STEP` (+25%) to the +50%, `C.GLASS_MAX` (4) steps at most
(x2.5 damage); a hit costs 2 hull and every step (`st.glassN`, `st.glassClean` set at a wave's start only when the
core is owned, so runs without it hash as before). Card: "+50% DAMAGE; +25% MORE FOR EACH WAVE WITHOUT A HIT (UP TO
+150%)" / "EVERY HIT COSTS 2 HULL AND ALL THE GROWTH". Shown: GLASS and four steps under the hull with the damage it
gives (the newest step gold for a second after the bell); a hit that takes steps shatters in EDGE sparks and a ring
sized by the steps lost. One event (`glass`, silent: its rise comes with the bell, its loss with the hit's sound).
Bound and rules test (5 checks: a step, the cap, the hit, the wave of the hit, no state without it); rules 801,
parity f1b94241 unchanged, events 55, `npm test` and mix ok; HUD frame checked (`famEdge` scene now shows two steps).

**Probe** (RAZOR, the EDGE shopper allowed to value it, 8 seeds; `$TMPDIR` probe): the strong policy bought it in 3
runs (waves 4, 8, 11), reached 4 steps once (then lost them), 1 to 2 otherwise; the human-limited bought it in 4 and
reached 1 step once. They are hit 2 to 6 times a wave, so the core rarely grows for them: it is an item for a player
who is hit rarely (s13's person: 4 hits in 14 waves). The policies do not buy it by default (`glass: false`), so the
balance figures are untouched; its worth is judged in play (the next hand-over asks).

## Hand-over 47-glass (2026-11-24)

`BUILD = 'glass'`; `tmp/snapshots/swath/47-glass/index.html?review=1` (key N): 46-levels plus D4's probes (no rule),
LEDGER's FREELANCE for up to eight turrets, a coin kept worth 10,000 points (shown under NEXT WAVE), GLASS CORE growing
while the ship is not hit. Rules 801, parity f1b94241, mix ok, `npm test` ok, check-done nothing missing. Tier: 3 for
LEDGER (ladder); GLASS CORE is a reworked item (tier 4), but the policies never buy it by default, so `ablate.cjs` and
the screen could not change the build and were not run. Ladder rerun as 19 jobs (`evidence/ladder-s26/`, joined into
`reports/ladder.json`; `evidence/ladder-s26.txt`) against 45-borer's: every policy's waves and clears identical
(human20 11.13 / 19%, humfam_stream 11.5 / 19%, fitHunter 15.69 / 31%, strong10 16.0 / 38%, fam_stream 18.13 / 63%,
fam_field 10.81 / 0%); scores up by the coins kept (fam_field 6.59 M -> 8.84 M). **Questions (the person asked to
play a FIELD ship):** does FIELD as MAIN feel worth building against the shoppers' 6% clears (WARDEN, ANVIL among the
first six; MASON, DROVER, GLACIER if open); E2's turret items (TENDER, SALVAGE, GROUNDWORK, SNARE, NEST, DEPOT) as
bought in play; is keeping coins a choice the person makes on purpose; GLASS CORE's steps (if an EDGE part fits).

## Session s26 (47-glass, 2026-11-24): WARDEN, level 2, lost in wave 8

One run (`tmp/playtests/swath/s26/`), replayed on 47-glass (473 hashes): WARDEN at level 2, 7:53, lost in wave 8 to a
chaser, 24 hits (8 of them in wave 8, all chasers), score 2,655,995. FIELD MAIN from wave 1 and held; 4 FIELD parts by
wave 2, 5 at the end (GARRISON on, CROSSLINK at 4 not past it; SOWER never reached); POST, VORTEX and BRAMBLE to tier
3; CRATER, FRAGMENTS, PERIMETER, SPUR. Turrets standing: 2, 5, 6, 7, 8, 8, 8, then 4 in wave 8. **The ship stood still
1 to 3% of each wave** (s17's PLINTH person 49%). Damage in the run: POST 7,000, BRAMBLE 4,564, VORTEX 3,484, CRATER
1,368, CROSSLINK 1,175 (all of it about 17,600). Shards taken 53% (27% in wave 8). Shops: purse out 35 to 217; no
DEEPEN. Probes: `session-probe`, `shop-purse-probe`, a stillness and turret probe (`$TMPDIR`).
The person: the COINS KEPT line in the shop is not needed (removed; the end screen's line stays). Asked: what can be
done for the FIELD ships?
**Reading.** The turrets stay where they were laid while the person keeps moving, and the chasers follow the ship:
the garrison fires at what passes it, not at what is after the ship. A FIELD ship that is not stood still gets
little from its own family, the same way the shoppers (which never stand) rank FIELD last.

## GARRISON's patrol: turrets near the ship fire twice as fast (2026-11-24, working copy; the person's choice after s26)

Options put to the person after s26 (the turrets stay where they were laid, a moving ship leads the chasers away
from them): turrets near the ship stronger (patrol), turrets as decoys that draw fodder, turrets that follow the
ship, numbers only. **Chosen: patrol.** With FIELD MAIN (GARRISON on) a turret within `C.PATROL_R` (180) of the ship
fires `C.PATROL_X` (2) as fast; RELAY (an item: 1.6 near, 0.7 far) now stacks on it as the sharper version. Shown: a
ring round each turret in reach (both renderers; `famField` frame checked); GARRISON's line says "TURRETS NEAR YOU
FIRE TWICE AS FAST". Rules test (802 checks: near against far with FIELD MAIN, no difference without), parity
f1b94241 unchanged, `npm test`, mix ok.

**Measured** (fam_field on the nine FIELD ships and LEDGER, 48 seeds paired with `families-s24`;
`evidence/patrol/`, `patrol-compare.txt`): BASTION +1.60 ±0.62 (clears 2 -> 12), GLACIER +1.63 ±0.63 (4 -> 9),
SURVEYOR +0.88 ±0.27, WARDEN +0.58 ±0.40, TETHER +0.54 ±0.27, BRAZIER +0.52, DROVER +0.06, MASON -0.35, ANVIL -0.56
(the last three inside noise); mean +0.54 waves on the nine. LEDGER +3.17 (17 -> 35 clears) includes FREELANCE's
eight (+2.58 alone), so about +0.6 from the patrol. The shoppers never steer through their own turrets (their
movement does not know the rule), so this is the rule's floor; a person who leads chasers round a ring of turrets
should get more. Not measured: a movement policy that routes through the garrison.

## Hand-over 48-patrol (2026-11-24)

`BUILD = 'patrol'`; `tmp/snapshots/swath/48-patrol/index.html?review=1` (key N): 47-glass plus GARRISON's patrol and
the COINS KEPT line removed. Rules 802, parity f1b94241, mix ok, `npm test` ok, check-done nothing missing. Ladder
rerun as 19 jobs (`evidence/ladder-patrol/`, joined into `reports/ladder.json`; `evidence/ladder-patrol.txt`)
against 47-glass's: fam_field 10.81 / 0% -> 12.44 / 13%; fitHunter 15.69 / 31% -> 15.19 / 31%; every other policy
equal. Questions: a FIELD ship again (WARDEN or ANVIL; LEDGER if open): do the ringed turrets read, does leading
chasers through the garrison pay, does it change how the person moves; s26's other questions carry (E2's turret
items, coins kept, GLASS CORE).

## Session s27 (48-patrol, 2026-11-24): ANVIL, level 2, lost in wave 16; "the balance seems right now"

One run (`tmp/playtests/swath/s27/`), replayed on 48-patrol (1,041 hashes): ANVIL at level 2, 17:20, lost in wave 16
to a charger, 19 hits, score 99,803,695. FIELD MAIN from wave 2 and held, all three effects from wave 5 (11 FIELD parts
at the end), up to 16 turrets standing; RELAY bought in wave 6 (on top of the patrol), NEST, DEPOT, SNARE, GLASS CORE
late (wave 14). Still 1 to 5% of each wave, as in s26: the person kept moving. **Damage: POST 170,436 (44% of all),
CAIRN 62,759, PULSE 40,263, SPILL 29,534, CROSSLINK 23,237, MINE 19,927**; in s26 on WARDEN without the patrol POST was
7,000 of 17,600. Overdrive 63 to 100% from wave 10; kills a second 3 to 50. Shards 53%. Against s26 (WARDEN, level 2,
wave 8) on the same family: eight waves further, with the turrets as the main weapon.
**The person: "the balance seems right with this."** The patrol is kept. FIELD's standing for a moving player is taken
as settled on this run and the person's word (one run, ANVIL; difficulty still uncalibrated: no fitted rung).

## The start-up card removed (2026-11-24, working copy; flow and drawing only)

The person asked whether the start-up card and the title (START, OPTIONS, RECORDS) need to be two screens; the card
existed only to take the press the browser needs before it plays sound (K5). On their word it is gone: the page opens
on the title, and the first key, click or touch starts the sound and acts as it would there (Enter starts a run, an
arrow moves the cursor). Until then the title shows the crossed speaker it already showed after a pad's press (with
"A KEY OR A CLICK STARTS THE SOUND" on a pad). What is lost: the title's music from the first frame (it starts on the
first press), and an attract run before any press plays without music. Removed: the `boot` mode, `booted`, `bootUi`,
the `?boot=1` switch and the `boot` scene. `tests/flow.cjs` now checks the page opens on the title and the first press
opens OPTIONS from it; the live part checks the first Enter starts a run with its wipe. Rules untouched (no file of the
rules or the bots changed), so seeded results are unchanged. Not in the backlog, at the person's word.

## The title's logo cut by the ship (2026-11-24, working copy; drawing only)

The person asked for ideas to make the title and logo richer and chose two of five: the logo drawn in the game's own
lines, and the logo made by the core rule. Each time the title is reached (after the wipe, so again after an attract
run, not on coming back from OPTIONS or RECORDS), chasers stand in the lines of S W A T H, VECTOR crosses under them
from left to right and its fire takes each as it comes level, a burst ring and a gold shard (fading over its last
second, gone at 3.5 s as on the field) in its place, and the letters appear behind the cut: a wide faint swath under a
6 px glowing line in the ship's colour, the last 90 px just cut drawn white. About 3.5 s; the menu answers throughout.
The 84 px text logo and the nine drifting gems are gone. Two UI ops in `render.js` (`segs`, `pline`: glowing strokes;
the WebGL view draws its UI through the same 2D overlay). No sound for the pass (the title music plays). Checked in
frames at 20 to 400 ticks on both renderers; `npm test` ok (rules 802, the browser runs' summary lines unchanged).
Not chosen: the run playing behind the menu, the lattice pulsing to the music, the opened ships under the logo.

## Difficulty: the person placed among the policies, and the levels on the current rules (2026-11-24, policies only)

Asked by the person as the minimum before finishing ("balance is about right"): (1) state where they sit, (2) check
each level can be cleared by the policies that bracket them. A scratch runner (`evidence/calib-s27/`: `cell.cjs`,
`run.cjs`, `sum.cjs`, `out.jsonl`, `summary.txt`; nothing added to `tests/adapter.cjs`) flew seven ships (the ones the
person played in s21 to s27) at levels 0 to 5 with four policies, 24 seeds each, on the working copy (rules as
48-patrol): humanHunter and humfam_<f> (human-limited), fitHunter and fam_<f> (full-knowledge), f the family the
person built (GILT STREAM; HARROW, COMET EDGE; TRAWLER HOARD; TETHER, WARDEN, ANVIL FIELD). 54 minutes.

**The person** (share of each policy's seeds the person's wave reached or passed):

| run | ship, level | person | humanHunter | humfam | fitHunter | fam |
|---|---|---|---|---|---|---|
| s21 | TETHER 3 | wave 12 | 100% | 96% | 92% | 92% |
| s22 | HARROW 0 | wave 15 | 96% | 83% | 92% | 96% |
| s23 | GILT 0 | clear | 100% (4/24 clear) | 100% (7) | 100% (7) | 100% (11) |
| s24 | COMET 0 | clear | 100% (2) | 100% (2) | 100% (1) | 100% (1) |
| s25 | TRAWLER 1 | clear | 100% (8) | 100% (11) | 100% (6) | 100% (6) |
| s26 | WARDEN 2 | wave 8 | 54% | 17% | 17% | 0% |
| s27 | ANVIL 2 | wave 16 | 92% | 96% | 83% | 96% |

The person is above every policy in six runs of seven, the full-knowledge family shopper included: the ladder does
not bracket them from above. Policy figures are lower bounds for the person. No rung fitted (C1 stays "not done").

**Clears by level**, the seven ships pooled (168 runs a cell; mean wave in brackets):

| policy | L0 | L1 | L2 | L3 | L4 | L5 |
|---|---|---|---|---|---|---|
| humanHunter | 22 (12.8) | 16 (11.5) | 16 (11.1) | 7 (9.2) | 5 (9.3) | 2 (7.4) |
| humfam | 31 (14.3) | 21 (13.2) | 18 (12.8) | 11 (11.1) | 8 (10.1) | 3 (8.4) |
| fitHunter | 27 (13.3) | 12 (11.9) | 17 (11.5) | 8 (10.5) | 3 (9.2) | 1 (8.5) |
| fam | 27 (13.8) | 17 (12.9) | 11 (11.7) | 12 (11.2) | 11 (10.8) | 6 (9.5) |

The climb holds by mean wave on every policy (single steps within noise in places: L1 and L2 on fitHunter, L2 and
L3 on fam). Level 5: clears only on GILT (1 to 6 of 24) and TRAWLER (1 of 24, humfam); 0 on TETHER, HARROW, COMET,
WARDEN, ANVIL with every policy. **TRAWLER at levels 3 to 5 ends in wave 3** for most seeds (L5 mean wave 3.0 to 4.0;
L0 12.4 to 17.7): a gate at wave 3 (chasers: 65 hits in wave 3 over 8 seeds for humfam_hoard) that the levels'
toughness tips over; VECTOR with the same HOARD shopper at L5 ends in wave 3 too, so it is the HOARD opening (no
damage bought early) more than the ship. WARDEN never clears at any level with any policy (A7 knew it weak).
**The person (2026-11-24): level 5 stays as it is**, a long goal few runs clear (as M4 set it); the policies' zero
clears there are a lower bound for a player above them. No rule changed.

## Japanese (2026-11-24, working copy; drawing only)

Asked by the person: a language switch with Japanese, chosen in OPTIONS, defaulting to Japanese when the browser is
set to Japanese and to English otherwise; translated: the explanations of ships, items and the controls; ship, item
and menu names stay English. `lang.js` (362 entries: every ship's build and card line, weapon text and what it grows
with, item plus and minus, trait, family effect and the sizes the rules put in words, wave modifier, level, unlock,
and the hints, notes and prompt words of the screens) and `tests/lang.cjs`. Choices made without asking: family and
effect names (STREAM, VOLATILE ...), wave modifier names and enemy names count as names and stay English; menu rows
(including CHANGE KEYS AND BUTTONS's rows), screen titles, the HUD, the shop's buttons (REPAIR, REROLL, DEEPEN, KEEP)
and the result screen's figures stay English, and so does the title's line under the logo (20 WAVES / MOVE ONLY /
...: the person, 2026-11-24), and the bell's BOUNTY ... ON THE FIELD: GO AND GET IT (the person, 2026-11-24); the CONTROLS table's action names, the prompt words beside keys and the
confirm dialogs' notes are translated. OPTIONS gains LANGUAGE between SAVE and BACK (the keys to CONTROLS and SAVE
stay), its rows 46 px apart instead of 50 (`tests/touch.cjs` taps MUSIC at the new place). `opt.lang` is written only
when LANGUAGE is pressed; `?lang=ja|en` overrides for tests. Japanese wraps by drawn width (a Japanese character is
1.6 Azeret letters), with closing marks kept off a line's start; item cards' first Japanese line is three letters
shorter (it ran under the icon's badge), the ship panel's three. The face: Azeret Mono is cut to ASCII, so Japanese
falls through `render.js` `FONT` to the system's gothic (BIZ UDGothic, Yu Gothic, Meiryo, Hiragino, Noto Sans CJK);
none is shipped. Checked: `npm test` ok (rules 802; the browser runs' summary lines unchanged); every weapon and item
card in Japanese drawn with no line past its card and no two lines overlapping (a scratch check); a seeded run's
hash identical in both languages; frames in `evidence/lang/`. Not checked: the Japanese face on Windows or macOS
(here it is Droid Sans Fallback), a phone's narrow fallback fonts, and the review kit in Japanese.

Then, on the person's word (2026-11-24): "tough kinds" is タフな敵 (every kind but the CHASER, as the rules count it,
not an elite); CAIRN kept as its name where it had been written ケルン; and the Japanese set as far as it goes in
noun endings (体言止め: 移動のみで操作: 武器は自動発射; シャードの持続 -15% for SHARDS FADE 15% SOONER), 228 entries
rewritten; what still ends in a verb is the action name 戻る. Every card still fits (the scratch check), `tests/lang.cjs` ok.

## The boss's fall before the clear screen (2026-11-24, working copy; drawing and sound only)

The person (2026-11-24): the clear screen comes up the moment the wave-20 boss dies; should its destruction play out
first? And the sound at the change does not fit the music. Causes found: the rules end the run on the killing tick
(`core.js`, `over`, phase `clear`), `main.js` switched to the end screen on the same tick, and its veil reached 92% in
half a second, so the boss's burst, ring and shake were drawn under it. That broke K5's own rule, under which a screen
is replaced in one frame only where the cut is the point (the hit, the bell). The boss is not in `TOUGH`, so its death
played the fodder `kill` drum. The jingle was a bare square C-major arpeggio, off the beat, against a 146-bpm A-minor
boss piece built on the flat second, and the music was cut in 15 ms.

Built (`main.js`, `audio.js`; the rules untouched, no rules step and no replay input during it): an **outro** of 132
frames between the final blow and the end screen. Frame 0: `bossbreak` (a crack and the hull groaning, must-be-heard,
deep duck), a white flash, shake; the music cut (music state `outro`). Frames 0 to 54: the boss drawn shaking harder,
flashing white faster and swelling; five `bossblast`s across its hull (bursts and small rings, alternating boss red and
white). Frame 54: the fall (`bossdown`: a long noise and a sub drop), the old burst, outline fragments, a 420 ring and a
white one, shake 24, rumble; the ring then takes every enemy left on the field as it passes (a burst each, at most 24 a
frame). Frame 96: the jingle, rewritten: the boss's own lead (A, B flat, C, D) over B-flat stabs at the boss's 146 bpm,
in the music's filtered saws and kick, resolving to an A-major chord on the ninth sixteenth, which lands as RUN
COMPLETE comes up (end screen at 132, the text from 16 frames later). The end's bed comes in 2.2 s after the end screen
(was 1.6) so it does not tread on the chord. The fallen boss, what the ring took and the boss bar stay hidden on the end
screen; going on past the boss clears that. SHIP LOST is unchanged (its cut is the point).

Checked: `tests/events.cjs` (the clear row now `bossbreak`, a state row `outro` for `bossblast`, `bossdown`, `clear`);
`tests/mix.cjs` gains the boss fall at the output: peak -3.2 dBFS, no sample at full scale; boss music -17.3 dB, the
blow -15.7, the fall -13.6 (the loudest moment: the strongest outcome), the jingle -17.9; frames of the outro
(`__test.scenes.bossFall(n)`) at 0, 20, 56, 62, 72 and 131 looked at; `tests/browser.cjs` and `tests/flow.cjs` (the
`cleared` scene now plays the outro through). Not checked: by ear (the person), the outro's length in play, a mini
boss dying on the same tick as the boss.

## The effects in the music's key (2026-11-24, working copy; sound only)

The person asked which other effects or jingles do not fit the music. Every pitched effect was set against the key
it plays over (waves 1 to 6 and the boss in A minor, 7 to 13 in C minor, 14 to 19 in D minor; the shop, ships and
title on Am7 and Gm7 a bar each). Found and changed:

- **Written in A, played in every act**: `wave` (E, A, E: over C minor on the first bar of waves 7 to 13), `od` (A,
  A, E), `mend` (E, B). Now transposed by the act's key, as the shards already were: `wave` by the act it opens (the
  page passes the wave and whether it is the boss's, since the music's key changes a frame later), the others by the
  key playing.
- **The shop's `buy` and `sell`**: E flat and B flat, a tritone and a flat second over Am7. Now D and A, which sit on
  both of the shop's chords.
- **Out of tune**: `lockon` 35 to 37 cents sharp of D and G (now D and G, in the act's key; its shape and length kept,
  as accepted by ear in s19), `reroll`'s high note a quarter-tone between B flat and B (now E and A), CAIRN's firing
  voice 35 cents sharp of G (now G).
- **The lost jingle `over`**: five saw glides at no pitch or tempo of the music's. Now the clear's mirror: the lead
  falls A, G, E, C to B flat at the tempo of the wave the ship died in, in saws, onto an A-minor chord whose filter
  closes, low, in the A of the lost screen's bed. Its length 1.2 s to 2.2 s.

Left: `merge` (an augmented C, E, G sharp, 10 cents flat: its climb reads as growth), `land` and TOLL's voice (G sharp
and C sharp in short metallic clicks), and quantising `od`, `mend` and `unlock` to the music's sixteenths (up to 0.1 s
late for a must-be-heard sound). `bell` and `sweep` play while the music is cut; `nav`, `pick`, `repair`, `unlock`,
`guard` already sit in every key they meet.

Checked: `tests/mix.cjs` gains the run lost at the output (peak -3.4 dBFS, none at full scale; wave music -17.1 dB, the
falling lead -21.9, the chord -14.9, the bed -25.3); every scene and state level as before; `tests/events.cjs`. Not
checked: by ear (the person).

## Hand-over 49-outro (2026-11-24)

On the person's word. Tier 1 (sound and drawing only): `npm test` ok, parity f1b94241 (unchanged), `tests/mix.cjs` ok.
`BUILD` = `outro`; snapshot `tmp/snapshots/swath/49-outro`, review kit at the replay level. Questions for the play:
the boss's fall (its length, whether the field emptying by the ring reads), the clear jingle landing on RUN COMPLETE,
the lost jingle, and whether `wave`, `od`, `mend`, `lockon`, `buy`, `sell`, `reroll` now sit in the music. Difficulty
uncalibrated (no rule changed since 48-patrol).

## The backlog cut down; New items Z1 to Z4 (2026-11-24, working copy; rules change)

**The backlog.** The person: the backlog had grown so long that new items were buried. `BACKLOG.md` (812 lines) now
holds only the final adjustment (play-zip intake, C1, H3, H2, H4, `check-done --stage finished`) and a "New items"
table; everything else moved unchanged to `BACKLOG_PENDING.md`, back only on the person's word. References to
sections E and I and to the old start-here point there now.

**Four points raised by the person, built in order** (each with a switch back to the old rule for comparison:
`st.off.oldGuard`, `oldSpines`, `oldLoom`; adapter variants of the same names):

- **Z1, GUARD's touch leaves a short invulnerability.** Asked: does GUARD work, does it give invulnerable time? It
  worked as written, with none: the guard set only its cooldown, so a second chaser on the same tick or just after
  landed. Now the guard's fire sets `p.inv = C.GUARD_INV` (15 ticks; a hit's is 70), shown by the hit's own blink.
  Rules test: two chasers on the same tick take no hull (the old rule took one); one after GUARD_INV ticks lands.
  `fam_edge`, 24 seeds, new - old by seed: RAZOR +0.46 ±0.64 waves, PEDLAR -0.63 ±0.51, ANVIL +1.04 ±0.72, WISP
  +0.21 ±0.49 (clears 4/4, 8/10, 3/3, 1/2): no change beyond the noise; the guard fires more (ANVIL 38 against 20
  a run) as runs last longer. `evidence/newitems/z1-24.txt`.
- **Z2, GOLD RUSH's text.** The person: "every kill drops a shard" is true of every kill already, except the swarm's.
  The tough kinds and the boss always drop; GOLD RUSH lifts only the swarm's chance (1 - 0.035 a wave, at least 30%:
  about 55% at wave 14) to 100%. Now "THE SWARM ALWAYS DROPS A SHARD; SHARDS FADE 2X AS FAST" /
  "群れが必ずシャードを落とす。シャードの持続は半分" ("群れ", as the other modifiers say it, rather than the "雑魚" first
  proposed). The wave-14 banner fits in both languages (`evidence/newitems/frames/z2-*.png`). Text only.
- **Z3, the URCHIN's spines lie on the floor.** The person: the URCHIN barely matters (milestone 6: same with and
  without it at 24 seeds; s17: 28 killed at 254 on average, 2 hits). Now a spine flies `UR.stop` 20 ticks (about 84
  units; the old flight of 143 left gaps about 90 wide, which hold nothing) and lies `UR.lie` 180 ticks; a touch hurts
  (cause `urchin`) and takes it; gone at the bell. The movement policy keeps off them (`o.spikes`; `fitBlindSpikes`,
  `famHoardBlindSpikes` are blind). Drawn as an orange T (a needle along its flight, a bar across its foot) on a dark
  band, blinking its last 0.75 s: a shape no shard, dart or trap has. Rules tests: 8 lie about 101 units out; a touch
  hurts and takes one; the rest go after `UR.lie`; the old path unchanged. Frames at waves 16 and 19
  (`evidence/newitems/frames-s2..s4/`): an outside reader (a subagent shown only three frames) named the T marks as
  hazards to avoid in all three, 55 to 65% sure, and saw gaps to pass. **Policies, 24 seeds**: aware - blind on
  waves 16/18/19 hits: VECTOR -0.04 ±0.04, RAZOR 0, CLAYMORE 0 (fitHunter; few runs reach wave 16); LEDGER -0.04
  ±0.22, CUTPURSE -0.21 ±0.24, DREDGE -0.13 ±0.13 (fam_hoard); spike hits 0 for the aware, 2 in 72 runs for the blind.
  New - old: within ±0.5 hits everywhere. **The bar "aware beats blind" is not met**: the policies kill URCHINs from
  afar and seldom go where the spikes lie. Kept for the person's play, as the item's bar says (if it changes nothing
  for a person, the URCHIN is removed). `evidence/newitems/z3-24.txt`, `z3b-24.txt`.
- **Z4, a LOOM's ring never opens its gap into another ring.** The person asked whether two LOOMs could block a gap;
  by the code they could: a ring was held back only while the ship was inside one. Now a LOOM also holds its cast
  while the gap's arc (5 directions across its ±34°, at 0.35 to 1.05 of its radius) meets another ring's disc
  widened by the band and the ship (`gapBlocked`), and tries again next tick. Rules test: a ring placed where the gap
  would fall stops the cast (the old rule cast); moved clear, it casts. **24 seeds**: rings whose gap opened into
  another ring, old rule: LEDGER 5 in 24 runs, VECTOR and CUTPURSE 0; new rule 0 everywhere. LOOM hits per run
  LEDGER 2.46 → 2.58, others the same; waves and clears unchanged. `evidence/newitems/z4-24.txt`.

Probe and frames: `tests/newitems-probe.cjs <z1|z3|z3b|z4> <seeds>` (paired seeds, per-seed errors),
`tests/newitems-frames.cjs`. `npm test` ok (rules 807), parity f1b94241 / 688abe71 (unchanged: neither parity run
reaches an EDGE guard, an URCHIN or a LOOM), `tests/mix.cjs` ok. The ladder: see "Hand-over 50-newitems".

**A finding, older than these changes**: a state saved as JSON mid-run and resumed can diverge, because a LEECH's
target (`tg`) is a reference to a shard and comes back as a copy (seed 2, LEDGER, tick 38905). Replays of played runs
start from the beginning and are not touched; tools that restart from a saved state (the frame tools) are, and check
their hashes (one frame of `newitems-frames` reported the mismatch). G4 (save and resume a run) would need it fixed.

## Hand-over 50-newitems (2026-11-24)

On the person's word. `BUILD = 'newitems'`; `tmp/snapshots/swath/50-newitems/index.html?review=1` (key N): 49-outro
plus Z1 to Z4 and the cut-down backlog. Tier 3 (rules): `npm test` ok, parity f1b94241 / 688abe71, mix ok, check-done
nothing missing. Ladder rerun as 19 jobs, 16 seeds (`evidence/ladder-newitems/`, joined into `reports/ladder.json`;
`evidence/ladder-newitems.txt`) against 48-patrol's: fam_edge 11.25 -> 12.38 waves (clears 0% both: Z1's guard,
as on ANVIL in the probe); strong10 16.00 / 38% -> 16.63 / 44%; hunter 14.44 / 25% -> 15.13 / 31%; humfam_hoard
9.88 / 19% -> 10.38 / 25%; fam_stream 18.13 / 63% -> 17.94 / 56%; fitHunter 15.19 / 31% -> 15.19 / 25%;
randomShop 11.50 / 25% -> 11.00 / 13%; fam_blast and human +0.1 to +0.3; eleven policies equal. At 16 seeds one
clear is 6 points: nothing here beyond what the per-item probes showed. Questions for the play: does GUARD's
quarter-second read and feel fair (an EDGE ship); are the URCHIN's lying spines plainly visible, and does gathering
its shards through their gaps change how the person kills it (waves 16, 18, 19; if not, the URCHIN is removed); do
LOOM rings still read with two LOOMs about (waves 17 to 19); GOLD RUSH's text (wave 14). Difficulty uncalibrated.

## Session s28 (50-newitems, 2026-11-24): WHIP, cleared; "the spines are mostly destroyed"

One run (`tmp/playtests/swath/s28/`), replayed on `tmp/snapshots/swath/50-newitems`: 1,099 hashes match. WHIP (EDGE
bias) at level 0, cleared in 18:19, 41 hits, 7 repairs; weapons BLADES, SCATTER, SIPHON, LEASH; damage by source BLADES
473k, SIPHON 200k, SCATTER 132k, REACTIVE 87k, LEASH 29k. Where the person sits: WHIP is among the weakest ships for the
policies (0 to 1 clears of 12 at milestone 6; best family EDGE 12.3 to 13 waves): this clear is again above every
policy on that ship. No fit.

**Z3, from the replay** (`tests/spine-probe.cjs`): URCHINs killed close (median distance to the ship 36, 88, 58, 55
on waves 16, 18, 19, 20; 26 of 30 within 150). Spines thrown 227, **destroyed in flight 194 (85%)**, lay down 33,
touched 0, every one faded; no spine hit. The person: "現状の棘はかなり破壊されている". The lying spines do not reach a
close-range EDGE build: its guns clear them as they fly. With the policies' result (aware = blind), Z3 changes nothing
for a person either. The person's answer: **Z5**, the URCHIN throws traps (which nothing of the ship's removes) round
where it died, in its own colour (backlog Z5).

Z1: the guard fired 15 times (waves 4 to 20); not commented on. Z4: LOOM casts 25, LOOM hits 8 (waves 15 to 20); not
commented on. Z2: not commented on.

## Z5: the URCHIN throws traps; a duck that holds; hand-over 51-traps (2026-11-24; rules change)

**Z5** (the person, after s28). Z3's lying spines are gone (code, drawing, policies). Killed, an URCHIN throws
`UR.traps` 3 traps of the SAPPER's kind (`urchinTrap`, marked `u`) that land `UR.dist` 70 from where it died, along
its spine directions (its turn sets the gaps): the same flight, arming, touch, blast and warnings; nothing of the
ship's removes them. At most `UR.cap` 9 on the field, apart from the SAPPERs' 12 (whose cap now counts only theirs, so
an URCHIN never pushes one out). Drawn and voiced as a SAPPER's trap but in the URCHIN's salmon (frame `col`, both
renderers; `land`, `pop`, `trap` events carry `u`); a hit by one is named URCHIN (`stats.utrapHits`). Its landing is
silent (the death's `spines` already announces the throw; three clicks at once ducked wave 19's texture). The
movement policies keep off them as off any trap; `o.utraps: false` is blind to the URCHIN's only
(`fitBlindUTraps`, `famHoardBlindUTraps`, `famEdgeBlindUTraps`). `st.off.oldSpines` (variant `oldSpines`) gives
the URCHIN of before Z3 (spines that fly and are gone).

Rules tests (809): three traps, no spines; they land 70 out and arm; a touch hurts and takes one; the rest go off; a
full field of SAPPER traps stays while the URCHINs' keep to their own cap; the old spines as before. Parity f1b94241 /
688abe71 (unchanged: no URCHIN in the parity runs).

**Policies, 24 seeds** (`tests/newitems-probe.cjs z5`; `evidence/newitems/z5-24.txt`), hits on waves 16/18/19, aware -
blind by seed: LEDGER -4.04 ±0.67, CUTPURSE -3.75 ±0.69 (fam_hoard), RAZOR -1.50 ±0.96, PEDLAR -1.58 ±0.54 (fam_edge);
URCHIN-trap hits per run 0.04 to 0.50 aware against 1.42 to 4.25 blind. **The bar is met**: keeping off them is worth
1.5 to 4 hits on those waves. Waves and clears the same within the noise. Aware - old (spines as before): -0.54 ±0.55,
+0.38 ±0.35, -0.79 ±0.89, +0.04 ±0.40 hits: a policy that reads them is not pressed harder than before.
**Seen**: frames at waves 16, 18, 19 (`evidence/newitems/z5-frames-s1..s4/`); an outside reader (a subagent, the
frames only) named the salmon crossed circles mines with a blast reach in all three, would keep off them, and saw room
between: medium sure on 16 and 18, low on 19 (a crowded frame).

**The ladder** (16 seeds, 19 jobs; `evidence/ladder-traps.txt`) against 50-newitems: every policy within one clear
(human20 and humanHunter -1, hunter -1, fitHunter, fam_stream, fam_field, fam_edge, randomShop +1); eleven equal.

**test:mix** failed after Z5 on two wave-19 bars; the scene (`perfScene('wave19')`, a fixed build at 55% of wave 19)
is played through the rules, so a rule change gives it other contents:
- *A hit only 4.6 dB above what plays under it.* Not the trap sounds: the hit fell on five chargers' windups and a
  launch, and a non-deep MUST sound right after a hit reset the music's duck to its shallow level and its own end,
  lifting the music out from under the hit. Fixed in `audio.js`: the music's duck, once on, keeps the deeper level and
  the later end (the texture's duck as before; holding both cost the texture 0.5 dB). Wave 19's least hit 4.6 → 8.3
  dB, the boss scene's 6.6 → 12.5 dB. Sound only: the ladder rerun after it is identical, every run's fingerprint
  equal (`evidence/ladder-traps2/`).
- *Wave 19's texture only 5.5 dB above wave 1's (bar 6).* **Still failing.** Not the traps' sounds (muting their
  bursts too: 5.3): the scene has fewer kills (126.6 a second against 137.3; the old URCHIN's eight spines were
  enemies the guns killed). The bar was already marginal and depends on the moment sampled: at 45 / 55 / 65% of the
  wave, 50-newitems gives 5.2 / 6.1 / 6.1 dB, this build 4.6 / 5.5 / 6.2. Left for the person to judge by ear (a louder
  late texture, or the bar taken over several moments); not changed to make the test pass.

## Hand-over 51-traps (2026-11-24)

On the person's word. `BUILD = 'traps'`; `tmp/snapshots/swath/51-traps/index.html?review=1` (key N): 50-newitems plus
Z5 and the held duck. `npm test` ok, parity unchanged, check-done nothing missing, **test:mix fails on wave 19's
texture (5.5 dB against 6)** as above. Questions for the play: the URCHIN's traps on waves 16, 18, 19: are they
plainly visible and told from a SAPPER's, does gathering its shards between them change where and when the person
kills it (an EDGE ship, as in s28); whether late waves sound dense enough (the texture bar); Z1, Z2, Z4 as for
50-newitems. Difficulty uncalibrated.

## Session s29 (51-traps, 2026-11-24): MAGPIE at level 2, cleared; "the URCHIN's traps are fine"

One run (`tmp/playtests/swath/s29/`), replayed on `tmp/snapshots/swath/51-traps`: 1,401 hashes match. MAGPIE (HOARD
bias) at level 2, cleared in 23:21, 24 hits, 7 repairs; weapons CAIRN, CENSER, SIPHON, PULSE (all tier 5). No fit.

**Z5, from the replay** (`tests/spine-probe.cjs`): URCHINs killed 8, 8, 10, 2 on waves 16, 18, 19, 20, at median
distance 176, 146, 273, 145 from the ship (farther than s28's EDGE ship: this build kills from range); their traps
84, **2 hits from them** (wave 19), 24 hits in all. The person: "URCHINトラップは問題ない". Z5 accepted. LOOM casts
10, no LOOM hit; GUARD not fired (a HOARD ship). Z6 not commented on.

**The person's question**: are the kinds' first waves weighted to the late half, and should a new kind first come
alone? The schedule: one new kind per wave (a rules test), charger 3, launcher 5, leech 6, splitter 7, sapper 8,
bulwark 9, dome 10, hive 11, mini boss 12, hound 13, borer 14, loom 15, urchin 16, phalanx 17. Six debut in waves
3 to 10, eight in 11 to 17; but the late ones debut among five to eight other tough kinds (URCHIN on wave 16 with
seven and the second mini boss), the early ones among one to three. Four debuts share their wave with a modifier
(7 famine, 9 fog, 11 iron, 14 rush). Answered with options; nothing changed yet.

Then (2026-11-25) the person asked for options 1 and 2 together: added to the backlog as **Z7**, the debut table
(each kind 1 to 3 waves sooner, debuts done by wave 15, the four modifier waves paired with a kind whose point they
show) and the spotlight (a debut wave's other tough kinds start from a quarter of it). Not built.

## Z7: the kinds come sooner, each first alone for a moment (2026-11-25; rules change)

**Rule** (backlog Z7, the person after s29). `WAVE_DEFS0` keeps the tables as they were; `DEBUT` adds one small group
of a kind to the wave it now first comes in, and `WAVE_DEFS` is the two together. First waves: CHARGER 2 (was 3),
LAUNCHER 3 (5), LEECH 4 (6), SPLITTER 5 (7), SAPPER 6 (8), BULWARK 7 (9), DOME 8 (10), HIVE 9 (11), HOUND 10 (13),
BORER 11 (14), the mini boss 12, LOOM 13 (15), URCHIN 14 (16), PHALANX 15 (17); same order, one new kind per wave,
16 to 19 introduce nothing. Debut groups: 3 chargers, 3 launchers, 2 leeches, 4 splitters, 3 sappers, 3 bulwarks,
3 domes, 1 hive, 4 hounds, 2 borers, 2 looms, 4 urchins, one column of 16 shields. **Spotlight** (`SPOT`): in a
kind's first wave its first pack comes at 3% of the wave with the swarm alone, and the other tough kinds start from
25% (the mini boss keeps its time; not past wave 19). `st.off.oldDebut` plays the old tables without the spotlight,
`st.off.noSpot` the new tables without it (adapter variants of the same names). Waves 21 on play tables 13, 14, 15
too, so the endless waves carry those debut groups (no spotlight there).

**SOON (level 5) on wave 1**: the open choice. Leaving wave 1 out of SOON would put two new kinds on wave 2 (its own
CHARGERs and wave 3's LAUNCHERs; the rules test caught it), so SOON still takes wave 2's tough kinds on wave 1: at
level 5 the CHARGERs come on wave 1. Levels open only after a clear, so they are known by then. Not taken: SOON from
wave 3 (it skips LAUNCHER's debut and puts two new kinds on wave 4).

Rules tests 820 (the debut table and the old one; the same order; in debut waves 2, 6, 10, 14, 15 the new kind's
first pack at 3% and no other tough kind before 25%; without the spotlight the others come early, as many spawns;
`oldDebut` the old tables; wave 19 unchanged; SOON's wave 1 has CHARGERs; PHALANX first met on 15). Parity moves:
2eb36eb0 / f58d8360 (Chromium = Node). README: the kinds' wave lists, a "First meetings" paragraph.

**Measured** (`tests/newitems-probe.cjs z7` and `z7h`, 24 paired seeds; new against `oldDebut` and `noSpot`;
`evidence/z7/`). New - old, waves reached (±SE): fitHunter VECTOR +0.54 ±1.15, fam_hoard LEDGER -0.25 ±1.33,
fam_edge RAZOR +0.42 ±0.82, fam_field WARDEN +0.46 ±0.63; human VECTOR +0.96 ±0.77, humfam_hoard LEDGER +0.50 ±1.20,
humfam_edge RAZOR -0.50 ±0.49, humfam_field WARDEN -0.83 ±1.08. Clears new / old: 8/6, 20/19, 4/3, 1/0; 3/1, 20/19,
1/1, 2/0. Deaths by wave 6, new / old: 0/0 for the family policies; human 7/10, humfam_hoard 1/2, humfam_edge 0/0,
humfam_field 2/1. All within noise: the bar (no worse early deaths, the human-limited clears not worse) is met.
**The cost**: hits on waves 2 to 6 rise by +3.7 ±1.0 (RAZOR fam_edge), +3.1 ±0.6 (WARDEN fam_field), +2.0 ±1.0 and
+3.3 ±1.5 for the human-limited RAZOR and WARDEN; about 0 on VECTOR and LEDGER. The early waves now press the slow
and the short-reach ships more, without ending runs there. The spotlight alone (new - noSpot) is within noise
everywhere except fitHunter VECTOR +2.13 ±1.14 and fam_edge RAZOR +1.17 ±0.49 waves.

**Outside reader** (a subagent shown only frame pairs: the wave before at 70%, then 60 ticks after the new kind is
first on the field; `tests/debut-frames.cjs`, fitHunter VECTOR seeds 1 and 3; `evidence/z7/frames/`). New table:
named the new kind on waves 2 (CHARGER, high, easy), 6 (SAPPER, high, easy; unsure whether its tether made it the
ship's), 10 (HOUND, medium-high, moderate: pale like the ship's side), 13 (LOOM, high, moderate: in a corner), 14
(URCHIN, high, moderate); 15 (PHALANX) only as "a faint column of small arrowheads at the edge", medium, hard. Old
table: on 16 it could not single out the URCHIN among the kinds there ("several kinds appear at once"); on 17 it
named a different body, the PHALANX only in passing. **Not met for the PHALANX**: 60 ticks after it is first on the
field the column is still at the wall and small; whether it reads later in its march is not checked. (Two "before"
frames, w13 and the old w15, did not match Node's hash: the state's JSON round trip, the leech's shard reference
recorded at Z5; the frames are used only as pictures.)

`test:mix`: wave 19's texture still 5.5 dB against 6 (Z6, unchanged by Z7; wave 19's table is unchanged).

**The ladder** (16 seeds, 19 jobs; `evidence/ladder-debut/`, joined into `reports/ladder.json`;
`evidence/ladder-debut.txt`) against 51-traps: most policies within noise, but humfam_hoard 10.38 → 6.81, humfam_blast
9.19 → 7.13, human20 10.88 → 8.63, strong10 16.63 → 14.5, fam_stream 18.13 → 16.38, fam_field 12.63 → 11. Rerun on 48
paired seeds against `oldDebut` (VECTOR; `evidence/z7/ladder-48.txt`), new - old waves: humfam_hoard -1.50 ±1.03,
humfam_blast **-1.44 ±0.61**, human20 -1.10 ±0.74, strong10 -0.77 ±0.96, fam_stream -1.60 ±0.95, fam_field +0.50
±0.81; clears 12→9, 3→1, 7→4, 12→10, 29→25, 4→6; deaths by wave 6, 18→21, 14→14, 7→10, 0→1, 0→0, 3→4. Pooled over
the six, deaths move from waves 11 to 17 to waves 4 to 10 (wave 9: 14 → 27). **Z7's bar is not met on VECTOR**: the
human-limited policies lose about a wave and a half, one of them beyond noise (the other ships of the z7h probe were
within noise). Each wave's layout is the same on every seed, so a change of layout moves all seeds together and the
paired errors understate it.

Tried and not kept: HOUND on 9 (in the FOG) and HIVE on 10, with BULWARK, DOME and HOUND debuts of 2
(`evidence/z7/ladder-48-v2.txt`): no better (humfam_blast -1.58 ±0.62, wave 9 deaths still 8 → 23). Back to the table
as designed.

**Where it comes from** (`evidence/z7/ablation.txt`; `st.off.nodebut_<kind>` leaves one debut group out, 48 seeds,
humfam_blast / humfam_hoard): no one group accounts for it. The largest is the LAUNCHER on wave 3 (+0.65 ±0.48 / +0.90
±0.70 waves without it), then the LEECH on 4 for the hoarder (+0.81 ±0.72) and the BULWARK on 7 (-0.38 / +0.42); the
rest are within ±0.25. The spotlight is neutral (noSpot - new +0.04 / +0.13). So the cost is the kinds' being met
sooner, spread over waves 3 to 10. Not built yet: an offset (smaller early debut groups, or less of the old tough
kinds in waves 3 to 10). Asked the person (a proposal of theirs that misses its bar).

**Hand-over 52-debut** (2026-11-25). The person's answer: hand it over as it is, the play to judge the cost. Snapshot
`tmp/snapshots/swath/52-debut` (review kit at the replay level). The ladder's report checked against the final code
(the `nodebut_` switch added after it): human, fam_hoard, fitHunter, all 48 runs identical. `npm test` ok; parity
2eb36eb0 / f58d8360; check-done nothing missing; test:mix still fails on wave 19's texture (Z6). Questions for the
play: are the new kinds told apart at their first meeting, and is each first meeting readable (the PHALANX's column
on 15 in particular); do waves 3 to 10 now press too hard (the policies lose about a wave and a half on VECTOR);
does anything feel missing in waves 16 to 19, which no longer bring a new kind. Difficulty uncalibrated.

## Session s30 (52-debut, 2026-11-25): three short runs; "is the early swarm too fast?"

Three runs (`tmp/playtests/swath/s30/`), replayed on `tmp/snapshots/swath/52-debut`: 158, 170, 454 hashes match.
BURSAR (HOARD) at level 3, lost on wave 3 (11 hits there, all chasers); SPARK (STREAM) at level 3, left on wave 3 (4
hits there, chasers); SPARK at level 0, lost on wave 8 to a dart (hits by wave 3 to 8: 6, 3, 2, 4, 7, 6; 22 by
chasers, 5 by darts, 1 by a charger). The person: is the early swarm too fast?

**The swarm's pace is not Z7's** (ad-hoc replay probes, not kept): chasers average 2.80, 2.83 on waves 1 and 2, 2.9 to
3.1 on 3 to 8 (2.8 × 1.012 per wave), the same in s28 and s29; a plain hull moves 3.8. But at level 1 and above wave 3
is **STAMPEDE** (MOD10, since N1: the swarm 60% faster): 4.59 to 4.75, **faster than any hull** (SPARK 3.8, BURSAR
3.69). In s28 (WHIP, speed 1.35) and s29 (MAGPIE, 1.21) the person met it with a fast ship and a charger, 1 hit each;
in s30 with ships of 1.0 and 0.97 and Z7's LAUNCHER there too, 11 and 4. Bots on wave 3 (24 seeds, hits there, new /
`oldDebut`): level 3 SPARK humfam_stream 8.63 / 7.96 (dead by wave 6: 19 / 16 of 24), BURSAR humfam_hoard 3.88 / 2.25
(7 / 5); level 0, 1.25 / 0.75 and 0 / 0. Wave 3's STAMPEDE was already the hardest early wave for a slow ship before
Z7; Z7's LAUNCHER adds to it. Answered with options; nothing changed yet.

## Z8: the swarm slower early, as fast as before on wave 20 (2026-11-25; rules change)

**Rule** (backlog Z8; the person, after s30: "late the guns mow the swarm down, early nothing does"). `paceOf(w)`:
chasers (the swarm, the splitter's young and what hives and the boss call, all of kind `chaser`) move at `PACE0` 90%
of the old curve on wave 1, gaining evenly to the old pace on wave 20 (2.52 → 3.44; old 2.80 → 3.44; per wave 1.9%
of the start in place of 1.2%); past 20 as before; the tough kinds unchanged. `st.off.oldPace` (adapter variant
`oldPace`) plays the old curve. Chosen by the person over a STAMPEDE cap (a plain hull's 92% or the own ship's 95%),
a smaller STAMPEDE (x1.25 / x1.35) and every chaser at 90%: wave 3's STAMPEDE at level 1 and above stays faster than
every hull (4.19, from 4.59). Rules tests 822 (90% on 1, an even gain, the old pace on 20 and on 22, oldPace, a
charger's pace unchanged). Parity 8614e9c3 / 4720fda0 (Chromium = Node). README: "The swarm's pace". Build `pace`.

**Measured.** Early waves (`tests/early-probe.cjs`, 24 seeds, hits on wave 3 and deaths by wave 6, Z8 / old pace;
`evidence/z8/early.*`): level 0, SPARK humfam_stream 0.71 / 1.25 (0 / 2 dead), ANVIL humfam_blast 0.54 / 1.17, BURSAR
humfam_hoard 0 / 0; level 3 (wave 3 is STAMPEDE), SPARK 7.79 / 8.63 (17 / 19 of 24 dead by wave 6), ANVIL 3.33 / 4.71
(2 / 1), BURSAR 3.46 / 3.88 (7 / 7). Fewer hits everywhere, but level 3's wave 3 is still the wall for a slow
STREAM ship: the STAMPEDE itself was not changed.

VECTOR, 48 paired seeds (`evidence/z8/ladder-48.txt`), waves reached, Z7+Z8 - Z7 alone / Z7+Z8 - 51-traps:
humfam_hoard +1.75 ±1.11 / +0.25 ±1.16, humfam_blast +0.13 ±0.71 / **-1.31 ±0.75**, human20 +1.60 ±1.06 / +0.50 ±1.08,
strong10 +1.35 ±1.06 / +0.58 ±0.98, fam_stream +1.02 ±1.01 / -0.58 ±0.84, fam_field +0.46 ±0.89 / +0.96 ±0.80; clears
51-traps / Z7 / Z7+Z8: 12/9/12, 3/1/1, 7/4/9, 12/10/14, 29/25/29, 4/6/8. Z8 gives back most of what Z7 took; against
51-traps every policy but humfam_blast is within noise, and humfam_blast stays about a wave and a third lower.

**The ladder** (16 seeds, 19 jobs; `evidence/ladder-pace/`, joined into `reports/ladder.json`; `evidence/ladder-pace.txt`,
51-traps → 52-debut → pace): humfam_hoard 10.38 → 6.81 → 11.31, human20 10.88 → 8.63 → 11.44, humfam_stream 11.50 →
11.00 → 12.19, fam_field 12.63 → 11.00 → 12.44 come back; humfam_blast 9.19 → 7.13 → 7.50 does not (as on 48 seeds);
strong10 16.63 → 14.50 → 13.88 and fam_stream 18.13 → 16.38 → 16.63 stay lower on 16 seeds, but on 48 paired seeds
are within noise of 51-traps (+0.58 ±0.98, -0.58 ±0.84). The rest within a wave.

**Hand-over 53-pace** (2026-11-25, the person's word). Snapshot `tmp/snapshots/swath/53-pace` (review kit at the
replay level): Z7 and Z8. `npm test` ok (822), parity 8614e9c3 / 4720fda0, check-done nothing missing; test:mix
passes again: wave 19's texture 6.6 dB above wave 1's (5.5 on 51-traps and 52-debut): Z8 changes only the
swarm's pace, so the gain is likely the scenes' moments moving (not measured which); Z6's question (is the late
texture dense enough by ear) stands. Questions for the play: does the
early swarm feel right now (waves 1 to 10), is level 1 and above's wave 3 (STAMPEDE, still faster than any hull)
still a wall, the first meetings of Z7 as for 52-debut. Difficulty uncalibrated.

## Session s31 (52-debut, 2026-11-25): WARDEN at level 0 to wave 12; "the difficulty is fair"

One new run (`tmp/playtests/swath/s31/`, the three of s30 excluded), replayed on `tmp/snapshots/swath/52-debut`: 703
hashes match. **The build is 52-debut (Z7 without Z8)**, not 53-pace. WARDEN (FIELD) at level 0, 11:42, lost on wave 12
to a chaser; 16 hits (waves 1 to 8: 2, 0, 1, 1, 0, 1, 1, 2; 7 on wave 12). The person: "the difficulty is fair".
Among the policies (`replay-stats`, seed 111160, the policies with their own ship): the person reached wave 12,
humfam_field 9, fam_field 8, human 4; hits 1.37 a minute against 4.91 and 4.67. One seed: weak evidence. The
person's word is on 52-debut's pace; asked whether Z8 (53-pace) stays. Difficulty: the person's judgment for 52-debut
at level 0 on a FIELD ship; no rung fitted, not calibrated across levels or ships.

## Session s32 (53-pace, 2026-11-25): BURSAR at level 0 to wave 14; "the difficulty is OK"; Z8 kept

One run (`tmp/playtests/swath/s32/`), replayed on `tmp/snapshots/swath/53-pace`: 825 hashes match. BURSAR (HOARD) at
level 0, 13:45, lost on wave 14 to a charger; 12 hits (one each on 2, 4, 8, 11, 12; 2 on 10; 4 on 14). The person:
"checked on this one too, the difficulty is OK" — so Z8 stays (the question after s31). Asked whether Z7's first
meetings work as meant (the swarm and the new kind alone). **They do, in this run** (an ad-hoc replay probe, not
kept: each kind's first appearance in each wave): on every debut wave reached (2 to 11, 13, 14) the new kind comes at
1.7 to 2.0 s (the BORER at 4.0 s: it surfaces after its burrow) and the wave's other tough kinds not before 8.3 to
10.8 s; on wave 12 (no debut) the usual mix from 2.8 s. So for about 6 to 9 s the screen holds only the swarm and
the new kind. PHALANX (wave 15) not reached here; the rules tests cover it and the level-shifted (N1) tables.
Difficulty: the person's judgment for 53-pace at level 0 (HOARD; and 52-debut on FIELD in s31); no rung fitted; not
calibrated at levels 1 and above (wave 3's STAMPEDE not played on 53-pace).

## Session s33 (53-pace, 2026-11-25): WISP at level 1 to wave 13; GUARD seen in play

One new run (`tmp/playtests/swath/s33/`, s32's run excluded), replayed on `tmp/snapshots/swath/53-pace`: 735 hashes
match. WISP (EDGE, CLOSE GUARD) at **level 1**, 12:14, lost on wave 13 to a LOOM ring (its one ring hit); 7 hits,
one each on 1, 5, 8, 11, 12, 13; **none on wave 3** (STAMPEDE at level 1). No comment with the zip.
**Z1 in play** (ad-hoc replay probe, not kept): GUARD fired 10 times (waves 2 to 12), each leaving `inv` 15; at 9 of
the 10 fires 1 to 7 other chasers were within 40 of the ship. Of the 7 hits, one came 15 ticks after a fire (wave 5:
just as the invulnerability ended); the other 9 fires had no hit within 70 ticks.
Z7's first meetings as in s32: each debut wave reached (2 to 11, 13) the new kind at 1.7 to 2.0 s (BORER 4.0 s), the
rest from 8.3 s; level 1 plays the level-0 tables (N1's `soon` is a later level).
Difficulty: first 53-pace run at level 1 (an EDGE ship); wave 3's STAMPEDE did not stop the person.

## H3: cleanup (2026-11-25; no rule or drawing change)

The person, after s33: "H3 の掃除に進め". The inventory of 2026-11-24 (BACKLOG H3) found no unused rule constant;
what was left was test code.
- **Probes removed** (each answered its question; figures in this file): `od-probe`, `kinds-probe`, `still-probe`,
  `split-probe`, `late-probe`, `hazard-probe`, `shop-purse-probe`, `spine-probe`, `newitems-probe`,
  `newitems-frames`, `debut-frames`, `early-probe`. Last in commit 9b6c73d. `tests/` 53 files to 41.
- **Adapter**: 19 one-off policies and the ship-and-kind one-off variants removed (list in `WORKING.md`); D4's
  `duo_` and `fduo_` (about 1,950 generated policies) made only with `DUO=1`. Policies 2,323 to 354 (2,304 with
  `DUO=1`), variants 237 to 186. Kept: the ladder's 19, the generated families, the old-rule switches the rules
  tests use.
- **`WORKING.md`**: "Tools kept and probes done" (kept tools by use, removed probes with how to recover them, the
  adapter's contents) and "The bots' options" (every option `bots.js` reads, with the presets).
- **Considered, not done**: removing the old-rule switches from `core.js` (`oldGuard`, `oldPace` ...): they are
  dead with the switch off, but the rules tests compare the new rule against them; removing the bots' `blind`,
  `marks`, `utraps` options: no policy uses `blind` now, but they are one line each and documented.
- **Checked identical**: `npm test` (822 rules checks; all pages ok), parity 8614e9c3 / 4720fda0, the ladder's 19
  policies on 16 seeds (`evidence/ladder-h3/`, every policy's figures equal to `evidence/ladder-pace/` apart from
  elapsed time), check-done nothing missing.

## The backlog tidied (2026-11-25)

The person: Z4 accepted (built 2026-11-24; played on 51-traps to 53-pace without a point on the gaps). Moved to
`BACKLOG_DONE.md` ("Final adjustment and new items done"): H3, Z1 to Z5, Z7, Z8. H2 (other browsers) moved from
the final adjustment's table to the items left for the person (it needs their browsers). "Where things stand"
rewritten for 53-pace. `BACKLOG.md` now holds C1, H4 and Z6.

## Promotion to `main` (2026-11-27; no rule, drawing or sound change)

The person: promote SWATH to `docs/` on `main` as one squashed commit; remove the backlog; keep `WORKING.md`
trimmed. Done:
- Removed `BACKLOG.md`, `BACKLOG_DONE.md`, `BACKLOG_META.md`, `BACKLOG_PENDING.md`, `BACKLOG_PRESENTATION.md`
  (on the local `swath` branch, not pushed). References to them in this file are left as they were written.
- `AGENTS.md` rewritten: finished, work on `main`, the batch and milestone exceptions ended.
- `WORKING.md`: authorisation, the milestone rules and the backlog pointers removed; tools, commands, bots'
  options, adding something, hand-over and play-session procedures kept.
- README: the open points at promotion (calibration, Z6, other browsers and devices) under "Known weaknesses".
- Calibration at promotion: **uncalibrated** on 53-pace; no rung fitted; the person judged level 0 (s32) and
  level 1 (s33) fair; levels 2 to 5 not played on 53-pace.
- `check-done --stage finished`: nothing missing.

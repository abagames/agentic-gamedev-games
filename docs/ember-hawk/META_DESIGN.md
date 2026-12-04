# The whole game: order, ships, credits (built: §7 steps 1 to 5, the ships, a run of levels, the levers, the normal order for all three ships)

Marks: **[D]** decided by the author. **[P]** proposed here, to be confirmed.

## 1. A run

- **[D]** All seven levels, in the order of `LEVEL_ORDER.md`, harder from level to level. About 25 minutes.
- **[D]** Clearing the seventh unlocks **REVERSE**: the same levels backwards (fleet, harbour, desert, city, jungle, snow, farmland), a steeper rise, and a **true boss** at the end. The pairs kept apart in the order are kept apart backwards too.
- **[D]** Nothing else is unlocked. **[D]** The three ships are there from the start; REVERSE is unlocked by any ship, with or without continues.
- **[P]** What is carried from level to level: ships in reserve and score. Nothing else.
- **[P]** A level counts as cleared when it is passed, the boss destroyed or fled (as now): a boss that flees costs its points, nothing more. What the true boss does at the end of its time belongs on its sheet.
- **[D]** REVERSE is a run of its own chosen before it starts (3 ships, score 0, full credits), not a second round of the same run: nothing is handed over. 25 minutes are long enough, and a run of both would need a table of its own.

## 2. Difficulty

**[D]** By the number of shells in a fan, the interval of fire, the speed of shells, and how often and in what pattern enemies appear. **Not** by enemies' health or speed.

**[P]** Three factors that multiply, none written into a level: **position** (first to seventh; one table for the normal order, one for REVERSE), **ship** (§3), and the level's own **evening-out** (so that all levels are equal at the same position). The product is capped per lever.

What is known of the levers:

| Lever | Known |
|---|---|
| Interval of fire | Carries it: on farmland 0.7 times the rate, 30 and 37 of 40 runs cleared by you_s2 and you_s3 (9 and 19 at 1) |
| Speed of shells | **Hardly carries it alone**: 0.8 times the speed, 10 and 25 of 40. Use it for character, not for amount |
| Shells in a fan | Not measured alone (§3 has it with rate and speed). It reaches far: 67 to 90% of all shells leave with others from one enemy in one tick (table below) |
| Appearances | **The strongest** (§3): a third of the ordinary groups gone, losses 0.24 to 0.73 times; half as many again, 1.9 to 3.4 times |
| Health | Used to carry it as much as the rate did; not used. So `DIFF.hp` stays 1 |

| you_s3, 4 seeds | farmland | jungle | city | snow | desert | harbour | fleet |
|---|---|---|---|---|---|---|---|
| Shells a run | 1,085 | 1,040 | 885 | 712 | 1,074 | 722 | 1,014 |
| Share that leave 2 or more together | 0.90 | 0.88 | 0.76 | 0.71 | 0.80 | 0.67 | 0.81 |

(Rings, walls and boss parts that fire together count here too: not all of it is what §2 may change.)

**[P]** Rules for the levers:

1. **Only fans aimed at or spread about the ship** change their number, by 2 at a time (an odd fan has a shell on the ship, an even one a gap there; changing by 1 turns one into the other). Walls, rings, lattices and other attacks whose gap is the way out keep their number. 102 places call `eFire`; each has to be marked as one or the other.
2. No fan leaves a gap narrower than the narrowest already accepted on that level.
3. Appearances that may come and go are marked in the table (`from`: the position at which they come in), not made by chance. Carriers of the place's mechanism (ammunition, transformers, wells, commanders, destroyers) are never among them.
4. Tells do not get shorter than now at any position.

**[D]** The aim in STANDARD: **clearing the normal order without a continue is hard; with about 3 credits it can be done; REVERSE can be cleared** (read as: with the 8 credits one has by then; to be corrected if meant otherwise).

**[P]** Figures that come to it, ships lost **a level** (the mean of you_s2 and you_s3 with STANDARD), worked out in §9; they replace the earlier proposal of 5 a minute in position 7's peaks (its 68 s of peaks alone would take 5.7 ships, three times what they take today):

| Position | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Sum |
|---|---|---|---|---|---|---|---|---|
| Normal, to start from | 1.0 | 1.2 | 1.4 | 1.7 | 2.1 | 2.5 | 3.0 | 13 |
| Normal, as built (55-diff; 40 seeds a bot, ±0.12 to 0.18) | 1.19 | 1.15 | 1.51 | 1.46 | 2.09 | 2.35 | 2.80 | 12.6 |
| Today, all at difficulty 1 | 5.6 | 3.5 | 4.0 | 4.8 | 3.4 | 3.5 | 6.1 | 31 |
| Factor on ships lost | 0.18 | 0.34 | 0.36 | 0.36 | 0.61 | 0.72 | 0.50 | |
| REVERSE, to start from (true boss apart, about 2) | 1.5 | 1.8 | 2.1 | 2.4 | 2.9 | 3.4 | 4.0 | 18 |

So **every level gets easier than it is now**, and the levers of §2 point down for the whole normal order. Rate of fire at 0.7 alone about halves the losses (farmland); farmland needs more, most of it from its third peak. The figures are then set from the author's plays.

Runs passed, % (§9's model; from you_s2 to you_s3, between which the author sits; in brackets you_s2 losing 1.5 times as many):

| | 1 credit | 2 | 3 | 4 | 5 | 8 |
|---|---|---|---|---|---|---|
| Normal 1 to 3 | **1 to 12** (0) | 15 to 51 (0) | **45 to 81** (3) | 75 to 95 (11) | 92 to 99 (34) | |
| Normal 0.8 to 3 | 2 to 16 (0) | 23 to 62 (1) | 57 to 88 (5) | 84 to 98 (21) | 97 to 100 (47) | |
| Normal 1 to 4 | 0 to 3 (0) | 4 to 26 (0) | 18 to 59 (0) | 43 to 87 (2) | 72 to 96 (10) | |
| REVERSE 1.5 to 4 | 0 (0) | | 3 to 18 (0) | | 31 to 75 (1) | **92 to 99** (30) |
| REVERSE 1.2 to 3.5 | 0 to 1 (0) | | 10 to 37 (0) | | 56 to 88 (5) | 98 to 100 (60) |

The weak point is the author's losses of 1.5 to 2 times the bots' in snow, desert and harbour: if a whole run shows them, the targets are lowered (0.6 to 2 gives that player 51% with 3 credits).

## 3. Three ships

**[D]** Names: EMBER HAWK (STANDARD), GALE FALCON (HIGH SPEED), IRON CONDOR (POWERFUL); the table below goes by kind. **[D]** Each ship meets a level design of its own: its shells and its enemies differ.

| | STANDARD | HIGH SPEED | POWERFUL |
|---|---|---|---|
| Shot | Five streams in a fan (today's) | Straight ahead only, quick | Both, weakened a little |
| Ship | 170 px/s | Faster | Slower |
| Enemies | As they are | **Fewer** | **More** |
| Enemy fans | As they are | Fewer shells (built: one fast shell or a fast burst) | More shells (built: fans as they are) |
| Enemy shells | As they are | Faster (built: fans only; some single shells lead) | Slower (built: a slower second shell behind each single one) |
| Enemy fire | As it is | As it is | More often |

**[D]** Drag and mouse are held to the ship's speed on every ship, STANDARD included (today up to 720 px/s). This changes play by drag: recordings made with it are of a different game. **As built (52-ships)**: the limit is on each axis, for keys and drag alike, so both axes together still give 1.4 times (the author plays with keys only, 12 to 24% of the time on both axes: this leaves that play as it is). The bots fly at the ship's speed in every direction.

### Measured with throwaway copies

Bot you_s3, endless ships; not a design of shots or tables.

**First copy** (10 seeds, enemies and shells the same for all): HIGH SPEED with two streams lost 1.8 to 4.4 times as many ships as STANDARD; POWERFUL with both weapons in full lost 0.19 to 0.42 times as many, scored 1.25 to 1.4 times, and took bosses in 0.4 to 0.76 of the time. Its slowness (130 against 170 px/s) cost about nothing.

**Second copy** (8 seeds). Shots: HIGH SPEED three parallel streams 6 px apart, 12 on screen, 215 px/s; POWERFUL A 3 fan streams (6 on screen) and 1 straight (5), B 5 fan streams (10) and 1 straight (5), both 130 px/s. Enemies: "fewer" leaves out every third ordinary group, "more" repeats every second one 1.1 s later; carriers of a mechanism, guns and bosses untouched. Shells: "thinner" takes the two outer shells of an even-spaced fan of 3 to 7, "thicker" adds two; HIGH SPEED 1.2 times the shell speed, POWERFUL 0.85 times and 1.25 times the rate.

Ships lost a minute (boss, s):

| | farmland | jungle | city | snow | desert | harbour | fleet |
|---|---|---|---|---|---|---|---|
| STANDARD | 1.45 (28) | 1.26 (44) | 1.55 (39) | 0.91 (25) | 0.86 (35) | 0.95 (33) | 1.06 (84) |
| HIGH SPEED, ship only | 1.45 (28) | 1.18 (26) | 1.00 (23) | 0.89 (23) | 1.06 (20) | 1.89 (46) | 0.99 (56) |
| + fewer enemies | 0.63 | 0.82 | 0.24 | 0.52 | 0.61 | 0.94 | 0.72 |
| + thinner, faster shells | 0.26 | 0.68 | 0.49 | 0.81 | 0.29 | 0.50 | 1.10 |
| POWERFUL A, ship only | 1.74 (29) | 1.39 (37) | 1.79 (25) | 0.95 (26) | 1.11 (32) | 1.21 (46) | 1.12 (64) |
| + more enemies | 4.37 | 2.85 | 3.45 | 2.67 | 3.72 | 2.63 | 2.08 |
| + thicker, slower, more frequent | 6.09 | 3.19 | 4.08 | 3.48 | 5.13 | 3.51 | 3.01 |
| POWERFUL B, ship only | 0.83 (25) | 0.79 (34) | 0.97 (23) | 0.61 (21) | 0.28 (26) | 0.78 (29) | 0.69 (64) |
| + all of the above | 4.87 | 2.56 | 2.22 | 2.11 | 3.67 | 2.65 | 2.51 |

Standard errors 0.06 to 0.37. Shells on screen on average: STANDARD 6.4 to 9.0; HIGH SPEED with all 2.5 to 4.8; POWERFUL A with all 11.9 to **39.1** (farmland 30.8, desert 39.1).

Reading:

1. **A level design for each ship is sound, and better than shells alone**: the number of enemies is the strongest lever there is, stronger than all three shell levers together (A: more enemies ×1.9 to 3.4, the shells a further ×1.1 to 1.5).
2. **So the amounts must be small.** A third fewer and half as many again are far too much. **[P]** Start from a tenth to a fifth fewer (HIGH SPEED) and a tenth to a fifth more (POWERFUL), and set the shells after it.
3. HIGH SPEED with three streams is as good as STANDARD already, except in harbour (1.89, the boss 46 s against its 45 s stay). Fewer enemies **and** thinner fans would make it the easy ship, though its faster shells have not been weighed against a person's reaction (the bot's does not stand for it). In city, snow and fleet the thinner and faster shells took more ships than the fewer enemies alone (0.49 to 0.24, 0.81 to 0.52, 1.10 to 0.72).
4. POWERFUL: A is about STANDARD, B is 0.33 to 0.82 of it. **[P]** B (both in full view of the player: five streams and one), as more enemies and shells are meant to be met by more fire. With A nothing is gained by having both.
5. **The screen fills before the ship is beaten**: 39 shells on screen is past reading. The cap of §2 is needed on shells on screen too: **[P]** POWERFUL's average not above 14 (about 1.5 to 2 times STANDARD's), so more enemies and more shells per enemy cannot both be large.
6. Points: HIGH SPEED with fewer enemies 0.89 to 1.14 times STANDARD's, POWERFUL B with all of it 0.97 to 1.35 times. **One set of extend scores may serve all three.**
7. Harbour: the straight shot capsizes more (2.6, STANDARD 1.9), and B does not spoil it as both in full did (2.6 capsized and 6.1 upright; STANDARD 1.9 and 4.6).

### As built (52-ships)

`SHIPS` in `main.js`, `?ship=1` to `3`. GALE FALCON: three parallel streams 6 px apart, 12 on screen, 215 px/s. IRON CONDOR: five fan streams (10) and one straight (5), 130 px/s. A model each (provisional), shots drawn as fan, needle, heavy. Levels and shells are the same for all three so far. you_s3, 12 seeds, endless ships; ships lost a minute (standard error 0.06 to 0.19), boss seconds, points:

| | farmland | jungle | city | snow | desert | harbour | fleet |
|---|---|---|---|---|---|---|---|
| EMBER HAWK | 1.43 (29) | 1.22 (45) | 1.43 (38) | 0.98 (26) | 0.85 (36) | 1.01 (34) | 0.99 (84) |
| GALE FALCON | 1.52 (26) | 1.58 (27) | 1.02 (22) | 1.31 (23) | 1.00 (21) | 1.55 (45) | 0.84 (56) |
| IRON CONDOR | 0.68 (24) | 0.96 (34) | 1.04 (24) | 0.56 (21) | 0.29 (28) | 0.80 (29) | 0.53 (62) |
| Points, HAWK / FALCON / CONDOR (k) | 179 / 185 / 222 | 202 / 219 / 248 | 203 / 235 / 248 | 222 / 234 / 250 | 220 / 252 / 267 | 258 / 237 / 300 | 381 / 374 / 431 |

Near the throwaway copies (FALCON a little worse in jungle and snow: 1.58 and 1.31 against 1.18 and 0.89 there, 8 seeds). FALCON takes 45 s on average over the harbour boss, as long as it stays (how often it flees was not counted); CONDOR is the easiest until it meets more enemies (step 5). FALCON and CONDOR score 1.04 and 1.18 times HAWK.

### How the level designs are kept

- **[P]** One table a level, STANDARD's, with marks: a group may be `only` for some ships, or have another number of craft for a ship. Not three tables: three to keep in step at every change, and for REVERSE six.
- **[P]** Marks choose among groups, never by chance; a mark never touches a mechanism's carrier, a tell, or a piece the music is timed to.
- **[P]** They are to be different in kind, not only in number, or the player meets the same level thinned and thickened: for HIGH SPEED groups in single file or one at a time across the field, to be caught by moving; for POWERFUL several at once from both sides, and things to be cut through. With the enemies' speed left as it is.
- Points of each level are checked per ship for the place it needs, and that each section still has its peaks and rests.
- **Order of work**: STANDARD finished first, then the marks for the two others. Marks made before STANDARD is settled are done twice.
- The number of combinations to check is 7 levels × 3 ships × 2 orders = 42. The position table does for the orders what the ship factor does for the ships, so a level is looked at once per ship; the end positions of REVERSE are checked on the levels that stand there.

### Each ship and each mechanism

Every level is checked with every ship: the mechanism still decides something, and the boss can be destroyed in its time. Points that need thought now: harbour (a narrow shot picks one side at will; a wide one sinks both sides), city (how far into the light a ship must go to reach a transformer), jungle (fire set by a narrow shot), flagship (parts 13 to 18 units either side of the middle; only the ones in line can be reached), bosses whose main body is open from the start.

## 4. Credits and continues

- **[D]** One credit to start with. **[D]** Each level cleared **for the first time** adds one, for good, kept in the browser; 8 at most.
- **[D]** It does not matter with which ship or order a level is cleared. A credit is spent when the ships are gone; the credits are full again at the next run.
- **[D]** A continue goes on from where the ship was lost; score goes back to 0. **[P]** With a full set of ships, 2.5 s safe as after any loss.
- **[D]** A credit earned by a first clear is there **from the next run on**, not at once (§9: at once, most players would see the end in their first run). Shown when earned, as `CREDIT +1`.
- **[D]** Asking: the game stands still, `CONTINUE` counts 9 to 0 (a second each); it can be declined at once. 0 or declined is GAME OVER. **[P]** Space, Enter or a click on `YES` goes on; Esc, R or a click on `NO` declines; the movement keys do neither, and the first second takes no input (a hand still steering would spend a credit unmeant).
- **[D]** The ship stays the same on a continue (a table is one ship's).
- **[P]** A run started by jumping (progress bar), by `?level=N`, or by the autopilot earns no credit. One broken off with R keeps the credits already earned.
- **[D]** Levels cannot be played alone (`?level=N` stays for development): practice is what the added credits are.
- **[P]** The enemy does not get easier after a continue.

## 5. Score

- **[D]** For rank and extends only.
- **[D]** A table for each ship and order (6), in the browser; the rank also shows the level reached and the continues. Ships differ in what they can score, so one table would be a table of ships.
- **Extends are far too frequent**: a level gives 180,000 to 378,000, so a run gives about 1.7 million and, at one every 80,000, some 20 ships. Their scores are set when all else of the difficulty is. **[D]** At **150,000, 400,000, 700,000, 1,000,000 and 1,350,000, and none after**: 5 in a whole run. They come in levels 1, 2 to 3, 4, 5 and 7 (REVERSE: 1, 2, 3, 4, 6). The last lies below HIGH SPEED's whole run (0.89 of 1.7 million), so all ships can have all five and one set serves. After a continue the same scores may be reached again (§9: 0.7 more a run; the price is the rank).
- **Checked at step 6 (58-ext).** With the levels as tuned in steps 4 and 5 a level scores 210,000 to 330,000, more than when the set above was chosen: runs without continues had their extends in levels 1, 2, 3, 5 and 6 (HAWK and FALCON) or 1 to 5 (CONDOR), none in the hardest level. **[D] Now 150,000, 400,000, 800,000, 1,150,000 and 1,750,000.** In 18 whole runs (3 ships, you_s2 and you_s3, 3 seeds, 8 credits) every credit reaches 150,000 in its first level and 400,000 in its second; without a continue the 3rd comes in level 4 in all of them, the 4th in level 5 and the 5th in level 7 (FALCON 1.75 million of 1.87, CONDOR in level 7 as well). After a continue the count starts again from 150,000, as before.
- Points for using the place (50-bonus) are to be measured again with each ship.
- **[P]** Each table keeps 5 rows: score, level reached, continues. No initials (one browser, one player). The score is the one since the last continue; a row without continues is marked.

## 6. REVERSE

| # | Level | What its place needs |
|---|---|---|
| 1 | fleet | **The flagship (84 s, three stops) as the first boss.** Light shells; `final` music is moved to the true boss, this one takes `boss` |
| 2 to 6 | harbour, desert, city, jungle, snow | Mechanisms from demanding to plain; the player has seen them |
| 7 | farmland | No mechanism of its own: here it needs pattern, not only numbers |
| True boss | After farmland's fortress | Attacks in none of the 7 bosses (lists in `LEVEL5_DESIGN.md`, `LEVEL6_DESIGN.md` §4, `LEVEL7_DESIGN.md` §4) |

- **[P]** The true boss needs its own sheet (`LEVEL_AUTHORING.md` §9): its place, its answer to each of the three ships, and that it can be destroyed by all.
- **[D]** It comes always, not only for a run without continues.
- **[P]** Difficulty here comes from patterns first: an enemy or a formation that the normal order has in later levels may come earlier.

## 7. What has to be built, in order

1. **Done (52-ships).** Ships' speed on every input; the shots of three ships behind one switch (STANDARD's results the same tick for tick).
2. **Done (54-run).** A run of levels: carry-over, end of a run, credits, continues, table. Recordings carry the ship, the order and the credits; the answer to CONTINUE is an input (so a replay of a whole run matches: a run of 24 minutes, 1,447 checks). Position (the difficulty by place) comes with step 3.

   As built: without `?level` the first key opens the choice (←→ ship, ↑↓ order once REVERSE is open, Space or a click starts, Esc back). From the address (since 67-stages): `?level=N` (the Nth stage of the normal order, or a name) starts a run there and goes on to the end; `&order=reverse` makes it REVERSE (`?order=reverse` alone from its first stage, `?level=7&order=reverse` too; after REVERSE's farmland the true boss); `&ship=N` the ship. No choice; R starts again from the same stage; each stage has the seed it has in a whole run; credits as a run; nothing is kept in the browser (no table, no first clears, REVERSE not opened). A level on its own (old extends, no credits, no table) is `?lv=N`, the Nth of `levels.js`, for the tools. A level ends 4 s after its boss is down or gone; the next begins at once, the banner (`STAGE CLEAR` or `BOSS ESCAPED`, the next stage, `CREDIT +1`) stands over those 4 s. A run starts with `credits` in the browser and spends one itself: it may continue `credits - 1` times. The browser keeps `ember-hawk-cleared` (level ids), `-reverse`, `-ship`, `-order`, `-table-<ship>-<order>`; a replay or a test writes none of it. The music of the level and of the next one is baked 3 ms a frame (the longest single step 13 to 31 ms on this machine); a new run starts its music from the beginning (`gen`).

   Not done: the ship's shot shown flying on the choice; how a person likes the screens.
3. **Done (working code, no new build: nothing plays differently yet).** `eFire` marked fan or not; the three factors and their caps; marks for position and ship in the tables. The numbers are all 1 and no row is marked, so STANDARD matches 51-bonus2 on all levels (`same-rules`).

   As built:
   - **Fans.** 27 of the 101 calls of `eFire` go through `fan(angles)` or `fanK(h, spacing)`: the fans aimed at the ship or spread about it. `DIFF.fan` adds one shell at either end per step, at the outer spacing (a single shell becomes three at 0.2), or takes the outer two away (an odd fan keeps 1, an even one 2). The spacing never narrows (rule 2). Not marked, so they keep their number: single aimed shells (among them every heavy and every tell-carrying shot), lines of shells at one angle and several speeds, rings, walls and lattices, sprays straight down, swinging streams. Single shells were left out on purpose. Making them fans of 1 would make POWERFUL and the late positions of REVERSE triple the commonest shot of all, and the tells would then cover three shells. If more shells are wanted, they can come through rate instead.
   - **Factors.** `DIFF` = the level's `difficulty` times `POS_DIFF[order][position]`, `SHIPS[i].diff` and the level's `even` (levels.js), lever by lever: `rate` and `speed` multiply, `fan` adds. Caps `DIFF_CAP`: rate 0.5 to 1.6, speed 0.75 to 1.3, fan −2 to +2. Health is no lever.
   - **Marks.** A row of `script` may end in `{ from: position, only: [ship ids], alt: { ship id: [arguments] } }`. A level on its own (`?lv=N`) stands at its place in the normal order; a recording made with the former `?pos=N` (until 67-stages) keeps its position and replays at it. A run from the address stands where the run puts it. The terrain is laid for every row, marked or not: a marked turret that does not come leaves its concrete pad empty. `diff-test` checks that no mark is on a carrier of the mechanism (`CARRIERS`: jungle fuel and nests, city lamps, snow sledges, desert wells, harbour destroyers, fleet commanders).
   - **Not a cap in the rules: shells on screen.** POWERFUL's average of at most 14 (§3) is measured in step 5, not enforced.
4. **Done for the normal order (55-diff).** STANDARD: all levels evened out (farmland's peak 3 down; jungle, city and flagship bosses shorter), then the position table.

   As built:
   - **The level itself, at every position.** Farmland's peak 3: one gunship, not two; the second wave from behind 3 craft, the third left out. Bosses: `bossHp` 0.75 jungle, 0.8 city, 0.7 fleet. Measured with you_s2 and you_s3: 44 to 30 s, 39 to 31 s, 84 to 63 s. They are now 22 to 35 s, apart from the fleet.
   - **Position, normal order** (`POS_DIFF.normal`): rate 0.55, 0.6, 0.65, 0.7, 0.8, 0.9, 1; fans −1 at positions 1 and 2.
   - **Evening-out** (`even` in levels.js), rate: farmland 1, snow 0.75, jungle 0.77, city 0.8 (and shells 0.9 as fast), desert 0.95, harbour 0.85, fleet 0.88. In the normal order each level has one position, so the split between these and the position table is a choice. The table is a smooth ramp, and the evening-out holds what each level asks beyond it. REVERSE (step 6) will show whether the split holds.
   - **Marks** (`from`): leave out at the early positions what lowering the rate does not touch. Farmland: three waves from behind and two dives from position 3. Snow: three swift groups from position 4. City: six jet groups from position 5.
   - **Cap of rate down to 0.35** (it was 0.5): at 0.5 farmland at position 1 still lost 1.7.
   - **What the levers did** (12 seeds a bot, all levels): rate 0.7, 0.5 and 0.35 bring losses to about 0.6, 0.4 and 0.3 of today's, but some levels stop going down. City stopped at 2 because of the searchlights' heavy shells, snow at 1.2 to 1.9. Fans −1 help desert, farmland and jungle, and hardly fleet, snow or harbour. **Slower shells (0.8) made most levels harder**: more shells stay on screen. City is the exception, where the searchlights' heavy shells slowed are what makes it easier.
   - **Whole runs** (`run-play`, 8 credits, 6 seeds each): every run reached the end. Continues used: you_s2 2, 3, 3, 2, 3, 3; you_s3 2, 1, 2, 3, 1, 1. None passed without a continue; with 3 credits, 2 of 6 and 4 of 6 (§9's model said 15 to 51% and 45 to 81%).
   - Not measured: the author's play of it. HIGH SPEED and POWERFUL get these same values until step 5.
5. **Done (56-ships2).** The other two ships: shots, then marks in the tables (§3), then shells; the mechanisms checked.

   As built:
   - **Ship factors** (`SHIPS[i].diff`). GALE FALCON: fans −1, shells 1.1 times as fast. IRON CONDOR: rate 1.1, shells 0.9 as fast.
     - **CONDOR's fans +1 was tried and not taken.** With rate and speed it made jungle 2.69 and city 2.28 against HAWK's 1.51 and 1.46, and only these two. Since a ship's marks can only add groups, nothing could have brought those two back. CONDOR's "more shells" comes from more enemies.
   - **Marks** written by `tools/ship-marks.cjs` (it can be run again; the choice is fixed, in time order and evenly spaced, among ordinary airborne groups, never a carrier, a ground or sea group, a gun or a boss).
     - FALCON leaves out ordinary groups (`only: ['standard', 'power']`): jungle 0.2 of them, snow 0.4, harbour 0.25.
     - CONDOR meets ordinary groups again from the other side 1.1 s later (`only: ['power']`, in a block marked `POWERFUL`): farmland 0.05, jungle 0.05, city 0.1, snow 0.2, desert 0.15, harbour 0.05, fleet 0.3.
     - Not done: different kinds of group for FALCON (single file, one at a time). It has only fewer groups.
   - **Harbour's boss for FALCON** (`bossHpShip: { fast: 0.6 }`). The needle reaches only the casemates in line: 47 s against 29 s, and the boss got away in half the runs. Now 29 s, down in every run.
   - **Ships lost a level** (32 seeds a bot; HAWK from 55-diff, 40):

     | | farmland | jungle | city | snow | desert | harbour | fleet | Sum |
     |---|---|---|---|---|---|---|---|---|
     | EMBER HAWK | 1.19 | 1.51 | 1.46 | 1.15 | 2.09 | 2.35 | 2.80 | 12.6 |
     | GALE FALCON | 1.17 | 1.44 | 1.36 | 1.34 | 1.61 | 2.42 | 2.42 | 11.8 |
     | IRON CONDOR | 1.33 | 1.52 | 1.36 | 1.20 | 2.00 | 2.66 | 2.69 | 12.8 |

     Shells on screen, CONDOR: 3.0 to 7.8 on average (the cap is 14). Points (thousands): FALCON 207 to 396, about HAWK's; CONDOR 242 to 419.
   - **Whole runs** (8 credits, 3 seeds each). FALCON: you_s2 used 3, 4 and 2 continues, you_s3 0, 0 and 1. CONDOR: you_s2 5, 4 and 5, you_s3 0, 1 and 2. All reached the end. The two bots lie further apart than with HAWK.
   - **Mechanisms with each ship** (the levels' tests with `&ship=2` and `3`): all pass but one. Desert's "fire burns enemies" found no burning for FALCON under the test's side-to-side input: its narrow shot broke 2 wells in 6 runs, where HAWK broke 27 and CONDOR 95. Held under a well, FALCON burns more than HAWK (177 against 52). The wells are a choice for it, not a side effect.
   **Shots of each ship (57-shots)**, asked for by the author after 56-ships2 s1 ("fewer fans and fast shells for HIGH SPEED"). They replace the ship factors above; STANDARD's rules are unchanged (`same-rules` matches on all seven levels).
   - Marked in `eFire`'s callers: the 27 fans (`fan`, `fanK`) and 13 single aimed shells (`one()`). Heavy shells, walls, rings, sprays and the bosses' set pieces are the same for every ship; two fans whose shells are moved after firing stay as they are (`fanPlain`).
   - **GALE FALCON**: a fan of up to 3 becomes one fast shell along the aim (1.4 times as fast); a wider fan a burst of 3 along the aim, 0.08 s apart, 1.25 times as fast. ~~Every 5th single aimed shell leads the ship~~ (removed in 81-diff, the author: "the leading shells do not work well now"). Since 81-diff it also meets its own factors: rate 1.25 and speed 1.1 in both orders, more in REVERSE (`REVISION_HISTORY.md` 81-diff). Fast shells are violet and long; leading shells red-orange and short. Violet, not cyan: FALCON's own shot is pale blue.
   - **IRON CONDOR**: each single aimed shell has a second one on the same line, 0.7 times as fast. Fans stay as they are: two layers of each fan (the second 0.75 times as fast) made jungle 3.25 and fleet 3.23 with the old marks, 2.75 and 1.93 without them.
   - The ship factors are removed (both ships `diff` none). FALCON's marks are kept; CONDOR's are rewritten: desert 0.2, harbour 0.05, fleet 0.42, none elsewhere.
   - **Ships lost a level** (32 seeds a bot; fleet for CONDOR from its last setting):

     | | farmland | jungle | city | snow | desert | harbour | fleet | Sum |
     |---|---|---|---|---|---|---|---|---|
     | EMBER HAWK (55-diff) | 1.19 | 1.51 | 1.46 | 1.15 | 2.09 | 2.35 | 2.80 | 12.6 |
     | GALE FALCON | 0.91 | 1.59 | 1.58 | 1.56 | 1.95 | 2.19 | 2.86 | 12.6 |
     | IRON CONDOR | 1.30 | 1.75 | 1.84 | 1.08 | 1.84 | 2.67 | 2.92 | 13.4 |

     Shells on screen, CONDOR: 2.9 to 6.5 on average. CONDOR is hit most by its doubled single shells in city (the searchlight gyros' and lamps' bodies and shells) and jungle (the boss, tandem helicopters).
   - Not measured: whole runs with the new shots; whether the author can tell the shells apart in play.
   - Not built: shells CONDOR can shoot down (proposed with these, held until the author has played these).
6. **Done (58-rev to 65-bosses).** Extends (§5's are put in at step 2 already, checked again here). REVERSE's table. The true boss (`TRUE_BOSS_DESIGN.md`, 61-truef to 64-earnest). Every boss tuned on `you_boss` (65-bosses).
   - **Extends: done (58-ext)**, see §5.
   - **REVERSE's difficulty: done (58-rev).** The position table for REVERSE (fleet, harbour, desert, city, jungle, snow, farmland): rate 0.72, 0.75 with fans −1, 0.85, 1.2, 1.07, 1.28, 0.87. Rate only: fans +1 at city and snow made 5.8 and 5.9 ships a level. GALE FALCON gets fans +1 in REVERSE only (`SHIPS[i].diffRev`): its fans turned into fast shells had left it at 13.9 ships over the seven levels against HAWK's 18.4.
     Ships lost a level (32 seeds a bot, endless ships):

     | | fleet | harbour | desert | city | jungle | snow | farmland | Sum |
     |---|---|---|---|---|---|---|---|---|
     | Target (§2) | 1.5 | 1.8 | 2.1 | 2.4 | 2.9 | 3.4 | 4.0 | 18 |
     | Before (all at 1, HAWK) | 2.58 | 2.52 | 2.67 | 2.20 | 2.65 | 2.77 | 4.90 | 20.3 |
     | EMBER HAWK | 1.34 | 1.84 | 2.17 | 2.47 | 2.98 | 3.64 | 4.00 | 18.4 |
     | GALE FALCON | 1.86 | 1.92 | 2.53 | 2.59 | 2.72 | 2.52 | 2.31 | 16.5 |
     | IRON CONDOR | 1.56 | 1.52 | 2.50 | 2.42 | 2.91 | 3.73 | 3.42 | 18.1 |

     - FALCON is still easier in farmland and snow. In farmland HAWK is hit most by the bombers' 7-shell fans (0.88 a level) and the guns (0.50); FALCON meets those as bursts along one line and is hit by them hardly at all. What it loses there is mostly to fighters from behind (0.88), which the rate does not touch. Left as it is; the pattern work §6 asks of farmland is where it would be met.
     - **Whole runs** (8 credits, you_s2 and you_s3, 3 seeds each). Continues: HAWK 5, 4, 5 and 5, 4, 4; FALCON 6, 7 (credits ran out in snow), 6 and 4, 2, 2; CONDOR 3, 2, 6 and 1, 3, 3. 17 of 18 reached the end. Extends: fleet scores 420,000 to 500,000, so the first two come in level 1, the 3rd in level 2 or 3; with REVERSE's continues the last two are seldom reached. One set for both orders is kept (§5).
     - Not built: the patterns of §6 (enemies of later levels earlier).
   - **The true boss: built (61-truef)**, the fortress in earnest, in the fortress's place at the end of REVERSE (the author's choice; not a fight after it); `TRUE_BOSS_DESIGN.md`. CINDER WING (59-true) and SOLAR TALON (60-talon) were dropped by the author. REVERSE's flagship takes `boss` music, the true boss `final`.

   - **The bosses: set on you_boss (65-bosses)**, on the author's "tune all the bosses with this bot" (`you_boss`, fitted to the author's boss fights). Before, a boss was thinned with its level by the position table and the evening-out, and you_boss lost 0 to 0.6 ships to each boss of the normal order and 0.1 to 1 in REVERSE. Now a factor counts only while a boss is on (not the true boss): by position (`BOSS_DIFF`), by ship (`SHIPS[i].bossDiff`: GALE FALCON rate 1.3, IRON CONDOR 1.35, as they lost about 0.6 times EMBER HAWK's ships to bosses) and by ship at one boss (`bossShip` in levels.js: city, snow, desert). Health only for length: jungle 0.85, city 1.1, snow 1.25, desert 0.9.
     Ships lost to the boss (you_boss, 32 seeds a ship, `tools/boss-probe.cjs`; the mean of the three ships, target in brackets):

     | Position | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
     |---|---|---|---|---|---|---|---|
     | Normal | farmland 0.36 (0.3) | snow 0.50 (0.42) | jungle 0.63 (0.53) | city 0.75 (0.65) | desert 0.64 (0.77) | harbour 0.85 (0.88) | fleet 1.08 (1.0) |
     | REVERSE | fleet 0.77 (0.8) | harbour 1.11 (0.94) | desert 0.80 (1.08) | city 1.04 (1.22) | jungle 1.42 (1.36) | snow 1.40 (1.5) | true boss 4.02 (as it was) |

     - Fights of 21 to 40 s, the fleet 49 to 56 s. Still off: the desert boss in REVERSE (every lever at its cap there, and more health let EMBER HAWK lose it); the city boss changes in steps with the rate and hardly with the seed (one ship 1.0 in all 32 runs), so its figures are near single paths; ships differ by up to 1.4 at a boss (REVERSE's jungle: CONDOR 2.06, FALCON 0.75). EMBER HAWK let the desert boss get away in 2 and 3 of 32, CONDOR REVERSE's jungle boss in 3.
     - Whole levels, EMBER HAWK (16 seeds a bot). you_s2 and you_s3, normal: 15.6 ships (55-diff's 12.6), desert 3.47 and fleet 3.63 the most; REVERSE 27.8 (with the true boss now taken for a boss by the bots; 58-rev's 18.4). you_boss (stage as you_s3): normal 11.9, REVERSE 25.5. you_s2 and you_s3 fight bosses worse than the author does, which is why the levels rose for them most.
     - Whole runs, EMBER HAWK, 8 credits, 10 seeds a bot. Continues in the normal order: you_boss 1 to 3 (mean 2.1), you_s3 2.2, you_s2 4.6 (55-diff: you_s3 1.7, you_s2 2.7). REVERSE: the end reached by you_boss 10 of 10 (3 to 7 continues, mean 5.8), you_s3 9 of 10, you_s2 4 of 10 (58-rev: all three ships, 17 of 18).

The throwaway measurements of §3 are not designs of the shots. Steps 1 and 2 come before step 4: the author's plays of whole runs are what sets the figures.

## 8. For whoever builds it

Where things are in `main.js` (find by name; line numbers move):

| What | Where |
|---|---|
| Ships, their speed and guns | `SHIPS`, `loadShip`; read by `gatherInput` (keys, `dragTarget`, the bots' `hInput`, the autopilot) and the end of `updatePlayer` (the only `pshots.push`; `g` is the gun) |
| Enemy shells | `eFire` (101 calls, 27 of them fans through `fan` / `fanK`; `DIFF.speed` inside it, `DIFF.rate` at the counters `cd`, `gunCd`, `coreCd`) |
| The difficulty | `POS_DIFF`, `SHIPS[i].diff`, `LV.even`, `DIFF_CAP`, `setDiff`, `posNow`; the marks in `buildScript` |
| Level data, `DIFF`, table | `loadLevel`; `levels.js` `script` rows `[time, kind, ...arguments]` |
| Ships, extends, end of a run | `START_LIVES`, `EXTENDS`, `addScore`, `game.over`, `game.state = 'result'`, `showResult`, the boss's end at `game.bossDone` |
| High score | `HI_KEY`, `hiCounts`, `keepHi` (browser) |
| What a recording keeps | `runSeed`: a run `{ seed, run: order, ship, credits }`, with `from` (its first stage, 0 the first) when started from the address partway; a level on its own `{ seed, level, side, ship }` as before. The answer to CONTINUE is the third number of the input (2 yes, 3 no) |
| A run | `startRun`, `runMark`, `runLevelDone`, `contUpdate`, `runTable`; the choice `openMenu`, `beginRun`, `menuKey`; screens `drawMenu`, `drawRun`, `drawRunEnd` |
| Bots | `tools/balance.cjs`: take the ship's speed from `__proto.ship` (170 on builds without it). No memory of appearances |
| Ready-made overrides | `?lv=N`, `?side=N`; `__proto.loadLevel`, `setLives`, `setBonus` |

Tools for it: `same-rules <build>` (a saved build against the working code, all levels: STANDARD must match 51-bonus2 tick for tick; the input is at key speed, so the cap on drag does not show); `level-table` (all seven side by side, about 10 minutes); `shell-table`; `ship-probe` (the game's ships with trial tables of enemies and shells on a throwaway copy); `ship-test` (speed, shots, recording); `review-test --ship N`; `run-test` (a run's rules and screens); `run-play [bot ship order credits seed]` (a bot through a whole run, and its replay); `diff-test` (the fans, the factors and caps, the marks, positions in recordings); `bonus-balance`; `ark-times`; `run-traces` and `run-model` (§9). The first copy of §3 was not kept.

## 9. How the run, the credits and the difficulty fit together

`run-traces` records when ships are lost and points come, with endless ships (7 levels, you_s2 and you_s3, 40 seeds each). `run-model` strings these into runs, and runs into a player's way to the first clear: losses are thinned or doubled to the target of a level, score is left as it is.

**What it is good for.** It was checked against what was really played (3 ships, today's extends, passed of 20; model / `LEVEL_ORDER.md`): you_s2 farmland 3.7 / 4, snow 14 / 17, jungle 16 / 16, city 9 / 12, desert 17 / 17, harbour 18 / 19, fleet 10 / 9; you_s3 7 / 5, 19 / 18, 18 / 16, 16 / 17, 19 / 19, 19 / 18, 18 / 15. Not in it: that thinning losses is not the same as easier shells; that the score goes down with the difficulty (fewer enemies); how fast a person learns. "you_s2 x 1.5" stands for the author where they lose 1.5 to 2 times what the bots do (`LEVEL_ORDER.md`). So it compares rules; it does not set figures.

**A credit at once or from the next run.** Runs to the first clear of the seventh level (median), levels cleared in runs 1 / 2 / 3 / 4, with the player's losses going down 5% every 10 minutes:

| Targets (position 1 to 7) | Player | At once | From the next run |
|---|---|---|---|
| 1 to 3 | you_s3 | 1 (6.6) | 2 (3.8 / 6.7) |
| | you_s2 | 1 (6.3 / 6.9) | 2 (3.0 / 6.2 / 6.9) |
| | you_s2 x 1.5 | 1 (5.2 / 6.5 / 6.9) | **3 (1.6 / 3.9 / 5.8 / 6.7)** |
| 1 to 5 | you_s2 x 1.5 | 2 (4.2 / 6.0 / 6.6) | **5 (1.5 / 3.4 / 4.9 / 6.1)** |
| 1.5 to 6 | you_s2 x 1.5 | 6 | 8 (0.7 / 1.5 / 2.5 / 3.4) |
| As today | you_s2 x 1.5 | 37 | 45 |

Reading:

1. **At once** every clear pays for the next level, so the first run feeds itself and the whole game is seen in one sitting of 25 minutes. **From the next run on** each run gets about two levels further than the last: 3 to 5 runs, about an hour. It also makes a run depend only on the number of credits at its start, not on what the browser remembers of levels: one number in the recording.
2. **Today's difficulty cannot be a run**: 31 ships lost against 3 and 5 extends. 1 to 3 fits the author's aim (§2).
3. **Without continues**, 1 to 3: 11% of you_s3's runs (1% of you_s2's) reach the end, and 75% (48%) at half their losses: something to come back for, and within reach.
4. The **8 credits do nothing in the normal order** (one is added at the seventh clear): they are REVERSE's. There, with 2 more ships for the true boss, passed with 8 credits by you_s3 / you_s2 / you_s2 x 1.5: 1.5 to 4: 100 / 92 / 29%; 1.5 to 5: 98 / 81 / 13%; 2 to 6: 88 / 42 / 1%; 2.5 to 8: 49 / 8 / 0%. **No credit is added in REVERSE**, so a player who stops short has only their skill to go on: 1.5 to 4 (§2).
5. Extends: today's give 22 ships a run and make any run without continues a certainty for you_s3. Of the 5 fixed ones, 5.0 come without continues and 5.7 with 2.8 of them: losing ships on purpose for extends does not pay.

## 10. Screens **[P]**

`DEMO` (any key) → **choose**: order (shown once REVERSE is open), ship (left and right, its shot flying; the last choice stands), credits shown → the run → `STAGE CLEAR` / `BOSS ESCAPED`, then the next level's number (about 4 s in all, the ship safe) → … → end or `CONTINUE` → `GAME OVER` → the table of that ship and order, its new row blinking → DEMO. R breaks off to the choice. Every screen in the game's own 5 by 7 letters.

Not known yet: the music of a level is baked as the page opens; the next level's has to be baked during the one before without dropping frames (measure when step 2 of §7 is made).

**[D]** Ship names: **EMBER HAWK** (STANDARD, the game's own), **GALE FALCON** (HIGH SPEED), **IRON CONDOR** (POWERFUL).

To agree on when it comes up, not before: what is shown at the end of the normal order and of REVERSE; the true boss's time.

**Next (after 70-capsize, the author: "the basic parts are in place").** The screens are designed as a whole on a sheet shown to the author first: title, settings, the choice (ship; NORMAL / REVERSE), CONTINUE, GAME OVER, the tables (and whether names are entered), the demo and attract loop, and the two endings: `SCREENS_DESIGN.md`. **[D]** The bombs are removed from the game (no bomb on any screen or in the HUD). **[D]** The development keys are removed at the very end; sound and music on or off go to the settings screen.

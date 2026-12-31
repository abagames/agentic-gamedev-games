# Revision history (a record for each build that was played)

## 01-review1 (played once)

- **Recording**: `playtests/01-review1/s1/`. Replayed with `tools/replay.cjs`; all 206 hashes match.
- **Result**: seed 1, 205.8 s, score 163,600, kills 282/342 (0.82), hits 4 (contacts 0), longest chain 26, boss destroyed (about 32 s after it appeared).

### Comparison with the bots (same build, same seed, `tools/replay-stats.cjs`)

| Item | Person | human | precise |
|---|---|---|---|
| Score | 163,600 | 153,200 | 173,500 |
| Kill rate | 0.825 | 0.825 | 0.827 |
| Hits | 4 | 37 | 0 |
| Seconds to destroy the boss | 31.8 | 36.4 | 28.4 |
| Vertical distance at a kill (median) | 98px | 109px | 103px |
| Vertical position, 10% point / 90% point | 102 / 281 | 159 / 259 | 154 / 261 |
| Sideways movement | 85 px/s | 38 | 36 |
| Time with an enemy bullet within 24px | 7.2% | 25% | 18% |

**Where they sit**: the score is about midway between human and precise; the hits are close to precise. The amount destroyed and the distance at a kill are the same as the bots'; the difference is in how they avoid. The person keeps moving sideways (more than twice as much as the bots), uses the screen up to the upper part, and does not let enemy bullets come close.

### Fitting a bot (stopped after 3 attempts)

The bot is weaker than the person, so limits such as the reaction delay were kept and the judgment (look-ahead, the distance treated as dangerous) was changed. The settings are in `playtests/01-review1/s1/fit/`.

| Attempt | Change | Hits | Kill rate | Mean vertical position | Sideways movement | Enemy bullet within 24px |
|---|---|---|---|---|---|---|
| fit1 | Look-ahead 0.3→0.6 s, danger distance 14→24px | 20 | 0.67 | 241 | 45 | 17.6% |
| fit2 | Look-ahead 0.5 s, danger distance 20px, weight of the aiming position ×3 | 25 | 0.72 | 231 | 41 | 24.4% |
| fit3 | Judgment that keeps "the distance to the bullet that comes closest", danger distance 24px, forward distance 70px | 22 | 0.68 | 231 | 44 | 16.8% |
| (Person) | | 4 | 0.83 | 189 | 85 | 7.2% |

In every attempt, hits fell but the bot backed away and became timid, and the person's movement of "staying forward and continuing to drift sideways" did not appear. **What does not match**: the speed of sideways movement (about half the person's), the vertical position (40px further back than the person), the kill rate. **Reading**: many enemy bullets on this stage aim at where the player is at the moment of firing, so aimed shots miss if you keep moving. The person uses that; the bot stops directly under its target and so gets hit. The next time a fit is tried, give the bot a movement pattern of "keeping on drifting sideways near the enemy" rather than finer judgment. There is only 1 run on one seed, so every number has low certainty. The bots' default properties (human / precise) were not changed (all added properties are off by default).

### Response to requests

- "It would be better if the boss's main body took damage even before the left and right turrets are destroyed" → done in 02-bosscore (`LEVEL_DESIGN.md` §13). Adjusted to main body health 900, 90 damage to the main body when a part is broken, 45 s until it escapes.
- Bombs are suspended (since 01-review1).

### Fitting a bot, second session (compared over 0 to 170 s, before the boss)

`tools/replay-stats.cjs` gained `--until` (the range compared) and measures of the type of input (time moving sideways, length of holding sideways, length of stopping sideways, number of reversals).

**Difference in the type of input**: all of the person's input was by keys, repeating "move clearly sideways for about 0.3 s, stop for about 0.3 s" (time moving sideways 54%, hold median 0.32 s, stop median 0.27 s). The human bot "moves in very short small steps and stops long" (32%, 0.10 s, 0.40 s). The bot was built so that it could not aim for a height above 150px of the screen, but the person spent 10% of the time above 98px.

| Attempt | Change | Hits | Kill rate | Vertical distance at a kill | Sideways hold / stop | Enemy bullet within 24px |
|---|---|---|---|---|---|---|
| tap1 | "Tap type" movement (once moving sideways, continue 0.3 s; do not stop sideways for more than 0.27 s; restrain small vertical steps), up to 90px at the top. Limits as human | 37 | 0.83 | 90 | 0.30 / 0.30 s | 16.7% |
| tap2 | tap1 + relaxed limits (reaction delay 250→133 ms, oversights 30→15%, misreading ±4→±2px) | 13 | 0.79 | 79 | 0.30 / 0.30 s | 13.9% |
| tap3 | tap2 + forward distance 75→90px, a small cost on reversals, weaker vertical restraint | **7** | 0.77 | **94** | 0.30 / 0.30 s | 17.3% |
| (Person) | | 3 | 0.82 | 98 | 0.32 / 0.27 s | 6.5% |

With tap1 the type of input matched the person, but hits rose to 37. It moves the same way as the person but gets hit in execution, so the limits were judged too strict and relaxed in tap2 (the skill's procedure: "chooses the same as the person, fails in execution → relax the limit that causes it"). Stopped after 3 attempts, and tap3 was registered in `tools/balance.cjs` as **`you_s1`** (the rung fitted to the author's first play).

**What does not match**: the time with enemy bullets within 24px (bot 17% vs person 6.5%), the kill rate (0.77 vs 0.82), the score (the bot's is higher: 136,200 vs 121,600). The person avoids early and widely and keeps bullets away; the bot lets them close and slips through without being hit. Only 1 run on one seed.

### Order of the rungs (working build 02-bosscore, 5 seeds)

| Rung | Mean score | Kill rate | Hits | Boss |
|---|---|---|---|---|
| idle | 63,920 | 0.73 | 130 | 0/5 |
| sweep | 67,460 | 0.61 | 43 | 0/5 |
| human | 140,140 | 0.80 | 29.8 | 5/5 (21 to 25 s) |
| **you_s1** | 163,880 | 0.73 | **7.4** (2 to 11) | 5/5 (23 to 27 s, parts 4/4) |
| precise | 215,500 | 0.84 | 0 | 5/5 (23 to 27 s) |

The author is considerably better than human (the rung with human-like limits), with about 7 hits per run. Judgments of difficulty so far (the number of hits and so on) were based on human, so for the author they estimated it as harder than it really is. human is kept as the rung of "a player weaker than the author". When deciding difficulty, check both rungs.

## 03-soundsafe (not played yet)

- Fault fixed: the sound effects used the rules' random numbers `rnd()` (making the noise material at the moment sound was enabled, and each time an explosion sounded). Playing with sound under `?review=1` made that recording diverge in replay and unusable. The sound effects now use `Math.random`. The recording of 01-review1 matched because sound was off.
- `tools/review-test.cjs` gained the check "the replay matches even if sound is enabled partway". On the build before the fix (02-bosscore) this check made the replay diverge (at second 1); on the fixed build it matched.
- 02-bosscore has this fault too, so the next build to be played is 03-soundsafe (its contents are 02-bosscore + this fix).

## 04-sfx (not played yet)

- The sound effects were remade following `SOUND_DESIGN.md` (19 kinds, called by event name, 8 voices at once with priorities, the texture of about 7.75 kHz OKI ADPCM, the O key to switch to raw). The placeholder sounds were removed.
- The rules are the same as 03-soundsafe (C1 of `tools/sfx-test.cjs`: the first stage is run through on 2 seeds and the state hashes each second match). Pacing and bot results do not differ from 03.
- The next build to be played is this one. Judgment of the sound by ear is requested together with it (listening page `sfx.html`).

## 05-heavysfx (not played yet)

- The author's judgment on 04-sfx: "The sounds are light and short overall", "The multiplier mechanism from consecutive destruction may be removed. The related sounds too."
- The sound effects were made heavier and longer (explosion small 0.45→0.8 s, medium 0.9→1.4 s, large 1.6→2.4 s, boss destruction 3.0→4.5 s, and so on; a layer of low-end thickness, a low "thud", saturation of the whole). The hit sound was made louder so that the heavier explosions do not bury it.
- The chain and multiplier were removed (the score is the total of kill points. The HUD chain display, the longest chain on the result screen, the chain values in recordings and the chain sound were removed too). The form of play recordings changed: the chain was dropped from the elements of `log.kills`, now `[time, kind, seconds to kill, vertical distance]`, and from `log.sec`. `tools/balance.cjs` and `tools/replay-stats.cjs` now count from the end, so that they can read recordings of older builds too.
- Rules other than the score are the same as 03/04 (C1 of `tools/sfx-test.cjs`). A hit no longer costs points, but the author will add the mechanism around hits later, so it is not considered for now (the author's instruction).

## 06-sfxlevel (not played yet)

- The author's judgment on 05-heavysfx: "The sound is a little too loud, especially the destruction of medium craft", "There is no sound for shots striking enemies".
- The overall level was lowered (master 0.8→0.6, about −2.5 dB).
- The explosions fired in quick succession when a medium craft (bomber, gunship, heavy tank) is destroyed were split from the medium explosion into a short, light sound of their own (`dyingPop`), and the final large explosion was lowered slightly too. The level of the whole destruction over 0.3 s went 0.49→0.24 (in 05 it was louder than the boss's destruction, 0.36, and exceeded the output limit).
- The strike sound (`shotHit`) was added (each time an enemy, or a part or the main body of the boss, is hit; thinned to 60 ms).
- The rules are the same as 05 (only calls that make sound were added; C1 of `tools/sfx-test.cjs` shows everything but the score matches 03).

## 07-softhit (not played yet)

- The author's remarks on 06-sfxlevel: "The strike sound is metallic", "What is the sound like a charge that I hear partway through?"
- The strike sound was remade from the beating of 2 square waves (intentionally metallic) into a dry short sound: noise through a closing low-pass, with a small core.
- The charge sound is the firing warning of the line abreast (`lineCharge`). It sounds during the 0.6 s before fighters coming line abreast light their noses and fire a barrage straight down. It was explained to the author, and removed by the author's decision (08-nocharge).

## 08-nocharge (not played yet)

- The charging sound of the line abreast's firing warning (`lineCharge`) was removed (the author's decision, "remove it"). The warning is only the blinking light of the nose. 19 sound effects.
- The rules are the same as 07 (only a call that makes sound was removed).

## 08-nocharge (played once)

- **Result**: seed 1, 205.6 s, score 96,600 (no chain), kills 284/342 (0.83), hits 9 (contacts 3), boss destroyed (31.6 s after it appeared; all four parts between 182.5 and 189.5 s). In the replay all 206 hashes, one each second, match (`playtests/08-nocharge/s1/replay.json`).
- Causes of the hits: tank 2, heavy tank 1, bomber 1, gunship 1, boss 1, **contact with a fighter from behind 3** (83.3 s, 98.4 s, 155.3 s). All 3 contacts were at the times when the last craft of a group of 6 (appearing at 80 s, 95 s, 152.5 s) came.
- The author's findings: "The falling sound of the boss parts is comical and feels out of place", "If the warnings of enemies from behind are shown at the same time, I cannot tell in which order the enemies come". The contact hits agree with this finding.
- Comparison with the bots and refitting of the rung have not been done yet.

## 09-warnorder (not played yet)

- The "creak", 2 sawtooth waves falling in pitch, was removed from the sound of a boss part breaking (it was thought to sound like a cartoon fall). In its place: a heavy impact and unpitched noise of tearing metal.
- The ▲ of enemies from behind are no longer all shown at once at the start for the whole group; they are shown one at a time, 0.8 s before each craft comes (at most 2 ▲ visible at once). The sound is also a double warning for the 1st craft and a single short one per ▲ from the 2nd on (`warnNext`). How the enemies appear was not changed (C1 of `tools/sfx-test.cjs` shows everything but the score matches 03). The bots only look at ▲ within 0.6 s, so their movement does not change either.

### Fitting a bot (on the 08-nocharge recording, compared over 0 to 170 s, before the boss)

**you_s1 was already close before fitting**. Hits 7 (person 8), sideways movement 94 px/s (person 99), hold 0.30 s / stop 0.30 s (person 0.38 / 0.27), vertical distance at a kill 94px (person 94). What does not match is the kill rate (0.77 vs 0.83), the use of the upper part of the screen (vertical position 10% point 132px vs 93px), and the time with enemy bullets within 24px (17% vs 7.4%; a difference left since 01).

The properties tried are in `playtests/08-nocharge/s1/fit/` (fit1.json, fit2.json and the results). Limits such as the reaction delay stayed as in you_s1; only the judgment was changed. `tools/balance.cjs` gained how much a target is discounted by its sideways distance (`reach`, default 30 = as before) and a cost for moving backwards (`backCost`, default 0). By default both behave as before.

| Attempt | Change (from you_s1) | Hits | Kill rate | Vertical position mean / 10% point | Vertical distance at a kill | Enemy bullet within 24px |
|---|---|---|---|---|---|---|
| fitA | Danger distance 14→22px, look-ahead 0.3→0.45 s | 8 | 0.70 | 220 / 149 | 110 | 13.1% |
| fitB | fitA + also aims at enemies far to the side (`reach` 60) | 6 | 0.73 | 214 / 140 | 112 | 11.8% |
| fitC | fitB + up to 60px at the top, forward distance 80px | 7 | 0.71 | 222 / 140 | 115 | 14.0% |
| fitD | Danger distance 18px, look-ahead 0.4 s, cost of backing 80 | 3 | 0.63 | 181 / 121 | 93 | 16.4% |
| fitE | fitB + cost of backing 160 | 7 | 0.62 | 139 / 49 | 81 | 11.1% |
| fitF | fitE + up to 60px at the top, forward distance 80px | 8 | 0.64 | 145 / 54 | 82 | 13.9% |
| you_s1 | (unchanged) | 7 | 0.77 | 193 / 132 | 94 | 17.3% |
| (Person) | | 8 | 0.83 | 188 / 93 | 94 | 7.4% |

**Result**: all six ended further from the person than you_s1, so **you_s1 is not changed**. Widening the danger distance makes it avoid by backing away and lowers the kill rate, as in 01. Restraining the backing with a cost makes it go too far up and pass under ground enemies, and the kill rate falls further. The person's "staying forward, avoiding early and widely to the side, and not missing kills either" did not appear with this way of combining (choosing among 8 directions by weights on danger 0.3 to 0.45 s ahead and on the target). The next thing to try would be a design that plans avoiding and aiming separately (for example, when a dangerous bullet comes, avoid widely to the side once and then return to the target).

**Overall, including the boss** (same seed 1): person / human / you_s1 = score 96,600 / 90,100 / 96,800, hits 9 / 30 / 7, time to destroy the boss 31.6 / 21.3 / 26.1 s. you_s1 matches the author's second play well in hits and score too (the bot is 5 s faster on the boss). Both runs were on seed 1.

### A bot of a different design, tried once (`style: 'evade'`, on the 08-nocharge recording, 0 to 170 s)

The author's instruction: "Try making a different kind of bot, just once." A design that plans avoiding and aiming separately (`makeEvade` in `tools/balance.cjs`).
- **Aim**: pushes sideways 0.3 s at a time towards the column of the target, and keeps the forward position below it.
- **Avoid**: when continuing to aim would come closer than 18px to a bullet, an airborne enemy's body or a ▲ column within 0.6 s, it plans one evasion (8 directions × 3 lengths, then back to the target; it picks the one that stays furthest from bullets and dislikes backing away). An evasion is carried through while it stays safe, and replanned only when it becomes dangerous.
- Reaction delay, oversights and misreading are the same as you_s1. The settings are in `playtests/08-nocharge/s1/fit/evade1.json`.

| Item | Person | you_s1 | ev1 |
|---|---|---|---|
| Hits (contacts) | 8 (3) | 7 (1) | 8 (1) |
| Kill rate | 0.83 | 0.77 | 0.54 |
| Time with an enemy bullet within 24px | 7.4% | 17.3% | 10.7% |
| Vertical position 10% point / median / 90% point | 93 / 191 / 286 | 132 / 182 / 263 | 72 / 210 / 306 |
| Time completely stopped | 22% | 23% | 5% |
| Left-right reversals/s | 0.74 | 0.54 | 1.26 |
| Vertical distance at a kill (median) | 94px | 94px | 114px |

**Result**: keeping bullets away came closer to the person (17%→10.7%), but it kept evading most of the time (time stopped 5%), was pushed down to the bottom edge of the screen (306px) by its evasions, lost the time to aim, and the kill rate fell to 0.54. Overall it is further from the person than you_s1, so it is not adopted. **you_s1 is not changed**. As instructed, it was stopped after 1 attempt.

**Reading**: the distance at which it starts to evade (18px, up to 0.6 s ahead) is too wide, and with this stage's amount of bullets "dangerous" is always true. The person picks the dangerous bullets, evades widely once and early, and otherwise keeps aiming from the front. If this design is continued, the next candidates are to narrow what it evades to "bullets aimed at itself" or "bullets on its path", and to give priority to returning forward after evading (awaiting the author's decision). `style: 'evade'` works only when named in the properties; the existing rungs' movement does not change.

### The author mostly remembers the appearance patterns (the author's words)

This explains much of the difference from the bots. The bots respond only to what they can see. `tools/replay-stats.cjs` gained the kill rate per kind and "seconds from entering the screen to being destroyed (median)", and these were compared (the 08 recording, 0 to 170 s).

| Item | Person | human | you_s1 | precise |
|---|---|---|---|---|
| Kill rate, fighters / bombers and gunships / ground | 0.82 / 1 / 0.88 | 0.80 / 1 / 1 | 0.75 / 1 / 0.88 | 0.81 / 1 / 0.93 |
| Time to kill, fighters (s) | 0.90 | 0.83 | 0.68 | 0.82 |
| Time to kill, bombers and gunships (s) | 5.35 | 3.07 | 4.65 | 3.02 |
| Time to kill, ground (s) | **1.42** | 1.75 | 2.02 | 1.83 |

On ground enemies the person is the fastest (they may take position before the enemies appear). On bombers and gunships the person is the slowest (they may avoid the bullets first and destroy after). 1 run on one seed, so the certainty is low.

### A bot with memory, tried once (`you_mem`, on the 08-nocharge recording, 0 to 170 s)

The author's instruction: "Go ahead with 1." (a bot with memory).
- **The memory table**: while replaying the author's recording, gather the time, kind and position at which each enemy first entered the screen (`tools/replay-stats.cjs`). It remembers only ground enemies whose place of appearance is scripted (tanks, turrets, heavy tanks) and bombers and gunships (fighters move with the player, so passing their positions in that run would be more than memory). When passed to the bot, times are shifted by ±0.3 s and positions by ±12px.
- **How it is used**: an enemy remembered to appear within 1.5 s becomes a target candidate like the visible ones (weight 0.8). It moves towards that column before the enemy appears.
- Everything else (type of input, limits on reaction) is as you_s1. The settings are in `playtests/08-nocharge/s1/fit/memory1.json`, and `memTable` / `memory` in `tools/balance.cjs`.

| Item | Person | you_s1 | you_mem |
|---|---|---|---|
| Hits (contacts) | 8 (3) | 7 (1) | 4 (1) |
| Kill rate, all / fighters / ground | 0.83 / 0.82 / 0.88 | 0.77 / 0.75 / 0.88 | 0.74 / 0.70 / 0.98 |
| Time to kill, bombers and gunships / ground (s) | 5.35 / 1.42 | 4.65 / 2.02 | 2.37 / 0.68 |
| Vertical position mean / 10% point / 90% point | 188 / 93 / 286 | 193 / 132 / 263 | 166 / 101 / 247 |
| Time with an enemy bullet within 24px | 7.4% | 17.3% | 14.0% |
| Sideways movement / hold / stop | 99 / 0.38 / 0.27 | 94 / 0.30 / 0.30 | 91 / 0.30 / 0.30 |

**Result**: closer to the person in going up to the upper part of the screen (10% point 132→101px, person 93) and in keeping enemy bullets away (17%→14%, person 7.4%). On the other hand it goes too eagerly to destroy remembered ground enemies and bombers the moment they appear (ground 0.68 s, person 1.42 s; bombers 2.37 s, person 5.35 s), misses fighters meanwhile (0.70, person 0.82), and is too far forward overall (mean 166px, person 188px). Its hits are also fewer than the person's (4 vs 8). By the number of items you_s1 is closer to the person, so **you_s1 is not changed** (`you_mem` is not registered as a rung).

**Reading**: even though they remember, the author does not rush at large enemies; they wait near the column where one will come while destroying the fighters they can see. Using memory to "decide where to wait" is thought to be closer to the person than using it to "change the target" (for example, memory does not override the target, and moves it towards the coming column only when no enemy is visible or when the values are about equal; lower the weight to about 0.3).

### A bot that uses memory for "where to wait", tried once (`you_wait`, same recording, same range)

The author's instruction: "Try it." A form in which memory does not override the aim (`memMode: 'wait'`). When no visible enemy is worth shooting, it moves to the column of an enemy remembered to come within 2.5 s and waits (without changing height). When enemies are visible, memory is compared at weight 0.3, and even when it wins only the sideways position is moved. The settings are in `playtests/08-nocharge/s1/fit/memory2.json`.

| Item | Person | you_s1 | you_wait |
|---|---|---|---|
| Hits (contacts) | 8 (3) | 7 (1) | 7 (2) |
| Kill rate, all / fighters / ground | 0.83 / 0.82 / 0.88 | 0.77 / 0.75 / 0.88 | 0.73 / 0.70 / 0.88 |
| Time to kill, fighters / bombers and gunships / ground (s) | 0.90 / 5.35 / 1.42 | 0.68 / 4.65 / 2.02 | 0.78 / 6.05 / 1.70 |
| Vertical position mean / 10% point / 90% point | 188 / 93 / 286 | 193 / 132 / 263 | 196 / 133 / 267 |
| Time with an enemy bullet within 24px | 7.4% | 17.3% | 17.0% |

**Result**: the time to kill ground enemies came closer to the person (2.02→1.70 s, person 1.42), but the kill rate on fighters fell (0.75→0.70, person 0.82) and the other items are almost the same as you_s1. It cannot be called closer to the person than you_s1 overall, so **you_s1 is not changed**. Both bots are 1 run each on a single seed, and a difference of about 0.75 vs 0.70 may lie within the bots' variation.

**Summary (fitting on the 08 recording, 9 variants in all)**: neither the weights of judgment (6 variants), nor the design that separates avoiding and aiming (1), nor memory (2) exceeded you_s1 overall. The 3 points that do not match the author (going up to the front, keeping bullets away, the kill rate on fighters) cannot be explained by memory alone. The author's plays are 2 runs on one seed, so it is thought best to stop here and refit when there are more recordings (after they play on another seed). The added properties (`reach`, `backCost`, `style: 'evade'`, `memory` / `memMode`) do nothing by default.

## Working code after 09-warnorder (not saved, not played yet)

- Found: 3 appearances had been hidden by comments in the appearance table since 01-review1 (line abreast at 33.5 s and 149 s, bomber at 151 s). Cause: a `//` comment in the middle of a line. Evidence: the lines themselves, and 342 appearances per run becoming 358.
- Restored on the author's instruction. Measurements are in `LEVEL_DESIGN.md` §14. The gap from 33 s on disappeared; the 5 s gap from 69 s on remains.
- All the author's recordings (01-review1, 08-nocharge) and the fitted rung `you_s1` are from builds without these 3 appearances. The fit was not redone.
- The gadgets beside the screen, made after 09 and never saved in a build or played, were removed on the author's instruction, for the screen of a simple arcade shooter. All 50 simulated runs are identical before and after. With them went the on-screen kill rate, hits and scores per section.
- A key or click during DEMO now starts a run from the beginning, with "PRESS ANY KEY" on screen (the author's decision). So that a pause in input cannot lose a run, a run the person started is no longer handed to the autopilot.
- Not measured: how the restored appearances feel to play, and whether peak 3 is now too heavy for the author. Difficulty of the working code is uncalibrated.
- The other changes since 09 are in `HANDOFF.md`, "Present state".

## 10-newmusic (played once in full)

- Everything changed since 09 in the working code: the 240×320 HUD, the plain arcade screen, quantisation and outlines off, redrawn small enemies, ship and boss (the boss sways sideways), result jingles removed, the boss's siren, the music (stage C, boss A; plays from the start of a run), 3 appearances restored.
- Review mode: the page now opens on the autopilot, which is not recorded; the first key starts the first recorded run. Before, a run began as the page opened and always on seed 1, which is why both earlier recordings are seed 1. The seed now differs each time the page is opened.
- Purpose of the session: recordings on several seeds, to build a bot close to the author. Before the hand-over, a run flown by you_s1 (seed 777) was recorded through the review kit, replayed (199 of 199 hashes match) and compared: the same bot gives the same numbers.
- `tools/sfx-test.cjs` C1 now compares with this build.


### Session s1

- `playtests/10-newmusic/s1/`. 3 runs; runs 1 and 2 were closed after 10 s and 5 s and are not used. Run 3: seed 1692802482, 213.0 s, score 104,200, kills 325/358 (0.91), hits 10 (contacts 2), boss destroyed 36.6 s after it appeared. All 213 hashes match.
- The author on how they play: "Basically I stay forward and destroy enemies before they shoot; when a fan of bullets is fired I drop back. I also drop back to deal with enemies from behind. The compound attacks near the end are hard to avoid."
- The recording agrees. Median vertical position 98 with only enemies ahead, 216 with 5 or more bullets coming down ahead, 222 with fighters from behind. On enemies from behind they drop from about 100 to 200-306 so that the fighters overtake, and shoot them from below. Late in the stage they go round wide from edge to edge. 55% of the fighters were destroyed before firing. Hits: 1 before 110 s, 9 after; 7 of the 10 between 141 and 172 s (bomber 3, gunship 3, contact with a fighter from behind 1).
- Not acted on: whether the compound attacks near the end should be made easier (the author described them as hard, and did not ask for a change).

### Fitting a bot: `you_s2` (3 attempts, then stopped)

Method: a new design built from the author's description (`style: 'front'`, `makeFront` in `tools/balance.cjs`): forward while nothing is fired, back when a fan comes or fighters rise from behind, wide sweeps in a thick crowd, deliberate presses, and attention limited by the crowd (late, missing more, judging positions more roughly). Its numbers were found by a search that flies each candidate and compares the whole run with the recording (`tools/fit-bot.cjs`; `tools/replay-dump.cjs` writes the recording tick by tick). The distance is the mean over about 30 items of (difference / tolerance)², capped at 9; 0 is the same. It replaces the plan below (learning from single choices), which was not tried.

| Attempt | Change | Candidates × seeds | Distance while fitting |
|---|---|---|---|
| — | you_s1 | | 3.78 to 4.04 |
| front1 | The design above, from settings read off the recording | 260 × 3 | 0.84 |
| front2 | Items added (destroyed before firing, kill rates of two patterns, hits in peak 3; so not comparable with front1: front1's best is 1.93 here); target lead, stickiness, rougher judgment in a crowd | 380 × 4 | 0.96 |
| front3 | Remembered appearances as where to wait (the search found the lead 0.2, no stickiness) | 420 × 5 | 0.70 |

On 10 seeds not used in the search: front2 1.08, front3 0.95, front3 without the memory 0.85. Memory did not help, as in the earlier tries, so the version without it was registered as **`you_s2`** (this choice was made on those 10 seeds).

| Distance (mean of seeds) | you_s2 | you_s1 | human | precise |
|---|---|---|---|---|
| 10-newmusic, 10 seeds not used in the search | **0.85** | 3.94 | 5.35 | 4.46 |
| 08-nocharge (recording and build not used), 8 seeds | **1.46** | 3.65 | 5.32 | 4.25 |
| 01-review1 (recording and build not used), 8 seeds | **1.40** | 3.60 | | |

The author's own runs differ from each other by 0.81 (01 and 08) and 1.91 to 1.96 (10 and the others), so you_s2 is about as far from a run of the author as the author's runs are from each other. (The tolerances were set with those three runs in view. A mean over seeds is nearer than one run: single runs of you_s2 are 0.8 to 1.6 from 10-newmusic and 1.2 to 2.2 from 08.)

| Item (10 seeds) | Person | you_s2 | you_s1 |
|---|---|---|---|
| Hits before / after 110 s | 1 / 9 | 1.2 / 6.0 | 3.0 / 4.0 |
| Kill rate | 0.908 (0.83 in the 2 earlier runs) | 0.841 | 0.796 |
| Fighters destroyed before firing | 0.55 | 0.52 | 0.45 |
| Time with an enemy bullet within 24px | 7.9% | 9.0% | 17.1% |
| Vertical position 10 / 50 / 90% | 84 / 185 / 272 | 79 / 174 / 271 | 131 / 184 / 255 |
| Median height: enemies only / fan / from behind | 98 / 216 / 222 | 87 / 211 / 216 | 201 / 171 / 177 |
| Sideways speed, time stopped | 89 px/s, 27% | 83, 26% | 92, 24% |

**Where it is off**: the boss, as first fitted (it let the boss escape in 2 of 10 seeds); corrected below. Also: kill rate below the run fitted (within the author's earlier runs), hits after 110 s a third fewer, sideways presses shorter (0.23 s vs 0.32 s), more reversals (0.91/s vs 0.75/s), ground enemies killed faster (1.03 s vs 1.32 s), shorter distance at a kill (82px vs 88px). Fitted to 1 run.

Order of the rungs (10-newmusic, 5 seeds, hits): idle 127, sweep 40, human 31, you_s1 11, **you_s2 9.0** (4 to 14), precise 0.

### The boss fight of `you_s2` (one more attempt, on the author's instruction)

Found: in all 3 recordings the author fights the boss the same way: under it (sideways distance 22 to 28px, vertical gap 141 to 147px), dodging in small moves (moving sideways 35 to 37% of the time), never at the edges. The wide sweep of the stage was wrong there. Fix: settings of their own while the boss is on screen (`boss` in the profile; the play before 170 s does not change, 0 differences), searched on the boss fight alone (`tools/fit-bot.cjs --part boss`, 200 candidates × 6 seeds, against the mean of the 3 recordings).

| Boss fight (20 seeds not used in the search) | Author (mean of 3) | you_s2 | you_s2 before (8 seeds) | you_s1 |
|---|---|---|---|---|
| Distance | 0 | **0.63** | 4.10 | 3.90 |
| Escaped | 0/3 | 0/20 | 2/8 | 0/20 |
| Seconds to destroy | 31.7 | 29.2 | 41.2 | 24.2 |
| Hits | 0.7 | 0.75 | 0.4 | 0.2 |
| Sideways distance to the boss, vertical gap | 24, 144 | 16, 144 | 47, 153 | 25, 97 |
| Time with an enemy bullet within 24px | 15% | 14% | 12% | 31% |

Off: it stays closer under the boss than the author (16 vs 24px), and does not go as far up (10% point 211 vs 186). All 3 recordings were used, so there is no recording left to check it on; on the 01-review1 build (another boss) it is slow, 39 to 49 s against 29 s. Whole run on 10-newmusic (10 seeds): distance 0.99 (0.85 before; the items over the whole run include the boss), hits 7.0.

Memory of appearances: on the author's instruction it is not used from now on. Its code (`memTable`, `memory`, `memMode`) was removed from `tools/balance.cjs`, `tools/replay-stats.cjs` and `tools/fit-bot.cjs`; human, precise, you_s1 and you_s2 play the same as before the removal (12,779 ticks, 0 differences). The settings files of the earlier memory attempts no longer do anything.

Difficulty adjustment of the compound attacks near the end is a separate task (the author).

Difficulty: the author sits between human and precise, at you_s2. Nothing in the game was changed on this.

### Plan for the bot before the session (not followed; see the fit above)

- Weights set by hand on one run failed 9 times. Instead, learn them from the recordings: replay each run, and at every decision write down the candidate moves, what each leads to (distance to bullets, alignment with targets, height, turning back, remembered appearances) and the one the author took; fit the weights to those choices (conditional logit), with the reaction delay chosen by the fit as well.
- Judge by flying it, not by the fit: hits, kill rate, time with a bullet within 24px, vertical positions, sideways holds, seconds to kill by kind, beside the author's own run-to-run spread. Runs are held out of the fit to check it.
- Stop after three attempts and record the fit and where it is off.

## 11-lives (played 3 times)

- The level data went to `levels.js`, and the numbers of difficulty were parted into the level's own curve and one difficulty value (`DIFF`, 1 now). Evidence that nothing changed: the author's 10-newmusic run replays with all 213 hashes, 4 bot runs with 84 hashes are the same, and loading another level and back gives the same states.
- Hits became lives (the author: "lives, then invincible for a fixed time, extends by score"; the form was proposed and approved): 3 ships, 1 s without a ship, back at the bottom centre, 2.5 s invincible, bullets stay, GAME OVER at 0, no continue. No hits after the boss is destroyed. The two hit sounds became one (`playerDown`), and `extend` was added (still 18 sounds).
- Points by speed of the kill (the author: "higher the faster an enemy is destroyed after it appears; the time must be adjusted to its health and so on"). Chosen here: ×1 to ×4 in 4 steps against a time per kind and health. The boss's base went from 30,000 to 10,000 and a part from 3,000 to 1,000 (the multiplier would have made them too large a share). Points of ×2 and up float from the kill for 0.5 s.
- Measured (20 seeds, endless lives; before the change the score hardly told players apart: human 97k, you_s2 100k, precise 101k): human 168k, you_s1 168k, you_s2 177k, precise 200k at the end; at 42 s 21k, 23k, 30k, 25k. Share of ×4 kills: human 18%, you_s1 24%, you_s2 36%, precise 22%, and 37% in the author's 10-newmusic run (recomputed from its kill times). idle 64k, sweep 58k.
- With 3 lives: idle ends at 13 s, sweep 53 s, human 26 s, you_s1 140 s, you_s2 156 s (4 of 20 cleared), precise 20 of 20. The reference of stage 1 is in `LEVEL_AUTHORING.md`.
- Not measured before the session: how the author plays when a hit costs a ship. Still not judged: whether the points floating up get in the way of seeing bullets, and the two new sounds (the author sent the recording without comments).

### Session s1

`playtests/11-lives/s1/`, 3 runs, all hashes match (169, 167, 217).

| Run | Seed | End | Score | Ships lost | Extends | Kill rate | ×4 kills |
|---|---|---|---|---|---|---|---|
| 1 | 1418003214 | GAME OVER 168.8 s | 138,000 | 5 (89.9, 147.8, 152.2, 159.1, 168.8 s) | 2 (41, 105 s) | 0.84 | 32% |
| 2 | 1686862163 | GAME OVER 166.3 s | 154,800 | 5 (89.8, 147.1, 152.4, 159.2, 166.3 s) | 2 (38, 93 s) | 0.81 | 40% |
| 3 | 386026874 | Cleared, 2 ships left | 215,100 | 4 (28.0, 46.8, 145.7, 166.2 s) | 3 (39, 91, 150 s) | 0.90 | 39% |

- Play changed: in runs 2 and 3 the author flies further forward (median height 113 and 152; 185 in the 10-newmusic run), with a fan 175 (216), with enemies from behind 187 (222), destroys bombers and ground enemies sooner (1.3 to 1.8 s and 0.8 to 0.9 s; 2.0 and 1.3 s), and scores more at the same time (58 s: 49k, 55k, 57k; 134 s: 109k, 131k, 132k). It went with the points by speed, not with more care for the ships. In run 3 the boss took 42.9 s (it escapes at 45 s).
- Ships lost: 2 of 14 before 72 s, 2 of 14 in 72 to 134 s (both at 89.8 to 89.9 s, to a fixed gun), **10 of 14 in peak 3**, at 145 to 148 s (gunship and dive), 152 s (row of fighters, 2 runs), 159 s (2 runs), 166 to 169 s (3 runs).
- Was there a way out? Against the bullets and bodies as they really flew, a two-step straight move that survived existed 0.1 s before every one of the 14 losses, and the bullet that hit had been on screen for 0.4 to 2.0 s (nearest bullet, an approximation). So the losses are not from missing ways out; the times repeat (5 moments in peak 3 take ships in 2 or 3 runs of 3), so the thickest moments are the matter. Amount, for step 6.
- Prediction before the session: you_s2 with 3 lives ended at 160 s (median), 4 of 20 cleared. The author ended at 169, 166 and cleared (1 of 3).

### Where the author sits, and `you_s3`

Distance (about 30 items, 0 to the end of the run): you_s2 is 0.82, 1.66 and 2.38 from runs 1, 2 and 3 (you_s1 3.4 to 4.1); the author's 3 runs are 0.95 to 1.80 from each other. The drift towards the front leaves you_s2 outside for run 3, so it was refitted once (260 candidates × 4 seeds, from you_s2, against the mean of the 3 runs over 0 to 166 s): **`you_s3`**. On 12 seeds not used in the search 0.86 (you_s2 1.25; the author's runs 0.32 to 0.86 from their own mean). All 3 recordings were used, so none is left to check it on; on the 10-newmusic run it is farther than you_s2 (1.53 against 1.28), as it should be if the play changed.

| 3 lives, 40 seeds | Author (3 runs) | you_s2 | you_s3 |
|---|---|---|---|
| Cleared | 1 of 3 | 11 of 40 | 20 of 40 |
| End, median | 169 s | 164 s | 188 s |
| Score, median | 154,800 | 141,100 | 156,900 |
| Ships lost before 72 / 72 to 134 / 134 to 170 s | 0.7 / 0.7 / 3.3 | 0.5 / 1.5 / 2.3 | 0.1 / 0.9 / 2.5 |
| ×4 kills | 37% | 39% | 36% |
| Deaths per minute in peak 3 (endless lives for bots) | 5.8 | 5.8 | 3.9 |

**The author sits between you_s2 and you_s3**: the way of moving is you_s3's, the losses in peak 3 are you_s2's. Use both as a bracket. Off in you_s3: median height 165 against 128, sideways speed 86 against 99 px/s, kill rate 0.81 against 0.87.

Difficulty: calibrated for stage 1 on this build by this session and the bracket you_s2 to you_s3 (3 runs of one person who knows the stage). Provisional numbers were not changed.

## Working code after 11-lives (not saved, not played yet)

- The author: "The points were no problem, but what is their priority against enemy bullets?" They were above the bullets: the HUD canvas lies over the game canvas. In the 3 recordings the points overlapped an enemy bullet 0.6 to 1.0% of the time (0.1 to 0.3% for bullets within 60px of the ship). Changed: enemy bullets and the middle of the ship are cut out of the points, so nothing hides a bullet. Display only: the 3 recordings of 11-lives replay with all hashes on the working code. `tools/lives-test.cjs` checks it (the check fails without the cut).
- The author on `playerDown`: "Isn't it a little too comical?" Cause: a square-wave whine falling in pitch, the same kind of component that made the boss part's break comical in 08. Remade without pitched components (strongest spectral peak over the mean, per 66 ms: 12 to 42 before, 3 to 6 after, as in `explodeLarge` and `bossPart`). The author heard it: "OK".
- The author on `extend`: "I want a little more individual jingle." Four candidates were heard (bugle call, launch from a catapult, the cry of a hawk, the opening of the stage music); the author chose the bugle call. It has a fixed key and can clash with the music where that changes key (peak 3, boss); not heard there.

## 12-jungle (not played yet)

- The second level, the jungle river (`jungle`, opened with `?level=2`; its place in the order is not decided). Design in `LEVEL2_DESIGN.md`. New: gunboats, guns hidden in the forest, fuel dumps, a river gunboat as the boss, winding river of changing width, huts, palms, its own music (148 BPM, A Dorian, drums of toms and log drum, marimba; the boss music is shared). Plus everything after 11-lives (points cut out around bullets, new `playerDown` and `extend`).
- The author while it was being made: "Enemies in a hidden state are forbidden to attack." A first version fired from under the canopy. Now a hidden gun neither fires nor can be hit; burned out or coming out by itself, it is in plain sight for 1.1 s before its first shot (`tools/jungle-test.cjs`: over 3 runs, 66 guns, 0 shots while hidden, shortest time from showing to firing 1.08 s).
- Stage 1 did not change: the 3 recordings of 11-lives replay with all hashes, C1 agrees, the baked music is the same to the bit. (A line added for burning guns skipped the rest of a tick for a heavy tank dying; C1 found it, the recordings did not; fixed.)
- Found by measuring, and fixed: the fuel dumps burned by stray shots (9 in 10 broken by bots told to ignore them) → tougher (6→20) and 4 units farther from the bank; the boss's hull stopped every shot, so no part but the bow turret ever broke and it never left phase 1 → turrets in echelon, shots pass over the deck and count on the hull only at the bridge, phases by health; the first rest was no rest (human 7.9 deaths/min) → hidden guns fire one shot, not two, before peak 3, fewer in the village; a still player destroyed the boss → 590 health, wider sway.

| Section (20 seeds, endless lives; deaths/min) | you_s2 | you_s3 | human | Stage 1: you_s2 / you_s3 / human |
|---|---|---|---|---|
| peak 1 | 0.75 | 0.75 | 7.9 | 1.31 / 0 / 8.6 |
| peak 2 | 1.65 | 1.35 | 9.6 | 1.91 / 1.91 / 7.0 |
| peak 3 | 2.81 | 1.88 | 8.4 | 5.83 / 3.92 / 9.8 |
| rests | 0, 0.75 | 0.21, 1.0 | 4.5, 4.0 | 0, 1.5 / 0, 0.75 / 2.4, 3.0 |
| boss | 0.95 | 1.74 | 8.8 | 1.10 / 0.92 / 8.5 |
| Whole run, ships | 4 (0 to 8) | 4 (1 to 7) | 22 | 6 / 4 / 23 |
| Cleared with 3 lives | 17 of 20 | 15 of 20 | 0 | 4 / 13 / 0 |

precise 0 ships in 20 runs. The 7 pacing checks of `tools/balance.cjs` all pass (stage 1 fails 4). Boss: idle and sweep 0 of 16, human 16 of 16 (26 s), you_s2 15 (42 s), you_s3 16 (40 s), precise 16 (26 s); all three phases and nearly all parts in every run.
- **Does burning matter** (20 seeds): with trees that do not burn, hidden guns fired 62 shots instead of 48 (you_s2) and took 0.8 ships instead of 0.3 (you_s2), 1.9 instead of 1.6 (human), 0.8 against 1.05 (you_s3: no difference); kills after showing took 1.3 s instead of 0.4 s. **The decision "what to set alight" is weak for bots**: told to ignore the dumps they still broke 15 of 22 and did as well (score 205k against 209k, you_s2). Measured before the last boss changes.
- Weak: the boss takes you_s2 and you_s3 40 s (human 26 s; it escapes at 45 s); one you_s2 run in 16 let it go. Both are fitted to stage 1's boss and to a person who knows stage 1, so nothing here is calibrated. Not heard: the music. Not seen by anybody but in stills.

### The author on 12-jungle (from its look; no recording)

- "At a glance it is almost unchanged from stage 1 and the air enemies are the same. Can it be told apart more clearly?", then: "Not the look: as a level it does not feel like having come to another place." Counted (before the boss): 77% of its enemies are the same fighters, bombers and gunships as stage 1's (262 of 341; stage 1 88%); as many V formations (104 against 105); the 9 sections have the same names, order and nearly the same times; the river runs down the middle as in stage 1; the boss is again one large craft above the middle that the player meets from below. The new things are added on top of stage 1's frame. A redesign of the frame (walls, branches, changing scroll) was proposed; the author: "Not that kind of change. Without changing the skeleton as a game, make the variation with terrain and enemies." → 13-jungle2. Work on colours (a light per level, giant trees; neutral by default) was begun and left in the code unused.
- "Aren't the boats' lean and movement the wrong way round?" Yes: the boats' bows turned against their sideways movement in 97% of the ticks where both were clear; fixed (3%, at the turn of a swing; `tools/jungle-test.cjs`). The boss ran up the river stern first (its sideways lean was right); turned round, guns trained aft. 590 → 620 health against a still player.

## 13-jungle2 (played twice)

- The jungle remade with terrain and enemies, the skeleton kept (scrolling, the 9 sections and their times, the weapon, the boss). **No air enemy of stage 1 is left, and no tank; fixed turrets remain.**
  - Terrain, one place per section (`SPECIAL` in `main.js`, `ground` in `levels.js`): estuary with mangrove islets → unbroken canopy with clay paths → a great river crossed at its full width → a stone city (pyramids, courts, basins) → rice terraces → a lotus swamp → a village on the river → the enemy's camp of red earth with helicopter pads → the wide reach with the boss. The river runs down the middle only in the estuary, the village and the boss.
  - Air enemies (type `a`, `airUpdate`): a chain of pods on one winding path, down and back up (`snake`); attack helicopters that come in from the side, hang ahead and slide along with the player, with a lit nose before each burst (`heli`); seaplanes on the water and drones on the ground that take off in plain sight as the player nears and come down (`sea`, `pop`); cargo planes crossing and dropping mines by parachute that blink and burst near the player unless shot (`cargo`, `mine`); a tandem-rotor helicopter with turning streams (`tandem`).
  - Boats keep to the water by looking at the ground under and ahead of them (they ran aground where the river leaves the screen: 867 of 1,638 samples; now 0); their bows turn the way they move.
- Not changed: stage 1 (the 3 recordings of 11-lives replay with all hashes, C1).
- Tuned in four rounds: the first version was far too easy (peak 1 about 1 bullet on screen; enemies died before firing), the second too hard (peak 2 5 to 7.5 deaths/min).

| Section (20 seeds, endless lives; deaths/min) | you_s2 | you_s3 | human | 12-jungle: you_s2 / you_s3 |
|---|---|---|---|---|
| peak 1 | 1.50 | 1.88 | 5.6 | 0.75 / 0.75 |
| peak 2 | 0.60 | 1.95 | 6.8 | 1.65 / 1.35 |
| peak 3 | 3.47 | 2.44 | 9.9 | 2.81 / 1.88 |
| rests | 0.43, 0.25 | 0, 0 | 3.2, 6.5 | |
| boss | 1.85 | 2.08 | 8.6 | 0.95 / 1.74 |
| Whole run, ships | 4 (2 to 7) | 4 (1 to 7) | 21 | 4 / 4 |
| Cleared with 3 lives | 11 of 20 | 16 of 20 | 0 | 17 / 15 |

precise 0 ships (0 to 1). Boss (16 seeds): idle and sweep 0, human 16 (29 s), you_s2 15 (45 s), you_s3 16 (43 s), precise 16 (29 s).
- Checks: `jungle-test` 14, `smoke --level 1` 15, `sfx-test` 24; before the last change of numbers also `bgm-test` (both), `lives-test`, `review-test --level 1` and the pacing checks (5 of 7: human's kill rate 0.90 against 0.85, peaks' tension 2.08 times the rests' against 2.5; not run again after).
- Background brightness 0.28 to 0.34 (range 0.22 to 0.36); saturation 0.20 to 0.46 (the canopy 0.46 is over 0.41, the stone city 0.196 a little under 0.20).
- Weak: the boss takes you_s2 and you_s3 43 to 45 s, at the limit of its escape; hidden guns are fewer (17) and matter less; the second rest is hard for human (6.5/min); bots were fitted to other enemies, so difficulty is uncalibrated. Seen by nobody but in stills, music not heard.

### Session s1 (13-jungle2)

`playtests/13-jungle2/s1/`, 2 runs, all hashes match (158, 208). Run 1: GAME OVER at 157.8 s, 110,360, 5 ships (13, 28, 57, 154, 158 s: snake, helicopter, boat, mine, tandem). Run 2: cleared with 2 ships left, 128,830, 3 ships (58, 97, 115 s: boat, snake, snake), boss destroyed after 44 s by the log. ×4 kills 17 and 20% (37% on stage 1): the new craft take longer to destroy or to reach.

The author: "A few of level 1's air enemies may be put in, I think. The condition on which the parachutes the big plane drops split into bullets is hard to understand, and it hardly ever happens, so they are no threat. Where boats and seaplanes crowd, the river may need to be wider and longer." Then: "Should overlaps of ground things such as tanks and boats be a check for every level? Should middle-sized air craft be checked too, for overlapping continuously?"

| Finding | Evidence | Done in 14-jungle3 |
|---|---|---|
| Mines no threat | 74 dropped, 71 shot first, 3 burst; cargo planes destroyed 4 of 15 | One condition: 2.5 s after the drop it splits (7 or 8 bullets), wherever the player is; for the last 1.3 s it blinks faster and a ring of light closes on it. Three dropped apart at once, health 4 → 8. Bots: 37 to 41% of mines burst; cargo planes destroyed 83 to 97% (health 80 → 56) |
| Boats and seaplanes crowd | Overlapping up to 3.8 s in 4 s of play (116 to 120 s), also 12, 44 to 54, 104 to 120 s. The boats stopped at the end of the water and piled up | Estuary 42 units longer and 15 wide (9), great river 46 longer, swamp 24 longer and wider, village 22 longer and 15 wide (8); boats slower (4 → 2.4), kept apart from each other and from waiting seaplanes; appearances placed apart |
| Some of stage 1's air enemies | Chains of pods were 57% of the enemies | V and line formations, crossing, diving, from behind in place of 9 of the chains: 30% of the air enemies are stage 1's kinds, chains 29%. The limit in `tools/variety.cjs` went from 10 to 35% |
| Overlaps | `tools/overlap.cjs`, new, for every level: stage 1 none (longest 0.0 s); 13-jungle2 ground and water 79 (longest 8.3 s: hidden gun on its fuel dump; boats 7.5 s), middle-sized air 7 (3.2 s), 4 things on the wrong ground | Helicopters give way to other middle-sized craft; dumps and guns farther apart, their fire reaching farther (trees out to 9 units, vehicles within 7.5). Now none over the limits (air 1.4 s at most, of 1.5) |

## 14-jungle3 (played once in full)

- As above. Deaths/min on this build (20 seeds, endless lives, you_s2 / you_s3 / human): peak 1 1.13 / 0.75 / 4.9, peak 2 1.35 / 2.10 / 6.0, peak 3 2.16 / 1.88 / 8.3, rests 0 and 0 / 0 and 0 / 3.9 and 5.0, boss 0.96 / 1.73 / 8.6; whole run 3 / 3 / 19 ships; cleared with 3 lives 18 / 18 / 0 of 20. Easier than 13-jungle2 (11 and 16).
- Checks on this build: `overlap` (both levels), `variety` 7, `jungle-test` 14, `smoke --level 1` 15, `sfx-test` 24; just before the last two changes `smoke` 15, `bgm-test --level 1` 24, `lives-test` 16, `review-test --level 1` 7, and **all 7 pacing checks** (13-jungle2: 5). Stage 1 unchanged (the recordings of 11-lives, all hashes).
- Not done: the rungs were not refitted to the jungle; the boss was not changed (you_s2 44 s and you_s3 42 s, author 44 s once; it escapes at 45 s).

### Session s1 (14-jungle3)

`playtests/14-jungle3/s1/`. Run 1 closed after 15 s, not used. Run 2: seed 1844652400, cleared, 223,740, 5 ships lost (33, 143, 151, 170, 178 s: drone, tandem helicopter, hidden gun, boss, boss), 1 left, boss destroyed after 33.7 s, ×4 kills 32% (17 and 20% on 13-jungle2), 33 mines dropped, 14 shot, 16 burst, cargo planes 6 of 7 destroyed. All 198 hashes match.

The author: "OK. Confirm that ground enemies are never made invisible by the wreckage of destroyed air enemies. The helicopter pads on the way are often hidden by forest or enemies, so they may be deleted or cut down greatly."

- Measured with `tools/cover.cjs` (new): the same moment drawn with everything and without wreckage, smoke and fire, or plants and buildings; the pixels of a ground enemy that show.
  - In the recording (97 looks at 43 ground enemies) wreckage hid more than a quarter of one 0 times. **What hid them was plants and buildings**: the turrets of the stone city stood inside a pyramid (14% showed for 3.5 s), the drones waiting in the forest were more than half hidden in 7 of 12 looks, hidden guns that had come out showed 53%.
  - In stage 1, with a still player (enemies live long), wreckage and smoke did hide them: a turret showed 30% for 5 s (129 to 134 s), half hidden or more in 17% of looks at turrets and 25% at heavy tanks.
- Done in 15-clear: the ground under ground enemies is kept clear (`clear: true` in the level: no trees within 4 units, no giants or palms near, no building over it; hidden guns throw down a wider ring of trees); in every level no wreckage, smoke or embers and a quarter of the fire are drawn over a living ground enemy (drawing only). After it: jungle, medians 87 to 100%, wreckage 0, plants 1 of 54 looks (human) and 0 of 115 (still player, before the drawing change); stage 1 turrets 1.4%, heavy tanks 0% half hidden. What is left is explosions, for a moment. All helicopter pads of the camp were removed.

## 15-clear (not played yet)

- As above. Stage 1's rules unchanged (the recordings of 11-lives replay with all hashes). The jungle's fires and trees differ, so its runs do too.

## 16-vfx (not played yet)

- The author: "Compared with the ground, are the effects of enemies and pieces that fall on water few? Should ripples spread? And should effects that make the enemies' propulsion clear, such as rockets, verniers and wakes, and effects that make attacks clear, such as muzzle flashes, be added?" Found in the code: on the ground a large piece explodes, digs a crater, scorches, lights trees, breaks buildings, shakes and leaves wreckage; on water only a few drops rose once, whatever the size, and 402 of the 738 landings in a jungle run (160 s) were on water. A muzzle flash existed for the fighters in a row only; no enemy had exhaust. The author: water, flashes and propulsion all, the propulsion as listed (not for the chains of pods), on stage 1 too.
- Made as drawing-only effects (`vfx` in `main.js`): own lists, `Math.random`, not in the rules, the particle pool or the state hash. Turned on and off with **F**.
  - Water: rings in three sizes by the mass of what falls (pieces falling together make one set of rings), a column and drops for the largest, burning oil and floating pieces for gunboats, the boss and the largest wreckage.
  - Muzzle flashes: 0.055 s at the muzzle, white and yellow, pointing the way of the shot (a cross for rings), larger for heavier shells and the boss, one for an enemy every 0.1 s.
  - Propulsion: exhaust for fighters while they dive, come from behind or break out of a row; short streaks behind the engines of bombers, gunships and cargo planes; lifting jets and dust or rings under drones and seaplanes taking off; downwash under helicopters; V wakes behind gunboats, waiting seaplanes and the boss.
- First try: every piece and drop made rings, which looked like snow; oil under every pod. Fixed as above.
- Checks (`tools/vfx-test.cjs`, 10): the states of the rules are the same with and without (38 hashes on each level), lists and boxes within limits, effects come, brightness around enemy bullets 0.294 / 0.294 (stage 1, with / without) and 0.322 / 0.320 (jungle), no bullet's surroundings clearly brighter. `tools/cover.cjs` as before. The recordings of 11-lives replay with all hashes.
- Not judged: how it looks in motion, whether flashes are seen at all at 0.055 s, frame rate on a real GPU.

### The author on 16-vfx

"Shouldn't a muzzle flash be shown at the firing, not as a forewarning? Are the white squares water columns? They do not look like water columns." Then: "If that is so, the muzzle flash cannot be seen."

- Flashes came in the same tick as the bullets. What looked like a forewarning was the nose light of helicopters and fighters in a row, blinking white for 0.4 to 0.6 s before the shot (and, without meaning, on seaplanes and drones taking off). The flash itself could not be seen: measured by drawing with and without it, the pixels it changed were 0 (median) for pods, boats and the tandem helicopter, 6 for helicopters; it stood in the 3D scene behind the craft and under the bullets, for 0.055 s.
- The columns were stacks of boxes.

## 17-vfx2 (played once in full)

- The warning before a shot is a dim amber dot that grows; none while taking off. The flash is drawn in the topmost layer, under the enemy bullets and over everything else, 0.1 s (white and yellow for 0.05 s, then orange, shrinking), larger for large craft, turned to the middle of a fan. It changes at least 32 pixels every time (24 firings on each level; `tools/vfx-test.cjs`), and comes only in a tick with a shot (213 and 280 flashes, 0 without).
- Columns are jets: a crown of thin beads thrown up and out, falling back in arcs, over a patch of foam. The largest size needs more mass (48), rings merge more.
- Brightness around enemy bullets with / without: 0.295 / 0.294 and 0.324 / 0.320. Rules unchanged (the recordings of 11-lives, all hashes; before the last change, which turned the flash to the middle of a fan, `jungle-test` 14, `smoke` both 15, `lives-test` 16, `review-test --level 1` 7).

### Session s1 (17-vfx2)

`playtests/17-vfx2/s1/`. Run 1 closed after 5 s, not used. Run 2: seed 1271326530, cleared, 201,860, 3 ships lost (54, 151, 190 s: mine, hidden gun, boss), 3 left, 3 extends, ×4 kills 29%, boss gone 44.4 s after it appeared (beaten 2.4 s before). All 209 hashes match. The author: "ok. Is the ship properly invincible after the boss is destroyed?"

- It was not: safe only once the boss had broken up and gone, so for the 2.4 s of its breaking up a bullet still took a ship (measured: hit 0.02 s after the beating, on both levels; the earlier check looked only after that). Fixed in the working code after 17-vfx2 (not saved): safe from the moment it is beaten. `tools/lives-test.cjs` lays bullets over the ship from that moment on, with a control that is hit when the boss is not beaten. None of the author's recordings lost a ship in that time.

## 18-city (played once)

The third level, the industrial city at night (`LEVEL3_DESIGN.md`), `?level=3`.

- Nine grounds of its own (docks, tank farm, marshalling yard, old quarter, steelworks, interchange, towers, power plant, elevated road); five kinds of air enemy and the missiles; searchlights, flak, transformers, launchers; the road train, peeled car by car from the rear; the piece `city` (F sharp minor, 156 BPM).
- First measured, the light hardly mattered (lamps died in 3 s, flak fired about 35 shells a run) → more health, quicker finding, longer found. No missile hit and the cloud's drones never fired → faster missiles, drones that dive. The boss took over 45 s for you_s2 → 700 to 535 health. Human lost 2 ships in the intro, all to autogyros → slower bullets while they are new.
- The marshalling yard's rails were too light (mean brightness 0.38); the whole level was darkened to 0.21 to 0.30.
- Checks: `city-test` 14, `smoke --level 2` 15, `variety` 12 (12% of enemies shared with stage 1, 10% with the jungle), `overlap` 3, `cover` (medians 98 to 100%, nothing hidden for 1 s), `vfx-test` 16 (three levels), `bgm-test --level 2` 24, `review-test --level 2` 7; after the level was in, before the last small change to the first autogyros: `sfx-test` 24, `jungle-test` 14, `lives-test` 17, `smoke` both earlier levels 15, `bgm-test` 24. The 11-lives recordings match to the last hash.
- It also holds the safe ship from the moment the boss is beaten (made after 17-vfx2).

### Session s1 (18-city)

`playtests/18-city/s1/`. One run, seed 943203432, cleared, 186,520, 3 ships lost (96 s drone, 153 s autogyro, 157 s flak), 3 left. All 203 hashes match. The author: "The searchlights are no threat. I am hardly ever caught, and when caught nothing seems to change. So the blimp, too, seems not to attack at all. And the blimp's light and the ground searchlights cannot be told apart." And: the times caught in the recording were on purpose; in real play they would not be caught (so the 14 times found are not evidence of how often it happens).

Measured from the recording: the spot moved at 72 px/s against the ship's 170 and started at its lamp, which was destroyed after 2 to 6 s; its distance to the ship was 78 px in the median. Of 31 flak guns 21 never fired (34 shells in all): they were destroyed before the ship was found. The three blimps fired 12 shells, one of them none. The cause: what the light did was tied to guns that were no longer there.

## 19-lights (not played yet)

- A searchlight tower throws its spot ahead of it; the spot is quicker (100, 125, 140 px/s by tier; 150 while it holds) and larger (24 px), and has weight, so turning back throws it off. Held for 0.3 s, the tower itself fires down its beam every 0.36 to 0.25 s for as long as it holds; flak joins in. A beam is drawn from the lamp to its spot.
- A blimp has a cold blue fan of light that swings under it, whoever is there; touching the ship it turns red, stays on it (turning slowly) and guns fire down it. It fires a three-way every 1.5 to 1.8 s even when it has found nobody.
- Found: the beam turns red, the edge of the screen blinks red, "!" over the ship (under the bullets), a klaxon (`alarm`).
- Bots read the lights off the screen (`vis().li`, `vis().fan`) and keep out of them (`light` in a profile; 0 = takes no notice). Ten seeds, before thinning: found 9.5 times keeping out and 18.5 not (you_s3), 12.6 and 17.8 (you_s2); ships lost 8.3 and 9.8, 9.9 and 12.1; without light 4.9 and 6.0. So keeping out pays, and the light costs something even so.
- As the level had become more than half again as hard as stage 1, other enemies were thinned in build 2 and peaks 2 and 3 (two wings, five launchers, some lamps, guns, divers, the fighters from behind).
- 20 seeds, ships lost a minute: you_s2 2.08 (stage 1: 1.84), you_s3 2.28 (1.24), human 6.95, precise 0.13; peaks of you_s2 2.63, 4.95, 4.13. With 3 lives you_s2 clears 3, you_s3 0, precise 20 of 20. Uncalibrated; the author lost 3 ships on 18-city where you_s3 lost about 5 without light.
- Checks: `city-test` 16, `smoke` on three levels 15, `vfx-test` 16, `overlap` 3, `variety` 12, `bgm-test --level 2` 24, `review-test --level 2` 7, `jungle-test` 14, `lives-test` 17, `sfx-test` 24; the 11-lives recordings match to the last hash.

### The author on 19-lights

"The problem is that the attack on being found is made of ordinary bullets, and the present display of being found is too much. Being found should be told by the attack, such as a larger fast bullet in the instant of being found." And: "One is not caught until held by the light for some time; is that a little loose? If the ship is near the middle it should be found at once?"

## 20-heavy (played once)

- The blinking edge, the "!" and the klaxon are gone; the red of a light that holds the ship is about half as strong.
- A new shell (`SHELL` 4: 11 long, 3.6 radius, 235, 265, 290 px/s by tier; the usual ones are 100 to 190): a tower fires it in the tick it finds the ship, one at the ship and one at where it is going, and again each second while it holds it. A blimp sends three one after another down its fan. Flak fires one, after its 0.4 s of light. Its own sound, `heavyShot`.
- The ship is found at once within 45% of the spot's radius, and the later the nearer the rim (0.3 s there).
- Ten seeds, light on / off: ships lost you_s2 6.8 / 3.7, you_s3 6.9 / 3.0; bots that take no notice of the light 9.0 and 8.2. Found 15 to 17 times a run; keeping out no longer lowers that much (15.2 against 16.8, 16.8 against 16.0) but still saves ships.
- 20 seeds, ships lost a minute: you_s2 2.16, you_s3 2.00 (stage 1: 1.84, 1.24), human 6.51, precise 0.16 (peak 2: 1.35, not looked into); peaks of you_s2 4.50, 4.80, 4.59, over the 1.3 to 1.9 proposed. With 3 lives 2, 2, 0 and 20 of 20 clear. Uncalibrated.
- Checks: `city-test` 17 (a shot in the tick of being found), `sfx-test` 24, `smoke` on three levels 15, `vfx-test` 16, `overlap` 3, `review-test --level 2` 7, `jungle-test` 14, `lives-test` 17; the 11-lives recordings match to the last hash.

### Session s1 (20-heavy)

`playtests/20-heavy/s1/`. One run, seed 826641904, GAME OVER at 115 s, 94,240, 5 ships lost (27 s and 88 s searchlight, 115 s flak, and bodies at 58 s and 111 s). All 115 hashes match. The author: "Ok. The difficulty may be too high. Is there, for every ground searchlight, a power source that stops it when destroyed? Are there searchlights with no power source?" Later: "Would it be better if, when a transformer is destroyed, a short-circuit spark ran along the cable and stopped the searchlight?"

- There were: 10 of 24 lamps had no transformer within the screen's height, and the others only went out because they happened to be on the screen; nothing showed the connection.

## 21-power, 22-short (not played), 23-city2 (played twice)

- Every lamp belongs to one transformer, placed so that it shows no later than the lamp. A cable over the ground (and over buildings; on the ground only, the tanks hid it) with amber beads running to the lamp. With the transformer gone a short circuit runs along the cable (46 units/s), and each lamp goes out, and its face dark, as it arrives; the cable behind it goes dark. Sparks are drawing only.
- Easier: lamps fire again after 1.3 s, shells 220, 245, 265 px/s, flak every 2.2 s, slower autogyros, a wing less in peak 1, two troopers less in peak 2.
- precise lost a ship in peak 2 in most runs: a flak gun 16 px from the ship fired the large shell at point-blank. A large shell is not fired at a ship closer than 60 px. Since then precise loses 0.
- 20 seeds, ships lost a minute (stage 1): you_s2 1.53 (1.84), you_s3 1.38 (1.24), human 5.42, precise 0 (0); peaks of you_s2 3.00, 3.30, 3.38 and you_s3 0.94, 3.15, 3.19. With 3 lives 11, 12, 0 and 20 of 20 clear (stage 1: you_s2 4, you_s3 19 of 40 seeds). Uncalibrated.
- Checks on 23-city2: `city-test` 19, `smoke --level 2` 15, `vfx-test` 16, `overlap` 3, `sfx-test` 24, `review-test --level 2` 7; on 22-short also `variety` 12, `jungle-test` 14, `lives-test` 17, `smoke` on both earlier levels, `cover` (medians 99 to 100%). The 11-lives recordings match to the last hash.

### Session s1 (23-city2)

`playtests/23-city2/s1/`. Run 1: seed 1882158724, GAME OVER at 97 s, 90,480, 5 ships lost (autogyros 2, flak, searchlight, trooper). Run 2: seed 93112575, cleared, 176,420, 1 ship lost (searchlight, 16 s), 5 left, boss 29.3 s. All 292 hashes match. The author: "ok".

- 6 ships in 291 s, 1.2 a minute (you_s3 1.38, you_s2 1.53): the author sits about at you_s3 here, with a wide spread between the two runs.
- Found 6 and 9 times, from which 2 of the 6 ships (a searchlight each time) and 1 to flak were lost: the light is met and costs something.
- Every transformer reached was destroyed (11 of 11 and 17 of 17; 18-city 4 of 5, 20-heavy 3 of 3), while 6 of 16 and 14 of 24 lamps were. Going for the transformer may always be the best choice; whether it is a decision is not known. The author said nothing on it.

## 24-snow (not played), 25-snow2 (played three times)

The fourth level, the frozen land (`LEVEL4_DESIGN.md`), `?level=4`.

- Nine grounds (pack ice, snow forest, frozen lake, station, glacier, braided river, quarry, air base, bay); ice (terrain type 9) that breaks under what falls and blows up, with what stands on it; six kinds of air enemy of its own; sledges, ammunition sledges, submarines; the walker, brought to its knees by its legs; the piece `snow` (C minor, 162 BPM). 10%, 10% and 5% of its enemies are shared with the three earlier levels.
- Found and fixed while measuring: the background was too bright (0.38 to 0.55, now 0.28 to 0.35); breaking ice changed nothing (4 sinkings a run) → more and tougher sledges, the ammunition behind them, larger holes, holes from small pieces; idle destroyed the boss (it stood over the player) → it sways wider; the submarines of the boss's escort took the most ships → removed; ski planes landed on sledges and water, sledges drove into water by themselves (3 a run).
- Ice on / off, 12 seeds (before the last change of the boss's health): sinkings 8.5 to 10.3 a run / 0; shells fired by sledges 68 to 75 / 79 to 83; ships lost you_s2 3.8 / 4.5, you_s3 3.8 / 5.0. Bots that prefer the ammunition (4.1, 4.5) or take no notice of it (3.8, 4.5) did not differ from that beyond noise. On 25-snow2 (12 seeds): ice off 4.8 / 5.6 (you_s2 / you_s3), on 2.9 / 4.2, prefer 3.7 / 4.9, take no notice 5.1 / 5.9; shells from sledges with prefer 62 and 66 against 78 to 84: taking no notice of the ammunition seems to cost a ship or two, but the samples are small and preferring it above all gains nothing more.
- Checks on 25-snow2: see the end of `LEVEL4_DESIGN.md` for the figures of 24-snow; `snow-test` 15, `smoke --level 3` 15, `sfx-test` 24, `vfx-test` 20 (four levels); on 24-snow also `overlap` 3, `variety` 17, `bgm-test --level 3` 24, `review-test --level 3` 7, `city-test` 19, `jungle-test` 14, `lives-test` 17, `smoke` on the three earlier levels 15, `cover` (medians 99 to 100%). The 11-lives recordings match to the last hash.

### Session s1 (25-snow2)

`playtests/25-snow2/s1/`. Three runs, all GAME OVER: 136 s (107,160), 88 s (71,470), 140 s (132,280); 14 ships lost in 364 s (submarine 3, delta glider 3, tilt-rotor 3, sledge 2, interceptor 2, one of them its body; wire disc 1). All 366 hashes match. The author: "When the ammunition is destroyed the ice around breaks in an instant; is it hard to see that the tanks are caught in it?"

- It was: two or three sledges vanished in the very tick of the blast (43.35 s of run 3: three). The ice turned into water at once and what stood on it was removed without a motion.
- 2.3 ships a minute, twice what you_s2 and you_s3 lose there (1.04, 1.15): the bots underrate this level for the author. Left as it is (the order of work: difficulty after the order of the levels), and noted.

## 26-sink (played twice)

- A large break runs out: cracks first (0.3 s), then the ice falls in ring after ring (15 units a second, to 14 units), plates thrown up along its edge. Sledges stop while it goes under them. What has no ice left tips over and goes down in 1.25 s; it is out of the fight, and its points show, from the first moment. The blast does no direct harm on ice, so that only the ice does it.
- 20 seeds, ships lost a minute: you_s2 1.30, you_s3 1.50, precise 0; peaks of you_s2 2.06, 3.00, 2.34.
- Ice off / on, 12 seeds: you_s2 5.0 / 4.7, you_s3 5.5 / 4.2; sinkings 7.0 and 8.2 a run; bots that prefer the ammunition 5.0 and 5.9, that take no notice 4.5 and 5.0: no difference to be seen.
- Checks: `snow-test` 16, `smoke` on four levels 15, `vfx-test` 20, `overlap --level 3` 3 (things that are sinking no longer counted), `sfx-test` 24, `review-test --level 3` 7, `city-test` 19, `jungle-test` 14, `lives-test` 17; the 11-lives recordings match to the last hash.

### Session s1 (26-sink)

`playtests/26-sink/s1/`. Two runs, both GAME OVER: 82 s (62,430), 150 s (118,630); 9 ships lost in 233 s (2.3 a minute, as on 25-snow2). All 234 hashes match. The author: "The ammunition may reach much further. And is the effect hard to see because the first ammunition is not on ice?"

- The first two ammunition sledges were broken at the top edge of the screen (y 5 and 14; y 78 and 111) with no sledge left near, the third (29 s) stood on the forest floor; the first sinking was at 44.8 s. Of 18 ammunition sledges 5 were on land; 6 sledges sank in two runs.

## 27-ammo (played twice)

- The reach is 20 units (from 14; about two thirds of the screen's width), running at 20 units a second. Ammunition caught in another's break goes up too.
- A sheet of ice (radius 22) lies under every group, whatever the ground is: frozen ponds in the forest, on the air base, among the gravel. The first group has three sledges. Ammunition cannot be hurt until it is 46 px into the screen.
- Sinkings 16 to 21 a run (from 7 to 8). Ice off / on, 12 seeds: ships lost you_s2 5.0 / 4.3, you_s3 6.4 / 5.7; shells fired by sledges 97 / 74, 100 / 82 (58 and 64 for bots that prefer the ammunition, whose losses, 4.5 and 4.1, are not clearly lower than the 4.1 and 4.2 of those that take no notice).
- 20 seeds, ships lost a minute: you_s2 1.05, you_s3 1.53, precise 0. The author lost 2.3 a minute on the two builds before: the level is to be looked at again for difficulty.
- Checks: `snow-test` 17, `smoke` on four levels 15, `vfx-test` 20, `overlap --level 3` 3, `sfx-test` 24, `review-test --level 3` 7, `city-test` 19, `jungle-test` 14, `lives-test` 17; the 11-lives recordings match to the last hash.

### Session s1 (27-ammo)

`playtests/27-ammo/s1/`. Run 1: seed 1625119178, GAME OVER at 150 s, 133,430, 5 ships lost. Run 2: seed 697699975, GAME OVER in the boss fight at 174 s, 170,650, 6 ships lost. All 325 hashes match. The author: "Slightly harder than the other levels. Is it strange that the boss can move with its legs destroyed? Raise the legs' health, and have it not move once two are destroyed?"

- 2.0 ships a minute (2.3 on the two builds before). Over the 7 runs of three builds, a minute: peak 1 3.2, build 2 2.3, peak 2 5.4, peak 3 4.4, boss 8.5 (14 s only, 2 ships). In both runs of this session a diving fighter took a ship at 110 s; over the three sessions tilt-rotors took 6, interceptors 6 (one by its body), sledges 6.
- The two legs the author broke went at 164.2 and 167.2 s, 3 s apart.

## 28-kneel (not played yet)

- The walker with two legs broken does not move over the ground any more; the scroll stops with it (`scrollV`), and goes on when it is destroyed or its time is up. One leg broken, it limps. Legs 46 → 75 health each, body 440 → 400. The denser fire of phase 3 depends on its health only (with three legs broken it used to begin as well, so that breaking legs was punished). Legs that are left stamp where they are.
- The sledges of the escort became interceptors: sledges would have stood on the screen for as long as the scroll does (seen in a trial, under the walker).
- Easier: 2 fighters instead of 4 dive at 107.5 s; the tilt-rotor's aimed pairs every 1.25 s and, before peak 3, one speed of shells; interceptors fire one shell in peak 3 too.
- 20 seeds, ships lost a minute: you_s2 1.06 (27-ammo 1.05), you_s3 0.68 (1.53), precise 0; you_s2 peaks 2.44, 2.70, 1.59, boss 0.50. The boss falls in all of them, at 25 to 31 s on average (about 40 s before); the walker kneels after 9 to 14 s. Bots have been optimistic for the author here, so the difficulty is uncalibrated until it is played.
- An idle bot kept alive destroys it at 46.5 s, as it is left behind; it loses 10 ships on the way. With `sweep` it gets away.
- Checks: `snow-test` 20, `smoke` on four levels 15, `vfx-test` 19 of 20 (below), `overlap --level 3` 3, `review-test --level 3` 7, `sfx-test` 24, `city-test` 19, `jungle-test` 14, `lives-test` 17; the 11-lives recordings match to the last hash.

## 29-flash (played twice)

- `vfx-test` failed on 28-kneel: a tilt-rotor's row of shells starts 66 px beside it, and its flash was drawn there, off the screen when it is near the edge (0 pixels; 27-ammo had the same fault, which the test's run had not met). The flash of the row now stays on the craft. Drawing only; the rules are those of 28-kneel.

### Session s1 (29-flash)

`playtests/29-flash/s1/`. Run 1: seed 583382068, GAME OVER at 139 s, 153,060, 5 ships lost. Run 2: seed 482741317, cleared, 155,570, 3 ships lost, 2 left, the boss in 29.6 s without a loss (legs at 5, 11, 17 and 23 s). All 333 hashes match: 8 ships in 332 s, 1.4 a minute (2.0 on 27-ammo, 2.3 before). The author: "The test of the ammunition being inside the screen is too strict; shots do not hit for too long. Are the boss's attacks not like those of the boss of the level before?"

- The ammunition was passed through for the 46 px from the top, about 1.8 s of its way on the screen.
- They were: of the walker's attacks the aimed three-way (150 px/s) is the first of the road train, the stream that sweeps over the ship from the open core is its last, and rings and aimed shells one behind another are in the fortress, the gunboat and the train.

## 30-crack (played once)

- Ammunition can be hit from 10 px into the screen.
- All of the walker's attacks were replaced, two by its own mechanism. **Cracks**: a stamp runs a crack through the ice, past the ship on one side; 0.8 s later it bursts and throws shards level to both sides, one row at the height the ship was. Nothing comes out of open water or within 28 px of the ship, so a hole takes rows away. **Bow guns** (walking): two columns straight down, a fence under the body between the left legs and the right ones. **Rain** (kneeling): the open core throws its fire up and it falls in an arc (shells with gravity, `b.g`), from one side of the screen to the other, then back; two at once below 35% of its health.
- 20 seeds, ships lost a minute: you_s2 1.04 (boss 1.15), you_s3 0.87 (boss 1.00), precise 0; the boss falls in all, 21 to 28 s on average. Bots do not see cracks before they burst.
- Checks: `snow-test` 21, `smoke` on four levels 15, `vfx-test` 20, `overlap --level 3` 3, `sfx-test` 24, `review-test --level 3` 7, `city-test` 19, `jungle-test` 14, `lives-test` 17; the 11-lives recordings match to the last hash.

### Session s1 (30-crack)

`playtests/30-crack/s1/`. One run: seed 487606976, cleared, 184,630, 4 ships lost (wire disc, interceptor, the walker 2), 2 left, the boss in 28.6 s. All 193 hashes match: 1.2 a minute, as on 23-city2. The author: "ok. Would it be better if enemies with some endurance showed fire from their hull as their health falls? And sparks where the player's shots strike?"

## 31-wounds (accepted)

The author: "ok".

Drawing only; the rules are those of 30-crack (200 s of one seed, and the 11-lives recordings, agree to the last hash).

- Before: two sparks of about one pixel a shot, hidden inside tall craft, on the bosses' parts at the middle of the part and not where the shot struck; smoke or fire only on some kinds (bombers, heavy tanks, blimps, tilt-rotors, parts of bosses).
- **Strikes** (`vfx.hit`): a short burst where the shot struck and sparks thrown back, hotter as the enemy's health falls. A shot that does no harm (the standing walker's hull, the road train's front cars) gives only pale sparks that skid aside.
- **Wounds** (`vfx.woundsOf`): enemies of 20 health and up, and every boss and part, smoke from 65% of their health, burn from 45%, and from 25% burn in more places and throw sparks; up to 4 places, each fixed to its voxel until that is chipped off.
- The first trial's smoke was nearly black and covered the flames; it is grey and smaller now, downwind of the flames, and the flames are drawn in front.
- Checks: `vfx-test` 22 (two new; brightness around enemy shells now counts the wounds too), `snow-test` 21, `smoke` on four levels 15, `sfx-test` 24, `review-test --level 3` 7, `city-test` 19, `jungle-test` 14, `lives-test` 17.

## 32-desert (not played), 33-desert2 (played twice)

The fifth level, the desert mine (`LEVEL5_DESIGN.md`), `?level=5`.

- Nine grounds (dunes, mesas, a salt flat, an oasis, an oil field, evaporation ponds, solar panels, a launch site, a sand sea); wind that bends the enemy's shells, gunners who allow for it, wells whose flame lies downwind and eats shells; six kinds of air enemy of its own; raiders; the sand drill, cut car by car, with attacks none of the earlier bosses has; the piece `desert` (A minor closing on E, 152 BPM). 6% to 10% of its enemies are shared with each earlier level.
- The candidate's chained explosions were dropped for the wind (a fourth "break the weak point and what is near goes with it").
- Found and fixed while measuring: dunes and mesas were too busy, salt and ponds too bright; wreckage of teal craft stayed too vivid (`look.dead`); the flame was a row of slabs; the second rest was the deadliest section (6 a minute: craft left over from peak 2); the boss vanished when its head left the screen for 0.3 s; `precise` lost ships only to raiders firing at point-blank (the 60 px rule); raiders ran into wells and each other; sails came from downwind when the wind turned as they came; the quiet segment of the music was louder than the ordinary one.
- Checks on 33-desert2: `desert-test` 20, `smoke --level 4` and `--level 2` 15, `overlap --level 4` 3, `bgm-test --level 4` 24, `cover --level 4` (medians 99 to 100%); on 32-desert `smoke` on the other levels 15, `variety` 22, `vfx-test` 26 (five levels), `snow-test` 21, `city-test` 19, `jungle-test` 14, `lives-test` 17; the 11-lives recordings match to the last hash.

### Session s1 (33-desert2)

`playtests/33-desert2/s1/`. Run 1: seed 610589284, GAME OVER at 161 s (the boss's arrival), 140,750. Run 2: seed 1689756536, GAME OVER at 156 s, 128,750. 5 ships lost in each (raiders 4, whirligigs 2, pods 2, ornithopter, great ornithopter), 1.9 a minute (you_s2 1.04, you_s3 1.00); the boss was not fought. 19 and 21 wells blown, 252 and 218 shells eaten. All 317 hashes match. The author: "The line effect of the side wind should be weaker, fainter or fewer. What is the motif of the air enemy that crosses sideways and shoots down?"

- The motif (a sand yacht, flying) could not be read: a vehicle of the ground in the air.

## 34-wind (not played yet)

- Drawing only: the streaks are fewer (about 2 in 5), shorter and only a little paler than the ground under each. On four screens the pixels they change fell from 1600 to 2230 to 300 to 730, their mean difference from 45 to 48 to 28 to 34 (of 255).

## 35-glider (played once)

- The author chose (of a hang glider and a yacht on the ground) the hang glider: a shallow wing of striped cloth with the pilot behind its trailing edge. Its way and shells are as before; its hit area is 11 by 13 px from the middle (12 by 10) as the wing is seen lengthwise, so the rules change (recordings of 34-wind are replayed there).
- A craft's motif must be of the place it moves in and be seen from straight above; a sail set up and down is a line.
- 20 seeds, ships lost a minute: you_s2 0.72, you_s3 0.97, precise 0.
- Checks: `desert-test` 20 (its check of the cut now keeps the cars whole until then: a car had been shot off by chance before it), `smoke --level 4` 15, `overlap --level 4` 3, `sfx-test` 24, `review-test --level 4` 7, `vfx-test` 26; the 11-lives recordings match to the last hash.

### Session s1 (35-glider)

`playtests/35-glider/s1/`. One run: seed 851391565, GAME OVER in the boss fight at 175 s, 156,000, 5 ships lost (raiders 2, ornithopter, hang glider, the drill): 1.7 a minute. 21 wells blown, 236 shells eaten; the drill was cut at its fifth car (25) at 172 s. All 175 hashes match. The author: "ok. After the game is over the ship's shots keep coming."

## 36-over (not played yet)

- They did, on every level: when the second without a ship had passed after the last one, the (unseen) ship moved and fired again. It does neither any more. Nothing changes before the end of a run.
- Checks: `lives-test` 18 (no shot after GAME OVER), `desert-test` 20, `sfx-test` 24, `review-test --level 4` 7, `smoke` 15; the 11-lives recordings match to the last hash.

## 37-raider (played once)

- Raiders took 6 of the author's 15 ships in the three runs of 33-desert2 and 35-glider; the author chose to lower them now. One shell each in peak 3 too (two before), every 2.0 to 2.6 s (1.3 to 1.8): 0.9 shells a raider (1.4 to 1.6 when the level was first measured). Of the ships of you_s2 and you_s3 (12 seeds) raiders take 4.
- 20 seeds, ships lost a minute: you_s2 0.92, you_s3 1.11, precise 0 (35-glider 0.72, 0.97, 0): the bots' totals did not fall.
- Checks: `desert-test` 20, `smoke --level 4` 15, `overlap --level 4` 3, `lives-test` 18, `sfx-test` 24, `review-test --level 4` 7; the 11-lives recordings match to the last hash.

### Session s1 (37-raider)

`playtests/37-raider/s1/`. One run: seed 1639054635, cleared, 201,300, 5 ships lost (great ornithopter 2, whirligig, the drill 2), 1 left, the boss in 44.8 s (it goes at 45). All 209 hashes match: 1.4 a minute (1.9, 1.7 before). No ship to a raider. The author: "ok".

- The author cut the drill at its fourth car (180 s), then the third, second and first one after another, and the head alone lasted 16 s more.

## 38-harbour, 39-harbour2 (not played yet)

The sixth level, the harbour and the fleet (`LEVEL6_DESIGN.md`), `?level=6`.

- Nine grounds (a container port, a shipyard, the roads, a fishing village, oil jetties, a reef, a naval base, a stormy sea, a sound with kelp); destroyers that list and capsize; carrier barges, torpedo boats; six kinds of air enemy of its own; the battleship across the screen, opened casemate by casemate, with weaving tracers, airbursts and a slanting wall; the piece `harbour` (G major, 168 BPM; B minor since 40-harbour3).
- Found and fixed while measuring: no destroyer capsized at first (shots hit the hull before the guns; then both sides were always hit together by the fan) → shots pass over the deck, and a listing ship goes over in 4.5 s unless its other side is hit; the boss fell in 21 s, to an idle player in 31 s → more health; fighters appeared on screen with their barge; a great flying boat left over from peak 1 made the rest deadly; barges drifted ashore; racers were 61% of the enemies by the old count → fewer, and `variety` counts strings, barges, pairs; water too saturated and spotted.
- Checks (39-harbour2: `harbour-test`, `smoke --level 5`, `overlap`, `sfx-test`, `review-test`, `desert-test`, `lives-test`, the recordings; the rest on 38-harbour): `harbour-test` 19, `smoke` on six levels 15, `overlap --level 5` 3, `variety --level 5` 27, `bgm-test --level 5` 24, `cover --level 5` (medians 99 to 100%), `sfx-test` 24, `review-test --level 5` 7, `desert-test` 20, `snow-test` 21, `city-test` 19, `jungle-test` 14, `lives-test` 18, `vfx-test` 30 (six levels); the recordings of 11-lives and of 37-raider (the desert) match to the last hash.

### Session s1 (39-harbour2)

`playtests/39-harbour2/s1/`. Four runs: GAME OVER at 122 s (145,300), 104 s (153,160), 168 s (234,060), and cleared (275,040, 6 ships lost, 1 left, the boss in 46.4 s). 22 ships in 604 s, 2.2 a minute (you_s2 1.36, you_s3 1.15): racers 5, destroyers 4, bouncing bombs 3, gunships 2, divers 2, line fighters 2, the battleship 2, others 2. All 608 hashes match. The author: "The music is too bright and does not fit. When its side is destroyed the boss attacks with nothing any more. Do the three-way mines behind the middle-sized craft sometimes fire from off the screen?"

- Every one of the 32 destroyers seen was capsized, with 54 guns broken: the mechanism works and is used; whether it is hard enough to be a decision is another matter.
- The last casemate fell at 184.9 s and the boss at 206 s: 21 s without a shot (three holes silenced the turrets).
- Mines burst and fired off the sides of the screen (24 shells in 6 trial runs, up to 8 px outside); so did the ends of the great flying boat's volleys (24). Of the other levels only crossing fighters fire 3 or 4 px outside.

## 40-harbour3 (played twice)

- The boss: the turrets are never silenced; the more it lists towards the ship the better they bear (2.1, 1.8, 1.5 s, from five holes two at a time). Holes burn: one in sight flares for 0.5 s and throws five shells in a ragged cone (3.2, 2.0, 1.2 s). Hull 620 → 480 health.
- Mines off the screen burst without firing; the flying boat's shells start on the screen. Racers fire at every other corner.
- Music: B minor, 164 BPM, low brass over a heavy march (was G major).
- 20 seeds, ships lost a minute: you_s2 1.14 (boss 1.35, 34 s), you_s3 1.02 (1.30, 33 s), precise 0.02.

### Session s1 (40-harbour3)

`playtests/40-harbour3/s1/`. Run 1: GAME OVER at 122 s, 198,880, 6 ships lost. Run 2: cleared, 223,980, 5 lost, 1 left, the boss in 43.8 s. 11 ships in 330 s, 2.0 a minute (destroyers 2, the battleship 3, others one each). 14 of 15 destroyers that went down capsized. All 331 hashes match. The author: "ok. When several of the craft on the carrier are left, do they overlap after taking off?"

- They did: in 9 trial runs without shots 111 pairs overlapped, up to 3.2 s, and 310 s in all: each counted its own time from its own place on the screen, so the rear ones left first, all looped the same way, and all came down the same column.

## 41-deck (not played yet)

- The foremost leaves first, one every 0.85 s; they loop to the left and right by turns, come down in columns of their own, and give way to each other. Overlapping pairs: 0.

## 42-side (not handed over), 43-side2 (played once)

A trial of a little horizontal scroll, on stage 1 only (`side: 16` in the level's data; `?side=N` overrides it on any level, 0 to 40; 0 is the fixed screen). The author: "a little horizontal scroll, usual in vertical shooters, had not been put in"; it is tried before the seventh level because what it touches is shared code, and difficulty is adjusted after both.

- The field is wider than the screen by 16 px on either side (272 px); the view stays 240 x 320 and goes with the ship: 16 px at the edge, eased (8 a second, at most 1 px a tick). Everything that was a place "on the screen" is now a place of the field; what is in sight is asked of `inX`. The ground is generated wider, at the same cells as before inside; craft from the sides come from further out. A recording keeps the width in its seed (`side`); without it a recording replays at width 0, so recordings of earlier builds still match to the last hash.
- Bots took 10 to 230 px as the ship's reach: at 16 px you_s2 lost 3.08 a minute (1.78 at 0). With the reach read from the game (`xr`): 20 seeds, ships lost a minute, you_s2 1.78 / 1.85 / 1.85 and you_s3 1.24 / 1.26 / 1.38 at 0 / 8 / 16 px, precise 0.
- To be done when it goes to the other levels: mines of the jungle (147 shells in 6 runs, up to 30 px out of sight) and the tilt-rotor's rows in the frozen land (24, up to 28 px) start out of sight at 16 px. Everything else fires in sight.
- Checks: `side-test` 10 (new) on levels 1, 3, 5 and 6 (9 on 2 and 4, see above), `smoke --level 0` and `--level 5` 15, `overlap --level 0` 3, `review-test` 7, `lives-test` 18, `sfx-test` 24, `harbour-test` 21, `desert-test` 20, `snow-test` 21, `city-test` 19, `jungle-test` 14; the recordings of 11-lives and 37-raider match to the last hash.

### Session s1 (43-side2)

`playtests/43-side2/s1/`. One run of stage 1 at 16 px: cleared, 173,500, 4 ships lost (fighters from behind 2, gunships 2), 2 left, the boss in 37.2 s: 1.1 a minute. All 212 hashes match. The author: "ok. Go on with the other levels."

## 44-side3 (not played yet)

- The field is 16 px wider on either side on all six levels. A mine whose fuse ends out of sight splits without shells, and a tilt-rotor's row starts only where it can be seen. The marks of what comes from behind stay on the screen. Where the rules aimed within 10 to 230 px they aim within the field. At width 0 all of it is as before.
- 20 seeds, ships lost a minute, width 0 → 16 (you_s2; you_s3): stage 1 1.78 → 1.81; 1.24 → 1.38. Jungle 1.26 → 1.08; 1.00 → 0.88. City 1.62 → 1.56; 1.58 → 1.43. Snow 1.04 → 1.13; 0.87 → 0.85. Desert 0.92 → 0.76; 1.11 → 0.95. Harbour 1.22 → 1.13; 0.92 → 1.20. precise 0 to 0.02.
- The boss of the jungle is the slowest for these rungs (44 s, not destroyed in 3 of 20 runs of you_s2 at 16 px and 2 at 0): to be looked at with the others.
- Checks: `side-test` 10 on six levels; `harbour-test` 21 (its check of the screen's edges goes with the camera), `jungle-test` 14, `city-test` 19, `snow-test` 21, `desert-test` 20, `smoke` on six levels 15, `overlap` on six levels 3, `review-test` (levels 1 and 6) 7, `lives-test` 18, `sfx-test` 24, `vfx-test` 30; the recordings of 11-lives, 37-raider and 43-side2 match to the last hash.

## 45-fleet (looked at by the author)

The seventh and last level, the air fleet (`LEVEL7_DESIGN.md`), `?level=7`.

- Nine grounds (heaped cloud, broken cloud, a sheet, a tanker's deck, thunderheads, high streaks, a carrier's deck, a canyon of cloud, the flagship's hull); no ground to fall on; squadrons under a commander; six kinds of air enemy of its own besides commanders; deck guns; the flagship, flown over from stern to bridge with three stops, with breathing arcs, lattices, turning shells and orbits; the pieces `fleet` (C# minor, 172 BPM) and `final` (D minor, 166 BPM).
- Found and fixed while measuring: clouds looked like rock; a part model was lost in another's (parts of one boss that stand in the same place need a model each); the commander fell in 2.6 s every time, then (tougher, avoiding the ship's column) mostly after its squadron was gone, and shield bearers fired too much → between the two; wreckage hung over the edges of decks; `smoke` and `bgm-test` took the boss to end by 245 s and to have the common piece.
- Checks: `fleet-test` 19, `smoke` on levels 1, 6 and 7 15, `overlap --level 6` 3, `variety --level 6` 32, `bgm-test` (levels 1 and 7) 24, `side-test` (levels 1 and 7) 10, `cover --level 6` (medians 100%), `sfx-test` 24, `review-test --level 6` 7, `lives-test` 18, `harbour-test` 21, `desert-test` 20, `snow-test` 21, `city-test` 19, `jungle-test` 14, `vfx-test` 34 (seven levels); the recordings of 11-lives, 37-raider and 43-side2 match to the last hash.

The author: "The craft look poorer than those of stage 1 and others, and their colours do not agree. The clouds are not good either. Can it be done without clouds, as a night view and decks in the air? And there must be no shadows on the night view." Later: "The enemy's shadows must not fall on the night view."

- Seen side by side (stage 1's fighter, bomber, gunship and fortress against these): those have bands of light and shade, seams and ribs, engine pods and little red; these were flat green areas with gold, silver and navy scattered over them.

## 46-night (not played yet)

- All models of the level and the flagship's parts drawn again with shared parts (a hull lit from the left with seams and a spine, ribbed wings with a lit trailing edge, engine pods, framed canopies). One paint for all: pale steel, red markings, blue glass; gold only on commanders (and the command towers). Voxels nobody can see are left out.
- No clouds. Nine grounds again: the night land, floating docks, the night city, a tanker's deck, girders, the coast at night, a carrier's deck, a sky port, the flagship. The night view (land, sea, streets, towns, lamps that blink) is a plane of its own far below; it moves at 0.4 of the speed of the decks (and of the sideways scroll), and takes no light and no shadow.
- Shadows (craft, pieces, the ship) are drawn on decks only. Pieces fall on past the decks and are gone far below.
- Found on the way: with filled hulls the drawn boxes reached the limit of 64,000 (now 40,500 at most); the edges between kinds of night land were straight lines (now they wander); the land was too dark (0.16, now 0.22).
- 20 seeds, ships lost a minute: you_s2 1.66, you_s3 0.89, precise 0; the boss 69 s (45-fleet 1.49, 0.76, 0; 70 s). Hit areas were left as they were; the new models change what is chipped off and so the random sequence.
- Checks: `fleet-test` 20 (no shadow on the night view), `smoke` on levels 1 and 7 15, `side-test --level 6` 10, `overlap --level 6` 3, `variety --level 6` 32, `cover --level 6` (medians 100%), `sfx-test` 24, `review-test --level 6` 7, `harbour-test` 21, `lives-test` 18, `vfx-test` 34; the recordings of 11-lives, 37-raider and 43-side2 match to the last hash.

## 47-models (not handed over), 48-models2 (played)

The author asked whether the detail of the other levels holds up as pixel art beside stage 1, and, shown the comparison, said to go ahead with all of it, stage 1 included.

- Measured on cut-outs at stage 1's magnification (the share of neighbouring pixels inside a craft that differ in brightness, a rough measure, higher for small and slanting craft), medians by level: 27, 28, 26, 20, 24, 18 (stages 1 to 6). The larger, the flatter: cargo plane 14, tandem 12, tilt-rotor 14, road train 18, walker 14, great flying boat 18, barge 10, battleship 14, and of stage 1 itself bomber 20 and gunship 16, against the fortress's 31.
- Redrawn with the parts of 46-night, which now take a paint (five tones) and a lit side (`hull`, `wings2`, `pod`, `canopy`, `block`, `drum5`, `model`): the harbour but for its torpedo boat; of the frozen land ski plane, glider, interceptor, delta glider, tilt-rotor, submarine, walker; of the desert ornithopters, scissors, pod, wellhead, raider; of the jungle cargo plane, tandem, gunboat; of the city launcher and road train; of stage 1 bomber and gunship. The harbour's mustard is a quieter khaki. Models that fly with yaw pi (walker, gunboat, train, barge, gunship of the harbour) were lit from the right; they are lit from the left like everything else.
- After: the same measure 27, 29.5, 27, 30, 30, 30 (stages 1 to 6), 29 (stage 7). The great ornithopter (21) and the walker (20) are still the plainest.
- Movement, health and hit areas are as before (parts whose areas come from the models differ by at most 2 px). What is chipped off differs, and with it the random sequence, so **recordings of earlier builds replay only on their own builds from here on** (those of 11-lives too). A helicopter in the jungle (135 s) overlapped the tandem for 1.6 s in 3 of 12 runs because of that: it comes 1 s earlier and lower.
- 20 seeds, ships lost a minute (you_s2; you_s3), stages 1 to 7: 2.01, 1.40, 1.71, 1.15, 1.04, 1.28, 1.66; 1.28, 1.07, 1.37, 0.82, 0.91, 1.15, 0.89. precise 0 to 0.02.
- Checks: `smoke` on seven levels 15 (drawn boxes at most 40,512), `overlap` on seven levels 3, `side-test` on seven levels 10, `jungle-test` 14, `city-test` 19, `snow-test` 21, `desert-test` 20, `harbour-test` 21, `fleet-test` 20, `lives-test` 18, `sfx-test` 24, `review-test` 7, `vfx-test` 34 (of these `smoke --level 1`, `side-test --level 1`, `overlap --level 1`, `jungle-test`, `sfx-test`, `review-test` on 48-models2).

The author on 48-models2: "ok. On the seventh level, are the last core and what stands around it a little short of endurance?"

## 49-core (not played yet)

- They were: at the bridge the first tower fell 0.7 to 2.6 s after the ship stopped (you_s3 9.6 and 2.6 s), because parts could be hurt while they were still coming into place. Nothing counts now before the scroll has stopped (pale sparks), at all three places.
- Command towers 62 → 95, core 230 → 280 (125 and 330 were too much: you_s2 did not finish in 45 s); the bridge may take 50 s (30).
- 8 seeds, seconds at stern, midships, bridge: you_s2 17.4, 15.8, 22.1 (13.5, 13.8, 16.9 before); you_s3 16.6, 15.3, 33.6 (13.5, 13.7, 21.4); precise 7.5, 8.2, 11.6 (7.3, 7.2, 9.8). 20 seeds, ships lost a minute: you_s2 1.65 (boss 1.34, 84 s), you_s3 1.06 (1.50, 83 s), precise 0 (51 s).
- Checks: `fleet-test` 20, `smoke --level 6` 15, `side-test --level 6` 10, `overlap --level 6` 3, `sfx-test` 24, `review-test --level 6` 7, `harbour-test` 21, `desert-test` 20.

## 50-bonus (display seen by the author)

The author asked whether what is brought down by power, ammunition, a list and so on should give more than what is shot; shown a plan that pays for using the place well (not a flat rate), said to go ahead. (A multiplier for destruction in a row was taken out in 05-heavysfx; this is paid for one visible event.)

- Capsizing: each gun left on the ship gives 450 times the quickness of the first gun broken (a gun broken gives 300 times its own); none for a ship that goes down upright. Ice: what sinks in one break, sympathetic breaks counted in, gives ×1, 2, 3, 4. A lamp put out by its transformer gives 400; shot afterwards it counts 100 (400 before). Burnt by a well's flame ×1.5; by the forest's fire or a fuel dump ×2.5. Commanders as before.
- The points of these events are shown twice as large, for twice as long, with what they were multiplied by.
- Bots that go for the mechanism against bots that take no notice of it, 8 seeds, difference in score (without these points): city +6% and 0 (+5, -1), snow +5 and +3 (+4, +2), desert -1 and -4 (-3, -5; the wells also cost them ships), harbour +18 and +15 (+10, +8), jungle -1 and +1 (-2, -1), for you_s2 and you_s3. Tried and lowered or raised: 600 for a gun left (+21, +18), ×1.5, 2, 2.5 on ice (the points were 1% of the score), ×1.5 for the forest's fire.
- What the bonus adds in a run: city about 9,000, snow 5,000 to 6,000, desert 11,000 to 14,000, harbour 24,000 to 28,000, jungle 2,000 to 5,000, of 200,000 to 310,000. Extends come 0 to 0.4 earlier on average; their thresholds are to be set with the difficulty.
- Checks: `bonus-test` 8 (new), `harbour-test` 21, `snow-test` 21, `city-test` 19, `desert-test` 20, `jungle-test` 14, `fleet-test` 20, `lives-test` 18, `smoke` on levels 1 and 6 15, `sfx-test` 24, `review-test --level 5` 7.

The author on 50-bonus: "About 1.4 times the size is enough."

## 51-bonus2 (not played yet)

- The points of these events are shown 1.4 times as large (7 by 10 whole dots made from the 5 by 7 letters), for twice as long as before. Display only.

After 51-bonus2, no build: the order of the levels and the whole game were decided with the author (three ships with level designs of their own, REVERSE, credits, continues, score tables): `LEVEL_ORDER.md`, `META_DESIGN.md`, with the measurements behind them.

Then, still no build: `tools/run-traces.cjs` and `tools/run-model.cjs` (losses and points of each level strung into whole runs and credits, checked against the measured passes with 3 ships) and what they show: `META_DESIGN.md` §9. The earlier proposal of 5 ships a minute for the peaks of the last position was dropped on it. Not measured: how far thinning losses stands for easier shells.

## 52-ships (not played yet)

Step 1 of `META_DESIGN.md` §7, on the author's "go ahead": the three ships.

- `SHIPS` holds speed, guns, model and the look of the shots; `?ship=2`, `?ship=3`. A recording keeps the ship (none = STANDARD). High scores are kept per ship. A model for FALCON (long, narrow) and CONDOR (broad) was drawn so that they tell apart; not yet judged by the author.
- Drag is held to the ship's speed on each axis (before: up to 720 px/s). Keys are as they were. Why each axis and not the total: in the author's 21 recordings there is no drag and 12 to 24% of the time is on both axes; a limit on the total would have slowed that play by 29%.
- The searchlights' lead is limited by the ship's speed (170 before; the same for STANDARD).
- Checks: `same-rules 51-bonus2` 7 levels the same tick for tick, `ship-test` 22 (new), `lives-test` 18, `smoke` 15, `sfx-test` 24, `side-test` 10, `bonus-test` 8, `review-test` (plain, `--level 5`, `--ship 1`, `--ship 2 --level 5`) 8 each.
- Measured (12 seeds): `META_DESIGN.md` §3, "As built". Not measured: the two new ships in a person's hands; drag.

## 52-ships (played once), 53-segs (not played yet)

**s1** (`playtests/52-ships/s1/`): two runs. GALE FALCON on farmland, GAME OVER at 157 s (5 ships lost, 2 extends); IRON CONDOR in the jungle, cleared (2 ships lost, the boss in 23.4 s). The author: "OK. I could tell the ships apart."

- Run 2 replays to the end. **Run 1 parts from its replay at 117 s** (tick 7020; 116 checks match before it), so only its first 116 s are evidence.
- Cause, found: **drawing made segments of terrain for the rules.** `cellRef` (asked by the drawing and by the effects) made a segment the rules had already dropped behind the camera (26, the rules keeping 27 on) and put it, and its buildings, back into the rules' table. A replay does not draw, so it lacked them. Shown: replaying with the screen drawn every tick from 115.9 s makes 7020 match; with the same drawing but without keeping its segments it parts at 7020 again. Before that, ruled out: the length of the demo before the run, drawing at all, `Math.sin`, `cos`, `atan2`, `pow`, `exp` and `hypot` one unit in the last place off. Brute force over the state at 7020 found the recorded hash with 4 fewer calls of `rnd` in that second and 19 more particles: a small difference of the last tick or two.
- Fixed in 53-segs: only the rules make segments; the drawing and the effects get copies kept apart (`looseSegs`), whose buildings do not join the rules' list. Nothing the rules do changes: `same-rules 51-bonus2` still matches on all levels (the bots never draw).
- New check `tools/draw-test.cjs`: run 1's input with and without drawing from 116 s on; on 52-ships it parts at 117 s, on 53 it does not.
- Why it showed only now: the segment has to be asked for by the drawing in the very ticks after the rules dropped it; earlier recordings (21 sessions) did not meet it, or met it without a difference in the hash.
- Every earlier build has the fault. Their recordings that matched stay good; a long run of seven levels would meet it more often.

**53-segs s1** (`playtests/53-segs/s1/`): one run, GALE FALCON in the city, replays to the end (185 checks). The author: "OK. Go ahead."

## 54-run (not played yet)

Step 2 of `META_DESIGN.md` §7, on the author's "go ahead": a run of the seven levels (§7 and §10 there say what it is).

- Found while building it:
  - A run starts with all its credits and spends one itself; at first it offered CONTINUE with the single credit of a new player.
  - A jump by the progress bar inside a run closed the recording after leaving the run, so its last hash was taken without it (the replay parted at the end).
  - The last step of baking a piece (the evening of its loudness) took 0.1 to 0.16 s at once; it now yields segment by segment (13 to 31 ms at most). The music is the same (`bgm-test` 24).
  - The music did not start again from its beginning when a run began less than a second after the demo had: the game now tells the player a new run began (`gen`).
  - With that, the music could be asked to start afresh on a chain that begins with a lead-in (`fill`, named only when it is placed), and the page stopped with an error (seen in `ship-test`); a fresh start now skips the lead-in. It could happen before too, when the time went back by more than a second inside a lead-in.
- A bot through a whole run (`run-play`, you_s3, STANDARD, 8 credits): 24.1 minutes, 7 continues, GAME OVER in the fleet; the replay matches (1,447 checks). Points of a level: 176k, 412k (with farmland's), then after continues 30k to 87k. As `META_DESIGN.md` §9 said: at difficulty 1 a run is not a run. GALE FALCON (seed 2): 15.6 minutes, 7 continues, GAME OVER in the desert; the replay matches (935 checks).
- Old recordings are unchanged; single levels (`?level=N`) play as before: `same-rules 51-bonus2` matches on all levels.

**54-run s1** (`playtests/54-run/s1/`): one run, IRON CONDOR, STANDARD, the first run of a new browser (1 credit, so no CONTINUE was offered). The replay matches to the end (147 checks). GAME OVER in farmland at 146 s, 132,800 points (the first extend is 150,000), three ships lost, one by contact. The author: "OK. Commit and go ahead." Seen in it: with 1 credit a new player's first run ends without CONTINUE, as designed; farmland took three ships in under 2.5 minutes, where the position target for the first level is 1.0 (`META_DESIGN.md` §9). Step 3 sets that.

## Step 3 of the whole game (working code, not a build)

The levers of the difficulty, with all numbers at 1 (`META_DESIGN.md` §7 step 3 says what they are). STANDARD matches 51-bonus2 on all levels.

- Found while building it: the table of appearances, rebuilt when the ship is chosen, lost the boss and the bombs' refills and its order by time. `same-rules` showed it (from 8 to 61 s on every level); they are now part of the rebuilding.
- Chosen and not taken: single aimed shells as fans of 1 (they would triple the commonest shot where fans go up, tells included); a cap on shells on screen inside the rules (measured instead, step 5); laying no terrain for a marked row that does not come (pads stay; terrain that depends on the ship would make one level two to look at).

## 55-diff (not played yet)

Step 4 of `META_DESIGN.md` §7, for the normal order, on the author's "commit and go ahead". What was set and why is in §7 there. In short: a ramp of rate by position, the evening-out of each level, marks that leave out at early positions what rate does not touch, farmland's peak 3 lighter, three bosses shorter.

- Tool: `diff-probe` (a configuration as JSON over the levels, ships lost with endless ships, by section, the boss's seconds, hits by kind).
- Found while measuring:
  - Rate alone stops working at some point, and where it stops differs by level. City's floor is the searchlights' heavy shells, and slowing them (0.9) did it. Elsewhere slower shells made things worse.
  - Contact with craft from behind on farmland (0.4 to 0.5 a level) does not depend on any lever: marks do it.
- Single levels now play at their own position: `same-rules 51-bonus2` no longer matches, by design.- `?flat=1`: the level as made, without factors and with every marked row. The tests of single levels (`jungle-test` … `fleet-test`, `vfx-test`, `sfx-test`) use it: they check the levels' mechanisms, not the difficulty. `sfx-test` C1 compares with 51-bonus2 up to 150 s, before farmland's peak 3.
- Found by running harbour's test at the real difficulty: the battleship's heavy shells could burst into seven just off the right edge of the screen, since the change of rate moved its shots (181.6 s, seed 1). A shell that bursts off the screen now only goes out. Harbour's "turrets fire more with more holes" counts 7 bursts, not more than 8, at its position (the rate there is 0.77). It holds at difficulty 1, which is what it checks.

**55-diff s1** (`playtests/55-diff/s1/`): one run, EMBER HAWK, STANDARD order, 1 credit, so no CONTINUE. The replay matches to the end (314 checks). Farmland cleared with two ships lost (one extend at 150,000). GAME OVER in snow at 110 s: a sledge's shell at 43 s, a dive's at 110 s. 299,570 points. The author: "OK. Commit and go ahead."
- Against the bots at the same build: farmland 2 against 1.19, snow 2 in 110 s against 1.15 for the whole level. That is about the 1.5 to 2 times of `LEVEL_ORDER.md`, and the case `META_DESIGN.md` §2 names for lowering the targets. One run of two levels is too little to set them by: held until a run gets further.

## 56-ships2 (not played yet)

Step 5 of `META_DESIGN.md` §7, on the author's "commit and go ahead": the other two ships' factors, marks and boss, all set against HAWK's losses level by level (§7 there has the figures).

- Before it, at 55-diff's values: FALCON lost 1.3 to 1.9 times HAWK's in jungle, snow, desert and harbour, and harbour's boss got away in 21 of 48 runs. CONDOR lost about half of HAWK's in desert and fleet.
- Tried and not taken: CONDOR's fans +1 (it made jungle and city alone 1.6 to 1.8 times HAWK's).
- `diff-probe` takes `ship` and `shipDiff`; `ship-marks` writes and rewrites the ships' marks.

**56-ships2 s1** (`playtests/56-ships2/s1/`): one run, GALE FALCON, normal order, 2 credits. The replay matches to the end (510 checks).
- Ships lost: farmland 1 (the bots 1.17), snow 2 (1.34), jungle 2 in 114 s (1.44 for the level). A CONTINUE was offered and not taken; GAME OVER in jungle, 475,070 points.
- The author:
  - "The screen keeps shaking all through CONTINUE." Cause: the game stands still during CONTINUE, and the shake of the loss was worn down only by the running game. Fixed in 56-ships3; `run-test` checks it, and the rules are unchanged (`same-rules 56-ships2` matches on all levels).
  - Asked whether a level design of its own per ship is in, for instance fewer fans and faster shells for HIGH SPEED. In: the factors (fans −1, shells 1.1 times as fast, on every level) and fewer groups in three levels. Not in: groups of another kind per ship (§7 step 5 of `META_DESIGN.md`).

## 56-ships3 (not played yet)

56-ships2 with the shake stopped during CONTINUE.

## 57-shots (not played yet)

Each ship meets shots of its own (`META_DESIGN.md` §7 step 5, "Shots of each ship"), in place of the ship factors.
- GALE FALCON: small fans become one fast shell, wide fans a fast burst along the aim; every 5th single aimed shell leads the ship (kept rare at the author's word). Fast shells violet, leading ones red-orange.
- IRON CONDOR: a slower second shell behind each single aimed shell.
- Tried and not adopted: CONDOR's fans in two layers (jungle 3.25, fleet 3.23 ships a level, against HAWK's 1.51 and 2.80); cyan for fast shells (too close to FALCON's own shot).
- Checks: `diff-test` (15, three new ones for the shots), `run-test`, `smoke`, `ship-test`, `review-test` with ships 2 and 3, `same-rules 56-ships3` (STANDARD unchanged).

**57-shots s1** (`playtests/57-shots/s1/`): two runs, normal order; both replays match to the end.
- Run 1, IRON CONDOR, 3 credits: ships lost farmland 3 (the bots 1.30), snow 2 (1.08), jungle 1 (1.75), city 1 (1.84), desert 2 by 91 s (1.84); one CONTINUE, the run ended in desert (stage 5). Of the 7 hits by shells, none was by the slower second shell of a pair (5 single shells as STANDARD fires them, 2 by others).
- Run 2, GALE FALCON, 5 credits: farmland 1 (0.91), snow 3 by its boss at 165 s (1.56); no CONTINUE taken. Of 3 hits by shells, 1 by a fast shell (a submarine's fan), none by a leading shell.
- The author: "No sound when a middle-sized aircraft is destroyed and falls to the ground?" The rules do call the sound: with you_s3 on all seven levels, every middle-sized aircraft whose pieces reached the ground had a landing sound played (the mixer's log; a few small ones were thinned out by the 80 ms gap). Cause found in the sound itself: `chunkLand` had 84% of its energy below 150 Hz and almost none above 700 Hz, so on small speakers or under the tail of the explosion it was not heard.
- Fixed in 57-shots2: `chunkLand` remade with a crunch and debris in the middle range (above 700 Hz 0.054 of its energy, against 0.040 for `explodeMedium`), gain 0.5 → 0.66 (loudness 0.18, under `explodeMedium`'s 0.21). Sound only: the rules are unchanged.
- Not confirmed: whether the author now hears it.

## 58-rev (not played yet)

`META_DESIGN.md` §7 step 6, the first two parts.
- Extends at 150,000, 400,000, 800,000, 1,150,000 and 1,750,000 (were 700,000, 1,000,000 and 1,350,000 for the last three): runs without continues had theirs in levels 1, 2, 3, 5, 6, or 1 to 5 for CONDOR. Now 1, 2, 4, 5, 7 for all three ships (18 whole runs).
- REVERSE's position table, and fans +1 for GALE FALCON in REVERSE only. Figures in `META_DESIGN.md` §7 step 6.
- Tried and not adopted: fans +1 at REVERSE's city and snow positions (5.8 and 5.9 ships a level against the 2.4 and 3.4 aimed at).
- Checks: `diff-test` 16 (one new: FALCON's fans +1 in REVERSE only), `run-test` 23 (one run of four failed once, the item not kept; three more runs passed), `smoke`, `ship-test`, `same-rules 57-shots2`.

**58-rev s1** (`playtests/58-rev/s1/`): one run, EMBER HAWK, normal order, 5 credits; the replay matches to the end. Ships lost: farmland 1 (the bots 1.19), snow 4 by its boss at 174 s (1.15); no CONTINUE taken.
- The author: "Are the points and the multiplier shown right when tanks go down through the ice together? Are they not shown already multiplied?" They were: a kill multiplied by the place (ice, fire) showed the points after the multiplier with the multiplier beside them ("1200 X3" for 400 times 3). The points added were right. Fixed in 58-rev2: the points before the place's multiplier are shown ("400 X3"); `bonus-test` checks it. Drawing only (`same-rules 58-rev` matches).
- The sheet of the true boss (`TRUE_BOSS_DESIGN.md`) is waiting for the author's answer.

## 59-true (played by the author; the true boss dropped)

The true boss, CINDER WING (`TRUE_BOSS_DESIGN.md`, sheet accepted by the author; §8 as built), after the fortress in REVERSE's farmland, and alone with `?trueboss=1`.
- Mirror fire (the ship's own shot turned back from pods that slide to its mirror), slipstream (lanes that push the ship and carry shells) with embers, echo (shells where the ship was 1.5 s before); the heart turns the shot back too once open.
- Ships lost (bots): EMBER HAWK 2.0, GALE FALCON 1.58, IRON CONDOR 1.75, aimed at about 2.
- Tried and not adopted: the first values (EMBER HAWK 0.9, IRON CONDOR 0.4, the pods down in 9 s); a heart firing every 1.5 s and five embers (EMBER HAWK 2.75, IRON CONDOR 3.25, runs of 90 s and more); IRON CONDOR's mirror fan of five (too dense with its heavy shell).
- Fault found by its test and fixed before handing over: at the start of phase 3 the echo took places newer than 1.5 s.
- Checks: `trueboss-test` 13 (new), `run-test`, `smoke`, `diff-test`, `ship-test`, `bonus-test`, `bgm-test`, `sfx-test`, `review-test`, `same-rules 58-rev2` (the seven levels unchanged).

## 60-talon (played by the author; the true boss dropped)

The author on 59-true: CINDER WING's attacks were not much fun; it was dropped. Asked for a boss that is strong without devices, where rocket thrust and verniers show.
- SOLAR TALON (`TRUE_BOSS_DESIGN.md`, rewritten; §7 as built): a heavy craft that slides, darts, runs and dives about the screen; every shell leaves a nozzle in the way it points (braking volleys on the way it went, a wake from the engines, exhaust shed in a dive). Its place, `?trueboss=1`, the music and the test's frame kept from CINDER WING; its mirror fire, slipstream and echo removed.
- Ships lost (bots, 12 runs a ship): EMBER HAWK 2.08, GALE FALCON 1.92, IRON CONDOR 1.92. GALE FALCON's holds are 1.4 times longer (3.58 before).
- The bots read the dive's column as a warned column; without it, IRON CONDOR lost 3.9, nearly all to the dive's body.
- Tried and not adopted: in §7 of the sheet.
- Checks: `trueboss-test` 14 (rewritten), `run-test`, `smoke`, `diff-test`, `ship-test`, `bonus-test`, `bgm-test`, `sfx-test`, `review-test`, `same-rules 58-rev2` (the seven levels unchanged).

## 61-truef (not played yet)

The author on 60-talon: the craft worn away phase by phase looked wrong; dropped. Chosen instead: the first boss's look with far more strength, mobility and attacks, as another pattern, in the fortress's place in REVERSE; its motion heavy, not comic; jets and verniers allowed, matched exactly to the motion.
- The fortress in earnest (`TRUE_BOSS_DESIGN.md`, rewritten): the fortress's model and parts; it moves by thrust with limits on acceleration, on its change and on speed, and leans with its thrust; every flame (main engines, nose jets, wing-tip jets) is drawn from its acceleration only. Shifts across; from phase 2 lunges at the ship's column. Its attacks are the fortress's, doubled or quickened.
- REVERSE's farmland brings it at the boss's time instead of the fortress; the level's end time waits for it. SOLAR TALON's code, the bullets' hold and the streak shader removed.
- Ships lost (bots, 12 runs a ship): EMBER HAWK 2.42, GALE FALCON 1.92, IRON CONDOR 1.75. GALE FALCON's guns fire more often (it meets three-ways as single fast shells).
- Tried and not adopted: in the sheet's §6.
- `diff-test`'s count of `eFire` calls: 101 / 27 fans to 108 / 30 (the true boss: three fans through `fanK`, three rings, the arms).
- Checks: `trueboss-test` 14 (rewritten), `run-test`, `smoke`, `diff-test`, `ship-test`, `bonus-test`, `bgm-test`, `sfx-test`, `review-test`, `same-rules 58-rev2` (the seven levels of the normal order unchanged).

### 61-truef s1 (the author, `?trueboss=1`, EMBER HAWK, 3 runs; replays matched)

- "On the whole good, but the attacks change little between phases?" The runs: phase 1 lasted to its 22 s time limit every run (the guns not both broken), and the author took the hull to 45% within it, so phase 2 lasted 4 to 6 s; two runs lost 3 ships within 30 s (4 to the shots of the shifts and holds, 3 during lunges), the third destroyed it in 51 s losing 1.
- Then: "a ring in every attack gives the same impression?" Phase 1 and 3 were rings, phase 2's arms radial too.

## 62-phases (not played yet)

- Phases by the hull (2 at 70%, 3 at 35%), as well as the guns and the time.
- Each phase one shape: rings (phase 1), a curtain from the engines while it shifts and an aimed seven-way when stopped (phase 2), three closing aimed waves (phase 3). No arms, no rings after phase 1.
- A change of phase: it brakes to a stop and fires every jet at once for 1 s without moving, a shake and a rumble, no fire.
- Hull 1000 to 1500. The seven-way and the waves the same for every ship; GALE FALCON's waves every 1.5 s (1.2 for the others).
- Ships lost (bots, 12 runs a ship): EMBER HAWK 2.33 (81 s), GALE FALCON 1.67 (77 s), IRON CONDOR 2.33 (58 s).
- A fault found by the new checks: as it broke up, its thrust fell faster than its own limit (a jerk); now it falls at the limit.
- Checks: `trueboss-test` 16, `diff-test` (eFire 108, fans 31), `run-test` (the baking-time item failed once at 44.6 ms with the bots running beside it, passed on the rerun), `smoke`, `ship-test`, `bonus-test`, `bgm-test`, `sfx-test`, `review-test`, `same-rules 58-rev2`.

### 62-phases s1 (the author, `?trueboss=1`, EMBER HAWK, 1 run; the replay matched)

- "The last attack is the weakest." Destroyed in 63 s losing 1. Phase 1 14 s, the change 3 s, phase 2 18 s, phase 3 16 s; shells within 24 px of the ship: 30% of phase 1's time, 6% of phase 2's, 2% of phase 3's (14 shells a second, all aimed at one point: a small step aside missed every wave).

## 63-final (not played yet)

- Phase 3: the waves seven, five, five (the first wide, the last aimed where the ship will be in 0.4 s), every 1.4 s (GALE FALCON 1.7 s); the curtain of phase 2 goes on in phase 3, in shifts and lunges; the curtain every 0.08 s.
- Phase 3 at 28% (was 35%), hull 1200 (was 1500).
- The bots: shells within 24 px 24% of phase 3, 10% of phase 2, up to 18% of phase 1; ships lost (12 runs a ship) EMBER HAWK 2.25, GALE FALCON 1.67, IRON CONDOR 2.08.
- Tried and not adopted: in the sheet's §6.
- Checks: `trueboss-test` 16, `run-test`, `smoke`, `diff-test`, `ship-test`, `bonus-test`, `bgm-test`, `sfx-test`, `review-test`, `same-rules 58-rev2`.

### 63-final s1 (the author, `?trueboss=1`, EMBER HAWK, 1 run; the replay matched)

- No comment. Destroyed in 50 s losing none (2 extends). Phase 1 6.4 s, the change 3 s, phase 2 18 s, phase 3 10.4 s; shells within 24 px of the ship 12% / 26% / 5% (phase 1 / 2 / 3), at 17 / 11 / 20 shells a second; the ship's mean height y 205, close under the craft.
- Where the author sits: above both bots (you_s2, you_s3: 2.25 ships lost, 65 s, on EMBER HAWK).
- Offered: the hull raised to the author's pace, phase 3 strengthened, or both. The author chose both, and so the true boss is set on the author's play, not the bots'.

## 64-earnest (not played yet)

- Hull 1200 to 1800; phase 3's waves every 1.15 s (GALE FALCON 1.45 s); phase 3's lunges reach y 200 (28 px lower).
- The bots (12 runs a ship): EMBER HAWK 3.75 (90 s, 3 left by it), GALE FALCON 3.58 (93 s, 2), IRON CONDOR 2.42 (72 s); shells within 24 px (you_s3, EMBER HAWK) 17% / 12% / 29%.
- `trueboss-test`: a lunge broken off by a change of phase no longer counts in the lunge check (it had stopped at y 98).
- Checks: `trueboss-test` 16, `run-test`, `smoke`, `diff-test`, `ship-test`, `bonus-test`, `bgm-test`, `sfx-test`, `review-test`, `same-rules 58-rev2`.


### 64-earnest s1 (the author, `?trueboss=1`, EMBER HAWK, 2 runs; the replays matched)

- "ok". Both runs ended with all 3 ships lost before it was down (50 s and 44 s), phase 3 reached in each (at 37 s and 32 s), so at the author's pace the hull is taken to 28% in 30 to 35 s.
- Hits: 6, of them 4 in lunges (3 in phase 3), 1 in a phase 1 hold, 1 in a phase 3 shift. Shells within 24 px: phase 1 31% / 14%, phase 2 10% / 19%, phase 3 58% / 70%; the ship's mean height in phase 3 y 233 / 235 (it backed off from y 205 in 63-final).
- Phase 3 is now the hardest part for the author, as asked. Nothing changed for it.
- The author asked whether a bot of their own play for the boss can be made from the replays: the answer and the plan are in the conversation; not started.

## A bot for the author's boss fights: `you_boss` (no build: the game unchanged)

- The author asked whether a bot of their own play for the boss could be made from the replays, then: "not for the true boss: for bosses in general. The way of fighting is much the same: watch for gaps in the boss's fire and close in under it; a fan, when possible, passed on its outside close in; a lunge is easy to dodge on sight."
- `tools/fit-boss.cjs`: each case is a recorded run that reached a boss; the author's own inputs are replayed up to the tick the boss came on screen, and the bot fights it from that same state (endless ships). Compared over the fight, from 4 s after it came: how fast the boss is hurt, hits a minute, height (10 / 50 / 90%), the gap below the boss, sideways from it, shells within 24 / 12 px, moving, standing still, at the edges, turns.
- The cases: 23 fights of 7 bosses (fortress 3, gunboat 3, train 3, walker 4, drill 2, battleship 2, the true boss 6), builds 14-jungle3 to 64-earnest, EMBER HAWK 18, GALE FALCON 3, IRON CONDOR 2. Found by replaying every session from 11-lives on (34 boss fights; those under 8 s, and the third and fourth bosses of 57-shots run 1 (9 and 12 minutes into a run, too long to replay for every trial), were left out).
- The author's three rules became three switches in the 'front' bot, off in every other profile (their results unchanged): `lullN` (few shells between the ship and the boss: close in to `clingGap` under it; many: wait at `yWait`), `outW` (a fan narrower than this where it reaches the ship is passed on its outside, instead of backing away), `bodyNow` (a boss's body is seen without delay or error).
- Fits (distance, 0 = the author; 2 runs a case):
  1. you_s3 as it was: 1.34; with `outW` and `bodyNow`: 1.12; searched: 0.995. Off: the author's height spreads wider (close in, y10 189, and well back, y90 291), more hits.
  2. With `lullN`: 0.534; off: moving sideways, at the edges.
  3. Taken for each kind of boss and averaged: worse on the whole, as single runs a kind are few; not adopted. Here the true boss's figures were the same to four places as in fit 2, which showed the fault below.
  - The fault: the true boss is kind `truef`, and the bots took only `B` for a boss, so on the true boss they used their stage settings, and fits 1 to 3 never fitted it. Fixed (`isBoss` in `balance.cjs`). Fit 2 run again with it: **0.613**, adopted as `you_boss`. Still off: the height (y50 253 against 240), sideways from the boss (21 against 32 px), at the edges (16% against 10%); at the true boss it stays farther below (gap 170 to 190 against 100 to 150) and hurts it about 0.7 times as fast.
- The true boss in 64-earnest with the fault fixed (6 seeds; EMBER HAWK / GALE FALCON / IRON CONDOR): you_s2 4.0 / 3.67 / 4.67 ships, you_s3 4.67 / 3.0 / 4.0, you_boss 4.33 / 2.33 / 4.0 (73 / 68 / 67 s). The author: about 4 ships and 52 s (EMBER HAWK; s1 ran out of ships with 2 to 3% left).
- Checks: `trueboss-test` 16, `run-test`, `smoke`, `diff-test`, `ship-test`, `bonus-test`, `bgm-test`, `sfx-test`, `review-test`, `same-rules 58-rev2`.
- Not measured: you_boss through whole levels (its stage settings are you_s3's); its fit on GALE FALCON and IRON CONDOR rests on 5 fights.

### 64-earnest: the bosses (the author: "commit, and tune all the bosses with this bot")

- Committed first. you_boss measured on every boss at both orders and all ships (12 seeds): the normal order's bosses cost 0 to 0.6 ships and fell in 13 to 28 s (the fleet 45 to 51 s); REVERSE's 0.1 to 1, the true boss 2.6 to 4.4. The author's boss fights agree: half of the 23 had no hit.
- Shown to the author first and taken ("go ahead"): the boss in the mean of the three ships at 0.3 ships at position 1 rising to 1.0 at 7 (normal) and 0.8 to 1.5 (REVERSE 1 to 6; the true boss as it is); 25 to 40 s; ships within 0.4 of each other; by the bosses' fire, health only for length.

## 65-bosses (not played yet)

- A boss's own factor while it is on (`BOSS_DIFF` by position for each order, `SHIPS[i].bossDiff`, `bossShip` in levels.js), on top of the level's; not for the true boss. Values and figures: `META_DESIGN.md` §7, step 6.
- Why: the position table and the evening-out thin a boss's fire with its level, so at the early positions a boss fired at half its rate.
- How it was set: `tools/boss-probe.cjs` (each boss alone, jumped to, you_boss with endless ships, 20 to 32 seeds a ship); the rate of fire swept from 0.8 to 2.0 at every position, the values read off and checked on new seeds.
- Found on the way: GALE FALCON and IRON CONDOR lost about 0.6 times EMBER HAWK's ships to bosses (their fans are single shells or fewer shells reach them), so a factor for each ship; the city boss changes in steps with the rate and is nearly the same on every seed; the desert boss's fire reaches its cap, and the speed of its shells (1.3) was the lever that met all three ships alike; more health made EMBER HAWK lose bosses to their time (desert at 1.0, jungle at 1.0 in REVERSE: 15 of 16).
- Tried and not adopted: one rate factor for all positions (1.5, 2, 2.5: far from the targets level by level); the jungle boss's health at 1.0 (EMBER HAWK lost it in REVERSE); EMBER HAWK's city at 1.5 and 1.3 (0 to 2.7 ships: a step); the desert's fans +2 for all (EMBER HAWK alone rose).
- Not met: REVERSE's desert boss 0.80 against 1.08; ships up to 1.4 apart at one boss.
- Whole levels and runs: `META_DESIGN.md` §7, step 6. In short: you_s2 and you_s3 lose about 3 ships more over the normal order; you_boss uses 1 to 3 continues of 8 in the normal order and reaches REVERSE's end every time with 3 to 7.
- Checks: `trueboss-test` 16, `run-test`, `smoke`, `diff-test`, `ship-test`, `bonus-test`, `bgm-test`, `sfx-test`, `review-test`, the levels' own tests (jungle, city, snow, desert, harbour, fleet, side, lives, vfx, draw) all pass. `same-rules 58-rev2`: the same up to each boss's arrival, and harbour the same throughout (its factor is 1).
- `tools/diff-probe.cjs`: the bots from `BOTS` (default you_s2 and you_s3).
- Not measured: the author's play of it; GALE FALCON and IRON CONDOR through whole runs.

### 65-bosses s1

- One run, GALE FALCON, normal order, 5 credits: game over in the desert at 113.6 s (stage 5, 3 hits there, 862,920 points), no CONTINUE. The replay is in step (872 hashes).
- The author: "the fire and the wind of stage 5 are not drawn" (they were before; this was in a run, not a level alone). Replayed and run live from the same state, the desert drew its plumes and the wind's sand (counts of both present, `vfxOn` true), so the rules and the drawing code are not at fault, and nothing near them has changed since 55-diff. What turns exactly these off for the rest of a run is the F key (the drawing-only effects), which lies next to WASD's D; the recording keeps only the game's inputs, so a press of it cannot be shown. Taken as the likely cause, not proven.
- The author asked whether a leading shell should aim at half the ship's way (×0.5) rather than all of it (×1).

## 66-lead (not played yet)

- The development keys of the look (Q, L, O, T, G, H, K, V, F) need Shift; M (sound) and B (music) stay as they were. README's table and the tests that press them follow.
- Leading shells (GALE FALCON's every 5th single aimed shell) aim half way to where the ship would be (`LEAD_K` 0.5). Now one is dodged by going on, and hits a ship that eases off half way; before, it hit a ship that went on and missed one that eased off at all.
- GALE FALCON over each level (`diff-probe`, you_s2 and you_s3, 16 seeds), ships lost, 65-bosses → 66-lead: farmland 1.06 → 0.94, jungle 1.44 → 1.66, city 1.69 → 1.56, snow 1.88 → 1.88, desert 2.47 → 2.47, harbour 2.56 → 2.88, fleet 3.78 → 3.84; the sum 16.9 → 17.2, within the spread (±0.2 to 0.3 a level). The bots dodge every shell they see the same way, so they say little about this change.
- `same-rules 65-bosses`: all 7 levels identical with EMBER HAWK (only GALE FALCON meets leading shells).
- Checks: `smoke`, `ship-test`, `diff-test`, `run-test`, `bgm-test`, `sfx-test`, `bonus-test`, `review-test`, `trueboss-test` 16.
- Not measured: whether the wind and fire are drawn through a whole run in a browser by hand; the author's play of the new lead.

### 66-lead s1

- Run 1, IRON CONDOR, normal order, 5 credits: game over in the jungle (stage 3) at 174 s, 2 hits there, 619,000 points, no CONTINUE.
- Run 2, opened with `?level=3`: it was the frozen land (snow), game over at 29.8 s (3 hits, 2 by contact).
- The author: "does the level number in the address no longer match the order of the levels?" It did not: `?level=N` still counted in the order of `levels.js` (farmland, jungle, city, snow, desert, harbour, fleet), set before the order of a run was decided, while the screen's STAGE and a level played on its own (its position, `POS_URL`) follow the run's order. The handover of 65-bosses had said "`&level=N` for that level", which led to it.

## 67-stages (not played)

- `?level=N` is the Nth stage of a run in the normal order (the STAGE on screen); `?level=snow` and the other names work too; `?lv=N` is the Nth of `levels.js`, what `?level=N` meant before, and the tools use it. A recorded run keeps the index in `levels.js` as before, so recordings of earlier builds replay unchanged.
- The tools that open old builds as well (`same-rules`, `review-test`) pass both `lv` and `level`; the levels' own tests open their level by name.
- Rules unchanged (`same-rules 66-lead`).

## 68-from (not played yet)

- The author, on `&pos=N&order=reverse`: "should `?order=reverse` alone start REVERSE from the beginning, and `pos` go, with only `level` (level=7 being REVERSE's first)? And can a level opened from the address go on to the next?" It could not: a level from the address was played on its own and ended at its result. Shown first and taken ("go ahead").
- `?level=N` (the normal order's number, or a name) starts a run at that stage and goes on to the end; `&order=reverse` makes it REVERSE, the stage still named by the normal order's number (level=7 is REVERSE's first); `?order=reverse` alone starts REVERSE at its first stage. No choice screen; `&ship=N` the ship; R starts again from the same stage with a new seed. Each stage gets the seed it has in a whole run (`levelSeed`). Credits as for a run; nothing kept in the browser (`live` false: no table, no first clears, REVERSE not opened).
- `?pos=N` removed. A recording that carried a position still replays at it (`posOver`). A level on its own is `?lv=N` only (the tools).
- A run's recording carries `from` (its first stage) when it starts partway; earlier recordings, without it, start at the first stage as before.
- The levels' own tests and `ship-test` open their level with `?lv=` again (`?level=` now starts a run).
- `tools/url-run-test.cjs` (new, 8 checks): each of the 7 stages in both orders starts at the right stage and position with the chosen ship and goes on to ALL CLEAR keeping nothing; `?order=reverse` alone from the fleet; `?level=1&order=reverse` meets the true boss; R from the same stage; a run started at REVERSE's fifth stage replays in step across the change of level; `?lv=4` stays a level on its own. First run: `?order=reverse` alone started at the farmland (the default level), fixed.

### 68-from s1

- One run, EMBER HAWK, REVERSE from the start, 5 credits: game over in the desert (stage 3) at 46.9 s after one CONTINUE, 200,560 points. The replay is in step (490 hashes).
- The author: the fire and the wind were seen this time (so 65-bosses s1's missing effects are taken to have been the F key, now behind Shift). Asked whether an enemy burnt by a well's flame reads better as ×2 than ×1.5.

## 69-fire2 (not played yet)

- An enemy burnt by a well's flame scores ×2 (`WELL_BONUS`, ×1.5 until 68-from): a whole number reads at a glance in the points shown ("400 X2"), like the sinkings' ×2 to ×4. The forest's fire stays ×2.5.
- The desert (`bonus-balance 5`, 8 seeds), the bots that go for the wells against those that do not, 68-from → 69-fire2: you_s2's lead 5% → 7%, you_s3's −1% → 1%; the points the place adds about double (you_s2 14.0k → 27.9k going for them).
- `same-rules 68-from`: the desert differs from 14 s (the first enemy burnt), the other six levels the same. Checks: `bonus-test`, `desert-test`, `run-test`, `sfx-test`, `smoke`.

### 69-fire2 s1

- One run, GALE FALCON, REVERSE from the start, 5 credits: game over in the desert (stage 3) at 99.7 s after one CONTINUE, 229,180 points. The replay is in step (508 hashes).
- The author: the forest's fire to ×3 as well; and "the points for capsizing a ship by breaking one gun follow no rule I can see: broken early it is sometimes low and sometimes not; 1,000 to 5,000 shown".
- The rule was: guns left × 450 × the quickness of the first gun broken (within 2.2 s of the ship coming on screen ×4, then ×3, ×2, ×1), shown as the product only. Taken from the recording, 11 capsizes in the harbour: 4 gave 1,350 although their first gun was broken earliest of all, while the ship's middle was still above the screen (−12 to −1 px): the ship had no time on screen yet (`onT`), and `quickMul` took the NaN for the slowest (×1). The others: ×4 at 0.9 to 1.9 s (5,400), ×3 at 2.8 to 3.5 s (4,050; 2,700 with 2 guns left after two on one side).

## 70-capsize (not played yet)

- `quickMul` takes a part broken before its enemy is on screen for the quickest (×4), as an enemy's own points already did. This also covers the bosses' parts (same code); in `same-rules` only the jungle differs (below).
- The capsize's points are shown as the points before the multiplier and the multiplier ("1350 X4"), like the other places' bonuses.
- The forest's fire ×3 (`FOREST_BONUS`, ×2.5 until 69-fire2). The jungle (`bonus-balance 2`, 8 seeds), the extra points going for it: you_s2 2,775 → 3,700, you_s3 3,450 → 4,600; the lead of the bots that go for it unchanged (−3% and 0 → 1%).
- Through 69-fire2 s1's recording on this build, the 4 early capsizes give 5,400 like the other quick ones. `same-rules 69-fire2`: the jungle differs from 27 s (the forest's fire), the other six levels the same. Checks: `bonus-test`, `harbour-test`, `jungle-test`, `run-test`, `sfx-test`, `smoke`, `trueboss-test`.

### After 70-capsize: what comes next

- Committed (with 65-bosses to 70-capsize). The author: "the basic parts seem to be in place; go on to the screens and UI (title, settings, choice of ship, NORMAL / REVERSE, continue, game over, ranking, demo)? Other tasks?" Answered: §7 is built to its end; the screens are next, a design sheet shown first; other open work listed (bombs, development keys, a whole run by hand, the unjudged bonuses and models, the frame rate on a real GPU).
- Decided by the author: the bombs are removed; the development keys are removed at the very end. Recorded in `HANDOFF.md` ("Present state", "Left to do") and `META_DESIGN.md` §10 for the next session.


## 71-screens (not played yet)

The screens, steps 1 to 5 of `SCREENS_DESIGN.md` §10. The sheet was shown to the author first; their answers: "Q1 on its own, going on to the DEMO; Q2a board-like only; Q2b have it; Q3 the level names as they are; Q4 none; Q5 the levels reached, the ships taking turns; Q6 the ending only when it is destroyed; Q7 none. SCORE TO 0 is not needed."

- **Bombs removed** (decided on 70-capsize): `dropBomb`, `bigBomb`, the bombs' flight and drawing, `game.bombs` and `bombsUsed`, each level's `bombRefills`, the X and Space keys' bomb, the autopilot's and the bots' bombs, `bombs=` in the run summary, the test API's `dropBomb`. The input keeps its three slots; the third holds only CONTINUE's answer. They had been disabled (`BOMBS_ENABLED = false`) since early on, so nothing in play changes; only the rules' hash lost `game.bombs`. Checked against a copy of 70-capsize with that one term taken out of its hash: `same-rules` the same on all seven levels, and whole runs the same tick for tick (three ships; REVERSE through all seven levels and the true boss with endless ships, 1,598 s; runs with three continues).
- **The attract loop**: the title (`EMBER HAWK` large, the best score of all six tables, credits) 8 s, the DEMO 30 s, the records (each ship's NORMAL table, REVERSE's once open, 3 s each), round again. The DEMO starts a level from its beginning: farmland, every level cleared, and the one after each in the normal order ("the levels reached"), the ship changing every time; with 3 or 6 such levels the level steps on one a round so every pair comes. Any key or click opens the choice; Esc or 30 s without input in the choice goes back to the title. A level on its own (`?lv=`, `?trueboss=1`) and a run from the address keep the plain demo.
- **The choice**: the chosen ship drawn large from above (its voxels' tops, 3 dots a voxel) firing its own shot (fan, needles, fan and heavy; drawn only), its class (STANDARD, HIGH SPEED, POWERFUL), a speed bar of 5 and its shot; rows SHIP, ORDER (once REVERSE is open), SETTINGS. ↑↓ now move between rows (until 70 they changed the order).
- **The settings**: SOUND and MUSIC on / off, kept in the browser (they leave the M and B keys); ERASE RECORDS with `ERASE ALL RECORDS?` (NO first) clears the tables, the first clears and REVERSE, and keeps the settings and the last choice; EXIT. No sound-type row (board-like only; Shift+O stays as a development key until those go).
- **In a run**: the level's card (`STAGE 3` and `JUNGLE`) for the first 3 s of each level, over the play; `1UP` beside the reserve ships for 2 s after an extend; `PAUSE` while paused in play.
- **The end of a run**: `GAME OVER` (or `ALL CLEAR`) alone for 3 s (a key after 0.5 s goes on), then the records of that ship and order with the new row blinking, a row without continues in fire colour; a key opens the choice; 12 s after the end with no input, the title (it was the demo after 7 s).
- The screens of rows (choice, settings, records) are darkened 3 dots in 4 instead of 1 in 2 (the demo's shots crossed the text); the shades are drawn once and copied, since the choice is drawn every frame.
- New check `tools/screens-test.cjs` (16 items: the loop, the DEMO's turns, the choice, the settings and their keeping, ERASE RECORDS, the card; pictures in `shots/screens/`). Changed checks: `run-test` (↓ in the choice goes to SETTINGS), `bgm-test` (music off through the setting), `smoke` (the return to the title after 12 s; no bombs), `balance` and `sections` (no bombs). `same-rules` takes a directory too.
- Checks: smoke 15, run-test 23, review-test, lives-test, url-run-test 8, screens-test 16, draw-test, sfx-test 24, bgm-test 24 pass. One run of `run-test` failed its music-baking item (the longest slice 992 ms, as `run-test` ran right after other checks); alone it passed.
- Not done: the endings (step 6), the development keys (step 7). Not measured: how the choice's every-frame drawing costs on a real machine.

## 72-title (not played yet)

The title made like an arcade shooter's. The author asked for proposals ("I want the title to look like an arcade shooting game's"); five were given (A a logo of its own, B its entrance and motion, C the screen's conventions, D sound, E a page of the ships); three logo mock-ups were drawn over the game (`reports/logos/logo-1.png` to `logo-3.png`: fire bands and a slant; chrome letters over wings; a straight block extruded). The author: "plan 1, go ahead with A + B + C and, of D, the two sounds (the logo's blow and the start's decision sound)". E and the rest of D (no music on the title) were not taken.

- What was built is in `SCREENS_DESIGN.md` §2. From the mock-up: the K's arms redrawn (they broke into steps under the slant).
- Two sounds (21 in all): `titleHit` (1.3 s) and `start` (a jingle, 0.6 s) (`SOUND_DESIGN.md` §3). On the title they sound only once the browser allows sound (after the first key), so the first title after the page opens is silent.
- The attract loop now goes by real time in the frame loop (it was in the rules' tick loop, so a paused page never left PRESS START's blink); while paused its screens wait. Nothing of it is in the rules: `same-rules` against the copy of 70-capsize is still the same on all seven levels.
- Checks changed for the 0.5 s between a key on the title and the choice: `run-test`, `review-test`, `smoke` wait for the choice; `sfx-test` counts 21 sounds and leaves the two title sounds out of B7 (play); `screens-test` (17) hears `titleHit` and `start` and saves the entrance's frames (`shots/screens/title-ship`, `-drop`, `-flash`, `-glint`, `-still`). Pass: screens-test 17, smoke 15, run-test 23, review-test, url-run-test 8, lives-test, draw-test, sfx-test 24, bgm-test 24.
- Not measured: the sounds' level against the music on a real machine; the title's every-frame drawing on a real GPU.

## 73-quiet (not played yet)

On 72-title (seen, not played) the author: "the demo need not play music; the title's landing sound could be a little heavier and longer; is the HI at the top right by the present ship and so on? can the saved data be put in the state with REVERSE open?"

- **No music in the attract loop and the choice** (`bgmWant` gives none while the autopilot flies or the choice is open): the run's music starts with its first level, as before. The demo's sound effects still sound.
- **`titleHit` heavier and longer**: 1.3 → 2.6 s, gain 0.7 → 0.8, a second thud, lower (95→28 Hz), a ring that dies over about 1.5 s, a longer rumble and embers (`SOUND_DESIGN.md` §3; `sfx-test` caps it at 2.6 s).
- **HI**: in a run it is the top of the table of that ship and order (as since 54-run); on the title the best of all six tables. The DEMO showed the old high score of levels played alone (`ember-hawk-hi`); it now shows the title's (the best of all tables). Asked of the author whether the title's should follow the last ship and order chosen.
- REVERSE open in a browser: `localStorage` `ember-hawk-reverse` = `true` (given to the author as a line for the browser's console; the game is not changed for it).
- Checks: `bgm-test` (24; B1 and B2 now give the person's input, since the demo has no music), `screens-test` (19: no music on the title and in the demo, music in a run), `sfx-test` 24, `smoke` 15, `run-test` 23, `review-test` pass.

## 92-rewind (not played yet)

The author: "I want to add a rewind to EMBER HAWK: hold a button and time goes back, up to a limit; ON / OFF in SETTINGS; a run that used it is not in the ranking; after the rewind of Capcom Arcade Stadium and the like."

- As built: `SCREENS_DESIGN.md`, "Rewind" (R, Backspace, a pad's right trigger, `<<` on a touch screen; 10 s; 3 times as fast; from play, PAUSE, CONTINUE and GAME OVER). The build also saves the sounds and the music variation made after 91.
- How: the rules' state is kept every 30 ticks (each object's fields copied and written back into the same object, so timers' functions still hold the right enemies), with the inputs between; a tick is reached by playing the inputs again from the state before it. The rules are not changed.
- Recording: cut back to the tick play goes on from, so it replays as the run left in the end; `review/review.js` of this game has `rewind()` for it (the root's kit does not).
- Considered and left out: going back over a level's start (the buffer begins again with each level), a rewind sound of its own (the menus' back sound marks the start), taking back a first clear or REVERSE.
- Tools: `hud-test` looked for a version of the readability skill that is no longer installed; it now takes the newest.
- Checks, all passing: `rewind-test` 25 (new: every level, up to 10 s back), `same-rules` against 91-gamepad on the 7 levels, `smoke`, `screens-test` 31, `pad-test`, `touch-test`, `run-test`, `url-run-test`, `lives-test`, `score-test`, `ending-test`, `review-test`, `draw-test`, `sfx-test`, `bgm-test`, the level tests (`city`, `desert`, `fleet`, `harbour`, `jungle`, `snow`), `bonus-test`, `diff-test`, `ship-test`, `side-test`, `trueboss-test`, `vfx-test`. `hud-test` lists findings, on the rewind's display only the size of its letters (the same as the other HUD text). Keeping a state takes about 1 ms (7 at most) every 0.5 s in headless Chromium.
- Not tried: a real pad's trigger, a real phone, the feel of the speed and of the 0.5 s before play goes on.

## 91-gamepad (not played yet)

The author: "add gamepad support".

- Input side only: `pollPad()` reads `navigator.getGamepads()` once a frame (before the frame's ticks) and sends key events for what changed, so the existing key handler does everything (the choice, the settings, CONTINUE, PAUSE, the end of a run, the title). The rules still see only `[dx, dy, a]`; recordings keep their form.
- Standard mapping: D-pad or left stick → arrow keys (the stick presses past 0.5 and lets go below 0.35), A (0) → Space, B (1) → Esc, Start (9) → P in a run, Enter elsewhere (it keeps the key it pressed until let go). Every connected pad counts.
- A direction held is sent again as a repeat while its key is off in play (a run's start clears the keys, as a held keyboard key's repeats restore them). The choice and CONTINUE ignore repeats, so a held direction moves them once.
- Considered and left out: an analogue speed (the ship moves at one speed on each axis, as with keys; a slower speed would be a new input to the rules), menu repeats on a held direction, a button for the review's download (N), prompts that name pad buttons.
- Known: a keyboard arrow and the same pad direction held together: letting go of one releases both (both write the same key). Not tried with a real pad (Chrome exposes a pad only after a button is pressed on the page).
- Checks: `pad-test` 14 (new), `smoke` 15, `review-test` 8 (replays match), `touch-test` 13, `screens-test` 30.

## 90-nodevkeys (not played yet)

The author: "remove the development keys" (decided on 70-capsize, to be done last).

- Removed: Shift with T (slow), Q (palette quantisation), L (outlines), O (sound texture), G (wreck look), H (background), K (dither), F (drawing-only effects) and V (the progress bar), with the functions only they used (and `toggleBgm`, used by nothing). The look and sound keep their defaults.
- The tools set what they need through `__proto`: `toggleProg` (review-test's jump, smoke's check that the bar exists), `toggleEra` (sfx-test's texture switch), and the existing `setDith`, `setHaze`, `setVfx`.
- The letters that were development keys now start a run from the title loop like any other letter; P (pause) and N (the review's download) still do not. The review kit's list of used keys is cut to the game's own.
- Kept for the tools: `?lv=`, `?flat=1`, `?trueboss=1`, `?touch=1`, R on a level on its own.
- Checks: `smoke` (its demo item now presses N and Shift alone), `review-test`, `sfx-test`, `screens-test` 30, `draw-test`.

## 89-pauseshake (not played yet)

The author: "pausing while the screen shakes leaves it shaking."

- Cause: the shake draws a new random offset on every frame while its time is left, and that time runs only in the game's tick, which stops under PAUSE: so it shook for as long as the pause lasted.
- Fix: drawing only. No shake is drawn while paused; what was left of it plays out after resuming. Tested: paused, six draws give one picture; running, six give six.
- Checks: `review-test`, `draw-test`, `smoke`.

## 88-bosspts (not played yet)

The author, on 87's questions: "the shells go out, with no points"; "1. show the boss's points; 2. not needed; 3. Space resumes; Z too?"

- **The flagship's shells** still go out when it goes down, now with no points (40 each until 87, added with nothing shown).
- **A boss's points** are shown big even at ×1 (until 87 only a quick kill, ×2 to ×4, showed them). `score-test`: the points with no pop over 1,000 no longer include a boss (10,000) or the flagship's shells; 94.6% of the points come with a pop (87: 93.7%).
- **PAUSE**: a decide key (Space, Enter or Z, as everywhere else) resumes, as P does; under `PAUSE` the screen says `SPACE  RESUME` and `ESC  TITLE` (touch screens keep their RESUME and TITLE to tap). Tested: Space, Z and Enter each resume.
- Not done (the author: not needed): a way back from the choice to the title on a phone.
- The flagship's shells no longer score, so a recording that reaches its destruction replays only on the build it was played on (as always).
- Checks: `review-test`, `draw-test`, `fleet-test`, `trueboss-test` 16, `screens-test` 30, `url-run-test` 8, `touch-test` 13, `smoke`, `score-test` 2 / 2.

## 87-hudcheck (not played yet)

The author asked whether the bots were enough to check the scoring and the screens, then agreed to the four further checks proposed: points against what is shown, the screen's readability, the keys and taps on every screen, and a long run.

- **Points against what is shown** (`tools/score-test.cjs`, you_s3, 2 seeds, every level and ship, 42 runs): no pop shows points that were not added, and every multiplied kill (×2 to ×4) shows one. 93.7% of the points come with a pop. Added with no pop: kills at ×1 (by design: a pop marks a multiplier or a bonus), including **a boss shot down at ×1 (10,000)**, and the flagship's 40 points a shell at its destruction (about 1,700 to 3,500). These were put to the author (see 88). The tool's first version gave the URL's ship from 0 (it counts from 1), so STANDARD ran twice and CONDOR never; corrected.
- **Readability** (`tools/hud-test.cjs`; the HUD records what it draws: `hudRec`, drawing only; checked with the readability skill's checker, whose self-test passed):
  - Fixed: pops are kept off the boss's bar (they stopped at y 28, on the bar, which was drawn over them: "2400 X3" was half hidden); pops are kept off the touch pause button (it was drawn over them); pops are cleared when CONTINUE is asked (the clock stops there, so a pop from the last kills stood under the count).
  - Kept: a pop on the level's card or on STAGE CLEAR can happen but is rare (with you_s3, 21 runs: 0 of 72 pops in the card's 3 s met it; 2 met STAGE CLEAR); a pop under PAUSE stays where it was.
  - Kept, noted: pops last 0.5 s (1 s big); the checker's rule of thumb asks 0.55 to 0.75 s for 3 to 7 letters. The 5 × 7 letters on a phone held upright (fit's scale about 1.43) are 10 CSS pixels tall, under the checker's 12; this is the screen's own size (240 × 320). The same holds for the ships in reserve (7 dots tall); the boss's bar is 3 dots thick, but long and clear in colour. `hud-test` leaves these accepted findings out and fails on any other.
  - An isolated reader (an agent that saw only two frames) named every HUD element: the score, HI, the ships in reserve, 1UP as an extend, STAGE, the boss's health, the pops and the touch pause button. It read the pops' colours as the size of the points; they are the quickness multiplier (×2 grey-blue, ×3 white, ×4 orange), which comes to much the same.
- **Keys and taps** (an audit against SCREENS_DESIGN's Keys and Touch): no confirmed gap. CONTINUE ignores the first second for a tap as for a key (`main.js` 4534; tested both ways). Questions for the author: on the choice a phone has no back to the title (the choice goes back after 30 s untouched); Space does nothing under PAUSE (P resumes, Esc or X goes to the title); in full screen Esc is the browser's.
- **Long run** (`tools/soak-test.cjs`, 20 minutes of the title loop, live): the heap after GC 58.7 MB in the first half and 58.2 MB in the second; the game's lists do not grow; no page errors.
- Clean-up: `commandLost` lost its shell-points code, left at 0 since 84.
- Checks: `review-test` (every recorded play's hashes match), `draw-test`, `fleet-test`, `screens-test` 30, `touch-test` 13, `smoke`, and the three new tools.

## 86-fullscreen (not played yet)

The author agreed to a FULL SCREEN row in the settings.

- **FULL SCREEN**, after SOUND and MUSIC: choosing it (a decide key, ←→ or a tap) enters or leaves the browser's full screen at once; ON / OFF shows the state as it is. It is not kept between visits, since a browser allows full screen only right after a key or a tap. The row is left out where the browser cannot go full screen (an iPhone's browser).
- In full screen the browser takes Esc and leaves full screen, so Esc does not reach the game there; X still goes back. No F key: F is still a development key (the vfx switch), and those come out at the end.
- The screen already fits the window (`fit()`); full screen gives it the height the browser's bars took.
- Checks: `screens-test` 30 (a new item: the row is third, enters full screen, and leaves it on a second press; the ERASE items, which reached ERASE by one ↓, now pass over the new row), `touch-test` 13.

## 85-listcolor (not played yet)

The author: "the same colour is fine". The level list at the end shows every level's name in one colour; until 84 a level whose boss got away was grey, with nothing to say why. Drawing only: the rules are unchanged.

## 84-noclear (played once)

### Session 84-noclear s1

`playtests/84-noclear/s1/`: two runs, both replayed on `snapshots/ember-hawk/84-noclear/` with every hash matching. The author: "ok".

- Run 1: GALE FALCON, REVERSE, 8 credits; game over at its 7th stage (farmland), 7 continues used, 121,700 points.
- Run 2: EMBER HAWK, normal order, 8 credits; all clear with 3 continues, 303,340 points. The desert's boss got away (`fled`); every other boss was shot down.
- The author asked why only DESERT was grey on the level list at the end. A level's name is white when its boss was shot down and grey when the boss got away (`drawLevelList`, `r[3] === 'down'`). Made one colour in 85.

The author: "clearing every shell when a boss's part breaks lowers the difficulty more than needed, so it is not needed? Clearing at the boss's destruction is fine. If some mid-size craft do it too, that is not needed either."

- **The flagship (the fleet's boss)**: a part's break no longer puts out its shells; they go out (40 points each) only when it goes down (its core, `arkClear`). The other bosses never cleared shells at a part.
- **Commanders (the fleet's mid-size craft)**: losing the commander no longer puts out its squadron's shells; the squadron still stops firing and breaks away, for no points.
- **Cost, and what was given back**: EMBER HAWK, 16 seeds, the fleet's ships lost per run rose from 0.3 / 1.8 to 2.2 / 3.4 in REVERSE (you_boss / you_s3), where the fleet is the first stage, and from 2.9 / 3.8 to 3.5 / 4.9 in normal order, where it is the last. REVERSE's fleet was eased back: `POS_DIFF.reverse[0]` rate 0.65 → 0.58 (0.5 left it at 0.4 to 0.8 ships) and `BOSS_DIFF.reverse[0]` rate 1.7 → 1.3. Normal order was left as it is: its last stage is meant to be hard, and the runs stay within 3 continues.
- REVERSE, 32 seeds per ship, both bots, continues needed: EMBER HAWK 6.7 ±0.16 (71% within 8 credits), GALE FALCON 7.4 ±0.18 (51%), IRON CONDOR 8.0 ±0.18 (37%); 82: 7.0 / 7.5 / 8.1. The order of the ships holds. GALE FALCON still loses most in the fleet (4.3 per run; 4.9 on the fleet alone).
- Checks: `fleet-test` (its two items now expect the shells to stay, and the flagship's to go at its destruction), `diff-test` 16, `ship-test` 22, `trueboss-test` 16, `run-test` 23, `review-test`, `smoke`, `draw-test`.

## 83-nestfire (not played yet)

The author: "fix it" (the jungle's guns and the fire), "and swap the red of the leading shells for the fast shells' blue: the fast shells red". Then: "if it does not work well, this element may be removed".

- **Guns and fire**: a gun the fire reaches catches fire and burns up in 2.5 s (`NEST_BURN`), unable to fire, for the forest's ×3: uncovered by the fire, or out (however it came out) with a tree burning within 3 (`NEST_FIRE_R`); a fuel dump's blast with its 6 also burns one up. Until 82 only a gun uncovered by the fire was hurt, 4.4 of its 12, and a gun out first stood unhurt in the flames.
  - First try (a gun out among trees burning within 2.3 burns while they do) did not do it: with you_s3 over 8 seeds of the jungle alone, the 33 guns that stood in flames all lived until shot or off the screen (in flames about 0.6 s each: a gun's own few trees burn out or are thrown down quickly). With the rule as built, a gun that stood in flames was down to 0 to 0.1 of its health when it went; the ship's shots land the last of it.
  - Whole runs, EMBER HAWK, 16 seeds: REVERSE 5.9 / 7.6 continues (you_boss / you_s3; 82: 6.5 / 7.6 on 32 seeds), normal 1.9 / 2.4: no change worth correcting. The element is kept.
- **Colours**: the fast shells (GALE FALCON's) are drawn in the red-orange of the leading shells; their violet is no longer used.
- The test API gives `ebullets` (read only).
- Checks: `jungle-test`, `diff-test` 16, `run-test` 23, `review-test`, `smoke`, `draw-test`, `sfx-test`.

## 82-revcurve (played once)

### 82-revcurve s1

- One run, IRON CONDOR, REVERSE, 8 credits: all 7 continues used, game over in the farmland (stage 7) at 117 s, before the true boss; 132,420 points, 4 extends. The replay is in step.
- Ships lost: fleet 2, harbour 3, desert 6, city 2, jungle 7, snow 7, farmland 1 (bots with CONDOR, mean of you_boss and you_s3: 2.4, 1.5, 1.9, 4.3, 6.1, 5.5, 9.6 with the true boss). The losses rise through the run now; the desert still costs the author about 3 times the bots, the city about half.
- The author: "it looks correctly harder now". And: "the jungle's guns seem to be caught by the fire sometimes and sometimes not: why? Is it better that they are caught properly?"
- The jungle's 15 hidden guns in this run (traced on the replay): 9 came out because the ship came near (they throw their trees off), 6 because the trees over them burnt. Only a gun uncovered by the fire is hurt by it, and only for 2.2 s at 2 a second (4.4 of its 12): alone the fire never kills one; 3 were finished by the fire after the ship's shots, the rest shot. A gun that came out first and then stood in burning trees took nothing (one with 9 trees burning round it at 172 s).


On 81-diff s1 the author: "the later levels of REVERSE do not rise enough in difficulty and shell speed. The normal order's late levels are still the hard ones".

- **The curve**: REVERSE's first three (fleet, harbour, desert: the normal order's last) eased, rate 0.65, 0.55 (fans −1), 0.6; from the city the rate and the shells' speed climb: city 1.2 and 1.3, jungle 1.15 and 1.4, snow 1.35 and 1.5, farmland 0.87 and 1.55. The harbour's boss rate 1.3 with a fan +1 to 1.0; the desert's 2.2 / fan +2 / speed 1.3 to 1.6 / +1 / 1.15. The true boss keeps 81-diff's shell speed (its own factor 0.77, so 1.55 × 0.77 = 1.2): it was set on the author's own fights.
- **The ships in REVERSE**: FALCON's rate 1.1 to 1.15 (1.1 left it level with EMBER HAWK once the speed met the cap: speed hardly touches it; 1.25 put it above CONDOR), CONDOR's 1.05 to 1.08 (1.15 gave 9.6 continues).
- **Result** (32 seeds a ship and bot, REVERSE; the normal order unchanged from 81-diff): continues needed, both bots, mean ± its error: EMBER HAWK 7.0 ± 0.2 (64% within 8 credits), GALE FALCON 7.5 ± 0.2 (50%), IRON CONDOR 8.1 ± 0.2 (34%). EMBER HAWK's ships lost a level, you_boss / you_s3: fleet 0.6 / 2.0, harbour 1.2 / 1.1, desert 0.9 / 1.2, city 4.3 / 4.5, jungle 4.1 / 5.0, snow 5.3 / 4.8, farmland with the true boss 9.1 / 10.3.
- **Not settled**: from one run, the author's losses run about 3 times the bots' in the harbour and 3.6 times in the desert, and 0.75 to 0.95 times in the city and the jungle. Carried over to 82, that gives the author about 31 ships for REVERSE against about 28 that 8 credits and the extends give: short by about one credit. One run is too little to set it on; the next session decides.
- Checks: `diff-test` 16, `ship-test` 22, `trueboss-test` 16, `run-test` 23, `review-test` (recordings replay), `url-run-test` 8, `smoke`, `draw-test`.

### 81-diff s1

- One run, EMBER HAWK, REVERSE, 8 credits: all 7 continues used, game over in the snow (stage 6) at 118.7 s, 127,040 points. The replay is in step.
- Ships lost: fleet 2 (bots 1.4 / 2.6), harbour 7 (2.4 / 1.9), desert 10 (2.6 / 2.9), city 3 (4.5 / 3.6), jungle 3 (3.4 / 2.8), snow 2 by 119 s. At the harbour's boss 3, the desert's 2; the rest of the desert's from many kinds (line, ornithopters, moths, sails, buggies, from behind).
- What was done: 82-revcurve.

## 81-diff (played once)

The author, after the bots' figures for REVERSE (you_boss through to the end 10 of 10): "REVERSE is quite easy now, so raise the shells' speed a lot all round (the fast ship especially) and so on, until 8 credits clear it only just. Overall the standard ship is to be the easiest, then the fast one, then the powerful one. The number of enemies may be changed too. The leading shells do not work well now: may they go?" Asked on whom "only just" rests, against the author's own two REVERSE runs (68-from, 69-fire2: 3 ships lost in the fleet, 4 in the harbour, 2 early in the desert, about twice the bots, though both ended on NO with credits left), the author: "raise it on the bots".

- **The leading shells removed** (GALE FALCON's every 5th single aimed shell): single aimed shells are as EMBER HAWK's for it.
- **REVERSE**: shells 1.2 times as fast at every position (`POS_DIFF.reverse`); the caps raised (speed 1.3 to 1.6, rate 1.6 to 2.0).
- **The ships** (both orders, `SHIPS[i].diff`; REVERSE only, `diffRev`): GALE FALCON rate 1.25 and speed 1.1, in REVERSE rate 1.1, speed 1.1 and fan +1 more; IRON CONDOR rate 1.1, in REVERSE rate 1.05 more. EMBER HAWK as it was. The enemies' numbers were not changed.
- **How it was set**: a new tool, `tools/run-batch.cjs`, plays whole runs with unlimited credits and counts the continues needed (values tried without changing the game). Trials, REVERSE continues (you_boss / you_s3, 8 seeds):
  - Before: EMBER HAWK 6.0 / 6.1, FALCON 4.5 / 4.9, CONDOR 4.5 / 5.4 (EMBER HAWK the hardest). Normal: about 2 for all three.
  - Shells 1.25 everywhere, FALCON 1.15 more: EMBER HAWK 8.6 / 7.0, FALCON 4.4 / 5.1 (speed hardly touches it: at 215 it outruns fast shells), CONDOR 6.1 / 5.3.
  - Shells 1.2, FALCON rate 1.1 / 1.25 in REVERSE, CONDOR rate 1.1 / 1.3 in REVERSE: CONDOR 12.6 / 12.9 (the slow ship is hurt most by speed and rate together), the others near the aim.
- **Result** (16 seeds a ship and bot): continues needed, you_boss / you_s3, and REVERSE passed with 8 credits (7 continues or fewer):

  | | Normal | REVERSE | 8 credits |
  |---|---|---|---|
  | EMBER HAWK | 2.0 / 2.4 | 6.9 / 6.3 | 69% / 75% |
  | GALE FALCON | 2.8 / 3.7 | 8.0 / 6.8 | 25% / 69% |
  | IRON CONDOR | 3.1 / 3.7 | 8.2 / 7.4 | 38% / 38% |

- **Not measured / uncertain**: difficulty is uncalibrated; the targets rest on the bots only, and the author's two REVERSE recordings lost about twice what the bots lose in the first levels. FALCON and CONDOR are close in the normal order. The bosses' own factors (`BOSS_DIFF`, `bossDiff`) were left; the true boss is faster with the rest of REVERSE.
- Checks: `diff-test` 16 (the leading shells' item now asks for none), `trueboss-test` 16 (its music item left the demo first: nothing plays there since 73-quiet, a failure of the test since then), `ship-test` 22, `run-test` 23, `review-test`, `url-run-test` 8, `lives-test`, `smoke`, `screens-test` 29, `ending-test` 12, `draw-test`.

## 80-noland (not played yet)

The author, on the endings: "at the ending the ship disappears but its shots keep coming. And the landing at the end is not needed; THE END may come straight away".

- **Shots**: the rules go on after a run's end (the ship fires on, unseen since the HUD draws it leaving). Once the ship has left, its shots are not drawn and the shot sound is not played; the rules are untouched, so recordings replay as before.
- **The landing removed**: after the true boss's fall the ship climbs off as in the normal order's end, then `THE END` alone over the darkened scene, the list, the records. The dusk scene's code is gone.
- The ship now climbs off in every cleared end (REVERSE with the true boss gone too), so it never vanishes without leaving.
- Checks: `ending-test` 12 (new: no shot heard after the ship has left); `review-test` (recordings replay), `draw-test`, `smoke`, `screens-test` 29, `sfx-test`, `run-test` 23 pass.

## 79-contsel (not played yet)

The author, on 78-touch: "CONTINUE's left and right keys respond badly".

- **Cause**: the HUD is drawn again only when a key of what it shows changes, and CONTINUE's choice (`contSel`) was not in it. The choice changed at once, but `>YES` / `>NO` was drawn only at the count's next second, up to 1 s late; pressed twice within a second it looked as if nothing happened. Measured headless: on 78-touch the HUD's YES / NO row stayed the same after →, on 79-contsel it changes at once.
- **Fix**: the choice is in the key.
- Checks: `screens-test` 29 (new: ←→ change the YES / NO row within 0.12 s); `smoke`, `touch-test` 13.

## 78-touch (not played yet)

The author: "how do the menus work on mobile?" Then: "go ahead as recommended". As recorded in `SCREENS_DESIGN.md`, "Touch".

- Rules: untouched (a pause, a quit and taps on screens are outside the rules).
- Checks: `touch-test` 13 (new, on an emulated phone: Chromium's mobile emulation, not a real device). All the other checks pass: `screens-test` 28, `ending-test` 11, `review-test` (recordings replay), `url-run-test` 8, `run-test` 23, `smoke`, `lives-test`, `draw-test`, `sfx-test`, `bgm-test` 24. On the way: a mouse click while paused resumed the game at first, which broke `review-test`'s paused stepping with the mouse; taps on the pause screen are now for touch screens only (a mouse: P resumes, as before). `smoke` starts the run from the prompt's row; `screens-test` reads the last 12 sounds for the start sound (the demo's sounds pushed it out of the last 3).
- Not tested: a real phone (the size of the `II` and the rows under a finger, the browser's own gestures).

## 77-hi (not played yet)

The author, asked whether the title's HI should follow the ship and order last chosen: "HI may follow the ship and order last chosen".

- Outside a run (the title, the demo, the records), HI is the top of the table of the ship and order last chosen; on the choice, of the ship and order being chosen. It was the best of all six tables.
- Checks: `screens-test` 28 (new: the last chosen GALE FALCON NORMAL gives its 300000, not the best table's 900000; choosing EMBER HAWK on the choice gives its 500000).

## 76-keys (not played yet)

The author: "the title says PRESS START and the demo PRESS ANY KEY: should they be aligned to ANY KEY? Is it really SPACE, not ANY? Should Z work too? Should CONTINUE be a choice with the arrow keys rather than SPACE / ESC? Is the keying and the menus consistent overall?" A survey found: prompts differing between screens of the same loop and not saying what works; two ways of answering yes or no (ERASE's choice, CONTINUE's direct keys); no Z or X; R restarting a run at once. On "which key START is will be learnt on the choice's PRESS SPACE" the author: "a first-time player does not know". Then: "PRESS SPACE, and the rest as recommended".

- As recorded in `SCREENS_DESIGN.md`, "Keys". The level's card is also hidden while paused (it lay over `PAUSE` at a level's start).
- Rules: the input's third slot holds the same answers (2, 3), taken from the same tick; recordings replay (`review-test`).
- Checks, all passing: `ending-test` 11, `run-test` 23, `smoke`, `lives-test`, `draw-test`, `sfx-test`, `bgm-test` 24, and `screens-test` 27 (new: R does nothing in a run; CONTINUE → and Z is NO, back to YES and Space goes on, X is NO; P and Esc to the title; X backs out of the choice), `url-run-test` and `review-test` give up with P and Esc instead of R.

## 75-endings (not played yet)

The author, on the three proposals after 74-revmusic: "you may go ahead as recommended".

- **STAGE ORDER**: the choice's row ORDER is named STAGE ORDER (as the level's card says STAGE), its value on the line below.
- **REVERSE's opening shown**: on the run that opens it, `REVERSE OPEN` blinks and `THE FORTRESS WAITS` stands under the level list; on the first choice after, REVERSE is chosen and `NEW` blinks by the row (`ember-hawk-reverseSeen` kept in the browser; ERASE RECORDS clears it with REVERSE, so `NEW` shows again when REVERSE is opened again).
- **The endings** (`SCREENS_DESIGN.md` §9, step 6), as recorded there. Kept outside the rules: the points a continue took off (`RUN.lost`) and whether this run opened REVERSE (`RUN.revNew`) are not in the hash.
- Checks: `ending-test` 11 (new), `screens-test` 20 (its REVERSE start no longer presses → : REVERSE is chosen already), `smoke`, `run-test` 23, `review-test`, `url-run-test` 8, `lives-test`, `draw-test`, `sfx-test`, `bgm-test` 24, all passing; the rules unchanged (`review-test` replays match, `draw-test` the same state drawn or not).
- Not seen in motion by a person: the ship's climb and landing were checked from still frames only.

## 74-revmusic (not played yet)

On 73-quiet the author: "after stage 7 starts the music does not sound for a while", then: "when started in REVERSE the music did not sound for a while".

- **Cause**: REVERSE begins with the fleet. At page open only the page's first level's pieces were baked (farmland's and its boss's); a REVERSE run began with the fleet's piece unbaked, and it was baked in slices of 3 ms a frame while the level played. Measured on 73-quiet (headless, the run started 1.5 s and 6 s after the page opened): the fleet's first segment at 8.9 s and 8.7 s of play. Opening stage 7 directly (`?level=7`) and a normal run's own change of level were not affected (music at 0.2 to 0.4 s).
- **Fix**: at page open the fleet's piece is baked second, right after the first level's and before its boss's (that one is wanted minutes later, and `bakeAhead` has it by then). A run's start (the choice, or a run from the address) finishes its first level's piece on the spot if it is not ready, as the first key already did for the page's own level.
- **Cost, not settled**: in this sandbox one piece takes about 5 s to bake at once, and the page-open baking reaches the fleet's about 16 s after opening; a REVERSE run started sooner than that froze 3 to 4.5 s on Space before play began (the music then at 0.3 s). On the author's machine the baking is likely several times faster; not measured there.
- Checks: `screens-test` 20 (new: a REVERSE run started 1.5 s after opening has the fleet's music from the level's start), `bgm-test` 24 (B1 waits for the level's and the boss's pieces by name; B4 waits for the choice after the title's 0.5 s), `run-test` 23, `url-run-test` 8.

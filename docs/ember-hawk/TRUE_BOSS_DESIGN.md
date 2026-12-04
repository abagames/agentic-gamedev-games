# The true boss: the fortress in earnest

`META_DESIGN.md` §6: the true boss at the end of REVERSE; an answer for each of the three ships; it can be destroyed by all of them. This is the sheet of `LEVEL_AUTHORING.md` §9, item 4, for one boss.

## 0. How it came to this

- CINDER WING (59-true: mirror fire, a slipstream, an echo of the ship's path) was dropped by the author after playing it: its attacks were not much fun.
- SOLAR TALON (60-talon: a new heavy craft whose shells came from its nozzles) was dropped by the author: the craft being worn away phase by phase looked wrong.
- The author then chose: the same look as the first boss (farmland's fortress), with strength, mobility and attacks far beyond it, as another pattern; it takes the fortress's place in REVERSE (not a second boss after it). Its motion must have weight, not look comic; jets and verniers may be added, and they must match the motion exactly.

## 1. Place

REVERSE's last level is farmland, whose boss is the fortress. There, the fortress in earnest comes instead of it, at the same time. `?trueboss=1` brings it alone over farmland 2.5 s after the start, at REVERSE's last position. The level's end time does not end the level while it is there; the run ends 4 s after it is down or gone (95 s after it came).

## 2. The craft

The fortress's own model, paint and parts (`T_BOSS`: wing guns 5 / 6, engines 7 / 8, the core), breaking as the fortress breaks. What is added is drawn from its motion alone:

- **Weight**: it moves by thrust. Its acceleration has a limit (110 px/s², phase 3 1.3 times) and changes only gradually (from nothing to full in 0.35 s); its speed is held to 115 px/s (phase 3 1.3 times); it aims for a place and brakes in time to stop there. It banks into a sideways push and dips its nose as it drives forward: it leans with its thrust, not its speed.
- **A change of phase**: it brakes to a stop, then fires every jet at once for 1 s (they push against each other: it does not move), with a shake and a rumble; it fires nothing from the change until the surge ends.
- **Jets** (`truefJets`, read by the drawing and nothing else): forward thrust (down the screen) lengthens the main flames at the four nozzles behind the engines, from a short blue-white idle to a long orange flame; thrust back up the screen fires two white jets from the nose; sideways thrust fires white jets out of the opposite wing tip. A jet shows only while its thrust is there, so a slide starts with one wing tip firing and ends with the other, and the entry from the top ends braking on its nose jets. A broken engine shows no flame.

## 3. Moves

- **Entry**: down from the top at speed, braking to its place; it fires nothing before it has stopped.
- **Shift**: across to a point on the other half (the wing tips kept on the screen), then a hold of 1 s (phase 3 shorter).
- **Lunge** (phase 2 on: every third move, every other in phase 3): it backs 18 px up over the ship's column (chosen then), drives down at it to y 172, hangs 0.4 s and climbs back. Its body hits, as the fortress's does. As it drives down, its core fires an aimed three-way every 0.45 s.

## 4. Attacks: one shape for each phase

After 61-truef s1 (the author: "the attacks change little between phases"; then: "a ring in every attack gives the same impression"): rings only in phase 1, and each phase its own shape.

| | The fortress | In earnest |
|---|---|---|
| Strength | hull 900, guns 40, engines 55 | hull 1800, guns 100, engines 140; shots on the inner wing (±40 px) count on the hull |
| Wing guns (while they live) | an aimed three-way every 1.4 s | the same three-way twice, 0.2 s apart, every 2.0 s (GALE FALCON every 1.4 s); each ship's own form of fan |
| Phase 1 core: rings | a ring of 18 every 2.2 s | two rings of 18 at once, half a step apart, at two speeds, every 2.6 s, while it shifts |
| Phase 2: a curtain and a fan | two turning arms; an aimed fan | while it shifts, each live engine drops shells straight down every 0.09 s (its path becomes two walls); stopped, an aimed seven-way every 1.3 s; lunges |
| Phase 3: closing waves over the curtain | a ring of 24 every 1.3 s | the curtain goes on while it shifts and lunges; every 1.15 s (GALE FALCON 1.45 s) three aimed waves 0.22 s apart, each narrower and quicker: seven over 0.36 rad at 120 px/s, five over 0.2 at 145, five over 0.1 at 170 aimed where the ship will be in 0.4 s; lunges every other move, 28 px deeper (to y 200); holds of 0.45 s; motion 1.3 times |

The seven-way and the waves are its own shots, the same for every ship (not turned into GALE FALCON's single fast shells: with them it lost 0.58).

Phases by the hull, so that each is seen however fast it is hurt: 2 at 70% (or both guns down, or after 22 s), 3 at 28%.

After 62-phases s1 (the author: "the last attack is the weakest"): its waves were all aimed at one point and a small step aside missed all three (the replay: shells within 24 px of the ship 2% of phase 3's time, against 30% in phase 1). Now the first wave is wide, the last leads, and the curtain stays; the bots: within 24 px 24% of phase 3 against 10% in phase 2 and up to 18% in phase 1, and most ships are lost there. Phase 3 shorter (from 35% to 28%) and the hull lower, so that the whole stays at about 2.

After 63-final s1 (the author destroyed it in 50 s losing none; phase 1 6 s, phase 3 10 s; shells within 24 px 26% of phase 2 and 5% of phase 3, flying close under it): the author chose to set the true boss on their own play, not the bots'. The hull 1200 to 1800, so that at the author's pace each phase lasts long enough to be seen (about 75 s in all); phase 3's waves every 1.15 s; its lunges reach 28 px lower, at a ship flying close under it. In 61-truef, phase 2 came only with the guns or the time: the author took the hull to 45% within phase 1 and phase 2 lasted 4 s.

## 5. An answer for each ship

| | Shifts | Lunge |
|---|---|---|
| EMBER HAWK | Its wide shot keeps on the craft as it moves | Out of the column as it backs up |
| GALE FALCON | It must follow the craft; the holds are its moments | Its speed lets it wait for the lunge and pass beside it |
| IRON CONDOR | Its wide fire breaks the guns first | It must go when the craft backs up, not when it drives |

## 6. Figures

- **Ships lost** (bots, endless ships, `?trueboss=1`, 6 seeds each; 64-earnest, with the bots seeing the true boss as a boss):

  | | you_s2 | you_s3 | you_boss | Seconds to destroy it (you_boss) |
  |---|---|---|---|---|
  | EMBER HAWK | 4.0 | 4.67 | 4.33 | 73 |
  | GALE FALCON | 3.67 | 3.0 | 2.33 | 68 |
  | IRON CONDOR | 4.67 | 4.0 | 4.0 | 67 |

  The author in 64-earnest s1 (EMBER HAWK): 3 ships lost in 44 and 50 s with 2 to 3% of the hull left, so about 4 ships and about 52 s to destroy it; you_boss, fitted to the author's boss fights, loses as many and takes longer (it hurts the true boss about 0.7 times as fast as the author).
- **A fault in the bots, found while fitting you_boss**: the true boss is a kind of its own (`truef`), and the bots took only kind `B` for a boss, so on it they flew with their stage settings. All the bot figures for the true boss before this (the rows below, 59-true to 64-earnest) were measured so. With it fixed, you_s2 and you_s3 lose more ships and destroy it sooner.
- **Before** (bots blind to it as a boss: mean of you_s2 and you_s3; EMBER HAWK / GALE FALCON / IRON CONDOR): 64-earnest 3.75 / 3.58 / 2.42 (90 / 93 / 72 s). 64-earnest: set on the author's play, above the bots (the author's choice); 5 of 36 bot runs ended with it leaving (EMBER HAWK 3, GALE FALCON 2). 63-final: 2.25 / 1.67 / 2.08, 65 / 65 / 47 s, all destroyed; 62-phases: 2.33 / 1.67 / 2.33, 81 / 77 / 58 s. The author in 61-truef s1 (EMBER HAWK, 3 ships a run): two runs lost 3 ships within 30 s, the third destroyed it in 51 s losing 1, taking the hull far faster than the bots.
- **Tried and not adopted** (63-final): all three waves of seven, the last two leading, every 1.2 s (the bots stayed in phase 3 50 s a run, 8 ships a minute there); the waves as built with the hull at 1500 and phase 3 at 35% (3.75 / 2.63 / 3.0), at 1300 and 28% (2.58 / 2.33 / 2.17). (62-phases): the hull at 1000 with the new phases (1.08 / 0 / 0.67, 34 to 45 s); the seven-way and waves in GALE FALCON's form (0.58), the waves alone in its form (0.83), the waves the same for all at 1.2 s (2.58 and 3.5), at 1.7 s (1.42). (61-truef): hull 2250, guns firing two five-ways every 1.3 s, a lunge fan of five, phase 3 rings every 0.75 s (all runs ended with it leaving; 4 to 11 ships lost); hull 1600 with the guns every 1.8 s (still leaving, 4 to 7); the hull's hit area as the fortress's (EMBER HAWK 3.5, 80 s); GALE FALCON's guns at 2.0 s (0.92), and at 1.4 s with a hull of 1200 (2.5).
- **Checks** (`tools/trueboss-test.cjs`, 16): alone with `?trueboss=1`; it fires only after it has stopped; the limits of acceleration, of its change and of speed over 75 s (its thrust dying away as it breaks up keeps them too: a fault found by it); each jet only with its thrust; phase 2 at 70%, the change's stop and surge without fire; rings only in phase 1; the moves of each phase; the lunge to the ship's column, low on the screen, its body hitting; destroyed by all three ships; no shell from off the screen; the longest silence below 2.5 s; replay; in REVERSE's farmland in the fortress's place, kept past the level's end time, the run's end; the normal order's fortress unchanged and the same in voxels and colours; the music.
- **Not measured**: the author's play; whole REVERSE runs with it (§2's REVERSE figures counted the true boss apart, as a fight after the fortress; it now replaces the fortress).

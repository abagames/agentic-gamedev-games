# Level design strategy: EMBER HAWK stage 1

## Premises (decided)

> The premises at the start. A boss was added later (§11), and the ship can now be hit, though it is never shot down (§9). §1 to §13 are a record in order of time, and their numbers are those of the time; the newest measurement is in §14.

- Do not imitate area 1 of Raiden II. The structure is our own.
- The length is about 3 minutes (180 s). No boss. The ship cannot be hit.
- Priorities: ① fun and pacing as a game, ② how the visuals unfold. The relation to destruction effects is not considered.

## 1. Where to place the core of the fun

The ship cannot be hit, so "avoid so as not to die" is no aim. Instead, the player is always pressed with the following 3 decisions.

| Decision | Mechanism |
|---|---|
| **Where to take position** | Fire is automatic and goes straight up. An enemy cannot be destroyed without getting directly below it, and an enemy that is missed escapes off screen. |
| **When to avoid** | Being hit by an enemy bullet **resets the chain multiplier to 0**. The further forward you go to attack, the less room there is to avoid. |
| **When to use a bomb** | At most 3 bombs. They erase bullets and protect the chain, but if used there are fewer for the next peak. |

### Scoring rules

> **The chain and multiplier were removed in 05-heavysfx** (the author's decision). The score is now the total of kill points, and a hit does not cost points. The descriptions of the chain in this section, and the "longest chain" numbers in the following sections, are kept as a record of the time.

- Kill points: fighter 100, turret 200, tank 300, bomber 1500, gunship 3000.
- **Chain**: destroying within 2.0 s of the previous kill extends the chain by one. The multiplier is `1 + floor(chain / 4)`, with a limit of ×8. Going 2.0 s without a kill, or being hit, returns it to 0.
- Score = kill points × multiplier.
- **Bombs**: at most 3, starting with 2. One is refilled at 60 s and one at 120 s.
- At the end, show the score, the kill rate (destroyed / appeared), the number of hits and the longest chain.

The chain is cut at 2.0 s to give a reason to "move in search of the next prey" in quiet sections too. In quiet sections, slow but tough ground turrets are placed to leave a way of keeping the chain going.

## 2. Designing the pacing

Place 3 peaks, with rests between them. Add only one new element in each section (learn → apply → combine).

| Time (s) | Section | Strength | What newly appears | Terrain (how the visuals unfold) |
|---|---|---|---|---|
| 0–18 | Intro | ★ | V formations of fighters. Only 1 aimed shot | Fields and a river |
| 18–42 | Build | ★★ | Formations crossing from left and right. A column of tanks on the road | A riverside town |
| 42–58 | **Peak 1** | ★★★ | 2 bombers and escort fighters. Fan shots | The centre of the town |
| 58–72 | Rest | ★ | Turrets in the forest (slow and tough; prey that keeps the chain going) | Forest |
| 72–100 | Build 2 | ★★ | **Fighters overtaking from behind**. Fighters diving from above | Where forest and river meet |
| 100–122 | **Peak 2** | ★★★★ | A gunship (scatters bullets in all directions, tough) and a tank unit | Industrial area |
| 122–134 | Rest | ★ | Only a few turrets. One bomb is refilled | The edge of the industrial area |
| 134–170 | **Peak 3** | ★★★★★ | All elements so far are layered. Bombers and gunships appear at the same time | Base |
| 170–180 | Closing | — | No enemies. On to the result display | Fields |

### Principles of pacing

- **A rest is not "nothing"**: bullets are few, but tough prey that pays off if aimed at is placed. Leave the decision of positioning in rests too.
- **Announce a peak before it comes**: 2 to 3 s before a peak, break off the enemies once and change the terrain (entering the town, entering the industrial area).
- **Distinguish peaks by kinds of bullets**: peak 1 is fan shots, peak 2 all-direction shots, peak 3 both. Even at the same strength, the way to avoid changes.
- **The loss from letting one go is visible**: an enemy you miss leaves the screen, and it stays in the kill rate.

## 3. How to check

### Priority 1: is it fun as a game, is there pacing

Run the game in headless Chromium on fixed random seeds and compare the following 4 kinds of player.

| Policy | Contents | What it shows |
|---|---|---|
| `idle` | Does not move from the bottom centre | If a high score comes without moving, positioning has no meaning |
| `sweep` | Only goes back and forth left and right at a fixed period | If monotonous movement is enough, decisions have no meaning |
| `human` | Goes to aim at enemies and avoids nearby bullets. Reaction delay 250 ms, misreading of position ±4px, oversight of secondary threats 30% | Difficulty and pacing are judged by this policy only |
| `precise` | The same judgment as `human`, without limits | Finding loopholes (a monotonous sure win) |

Targets for passing:

- The score of `precise` is **at least 2 times** that of `idle` and `sweep`. Skill shows in points.
- Hits of `human` happen in peaks and hardly happen in rests (the distribution of hits over time has mountains and valleys).
- The course of the tension (number of enemy bullets on screen + number of enemies × 0.5) each 1 s clearly shows 3 peaks and 2 rests. The mean of the peaks is at least 2.5 times the mean of the rests.
- The time without any enemies does not exceed 4 s, except in the closing.
- The kill rate of `human` is 55 to 85%. If everything can be destroyed it is too easy; below half, it is out of reach.

### Priority 2: how the visuals unfold

Take one screen per section and confirm that the terrain is seen to change and that enemy bullets can still be read on the peak screens.

## 4. Results of the checks (`node tools/balance.cjs 5`)

5 seeds (11, 23, 37, 41, 59), each policy run through 180 s. Numbers are minimum / maximum / mean.

| Policy | Score | Kill rate | Hits | Longest chain |
|---|---|---|---|---|
| idle | 39400 / 40900 / 40000 | 0.57 to 0.61 | 259 to 270 | 6 to 8 |
| sweep | 22300 / 25600 / 23740 | 0.32 to 0.34 | 32 to 37 | 8 to 15 |
| human | 63300 / 76800 / 69200 | 0.63 to 0.68 | 13 to 17 | 14 to 25 |
| precise | 95100 / 123000 / 104500 | 0.69 to 0.75 | 0 | 34 to 52 |

Tension per section (mean of human. Number of enemy bullets + number of enemies × 0.5):

| Intro | Build | Peak 1 | Rest | Build 2 | Peak 2 | Rest 2 | Peak 3 | Closing |
|---|---|---|---|---|---|---|---|---|
| 2.3 | 3.1 | 6.5 | 2.9 | 4.1 | 6.7 | 3.0 | 12.6 | 0 |

All checks pass: precise/idle 2.61, precise/sweep 4.4, human kill rate 0.65, peaks/rests 2.89, hits 0.6 in rests and 3.1 in peaks, longest time without enemies 3 s.

### Course of adjustment

1. **First version**: enemies fell before firing, so even in peaks there were only 1 to 3 enemy bullets on screen on average. The human kill rate was 0.89 (too easy) and precise/sweep 1.58 (going back and forth was enough). The intro had 6 s without enemies.
2. **Enemies were made tougher and fire soon after appearing** (health of fighter 4→8, bomber 70→110, gunship 140→220). Passing fire no longer destroyed them, and staying in position directly below became necessary. The sweep kill rate fell from 0.74 to 0.33. The intervals between appearances in the intro were also shortened.
3. **The rest was made a rest**: turrets were changed from 3-shot bursts to slow single shots, and the fan shots of peak 1 raised from 5 to 7.
4. **Build 2 and the rest were reversed**, so 2 crossing formations were added to build 2 and 1 wave of fighters removed from the rest.

### Unconfirmed, cautions

- The limits of the human policy (reaction 250 ms and so on) are not calibrated on a person's play. The judgment of difficulty is **uncalibrated**. When there are impressions from actual play or numbers from the result screen, fit the policy to them and measure again.
- The tension of peak 3 is about 2 times that of peak 2, and the rise at the end is steep. If it feels too heavy in play, this is the first place to review.
- sweep is below idle because moving left and right continually cannot stay directly below an enemy. As intended.

### How the visuals unfold (`node tools/sections.cjs`, `shots/`)

It changes fields → riverside town → forest → industrial area → base → fields. The industrial area was monotonous in plain grey, so green was left in it, and the base's checker pattern was made large and lower in contrast. Even in peak 3 the pink enemy bullets can be read.

## 5. Layout of the terrain (version 2, after Raiden II's screens)

The roads and buildings that had been scattered evenly by random numbers were replaced with layout data per section (`ROAD` / `riverX` / `YARDS` / `BUILDINGS` / `RUNWAY` / `BRANCHES` in `main.js`). Random numbers are used only for details such as the shading of grass and the positions of trees.

### Principles

1. **Buildings few, large, and in places with a reason.** The town is gathered into yards of a few buildings with varied sizes (warehouses, houses, sheds). Pave only around buildings and the passage in the middle of a yard, and make the rest gardens enclosed by hedges.
2. **Draw roads as man-made, by rules different from the river.** The river may be a natural curve, but roads are joined with vertical and horizontal straight lines only (the same idea as Raiden II's quays being made only of straight lines and 45° angles. A diagonal curve becomes jagged on a 1-unit grid and hard to read).
   - Long vertical stretches are kept at least 1 unit from the river bank (water + sandbar). This constraint is checked by `roadRiverViolations()`, and the smoke test confirms 0 violations.
   - Only horizontal stretches cross the river, always with a bridge (with railings). The bridges are at 2 places, z 205 and z 975.
   - **The paved main road appears together with the town.** No main road passes through the fields of the intro; it comes in from the west edge of the screen at z 150. Before that there are only thin dirt **farm tracks** along the edges of the field plots. The road in front of the farmhouse joins the main road as a farm track.
   - **Fields are not made right up to the river.** 3 units from the river bank are a belt of grass mixed with trees, and field plots and farm tracks stop outside it. Farm tracks do not run into or overlap the river.
   - Short dirt side roads lead to the town and the factory. All are vertical or horizontal straight lines.
3. **Place one set piece per section.**
4. **Tie ground enemies to structures.** All turrets stand on paved bases. The bases are laid automatically from the appearance table.
5. **Peaks over a plain surface, rests over set pieces.** In bullet-heavy scenes make the ground simple so that bullets are easy to read, and show the scenery during rests.
6. **Make shadows long and dark.** The light comes at a slant, and a face in shadow is about 40% darker.

### Sections and terrain

| Section | Terrain | Set piece |
|---|---|---|
| Intro | Edged field plots, river, road | Farmhouse (barn, main house, shed, dirt yard) |
| Build | Town | The main road comes in from the west, a town along the road, a **bridge**, a town across the river (with a warehouse) |
| Peak 1 | **Fields (plain surface)** | — |
| Rest | Forest | **Ruins** in a clearing (collapsed buildings and scorch marks). Turrets on bases inside the ruins |
| Build 2 | Forest and river | The main road runs on the east side, away from the river |
| Peak 2 | **Lake (plain surface)** | The river opens into a lake |
| Rest 2 | Industrial area | The 2nd **bridge**, a **factory** (2 chimneys, 3 storage tanks, warehouse, work shed) |
| Peak 3 | **Runway (plain surface)** | Airfield (runway markings, 4 arched hangars, control tower, apron) |
| Closing | Fields | — |

### Results of the checks (version 2, 5 seeds)

| Policy | Score (minimum / maximum / mean) | Kill rate | Hits | Longest chain |
|---|---|---|---|---|
| idle | 35600 / 37400 / 36600 | 0.54 to 0.58 | 276 to 287 | 6 to 8 |
| sweep | 23500 / 27400 / 25280 | 0.34 to 0.35 | 26 to 29 | 7 to 13 |
| human | 62600 / 85100 / 75980 | 0.62 to 0.69 | 8 to 16 | 14 to 38 |
| precise | 76700 / 104100 / 87040 | 0.68 to 0.73 | 0 | 23 to 42 |

| Intro | Build | Peak 1 | Rest | Build 2 | Peak 2 | Rest 2 | Peak 3 | Closing |
|---|---|---|---|---|---|---|---|---|
| 2.2 | 2.8 | 7.0 | 1.8 | 4.2 | 6.4 | 3.0 | 12.3 | 0 |

(Values after redrawing the road in vertical and horizontal straight lines.) All checks pass: precise/idle 2.38, precise/sweep 3.44, human kill rate 0.66, peaks/rests 3.56, hits 0.4 in rests and 2.7 in peaks, longest time without enemies 3 s. The turrets in the ruins fire only slow single shots, so the rest became quieter (1.9) than in version 1 (2.9).

### Unresolved: the difference between precise and human is small

The mean of precise fell from 104500 in version 1 to 79120 right after the layout was remade, and the difference from human (72800) narrowed (after redrawing the road, 87040 vs 75980). Even measured with only the turret positions put back to version 1, precise is 74200 to 104700; the ranges overlap, and on 5 seeds it cannot be called a difference (the change of layout cannot be said to be the cause).

A possible cause is that the 2 policies share the same judgment (go to the most valuable enemy and avoid nearby bullets), and differ only in delay and error. The bullets are slow, so human's limits have little effect; on this stage the difference in skill should appear in "the order of going to the next prey so that the chain is not cut", but neither policy plans that. The next time the checks are strengthened, add to precise a policy that reads several seconds ahead and chooses the order that keeps the chain going, and confirm whether that difference makes skill show in points.

## 6. A medium ground enemy: the heavy tank

| Item | Contents |
|---|---|
| Look | About 2 times an ordinary tank. A turret with twin guns, and an engine deck at the rear |
| Health / kill points | 90 / 2000 |
| Attack | Alternates a fan of 5 shots (speed 120) and an aimed 3-shot burst (125/145/165) |
| Damage | Below 60% health smoke from the engine deck, below 30% fire |
| Destruction | Like the bomber, from the moment of destruction it darkens and can no longer be hit; it stops, with 0.5 s of chained explosions. Then the turret is blown off and the hull stays as large wreckage. It destroys surrounding buildings too |

### Placement

| Time | Section | How it appears |
|---|---|---|
| 88 s | Build 2 | Comes slowly down the main road on the east side |
| 111 s | Peak 2 | Comes down the main road on the east shore of the lake |
| 145 s | Peak 3 | Comes out of the door of an airfield hangar and crosses the apron towards the runway |

All ground enemies are tied to a road or a structure (base, hangar).

### Adjustment

1. As first placed, the tension of peak 3 rose from 12.3 to 14.3 and the human hits from 4.6 to 9.4. That section already rose steeply, so the "formations crossing from left and right at once", which came at the same time as the heavy tank from the hangar, were reduced to 3 craft on one side. This returned the tension to 12.1.
2. Even so the hits were many, 8.4. The heavy tank's 3-shot burst (200 at the fastest) is fast and fired from around the middle of the screen, so it was hard to avoid. The bullets were slowed (fan 140→120, 3-shot burst 150/175/200 → 125/145/165), which returned it to 4.8.

### Results of the checks (after adding the heavy tank, 5 seeds)

| Policy | Score (minimum / maximum / mean) | Kill rate | Hits | Longest chain |
|---|---|---|---|---|
| idle | 33900 / 35400 / 34520 | 0.56 to 0.61 | 283 to 293 | 5 to 6 |
| sweep | 21500 / 24200 / 22660 | 0.33 to 0.35 | 22 to 31 | 7 to 13 |
| human | 65200 / 88600 / 77600 | 0.61 to 0.72 | 9 to 18 | 14 to 26 |
| precise | 78200 / 120100 / 95380 | 0.67 to 0.73 | 0 | 21 to 38 |

| Intro | Build | Peak 1 | Rest | Build 2 | Peak 2 | Rest 2 | Peak 3 | Closing |
|---|---|---|---|---|---|---|---|---|
| 2.2 | 2.8 | 7.0 | 1.8 | 5.1 | 7.4 | 3.4 | 12.2 | 0 |

All checks pass: precise/idle 2.76, precise/sweep 4.21, human kill rate 0.67, peaks/rests 3.42, hits 0.5 in rests and 2.7 in peaks, longest time without enemies 3 s.

### Fixing the turning

Tanks and heavy tanks changed heading by 90° in an instant at corners of the road or path (because the direction of travel was used directly as the hull's heading). They now turn towards the target heading at a fixed speed (tank 2.5 rad/s, heavy tank 1.2 rad/s) and do not go forward until the heading is roughly aligned. Like tracked vehicles they turn on the spot at corners, and the turret cancels the hull's rotation and keeps aiming at the player. Measured through the whole stage, the change of heading per 1 frame is at most 2.39° (before, 90°). After the fix too, all 6 pacing checks pass (precise/idle 2.93, precise/sweep 4.26, human kill rate 0.65, peaks/rests 3.5).

## 7. Rules of appearing and disappearing

The shadow of an airborne enemy falls to the lower right of its body (about 40px right, about 18px down) by the direction of the light. Formerly they appeared and disappeared at fixed positions, which caused the following problems.

- Fighters crossing from the left: the shadow was on screen even while the body was off the left side. Leaving to the left, they disappeared with the shadow still on screen.
- Fighters overtaking from behind: they appeared with the body visible at the bottom edge of the screen (y≈312).
- Fighters and bombers leaving downwards: they were removed while still visible (fighters at the very bottom edge, bombers with half the craft).

**Rule**: an airborne enemy appears at a position where the on-screen rectangles of both body and shadow are off screen. Removal goes not by position but by "once it has entered the screen, when both body and shadow have gone off screen". Formations crossing from the left start from x=-46 (from the right, x=38), and overtaking fighters from 62 units below the screen.

**Check**: the number of times body or shadow was on screen at the moment of appearing (`popIn`) and the number of times one was removed with body or shadow still visible (`popOut`) are recorded. Both are 0 in the smoke test and over all 20 runs of `tools/balance.cjs`.

**Effect on pacing** (5 seeds): enemies stay until fully off screen, so the human hits rose from a mean of 12.8 to 17.2 (peak 3 from 4.8 to 6.2). All 6 checks still pass (precise/idle 2.67, precise/sweep 3.79, human kill rate 0.63, peaks/rests 3.04, hits 0.3 in rests and 3.9 in peaks, longest time without enemies 2 s).

## 8. Softer enemies, and more of them

Adjusted on the remark that enemies are too tough overall. The more kills there are, the more the destruction effects are shown. But if made too soft, passing fire destroys them, "only going back and forth left and right" works, and positioning loses its meaning (the state in which precise/sweep was 1.58 in version 1). So it was kept to "passing fire does not destroy them, but getting directly below destroys them quickly", and the sense of substance was made up with numbers.

| Enemy | Health (before → after) |
|---|---|
| Fighter | 8 → 5 |
| Tank, turret | 18 → 11 |
| Heavy tank | 90 → 60 |
| Bomber | 110 → 75 |
| Gunship | 220 → 150 |

Fighter formations appear in about 1.4 times the number in the appearance table (`FIGHTER_DENSITY`).

### The problem of weakened peaks

With softening alone, enemies fall sooner and so fewer bullets are fired, and the peaks weakened (peak 1 at 4.8, the same as build 2; peak 3 12.2 → 8.7). Shortening the firing intervals of the large enemies changed nothing. The cause was that large enemies **are destroyed before firing their first shot** (a bomber falls in about 3.1 s on average after entering the screen, but waited about 2.2 s until its first shot). Bombers, gunships and heavy tanks now start firing soon after entering the screen (in 0.4 to 0.5 s), and the firing intervals were shortened a little too (bomber 1.7→1.3 s, gunship 1.0/1.1→0.8/0.9 s, heavy tank 1.0/1.6→0.8/1.3 s).

### Results (5 seeds)

| | Before | After |
|---|---|---|
| Kills per 1 minute (human) | About 60 | About 92 |
| human kill rate | 0.63 | 0.76 |
| human hits | 17.2 | 16.4 |
| Kill time (from entering the screen, mean of human) | — | Fighter 0.95 s, turret 1.75 s, tank 2.41 s, heavy tank 2.49 s, bomber 3.12 s, gunship 3.76 s |

| Intro | Build | Peak 1 | Rest | Build 2 | Peak 2 | Rest 2 | Peak 3 | Closing |
|---|---|---|---|---|---|---|---|---|
| 2.7 | 2.9 | 8.2 | 1.7 | 5.5 | 6.8 | 2.9 | 10.1 | 0 |

All 6 checks pass (precise/idle 4.41, precise/sweep 2.82, human kill rate 0.76, peaks/rests 3.61, hits 0.4 in rests and 3.7 in peaks, longest time without enemies 3 s). The number of times an airborne enemy or its shadow appeared or disappeared on screen is 0 over all 20 runs.

**Caution**: precise/sweep is 2.82, closer to the passing line of 2. Softening any further risks returning to the state where going back and forth left and right is enough to score. The difference between peak 2 (6.8) and build 2 (5.5) is also on the small side.

With more kills there are more particles (8418 at most in the smoke test). This is close to the particle limit (9000), and beyond it effects silently go missing, so the particle limit was raised to 14000 and the limit of drawn boxes to 64000. The smoke test gained a check that "particles and drawn boxes do not reach 90% of the limit" (at most 8418 particles, 28875 drawn boxes).

## 9. Remaking how fighters appear / warning from behind / collision with bodies

### The problem (measured per pattern)

For each pattern, the number that appeared, the kill rate, the shots fired per craft and the hits on the ship were recorded, and `human` and `idle` (does not move from the bottom centre of the screen) were compared. An enemy that a player who does not move can destroy is not asking for a decision.

| Pattern | Kill rate human / idle | Hits per 100 craft (human) |
|---|---|---|
| Crossing | 0.88 / **0.96** | 1.6 |
| Line abreast | 0.72 / **0.69** | 1.2 |
| Weaving | 0.70 / 0.61 | 1.1 |
| Overtaking from behind | 0.52 / 0.38 | **0** |

The weaving ones started swaying in the same direction (right) every time, regardless of the player's position. Fighters make up about 80% of the enemies, yet almost all hits came from large craft and tanks.

### The remade patterns

| Pattern | Movement | The decision it forces |
|---|---|---|
| Weaving | Starts swaying towards the player's side, and the centre of the sway drifts 3 units per second towards the player | Meet it head on, or step aside |
| Line abreast | Stops 85px from the top of the screen, blinks red for 0.6 s, then all craft fire a wall of bullets straight down, and then dive | Shoot down the craft above before it fires, or escape into the gap between craft |
| Crossing | Flies about 100px above the player and, before entering the player's column (40 to 56px to the side), fires a burst aimed at the player | Avoid the burst first, and shoot it down when it comes overhead |
| Overtaking from behind | 0.8 s before appearing, an amber ▲ blinks at the bottom edge of the screen where it will enter. It overtakes the player, slows and turns back in the upper part of the screen, fires 3 shots downwards in a fan, and dives | Stay off its path, or shoot it right after it overtakes |
| Diving (unchanged) | Descends straight to the column the player is in when it appears | Easy prey that keeps the chain going |

New attacks come out weak at first and grow stronger towards the end.
- The burst of the crossing ones: 1 shot from intro to build, 2 in the middle, 3 in peak 3.
- The wall of bullets of the line abreast: until the build section, 2 slow shots.
- The fan from behind: slow until 100 s.
- The "crossing from left and right at once" of the build section was made one side only.
- The 2 crossing waves added to build 2 earlier were removed (the attack from behind made it strong enough).

### Collision of the ship with airborne enemies

When the ship touches an airborne enemy's body (60% of its on-screen rectangle), it counts as a hit just as with an enemy bullet, and the chain is cut. After a hit the ship blinks for 1 s, during which neither bullets nor bodies hit it (so that hits are not counted every frame while overlapping). That the ship does not go down is unchanged.

The automatic players for checking (human / precise) also predict and avoid the bodies of airborne enemies, and avoid the columns under warning. The DEMO autopilot avoids bodies too.

### Fixing the measurement

Hits per pattern were counted from the records at the time an enemy left the screen, so when an enemy's bullet hit after the enemy was gone it went uncounted. It now records the pattern of the enemy that fired at the moment of the hit (`log.hitSrc`). The check "hits in build sections ≤ hits in peaks" was added.

### Results (5 seeds)

| Pattern | Kill rate human / idle | Hits per 100 craft human / idle |
|---|---|---|
| Line abreast | **0.54 / 0.32** | 2.4 / 0.0 |
| Crossing | 0.93 / 1.00 | 3.5 / **23.5** |
| Overtaking from behind | 0.71 / 0.32 | **8.4** / 32.1 |
| Weaving | 0.80 / 0.82 | 2.9 / 9.9 |
| Diving | 0.93 / 1.00 | 1.3 / 0.0 |

| | Intro | Build | Peak 1 | Rest | Build 2 | Peak 2 | Rest 2 | Peak 3 |
|---|---|---|---|---|---|---|---|---|
| Tension | 3.5 | 3.7 | 11.2 | 1.4 | 7.2 | 10.2 | 2.5 | 13.6 |
| Hits (human) | 0.8 | 2.2 | 2.8 | 0.8 | 2.2 | 2.8 | 0.8 | 5.4 |

All 7 checks pass (precise/idle 4.0, precise/sweep 2.62, human kill rate 0.83, peaks/rests 5.87, hits 0.8 in rests < 3.67 in peaks, longest time without enemies 4 s, hits 1.73 in build sections ≤ 3.67 in peaks). Human hits are 17.8 per run on average, of which contact with bodies 1.8.

**Remaining issue**: the weaving ones now start swaying from the player's side, but a player who does not move can destroy almost as many (0.82). The same goes for the diving ones. These 2 have the role of "easy prey that keeps the chain going". The human kill rate of 0.83 is close to the upper limit of 0.85.

### Making the line abreast's movement before firing natural

Stopping dead in mid-air with the whole craft blinking red was unnatural, so it was changed as follows.

- **It does not stop**: past 30px from the top of the screen it slows smoothly (30 units per second → 6) and keeps descending slowly.
- **The warning is in the nose**: at 78px from the top, it lowers its nose over 0.5 s (pitch -0.3), blinks only the nose gun (tag 4 of the model) orange, and overlays a slightly larger light around it. The whole craft is not made red.
- **Firing**: a muzzle flash appears at the nose, and the shots come from the nose too. The order of firing is staggered by 0.06 s from the end (firing like a wave). After firing it lowers its nose further and dives.
- **The line**: no longer a perfectly straight line; every other craft is offset by 2.5 units forward or back.

All 7 pacing checks pass (precise/idle 4.22, precise/sweep 2.87, human kill rate 0.84, peaks/rests 5.85, hits 0.7 in rests < 3.47 in peaks, longest time without enemies 4 s, hits 2.47 in build sections ≤ 3.47 in peaks). Looked at per section, however, the hits of build 2 (3.8) exceeded those of peak 2 (2.4). In the previous measurement it was the reverse (2.2 vs 2.8), and it cannot yet be told whether this is within the variation of 5 seeds.

## 10. The wide shot and the limit on simultaneous shots (stronger the further forward)

After Raiden II's Vulcan (wide shot), the ship's shots were changed as follows.

- **A fan in 5 directions** (-0.2, -0.1, 0, 0.1, 0.2 rad). A small distant enemy is hit only by the single centre shot; the closer you get, the more the outer shots hit.
- **At most 10 shots (2 volleys) on screen at once**. A shot disappears when it hits or leaves the screen, so the closer you are to an enemy the sooner you can fire the next. Shooting at something far, you cannot fire the next while the shots fly to the top of the screen.

Enemies were softened a little as well (fighter 5→4, tank and turret 11→9, heavy tank 60→50, bomber 75→60, gunship 150→120). The automatic players for checking (human / precise) and the DEMO autopilot now go forward to about 70 to 80px below the target if it is safe (before, they stayed at a fixed height at the bottom of the screen, so the value of going forward could not be measured).

### Course of adjustment

At first, with a fan of ±0.24 rad and a limit of 15 shots (3 volleys), the fan was so wide that just being at the centre of the screen hit a wide range, and the limit was so loose that rapid fire hardly dropped even at a distance. The kill rate of a player who does not move rose from 0.56 to 0.83, and human also exceeded the upper limit of 0.85 (0.88). The longest time without enemies became 5 s. It was fixed by narrowing the fan to ±0.2 rad and the limit to 10 shots.

### Firepower by distance (damage per 1 s, measured with the ship placed directly below a target that does not move)

| Vertical distance | 40px | 70px | 100px | 130px | 160px | 200px |
|---|---|---|---|---|---|---|
| Fighter-sized target (22px wide) | 73 | 36 | 8 | 6 | 5 | 4.7 |
| Bomber-sized target (60px wide) | 73 | 73 | 77 | 53 | 16 | 14 |

### Results (5 seeds)

| Policy | Mean score | Kill rate | Hits | Vertical distance at a kill (median) |
|---|---|---|---|---|
| idle | 53340 | 0.73 | 100 | 172px |
| sweep | 62000 | 0.59 | 32 | — |
| human | 107500 | 0.83 | 28.8 | 106px |
| precise | 182700 | 0.86 | 0 | 105px |

| Intro | Build | Peak 1 | Rest | Build 2 | Peak 2 | Rest 2 | Peak 3 |
|---|---|---|---|---|---|---|---|
| 3.0 | 3.7 | 10.8 | 1.3 | 7.1 | 9.0 | 2.5 | 11.4 |

All 7 checks pass (precise/idle 3.43, precise/sweep 2.95, human kill rate 0.83, peaks/rests 5.45, hits 0.9 in rests < 5.6 in peaks, longest time without enemies 4 s, hits 3.33 in build sections ≤ 5.6 in peaks).

**Caution**: because human now goes forward, its hits per run rose from about 18 to 20 to 28.8 (8 in peak 3). This is the trade between the danger of going forward and firepower at work, but if hits feel too many in play, before the amount of enemy bullets, review human's forward distance (`closeIn`) against the feel of actual play. The kill rate of a player who does not move (0.73) is higher than before because of the fan.

## 11. The boss (flying fortress)

At first "no boss needed" was the plan, but one was added. It appears after peak 3 (170 s), and 4 s after it is destroyed or escapes, the result screen comes. The stage is 240 s at most (the progress bar covers 230 s).

### Design

| Item | Contents |
|---|---|
| Look | A flying fortress with a wingspan of about 120px. A steel-coloured body with red accents. It casts a huge shadow |
| Parts | Left and right wing turrets (health 40), left and right engines (55), the core on its back (360) |
| Breaking a part | A broken part actually splits off and falls, crashes on the ground and makes a crater. A broken engine trails smoke and fire. 3000 points × multiplier per part, and the chain extends |
| Armour | At first the core is protected by armour, and shooting it only makes sparks. It is exposed when both turrets are broken, or after 25 s |
| Phase 1 | Aimed 3-way shots from the turrets (every 1.4 s) + 18 all-direction shots from the core (every 2.2 s) |
| Phase 2 (core exposed) | Alternates 2 rotating streams of bullets from the core (for 1.6 s) and an aimed fan of 7 shots. The left-right sway grows |
| Phase 3 (core below 35% health) | 24 all-direction shots + a fast 3-shot burst (every 1.3 s) |
| Destruction | After 2.4 s of chained explosions it splits into about 10 chunks, each crashing on the ground. 30000 points × multiplier |
| Time up | If not destroyed in 55 s it escapes upwards (no kill points) |
| Bomb | 15 damage to parts, 20 to the exposed core |

### Results (5 seeds)

| Policy | Destroyed | Seconds to destroy | Parts broken |
|---|---|---|---|
| idle | 0/5 (escaped) | — | 4/4 |
| sweep | 0/5 (escaped) | — | 4/4 |
| human | 5/5 | 35.4 to 37.2 | 4/4 |
| precise | 5/5 | 29.2 to 36.9 | 4/4 |

A player who does not move, or only goes back and forth left and right, can break the parts but cannot wear down the core, and it escapes. You must go forward and aim at the core. The tension of the boss fight is 13.9 (peak 3 is 11.4), making it the last mountain of the stage. The 7 checks on the sections before it still pass.

**Caution**: human hits during the boss fight are about 10 (over about 36 s). Per 1 s it is about the same as peak 3, but the hits per run rose to 38.8 in total.

## 12. Play recording (`?review=1`) and suspending bombs

To calibrate the checking bots on a person's play, this repository's review kit was built in. The procedure and mechanism are in "Play recording (review)" in the README.

- The game was changed to advance in fixed ticks of 1/60 s, separate from drawing. Until then it advanced by the elapsed time of 1 drawn frame and could not be replayed.
- The input of 1 tick was unified as `[dx, dy, bomb]`. The autopilot used the rules' random numbers, so it was given separate ones.
- During review the autopilot (DEMO) and the automatic restart after the result stop (so that the autopilot does not mix into the person's recording).
- The kit's level is `no-adapter` (because the rules do not run in Node). Replay and comparison are done by `tools/replay.cjs` in headless Chromium.
- Self-test `tools/review-test.cjs`: played 3 runs with keys, drag, restart and a start partway from the progress bar, replayed the zip downloaded with N, and in all 3 runs every hash, one each 1 s, matched.
- The build to be played was saved in `snapshots/shodo-voxel/01-review1/`.

2 faults were found and fixed along the way.

- Jumping with the progress bar more than 4 s past the boss's appearance (170 s) brought no boss. Now, if the destination is in the boss section, the boss is brought out there.
- How airborne enemies are removed: for an enemy entering slowly from the top edge like the boss, the edge of the shadow flickered across the edge of the screen, it was judged "seen once and then no longer visible", and it was removed while still entering. Now "seen once" counts only when the body has entered the screen, and it is removed only when both body and shadow have been off screen for 0.3 s in a row.

**Bombs were suspended** (`BOMBS_ENABLED = false`). Without bombs all 7 checks pass (precise/idle 3.42, precise/sweep 3.0, human kill rate 0.80, peaks/rests 5.6, hits 0.8 in rests < 4.8 in peaks, longest time without enemies 3 s, hits 2.73 in build sections ≤ 4.8 in peaks). In the boss fight too, human and precise destroyed it all 5 times (human 35 to 37 s, precise 31 to 36 s), and for idle and sweep it escaped all 5 times. Human hits are 34 per run (about 10 in the boss fight).

## 13. Damage to the boss's main body from the start (after the play of 01-review1)

Request: let the main body take damage even before the left and right turrets are broken.

- The armour was removed, and the main body can be worn down by shooting from the start. That the attack changes to phase 2 when both turrets are broken or 25 s pass is the same.
- As it was, it was too weak: human destroyed it in 12 to 15 s while hardly breaking any parts (mean 0.2/4), and **even a player who does not move could destroy it all 5 times** (about 34 s).
- The main body's health was made 360 → 900, and breaking a part now also does 90 damage to the main body (keeping the meaning of breaking parts). Even so a player who does not move could destroy it just before it escaped (about 54 s), so the time until it escapes was made 55 → 45 s.

| Policy | Destroyed | Seconds to destroy | Parts broken |
|---|---|---|---|
| idle | 0/5 | — | 4.0/4 |
| sweep | 0/5 | — | 2.0/4 |
| human | 5/5 | 20.6 to 24.5 | 2.4/4 |
| precise | 5/5 | 22.8 to 27.4 | 3.0/4 |

The tension of the boss fight is 12.9, and human hits in the boss fight are about 5.6 (before, about 10). All 7 checks still pass (precise/idle 3.37, precise/sweep 3.19, human kill rate 0.80).

## 14. Appearances hidden by comments, restored (after 09-warnorder)

In 2 lines of the appearance table in `main.js` a `//` comment in the middle of the line hid the entries after it. In every build from 01 to 09 the following never appeared: the line abreast at 33.5 s (build), and the line abreast at 149 s and the bomber at 151 s (peak 3). They were put on lines of their own. The rules change (recordings of earlier builds are replayed on those builds).

Measured with `tools/balance.cjs`, 10 seeds, before and after the change (mean; minimum to maximum in parentheses):

| | Before | After |
|---|---|---|
| Appearances per run | 342 | 358 |
| Score, human | 95350 (93400 to 97000) | 97130 (95900 to 99800) |
| Score, precise | 97490 (95100 to 99100) | 101740 (99700 to 104200) |
| Kill rate, human | 0.86 (0.833 to 0.889) | 0.86 (0.835 to 0.874) |
| Kill rate, you_s1 | 0.82 (0.778 to 0.877) | 0.80 (0.76 to 0.835) |
| Hits, human | 32.2 (26 to 39) | 31.4 (24 to 40) |
| Hits, you_s1 | 9.2 (5 to 14) | 9.1 (5 to 18) |

| Tension (human) | Intro | Build | Peak 1 | Rest | Build 2 | Peak 2 | Rest 2 | Peak 3 | Boss |
|---|---|---|---|---|---|---|---|---|---|
| Before | 2.53 | 3.09 | 11.22 | 0.97 | 6.73 | 8.83 | 1.73 | 12.14 | 12.81 |
| After | 2.53 | 3.36 | 11.38 | 0.84 | 6.76 | 9.32 | 2 | 13.29 | 12.86 |

Only the scores of precise and of idle (58070 (57400 to 58600) → 60400 (59700 to 61100)) changed beyond the overlap of the spreads (points from the added enemies). Kill rates and hits did not change. The tension of peak 3 rose by about 9% as a mean (the spread per seed was not taken).

**Time without enemies**: before, 5 of 10 human runs and 8 of 10 you_s1 runs had 4 s from 33 s on (one more you_s1 run had 6 s from 31 s on). After, only 1 of these remains (you_s1, 4 s from 31 s on). The gap that still fails the check (5 s) is at the end of the rest, from 69 s on: in 2 human, 4 precise and 4 you_s1 runs of 10 (one more you_s1 run has 5 s from 125 s on). The gap from 69 s on was there before too. It depends on how early the wave before it is destroyed.

The checks: the same 4 fail before and after (precise/idle 1.68 → 1.68, precise/sweep 1.70 → 1.77, human kill rate 0.86, longest time without enemies 5 s), and the other 3 pass (peaks/rests 7.98, hits 0.7 in rests < 5.5 in peaks, hits 2.37 in build sections ≤ 5.5 in peaks). Human and you_s1 destroy the boss 10 of 10 times; idle and sweep 0 of 10.

At most 3 bombers can be alive at once (`spawnBomber`), so the bomber at 151 s is skipped when 3 are left: the smoke test's autopilot run has 357 appearances.

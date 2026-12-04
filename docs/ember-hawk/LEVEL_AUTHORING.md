# Guide to making levels

The document to read first when making a new level in a new session. It holds only **the present form and what must be kept**. The story of stage 1 (why it became what it is) is in `LEVEL_DESIGN.md`, the records of each build that was played are in `REVISION_HISTORY.md`, and the level and boss candidates are in `LEVEL_IDEAS.md`.

## 0. Premises

- The vertical shooter "EMBER HAWK". WebGL2, no external libraries. `index.html` + `main.js` + `style.css`.
- Work only inside `docs/ember-hawk/` (the rules are in `AGENTS.md`). Do not make a public page (Artifact).
- Lives: 3 ships; a bullet or a body costs one; 1 s later a new ship at the bottom centre, invincible for 2.5 s; enemy bullets stay, the level goes on; none left is GAME OVER. Extends by score (30,000, 80,000, then every 80,000; provisional). The core of play is "go forward and destroy (the wide shot)" and "avoid bullets and bodies". Bombs are suspended (`BOMBS_ENABLED = false`).
- Internal resolution 240×320, 1 world unit = 4px, scrolling 8 units per second (`SCROLL`). The place at time t seconds is z = 8t.

## 1. The data of a level (`levels.js`)

A level is one object in `LEVELS` (`levels.js`, read by the game and the checking tools). `loadLevel(i)` in `main.js` swaps it in; `__proto.loadLevel(i)` does so in tests.

| Field | Contents |
|---|---|
| `id`, `len`, `cap`, `sections` | Name, length of the progress bar, cut-off, `[name, start s, end s, 'build'/'peak'/'rest'/'boss']` |
| `introduces`, `assumes` | What this level shows for the first time, and what it takes as known (used to decide the order) |
| `bossT`, `bossFlee` | Time of the boss, seconds until it escapes (the boss itself, `T_BOSS`, `spawnBoss`, `bossUpdate`, is still in `main.js` and one only) |
| `curve` | How it grows within the level: `tier` (bullets of line and cross fighters), `behindShot` (speed of the fan of fighters from behind), as `[time, value]` |
| `difficulty` | Strength of the whole level: a number, or `{ speed, rate, hp }` (bullet speed, rate of fire, enemy health). **1 for every level while they are being made**; assigned from the order later |
| `road`, `river`, `riverHalf`, `lake`, `ground`, `yards`, `runway`, `branches`, `buildings` | Terrain |
| `script` | The appearance table, `[time, kind, arguments…]`; kinds are the functions of `SPAWN` in `main.js`. Rows at the same time run in the order written |

Also: `music` (a song of `bgm.js`; every song has the same segment names, `STAGE_CHAINS` goes by section name, so use the section names of stage 1), `boss` (`'fortress'`, `'gunboat'`, `'train'`, `'walker'`, `'drill'`, `'battleship'` or `'ark'`; a boss that can no longer move must stay on its ground, with the scroll stopped, see `scrollV`, and its escort then must not depend on the scroll), `side` (px the field is wider than the screen on either side, 16 on every level: the ship reaches -6 to 246, `scr` and bullets are places of the field, ask `inX(x)` whether a place shows, start craft from the sides at `outX(x)`), `ice` (terrain type 9 breaks), `bossMusic` (a piece other than `boss`: the last level's `final`), `sky` (terrain type 10 is nothing: the night plane shows, no shadow, what falls goes on falling), `wind` (`[time, px/s² sideways on enemy shells]`, 1.5 s from one to the next; aimed shells allow for it), `roadOver` (the road is drawn over the level's own ground cells), `look` (colours of water, banks and crowns, share of palms), `width` (control points of the river's half width). Places on the banks are given as `[side, distance from the bank, offset]` (`bankX`). `?level=N` opens the Nth level; a recording keeps the level in its seed. The tools take `--level 1` (smoke, balance, bgm-test, review-test, reference).

### The order of work (decided)

1. Separate the level data and the difficulty numbers (done; the play of stage 1 did not change by a tick) → 2. lives, invincibility, extends, points by speed (done, 11-lives, provisional numbers) → 3. measure stage 1 as the reference (below) → 4. make every level at difficulty 1; fix faults of structure (no way out, unreadable) while making it → 5. decide the order → 6. assign difficulty, and fix lives and extends.

### "The same difficulty"

Measured with `node tools/reference.cjs --level N` (20 seeds, endless lives by section; and 3 lives played normally). A level is at the same difficulty when the deaths per minute of you_s2 and you_s3 (the author sits between them) by kind of section are within the range of stage 1, and human's are not above it. Stage 1 (11-lives):

| Section | you_s2 deaths/min | within 24px | human deaths/min | precise deaths/min |
|---|---|---|---|---|
| intro / build / build 2 | 0.17 / 0 / 1.61 | 1.7 / 1.5 / 7.5% | 4.67 / 5.25 / 6.21 | 0 |
| peak 1 / peak 2 / peak 3 | 1.31 / 1.91 / **5.83** | 6.4 / 9.9 / 20.9% | 8.63 / 6.95 / 9.83 | 0 / 0 / 0.08 |
| rest / rest 2 | 0 / 1.50 | 0.1 / 5.0% | 2.36 / 3.00 | 0 |
| boss | 1.10 | 12.3% | 8.49 | 0 |
| Whole run | 6 ships (2 to 10), 1.84/min | 9.0% | 23 ships | 0 (0 to 1) |

you_s3 (deaths per minute): intro 0.17, build 0, build 2 0.96; peaks 0, 1.91, 3.92; rests 0, 0.75; boss 0.92; whole run 4 ships (1 to 8), 1.24/min. The author lost 5.8 a minute in peak 3 (3 runs).

With 3 lives and the provisional extends: you_s2 clears 4 of 20 (ends at 160 s, median), human 0 of 20 (26 s), precise 20 of 20. Peak 3 is 3 to 4 times as deadly as the other peaks. **Reading**: precise passes it (0 to 1 ship in 20 seeds), so there is a way out and it is a matter of amount, for step 6. The author's 14 losses in 3 runs each had a way out 0.1 s before, and the bullet had been in sight for at least 0.4 s; 5 moments of peak 3 (145 to 148, 152, 159, 166 to 169 s) took ships again and again.

How far the difficulty value carries (stage 1, 40 seeds with 3 lives for clears, 16 with endless lives for ships lost; working code after 11-lives):

| `difficulty` | Cleared, you_s2 / you_s3 | Ships lost, you_s2 / you_s3 |
|---|---|---|
| 0.7 | 39 / 40 of 40 | 2 / 1 |
| 0.85 | 35 / 37 | 3 / 2 |
| **1** | **9 / 19** | **5 / 4** |
| 1.15 | 0 / 4 | 12 / 8 |
| 1.3 | 0 / 0 (the boss escapes in about half) | 16 / 11 |
| bullet speed 0.8 only | 10 / 25 | 6 / 3 |
| rate of fire 0.7 only | 30 / 37 | 3 / 2 |
| health 0.7 only | 31 / 39 | 3 / 2 |

So 0.85 to 1.15 spans nearly the whole range, and a step of about 0.05 is enough between levels. Rate of fire and health carry it; bullet speed alone hardly does (and slow bullets stay longer). Peak 3 of stage 1 is the upper limit, not the model: a new level's peaks should sit in the range of peaks 1 and 2 (you_s2 1.3 to 1.9 deaths a minute), with at most one near peak 3. (Proposed to the author, not decided.)

### Points by speed (the author's rule)

A kill gives the base points ×4, ×3, ×2 or ×1 by the time since the enemy came on screen: up to T, 1.6 T, 2.4 T, later. T = `FAST[pattern or kind]` + health × 0.015 s, so tougher enemies, and `DIFF.hp`, get more time by themselves. `FAST` is what the appearance takes before it can be shot (a fighter from behind 1.35 s, crossing 0.3 s and so on), set from the distributions measured over bots and the 10-newmusic recording (×4 is about the fastest quarter to third). Boss parts: 4 s + 0.05 s per health, 1,000 points. A new kind of enemy needs a `FAST` entry.

**Points for using the place** (since 50-bonus): `e.bonus` before `killEnemy` or `scoreKill` multiplies a kill; `popScore(e, n, mul, big)` shows it large. Pay for how well one event is used (how many, how much was spared), not a flat rate.

## 2. Parts (the present enemies and how they are brought out)

| Enemy | How to bring it out | Health / points | Role |
|---|---|---|---|
| Fighter, weaving | `spawnFighters(n, 'v', base x)` | 4 / 100 | Starts swaying towards the player's side, and its centre drifts to the player. Easy prey |
| Fighter, line abreast | `spawnFighters(n, 'line')` | 4 / 100 | Slows → lowers its nose and the gun lights → a wall of bullets straight down → dives. Forces positioning |
| Fighter, crossing | `spawnCross(n, -1 or 1)` | 4 / 100 | Flies about 100px above the player and takes aimed shots from the side before coming directly overhead |
| Fighter, from behind | `spawnBehind(n)` | 4 / 100 | An amber ▲ at the bottom edge of the screen 0.8 s before. Overtakes, turns back and fires a fan |
| Fighter, diving | `spawnDive(n)` | 4 / 100 | Straight to the column the player is in when it appears. Easy prey |
| Bomber | `spawnBomber(x)` | 60 / 1500 | Fan of 7 shots. When destroyed: chained explosions → splits and crashes |
| Gunship | `spawnBomber(x, 'gun')` | 120 / 3000 | Alternates 16 shots in all directions and aimed 3-way shots |
| Tank | `spawnTanks(n, whether to put 1 in the open)` | 9 / 300 | Comes down the road. Turns on the spot at corners |
| Heavy tank | `spawnHeavy(null or a path)` | 50 / 2000 | Runs along the road or a given path (such as out of a hangar) |
| Gunboat | `boats(n, dir)` | 16 / 500 | On the river, eases towards the player's column; aimed shots. Sunk, it sets a near bank alight |
| Hidden gun | `nests([[side, off, dz], …])` | 12 / 400 | Does nothing while hidden and cannot be shot. Comes out when its trees burn (cannot fire for 2.2 s, hurt by the flames) or as the player nears (1.1 s in sight before firing) |
| Fuel dump | `fuel([[side, off, dz], …])` | 20 / 100 | Does not fire. Broken, everything within 6.5 units burns, vehicles within 5 are hurt |
| Autogyros | `gyro(n, side, y)` | 7 / 200 | A ring that turns around a point ahead of the player and drifts with them; they fire in turn |
| Drone cloud | `bats(n, side)` | 2 / 60, leader 12 / 500 | Whirls round its leader; one after another they leave it and dive; with the leader shot down they scatter and each fires once |
| Jet troopers | `jets([x, …])` | 5 / 200 | Glide, stop, glide; one shot at the end of each stop |
| Flying wing | `wing(x)` | 62 / 2000 | From behind in its lane (chevron), then sweeps across the top with a curtain of shells under it |
| Searchlight blimp | `blimp(side, y)` | 110 / 2500 | Crosses slowly, a three-way now and then; a blue fan of light swings under it, and touching the ship it locks on and sends three large fast shells down it |
| Searchlight / flak / transformer | `lamps([[x, dz], …], [x, dz])` (the second is their transformer), `flak([[x, dz], …])` | 30 / 400, 16 / 300, 22 / 300 | The spot hunts the ship, with weight; finding it, the tower fires large fast shells at once, and flak too; the transformer puts out the lamps of its group |
| Launcher | `sam([[x, dz], …])` | 14 / 400, missile 2 / 80 | Glows 0.7 s; the missile climbs, turns after the ship for 2 s at a limited rate, then flies straight; can be shot |
| Ski planes | `ski([x, …])` | 9 / 300 | Land, slide firing straight ahead, take off; keep clear of water and of what stands there |
| Assault gliders | `glide([[x, screen y], …])` | 10 / 300 | Come down silently; landed (0.9 s), a three-way again and again |
| Discs and a wire | `link(x, half span)` | 11 each / 250 | The wire between them kills; either disc shot, it is gone |
| Interceptors | `lance([x, …])` | 8 / 250 | A dim line down the column for 0.7 s, then a dash |
| Delta gliders | `swift(n, side, y)` | 4 / 120 | In from the side beside the player, up and out; one shot back |
| Tilt-rotor | `tilt(side)` | 125 / 3000 | Side to side; rows with a gap (0.5 s tell), aimed pairs |
| Sledges, ammunition | `sleds([[x, dz], …], [x, dz])` | 30 / 300, 9 / 200 | Offsets from the ammunition's x; the ammunition takes the ice within 20 units; a sheet of ice is laid under every group |
| Ornithopters | `orni(n, y, x)` | 9 / 250 | Hang in a V, pounce one by one at the ship's column, climb back; twice |
| Hang gliders | `sails(n, y, side)` | 5 / 150 | From upwind, straight across, firing straight down (`side` only without wind) |
| Whirligig | `spin(x, y)` | 34 / 800 | Hangs, carried downwind; three turning arms of slow shells, 0.5 s of amber first |
| Scissors | `scis(pairs, y)` | 6 / 200 | From both sides at once, cross at the ship's column, shells in an X |
| Armoured pod | `clam([x, …], y)` | 13 / 500 | Shut, shots glance off; opens, two three-ways, shuts |
| Great ornithopter | `moth(x)` | 115 / 3000 | Figure of eight; each beat a crescent from one wing |
| Wellhead | `wells([[x, dz], …])` | 26 / 150 | Blown, a flame downwind for 5.5 s eats shells and burns enemies |
| Raiders | `buggies(n, dz, dir)` | 12 / 300 | Across the screen on the ground; the lane is cleared of buildings |
| Destroyer | `dest([[x, dz], …])` | 4 guns of 26, bridge 120 / 2500, a gun 300 | Goes to water by itself; lists, capsizes |
| Carrier barge | `barge(x, n, dz)` | 60 / 600, fighters 5 / 200 | Throws its fighters off one by one; sunk, those on deck go with it |
| Torpedo boat | `pt([[x, dz], …])` | 14 / 400 | Weaves down the water |
| Bouncing bomb | `hop([x, …])` | 18 / 600, the bomb 4 / 100 | The bomb bounces, five shells forwards each time |
| Broadside gunship | `broad(side)` | 30 / 900 | Up one edge (amber mark first), level shots in threes |
| Zigzag racers | `zig(n, x, dir)` | 4 / 180 | Square corners, a shot at each |
| Tug and mines | `tow(side, y)` | 16 / 400, mines 4 / 60 | The tug gone, the mines fall and burst after 1.2 s |
| Great flying boat | `ferry(side)` | 125 / 3000 | Round the screen's edge, firing inwards |
| Squadron | `squad(kind, n, x, dir)` (`disc`, `tort`, `beat`, `mimic`, `split`) | commander 46 / 1500 | The commander gone, the squadron's shells go out (40 points each) and it breaks away |
| Escort disc | in a squadron only | 4 / 150 | Ring round the commander, shells outwards |
| Shield bearers | `tort(n, x)` | plate 16, 4 / 250 | Plates first; pairs over them; go back up |
| Splitter | `split([x, …])` | 22 / 500, darts 2 / 80 | Into three darts |
| Mirror | `mimic(n)` | 8 / 350 | Opposite the ship; fires as they line up |
| Stairs | `beat(n, dir)` | 6 / 250 | Step and fire on a common beat of 0.75 s |
| Sky carrier | `carr(x)` | 130, hangars 28 each / 4000 | Lets darts out of two hangars |
| Deck gun | `aa([[x, dz], …])` | 14 / 350 | 0.5 s of light, then a stream at where the ship was |
| Submarine | `sub([[x, dz], …])` | 44 / 1200 | Cracks for 1.1 s, then up through the ice; down again after 7 s |
| Turret | `turrets(t, [x, …])` | 9 / 200 | Its base is laid automatically. Slow single shots. Tough prey for rests |
| Boss | `spawnBoss()` | Main body 900, parts 40 to 55 / 10000, parts 1000 (×1 to ×4) | Breaking a part scores, stops that part's attack, and does 90 damage to the main body |

- Fighters appear in about 1.4 times the number in the appearance table (`FIGHTER_DENSITY`).
- The strength of new attacks is stepped by `stage()` (1 until 42 s, 2 until 134 s, 3 after that). In a new level, move these thresholds into the level data too.
- The size of an enemy bullet depends on the enemy that fired it (`SHELL`: machine gun, medium, large, all-direction round).

## 3. Design principles (measured and confirmed on stage 1)

0. **A new level must feel like another place, by its terrain and its enemies, with the skeleton kept** (the author). What that means and how to check it: §9.

1. **Pacing**: place about 3 peaks with rests between them. Add only one new element in each section (learn → apply → combine). In rests too, place "tough prey that pays off if aimed at", and do not leave empty time (at most 4 s without enemies).
2. **Peaks over plain terrain, rests over set pieces**: under bullet-heavy scenes use a plain surface such as fields, a lake or a runway; place set pieces such as a town or ruins in rests.
3. **Bring a new attack out weak and make it stronger**: in the section where it first appears, make the bullets slow and few. If the hits in a build section exceed those in a peak, suspect this.
4. **Give every enemy an element that forces a decision**: include movement that responds to the player's position. An enemy that "a player who does not move can destroy, and that does not hit them" is only a source of points (how to measure it: the "per pattern" table in §5).
5. **Make use of the wide shot, stronger the further forward you are**: 10 shots on screen at once. The closer you are, the faster you fire and the more the outer shots of the fan hit. Large enemies are hit from some distance; small ones only from close up.
6. **Tie ground enemies to a road or a structure**: tanks to roads, turrets to bases, heavy tanks to a path out of a hangar, and so on.
7. **A road is man-made**: draw it with vertical and horizontal straight lines only. Keep long vertical stretches at least 1 unit from the river bank, and cross the river at right angles on a horizontal stretch with a bridge. Put only farm tracks through the fields of the intro; the main road appears together with the town. Stop the fields 3 units short of the river bank.
8. **Buildings few, large, and where there is a reason**: gather them in yards and vary their sizes. Pave only around buildings.
9. **Bring airborne enemies in and out with both body and shadow off screen**: the shadow falls to the lower right of the body (about 40px right, about 18px down). Enemies entering from the left start from an x far enough outside (now -46); those from below start 62 units below the screen. An enemy is removed only when body and shadow have both been off screen for 0.3 s in a row (automatic).
10. **A destroyed enemy becomes background**: at the moment of destruction it darkens, loses its outline, and shots no longer hit it (automatic).
11. **Boss**: monotonous movement (idle / sweep) must not defeat it, and human and you_s1 must be able to defeat it in 20 to 30 s. Give destructible parts a meaning (points, an attack that stops, damage to the main body). Do not protect the main body with armour for long (the author complained). Adjust how strict the gate is with the time until it escapes (now 45 s). Show the destruction in stages: "chained explosions → splits and crashes → wreckage on the ground".
12. **An enemy must not attack while it is hidden** (the author): it shows itself first, in plain sight long enough to be shot.

## 4. Invariants to keep (breaking them breaks replays or checks)

- **A comment after code on the same line of the appearance table hides everything after it**. Put a comment on the last part of a line only, and start the next entry on a new line (3 appearances were hidden this way until after 09, `LEVEL_DESIGN.md` §14).
- **The only random numbers of the rules are `rnd()`**. Do not use `Math.random` inside the rules (replays of recordings would diverge). Conversely, outside the rules (drawing, sound effects, autopilot) use `Math.random` and not `rnd()` (03-soundsafe fixed a fault where the sound effects used `rnd()` and enabling sound made replays diverge).
- **When adding a sound effect**, follow the list and rules in `SOUND_DESIGN.md`.
- **The rules advance 1/60 s at a time with `tickOnce([dx, dy, a])` (a: the answer to CONTINUE)**. Input takes only this form. Keys, drag, autopilot and bots are all converted to this form before being passed in.
- **Jumping with the progress bar (`warpTo`) is done deterministically, as a fast-forward without input**. If the destination is in the boss section, the boss is brought out there. If a new level changes how the boss is brought out, fix this too.
- **Save a build to be played with `node tools/snapshot.cjs <NN-label>` after raising the `BUILD` constant**. Do not fix a saved build (`snapshots/`). A recording is replayed only on its own build.
- **Move enemies continuously**: do not swap the formula of a position for another at the moment a state or phase changes (changing the speed or amplitude in `sin(elapsed time × speed) × amplitude` makes it jump at that moment). Accumulate the angle of the sway every tick, and move amplitudes and targets gradually. The boss's side sway jumped about 57px at the moment it entered phase 2 (fixed after 09). If a live enemy on screen moves more than 8px (`JUMP_PX`) in one tick it is left in `game.log.jumps`, and the smoke test and `tools/balance.cjs` fail it. The largest at present is 3.4px (the dive of f). When making an enemy faster than 8px, review this limit.
- **A warning before a shot is dim and steady, white and bright is for the moment of firing only** (the author). An effect that tells something must be measured to be seen: draw with and without it and count the pixels that change (`tools/vfx-test.cjs`).
- **Drawing-only effects go through `vfx`** (main.js), never `addP` or `rnd()`: adding a particle to the rules makes every recording diverge. A new enemy that floats gets a wake, one that takes off a jet, in `vfx.tick` and `drawHigh`.
- **Limits on particles and drawn boxes** (`MAXP` 14000, `MAXI` 64000). Beyond them effects silently go missing. The smoke test warns at 90%.

## 5. Checks (run every time something is made)

The Playwright in the repository root's `node_modules` is used. Run commands from the root as `node docs/ember-hawk/tools/<tool>.cjs`, one at a time (run side by side they get slow, and checks that wait for time can fail).

| Tool | What it looks at |
|---|---|
| `node tools/smoke.cjs` | Runs the stage to the end: no errors, all kinds of enemy appear, the result screen, distance between road and river, airborne enemies entering and leaving, jumps in enemy position, jumping partway, the particle limit, the high score, that the page is only the game screen, starting from DEMO, a tall window (15 items) |
| `node tools/balance.cjs 5` | Plays through with 5 rungs (idle / sweep / human / you_s1 / precise) on 5 seeds each, and gives the 7 pacing checks, tension and hits per section, kill rate and hits per pattern, the boss result, and the largest movement in one tick per kind of enemy. It also checks airborne enemies entering and leaving and jumps in enemy position (0 over all runs) |
| `node tools/overlap.cjs` | **Every level, every time**: the same two ground or water things (tank, heavy tank, turret, hidden gun, fuel, boat, seaplane or drone before take-off) must not overlap for 0.5 s or more on end; the same two middle-sized air craft (bomber, gunship, helicopter, cargo plane, tandem) not for 1.5 s; boats and seaplanes on water only, vehicles, turrets and pads never on it. Overlap: the hit boxes share over 35% of the smaller. Runs with a still player, human and you_s3. Small fighters in formation, chains and mines are left out (they are meant to fly close). A new kind of enemy must be put in its list |
| `node tools/cover.cjs --level N --policy human` (and `idle`, or `--zip … --run N` for a recording) | Whether ground enemies can be seen: the share of their pixels that shows, and whether wreckage, smoke and fire, or plants and buildings hide the rest. Medians over 85%, and nothing hidden by half for over 1 s except by an explosion. Slow (a few minutes) |
| `node tools/vfx-test.cjs` | The drawing-only effects: the rules are the same with and without, limits, brightness around enemy bullets |
| `node tools/jungle-test.cjs`, `node tools/city-test.cjs`, `node tools/snow-test.cjs`, `node tools/desert-test.cjs`, `node tools/harbour-test.cjs`, `node tools/fleet-test.cjs`, `node tools/side-test.cjs --level N` (every level) | What each level has of its own (write one for a new level) |
| `node tools/variety.cjs` | How far the level differs from the others (§9) |
| `node tools/sections.cjs` | Saves a screen per section in `shots/`, to check the changes in appearance |
| `node tools/review-test.cjs` | Self-test of record → download → replay → compare |

**The 7 checks and their targets** (`tools/balance.cjs`): precise/idle ≥ 2, precise/sweep ≥ 2 (skill shows in points) / kill rate of human 55 to 85% / tension of peaks at least 2.5 times that of rests / hits in rests < hits in peaks / longest time without enemies ≤ 4 s / hits in build sections ≤ hits in peaks. (4 of the 7 fail at present: precise/idle, precise/sweep, human kill rate, longest time without enemies. See `LEVEL_DESIGN.md` §14.) Tension = number of enemy bullets on screen + number of enemies × 0.5.

**Reading the rungs**: human is "a player with human-like limits, weaker than the author"; you_s2 and you_s3 bracket the author. Check difficulty on both rungs. Deciding on human alone estimates it as harder than it is for the author.

**Reading the numbers**: compare by the spread over 5 seeds. Do not call a difference whose spread overlaps the previous result "a change".

## 6. Steps for making a new level

1. Choose a motif and a boss from `LEVEL_IDEAS.md`.
2. Write the strategy as a document (in the form of `LEVEL2_DESIGN.md`: the core, the table of sections with **a place for each**, **the list of its own air enemies**, the targets for checking). Fill in the sheet of §9 before any code.
3. As in §1, make the level data swappable (the first time only).
4. Write in the order terrain (zones, river, road, yards, buildings, set pieces) → appearance table → boss. If new machinery is needed (rails, spreading water and so on), build and check that alone first.
5. Run `node docs/ember-hawk/tools/variety.cjs` and the checks of §5 and fix causes one at a time until they pass (do not move several numbers at once).
6. Check the appearance with the screens from `sections.cjs` (changes of terrain, whether enemy bullets can be read in peaks).
7. Raise `BUILD`, save the build, and have it played with `?review=1`.
8. Put the zip received in `playtests/<label>/<session>/`, compare it with `tools/replay.cjs`, compare the author with the bots using `tools/replay-stats.cjs`, and refit a rung if needed (up to 3 times per session). Record it in `REVISION_HISTORY.md`.

## 7. Pitfalls (faults that actually happened)

- **Flicker of a test that straddles the edge of the screen**: the shadow of a slowly entering enemy crossed the top edge and kept alternating between "visible" and "not visible", and the enemy disappeared while still entering. Give edge tests an allowance in time (hysteresis).
- **Jumping partway skips the appearances before it**: jumping with the progress bar into the middle of the boss section brought no boss. Things that happen only once before the destination (the boss, terrain devices) must also be caused when jumping.
- **Enemies are destroyed before they fire**: when bullets are few or a peak is weak, compare the time to the enemy's first shot with the time from entering the screen to being destroyed ("kill time" in balance).
- **Missed counts in totals**: an enemy's bullet can hit after the enemy is gone. Record a hit at the moment it happens (`log.hitSrc`).
- **A far-reaching adjustment breaks another check**: softening enemies strengthened even a player who does not move, and the boss stopped being a gate. After changing health, look at the results of idle and sweep too.
- **A still image is not enough to check appearance**: check the drift of smoke and the speed of turning also by numbers per tick (for example the change of heading in 1 frame).

## 8. Rules of appearance

What to keep when making the colours of terrain, enemies and effects in a new level. The background is in `LEVEL_DESIGN.md` (the visual approach, how destroyed enemies look) and "How it works" in the README.

- **Background dark and low in saturation**: measured on the per-section screens (`tools/sections.cjs`), the background's mean brightness is about 0.27 and its saturation about 0.23. Keep it within the range of 5 Raiden II screens (brightness 0.22 to 0.36, saturation 0.20 to 0.41). No outline on terrain, and small light-dark contrast in the lighting (a face in shadow is about 40% darker).
- **Haze (making the background whitish) was not adopted**: after comparing, the author chose the dark background. The comparison toggle (H key) remains, but the default is the dark background.
- **Characters in colours the background does not have**: the player ship is white and orange (blue exhaust; changed from red and white after 09), enemies ochre, ground enemies olive, the boss steel with red. What is drawn as a character uses material 4. The outline and highlight (L key) are off by default since 10.
- **Airborne things cast a black shadow**: the light is from the upper left (the shadow goes about 40px to the lower right). Not hidden by terrain (automatic).
- **Destroyed enemies darken and become background**: compared with making them grey, the author chose darkening (comparable with the G key, but the default is dark). The outline and highlight are removed too (automatic).
- **The pink of enemy bullets is a reserved colour**: do not use pink in explosions, fire, terrain or characters. An enemy bullet is a capsule stretched along its direction: white core → pink → magenta → a dark 1px edge. It is drawn in front of everything after quantisation.
- **Quantisation and outlines are off by default** (the author's choice): turning quantisation off also removes the limit on colours and the dither. Measured, the background's brightness does not change (mean over 9 sections 0.239→0.240), the colour difference between enemies and their surroundings rose slightly (0.202→0.216), and no pink pixels other than enemy bullets appeared. To bring quantisation back for comparison use Q; dither is K (only while quantisation is on). **Even with quantisation off, new colours avoid pink** (the reserved colour of enemy bullets is now kept by how colours are chosen, not by the palette).
- **The palette has 62 colours** (`PAL_HEX`, used when quantisation is on). When a new colour is needed, decide which ramp it belongs to (background, character or flame) and add it (up to 64 colours). After adding, measure the background's brightness and saturation again.
- **Explosions do not use additive blending**: brightness is shown by steps of colour. Smoke from explosions and crashing wreckage is a light, slightly purplish grey; smoke from fires on the ground is as dark as the background. Smoke drifts with a wind common to the screen (left and slightly up).
- **Sparks are streaks stretched along their direction, embers are two-colour points with a ring of light** (after Under Defeat). Too many embers where things burn gets noisy, so keep the number down.

## 9. Making a level another place

Why this section exists: 12-jungle added boats, hidden guns and a new boss to stage 1's frame; 77% of its enemies (all of its air enemies) were stage 1's, the river ran down the middle again and all its sections stood on two kinds of forest (lagoons apart). The author: "As a level it does not feel like having come to another place." 13-jungle2 kept the skeleton and replaced the terrain and the enemies, and the author accepted that direction.

**Keep** (the skeleton): scrolling, the wide shot and the ship, lives and points, the 9 sections with about the same names and lengths (the music goes by the names), the pacing, the boss at the end, the invariants of §4. Do not propose walls, branches or changing scroll to get variety, and do not try to get it from colours alone; the author turned both down.

**Change**:

| What | How far |
|---|---|
| Air enemies | 5 or 6 kinds of its own make up the body; **a few of another level's may be mixed in** (the author, on 13-jungle2; at most 35%). Each enters or waits in another way, moves by another rule and asks for another answer (see the sheet) |
| Ground | A different place in every section, each recognisable in one still picture: its own cell pattern (`SPECIAL`), structures, and water or no water. Where the river or road runs must not repeat another level's composition (stage 1: a river down the middle, a road beside it) |
| Ground and water enemies | Those that belong to the place; at most a few turrets shared |
| One mechanism of the place | Something the terrain does in play (jungle: what burns uncovers hidden guns) |
| Boss and stage music | Another shape seen from another side, or another way of being broken down; another tempo, key and lead. (The boss music is shared) |

**The sheet to fill in first** (in the level's design document):

1. Places, one per section, in an order that reads as a journey; for each, what it looks like from above in one line.
2. Air enemies: for each, where it comes from (top, side, behind, the water, the ground, a carrier), how it moves, what it fires and how it tells first, what the player does about it, what it leaves when it falls. No two with the same answer.
3. The mechanism of the place, and the decision it adds.
4. The boss: its outline, its parts and the order they can be reached in, its phases.
5. What is shared with earlier levels, and why.

**Rules learned on the jungle**:

- An enemy must not attack while hidden; one that comes out of the ground, water or trees stands in plain sight first (1.1 s).
- Air enemies appear off screen, body and shadow (checked), except things dropped by a carrier on screen; a craft that takes off comes in on the ground, in sight.
- New enemies die before firing at first: compare the time to the first shot with the time to be destroyed, and check the bullets on screen (a peak of stage 1 has 5 to 20) before tuning anything else.
- Ships: the bow turns the way they move, and they keep to the water by looking at the cells ahead (`typeAt`). Check each moving thing's heading against its movement by numbers.
- One kind must not make up the bulk of the enemies (13-jungle2: the chain of pods was 57%, over the limit of 45%; now 29%).
- A delayed attack (a mine, a bomb) needs one condition that does not depend on where the player happens to be, shown by a countdown, and must come off often enough to matter: measure how many do (13-jungle2: 3 of 74; after a fuse of 2.5 s about 40%).
- Ground enemies must be seen: set `clear: true` (no tree or building over their places), and measure with `tools/cover.cjs`; a turret inside a pyramid went unnoticed until then. Ground markings under enemies or in forest (helicopter pads) are not seen; leave them out.
- Things that move over the ground end up where they stop: leave them room to the end of their water or road, slow them or stop them apart, and keep them from each other.
- Background brightness 0.22 to 0.36 and saturation 0.20 to 0.41 in every place; bright water, sand and crops need about 0.7 of their natural brightness.
- Build what a level needs to tell apart in its own light: at night 'light' of about 0.6 to 0.85 keeps the mean brightness at 0.21 to 0.30; lamps and molten metal are cells or windows that glow by themselves (the fifth value of a `SPECIAL` cell; building colours 10 to 12).
- Tell the player what happened by the attack itself (a shell of its own, larger and faster, in that instant), not by signs on the screen (the author, on 19-lights).
- A thing that switches another off is joined to it in sight (a cable), all of one kind have it, and the effect travels so the eye can follow it (23-city2).
- A fast shell is not fired at a ship closer than 60 px.
- What a detection leads to must come from the thing that detected (a searchlight fires down its own beam), at once and in sight. Tied to other guns, it came to nothing: they had been destroyed already (18-city). Two things that work differently must differ in shape, colour and movement.
- The first time a mechanism appears it must be able to show itself: everything it needs (the ice, the sledges) in place, in sight, and not breakable before it is on the screen (26-sink).
- What destroys several things at once takes time and has a direction (a blast, cracks, the ice falling in ring after ring, each thing tipping over in turn); done in one tick, nobody sees what did it (25-snow2).
- The weak link must not be what is hit first anyway: an ammunition sledge in the middle of its group was broken first whatever was aimed at, so it was no decision (24-snow).
- A mechanism of the place is measured by taking it away (`setLamps(false)`): losses and shots of the same policies with and without.
- After code on a line, a `//` comment hides the rest of that line (it happened again here).

**Check**: `node docs/ember-hawk/tools/variety.cjs [--level N]`, against every other level: the same kinds of enemy at most 30% (12-jungle 77%, 13-jungle2 4%), the same air enemies at most 35% (100%, 0%; 14-jungle3 30%), at most 2 sections on the same kind of ground (2, 0), another boss and piece, at least 6 kinds of ground (2, 8), no kind above 45%. The limits were set from those two builds. Then look at the sections side by side (`tools/sections.cjs`; one picture per section) and ask of each pair whether they could be the same level.
- **A boss's attacks are compared with those of every earlier boss before it is built** (shape of the fire, where it comes from, how it moves). The walker's first set had an aimed three-way, a sweeping stream and rings, all of them the road train's, and the author noticed. Start from the mechanism of the boss and its ground.
- A mechanism that asks for one part to be spared must be possible with the wide fan of shots: two guns 24 px apart are always hit together (38-harbour: no ship capsized, even by a bot aiming at one side). It now asks to stop in time instead.
- A boss must have an attack in every state it can be brought to (all parts gone, all sides open): play it with each part broken and measure the longest silence. Nothing fires from off the screen (the test counts the start of every shell).
- The craft of a new level are looked at next to stage 1's at the same magnification before they are handed over: bands of light and shade, seams, ribs, pods, little red, and **one paint for the whole level** (45-fleet had green, gold, silver and navy together). What is far below takes no shadow.
- Models are made with the shared parts (`model(paint, fn, flip)`, `hull`, `wings2`, `pod`, `canopy`, `block`, `drum5`; `flip` for craft that fly with yaw pi, so that the lit side is the left of the screen). Parts whose hit areas come from the model (tags 5 to 9) keep their extent.

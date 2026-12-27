# DAWN LINE design notes

This file explains why the game works the way it does. Where development stands is in `HANDOFF.md`.

## 1. Core loop (the Zone-mode part)
- **Speed comes from time, not from the throttle.**
  - Every `ZONE_TIME` (10 s) the zone counter goes up by one, and the target speed becomes `V0 + DV·zone` (60 m/s + 6 m/s per zone).
  - Base speed eases toward the target over `ZONE_RAMP`.
  - The player has no accelerator. The only inputs are **steer** and the **airbrakes** (left, right or both).
- **Energy (shield)** starts at 100.
  - Energy is continuous (since `b14-energy`): `E_UP` (+1/s) at full speed for the zone, more on a boost (`E_K_UP` per unit of excess), and a drain of `E_K_DOWN` per unit of shortfall below full speed (drift −3/s, airbrake −4.5/s, after a hit −9/s). A clean zone no longer restores energy; it builds the score streak. Since `b18-drain` a drift costs nothing once it has met a corner steering could not hold, a clean drift gives back `E_CLEAN` (6), and the slowdown after a hit does not drain.
  - A wall impact costs energy by its angle only: `HIT_MIN` (6) just past the slide angle, rising linearly in sin(angle) to `HIT_MAX` (30) at `HIT_ANG_MAX` (25°) and beyond. Speed and zone do not enter, so a grazing hit is cheap and a square one dear at any speed (before `b11-hits` it was `5 + 0.5·v_into`, so at zone 35+ even a 6° hit cost 19). It also slows the ship (`HIT_SLOW`).
  - Scraping along a wall costs `SCRAPE` per second.
  - At 0 the run is over.
  - A **perfect zone** (no wall contact for the whole zone) restores `PERFECT_REGEN` (+10). It also builds a streak multiplier on score.
- **Speed classes:** every `CLASS_EVERY` (5) zones the class changes. The classes have names in the sim (DRIFT … BEYOND), but since b25 no name is shown: they were off the journey's theme, and DRIFT read as an order to drift. Each class has its own neon colour (`CLASS_COL`), which recolours the road wave, the rails and the HUD.
- **Speed pads** sit in groups on straights and gentle curves, a group every 6–11 s, and on the lead-in of most signature corners. They add a `PAD_BOOST` multiplier that decays at rate `PAD_DECAY`, and move the zone gauge on by `PAD_ZONE` (0.4 s), so a run of pads brings the next zone (and its perfect bonus) closer. They are a risk/reward choice: you go faster and score more, and the next corner needs more airbrake.
- **Score:**
  - distance × (1 + 0.1·streak);
  - plus per-zone and perfect-zone bonuses scaled by the zone;
  - plus pad bonuses.

### Handling model (`step` in sim.js)
The ship lives in **track space**: `s` is metres along the road and `x` is the lateral offset in metres. Since build `b1-handling` it handles like an anti-gravity craft: the nose has its own direction and the ship carries momentum.

```
yMax(v) = aMax(v) / (v·(V0/v)^0.25)          max yaw rate; aMax(v) = STEER_A0·(v/V0)^STEER_EXP
yr   → steer·yMax (in a drift: driftYaw)          at rate YAW_RESP (×DRIFT_RESP in a drift)   (yaw inertia)
psi' = yr − κ·v − ALIGN·psi                    nose direction relative to the road
beta → psi at rate GRIP (×(1+BRAKE_GRIP) braking, ×DRIFT_GRIP drifting)   travel direction follows the nose
vx   = v·sin(beta)
```
- **Same steady limit as before.** Holding a corner needs a yaw rate of κ·v, so the tightest corner you can hold is κ = yMax/v, which equals the old model's limit (centrifugal v²·(V0/v)^0.25 against steering authority v^0.6). A corner that was easy at zone 5 is still a wall-hit at zone 30.
- **Inertia is where the new difficulty is.** Rotation builds up and dies down (`YAW_RESP` = 8/s) and the travel direction lags the nose (`GRIP` = 6/s). Turn-in has to start early, the nose has to be unwound before the exit, and a chicane needs the rotation reversed in time. Left alone, the nose keeps its angle to the road and the ship drifts to the wall.
- **`ALIGN`** (1.5/s) slowly returns the nose to the road's direction when you let go. It keeps keyboard play comfortable: at 0.6 the average keyboard bot's runs split between zone 6 and 42; at 1.5 they sit at 41–45. At 3 the airbrake stopped mattering (no-airbrake bot reached zone 51), so it stays at 1.5.
- **Airbrake**: up to `b3-drift` a one-sided airbrake added yaw (+70%) and grip; since `b4-drift-hold` there is one airbrake, which adds grip and slows the ship but does not turn it. The turn beyond steering now comes from the drift (below).
- The hull is drawn along the nose (`psi`), so slide and over-rotation can be seen.

### Signature corners and pads (`appendScene`)
The scenic course alone never asked for the airbrake early: on lap 1 every corner could be held on steering alone until about zone 54, and a line across the 24 m road widens a tight corner's driven radius by 50–90 m.
- **Signature corners** (`FEAT_*`, `DEEP_*`): deep corners of 2.4–3.2 rad (140–180°) that last about 2.4–4.5 s (median 3.5) at the speed you reach them, placed at up to 3.5 per minute of expected driving time, in every scene but the bridge (and not before the canyon's arch). Each is sized for the zone you are expected to arrive in (`expectedZone(s)`, driving at zone speed with no losses): the driven radius is 0.72–0.92 of the steer-only limit, so steering alone cannot hold it, and a drift or the airbrake can. The road radius takes off what a line across half the usable width adds (`LINE_W`/(1 − cos(A/2))), with a floor of 30 m.
- **No road over road:** a turn that deep would point the road back over itself. A gentle lead-in curve (radius `LEAD_R`) first swings the heading the other way, so the corner ends no further round than `HEAD_LIMIT`: a shallow bend you steer, then the deep one you drift. After laying out a scene, `clearance()` checks it against the course so far and itself; while some stretch passes within `CLEAR_M` (250 m), the deep corner nearest to it is dropped and the scene laid out again. A corner that would not fit before the scene ends is not placed (never a cut-off one).
- **Speed pads** are spaced by expected driving time, a group every 6–11 s (`PAD_GAP_*`). A group is 1–4 pads (30/30/25/15%), 0.55–0.8 s apart (`PAD_STEP_*`), laid as a line, a slalom or a sweep across the road. The group draws from its own random stream (seeded by track seed and position), so the course is the same as before pads were grouped. Pads go on straights and gentle curves (radius over 1.5 km) and never inside a signature corner; 60% of signature corners also get one on the lead-in, so taking it makes the corner need more airbrake. Counted per distance as before, the slow start had 1.9 a minute; spaced by time, 6–10 a minute at every speed (`b2-pads`); in groups, about 16 pads a minute (`b8-pads`), of which the skilled bot takes about 7.5 (4.5 before).
### Drift (`step`, OutRun 2 technique, the anti-gravity feel kept)
The author's rule, from OutRun 2: shallow curves are taken by steering, deep ones by drifting; a drift is slower than a clean steer-only line but faster than braking through (here: grip 100% > drift 93% > airbrake 90% of zone speed).
- **One airbrake** (`b4-drift-hold`): held, it slows the ship to `BRAKE_SPEED` (90%) and adds grip; it does not turn the ship. The left and right airbrakes were merged: once deep corners were drifted, the turn a one-sided airbrake added was no longer needed, and one button makes the drift start simple (the steering gives the direction) and lets touch drift.
- **Start:** a short tap of the airbrake (released within `DRIFT_TAP`, 0.25 s) while steering past `DRIFT_STEER` (0.3) starts a drift that way; the steering may also come up to `DRIFT_BUFFER` (0.2 s) after the release. A longer press is a plain brake, so braking in a bend does not throw the ship into a drift.
- **Hold (easy by design):** the direction is locked, and the ship keeps turning with the steering at rest. The base rate follows the road: `DRIFT_ASSIST` (85%) of its curvature. Steering into the turn tightens it by up to `DRIFT_IN` (25%), steering out widens it by up to `DRIFT_OUT` (35%), smoothly in between, with a dead zone of `DRIFT_DZ` around rest (`driftYaw`). On the keyboard this gives three steady states: rest, in, out. The total is capped at `DRIFT_YAW` (1.5×) the steer-only rate; holding the airbrake in a drift adds `DRIFT_BRAKE_YAW` and slows the ship, a way out when a corner is too tight. In a drift the nose answers `DRIFT_RESP` (3×) faster and the slip follows it `DRIFT_GRIP` (2×) faster, so the turn matches the input. The anti-gravity inertia stays outside drifts. A kick (`DRIFT_KICK`) swings the nose in at the start.
- **End:** either steer hard out (past `DRIFT_END`, 0.7) for `DRIFT_END_T` (0.25 s), a counter-steer, or let the steering rest: once the corner has been met, the drift ends by itself after the road has run gentle for `DRIFT_AUTO_T`. Just after a drift the yaw settles faster for `DRIFT_EXIT_T`.
- **Clean drift:** the drift lasted at least `DRIFT_MIN_T`, it ended on a gentle stretch, it touched no wall, and somewhere in it the road asked for more than steering holds (`DRIFT_NEED`). A clean drift gives a short boost (`DRIFT_BOOST`) and 40 × (zone + 1) points. Drifting a shallow bend gives nothing and costs 7% speed.
- **Wall slide:** a shallow touch (angle under `WALL_SLIDE_ANG`) now slides along the wall instead of bouncing. It drains energy slowly (`SLIDE_COST`/s), holds speed at 97%, and spoils the drift's clean bonus. A steep hit is a hit as before and ends the drift.
- **Shown:** while drifting, the hull swings 0.38 rad further into the corner (up to 40% more when tightening, less when widening) and two ribbons of the engines' light trail behind, with a hiss whose pitch follows speed. The start gives a swish. A clean exit shows "CLEAN DRIFT +points" and plays a two-note chime with a rising sweep. A wall slide throws warm sparks with a scrape. All of these are distinct from the class colours and the hit red.

- Lift humps (crests that took grip away) were built and removed at the author's request; see `REVISION_HISTORY.md`.

### Balance method
`makeBot` is a reference autopilot with human-like limits:
- perception delay `tau`, motor noise `noise`, finite `preview`;
- an internal model (`model`, 0–1): it predicts the present from the delayed state by replaying its own recent inputs through the handling model; 1 makes up all of the delay, lower values only part of it;
- aiming about 1/`kx` s ahead, with gains `kp`, `kb` found by a grid search per profile (a person with slower reactions steers more gently);
- optional brake use and pad seeking;
- human error fitted to the author (`plainBrake`, `noiseSpeed`, `lapseRate`, `lapseTau`, `lapseDur`, `lapseV0`, `lapseV1`, `lapseModel`): no braking outside drifts, steering noise that grows with speed, and attention lapses (a later reaction with no prediction) that matter only at speed;
- drift policy (`drift`): `'deep'` taps the inside airbrake when the road in the next ~0.6 s asks for more than 93% of the steer-only rate, holds the steer while the corner lasts, and lets go at the exit; `'always'` drifts any real bend; `'never'` slows down with the airbrake instead. A drift starts with a 0.1 s tap; a plain brake is held at least 0.35 s. In a drift the bot inverts `driftYaw` to trim the turn, and lets the steering rest at the exit (the drift ends by itself).

`keyboard(bot)` turns a bot's analog steer into left/right taps (no shorter than 60 ms) through the same ramp as the game's keyboard input.

`tools/balance.js` runs the bots over 24 seeds for several skill profiles; `tools/early.js` reports per zone band the hits, the airbrake time and the share of signature corners taken with the airbrake or hit. Design targets:
- **Idle must die quickly.** Doing nothing must never be optimal.
- **Skill must separate:** expert > average > novice by a wide margin.
- **Drift must be the right tool, and only for deep corners:** a bot that never drifts (brakes instead) must reach clearly less far, and one that drifts every bend must score lower than one that drifts only deep corners.
- **Airbrakes and pads must matter:** the "no airbrake" and "ignores pads" variants must score clearly lower, and without the airbrake signature corners must hit the wall from the early zones.
- **No ceiling:** experts must not reach the zone-80 cap.

The current baseline numbers are in `HANDOFF.md`. `TIGHT_PER_LAP` shrinks the ordinary curves' radii by 15% each lap, down to `TIGHT_MIN` (0.4), but never below `CURVE_FLOOR` (0.8) × the steer-only radius at the speed expected at that point. Until `b11-hits` there was no such floor, so by lap 4 (about zone 60) curves passed what even the airbrake could hold, and every strong bot ended there. Now runs end through accumulated hits; the strongest bots reach zone 75–90.

## 2. The journey (the OutRun 2 part)
The user asked for three things:
- long, dynamic views;
- a road with crests and dips that you can see far ahead;
- smooth cornering.

They also wanted **places seen in the distance to be places you later drive through**.

### One continuous world-space course
- `appendScene` lays the course out in world coordinates ahead of time. For each 5 m sample (`seg`) it stores:
  - curvature `kappa`, heading `h` and position `px`, `pz`;
  - height `y` and `bank`;
  - terrain profile `L[3]` / `R[3]` (near, mid and far heights relative to the road);
  - the scene index, a pad and a tree flag.
- At least `C.AHEAD` (16 km) is always generated. Because the geometry is real, anything on the horizon is the real course: from the end of the highland you see the suspension bridge and the city towers, then you cross the bridge and drive into that city.
- **Courses** (`COURSES`): a course is a loop of scenes (`order`), chosen on the title screen and passed to `create({ course })`. Course 0 (coastal) is the original loop and its road is bit-identical to before courses existed. Each scene has its own time of day, so one lap reads like travelling through a night.
- **Laps:** the scenes come round again, but each lap differs:
  - the road is newly laid out and its curves are 15% tighter (`TIGHT_PER_LAP`);
  - the sky moves deeper into the night: darker, more stars, the light higher, whiter and from another direction (`palOf`, from lap 2; terrain and line colours stay, so places are known again);
  - the music plays the scene's style in another harmony (lap 2: the chord cycle from its second half and the arpeggio backwards; lap 3: a tone higher, the cycle reordered).
- Landmarks (bridges, the dam, the big fall) are kept every lap: they are what makes a place recognisable.

Coastal route:

| kind | name | time of day | feature |
|---|---|---|---|
| coast | SEASIDE RUN | dusk | sea on one side, coastal hills, lamps |
| highland | CLOUD HIGHLAND | twilight | big crests and dips, cloud layer at y=122, ridges, pines |
| bridge | GREAT BAY BRIDGE | night | suspension bridge between `i0` and `i1`, towers 150 m high, catenary cables |
| city | NEON CITY | late night | instanced buildings with lit windows, 2 megatowers (560 / 420 m) |
| canyon | CANYON FALLS | before dawn | gorge walls, river, waterfalls cut into jagged cliffs, arch bridge, big headwall fall |
| lake | LAKE OF ISLANDS | dawn | a chain of beam bridges between islands, over still water (`U.mirror`) |

Mountain route (colder palette; fewer deep corners than the coastal route, more medium bends):

| kind | name | light | feature |
|---|---|---|---|
| dam | HIGH DAM | blue twilight | up a valley to an arch dam 150 m high (`archdam`), half a turn along its foot, under three jets of water that leap over the road into the pool, then up toward the pass |
| pass | SNOW PASS | moonlit snow | a climb to 240 m between snowfields; avalanche galleries (a roof over the road on pillars, lights under it) |
| plateau | STAR PLATEAU | full starfield | a high table of land; observatory domes, a radio dish, a guide-star laser beam |
| fjord | FJORD DESCENT | teal night | down between falls, under a ledge of the cliff behind the water that falls over it (`veil`), along the sea, then across the fjord on a cable-stayed bridge |
| harbor | NIGHT HARBOR | sodium orange | flat quays, container stacks, gantry cranes spanning the road, a 340 m container ship at the quay and another out on the water (`ship`), a lighthouse with a sweeping beam |

Sky route (one cloud layer at 150 m, `SKY_CLOUD`, shared by every scene: a ceiling over the two towns, a sea under the rest):

| kind | name | light | feature |
|---|---|---|---|
| rain | RAIN TOWN | wet neon under the clouds | low houses close to the road, upright signs with their colour lying wet on the ground, strings of lanterns, a canal on one side |
| climb | SPIRE CLIMB | indigo | an elevated road; three half-turns around giant towers, up through the clouds |
| garden | CLOUD GARDENS | large moon over a white cloud sea | floating islands with groves, domes and falls that end in the air; tower tops |
| elevator | ORBITAL ELEVATOR | deep navy, white and gold | a straight toward its foot through hoops of light, then half a turn around it |
| skybridge | HALO BRIDGE | violet | a deep corner, high arches across the deck, then a dive through the clouds |
| cascade | CASCADE CITY | teal | houses on terraces over canals, falls between them, one great fall out of the clouds |

- **Why it is built this way:** a comparison of the courses found that the coastal route works because the next landmark is seen before you reach it, neighbouring scenes alternate between open and closed, and the colours move far. Here:
  - the elevator's line is seen from the first metre, through the clouds, about 20 km of road ahead;
  - from the elevator you see the bridge's arches, and out of the clouds the falls of the last city;
  - the ceiling opens into the cloud sea and closes again.
- **Sweeps** (`curves.sweep`): half-circles of constant radius (300 or 400 m, wider on later laps, always steerable), with the tower at the centre (`arcs` places it). The scene grows with the expected speed so that the sweep and the deep corner after it fit on every lap.
- **Buildings** (`SHAPES`, `WINDOWS`, `TRIM`): each scene has its own manner, two shapes and one window pattern, so that a place is known by its houses:
  - rain: gabled houses with eaves and lit shopfronts, flat blocks with a water tank;
  - climb: setback skyscrapers with upright lines of light (the great towers in the bends too);
  - garden: few, pale and round, under glass domes and greenhouse spires;
  - elevator: white drums and dish masts with bands of window;
  - skybridge: sparse dark needles with thin rings of light, so that the bridge leads;
  - cascade: terraced houses and domed halls with arched amber windows.
- **Drawing the clouds:** the layer writes no depth. What is on the camera's side of it is drawn after it and the rest before it (`renderOrder` of the chunk and scene groups). The elevator's line is always drawn after it, so it shines through. Near the layer's height its flat sheets fade out and haze replaces them (a sheet at the road's height would cut across it), and the distant road melts into the cloud's colour (`LAYER_GLSL`).

- **Curves** (`planCurves`) are eased in and out, so curvature changes continuously. The heading is kept within ±`HEAD_LIMIT` of the overall direction, so the course doesn't spiral back onto itself. `tools/course.js` checks this: the closest approach between stretches more than 1.5 km apart is about 850–1000 m.
- **Heights** (`heights`) use cosine interpolation between per-scene waypoints, which gives long smooth crests. The highland deliberately has 12–17% crests so that you see the road drop away and reappear.
- **The dawn** (`DAWN_ZONE` 100, `DAWN_PER_E` 2,000): the run ends complete on reaching zone 100, and the energy left scores. The title's dawn, long kept out of reach, is now the destination of a run. It is shown, never written: from zone 70 a warm glow grows low on the horizon where the road is 3 km ahead (with the square of the way to zone 100), the night palette warms, and the stars thin. At the dawn the moon fades, the sun rises ahead, a major chord swells, and the ship glides to a stop over about 7 s before the result (titled DAWN) shows. This gives the strong bots an end, so top play is pressed by score; before b23 they never ended a run.
- **The land changes lap by lap** (`RELIEF_PER_LAP`, `RELIEF_MAX`): terrain above the road rises 20% a lap up to 1.6×, and the dune swells grow. Only heights change; the horizontal shape and the rules do not. A place you know returns grander, so the loop reads as a journey going on rather than a repeat.
- **Lap events** (game.js, drawing and sound only): on the launch field the great rocket lifts off beside you on every second lap and the smaller one on the laps between (from lap 3), an aurora hangs over the plateau from lap 2, and the city and town light more windows each lap. They are tied to places the player has already seen, so a later lap shows something new at a familiar spot.
- **Scene boundaries** blend the terrain over 80 samples. The renderer blends the sky palette over 220 samples (`blendSky`).

Desert route:
- **Still water** (`U.mirror`): on the salt flats and at the oasis the sky dome and the mountain rings go on upside down below the horizon, `mirrorOf` adds an upside-down copy of whatever stands by the water, and just before the surface is drawn the picture so far is copied (`mirrorTex`). The surface shows that copy smeared upright and stirred by ripples, more so close by. Elsewhere there is no copy and the sea is as before. A new thing beside such water needs `mirrorOf`, or it has no reflection.
- **Flat faces and thin lines come first.** One face has one colour; form shows by the outline, by a few fixed tones from face to face, and by thin lines. Only lights glow. No painted textures, soft noise or realistic patterns on surfaces: the ice, the snow and the sea seen from below had drifted that way and were redrawn (`flat-faces`).
- **Landmarks wait for their ground** (`withGround`): the glacier, the slot, the dam and the fjord's ledge are not shown until the terrain they stand on is built; before that they hung in the air far ahead. On the mountain route the terrain also has an outer side of dark rock down to the sea, so that a snowy slope seen from outside is a cliff and not a floating sheet.
- **Ships** (`ship`): a berth is searched along the quay and out from it, measured against every piece of road around; with no clear berth there is no ship.
- **Beacon** (`buildBeacon`): the launch field's search beams are a group of their own, built 22 km ahead, so that the course's goal is in sight from the salt flats. The mountain route's observatory does the same. The rocket's place (`padSpot`) is settled once and shared.

Deep route (`isDeep()`): the road really goes under the sea plane (y = 0) to about −118 m and up again through the rock.
- **Worlds:** every chunk and scene group has a `userData.zone` (or the group's `dz`): `air`, `dive`, `water`, `in` (caves), `under`, `shaft`, `both`, `plume`, `far`. `updateEnv` shows only those of the world the camera is in, so nothing needs to be hidden by walls. New props must set one.
- **The surface:** `gateOf` gives the tube's outline at y = 0 and both sea shaders leave that hole out (`GATE_GLSL`); from above, the tube's glass shows the water behind it (`uw`).
- **Levels:** roads more than 60 m apart in height may cross in plan, and `roadNear` ignores a road on another level.
- **The volcano:** the track is laid to this lap's crater and 6 km past it, because its flank gives way to the roads after it.

### Techniques taken from OutRun 2 (techniques only, nothing copied)
- **Lakes crossed by chains of bridges.** This is the lake scene.
- **Low cloud you drive into, then crest above** for a sudden wide view. While the camera is under the cloud plane, fog far drops to about 260 m. Above it, the far distance opens to about 9.5 km.
- **Waterfalls seen as part of the landscape**, pouring from a notch in a jagged cliff rather than as a flat card. Plus a large headwall fall upstream of the canyon's arch bridge.
- **The sky and the far mountains are fixed to the world**, not to the camera. When the road turns, the sun or moon and the mountain rings swing across the screen. This is what makes the view feel dynamic.

## 3. Rendering (game.js)
- **three.js WebGL** with a 2D canvas HUD on top. Rendering is 960×540, scaled to the window.
- **Chunked geometry:**
  - 50 samples (250 m) per chunk;
  - built on demand by `updateWorld(s, budget)` and disposed behind the ship;
  - scene objects (`buildScene`) built and disposed the same way.
- **Terrain:** each chunk side is a strip of columns at lateral offsets `OFFS = [W+1.5, 35, 90, 220, 500, 900]` with noise amplitude `AMP`. Heights come from the seg's L/R profile.
  - On the inner side of tight curves, the columns are pulled in to `0.55/|κ|`. The height is re-sampled at the reduced offset so that the hills don't turn into vertical walls.
  - A spatial hash (`grid`, `otherRoadDist`) of road samples finds when another stretch of the same road passes nearby. The terrain there is pulled back and lowered, so a hillside never covers the road you'll drive later. This was the "slabs in the sky" bug.
- **Materials:** custom `ShaderMaterial`s that share the uniforms object `U`, with manual fog through `FOG_GLSL`/`fogit()`:
  - road, with anti-aliased lane lines (`fwidth`) and a class-colour wave;
  - walls and rails;
  - terrain, with vertex colours and a wireframe grid overlay;
  - water, with fresnel and glitter;
  - sky dome, with a gradient, sun or moon, and hashed stars;
  - the cloud plane;
  - buildings, with procedural windows;
  - waterfalls, with additive scrolling streaks and foam;
  - glow points for lamps and bridge lights.

  The road and dark materials are double-sided. A culling bug once showed the sea through the road.
- **Far scenery:** two mountain rings (12.5 km and 19 km radius) follow the camera position but not its rotation. The water plane sits at y=0.

### Camera: why the old version juddered and how it was fixed
- **v1/v2 (pseudo-3D)** aligned the view with the *current segment* and built curvature up from integer segment indices. Every time the ship crossed a 5 m boundary the view stepped, which shows as judder in corners. Landmarks were sprites pinned to "far along the road", which looked unnatural.
- **v3** places the camera in world space, at a point interpolated along the course:
  - `frameAt(s)` interpolates between samples so nothing snaps: position and height by cubic Hermite (tangents from the heading and the neighbouring heights; linear interpolation left a kink at every 5 m sample, which tight corners made visible), heading and bank linearly;
  - camera target: `frameAt(s−16.5)` (`CAM_BACK`) + 0.72 × lateral + 4.3 m up;
  - look point: `frameAt(s+45)`;
  - each frame the camera and look point are first **carried** by their target's motion (that step itself smoothed at rate 25), then the remaining offset is smoothed exponentially (rates 14 and 10). A gain in speed (a pad adds 22% in one step) goes into the carried motion at once, measured from the ship's progress as drawn; smoothed, it let the camera fall back up to 1.6 m. A plain world-space lerp lags by about v/rate metres; at top speed that put the camera some 36 m further back and the ship near the screen centre;
  - roll = `bank·0.65 + steer·0.02`, put through its **own** low-pass filter (rate 4);
  - FOV widens with the speed class and with boost (66° + 24°·speedT + 18°·boost), eased at `FOV_RATE` (6/s) so that a pad opens the view instead of jolting it. The camera pitches up by the angle that keeps the ship at the same screen height at the wider FOV (`SHIP_TAN`), computed from the FOV alone so the ship's hover bob does not reach the view. The ship still shrinks a little with speed, which keeps the sense of speed.
- **Metric** (`tools/shoot.js`): 600 fixed 1/60 s frames through the canyon, measuring the second difference of yaw, pitch and roll. Before the roll filter, roll had p99 30.9e-4 and max 194e-4. After it: p99 2.25e-4 and max 15.2e-4. Yaw sits at about 1e-4 (p99) and pitch at about 0.25e-4.

## 4. Audio and HUD
- **Music:** procedural Web Audio, a 64-step sequencer scheduled on the audio clock. Each scene has a style (`STYLES`: chord cycle, drum, bass, stab and arpeggio patterns) and a key (`KEYS`), changing at the first bar after the scene begins; each lap a scene's style returns in another harmony. Tempo is `122 + 0.9·zone` BPM, capped at 160. Layers come in with the class. Music has its own bus 6 dB under the effects.
- **Sound effects** take their notes from the chord being played (pads climb it within a group). The hit is the chord's root dropping an octave with a falling minor-second pair, louder for a squarer hit, and briefly ducks the music; the scrape is a soft tick on a chord tone. Only the death sound is untuned.
- **Frame drawing:** the ship and the camera are drawn between the last two sim steps, and the camera's carried motion is smoothed as a velocity, so uneven frame times do not shake the view.
- **Clouds (highland):** five thin layers 4 m apart, so the road fades into the cloud top instead of crossing a hard edge.
- **Equaliser:** 140 instanced bars (`EQN` = 70 per side) along the rails pulse with the music.
- **HUD:**
  - top left: zone number, the zone-progress bar and CLEAN status;
  - top right: score, km/h, distance and scene name;
  - bottom centre: energy, as 20 segments that pulse red below 30.
  - Notices stack vertically below the zone panel. A big centred notice shows each scene name and the distance in km when you enter the scene.

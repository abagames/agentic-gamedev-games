# Revision history

Order is by version name. No dates or times are recorded (the author's instruction).

## Research

We studied how the Zone mode of anti-gravity racers works:
- speed is driven by time and rises every zone;
- the only controls are steering and airbrakes;
- wall hits drain the shield, and a perfect zone restores some of it;
- speed classes give the run its sense of progression.

## v1 (pseudo-3D)

An original pseudo-3D (sprite-scaled) game that reproduces that core. Its balance was tuned with the human-limited bot sweep (`makeBot` + `tools/balance.js`). The code stays in the source folder (`/home/cs8k/tmp/zone/v1/`) and was not moved.

## v2 (journey with route choice)

Added an OutRun-style "journey" with branching routes. The user **rejected route selection**, and the code was removed. The obsolete `tools/journey.js` stays in the source folder and was not moved.

## v3 (world-space 3D course)

Answers the user's v2 feedback:
- **Request:** no route choice. Dynamic far views like OutRun 2, a road with crests visible far ahead, and smooth cornering.
- **Request:** the towers looked unnatural; take OutRun 2's bridges and waterfalls as reference.
- **Request:** "places you see in the distance should be places you drive through a while later".
- **Bug:** the screen juddered in curves.
- **Fix:** a real 3D (three.js) world-space course. The cause of the judder and how it was fixed are in `DESIGN.md` §3.
- **Published:** as a private claude.ai artifact titled "SURGE — the long road".

## v3 moved to `docs/dawn-line/` (renamed DAWN LINE)

- Copied from `/home/cs8k/tmp/zone/` onto the `dawn-line` branch: `index.html`, `game.js`, `sim.js`, `vendor/`, the four live tools, `DESIGN.md`, and the reference image (now `img/sequence.png`).
- Not moved: `v1/`, `tools/journey.js` (both obsolete), and the generated screenshots `shots*/`.
- Renamed: the title (`<title>` and the title screen) is DAWN LINE. The speed class SURGE keeps its name. The browser global is `window.DawnSim`, the test hooks are `window.__dawn`, and the best score is stored under `dawn-line.best` (a best score from the old build is not carried over).
- The old `CLAUDE.md` became `AGENTS.md`; the old `STATUS.md` became `HANDOFF.md` (current state) and this file (history).
- The browser tools now expect a server at the repository root and open `docs/dawn-line/index.html` (override with `BASE`); `shoot.js` writes to `shots/` by default.
- **Decision (author):** the run stays a night-time journey. The title means a dawn that never breaks: you keep driving toward it. Do not move the lighting toward sunrise over the run.
- Checked after the move: `balance.js` and `course.js` print the same figures as before; `shoot.js` renders all scenes with no errors and camera smoothness within the previous figures; `soak.js` drives 45 km with no errors; the title screen shows DAWN LINE, and Space and the arrow keys start and steer a run.

## a1-camera (not yet played)

- **Finding (author):** at high speed the ship sits too far up the screen.
- **Cause, measured** (`tools/framing.js`, seed 3, bot): the ship's centre moved from 63% down the screen at zone 0 (65 m/s) to 50% at zone 75 (510 m/s), and its width fell from 78 px to 18 px. The chase camera smoothed toward its target in world space, which lags by about v/14 m (about 36 m at top speed); the FOV widening (69° to 90°) moved the ship further toward the centre.
- **Change:** the camera is carried with its target's motion before smoothing, so it has no steady lag; the chase distance is 16.5 m (the old 12 m plus the old lag at zone 0, so the low-speed look is unchanged); the camera pitches up by the angle the wider FOV would take off the ship.
- **Result:** the ship's centre stays at 62.7–62.8% at every zone; width 75 px at zone 0, 50 px at zone 75. Balance figures unchanged (only `game.js` changed). Soak: 45 km, no errors.
- **Tried and not adopted:**
  - closed-loop pitch on the ship's measured screen position: it held the position but followed the hover bob (pitch p99 3.7e-4 against 0.25e-4); replaced by a correction from the FOV alone;
  - chase distance 12 m with the lag removed: the ship became bigger and lower than before even at zone 0 (102 px at 68.5%);
  - slower smoothing of the carried motion (rate 15): yaw jitter not lower.
- **Not measured:** how the new framing feels in play; whether the remaining yaw jitter (p99 1.4e-4 against 1.0e-4) can be seen.

## b1-handling (not yet played)

- **Finding (author):** the game is too chill; the airbrake is hardly ever needed, especially early on. Asked for: early skill demands built with the inertia of anti-gravity handling, grip loss that the player can read, no stressful mechanics (crosswind ruled out), a comfortable play feel kept.
- **Cause, measured:** on lap 1 every corner could be held on steering alone until about zone 54 (radii 545–1114 m; the steer-only limit at zone 10 is about 145 m). The handling was a damped lateral force with no heading, so nothing but corner radius against speed asked for skill.
- **Reference check:** searched anti-gravity racer handling; community sources (no official ones) describe airbrakes as adding turning force in corners with little speed loss, steer-braking as the basic technique, and the ship keeping its heading. Taken as technique only.
- **Changes** (`DESIGN.md` §1): nose and travel direction separated (yaw inertia, slip, weak self-align), same steady cornering limit as before; signature corners sized to need the airbrake at the zone you arrive in, about 3.5 a minute; pads on some lead-ins; lift humps before some corners with gold chevrons, gold beacons, a visible arc, and take-off and landing sounds; the hull drawn along the nose; `frameAt` by cubic Hermite; slope spikes removed; bots rebuilt (internal model, gains per profile, keyboard taps).
- **Result:** without the airbrake the skilled bot hits about half the signature corners from zone 5 (it hit none of the old course's corners before zone 30) and its reach falls from 61 to 45; with it the corners are taken clean. Keyboard bots: skilled 46, average 42 (before: 62 and 42). Expert and skilled end at about zone 61 (before: 70 and 66).
- **Tried and not adopted:**
  - grip from speed² × vertical curvature on every hill: at high speed every crest floated the ship and 75% of wall hits came while floating; replaced by purpose-built humps;
  - corner radius from the steer-only limit alone: a line across the road widened the driven radius so much that no corner needed the airbrake; the radius now takes the line into account;
  - corners counted per kilometre: too few at the slow start (one per 50 s); now per minute;
  - bots with the old gains and a perfect internal model: every skill level ended at the same zone; with partial models and the old gains the slow bots oscillated and died at zone 1, an artefact (a person steers more gently), fixed by a grid search of gains per profile;
  - `ALIGN` 0.6 (keyboard runs split between zone 6 and 42) and 3 (airbrake no longer mattered); 1.5 kept;
  - closed-loop measures of camera judder with the screen shake on: the landing shake counted as judder; `shoot.js` now measures with shake off and reports a high-frequency figure.
- **Not measured:** how the inertia feels to a person, especially on the keyboard; whether humps are read in time at high speed; whether the bots' internal-model and gain choices match people.

## b2-pads (not yet played)

- **Author, on `b1-handling` (not played; from the description):** lift humps are not wanted; speed pads should appear more often.
- **Removed:** lift humps and everything that served them (grip loss, gold chevrons and beacons, the ship's arc, take-off and landing sounds, `tools/hump.js`).
- **Cause, measured (pads):** pads were placed per distance (a chance per straight sample, at least 600 m apart), so the slow start had 1.9 a minute; 3.0–4.4 in the middle zones.
- **Change:** pads are spaced by expected driving time, one every 6–11 s, on straights and gentle curves (radius over 1.5 km) and never inside a signature corner; 60% of signature corners (was 40%) get one on the lead-in.
- **Result:** 6.1 pads a minute in zones 0–9, up to 10.1 in zones 45–59. The skilled bot takes 51 a run (was 28) and scores 9% more than when it ignores them; seeking them does not add wall hits (9.7 against 11.0). Signature corners still need the airbrake (no-airbrake bot: 43% hit in zones 5–9, reach zone 43 against 60).
- **Finding (author): speed pads are not shown.** Cause: the pad quads faced away from the camera and their material was single-sided, so they were culled and never drawn, in the old build too (the bots still took them, which is why the figures showed pads). Fix: double-sided material, plus three pale white glow lights just above each pad so it can be seen from about 180 m (2–3 s ahead) and not only as a sliver. Checked with `tools/pad.js` at 50 m and 180 m. Drawing only: the sim is unchanged.
- **Seen, not acted on:** pads are a low-risk bonus now: taking them is almost always right.
- **Not measured:** how the denser pads feel in play.

## b3-drift (not yet played)

- **Finding (author):** corners end in a plain wall hit at the exit, which is stressful. Asked for the fun of an OutRun 2 drift while keeping the anti-gravity feel.
- **Author's rules for the drift:** it keeps speed (holding the airbrake must not bleed it off); it is slower than taking a curve cleanly on the steering alone, but faster than braking through; corners last a fair while and the drift is held through them; shallow curves are steered, deep curves drifted.
- **Cause, measured (before):** keyboard and novice bots hit signature corners mid-corner (88%) and almost always on the outside wall (98%); a hairpin of 1.2–1.75 rad lasted about 1–2 s, too short to hold anything.
- **Changes** (`DESIGN.md` §1):
  - drift started by tapping the inside airbrake while steering (0.2 s buffer either way), held by the steering, ended by letting go;
  - speed 93% in a drift against 90% airbraking;
  - a clean drift (held a corner steering could not, ended on the straight, no wall) gives a short boost and points;
  - signature corners replaced by deep corners of 140–180° lasting 2.4–4.5 s, each after a gentle lead-in that keeps the road from heading back over itself;
  - a layout check drops a deep corner whose surroundings come within 250 m of other road;
  - shallow wall touches slide instead of bouncing;
  - drift visuals and sounds (hull angle, light ribbons, hiss, clean-exit notice and chime, slide sparks and scrape);
  - a title-screen line on how to drift;
  - drift policies for the bots;
  - pad glow drawn at a fixed screen size;
  - `tools/corner.js`.
- **Result:**
  - Without drift or airbrake, deep corners are hit (95% in zones 0–4); a bot that brakes instead of drifting reaches zone 54 against 62.
  - Drifting every bend scores 3% less than drifting deep corners only.
  - Novice bot reach rose from 31 to 52; keyboard skilled from 46 to 52; wall hits per run about a third of before.
- **Tried and not adopted:**
  - deep corners up to a heading limit of 2.6 rad with no lead-in: roads overlapped (18 of 24 seeds within 120 m);
  - drift speed 95%: drifting every bend scored about the same as drifting deep corners only;
  - a clean bonus for any drift ending on a straight: drifting every bend scored more (401k against 350k), so the bonus now needs a corner steering could not hold.
- **Seen, not acted on:**
  - Drifting shallow bends loses only 3% score (mostly from missed pads). The rule is shown by the bonus, not forced.
  - Touch cannot drift: touch has no one-sided airbrake (both halves held = both airbrakes).
  - Seed 20 keeps one close pass (bridge 93 m above a highland stretch).
- **Not measured:**
  - how the drift start feels to a person on the keyboard;
  - whether 3–4 s corners at high zones feel long or tiring;
  - the sound levels.

## b4-drift-hold (not yet played)

- **Author, on `b3-drift` (not played; from the description):** in a drift it should be easy to keep a steady turn that matches the corner. Asked for a survey of drift handling in several racing games.
- **Survey** (community guides and manuals; techniques only):
  - OutRun 2's manual starts a drift with off-throttle, brake, sharp turn-in, then throttle back on; guides say the angle is adjusted with the steering and the drift is held with the wheel part-turned;
  - Ridge Racer lets the stick shape the drift's line, and ends it with a counter-steer or the brake; Ridge Racer 3D added a one-button drift for beginners;
  - Daytona USA starts a slide with a brake tap or a quick down-and-up shift and leaves the angle to the physics: the hard case;
  - in Mario Kart the direction is locked, in tightens and out widens without speed loss, and the kart keeps turning at rest.
  - The easy ones share one shape: the game holds a base turn and the input only trims it.
- **Cause, measured on `b3-drift`:** the drift's turn was the steering times 1.45, so holding a corner needed a steady part-steer (0.6–0.8). On the keyboard that meant constant tapping. Yaw inertia delayed every correction, and releasing the steering ended the drift.
- **Author's decisions:**
  - steering stays analog (not three digital levels) so pads and sticks can trim finely; the keyboard still gets three steady states;
  - one airbrake that does not turn the ship, in place of left and right ones.
- **Changes** (`DESIGN.md` §1):
  - direction lock; a base turn that follows 85% of the road's curvature; in +25% and out −35% with a dead zone;
  - the end by a hard counter-steer held 0.25 s, or by itself where the corner ends;
  - 3× faster yaw response and 2× faster slip in a drift;
  - one airbrake (Z, X, Q, E, ↓, S, Shift), and a start by a short tap only (a press over 0.25 s is a brake);
  - touch: first finger steers, second finger brakes;
  - the bots rebuilt for one airbrake and the new drift; the keyboard emulation no longer carries old steering error;
  - hull angle follows the trim; title line updated.
- **Result:**
  - Keyboard bots reach zone 59 (was 52 skilled, 46 average); the novice 57 (was 52); expert and skilled 60 (was 62–63).
  - Wall hits about 4 a run for every profile; no deep corner is hit before zone 45 by any bot that uses the airbrake.
  - Braking instead of drifting reaches only zone 46: without its turn, the airbrake no longer saves the deep corners.
- **Tried and not adopted:**
  - a base turn of at least 0.6 of the steer-only rate: drifts started on the lead-in turned the ship into the inside wall (expert down to zone 52); then 0.3, still worse than 0;
  - counter-steering out at every exit (bots): with a keyboard it left the steering hard out after the drift and hit the outer wall; the bots now rest the steering and let the drift end itself;
  - assist 70% and 50% (with more tightening): bot results about the same; 85% kept (easiest for a person).
- **Seen, not acted on:**
  - Skill hardly separates any more (average equals expert; only the novice scores less). The easy drift trades skill demand for comfort. The bots read every corner perfectly, so a person may still find timing the tap hard. To be judged in play.
  - Drifting shallow bends still costs only 3% score.
  - The keyboard-wobble figure promised in the proposal was not measured: `b3-drift` was not kept to compare against.
- **Not measured:** how the tap and the hold feel to a person; whether quick brake taps in bends start unwanted drifts for a person (the bots hold a brake 0.35 s and never do); touch in a real phone browser; sound levels.

## b5-review (review kit; sim rules unchanged)

- **Author, on `b4-drift-hold` (played, not recorded):** died at zone 31; the handling is fine. Asked for recorded play logs (`?review=1`) and a bot that plays like the author.
- **Added:** recording in `game.js` (inputs as they change, state hashes every 10 s and at the end, runs kept per build, P to download); `stateHash` in `sim.js`; `tools/replay.js`, `tools/metrics.js`, `tools/fit.js`. The HUD shows a review line at the bottom of the title and result screens.
- **Checked:** runs recorded in headless Chrome (a bot driving, a run that died, one restarted mid-run) replay in Node with every hash matching; the download key saves all runs as one JSON.
- **Not measured yet:** the author's runs.

### Session b5-review s1

- **Build:** `b5-review` (snapshot `tmp/dawn-line/snapshots/b5-review/`); log under `tmp/dawn-line/playtests/b5-review/s1/`. One run, keyboard.
- **Replay:** desynchronised in Node at the 30 s checkpoint (the first differing step was 2137). Cause: `Math.sin` returned a different last bit in Chrome and in Node (−0.026295874264780795 against …79). The same run replays exactly inside headless Chrome, so the figures below come from that (`replay.js --chrome`).
- **Findings:**
  - zone 40;
  - all 13 deep corners drifted, none hit, 11 clean;
  - airbrake used 1% of the time (only taps for drifts);
  - eight hits from zone 17 on, on ordinary curves (4) and straights (2), plus the last two;
  - each hit cost 16–24 energy;
  - before each hit, a swing across the road: x from about −6 to +5 to −4 m within a second, with full key presses;
  - the mean weave (travel angle outside drifts) stays about 30 mrad in every band; perfect zones 9/9, 8/10, 6/10, 2/10 by band.
- **Where the author sits:** below every existing profile: they all reach 57–60. The skilled keyboard bot weaves less (about 15–25 mrad) and hits nothing until zone 45.
- **Fit (four attempts, stopped):**
  - higher delay and gains: a bot that dies near zone 44 weaves three times as much all the time, which the author does not;
  - no plain braking: the bots were braking 20–80% of the time, the author 1%;
  - lapses (now and then, for 1.5 s, a later reaction): no effect while the internal model still made up the delay;
  - lapses that also lose the prediction: chosen, `author (fit b5-review s1)` = tau 0.2, noise 0.2, model 0.85, kp 7, keyboard, no plain braking, 4 lapses a minute of +0.6 s with no prediction. It reaches zone 41 on the author's start (8 seeds) and p50 45 (p10 22, p90 56) over 24 seeds.
  - **Off:** it hits 0.9 a minute in zones 0–9 where the author hit none, and its weave falls from 32 to 18 mrad with speed where the author's stays near 30. One run is too little to fit further.
- **Done with it:** deterministic math in the sim (`b6-detmath`, below). No rule changed.

## b6-detmath (sim math only; results unchanged)

- `sim.js` computes `sin`, `cos`, `exp`, `pow` itself from exact operations (`dsin`, `dcos`, `dexp`, `dpow`; error up to about 1e-16 absolute for sin and cos, 2e-15 relative for pow); `(V0/v)^0.25` is now `sqrt(sqrt(V0/v))`.
- **Checked:**
  - the author's inputs give identical hashes in headless Chrome and Node over all 48,575 steps;
  - a recorded run replays exactly;
  - `balance.js` prints the same figures as before (the change moves only last bits).
- Bot options added for the fit: `plainBrake`, `lapseRate`, `lapseTau`, `lapseDur`, `lapseModel`. Figures added to `metrics.js`: energy lost by kind, perfect zones, weave.

### Session b6-detmath s1

- **Build:** `b6-detmath` (snapshot `tmp/dawn-line/snapshots/b6-detmath/`); one run, keyboard; replays exactly in Node.
- **Findings:**
  - zone 43; no wall hit before zone 30;
  - all 15 deep corners drifted, one hit (zone 30–39);
  - from zone 40 on, 5.8 hits a minute, mostly on ordinary curves;
  - the weave grows with speed: 24, 26, 27, 31, 36 mrad by band.
  - The same picture as s1 of `b5-review`: steady at low speed, swinging across the road at high speed.
- **Fit on both runs (three attempts):**
  - steering noise scaled by (v/180)^`noiseSpeed`, and lapses whose extra delay grows from nothing at 150 m/s (`lapseV0`, about zone 15) to `lapseTau` at 300 m/s (`lapseV1`, about zone 40). This gave the right shape (no early hits) but was too strong (p50 53);
  - more frequent, longer lapses: p50 31–37;
  - between the two: chosen `author (fit b6 s1)` = noise 0.25 × (v/180), 6 lapses a minute of +1.0 s for 2 s, keyboard, no plain braking.
  - It reaches p50 43 (32–52) on the author's start (12 seeds) and p50 40 (p10 34, p90 45) over 24 seeds, against the author's 31, 40 and 43.
  - **Off:** past zone 40 the author lost energy faster (8.4 hits a minute pooled) than the bot (about 2.4), and the bot's weave is lower in zones 10–29 (17–19 against 29 mrad). The old profile `author (fit b5-review s1)` was replaced.
- **Author's decision:** take this as the calibration for now; the game need not be made much easier. No rule changed.

## b7-falls (drawing and sound only; sim.js unchanged)

- **A-2, the class-change colour (author):** reference check by search: reviews of the anti-gravity racer describe the new colour as a wave that rolls in from behind the ship. Taken as technique only. The wavefront now starts 150 m behind the ship and is 150 t + 420 t² m further on after t s. It passes under the ship after about 0.45 s, is 250 m ahead at 0.8 s and 1.2 km ahead at 1.6 s. A bright band of the new colour marks it on the road and walls. Before, it started 20 m behind the ship at 1600 m/s and crossed the near field in a blink.
- **A-3, the waterfall was one flat board (author):** now three sheets (dim back, main, sparse front veil) at different speeds. They leave the lip and arc out (horizontal distance ∝ √drop) with a bulge at the middle and a bright curl at the lip. Each fall also has a plunge pool with moving foam rings, spray that rises and fades (animated points), and a thinner standing mist. Each fall is one group facing the road.
- **A-4, the big canyon fall was off-screen:** measured with the new `tools/falls.js`, it was on screen in 0 of 64 frames of the 900 m approach on seed 3. It is now placed by `bigFallPlace`: from candidate spots around the arch and ahead of the approach, the one the 800 m before the arch looks at most squarely, at least 160 m plus half its width from any road, facing the start of the approach. On screen 55/64 (seed 3), 63/63 (seed 1), 62/62 (seed 7).
- **Test hook added:** `paused`. The first wave captures were wrong because the page's own frame loop kept running while screenshots were taken, so a "0.15 s" frame was 1.45 s after the change.
- **Checked:**
  - soak 45 km with no errors, 5.3 ms a tick, heap 42 MB at the end (about 30 MB before: the fall geometry);
  - camera smoothness within the previous figures;
  - balance figures unchanged.
- **Not measured:** how the wave and the falls look to the author at full frame rate (headless captures are stills).
- **B-6, music variations (author: chill yet techno):**
  - One style per scene:
    - coast: dub techno, off-beat stabs into the echo;
    - highland: airy, with a half-time kick at class 0 and long pads;
    - bridge: driving, rolling bass;
    - city: syncopated stabs, busy hats;
    - canyon: dark, sparse kick, toms, long sub;
    - lake: melodic plucks.
  - Each style has a four-bar chord cycle. A scene change takes effect at the next bar. The style at the start of a run is the scene's own.
  - Layers come in with the class: hats at class 1, clap and shaker at class 2, open hat and doubled arpeggio at class 3. Filters open with the zone.
  - The tempo cap was lowered from 168 to 160 BPM, to stay chill.
  - Steps are now scheduled on the audio clock about 0.1 s ahead, instead of on frame time, so frame drops no longer smear the groove.
  - Levels (offline render, `tools/audio.js`): music peaks −12 to −9.5 dBFS at class 3, RMS about −30. The sound effects peak at −7 (hit), −7 (dead) and −17 to −25 (others). To keep events readable, the music sits on its own bus at −6 dB.
  - Not measured: how it sounds to a person, and whether the echo muddies at high tempo.

## b7-falls s1 (author)

- **Run:** one, replayed without desync on the `b7-falls` snapshot: zone 31. Every deep corner was drifted. No hit before zone 20; in zones 30–39, 14.6 hits a minute, two of them in deep corners while drifting.
- **The author's points and what was done:**
  1. Water, buildings and mountains showed over the road in places (fixed in `b8-pads`, below).
  2. On leaving a drift, the ship's drawn heading changed abruptly (fixed in `b8-pads`).
  3. Should pads be grouped and scattered rather than evenly spaced? Should a pad give more, such as filling the zone gauge? Pads felt infrequent. All three adopted in `b8-pads`.
  4. Revise the sound effects to fit the music (done in `b8-pads`).

## b8-pads

- **Drift exit:** the drawn hull angle `driftVis` was meant to ease. A comment placed mid-line had cut off the easing factor, so the angle jumped to its target at every drift start and end. Now it eases in at rate 8/s and out at 3.5/s. Measured on three deep corners (seed 3): the largest frame-to-frame change of the drawn heading's rate at a drift start or end fell from 0.58–0.64 to 0.047–0.049 rad.
- **Scenery over the road:**
  - **Cause 1, terrain:** the guard that keeps one stretch's terrain off another stretch ignored road within 1.3 km of its own spot. So in a deep hairpin, terrain from one leg could cover the other. Now any terrain point nearer some other part of the road than to its own is pulled back toward its own road. Columns never fold, and terrain stays 3 m under any stretch more than 300 m away along the road (rising 35% away from it). Measured with the new `tools/overlap.js` (first 36 km, sampled every 2 km), places where scenery lies over the road: seed 3 from 10 to 0, seed 1 from 22 to 0. Before, these were city blocks, canyon terrain and cliff, and highland and coast terrain.
  - **Cause 2, city blocks, trees and waterfall cliffs:** none of them were checked against other stretches. Blocks and trees now need clearance from every stretch. A waterfall cliff is now only as wide as it can be with its foot 25 m clear of every road.
  - **Cause 3, depth precision:** the near plane is 0.5 m and the road is drawn 9.5 km ahead. With a linear depth buffer, surfaces a few metres apart out there fought: at 5 km the buffer resolves about 3 m, so the terrain shoulder (1.5 m under the road) and the sea showed through the distant road. Now a logarithmic depth buffer, with the same depth written by the game's own shaders (`LDMat`). `?lindepth=1` turns it off for comparison. Still frames could not show the difference clearly, because two captures are not frame-identical.
- **Pads (author):**
  - **Groups:** pads now come in groups of 1–4 (a line, a slalom or a sweep), a group every 6–11 s. The groups draw from their own random stream, so the course is otherwise unchanged.
  - **Zone gauge:** each pad moves the zone gauge on by 0.4 s. The step it adds flashes white on the gauge.
  - **Effect on the bots:** the skilled bot takes 76 pads a run (45 before); ignoring pads costs 6% of score (5% before). The author rung reaches zone p50 42 (p10 34, p90 50), against 40 (34, 45) before. The game is a little easier for the author's level; left so, since the change is small and was asked for as a plus.
- **Sound effects in the music's key:**
  - Pad, zone, perfect, class, scene and clean drift now take their notes from the chord being played; for a scene change, the coming scene's first chord. They share the music's echo.
  - Pads in a group climb the chord, one note per pad.
  - A hit briefly ducks the music.
  - The clean drift was made the loudest reward: peak −17 dBFS, against −20 for a pad and −22.5 for a zone.
  - Levels from `tools/audio.js`.
- **Checked:**
  - soak 47.6 km with no errors, 6.3 ms a tick (5.3 before: log depth plus the terrain checks);
  - balance table in `HANDOFF.md`.
- **Not measured:** how any of this sounds or looks to a person; whether log depth costs frame rate on weaker GPUs (`gl_FragDepth` turns off early depth rejection).

## b9-courses (author: course select; road, sky and music vary per lap)

- **Choice:** the author asked whether laps should vary, or courses be chosen at the start. Chosen: both, in this sense:
  - a course is a loop of places, picked on the title screen;
  - within a course, places return each lap with new, tighter road, a deeper night and another harmony;
  - landmarks are kept, so each place stays recognisable.

  The reason for adding courses: the author's runs end in laps 1–2 (zone 31–43 is 47–80 km; a lap is about 35 km), so variation that only starts in lap 3 would rarely be seen.
- **Sim:**
  - `COURSES` and `createTrack(seed, course)`. Course 0 is the old loop; its road geometry over 150 km on seeds 1/3/7 hashes the same as before.
  - New scene kinds: `dam`, `pass`, `plateau`, `fjord`, `harbor`. Scenes record `lap` and `side`, and a terrain spec may give `L`/`R` directly.
  - Review logs record `course`; `replay.js`, `fit.js` and `balance.js` (`COURSE=n`) pass it on.
- **Game:**
  - palettes for the new kinds; per-lap palettes (`palOf`) and music variants (`progOf`, `keyOf`); five new music styles;
  - set pieces:
    - reservoir water and the dam face, with its spillway and gate towers;
    - avalanche galleries;
    - domes, a radio dish and a laser;
    - a cable-stayed bridge;
    - gantry cranes spanning the road;
    - a lighthouse with a rotating beam;
  - harbour containers; trees in the low parts of the dam, pass and fjord;
  - course select (← → on the title, quarters of the screen on touch), Esc from the result screen, best score per course.
- **Bots on the mountain route** (24 seeds):
  - the author rung reaches zone p50 40 (p10 35, p90 47), against 42 on the coastal route;
  - skilled bots stop at the course's wall at zone 55–56;
  - without the airbrake, a skilled bot reaches 43 (36 on the coastal route). The mountain route has fewer deep corners, because galleries, the dam crest and the fjord bridge forbid them in spans, so the airbrake matters less there. Kept, as the course's character, until play says otherwise.
- **Overlap** (`tools/overlap.js`, mountain route, first 30 km): no scenery over the road on seeds 3 and 1. Soak 47 km on the mountain route: no errors, 4.6 ms a tick. Coastal route balance identical to `b8-pads`.
- **Looked at in stills:**
  - every new scene renders with no console errors;
  - the title shows the course and its scenes;
  - the pylons, the dish and the domes were enlarged and made solid after the first stills showed them as thin lines or specks.
- **Not checked:**
  - the dam's face and spillway are below the crest and are not seen from the approach (only the gate towers are);
  - the fjord's small falls were not measured with `tools/falls.js`;
  - per-lap palettes and music variants beyond lap 2 were not looked at or heard.

## b9-courses s1 (author)

- **Run:** one, on the mountain route, replayed without desync: zone 39. The author rung's median on that course is 40. Every deep corner was drifted.
- **The author's points:**
  1. A ticking damage sound sometimes kept playing (fixed in `b10-look`).
  2. Should the ship and the pads be refined? Done in `b10-look`.

## b10-look

- **The ticking sound:**
  - **Cause:** `st.sliding` was cleared only on the next wall contact. After a slide along the wall, the scrape sound (every 0.11 s) and the sparks went on with the ship clear of the wall.
  - **Measured on the author's run:** 0.6 s of real sliding, but the sound played for 66.7 s with no wall contact, one span lasting 63.5 s.
  - **Fix:** the flag is now cleared every step; the same run then has 0 s. No energy was ever lost in those spans. The flag is not used by the rules, so replays and bot results are unchanged.
- **Ship:** a faceted wedge designed for the view from behind:
  - a lit side and a shade side as flat tones, a light rear deck, a dark canopy;
  - two engine pods with glowing nozzles, edges in the class colour, white wingtip lights.
  - **Engine glows show the state:** brighter and whiter on a pad's boost, the outer one brighter in a drift, red just after a hit.
  - **Adjusted after stills:** the first version showed mostly dark back faces from the chase camera and read darker than the road, so the spine was lowered and the rear deck lightened. The engine glows were also shrunk, because up close they hid the hull.
- **Pads:**
  - **Look:** a dark plate with a white border and white chevrons that flow forward. Shape, not colour, sets them apart, since the road's class colours run through orange, yellow and white.
  - **Taking one:** a white ring bursts outward under the ship.
- **Checked:**
  - stills of the chase view (zones 5, 15, 25), a drift, and a pad from near and when taken;
  - soak 47 km with no errors, 5.8 ms a tick;
  - balance identical to `b9-courses`.
- **Not checked:** how the ship and the pads read in motion at full frame rate; the hit flash on the engines (not captured).

## b11-hits (author: hits cost by angle, the same at every zone; runs may go much further)

- **Finding:** in the author's runs, a hit cost 19–30 at zone 29–39. Every hit was at 5.8–10.2°, just past the 5.7° slide angle. The old cost `5 + 0.5·(speed into the wall)` had a floor that grew with speed, about 19 at 1000 km/h, so how the wall was hit hardly mattered late in a run.
- **Hits:** the cost now depends on the angle only: 6 just past the slide angle, rising linearly in sin(angle) to 30 at 25° (`HIT_MIN`, `HIT_MAX`, `HIT_ANG_MAX`). The author's recorded hits would have cost about 6–12.
- **Curve floor:** the author allowed reaching zone 60 or 90. Until now, ordinary curves tightened 15% a lap with no regard to speed, and by lap 4 (about zone 60) passed what a drift could hold. Every strong bot ended there. Now an ordinary curve is never tighter than 0.8 × the steer-only radius at the speed expected there (`CURVE_FLOOR`). The coastal route's road is unchanged for its first 87 km on seed 3.
- **Bots** (24 seeds, up to zone 120):
  - **Author rung:** zone p50 58 (p10 43, p90 66) on the coastal route, 54 on the mountain route (42 and 40 before).
  - **Skilled bots:** about zone 80; runs end through hits (about 16 a run).
  - **Without the airbrake, or never drifting:** bots stop at zone 41–49, so drifting is worth more than before.
- **Not measured:** how hits feel now, and whether late zones (over 60, 1500 km/h and up) are readable to a person.

## b11-hits s1 (author)

- **Run:** one on the coastal route, replayed without desync. It reached zone 49 (96.7 km), against the author rung's 58. It took 13 hits at 0.4–5.4° costing 6–15.5 each; under the old rule each would have cost about 19–30.
- **The author's points:**
  1. Something like water was drawn over the road around "9".
  2. At speed the ship sometimes shook up and down in small, quick steps.
  3. Should the pad arrows point the other way?
  4. The wall-hit sound was plain noise that did not fit the music.
- All four were fixed in `b12-smooth`.

## b12-smooth

- **Water over the road:**
  - **Cause:** the cloud layer. The author was in zone 9 from 7.2 to 8.4 km, on the CLOUD HIGHLAND, where the road climbs through the cloud top. The clouds were one flat sheet at a fixed height, so where the road crossed it they cut across in a hard dark line that read as water.
  - **Fix:** five thin layers 4 m apart, each at 30% opacity, with the noise shifted by height. The road now fades into the clouds over 16 m of climb.
  - **Checked:** stills at 6.6–9.6 km.
- **Shaking at speed:**
  - **Cause, in two parts:**
    - The ship and the camera were drawn at the last sim step, so a frame that ran one step or three jumped against the smoothed camera.
    - The camera's carried motion was smoothed as a per-frame step, so a short frame inherited a long frame's step.
  - **Fix:** draw between the last two sim steps, and smooth the camera's carried motion as a velocity.
  - **Measured** (zone 50, frame times jittered ±4 ms; second difference of the ship's screen height): average 2.87 px before, 0.06 px after, the same as with steady frame times. The largest jump fell from 13.9 px to 2.5 px.
- **Pads:** the chevrons point in the direction of travel. Before, they opened forward and read as pointing back.
- **Hit sound:**
  - **Now:** the chord's root dropping an octave, a falling minor-second pair above it, and only a short low thump of noise. It is louder for a squarer hit.
  - **Scrape:** now a soft tick on a chord tone.
  - **Levels:** hit peak −8.3 dBFS (as before), scrape −30.7.
- **Rules:** sim.js is unchanged, so replays and bot results are the same as `b11-hits`. A 47.6 km soak ran with no errors.
- **Not checked:** how the hit sound fits the music by ear, and the shake on the author's own display.

## b12-smooth s1 (author)

- **Run:** one on the mountain route, replayed without desync. It reached zone 49 (98.8 km), against the author rung's 54 there. It took 9 hits at 0.4–4.0° costing 6.2–10.5 each.
- **The author's points:**
  1. Remove the class name ("ZONE DRIFT" etc.) beside the zone number. Done in `b13-hud`; the class still shows in the zone-up notice.
  2. How far does the best bot get? The bots ran with no zone cap:
     - **Coastal route:** expert zone p50 80 (p10 74, p90 89).
     - **Mountain route:** expert zone p50 76 (p10 70, p90 79).
     - The same as with the cap at 120, so every run ends through hits.
     - Expert, skilled and average bots land within a few zones of each other. These bots are human-limited (reaction 0.10 s or more); a perfect-information bot has not been built.
- **Calibration note:** the author reached zone 49 twice (b11 coastal, b12 mountain), below the author rung's 58 and 54. The rung was fitted on `b6` and now overestimates the author by 5–9 zones; refitting has not been done.

## b14-energy (author: drifting should cost something; continuous energy; shallow bends steerable at every zone)

- **Finding:** with `CURVE_FLOOR` 0.8 the expert bot spent 76–83% of its time drifting past zone 60, and the drift followed every bend on its own. Drifting a shallow bend cost only score (the "drifts every bend" bot reached zone 79 against 80). The author, trying it, felt no downside.
- **Changes:**
  - **Curve floor:** `CURVE_FLOOR` 1.1, sized for the speed 5 zones past the one expected there (`FLOOR_DZ`). The lead-in bend before a deep corner had a fixed radius and passed the steer-only limit past zone 80; it now has the same floor. On three seeds of each course, ordinary bends need at most 0.87 of the steer-only rate at every zone.
  - **Drift follow:** only on a corner steering could not hold (fading in from 0.8 to 1.0 of the steer-only rate, `ASSIST_LO`/`ASSIST_HI`); elsewhere a drift is steered by hand. The bot's in-drift steering, an inverse of the old formula, is now a bisection on `driftYaw`. Before this the bots scraped along the wall and died with no hits.
  - **Continuous energy:** +1/s at full speed (`E_UP`), +15/s per unit of excess on a boost (`E_K_UP`), −45/s per unit of shortfall below full speed (`E_K_DOWN`): drift −3/s, airbrake −4.5/s, just after a hit −9/s. The clean-zone +10 is gone; a clean zone still builds the score streak.
  - **HUD:** the energy bar's edge segment fills partly, white while rising and red while draining. The PERFECT notice shows the streak.
  - **Bug fix:** removing the class label in `b13-hud` also removed the font the CLEAN text used, so it was drawn very large. The font is restored.
- **Bots** (12 seeds, up to zone 150; coastal / mountain):

  | Bot | Zone p50 (coastal) | Mountain |
  |---|---|---|
  | expert | 117 (83–129) | 107 |
  | skilled | 82 | 78 |
  | novice | 65 | 72 |
  | drifts every bend | 37 | 40 |
  | never drifts (brakes) | 42 | 50 |
  | author rung | 41 (39–47) | 41 |

  - Skilled bots now end through drain, with almost no hits; the author rung ends through hits (about 8).
  - "skilled, keyboard" reaches zone 150 (the cap), above analog skilled. This looks like an artefact of the keyboard wrapper and has not been examined.
- **Replays:** runs recorded on earlier builds no longer replay on this sim.
- **Not measured:** how the drain feels; whether a person ends by not keeping up with speed. The author rung reached zone 41 while the author reached 49 on `b11`/`b12`, so it now underestimates the author.

## b14-energy s1 (author)

- **Run:** one on the mountain route, replayed without desync. It reached zone 46 (87.7 km) with 8 hits.
- **Where the energy went:**
  - **Hits:** 67 lost to the impacts themselves.
  - **Drifts:** 105 drained during 15 drifts, 4 of them clean.
  - **Everything else:** 120 drained, mostly the slowdown after hits; 2 s of airbrake.
- **The author's point:** the run should end by slowing down gently. Done in `b15-coast`.

## b15-coast

- **The end of a run:** out of energy, the ship coasts along the road and slows to a stop (speed ×e^(−1.1 t)).
  - The engines dim with the speed, and the HUD speed falls with it.
  - The music keeps playing and fades out over 2.4 s.
  - **Sound:** a power-down in the key of the music: the chord's root sinks three octaves, with a soft low thump. It replaces the crash, peak −11.1 dBFS.
  - **Result screen:** fades in after 2.6 s and takes a key after 3.2 s. It shows the distance at the moment of death.
- **Rules:** unchanged. The run's rules end at the moment energy reaches zero; the coast is drawing only, so replays and bot results are as in `b14-energy`.
- **Checked:** stills at 0.3, 1.2, 2.2 and 3.6 s after the end; the b14-energy s1 run replays on this sim; the build loads with no errors.
- **Not checked:** the end at high speed, by ear or in motion.

## b15-coast s1 (author)

- **Run:** one on the coastal route, replayed without desync. It reached zone 34 with 9 hits and 13 spells of wall contact (2.2 s in all, the longest 1.33 s).
- **The author's point:** wall contact is a little hard to notice; can it be shown without being flashy? Done in `b16-scrape`.

## b16-scrape

- **Cause:** the scrape sound and sparks followed `st.sliding` only. Pressing flat against the wall (the `SCRAPE` branch, 20 energy a second) set `onWall` but not `sliding`, so it had no sound and no sparks at all.
- **Fix:**
  - **Sound and sparks:** both now follow any wall contact. The scrape tick is a little louder (peak −30.7 → −25.4 dBFS).
  - **Glow:** the rail being touched glows a soft warm white where the ship touches it, with a short afterglow behind (about 10 m). It fades within a fifth of a second of leaving the wall (`scrapeS`, `scrapeD`, `scrapeA` uniforms; `aD` wall-side attribute).
  - **Adjusted after stills:** the first glow ran far back toward the camera; it was halved in strength and in length.
- **Rules:** unchanged; drawing and sound only.
- **Not checked:** how it reads in motion at speed.

## b17-space

- **The author's questions:** should Space also work the airbrake, and does energy refill at full speed off the pads?
- **Space:** now one of the airbrake keys. A restart takes a fresh press (`!e.repeat`), so holding the airbrake through the end of a run does not start the next one. The title screen shows SPACE / Z / ↓ for the airbrake.
- **Refill display:** energy did refill at full speed (+1/s), but the bar showed it only on a boost (over +1.5/s). The edge segment is now pale and slowly pulsing while energy refills, white on a boost, red while draining.
- **Checked:** in the browser, holding Space during a run brakes (energy −3.9/s) and releasing it returns to refill; a still of the bar while refilling.
- **Rules:** unchanged.

## b17-space s1 (author)

- **Run:** one on the coastal route, replayed without desync. It reached zone 36 (59.9 km) with 7 hits and 16 drifts, 9 of them clean.
- **Where the energy went** (122 gained in all):

  | Cause | Lost |
  |---|---|
  | drift | 118 |
  | hits | 59 |
  | the slowdown after hits | 32 |
  | wall contact | 12 |
  | airbrake | 1 |

  - Zones 0–19 balanced. Zone 20–29 lost 44 against 12 gained; zone 30–39 lost 112 against 43.
- **The author's question:** how could runs reach about zone 60? The author chose a needed drift that costs nothing plus a refund for a clean drift (`b18-drain`).

## b18-drain

- **Refit:** the three runs under continuous energy (`b14-energy` s1, `b15-coast` s1, `b17-space` s1: zones 46, 34 and 36) were fitted on the `b17` sim before the change. Best fit: the `b6` author profile with steering noise 0.30 instead of 0.25 (`fit.js` distance 0.140, against 0.199 for the `b6` fit). On `b17` it reached zone p50 39 (35–48). It is in `balance.js` as "author (fit b14-b17)".
- **Changes:**
  - **Needed drifts:** a drift drains only as far as it was not needed. Once it has met a corner steering could not hold (`driftNeed` past `ASSIST_HI`) it costs nothing; on a bend steering could hold it costs the full rate.
  - **Clean drift:** a clean drift gives back `E_CLEAN` (6). 10 was also tried: the author rung then reached 68 on the coastal route.
  - **Hit slowdown:** it no longer drains energy; the hit has already cost by its angle.
- **Bots** (12 seeds, up to zone 150; coastal / mountain):

  | Bot | Coastal | Mountain |
  |---|---|---|
  | author (fit b14-b17) | 61 (54–69) | 62 (53–68) |
  | drifts every bend | 51 | 44 |
  | novice | 128 | 114 |
  | skilled and expert | 150 (the cap) | 150 |

  - The author rung now ends through hits, about 22–25 a run.
- **Structural weakness:** the strong bots never end a run. Pressure for them rests on score alone. The author rung ends through attention lapses at speed, which the strong bots do not model.
- **Not measured:** a person's runs on this build.

## b18-drain s1 (author)

- **Run:** one on the mountain route, replayed without desync. It reached zone 47 (92.4 km), below the author rung's 62 (53–68) there.
- **Energy:**
  - **Hits:** 17 hits cost 148.
  - **Other drain:** 93 (unneeded drift, airbrake, wall contact).
  - **Gained:** 141, from 18 drifts, 6 of them clean.
- One run; the rung was not refitted.

## b19-loud

- **The author's question:** could everything be a little louder?
- **Before:** music peaked about −10.5 dBFS, RMS about −30; the loudest effect, the hit, peaked −8.3 dBFS.
- **Change:**
  - **Master gain:** 0.95, was 0.5 (+5.6 dB).
  - **Limiter:** a compressor (threshold −3 dB, ratio 12, attack 3 ms, release 150 ms) before the output, so stacked sounds do not clip.
  - The balance between music and effects is unchanged.
- **Measured** (`tools/audio.js`):

  | | Peak (dBFS) | RMS |
  |---|---|---|
  | music | −7.0 to −2.4 | −25 to −22 |
  | hit | −4.2 | |
  | power-down | −6.4 | |
  | pad | −15.7 | |
  | scrape | −21.3 | |

- **Not measured:** music and effects stacked at once (the limiter covers it), and listening on the author's speakers.
- **Rules:** unchanged.

## b19-loud s1 (author)

- **Run:** one on the coastal route, replayed without desync. It reached zone 58 (130.1 km), inside the author rung's 54–69 there (p50 61).
- **Energy:**
  - **Hits:** 27 hits cost 219.
  - **Other drain:** 147.
  - **Gained:** 266, from 27 drifts, 14 of them clean.
- **Calibration:** with `b18-drain` s1 (mountain, 47, below the rung's 53–68), the author's two runs on the current rules bracket the rung's median from below. The rung was not refitted.

## b20-desert (a third course)

- **The author's choice:** a third course, DESERT ROUTE, once the rules had settled (`b19-loud` s1 reached zone 58, inside the rung's range).
- **Scenes:**
  - SALT FLATS: dead flat, long straights, a power line of pylons; pads ×1.1; two deep corners at the far end.
  - DUNE SEA: the road rides swells of sand; three deep corners in a row in its second half.
  - MESA GORGE: between flat-topped red walls; two deep corners, then an arch bridge over a gorge.
  - LAUNCH FIELD: a floodlit flat apron; two rockets on their pads, each with a lattice service tower and floodlight beams; two deep corners at the end.
  - OASIS TOWN: a pool on one side with palms around it, low houses with lit windows on the other.
  - Each has its own sky, palette, key and music style.
- **Sim hooks** (used only by the desert scenes, so the other two courses are bit-identical; geometry hash checked):
  - `featAt` places deep corners in clusters;
  - `padMul` scales the pad-group frequency;
  - `exitClear`: the clearance check also runs `EXIT_CLEAR` (300) samples of straight road past the scene's end. Without it, on seed 1 the mesa's two corners left the road pointing back over itself, and the launch field crossed it 5 m away.
- **Palms:** first drawn as an inverted cone, which read as mushrooms from the road. The crown is now seven drooping fronds.
- **Pads:** at ×1.7 (salt) and ×1.5 (launch) the author rung reached zone 65–68, and the "drifts every bend" bot 105–118. At ×1.1 and ×1.0 the author rung reaches 61.
- **Bots** (12 seeds, up to zone 150):
  - **Author rung:** 61 (54–69), matching the coastal and mountain routes.
  - **"Drifts every bend":** still 105–108 here, against 44–51 on the other routes. The desert has few bends where a drift is unneeded, so the drain has little to bite on. It stays well below the skilled bots (150), so it is not the better policy. Recorded as the course's character.
- **Checked:**
  - stills of all five scenes;
  - `overlap.js` (seed 3, one lap): 0 places over the road;
  - closest approach of separate stretches over 20 seeds: at least 269 m;
  - a soak of 47.5 km with no errors, 4.0 ms a tick;
  - music levels for the five new styles: peak −6.5 to −2.1 dBFS.
- **Tools:** `shoot.js` and `course.js` take `COURSE`.
- **Not done:** a mirage shimmer on the salt flats (considered; left out).
- **Not checked:** the desert in play; camera smoothness on the desert (the shoot run timed out before it).

## b20-desert s1 (author)

- **Run:** one on the desert route, replayed without desync. It reached zone 61 (141.4 km); the author rung's p50 there is 61.
- **The author's point:** at some speeds the bass line of the music sometimes slips off the beat. Fixed in `b21-beat`.

## b21-beat

- **Cause (most likely):** the sequencer scheduled notes only 0.12 s ahead. A frame slower than that (at speed, scenery chunks are built often) let the audio clock pass the next step:
  - notes then started late;
  - after a stall over 0.2 s the step grid restarted at the current time, shifting the beat.
  - The bass has the longest notes and was heard off the beat most.
  - Not confirmed on the author's machine.
- **Fix:**
  - **Lookahead:** notes are scheduled 0.3 s ahead.
  - **Catch-up:** a scheduler that has fallen behind skips the missed steps on the same grid, instead of playing them late or restarting the grid.
  - **Equaliser:** the rail bars now pulse when each note sounds, not when it is scheduled. With the longer lookahead they would otherwise lead the music.
- **Measured** (headless Chromium, 6 s of music with random main-thread stalls of 180–330 ms on 8% of frames):

  | Build | Notes off the step grid | Notes started late |
  |---|---|---|
  | `b20-desert` | 25 of 57 | 4 |
  | `b21-beat` | 0 of 55 | 0 |

- **Rules:** unchanged.

## b22-laps (the land and places change with the laps)

- **The author's choice:** the courses are complete as they are. The variation added is the land changing lap by lap, and per-lap events at some places.
- **Relief** (`RELIEF_PER_LAP` 0.2, `RELIEF_MAX` 0.6):
  - Terrain above the road (walls, ridges, mountains) rises by 20% a lap, up to 1.6×. For example, the mesa walls go 120 → 144 → 168 → 192 m.
  - The dune swells grow by 25% a lap, up to the fourth lap.
  - Only heights change. The horizontal course shape is bit-identical to `b21-beat` (checked on desert seeds 1 and 3), and the rules read neither terrain nor height.
  - The author's runs from `b18-drain`, `b19-loud` and `b20-desert` all still replay without desync.
  - The steepest desert slope rises from 11% to 17%, the same as the other two courses (17.5–17.9%).
- **Lap events** (drawing and sound only):
  - **LAUNCH FIELD:** on lap 2 the first rocket lifts off when you come within 1.6 km of it: ignition flame and glow, then it climbs with a pale exhaust trail. From lap 3 its pad is empty, and the second rocket goes the same way. A distant low rumble plays at ignition (peak −9 dBFS at the master; the music peaks at −6 to −2).
  - **STAR PLATEAU:** from lap 2, an aurora of green to violet curtains over the plateau sky, fading in and out with the scene.
  - **NEON CITY** and **OASIS TOWN:** more lit windows each lap (×1.6 on lap 2, ×2.2 from lap 3).
- **Checked:**
  - stills of the launch, the aurora and the city on later laps;
  - the mesa wall on lap 1 against lap 3;
  - rocket height through the launch, on laps 1–3;
  - a smoke run on the desert with no errors.
- **Considered and left out:** events changing the road itself (a gap, a new obstacle). They would change the rules, and the variation was meant to be the journey's, not new pressure.
- **Scenery over the road** (`overlap.js`, about 130 km, so three laps or more on each course):
  - Coastal and desert routes: 0 places.
  - Mountain route: 8 places, all the harbour lighthouse's sweeping beam. It is a faint additive light that crosses the road wherever its sweep happens to point. It predates this build, and it is now marked `overRoad`, like the gallery roofs.
  - Trees: their clearance from every road now includes the cone's radius (it was the trunk alone). This was found while looking for the cause above; it did not explain the 8 places.

## b22-laps s1 (author)

- **Run:** one on the coastal route, replayed without desync. It reached zone 58 (129.8 km).
- **The author's proposal:** the dawn comes at zone 100 and the run ends there. Adopted in `b23-dawn`. It reverses the earlier decision that the dawn never breaks.

## b23-dawn

- **Rules** (sim):
  - On reaching zone 100 (`DAWN_ZONE`) the run ends complete (`st.dawn`, event `dawn`). Each point of energy left scores 2,000 (`DAWN_PER_E`).
  - A run that ends below zone 100 is unchanged: the `b22-laps` s1 run replays without desync on the `b23-dawn` sim.
- **Presentation:**
  - **Before the dawn:** from zone 70 a warm glow grows low on the horizon where the road is 3 km ahead, and follows the road slowly. Its strength rises with the square of the way to zone 100; the night palette warms and the stars thin with it.
  - **At the dawn:**
    - the notice DAWN shows the energy bonus;
    - a major chord in the key swells over 2 s and rings out over 9 s (peak −7 dBFS at the master), and the music fades over 9 s;
    - the moon fades as the sun rises ahead over 7 s;
    - the ship glides to a stop more slowly than after a failed run;
    - the result shows at 6.5 s, titled DAWN.
  - **Title screen:** "THE NIGHT IS LONG" and "DRIVE THROUGH ZONE 100 TO SEE THE DAWN". A best score set by a dawn run is marked DAWN.
- **Tried and changed:**
  - **The glow on the coast:** the coastal sunset palette is already red, so the glow is hard to tell from it there; it reads clearly on the night-blue mountain route.
  - **The sun:** a sun rising to 6° stayed behind the valley walls. It now rises to about 22°, follows the road during the glide, and the scene's moon fades out.
- **Bots** (12 seeds a course, cap 150):

  | Bot | Coastal | Mountain | Desert |
  |---|---|---|---|
  | skilled | 100 every time (1.34 M) | 100 every time | 100 every time |
  | novice | 100 every time (0.80 M) | 100 every time | 100 every time |
  | author rung | 54/61/69 | 53/62/68 | 54/61/69 |

  The strong bots now end their runs, and are separated by score (figures in brackets: p50 score, coastal route).
- **Difficulty:** unchanged. The author (best 61 under the current rules) does not reach the dawn yet. Whether zone 100 is the right distance rests on the author's play.
- **Checked:**
  - frames at zones 80, 90 and 99, and through the dawn, on the coastal and mountain routes;
  - a smoke run with no errors.
- **Not checked:** a recorded run that reaches the dawn, through the review kit and `replay.js`.

## b23-dawn s1 (author)

- **Run:** one on the mountain route, replayed without desync. It reached zone 64 (156.3 km): the author's best under the current rules, inside the author rung's range (53–68).
- **The author's points:**
  - The two lines of description on the title screen are not needed. Removed in the next build.
  - Asked: a line asking to select a course, above the course name? A message to tap the airbrake and steer into a drift before the course's first deep corner? Answered in the chat; not yet decided.

## b24-hint

- **Title screen:**
  - The two lines of description are removed (the author's point).
  - A dim SELECT COURSE label sits above the course name.
  - The course block (label, name, places, best) moves below the ship, which it used to overlap, and PRESS SPACE moves above it. The review status line moves down to 0.9 of the height.
  - "TAP THE AIRBRAKE INTO A TURN TO DRIFT" is removed from the title; the drift hint replaces it.
- **Drift hint:**
  - Before each deep corner, "TAP AIRBRAKE + STEER → DRIFT" shows in the middle of the screen: it fades in from 3.5 s before the corner's entry and pulses softly.
  - It hides when a drift starts, and comes back at the next deep corner.
  - After the player's first clean drift it never shows again (`dawnline:drifted` in localStorage).
  - Drawing only: the rules are unchanged.
- **Checked:**
  - the hint is shown at 2.1 s before the coastal route's first deep corner at zone 3 (seed 3), with no overlap with the scene name;
  - title frames;
  - no errors.
- **Hiding** (bot run from zone 3, seed 3): the hint showed before the first deep corner, hid as the drift started, the flag was set by the clean drift, and it showed on no frame in the next 90 s.

## b25-ui (sounds and text off the theme)

- **The author's request:** find what is left off the current theme, such as the course-select sound, and fix it.
- **Course select:**
  - **Before:** it played the zone-advance sound, in the key of whichever scene the last run ended in.
  - **Now:** a soft sine note with a fifth, into the echo, in the key and on the first chord of the selected course's opening scene. Each course sounds its own opening.
- **Countdown:**
  - **Before:** silent.
  - **Now:** a short triangle note on 3, 2 and 1, and on GO the same note an octave up over a falling low sine, in the course's opening key.
  - Measured on the coastal route: 440 Hz three times, then 880 Hz and 110 Hz.
- **Class names:**
  - **Before:** the names (DRIFT … BEYOND) still showed under each ZONE notice and on the result line. They are spacey and off the journey's theme, and "ZONE 3 · DRIFT" read as an order to drift.
  - **Now:** the notice is the zone number alone, and the result line shows distance and place.
  - The class colours and their wave stay.
- **Audited and kept:** every other sound (hit, pad, drift, clean drift, perfect, class, scene, scrape, dead, dawn) is already built on the music's current chord and key. There is no title music, by choice: the music starts with the countdown.
- **Rules:** unchanged.

## b26-logo (title logo)

- **Five proposals**, all drawn in code from the same angular stroke letters:
  1. HORIZON: thin, wide-tracked letters over a horizon line with a dawn glow at its middle.
  2. ROAD: the A of DAWN is a road running to a vanishing point, with a light at its apex.
  3. STACKED: DAWN over LINE, with a lit line between them.
  4. SLANT: forward-leaning letters over a long blue-to-dawn speed line.
  5. NEON: rail-blue tubes, with a warm dot over the I.
- **The author chose 1 (HORIZON).**
- **Implementation:**
  - `drawLogo` on the title screen replaces the 64 px monospace title. The letters are polylines (`LOGO_GLYPHS`), 46 px high and tracked at 0.53 of the height, so the logo looks the same on every system: the old title used whichever monospace font the system had.
  - The horizon line is 760 px wide and fades to clear at both ends; its middle is dawn-orange.
  - The glow is a flattened half-ellipse just above the line, clear of the letters. In the proposal sketch it was a rectangle with hard edges.
  - At 56 px high the logo touched the dimmed CLEAN label behind it, so it was set to 46 px.
- **Kept:** the letters are original shapes made for this game, not taken from any existing logo or font. There is no licence to record.

## b26-logo s1 (author)

- **Run:** one on the desert route, replayed without desync. It reached zone 57 (125.5 km): four passes through the LAUNCH FIELD.
- **The author's point:** at LAUNCH FIELD the bass sometimes seems to slip by a bar or half a bar.

## b27-bass

- **Cause (most likely):**
  - LAUNCH FIELD's bass pattern (`.xo..xo..xo..xo.`, shared with GREAT BAY BRIDGE) never lands on a beat: every note is a sixteenth after the kick.
  - Below class 1 there are no hats to mark the off-beats. With nothing else marking the beat, the ear takes the bass as the downbeat, and the music sounds shifted.
  - It comes and goes with the class and the other voices, so it is heard "sometimes".
  - The scheduler is not the cause: notes stay on the grid since `b21-beat`.
  - The ignition rumble on laps 2 and 3 is a second candidate. It is unpitched low noise for about 5 s, not tied to the beat.
- **Fix:**
  - LAUNCH FIELD: the bass is an octave pump on the eighths, `x.o.x.o.x.o.x.o.`.
  - GREAT BAY BRIDGE: the bass is `x.o..xo.x.o..xo.`, keeping its rolling syncopation, with notes on the bar's first and third beats.
  - Every scene's bass now lands on the downbeat.
- **Not changed:** the rumble. If the slip is still heard on laps 2 and 3 only, the rumble is next.

## b28-recover (the airbrake steadies the ship after a hit)

- **The author's question:** does holding the airbrake help when a bounce off one wall is heading for the other?
  - **Measured on `b27-bass`:** only a little. The brake slows the ship by 10% and adds grip, but the grip makes the travel follow a nose that still points at the other wall. At zone 50–60 it only delayed the second hit by 0.15–0.3 s; counter-steering avoided it.
- **The author's choice:** a recovery that works only right after a hit, so that holding the brake does not follow every bend on its own.
- **Rule** (sim):
  - Within `RECOVER_T` (0.6 s) of a steep hit, the airbrake turns the nose back along the road at `RECOVER_RATE` (10 /s). It aims slightly toward the middle (`RECOVER_AIM`, 0.08 rad at the wall), and the turn rate goes back to the road's own.
  - In that window the airbrake does not slow the ship, so there is no drain.
  - A press that begins in that window never counts as a drift tap.
  - An event `recover` fires once per hit, with a sound: two rising chord tones over a soft breath.
- **Tried and not adopted:**
  1. **Nose straight along the road, brake slowing as usual.** The bot fitted to the author, given the recovery, hit less but reached lower zones (58 against 66, 24 seeds). Two causes:
     - the ship ended straightened beside the wall it had hit, so its line to the next pads and corners was worse;
     - every recovery paid the brake's slowdown.
  2. **A bot that braked after every hit, or flickered the brake.** Releasing a short press while steering counts as a drift tap, so the bot was thrown into spurious drifts. A person would be too, which led to the drift-tap rule above.
- **Bots** (24 seeds; the author rung shown as p10/50/90):

  | Bot | Coastal | Mountain | Desert |
  |---|---|---|---|
  | author rung | 50/63/76 | 60/71/78 | 56/67/77 |
  | author rung + recovery | 48/67/75 | 56/67/77 | 60/69/77 |
  | skilled and novice | dawn every time | dawn every time | dawn every time |

  - Before `b28-recover`, the author rung reached p50 61–62 (12 seeds).
  - Part of the gain needs no deliberate use: any brake press right after a hit, such as a drift tap, now steadies the ship.
  - The recovering rung is within noise of the plain one. Its first energy budget on 12 seeds (coastal) was: hits 2.4 → 2.1 a minute, repeat hits within 1.5 s 79 → 54, median zone 62 → 64.5.
- **The author's runs on their own builds** (`b18-drain` to `b26-logo`):
  - a bounce reached the other wall within 1.5 s 0–7 times a run;
  - the airbrake was pressed within 0.6 s of a hit 0–5 times a run.
  - Those runs no longer replay on this sim (five of six desync at the first such press). Replay them on their own snapshots.
- **Difficulty:** the author rung rises by about 5 zones. The author's best is 64; the dawn at 100 stays far.
- **Not checked:** the recovery in play, and whether it is noticed.

## b29-norecover (the recovery removed)

- **The author's point:** played on `b28-recover`, the recovery was not felt to do much. No run file was given.
- **Decision (author):** remove it. The rules are back to `b27-bass`: the sim is byte-identical to the committed one, and every earlier author run replays on it again.
- **Removed:**
  - the `recover` sound;
  - the bot option and the rung `author + recovery (b28)`;
  - the README lines.
- **Why it was weak:**
  - **Rare:** a bounce reaches the other wall about once in five hits, 0–7 times a run.
  - **Small:** each save is worth about one wall hit.
  - **Not separable in the bots:** the bot that recovered on purpose was within noise of the one that did not.
  - **A side effect a player could trip on:** for 0.6 s after a hit, a tap did not start a drift.
- **Not tried:** a stronger version that cancels the bounce or refunds energy. It would make a wall hit cheap to undo, and lighten the cost of a hit, which is the run's main pressure.

## b30-steady (the airbrake steadies the handling; trial)

- **The author's question:** does holding the airbrake help when the ship swings side to side in mid-road?
  - **Measured on `b29-norecover`:** no. The swing comes from the nose's turning inertia, which the airbrake did not touch. The extra grip made the travel follow the swinging nose faster, so it cancelled the 10% slowdown. A delayed (0.3 s) driver swung as wide or wider, and paid about 9 energy in 4 s.
- **Trial (author's choice to try it):**
  - Outside a drift, the airbrake makes the nose answer the steering `BRAKE_RESP` (4) times faster, so it stops turning when the steering stops.
  - It does not turn any harder: the yaw limit is unchanged, so holding it cannot take a corner by itself.
- **Swing test** (perturbed nose of 0.05–0.09 rad on a straight; 0.3 s delayed driver, keyboard; steering gains chosen best per case from a 24-point grid):
  - **zone 30:** mean offset 4.3 → 2.9, worst swing 5.7 → 3.9 m, costing 7 energy over 4 s;
  - **zone 50:** worst 8.8 → 6.0 m, costing 4;
  - **zone 70:** the wall is reached either way, and the brake costs twice the energy.
  - With the driver's gains left as tuned for the normal handling, the brake made the swing worse: the quicker nose over-corrects until the player adapts.
  - ×3 and ×6 were also tried: ×6 was no better at zone 50.
- **Run-level side effects** (12 seeds; these bots never hold the brake to steady):
  - **author rung:** 60 coastal, 62 desert (61 before);
  - **brake-instead-of-drift bot:** 43 and 34, about as before, so holding the brake does not become a strategy;
  - **novice:** more hits (3.4 against 1.0 on the coastal route, 6.5 against 2.5 on the desert route), still the dawn every time.
- **Replays:** the drift tap uses the brake, so every earlier run desyncs on this sim. Replay them on their own snapshots.
- **Open:** whether it is felt, and whether the quicker nose under the brake feels twitchy. If it is not kept, the rules return to `b29-norecover`.

## b30-steady s1 (author) and b31-plain

- **Run:** one on the coastal route, replayed without desync. It reached zone 48.
  - Outside drifts the airbrake was held 19 s in 7.8 min, in 46 presses, 17 of them longer than 0.3 s.
- **The author's point:** the steadier handling under the airbrake was hardly felt either.
- **Decision (author):** revert. `b31-plain` has the rules of `b29-norecover`, byte-identical to the committed sim, and every earlier author run replays on it again.
- **What the two trials showed** (`b28-recover` and `b30-steady`): giving the airbrake a steadying role does not change the feel enough to notice, even when it is used.
- **If the side-to-side swing becomes a real complaint:** look at the ship's handling itself, for example less nose inertia at high speed. Not the airbrake. Not tried.

## b32-offbeat

- **Decision (author):** the off-beat bass may come back. LAUNCH FIELD and GREAT BAY BRIDGE are back to `.xo..xo..xo..xo.`, as before `b27-bass`.
- **Rules:** unchanged.

## b33-zone

- **The author's request:** a debug URL parameter to set the start zone, to be removed at release.
- `zone=` already existed: a run started from the title begins at that zone and its speed.
- **Changed:** a run started with `zone=` no longer saves the best score, so debug runs leave the records clean.
- **Recorded:** HANDOFF now has a "Before release" list of the debug parameters to remove.

## b34-zonestart

- **The author's point:** started with `zone=`, the deep corners could not be held even in a drift.
- **Cause:**
  - The road is built for the speed expected at each distance: the curve floor uses the zone a run normally has there.
  - `zone=` started the run at that zone but at the course start, so the early bends, built for zone 0–5, were taken at, say, zone-60 speed.
  - **Measured** (skilled bot at zone 60, 90 s, 6 seeds a course): from the course start 5.5–6.8 hits a run; from 144 km, where zone 60 is normally reached, none.
- **Fix:**
  - A `zone=` run starts at the distance where a run normally reaches that zone (`zoneStartS`, the inverse of the sim's `expectedZone`); for zone 60, 144 km.
  - The title's attract glide starts there too, so the lap (sky, road tightness, music harmony) is the one a run would have there.
  - **Checked in the browser:** `?zone=60&course=2&bot=0.18` drove 70 s from 144 km with no hit.
- **Tools that pass `zone=`** (`soak.js`; scratch scripts) now start further along the course. This is harmless for them.

## b34-zonestart s1 (author, from zone 70)

- **Run:** one from `?zone=70` on the coastal route, replayed without desync. It lasted about 40 s, to zone 74.
- **Hits:** 10 (14.8 a minute). The bot fitted to the author takes 6.6 a minute from zone 70.
  - 8 of them on ordinary bends (steerable ones), 1 on a deep corner, 1 on a straight.
  - All grazing to moderate: 6–13 energy each.
  - Both walls: 3 inside, 7 outside.
- **Steering before each hit** (last 1.5 s): full steer into the bend 3–50% of the time, steering against it 0–30%. These are small corrections chasing the road, not a late turn-in.
- **Why zone 70 is hard:**
  - **Bends at the limit:** ordinary bends there ask 85% of the steer-only turn rate.
  - **Little margin:** 1° of nose error moves the ship sideways at 8.4 m/s, so 2° reaches the wall from mid-road in 0.63 s (1.69 s at zone 20). A 0.2–0.3 s reaction leaves almost nothing.
- **Relief candidates** (sim switches, all 0 and the rules unchanged; each rises from zone 50 to full at zone 100):
  - `FLOOR_K` (A): the ordinary bends' floor wider by that fraction.
  - `SLIDE_K` (B): this much added to the angle below which a contact slides instead of bouncing.
  - `ALIGN_K` (C): the nose's return to the road stronger by that factor.
  - Off, the rules are unchanged: the course geometry hash is unchanged, and the `b26-logo` and `b34-zonestart` runs replay.
- **Measured** (author rung from zone 70, 3 courses × 8 seeds):

  | Variant | Zones survived p10/50/90 | Dawn | Hits a minute |
  |---|---|---|---|
  | base | 6/9/14 | 0/24 | 6.6 |
  | A, `FLOOR_K` 0.4 | 13/22/30 | 3/24 | 5.5 |
  | B, `SLIDE_K` 0.06 | 8/12/21 | 0/24 | 2.9 |
  | C, `ALIGN_K` 0.5 | 8/12/22 | 0/24 | 4.5 |
  | C, `ALIGN_K` 1 | 10/14/29 | 2/24 | 3.2 |
  | C, `ALIGN_K` 2 | 13/27/30 | 11/24 | 1.2 |
  | A+B, 0.4 / 0.06 | 29/30/30 | 20/24 | 1.3 |

- **Not decided:** the author chooses. Not measured: each option's effect on a whole run from zone 0, and on the other bots.
- **Second round:**
  - **Speed switch:** `DV_HI`, the speed rise per zone above 50 (null keeps `DV`, and the rules are unchanged). `zoneDist`, the inverse of `expectedZone`, is exported, and `?zone=` uses it.
  - **From zone 70** (author rung, 24 runs):

    | Variant | Zones survived p50 | Dawn |
    |---|---|---|
    | A+B+C weak (0.4 / 0.06 / 1) | 30 | 24/24 (0.3 hits a minute) |
    | `DV_HI` 4 (660 → 560 m/s at zone 100) | 12 | 0/24 |
    | `DV_HI` 3 (510 m/s) | 12 | 0/24 |
    | C weak + `DV_HI` 4 | 21 | 3/24 |

  - **A slower speed barely helps:** the bends are built for the speed expected at each point, so a lower speed brings tighter bends and the same demand.
  - **Whole runs from zone 0** (author rung, 12 seeds; p10/50/90):

    | Variant | Coastal | Mountain | Desert |
    |---|---|---|---|
    | base | 54/61/69 | 53/62/68 | 54/61/69 |
    | C weak | 48/68/94 | 51/64/78 | 52/63/71 |
    | A (0.4) | 53/67/83 | 56/76/100 | 54/72/81 |
    | A+B+C weak | 48/100/100 | 54/100/100 | 57/100/100 |

## b35-wider (A: wider ordinary bends at high zones)

- **Decision (author):** try A alone.
- **Rule:**
  - `FLOOR_K` 0.4: the floor of the ordinary bends' radius widens linearly from the zone-50 stretch to 40% wider at zone 100. The floor uses the zone expected at each point plus `FLOOR_DZ`, so it starts from about zone 45 of a normal run, about 100 km.
  - Deep corners are unchanged.
  - The other switches (`ALIGN_K`, `SLIDE_K`, `DV_HI`) stay off.
- **Geometry fixes found on the way:**
  - With wider bends, two seeds had the road cross an earlier stretch beyond 145 km: coastal seed 1, highland over the bay bridge, 128 m above; mountain seed 7, fjord and dam, 82 m above.
  - The scene before a straight scene (a bridge) could leave the road pointing at an earlier stretch.
  - **Fix:** where A applies, every scene checks `EXIT_CLEAR` samples of straight road past its end, as the desert scenes do.
  - **Fallback:** if a crossing remains with no deep corner left to drop, the scene's bends are halved and laid out again (up to three times). It is only reached where the road would otherwise cross itself.
  - **Checked:** 15 seeds (5 a course) out to 260 km keep separate stretches at least 293 m apart.
  - **With A off:** the geometry hash is unchanged (-1017445769).
- **Bots** (12 seeds; p10/50/90):

  | Bot | Coastal | Mountain | Desert |
  |---|---|---|---|
  | author rung | 53/67/83 | 56/77/100 | 54/72/81 |
  | skilled and novice | dawn every time | dawn every time | dawn every time |
  | brake-instead-of-drift | 42 | 50 | 33 |
  | drifts every bend | 51 | 44 | 78 |

  - The author rung reached 61–62 before. The two other bots stay well below skilled, so neither policy becomes the better one.
- **Replays:** a run changes once it reaches the widened stretch (about zone 45 on). Earlier author runs desync from there; replay them on their own snapshots.

## b35-wider s1 (author, from zone 70)

- **Runs:** two from `?zone=70` on the coastal route, replayed without desync, to zones 75 and 76.
  - **Hits:** 10.5 and 11.6 a minute, against 14.8 on `b34-zonestart`.
  - **Weave:** 30–31 mrad, against 32. The side-to-side correction was barely changed.
  - **Drifts:** 4 of the 5 were on ordinary bends; only one deep corner came in the two runs.
- **The author's point:** A made drifting unnecessary. It eases the bends that invited a drift at speed, and leaves the nose-error problem itself.
- **Decision (author):** A off, C weak on.

## b36-align (C: the nose returns to the road faster at speed)

- **Rule:**
  - `ALIGN_K` 1: the nose's return to the road (`ALIGN`, 1.5 /s) strengthens linearly from zone 50 to twice as strong at zone 100 (×1.4 at zone 70).
  - `FLOOR_K` is 0, so the bends and the b35 exit checks are off, and the course geometry is back to the earlier one (hash -1017445769).
- **Bots** (12 seeds; p10/50/90):

  | Bot | Coastal | Mountain | Desert |
  |---|---|---|---|
  | author rung | 48/68/94 | 51/64/78 | 52/63/71 |
  | skilled and novice | dawn every time | dawn every time | dawn every time |
  | brake-instead-of-drift | 42 | 50 | 33 |

  - **Drifting is still needed:** the brake-instead-of-drift bot is unchanged.
  - **Drift every bend, desert:** this bot now reaches the dawn (95/100/100). It scores below the skilled bot there (1.24 M against 1.40 M), so it is not the better policy. On the other routes it reaches 44–51.
- **Replays:** runs desync once their speed passes zone 50, where C starts to act. The `b35-wider` runs, which started at zone 70, desync at once. Replay them on their own snapshots.

## b36-align s1 (author, from zone 70)

- **Runs:** three from `?zone=70` on the coastal route, replayed without desync, to zones 75, 80 and 76.
  - **Hits:** 6.6–9.1 a minute, against 10.5–11.6 on `b35-wider` and 14.8 on `b34-zonestart`.
  - **Weave:** 29–31 mrad.
  - **Energy lost:** walls 231, sliding 114, scraping 138.
- **The author's point:** basically good.
- **The author's proposal:** energy gain that grows with the zone's speed.
- **Trial switch:** `REGEN_K` (0, so the rules are unchanged; the `b36-align` runs still replay). The gain at or above full speed is multiplied by 1 + `REGEN_K`, rising from zone 50 to full at zone 100.
- **From zone 70** (author rung, 24 runs):

  | Variant | Zones survived p10/50/90 | Dawn |
  |---|---|---|
  | `REGEN_K` 0 (current) | 10/14/29 | 2/24 |
  | `REGEN_K` 0.5 | 10/26/30 | 11/24 |
  | `REGEN_K` 1 | 16/30/30 | 13/24 |
  | `REGEN_K` 2 | 20/30/30 | 20/24 |

- **Whole runs** (author rung, 12 seeds; p10/50/90):

  | Variant | Coastal | Mountain | Desert |
  |---|---|---|---|
  | `REGEN_K` 0.5 | 48/84/100 | 51/68/83 | 52/63/74 |
  | `REGEN_K` 1 | 48/90/100 | 51/77/96 | 52/66/100 |

  - p10 does not move: runs that end before zone 55 end where they did.
  - The brake-instead-of-drift bot is unchanged (33–50).
  - The drift-every-bend bot reaches the dawn on every desert run, and 44–78 elsewhere.
- **Not decided:** the author chooses.

## b37-regen

- **Decision (author):** `REGEN_K` 0.5. The energy gain at or above full speed rises from zone 50 to 1.5× at zone 100.
- **Measured** (see the `b36-align` s1 entry):
  - author rung p50 84 / 68 / 63, p90 100 / 83 / 74 (coastal, mountain, desert);
  - from zone 70, 11/24 reach the dawn.
  - The skilled and novice bots still reach the dawn every time.
- **Replays:** runs desync once they gain energy above zone 50. Replay them on their own snapshots.

## b37-regen s1 (author, from zone 70)

- **Runs:** two from `?zone=70` on the coastal route, replayed without desync. Neither reached the dawn: they ended at zone 74 (4 zones survived) and zone 84 (14).
  - The author rung from zone 70 survives 10/26/30 zones (p10/50/90), so these runs sit at and below its p10.
- **Hits:** 8.0 and 6.5 a minute.
- **Energy lost:** walls 186, sliding 86, scraping 117. Of all energy lost, 104 was lost while drifting.
- **Drifts:** 13 of the 15 were on ordinary bends, where a drift is not needed and drains energy. Only 2 deep corners came, both drifted.

## Start keys

- **Change:** every airbrake key (Space, Z, X, Q, E, S, ↓, Shift) now starts a run from the title and the result screen, as do Space and Enter before. The keys are listed once, in `BRAKE_KEYS`.
- **Why:** a player braking with Z found that Z did nothing on the title.
- **Unchanged:** the fresh-press guard and the result screen's wait. The rules are untouched (`game.js` only).
- **Checked:** in a browser, Z, ↓, Shift and Space start the countdown from the title, and A does not.

## b38-pause

- **Change:** a player pause.
  - **To pause:** Esc or P during a run or its countdown. Leaving the window (blur, or the tab hidden) pauses too.
  - **While paused:** the view stays, dimmed, under PAUSED and one line of keys. The audio clock is suspended, so music and loops resume where they stopped.
  - **To resume:** Space or any airbrake key, Esc, P or Enter (a tap on touch). Play restarts after a one-second countdown (1, GO), so it does not restart in the middle of a fast bend.
  - **To leave:** Q goes to the course select. The run is recorded as aborted, and its score can still set the best (not from `?zone=`).
- **Why:** a run to the dawn takes about 17 minutes. Before this, switching tabs left the ship running into walls.
- **Rules:** unchanged. The sim takes no steps while paused, and the `b37-regen` runs replay.
- **Checked:** in a browser.
  - Esc and P pause, and the distance stays frozen.
  - An airbrake key resumes through the countdown.
  - Q returns to the title, with the run recorded.
  - Blur pauses.
  - No errors.
- **Not tested:** touch, and the window losing focus in a real browser (only a synthetic blur event).

## b39-full

- **Change:** F toggles fullscreen on the title screen, the result screen and the pause. It does nothing while driving, where a sudden switch would hurt.
- **Title screen:** a second, dimmer line under the controls, `ESC  PAUSE      F  FULLSCREEN`.
- **Pause screen:** its key line adds `F  FULLSCREEN`.
- **Esc:** it also leaves fullscreen, as browsers require. P pauses without leaving it.
- **Touch:** not added. Mobile browsers differ in how they handle fullscreen.
- **Rules:** unchanged.
- **Checked:** in a headless browser.
  - F enters fullscreen on the title, and pressed again leaves it.
  - F during a run does nothing.
  - F while paused switches and the pause holds.
  - No errors.

## b40-pad

- **Change:** gamepad support, standard mapping.
- **Steering:**
  - The left stick steers in proportion: a 15% dead zone, then a 1.5 power curve, softer near the centre for small corrections at speed. Its value goes in 1/64 steps to keep recorded runs small.
  - The d-pad steers like the arrow keys, with the same smoothing.
  - With the keys at the same time, the larger steering input is used.
- **Airbrake:** any face button, shoulder or trigger (a trigger past 40%).
- **START:** starts a run, pauses, and resumes.
- **SELECT:** from a pause or a result, goes to the course select.
- **Title:** the d-pad, or a push of the stick, picks the course.
- **How:** button actions go through the same `keyAction` as keys, on the press only, so a held button does not restart a run. A recorded run notes `pad: true` when the pad was used.
- **Rules:** unchanged (the sim takes a continuous steer already). The bots and the author rung are keyboard-based; how hard the game is on a pad has not been measured.
- **Checked:** in a headless browser, with a mocked gamepad.
  - The d-pad and the stick change course, and A starts a run.
  - Stick 0.1 / 0.3 / 0.6 / 1 / −1 gives steer 0 / 0.08 / 0.39 / 1 / −1.
  - R2 brakes.
  - START pauses, then resumes through the countdown.
  - SELECT from the pause returns to the title, and the run is recorded with `pad: true`.
  - No errors.
- **Not tested:** a real pad, and non-standard mappings.

## b41-mobile (controls and screen; performance left for a phone session)

- **Touch controls (replacing left/right halves and second-finger brake):**
  - Left 60% of the frame: the first finger is the steering finger. Steer is its sideways movement from where it came down, through the pad's curve (dead zone 8%, power 1.5, 1/64 steps), full at 10% of the frame's width. Past that the anchor follows the finger, so turning back answers at once.
  - Right 40%: any finger there is the airbrake, so the right thumb taps drifts while the left thumb steers.
  - A pause button sits top right.
  - The controls are drawn as outlines: the brake circle fills while held, and the steering anchor and the current steer are shown.
- **Pause and result screens:** a tap resumes or races again, and a COURSES band goes to the course select. With `?review=1`, a tap on the review line downloads the runs (a phone has no P key).
- **Screen:**
  - On a touch screen (`pointer: coarse`, or `?touch=1`) the HUD canvas is 720×405 instead of 960×540, so text and actors are a third larger.
  - The title logo is smaller there, the places line shrinks to fit, and the km line and CLEAN are not drawn on the title.
  - Held upright, the page shows TURN YOUR PHONE SIDEWAYS and a run pauses.
- **Rules:** unchanged.
- **Checked:** in a headless browser emulating a phone in landscape (844×390, touch).
  - A tap starts a run.
  - Slides of 0.02 / 0.05 / 0.1 / 0.15 of the width give steer 0.05 / 0.31 / 1 / 1, and moving back answers at once.
  - A second finger on the right brakes.
  - The pause button pauses, and a tap resumes through the countdown.
  - COURSES from the pause and from a result goes to the title.
  - The review line downloads.
  - Upright shows the message.
  - No errors. The desktop pause test still passes.
- **Not measured:** performance on a phone, which is the next step after a phone session; feel on a real touch screen; difficulty with touch steering.

## Trailer and GIF

- **`screenshot.gif`:** 400×225, 12 fps, 9 s, 3.3 MB, for the repository's game list. It shows Neon City, the aurora over Star Plateau, a rocket on Launch Field, and a drift at zone 71.
- **Trailer** (60 s, kept out of git in `tmp/dawn-line/trailer/`, with its scripts in `tools/`):
  - **Format:** 1280×720, 30 fps, H.264 and AAC, `+faststart`, 53 MB, −15 LUFS. It is made for posting on X.
  - **Footage:** 13 clips of the skilled bot, frame-stepped. They run in rising zone order across all three routes, then a drift, the dawn at zone 100, and an end card with the logo only, over the last dawn frame darkened (the author's choice).
  - **Opening:** the game's own logo over the first clip.
  - **Sound:** the game's sound effects, rendered offline on the same clock, over a music bed from the game's own music engine. The bed's tempo rises with the zone, and it fades after the dawn.
- **Rules and game code:** unchanged.

## Release cleanup

- **`game.js`:**
  - **Removed:** the debug URL parameters (`seed=`, `zone=`, `bot=`, `autostart=1`, `touch=1`, `lindepth`) and the review kit (recording, downloads, the REVIEW line, `BUILD`).
  - **Kept:** `course=`.
  - **New:** a test hook, `__dawn.debug({ seed, course, bot, zone, start })`, so that the tools still set a seed, an autopilot and a start zone. The tools were changed to use it.
- **`sim.js`:** removed the relief switches that stayed off (`FLOOR_K`, `SLIDE_K`, `DV_HI`) and the b35 exit check for wider bends.
  - **Softening fallback kept:** removing it changed the course on three bot seeds (coastal 4 and 10, mountain 1, not the game's seed 3). There it keeps the road from crossing itself, and the balance figures depend on it. With it kept, the geometry is identical to before.
- **Rules identical to the last commit:**
  - geometry on 72 tracks (3 courses × 24 seeds) to 300 km;
  - state hashes of bot runs from zone 0 (3 courses) and from zone 65 (2 courses);
  - the `b37-regen` replays.
- **Checked in a browser:** `shoot.js`, the pause test, and the mobile touch test, with no errors.
- **Not checked:** the other Playwright tools (`framing.js` timed out in the sandbox before printing, `soak.js`), and a full play-through after the cleanup.

## Touch course select

- **Finding (author):** on a phone, the ◀ ▶ beside the course name sit at about 30% and 70% of the width, inside the middle half, where a tap started the run. Only the outer quarters changed course, and nothing on screen said so.
- **Change:**
  - A tap in the course band (from SELECT COURSE to the best score) changes course: the left half goes back and the right half goes on. The band never starts a run.
  - The outer quarters still change course, and a tap anywhere else starts.
- **Rules:** unchanged.
- **Checked:** in a headless phone emulation.
  - ▶ and ◀ change course and do not start.
  - A tap on the places line left of centre goes back.
  - The right edge above the band goes on.
  - TAP TO START starts.

## sky-route (a fourth course)

- **Finding (author):** the coastal route's scenery changes beautifully (the neon city seen beyond the bridge, then the falls); the other two are weaker in this. Frames of all three courses agreed: on the mountain route valley walls hide what comes next, and the desert route is flat and its landmarks small.
- **The author's choice:** of four proposals, a new course that climbs through the clouds to an orbital elevator and comes down to a city of waterfalls.
- **Scenes, sweeps and cloud drawing:** see `DESIGN.md`. Each scene has its own palette, key and music style.
- **Changed after looking at frames:**
  - the towers in the bends were off-screen, so they now fill most of the bend's inside;
  - ground lines and building feet showed through the cloud sea;
  - houses floated over the terraces;
  - signs were plain coloured boxes and now carry made-up characters.
- **Changed after bot runs:**
  - the first layout had half the deep corners of the other courses, and a skilled bot without the airbrake reached the dawn. Every scene now has at least one (rain 2, garden 3, cascade 2, the others 1);
  - on later laps the elevator's turn did not fit its scene and the elevator was missing. The scene now grows; none is missing over 24 seeds to 330 km.
- **Bots** (12 seeds, to the dawn at zone 100):
  - skilled, expert and novice reach the dawn every time;
  - author rung zone p50 92 (p10 66, p90 100), a little easier than the coastal route's 84;
  - no airbrake 66, never drifts 43, drifts every bend 47.
- **Start-up fix (all courses):** under load the first frame's time could lie before the page's own clock, and the negative step threw and stopped the frame loop. The step is now at least 0.
- **Checked:**
  - the other three courses' geometry is identical (8 seeds, 200 km each), and frames of four of their scenes match the build before to within 0.2% of pixels;
  - closest approach of separate stretches over 20 seeds: at least 251 m; steepest slope 12.3%;
  - `overlap.js` (`COURSE=3`, seed 3, the first 42 km): 0 places over the road;
  - a soak of 56 km with no errors;
  - music levels of the six styles: peak -6.7 to -2.7 dBFS;
  - camera smoothness in the climb and at the elevator, in line with the canyon apart from the known kick of a speed pad.
- **Not checked:** play by a person, the sound by ear, frame rate on a real GPU or a phone.

## sky-clouds (the layer no longer cuts the road)

- **Finding (author):** on the sky route, where the road is at about the clouds' height, cloud polygons lay over it.
- **Cause:** the layer is five flat sheets; at the road's own height each one cut across it.
- **Change (drawing only):**
  - within about 40 m of the layer's height the sheets fade out, and haze takes over on the ground, the sky dome and the far mountains;
  - farther off, the road, its walls and the pads melt into the cloud's colour as their height nears the layer's;
  - in full haze, far buildings and ground now take the same colour as the rest (they stood out pale).

## sky-houses (a manner of building per scene)

- **Finding (author):** the same buildings came back in most scenes of the sky route.
- **Change (drawing only):** the one box with one window pattern is replaced by two shapes and a window pattern per scene (see `DESIGN.md`). There are fewer towers over the cloud gardens and beside the halo bridge, where the islands and the bridge should lead.
- **After looking at frames:** the rainy town's walls and roofs were raised out of the dark and given shopfronts; the bridge's needles were made slimmer.

## sky-order (music bars over the clouds)

- **Finding (author):** above the clouds, the bars on the rails that move with the music were drawn in the wrong order.
- **Cause:** they were drawn before the clouds, which painted over them. The drift trail, the sparks, the pad's ring and the floating islands' falls had the same fault, and so did the bars on the coastal route's CLOUD HIGHLAND.
- **Change (drawing only):** the first four are in one group (`roadFx`) drawn after the clouds on every course; groups inside a scene now take the scene's order.

## deep-probe (prototype, not on the title screen)

Two scenes of a proposed fifth course, DEEP ROUTE, built to judge two questions before the rest: does enclosed space feel oppressive, and does the view work at the moment of bursting out? Open with `?course=4`; the two scenes repeat.

- **CRYSTAL HOLLOW:** a cliff, a short lit tunnel, then a cave with a ceiling 84–180 m up, a lake and glowing crystals; three deep corners linked left and right.
- **CRATER ASCENT:** a lake of lava, a helix of whole turns up the inside of the shaft, over the rim toward the moon, then down the flank.
- **Rules:** stretches of road may cross in plan when more than 60 m apart in height (deep route only). The geometry of the four released courses is identical to the build before.
- **Fixed on the way:** the volcano's flank reached over the road and into the next tunnel (4 m above the road at the lowest); it now stays below every later stretch of road.
- **Open:** at zone 100 the dawn is not visible under the ground, only after the crater; some gaps in the lava chamber's wall show as flat red; difficulty is uncalibrated and nobody has played it.

## deep-route (a fifth course)

- **Author, on `deep-probe`:** go on with the rest; the lava falls seem to flow out of nothing.
- **Lava falls:** they hung in the air inside the shaft's wall. Now they come from a cleft under jutting rock, run down the face itself and drop off its lower edge into the lake. The same is used on the magma cavern's pillars.
- **Four new scenes:** BLACK SHORE (basalt columns, lava streams under the road into the sea), TIDE GATE (down through the sea's surface in a glass tube, along a reef with kelp), ABYSS CITY (domes on the sea bed, half a turn around the greatest), MAGMA CAVERN (a black shore beside a lake of lava, pillars to the roof). CRYSTAL HOLLOW is now entered from under the sea. The course is on the title screen.
- **Foreshadow:** the volcano's 3.6 km plume is seen from the black shore; it is the course's own crater, not a backdrop. The road is laid as far as the crater for this.
- **Dawn below ground:** cracks in the cave roofs let faint moonlight through, and the morning light at zone 100. The sea's surface overhead takes the dawn's colour too.
- **Fixed on the way:** the volcano's flank lay over later roads; the legs of the road out of the crater stood inside it; the sea's surface was missing overhead beyond about 20 km (seen on the second lap).
- **Checks:** the four older courses' geometry is identical; nothing lies over the road on the first lap (seed 3); least distance between stretches at the same level 261 m, steepest slope 15% (8 seeds, 150 km). Author rung zone p50 74 (12 seeds, runs stopped at zone 100).
- **Not checked:** play by a person, the sound by ear, frame rate on a real GPU or a phone.

## deep-smoke

- **Author:** the near smoke is plainly made of four balls. **Now:** steam and the volcano's plume are one sheet each (`smokeAt`) that turns to the camera, with layered noise climbing it.
- **Author:** dark polygons lay over the road before CRYSTAL HOLLOW. **Cause:** in the tunnel the road is still below the sea's level, but the cave floor beside it was set at the lake's height, up to 22 m above the road, and stood inside the bore. It now stays 8 m below the road there. `tools/overlap.js` had missed it because it looks only straight above the road; a check of the terrain at the road's edge along every tube and tunnel finds none (12 seeds, 150 km).
- **Author:** on the second lap the distant smoke appeared all at once on entering BLACK SHORE. **Now:** it rises into view over the first 3.5 km, and the volcano left behind fades out instead of vanishing.

## deep-road

- **Author:** the polygons before CRYSTAL HOLLOW are still there.
- **Cause:** nothing lay over the road; the road itself was gone. For about 100 m inside the tunnel its chunk was hidden with the sea's things while the ship was still on it, and the dark ground below showed in its place.
- **Now:** the chunks by the tunnel show from both sides. New check `tools/road.js` reports any stretch of road near the ship that is not shown: 3 places before, none after (seeds 3 and 8, 45 km each).

## desert-launch (two scenes of the desert route rebuilt, as a probe)

- **Author:** the two older courses besides the coastal one are weaker; go on with the proposed probe. **Question it answers:** does a landmark seen from far off and then reached give the desert route a journey, as on the sky and deep routes?
- **MESA GORGE:** layered rock and needles; after its two deep corners the road climbs a narrow slot under four rock arches and comes out at the edge of the mesa. The road there turns back to the course's own direction (`curves.aim`), so the launch field lies ahead below. The arch bridge is gone.
- **LAUNCH FIELD:** half a turn with a 300 m rocket outside its head, so that you drive at it and swing away. Service tower, hangar, fuel tanks, a smaller rocket further on. Four search beams mark it from the dune sea. One deep corner at the end instead of two.
- **Lift-off:** the great rocket goes on every second lap as you round it; the smaller one on the laps between, from lap 3. Smoke is `smokeAt`.
- **Checks:** the other four courses' geometry is identical. Least distance between stretches 275 m, steepest slope 16% (8 seeds, 150 km). From the slot's mouth the rocket's pad is 2.8–4.1 km away and 7–50 degrees off straight ahead, 33 or less in 20 of 24 cases (12 seeds, two laps). Nothing over the road, no road missing (seeds 3 and 8, first lap).
- **Difficulty (24 seeds, stopped at zone 100), before and after:** author rung zone p50 67 to 83; no airbrake 49 to 54; never drifts 34 to 39; drifts every bend 100 to 68. Both scenes are longer and hold one deep corner fewer, so best scores on this course do not compare with earlier ones.
- **A check that misled:** driving three places in a row on one page without waiting for the renderer stalled for a minute; the build before does the same, and each place alone does not.
- **Not checked:** play by a person, the sound by ear, frame rate on a real GPU or a phone.

## desert-rocks

- **Author:** the needles in MESA GORGE are too many and too alike. **Cause:** one form (five stacked prisms) stood at about four in ten places on both sides.
- **Now:** at most one great rock to 250 m of road, often none, in seven forms with their own outlines: spire, butte, window, balanced rock, fin, twin towers, stump. The same form never follows itself. They share the slot's layered rock (`rockForm`, `ROCK_FORMS`, `ROCK_AT`). Drawing only.

## desert-route (the other three desert scenes)

- **Author:** go on with the remaining scenes after `desert-launch` and `desert-rocks`.
- **SALT FLATS:** a low causeway through a film of water that mirrors stars, moon, mountains and pylons; faint plates of salt near by, heaps of raked salt in rows. The power line crosses over the road halfway. The launch field's beams stand on the horizon from the start.
- **DUNE SEA:** an avenue of columns, whole, broken and fallen, leads through a great half-buried ring with a line of light round its inside; two more rings lean in the sand further on. The ring lost blocks here and there at first, which left one hanging in the air; now one stretch near its top is gone.
- **OASIS TOWN:** houses of its own (flat roofs, domes, wind towers) instead of plain boxes, a longer pool with the far shore's lights and floating lamps in it, a market with lit awnings and strings of lamps over the road.
- **Checks:** the road's plan and pads are the same as before this step (6 seeds, 120 km), so the difficulty is that of `desert-launch`; only heights changed on the salt flats. Nothing over the road and no road missing at the places sampled (seeds 3, 5, 8). Other courses' frames differ by 0.3% or less.
- **Not checked:** play by a person, frame rate on a real GPU or a phone (the still water draws what stands by it twice).

## desert-water

- **Author:** the reflection in the water is a little too sharp. **Cause:** the upside-down copies showed straight through the surface, as in polished glass.
- **Now:** the surface shows a copy of the picture under it, smeared upright and stirred by moving ripples (more so close by) and a little darker. The plates of salt are fainter to match. Drawing only; the other courses' water is as before.

## mountain-ice (two scenes of the mountain route rebuilt, as a probe)

- **Author:** go on to the mountain route: a glacier cave through the pass, out onto the plateau and its observatory.
- **SNOW PASS:** one deep corner and one gallery between slopes with bare rock showing, then the front of a glacier and 2 km of cave through it (`glacier`): light soaking through blue ice (`iceMat`), three cracks to the sky, icicles, blocks of ice. The road is straightened before the cave's end (`curves.aim`), and it opens onto the plateau.
- **STAR PLATEAU:** half a turn beside a great observatory (74 m dome, slit open), small domes, a row of dishes. Its four green beams are in sight from HIGH DAM on, by the same means as the desert's search beams (`buildBeacon`). One deep corner at the end. The aurora of later laps stays.
- **Room in the cave:** the walls stay 28 m from the road's middle (its edge is at 12 m) and the roof 22 m above it at the least (seeds 1, 3, 5, 7, three laps). An icicle hung to 8.6 m above the road; none now comes below 20 m over it.
- **Difficulty (24 seeds, stopped at zone 100), before and after:** author rung zone p50 74 to 78; no airbrake 67 to 67; never drifts 49 to 47; drifts every bend 44 to 47. The course's geometry has changed, so its best scores do not compare with earlier ones. The other four courses' geometry is identical.
- **Not checked:** play by a person, frame rate on a real GPU or a phone.

## mountain-route (HIGH DAM, FJORD DESCENT, NIGHT HARBOR)

- **Author:** go on with the other three scenes. The course is now a journey of water: dam, snow and ice, falls, fjord, harbour.
- **HIGH DAM:** the road no longer crosses the crest, where the dam could not be seen. It comes up the valley toward the face, takes half a turn along its foot and passes under three jets thrown over the road (`archdam`). The reservoir and the old dam are gone. No deep corners here apart from the half turn, which is wide.
- **FJORD DESCENT:** 500 m under a ledge of the cliff, behind three sheets of falling water with the fjord showing between and through them (`veil`). More falls on the way down. One deep corner after it.
- **NIGHT HARBOR:** the road is as it was. A container ship lies at the quay, another is out on the water (`ship`).
- **Found and fixed on the way:** snowfields and the glacier's top hung in the air when seen from far off (`withGround`, and an outer side of dark rock to the land); the first ship lay across the road on some seeds (5 m from its middle on seed 5), so the berth is now searched for.
- **Room:** jets at least 60 m above the road, the ledge 28 m; nothing beside the road nearer than 14 m to its middle (its edge is at 12 m) (seeds 3 and 7, two laps). The ship at the quay lies 62 to 113 m from the road's middle (seeds 1 to 8, three laps).
- **Difficulty (24 seeds, stopped at zone 100), `mountain-ice` and now:** author rung zone p50 78 to 85; no airbrake 67 to 62; never drifts 47 to 48; drifts every bend 47 to 44. The course's geometry has changed again, so best scores do not compare. The other four courses' geometry is identical.
- **Not checked:** play by a person, frame rate on a real GPU or a phone.

## lake-water (LAKE OF ISLANDS: still water)

- **Tried and turned down by the author:** rock arches, rock stacks and a lighthouse on SEASIDE RUN; a village, a stone gate, lanterns, a pavilion and four kinds of tree on LAKE OF ISLANDS. Too much was added, and what was good about the route was lost: a wide sky, open water and few things in it.
- **Kept:** only the lake's water, which is still and mirrors the sky, the trees and the bridges' piers. SEASIDE RUN is as it was. `sim.js` is unchanged, so the road, the difficulty and the best scores stay as they were.
- **Not checked:** the author's view of it, frame rate on a real GPU or a phone.

## flat-faces (ice cave, snow and sea ceiling redrawn, as a probe)

- **Author:** have the added courses lost what was good about flat polygons? Named the snow and ice of SNOW PASS, the buildings of CLOUD GARDENS and ORBITAL ELEVATOR, and the sea overhead in DEEP ROUTE.
- **Glacier:** great facets (30 m along the cave), each one of five blues, brighter near the cracks and the ends, with thin edge lines; no noise, veins or layers. Crystals have one tone a face, and there are fewer of them.
- **Snow:** each face one of three tones by the way it faces; the grey streaks of rock are gone.
- **Sea from below:** triangles that change slowly between three tones, and the moon as rings, in place of a net of light.
- **Room in the cave:** walls at least 29 m from the road's middle, roof 24 m and icicles 20 m above it (seeds 1, 3, 5, 7, three laps).
- **Drawing only:** `sim.js` is unchanged.
- **Not checked:** the author's view of it, frame rate on a real GPU or a phone.

## flat-faces-2 (the sky route, the dam, the observatory, the glass domes)

- **Author:** go on with the same rule.
- **ORBITAL ELEVATOR:** towers with six or eight flat sides in three tones, fewer decks and window bands; the hub has two decks in place of three; the hoops are flat bands of one colour in place of double lines with lamps.
- **CLOUD GARDENS:** isles by the tone of their faces, with a line on the rim only; plain facets on the greenhouses. The sky route's sea of cloud is in three flat tones with clear edges.
- **HIGH DAM:** flat panels, brighter in two steps toward the foot, in place of stained and floodlit concrete.
- **STAR PLATEAU:** the observatory in facets. The radio telescopes had no dishes: a comment had swallowed the call that adds them. They are drawn now.
- **ABYSS CITY:** domes of flat panes with a line between them.
- **MAGMA CAVERN and CRATER ASCENT:** the lava lake is dark plates with straight edges, a red rim and a bright seam; lava falls are flat strips of three colours sliding down; the shaft's walls and the pillars go up in steps from bright to dark, one colour a face. The smoke stays as it is: in flat pieces it had read as a heap of balls.
- **Left as they are:** RAIN TOWN, CASCADE CITY, OASIS TOWN, DUNE SEA, LAUNCH FIELD, MESA GORGE, CRYSTAL HOLLOW, HALO BRIDGE (on the sky route only the shared cloud layer has changed); falling water, which the coastal route has had from the start.
- **Drawing only:** `sim.js` is unchanged.
- **Not checked:** the author's view of it, frame rate on a real GPU or a phone.

## pad-camera (no jolt backwards on a pad)

- **Author:** now and then the view jerks backwards on a speed pad.
- **Cause:** a pad adds 22% speed in one sim step. The view angle followed in a single frame (4 to 8 degrees) and the camera fell back 0.3 to 1.6 m, so the ship shrank by about 15% within 0.05 s. It was seen only now and then because a pad taken while the last boost still ran gave half of that, and a long frame put most of it into one frame.
- **Change:** the view angle is eased (`FOV_RATE`), and the camera takes up a gain in speed at once.
- **Measured** (same run before and after): largest change of the ship's size in one frame 13.5% to 2.3% with uneven frames at zone 40, 6.3% to 0.6% with even frames at zone 90. The view still opens on a pad: the ship shrinks by 5 to 9% over about 0.3 s at zones 8 and 40, by 2 to 4% at zone 90.
- **Drawing only:** `sim.js` is unchanged.
- **Not checked:** the author's view of it in play.

## result-keys (the result screen's keys match the pause)

- **Author:** should the result screen and the pause agree on the key for the course select?
- **Before:** Q left the pause for the courses, but on the result screen it is an airbrake key and started the next run; only Esc went to the courses there.
- **Change:** Q goes to the courses from both; Esc still does on the result screen. Space goes back to driving from both, so another try stays one press. The result screen reads SPACE  RACE AGAIN, Q  COURSES in place of PRESS SPACE and ESC = COURSES, below the ship so that it does not cover the text. Gamepad and touch already agreed.
- **Without Esc:** in fullscreen Esc belongs to the browser, so every screen can be worked without it. The title now names P for the pause and the pause names Space alone; Esc still works for both. Leaving fullscreen during a run pauses it, where it used to go on in a resized view.

## plume-fade (the smoke over the crater no longer pops in)

- **Author:** in CRATER ASCENT the great plume appears suddenly, a little late.
- **Cause:** it was switched on at full strength 100 m before the shaft, already overhead, while the night sky around it comes up over 400 m.
- **Change:** seen from inside, the smoke comes up with the sky, from nothing to full over the same 400 m. The view from the shore and outside the crater is unchanged.
- **Drawing only:** `sim.js` is unchanged.

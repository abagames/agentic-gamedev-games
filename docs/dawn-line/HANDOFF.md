# Handoff

Current version: **v3** (world-space 3D course), moved into `docs/dawn-line/` and renamed DAWN LINE. How it got here is in `REVISION_HISTORY.md`; why it works the way it does is in `DESIGN.md`.

## Verified state (v3, release build)

- **Handling, corners and drift:** anti-gravity handling with yaw inertia and slip; deep signature corners (140–180°, 2.4–4.5 s) that steering alone cannot hold; one airbrake; a drift started by a tap of the airbrake while steering, that follows the corner with the steering at rest (in tightens, out widens); shallow wall touches slide; speed pads every 6–11 s (see `DESIGN.md` §1). Not yet played by the author.
- **Input in the browser** (key events dispatched inside the page): tap Z while turning right starts a drift; with the steering released it holds; held left (out) for 0.5 s it ends; a 0.5 s press of ↓ while turning does not drift; tap X then turn left drifts left. Touch: right half held plus a second-finger tap starts a drift.
- **Drift look** (`tools/corner.js`): the hull swings into the corner (more when tightening), two light ribbons trail from the engines, and "CLEAN DRIFT +points" shows at a clean exit. The sound has not been heard by a person (headless).
- **Screenshots:** every scene renders with no console errors. Speed pads are drawn with glow points, visible from about 180 m (`tools/pad.js`).
- **Ship framing** (`tools/framing.js`): the ship's centre sits about 62.5% down the screen at zones 0 and 30 (unchanged since `b2-pads`; the camera was not touched).
- **Camera smoothness** (`tools/shoot.js`, canyon stretch, screen shake off, ×1e-4 rad/frame²): yaw raw p99 2.6 / hf p99 1.9 (max 2.7); pitch 0.23 / 0.12; roll 1.9 / 1.7 (max 12.0). "hf" is what is left after a 9-frame moving average (frame-to-frame judder).
- **Soak test** (`tools/soak.js`): a bot drove 45 km with no errors; heap about 29 MB; about 5–6 ms per tick in swiftshader.
- **Course geometry:** `tools/course.js` (seeds 1/3/7/11) minimum distance between separate stretches 440–555 m, height range 9–213 m, maximum slope 18%. Over 24 seeds, one close pass remains: seed 20, the bay bridge passes 26 m beside a highland stretch, 93 m above it. Deep corners: about 12 in the first 60 km of a seed; duration p5/50/95 2.4/3.5/4.5 s.
- **Current balance (`b14-energy`):** see the table in `REVISION_HISTORY.md` under `b14-energy` (`SEEDS=12 MAXZ=150`). The table below is the `b11-hits` baseline, before continuous energy.
- **Balance baseline** (`MAXZ=120 node docs/dawn-line/tools/balance.js`, 24 seeds, build `b11-hits`; `COURSE=1` for the mountain route):

  ```
                                    coastal route            mountain route
  idle                              zone p50  1
  expert   (tau .10)                zone p50 80 (74/89)
  skilled  (tau .18)                zone p50 81 (76/87)      75 (71/78)
  average  (tau .25)                zone p50 80
  novice   (tau .35)                zone p50 75 (69/82)      70 (66/75)
  skilled, no airbrake              zone p50 41              47
  skilled, never drifts (brakes)    zone p50 44              49
  skilled, drifts every bend        zone p50 79   score −5%
  skilled, ignores pads             zone p50 80   score −7%
  skilled, keyboard                 zone p50 78              73
  average, keyboard                 zone p50 76              70
  author (fit b6 s1)                zone p50 58 (43/66)      54 (44/62)
  ```
  No course wall any more: runs end through hits (skilled bots about 16 a run). Before `b11-hits` (hits by speed, no curve floor) every skilled profile ended at the lap-4 wall (zone 58–62) and the author rung reached 42 (coastal) and 40 (mountain).
- **Early demand** (`node docs/dawn-line/tools/early.js`, 12 seeds, zones 0–44): with the airbrake, skilled, keyboard and novice bots hit no deep corner and no wall; without it, deep corners are hit 95% in zones 0–4 and 71% in zones 5–9.

## Plan

The author's points are marked **(author)**. Work goes roughly top to bottom; within each part, one item at a time, each checked by screenshots (and `balance.js` where the sim is touched).

### A. Fix what is there (look and feel)

1. ~~**(author) At high speed the ship sits too far up the screen.**~~ Done in `a1-camera` (see `REVISION_HISTORY.md`). Not yet judged by the author in play.
2. ~~**(author) The zone colour change should spread from behind the screen to the front.**~~ Done in `b7-falls`: the wavefront starts 150 m behind the ship, passes under it after about 0.45 s and runs on to the horizon, with a bright band (`tools/wave.js`).
3. ~~**(author) The waterfall is one flat board and looks wrong.**~~ Done in `b7-falls`: three sheets that arc out over the lip, a plunge pool, rising spray (`tools/falls.js`).
4. ~~**The big canyon waterfall is sometimes off-screen.**~~ Done in `b7-falls`: placed where the 800 m approach to the arch looks at it (`bigFallPlace`); on screen for 55/64, 63/63 and 62/62 of the approach frames on seeds 3, 1 and 7 (was 0/64 on seed 3).
5. ~~**Slope spikes**~~ Done in `b1-handling`: waypoints closer than 100 samples to the next one are dropped.

### A2. Skill from the first minute (author: the game was too chill, the airbrake hardly needed)

- ~~Anti-gravity inertia, signature corners, pads before corners~~ Done in `b1-handling`; pads made frequent in `b2-pads`. Rejected by the author: crosswind and other stressful mechanics, and lift humps (removed in `b2-pads`). The play feel must stay comfortable.
- Drift (OutRun 2 technique) done in `b3-drift`; made easy to hold and the airbrake merged into one in `b4-drift-hold`.
- Next: the author plays `b4-drift-hold`. Open questions: is the game now too easy again (bots with the airbrake never hit a deep corner before zone 45, and skill no longer separates by reach); is the tap timing (shorter than 0.25 s) natural; does a tap meant as a quick brake in a bend start unwanted drifts; do deep corners feel good for 3–4 s; does drifting every bend lose clearly enough (−3% score).
- Not done: warning boards before signature corners (the corners can be seen far ahead; add boards only if play shows they come as a surprise).

### B. Expand

6. ~~**(author) BGM variations, chill yet techno.**~~ Done in `b7-falls`: one style per scene (`STYLES`: chord cycle, drum, bass, stab and arpeggio patterns, pad level). It changes at the first bar after the scene begins. Layers come in with the class: hats at class 1, clap and shaker at class 2, open hat and a doubled arpeggio at class 3. Filters open with the zone. Stabs and arps go through a dub-style echo. The music has its own bus 6 dB under the effects (`tools/audio.js`). Not yet heard by a person.
7. **(author) Terrain variations.** Partly done in `b9-courses`. The author's choice: a course select rather than variation per lap only, with each course still a loop whose road, sky and music change lap by lap.
   - A second course, MOUNTAIN ROUTE, has five new scene kinds.
   - A third course, DESERT ROUTE (`b20-desert`), has five more: SALT FLATS, DUNE SEA, MESA GORGE, LAUNCH FIELD, OASIS TOWN.
   - Per-lap sky and music variants on both courses.
   - A fourth course, SKY ROUTE (`sky-route`), has six: RAIN TOWN, SPIRE CLIMB, CLOUD GARDENS, ORBITAL ELEVATOR, HALO BRIDGE, CASCADE CITY. Not yet played by a person.
   - A fifth course, DEEP ROUTE (`deep-route`), has six: BLACK SHORE, TIDE GATE, ABYSS CITY, CRYSTAL HOLLOW, MAGMA CAVERN, CRATER ASCENT. Not yet played by a person.
   - The author finds the mountain and desert routes weaker in scenery than the coastal one. The mesa's exit now opens onto the rockets (`desert-launch`), and the other three desert scenes are rebuilt too (`desert-route`). All five mountain scenes are rebuilt or added to as well (`mountain-ice`, accepted by the author from its probe, then `mountain-route`, seen and committed). The coastal route is to be left nearly as it is: landmarks added to its two ends were turned down (`lake-water`). The added courses have been brought back to flat faces and thin lines (`flat-faces`, accepted by the author from its probe; `flat-faces-2` for the rest, not yet seen by the author).
   - Next:
     - the author plays `b9-courses`;
     - per-lap terrain relief (still only new road, tighter);
     - perhaps a third course;
     - a mountain tunnel mouth, not yet built (the galleries stand in for it).
8. Other ideas noted earlier: a goal or checkpoint ceremony per lap; weather within a scene (rain on the city); showing the next scene's name when its landmark comes into view; LOD and impostors to see further than 9.5 km; mobile performance tuning.

### C. Calibrate

9. **Calibration.** Since `b11-hits` (the author chose cheaper, angle-based hits and longer runs: zone 60 or 90 is fine) the author rung reaches zone 58 on the coastal route; this has not been played. Before: Author's runs: zone 31 (`b4-drift-hold`, not recorded), 40 (`b5-review` s1), 43 (`b6-detmath` s1). In the recorded runs every deep corner was drifted, no hit came before zone 30, and the energy went in heavy hits on ordinary curves and straights at speed, each after a swing across the road. The bot profile `author (fit b6 s1)` in `balance.js` (keyboard, no plain braking, steering noise growing with speed, attention lapses that matter only at speed) reaches zone p50 40 (p10 34, p90 45) over 24 seeds. Difficulty is calibrated on that rung (build `b6-detmath`, sessions `b5-review` s1 and `b6-detmath` s1). The author's decision: no need to make the game much easier; it stays as it is. Where the fit is off: `REVISION_HISTORY.md`.
10. **The hosted page loads three.js from jsDelivr through the import map.** It has not been checked in a real browser when served from a non-local host (GitHub Pages or the artifact). If the page is black there, look at the import map or the CDN first.

## Release cleanup (done)

- **Removed from `game.js`:**
  - the debug URL parameters `seed=`, `zone=`, `bot=`, `autostart=1`, `touch=1` and `lindepth` (the logarithmic depth buffer is always on);
  - the review kit (recording, the P and tap downloads, the status line, `BUILD`).
- **Kept:** `course=`.
- **Tools:** they use the test hook `__dawn.debug()` instead of the parameters.
- **Removed from `sim.js`:** the relief switches that stayed off (`FLOOR_K`, `SLIDE_K` and `DV_HI`) and the b35 exit check. The softening fallback stays (see `REVISION_HISTORY.md`).
- **Checked:**
  - the rules are identical to the build before the cleanup: geometry on 72 tracks, bot runs from zone 0 and from zone 65, and the `b37-regen` replays;
  - `shoot.js` and the desktop and mobile play tests.
- **Released:** the branch was squashed onto main and pushed (GitHub Pages), and the game is listed in the root `README.md` with `screenshot.gif`.

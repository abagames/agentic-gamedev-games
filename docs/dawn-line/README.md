# DAWN LINE

An original neon anti-gravity racer for the browser. Speed rises every 10 seconds. You only steer and use airbrakes, and wall hits drain your energy. The run is one continuous night-time journey along a real 3D course. There are five courses, chosen on the title screen:

- **COASTAL ROUTE:** a seaside road, a highland above the clouds, a bay bridge, a neon city, a canyon with waterfalls, and a lake crossed by a chain of bridges.
- **MOUNTAIN ROUTE:** a half turn along the foot of a great arch dam, under the water it throws over the road; a snow pass and a cave through the blue ice of its glacier; a starlit plateau with a great observatory; a fjord where the road runs behind a waterfall and then over a cable-stayed bridge; and a night harbour with gantry cranes you drive under and a container ship at its quay.
- **DESERT ROUTE:** salt flats under a film of water that mirrors the night, a sea of dunes with half-buried ruins, a red mesa gorge that narrows to a slot and opens over a floodlit launch field, half a turn beside its great rocket, and an oasis town whose lamps lie in its pool. Long straights and pad runs to build energy, then deep corners in twos and threes.
- **SKY ROUTE:** a rainy old town under low clouds, an elevated road that winds up around giant towers and out through the clouds, floating gardens over a cloud sea, half a turn around the foot of an orbital elevator, a bridge hung from high arches that dives back through the clouds, and a city of waterfalls. The elevator's line of light is in view from the start.
- **DEEP ROUTE:** a black beach with streams of lava, a road that goes down through the surface of the sea in a glass tube, a city of domes on the sea bed, a cave of glowing crystals, a cavern with a lake of lava, and a climb up the inside of a crater, over its rim into the moonlight. The volcano's plume is in view from the start.

Each course is a loop of places that comes round again lap after lap. The road is new each lap and tighter, the night deeper, and the music in another harmony. The land changes too: the walls, ridges and mountains beside the road rise a little each lap, and the dunes swell. Some places change with the laps: on the desert's second lap a rocket lifts off as you pass, and on the third the other one goes; from the plateau's second lap an aurora hangs over it; more cars climb the orbital elevator each lap; the city and the oasis town light more windows each lap. Places you see on the horizon are places you will drive through later. The night is long: from zone 70 a glow grows low on the horizon ahead, and at zone 100 the dawn breaks. The sun rises, the ship glides to a stop, and the run is complete; the energy left scores 2,000 a point. A best score set at the dawn is marked DAWN on the title screen.

![journey](img/sequence.png)

## Core interaction and main decision

- Speed comes from time, not a throttle: every zone the target speed rises, so a corner that was easy at zone 5 is a wall hit at zone 30.
- The ship handles like an anti-gravity craft: steering turns the nose, rotation builds up and dies down, and the ship slides toward where the nose points. Turn in early, unwind before the exit. Above zone 50 the nose settles back along the road faster (twice as fast by zone 100), because at that speed a small nose error carries the ship to the wall within half a second.
- Shallow curves are steered; deep corners (140–180°, three to four seconds long) are drifted. Tap the airbrake while turning to start a drift. The ship then keeps turning with the corner on its own: steer in to tighten, out to widen, hard out to end it, or let the steering rest and it ends where the corner does. A drift keeps 93% of your speed: slower than a clean line, faster than braking through (90%). The drift follows the corner on its own only where steering could not hold it; on a bend steering can hold you steer it yourself, sliding and slower. Holding the airbrake is a plain brake. A drift that holds a corner steering could not, ends on the straight and touches no wall is clean, and gives a short boost and points.
- A shallow touch slides along the wall (slow energy loss); a steeper hit bounces off and costs energy by its angle only: a grazing hit 6, a square one up to 30, the same at every speed.
- Speed pads come in groups of one to four (a line, a slalom or a sweep across the road), a group every 6–11 seconds. Each pad adds speed and score and moves the zone gauge on by 0.4 s. A pad on a deep corner's lead-in makes that corner harder to hold.
- Energy is continuous: at full speed it slowly rises, faster on a pad's boost (and from zone 50 the gain grows, to 1.5× at zone 100); below full speed it drains: the airbrake, and a drift on a bend you could have steered. A drift through a corner that needs one costs nothing, and a clean one gives energy back. At zero the run ends. A clean zone (no wall contact) builds the score streak.
- Ordinary bends stay steerable at every zone, with room for a player a few zones behind; only the deep corners need a drift.

## Controls

- Steer: ←/→ or A/D.
- Airbrake (one): Space, Z, X, ↓, Shift (any of them). Hold to slow down.
- Drift: tap the airbrake while steering. In the drift: rest = follow the corner, in = tighter, out = wider, hard out = end. Until your first clean drift, a hint (TAP AIRBRAKE + STEER → DRIFT) shows before each deep corner.
- Touch (landscape): put a finger down on the left part of the screen and slide it sideways to steer, in proportion to how far it has moved (full steer at a tenth of the screen's width; the anchor follows a finger that goes further). Any finger on the right part is the airbrake, so the left thumb steers and the right thumb brakes and starts drifts. The button top right pauses; on the pause and result screens a tap resumes or races again, and COURSES goes to the course select. Held upright, the phone asks to be turned and a run pauses. On a touch screen the HUD is drawn a third larger.
- Gamepad (standard mapping): the left stick steers in proportion (a small dead zone, softer near the centre), the d-pad like the arrow keys; any face button, shoulder or trigger is the airbrake. START starts, pauses and resumes; SELECT leaves a pause or a result for the course select; the d-pad or the stick picks the course on the title screen. Keys and pad work together.
- Course: ← / → on the title screen; Q (or Esc) after a run goes back to it, Space races again. Each course keeps its own best score.
- Start: any airbrake key or Enter (a fresh press; holding the airbrake through the end of a run does not restart).
- Pause: P or Esc during a run (leaving the window or fullscreen pauses too). Space, Esc or P resumes after a one-second countdown; Q goes back to the course select. On touch, a tap resumes.
- Fullscreen: F on the title screen, the result screen or the pause (not while driving). Esc also leaves fullscreen, as browsers require; that pauses a run, and P pauses without leaving it.
- Touch: on the title screen, tap the course row (◀ ▶, from SELECT COURSE to the best score) or the left or right quarter to change course, left back and right on; tap anywhere else to start.

## Play locally

Serve the repository root (ES modules do not load from `file://`):
```sh
python3 -m http.server 8765 --bind 127.0.0.1
# open http://127.0.0.1:8765/docs/dawn-line/index.html
```
There is no build step. three.js 0.170 is vendored in `vendor/` for local use; a hosted page loads the same version from jsDelivr.

## Tests

- `node docs/dawn-line/tools/balance.js`: human-limited bot sweep over 24 seeds (`COURSE=1` for the mountain route, `COURSE=2` for the desert route, `COURSE=3` for the sky route, `COURSE=4` for the deep route).
- `docs/dawn-line/tools/overlap.js`: scenery that lies over the road (Playwright).
- `node docs/dawn-line/tools/course.js`: course geometry checks.
- `node docs/dawn-line/tools/early.js`: per zone band, how signature corners are taken.
- `docs/dawn-line/tools/shoot.js` and `soak.js`: Playwright screenshots, camera smoothness and a 45 km soak (see `AGENTS.md`).

## Known limitations

- Bots and the dawn (12 seeds a course): the skilled and novice bots reach it every time (scores 1.34 M and 0.80 M on the coastal route), the author rung does not (zone 61 or 62).
- **Calibration:** difficulty is calibrated on the author's play: the full-run sessions on `b11` to `b26`, and the zone-70 sessions on `b34` to `b37` (the last one, `b37-regen` s1, ended at zones 74 and 84 from zone 70). No full run from zone 0 has been played since `b37`. The sky and deep routes have not been played by a person: their figures are from bots only (deep route, 12 seeds, runs stopped at zone 100: author rung zone p50 74, p10–p90 56–100; without the airbrake 43). Keyboard only: gamepad and touch play have not been measured.
- Difficulty is set on a bot fitted to the author's runs under continuous energy (`author (fit b14-b17)` in `balance.js`): zone p50 84 (coastal), 85 (mountain, since `mountain-route`; 74 before `mountain-ice`), 83 (desert, since `desert-launch`; 67 before), p90 74–100, since the high-speed nose return and energy gain (b36, b37; 61–62 before). The author's own runs on the earlier rules: 47–64.
- More in `HANDOFF.md`.

## Repository checks not used here

`tools/check-done.mjs` (the repository's checker) reports some items absent. This game has its own tools instead:
- **No first-playable snapshot under `tmp/snapshots/`:** the game began as SURGE outside this repository, and its snapshots are under `tmp/dawn-line/snapshots/`.
- **No `tests/adapter.cjs`, `reports/ladder.json` or `RUN v1` line:** the bot ladder is `tools/balance.js`, `tools/early.js` and `tools/fit.js`, which run on `sim.js` directly.
- **No `evidence/shots/frames.json`:** screenshots come from `tools/shoot.js`, `framing.js`, `corner.js` and `overlap.js`.
- **No test entry point:** the checks are the Node and Playwright scripts listed under Tests.
- **No review kit:** it was removed for release; see `AGENTS.md`.

## Docs

- `AGENTS.md`: rules, file layout, how to run and test.
- `HANDOFF.md`: current state, measurements and next steps.
- `DESIGN.md`: design rationale.
- `REVISION_HISTORY.md`: how the game got here.

## License notes

three.js is MIT-licensed; see `vendor/three.LICENSE`.

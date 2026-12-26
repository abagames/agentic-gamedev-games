# DAWN LINE: where it lives and how to work on it

Copied from `/home/cs8k/tmp/zone/` (former title "SURGE — the long road") and developed inside `docs/dawn-line/` on the `dawn-line` branch. The source folder is the copy from before the move; do not work there.

A new session reads `HANDOFF.md` first. `DESIGN.md` explains why things work the way they do; `REVISION_HISTORY.md` records how the game got here.

DAWN LINE is a browser racing game. It is an **original** game inspired by two mechanics:

- the "Zone mode" of anti-gravity racers: speed rises every zone, you only steer and use an airbrake, and wall hits drain your shield;
- the "journey" feel of OutRun 2: long views, hills you can see far ahead, and scenery that changes as you travel.

There is no menu, no build step and no framework. It is plain ES2020 with three.js 0.170.

## Relation to the root `AGENTS.md`

This game is an exception to the rule that treats everything under `docs/` as finished. Do not edit the root `AGENTS.md`. Where they differ, this document and `HANDOFF.md` take precedence.

- Not applied here: the rule against rewriting games under `docs/`, the `tmp/games/<slug>/` location, drawing tags, the concept-development steps, and the root `tools/` (`snapshot.mjs`, `check-done.mjs`, `review-kit.mjs` and so on). Use the `tools/` in this directory.
- Do not touch the other games under `docs/` or the root `README.md` unless told to.

## Hard rules

- **Never recreate an existing game.** That means no WipEout or OutRun names, characters, tracks, logos, art, music or recognisable look. Our names and look are our own: the title DAWN LINE, the scene names (SEASIDE RUN, CLOUD HIGHLAND, …), the speed classes (DRIFT…BEYOND; SURGE stays as the name of the third class) and the neon wireframe style. The run is always night: the title means a dawn that never breaks (the author's decision), so lighting does not move toward sunrise. It is fine to take *mechanics* and *techniques* from them.
- **Play feel stays comfortable** (the author's decision): skill comes from the handling and the corners, not from stressful mechanics (no crosswind and the like). Anything that changes how the ship behaves must be shown clearly before and while it happens. Lift humps (grip loss over a crest) were tried and rejected.
- Talk to the user in **Japanese**. Documents, code, comments and commit messages are in English.
- **Put no date or time in any Markdown file** (the author's instruction). Show order by version and build names instead. Times within the game ("at zone 30", "after 45 km") and durations may be written.
- Do not send the user's personal details to any external service.

## git

- Work on main: the `dawn-line` branch was squashed onto main at release and is kept local only. Commit only when asked, staging only `docs/dawn-line` (and `.gitignore` or the root `README.md` when told to change them). Push only when asked: a push of main publishes the game through GitHub Pages.
- Not tracked (`.gitignore`): `shots/` (generated screenshots), `node_modules/`, `npmcache/`.

## Layout

| Path | Role |
|---|---|
| `index.html` | The page: a WebGL canvas `#gl` plus a 2D HUD canvas `#hud` (960×540, scaled to fit). It sets up the import map for `three` (vendored copy on localhost, jsDelivr 0.170.0 when hosted) and loads `sim.js` (classic script), then `game.js` (module). |
| `sim.js` | **Pure simulation, no DOM.** It is UMD: `window.DawnSim` in the browser, `module.exports` in Node. It holds course generation, the physics `step`, the zone, class and score rules, and `makeBot`. It has to stay runnable under Node. |
| `game.js` | Everything that needs the browser: the three.js renderer (chunked road and terrain, scene objects, shader materials, sky and fog), camera, procedural music, input, HUD and the test hooks. |
| `vendor/three.module.min.js` | three.js 0.170.0 (MIT, `vendor/three.LICENSE`). It is only used locally. |
| `tools/balance.js` | Node script. It runs human-limited bots over 24 seeds and reports the zone they reach (p10/p50/p90), score, hits and so on. Optional argument: JSON that overrides `C`, e.g. `node docs/dawn-line/tools/balance.js '{"DV":7}'`. `COURSE=1` runs the mountain route, 2 the desert, 3 the sky route. |
| `tools/road.js` | Playwright script. It steps along a course and reports every place where the road near the ship is not built or not shown. Run it after any change to what the deep route shows and hides (`COURSE=4`). |
| `tools/course.js` | Node script. It checks the course geometry: self-overlap distance, height range and maximum slope, over 4 seeds. |
| `tools/shoot.js` | Playwright script. It warps to scene positions, saves screenshots (default `shots/`) and then prints camera smoothness (2nd differences of yaw, pitch and roll). |
| `tools/framing.js` | Playwright script. For each zone it prints the ship's screen height, its spread and its width in pixels; optional argument: a folder for one screenshot per zone. `ZONES=0,75` limits the zones. |
| `tools/early.js` | Node script. Per zone band: wall hits, airbrake time, and the share of signature corners taken with the airbrake or hit, for skilled, no-airbrake, keyboard and novice bots over 12 seeds. Optional argument: JSON that overrides `C`. |
| `tools/corner.js` | Playwright script. Warps before the `CORNER`-th deep corner after 2 km (at the zone it was sized for), lets the in-game bot drive it, and saves frames on the approach, at 1/3 and 2/3, and after it, with drift and wall-slide counts. |
| `tools/wave.js` | Playwright script. Crosses a class change (zone 4 to 5) and saves frames at set times after it (`TIMES`), printing where the wavefront is relative to the ship. |
| `tools/falls.js` | Playwright script. For each waterfall of a canyon (`N`, `SEED`), drives the last `LEAD` m before it and reports in how many frames it is on screen; saves one frame per fall. |
| `tools/overlap.js` | Playwright script. Warps along a course (`SEED`, `COURSE`, `START`, `KM`, `STEP`; a warp builds 16 km, so runs with different `START`s can go in parallel) and reports places where any scenery mesh lies over the road surface (meshes marked `userData.overRoad`, such as gallery roofs and crane booms, are meant to be there and are skipped). Slow: about a minute per warp. |
| `tools/audio.js` | Playwright script. Renders each music style (zones 0 and 18) and the main sound effects offline and prints peak and RMS in dBFS. |
| `tools/pad.js` | Playwright script. Saves one frame `AHEAD` metres (default 60) before a speed pad, to check how pads read at a distance. |
| `tools/replay.js` | Node script. Replays review-kit runs (JSON downloaded with P from `?review=1`) through a build's `sim.js` (`--sim`, default this one), checks the state hashes the browser recorded, and prints per zone band how the person played; `--json out.json` writes the figures for `fit.js`. |
| `tools/metrics.js` | The figures shared by `replay.js` and `fit.js`: hits a minute by place (deep corner, curve, straight), deep corners drifted and hit, clean drifts, drift timing against the corner entry, drifts away from corners, airbrake share. |
| `tools/fit.js` | Node script. Drives candidate bot profiles on the person's seeds and starts, and ranks them by distance to the person's figures (zone reached, hits a minute, deep corners hit and drifted, airbrake share, weave). |
| `tools/soak.js` | Playwright script. A bot drives about 45 km; it prints the cost per tick, the heap size and any errors. |
| `img/sequence.png` | Reference image of the journey sequence, for comparing screenshots after a visual change. |

## Running

ES modules do not load from `file://`, so serve the **repository root** over HTTP (VS Code Live Server also works):
```sh
python3 -m http.server 8765 --bind 127.0.0.1
# open http://127.0.0.1:8765/docs/dawn-line/index.html
```
The only URL parameter is `course=N` (0 coastal, 1 mountain, 2 desert, 3 sky, 4 deep), for a link to one course. The debug parameters (`seed=`, `zone=`, `bot=`, `autostart=1`, `review=1`, `touch=1`, `lindepth`) were removed for release. Tools set the same things through the test hook `__dawn.debug({ seed, course, bot, zone, start })` after the page has loaded.

Controls: see the README (keyboard, gamepad and touch; pause on Esc or P; fullscreen on F).

## Testing and verification

Run every command from the repository root. Do not `cd` into `docs/dawn-line` (the sandbox can leave an empty `.claude/` there).

- Node-only checks: `node docs/dawn-line/tools/balance.js` and `node docs/dawn-line/tools/course.js`.
- The browser checks need Playwright; the repository root's `node_modules/` has it. Point `CHROME` at the cached headless shell:
  ```sh
  export CHROME=$HOME/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
  ```
  The scripts launch Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader` so WebGL works headless. `BASE` overrides the page URL.
- **Sandboxed shells:** each command has its own network, so the server and the script must start in the **same** command:
  ```sh
  (python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; \
  SHOTS="highland:0.93,bridge:0.5,canyon:0.6" node docs/dawn-line/tools/shoot.js; pkill -f "http.server 8765"
  ```
  Exit code 143 after `pkill -f` is harmless: the pattern also matches the shell itself.
- Test hooks are on `window.__dawn`:
  - `debug({ seed, course, bot, zone, start })`: a fresh course with that seed (default 3), an autopilot with perception delay `bot` (e.g. `0.08`), a start zone (at the distance where a run normally reaches it; such a run does not save the best), and `start: true` to begin the run at once;
  - `st` and `mode`: current state and mode;
  - `cam` and `ship`: the camera and the ship mesh;
  - `tick(dt)`: advance one step;
  - `startRun()`: start a run;
  - `warp(kind, frac, n)`: jump to the n-th occurrence of scene `kind`, a fraction `frac` of the way through it; `warpTo(s)`: jump to distance `s` (m);
  - `calm = true`: no screen shake (for camera measurements);
  - `nudge(x, vx)`: set lateral position and velocity;
  - `setZoneTime(t)`: set the zone timer;
  - `paused = true`: the page's own frame loop only renders, so game time moves only with `tick()` (use it before screenshots between manual ticks; the frame loop otherwise keeps running while a screenshot is taken);
  - `wave`: the class-change wavefront (`s`, `t`, metres `ahead` of the ship); `fallAt(o)`: where a waterfall is drawn; `track`; `music` (the sequencer) and `STYLES`.
- **Always look at the screenshots** after a visual change, and compare them with `img/sequence.png`. Each of these bugs was found only by looking: a road face culled the wrong way round; terrain hanging over the sky; box-shaped cliffs.
- After you change the camera, re-run `tools/shoot.js` and `tools/framing.js`: compare with the table in `HANDOFF.md` (the "hf" judder figures matter most), and the ship should stay at the same screen height at every zone. Open a fresh page per measurement: reloading a page that has run many manual ticks can hang in swiftshader.
- Do not test drift input with manual `tick()` calls between Playwright key presses: the page's own frame loop keeps running in between, so the 0.2 s tap buffer runs out. Dispatch the key events inside the page with timers instead (as in the `b3-drift` check).
- After you change the sim, re-run `tools/balance.js` and `tools/early.js` and compare against the baseline in `HANDOFF.md`. A change meant to touch only drawing or sound must leave it identical.

## Review kit (play sessions)

The review kit was removed from the game for release. Old play logs replay with `tools/replay.js` on the snapshot of the build that was played (`tmp/dawn-line/snapshots/<BUILD>/`, untracked). To run another play session, restore the kit from the last commit that had it (before the release cleanup) into a snapshot. What follows describes the kit as it was.

- `?review=1` records every run: seed, start zone and position, the inputs as they change (`[step, steer, brake]`), and a state hash every 1200 steps (10 s) and at the end (`stateHash` in `sim.js`). Runs are kept in `localStorage` under `dawn-line.review.<BUILD>`; P on the title or result screen downloads them all as one JSON. A run left unfinished (restart, closing the page) is kept as aborted. The HUD line at the bottom shows the build, the run count and the key, and turns red when storage failed (download before closing).
- `BUILD` in `game.js` names the build. Bump it whenever the sim changes, so that runs from different builds are never mixed.
- Before handing a build over, copy `index.html`, `game.js`, `sim.js` and `vendor/` to `tmp/dawn-line/snapshots/<BUILD>/` (untracked). The person plays that copy (`/tmp/dawn-line/snapshots/<BUILD>/index.html?review=1` from the repository root, e.g. through VS Code Live Server), and replays are checked against its `sim.js` (`--sim`).
- Store downloaded logs under `tmp/dawn-line/playtests/<BUILD>/<session>/`. A desynchronised run is reported and not used as evidence.
- **The sim must give the same bits in every engine.** `+ − × ÷` and `Math.sqrt` do; `Math.sin`, `cos`, `exp`, `pow` and the like do not (in `b5-review` one last-bit difference of `Math.sin` between the author's Chrome and Node desynchronised a run after 18 s). Since `b6-detmath`, `sim.js` uses its own `dsin`, `dcos`, `dexp`, `dpow` (built from exact operations); do not call other `Math` transcendental functions in the rules (`makeBot` may: policies are not replayed). Runs of `b5-review` replay only inside Chrome: `replay.js --chrome <snapshot URL>`.

## Code conventions

- `sim.js` keeps every tunable in `C`. Don't hard-code numbers in `step`; add them to `C` so that `balance.js` can sweep them.
- Units: metres, seconds, radians. `s` is distance along the road in metres. A segment (`seg`) is a 5 m sample (`C.SEG`).
- World axes: x and z form the ground plane and y is up. For segment heading `h`, forward is `(sin h, −cos h)` and lateral-right is `(cos h, sin h)` in (x, z). Track-space `x` is positive to the right.
- Course geometry is generated **ahead** of the ship (`C.AHEAD` = 16 km) and is never regenerated. Distant scenery is the real course you will drive later, so don't add fake background landmarks.
- Custom `ShaderMaterial`s share the uniforms object `U` and use `FOG_GLSL` / `fogit()` for fog, because three.js's built-in fog is not used.
- Editing style: small, targeted replacements. Re-read a file before you edit it if it may have changed.

## Publishing

- The game goes public through GitHub Pages when main is pushed (only when asked).
- Before the move it was also published as a private claude.ai artifact titled "SURGE — the long road" (slug `9c05db69-e577-4035-9932-763a5aa9c122`). Republish there only when the user asks: call `get_artifact` for the live version, then `publish_files` with `index.html`, `sim.js` and `game.js` (`vendor/` is not needed; the hosted page uses the CDN), and pass the new title.

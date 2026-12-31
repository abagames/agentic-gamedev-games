# GRAND DETOUR: where it lives and how to work on it

Developed in `docs/grand-detour/` on main: the `grand-detour` branch was squashed onto main at release and is kept local only. Commit and push only when asked: a push of main publishes the game through GitHub Pages. It was moved here from `/home/cs8k/tmp/hdrv/game/`, where it was called LOOP COUNTY; that folder is the copy from before the move, so do not work there.

A new session reads `HANDOFF.md` first, then `DESIGN.md`.

## Relation to the root `AGENTS.md`

This game is an exception to the rule that treats everything under `docs/` as finished. Do not edit the root `AGENTS.md`. Where they differ, this document and `HANDOFF.md` take precedence.

- Not applied here: the `tmp/games/<slug>/` location, drawing tags, the concept-development steps, and the snapshot, review-kit and `check-done` steps.
- Do not touch the other games under `docs/` or the root `README.md` unless told to.

## Hard rules

- **Never recreate an existing game.** The starting point was the polygon stunt drivers of the late 1980s. Their names, logos, tracks, art, sounds and ROM data are not used. Layouts of existing games may only suggest variety; every road here is designed from its own place.
- **It must feel like an arcade cabinet, not a web page:** 684x384 picture shown at 16:9, its own bitmap lettering, English on-screen text, no HTML overlays, no smooth vector interface.
- **No music while driving.** Music plays only in the instant replay, through the attract loop (title and demos), and on the menu, entry and score pages.
- Aimless free driving must always be possible.
- **Operations live in the Esc menu.** Outside it there are only the driving keys, Enter to start, go again or skip a replay (R skips it too), and Esc at a result to leave the event. P does what Esc does and F switches fullscreen, both asked for by the author, because browsers keep Esc in fullscreen for themselves. Do not add other shortcut keys or choices to cards.
- Talk to the author in **Japanese**. Documents, code, comments and commit messages are in English.
- Put no dates or times in Markdown files.
- Do not send the author's personal details to any external service.

## git

Commit only when asked, staging only `docs/grand-detour`. Push only when asked: a push of main publishes the game through GitHub Pages. Not tracked: `node_modules/`, `shots/`.

`game.js` is the built bundle and **is** tracked, because Pages serves this folder without a build. Rebuild it before every commit that changes `src/`.

## Commands

Run from the repository root (`npm --prefix docs/grand-detour ...`).

| Command | What it does |
|---|---|
| `npm --prefix docs/grand-detour ci` | installs the tools (once) |
| `npm --prefix docs/grand-detour run dev` | live page from the TypeScript source: open `/dev.html` on the address it prints (`/` shows the built `game.js`) |
| `npm --prefix docs/grand-detour run build` | type check, then writes `game.js` for `index.html` |
| `npm --prefix docs/grand-detour test` | rules, physics, course and cabinet tests in Node one after another |
| `npm --prefix docs/grand-detour run check:unit`, then `check:web` | the same tests, five files at a time (2 to 3 minutes); then the build and all thirteen browser tests, four at a time, with their own server (about 120 s). Not both at once. Every road is driven both ways (`tests/bothways.test.ts`): a new one is included by itself, and only a road meant to be one-way goes on its list |
| `npm --prefix docs/grand-detour run test:input -- <url>` | real key presses in a real browser page |
| `npm --prefix docs/grand-detour run test:input-duel -- <url>`, `test:input-final`, `test:input-herd`, `test:input-fish`, `test:input-bowl`, `test:input-pipe`, `test:input-car`, `test:input-leap`, `test:input-points`, `test:input-free`, `test:input-replay`, `test:input-pad` | the same for the event trials, events met in free driving, replays, and a simulated gamepad |
| `npm --prefix docs/grand-detour run lab:duel -- <seeds> [policy...]` | simulated drivers against the rival; `RIVAL='{...}'` tries other settings; `DUEL=city` runs the city race, `DUEL=pit` the quarry one, `DUEL=pines` the pine one (its policies start with `brk`) |
| `npm --prefix docs/grand-detour run lab:leap -- <seeds> [policy...]` | simulated drivers at the stunt; `jumps` instead of seeds prints distance against speed. `CAR=blue` before any lab drives another car; its drivers then corner as hard as its grip allows, or as in the red car with `HANDS=same` |
| `npm --prefix docs/grand-detour run lab:drop -- <seeds> [policy...]` | the same for DOCK DROPS |
| `npm --prefix docs/grand-detour run lab:loop -- <seeds> [policy...]` | the same for LOOP THE LOOP; `AID=off` drives without the aid |
| `npm --prefix docs/grand-detour run lab:final -- <seeds> [policy...]` | the same for the final, GRAND DETOUR; `trace <policy> [seed]` follows one race, `PACK='[{"power":1.1},{},{}]'` tries other settings for Flint, Buck and Gus |
| `npm --prefix docs/grand-detour run lab:herd -- <seeds> [policy...]` | the same for ROUND UP; `trace <policy> [seed]` follows one run |
| `npm --prefix docs/grand-detour run lab:bowl -- <seeds> [policy...]` | the same for BOWL OVER; `racks [0-4]` instead of seeds prints pins by speed, line and where the slide begins; `TIME=90` tries another clock, `TRACE=1` follows a run |
| `npm --prefix docs/grand-detour run lab:pipe -- <seeds> [policy...]` | the same for WATERWORKS; `round` instead of seeds: how far round the wall a steady lock carries at each speed; `one`: from how far and how steeply one rig is passed; `bank`: speeds and result for each height on the bank; `TRACE=1` follows a run |
| `npm --prefix docs/grand-detour run lab:race -- <games> [course...]` | keyboard drivers of four levels in RACE: how many finish each lap; `CAR=van`, `RULES='{"slack":[1.5,1.36,1]}'` tries other settings. One process a course, four at most |
| `npm --prefix docs/grand-detour run lab:lap` | each car alone on the roads of the two races; an argument tries other car settings |
| `npm --prefix docs/grand-detour run same-world -- [commit]` | what a new road or area changed in the rest of the county |
| `npm --prefix docs/grand-detour run lab:trip` | how long the drives between events take |
| `npm --prefix docs/grand-detour run shots -- <url> [scene...]` | staged screenshots into `shots/`; scene names are in `tests/shots.mjs` |

`<url>` is the served page, e.g. `http://127.0.0.1:8765/docs/grand-detour/`. The browser tests check `game.js`, so build first. In a sandbox, start the server in the same command that uses it.

## Layout

Everything except `view.ts`, `hud.ts`, `audio.ts` and `main.ts` runs without a browser, and Node runs the TypeScript directly (import with the `.ts` extension; no enums, namespaces or parameter properties).

| Path | Role |
|---|---|
| `src/track.ts` | road network, junctions, stunt dimensions, the four courses as walks over it |
| `src/world.ts` | terrain from survey points, road meshes, collision. The triangles seen are the triangles driven on |
| `src/statics.ts` | buildings, steelwork and vegetation by region |
| `src/roadside.ts` | speed boards worked out from the road's curvature |
| `src/vehicle.ts` | rigid body and ray-cast wheels at 240 Hz, no hidden adhesion |
| `src/jets.ts` | the COMET's thrusters: when they fire, righting, braking a fall |
| `src/rumble.ts` | what is felt through a gamepad's two motors |
| `src/autopilot.ts` | driver used by the demos and the tests |
| `src/cars.ts`, `src/places.ts` | the player's cars; the lay-bys where events start and the places the map leads to |
| `src/weave.ts` | other cars on a race road, and picking a way between them |
| `src/game.ts` | rules: clock, checkpoints, challenger, traffic, cows, knock-over props, crash, replay recording, return to course |
| `src/duel.ts` | one-against-one races: the rival's driving, gates, places, result |
| `src/pack.ts` | the final: the same race against several rivals, who tow, block and dodge each other too |
| `src/herd.ts` | the extra ROUND UP: how the herd moves, the pen, the clock |
| `src/fish.ts` | the extra FRESH FISH: how the stack of crates sways and falls, the two ways, the clock |
| `src/bowl.ts` | the extra BOWL OVER: how pins fall and knock each other, the racks, the clock |
| `src/pipe.ts` | WATERWORKS: the pipe, the bank and the corkscrew as a road of the county, and the stunt with its cleaning rigs, clock and medals |
| `src/leap.ts` | the stunts: metres per jump, points per target or per loop, what counts, where a wreck goes on |
| `src/portrait.ts` | a car's picture for the choice of cars |
| `src/arcade.ts` | cabinet flow: attract, select, play, game over, initials, scores |
| `src/view.ts`, `src/models.ts` | three.js picture, explosion, replay camera, cathode-ray output |
| `src/replaycam.ts` | where a replay is filmed from: near the crash, with a clear view |
| `src/hud.ts`, `src/font.ts` | instrument panel, full-page screens, lettering |
| `src/audio.ts`, `src/music.ts`, `src/crash.ts` | synthesised sound, tunes, the crash sample |
| `src/main.ts` | input, main loop, saving, and the test hook `window.__detour` |

World axes: x east, y up, z south. A road frame has position `p`, forward `t`, up `u`, right `r`, half width `hw`. The car faces +x.

# EMBER HAWK

![EMBER HAWK: the farmland's airbase and its boss, the heavy bomber](screenshot.gif)

(Former title 焦土ボクセル, "Scorched-Earth Voxel". Builds 01 to 09 and their recordings keep the old name `shodo-voxel`.)

> To take over the work in a new session, read [HANDOFF.md](HANDOFF.md) first (reading order, how we work, what is left to do).

A prototype vertical shooter that rebuilds the destruction effects of Raiden II (1993, Seibu Kaihatsu) with voxels on a low-resolution screen (palette quantisation is optional and off by default). A first stage of about 3 minutes and a boss fight are playable (the level design is in [LEVEL_DESIGN.md](LEVEL_DESIGN.md)). It runs on WebGL2 and uses no external libraries.

## Running

Just open `index.html` in a browser (no build step; `file://` works too).

To open it through a local server, run this and open port 8000 of localhost:

```sh
python3 -m http.server 8000
```

WebGL2 is required (Chrome / Edge / Firefox / Safari 15 or later).

## Controls

| Action | Key / input |
|---|---|
| Move the ship | Drag on the screen, arrow keys, WASD |
| Fire | Automatic |
| Gamepad | Standard mapping: the D-pad or the left stick are the arrow keys (the stick past half way), A (the bottom button) decides as Space does, B (the right button) is back / no as Esc is, Start pauses and resumes in a run (P) and decides on the other screens (Enter). Read once a frame and sent on as those keys, so every screen answers it as it answers them; prompts still say `PRESS SPACE`. The review's download (N) has no button |
| Keys on every screen | Choose: arrow keys or WASD. Decide: Space, Enter or Z. Back / no: Esc or X. Every prompt says `PRESS SPACE` |
| On a touch screen | Prompts say `TAP TO START` (`TAP` at a run's end). A tap goes on wherever a decide key does. The choice: the left or right third of the upper half changes the ship, the `TAP TO START` row starts (the ship's middle does nothing), a row does its row's thing. In a run, `II` in the lower right corner pauses; `RESUME` and `TITLE` under `PAUSE` are tapped. `?touch=1` gives this on any screen |
| Page hidden | A tab switched, a notification, a locked screen: a run pauses |
| Give up a run | P, then Esc or X (`ESC  TITLE` under `PAUSE`): back to the title. R restarts only a level on its own (`?lv=N`) |
| Start a run partway, or REVERSE at once | `?level=N` in the address: a run from the Nth stage of the normal order (1 farmland, 2 the frozen land, 3 the jungle river, 4 the city, 5 the desert, 6 the harbour, 7 the fleet; a name also works, `?level=snow`), on to the end. `&order=reverse` makes it REVERSE: `?order=reverse` alone from its first stage, and the stage still by its number above (`?level=7&order=reverse` is REVERSE's first, `?level=3&order=reverse` its fifth); after REVERSE's farmland the true boss. `&ship=2` / `&ship=3` the ship. No choice screen; after P and Esc a key starts again from the same stage; nothing is kept in the browser (tables, first clears, REVERSE). Until 66-lead `?level=N` counted in the order of `levels.js` and played the level alone |
| Start a run | Any key or a click on the title, the demo or the records opens the choice. There ↑↓ move between the rows SHIP, STAGE ORDER (NORMAL / REVERSE, once REVERSE is open; on the first choice after it opens REVERSE is chosen and `NEW` blinks) and SETTINGS, ←→ change, Space or Enter starts (on SETTINGS opens the settings), Esc goes back to the title. A click: on the left or right third of the upper half changes the ship, in the middle starts; on a row, that row |
| Settings | SOUND on / off, MUSIC on / off (kept in the browser), FULL SCREEN (enters or leaves the browser's full screen at once; not kept; not shown where the browser cannot, as on an iPhone; in full screen Esc leaves full screen, and X goes back), REWIND on / off (ON at first, kept), ERASE RECORDS (the tables, the first clears and REVERSE, after `ERASE ALL RECORDS?`, NO first), EXIT. Esc goes back |
| Rewind | Hold R (or Backspace, a gamepad's right trigger, the `<<` button in the lower left corner of a touch screen): the run goes back, 3 times as fast as it was played, up to 10 s; let go, and after 0.5 s (`READY`) it goes on from there. Also while paused, at CONTINUE (`HOLD R  REWIND`; the credit is not spent) and during `GAME OVER`. It does not go back over a level's start. A run that was rewound is not ranked: no table, no high score. Off in SETTINGS |
| Pause | P (`PAUSE` in the middle; the level's card is hidden while paused). Space, Enter, Z or P resumes (`SPACE  RESUME`); Esc or X gives up the run |
| CONTINUE | `YES` / `NO`, YES first: ←→ choose, a decide key answers, Esc or X says NO at once, the count reaching 0 is NO (a click on the left or right half answers); nothing for the first second |
| Play one level on its own (development) | `?lv=N` (the Nth of `levels.js`: 1 farmland, 2 jungle, 3 city, 4 snow, 5 desert, 6 harbour, 7 fleet; the tools use it), at its place in the normal order, with `&ship=2` or `&ship=3` for the other ships, or `&flat=1` for the level as made (no factors, every marked row: the level's own tests use it); R starts it again |
| Play the true boss on its own (development) | `?trueboss=1`, with `&ship=2` or `&ship=3`: the fortress in earnest comes 2.5 s after the start over farmland, at REVERSE's last position; nothing else comes. Recordings keep it |
| Jump partway into the stage (tools) | `__proto.toggleProg()` shows the progress bar; click or drag it. With the bar selected, ←→ moves 5 s, PageUp/PageDown 20 s, Home/End to the start/end |

There are no development keys (removed in 90). The look and sound keep their defaults (no palette quantisation, no outlines, the board-like sound texture, drawing-only effects on, dark wrecks and background, 4×4 dither); the tools set them through `__proto` (`setDith`, `setHaze`, `setVfx`, `toggleEra`, `toggleProg`).

**Screens** (`SCREENS_DESIGN.md`): the page opens on the title over the darkened autopilot: the ship flies up through the screen, the logo (`EMBER` in steel, `HAWK` in bands of fire, slanted) drops and lands with a flash and a heavy blow, a glint crosses it every 3 s; `1UP` and `HI` (the best of all tables) at the top, `PRESS START`, the credits. A key there plays the start sound and blinks `PRESS START` for 0.5 s before the choice; no music plays in the attract loop or the choice (the sounds of the demo do); after 8 s the DEMO (30 s from a level's start: the levels the player has reached, farmland and every level cleared and the one after each, the ships taking turns), then the records (each ship's NORMAL table, and REVERSE's once open, 3 s each), then the title again. A key (arrows, Space, Enter, digits, and letters other than the development keys) or a click opens the choice, and that key press also starts the sound. Each level of a run begins with its card (`STAGE 3`, `JUNGLE`) for 3 s; an extend shows `1UP` beside the ships for 2 s. A run ends with `GAME OVER` (or `ALL CLEAR`) alone for 3 s (a key goes on sooner), then the records of that ship and order with the new row blinking; a key there opens the choice; 12 s after the end with no input, the title. A run the person started is never taken over by the autopilot. `?lv=N`, `?trueboss=1` and a run from the address keep the plain demo (no title). The ship has 3 lives: a bullet or a body costs one, 1 s later a new ship appears, invincible for 2.5 s; at 0 it is GAME OVER. Extends in a run at 150,000, 400,000, 800,000, 1,150,000 and 1,750,000 (counted again from the first after a continue); a level on its own (`?lv=N`) keeps the old 30,000, 80,000, then every 80,000. A kill is worth more the sooner after the enemy appears (×1 to ×4, by kind and health).

**Boss**: a flying fortress appears at 170 s. The main body takes damage from the start. The left and right turrets and engines can be broken individually (breaking one scores and stops that part's attack); when both turrets are broken or 25 s pass, its attack changes to phase 2. Breaking a part also does 90 damage to the main body. If it is not destroyed in 45 s it escapes. 4 s after it is destroyed or escapes, the result screen appears.

**On-screen display (HUD)**: what is displayed inside the game screen (score, high score, the boss's health bar, DEMO, the result) is drawn with the game's own 5×7-dot letters and digits on one more 240×320 canvas (`#hudcv`) laid over the game. The letters have a dark 1-dot border, and the darkness of the screens over the game is not translucent but a checkerboard of every other dot (3 dots in 4 on the screens of rows: the choice, the settings, the records). It sits on the same dot grid as the game's picture. The page shows nothing but the game screen; only with `?review=1` is there a note below it. The high score counts whole runs flown by the person (a run of the autopilot, or one started partway, does not count) and is kept in the browser's localStorage (`ember-hawk-hi`).

**Progress bar** (development, hidden by default; V shows and hides it below the game screen): shows the section boundaries, peaks (orange) and rests (blue-grey). Jumping fast-forwards only the enemies' appearances from 4 s before the destination, so that it starts with the enemies that should be on screen at that time. A run started partway does not count for the high score.

**Bombs**: none. They were disabled from early on and removed in 71 (the author's decision): code, key, HUD, the bots' use and `bombs=` of the run summary. The third slot of the input stays, holding the answer to CONTINUE, so recordings keep their form; recordings of earlier builds replay on those builds.

**The ship's shots**: a wide shot spreading in 5 directions (after Raiden II's Vulcan). At most 10 shots (2 volleys) can be on screen at once, and a shot disappears when it hits or leaves the screen. The closer you are to an enemy, the sooner the shots disappear and the next can be fired, so the further forward you go the faster you fire, and the outer shots of the fan start to hit too.

**Score**: kill points are simply added (the chain and multiplier mechanism was removed in 05-heavysfx). Touching an enemy bullet or an airborne enemy's body counts as a hit; the ship blinks for 1 s and cannot be hit during it. A hit does not cost points. Enemies coming from behind are announced one at a time by an amber ▲ at the bottom edge of the screen 0.8 s before they appear (the ▲ appear in the order they come). The result screen shows "STAGE CLEAR" or "BOSS ESCAPED" and the score ("NEW RECORD" if the high score was beaten). Kill rate and hits are not shown; they are in the run summary printed to the console.

## Files

| File | Contents |
|---|---|
| `index.html` | The page (game screen, and the progress bar hidden by default) |
| `style.css` | Styles of the page |
| `main.js` | The game itself (drawing, terrain, enemies, destruction, particles. Sound is only called by event name, `sfx('explodeLarge')`) |
| `sfx.js` | The sound-effect kit (the contents of 18 sounds, the era-texture processing, the rules for simultaneous voices). Runs in both the browser and Node |
| `bgm.js` | The music (BGM) kit (scores of 2 pieces, stage 150 BPM and boss 144 BPM; the sequence of segments per section; FM-like synthesis; how it is played). Runs in both the browser and Node. `SOUND_DESIGN.md` §9 |
| `sfx.html` | Listening page for sound effects and music (effects one at a time and per scene; music as the sequence of segments per section. Same material and rules as the game) |
| `HANDOFF.md` | Handover: reading order, how we work and the author's preferences, environment, present state, what is left to do |
| `LEVEL_AUTHORING.md` | The guide to read first when making a new level (where the data is, design principles, invariants, checks, steps, pitfalls) |
| `LEVEL_IDEAS.md` | Candidates and recommendations for the next levels and bosses |
| `SOUND_DESIGN.md` | Research findings on sound effects and guidelines for remaking them (list of effects, rules for simultaneous voices, rules, checks) |
| `LEVEL_DESIGN.md` | The level design strategy of stage 1, how the terrain is laid out, results of checks |
| `tools/smoke.cjs` | Smoke test in headless Chromium (runs the first stage to the end) |
| `tools/balance.cjs` | Plays through the first stage with 5 rungs (idle, sweep, human, you_s1, precise) and judges fun and pacing by numbers (result in `reports/balance.json`) |
| `tools/sections.cjs` | Saves a screen per section in `shots/` |
| `review/review.js` | The review kit (loaded only with `?review=1`. A copy of `tools/review/review.js` in the repository root, MIT) |
| `tools/snapshot.cjs` | Saves a build to be played in `snapshots/ember-hawk/<NN-label>/` |
| `tools/replay.cjs` | Replays a recorded-play zip on the build that was played, in headless Chromium, and compares the state hashes |
| `tools/review-test.cjs` | Self-test of record → download → replay → compare |
| `tools/replay-dump.cjs` | Replays a recording and writes, tick by tick, what can be read off the screen and the input (material for fitting a bot) |
| `tools/fit-bot.cjs` | Measures bots against a recording (one distance over about 30 items) and searches a bot's settings by flying them |
| `tools/boss-probe.cjs` | The bosses alone: each level jumped to just before its boss at its place in the order, a bot (you_boss) fighting it; ships lost and seconds per ship; values can be tried without changing the game |
| `tools/fit-boss.cjs` | Measures and fits a bot's boss fights against the author's: each recorded fight is replayed up to the boss, and the bot takes over from there (`you_boss`) |
| `levels.js` | The data of the levels: terrain, sections, appearance table, curve, difficulty (`LEVEL_AUTHORING.md` §1) |
| `tools/desert-test.cjs` | What the desert has of its own: wind, wells, the sand drill |
| `tools/score-test.cjs` | Points against what is shown: a bot plays every level with every ship; each tick the score's rise is set against the pops of that tick (no pop shows points not added; every multiplied kill shows a pop), and the large points added without a pop are listed |
| `tools/hud-test.cjs` | The screen's readability: moments set up by state (the card, the full HUD with the boss, pops at the edges, PAUSE, STAGE CLEAR, CONTINUE, the touch pause button, the title loop); the HUD records what it drew, and the readability checker looks for overlaps, text off the screen, small text and short-lived text; pictures in `shots/hud/`. Findings already accepted (`REVISION_HISTORY.md`, 87-hudcheck) are left out; a new one, a page error or a failure of the checker ends it with exit code 1. `--recheck` checks the last record again without making the scenes |
| `tools/soak-test.cjs` | The title loop run live for 20 minutes (or the minutes given): the heap after GC, the game's lists and the time to draw, every 30 s; fails if the heap or a list keeps growing |
| `tools/fleet-test.cjs` | What the air fleet has of its own: commanders, clouds, the flagship |
| `tools/same-rules.cjs <build>` | A saved build against the working code, all levels: rules equal tick for tick |
| `tools/level-table.cjs` | All levels side by side: ships lost, peaks, clears with 3 ships, bosses, points |
| `tools/shell-table.cjs`, `tools/ship-probe.cjs`, `tools/bonus-balance.cjs`, `tools/ark-times.cjs` | Enemy shells by level; rough trial of three ships; points of the mechanisms; times at the flagship |
| `tools/bonus-test.cjs` | Points for using the place: guns spared, sinkings of one break, lamps put out, wells |
| `tools/side-test.cjs --level N` | The horizontal scroll: reach, camera, nothing fires out of sight, recordings |
| `tools/harbour-test.cjs` | What the harbour has of its own: ships that list, barges, bombs and mines, the battleship |
| `tools/vfx-test.cjs` | Checks of the drawing-only effects |
| `tools/cover.cjs` | How much of the ground enemies can be seen, and what hides the rest |
| `tools/overlap.cjs` | For every level: enemies that stay on top of each other, and things on the wrong ground |
| `tools/variety.cjs` | Counts how far a level differs from the others (kinds of enemy, air enemies, kinds of ground, boss, music) |
| `tools/jungle-test.cjs` | Checks of the jungle river: hidden guns, fuel, boats, boss, the level in the address |
| `tools/lives-test.cjs` | Checks of lives, invincibility, extends and points by speed |
| `tools/run-traces.cjs`, `tools/run-model.cjs` | When ships are lost and points come on every level (about 7 minutes, to `reports/`); whole runs, credits and extends modelled from it (seconds, no browser) |
| `tools/ending-test.cjs` | The ends of a run: the normal order's (the ship climbs off, the list of the levels, `REVERSE OPEN` the first time, the records), REVERSE's with the true boss destroyed (the ship climbs off, `THE END`), with it gone (no `THE END`), no shot heard after the ship has left, GAME OVER; a key goes on part by part; `NEW` on the first choice after; pictures in `shots/ending/` |
| `tools/touch-test.cjs` | A touch screen (an emulated phone): taps on the title, the choice (the ship's middle does not start, the prompt's row does), `II`, `RESUME`, `TITLE`, a hidden page pausing, CONTINUE's left half, a run's end going on by taps; pictures in `shots/touch/` |
| `tools/pad-test.cjs` | A gamepad (a stand-in `navigator.getGamepads`, standard mapping): A on the title, the stick and the D-pad on the choice (a small tilt does nothing), A starts, the stick moves the ship, Start pauses and resumes, A resumes, B gives up the run, Start on the title, CONTINUE chosen with the D-pad and answered with A |
| `tools/screens-test.cjs` | The screens: the title / DEMO / records loop, the DEMO's levels and ships, the choice, the settings and what is kept, FULL SCREEN, ERASE RECORDS, the level's card; pictures in `shots/screens/` |
| `tools/rewind-test.cjs` | REWIND: on every level, rewinds of up to 10 s come back to the same state (hash) at every tick shown, and play from there with the same input reaches the same states; a recording of a rewound run replays; the key, CONTINUE, GAME OVER (the row taken back out of the table), no ranking, the setting, the touch button; pictures in `shots/rewind/`. `--quick` for fewer levels |
| `tools/run-test.cjs` | Checks of a run: order, carry-over, extends, continues, credits, REVERSE, the table, what the browser keeps, the choice, baking the next music, a replay across levels and continues |
| `tools/url-run-test.cjs` | Checks of a run from the address (`?level=N`, `?order=reverse`, both): the stage and position it starts at, on to the end, the true boss after REVERSE's farmland, nothing kept in the browser, P and Esc to the title and a key starts the same stage again, a recording of a run started partway replays |
| `tools/diff-test.cjs` | Checks of the difficulty's levers: fans by `fan`/`fanK`, the factors of position, ship and level and their caps, marks in the appearance table, a position kept in a recording |
| `tools/trueboss-test.cjs` | Checks of the true boss: alone with `?trueboss=1`, the limits of its motion, its jets with its thrust, the moves of each phase, the lunge's column and body, kills by all three ships, no shell from off the screen, the longest silence, replay, its place instead of REVERSE's fortress, the normal order's fortress unchanged, the music |
| `tools/diff-probe.cjs` | Trial values of the difficulty (position table, evening-out, boss length) over the levels: ships lost with endless ships, by section, by kind, boss seconds |
| `tools/ship-marks.cjs` | Writes the ships' marks into levels.js (FALCON's groups left out, CONDOR's groups again from the other side), by the share of each level; run again to change them |
| `tools/run-batch.cjs` | Many whole runs (order × ship × bot × seed) with unlimited credits: the continues needed, the share passed with 8 credits, ships lost a level; values of `POS_DIFF`, `BOSS_DIFF`, the ships' factors and the caps can be tried as JSON without changing the game |
| `tools/run-play.cjs` | A bot through a whole run (levels, losses, continues) and the replay of it |
| `tools/draw-test.cjs` | That drawing does not change the rules: a recorded input with and without drawing every tick, the same state |
| `tools/ship-test.cjs` | Checks of the three ships: speed by keys and drag, shots and their number on screen, recording and replay |
| `tools/reference.cjs` | Measures a level on one scale (deaths per minute by section, with endless lives; and 3 lives played normally) |
| `tools/bgm-test.cjs` | Checks of the music (scores, tempo, fixed material, simultaneous voices, the sequence of segments for every section, switching at bar starts, the offset between the chorus start and the start of a peak, the order of loudness, that it plays in a browser without changing the rules). With `--wav` it writes each segment and the music through the first stage to `reports/bgm/` |
| `tools/sfx-test.cjs` | Checks of the sound effects (measures of length, loudness, texture and range; matching and simultaneous voices inside the game; that the rules are the same as an earlier build). With `--wav` it writes all the sounds to `reports/sfx/` |
| `tools/replay-stats.cjs` | Sets a person's recording and the bots side by side on the same build and seed, and compares position, movement, type of input (length of holding, length of stopping, reversals), distance to enemy bullets, causes of hits and so on. `--until 170` compares up to the boss, `--profiles` passes properties to try (it measures on an analysis copy with reading points added, after confirming that the copy's hashes match too) |
| `REVISION_HISTORY.md` | A record for each build that was played (findings, comparison with the bots, results of fitting, response to requests) |

## How it works

### Drawing pipeline (`render()`)

1. **Shadow pass**: terrain, trees, buildings and wreckage are drawn from a parallel light into a 2048px depth texture. Characters, fire and smoke do not cast shadows.
2. **Main pass**: every object is drawn as "instanced cubes" into a 240×320 offscreen. 1 instance = 14 floats of position, size, rotation (quaternion), colour and material. The order is the following 3 steps.
   1. The background (terrain, trees, buildings, wreckage), with lighting of small light-dark contrast.
   2. **Black shadow silhouettes** of airborne things (enemies, falling pieces, the ship), projected onto the ground along the light and drawn without a depth test. They are not hidden by terrain, and the height is clear at a glance.
   3. Characters and particles. Characters are drawn with bright lighting, and a character mask is written to alpha.
   
   Up to 8 positions of explosions and burning trees become point lights and light the surrounding ground orange.
3. **Post pass** (by default both outlines and quantisation are off and this step passes the colours through. After 09 the author changed the default, saying "with quantisation off and the outlines removed too it looks the most like natural pixel art"): from the character mask, a dark 1px outline on the outside and a bright highlight on the inner upper-left edge. Then a 4×4 Bayer dither (adding ± about 0.026 to RGB) and quantisation to the nearest of a 62-colour palette. Dither can be compared with the K key: 4×4 (default), 4×4 weak (half the amplitude), 4×4 strong (2 times), 2×2 (its largest amplitude matched to the 4×4), background only (only outside the character mask), none. Bullets and the HUD are drawn after quantisation, so none of these apply to them. Explosions use no additive blending; their brightness is shown only by steps of colour.
4. **Bullet pass**: after quantisation, bullets are drawn in front of everything as point sprites. An enemy bullet is a capsule stretched along its direction (after the tracers of Under Defeat), falling in brightness from the core outwards: white → pink → magenta → a dark 1px edge. Pink is a reserved colour not in the palette, and bullets can be read by shape and edge colour even over explosions and burnt ground. The size depends on the enemy that fired (a fighter's gun small; tank, turret and bomber medium; heavy tank large; a gunship's all-direction shots round). GALE FALCON meets two more kinds, the same white core with other bodies: fast shells long and violet, leading shells short and red-orange (aimed where the ship is heading). Its fans become these fast shells; IRON CONDOR's single aimed shells come in pairs on one line, the second slower.

### Sparks, embers and smoke (after Under Defeat)

- **Sparks**: drawn as thin streaks stretched along their direction. The head falls from white to yellow, the tail from orange to red.
- **Embers**: a bright core placed in front of a dark orange ring of light, so that a point of 2 colours looks lit (a way of showing light without translucency). A few also scatter from large explosions.
- **Smoke**: drifts with a wind common to the whole screen (left and slightly up); smoke from burning wreckage and buildings lives longer and trails in bands. Each puff is a clump of 3 boxes of different density, giving a billowing shape.

The camera is a parallel projection at an elevation of 62°, with 1 world unit = 4px. Scrolling of the ground is snapped to pixels so that the terrain does not flicker even at low resolution.

### Visual approach (from Raiden II's screens)

Measured on 5 screens of the arcade version of Raiden II (240×320), the background's mean brightness is 0.22 to 0.36 and its saturation is low too. Over it are characters with lit edges in hues the background does not have. This prototype follows that.

| | Raiden II | This prototype |
|---|---|---|
| Mean brightness of the background | 0.22 to 0.36 | About 0.27 |
| Mean saturation of the background | 0.20 to 0.41 | About 0.23 |

- **Destroyed enemies**: treated the same as background from the moment of destruction, so that it is clear they no longer matter to the game.
- **Background**: dark green, earth colours, blue-green water. No outline on terrain, and small light-dark contrast in the lighting. Smoke from fires on the ground is as dark as the background.
- **Characters**: the ship is white and orange with blue exhaust (changed after 09 from red and white with green exhaust, which was too like Raiden II). Enemies are ochre (tanks olive). A dark outline and a bright upper-left edge separate them from the background.
- **Explosions**: the white core (an octagonal flash) was enlarged, and the flame stays white to yellow longer. Smoke from explosions and crashing wreckage is a light, slightly purplish grey.

### The background's "haze" mode (H key)

Instead of a dark background, a method that shifts only the background to a pale grey-green, lowers its saturation, and holds it slightly dark. It does not affect characters, fire or shadows. The 16 background colours (greens, earth, water) are also replaced with pale, low-saturation ones. Characters are then distinguished by saturation, not by brightness.

| | Dark (default) | Haze |
|---|---|---|
| Mean brightness of the background | About 0.27 | About 0.37 |
| Mean saturation of the background | About 0.23 | About 0.12 |
| Spread of brightness (standard deviation) | About 0.10 | About 0.07 |

### Speeds (at 60fps)

| What | Speed |
|---|---|
| Scroll | About 0.5px/frame |
| Enemy bullets | 2.5 to 3.2px/frame |
| Fighter | About 2.2px/frame (vertical) |
| Player ship | 2.8px/frame |
| Player shots | About 10px/frame, 18 per second |
| Bomber destruction | Chained explosions 0.6 s → the fuselage hits the ground in about 1 s |

These are rough guides, not values measured from video of the real hardware.

### Stages of destruction

| Stage | Implementation |
|---|---|
| Hit | Flashes white for a moment. With a 28% chance, the voxel nearest the point hit is removed and dropped as debris (`K_DEB`), and the surrounding `dmg` is raised to blacken it (`chip`) |
| Damage | A bomber smokes from an engine (tag 1) below 60% health, and burns below 30% |
| Destruction | Switches to being "background" at that moment. It becomes dark (lower brightness) or grey (lower saturation), loses its outline and highlight, and shots no longer hit it. A bomber is split with `fracture` after about 0.6 s of chained explosions. The live voxels are divided by a Voronoi split on random seed points, and each chunk becomes a rigid body with velocity and angular velocity (`chunks`) |
| Crash | The largest chunk becomes the "fuselage" and falls rotating under weak gravity, trailing smoke and fire. Its shadow naturally approaches it through the shadow map |
| Landing | `landChunk`: by mass, an explosion, a crater (rewriting the terrain's height, scorching and red heat), setting trees on fire, destroying buildings. On water, a water column. The chunk stays on the ground as blackened wreckage (`wrecks`) |
| Fire spread | A burning tree spreads every 0.35 s to trees within a radius of 2.5, with a 13% chance. Stops at 4 generations |
| What stays | Scorch marks, red heat, wreckage and charred trees do not disappear until they scroll off screen |

Buildings are collections of 0.5-unit voxels; in a destroyed column the voxels above drop down and it collapses. A tank's turret is blown off and its hull stays as wreckage on the spot. A heavy tank (a medium ground enemy), like a bomber, darkens and can no longer be hit from the moment of destruction, and its turret is blown off after chained explosions.

### Terrain

Segments of 32 rows are generated as needed. The river is a curve through control points (`riverX`), the road a polyline of vertical and horizontal straight lines only (`ROAD`; kept away from the river bank, and crossing the river at right angles by bridges), and the town, ruins, factory and airfield are set by layout data (`YARDS` / `BUILDINGS` / `RUNWAY` / `BRANCHES`); only details such as the shading of grass and the positions of trees come from value noise and hashes. Turret bases are laid automatically from the appearance table. The same place always has the same terrain. Segments that pass behind the screen are discarded. How it is laid out is in `LEVEL_DESIGN.md` §5.

## Play recording (review)

Opened as `index.html?review=1`, it records every run played. The autopilot DEMO flies until the first key and is not recorded; the automatic restart after the result screen stops. The seed differs each time the page is opened. Pressing **N** between runs downloads the recordings of every run played on that build as a single zip. Recordings stay in the browser (IndexedDB), so they are not lost on reload.

1. Save the build to be played: `node tools/snapshot.cjs <NN-label>` (the same label as the `BUILD` constant in `main.js`). A saved build is not overwritten.
2. Have it played from the saved `index.html?review=1`.
3. Put the zip received in `playtests/<label>/<session>/` and replay it with `node tools/replay.cjs <zip> snapshots/<slug>/<label> --json playtests/<label>/<session>/replay.json`. A run whose state hash, taken every 1 s, diverges is not used as evidence. The 2nd and later zips of the same build contain the earlier runs, so exclude those with `--exclude`.

How it works:

- The rules advance in fixed ticks of 1/60 s, separate from drawing. The input of 1 tick is unified as `[dx, dy, a]` (the ship's movement in units of 1/16px, and the answer to CONTINUE: 2 yes, 3 no, else 0), so it can be recorded and replayed in the same form whether it comes from keys, drag, autopilot or a checking bot.
- One run ends when the result screen appears, when it is restarted with R, or when the progress bar is used to jump. A run that jumped with the progress bar records the seed and the destination time, and the fast-forward to the destination is done deterministically without input.
- A rewind cuts the recording back to the tick play goes on from, so it replays as the run that was left in the end; `rewinds` in the recording lists each one (from tick, to tick) and the summary says `rewinds=N`.
- At the end of each run, a 1-line summary (`RUN v1 build=… progress=… score=… kills=…/… hits=… contacts=… boss=…`) is recorded and also printed to the console.
- This game's rules are connected to WebGL and the screen and do not run in Node, so the review kit's level is `no-adapter`. The Node replay tools in the repository root are not used; replays and statistics are done in headless Chromium.
- The last digits of calculations such as `Math.sin` can differ between browsers, so playing in Chrome (Chromium family) makes replays less likely to diverge.

## Tests

```sh
# from the repository root, with its node_modules and Chromium installed
node docs/ember-hawk/tools/smoke.cjs
```

Runs the first stage to the end (through the boss fight, 240 s at most) and confirms the following.

- No console errors
- 7 kinds of enemy (fighter, bomber, gunship, tank, heavy tank, turret, boss) appear
- Vertical stretches of the road are away from the river bank
- The progress bar can jump to a time partway
- Airborne enemies appear with both body and shadow off screen, and disappear after leaving the screen
- No live enemy on screen jumps more than 8px in 1 tick (1/60 s)
- Explosion particles and wreckage are produced
- Particles and drawn boxes do not reach 90% of their limits
- The score increases
- The result screen appears after the boss
- The high score is not kept from a run of the autopilot, and is kept from a run flown by input
- In DEMO the review's download key (N) and P do not start a run, any other letter, an arrow key or a click does from the beginning; a run that was started is not taken over, and after its result it returns to DEMO
- The page shows nothing but the game screen, and V shows the progress bar
- In a tall window the game fills the width

Balance and pacing are checked with `node tools/balance.cjs [number of seeds]` (paths here are relative to `docs/ember-hawk/`), the screens per section with `node tools/sections.cjs`, and the sound effects with `node tools/sfx-test.cjs`.

The last screen is saved as `smoke.png`.

`window.__proto` is exposed for tests (`reset(seed)` starts over with a given seed, `step(n)` advances n ticks of 1/60 s, `setInput(x, y)` gives input, `vis()` returns only information that can be read from the screen, `game` reads the records, and so on). All random numbers come from the seed, so the same seed and input give the same course of play.

## Known limitations

- The frame rate on a real GPU has not been measured. CPU-side updates and scene building together take about 2 ms per 1 frame (measured in headless Chromium). If it is slow, first lower `SHS` (the shadow map resolution) to 1024.
- Speeds are rough guides, not values measured from video of Raiden II on real hardware.
- The numbers of lives, extends and the points by speed are provisional until the order of the levels is decided; no recorded play exists where a hit costs a ship.

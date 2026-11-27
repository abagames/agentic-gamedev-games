# SWATH: how work is done here

The standing knowledge for working on this game: files, commands, rules of thumb learnt the hard way, the
procedures for a hand-over and for a play session. What was done, with every figure, is in `REVISION_HISTORY.md`.
Split out of the development backlog on 2026-11-16; trimmed at promotion to `main` (2026-11-27), when the backlog,
its authorisation and the milestone rules were removed (they are on the local `swath` branch).

## Files

| File | What it is |
|---|---|
| `core.js` | All rules, deterministic, runs under Node. Constants at the top (`C`), then ships, weapons, families, items, traits, stats, enemies, the wave table, shop, combat. sin/cos are its own; do not call engine `Math.sin/cos/atan2/pow` inside `step`. |
| `save.js` | (T2) The save: one versioned object (best score, levels opened, records, settings, unlocks) under one key per slot (`swath.save`; `swath.save.play` from a snapshot), migrated from the old keys, export, import, reset. Never read by the rules: what enters a run goes through its start condition (`core.js` `startOf`, T1: `create(seed, start)` or the run's first input `{ start }`). |
| `main.js` | Page: input (keys and pad in one layer, `press()` per screen), menus and settings (`menus`, `opt`), feedback, the frame description, test scenes (`window.__test.scenes`, `.frame()`). `BUILD` at the top must match the next snapshot's label. |
| `render.js` | The palette, the shapes and the Canvas 2D renderer of a frame description: the fallback, and the text and menu layer. `main.js` has no canvas calls. |
| `lang.js`, `tests/lang.cjs` | (2026-11-24) English or Japanese. Only explanations are translated (ships' builds and cards, weapons, items, traits, family effects and sizes, wave modifiers, levels, unlocks, hints, prompts, the controls); names and menu names stay English. Translated where drawn in `main.js` (`tr`, `fm`, the prompts), keyed by the English text, so a changed English text loses its Japanese until `lang.js` is updated: `tests/lang.cjs` (in `npm test`) fails on any explanation without Japanese. Japanese is drawn in the system's gothic (Azeret is ASCII only; `render.js` `FONT`). Drawing only: a seeded run's hash is the same in both. |
| `render-gl.js` | The WebGL2 renderer of the same description, with bloom: the default. |
| `audio.js` | The sound kit and its master chain; `SFX.render` renders a list of events offline for measuring. |
| `bots.js` | Simulated players. `mover(seed, options)` for movement; `menuMove` shops. Options: see "The bots' options" below. |
| `tests/adapter.cjs` | What the shared tools see: policies, and `variants` (one element on, off or forced). |
| `tests/rules.cjs` | Checks on arranged states (690 after s17). Update it with every rule change. |
| `tests/icons.cjs`, `tests/events.cjs` | The presentation templates are complete: an icon per weapon and item, an accent per family, colour, name and silhouette per enemy kind; a row per event with the sounds `react()` plays for it, and a firing voice per weapon. Both in `npm test`. |
| `tests/browser.cjs`, `tests/parity.cjs` | Real key presses through a whole run; same state hash in Chromium and Node. |
| `tests/input.cjs` | K1 to K4, S9, I1, I2, I4: every screen with keys alone and with a synthetic pad alone (`navigator.getGamepads` replaced in the page), pause that takes no rules step, restart and quit, settings across a reload, and review-kit runs recorded across a pause, a restart and a quit replayed under Node. Frames per device in `evidence/input/`. In `npm test`. |
| `tests/touch.cjs`, `tests/remap.cjs` | I3, I6: a run worked by synthetic touch alone (title, options, ships, stick, pause, shop, quit) and replayed under Node; I5: binding, swap, refusals, reload, play on the new keys, a pad button, dead zone, reset. Frames in `evidence/touch/` and `evidence/input/remap.png`. In `npm test`. |
| `tests/save.cjs` | T2: migration from each old key, refusals (foreign, damaged, newer), slots, export and import round trip, reset; in the page: old keys gathered, a clear kept, OPTIONS > SAVE (export, import by drop and paste, reset), a newer save never written over, the run's first input naming its save. Frames in `evidence/save/`. In `npm test`. |
| `tests/flow.cjs` | K5, F4, S8: the page opening on the title and its first press acting there (no start-up card since 2026-11-24), the attract run (`?attract=1`: starts after 10 s on the title, plays, ends on a press or at the bell, writes no record), the music state on every screen, the wipe in the live loop. Frames in `evidence/flow/`. In `npm test`. |
| `tests/perf.cjs`, `tests/mix.cjs` | The `?perf=1` frame-time scenes reach their counts; sound levels at the output in the same scenes. |
| `tests/balance.cjs`, `tests/waves.cjs`, `tests/element.cjs` | Outcome per policy; per-wave telemetry; one element compared with and without (`policy@variant`; cells run in parallel). |
| `tests/families.cjs`, `tests/ablate.cjs`, `tests/weapon.cjs` | Every ship against every family's shopper; each item forbidden in turn; a weapon without the shop. |
| `tests/families-merge.cjs` | Joins the chunks of a families table run as jobs (`RAW=1 SEED0=k families.cjs 12 - - ship/shopper`, one job per chunk of seeds) into the table, with a standard error per cell; a cell with seeds missing shows fewer seeds. Chunked and whole runs give the same per-seed waves (checked, s20). |
| `tests/jobs.cjs` | Runs a list of independent jobs (`name<TAB>command` per line) so a long measurement survives being stopped: a job's output is kept only when it ends well, and a rerun skips finished jobs. Use it for anything longer than a few minutes (families tables, ladders per policy). |
| `tests/endless.cjs` | C7: the strongest policies go on past the boss; per seed, the wave lost in, hull and hits per wave (child processes; cap `CAP`, default 40; clears cached in `evidence/endless-cache/`, delete when anything before the boss changes). |
| `tests/traits.cjs` | Each trait alone on a ship against every family's committed shopper (P2's bar). |
| `tests/screen.cjs`, `tests/probe-buy.cjs` | All items judged in one measurement (banned / usual / preferred at random, one regression); one item given free in saved shop states (too noisy to judge on yet). |
| `tests/field-frames.cjs` | Field frames for outside readers (F1, F7, V3): crowd, bell and boss moments picked by a fixed rule from policy runs, replayed in the page (`__test.replay`); `PAIR=1` adds a frame a second before; key in `key.json`. |
| `tests/shop-frames.cjs` | Shop frames sampled by a fixed rule, with a degraded control and the key, for outside readers (A8). |
| `tests/shop-probe.cjs` | Probe for a recorded run: every shop (purse in and out, purchases, DEEPENs, MAIN). |
| `unlocks.js`, `tests/unlocks.cjs` | G3: each ship's achievement (a tracker watches a run; a condition reads its feats) and its measurement: the policies on the first six ships, per condition how many runs meet it (`evidence/n1/unlocks-v*.txt`; 6 minutes). |
| `tests/longgame.cjs` | X4: sequences of runs drawn from the families table (level 0) and N1's levels, with N2's per-ship levels, M1's currency and G3 candidate unlock schemes: runs and hours to the first clear, the ships unlocked, level 5 opened and cleared (25 s). |
| `tests/spiral.cjs`, `tests/mini.cjs` | C5: a hit's chance in the 5 s after a hit against any 5 s (`HITMULT=1`: with a hit taking nothing of the multiplier); C3: the bosses of waves 12 and 16, reached, killed, fight length. |
| `tests/state-probe.cjs` | Probe for a recorded run: the run's state saved where a condition holds (`STATE_WHEN`), to play on from it with a policy on the current rules (s9: the bots cannot reach the late waves on the person's builds, so the person's state is the starting point). Policy `fortress` (s9: FIELD holding the middle; also in `tests/unlocks.cjs`); variant `noBorer`. |
| `PATCH` | `PATCH='{"RAMP0":1.0}'` lays rule constants over `core.js` for any tool that loads `tests/adapter.cjs` (children inherit it): a trial before editing a constant (s10). |
| (20) policies and variants | `famw_<family>_<weapon>`: a family's shopper buying only one of its weapons (E1: which is each family's best, per ship; `tests/families.cjs 8 <ships> <policies>`). Variants `noHound` (A6), `level1` to `level5` (C2), `noUrchin` (milestone 6); the ship-specific one-offs (`ship_<id>_noHound`, `ship_<id>_noUrchin`, `wardenNoBorer` ...) were removed in H3: a ship and an element together are a ship variant plus a kind switched off in the tool (`st.off.<kind>`). |
| Other browsers (H2) | Firefox and WebKit need system libraries this machine lacks (`sudo npx playwright install-deps firefox webkit`); installed with `PLAYWRIGHT_BROWSERS_PATH` set to a writable folder, they still fail to start here. Sizes and pixel density are checked in Chromium by `tests/display.cjs` (window 800x600 to 2560x1440, density 1 to 2, resize while running, both renderers). |
| (milestone 7) `tests/modwave.cjs` | C6: each wave modifier judged on its own wave. A run plays with every modifier on; at each modifier's wave the state is forked and the wave played with and without it by the same family shopper; per family hull lost and coins earned, and whether the best family on the wave changes. Variants `noMods`, `noMod_<id>`. (`families.cjs` also writes each cell's waves per seed, `wses`, so arena and other comparisons can carry a standard error.) |
| (H3) what the tools are | See "Tools kept and probes done" below. |
| `tests/session-probe.cjs` | Probe for `tools/replay-probe.mjs`: a recorded run wave by wave (hull, purse, loadout, hits, shards, purchases, damage by source). |
| `evidence/` | Test output (not tracked). `reports/` holds the tables kept with the game (`ladder.json`, `families.txt`, `ablation.txt`). |

## Tools kept and probes done (H3, 2026-11-25)

**Kept.** In `npm test`: `rules`, `icons`, `events`, `browser` (and `2d`), `input`, `touch`, `remap`, `flow`, `save`,
`lang`. Run by hand at a change or a hand-over: `parity`, `mix`, `display`, `perf`. Policy measurements: `balance`,
`waves`, `element`, `families` (with `families-merge`, `families-best`, `compare-cells`, `jobs`), `ablate`,
`screen`, `probe-buy`, `weapon`, `traits`, `modwave`, `mini`, `spiral`, `endless`, `unlocks`, `longgame`.
Frames for outside readers: `field-frames`, `intent-frames`, `shop-frames`, `shop-intent`. Probes for
`tools/replay-probe.mjs`: `session-probe`, `shop-probe`, `state-probe`. A one-question probe is written for the
question (the history keeps what it found) and goes when the question is answered.

**Removed** (they answered their question; the history has the figures; last in commit `9b6c73d`, recover with
`git show 9b6c73d:docs/swath/tests/<name>.cjs`): `od-probe` (s6, overdrive), `kinds-probe` (s8), `still-probe` (s9),
`split-probe` (s11), `late-probe` (S13-1), `hazard-probe` (s17), `shop-purse-probe` (a narrower `shop-probe`),
`spine-probe` (Z3, Z5), `newitems-probe` and `newitems-frames` (Z1 to Z7), `debut-frames` (Z7), `early-probe` (Z8).

**The adapter** (`tests/adapter.cjs`). Kept: the ladder's 19 policies (Commands), the generated families of
policies (`fam_`, `humfam_`, `solo_`, `fit_`, `pair_`, `pairfit_`, `famw_`, `deep_`, `flat_`, `ban_`, `prefer_`,
`want_`; D4's `duo_` and `fduo_`, about 1,950, only with `DUO=1` in the environment), `strong`, `strong25`, the
`max<Item>` build probes (`maxOver` ...), `fortress`; variants: one per kind switched off (`noLeech` ... `noUrchin`,
`noWard`, `noMini`, `nosep`), `noMods` and `noMod_<id>`, the old rules kept beside the new for comparison
(`oldBorer`, `oldGuard`, `oldSpines`, `oldLoom`, `oldDebut`, `noSpot`, `oldPace`; the rules tests use the switches),
`only_<condition>`, `level1` to `level5`, `ship_<id>`, `start_`, `plus_`, `give_`. Removed (2026-11-25): the
ship-and-kind one-offs (`ship_<id>_noHound`, `ship_<id>_noUrchin`, `wardenNoBorer`, `razorNoBorer`, `anvilNoDome`,
`wardenNoSapper`), `noNew`, and the policies `onlyHoming`, `noHoming`, `onlyFar`, `onlyKeel`, `onlyWeak`,
`fieldSapper`, `fortressBlind`, `fitBlindMark`, `fitBlindUTraps`, `famHoardBlindUTraps`, `famEdgeBlindUTraps`,
`fitNoLeech`, `fitNoDome`, `fitBlind`, `headPlain`, `headAim`, `banHead`, `strongAnvil`, `strongNeedle`. Any of them
is one line again (the options below).

**The bots' options** (`bots.js`). Presets `STRONG` (oracle) and `HUMAN` (human-limited) set the movement:
`hs` (look-ahead horizons, ticks), `margin` (distance kept from a body), `stand`, `standW` (how long and how much
a spot is penalised for standing), `wall` (cost near the edge), `warns` (sees telegraphs before they fire),
`every` (a new input every n ticks), `noise`, `stick` (preference for the held direction). On top:
`greed` (worth of a shard), `hunt` (kinds gone for; `sapper` only when near and while there is a floor), `fit`
(movement follows the loadout: `posts`, `bands`, `aim`, `mines`, `links` are what it sets), `hold` (keep to the
middle, s9), `still` (a bonus for not moving), `ship`. Seeing: `marks`, `loops`, `traps`, `utraps` (each `false`
makes the bot blind to a BORER's mark and burn, LOOM rings, traps, or only the URCHIN's traps). Shopping: `only`,
`want`, `ban`, `pref` (per item: banned or preferred), `wonly` (weapon kinds), `fam` (commit to a family), `deep`,
`shop` (`smart`, `random`, `first`, `none`), `blind` (the situational items valued by fixed weight, A4).

## Commands

From the repository root (a shell whose working directory is `docs/swath` can leave sandbox placeholder dotfiles
in it).

```bash
npm --prefix docs/swath test && npm --prefix docs/swath run test:parity     # before and after any change
npm --prefix docs/swath run test:mix                                       # after any change to sound or to an event
node docs/swath/tests/balance.cjs 12 human,human20,strong10               # quick outcome check (about a minute)
node docs/swath/tests/waves.cjs 8 hunter                                  # where in a run things happen
node docs/swath/tests/element.cjs 12 strong10,hunter noLeech,base         # judge one element
node docs/swath/tests/families.cjs 12                                      # ships x families (3 minutes); HUMAN=1 for the human-limited shoppers
node docs/swath/tests/ablate.cjs 12                                        # before each hand-over
CAP=40 node docs/swath/tests/endless.cjs 12 fam_stream,fitHunter,hunter # C7: how far past the boss (minutes once clears are cached; an hour from scratch)
node docs/swath/tests/traits.cjs 24 anvil,needle all     # every trait x family shopper (50 minutes; baseline cached in evidence/traits/); one trait: replace "all" by its id
node docs/swath/tests/screen.cjs 960                                       # all items at once (9 minutes); SHIP=0 FAM=none for VECTOR, plain
SEED0=1 node docs/swath/tests/element.cjs 96 fitHunter,ban_X,prefer_X base # confirm one item at 96 seeds (about 8 minutes)
node tools/ladder.mjs docs/swath --max-s 1500 --policies idle,circle,greedy,fleer,human,human20,humanHunter,humfam_stream,humfam_blast,humfam_hoard,strong10,hunter,fitHunter,fam_stream,fam_blast,fam_field,fam_edge,fam_hoard,randomShop
node tools/snapshot.mjs docs/swath <label>              # then set BUILD in main.js to <label> BEFORE this
node tools/review-kit.mjs tmp/snapshots/swath/<NN>-<label> --check   # prints the play link
node tools/check-done.mjs docs/swath --stage finished   # at the end of finishing; without --stage until then
node tools/replay.mjs <zip> tmp/snapshots/swath/<build played>      # a session arrives: store it under tmp/playtests/swath/sN/ first
node tools/replay-probe.mjs <zip> tmp/snapshots/swath/<build played> docs/swath/tests/session-probe.cjs
```

## Judging an element

The repository's `AGENTS.md` (stage 2, Content) applies: an element is kept only if it can be seen and a policy
that accounts for it beats one that does not. During development items were judged in batches and content in
milestones (the history, "Judging items in batches"); the methods below come from that work.

- Ask each element three things: can it be seen, does a policy that accounts for it beat one that does not, is
  the game harder or equal with it. Record rejections in the history (TITHE, SHRAPNEL, the first leech and the
  first POST are there).
- Items: several at once with `tests/screen.cjs 960`, then 96 seeds per item (`element.cjs`,
  `fitHunter,ban_X,prefer_X`) where a verdict rests on the size of an effect; 12 seeds per item is too noisy to
  decide on. The screen's "gain if preferred" runs high (its shopper is weaker).
- Enemies, wave and rule changes, traits: one at a time (`tests/element.cjs`, `tests/traits.cjs`).
- 12 seeds separate 2/12 from 8/12 and nothing finer. Do not tune on a difference of one or two clears.
- The policies under-build and under-collect compared with the person (s1, s3). A policy result says an element
  can matter, not how hard the game is.
- A policy that trails is a question, not a fact about balance. "HOARD 2 of 12" was a family whose effects never
  ran (s5); "human-limited 13%" was spawning on the ship (s4). Look at what the runs die of before tuning.
- Anything that stacks or triggers itself needs a bound and a rules test (s1: reach picks; 04: chaining burst;
  12: every size in `famFx` has a cap).
- One new enemy kind per wave at most (a rules test enforces it). Spawns: no gap over 4 s (also a test).

## Adding something to the game

- The fifth place, the group B templates (built 2026-11-17; `npm test` fails until it is done):
  - a weapon: its glyph in `render.js` `GLYPH` (drawn as it looks on the field) and its firing voice in
    `audio.js` `VOICE` (timbre by its first family); its fire takes the family accent by itself (`famIdx` in
    `main.js`, from its tags). Fire that comes from an effect rather than a weapon (a new `src` or bullet `k`)
    needs a row in `main.js` `SRC_FAM`.
  - an item: a row in `render.js` `ITEM_ICON`: the stat glyph it raises, the one it costs, and the condition it
    waits on if any. Use an existing glyph where one fits; a new glyph goes in `GLYPH` (unit box, the ops listed
    there).
  - an enemy kind: its colour (`COL`), `NAMES` and `TOUGH` in `main.js`, a silhouette in both renderers.
  - an event: a row in `tests/events.cjs` (its sounds, what it shows, its class, or the reason it is silent).
  - a family (not planned): its accent in `render.js` `FAM`, in `FKEYS` order.
  - (2026-11-24) any text that explains (a ship's build, a weapon's or item's text, a trait, a modifier, an unlock):
    its Japanese in `lang.js`; `tests/lang.cjs` fails until it is there.
  `tests/icons.cjs` and `tests/events.cjs` check all of these.
- A new weapon, item, enemy or event has to be carried through four places, or it will be invisible or silent:
  the frame description in `main.js` (`arenaFrame`), **both** renderers (`render.js`, `render-gl.js`), a
  response in `react()` with a row in the event table (history, "F2"), and a sound with a class in `audio.js`
  (`tests/mix.cjs` fails when the game asks for a sound the kit lacks). A new tough kind also needs an entry in
  `TOUGH` and `NAMES` in `main.js` (edge marks, the name shown when it hits) and a colour in `render.js`. An item
  judged in a batch may wait for these until it is kept.
- A new part of a family also needs its tag (`tags`), a weight in `ITEM_W` in `bots.js`, and a rules test; a new
  family effect needs a row in the README's family table.
- A new trait needs an entry in `TRAITS` (name, kind, text, and `sign` when it is plainly a plus or a minus on a
  ship card), a rules test, and `tests/traits.cjs` run on it alone. A trait that changes when the guns fire or
  where the ship should stand needs the movement policy to know it (`evalDir`).
- A new ship is one row of `SHIPS` (base stats, traits, start weapons, shop bias, the build in a few words); its
  card is made from the row. Give it a silhouette in `render.js` (`shipPts`; an unknown id gets VECTOR's), then
  run `tests/families.cjs` with and without `NOTRAITS=1` for P6.
- **"The floor"** is an internal word (code, docs, answers): what the ship lays on the ground, i.e. turrets (POST,
  GARRISON), mines (MINE, SOWER, OUTPOST), CROSSLINK's beams and BRAMBLE's thorns (`FLOOR`, `onFloor`, `d.floor`).
  The player never sees it so: on screen the pieces are named ("YOUR TURRETS AND MINES", "... YOU HAVE OUT"), and
  FLOOR appears only in the arena's name OPEN FLOOR (S13-4, 2026-11-19; the arena name is no longer shown since the arenas went, 2026-11-21).
- The person sees 64% of the field at a time (a camera follows the ship at 1.25 times; `?zoom=1` shows all of
  it). The simulated players see all of it. Treat every difficulty figure from them with that in mind (C1).
- A change meant only for drawing or sound must leave `tests/parity.cjs`'s hash unchanged. Record the parity hash
  in the history with each build whose rules changed.

## Handing over a build for play

Tests pass (`test`, `test:parity`, `test:mix`), `BUILD` set to a new label, the measurements the change's tier
asks for (below), README figures and the history updated, snapshot, play link with `?review=1` **and the
path from the repository root for VS Code Live Server** (`tmp/snapshots/swath/<NN>-<label>/index.html?review=1`;
ask the person to open the snapshot, not `docs/swath/`: Live Server reloads the page when a served file changes,
and the review kit names the build from the URL path), download key N. State calibration as the README does
(uncalibrated at promotion: no rung fitted).

### How much to measure before a hand-over: by what the change can reach

A build is handed over when the person asks for one. For a new ship, the ship table on it plus six reference
ships (VECTOR, CINDER, LEDGER, NEEDLE, PEDLAR, SPARK) has served; `ban_X` per new item at 96 seeds stands in for
`ablate.cjs`; 24 to 48 seeds for any comparison a verdict rests on.

The person's decision, 2026-11-17 (raised as "is verification too frequent?"). A play session moves the design
more than a policy figure does, so a build goes out with the checks its change can affect, not every check.

| Tier | The change | Measure |
|---|---|---|
| 1 | Drawing, text or sound only | `test`, `test:parity` (hash unchanged), `test:mix` if sound or an event changed |
| 2 | A rule that does not change combat, income or enemy values (how a purchase is made, what the shop shows) | tier 1, plus a probe of about 8 seeds on the bar the change is for |
| 3 | Combat, economy or enemy values; a wave or a ship | tier 2, plus the ladder (`reports/ladder.json` newer than the sources) |
| 4 | An item or weapon added, removed or reworked | tier 3, plus `ablate.cjs`, and the batch screen for items |

Where a tool requires `reports/ladder.json` to be newer than the sources, a tier-2 build may rerun the ladder with
the main policies only (`human20,humfam_stream,strong10,fitHunter,fam_stream`). A measurement whose answer cannot
change the build is not run.

## When a play session arrives

1. Store the zip under `tmp/playtests/swath/sN/`; `node tools/replay.mjs <zip> tmp/snapshots/swath/<build>`.
2. If it says BUILD NOT VERIFIED because the zip names the build with source `game`, the working copy was played:
   check `core.js`, `main.js`, `bots.js` are byte-identical to the snapshot (`cmp`), copy the snapshot to a
   scratch directory, set `"label"` in its `SNAPSHOT.json` to the bare build name, and replay on that; say so in
   the history (s4 and s5 were done this way; all hashes matched).
3. Probe: `docs/swath/tests/session-probe.cjs` (wave by wave), `shop-probe.cjs` (each shop), and for hits the probes described in the history
   of s4 (what hit, how long it had been on the field, how far from the ship it appeared).
4. The person raises points as questions; answer from the replay or a measurement first, then change the rule,
   record both, and hand over a new build. Each session's history entry says whether the person's build was in
   the family matrix (P7).

Snapshots 01 to 07 and sessions s1 to s3 keep the old name: `tmp/snapshots/gleaner/`, `tmp/playtests/gleaner/`.
From 08 and s4 on: `tmp/snapshots/swath/`, `tmp/playtests/swath/`.

## Things that cost time before

- Headless Chromium draws in software: frame times from `tests/perf.cjs` mean nothing; only the person's
  machine does (`index.html?perf=1`, about 25 s, C copies the figures).
- The sound kit and the particles both use `Math.random`, and whether a sound plays depends on real time: to
  compare screenshots between two builds, seed `Math.random` and switch the audio context off.
- A `//` comment put in the middle of one of `react()`'s long `case` lines cuts off the rest of the line,
  `break` included; the next case then runs too. It happened once (a blast ran on into the hit effect).
- The ladder's default run length (600 s) cuts every run short: always `--max-s 1500`. The full ladder takes
  several minutes; pass `--policies` and leave the build probes out unless they are the question.
- `reports/ladder.json` must be newer than the sources at hand-over, and a partial `--policies` run overwrites it.
- A command put in the background with `&` inside a shell call dies with that call; a `pkill -f` pattern that
  appears in its own command line kills the shell that runs it. Run long jobs as background tasks, and never edit
  `core.js`, `bots.js` or `tests/adapter.cjs` while a measurement that spawns child processes (`families.cjs`,
  `element.cjs`, `ablate.cjs`, `traits.cjs`, `screen.cjs`, `probe-buy.cjs`) is running: each child loads the
  files afresh. `tools/ladder.mjs` loads them once and is safe.
- The rules tests' `foe()` places an enemy exactly where asked after it has appeared (a spawn ring near the ship
  slides away), and an enemy may die on the tick it appears (GUARD): the helper allows for both. The step that
  places it is a tick of play: a gun can fire in it, so clear `st.bullets` before measuring from there.
- Run speed: 85 to 99% of a run is the rules' `step`, not the policy (3 to 5 s a run). The collision grid was 39%
  until it emptied only the cells it filled (2026-11-16); what is left is spread over bullets and enemies.

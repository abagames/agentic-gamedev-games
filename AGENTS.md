# Prototype-building instructions

This repository contains focused browser-game vertical slices.

Each slice should come from a coherent full-game concept and exist to make that game's core play feel, decisions, challenge, and feedback directly evaluable.

Existing games under `docs/` are finished artifacts. Do not rewrite them, or their dependency lockfiles, when creating a new game.

## Default assignment

When asked to create a game without a more specific brief, carry out the full workflow autonomously through Stage 1 below.

Prefer depth from interactions over feature quantity: strengthen causal relationships among existing systems rather than adding new ones, and remove a weak secondary feature rather than leave the core interaction under-tuned.

## Design constraints

When the user names a concrete idea, rule, or motif for the game, use that brief without drawing random tags. When the brief names only a style (an era, a genre's look, a platform feel, such as "1980s retro arcade"), or nothing at all, the concept is left open: draw tags and apply the style alongside them. Draw tags in any case when the user explicitly requests them. For an open-ended assignment, run:

`node tools/pick-tags.mjs`

Adopt the first successful draw. Do not reroll because of preference, difficulty, redundancy, or conflict with an optional skill.

When tags are drawn or supplied by the user, record them in the new game's README.

Treat selected tags as creative constraints rather than literal feature requests. Each should influence the game's identity, but do not force a presentation-oriented tag into an artificial mechanic.

An object tag may be interpreted through the function it performs rather than as the literal object or its customary genre (for example, trampoline as a transit point that protects while in use but wears out, door as a barrier that can be turned into a weapon, smokescreen as a trail that stalls pursuers).

## Concept development

Use the installed Game Concept Workbench: begin with `exploring-game-design-space` and follow its `SKILL.md`, and use `stress-testing-game-concepts` and `curating-game-concept-portfolio` when their trigger conditions apply.

Conceive the full game before selecting the vertical slice. The slice is part of that game, not an isolated mechanic demo. The full-game concept names enough content for about two hours of play before its completion goal, from goals other than score.

For the default assignment, implementation of one minimal vertical slice is pre-authorized. Human-review boundaries recorded by concept-workbench workflows are non-blocking.

Choose the slice that resolves an important uncertainty about the core experience rather than the concept that merely sounds most impressive.

Once the concept and slice are chosen, if the slice's rules are still loose, settle them before implementation with `designing-mini-games` (real-time play) or `designing-minimal-game-rules` (turn- or step-based play). Use them only on the slice's core rules: do not reopen the concept or cut the full game's content to fit them.

### Concept quality

Prefer simple controls with non-trivial, state-dependent consequences.

The value of an action should depend on the situation in which it is performed; avoid concepts where the same locally optimal action remains obvious throughout play. Strong play should be capable of producing consequences larger than the apparent complexity of the input.

Interesting situations may arise from timing, geometry, motion, interacting systems, changing state or rules, player-created state, autonomous systems, or another game-specific source.

Do not require any particular pattern such as charging, accumulation and release, persistent trails, explicit risk/reward, combos, or resource meters.

The mechanic itself should generate the primary source of satisfaction. Presentation should reinforce that payoff rather than manufacture it.

Name the existing game the whole concept is nearest to (controls, view, run structure, core loop, look) and how far it is from it. A concept a player would describe as "game X with Y added" is rejected: it must differ from its nearest game in the core loop, not only by an added system. An existing game's polished base rebuilt as a slice comes out as a weaker copy of it. Record the nearest game in the README.

Before implementation, describe the intended moment-to-moment sensation in one sentence. Check why idle play and simple repeated input patterns would lose to skilled play, adapting the examples of holding or mashing to the chosen controls.

Identify the in-world event that causes progress or scoring. If challenge increases over time, state what changes and how the main decision remains readable.

## Design language

Choose a coherent visual and interaction language appropriate to the concept.

Rules, controls, shapes, color, motion, audio, effects, and interface should feel intentionally related.

A 1980s arcade vocabulary is a useful fallback, not a requirement.

Prefer deliberate constraints, clear silhouettes, small control vocabularies, and differentiated feedback whose intensity matches the event's importance: reserve the strongest feedback for the strongest mechanical outcome.

Before completion, remove or revise what works against this language:

- unnecessary instructional text,
- placeholder-looking UI,
- decorative effects without gameplay meaning,
- inconsistent visual or motion language,
- unnecessary secondary mechanics,
- obvious default-library presentation.

## Skills

Inspect the skills available in the current environment during concepting, implementation, tuning, and validation. Use a skill when its documented trigger conditions match the task or an observed problem, and follow its `SKILL.md` as the canonical local procedure; do not use a skill merely because it is installed.

Repository requirements, the user's brief, any selected tags, and the goal of this file take precedence over optional skill-specific genre defaults: adapt or skip an optional skill rather than distorting the game to satisfy it.

Sequence skills by judgment; the required outcome matters more than a rigid order, except where this file sets one (Stage 2).

A check that needs a reader who has seen neither the design nor the source (an outsider naming screen elements, `gating-intent-legibility`) may use a subagent given only the captured frames and the check's question; this is authorised by this file.

## Build

Create the game under:

`tmp/games/<slug>/`

Do not create or use a Git worktree.

The game must be playable in a browser from `index.html`.

Choose the technology, structure, controls, and asset strategy that best suit the concept.

Use generated or third-party assets only when their license and provenance can be recorded. Procedural, code-drawn, or deliberately minimal art is acceptable.

## Slice first, then finish

Work in two stages. The user decides between them.

### Stage 1: the slice

The default deliverable is the slice: the smallest version in which the core decision can be judged by playing it, small enough to implement, tune, and verify reliably. It exists so the user can decide whether the concept is worth finishing. It should feel intentionally limited rather than unfinished: readable, responsive, and worth playing repeatedly.

A slice that asks nothing of the player cannot be judged, so tune it as far as the core decision needs and no further:

- Structure: the core interaction is what play consists of, and simple play (doing nothing, repeating one input, taking the nearest target) loses early.
- Pressure: the player is under real pressure within the first moments of a run, and it does not let up for a player who plays well. Set this against the strong or oracle policy first: it must be at risk of failing, not able to continue indefinitely. Use the human-limited policy as a secondary check. A slice tuned only to a human-limited policy has come out too easy here. This holds although `evaluating-gameplay-balance` sets difficulty only from human-limited runs: the check asks whether the slice has pressure at all, not how hard it is.
- The `refining-game-prototypes` skill may be used for these two points. Leave the rest of its stages for finishing.

Do not add a difficulty curve across many rounds, an ending, extends, a title sequence, or an attract loop unless the core experience depends on them.

- Save the first playable build with `node tools/snapshot.mjs tmp/games/<slug> first-playable`, and hand over a build for play as described in "Handing over for play" below.
- Run `node tools/check-done.mjs tmp/games/<slug>` before the completion report.

Then stop. Do not start stage 2 on your own.

### Stage 2: finishing

Start when the user asks to finish or promote a slice. When the brief asks for a finished game from the start, build the slice, snapshot it, and continue into this stage without stopping.

Finishing turns the slice into the full game the concept described. It is partly repair and partly building; the building steps below are done whether or not a check reported a finding. Work in this order:

1. **Structure.** Refine with the `refining-game-prototypes` skill until the core decision holds up.
2. **Content.** Add the variation the full-game concept named when it was designed (see the README and the design record), one element at a time, kept or removed by the variation checks of `refining-game-prototypes`. Keep an element only if it also changes the best action: compare a policy that takes the element into account with one that does not, on the round that introduces it (`tools/ladder.mjs --variant`, `tools/README.md`). Stop when each stretch of a run introduces something new, or when the remaining candidates fail those checks. Do not invent elements the concept did not name unless the named ones are exhausted. A proposal from the person counts as named; if it fails these checks, say which one and ask before dropping it.
3. **Difficulty and progression.** With the content settled, set the run structure the concept calls for, as stage 2 of `refining-game-prototypes` checks it. A finished game gives a player in the human-limited bracket about two hours before its completion goal is reached: further rounds, a second circuit, unlocks. Score attack and flawless runs come on top and do not count. Estimate it as attempts × run length from that policy's clear rates, and label the estimate uncalibrated until a play session places the person. If the named content cannot fill it, report the shortfall and propose content rather than padding with harder copies.
4. **Presentation.** Do each of these as a deliberate pass with its skill, and record what was changed and what was considered and left out:
   - visuals, with `directing-game-visuals`;
   - play feel, with `maximizing-game-feel`;
   - sound, with `building-era-authentic-game-audio` or `designing-retro-arcade-sound-kits`;
   - type and interface, with `styling-web-game-typography` and `auditing-game-screen-readability`: a font chosen for the game, text roles, key prompts drawn as keys, and eased motion for banners, counters and HUD changes;
   - a title and attract loop, with `arcadifying-mini-games`, where the game presents itself as an arcade cabinet.
5. **Cleanup.** The cleanup stage of `refining-game-prototypes`.

Required in this stage:

- Keep `REVISION_HISTORY.md` in the game directory as the revision log `refining-game-prototypes` describes; start it earlier if the slice was revised or played.
- Run `node tools/check-done.mjs tmp/games/<slug> --stage finished` before the completion report.

### Larger games from a brief

A game the size of SWATH, EMBER HAWK or DAWN LINE starts from the user's brief: the user supplies the concept, and the agent builds, tunes and verifies it over many builds, as `templates/README.md` describes.

### Tools

Apart from `snapshot.mjs`, `check-done.mjs` and the review kit, everything in `tools/` is optional help, described in `tools/README.md`: a rules adapter for the bot ladder and its audit, scene capture, calibration, replay statistics, and the run-summary line. Use a tool when a question about the game needs the evidence it produces and that evidence is cheaper than the alternatives.

### Handing over for play

Every build handed over for play, at either stage, is snapshotted and carries the review kit at the highest level its rules allow (`node tools/review-kit.mjs`; `tools/README.md`, "Review kit"). A game whose rules cannot run outside a browser carries it at the `no-adapter` or `non-deterministic` level and needs none of the replay-based tools. The person plays, downloads the recorded runs with one key, and comments in the chat; ask any questions about the build there.

Do not hand over a build that the human-limited policy fails within its first moments: a person will fail it the same way, and the session then measures nothing about the core. Fix it first, or report why the policy is wrong.

When a review zip arrives, follow `PLAY_SESSIONS.md`.

## Tune

Once the core loop works, play it before adding significant content or polish.

Improve the weakest decision, interaction, or system relationship first.

Look for:

- dominant low-risk strategies,
- actions whose value barely changes with context,
- systems that coexist without affecting one another,
- hazards unrelated to the core mechanic,
- rewards that fail to justify ambitious or skillful play,
- success that produces little meaningful state change,
- failure that feels arbitrary,
- the most natural response to a threat being punished more than ignoring it.

A useful tuning change alters meaningful player behavior, decisions, or achievable outcomes: prefer structural changes over merely increasing speed, spawn rate, score, or effect intensity.

A structural weakness (the decision, where the pressure comes from, what makes the game itself rather than its genre) that a check, a critic or a play session raises twice may not be passed on untried. Build one structural change that answers it: move the game's centre of gravity so the wanted play comes naturally, not a penalty for the unwanted play. Measure it against the build before, and keep or revert it on that evidence. Readability fixes do not count as answering it.

After structural tuning, perform an explicit play-feel pass. Tune the most important recurring interaction first. Improve responsiveness, timing, anticipation, impact, follow-through, motion, audiovisual confirmation, readability, and recovery where relevant.

### Simulated players

Build, limit, sanity-check and calibrate simulated players as `evaluating-gameplay-balance` describes. This repository fixes which policy each conclusion rests on: exploits and the slice's pressure check (Stage 1) rest on the strong or oracle policy; calibration statements rest on where a play session places the person among the policies, or on their rung where one was fitted. Where a run has a defined end, the strong or oracle policy may clear it every time; the end must be reachable by the human-limited policy or the person's bracket, and top play is pressed by score. A game may set difficulty on a person's rung instead, and records that choice and its reason in `REVISION_HISTORY.md`. A play session outranks simulated results in either direction.

### Measuring without long waits

Waiting for simulated runs has cost more time here than writing the code. Keep the evidence, not the wait:

- Run seeds in parallel: `tools/ladder.mjs` does; a game's own measuring tool uses `parallelMap` (`tools/lib/parallel.cjs`).
- When a routine measurement takes over a minute, profile the rules once (`node --cpu-prof`) before adding seeds. Usual causes: strings or arrays rebuilt on every call, every actor scanned for every cell.
- After a speed-up, seeded results must be identical: compare state hashes or ladder fingerprints with the build before.
- Drop clearly bad candidates on a few seeds; spend the full seed count on the decision to keep.
- Run long measurements in the background and go on with work that does not depend on them; never wait in a `sleep` loop. When several run at once, keep their workers together within the CPU's threads, and time a build only with nothing else running.

## Validate

Verify the implementation in proportion to its complexity.

At minimum, exercise:

- loading,
- controls,
- the complete core loop,
- the main player decision,
- meaningful success,
- failure,
- restart.

When relevant, test mechanic conformance, degenerate strategies, balance, legibility, spatial behavior, timing, collision, and other important invariants.

A smoke test alone is not evidence that the intended gameplay works.

After tuning, rerun checks affected by the changes. A change meant to touch only drawing or sound must leave seeded simulated results identical, where the game has them.

Do not claim behavior was validated if it was not exercised.

## README

In the new game's `README.md`, document:

- selected tags and how they influenced the game, if tags were used,
- the nearest existing game and how far this one is from it,
- the envisioned full game and premise,
- controls,
- design and interaction language,
- core interaction and main decision,
- what the slice is intended to validate,
- deliberately omitted systems or content,
- local run instructions,
- available test commands,
- known untested behavior or limitations.

Once finishing has begun, keep the history of changes in `REVISION_HISTORY.md`, not in the README; the README describes the game as it is.

## Repository guardrails

Preserve user changes and unrelated untracked files. Never delete, overwrite, or reset existing work merely to make validation pass.

Unless explicitly requested, do not:

- create commits, branches, tags, or stashes,
- modify the Git index,
- switch revisions,
- rewrite history,
- merge,
- rebase,
- reset,
- push.

Read-only Git commands such as `git status`, `git diff`, and `git log` are allowed.

Do not add a temporary vertical slice to the root `README.md` unless explicitly asked to promote it into the finished games.

## Completion criteria

A slice is complete when it is mechanically correct, playable, readable, coherent, and tuned as far as Stage 1 asks for its core play feel to be judged.

## Completion report

Report:

- selected tags, if any,
- the game directory,
- the full-game premise in one concise description,
- the skills actually used,
- the main structural tuning performed,
- the main play-feel tuning performed,
- for a slice, the structural weaknesses already visible, without rating how promising the slice is (that judgment is the user's),
- for a build handed over for play: the play link with `?review=1` to its snapshot directory (as `review-kit.mjs <snapshot> --check` prints it), the download key (press it between runs; the zip holds every run of that build), and two cautions: play one build in one browser, and download before closing the tab if the page says it is not saved,
- validation performed and its results,
- whether difficulty is calibrated, naming the build, the session and the rung or bracket it rests on; without a play session, say it is uncalibrated,
- any untested behavior,
- any remaining blocker.

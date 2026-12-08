# Prototype-building instructions

This repository contains focused browser-game vertical slices.

Each slice should come from a coherent full-game concept and exist to make that game's core play feel, decisions, challenge, and feedback directly evaluable.

Existing games under `docs/` are finished artifacts. Do not rewrite them when creating a new game.

## Default assignment

When asked to create a game without a more specific brief, carry out the full workflow autonomously.

Produce the smallest coherent game slice that feels intentional, readable, responsive, and worth playing repeatedly.

Prefer depth from interactions over feature quantity.

## Tracks

There are two tracks. Everything in this file applies to both unless a paragraph names one.

- **Arcade track** (the default): a compact game with a small control vocabulary, whose depth comes from one interaction. Concepts start from drawn tags or the user's brief.
- **Feature track**: a larger game built on two proven genre pleasures, one that asks for a decision (a play core) and one that the player feels while doing it (a sensation core), with authored content such as levels, courses or waves, in whatever rendering the sensation needs, including 3D. SWATH, EMBER HAWK and DAWN LINE under `docs/` show what this track aims at; read their `README.md`, `DESIGN.md` or design documents, and `REVISION_HISTORY.md` before the first feature-track concept of a session.

Use the feature track when the user asks for it, when the brief combines existing genres or games ("A's mechanic with B's feel"), or when it names a scale the arcade track cannot hold (several levels or courses, a long journey, a build that grows over a run, a 3D world). Otherwise use the arcade track.

Both tracks read `TASTE.md`: decisions of taste the author made on earlier games. Meet them unless the brief says otherwise. Do not edit it while making a game: the author's decisions about a game go in that game's own documents, and are raised into `TASTE.md` only as "Keeping this file" in `TASTE.md` describes.

### Scale and verification (feature track)

What limits a feature-track game is not the amount of code. It is how many judgments the person can make by playing, and how much it costs the agent to verify each change. SWATH, EMBER HAWK and DAWN LINE stay inside these bounds; keep a new game inside them unless the brief asks otherwise:

- a run of at most about 30 minutes, played through in one sitting, single player, on one deterministic simulation;
- levels, courses, wave sets, enemies and items built from parameterised parts and procedural generation, keeping one skeleton. About 7 to 10 per kind is the practical ceiling, because each one needs the person to confirm it feels like another place;
- art and sound drawn and generated in code. Character animation, story and cutscenes, hand-designed levels in quantity, recorded music, open worlds and network play are out of scope;
- the person's judgment gathered into a few points per hand-over, never one question per change.

A reference core whose pleasure emerges over hours, such as a network, a campaign or an autonomous world, must be compressed into such a run: its consequences visible within minutes (DAWN LINE puts a whole night's drive into 100 zones of about 10 seconds each). Record the compression in `DESIGN.md`. A core that cannot be compressed is rejected there with the reason, and the concept is built from the other core plus the search, as for a brief that removes an axis.

Each row of `references.csv` names, under `verify`, the least an agent needs to tell whether that core works:

- `numbers`: figures from the rules (kills per second, chains, bot ladders). The agent can verify these alone.
- `frames`: still captures, read by the agent and the critic.
- `motion`: moving play or handling feel (speed, weight, glide, a drift, near misses).
- `audio`: hearing and latency (music sync, rhythm).
- `hours`: pleasure that emerges over long play, or from autonomous actors whose behaviour must be interesting to watch.

For a `motion`, `audio` or `hours` core, hand the person a **feel probe** before building the slice out. It is the smallest build in which that core can be felt: a minute of play, no content beyond what the core needs, snapshotted with the review kit. Ask one question: does it feel as promised. Do not hand over a probe that the human-limited policy fails within its first moments: a person will fail it the same way, and the probe then measures nothing about the core. Fix it first, or report why the policy is wrong. Then stop, as at the end of stage 1. Record the answer in `CRITIQUE.md`, and build the slice only on a yes or on a change the person names. Until then, figures for that core are proxies, not evidence. For an `hours` core, also give the autonomous side its own measures in `DESIGN.md` (how far the front moves, how often a base changes hands, how much happens away from the player) and check them with the bots, since the player's ladder does not measure them.

## Design constraints

When the user names a concrete idea, rule, or motif for the game, use that brief without drawing random tags. When the brief names only a style (an era, a genre's look, a platform feel, such as "1980s retro arcade"), or nothing at all, the concept is left open: draw tags and apply the style alongside them. Draw tags in any case when the user explicitly requests them. For an open-ended assignment, run:

`node tools/pick-tags.mjs`

Adopt the first successful draw. Do not reroll because of preference, difficulty, redundancy, or conflict with an optional skill.

On the feature track, draw reference cores instead of tags when the concept is open:

`node tools/pick-references.mjs`

It draws one play core and one sensation core from `references.csv`. The same rule holds: adopt the first successful draw. A brief that already names genres or games to combine is used as given, with no draw.

Before designing from a reference core, research it by web search: what its pleasure is, its controls, and its contact and failure rules, not only its rewards. A search that says nothing about a rule does not show the rule is absent. Take mechanics and techniques only. The title, names, characters, places, art, music and look are the game's own (see the rule against recreating an existing game).

When tags or references are drawn or supplied by the user, record them in the new game's README.

Treat selected tags as creative constraints rather than literal feature requests. Each should influence the game's identity, but do not force a presentation-oriented tag into an artificial mechanic.

An object tag may be interpreted through the function it performs rather than as the literal object or its customary genre (for example, trampoline as a transit point that protects while in use but wears out, door as a barrier that can be turned into a weapon, smokescreen as a trail that stalls pursuers).

## Concept development

Use the installed Game Concept Workbench.

Begin with `exploring-game-design-space` and follow its `SKILL.md`.

Use `stress-testing-game-concepts` and `curating-game-concept-portfolio` when their documented trigger conditions apply.

Conceive the full game before selecting the vertical slice.

For the default assignment, implementation of one minimal vertical slice is pre-authorized. Human-review boundaries recorded by concept-workbench workflows are non-blocking.

Choose the smallest slice that resolves an important uncertainty about the core experience rather than the concept that merely sounds most impressive.

On the feature track the concept is chosen by the person, from pitches:

1. Run `exploring-game-design-space` on the question the two cores leave open (SWATH's `DESIGN_SEARCH.md`: what makes where you fly matter, when the guns aim themselves), at the reduced budget the skill allows when a brief removes most axes. The cores fix the genre; the search looks for this game's hook.
2. Write three pitches in `PITCHES.md` (`templates/feature/PITCHES.md`) that go in clearly different directions. Each has a hook that passes the test below, a pillar sentence, the look, and what the first minute of play would be.
3. Hand the pitches over and stop. This boundary blocks, unlike the concept workbench's review boundaries: the person's choice of concept is the judgment agents are weakest at, and a pitch costs far less than a game. The person may pick one, combine them, or reject all three; on a rejection, search again and write three new ones.

**The hook test.** A hook is the one thing a player would tell a friend about the game. Write it in one sentence, then strike everything the genres of both cores already share (auto-fire in an arena shooter, rings to fly through in a flight game, a timer in a microgame run): what remains must still be a game. It must be a rule or system, not a theme, a setting or a look. Search for games that already have it, and record what you found. A pitch whose hook is only "core A combined with core B", or that an existing game already has, is rejected before it is shown.

**The whole-game test.** A new hook on a familiar game is still that game. For each pitch, name the existing game that the whole of it is nearest to, comparing the controls, the view and screen shape, the run structure, the core loop and the look, and say how far it is from that game in each. A pitch that a player would describe as "game X with Y added" is rejected before it is shown: it must differ from its nearest game in the core loop, not only by an added system. An existing game's polished base rebuilt by an agent comes out as a weaker copy of it.

After the choice, write `DESIGN.md` from `templates/feature/DESIGN.md`: the pillar sentence, the hook and its search, the research, both cores, how they meet, the run structure, the content plan for the full game, the look, the technology, and a check against `TASTE.md`.

### Concept quality

Prefer simple controls with non-trivial, state-dependent consequences.

The value of an action should depend on the situation in which it is performed. Strong play should be capable of producing consequences larger than the apparent complexity of the input.

Interesting situations may arise from timing, geometry, motion, interacting systems, changing state or rules, player-created state, autonomous systems, or another game-specific source.

Do not require any particular pattern such as charging, accumulation and release, persistent trails, explicit risk/reward, combos, or resource meters.

Avoid concepts where the same locally optimal action remains obvious throughout play.

The mechanic itself should generate the primary source of satisfaction. Presentation should reinforce that payoff rather than manufacture it.

On the feature track the sensation core is part of the mechanic, not presentation: mass, destruction, speed, a journey, visible growth. It qualifies when the player's actions cause it and its size can be measured, from the rules or the renderer (kills per second, volume destroyed, speed, seconds from first sight of a place to arriving there). Give it target figures in `DESIGN.md`. Build it at full size in the slice, as early as the decision, and check the figures as the decision's figures are checked. A sensation that only grows late fails the slice the same way a decision that only appears late does.

Before implementation, describe the intended moment-to-moment sensation in one sentence. Check why idle play and simple repeated input patterns would lose to skilled play, adapting the examples of holding or mashing to the chosen controls.

Identify the in-world event that causes progress or scoring. If challenge increases over time, state what changes and how the main decision remains readable.

## Design language

Choose a coherent visual and interaction language appropriate to the concept.

Rules, controls, shapes, color, motion, audio, effects, and interface should feel intentionally related.

A 1980s arcade vocabulary is a useful fallback, not a requirement. On the feature track, choose the rendering the sensation core needs (Canvas 2D, WebGL2, a vendored three.js with its license recorded).

On the feature track the look is decided with the concept, in `DESIGN.md`, not left to finishing. Choose a style that code can render with quality and that carries the sensation: neon vector lines (SWATH), voxels at a low resolution (EMBER HAWK), a neon wireframe world (DAWN LINE), flat colour shapes, dot art at a fixed low resolution, or another style with as definite a rule. Avoid generic flat-shaded low-poly models and default materials: they read as a placeholder. Use `directing-game-visuals` from the feel probe on, not only at finishing. Before each hand-over, put captured frames beside the `screenshot.gif` of SWATH, EMBER HAWK and DAWN LINE: they set the lowest acceptable standard of finish. Record the comparison in `CRITIQUE.md`. Keep the rules in a module that runs under Node, deterministic for a seed, so that the bots and replays still work.

Prefer deliberate constraints, clear silhouettes, small control vocabularies, little explanatory UI, and differentiated feedback.

Avoid generic prototype presentation and decorative effects without gameplay meaning. Effects that carry a measured sensation core have gameplay meaning.

## Skills

Inspect the skills available in the current environment during concepting, implementation, tuning, and validation.

Use a skill when its documented trigger conditions match the task or an observed problem. Follow its `SKILL.md` as the canonical local procedure.

A check that needs a reader who has seen neither the design nor the source (an outsider naming screen elements, `gating-intent-legibility`) may use a subagent given only the captured frames and the check's question; this is authorised by this file. So may the critic of "Self-critique" below.

Do not use skills merely because they are installed.

Repository requirements, the user's brief, any selected tags, and the goal of this file take precedence over optional skill-specific genre defaults.

Adapt or skip an optional skill rather than distorting the game to satisfy it.

Use judgment about sequencing. The required outcome matters more than a rigid universal order.

## Build

Create the game under:

`tmp/games/<slug>/`

Do not create or use a Git worktree.

The game must be playable in a browser from `index.html`.

Choose the technology, structure, controls, and asset strategy that best suit the concept.

Do not modify an existing game or its dependency lockfile.

Use generated or third-party assets only when their license and provenance can be recorded. Procedural, code-drawn, or deliberately minimal art is acceptable.

## Slice first, then finish

Work in two stages. The user decides between them.

### Stage 1: the slice

The default deliverable is the slice: the smallest version in which the core decision can be judged by playing it. It exists so the user can decide whether the concept is worth finishing.

A slice that asks nothing of the player cannot be judged, so tune it as far as the core decision needs and no further:

- Structure: the core interaction is what play consists of, and simple play (doing nothing, repeating one input, taking the nearest target) loses early.
- Pressure: the player is under real pressure within the first moments of a run, and it does not let up for a player who plays well. Set this against the strong policy first: it must be at risk of failing, not able to continue indefinitely. Use the human-limited policy as a secondary check. A slice tuned only to a human-limited policy has come out too easy here.
- The `refining-game-prototypes` skill may be used for these two points. Leave the rest of its stages for finishing.

Do not add a difficulty curve across many rounds, an ending, extends, a title sequence, or an attract loop unless the core experience depends on them.

On the feature track the slice comes after the person's choice among the pitches and after any feel probe that "Scale and verification" requires, and is one representative stretch of the full game: the first level, a lap of one course, or the first waves up to the point where the build starts to grow. In that stretch both cores are present at full size, and the critique rounds of "Self-critique" have been run. A slice that shows the decision while the promised sensation is still small cannot be judged, because the sensation is half of what is being judged.

- Save the first playable build with `node tools/snapshot.mjs tmp/games/<slug> first-playable`, and hand over a build for play as described in "Handing over for play" below.
- In the completion report, list the structural weaknesses that remain. Do not rate how promising the slice is; that judgment is the user's.
- State that difficulty is uncalibrated until a play session exists.
- Run `node tools/check-done.mjs tmp/games/<slug>` before the completion report (with `--track feature` on the feature track).

Then stop. Do not start stage 2 on your own.

### Self-critique

On the feature track, before a build is handed over for play, run critique rounds. A feel probe ("Scale and verification") needs none: it asks the person one question the critic cannot answer. On the arcade track they are optional. Each round:

1. Capture what a player would see: frames or short clips of the moments that carry the pillar, from a simulated run (`tools/shots.mjs` or the game's own capture tool), and the figures for both cores.
2. Give the critic, a subagent that has seen neither the source nor the design documents, only these: the captures, the figures, the pillar sentence, `TASTE.md`, and the prompt in `templates/feature/CRITIC_PROMPT.md`.
3. Decide each finding: fix it and show the measure that changed, test it and reject it with the evidence, reject it with a reason, or leave it as a question for the author. Record the round in `CRITIQUE.md` (`templates/feature/CRITIQUE.md`).

A structural finding (the decision, where the pressure comes from, what makes the game itself rather than its genre) that the critic raises in two rounds may not be passed on untried. Before the hand-over, build one structural change that answers it: move the game's centre of gravity so the wanted play comes naturally, not a penalty for the unwanted play. Measure it against the build before, and keep or revert it on that evidence. Only then may it go to the author as a question, together with what the change showed. Readability fixes do not count as answering a structural finding. When the critic says the build looks like an existing game, that is a structural finding from its first round: answer it as the whole-game test asks, or record why the resemblance is only on the surface.

Stop after three rounds per hand-over, or earlier when a round brings nothing to fix. The critic's findings are hypotheses: a play session outranks them, and they are never evidence of how a person will feel. Questions of look and feel that neither the figures nor the critic can settle go into the completion report as questions for the author, with the options.

Build a substantial batch before handing over (the critique rounds, then the next items of the plan), and do not hand over every small change.

### Stage 2: finishing

Start when the user asks to finish or promote a slice. When the brief asks for a finished game from the start, build the slice, snapshot it, and continue into this stage without stopping.

Do not stop to ask which option to take. Choose, proceed, and record the options not taken. Ask only before an irreversible or outward-facing action.

Finishing turns the slice into the full game the concept described. It is partly repair and partly building; the building steps below are done whether or not a check reported a finding. Work in this order:

1. **Structure.** Refine with the `refining-game-prototypes` skill until the core decision holds up. Weaknesses in the core decision that the slice report listed are dealt with here, not carried forward.
2. **Content.** Add the variation the full-game concept named when it was designed (see the README and the design record), one element at a time. Keep an element only if its effect can be seen on screen, it changes the best action, and it is not the ordinary game with pressure removed; otherwise remove it and record why. Measure "changes the best action" by comparing a policy that takes the element into account with one that does not, on the round that introduces it (`tools/ladder.mjs --variant`, `tools/README.md`). Stop when each stretch of a run introduces something new, or when the remaining candidates fail those tests. Do not invent elements the concept did not name unless the named ones are exhausted. A proposal from the person counts as named; if it fails these tests, say which one and ask before dropping it.
3. **Difficulty and progression.** With the content settled, set the run structure the concept calls for and nothing it does not: a defined end where a run is meant to end, at most one new element per round, and a lives and extend economy where the game has lives.
4. **Presentation.** Do each of these as a deliberate pass, with the named skill, and record what was changed and what was considered and left out:
   - visuals, with `directing-game-visuals`: protagonist, danger, and reward tell apart at a glance; text and actors are large enough to carry the action;
   - play feel, with `maximizing-game-feel`: list every important event and give each a response or an explicit "none";
   - sound, with `building-era-authentic-game-audio` or `designing-retro-arcade-sound-kits`: a complete event kit, a decision on music with its reason, and levels measured at the output;
   - a title and attract loop where the game presents itself as an arcade cabinet.
   Presentation changes must leave seeded simulated results identical.
5. **Cleanup.** The cleanup stage of `refining-game-prototypes`.

Required in this stage:

- Keep `REVISION_HISTORY.md` in the game directory (start it earlier if the slice was revised or played): the intent, each finding with its cause and evidence, what was tried and not adopted, and what was never measured.
- State whether difficulty is calibrated, naming the build, the play session and the rung or bracket it rests on. Without a session, say it is uncalibrated.
- Run `node tools/check-done.mjs tmp/games/<slug> --stage finished` before the completion report (with `--track feature` on the feature track).

On the feature track, finishing also:

- builds the content plan of `DESIGN.md` under the content tests of step 2. A level, course or wave set counts as one element. It keeps the game's skeleton and must feel like another place through what it changes in play and on the ground, not through colour. Write `CONTENT_AUTHORING.md` (`templates/feature/CONTENT_AUTHORING.md`) when the second element of a kind is built, from what the first taught;
- keeps `HANDOFF.md` (`templates/feature/HANDOFF.md`) current, so that a new session can take over: present state, baselines, the author's decisions for this game, plan, open questions;
- runs the critique rounds before each hand-over;
- may run over many builds and sessions. When the user promotes the game to `docs/<slug>/` to keep developing it there, give it its own `AGENTS.md` from `templates/feature/GAME_AGENTS.md`.

### Tools

Apart from `snapshot.mjs`, `check-done.mjs` and the review kit, everything in `tools/` is optional help, described in `tools/README.md`: a rules adapter for the bot ladder and its audit, scene capture, calibration, replay statistics, and the run-summary line. Use a tool when a question about the game needs the evidence it produces and that evidence is cheaper than the alternatives. A game whose rules cannot run outside a browser still carries the review kit, at the `no-adapter` or `non-deterministic` level, and needs none of the replay-based tools. `ladder.mjs --compare` compares results only; whether recorded replays stay valid is decided by state hashes.

### Handing over for play

Every build handed over for play, at either stage, is snapshotted and carries the review kit at the highest level its rules allow (`node tools/review-kit.mjs`; `tools/README.md`, "Review kit"). At the `replay` level, the rules compute sin, cos, atan2, hypot, pow, exp and other engine-dependent Math functions deterministically, as that section describes. The person plays, downloads the recorded runs with one key, and comments in the chat; ask any questions about the build there.

When a review zip arrives:

- Store it under `tmp/playtests/<slug>/<session>/`. Play data stays under `tmp/` unless the person asks.
- Run `tools/replay.mjs` on the snapshot it names. A desynchronised replay is reported and not used as evidence. A zip of a build already played repeats the earlier runs; pass the earlier zips with `--exclude`.
- Read the runs together with the person's comments, on the build that was played, with `refining-game-prototypes` (play input) and `evaluating-gameplay-balance` (calibration). Place the person between the existing policies with `tools/replay-stats.mjs`. Fit a rung to how they play (check it with `--fit`, carry it into the current `tests/adapter.cjs` named for the person and session) only when a difficulty decision depends on where they sit and the existing policies do not bracket them closely enough; stop after three attempts and record the fit and where it is off. For questions the figures do not answer, use `tools/replay-probe.mjs`.
- Record the session in `REVISION_HISTORY.md` once it exists: the build, the findings, where the person sits among the policies (and any fit's `k/n` and where it is off), and what was done with each proposal.
- At the slice stage, act only on findings about the core decision, within the slice's tuning limits, and record proposals as held for finishing. Then stop.

## Tune

Once the core loop works, play it before adding significant content or polish.

Improve the weakest decision, interaction, or system relationship first.

Prefer strengthening causal relationships among existing systems over adding new systems.

Look for:

- dominant low-risk strategies,
- actions whose value barely changes with context,
- systems that coexist without affecting one another,
- hazards unrelated to the core mechanic,
- rewards that fail to justify ambitious or skillful play,
- success that produces little meaningful state change,
- failure that feels arbitrary,
- the most natural response to a threat being punished more than ignoring it.

Prefer structural changes over merely increasing speed, spawn rate, score, or effect intensity.

A useful tuning change should alter meaningful player behavior, decisions, or achievable outcomes.

### Simulated players

Build, limit, sanity-check and calibrate simulated players as `evaluating-gameplay-balance` describes, and state which policy each conclusion rests on. This repository fixes which: exploits and the slice's pressure check rest on the strong or oracle policy; calibration statements rest on where a play session places the person among the policies, or on their rung where one was fitted. The pressure check holds although the skill sets difficulty only from human-limited runs: it asks whether the slice has pressure at all, not how hard it is. Where a run has a defined end, the strong or oracle policy may clear it every time; the end must be reachable by the human-limited policy or the person's bracket, and top play is pressed by score. A game may set difficulty on a person's rung instead, and records that choice and its reason in `REVISION_HISTORY.md`. A play session outranks simulated results in either direction.

After structural tuning, perform an explicit play-feel pass.

Tune the most important recurring interaction first. Improve responsiveness, timing, anticipation, impact, follow-through, motion, audiovisual confirmation, readability, and recovery where relevant.

Reserve the strongest feedback for the strongest mechanical outcome.

## Remove generic prototype artifacts

Before completion, remove or revise:

- unnecessary instructional text,
- placeholder-looking UI,
- decorative effects without gameplay meaning,
- inconsistent visual or motion language,
- unnecessary secondary mechanics,
- effects whose intensity does not match event importance,
- obvious default-library presentation.

The slice should feel intentionally limited rather than unfinished.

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

Before trusting simulated-player results, run the sanity checks of `evaluating-gameplay-balance` on the simulated players themselves.

After tuning, rerun checks affected by the changes. A change meant to touch only drawing or sound must leave seeded simulated results identical, where the game has them.

Do not claim behavior was validated if it was not exercised.

## README

In the new game's `README.md`, document:

- selected tags and how they influenced the game, if tags were used,
- on the feature track, the reference cores (drawn or from the brief), the hook and the search behind it, the nearest whole game and how far this one is from it, the pitch the person chose, what was taken from each core, and what is the game's own,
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

Treat the deliverable as a vertical slice of a conceived game, not an isolated mechanic demo.

Keep it small enough to implement, tune, and verify reliably. On the feature track the game may grow large over many builds; keep each build's change small enough to verify.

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

The prototype is complete when the smallest intended experience is mechanically correct, playable, readable, coherent, and sufficiently tuned for its core play feel to be judged.

Prefer removing a weak secondary feature over leaving the core interaction under-tuned.

## Completion report

Report:

- selected tags or reference cores, if any, and the track,
- the game directory,
- the full-game premise in one concise description,
- the skills actually used,
- the main structural tuning performed,
- the main play-feel tuning performed,
- on the feature track, the hook, the sensation figures against their targets, the frames beside the three games' screenshots, the critique rounds and what was done with each finding (structural changes tried, with their figures), and the questions of taste left for the author; when stopping at the pitches, the three pitches and their hook searches instead,
- for a slice, the structural weaknesses already visible,
- for a build handed over for play: the play link with `?review=1` to its snapshot directory (as `review-kit.mjs <snapshot> --check` prints it), the download key (press it between runs; the zip holds every run of that build), and two cautions: play one build in one browser, and download before closing the tab if the page says it is not saved,
- validation performed and its results,
- whether difficulty is calibrated, naming the build, the session and the rung or bracket,
- any untested behavior,
- any remaining blocker.

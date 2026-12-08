# Play sessions

What to do when a review zip arrives (AGENTS.md, "Handing over for play"). The tools named here are
described in `tools/README.md`, "Review kit".

- Store it under `tmp/playtests/<slug>/<session>/`. Play data stays under `tmp/` unless the person asks.
- Run `tools/replay.mjs` on the snapshot it names. A desynchronised replay is reported and not used as evidence. A zip of a build already played repeats the earlier runs; exclude them as `tools/README.md` describes.
- Read the runs together with the person's comments with `refining-game-prototypes` (play input) and `evaluating-gameplay-balance` (calibration). Place the person between the existing policies with `tools/replay-stats.mjs`. Fit a rung to how they play (check it with `--fit`, carry it into the current `tests/adapter.cjs` named for the person and session) only when a difficulty decision depends on where they sit and the existing policies do not bracket them closely enough; stop after three attempts and record the fit and where it is off. For questions the figures do not answer, use `tools/replay-probe.mjs`.
- Record the session in `REVISION_HISTORY.md` once it exists, as `refining-game-prototypes` describes, adding any fit's `k/n` and where it is off.
- At the slice stage, act only on findings about the core decision, within the slice's tuning limits, and record proposals as held for finishing. Then stop.

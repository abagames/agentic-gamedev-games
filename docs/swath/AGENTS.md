# SWATH: where this game lives

SWATH (working title GLEANER until 2026-11-14) was developed in place under `docs/swath/` on the `swath` branch
and promoted to `main` as one squashed commit on 2026-11-27 (the person's decision). It is a finished game in the
repository's sense; change it only when the person asks. Further work is committed on `main` under `docs/swath/`.

The repository's `AGENTS.md` applies as written, with `docs/swath` in place of `tmp/games/<slug>`, and with these
differences:

- Do not edit the repository's `AGENTS.md` to record them.
- Commit only when asked, staging only `docs/swath` (and the root `.gitignore` or `README.md` when they change for
  this game). Push only when asked.
- `WORKING.md` is how work is done here: files, commands, the bots' options, adding something to the game,
  hand-overs and play sessions. Read it before changing the game. History is in `REVISION_HISTORY.md`.
- The development backlog (`BACKLOG.md`, `BACKLOG_PENDING.md`, `BACKLOG_DONE.md`, `BACKLOG_META.md`,
  `BACKLOG_PRESENTATION.md`) was removed at promotion; it and the 58 development commits are on the local `swath`
  branch (not pushed): `git show swath:docs/swath/BACKLOG_PENDING.md`. Open points at promotion are listed in the
  README, "Known weaknesses and untested behaviour".
- Not tracked: `evidence/` (test output), snapshots (`tmp/snapshots/swath/`, from 08) and play data
  (`tmp/playtests/swath/`). Builds 01 to 07 and sessions s1 to s3 are under the old name in
  `tmp/snapshots/gleaner/` and `tmp/playtests/gleaner/`. They exist only locally. `tmp/games/gleaner/` is the copy
  from before the move; do not work there.
- Run commands from the repository root (`npm --prefix docs/swath test`, `node tools/... docs/swath`); a shell
  whose working directory is `docs/swath` can leave sandbox placeholder dotfiles in it.

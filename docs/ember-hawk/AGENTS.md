# EMBER HAWK: where it lives and how to work on it

Copied from `tmp/ember-hawk/` (former title 焦土ボクセル, "Scorched-Earth Voxel"; slug `shodo-voxel`) and developed inside `docs/ember-hawk/` on the `ember-hawk` branch, then squashed onto main as one commit (the branch is kept locally as the record of its commits and is not pushed). Work now continues on main. `tmp/ember-hawk/` is the copy from before the move; do not work there.

A new session reads `HANDOFF.md` first.

## Language

- The documents are in English (the author's decision). Conversation with the author is in Japanese.
- Code comments, the output of the tools, the text of `sfx.html`, and the section names in the code (`SECTIONS`) are in Japanese. The table in `HANDOFF.md`, "Terms", gives the English terms the documents use for them.
- The author's remarks are quoted in English translation. The Japanese originals are in the documents as of commit `591e903`; remarks made before that commit can be looked up there.

- Do not write references or URLs in the documents (the author's instruction). Write what was found, not where.

## Relation to the root `AGENTS.md`

This game is an exception to the rule that treats everything under `docs/` as finished. Do not edit the root `AGENTS.md`. Where they differ, this document and `HANDOFF.md` take precedence.

- Not applied here: the rule against rewriting games under `docs/`, the `tmp/games/<slug>/` location, drawing tags, the concept-development steps, and the root `tools/` (`snapshot.mjs`, `check-done.mjs`, `replay.mjs` and so on). Use the `tools/` in this directory.
- Do not touch the other games under `docs/` or the root `README.md` unless told to.

## git

- Commit only when asked, staging only `docs/ember-hawk` (and the root `README.md` when told to change it). Push only when asked: a push of main publishes the game through GitHub Pages.
- Not tracked (`.gitignore`): `snapshots/` and `playtests/` (they exist only locally; once deleted they cannot be recovered), `reports/`, `shots/` and `smoke.png` (the tools make them again).
- The tools read `snapshots/` and `playtests/` (C1 of `tools/sfx-test.cjs` reads `snapshots/ember-hawk/51-bonus2/`; a replay needs the build that was played).

## Commands

Run from the repository root, as `node docs/ember-hawk/tools/<tool>.cjs`. Do not `cd` into `docs/ember-hawk` (the sandbox can leave an empty `.claude/` there). Run the checks one at a time, not side by side.

## Writing `REVISION_HISTORY.md`

- **Put no date or time in a new record** (the author's instruction). A heading holds only the build's name and its state (example: `## 10-label (played once)`). The text does not use dates or times of day either; show order by build name and session name (`s1` and so on).
- Times within the game ("at 195 s" and so on) and durations may be written.
- The file name of a recorded zip contains a date and time, so do not write it; point to its place, `playtests/<label>/<session>/`.

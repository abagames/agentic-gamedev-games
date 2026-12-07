# <TITLE>: where it lives and how to work on it

Copy to the game directory as `AGENTS.md` when the game is promoted to `docs/<slug>/` and developed there, as
SWATH, EMBER HAWK and DAWN LINE were. A new session reads `HANDOFF.md` first.

## Relation to the root `AGENTS.md`

This game is an exception to the rule that treats everything under `docs/` as finished. Do not
edit the root `AGENTS.md`. Where they differ, this document and `HANDOFF.md` take precedence.

- Not applied here: <list, e.g. the `tmp/games/<slug>/` location, drawing tags or references>.
- Still applied: `TASTE.md` and the self-critique step.
- Do not touch the other games under `docs/` or the root `README.md` unless told to.

## Hard rules

- Never recreate an existing game: <the references>, their names, characters, levels, art, music or
  recognisable look are not used. Mechanics and techniques may be taken.
- <The author's fixed conditions for this game.>
- Language: talk to the author in <language>; documents, code and commit messages in <language>.
- No dates or times in Markdown files.

## git

Commit only when asked, staging only `docs/<slug>`. Push only when asked: a push of main publishes
the game through GitHub Pages. Not tracked: <snapshots, playtests, reports, shots>.

## Layout and commands

| Path | Role |
|---|---|

Run every command from the repository root; do not `cd` into the game directory.

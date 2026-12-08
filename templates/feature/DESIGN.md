# <TITLE> design

Why the game works the way it does. Written before the first line of code and kept current: when
a rule changes, change its section here and record the change in `REVISION_HISTORY.md`.

## 0. Pillar

- **Sentence.** One sentence: what the player does and what they feel while doing it.
  (DAWN LINE: "steer a ship that keeps getting faster through one long night journey, where places
  seen ahead are places you will drive through".)
- **Brief or draw.** The user's brief, or the two cores from `tools/pick-references.mjs`, verbatim.
- **Hook.** The chosen pitch's hook (`PITCHES.md`), what was struck from it as genre norms, and the
  search showing no game already has it, and the nearest whole game with how far this one is from
  it. Everything below serves the hook.
- **Not this game.** The one or two things a player of the genre would expect and this game does not
  do, and why (SWATH: no enemy bullets; DAWN LINE: no route choice).

## 1. Research

For each reference core: what the genre's pleasure is, its contact and failure rules, its controls,
and what players praise and complain about. Searched, not recalled (state what a search could not
settle). Write what was found, not where.

Taken: mechanics and techniques only, listed. Our own: title, names, characters, places, art,
music, look. Nothing here names a game's characters, levels or assets as something to reproduce.

## 2. The play core (the decision)

- The recurring decision, and the state it depends on.
- Why idle play, one repeated input, and always taking the nearest target lose, for these controls.
- The in-world event that scores or progresses.
- Present from the first call: how the best and the simple policies differ in the first 30 s.

## 3. The sensation core (the spectacle the player causes)

- **Verify.** The `verify` value of each core (`references.csv`, or judged the same way for a
  brief). For `motion`, `audio` or `hours`: what the feel probe contains, and its result.

- What the player should feel, at what size, and which of their actions causes it.
- **Measures:** the figures that show its size from the rules or the renderer, with targets
  (SWATH: kills per second, wave 1 → last; EMBER HAWK: volume destroyed per minute;
  DAWN LINE: seconds from first sight of a landmark to passing it).
- How it grows over a run without hiding the decision.

## 4. How the two cores meet

Where the sensation feeds the decision and the decision feeds the sensation. If they can be
separated without either noticing, the concept is two games; fix that here before building.

## 5. Run structure

Length of a run (at most about 30 minutes, played in one sitting: AGENTS.md, "Scale and
verification"), its stretches (waves, levels, laps, zones), the end, lives or energy, what rises
and what stays readable.

**Compression.** For a core whose pleasure emerges over hours: how its consequences become visible
within minutes. If it cannot be compressed, say so here and reject the core (see "Rejected").

## 6. Content plan

Built from parameterised parts and generation on one skeleton, about 7 to 10 elements per kind at
most; no hand-designed levels in quantity, character animation, story or recorded music. The parts
first: what each element is made of. Then the variation the full game needs, one line per element: what it is, which stretch introduces it,
what it changes in the best action, and how big its on-screen effect is (pixels, seconds).
Order of building. Elements that fail `AGENTS.md`'s content tests are moved to "Rejected" with the
reason, not deleted.

## 7. Look

The style (AGENTS.md, "Design language": one that code renders with quality, with a definite rule,
not generic flat-shaded low-poly), its palette roles (player, danger, reward, ground), how it
carries the sensation core, and how the look changes across the content. Name the capture that will
be compared with the `screenshot.gif` of SWATH, EMBER HAWK and DAWN LINE before each hand-over.

## 8. Technology

Rendering (Canvas 2D, WebGL2, three.js vendored with its license), the split between the rules
(runnable under Node, deterministic for a seed) and the browser code, and the test hooks.

## 9. Taste check

Each line of `TASTE.md` that bears on this design, and how the design meets it or why the brief
overrides it.

## Rejected

Ideas and elements considered and not built, each with its reason.

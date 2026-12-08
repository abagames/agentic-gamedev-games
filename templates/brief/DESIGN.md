# <TITLE> design

Why the game works the way it does. Written from the user's brief before the first line of code, and
kept current: when a rule changes, change its section here and record the change in
`REVISION_HISTORY.md`.

## 0. Pillar

- **Brief.** The user's brief, verbatim, and every later request that changed it.
- **Sentence.** One sentence: what the player does and what they feel while doing it.
  (DAWN LINE: "steer a ship that keeps getting faster through one long night journey, where places
  seen ahead are places you will drive through".)
- **What sets it apart.** The one thing a player would tell a friend about it, after striking what
  the genres it draws on already share; and the existing game the whole of it is nearest to (controls,
  view, run structure, core loop, look) with how far it is from that game.
- **Not this game.** The one or two things a player of the genre would expect and this game does not
  do, and why (SWATH: no enemy bullets; DAWN LINE: no route choice).

## 1. Research

For each game or genre the brief names: its pleasure, its contact and failure rules, its controls,
and what players praise and complain about. Searched, not recalled (state what a search could not
settle). Write what was found, not where.

Taken: mechanics and techniques only, listed. Our own: title, names, characters, places, art,
music, look. Nothing here names a game's characters, levels or assets as something to reproduce.

## 2. The decision

- The recurring decision, and the state it depends on.
- Why idle play, one repeated input, and always taking the nearest target lose, for these controls.
- The in-world event that scores or progresses.
- Present from the first call: how the best and the simple policies differ in the first 30 s.

## 3. The sensation (what the player causes and feels)

- What the player should feel, at what size, and which of their actions causes it.
- **Measures:** the figures that show its size from the rules or the renderer, with targets
  (SWATH: kills per second, wave 1 → last; EMBER HAWK: volume destroyed per minute;
  DAWN LINE: seconds from first sight of a landmark to passing it).
- How it grows over a run without hiding the decision.

## 4. How the decision and the sensation meet

Where the sensation feeds the decision and the decision feeds the sensation. If they can be
separated without either noticing, the concept is two games; fix that here before building.

## 5. Run structure

Length of a run (SWATH, EMBER HAWK and DAWN LINE each run about 20 to 30 minutes in one sitting), its
stretches (waves, levels, laps, zones), the end, lives or energy, what rises and what stays readable.

## 6. Content plan

The parts first: what each element is made of, on one skeleton (the three games build levels,
courses and waves from parameterised parts and generation, about 7 to 10 per kind). Then one line
per element: what it is, which stretch introduces it, what it changes in the best action, and how
big its on-screen effect is (pixels, seconds). Order of building. Elements that fail `AGENTS.md`'s
content tests are moved to "Rejected" with the reason, not deleted.

## 7. Look

The style, chosen for what code renders with quality and with a definite rule (neon vector lines,
low-resolution voxels, a neon wireframe world, flat colour shapes, fixed low-resolution dot art), not
generic flat-shaded low-poly; its palette roles (player, danger, reward, ground); how it carries the
sensation; and how it changes across the content.

## 8. Technology

Rendering (Canvas 2D, WebGL2, three.js vendored with its license), the split between the rules
(runnable under Node, deterministic for a seed) and the browser code, and the test hooks.

## 9. Taste check

Each line of `TASTE.md` that bears on this design, and how the design meets it or why the brief
overrides it.

## Rejected

Ideas and elements considered and not built, each with its reason.

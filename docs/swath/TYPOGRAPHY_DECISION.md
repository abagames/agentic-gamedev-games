# SWATH: typography (U3, K6)

**Adopted**: Azeret Mono, weight 700 only, ASCII only (provenance and licence: `THIRD_PARTY_LICENSES.md`). Fallback if
it fails to load: Courier New, then the system monospace.

**Why this face.** The game is drawn as a console's vector screen; the text must read as part of it and not as a browser
default (presentation item K: Courier New gave the web page away). Compared on one sample sheet (HUD numbers, card
text, a 10 px note, a 44 px result) against JetBrains Mono, Share Tech Mono, Space Mono, Martian Mono and the old
fallback: Azeret has square, open forms that match the line shapes, the largest x-height of the set (small card text
stays readable at a television's distance), and a monospace advance of 0.65 em (Courier's is 0.6; first recorded here as
0.6, corrected 2026-11-22 when a measured line ran off the shop): the layout's per-character estimates were replaced by
measured widths for that reason. Share Tech Mono was too thin and narrow at 10 to 12 px; Space Mono's quirky forms fought the shapes; Martian Mono
is 15% wider and would not fit the cards; JetBrains Mono was a close second, more neutral.

**Roles** (all one face; the type scale in px, on the 960 x 700 picture):

| Role | Sizes | Where |
|---|---|---|
| Display | 44 | SHIP LOST / RUN COMPLETE, PAUSED (the title's logo is drawn in lines, not set in type) |
| Heading | 32, 24 | screen names (OPTIONS, CHOOSE A SHIP), the shop's purse, the score |
| Numeric | 30 to 38 (pops), 24, 20, 16 | the multiplier, score, prices; monospace, so figures do not jump |
| Info | 16, 14, 13, 12 | menus, card text, the build readout |
| Note | 11, 10 | secondary lines on cards and under bars; never below 10 |

Widths are measured in the face (`tw()` in `main.js`), not estimated by character count; a line that would run past its
room is set smaller (`textW()`), never below the note size in the frames checked. Emphasis is colour (gold for gain,
orange for cost, white for the cursor), not a second weight.

**Checked**: `tools/shots.mjs` (21 scenes) and the readability checker at `minScale` 1.33, `glyphPx` 9, no findings;
the menu frames of `tests/input.cjs` by eye. **Not checked**: other browsers (H2), and the person's own screen.

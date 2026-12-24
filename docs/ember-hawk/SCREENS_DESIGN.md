# The screens: a design sheet

`META_DESIGN.md` §10 asks for the screens to be designed as a whole first. Marks as there: **[D]** decided by the author, **[P]** proposed here. The sheet was shown to the author before anything was built; their answers to the seven questions (Q1 to Q7) are marked **[D]** where they stand.

The author's answers: "Q1 on its own, going on to the DEMO; Q2a board-like only; Q2b have it; Q3 the level names as they are; Q4 none; Q5 the levels reached, the ships taking turns; Q6 the ending only when it is destroyed; Q7 none. SCORE TO 0 is not needed."

## 0. What exists now (70-capsize)

| Screen | Now |
|---|---|
| Page opens | The autopilot flies farmland with EMBER HAWK; `DEMO` and a blinking `PRESS ANY KEY` |
| Choice | Over the demo, darkened: `EMBER HAWK` big, the three ship names in a list (the chosen one with two lines: shot and speed), `< NORMAL >` / `< REVERSE >` once REVERSE is open, `CREDITS n`, `PRESS SPACE`. Left / right ship, up / down order, Space starts, Esc back to the demo, 30 s without input back to the demo |
| In a run | Score, HI, ships in reserve, `STAGE n` top right, the boss bar; bombs as `B` bottom left |
| End of a level | `STAGE CLEAR` / `BOSS ESCAPED`, `NEXT STAGE n`, `CREDIT +1` on a first clear |
| CONTINUE | The game stands still; `CONTINUE`, 9 to 0, `CREDITS n`, `YES` / `NO` (Space / Esc, click left or right half) after the first second |
| End of a run | `GAME OVER` or `ALL CLEAR`, ship and order, the table of that ship and order (5 rows: score, stage reached, continues), the new row blinking; then the demo after 7 s |
| Not there | A title of its own, settings, an extend notice, a pause notice, the level's name, endings, the tables outside a run's end |

Everything drawn below is in the game's 5×7 letters on the 240×320 HUD canvas, in the HUD's four colours (fire, light, steel, dark). No screen changes the rules: a whole run replays tick for tick as now.

## 1. The loop

```
page opens ─► TITLE ─► DEMO ─► RECORDS ─► TITLE ─► …          (attract loop; any key or click ─► CHOICE)
CHOICE ─► (SETTINGS ─► CHOICE)
CHOICE ─► STAGE 1 card ─► play ─► STAGE CLEAR ─► STAGE 2 card ─► … ─► ENDING ─► RECORDS (new row blinking) ─► TITLE
                     ships gone ─► CONTINUE ─► yes: play on
                                             └► no / 0: GAME OVER ─► RECORDS (new row blinking) ─► TITLE
```

## 2. Title **[P]**

- `EMBER HAWK` large (the 2× letters, a 3× version if it holds), over the darkened demo as the choice is now; below it `PRESS SPACE` blinking, `HI` of the best table at the top as in play, `CREDITS n` at the bottom.
- **[D] Q1. The title on its own in the attract loop**, 8 s, then the demo 30 s, then the records, round again.

**[D] Built in 72-title** (the author chose plan 1 of the logo mock-ups in `reports/logos/`, with A + B + C and two sounds of D: "plan 1, go ahead with A + B + C and, of D, the two sounds (the logo's blow and the start's decision sound)"):

- **Logo**: its own block letters (7×9 cells, `LOGO_G`), `EMBER` 3 dots a cell in steel bands, `HAWK` 5 dots a cell in six bands of fire (pale yellow to dark red), both slanted a quarter dot per dot, a lit top edge, outlines (dark red and black for HAWK), a dark drop shadow. Made once at load into a canvas.
- **Entrance** (from the title's start): the ship (EMBER HAWK, drawn from above as on the choice) flies up through the screen in 0.6 s with its exhaust; the logo drops from above from 0.45 s and lands at 0.76 s, white for 0.09 s and shaking sideways for 0.26 s, with `titleHit`; the rest appears at 1 s. A glint (a slanted pale band) crosses the letters every 3 s, first at 4 s.
- **The rest (C)**: `1UP 0000000` and `HI` (the best of the six tables; since 77-hi the top of the table of the ship and order last chosen, on the choice of those being chosen) on the top row, `PRESS START`, `CREDITS n`. The background stays the darkened demo (3 dots in 4), as in the mock-up the author chose.
- **PRESS START**: a key or click plays `start`; on the title `PRESS START` blinks fast for 0.5 s, then the choice opens (on the demo and the records at once). The screens of the loop go by real time and wait while the game is paused.

## 3. Choice **[P]**

```
        SELECT SHIP
   ◄  EMBER HAWK  ►                (the ship drawn large, firing its own shot up the screen)
        STANDARD
     SPEED  ■■■□□
     SHOT   FIVE-WAY FAN

   STAGE ORDER                     (only once REVERSE is open; NEW blinks by it, REVERSE chosen,
    ◄ REVERSE ►                     on the first choice after it opens)
   SETTINGS
         CREDITS 3
        PRESS SPACE
```

- The ship itself shown flying with its shot (§10 asks for it), instead of a list of names: the three ships look and fire differently, and that is what is chosen.
- Up / down moves between rows (SHIP, ORDER, SETTINGS), left / right changes; Space or Enter starts from SHIP or ORDER, opens the settings on SETTINGS. Esc goes back to the title. The last ship and order stand (as now).

## 4. Settings **[P]**

**[D]** Sound and music on or off belong here (they leave the M and B keys).

| Row | Values |
|---|---|
| SOUND | ON / OFF |
| MUSIC | ON / OFF |
| FULL SCREEN | (86, the author's request) Enters or leaves the browser's full screen at once, shown ON / OFF as it is. Not kept: a browser allows full screen only right after a key or a tap. Left out where the browser cannot (an iPhone). In full screen Esc belongs to the browser and leaves full screen; X goes back |
| REWIND | (92) ON / OFF, ON at first, kept. On its row two lines say how to use it and that rewound runs are not ranked. See "Rewind" |
| ERASE RECORDS | **[D] Q2b** Clears the tables, the first clears (credits) and REVERSE, after a `SURE?  YES / NO` |
| EXIT | back to the choice |

**[D] Q2a** No choice of sound type: board-like only (today's O key goes, with the raw texture as a choice).

Kept in the browser. P stays a player's key (pause) and draws `PAUSE` in the middle (not there now).

## 5. In a run **[P]**

- **The level's card**: at the start of every level, `STAGE 3` and the level's name (`JUNGLE`) in the middle for 2.5 s over the play, without stopping it (the enemies of the first seconds are far; the rules do not change). **[D] Q3** The names are the levels' own: FARMLAND, SNOW, JUNGLE, CITY, DESERT, HARBOUR, FLEET.
- **Extend**: `1UP` in fire colour under the reserve ships for 2 s, with today's extend sound.
- Bombs gone from the HUD (**[D]**).
- End of a level: as now.

## 6. CONTINUE **[P]**

As now (decided in §4 of `META_DESIGN.md`). **[D]** No line `SCORE TO 0` (proposed, not wanted).

## 7. GAME OVER and the records **[P]**

- `GAME OVER` alone over the stopped play for 3 s, then the records screen with the new row blinking, then the title (any key goes on sooner).
- **[D] Q4** No names entered (one browser, one player).
- The records screen: one table, `EMBER HAWK  NORMAL`, five rows `1  0412350  ST5  C1` (score, stage reached or `ALL`, continues; a row without continues drawn in fire colour). In the attract loop it turns through the three ships' NORMAL tables (and REVERSE once open), 3 s each.

## 8. Demo **[P]**

- **[D] Q5. The demo goes round the levels the player has reached** (farmland first; every level cleared, and the one after each in the normal order: clearing a level reaches the next), one level and one ship at a time, the ships taking turns, 30 s from the level's start.
- `DEMO` and `PRESS ANY KEY` as now. **[D]** No music in the demo, nor on the title, the records and the choice that lie over it (the author on 72-title; built in 73-quiet); the sounds of play still sound.

## 9. Endings **[P]**

The game has no story, and nothing in it tells one; the endings are ceremony, not text to read. What they have to say: the run is over, what it was worth, and (the normal order) that REVERSE is open.

**Normal order** (the flagship down or gone):

1. The play goes on 2 s without enemies, then the ship climbs off the top of the screen at speed (the ship safe; drawn, not in the rules).
2. Darkened: `ALL CLEAR`, then line by line the seven levels with their scores, `CONTINUES n`, `TOTAL`.
3. On the first clear of the normal order: `REVERSE  OPEN` blinking in fire colour, and one line `THE FORTRESS WAITS` (the true boss is the fortress in earnest).
4. The records, then the title.

**REVERSE** (the true boss):

- **[D] Q6. Only its destruction gives the ending**: the fortress falls longer, the screen goes to the farmland at dusk with the ship landing (the only time it lands), `THE END`. **[P]** Gone (95 s): the run still counts as cleared (as every boss, `META_DESIGN.md` §1) and goes straight to the level list and the records, with no ending.
- Then the level list, the records, the title.

**[D] Q7** No staff roll.

**[D] Built in 75-endings** (the author: "go ahead as recommended", for the row's name STAGE ORDER and for `NEW` on the choice). As built, by the time since the end (a key goes on to the next part; the endings are drawn only, the rules untouched):

| End | Parts |
|---|---|
| GAME OVER | `GAME OVER` 3 s, the records to 12 s |
| Normal order | 0.5 s still, the ship climbs off the top (1.4 s, drawn by the HUD, the scene's ship and its shadow hidden), the list to 12 s, the records to 21 s |
| REVERSE, the true boss destroyed | 2.6 s of its fall, the ship climbs off (1.4 s), `THE END` to 9 s, the list to 19 s, the records to 28 s. **[D]** No landing (80-noland, the author: "the landing at the end is not needed; THE END may come straight away") |
| REVERSE, the true boss gone | 1 s still, the ship climbs off (1.4 s), the list to 12 s, the records to 21 s |

- The list: `ALL CLEAR`, then a row each 0.3 s: the level's number and name (light if its boss was destroyed, steel if it got away) and the points made in it (points a continue took off are counted where they were made), then `CONTINUES n` and `SCORE`. `TOTAL` became `SCORE`, the word used everywhere else.
- `REVERSE OPEN` blinking and `THE FORTRESS WAITS` under the list, only on the run that opened REVERSE.
- Once the ship has left, its shots are neither drawn nor heard: the rules go on firing after a run's end (outside every recording), and only what is shown changes (80-noland).
- The play of §9's first step ("2 s without enemies") is not built: the enemies on screen at the end stay as they were, the ship leaves over them.

## Keys (76-keys)

**[D]** The author, on the keys being alike on every screen: "PRESS SPACE, and the rest as recommended". One set of keys everywhere: choose with the arrow keys or WASD, decide with Space, Enter or Z, back or no with Esc or X.

- Every prompt says `PRESS SPACE` (the title's `PRESS START` and the demo's `PRESS ANY KEY` named no key a first-time player could find). The attract loop still starts on most keys; the end of a run goes on only on a decide key.
- CONTINUE is chosen like ERASE RECORDS' `SURE?`: `>YES` / `NO`, YES first, ←→, a decide key; Esc or X is NO at once. Nothing is taken in the first second, and a held key does not repeat, so an arrow held at the death does not move it.
- PAUSE (88): a decide key resumes, as P does (`SPACE  RESUME`, `ESC  TITLE` under `PAUSE`).
- R no longer restarts a run (one slip lost the run). A run is given up with P, then Esc or X (`ESC  TITLE` under `PAUSE`), to the title. R stays for a level on its own (`?lv=N`, development).

## Touch (78-touch)

**[D]** The author, asked how the menus work on a phone: "go ahead as recommended". Found: a run's end could not be gone on by a tap (12 to 31 s waited for the title), no pause and no way to give up a run, a run going on while the page was hidden, `PRESS SPACE` on a phone, and a tap on the choice's ship starting the run.

- A screen whose pointer is coarse (or `?touch=1`): prompts `TAP TO START` (`TAP` at a run's end); in a run a pause button `II` in the lower right corner (the ship moves by relative drag, so a corner costs nothing); under `PAUSE`, `RESUME` and `TITLE` to tap (other taps do nothing, so the ship does not jump).
- On every screen: a tap at a run's end goes on as a decide key; the choice starts only from the prompt's row (the ship's middle does nothing); a hidden page pauses a run (PC too).
- Not covered: the review recording's download key (N) has no touch equivalent (the author plays on a PC).

## Rewind (92-rewind)

**[D]** The author: "I want a rewind: a button held takes time back, up to a limit. ON / OFF in SETTINGS. A run that used it is not in the ranking. After the rewind of Capcom Arcade Stadium." Found of that game: a trigger (ZR) held, a few seconds back (10 in the second collection). How it treats its rankings was not found.

As built **[P]**:

- Hold R, Backspace, a pad's right trigger, or `<<` (lower left) on a touch screen. The play runs backwards at 3 times its speed; `REWIND`, a bar of what is left and the seconds gone back stand at the top. Let go: `READY` for 0.5 s, then play. Holding again during `READY` goes on back.
- The first 0.15 s of the hold only stop the game: let go within it and nothing was rewound, so a slip does not cost the ranking. Until the run's first rewind the screen says `RUN WILL NOT BE RANKED`; the records say `REWOUND - NOT RANKED`.
- From CONTINUE (its count is not time to go back over) and from `GAME OVER`, where a rewind is wanted most. The table's row written at `GAME OVER` is taken out again.
- Limits: 10 s, not over a level's start, not after a whole run's end.
- Not touched by a rewind: first clears (credits) and REVERSE opened. A rewound run still earns them.
- In a run, only the HUD of a touch screen shows it (the button); on a keyboard the key is named under PAUSE, at CONTINUE, at `GAME OVER` and in the settings.
- Sound: silent while it goes back; the music goes on where it was.

## 10. Order of building

Steps 1 to 5 are built in 71-screens (`REVISION_HISTORY.md`); as built, the level's card stays 3 s (not 2.5), GAME OVER goes on to the records after 3 s and to the title 12 s after the end, and a key on the records opens the choice.

1. Remove the bombs (**[D]**; recordings of earlier builds replay on those builds, this build's rules the same tick for tick where no bomb was used).
2. Title and attract loop, records screen.
3. Choice and settings (M, B, O leave the keys).
4. The level's card, `1UP`, `PAUSE`.
5. GAME OVER and records.
6. The two endings.
7. Last: the development keys (**[D]**). Done in 90.

After 3 or 4 a build is handed over for a whole run (`HANDOFF.md`, left to do 3).

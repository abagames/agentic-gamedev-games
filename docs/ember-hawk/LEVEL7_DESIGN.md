# Level design strategy: the air fleet (`fleet`)

Chosen from `LEVEL_IDEAS.md` (7). **The last level** (decided: seven levels, this one last). It is made at difficulty 1. The sheet of `LEVEL_AUTHORING.md` §9:

## 1. The mechanism of the place: command

There is no ground. The enemy flies in squadrons, and some squadrons have a **commander**: a larger craft behind its squadron, with a gold crest, and thin gold lines from it to its craft.

| Decision | Mechanism |
|---|---|
| **The commander first, or last** | The commander gone, the squadron stops firing and breaks away: no new shells, but those that get away give no points. (Until 83 every shell the squadron had in the air went out too; removed in 84 as lowering the difficulty more than needed) |
| **Reach it** | It stays behind its squadron (72 px from the top at most); the squadron is in the way |
| **When** | ~~Broken at the moment the air is full of shells it clears most~~ (84: nothing is cleared; the sooner, the fewer shells are fired) |

In kind it differs from the others: not a thing of the ground, but who gives orders. The boss follows it: each part of the flagship broken puts out every shell the flagship has in the air.

What is shot down falls past the decks into the night: no craters, no wreckage (except on decks).

## 2. Places, one per section (46-night; clouds until 45-fleet)

| Time (s) | Section | Place, from above |
|---|---|---|
| 0–16 | intro | The land at night: roads and villages as strings and knots of light |
| 16–40 | build | Floating docks: slabs and walks, the night between them |
| 40–56 | peak 1 | Over a city at night |
| 56–70 | rest | The deck of a tanker: pipes, tanks |
| 70–96 | build 2 | Girders over the city |
| 96–116 | peak 2 | The coast at night: a lit shore, a dark sea with ships |
| 116–128 | rest 2 | The deck of a carrier: runway, lifts |
| 128–160 | peak 3 | A sky port: a deck from edge to edge |
| 160– | boss | The flagship's own hull |

The night view is far below and moves slower; no shadow falls on it and nothing lies on it.

## 3. Air enemies of its own

| Kind | From | Moves | Fires / tells | The answer | Falls |
|---|---|---|---|---|---|
| `cmdr` commander | The top, after its squadron | Keeps behind, slides slowly | Aimed pairs, seldom | See §1 | Middle |
| `disc` escort discs, 6 | With a commander | Ring round it, opening and closing | Each outwards as it passes the lowest point | The commander, or as the ring opens | Sparks |
| `tort` shield bearers, in a row | The top | Come down abreast behind their plates, stop, go back up | A pair over the plate | The plate (14), then the craft (4): or leave them | Small |
| `split` splitters | The top | Drift down | Nothing | High up: shot down they split into three darts that fly on at angles | Darts |
| `mimic` mirrors, 2 to 3 | The sides | Stand where the ship is, mirrored about the middle of the field | Three straight down, as the ship passes under | Cross the middle and shoot as they line up | Small |
| `beat` stairs, 5 | The top | All step sideways together on the beat | All together straight down, on the beat | Stand between columns on the beat | Small |
| `carr` sky carrier | The top | Comes down slowly, hangs | Lets darts out of two hangars by turns; aimed threes on the beat | Its hangars are weak (parts), the hull is 130 | Big chunks |

On decks: `aa` deck guns (a quick stream of five at where the ship was, the barrel lights 0.5 s before), a few turrets.

## 4. Boss: the flagship

The whole ship is the ground: the scroll carries the player over it, from the stern to the bridge, and **stops three times**.

1. **Stern**: two engines.
2. **Midships**: three batteries.
3. **Bridge**: two command towers, and the core between them, open once a tower is down.

A station whose time (30 s; the bridge 50 s) runs out is passed and left. Parts can be hurt only while the scroll stands. Compared with the six bosses before it (lists in `LEVEL5_DESIGN.md`, `LEVEL6_DESIGN.md` §4); none of these is in them:

- **Breathing arcs** (engines): arcs of shells that go out, come half way back, and go out again.
- **Lattice** (batteries left and right): slanting lines crossing into diamonds that slide down; the safe place moves.
- **Turning shells** (middle battery): they fly out, stop, and turn once towards the ship.
- **Orbits** (core): shells circle the core ever wider before they fly off.

The music of the last boss is a piece of its own (`final`).

## 5. Targets

As `LEVEL3_DESIGN.md` §5, and: **command matters** (bots that go for the commander against bots that take no notice: shells met, ships lost, score).

## 6. As built (45-fleet; the looks of 46-night)

Departures from the sheet: every shell put out gave 40 points (until 87; from 88 none). From 84 shells go out only at the flagship's destruction (not at a part's break, not at a commander's loss).

Measured (20 seeds, ships lost a minute; stage 1's 1.84 / 1.24 / 0):

| Section | you_s2 | you_s3 | precise |
|---|---|---|---|
| intro / build / build 2 | 0 / 2.50 / 0.58 | 0 / 0 / 0 | 0 |
| peak 1 / 2 / 3 | 0 / 1.95 / 1.69 | 0 / 1.80 / 0.38 | 0 |
| rest / rest 2 | 0 / 0.25 | 0 / 0 | 0 |
| boss | 1.36 (70 s) | 0.99 (69 s) | 0 (48 s) |
| Whole run | 1.49 | 0.76 | 0 |

Does command matter (8 seeds, you_s2 / you_s3, before the 40 points): bots that go for the commander score 10% and 13% more than those that take no notice of it; ships lost 4.5 / 4.4 against 3.9 / 4.1 (no difference). 11 to 16 of 16 commanders are shot down in a run, about 220 shells put out.

Not met or not known: losses do not depend on it; the peaks are light for a last level (to be set with the rest); squadrons are usually half gone when the commander falls.

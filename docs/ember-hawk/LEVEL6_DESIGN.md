# Level design strategy: the harbour and the fleet (`harbour`)

Chosen from `LEVEL_IDEAS.md` (1). Its place in the order is not decided; it is made at difficulty 1. The sheet of `LEVEL_AUTHORING.md` §9:

## 1. The mechanism of the place: ships list

Destroyers carry four guns, two on each side. A gun destroyed lets water in on its side.

| Decision | Mechanism |
|---|---|
| **Leave the other side alone** | One gun more gone on one side than on the other: the ship leans that way more and more, **the guns of the high side look at the sky** and stop, and in 4.5 s it **capsizes**, at full points. **A gun gone on the other side rights it** |
| **Two of one side, all four, or wait** | Two more on one side: it capsizes at once. All four gone: it goes down upright (104 shots instead of 26). The bridge in the middle takes 120 |
| **Where to be** | The two sides are columns 32 px apart and the fan of shots takes both: to spare one the ship has to stand aside |

It differs in kind from the others: not what is near goes with it, but the order of destruction decides what the rest can do.

## 2. Places, one per section

| Time (s) | Section | Place, from above |
|---|---|---|
| 0–16 | intro | A container port: quays, stacks, a basin |
| 16–40 | build | A shipyard: slipways, dry docks |
| 40–56 | peak 1 | The roads: open water, deep blue-green |
| 56–70 | rest | A fishing village behind a breakwater |
| 70–96 | build 2 | Oil jetties over the water |
| 96–116 | peak 2 | A reef: pale shallows, dark channels |
| 116–128 | rest 2 | A naval base: piers and covered pens |
| 128–160 | peak 3 | A stormy sea: long swells, foam |
| 160– | boss | A sound: streaks of kelp along the current |

## 3. Air enemies of its own

| Kind | From | Moves | Fires / tells | The answer | Falls |
|---|---|---|---|---|---|
| `cata` catapult fighters, off a carrier barge | The barge's deck, in sight | Sit on the deck, are thrown up the screen one by one, loop over and come down at the ship | Two shots out of the loop | On the deck | Small |
| `hop` bombers with a bouncing bomb | The top | Come low, let the bomb go, turn away | The bomb bounces three times down the screen; each bounce throws five shells forwards | Shoot the bomb (4 health), or out of its line | Middle |
| `broad` broadside gunship | A lower corner (an amber mark 0.8 s before) | Climbs along one edge of the screen | Level shots across the screen, in threes with gaps | Between the threes, or kill it as it passes | Middle |
| `zig` zigzag racers | The top | Straight legs with square corners: down, across, down | One shot at each corner, the way it will go next | Where it turns | Small |
| `tow` tugs with a string of mines | A side | Across and down with four mines on a line | Nothing; the tug gone, the mines fall, and burst into three after 1.2 s | The mines from the last one, or the tug and away | Sparks |
| `ferry` great flying boat | A side | Round the edge of the screen, clockwise | Always inwards: a volley of five side by side | The far side from it; it passes close twice | Big chunks |

On the water: destroyers (`dest`), carrier barges (`barge`), torpedo boats (`pt`) that weave. Shared: a few of stage 1's fighters and turrets.

## 4. Boss: the battleship

It lies across the screen, far wider than it, and slides past one way and the other, so that its parts come into reach in turn. Six casemates along its near side, three great turrets on its deck. **It is sunk by opening it up**: a casemate destroyed leaves a hole, and only holes let shots through to the hull; each also makes it list towards the player, and the further it lists the better the turrets on deck bear (until 39-harbour2 they fell silent beyond two holes, and with the whole side open nothing fired). A hole burns: it flares, then throws shells in a ragged cone.

Compared with the five bosses before it (the list in `LEVEL5_DESIGN.md` §4, and the drill's broadsides, drifting boulders, quickening shells):

- **Weaving tracers** from the casemates: shells that swing from side to side on their way.
- **Airbursts** from the turrets: a great shell goes to a marked place short of the ship and bursts forwards into a cone.
- **A slanting wall**: the casemates fire straight down one after another along the side; where one is broken the wall has a gap.

## 5. Targets

As `LEVEL3_DESIGN.md` §5, and: **listing matters** (bots that take one side at a time against bots that take no notice, shells fired by destroyers and ships lost).

## 6. As built (39-harbour2)

Departures from the sheet: the boss has open water under it (its length would run over cliffs); a hole also lets 20 damage through when it opens.

Measured (20 seeds, ships lost a minute; stage 1's 1.84 / 1.24 / 0):

| Section | you_s2 | you_s3 | precise |
|---|---|---|---|
| intro / build / build 2 | 0 / 0.25 / 1.27 | 0 / 0 / 0.58 | 0 |
| peak 1 / 2 / 3 | 0.56 / 3.30 / 2.16 | 1.31 / 1.50 / 2.81 | 0 |
| rest / rest 2 | 0.21 / 0 | 0.64 / 0 | 0 |
| boss | 1.45 (37 s) | 1.10 (37 s) | 0 (32 s) |
| Whole run | 1.36 | 1.15 | 0 |

Does the mechanism matter (12 seeds, you_s2 / you_s3): bots that aim at one side and leave a listing ship alone capsize 8.0 and 6.8 destroyers (others 1.8 and 2.6), score 13% and 10% more, and lose 3.3 and 2.6 ships (others 4.8 and 3.4).

Not met or not known: whether "leave it alone" is noticed in play; bombers fire only through their bomb, and many are destroyed before it.

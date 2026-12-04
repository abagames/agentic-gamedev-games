# Level design strategy: the desert mine (`desert`)

Chosen from `LEVEL_IDEAS.md` (5). Its place in the order is not decided; it is made at difficulty 1. The candidate's chained explosions along a pipeline were dropped: "break the weak point and what is near goes with it" is already the fuel dumps, the transformers and the ammunition sledges. The sheet of `LEVEL_AUTHORING.md` §9:

## 1. The mechanism of the place: wind

The wind blows across the screen, from one side or the other, and changes a dozen times (`wind` in the level data, 1.5 s from one to the next). Sand streaming over the ground shows its direction and strength. **It bends the enemy's shells**; heavy fast things (the ship, its shots, missiles) hardly feel it.

| Decision | Mechanism |
|---|---|
| **From where the shells will come** | Gunners allow for the wind: an aimed shell starts upwind and curves in, so the way out is seen by its curve. Rings are carried along whole: there is more room upwind |
| **Where a curtain of fire will lie** | A wellhead (no gun, 26 health, few points) blows out: for 5.5 s a flame 10 to 16 px wide and up to 120 px long lies downwind of it, and **eats shells and burns what is in it** (not the ship). The wind turning swings it |
| **Which side to be on** | Hang gliders come only from upwind |

It differs in kind from the other levels' mechanisms: it changes the shells, not what stands on the ground.

## 2. Places, one per section

| Time (s) | Section | Place, from above |
|---|---|---|
| 0–16 | intro | Crescent dunes |
| 16–40 | build | Red mesas: stepped rock and gullies |
| 40–56 | peak 1 | A salt flat in polygons |
| 56–70 | rest | An oasis: a pool, palms, mud houses |
| 70–96 | build 2 | An oil field: pads, parallel pipes, derricks |
| 96–116 | peak 2 | Evaporation ponds: a patchwork of coloured rectangles |
| 116–128 | rest 2 | Rows of solar panels |
| 128–160 | peak 3 | A launch site: concrete, rails, scorched pads |
| 160– | boss | A sand sea in long parallel ripples |

## 3. Air enemies of its own

| Kind | From | Moves | Fires / tells | The answer | Falls |
|---|---|---|---|---|---|
| `orni` ornithopters, 4 to 6 | The top, in a V | Hang beating their wings, one after another pounce at the ship's column and climb back; twice, then away | A pair at the bottom of the pounce | As they hang, or as they come | Small |
| `sail` hang gliders (sand yachts until 34-wind) | The upwind side, one under another | Straight across with the wind | Straight down as they cross | The upwind edge early, or between their columns | Small |
| `spin` whirligig | The top | Hangs, carried slowly downwind | Three arms of slow shells turning (0.5 s of amber first), then a rest | Round with the arms, or before it starts | Middle |
| `scis` scissors, in pairs | Both sides at once | Towards the ship's column, cross, up and out | As they cross, shells in an X downwards | Out of the column once they are set | Small |
| `clam` armoured pod | The top | Hangs; shut, shots glance off (pale sparks) | Opens (0.45 s), two three-ways, shuts | When it opens, or the fire of a well | Middle |
| `moth` great ornithopter | The top | Figure of eight | Each beat of the wings (raised 0.4 s before) throws a crescent from one wing, then the other; an aimed pair between | Under its body between the crescents, not for long | Big chunks |

On the ground: `buggy` raiders that cross the screen from side to side trailing dust. Shared: a few of stage 1's fighters and turrets, under 35% of the air enemies.

## 4. Boss: the sand drill

A drilling head and seven linked cars that run over the sand, half buried, all over the upper screen, in a figure of eight; every few seconds the whole length dives and comes up elsewhere (it can neither fire nor be hurt below; a moving mound of dust shows where it is). **It is cut**: a car destroyed, everything behind it comes loose, stops where it is and blows up one after another. Cut near the head it is quick and a great blow; peeled from the tail every car gives full points. The head can be hurt from the start.

Attacks compared with the earlier bosses' (aimed three-ways and fans, rings, spinning arms, closing singles, missiles, rows with a gap, sweeping streams, cracks with level shards, columns, rain in arcs); none of these is used:

- **Broadsides**: each car in turn from head to tail fires to both sides of the way it faces; the pattern runs along its body.
- **Breach**: coming up it throws boulders that stop after 75 px, hang, and are carried off by the wind.
- **Quickening shells** from the head: they start slow in its aim and gather speed.

## 5. Targets

As `LEVEL3_DESIGN.md` §5, and: **wind matters** (without wind the same bots' losses and the places shells pass change; wells broken eat shells: at least 10 for each).

## 6. As built (33-desert2)

Departures from the sheet: cars of the drill are tougher towards the head (57 to 27 health), the head alone runs faster and fires more often; raiders steer round what stands in their way and do not fire at a ship closer than 60 px.

Measured (20 seeds, ships lost a minute; stage 1's 1.84 / 1.24 / 0):

| Section | you_s2 | you_s3 | precise |
|---|---|---|---|
| intro / build / build 2 | 0 / 0 / 0.23 | 0 / 0.13 / 0.92 | 0 |
| peak 1 / 2 / 3 | 1.31 / 2.55 / 2.44 | 0.94 / 3.15 / 2.06 | 0 |
| rest / rest 2 | 0 / 0.75 | 0.21 / 0 | 0 |
| boss | 0.70 (35 s) | 0.40 (34 s) | 0 (15 s) |
| Whole run | 1.04 | 1.00 | 0 |

Does the mechanism matter (12 seeds, ships lost by you_s2 / you_s3): as it is 3.1 / 3.4; no wind 4.0 / 4.3; wells that give no flame 6.8 / 7.7. A run blows about 18 of 26 wells; their flames eat 130 to 170 shells (7 to 9 a well; the target of 10 is not met) and burn 22 to 26 enemies. Without wind losses are no lower, so the wind does not make it harder for bots; whether it can be read is for play to tell.

Not met or not known: bots always cut the drill next to its head (cars 1 to 3), so cutting or peeling may be no decision; the intro and the build are very easy for the bots; the boss takes the bots near the author 35 s.

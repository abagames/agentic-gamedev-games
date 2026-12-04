# Level design strategy: the frozen land (`snow`)

Chosen from `LEVEL_IDEAS.md` (2, without its railway: a train is already the boss of the city). Its place in the order is not decided; it is made at difficulty 1. The sheet of `LEVEL_AUTHORING.md` §9:

## 1. The mechanism of the place: ice breaks

Frozen water carries the enemy's sledges and guns. What falls or blows up on it makes a hole, and **everything standing on the hole sinks**, at full points.

| Decision | Mechanism |
|---|---|
| **The guns one by one, or the ice under them** | Sledges gather round an ammunition sledge (red drums): it is easy to break, and takes the ice within 7 units with it. On land it only hurts what is near |
| **Where to bring a craft down** | The pieces of a large craft make holes where they fall; ski planes and assault gliders that have landed sink like the rest |
| **When** | The others come up around the ammunition sledge as the group moves; later there are more of them on it, and more of their shells |

The player's shots do not break ice by themselves. A submarine breaks its own way up, after its ring of cracks has shown for 1.1 s (it does not attack before it is out), and sinks what stands there too.

## 2. Places, one per section

| Time (s) | Section | Place, from above |
|---|---|---|
| 0–16 | intro | Pack ice: floes and black water |
| 16–40 | build | Snow-laden conifers, sledge tracks |
| 40–56 | peak 1 | A frozen lake from edge to edge |
| 56–70 | rest | A station under snow: rails, platforms, white roofs |
| 70–96 | build 2 | A glacier: blue steps and crevasses |
| 96–116 | peak 2 | A braided frozen river |
| 116–128 | rest 2 | A quarry: stepped grey pits |
| 128–160 | peak 3 | An air base cleared of snow |
| 160– | boss | A frozen bay |

## 3. Air enemies of its own

| Kind | From | Moves | Fires / tells | The answer | Falls |
|---|---|---|---|---|---|
| `ski` ski planes | The top | Land, slide towards the player, take off again | Straight twin shots while they slide | Out of their line; on ice, the ice | Small |
| `glide` assault gliders | The top | Come down silently and stay where they land | Nothing in the air; once landed (0.9 s in sight) a three-way again and again | Before they land | Small |
| `link` two discs and a wire | The top | Come down with the wire stretched between, tilting | Seldom | Shoot an end (the wire goes), or round it: the wire kills | Sparks |
| `lance` rocket interceptors | The top | Stop, aim a thin line down their column for 0.7 s, dash | Shots to both sides in passing | Out of the column | Burst |
| `swift` delta gliders | The sides, beside the player | Sweep in and up, out at the top | One shot back down | As they turn up | Small |
| `tilt` tilt-rotor | A side | From one side to the other, twice | Rows straight down with a gap (0.5 s tell), aimed pairs | Into the gap | Big chunks |

Shared: a few of stage 1's fighters and turrets, under 35% of the air enemies.

## 4. Boss: the walker

A fortress on four legs, crossing the bay. **Its hull cannot be hurt while it stands**: it has to be brought down by its legs, in any order. Every stamp of a leg runs a crack through the ice that bursts into level shards (30-crack; a ring of shells before), so a broken leg is also a crack less; walking, two bow guns fence off the middle, and kneeling, the core's fire rains in arcs. One broken, it limps on. Two broken, it cannot walk: it kneels, its core is open, it stays where it is on the ice and **the scroll stops with it** (28-kneel); the legs that are left beat at the ice, a crack each time, so breaking them too is fewer cracks. Destroyed, the scroll goes on and it sinks where it stood. When the time is up (45 s) the scroll goes on as well, and it is left behind, firing until it is low on the screen. While the scroll stands nothing may come that needs it: the escort is interceptors only. The scroll's speed now is `scrollV` in `main.js`; it changes nowhere else.

(Fortress: the hull is open and parts are extra. Gunboat: turrets in echelon. Road train: peeled from the rear. This one: brought to its knees.)

## 5. Targets

As `LEVEL3_DESIGN.md` §5, and: **ice matters** (with ice that does not break, sinkings 0, and score and losses get worse; the ammunition sledge sinks at least 2 others on average when broken on ice by a bot that prefers it).

## 6. As built (25-snow2)

Departures from the sheet: the ammunition sledge stands **behind** the tank sledges (30 health each against its 9), so from straight below they are in the way; in the middle of them, as first made, it was always broken first whatever was aimed at. The hole reaches about 10 units, 20 since 27-ammo, with a sheet of ice under every group; since 26-sink it also runs out from the middle and what it takes tips over and sinks in 1.25 s. The pieces of small craft make small holes too. The boss's escort is sledges only (submarines were its deadliest part).

Measured on 24-snow (20 seeds; ships lost per minute, the boss with 390 health; it has 440 in 25-snow2):

| Section | you_s2 | you_s3 | human |
|---|---|---|---|
| intro / build / build 2 | 0 / 0.25 / 0.46 | 0 / 0 / 0.12 | 7.13 / 5.50 / 7.15 |
| peak 1 / 2 / 3 | 1.69 / 2.25 / 1.59 | 0.56 / 1.80 / 2.06 | 10.31 / 9.60 / 7.69 |
| rest / rest 2 | 0 / 0.25 | 0 / 0 | 3.00 / 5.50 |
| boss | 1.63 | 3.31 | 6.78 |
| Whole run | 1.04 (3 ships) | 1.15 (3) | 7.09 (22) |

Stage 1: you_s2 1.84, you_s3 1.24, human about 6. So a little easier for the rungs near the author, a little harder for human.

Not met or not known: the value of the ammunition sledge (12 seeds suggest that taking no notice of it costs a ship or two, `REVISION_HISTORY.md`); delta gliders are destroyed only 40% (they are meant to be caught as they turn up); the human intro.

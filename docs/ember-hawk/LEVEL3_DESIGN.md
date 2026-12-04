# Level design strategy: the industrial city at night (`city`)

Chosen from `LEVEL_IDEAS.md` (4). Its place in the order is not decided; it is made at difficulty 1. The sheet of `LEVEL_AUTHORING.md` §9:

## 1. The mechanism of the place: light

It is night, and guns that cannot see do not shoot. **Searchlights** (towers on the ground, and blimps) move a spot of light after the ship. The spot is drawn plainly, pale yellow; with the ship in it for half a second it turns red: the ship is found, and only then do the flak guns around fire.

| Decision | Mechanism |
|---|---|
| **Slip the light, or put it out** | A spot is slower than the ship: keep moving and it does not find you, but standing still to shoot something tough lets it. A tower destroyed takes its spot away |
| **One lamp, or the whole quarter** | A transformer stands in some blocks: tougher, worth less, and breaking it puts out every lamp on the screen |
| **When to be found** | Flak guns are easy prey while they are blind |

A spot never hurts by itself, and a flak gun shows (its barrel lights) before the first shot.

## 2. Places, one per section

| Time (s) | Section | Place, from above |
|---|---|---|
| 0–16 | intro | Docks: black water, piers, rows of containers, cranes' lamps |
| 16–40 | build | Tank farm: concrete, round tanks in bunds |
| 40–56 | peak 1 | Marshalling yard: parallel rails from edge to edge |
| 56–70 | rest | Old quarter: crooked lanes, small roofs, lit windows |
| 70–96 | build 2 | Steelworks: dark floors with channels of glowing metal |
| 96–116 | peak 2 | Interchange: wide asphalt, curving lanes, lamps |
| 116–128 | rest 2 | Towers: a grid of streets under tall lit blocks |
| 128–160 | peak 3 | Power plant: ponds, pylons, rows of transformers |
| 160– | boss | An elevated road over the dark city |

## 3. Air enemies of its own

| Kind | From | Moves | Fires / tells | The answer | Falls |
|---|---|---|---|---|---|
| `gyro` autogyros, 2 to 4 | The sides | Circle the place ahead of the player | One aimed shot each in turn | Break the ring, take them as they cross | Small chunks |
| `bats` a cloud of drones round a leader | A top corner, to the far lower corner | Whirl round the leader | Nothing while it lives; when it dies they scatter and each fires once | Thin the cloud first, or be out of the way | Sparks |
| `jet` troopers on jet packs | The top, in columns | Step and stop: glide, hang, glide | One shot at the end of each stop, jets flare on the step | Hit them while they hang | Small |
| `sam` launcher on the ground, `missile` | A truck bed on the ground | The missile climbs, turns after the ship for 2 s at a limited rate, then goes straight | The tube glows 0.7 s before | Turn inside it, or shoot it | Burst |
| `wing` flying wing | Behind, in a lane announced by a chevron | Overtakes, banks at the top and sweeps across | A curtain straight down as it crosses | Leave the side it comes to, get under it early | Big chunks |
| `blimp` searchlight blimp | The sides, slow | Drifts across the top | Only when its spot has found the ship: volleys of three | Outrun the spot; a big target for whoever closes in | Burning, large |

Shared: a few of stage 1's (tanks on the road, diving and crossing fighters), under 35% of the air enemies.

## 4. Boss: the road train

An armoured road train on the elevated road, in three cars one behind the other, seen from behind. **Only the rearmost car can be hurt**; each one that breaks comes off and goes over the edge of the road, and what was behind it shows its guns: the last car throws missiles, the middle one lays rows of shells across the road, the tractor turns its turret and fires streams. (The fortress is worn away part by part, the gunboat by columns of fire reaching its turrets; this one is peeled.)

## 5. Targets

As `LEVEL2_DESIGN.md` §3, with `variety`, `overlap`, `cover`; and: **light matters** (with spots that never find, flak fires nothing and losses fall; a player who stands still is found, one who keeps moving at half speed seldom is).


## 6. As first built (18-city)

Departures from the sheet: the drones of a cloud also leave it one by one and dive (as first made none of the 92 fired before it was destroyed); a lamp has 24 health; the ship stays found for 1.7 s after the light loses it; the stern of the train throws a three-way between its missiles.

Measured (20 seeds; you_s2 / you_s3 / human / precise, ships lost per minute; stage 1's range in `LEVEL_AUTHORING.md`):

| Section | you_s2 | you_s3 | human | precise |
|---|---|---|---|---|
| intro / build / build 2 | 0 / 0 / 1.96 | 0 / 0 / 2.42 | 2.06 / 0.75 / 6.23 | 0 |
| peak 1 / 2 / 3 | 3.38 / 4.80 / 4.22 | 1.88 / 3.30 / 3.09 | 7.69 / 7.50 / 8.91 | 0 |
| rest / rest 2 | 0.64 / 0.50 | 0.21 / 0 | 3.00 / 3.75 | 0 |
| boss | 0.49 | 0.35 | 7.42 | 0 |
| Whole run (ships) | 1.83 a minute (6) | 1.36 (5) | 5.5 (18) | 0 |

(The human intro and whole run are from the last change, which slowed the first autogyros' bullets; the rest is from just before it.) The whole run matches stage 1 (1.84 and 1.24); peaks 1 and 2 of you_s2 are over the 1.3 to 1.9 proposed.

With 3 lives you_s2 clears 7 of 20, you_s3 19, precise 20, human 0. Boss: idle and sweep 0, human 28 s, precise 27 s, you_s3 40 s, you_s2 42 s (2 seeds each; it escapes at 45 s).

Light (6 seeds each, with / without; before the last thinning of peaks 2 and 3): found 13 times a run; ships lost to flak 1.2 / 0 (you_s2, you_s3), all ships lost 7.7 / 5.8 (you_s2), 6.5 / 5.0 (you_s3). Standing still (idle) it is found 23 times and flak fires 162 shells, moving at half speed 17 and 115: keeping moving helps but less than the sheet says ("seldom found" is not met).

Not done or not known: a bot that avoids the light on purpose (is slipping it or putting it out worth it?); whether 1.7 s of being found reads; the look in motion; the tanks of the interchange (4 of 5 live, and they are seen little); tension of peaks over rests 2.38 (target 2.5).

## 7. The light remade (19-lights to 23-city2)

§1 and the blimp of §3 as they are now: the spot is thrown ahead of its lamp, quicker, with weight; **the lamp that holds the ship is the one that fires, down its own beam**; flak only joins in. The blimp's light is another shape, colour and movement (a blue fan that swings by itself), and the blimp fires without it too. The rule learned: what a warning or a detection leads to must come from the thing that detected, and must be seen at that moment; not from other enemies that may be gone. The attack itself tells that the ship was found: a large fast shell, kept for this, in the tick of finding; not signs on the screen. Near the middle of a spot the ship is found at once. Every lamp hangs on one transformer by a cable that can be seen; breaking it sends a short circuit down the cable that puts the lamp out. See `REVISION_HISTORY.md`, 19-lights and on.

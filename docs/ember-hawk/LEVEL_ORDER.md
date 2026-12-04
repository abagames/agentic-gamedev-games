# The order of the levels (decided; REVERSE is this backwards, `META_DESIGN.md`)

`farmland` is first (it shows everything the others take for granted) and `fleet` last. In between:

**farmland → snow → jungle → city → desert → harbour → fleet**

| # | Level | Ground | Mechanism (how much it asks) | Boss | Music |
|---|---|---|---|---|---|
| 1 | farmland | green, day | none | fortress (air) | Dm 150 |
| 2 | snow | white and blue | ammunition takes the ice: shoot the red drums (plain to see) | walker | Cm 162 |
| 3 | jungle | dark green, river | fire uncovers hidden guns | gunboat | Am 148 |
| 4 | city | night | keep out of the light; transformers | road train | F#m 156 |
| 5 | desert | ochre | wind bends shells; where a well's flame lies | sand drill | Am 152 |
| 6 | harbour | teal sea | leave a listing ship alone | battleship | Bm 164 |
| 7 | fleet | night, decks | the commander first or last | flagship | C#m 172, own boss piece |

## What it was chosen by

Pairs that are not to be next to each other: farmland and jungle (both green with a river), snow and harbour (both cold blue water), city and fleet (both night), jungle and harbour (both bosses are ships), snow and fleet (both bosses stop the scroll). 19 of the 120 orders avoid them all. Of these: no two neighbours in one key; the mechanisms from plain to demanding (this order: no pair the wrong way round); the author's own losses from few to many (two pairs the wrong way round, both small, see below). `city jungle snow desert harbour` follows the author's losses best and the mechanisms worst (3 pairs), and puts the light, which asks the player to keep moving, second.

## What the levels are like now, all at difficulty 1 (51-bonus2)

| Level | Author, ships a minute (last plays) | you_s2 / you_s3 / human | Peaks of you_s2 | Through with 3 ships, of 20 (you_s2 / you_s3) | Boss, you_s3 | Points, you_s3 |
|---|---|---|---|---|---|---|
| farmland | 1.1 (43-side2, one run) | 1.83 / 1.54 / 6.7 | 1.7, 1.8, **5.3** | **4 / 5** | 30 s | 180k |
| jungle | 0.9 to 1.5 (two runs) | 1.23 / 1.25 / 6.3 | 0.2, 1.3, 3.8 | 16 / 16 | **43 s** | 206k |
| city | 1.2 (23-city2) | 1.40 / 1.31 / 5.9 | 1.3, 3.4, 2.8 | 12 / 17 | 40 s | 203k |
| snow | 1.2 to 1.4 (29, 30) | 1.14 / 0.90 / 6.2 | 2.1, 1.7, 1.1 | 17 / 18 | 26 s | 226k |
| desert | 1.4 (37-raider) | 1.11 / 0.95 / 4.1 | 1.5, 3.0, 2.2 | 17 / 19 | 35 s | 223k |
| harbour | 2.0 (40-harbour3) | 1.21 / 0.95 / 5.0 | 0.6, 3.2, 2.1 | 19 / 18 | 33 s | 260k |
| fleet | not recorded | 1.92 / 1.19 / 4.6 | 3.8, 2.3, 2.8 | 9 / 15 | 84 s | 374k |

(Bots: 20 seeds, human 10. The author's figures are from different builds, one or two runs each.)

## What has to be settled with the difficulty

1. **The first level is the hardest of all for three ships** (4 and 5 of 20 clear it, against 12 to 19 elsewhere), because of its third peak (5 ships a minute, the other levels' peaks 1 to 4). As the first level it must be the easiest.
2. **Extends**: a level gives 180k to 370k points, so one run through seven gives about 1.7 million: at one every 80,000, some 20 ships. The thresholds were set for one level.
3. Bosses: jungle 43 s and city 40 s for the rungs near the author, against the 45 s they stay; fleet 84 s.
4. The author loses 1.5 to 2 times what these rungs lose in snow (as first made), desert and harbour, about the same or less in farmland, jungle and city: the difficulty values are to be set by the author's play, not by one scale for the bots.
5. Levels do not follow one another yet. `LEVELS` keeps its order (a recording names a level by its index there); the order is a list of its own.

# Level and boss candidates

Candidate motifs and bosses for new levels. Once one is chosen, write its strategy as a document before building (the rules for building are in `LEVEL_AUTHORING.md`). Nothing here is decided; this is material for choosing.

## Before choosing: what a candidate needs

The candidates below were written before the jungle was made and name only ground enemies and set pieces. That is not enough (`LEVEL_AUTHORING.md` §9): before one is built it needs **a place for each section, 5 or 6 air enemies of its own, and one mechanism of the place**. First thoughts, to be worked out in the design document:

| # | Places, one per section (first thoughts) | Air enemies of its own (first thoughts) |
|---|---|---|
| 1 Harbour and fleet | Container yard, shipyard and slipways, breakwater and lighthouse, oil terminal, open sea, reef, ice-free strait, inside the fleet | Catapulted seaborne fighters in pairs, torpedo planes low over the water, balloons moored to ships, gulls of drones from a tender |
| 2 Snowfield and railway | Frozen river, marshalling yard, conifer forest, snow fields, viaduct, quarry, mountain tunnel mouths, station town | Ski planes that land and turn, airships dropping guards onto the train, gyrocopters out of wagons, paragliders |
| 3 Dam and gorge | Upper lake, dam crest, spillway, gorge, power station, cable bridges, lower town, flooded plain | Gliders hugging the walls, cable-car gunners, rocket interceptors climbing past, kites on wires |
| 4 Industrial city at night | Docks, tank farm, steelworks, railway yard, elevated road, slums, towers, power plant | Searchlight blimps, police autogyros, swarms from chimney stacks, jet-pack lines along the road |
| 5 Desert mining base | Dunes, salt flat, canyon, open pit, pipeline, oasis, tailings pond, launch site | Ornithopter flights, dust-riding interceptors, sand-borne mines, rockets lifting off |
| 7 Air fleet | Cloud sea, storm front, sunlit deck, hangar deck, refuelling line, wreck field, cloud canyon, the flagship | Deck fighters launching in sight, tethered drones, boarding craft, escort discs circling a ship |

An idea that reuses another level's enemy is to be replaced, not kept for lack of another.

## Criteria

- Does it use this prototype's strengths (destructible terrain and buildings, scorch marks and wreckage that stay, crashes, spreading fire)?
- Does it add a decision the levels made so far do not have (a new enemy, a new device)?
- Can every section be a place of its own, and can it have a whole set of air enemies of its own?
- Can the peaks be placed over a plain surface (such as fields, a lake, a runway)?
- How large is the machinery that has to be newly built?

## Candidates

| # | State | Motif | Terrain and set pieces | New enemies and devices | Where destruction shows | Machinery to build | Effort |
|---|---|---|---|---|---|---|---|
| 0 | **Built** (01-review1, 02-bosscore) | From farmland to an airfield | Fields, a riverside town, ruins in a forest, a lake, a factory, an airfield | — | Crashes and craters, spreading fire, collapsing buildings | — | — |
| 1 | **Built** (41-deck, `LEVEL6_DESIGN.md`) | Harbour and fleet | Wharves, cranes, rows of warehouses → open sea (the peak is over the wide sea) | Ships carrying naval guns (each turret destructible), torpedo boats. Ground enemies move on water | Ships list and sink, burning oil, water columns | Enemies that move on water, sinking | Medium |
| 2 | **Built** without its railway (25-snow2, `LEVEL4_DESIGN.md`) | Snowfield and railway | Conifer forest, a frozen river, a station, an iron bridge | An armoured train (a long enemy, destructible car by car, running alongside on rails), snowmobiles | Scorch marks standing out on snow, the iron bridge collapsing, derailment | A rail type of path, coupled enemies | Medium |
| 3 | Not started | Dam and gorge | A deep valley, stepped rock faces, a dam lake | Cliff turrets, formations threading the valley | Breaking the dam releases the water, and the terrain downstream turns to water | Spreading water (a device that rewrites terrain) | Large |
| 4 | **Built** (23-city2) | Industrial city at night | A grid of streets, factories, chimneys, an elevated road | Rooftop anti-aircraft guns, columns of vehicles on the elevated road | At night the light of explosions and fire stands out. City blocks that burn and spread | A night palette with stronger light sources, an elevated road (a road with height) | Small to medium |
| 5 | **Built** (37-raider, `LEVEL5_DESIGN.md`; wind instead of the chained explosions) | Desert mining base | Dunes, rock plateaus, a mining plant, pipelines | Turrets that come out of the ground, enemies inside a sandstorm | Chains of secondary explosions along the pipeline | Chained secondary explosions, a sandstorm that blocks sight | Medium |
| 6 | **Built** (14-jungle3; 13-jungle2 played twice) | Jungle river | Dense jungle, a great winding river, riverside villages | Gunboats going up the river, turrets hidden under the canopy (burning it reveals them) | Fire opens up the forest and shows hidden enemies (destruction helps you win) | Hidden enemies (an extension of the present fire-spread machinery) | Small |
| 7 | **Built** (49-core, `LEVEL7_DESIGN.md`) | Air fleet (no ground) | A sea of clouds, distant ground seen through gaps | Fly over large ships, destroying deck turrets and hangars | Parts of the ships fall below the clouds | "The top surface of a huge enemy" in place of terrain | Large |

## Boss candidates (considered together with the level)

| # | Level | Boss | What it shows |
|---|---|---|---|
| 0 | From farmland to an airfield | **Flying fortress (built)**: left and right turrets and engines, main body | Parts split off and fall; when destroyed, about 10 chunks crash |
| 1 | Harbour and fleet | A large battleship | Each turret destroyed makes the ship list; in the end it sinks, leaving a water column and burning oil |
| 2 | Snowfield and railway | A railway gun (an armoured train carrying a giant gun) | Destroy cars while running alongside; when the last car is destroyed it derails and rolls over the snow |
| 3 | Dam and gorge | A fortress built into the dam | Destroying it bursts the dam, and the terrain downstream turns to water |
| 4 | Industrial city at night | A giant armoured vehicle running on the elevated road | Destroy it with the road and it falls into the city blocks, and the fire spreads |
| 5 | Desert mining base | A drilling machine that comes out of the ground | Setting off the pipeline does heavy damage |
| 6 | Jungle river | A large river gunboat going upstream | Burning the surrounding forest reveals the escort turrets hidden in it |
| 7 | Air fleet | The flagship of the fleet | Fly over the deck, destroying parts up to the bridge |

## Music candidates (considered together with the level)

Decided (the author): **the music of the stage proper changes with each stage. The boss music is shared by every stage, and only the final boss has a different piece** (the same form as Gradius: when the shared boss music plays, you know on any stage that the boss is coming).

The same on every stage: the board-like sound (FM and playback of recordings), the limit on simultaneous voices (FM 8, drums 3 groups), the form that joins segments (a sequence of segments per section, a fill before a peak, a key change at the close). Different on each stage: tempo, key, rhythm, the prominent timbre. The mechanism and rules are in `SOUND_DESIGN.md` §9.

| # | Level | Idea for the stage music |
|---|---|---|
| 0 | From farmland to an airfield | **Built**: 150 BPM, D minor, led by a distorted lead in the middle range |
| 1 | Harbour and fleet | **Built**: 164 BPM, B minor, a heavy march (G major was too bright for the author). As first written: 168 BPM, march-like, leaning to a major key. Brass-type timbres. The range opens up at the peak when it goes out to sea |
| 2 | Snowfield and railway | 150 BPM, minor. Fine subdivisions in the bass give the feel of a running train. A bell-like timbre |
| 3 | Dam and gorge | 140 BPM, heavy low end. Changes key when the dam bursts |
| 4 | Industrial city at night | 172 BPM, minor. Leaning to funk, with the synth bass in front |
| 5 | Desert mining base | **Built**: 152 BPM, A minor closing on E (F and G# side by side), hand-drum toms |
| 6 | Jungle river | **Built**: 148 BPM, a minor key that keeps some brightness. Centred on percussion, with many toms in the drums |
| 7 | Air fleet | **Built**: 172 BPM, C# minor; its boss has a piece of its own, `final` (D minor, 166 BPM). As first written: 180 BPM, major and grand. Suited to a final stage (if it is made the final stage, the boss has the final boss music, not the shared boss music) |

Tempos and keys are rough guides. Every candidate is decided by having the author listen.

## How many levels (decided: seven)

Seven: the six made or in progress and the air fleet last, about 24 minutes (a level takes about 3.5 minutes with its boss). The dam is left out: its mechanism (break it and the water takes what is below) is of the same kind as fuel, transformers and ammunition. Difficulty 0.85 to 1.15 then steps by 0.05.

## Present recommendation

- **For stage 2: 6 (jungle river) or 4 (industrial city at night)**. Both can be made as extensions of the present machinery (fire spread, collapsing buildings, light sources) and differ clearly from stage 1.
  - 6 can add the decision "burn the forest and the hidden enemies become visible", where destruction leads directly to winning.
  - 4 changes the look greatly and takes the least effort.
- **If a little more effort is acceptable: 2 (snowfield and railway)**. The armoured train is "a long enemy whose cars are destroyed one by one while it runs alongside", which stage 1 does not have, and it is the most new as a game. The snowfield is a plain surface, so there is no trouble placing peaks.

When work on a candidate starts, change "State" to "In progress"; when it has been played, to "Built (build name)".

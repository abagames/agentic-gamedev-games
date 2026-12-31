# GRAND DETOUR

[![GRAND DETOUR: the twin loops, a race for the farm road, the lift bridge, giant pins and a night road](screenshot.gif)](https://abagames.github.io/agentic-gamedev-games/grand-detour/)

[Play in the browser](https://abagames.github.io/agentic-gamedev-games/grand-detour/)

An open county of flat polygons with roads that go through barns, over broken bridges and upside down. Drive its four courses against the clock, or leave the road and see what is out there. The whole game is presented as an arcade cabinet: a coarse 684x384 picture at 16:9, an attract loop and an instant replay of every crash.

## The county

A 5.8 km ring road and eight side roads join a farm, red tablelands with a road of jumps, a fairground with twin loops, a pine pass, a spiral quarry, a dam and gorge, and a port city. The courses are routes over that one network.

| Course | Length | Passes |
|---|---|---|
| HARVEST LOOP | 3.8 km | farm, drive-through barn, twin loops, pine pass |
| ROCK & WATER | 5.7 km | spiral pit, trench leap, dam, gorge |
| HARBOR LIGHTS | 3.9 km | city at night, lift bridge, riverside hairpin |
| COUNTY TOUR | 8.2 km | every region and every stunt |

## Core interaction and main decision

- Speed is what wins time and what loses the car. Jumps have a right speed: too slow falls in, too fast (above about 125 km/h) lands on the nose and explodes. Loops need about 100 km/h.
- Yellow boards give each bend's direction and a speed that gets round it with room to spare. Going faster is the player's bet.
- Checkpoints extend the clock. RACE is two laps: the first inside the qualifying time brings out a challenger for the second. Beating them gives a third and last lap against a faster one, on a clock that leaves little room. Losing, or running out of time, ends the game.

## Free driving and events

RACE asks for a course, a car and a gearbox; cars not won yet are grey and name the event in FREE that wins them. FREE starts straight on the road. Stop in a lay-by with a DETOUR sign and a card comes up: Enter starts the event, driving on does nothing. Course gates do nothing here; the clock belongs to RACE. After an event Enter goes again and Esc leaves, driving on from the spot; RESTART in the menu still starts that event over, in another car if you like, until you go elsewhere by map or quit. Records are kept for each car. Cars are changed under CAR in the menu, anywhere in free driving and after an event; after first beating Buck you drive on in his.

Eight places round the county have a blue sign. Driving past one puts it on the county map, and MAP in the menu leads back to it at any time. One stands on the way to each event.

- **BARN DASH:** a one-against-one race to the fairground. Beating Buck wins his car: quicker, but it slides.
- **NIGHT FARE:** a race through the city among other cars. Which gap is open keeps changing. Beating Gus wins his taxi: slow, but it sticks.
- **LOOP THE LOOP:** the fairground's twin loops, a turn on the spot, and back through both. Every loop asks for its own speed at the very top.
- **ROCK RUN:** a race down the quarry with the rival behind. Stay ahead of Flint past slow lorries and over the trench; the mirror shows which side he is going for.
- **PINE PASS:** a race over the pines against Wade, who is quick on the straights and brakes early. Stacks of logs leave room for one car at a time: brake later than he does, but not too late.
- **GRAND DETOUR:** the final against Buck, Gus and Flint at once, from the dam down the gorge and across the fields. It opens when the other four races are won. Use their slipstream, and choose when to leave it. First place wins Flint's car.
- **FRESH FISH:** an extra at the docks, with a brown sign: twelve crates of fish to the farms by either of two roads. Long hard bends, hard braking and hard landings throw them out. Enough of them win a fish van that shoves other cars aside.
- **BOWL OVER:** an extra beside the fairground, with a brown sign: 40 giant pins in five racks, 75 seconds. A rack that goes down at once counts double, and a car sliding in sideways is wider. Enough points win a hot rod with a wild tail.
- **WATERWORKS:** a stunt road on the hills beyond the dam: past six cleaning rigs in a water pipe by driving up its wall, then a steep bank and a corkscrew, against the clock, with medals by time. The road is open in free driving too.
- **Cars for more than one event:** a medal in every stunt wins the DAREDEVIL, which stands hard landings and flies further; everything won and medalled wins the COMET, the best car there is, with thrusters that right it in the air.
- **ROUND UP:** an extra by the pasture, with a brown sign: drive eight cows into the pen with the car. They walk away from you and bolt if you rush them. Enough of them win a farm pickup that is at home on grass.
- **DOCK DROPS:** six drops along a pier over the harbour. Come down on the painted targets; nearer the middle is worth more.
- **MESA RUN:** seven jumps down the tablelands, the metres added up. Every jump has its own speed; green on the speedometer is where it lands.

`?event=farm`, `?event=city`, `?event=mesa` and `?event=pier` in the address open an event directly.

`?car=` lends a car without its having been won: `red`, `blue` (Buck's), `taxi`, `orange` (Flint's), `pickup`, `van`, `rod`, `dare` (DAREDEVIL) or `comet`; `?car=all` lends all of them, to change between under CAR in the menu. It works with an event too: `?event=city&car=taxi`. A lent car is not kept: open the game without it and the garage is as it was. Times and medals made in one do count.

## Controls

| Key | Action |
|---|---|
| Enter / 1 | start, go again, skip a replay |
| Arrows / WASD | steer, gas, brake; choose on menus (the course list is up / down) |
| Space | hand brake |
| Q / E | shift down / up (manual gearbox) |
| C, H | view, horn |
| R | back to the course, facing along it; skips a replay |
| F | fullscreen on / off |
| Esc / P | menu: county map, car, settings (time of day, gearbox, driving aid, music, vibration, monitor), controls, leave or quit; Esc / Backspace go back on menus; at the result of an event: leave it |

In fullscreen the browser uses Esc to leave it; the menu then opens too. P opens the menu without leaving.

A standard-mapping gamepad works as well: left stick or d-pad to steer and choose, right / left trigger for gas and brake, A to start, B for the hand brake and back, X horn, Y view, shoulders or the right stick up / down to shift (manual gearbox), Back to return to the road, Start for the menu. Where the browser can (Chrome and Edge), it shakes with crashes, landings, knocks, grass and sliding tyres; VIBRATION in the settings turns that off. Tried with a wired Xbox 360 pad.

## Running

There is nothing to build to play it. Serve the repository root:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
# open http://127.0.0.1:8765/docs/grand-detour/
```

To work on it, see `AGENTS.md`.

## Known limitations

- Frame rate has been measured only under software rendering, not on a real GPU by a tool.
- Sounds are checked by level and spectrum; how they sound rests on the author's comments.
- Difficulty is uncalibrated: automatic and keyboard-style drivers finish every course, but no recorded play session has been analysed.
- FREE has nine events and three extras so far. See `DESIGN.md` for what is planned.

three.js is bundled in `game.js` (MIT, `licenses/three.LICENSE`). All models, sounds, music and lettering are generated by the code.

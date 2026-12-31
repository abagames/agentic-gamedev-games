# GRAND DETOUR design

## Pillar

**One county to roam, where every turn off the road leads to something worth stopping for.** "Grand detour": the way round is the game.

- **Sets it apart:** arcade stunt driving (loops, broken bridges, crashes you watch again) in one continuous place that also has cows, freight and rivals in it.
- **Nearest game:** the polygon stunt-driving cabinets of the late 1980s, for the view, the replay and the punishing jumps. It is far from them in structure (an open county and events instead of one track) and in every road, name, sound and picture.
- **Not this game:** realistic simulation, car tuning menus, music under the engine.

## Built

- **World:** one road network, seven blended regions, four courses, traffic, cows.
- **Jumps** are judged by speed. A take-off above the limit pitches the nose down and the landing explodes. This is the game's signature.
- **Instant replay** is a recording of everything that moved: cars, fences, boards, cows. It starts with things unbroken and breaks them on cue.
- **Explosion:** a few large faceted fireballs that ride with the car, three clouds of smoke, seven recognisable parts. Not a cloud of small particles.
- **Return to course** (R, and after a crash): the last place really driven on the current course, facing along it, never beyond a missed checkpoint. With no course under way, the last road.
- **Speed boards** are computed for an ordinary driver, so they are deliberately a little low.

## Next: a county of events

Direction given by the author: free driving becomes the base of the game. Stopping at certain places starts events. **Races and stunts are the basic events and the only ones that carry progress** (vehicles, the final race). Everything else is an optional, mini-game-like extra: the game can be finished without playing one. ARCADE mode stays as it is, with the gearbox chosen by the player.

### The two pillars

| Pillar | The question it asks | Reward |
|---|---|---|
| Race | Where do I get past, and how do I keep it? | winning gives vehicles and a place in the final race |
| Stunt | What speed does this one take, and how close to its limit do I go? | a medal in all of them wins the DAREDEVIL; silver and gold are for skill |

- **Race:** one solid rival with a character of its own. Not a time trial in disguise: ARCADE already is one.
- **Stunt:** one run over a road of different jumps, the distances added up. No going back. See "The stunt road".
- **Extras:** herding, a small delivery. Collecting may come back here once it has a purpose; twelve cowbells were removed because gathering them led to nothing. One or two minutes each, their own sign colour, rewards that progress never asks for: a car of a character of its own, better at one thing and worse at another, and a record. Only an extra may demand one kind of vehicle.

### Variants

A variant is added only if it changes the best action, and only after the basic form is fun. They are then spread out as what makes each region different.

| Of | Candidate | What changes |
|---|---|---|
| Race | getaway: start in front and hold it | defending instead of attacking |
| Race | through county traffic | reading gaps; the rival has to as well |
| Stunt | landing on a mark | the exact take-off speed, not a longer one each time |
| Stunt | loops | line and speed instead of distance |

Time attack is not an event of its own. A race that has been won offers its best time and a ghost.

### Flow

Agreed with the author and built. Places in `src/places.ts`, rules in `src/game.ts`.

- **FREE starts at once,** on the farm road, in the car last used. No course or gearbox to choose. RACE keeps its own choice of car, below.
- **No clock and no points in free driving.** The dash shows events done and the car. Course gates are scenery there: driving through one starts nothing. The courses, their lap times and challengers belong to RACE; time attack is not an event. Their roads are meant for later races against rivals, started from lay-bys like the others.
- **Finding:** each event has a painted lay-by with an orange DETOUR sign and an arrow over it, a mark on the county map (red: not done, grey: not open yet, green: won or bronze, silver, gold; the small map on the dash shows only those open and not done, and the car as an arrowhead) and, until it is done, a pointer with the distance at the top left. The signs are hidden in a RACE game, where they would mean nothing.
- **Starting:** stopping in the lay-by brings up a card: what it is, the prize, the car, the best in that car. Enter starts, driving away does nothing, and there is nothing else to choose. Passing through without stopping shows nothing.
- **Afterwards:** Enter goes again at once; Esc leaves and drives on from the spot, without the menu. Both wait 0.8 s, so that a late key does not wipe the result. RESTART in the menu starts an event over at any moment, in a replay too, and still the one just left, for another try in another car; going elsewhere by map or quitting takes it away. In a trial (`?event=`) there is no road to go back to, and Esc opens the menu.
- **Travel by map:** eight places, one for each region, stand apart from the events, each with a blue sign (`places` in `src/places.ts`). Driving past one, either way and without stopping, puts it on the map for good. MAP in the menu leads back there, standing on the road. The one for each event is some ten seconds before its lay-by, so the event is still driven up to. Not available during an event, a wreck or a RACE game.
- **Changing cars:** under CAR in the menu, anywhere in free driving, moving or not, and once an event is over; not during one. The first time Buck is beaten, leaving the event puts the player in his car on the spot; a rematch stays in the car it was won with.
- **All operations are in the Esc menu:** MAP, CAR, SETTINGS (time of day, gearbox, driving aid, music, vibration, monitor), CONTROLS (the page HOW TO DRIVE of the attract loop), leave or quit. Outside it there are only driving keys and Enter, and Esc at a result, which leaves the event. P does the same as Esc, and F switches fullscreen; leaving fullscreen with Esc while driving opens the menu, since the browser keeps that key.
- **Saved:** records for each car, medals, places found, the car last used, the settings.
- No order is forced: both events are open from the start.

### Vehicles

| Car | Against the red one | From |
|---|---|---|
| Red car | sure-footed; every course and clock is tuned for it | the start |
| Gus's taxi (yellow) | 8% less engine, 20% more grip: slow on the straight, quickest for whoever dares to press on in bends | beating Gus at NIGHT FARE |
| Buck's car (blue) | 20% more engine, 8% less grip, 12% less at the rear | beating Buck at BARN DASH |
| Flint's car (orange) | 25% more engine, 14% more grip: the best of the rivals' cars | winning the final, GRAND DETOUR |
| Farm pickup (green) | grips on grass and dirt nearly as on the road; 5% less engine and 5% less grip on the road | a medal at ROUND UP |
| Fish van (salmon pink) | 1.8 times as heavy when it touches another car: shoves them aside, and survives blows that wreck the others; 10% less engine | a medal at FRESH FISH |
| Hot rod (black) | 28% more engine, 14% less grip at the rear: the tail hangs out | a medal at BOWL OVER |
| DAREDEVIL (white, striped) | 15% more engine, 8% more grip, and it stands landings 40% harder: every leap of MESA RUN can be taken 5 to 25 km/h faster | a medal in all four stunts |
| COMET (violet) | 40% more engine, 25% more grip, better on grass, lands like the DAREDEVIL, and has thrusters: the best there is | everything: all races won, a medal in every stunt and extra |

**The COMET's thrusters** (`src/jets.ts`), asked for by the author, fire by themselves, with no key: when the car would come down leaning, or harder than it stands, they turn it wheels down for the ground it is going to meet and brake the fall. Inside the limits of a jump, and round a loop at speed, they stay silent and the car flies like any other. They do not prevent every wreck. They work with the driving aid off too; inside the water pipe the aid does the turning. **A leap of MESA RUN on which they fired counts nothing**, by the author's rule: otherwise foot down all the way won the stunt.

The extras' cars replaced a horn that moos and two paints for the red car, by the author's wish. Each looks its own from outside and from the seat: cattle horns on the bonnet, a fish on a blunt nose, an engine standing out of the bonnet. The first medal puts the player in the car on leaving, as with a rival's car.

**Lamps are flat panels** with no glow (`lamps` in `src/models.ts`), found on each body by the paint of its lamps, so a new car needs nothing more than lamps painted `HEAD` and `TAIL`. A brake lamp is wider than a tail lamp, since far away it is a few dots. The challenger of RACE has none: it is not really there.

**RACE ends** (`RACE` in `src/game.ts`): a lap to qualify, a lap against a challenger, and for a win a third and last lap against one 4% faster. Points come from winning, not from patience. With the clock alone scripted drivers of every speed but the slowest went on without limit. The third lap is meant for experts, by the author's wish: its clock is 1.02 of a fair lap, against 1.5 and 1.36 before it. The laps stay independent: time left over turns into points. The gap to the challenger is given in seconds first, since the lap is a race against a time. The challenger cannot be touched, so there is no wide mirror: seeing them behind would not change what to do. The small one comes up only within 45 m.

**RACE asks for a car after the course** and before the gearbox. All seven stand there; one not won is grey, can be looked at, names the event in FREE that wins it, and cannot be started. The clock and the challengers are the same for every car, so the car is also a choice of difficulty: a scripted driver qualifies on all four courses in all seven. Best laps are kept for each car (laps from before belong to the red one); lists show the fastest with its car's colour, and the score table stays one table with the same mark.

**Every car has its own engine, horn and dash colours** (`VOICES` and `TRIM` in `src/cars.ts`), since the usual view is from the seat. Buck's is higher and harder, the taxi round and worn, Flint's high and clear, the pickup low and rattling, the van a muffled drone, the hot rod deep and uneven at idle. The red car's are as they were. Dials, needles and the marks on them are the same in all, so that a speed is read alike everywhere. No horn moos.

All jump alike: the speeds a jump lands from do not depend on the car. What differs is how soon the speed comes and how it holds a bend. When the player takes a rival's own car, that rival drives a red one. Data in `src/cars.ts`.

Later candidate, not agreed: a light buggy. A car that jumps differently would need its own speeds on the boards.

### Order of work

1. One race (farm). **Built and accepted:** see "The farm race".
2. One stunt, with a region of its own: the mesa run. **Built and accepted:** see "The stunt road".
3. Joining them to free driving: signs, cards, retry, saving, the second car as a reward. **Built and played.**
4. The port city, agreed with the author: the race NIGHT FARE (**built**), the stunt DOCK DROPS (**built and accepted**), then the balance of the three cars.
5. The quarry race ROCK RUN: **built and accepted**. The stunt LOOP THE LOOP: **built and accepted**. The final, GRAND DETOUR: **built and accepted**. The balance of the cars: **settled**. The race over the pines, PINE PASS: **built**, the trial accepted. The stunt WATERWORKS, a water pipe, a bank and a corkscrew: **built**, made a stunt by the author's word; see "The waterworks". Every region now has an event; about one race and one stunt each was the aim. A region without a stunt place does not get a forced one.
6. Extras: herding, ROUND UP, **built**; see "The herding". A delivery, FRESH FISH, **built**; see "The delivery". Bowling, BOWL OVER, **built**; see "The bowling".

## The farm race: BARN DASH

Start line of HARVEST LOOP to the fairground, 1.5 km, about 45 s, no traffic. Its lay-by is just before the start line; `?event=farm` opens it directly. The player starts 12 m behind BUCK.

- **The rival is a real car** (`src/duel.ts`): the same `Vehicle` as the player's, driven by the autopilot with a side of the road to aim for. It never teleports or changes its engine. It eases off when well ahead and digs in when behind, by at most a share of its own speed limits.
- **Off the line** it keeps to its own lane for 80 m. Blocking starts at the approach to the first bend: while both cars only accelerate, the player has no answer to it.
- **It covers the side the player shows,** 0.4 s late, and then stays with that answer for 1.5 s. Showing one side and taking the other is a way past.
- **Slipstream:** close behind another car the air resistance goes. The rival uses it too.
- **Pressure:** hounded for about 12 s it overcooks a bend and leaves room on the inside.
- **Contact** pushes both cars. Closing at more than 9 m/s wrecks the player.
- After a crash the race waits while the replay runs.
- Two gates and the finish must be driven through, between the posts; R goes back before a missed one. They keep the race on the road: the short cut behind the white barn is real but does not pay.

## The city race: NIGHT FARE

Start of HARBOR LIGHTS to the riverside, 1.64 km, about 50 s, always at night. Its lay-by is just before the start line; `?event=city` opens it directly.

- **The question is which gap, not which side of the rival.** GUS never blocks. Rival and player pick their way through eleven other cars, some slower, some oncoming.
- **No single line works.** Which side is open changes from one meeting to the next, listed as `meets` in `DUELS.city`; a test drives five fixed lanes and all must crash and lose.
- **The same every time.** Each car waits out of sight and sets off when the race comes near, so it is met at the same place whatever the pace. The race can be learnt.
- **GUS** (`thread` in `src/duel.ts`, `weave` in `src/weave.ts`) plays each lane forward 3.4 s and takes the best. Shut out of his gap by the player he has to brake, or hits something.
- **The lift bridge** is taken at 80-118 km/h, green on the speedometer. No other car goes over it.
- After a wreck, cars near the place of return are taken away.
- Closing at more than 9 m/s wrecks either racer, as in the farm race.

## The loops: LOOP THE LOOP

The fairground's twin loops westwards, a turn on the spot, and back through both the other way: about 35 s. Lay-by on the harbour road just before the first loop; `?event=loops` opens it directly.

- **Every loop asks for a speed at its very top,** and pays up to 100 points for it: full within 2 km/h, nothing from 15 off. Getting round is no contest: with the foot down any car does it from 58 km/h.
- **The climb costs speed, and not evenly.** Driving in at anything from 54 to 70 km/h gives about 55 at the top; above that the faster car loses more. So the speed on the sign is not the speed to arrive with:

| Loop | Asked at the top | Drive in at | Asks |
|---|---|---|---|
| WARM UP | 60 | 77 | more than the sign says |
| FULL SWING | 100 | as fast as it goes | foot down at once after the first |
| TIPTOE | 48 | 48 | just enough not to fall off |
| HOMEWARD | 80 | 108 | hard on it again, but not flat out |

- **The order matters:** neighbours are far apart, and only the second can be had flat out. A first order with 80 on the way back paid for foot-down there as well.
- Falling off, rolling back or driving round is 0 for that loop, and the run goes on beyond it. A wreck before the car is out of the loop takes its points away.
- **The turn** is made on the open ground beyond the second loop, anywhere and in any way: brake and full lock, or the handbrake. TURN ROUND stands on two signs and on the screen until the car points back. Its time does not count, only the 90 s clock. A turning road was built first and dropped on the author's advice: it was dull to drive and a false fork on the courses.
- The signs before the loops and at the turn stand only during the event. No road was added for it.
- Steering matters in the turn only: with the driving aid the car is kept in the middle of a loop, so lanes were not used for points.
- Without the aid, no simulated driver has survived FULL SWING.

## The quarry race: ROCK RUN

From the rim down the terraces, over the trench and up towards the dam, 2 km, about 60 s. It ends before the county road and its traffic. Lay-by just before the start, reached past the QUARRY sign; `?event=pit` opens it directly.

- **The player starts 20 m in front and has to stay there.** Being passed is not the end: the place can be won back.
- **The question is where to put the car,** with Flint in the mirror and a slow lorry ahead. The side chosen for a lorry leaves the other one open.
- **FLINT** closes up in the tow, shows one side for about 0.7 s, then goes for the side the player is not on and stays with it for 1.5 s. His car is quicker than the red one (25% more engine, 14% more grip), and is never moved or sped up beyond that. Well ahead, he eases off.
- **Why the lorries:** nearly every bend of the pit goes right, so without them keeping to the right was both the fastest line and the best defence, and watching the mirror did not pay at any strength of the rival.
- **The mirror** is wide and always there in this race. It is drawn, not a second view.
- **The trench** is taken at 87-118 km/h, green on the speedometer.
- A win brings no car but a place in the final race.

## The pine race: PINE PASS

From the fairground over the pines to the farms, 1.5 km, about 48 s. Lay-by on the county road past the fairground, just before the start; `?event=pines` opens it directly. A win brings no car but a place in the final. Settings in `DUELS.pines`.

- **The question is how late to brake.** WADE has 30% more engine and blocks on the straights, but brakes early.
- **The gap:** at three places two stacks of logs close one half of the road and then the other, 30 m apart (`LOGS`). Only one car fits: whoever is first keeps the place, and whoever comes too fast ends in the logs. A gate at each first stack keeps cars from going round.
- **Once passed, he brakes late too** (`stung`), so a lead has to be defended at the next gap.
- **No road was changed.** The logs stand during this race only, and the bends' speed boards next to them are away meanwhile. The county's own cars stay out of it.

## The herding: ROUND UP

An extra beside the farm road: eight cows, a pen at the west end of the pasture, 75 s. `?event=herd` opens it directly. Rules in `src/herd.ts`.

- **The question is whether to bring them all at once or in two goes.** Five graze near the pen's side, three at the far end. The near ones first are safe after about 27 s, but the rest may run out of time; all together is quicker, with nothing in the pen until the very end.
- **How cows move:** straight away from the car, so it has to go round behind them. They keep together and carry each other along. Come too fast or too close and they bolt, each its own way. The horn sets far ones ahead walking and frightens near ones.
- **A cow that is hit** flies and lands unhurt, as everywhere in the county. It costs time, nothing else.
- **Medals** at 4, 6 and 8 cows. All eight end the run, and the time counts. One best, whatever the car.
- **Reward:** from bronze on, the farm pickup.
- **An extra, not an event:** a brown sign and mark, not counted under EVENTS, never pointed at. Starting, going again and leaving work as for events.
- **The plan at the top right** shows pasture, pen, cows and car, because the seat shows nothing beside or behind.
- Cows in free driving behave as before; after a run each is back where it grazed.

## The delivery: FRESH FISH

An extra at the docks: twelve crates of fish stacked in the car, to the farms in 105 s. `?event=fish` opens it directly. Rules in `src/fish.ts`.

- **The question is where to hurry and where to spare the load.** Crawling is too late; driving at the limit loses everything.
- **How crates fall:** a short jolt sways the stack and it comes back; a long hard bend or a long hard brake throws them one at a time. Pulling away is free, since the seat holds them. A lower stack bears more, so a poor start can be saved.
- **Two ways, about as long:** the harbour and farm roads, with the bridge jump (free up to about 90 km/h, dearer with every km/h above) and a cut across the grass marked by a board; or the county road, with its traffic.
- **A wreck** throws out half of what is left. Losing all or running out of time ends the run.
- **Medals** at 6, 9 and 12 crates, for an arrival in time. One best, whatever the car.
- **Reward:** from bronze on, the fish van.
- **Display:** the stack from behind and a ring with the lean in it at the top left; outside the ring crates go. Both ways from above at the top right.
- Sign, mark and counting as for ROUND UP.

## The bowling: BOWL OVER

An extra on the flat grass beside the fairground's tents: five racks of giant pins, 40 in all, 75 s. Lay-by on the farm road beside the grass; `?event=bowl` opens it directly. Rules in `src/bowl.ts`.

- **The question is how to arrive at each rack.** Pins that fall within 2.5 s of the first count double if the whole rack goes. A car is 1.8 m wide head on and 4.2 m sideways, so a heap that a straight run always leaves standing in part goes down to a slide begun at the right moment: too early stops short, too fast scatters pins past their neighbours.
- **One run over different racks,** not the same one set up again:

| Rack | Pins | Asks |
|---|---|---|
| TEN PINS | 10 | a slide with the handbrake |
| THE LINE | 7 | the right way in: along it all fall, across it one or two |
| THE SPLIT | 6 | sideways over both heaps at once, or straight along both from the side |
| THE BOW | 7 | a steady bend round it |
| LAST TEN | 10 | the slide again, over a wider heap |

- **Any order, any direction.** Leftovers can be fetched for single points: go back now, at the end, or not at all.
- **Pins** weigh 95 kg, slow the car and turn it, and never wreck it.
- **Medals** at 36, 52 and 66 of 80, set from simulated drivers.
- **Reward:** from bronze on, the hot rod. One best, whatever the car.
- **Sign, mark and counting** as for ROUND UP.
- **Display:** points top left, the green from above top right, with pins still up, `X2` for a rack that went at once, and the car.

An earlier idea, throws at one rack with the car put back each time, was left out before it was built: it repeats itself as the dropped trench stunt did.

## The waterworks: WATERWORKS

A stunt on a road of its own on the hills beyond the dam: a closed water pipe with six cleaning rigs, a steep bank, a corkscrew, 150 s. Lay-by on the way up from the ring road (sign PIPE); `?event=pipe` opens it directly. Rules in `src/pipe.ts`; reasons, measurements and settings in `HANDOFF.md`.

- **A road first:** it leaves the ring road and comes back to it, and can be driven through in free driving in both directions. The rigs are there during the event only.
- **Speed alone holds the car** to the wall of the pipe and in the corkscrew. Rigs are passed up the wall; height on the bank, above the water, keeps the speed.
- **Every restart is from 0 km/h** with room enough for what comes next, with and without the driving aid.
- **Medals** at 120, 90 and 70 s, set from simulated drivers. A best time for each car, like the other stunts. It began as an extra; the author made it a stunt, since a road is driven here and not a game played.
- **Sign, mark and counting** as for the other events.

## The final: GRAND DETOUR

From the dam down the gorge and across the fields, 2.1 km, about 60 s, four cars at once. Lay-by just east of the dam; `?event=final` opens it directly, won races or not. Rules in `src/pack.ts`, settings in `DUELS.final`.

- **It opens when BARN DASH, NIGHT FARE, ROCK RUN and PINE PASS are won,** in whatever cars; once won itself, it stays open. Until then its card names the races still missing, and the pointer to the next event leaves it out.
- **The question is whose tow to use and when to leave it.** Whoever leads the field across the fields tows the others past.
- **Three stretches:** the dam (300 m), where the player starts last and catches up; the gorge (700 m, six bends), which sorts the field; the fields (1 km), a crest that lifts the cars, then two fast bends (about 165 km/h) and the run to the line.
- **The rivals** keep their habits: FLINT leads and attacks, BUCK blocks the side he is shown, GUS slips through gaps. All tow, block and dodge each other as well as the player. Near the player they drive flat out; well ahead they ease off, so the field stays together.
- **Their engines are close to the red car's** in this race (4% more for Flint, 2% for Buck, none for Gus): with the engine of Flint's own car nobody could pass him, tow or no tow.
- **They match the player's car:** 10% harder in bends against the taxi, 8% easier against Buck's car, 6 and 7% easier against the pickup and the van, 2% harder against the hot rod, so that every car gives a race at ordinary speed. Against Flint's car they stay as they are: it is the reward.
- **Only first place wins.** The result lists all four. A win brings Flint's car and fireworks.
- The mirror of ROCK RUN is there too and shows everyone behind.

## The pier: DOCK DROPS

Straight on where the harbour road bends to the bridge (sign STUNTS): a pier over the water, out along one deck and back along another, 1.36 km, about 50 s. Lay-by at the start; `?event=pier` opens it directly. Jumps in `PIER` in `src/track.ts`, points in `points` in `src/leap.ts`.

- **Six drops onto painted targets, one run.** Dead centre (within 1.5 m) is 100 points, falling to nothing at the rim. The result says how far off it was: `4.2M LONG`, `3.0M LEFT`.
- **How it differs from MESA RUN:** there further is always better, up to the limit. Here too far is as bad as too short, so every jump has one right speed and one right lane.
- **All take-offs are alike.** How far a speed carries is learnt once and used everywhere: 60 km/h 13 m, 80 km/h 22 m, 100 km/h 33 m, 120 km/h 46 m.
- **The target cannot be seen from the ramp,** so a disc hangs high over each one: its side gives the lane, its distance the speed. Green on the speedometer is any landing on the target; its middle is about the centre.

| # | Drop | Target | Asks |
|---|---|---|---|
| 1 | GANGWAY | 26 m, middle | the first feel for speed and distance |
| 2 | PORT SIDE | 22 m, left | the lane as well |
| 3 | SHORT ROPE | 14 m, right | brake hard, change sides |
| 4 | LONG HAUL | 42 m, middle | foot down at once |
| 5 | TIGHT TURN | 22 m, right | the speed right out of the hairpin |
| 6 | LAST CALL | 17 m left, or 42 m right for 200 and smaller | the safe one or the bet |

- **A miss costs only the points.** The deck goes on below, and nothing is repeated. In the water, the drive goes on past that drop.
- Medals at 380, 480 and 570 points, set from simulated drivers.

## The stunt road: MESA RUN

A region of its own in the west: red tablelands, one road that climbs from the county road and steps down over seven leaps. Its lay-by is at the start line up on the rim; `?event=mesa` opens it directly. Rules in `src/leap.ts`, jumps in `MESA` in `src/track.ts`.

- **One run, about 80 s; the metres of every leap are added up.** Nothing else scores. Falling short, a wreck or driving round a jump is 0 m for it, and the run goes on beyond it by itself, rolling. No jump can be repeated.
- **Every jump has its own speed,** because the same jump seven times made foot-down the best play everywhere:

| # | Jump | Lands from-to, km/h | Asks |
|---|---|---|---|
| 1 | RIM | 78-126 | the first feel for the limit |
| 2 | STEP ONE | 83-125 | the same, further, with the next one close behind |
| 3 | STEP TWO | 89-111 | brake at once after landing: its slope is short |
| 4 | ELBOW | 62-117 | foot down: only the way out of the bend counts |
| 5 | CLIFF | 104-117 | a narrow window: too slow falls in, too fast blows up |
| 6 | BIG GAP / SMALL GAP | 116-132 / 82-126 | a wide gap, or a safer way round that leads slower into the last jump |
| 7 | CANYON | 106-131 | the longest; the last few km/h are worth 30 m |

- **What a landing survives** comes from the shape of the far side. A hill that steepens as the flight gets longer carries it down softly; past its end the ground is flat and the landing is too hard. Above about 126 km/h the nose dives unless the slope falls away steeply.
- **On the speedometer** green is where the next jump lands and red where it does not. The name and speeds stand at the top, and on a board before the jump.
- 100 s of clock, waiting during replays, so that crawling or turning back for a longer run-up does not pay.
- The road is part of the county: it leaves the ring road north of the farm (sign STUNTS), can be driven at any time and comes back near the pines. The four courses do not use it, and nothing on them changed.

An earlier stunt, leaping the quarry trench again and again with a growing multiplier and a bank, was dropped: going back to the start with R after each leap was dull.

# Handoff (a new session reads this first)

Reading order: `AGENTS.md`, this document, `DESIGN.md`, then `REVISION_HISTORY.md`.

## Present state

- Everything under "Built" in `DESIGN.md` works. The author has played it build by build and accepted the courses, the boards and gates, the explosion, the crash sound, the cow's voice and the replay.
- Checked by `npm test` (191 tests): full laps of all four courses by the autopilot and by a keyboard-style driver with 0.15 s reactions; loops with and without the aid; both jumps too slow, at the posted speed and too fast; every road surface continuous; every bend passable at its board's speed; traffic; cows; crash and replay; return to course, from every jump, loop and drop of free driving and of the races; the whole cabinet flow.
- Checked in a real browser page: every key, saving, sound level, no console errors.
- **Not checked:** frame rate on a real GPU by measurement, a wheel, gamepads other than a wired Xbox 360 one, F on itch.io itself (it works inside a plain cross-origin frame), calibrated difficulty.

## The author's decisions for this game

- Original courses that blend several regions; no track taken from another game.
- Low resolution, close to the old cabinets, at 16:9. No web-page feel anywhere.
- All operations in the Esc menu; cards take only Enter, and a result also Esc, which leaves the event at once (asked for by the author; not yet played). P does what Esc does and F switches fullscreen, for the sake of fullscreen, where the browser keeps Esc. Travel goes to places found by driving past, not to events. Cars change anywhere in free driving.
- No music while driving. It plays in the replay, on the menu pages and, asked for by the author, through the title and demos; see "Title music" below.
- Crash sound: an ordinary, heavy car crash. Tried and dropped: mostly glass, mostly ringing metal.
- Cow's voice: a plain long "moo". A growling, sulky one was tried and dropped.
- Cows stay.
- Few words, as in an arcade: no taglines, nothing explained that can be seen or learned by driving. Screens name the key Enter; there are no coins.
- Lamps are flat bright panels, without glow.
- Boards and gates: speeds are right, a gate and a painted line mark each checkpoint.
- The course list is chosen with up and down.

- Races and stunts are the basic events; everything else is an optional extra.
- **The driving aid stays a setting, on by default.** The author asked whether it could be off for everyone and left it as it is after the measurements; see "The driving aid" below.
- **One steering for everyone:** the setting LIGHT / NORMAL / HEAVY is gone, NORMAL is what is left.
- **The county map lists events by kind:** races with the final, stunts, extras; one not done yet names its kind, a done one its result.
- Variants of races and stunts are welcome where they change the decision (see "Variants" in `DESIGN.md`).

## Plan

Follow "Order of work" in `DESIGN.md`.

1. **Farm race** (`?event=farm`): the author won at the second try and accepted BUCK's strength; the start was then made fair. Done.
2. **Mesa run** (`?event=mesa`): accepted by the author. Done.
3. **Events joined to free driving, with Buck's car as the prize:** built as agreed (see "Flow" and "Vehicles" in `DESIGN.md`).
   Played by the author, whose remarks led to travel by map, the menu keys, leaving the race in the car just won, and free driving without clock or points. Done.
   An ordinary driver takes 6 s from the start of FREE to the farm lay-by, 34 s from there to the mesa one, and 74 s from the farm finish back round to the farm lay-by (`npm run lab:trip`).
4. **NIGHT FARE** (`?event=city`): built. The author said to go on without comments on it. If crashes are ever called random: fewer `meets`.
5. **DOCK DROPS** (`?event=pier`): accepted by the author. Done.
6. **Wide picture, places on the map, one Esc menu with a controls page, replay camera:** built and committed. The author has played the build and reported the replay camera, since corrected; no comment yet on the wide view or the distance from a place to its event.
7. **ROCK RUN** (`?event=pit`): accepted by the author. Done.
8. **LOOP THE LOOP** (`?event=loops`): accepted by the author. Done.
9. **GRAND DETOUR**, the final (`?event=final`): accepted by the author. Done.
10. **PINE PASS** (`?event=pines`): the trial accepted, made an event since. See below.
11. Later ideas: ghost of the best lap (see "RACE"), new stunts (corkscrew, wall ride), weather, wheel support, touch controls.

## PINE PASS

The author accepted the trial and had it made an event (`?event=pines`; see "The pine race" in `DESIGN.md`). Built since and **not yet seen by the author:** the lay-by past the fairground, its place on the map, and that the final now needs it as the fourth race.

Simulated drivers in the red car (`DUEL=pines npm run lab:duel`), 8 races each, uncalibrated, by how hard they plan to brake:

- Early (3.5 m/s2) 0%, usual (6.5) 13%, late (10) 38%, later (18) 50%, as late as can be (40) 50%. Sitting behind and never braking 0%, the latter with four wrecks.
- Drivers with human reactions 0 to 13%, with up to one wreck a race.
- **Weak spots:** a perfect driver loses nothing by braking as late as can be; only imperfect hands are punished for it. Half of the late drivers' passes come at the first gap, and the lead then often holds.

## Under way

1. **Gamepad: done.** The author tried it with a wired Xbox 360 pad and found it all right: shaking (`src/rumble.ts`), shifting by the shoulders and the right stick (up is a higher gear), steering by d-pad. The d-pad does not shift: it steers, and a slip of the thumb would change gear.
2. **The itch.io page: the files are ready, the upload is the author's.** Everything is in `tmp/grand-detour-itch/` at the root of the repository (not tracked): `PAGE.md` (what to enter in each field, in Japanese), `description.html`, `cover.png`, `screenshots/`, `make.sh`. After any change to the game: commit, then run `make.sh`, which makes a new zip named after the commit; it cuts the pictures from `tmp/grand-detour-trailer/work/`, so keep that folder. The page's words keep quiet about the later events and cars, as the trailer does, because the author found the first trailer gave too much away.
3. **The trailer for X is done:** `tmp/grand-detour-trailer/grand-detour-x.mp4` (62 s, title tune; not tracked), mostly free driving and RACE, with BARN DASH and BOWL OVER as the only events. `clips.js` is the cut list, `make.sh` records it all again. It was made before P was added to the menu hint on the screen.
4. **Lorries left at the jump of ROCK RUN,** left as it is for now by the author's word: ordinary cars of a race stop short of its jump and stay until the race is over. Up to three lorries can stand at the foot of the ramp there, on the right half. Whoever crashes comes back 84 m before the ramp, and only cars from 15 m behind to 70 m ahead are taken away then (`respawn` in `src/game.ts`), so the lorries stay in the run-up; the left side is free. The mend would be to take away all cars up to the gap as well.

## Next step: not decided

Everything planned is built: nine events, three extras, nine cars, RACE with an end. Nothing is half done. The newest have been through the author's hands: WATERWORKS, corrected by their remarks and then made the fourth stunt (what is still unsaid: see its section); the DAREDEVIL and the COMET, whose performance is accepted; the engine sounds, accepted. What is left, for the author to choose from:

1. **Play what has not been seen yet** and act on the remarks: Esc at a result, straight back to the road, with RESTART left in the menu for the event just left (`leaveEvent` and `last` in `src/game.ts`; the event's name beside RESTART and the 0.8 s in which Esc does nothing were added by the agent); the third lap of RACE (see "RACE"), the three cars of the extras, the brake lamps, the lay-bys of PINE PASS, ROUND UP, FRESH FISH and BOWL OVER, their rewards, and the final asking for four races.
2. **PINE PASS, if it is too easy or decided too early:** see its weak spots above. Settings to change: `brake`, `stung`, `latG` and `wait` in `DUELS.pines`, `apart` in `LOGS`. No other race uses them.
3. **BOWL OVER,** by what the author says of it: see "Open" in its section below.
4. **Proposals of the agent, none agreed;** see "Ideas talked over" below. The order the agent advised: play first, then one race for after the final.
5. **Release:** on main; see the end of this document for what is left.
6. **The colours on the speedometer** (green lands the next jump, red fails) are no longer explained anywhere since HOW TO DRIVE was cut down. If somebody is puzzled: a short line on the card of MESA RUN.
7. **Later ideas** in the plan above. None is agreed.

Every new event starts as a `?event=` trial, without lay-by, saving or reward; it is joined to free driving once the author says so.

More courses or events on the roads as they are: advised against. The county tour passes every region but the mesa and the pier, the events hardly share a road, and every region has one. A further event wants a new road, and a question of its own first. Bare bends of the county road are too fast for one: braking late or early is worth 0.9 s over the pines.

### Ideas talked over

The author asked whether a second set of events could take the same lay-bys once all are done. Answer: possible, but only with a question of its own for each; the same roads harder or backwards would be thin. Extras were advised instead, and BOWL OVER came of it. Nothing below has been built or measured.

- **A race for after the final.** What is missing most: once the final is won only records are left. The player then has Flint's car, which nearly always wins, so the rivals have to match it or the race must not turn on speed.
- **A second set,** after the final: a race over the jumps of the mesa road (landing early against flying far; whether a rival can take the jumps is unknown), crates and targets together on the pier, the city against oncoming cars. Lay-bys hold one event each now; the first set would stay reachable through a switch in the Esc menu, not a choice on the card.
- **Mowing,** asked about by the author, not decided. The agent advised against plain covering of a field: going to and fro is best, and the farm has ROUND UP. If it is built: rows of hay that bend and cross, a multiplier for mowing without a break, and cows drawn to the fresh cut, so that what is mown gets in the way later; a field other than the pasture. Measure first that going to and fro does not win.
- **Pushing boulders** into a hole at the quarry: too near to ROUND UP.
- Three extras are enough in number.

## WATERWORKS

A road of the county on the hills north-east of the dam, and a stunt on it. Began as a trial, PIPE RUN; the author played the pipe, then the whole road, could not get round the corkscrew, and asked for restarts from 0 km/h that can always be cleared and for a road joined to the others. Their only remark since was on the speedometer at the bank (now an upper limit), and they then had it made the fourth stunt. **Not said in words:** whether the corkscrew can now be cleared by hand, and how the medals suit. Shape and rules in `src/pipe.ts`; the roads to and from it, `works` and `weir`, in `src/track.ts`.

- **The way:** off the ring road by the sign PIPE between the dam and the city, up to the pipe, through it, the bank and the corkscrew, a turn back and down to the ring road east of the dam. Open in free driving in both directions, without rigs. The lay-by on the way up starts the stunt; `?event=pipe` opens it directly. 150 s; medals at 120, 90 and 70 s (`PIPE.medals`), uncalibrated: simulated drivers reading late and imprecisely take 60 to 130 s, without a wreck 68 to 78. A best time for each car. For its first build it was an extra without medals.
- **Restarts are always from a standstill**, with room to gather speed: 115 m behind the next rig (65 m was too little, above all without the driving aid), 72 m before the corkscrew, before the bank otherwise. Rigs passed before are taken away then. A fall from the corkscrew does not cost the bank again; the author asked for that twice. In free driving the same, whichever way the car was going.
- **The pipe** (13 m across, about 800 m, three bends): six rigs creep along it, each filling 80 degrees of the wall. Which side, from how far, how fast? Nothing holds the car to the wall but speed: any steady speed from about 50 km/h takes it right round. The driving aid turns a car that has left the wall wheels first to where it will land.
- **The bank** (180 degrees, rising to 72 on the outside): water runs over the inside up to `WATER.high` and slows a car. Above the water the car comes to the corkscrew at about 135 km/h, in it at about 100. Both get round: the height is worth time, not the passage. It has no lowest speed, but high up a car goes over the edge from about 130 km/h on, so the speedometer marks up to 125 until its end. Coming down too late throws the car off where the bank ends.
- **The corkscrew** (`TWIST`, 130 m, once round to the right): a trough, whose sides bring the car back to the middle; from the end of the bank on 95 km/h and more is marked on the speedometer. From a standstill 72 m before it the four cars tried (red, pickup, van, hot rod) come in at 91 to 106 km/h. With the driving aid every simulated try got round; without it, by keys 0.2 s late but looking ahead, too; steering only once the car is off the middle, about two in three.
- **Why it is a trough and short:** the author could not get round the first one (230 m, flat across, 125 km/h). What presses a car to the strip goes with the square of its heading against the axis, so a car a few degrees off left the road at the top. Tilting the axis did not help; a wider strip helped little. 160 m left too little to spare from a standstill.
- **What counts:** a rig is passed only from inside the pipe and on wheels; the corkscrew only when driven upside down on its road and then right round. Otherwise the car is put back.
- **Simulated drivers** (`npm run lab:pipe -- 14`, uncalibrated): 65 km/h in the pipe and high on the bank 68 s without a wreck, low on the bank 78 s; reading late and imprecisely 26 of 28 in 80 to 95 s with 2 to 3 wrecks, without the driving aid 14 of 14 in 98 s; a novice 2 of 10, mostly because of the pipe. `bank` instead of seeds: speeds and result for each height on the bank.
- **Weak spot:** flat out and always to the right in the pipe is still fastest for a faultless driver (58 s, two wrecks).
- **To change it:** `RIG.half`, `RIG.room`, `RIGS`, `PIPE.time`; `WATER.high`, `WATER.drag`; `TWIST.long`, `TWIST.cup`, `TWIST.back` (longer asks for more speed, and `TWIST.kph` must follow).

## Title music

`attract` in `SONGS` in `src/music.ts`; its voices (`growl`, `power`, `pad`) and big kit (`B C S T U`) are in `src/audio.ts`. Worked out with the author by ear, version by version; the present one was gone back to by the author's word.

- **Kept:** heavy, D minor with major chords around it, 108 BPM, 71 s. The melody stays within a fifth, with long notes and rests.
- **Dropped:** a brighter country-rock tune in A (not weighty enough); a melody that climbed and grew (too much of it); the same tune in D major.
- An original tune. The author named the Atari cabinets of the time as a reference; no description of their attract tunes was found, so only what their sound boards were like was used: FM voices and sampled drums.
- A browser may hold all sound back until the first key; any key starts it. MUSIC in the settings covers every tune.
- To change it: every track has 512 steps, as the test of the tunes expects of tracks that share a length. `vol` sets its loudness; it measures about the same as the replay's tune.
- **Not yet heard by the author, or not commented on:** the beeps that are back (moving in a menu, last seconds of a clock, starting lights).

## RACE

Reworked with the author, step by step; the rules are in `RACE` in `src/game.ts` and under "RACE" in `DESIGN.md`.

- **Course, car, gearbox.** Cars not won are grey and name the event in FREE that wins them (`carPage` in `src/hud.ts`, pictures by `src/portrait.ts`). Clocks and challengers are the same for all cars, best laps are kept for each. Scripted drivers qualify in the first seven cars, from the slowest to the fastest only 2 to 7 s a lap; the DAREDEVIL and the COMET have not been tried in RACE.
- **Three laps at most:** a lap to qualify, a lap against a challenger, and for a win a third and last against one 4% faster. The author finished a third lap, found that the game went on to a fourth, and wanted an end there.
- **The third lap is meant for real experts,** by the author's wish. `npm run lab:race`, 8 to 12 games a level, no other traffic: nobody slow or middling finishes it, 0 to 42% of the good drivers do and 13 to 88% of the best. **Not calibrated by a person.** Asked of the author and not answered yet: course and car of that third lap, the time left at its end, whether it was easy or close. To change it: `slack` (the clock, lap by lap), `rival`, `step`, `qualify`.
- **The challenger is not a recording:** a computed run at a fixed time, and nothing can touch it. A ghost of the best lap was offered for the first lap, in another colour, with nobody else on the road; the last lap driven as a ghost was advised against, since driving slowly would pay. The author has not decided.
- **The gap** shows seconds and metres with a sign. No wide mirror, since seeing the challenger behind changes nothing to do; the small one of the races comes up within 45 m.

## The extras' cars

The author had the horn and the two paints replaced by a car for each extra and chose these three: FARM PICKUP (ROUND UP), FISH VAN (FRESH FISH), HOT ROD (BOWL OVER). Built, **not yet driven by the author.** Data in `src/cars.ts`: `soft` is grip off the road, `heavy` the weight against another car. A save with a medal owns its car at once; the old horn and paint settings are dropped.

What the simulated drivers say, uncalibrated, 2 to 16 runs each:

- Cornering on grass: pickup 1.17 g, red 0.81, van 0.78, rod 0.73. On the road 1.35 to 1.41 for all four.
- All three can finish every stunt. The van is about 60 points behind red at LOOP THE LOOP (FULL SWING wants more speed than it reaches), the hot rod about 90: its engine shifts the speeds to drive in at.
- Farm race, pulling out to one side: red 88%, van 25%, pickup 13%, with 14 and 5% less engine as first tried. NIGHT FARE, good human-like driver: hot rod 50% with 0.6 wrecks, taxi 50% with 0.3, van 17%, red 0%.
- The final at ordinary speed, waiting in the tow: pickup 38%, van 31%, hot rod 25%, with the rivals matched to them (`match` in `DUELS.final`); without, 0, 0 and 75%. Drivers fast in bends win 88 to 100% in all three.
- **Weak spot:** ramming in the van does not pay in the city, since wrecks still come above 58 km/h of closing speed.
- **Open:** whether the pickup's grip matters where there are few reasons to leave the road; whether the hot rod can be held by hand.
- **Engines, horns and dash colours** for all nine cars are built (`VOICES`, `TRIM`). The author found Flint's car and the COMET light, high and comical in first gear: both now sound below the red car's pitch, with more of the half-order under them and the bright double kept; **accepted by the author.** Measured in a browser: levels within about 45% of the red car's at the same revs. How they sound can only be judged by ear.
- **`?car=rod`** and the like lend a car for a try, `?car=all` all of them; see `README.md`.
- **Labs and memory:** every lab process takes about 0.5 GB. Run one lab at a time; several at once have brought the machine down, twice. Mind that most labs start a process for each policy.

## The cars for all stunts and for everything

The author found that stunts led to nothing and chose a car for them, and a best car of all for whoever has done everything. Built; the author has accepted how they perform. The final still asks for the four races only.

- **DAREDEVIL** (`dare`): a medal in all four stunts (`STUNTS` in `src/game.ts`). `firm` in `src/cars.ts` is how much harder a car may land, and how much faster fly before its nose drops. The speedometer and the leap's name line show its own limits (`hard` in `MESA`, `src/track.ts`), found by driving each leap at every speed.
- **COMET** (`comet`): all twelve, the final among them, so it always comes after Flint's car.
- **The COMET's thrusters** (`src/jets.ts`, `jets` in `src/cars.ts`), asked for by the author; **not yet played.** No key: they fire only when the landing ahead would be a bad one. Simulated, uncalibrated: dropped from 4 to 14 m at any angle it always lands on its wheels, the DAREDEVIL in 7 of 36; out of the twin loops, driven in too slowly, it falls and drives on. A leap of MESA RUN on which they fired counts 0, by the author's rule: foot down all the way had made 696 m without it, against 220 before, and now makes 126. They begin to fire within 3 km/h of the end of the green on the dial. DOCK DROPS, LOOP THE LOOP and the final come out as without them; WATERWORKS was not compared. To change it: `JETS` (`push`, `turn`, `spare`). Sound and shaking can only be judged by the author.
- **Shown:** on the card of a stunt how many of the four have a medal, on the county map how many of the twelve are done, both until the car is won; under the result that wins one. `?car=dare` and `?car=comet` lend them.
- **Simulated drivers, uncalibrated, 6 to 8 runs:** MESA RUN driven to the DAREDEVIL's limits 467 m without a wreck, the red car's best is 412 and it wrecks three times when driven like that; 4 km/h of scatter 420, 8 km/h 375 (red, to its own limits: 390 and 341). On grass the COMET turns as well as the pickup. LOOP THE LOOP goes worse in both, 20 to 100 points, since strong engines overshoot the speeds asked for. DOCK DROPS is the same. WATERWORKS: the COMET is a little quicker without mistakes, and slower with them.
- **The final's rivals** match both (`match` in `DUELS.final`: 1.02 and 1.12). Bold drivers still win every time in them; good human-like ones 0 of 8 in the DAREDEVIL and 1 of 8 in the COMET, about as in the red and in Flint's car.
- **Weak spot:** on the bridge of the harbour race the dial still shows the red car's limit.

## The driving aid

`assist` in `src/vehicle.ts`, DRIVING AID in the settings, does four things: keeps the car in the middle of a loop; 8% more grip and no wheelspin; holds slides; turns the wheels down in the air.

Simulated drivers, on against off, uncalibrated, 4 to 12 runs each:

- **RACE:** HARVEST two laps by nearly everyone against not one lap by anyone; the tour the same but for one lap; QUARRY and HARBOR mostly 5 to 20 s a lap slower.
- **LOOP THE LOOP:** 265 to 397 points against 164 to 277, nothing at FULL SWING. **WATERWORKS:** 81 s against 107 s. **The final:** 61 to 64 s against 67 to 70 s. **ROUND UP,** human-like: 7.5 cows against 3.5. MESA RUN and DOCK DROPS: no difference.
- **What matters is the loops.** Without that part alone nobody finishes HARVEST; without any one of the others everybody still gets round, the best driver 5 to 24 s slower. A driver who steers in the loop himself gets round when he reacts at once, but hardly ever 0.1 s late.
- **If it is ever to go:** on for everyone costs nothing, since rivals and medals were mostly set with it on. Keeping only the loops' part would mean setting them again; the other three left out together has not been measured.
- Not measured without it: NIGHT FARE, ROCK RUN, PINE PASS, FRESH FISH, BOWL OVER.

## The third extra: BOWL OVER

`?event=bowl`; see "The bowling" in `DESIGN.md`. The author had the trial made an extra, without remarks on how it plays. Built since and **not yet seen by the author:** the lay-by on the farm road with its brown sign, the saved best, the hot rod it wins.

Simulated drivers (`npm run lab:bowl`), uncalibrated, points of 80; one run each, the ones with human errors 8:

- Always the nearest pin 28, slowly 22: no medal. Racks along their own line without sliding 53, with slides 54, with slides and leftovers fetched at once 64.
- With human errors: nearest pin 30, straight 45, slides 54 (28-74), slides with large errors 40.
- **Open:** whether sliding into a heap can be judged from the seat, where the car's side is not seen; whether 75 s is right; straight runs already earn silver now and then.
- To change it: `BOWL.time`, `medals`, the gaps in `RACKS`, `PIN.mass` and `lift`.

## The second extra: FRESH FISH

`?event=fish`: twelve crates of fish from the docks to the farms in 105 s, by the harbour and farm roads (jump at the bridge, a cut across the grass) or by the county road (traffic). Rules in `src/fish.ts`, numbers in `FISH`. The author played the trial and accepted it. Built since and **not yet seen by the author:** the lay-by in the port road with its brown sign, the saved best, the fish van it wins. See "The delivery" in `DESIGN.md`.

- A long pull throws crates one at a time; a short jolt does not. The seat back takes most of the push when pulling away. Fewer crates bear more. A landing costs crates above a speed; a wreck costs half.
- The goal stands where both ways take about as long. Move it and one way wins.
- Simulated drivers (`npm run lab:fish -- 4`, uncalibrated; drivers tapping keys late): choosing where to hurry 96 s and 10 crates by the coast, 98 s and 7 to 8 by the county road; brisk 86 and 88 s with 3 and 1; crawling is too late both ways.

## The first extra: ROUND UP

The author played the trial and accepted the herding (`?event=herd`; see "The herding" in `DESIGN.md`). Built since and **not yet seen by the author:** the lay-by with its brown sign, the saved best, the pickup it wins.

Simulated drivers (`npm run lab:herd`), 12-16 runs each, uncalibrated, cows in the pen out of 8:

- Charging 1.0. One at a time 2.1. The near group first, then the far one 7.1-7.8 (five are safe after 27 s, the rest may run out of time). All together 7.6 (done after 60 s, nothing in before 55 s). With slow reactions 5.9 and 6.9.
- Bringing all together in a hurry scatters them: 2.5, measured with 90 s.
- The horn helped no simulated driver; whether it is of use is open.

## The final: GRAND DETOUR

**Accepted by the author** (`?event=final`; see "The final" in `DESIGN.md`).

Simulated drivers in the red car (`npm run lab:final`), 20 races each, uncalibrated:

- Standing still, or keeping out of every tow: 0%.
- Ordinary speed: in the tow and past as soon as possible 30%, waiting in it for the last 300 m 65%. Fast in bends: 75% either way, and 65% without thinking of the tow.
- Drivers with human reactions never win and come in third or fourth. They seldom win the accepted races either (0-10%).
- Flint wins nearly every race the player does not. Alone, the three have not wrecked.
- **The rivals match the player's car** (`match` in `DUELS.final`, agreed by the author): they corner 10% harder against the taxi, 8% easier against blue. In the taxi 70% passing at once and 90% waiting, in blue 65% both; before, 100% and 0%. Keeping out of every tow 5-10% in those two.
- **Weak spots:** the taxi is still easier than red, and drivers fast in bends win 95-100% in the taxi and in blue. Rivals 16% harder against the taxi made no difference. Flint's car, once won, nearly always wins: left so, as the reward for having won it all.
- To make it easier or harder: `latG` and `power` of the three in `DUELS.final`. At Flint 0.95 and 1.06, Buck 0.86 and 1.04, Gus 0.95, ordinary speed no longer wins.

## LOOP THE LOOP

**Accepted by the author.** Simulated drivers (`npm run lab:loop`), uncalibrated; medals at 200, 280 and 350 of 400:

- Foot down 100, one speed throughout at best 140, the signs taken at their word 158: no medal on average, bronze now and then.
- Allowing for the climb: about 4 km/h off 350, 8 off 288, 12 off 257; nearly exact 397.
- The other cars are within 50 points of the red one. Without the aid about 110 less, all of it lost at FULL SWING.

## ROCK RUN

**Accepted by the author** as it is: mirror, Flint's passes, strength and length. Do not change them.

What the simulated drivers say (`DUEL=pit npm run lab:duel`), 20 races each, uncalibrated:

- Standing still, the right-hand lane or the middle all the way: 0%.
- Fast drivers: watching the mirror 50%, not watching 20%, keeping to the inside and dodging lorries 50%.
- Ordinary speed: watching 20%, not watching 25%, inside 20%. **Weak spot: the mirror does not pay there.** Human-like drivers win 0-15% and are in front for 10-30% of the race.
- Flint wrecks himself 0.1 to 0.7 times a race; alone on the road he never does.
- To make it easier or harder: `tune` and `latG` in `DUELS.pit`. At `power` 1.2, `grip` 1.1, `latG` 1.05 fast drivers win 70-80%.

A win at ROCK RUN counts towards opening the final.

The mesa road and the pier are steps down and cannot be driven backwards; every other road can. The trench needs 84-87 km/h.

## The cars and GUS: settled

Decided with the author: no car changes, GUS stays, only the rivals of the final match the player's car. Do not reopen without a remark from the author. What the lab found, uncalibrated, 40 races each unless said otherwise:

- Less grip for the taxi (1.14, 1.10; 10 races each) leaves the final as easy (80-100%) and takes away what the taxi is for: a good human-like driver at NIGHT FARE falls from 60% to 10%. More grip for blue (0.96) makes the farm race easy (90-100%) and leaves the final at 0% for ordinary speed.
- GUS can be beaten without steering only in the taxi on one line, 4.6 m left of the middle; 0.2 m to either side it never wins. `notice` 0.3 closes it, but 0.45 opens others: chance, not a cure.

- The lab's drivers used to corner every car alike, which hid what the taxi is for. They now follow its grip (`tests/lab-car.ts`); red's results are identical to before.
- Night fare, good human-like driver: taxi 45%, red 8%, blue 5%. The taxi has its event.
- Farm race: blue is best for drivers who corner alike in every car (one-side pass 100%, taxi 85%, red 65%). For those who use each car's grip the taxi is best (88%, red 65%, blue 33%). Less engine for the taxi (0.80-0.88) did not change that: the farm road rewards grip, the city road engine. Only roads of another character can part the cars further.
- Mesa run: red best for ordinary hands. DOCK DROPS: all alike.
- **GUS** loses to a car kept in the left lane only when he wrecks himself: he changes his mind about the gap every 0.15 s and runs into the slow car at about 1510 m. Tried and dropped: easing off less (`wait` 0.2 wrecks him more often, 0.1 leaves human-like drivers in red and blue no win), and a cost for changing his mind (either he sits behind slow cars and everybody wins, or human-like drivers in red win 0-4%).
- Must not change: red (every course, clock and board is tuned for it), BUCK.

What the simulated drivers say about the farm race (`npm run lab:duel`), uncalibrated:

- At equal speed (60 races each): sitting behind wins 23%, showing a side and switching 40%, pulling out to one side 63%, diving to the inside 67%.
- Known weak spot: leaning on the rival wins 75%. Closing the inside harder was tried and dropped: it did not stop the dive and made ramming better.
- The drivers with human reactions finish 15-40 m behind and seldom win. The author is better than they are and won at the second try: leave the strength as it is. `wait` (how much it eases off), `latG` (speed in bends) and `nerve` in `DUELS` are the settings to change; `RIVAL='{"latG":0.88}' npm run lab:duel` tries them without editing.

What they say about the mesa run (`npm run lab:leap`), mean metres, uncalibrated:

- Foot down everywhere 104, or 149 by the small gap. The best single speed 290. Reading every jump: 384 with hands good to 1 km/h; 322 good to about 4 km/h and keeping 8 below the limits; 270 keeping 12 below.
- The fork: the big gap wins for good hands (384 against 364), the small one for unsure ones (280 against 271).
- Medals at 220, 300 and 350 m are a guess from these.
- `npm run lab:leap -- jumps` prints distance against speed for every jump. Run it after any change to `MESA`; the speeds shown to the player are `min` and `max` there, and a test holds them to the truth.
- Vegetation outside the new region is scattered from the land as it was before (`World.before`), so the new area moved no tree elsewhere. A further region should do the same.

What they say about the city race (`DUEL=city npm run lab:duel`), 12 races each, uncalibrated:

- One lane all the way, or sitting behind GUS: 0%. Weak spot: GUS eases off when ahead, so the far left lane (-4.4 to -4.8) can win now and then in spite of one or two wrecks. Reading the gaps cleanly: 100% with no crash.
- Human-like drivers 8-25%, with 0.5 to 1.3 crashes a race. In the farm race the same kind never win, and the author won at the second try.
- Weak spot: shut out at the second pair of cars, GUS wrecks nearly every time, and a clean driver then wins by more than 100 m.

What they say about DOCK DROPS (`npm run lab:drop`), 20 runs each, uncalibrated:

- Foot down 97 points. One speed everywhere at best 362. Right speeds but always in the middle lane 481.
- Reading every target: 600 with hands good to 1 km/h, 579 to 3 km/h and 0.8 m, 510 to 6 km/h and 1.4 m, 417 to 10 km/h and 2 m.
- The far target at the end adds 89, 64, 29 and 1 point for the same four.
- `npm run lab:drop -- jumps` prints distance against speed. Run it after any change to `PIER`; `kph` of each target is what the dial shows, and a test holds it to the truth.

What they say about the first two cars (`CAR=blue` before either lab; `TUNE='{"grip":0.9}'` tries other settings), uncalibrated:

- Farm road alone: blue is about 1 s quicker over 43 s and runs up to 1 m wider.
- Farm race: clean drivers win far more in blue (one-side pass 83% to 100%, feint 28% to 94%), because it can pass on the first straight. The two with human reactions get slower in it (46.4 to 47.8 s, 49.8 to 51.4 s) and wreck more: they do not allow for its lower grip.
- Mesa run: red is better for every kind of hand (384-386 against 357 sharp, 318 against 300 ordinary). Foot down out of the ELBOW bend, blue leaves the lip at 119-122 km/h, over the 117 shown, so it has to lift there; red leaves at 114-118. Known oddity: 117-119 wrecks at ELBOW but 120-125 often lands, because the landing misses one edge of the ground. The limit shown is the safe one.
- So neither car is best at both. Weak spot: once won, the race is easy in blue for a good driver; what is left is the best time.

Release: the branch was squashed onto main, with `screenshot.gif` (the GIF of the itch.io page) and a tile in the root `README.md`. Left: the push, which is the author's, and then a check of the hosted page.

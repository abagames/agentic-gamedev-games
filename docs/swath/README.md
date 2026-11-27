# SWATH

A top-down arena shooter where **you only move**. Your weapons aim and fire themselves, and they mow down swarms:
about 3 kills a second in wave 1, around 150 a second by the end. Everything you kill can drop gold shards that
fade in 3.5 seconds. A shard is +1 to the score multiplier (which decays, and is halved when you are hit) and one
coin. Coins are the only way the ship grows: there are no levels. The hull does not come back unless you pay for
it. Twenty fixed waves, each building to its heaviest moment and ending there; the last one is a boss. Nothing
shoots bullets at you: every threat is a body, and every body can be destroyed.

Open `index.html` in a browser (no build step, no server needed).

## Brief

The brief was given, so no tags were drawn: Brotato-style build construction combined with Geometry Wars-style
swarms, score multiplier and neon line shapes; move-only combat; 20 fixed waves ending in a boss; five enemies
readable by shape; fading shards as multiplier + currency + experience; an untimed shop with four offers, reroll,
lock and weapon merging; items that always state a minus and that change targeting and bullet behaviour; three
ships with different constraints. After the first build the person asked for three changes, all made here: far
larger numbers killed far faster, player power that visibly inflates wave by wave, and no enemy bullets (ranged
enemies and the boss throw destructible bodies instead); then a fourth: each wave should end at its heaviest, with
many enemies still on the field. After a recorded session the person found the game without tension and money
piling up late, and asked for levels to be removed and all growth to come from the shop; the experience role of
shards in the original brief is therefore gone (they are multiplier and money). The enemies, weapons, items, ships and look are this
game's own; nothing is taken from either reference beyond those mechanics.

## The full game and this build

The full game is what the brief describes, and this build contains all of it once: 20 waves, 14 enemy kinds plus
the boss, 22 weapons in 5 tiers, 64 items in five families, 42 ships (milestone 6, 2026-11-20: the last ship batch), one arena and six wave modifiers (milestone 7, 2026-11-20; PILLARS and RIVER were built and removed, 2026-11-21). Content is added in
milestones of six ships with the weapons and items they need (the
brief's five enemy kinds became fourteen at the person's request and from their play sessions). It is played on one open floor (the arenas PILLARS and RIVER were removed: neither changed the best build or the best movement); it has six wave modifiers (below), and five levels after a clear (each names
one condition it adds, with kinds a little tougher; prices are the same at every level; each opens when the one
before is cleared), and endless waves past the boss for a run that goes on after its clear. Every ship after the first opens by an
achievement of its own; records are kept per ship and level. Finished and promoted to `main` on 2026-11-27 (build
53-pace); the person played most builds since 10-deepen. History is in `REVISION_HISTORY.md`.

## Controls

| | |
|---|---|
| Arrows / WASD | fly (combat); move the cursor (menus). On the ship select the 42 ships are three rows of 14 (two rows of 18 until milestone 6) and the arrows move as they are drawn (S14-1). Once a level past 0 is open, choosing a ship leads to the level step (s18): tiles 0 to 5, the unopened ones dark, left/right along the opened ones, with the level's terms and its modified waves under them; until then a ship starts the run at once. Each ship keeps its record per level in this browser (highest wave, clears, best score): a gold bar under a tile is a ship cleared at the level shown, a dim one a ship flown there, and the panel names the record (G2, milestone 6); in the level step the same bars sit under the level tiles, for the chosen ship |
| Enter / Space / Z | confirm (menus) |
| Esc / Backspace / X | back: from the level step to the ships, from the ships to the title, out of a menu; in the shop it opens the run's menu (the shop has nothing behind it) |
| Esc / P | in a wave: pause (RESUME, RESTART with the same ship and level, OPTIONS, QUIT TO TITLE; restart and quit ask first). A run quit or restarted is ended with its line marked `quit=1` |
| M | sound on/off (remembered) |
| Pad | left stick or d-pad: fly and move the cursor (eight directions); bottom face button: confirm; right face button: back; Start: pause (standard mapping). Pulling the pad out in a wave pauses; the hit, the bell and the loss rumble where the pad has motors |
| Touch | in a wave, a stick appears where the thumb lands (drag to fly, eight directions); the pause button at the top right of the field. Elsewhere a tap moves the cursor onto what was tapped and a second tap on it confirms (no purchase or sale from a stray tap); the prompts at the foot become word buttons (BACK, MENU, CONFIRM). A level row in OPTIONS is raised or lowered by tapping its right or left half |

Every screen is worked with directions, confirm and back alone (K2): the title (START, OPTIONS), the ships and the
level, the shop, the pause menu, OPTIONS (sound, music and effects levels 0 to 10, screen shake off / half / full,
vibration, full screen, LANGUAGE (English or Japanese; until it is chosen, Japanese when the browser's first
language is Japanese, English otherwise: `lang.js`), CONTROLS, and from it CHANGE KEYS AND BUTTONS: the letter keys for each direction,
confirm, back, pause and sound, the pad's confirm, back and pause buttons, the stick's dead zone, and a reset; arrows,
Enter, Space, Esc and Backspace always work, N is refused as the recording key, and a key already in use swaps) and the end screen (AGAIN with the same ship and level, OTHER SHIP, TITLE; at a
clear, GO ON PAST THE BOSS or END THE RUN). A held direction repeats after a quarter second; one still held when the
screen changes (a wave ending into the shop) does nothing until it is let go. The prompts at the foot of each screen
show the device last touched: key caps for the keyboard, the pad drawn as its shape with the button meant lit.

The page opens on the title, with no start-up card. The browser starts sound only on a key, a click or a touch: the
first one starts it and also does what it would on the title (Enter starts a run, an arrow moves the cursor); until
then the title shows a crossed speaker (on a pad, with "A KEY OR A CLICK STARTS THE SOUND"). The logo is cut, not
printed: each time the title is reached, chasers stand in the lines of the letters, the ship crosses under them and
its fire takes them left to right, each leaves a gold shard that fades in 3.5 s as on the field, and SWATH is the
swath it cut, in the ship's own glowing lines (3.5 s; the menu works throughout). Left on the title for ten seconds, the game plays itself: a simulated
player flies one wave of a run of its own, later in a run (waves 5 to 12, ships in turn), silent but for the music,
to the bell; any press ends it. It reaches no record, best score or recording. Screens give way to one another with
a wipe left to right; the death and the boss's fall are cuts, and the result then fades in over the field.
Ships and levels open as a player goes (G3, N2): a new player has six ships (VECTOR, ANVIL, NEEDLE, WARDEN, RAZOR,
CINDER); every other ship opens by an achievement of its own that asks for the play it is built for (`unlocks.js`:
GILT a multiplier of x50,000, BRACE never more than two weapons to wave 10, PLINTH a wave held standing still 70% of
it, ...). A shut ship's panel names its achievement and the best so far; the end screen names a ship a run opened.
RECORDS on the title lists every ship (open or not, the highest level cleared, the best wave). A clear at a level with any ship opens the next level for every ship (levels per ship, N2, were tried and dropped after s24). A save from
before this (or the old keys) keeps every ship and the levels it had opened.

Levels after a clear (N1): each keeps everything below it and adds one condition, named on the level step: 1 MORE
MODIFIED WAVES, 2 THE FINALES COME EARLIER, 3 THE BELL TAKES THE SHARDS (what lies on the floor when the bell goes is
lost), 4 DOUBLE MODIFIERS, 5 THE TOUGH KINDS COME A WAVE SOONER; and every kind is as tough as half a wave later per
level. Prices, speed and the finales' size are the same at every level.

Everything kept between runs is one save in this browser (T2, `save.js`): the best score, the levels opened, the
records per ship and level, and the settings, under `swath.save` (`swath.save.play` when served from a snapshot, so a
build handed over for play and the working copy never write each other's; one snapshot's save carries to the next). A
browser that still has the old separate keys has them gathered into the save once. OPTIONS, from the title only,
holds SAVE: EXPORT TO A FILE (a download, its text also copied), IMPORT FROM A FILE (drop the file on the window or
paste its text: no browser dialog), RESET RECORDS AND LEVELS (asks first); import and reset keep the settings. A save
from a newer build is not read and never written over. Full screen, which a browser grants only on a key press, is taken
again on the first key after a reload. The tab hidden or the window losing focus pauses a wave and stops the sound.

With `?review=1`, **N** between runs downloads the recorded runs.

## Core interaction and main decision

Sensation: *a stream of fire eats a hole in the swarm, and you thread through the hole to scoop the glitter
before it winks out.*

Guns kill at range, so shards lie where the swarm is, not where you are. Go in for that cluster now (it is money,
the multiplier, and overdrive), or hold the safe line and let it fade. The build changes the answer:
SCATTER and BLADES kill close and leave shards at your feet, LANCE and MORTAR kill far and leave them across the
room; MAGNET, AMBER, BAIT and KEEL change what a shard is worth to chase.

- Progress and score come from one event: a shard touching the ship. Kills score `base x multiplier`; the
  multiplier is +1 per shard and loses `0.5 + 3.5%` of itself per second.
- **Overdrive**: while the multiplier is above the wave's mark (the bar under it), guns fire 30% faster.
- **A hit** costs 1 hull and half the multiplier (so usually overdrive as well).
- **The hull never repairs itself.** The shop always sells REPAIR (+4 hull; 30 coins at wave 1 prices, 30% dearer
  each time, so about the price of a cheap card); MENDER gives +1
  after each wave.
- **Every bell survived lays a bounty on the field** (25 + 10 per wave, VECTOR half as much again) as three piles
  of large shards worth 5 coins each, ringed so they read at a distance. The field stays empty for 3 seconds: go
  and get them, or they are gone when the shop opens (BELL CACHE, build 13). Until 12 it was paid outright, and it
  was most of the early income: without it every simulated player died by wave 4 to 10.
- **Nothing appears nearer the ship than 150.** A spawn ring the ship is in or near slides away from it, so the
  ring drawn is where the enemy will be.
- A wave lasts a fixed time and **builds**: chasers arrive in a steady beat of packs (a new one at least every
  3.6 seconds, usually every 2), each pack larger than the last, and a finale of walls and rings pours in over
  the last quarter, the last of it landing as the bell goes. The
  bell blows away everything still standing. What it sweeps away leaves no shards and no score, so the finale is
  income you cannot take all of. The banner says how many went down, how fast, and how many were swept away;
  then there are 100 ticks to gather what your own kills left.

How the numbers inflate (full-knowledge simulated player, `npm run waves`): kills per second 2.6 in wave 1, 12 in
wave 7, 34 in wave 11, 68 in wave 15, 150 in wave 19. Enemies left at the bell for the same player: 30 in wave 1,
60 in wave 9, 180 in wave 13, 480 in wave 19. Hits taken per wave: about 1 or fewer through wave 9, 1 to 2 after.
Purchases per shop: 2 to 3 all run, with 10 to 370 coins left over. Overdrive is on about half the time.

**The shop**: four offers, and every one can be bought as it stands (a weapon is offered only if it can merge
or a slot is free; a card a purchase makes useless is replaced). A bought slot is refilled at once. Beside REPAIR
and REROLL stands DEEPEN (below). Under each card: KEEP (it stays for the next shop; a ship without KEEP skips
that row). There is no ban (removed after milestone 4: it changed nothing measurable). Offers lean toward the families you already own and toward the ship's own family. Every
purchase of the run raises all prices by 3%, each copy of an item raises that item's price by 35%, and prices rise
16% per wave. OVERCLOCK, CALIBER and PLATING have no cap; price is what stops them. Weapons merge up to tier V
(the shop sells up to III).

**Families: what a build is.** Every weapon and item belongs to one or two of five families. Parts are counted by
different kinds, not copies. The family you own the most parts of (two at least) is your **MAIN** family, and only
its effects are on: at 2, 4 and 6 parts. Until it has four parts another family can overtake it; from four parts
it is held for the run. After that the other families' effects are closed: their parts still do what each card
says, so buy them for that, not for the family.

**There is no last step.** Every further part of the MAIN family makes its effects larger (each has a bound), and
the shop sells **DEEPEN**: parts of the MAIN family bought outright, as many as the next change takes (an effect
switched on, or a size that moves; at some steps one part moves nothing, and then DEEPEN buys two). Its button
names the change, and each part costs 22% more than the last. So every shop asks the same thing again: a part of
mine, or the best card on the shelf. **Past the limit** (M2, after s12): when every size is at its bound DEEPEN sells
parts past it, eight at most, each moving every size of MAIN one step further (the steps are in the next paragraph),
at 400 coins at wave 1 prices, doubling with each part; its button reads PAST THE LIMIT n/8. **Coins kept are score**
(M3): every coin still held when the run ends, cleared or lost, adds 10,000 points (ten times a point of hull at
the clear), shown on the end screen as its own line: late in a run, a part past the
limit is weighed against what its price would score kept. The sizes at 6 parts and how they grow:
FOLLOW-THROUGH through 3 kills (+1 per two parts), CROSSFIRE 1 bullet behind (+1 per four), STORM 1 more target
(+1 per five); bursts 38% of the victim's health (+3% per part, at most 75%), AFTERSHOCK at 50% (+10%); GARRISON 5
turrets (+1 per two, at most 10) and turrets hitting 48% harder (+8% per part, at most +100%), beams +25% per part,
SOWER faster (session 20: FIELD and BLAST lifted); GUARD back in 2.7 s (0.33 s less per part), the POINT BLANK ring
wider, BLOOD GUARD quicker; SURGE's ring wider, GILDED's bolt +25% per part, MOTHERLODE x2 (+0.25 per part).
Past the limit, per part: FOLLOW-THROUGH +1 kill, CROSSFIRE +1 per two, STORM +1 per three; bursts +2.5%,
AFTERSHOCK +5%; GARRISON +1 turret, beams +25% of their base, SOWER 4 ticks quicker; GUARD 4 ticks quicker, the ring
+6, BLOOD GUARD half a tick quicker; SURGE's ring +10, GILDED and MOTHERLODE +0.25. Every one has an outer bound.

| Family | Parts | 2 | 4 | 6 |
|---|---|---|---|---|
| STREAM | PULSE, LANCE, ARC, POST, FLARE, DRAGNET; RIFLING, AUTOLOADER, OVERWATCH, LONG SHOT, OVERCLOCK, HEAVY ROUNDS, LONG BARREL, SPLITTER, RICOCHET, PIERCER, SEEKER, FAR SIGHT, FRAGMENTS, EMPTY RACK, TRACER, HOLLOW POINT, TALLY, TINDER, STRAFE | FOLLOW-THROUGH: a bullet that kills flies on | CROSSFIRE: every gun also fires behind its aim | STORM: every gun fires half its barrels at a second target |
| BLAST | MORTAR, MINE, VORTEX, FLARE; CROWBAR, KINDLING, CRATER, SPILLWAY, CALIBER, HOT SHOT, PAYLOAD, SHORT FUSE, FRAGMENTS, REACTIVE HULL, POWDER, TINDER, SHOCKWAVE, CLUSTER, TRIPWIRE | VOLATILE: what a blast kills bursts (a quarter of its health to its neighbours; a burst never sets off another) | CHAIN: everything your weapons kill bursts | AFTERSHOCK: every blast goes off again at half strength |
| FIELD | MINE, POST, BRAMBLE, LEASH, VORTEX, PALISADE, CAIRN; RESIN, TENDER, OVERWATCH, GROUNDWORK, SALVAGE, CRATER, PERIMETER, PLATING, MENDER, DEPOT, SNARE, BEACON, NEST, SCRAP, CALTROPS, RELAY, TRIPWIRE | GARRISON: every 6 seconds a turret is left where you are; three stand; a turret within 180 of the ship fires twice as fast (ringed) | CROSSLINK: a cutting beam joins each turret to the next | SOWER: turrets lay mines |
| EDGE | BLADES, SCATTER, BRAMBLE, SIPHON, LEASH, PALISADE; GRAPNEL, AUTOLOADER, CROWBAR, QUICK HANDS, QUICKSILVER, PERIMETER, SHOCKWAVE, THRUSTER, GLASS CORE, CULLER, BOWSPRIT, REACTIVE HULL, SNARE, CHOKE, GRUDGE, HOLLOW POINT, SPUR, CALTROPS, STRAFE | GUARD: a chaser that touches you dies instead, and the ship cannot be touched for a quarter of a second; the guard is back in 4 seconds | POINT BLANK: inside the ring round the ship everything of yours hits double | BLOOD GUARD: a kill inside the ring brings the guard back and its shards fly to you |
| HOARD | COFFER, SIPHON, DRAGNET, CAIRN; GRAPNEL, RESIN, SALVAGE, QUICK HANDS, QUICKSILVER, KINDLING, SPILLWAY, REACTOR, MAGNET, AMBER, BAIT, KEEL, BEACON, PRISM, LODE, POWDER, SCRAP, TALLY, GREED | SURGE: every 25 shards taken a ring clears the chasers round you; in overdrive also every 2 seconds | GILDED: every third shard taken fires a bolt; in overdrive every shard | MOTHERLODE: in overdrive the tough kinds drop double |

**Where shards come from**: in wave 1 every chaser drops one. The chance falls 3.5% per wave (to 37% in wave 19),
while the four tough kinds drop 25% more per wave (a bulwark 5 in wave 1, 27 in wave 19). Late in a run the money
lies where the tough ones died.

- Swarm: chasers per wave grow from about 95 to about 8,000, arriving as lines, rings, walls and clumps.
- Chasers stay light (2 health in wave 1, about 24 in wave 19 against bullets that hit 5 to 10 times harder by
  then); the four tough kinds grow steeply (x37 by wave 19).
- A weapon tier adds projectiles, not only damage: PULSE 1 to 5 barrels, SCATTER 6 to 18 pellets, LANCE 1 to 5
  bolts at separate targets, BLADES 2 to 6, MORTAR 1 to 5 shells at separate crowds, MINE 1 to 5 side by side.
- No bullet item pays for itself in damage, so SPLITTER, PIERCER and RICOCHET multiply each other.
- **What does not inflate**: pickup reach and shard life. Neither can exceed twice the ship's own (MAGNET and
  AMBER stack twice), and no level pick raises them. However strong the guns, shards have to be gone for.

Why simple play loses (16 seeds each on VECTOR, `reports/ladder.json`, build 29-m6b): standing still and flying
straight at the nearest shard die in wave 1; a fixed loop reaches wave 2; pure dodging that never goes for shards
reaches wave 4. The human-limited player clears 6 to 19% with the plain shoppers, 38% committed to STREAM, 6% to
BLAST and 25% to HOARD. The full-knowledge player clears 31 to 63% with the plain shoppers, 56% committed to STREAM,
0 to 50% committed to another family, and 13% buying at random. The per-wave
figures above were measured before the families and not again.

### Enemies (shape = behaviour; all attack by touch)

Tough bodies keep the room their drawn shapes take apart (1.6 times their collision distance, session 20), so a pack
reads as several; the swarm packs at contact.

**First meetings** (Z7): one new kind per wave, in this order: CHARGER 2, LAUNCHER 3, LEECH 4, SPLITTER 5, SAPPER 6,
BULWARK 7, DOME 8, HIVE 9, HOUND 10, BORER 11, the mini boss 12, LOOM 13, URCHIN 14, PHALANX 15; waves 16 to 19 bring
nothing new and press with the mix. In a kind's first wave its first pack comes at the wave's start with the swarm
alone, and the wave's other tough kinds start from a quarter of the wave. (At level 5, SOON, wave 1 takes wave 2's
CHARGERs.)

**The swarm's pace** (Z8): chasers start at 90% of their old pace on wave 1 and gain evenly to the old pace on wave 20
(2.52 → 3.44; a plain hull moves 3.8); past 20 as before. The tough kinds keep their pace (1.2% a wave). Early the
ship has nothing to thin the swarm with; late its firepower answers it.

**Arrival ward** (after s11): the charger and launcher arrive shut in a closed ring of their own colour, and nothing
hurts them (shots are shrugged off, as on a shut dome) until they have done their thing once: the charger its first
lunge (at most 5.5 s), the launcher its first dart (3 s); the bosses of waves 12 and 16 until their first lunge has
left them stunned. The hound, sapper and leech carried one until s12; the person could not see what ended it, and
each was given a behaviour of its own instead (S11-9 to 11, below).

| Shape | Name | Does |
|---|---|---|
| triangle | chaser | comes straight at you; the fodder |
| arrow | charger | stops, draws a line at you, lunges along it |
| square with a barrel | launcher | keeps its distance and throws **darts**: small red triangles that home on you, die to one hit early on, expire after 5 seconds and are worth nothing |
| hexagon | splitter | slow and tough; killed, it bursts into three fast small chasers, thrown about 47 units clear of the body, that nothing hurts while they fly (a quarter of a second): the blast that killed it does not take them |
| open ring | leech | steals where you are not: goes for the shard far from the ship (and not too far from itself) and eats it (the gold inside it is what it holds); within 170 of the ship it backs away, never faster than 80% of a plain hull, so it can be run down or cornered; when full it runs for the wall and is gone with them; killed, it gives back exactly what it took. Chase it for the coins, or let them go. From wave 4 |
| pentagon | hive | does not move; breeds four chasers at a time, faster the longer it lives. From wave 9 |
| tan pincers | sapper | goes for your turrets and mines (a dashed line shows which) and takes them apart. Your turrets, mines, beams and thorns fire at it and go off under it like any enemy, but its **shield** takes every such hit (six pale plates round it, a dull thud): it stands still for half a second each time and is not hurt; only your own guns hurt it. So it draws your turrets' fire and wastes it, and buys itself time. With no turrets or mines of yours out it closes slowly and throws **traps** where you are heading (four tan spikes; it flies 1 s with a ring closing on where it lands, then a ring closes on it while it arms, 1.5 s in all; s17): an armed trap hurts the ship that touches it, nothing of yours removes it, and it stays when the sapper dies. About 4 s after it lands it goes off: in its last second it blinks fast, its reach is shown dashed and a ring closes on it, then a small blast (radius 35) hurts a ship inside it (three of one sapper, twelve on the field, gone at the bell). Waves 6, 8, 12, 15, 18 |
| core in two half-shells | dome | keeps its distance and throws darts; shut, nothing hurts it: within 130 of you the shells split open (a faint dashed ring shows that reach as you near it). Go in. Waves 8, 10, 13, 16, 19 |
| two chevrons, salmon | hound | runs straight at the ship at 96% of a plain hull's speed (its pace does not grow): a VECTOR or a faster ship can lead it while its guns work; ANVIL and a ship slowed by PLATING cannot outrun it and has to meet it. A bullet about to strike it sends it sideways across the bullet's line for a fifth of a second without slowing its run (a flick of sparks): straight shots miss it more, blasts, blades, mines and thorns do not. Tough (30). Waves 10, 13, 15, 18 |
| drill bit (four-point star), magenta | borer | digs under the floor (a small mound with a trail): nothing reaches it there. Near the ship it marks the ship's spot (a filled ring, with a ring closing on it, and a rumble) and comes up there 1 second later, hitting a ship still in it; up, it stands in the open for about 3 seconds and can be killed, then digs again. Turrets and guns cannot stop it; moving off can. Waves 11, 14, 17, 19 |
| lilac spindle in a broken ring | loom | keeps its distance; soon after it arrives, and again 2.5 s after each ring of its own is gone, it casts a **ring** round where the ship is (a thread from it, a falling chime; drawn on a dark band so it reads across a crowd): shown dashed for 0.75 s, then it closes on that spot, and crossing it anywhere but its one gap (marked at both ends, always toward the loom) hurts. Killing the loom stops the next ring, not this one. Never a second ring round a ship already inside one, nor one whose gap would open into another ring (the loom waits); six on the field at most; gone at the bell. Waves 13, 15, 17, 18, 19 (S11-4) |
| tall coral shield with a bar across its face | phalanx | comes as a **column**: sixteen shields abreast at one wall, spaced over the field's height with one gap (about four shields wide), marching straight across to the other wall, where they leave unpaid. Its face (the way it marches) stops bullets as a bulwark's arc does: shoot it from behind (through the gap, or round its ends), or with blades, blasts and mines. A column that would appear within 150 of the ship comes from the other wall. Waves 15, 17, 18, 19 (S11-4, milestone 5) |
| salmon burr: a core and eight spines, turning | urchin | drifts at the ship (slower than a chaser), turning slowly. Killed, it throws **three traps** (a ring going out; a SAPPER's kind of trap, in the URCHIN's salmon) that land about 70 from where it died, along the way its spines point, round the shards it drops: to gather them the ship goes between traps. As a SAPPER's: a ring closes on where each lands and while it arms (1.5 s); armed, a touch hurts and takes it; about 4 s after landing it blinks, its reach is dashed, and a small blast (radius 35) hurts a ship inside it; nothing of yours removes them. At most nine on the field, apart from the SAPPERs' twelve. Answers close kills. Waves 14, 16, 18, 19 (milestone 6; traps from 2026-11-24) |
| half-disc with a white arc | bulwark | the arc stops bullets; it turns slowly, so get behind it (blades, mines and blasts ignore it) |
| octagon | boss | (waves 12 and 16: the same, smaller, 2,200 and 5,000 health; killed it drops 80 shards, still standing at the bell it leaves) |
| octagon | boss | shielded front; throws rings of darts that fly out and then turn on you (your guns open the gap where you stand); a telegraphed lunge that leaves it stunned and open; calls escorts at 75/50/25%; 24,000 health; fights inside wave 19's mix at 40%, cycle after cycle (build 14) |

Composition and timing of every wave are the same in every run. Shop offers and level-up picks vary with the run.

**Wave modifiers** (C6, milestone 7): six waves carry one at level 0, the same in every run (other levels below). The shop before names it (NEXT
WAVE, top right, in place of the note on prices), the wave's banner names it and says what it does, and its name
stays under the wave bar while it lasts. Each is a trade, not the wave made easier.

| Wave | Modifier | Does |
|---|---|---|
| 4 | SWARM | twice the chasers, each half as tough |
| 7 | FAMINE | chasers drop no shards; the tough kinds drop three times as many |
| 9 | FOG | the ship's gun range x0.5 (turrets and mines keep theirs) |
| 11 | IRONCLAD | half the chasers, each 3 times as tough (the tough kinds unchanged) |
| 14 | GOLD RUSH | the swarm always drops a shard (its drop chance, which falls with the waves, is not used; the tough kinds drop as always); shards last half as long |
| 18 | STAMPEDE | 0.8 times the chasers, each 60% faster |

The table is level 0. Each level after a clear has its own layout, the same in every run at that level (s18): level 1
moves the six (3 STAMPEDE, 6 GOLD RUSH, 8 IRONCLAD, 10 FAMINE, 13 FOG, 17 SWARM); level 2 adds 5 SWARM and 15
IRONCLAD; level 3 adds 9 FOG and 18 STAMPEDE; level 4 puts two on three waves (10 FAMINE + SWARM, 13 FOG + STAMPEDE,
17 SWARM + GOLD RUSH); level 5 on two more (5 SWARM + FOG, 15 IRONCLAD + FAMINE). Two at once: their effects multiply.
The ship select lists the level's modified waves under LEVEL ("++": two at once).

**Past the boss** (C7, endless; built in session 19, tuned in session 20). The boss down is a clear and the end
screen offers GO ON PAST THE BOSS or END THE RUN (back ends it too). Going on opens the shop (the coins cashed as score at the
clear are taken back, and cashed again at the loss) and the waves go on until the ship is lost: waves 21 on play the
tables of waves 13, 14, 15, 17, 18 and 19 in turn, with a modifier on every even wave (SWARM, FAMINE, FOG, IRONCLAD,
GOLD RUSH, STAMPEDE in turn). Each wave past the boss, every kind is 7% faster (at most twice as fast; the HOUND
too, so from wave 21 it outruns a plain hull), the tough kinds are 15% tougher and 12% more numerous; the fodder's
count stays at wave 20's size. Every second wave past the boss a hit costs one more hull (wave 22: 2, wave 30: 6 on
a plain hull): hull bought in the shop does not make the ship safe for good, and late endless waves are lost to a
few hits. The HUD says EACH HIT -n beside the hull; the shop says when the next wave makes it dearer. The end screen
reads ALL 20 WAVES HELD, THEN k PAST THE BOSS.

### Weapons, items, ships

Weapons, and the stat each grows with beyond damage: PULSE (a stream at the nearest; fire rate), SCATTER (a short
fan, up to 50% harder at the muzzle; closeness), LANCE (piercing, at the farthest; gun range, squared), BLADES
(orbit, ignore shields; ship speed, squared), MORTAR (largest crowds, blast; blast radius), MINE (laid behind you;
mines laid), POST (a turret left where the ship was; turrets standing), GLAIVE (thrown at the nearest and caught again, cutting both ways; pickup reach), ANCHOR (beams up to four times as hard after two seconds standing still; time standing still), RAMPART (bolts fired from the wall nearest what is near a wall, bursting on it; gun range), CENSER (a stream at the nearest; the multiplier), TOLL (a ring of fire round the ship every so many shards taken; shards), ARC (a bolt that jumps from each body it hits to the nearest next it has not hit, 2 to 4 times; jumps), BRAMBLE (a patch of thorns left where the ship is that cuts what stands in it; blast radius), COFFER (a stream at the nearest that spends a coin a volley and hits up to twice as hard with 800 coins kept; an empty purse does not fire), SIPHON (milestone 3: short bolts at the nearest within 170; what they kill drops one shard more; bolts), LEASH (milestone 4: a stake where the ship was; while the ship stays within 230 a line runs from each stake to the ship and cuts what crosses it, a body once every 0.2 s; stretched past its reach the line drags its stake after the ship (S15-2; only WHIP's SNAP still snaps it); gun range), VORTEX (milestone 4: a shell into the thickest crowd that draws in what is within twice its blast for 0.6 s, then bursts; not the boss or a hive; blast radius), FLARE (milestone 5: a slow bolt at the nearest that passes through everything and bursts where its range ends, aimed at the body nearest that distance and marked there with a thin ring and a cross (s18; it was aimed at the nearest, unmarked), or where a wall or shield stops it; gun range), DRAGNET (milestone 5: bolts at the nearest that send every shard they pass over to the ship and hit 25% harder for each, x2 at most; pickup reach). Every family has at least two weapons of its own. Two of the same kind and tier merge into
the next tier. Milestone 6: PALISADE (on the move, a wall across the ship's wake that holds back and cuts what runs into it; 2 to 6 walls stand, 6 s each; blast radius sets their length), CAIRN (a turret that draws loose shards within 90 to itself and holds them, unfading, 40 at most; it fires faster for each, x3 at 20; flying within reach of it takes them; a cairn replaced lets its shards go; shards held). Slots are limited by the ship. A weapon can be sold for half its base price. Only PULSE and MINE
kill what is about to touch the ship; the others kill elsewhere and need one of those two, or EDGE's guard, beside
them.

Items (each shows its minus). Power: OVERCLOCK (+20% fire rate, -1 hull), CALIBER (+25% damage, -6% fire rate),
HOT SHOT (+30% damage, shards fade sooner), HEAVY ROUNDS, GLASS CORE (+50% damage, +25% more for each wave ended without a hit, up to +150%, shown under the hull; every hit costs 2 hull and all the growth), PLATING (+3 hull, -5% speed), THRUSTER, LONG
BARREL, REACTOR (overdrive fires faster still; in overdrive enemies are faster), CHOKE (+60% at point blank, fading with distance). Bullet
behaviour: SPLITTER, RICOCHET, PIERCER, SEEKER. Blasts: SHORT FUSE. Turrets and mines: DEPOT (+1 turret per POST, +1 mine per
drop), SNARE (enemies near your turrets and mines are slower). **Situational** (worth what the state of the run makes them: A4): PAYLOAD (blasts 10% wider per hull point
missing), GRUDGE (+8% damage per hull point missing; repairs dearer), REACTIVE HULL (a hit on you sets off a wide
blast), FRAGMENTS (in overdrive a blast throws 8 bullets), PRISM (in overdrive a shard adds 2 to the multiplier;
out of it the multiplier fades faster), BEACON (+6% damage per turret and mine you have out), EMPTY RACK (+30% fire
rate per empty weapon slot). Milestone 3: SHOCKWAVE (blasts throw what they hit outward; -15% blast damage), CLUSTER
(a shell breaks into three small blasts round where it lands; -25% shell damage), RELAY (turrets within 140 of the
ship fire 60% faster, those farther 30% slower), TRIPWIRE (mines arm at once and go off from twice as far; -25% mine
damage). Milestone 4: CRATER (a blast leaves thorns where it went off for 2 s, six at most; -15% blast damage),
SPILLWAY (a shard that fades goes off as a small blast, eight a tick at most; -10% pickup reach), PERIMETER (what
touches one of your turrets is thrown back and stung, each body once every 0.5 s; a SAPPER's shield takes it; -15%
damage). Milestone 5: LONG SHOT (bullets hit harder the farther they have flown, up to +60%; -10% fire rate),
QUICKSILVER (+4% speed for every 10 shards taken this wave, up to +32%; -1 hull), KINDLING (in overdrive blasts are
35% wider; out of it 15% smaller). Milestone 6: TENDER (your turrets creep after the ship; turrets 15% slower), OVERWATCH
(turrets shoot what is nearest the ship; -10% damage), GROUNDWORK (turrets fire faster the longer they stand, +60% after
6 s; mines 20% weaker), SALVAGE (a turret taken down or replaced drops 4 shards; -10% pickup reach), CROWBAR (+80% to
the bulwark, the phalanx and the boss; -10% to the rest), QUICK HANDS (a shard taken within 1 s of its drop adds 2 more
to the multiplier; shards fade 15% sooner). Milestone 7, the stats only one item raised (s17's audit): RIFLING (+30%
bullet speed; -5% damage; three copies), GRAPNEL (+35% pickup reach; -1 hull; two), RESIN (shards last 35% longer; -8%
fire rate; two), AUTOLOADER (+18% fire rate; -12% gun range; three).
Targeting, one at most: FAR SIGHT, CULLER, BOWSPRIT (guns fire where you fly). Shards and score: MAGNET, AMBER
(pickup reach and shard life never exceed twice the ship's own), BAIT, KEEL, MENDER, LODE (tough kinds drop more, chasers fewer).

Every number a ship or an item changes is one of 40 named stats with bounds (`STATS` in `core.js`). A ship is a
row of `SHIPS`: base stats, traits, start weapons, the families its shop leans toward, and the build it is for;
nothing about a ship is coded anywhere else but its silhouette, and its card on the select screen is made from
the row (`shipCard`).

| Ship | Base stats | Traits | Starts | Shop leans to | Build |
|---|---|---|---|---|---|
| VECTOR | 10 hull, 4 slots | BOUNTY HUNTER (wave bounty +50%), NO HOLD (cannot keep shop offers) | PULSE | STREAM | many guns, paid by the wave |
| ANVIL | 18 hull, 5 slots, -6% speed, -10% pickup reach | DRYDOCK (repairs at half price) | SCATTER + PULSE | FIELD | takes the hits and holds its ground |
| NEEDLE | 11 hull, 2 slots, +12% speed, +70% damage | HAIR TRIGGER (overdrive 30% sooner, +45% fire rate instead of +30%) | PULSE | HOARD | few guns, lives in overdrive |
| WARDEN | 16 hull, 4 slots | FIELDWORK (only FIELD weapons are sold), FOUNDRY (+1 turret per POST and mine per drop; one slot fewer) | POST | FIELD | lays ground and holds it |
| RAZOR | 12 hull, 4 slots, +5% speed, -10% pickup reach | BRAWLER (+50% damage within 110; gun range -30%), GRAZE (every 20 kills within 110 mend 1 hull, 4 a wave at most; LIGHT FRAME until milestone 2) | BLADES | EDGE | fast, close and sharp |
| CINDER | 14 hull, 4 slots, -4% speed | DEMOLITION (blasts 40% wider; guns' bullets 30% weaker), WOUNDED (blasts 6% wider per hull missing, up to 60%) | MORTAR | BLAST | sets the crowd alight |
| FLINT | 11 hull, 4 slots, -10% pickup reach | SHATTER (a bullet's kill sets off a small blast; -15% damage) | PULSE | STREAM | bullets that break into fire |
| HARROW | 14 hull, 4 slots, +3% speed, -15% gun range | OUTPOST (a kill within 110 leaves a mine, one a second at most) | SCATTER | EDGE | sows mines where it fights |
| SKIFF | 9 hull, 4 slots, +8% speed | SHORT BARREL (gun range -40%; +50% fire rate) | PULSE | STREAM | a hose at arm's length |
| DREDGE | 13 hull, 4 slots, -5% speed, +10% pickup reach | SPOILS (a blast's kill drops twice the shards, fading twice as fast) | MORTAR | BLAST | blows the crowd into coin |
| GILT | 11 hull, 4 slots, -10% damage | COIN FIRE (+3% fire rate per 10 shards taken this wave, up to +60%) | PULSE + CENSER | HOARD | every shard speeds the guns |
| DRIFTER | 10 hull, 5 slots | ARSENAL (weapons half price, items 30% dearer), NO HOLD | PULSE | nothing | takes what the shop gives |
| MAGPIE | 9 hull, 4 slots | MISER (pickup reach +1% per 10 coins kept, up to 60%), MAGPIE (every shard +2 to the multiplier; shards fade 30% sooner) | PULSE | HOARD | keeps its coins, and they keep its reach |
| LEDGER | 13 hull, 4 slots, -3% speed | FREELANCE (no bounty on the field; each turret standing at the bell pays three quarters of it, eight at most; counts as a HOARD part) | POST + PULSE | HOARD | its turrets collect the bounty |
| BRACE | 9 hull, 4 slots | TWIN BORE (every bullet gun fires one more; -20% damage), LIGHT LOAD (+30% fire rate per empty slot) | PULSE | STREAM | few guns, two bullets each |
| COMET | 16 hull (10 after STRIPPED), 4 slots, +5% speed, -10% pickup reach | STRIPPED (hull above 10 becomes speed, 3% a point: +18%), SLIPSTREAM (damage times speed squared) | SCATTER + PULSE | EDGE | its speed is its damage |
| GLACIER | 13 hull, 4 slots, -3% speed | FROZEN (shards never fade; the bell takes them all), STEADY (always in overdrive at a third of its strength) | POST | FIELD | holds its ground, gathers later |
| PEDLAR | 12 hull, 4 slots, -5% speed | THIRD FREE (every third purchase free), NO DOCK (no repairs; every 50 shards mend 1 hull, 2 a wave at most) | RAMPART | BLAST | cheap goods, no dock |
| KILN | 13 hull, 4 slots, -10% pickup reach | CHARGED (blasts hit 50% harder; weapons fire 15% slower) | MORTAR + PULSE | BLAST | few blasts, each a heavy one |
| BASTION | 14 hull, 4 slots, -4% speed | WARD LINE (what is within 100 of one of your turrets takes twice the damage; -20% damage) | POST + PULSE | FIELD | fights beside its turrets |
| MOTH | 11 hull, 4 slots, -10% pickup reach | SCAVENGER (the tough kinds drop 60% more shards; fodder 25% fewer) | SIPHON + PULSE | HOARD | lives on the tough ones |
| WISP | 9 hull, 4 slots, +6% speed | CLOSE GUARD (bullets twice as hard within 120, half as hard beyond 240; counts as an EDGE part) | PULSE | EDGE | a stream that bites only up close |
| SPARK | 12 hull, 4 slots, -15% gun range | SPARKS (what a blast kills fires a bolt at the nearest enemy, six a tick at most; counts as a STREAM part) | MORTAR | STREAM | every blast throws bolts |
| CUTPURSE | 11 hull, 3 slots, +4% speed | PICKPOCKET (what your weapons kill within 110 drops 50% more shards; counts as a HOARD part) | SCATTER | HOARD | robs what it kills up close |
| TETHER | 12 hull, 4 slots, -3% speed | TAUT (a LEASH line cuts harder the farther the ship is from its stake, up to x2; stakes last half as long) | LEASH + PULSE | FIELD | swings a line round its stakes |
| EDDY | 13 hull, 4 slots, -10% gun range | UNDERTOW (what a blast does not kill is drawn to its centre; -15% blast damage) | VORTEX + PULSE | BLAST | draws the crowd into one place |
| SURVEYOR | 12 hull, 4 slots, -10% pickup reach | BENCHMARK (standing still 0.5 s leaves a turret, one every 1.5 s, five stand; counts as a FIELD part) | PULSE | FIELD | stops, and leaves a turret |
| PETARD | 14 hull, 4 slots, -3% speed | DETONATE (a turret replaced by a newer one goes off as a blast; turrets fire 10% slower; counts as a BLAST part) | POST + PULSE | BLAST | its turrets end as bombs |
| WHIP | 13 hull, 4 slots, +4% speed, -10% pickup reach | SNAP (a LEASH line stretched past its reach snaps, cutting all along it four times as hard; -15% damage) | LEASH + SCATTER | EDGE | cracks its line across the crowd |
| GOAD | 12 hull, 4 slots, -10% gun range | GOAD (the swarm is 15% faster; +35% damage) | PULSE | nothing | calls the swarm on, and hits back harder |
| HALO | 13 hull, 4 slots, +10% gun range, -10% pickup reach | KEEPAWAY (+40% damage to what is farther than 200 from the ship; -20% within 100) | FLARE + PULSE | BLAST | keeps the crowd at arm's length and burns it there |
| SEINE | 11 hull, 4 slots, -3% speed | CATCH (a shard your bolts bring in adds 1.5 to the multiplier; pickup reach -30%) | DRAGNET + PULSE | STREAM | its bolts haul in the shards |
| FENCER | 12 hull, 4 slots, +4% speed, -10% gun range | FEINT (+50% damage to what the ship flies toward; -25% to what it flies away from) | GLAIVE + PULSE | EDGE | strikes going in, not coming out |
| TRAWLER | 12 hull, 4 slots, -3% speed | TRAWL (every bullet brings in the shards it passes over; pickup reach -25%; counts as a HOARD part) | PULSE | HOARD | its stream sweeps the floor clean |
| PLINTH | 14 hull, 4 slots, -5% speed | ROOTED (standing still, guns fire 50% faster; moving, 10% slower; counts as a STREAM part) | ANCHOR + PULSE | STREAM | stands, and pours it on |
| CLAYMORE | 13 hull, 4 slots, +2% speed, -15% gun range | POINT CHARGE (what your weapons kill within 110 of the ship bursts; counts as a BLAST part) | SCATTER | BLAST | what dies near it goes up |
| DROVER | 13 hull, 4 slots, -10% pickup reach | MUSTER (on the move a turret is left behind every 3 s; each stands 5 s; -15% damage; counts as a FIELD part) | POST + PULSE | FIELD | leaves turrets in its wake |
| MASON | 14 hull, 4 slots, -3% speed | MORTISE (what your walls hold back takes 60% more damage for 1 s; -5% speed; counts as a FIELD part) | PALISADE + PULSE | FIELD | walls off what follows it |
| BRAZIER | 13 hull, 4 slots, -3% speed | FOOTHOLD (a blast that kills 4 or more raises a turret where it went off, one every 2 s, four stand; counts as a FIELD part) | MORTAR + PULSE | FIELD | where its shells burn, turrets rise |
| BURSAR | 12 hull, 4 slots, -3% speed | VAULT (a shard taken from a cairn adds 1.5 more to the multiplier; pickup reach -10%; counts as a HOARD part) | CAIRN + PULSE | HOARD | banks its shards in cairns |
| MIRE | 14 hull, 4 slots, -2% speed | UNDERFOOT (enemies within 110 of the ship are 25% slower; gun range -20%) | SCATTER + PULSE | EDGE | what comes close wades |
| FURNACE | 13 hull, 4 slots, -10% pickup reach | BACKDRAFT (blasts within 150 of the ship 40% wider; beyond 300, 20% smaller) | MORTAR + PULSE | BLAST | its fires burn hottest at hand |

**A sideways ship's conversion is a part** (S11-8, milestone 2): FLINT's SHATTER counts as a BLAST part, HARROW's
OUTPOST as FIELD, SKIFF's SHORT BARREL as EDGE, DREDGE's SPOILS as HOARD, GILT's COIN FIRE as STREAM, LEDGER's
FREELANCE as HOARD, and milestone 3's WISP's CLOSE GUARD as EDGE, SPARK's SPARKS as STREAM, CUTPURSE's PICKPOCKET as HOARD, and milestone 4's SURVEYOR's BENCHMARK as FIELD, PETARD's DETONATE as BLAST, and milestone 5's TRAWLER's TRAWL as HOARD, and milestone 6's DROVER's MUSTER, MASON's MORTISE and BRAZIER's FOOTHOLD as FIELD, BURSAR's VAULT as HOARD, PLINTH's ROOTED as STREAM, CLAYMORE's POINT CHARGE as BLAST (the ship card says so). Before it, a committed shopper's MAIN family followed the starting weapon
(FLINT's BLAST shopper ended with STREAM in 8 runs of 12).

**Traits** (`TRAITS` in `core.js`): small rules a ship row can carry, shared by every ship that names them. The
four above are VECTOR's, ANVIL's and NEEDLE's own parameters, named. The ones below are the shared vocabulary;
WARDEN and RAZOR (P5's first ships) are built from it. Measured one at a time on ANVIL
and NEEDLE against every family's committed shopper (`tests/traits.cjs`); "steers" means it moved one family
against the others in two independent measurements.

| Trait | Kind | Rule | Alone on a ship |
|---|---|---|---|
| FIELDWORK | restrict | only FIELD weapons are sold | steers: STREAM falls on both ships |
| NO DOCK | restrict | no repairs; every 50 shards mend 1 hull (2 a wave at most since milestone 2) | every family +2.5 waves |
| LIGHT LOAD | convert | +30% fire rate per empty weapon slot | no clear effect |
| WOUNDED | convert | blasts 6% wider per hull missing (up to 60%) | no clear effect |
| STRIPPED | convert | hull above 10 becomes speed, 3% a point | ANVIL -1 wave |
| MISER | convert | pickup reach +1% per 10 coins kept as a wave starts (up to 60%) | no clear effect |
| SLIPSTREAM | convert | damage times speed squared | steers: FIELD falls on ANVIL (slow ship) |
| TWIN BORE | convert | every bullet gun fires one more; -20% damage | no clear effect |
| DEMOLITION | convert | blasts 40% wider; guns' bullets 30% weaker | NEEDLE -1.5 waves |
| FOUNDRY | convert | +1 turret per POST and mine per drop; one slot fewer | NEEDLE -3 waves (one slot left) |
| BRAWLER | convert | +50% damage within 110 of the ship; range -30% | ANVIL: HOARD up (once) |
| LIGHT FRAME | convert | +10% speed; blasts 30% smaller | made for RAZOR (P5): puts EDGE ahead of BLAST there (below) |
| FROZEN | switch | shards never fade, but the bell takes all of them | steers: STREAM up, EDGE down on NEEDLE |
| STEADY | switch | always in overdrive, at a third of its strength | no clear effect |
| FREELANCE | switch | no bounty; each turret standing at the bell pays three quarters of it, eight at most (s20; eight from 2026-11-24) | every family -4 waves; FIELD up on ANVIL (once) |
| MAGPIE | switch | each shard adds 2 to the multiplier; shards fade 30% sooner | no clear effect |
| ARSENAL | shop | weapons half price, items 30% dearer | no clear effect |
| THIRD FREE | shop | every third purchase is free | every family +2.5 to +3 waves |
| CHARGED | convert | blasts hit 50% harder; weapons fire 15% slower | made for KILN (milestone 3); not measured alone |
| WARD LINE | convert | twice the damage to what is within 100 of a turret; -20% damage | made for BASTION; not measured alone |
| SCAVENGER | switch | the tough kinds drop 60% more shards (twice until s20); fodder 25% fewer (half until milestone 6: MOTH did better without it) | made for MOTH; not measured alone |
| CLOSE GUARD | convert | bullets x2 within 120 of the ship, x0.5 beyond 240; an EDGE part | made for WISP; not measured alone |
| SPARKS | convert | a blast's kill fires a bolt at the nearest enemy; a STREAM part | made for SPARK; not measured alone |
| PICKPOCKET | convert | what the ship's weapons kill within 110 drops 50% more shards (not SURGE's or other effects' kills); a HOARD part | made for CUTPURSE; not measured alone |
| TAUT | convert | a LEASH line cuts harder the farther the ship is from its stake (up to x2); stakes last half as long | made for TETHER (milestone 4) |
| UNDERTOW | convert | what a blast does not kill is drawn to its centre; -15% blast damage | made for EDDY |
| BENCHMARK | convert | standing still 0.5 s leaves a turret, one every 1.5 s, five stand (0.75 s, 2 s, three until s20); a FIELD part | made for SURVEYOR |
| DETONATE | convert | a replaced turret goes off as a blast; turrets 10% slower; a BLAST part | made for PETARD |
| SNAP | convert | a LEASH line past its reach snaps, cutting all along it x4; -15% damage | made for WHIP |
| GOAD | switch | the swarm 15% faster; +35% damage (the first trait that changes the wave itself, P8) | made for GOAD |
| KEEPAWAY | convert | +40% damage past 200 from the ship; -20% within 100 | made for HALO (milestone 5) |
| CATCH | convert | a shard a bolt brings in adds 1.5 to the multiplier (2 until s20); pickup reach -30% | made for SEINE |
| FEINT | convert | +50% damage to what the ship flies toward; -25% to what it flies away from | made for FENCER |
| TRAWL | convert | every bullet brings in the shards it passes over; pickup reach -25%; a HOARD part | made for TRAWLER |
| ROOTED | convert | standing still, guns fire 50% faster; moving, 10% slower; a STREAM part | made for PLINTH |
| POINT CHARGE | convert | what the ship's weapons kill within 110 of it bursts; a BLAST part | made for CLAYMORE |
| MUSTER | convert | on the move a turret left every 3 s, each standing 5 s; -15% damage; a FIELD part | made for DROVER (milestone 6) |
| MORTISE | convert | what a PALISADE wall holds back takes 60% more for 1 s; -5% speed; a FIELD part | made for MASON |
| FOOTHOLD | convert | a blast that kills 4 or more raises a turret there, one every 2 s, four stand; a FIELD part | made for BRAZIER |
| VAULT | convert | a shard taken from a cairn adds 1.5 more to the multiplier (2 until s20); pickup reach -10%; a HOARD part | made for BURSAR |
| UNDERFOOT | convert | enemies within 110 of the ship 25% slower; gun range -20% | made for MIRE |
| BACKDRAFT | convert | blasts within 150 of the ship 40% wider, beyond 300 20% smaller | made for FURNACE |

Alone, a trait rarely changes which family does best (no trait moved NEEDLE off HOARD). Whether ships built from
a loadout, a shop bias and two or three traits differ is measured per ship (backlog P6).

## Design and interaction language

Thin additive line shapes on near-black. Colour is by role: the ship and everything it fires are cool, shards are
gold and nothing else is (the overdrive glow and bar are gold because shards cause them), enemies are warm. The
ship's fire is coloured by family: STREAM cyan, BLAST blue, FIELD mint, EDGE ice white, HOARD lime; a part of two
families takes its MAIN family's colour when MAIN is one of them, so the fire says what the build is. The same
accents name the families in the shop and the HUD, and each shop card has an icon: a weapon is drawn as it looks on
the field; an item as the stat it raises, with the stat it costs in a small orange badge and, for a conditional
item, the condition in a small badge (overdrive, missing hull, a hit, your turrets and mines, an empty slot, the tough kinds).
Each weapon has its own firing voice, timbre by family (STREAM a triangle tick, BLAST a low thump, FIELD a square
blip, EDGE a noise burst, HOARD a bell). Darts
are filled red, the only filled enemy shape, so thrown things read apart from the pink fodder. The dotted gold
ring around the ship is its pickup reach. Spawns are announced by dashed rings in the formation's shape, lunges by
a line that turns solid when it locks. Kills answer in proportion: the kill sound climbs in pitch with the streak,
the background lattice brightens with the kill rate (and its lines turn a dark amber while overdrive is on), and a crowd dying in one tick shakes the screen a little;
the big shake is kept for being hit. In the shop the purse and the hull are
written large beside the title, a slot that has just been refilled is framed and marked NEW (a plate on the card's
top edge), and REPAIR's words turn red when the hull is at half or less. The cursor, on every screen, is a white
frame with four corners standing off it, so no accent frame can be taken for it. All text is set in one face, Azeret Mono bold (SIL OFL;
`THIRD_PARTY_LICENSES.md`, roles and sizes in `TYPOGRAPHY_DECISION.md`). The ship banks into a turn and leaves a short
trail at speed; with BOWSPRIT a dashed line shows where its guns fire. A tough kind breaks into the edges of its
outline; a lunging charger or boss leaves afterimages. The play stops for a moment on a hit (longer on the last hull
point, then half speed for two thirds of a second), on the boss's stun and on the bell, never twice in two seconds
for the last two. In the shop a purchase, a sale, a repair, a reroll, a refusal and KEEP each have their own sound.

**Sound concept (the person's choice, 2026-11-15; backlog S0 and S2).** Techno, 124 beats a minute in wave 1
rising to 142 in wave 19 and 146 for the boss, made in code, dry: no samples, no assets, one long tail kept for the bell. The swarm is the sequencer. The music gives the
weight, a kick on every beat and an off-beat bass in A minor, and the game plays over it: kills and shards fall
on the sixteenth notes, a kill as a tom (lower on the beat, heavier the more died in that sixteenth), shards as
a run of pure notes in the music's key, higher as the multiplier grows. Each wave is an arc: kick and bass at
its start, hats, clap and (late in the run) chord stabs arriving as it goes, a snare roll and a rising noise over
its last quarter, a cut to silence at the bell, one quiet chord a bar in the shop. Paused, the music goes on
lower behind a closed filter; after a loss, a low chord every two bars; after a clear, a half-time groove under a
bright chord; the title and the attract run share a groove (S8, levels in `tests/mix.cjs`). The bass opens with the
multiplier, and overdrive adds an acid line that is gone the moment overdrive is lost. The run is an arc too:
with every few waves the kick hardens and the bass, hats, ride and a lead are added or driven harder. The run is in four acts, each
with its own key, bass figure and lead (waves 1 to 6 in A, 7 to 13 in C, 14 to 19 in D, the boss back in A on a figure
with a flat second), and every eighth bar closes on a fill; the shards' notes follow the act's key. The build is heard too: from the first wave after a MAIN
family switches on an effect, a figure in that family's firing timbre plays over the act (STREAM a fast triangle
arpeggio, BLAST heavy low eighths, FIELD square syncopation, EDGE noise-cut stabs, HOARD bells), sparse at one effect
on, full at two, doubled at three; it changes on the first bar of the next wave when MAIN changes. Harsh timbres outside the
music (saw, noise bursts) belong to threats alone, and a hit pushes the music far down while it sounds. With the
hull at its last points the music is heard through a closed filter.

## What this slice is meant to answer

Whether "go and get the shards" stays a live decision when the player has no fire button and the guns are this
strong, and whether growing power is felt wave by wave.

## Deliberately left out

A high-score table with initials, touch input, meta-progression beyond opening the levels, ship levels and
experience (removed: see the brief above).

## Known weaknesses and untested behaviour

- **Open at promotion (53-pace, 2026-11-27).** Difficulty is **uncalibrated**: no rung fitted to the person (sessions
  s21 to s27 place them above every policy in six runs of seven); on 53-pace the person judged it fair at level 0
  (s32, BURSAR) and level 1 (s33, WISP); levels 2 to 5 not played on it. Wave 19's sound texture against wave 1's
  (`test:mix` wants 6 dB; 53-pace gives about 5.5 depending on the moment sampled) waits on the person's ear.
  Browsers other than Chromium, a real pad and a phone have not been tried.

- **Endless (C7), not yet played.** Tuned on the strongest policies only (12 seeds, from their clears; session 20):
  waves held past the boss, median hunter 6, fam_stream 11, fitHunter 14, one run of 20 to the wave-40 cap. Runs that
  reach the boss with little hull fall in 2 to 6 waves, runs that stockpiled hull last to about wave 37, where the
  hit cost (one more every two waves) ends them. Whether the person goes on, and whether the hit cost reads as fair
  rather than as a timer, is unknown. Its score is not yet weighed against a clear at a higher level.
- **Build 24-m2 (milestone 2), not yet played.** Six ships of eighteen clear 0 to 2 of 12 with their best
  full-knowledge shopper (SKIFF, COMET, RAZOR, MAGPIE, WARDEN, HARROW) against VECTOR's 9 (A7); LEDGER's turret pay
  may make money too easy. The HOUND's sidestep is not shown to favour blast builds over bullet builds, nor is
  chasing leeches shown to pay in some states and not others (12 seeds). Difficulty is uncalibrated.

- **Difficulty: bracketed from below only** (2026-11-24, working copy after 48-patrol; sessions s21 to s27, seven runs on
  36-p1 to 48-patrol). Each run set against four policies flown on the same ship and level on the current rules, 24
  seeds each (human-limited humanHunter and humfam_<family>, full-knowledge fitHunter and fam_<family>;
  `evidence/calib-s27/summary.txt`): in six runs of seven the person reached or passed 83 to 100% of every policy's
  seeds, the full-knowledge family shopper included, and cleared three (GILT and COMET at level 0, TRAWLER at level 1)
  where the policies clear 4 to 46%; the seventh (WARDEN, level 2, wave 8) sits at 0 to 54%. The person is above the
  ladder's top: no rung brackets them from above, so every policy figure (by level, by ship) is a lower bound for them.
  No rung fitted (C1). Limits: one run per cell; the runs were played on earlier builds (the BORER, FREELANCE, the
  patrol and GLASS CORE changed since, and s21's level 3 predates N1's levels). Level 5 is cleared by no policy on
  five of those seven ships (GILT 1 to 6 of 24, TRAWLER 1): kept so on the person's word, a long goal.
- **Older ladder notes (25-m3)**, no longer current. Older notes, 17-landmarks: ladder on VECTOR: human-limited 0 to 50%,
  full-knowledge 19 to 56%). WARDEN and RAZOR clear 25% with their best shopper, VECTOR 56 to 69%: the ships are not yet even (A7). Two runs exist on the family rules, s4 (10-deepen) and
  s5 (11-clear), both before the bell cache, which changed the economy: the bounty, most of the early income, now
  has to be gathered. Ladder on this build (16 seeds, VECTOR): pure dodging dies at wave 4.8; human-limited 6%
  cautious, 19% shard-seeking, 25% hunting, 38% STREAM, 56% BLAST, 13% HOARD; full-knowledge 50% plain, 75%
  STREAM, 44% BLAST, 19% FIELD, 31% EDGE, 13% HOARD. On 12-gather they were 50 and 75% (human-limited) and 88 to
  100% (full-knowledge, STREAM 100%: the pressure check failed there; it now holds). The policies take 40 to 60% of
  the cache; the person has out-gathered them before. Whether the game is now too hard is for a session to say.
- **Whether to deepen is a close call for the simulated shoppers, not a build.** Deepening by default against
  never: STREAM 11 clears of 12 against 9, HOARD 7 against 3, BLAST 7 against 8, FIELD 7 against 8, EDGE 4 and 4;
  deepening at every chance loses. A fifth to a third of late purchases enlarge the family.
- **On VECTOR, buying whatever is best is a STREAM build and nothing beats it** (11 of 12; the other families 4 to
  7). On ANVIL (BLAST or EDGE 7, plain 5) and NEEDLE (HOARD 8, plain 2) a committed shopper does better. EDGE is
  the weakest family on VECTOR and NEEDLE; ANVIL's shop leans to FIELD, which is one of its two worst.
- The matrix of ships and families and the ablation table were measured on 10-deepen and not again.
- **MINE is the strongest second weapon** (16 clears of 16 beside PULSE, where a second PULSE gives 6), and DEPOT
  doubles what POST I does. Forbidding HEAVY ROUNDS, HOT SHOT or SPLITTER costs the plain shopper four to
  five clears of twelve, OVERCLOCK, PLATING or SEEKER three; every other item two or fewer. (MINE and DEPOT were
  measured on 09-families and not again.)
- **BOWSPRIT loses** under every policy tried, including one that aims by flying (4 of 16 against 8 without it).
- **The bell cache made the game harder for every simulated player** (VECTOR, 8 seeds: the full-knowledge
  shopper 8 clears to 3, the cautious human-limited one 6 to 1): they take 40 to 60% of the cache. A pure dodger
  takes 0 to 23% and now dies by wave 4 to 8 on VECTOR and NEEDLE, 7 to 12 on ANVIL. How much of it a person
  gathers has not been played.
- Of the ten items of 09, eight move nothing measurable for the simulated shoppers (DEPOT and SHORT FUSE do).
- The shop's family readout was read by outside readers (family 10 of 10, next threshold 8 of 10); what each named
  effect does is shown only when the cursor is on a card of that family.
- A hit halves the multiplier, which usually ends overdrive, which slows the guns: one hit makes the next more
  likely.
- Not done in finishing so far: difficulty and progression, the rest of presentation (F5's first-run teaching, U3,
  S3, S11, M2, M3, V5), cleanup.
- **Pad and options (K1 to K4, S9, I1, I2, I4) are tested with a synthetic pad only**: no real pad has been plugged
  in, vibration has not been felt, full screen has not been taken outside headless Chromium. A pad cannot start the
  sound: browsers start audio only on a key, click or touch (a pad alone leaves the game silent, and the title shows so). Remapping (I5) and touch
  (I3) are not built.
- Not exercised: browsers other than Chromium (Firefox and WebKit need system libraries missing on the test
  machine). Window sizes and pixel densities are checked in Chromium (`tests/display.cjs`). Sound levels are measured (`tests/mix.cjs`); the four
  sounds added with the families, and the twelve firing voices (2026-11-17), have not been heard by anyone.

## Run and test

From the repository root (see `AGENTS.md` in this directory: do not run a shell inside `docs/swath`):

```bash
npm --prefix docs/swath test                 # rules (773 checks), the presentation templates (icons, enemy kinds), the event
                                             # contract and firing voices (tests/events.cjs), a keyboard-driven browser run on both renderers, tests/input.cjs,
                                             # tests/touch.cjs, tests/remap.cjs, tests/flow.cjs, tests/save.cjs (T2: migration, export, import, reset),
                                             # tests/lang.cjs (every explanation has its Japanese; LANGUAGE, the browser's language, frames in evidence/lang/)
npm --prefix docs/swath run test:parity      # same state hash in Chromium and Node
node docs/swath/tests/flow.cjs               # the page opens on the title, the attract run (starts, plays, ends, writes nothing), the music
                                             # state on every screen, the wipe in the live loop (frames in evidence/flow/)
node docs/swath/tests/input.cjs              # menus, pause, options and settings with keys alone and with a synthetic pad alone; a run
                                             # with a pause reaches the same state; runs recorded across pause, restart and quit replay
npm --prefix docs/swath run test:display     # the canvas at other window sizes and pixel densities (both renderers)
npm --prefix docs/swath run balance          # wave reached / score / shards per simulated player
npm --prefix docs/swath run waves            # per wave: hits, enemies left, shard share, kills/s, overdrive share, purchases, purse, hull
node tools/ladder.mjs docs/swath --max-s 1500   # a full run is about 12 minutes of game time
node docs/swath/tests/element.cjs 12 strong10,hunter noLeech,base   # one element on/off or forced: see tests/adapter.cjs variants
node docs/swath/tests/families.cjs 12        # every ship against every family's shopper (HUMAN=1: human-limited)
node docs/swath/tests/modwave.cjs 24          # C6: each wave modifier's wave played with and without it, per family (six reference ships); LV=<level> for that level's layout
node docs/swath/tests/ablate.cjs 12          # the plain shopper with each item forbidden in turn
node docs/swath/tests/screen.cjs 960         # every item at once: missed if banned, gain if preferred, with errors (about 9 minutes)
SEED0=1 node docs/swath/tests/element.cjs 96 fitHunter,ban_heavy,prefer_heavy base   # confirm one item the screen flagged
node docs/swath/tests/probe-buy.cjs 6        # one item given free in saved shop states, next wave scored (noisy; see the history)
TOTAL=1 NOHURT=1 node docs/swath/tests/weapon.cjs 6 solo_lance@start_lance,solo_lance@start_lance+give_barrel 5   # a weapon without the shop
npm --prefix docs/swath run test:mix         # sound levels at the output in the three heaviest scenes, and the music by screen (S8)
npm --prefix docs/swath run test:perf        # the frame-time scenes reach their counts (headless times mean nothing)
```

Frame time on your own machine: open `index.html?perf=1`, press Enter, wait about 25 seconds, press C to copy the
figures. `main.js` describes each frame as data (`window.__test.frame()` returns it). `render-gl.js` draws it with WebGL2
(the default, with bloom); `render.js` draws it with Canvas 2D (the fallback, and the text and menu layer of the
other). `?r=2d` forces the fallback, `?bloom=0` turns bloom off, `?perf=1&r=2d` measures the fallback, `?zoom=1`
shows the whole field instead of the view that follows the ship. `?degrade=1` hides the reward and its readouts (the control of
`tests/intent-frames.cjs`, F5).

`tests/adapter.cjs` exposes the rules to the shared tools. End of run prints
`RUN v1 build=<label> progress=<wave, 21 = cleared> score=<n> time=<s> fail=<cause>:1`.

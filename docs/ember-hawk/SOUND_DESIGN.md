# Sound guidelines

A document that brings together the research on sound effects, the direction, the rules, and what was made. The sound effects were remade following this document (build 04-sfx). The placeholder sounds (`sfxBoom`, `sfxTick`, `sfxWarn`) were removed. On the author's "the sounds are light and short overall", on the same day they were made heavier and longer, and since the chain and multiplier mechanism was removed the chain sound was removed too (build 05-heavysfx). Then, on "a little too loud, especially the destruction of medium craft" and "there is no strike sound", the whole was lowered, the medium craft's chained explosions were split into a light sound of their own, and a strike sound was added (build 06-sfxlevel). On "the strike sound is metallic", the strike sound was remade as a dry sound (build 07-softhit). The charging sound of the line abreast's firing warning did not convey what it was, so it was removed (build 08-nocharge, the author's decision). In the play of 08 it was said that "the falling sound of the boss parts is comical" and "if the warnings from behind are shown at the same time, I cannot tell the order the enemies come", so the component falling in pitch was removed from the part-break sound and the warnings from behind were made one craft at a time (build 09-warnorder).

## 1. What the research found

### Reputation

- The explosion sounds are at the centre of its reputation. Sound and debris are praised as one: destroying a medium or larger enemy or a boss scatters a great many pieces together with a thunderous blast. The stage 1 boss has 2 stages of explosion, and **the sound effects differ per stage too**.
- The bomb sound is called "the best in the genre" by some (a personal impression).
- According to people who repaired the boards, cutting the output of the sound chip (OKI) that handles sound effects and drums makes the "thick explosions and drums" disappear from the music. There is also a report that when this chip fails the explosions sound terrible.
- The composer is Go Sato. In Raiden IV the explosion and shot sounds were also made by Go Sato. Who was in charge of Raiden II's sound effects could not be confirmed.

### The mechanism that produced the sound

| Part | Contents |
|---|---|
| OKI MSM6295 × 2 | A playback chip for recorded sound (ADPCM, 4 bits). 4 voices each, up to 8 voices in total at once. Clock 28.636363MHz÷28 ≒ 1.0227MHz, pin 7 is HIGH, so the sample rate is ÷132, **about 7.75kHz** |
| Sound ROM | "RAIDEN 2 PCM" 256KB and others. By calculation, each can hold about 68 s of recordings |
| YM2151 | FM sound source, 8 voices. Music (and some sound effects). Clock 3.579545MHz |
| Z80 | CPU for sound control |
| Output | Mono |

### What could not be found out

Who made the sound effects, the intentions behind how they were made, and which sound effect was played by which chip.

## 2. The character of sound to aim for

- **Explosions are the lead**. Other sounds take supporting roles that set off the explosions.
- **Low, heavy, with a gritty thickness**. Playback at about 7.75kHz and 4 bits has no sound above about 3.9kHz and carries coarse quantisation noise. This is thought to be the texture of the "thunderous blast" (a guess).
- **No recorded material is used**. Sounds are synthesised on the spot with Web Audio, and at the end passed through an "era texture" process (dropping the sample rate to about 8kHz, quantising to around 4 bits).
- **Mono** is enough. No panning left and right.
- Differences of size and stage are drawn not only by volume but by **combinations of layers**.

## 3. List of sound effects

Priority 1 is the highest. "Thinning" is the shortest interval when the same sound is played repeatedly. "At once" is the limit on how many of the same sound play simultaneously (beyond it, the oldest of the same sound is stopped). "Name" is the event name called with `sfx('…')`. The length is an upper limit, and `tools/sfx-test.cjs` confirms it is kept.

**How weight is made (05-heavysfx)**: the decay of the noise body and the ground rumble was extended to about 2 times, the pitch of the "thud" lowered (from 75 to 90Hz down to 22 to 45Hz), and a layer of low-end thickness around 300Hz (`boom`) added. To finish, the whole sound is lightly saturated (`sat`). The tail of the decay is lifted and sounds longer, and the density rises.

| Event | Name | Contents of the sound (layers) | Priority | Thinning | At once | Length |
|---|---|---|---|---|---|---|
| Explosion, small (fighter, landing of small debris) | `explodeSmall` | Short burst + noise body + low-end thickness + low core | 4 | 40 ms | 3 | 0.8 s |
| Explosion, medium (tank, turret) | `explodeMedium` | Burst + noise body + low-end thickness + low "thud" + ground rumble + 1 delayed small burst | 3 | 60 ms | 3 | 1.4 s |
| One shot of a medium craft's chained explosions (in quick succession for 0.5 to 0.6 s from the moment a bomber, gunship or heavy tank is destroyed) | `dyingPop` | A burst shorter and lighter than the medium explosion. Low end held back | 3 | 60 ms | 2 | 0.6 s |
| Explosion, large (destruction of a bomber, gunship or heavy tank) | `explodeLarge` | Burst + noise body + low-end thickness + deep "thud" + long ground rumble + 3 to 4 delayed bursts + the sound of falling debris | 2 | 120 ms | 2 | 2.4 s |
| A boss part breaking | `bossPart` | Large explosion + heavy impact + the sound of tearing metal (unpitched band noise trembled finely). In 09 the "creak" falling in pitch was removed (it sounded like a cartoon fall) | 2 | — | 2 | 2.4 s |
| One shot of the boss's chained explosions (in quick succession for 2.4 s) | `bossChain` | A burst shorter and brighter than the medium explosion + low-end thickness | 2 | 60 ms | 4 | 1.0 s |
| The low roar over the whole of the boss's chained explosions | `bossRumble` | Wavering low noise + a drone around 44Hz. Once at the start of the chain, ending at 2.4 s | 2 | — | 1 | 2.8 s |
| The boss's destruction (the last shot) | `bossKill` | The largest burst and a deep "boom" in 3 steps (0, 0.18, 0.5 s), a long ground rumble, the sound of falling debris. A different sound from the chain | 1 | — | 1 | 4.5 s |
| A crashed chunk reaching the ground | `chunkLand` | Dull impact + a crunch + scattering earth and debris, the crunch and debris in the middle range (it was almost all below 150 Hz and went unheard on small speakers: 57-shots s1). The caller passes the size with `vol` | 3 | 80 ms | 2 | 1.1 s |
| A crash onto water | `splash` | "Plop" + band noise rising + grains of spray | 4 | 80 ms | 2 | 1.0 s |
| The ship's shot | `shot` | A small short firing sound (a lowish pitch and a small core) | 6 | 80 ms | 1 | 0.1 s |
| The ship's shot hit an enemy (strike sound) | `shotHit` | A very short, small, dry "pff" (noise through a closing low-pass + a small core). No pitched component (in 07 it was pointed out that it sounded metallic). Sounds on the boss's parts and main body too | 6 | 60 ms | 1 | 0.07 s |
| Enemy bullet fired (bomber, gunship, heavy tank, boss) | `enemyFire` | A low, thick firing sound | 5 | 150 ms | 2 | 0.5 s |
| The ship destroyed (bullet or body) | `playerDown` | Strong short burst + unpitched noise of tearing metal (irregular trembling, middle range) + short low impact + small debris. No pitched component (in 11 a square-wave whine falling from 1250 to 420 Hz sounded comical, as the boss part's fall once did). Above the explosions in range | 1 | — | 1 | 1.2 s |
| Extend | `extend` | Bugle call: 3 snare taps, then brass in a dotted rhythm (D D D A D), stopping a 4th higher on a chord of 4ths (D, G, C), neither major nor minor (jingle) | 1 | 500 ms | 1 | 1.5 s |
| Warning of an enemy from behind (1st craft) | `warnBehind` | 2 pulses of an 880Hz square wave (slightly beating) | 1 | 300 ms | 1 | 0.3 s |
| A large fast shell is fired (searchlight, flak, blimp that found the ship) | `heavyShot` | A hard crack, a short falling thud and a body of noise: lower and sharper than `enemyFire` | 1 | 90 ms | 2 | 0.45 s |
| Warning of an enemy from behind (2nd craft on) | `warnNext` | Only one of the same sound (smaller). Sounds each time a ▲ appears, in the order they come | 1 | 200 ms | 1 | 0.12 s |
| The boss's appearance | `bossAppear` | A long warning sound: a siren rising from below (300→600Hz, rising over 0.45 s) 4 times, every 0.8 s. The roughness of an alarm, a sawtooth trembled at 25Hz, + a core of a low square wave. Changed after 09 from 4 alternations of 2 low notes (1.4 s), on the author's "more like a longer warning sound" | 1 | — | 1 | 3.2 s |
| The title's logo landing (72-title; heavier and longer in 73-quiet, the author: "it could be a little heavier and longer") | `titleHit` | A heavy blow: a sharp crack, two low thuds 0.09 s apart (95→28 Hz and 70→26 Hz), a thick low body, a metallic ring at 147 Hz dying over about 1.5 s, a long rumble and a scatter of embers. Outside play: on the title, when the logo stops and flashes | 1 | 0 | 1 | 2.6 s |
| Start (72-title) | `start` | A jingle of decision: a snare tap, then two short brass notes rising a fifth (D5, then A5 over D5). When a key or click on the title, the demo or the records opens the choice | 1 | 300 ms | 1 | 0.6 s |

### Added after 91-gamepad (10 sounds; not heard by the author yet)

| Event | Name | Contents of the sound (layers) | Priority | Thinning | At once | Length |
|---|---|---|---|---|---|---|
| Enemy fire: all round, rows and walls | `ringFire` | A thick push: noise opening from the low range, a deep core, a second push 0.09 s on | 5 | 150 ms | 2 | 0.7 s |
| Enemy fire: a burst | `burstFire` | 4 dry knocks 0.1 s apart | 5 | 300 ms | 2 | 0.5 s |
| Enemy fire: a missile | `missileFire` | A crack of ignition, then a jet of noise that rises | 5 | 150 ms | 2 | 0.8 s |
| GALE FALCON's shot | `shotFast` | `shot` higher, shorter and sharper | 6 | 80 ms | 1 | 0.08 s |
| IRON CONDOR's shot | `shotPower` | `shot` lower and thicker | 6 | 80 ms | 1 | 0.12 s |
| A hit that does no harm (armour, a shut core) | `shotBlock` | A muffled thud, no ring | 6 | 60 ms | 1 | 0.08 s |
| A hit on a boss with under a fifth of its strength left | `shotCrit` | `shotHit` with grains breaking off | 6 | 60 ms | 1 | 0.1 s |
| The choice, the settings, CONTINUE: move / decide / back | `uiMove`, `uiOk`, `uiBack` | One blip / two rising / one low | 2 | 40 ms | 1 | 0.07 to 0.2 s |

- `enemyFire` stays for aimed shots and fans. None of the new fire sounds has a pitch or falls in pitch.
- **The music steps back for the heaviest moments** (`duck` in `sfx.js`, `Player.duck` in `bgm.js`): `explodeLarge` to 0.7, `bossPart` 0.6, `bossKill` and `playerDown` 0.5, back within 0.5 to 1.6 s. The explosions themselves are as loud as before.
- A short high note over ×4 kills was tried and removed (the author: "not needed").
- The sounds are baked shortest first, so the choice's sounds and the shots are ready at the first keys.
- The rules are untouched (`same-rules 91-gamepad` passes on all seven levels).

The result-screen jingles (`jingleClear` for destroying the boss, `jingleFled` for its escape) were removed after 09 (the author: "not needed"). Nothing sounds on the result screen (B3 of `tools/sfx-test.cjs` watches for it).

### What was decided when making the list (changes and additions to the original guidelines)

- **The boss's chained explosions were split into 2 sounds**: the single shot fired in quick succession (`bossChain`) and the roar over the whole (`bossRumble`).
- **The small explosions that come with a large one (the follow-up bursts of `explode`) get no sound**. Delayed bursts are inside the large explosion's sound, so layering would muddy it.
- **Enemy firing includes the boss** (put under "large"). The boss's rotating fire sounds only once, at the start of firing.
- **The warnings from behind are one craft at a time** (09). The ▲ are shown one at a time, 0.8 s before each craft comes (formerly all the ▲ of a group were shown at once at the start, and the order could not be read. In the play of 08, all 3 contacts with bodies were with the last craft of groups of 6). The sound is also twice for the 1st craft and once per ▲ from the 2nd on.
- **There is no sound for the line abreast's firing warning** (removed in 08-nocharge). It is announced only by the blinking light of the nose.
- **The strike sound (`shotHit`) was added in 06** (the author's remark. In 04 it was left out because it was not in the list of the guidelines). It is called at every hit, and the 60 ms thinning makes it at most 16 times/s. The earlier placeholder drew one of the rules' random numbers in order to sound on 30% of hits. So that the sequence of random numbers does not change, that one draw is kept (the `rnd();` in `hitEnemy`).
- **A medium craft's chained explosions are a different sound from the medium explosion (`dyingPop`)** (06). Firing the medium explosion (1.4 s) about 9 times in 0.6 s was louder than the boss's destruction and exceeded the output limit (level over 0.3 s 0.49; the boss's destruction is 0.36). In 06 it is 0.24.
- **No sound of its own was made for bombs** (because bombs are disabled). If bombs are brought back, they sound with the large and medium explosions. When bringing them back, decide whether to make a separate bomb sound, which has a high reputation.
- **There is no sound for the chain multiplier**, because the chain and multiplier mechanism was removed (05-heavysfx, the author's decision).
- **Sound plays during autopilot (DEMO) too**. Nothing sounds until the first key press, click or touch, so no setting was made to silence the demo separately. M stops and starts sound.

## 4. Rules for simultaneous voices

- **At most 8 voices play at once** (the 2 OKI chips of the original).
- At the limit, if the new sound's priority is higher than the lowest of the sounding ones, that one is stopped and the new one plays (among the same priority, the oldest). If it is lower or equal, it does not play.
- The same sound is not layered at less than its "thinning" interval. If the same sound exceeds its "at once" number, the oldest of the same sound is stopped (so that a burst of explosions does not fill the 8 voices).
- Large explosions must not be buried by bursts of small explosions or shots (guaranteed by priority).
- Sounds have become longer and the strike sound was added, so the 8 voices fill easily in peaks. In the 06 autopilot runs (3 seeds), sounds of priority 3 to 6 were dropped 16 to 40 times during the 36 s of peak 3 (1 to 6 times in 04-sfx). What is dropped is mainly the strike sound and shots. Sounds of priority 1 to 2 were never dropped.
- The rules are in `Mixer` in `sfx.js`, and the game, the listening page and the checking tools use the same one. The clock is the `AudioContext` time if sound is enabled, and the game time if not (the checks make no sound and count from the record of the names played).

## 5. Construction and rules

- **Sound effects are outside the rules**. **Never** use the rules' random numbers `rnd()`. Do not change the state of the rules from a sound effect. Breaking this makes recordings of play with sound enabled diverge in replay (the fault fixed in 03-soundsafe). The variations in `sfx.js` are made beforehand with its own seeded random numbers, and which variation plays is chosen with `Math.random`.
- **The caller passes only the event name** (`sfx('explodeLarge')`, and `{ vol }` or `{ level }` if needed). The contents, priority and thinning of a sound are in the list in `sfx.js` (`def(...)`).
- **Nothing plays during a fast-forward**. While jumping to a time partway (`warpTo`) and while confirming the replay of a recording (`replayRun`), events are not accepted. `resetGame` clears the sounding voices and the record.
- Sound is enabled from the start (the author's instruction). Because of the browser's autoplay restriction, the `AudioContext` is created and begins to sound at the first key press, click or touch. The M key stops and starts it. At the time it is enabled, the material of all sounds is baked little by little (about 1 s; a sound does not play until it is baked).
- **Synthesis is built only from fixed parts**: white noise, grain noise, sine, square, sawtooth and triangle oscillators, state-variable filters (low, band, high), attack and exponential decay, tanh distortion. Synthesised at a sample rate of 31kHz and normalised to full amplitude.
- **Era texture ("board-like", default)**: a 3.5kHz low-pass (2 stages) → decimated to 1/4, about 7.75kHz → **encoded to 4 bits with OKI (Dialogic) ADPCM and decoded by the same rules** → returned by 4 times → a 4.5kHz low-pass imitating the RC of the output. It is not simple 4-bit quantisation but the same differential coding as the original mechanism, so it has the roughness of the waveform failing to keep up with steep attacks and the grainy noise in quiet places. It is also normalised to full amplitude before the ADPCM (ROM recordings use close to full amplitude, so the roughness sits relative to the level of the sound itself).
- **Switching the texture (O key)**: "board-like" and "raw" (the 31kHz synthesis as it is) can be compared by ear. It is a comparison toggle, and the author decides which to keep.
- **Loudness is decided when playing**: all material is at full amplitude, so differences of loudness between sounds are set by `gain` in the list. The output goes through the master (`MASTER` in `sfx.js`, 0.8→0.6 in 06) and then a soft clip that rounds only peaks (a compressor crushes short sounds the most, so none is used).
- Several variations of each kind (in many cases 4) are baked, and one is chosen each time it plays.
- The music (BGM) was split into `bgm.js` (§9). It goes into the same master as the sound effects.

## 6. How to check

`node tools/sfx-test.cjs` (needs Playwright). With `--wav` it writes all sounds as WAV to `reports/sfx/`. The result is `reports/sfx-test.json`.

| # | What is confirmed |
|---|---|
| A1 to A2 | The 31 kinds of §3 are all there. Lengths are within the limits (sound effects 1.4 s, shot 0.12 s, strike 0.1 s, large explosion 2.4 s, roar 2.8 s, boss destruction 4.5 s, boss appearance 3.2 s, note figures 1.6 s) |
| A3 | Output level: the loudest sound is 0.5 to 0.65. No sound other than the shot and the strike is too quiet |
| A4 to A5 | Explosion small < medium < large < boss destruction (both in the amount of sound and the proportion of low end). The shot and the strike peak at 0.1 or below, and their amount of sound is 1/20 of the small explosion or below. One shot of a medium craft's chained explosions is 1/3 of the medium explosion or below |
| A6 | Board-like, the components above 4.2kHz are below 1% in every sound |
| A7 to A8 | The hit sounds are in a higher range than explosions, and their level over a short span is at least 0.8 times that of the large explosion (audible in peaks) |
| A9 to A11 | The boss's destruction is a different sound from one shot of the chain. Variations are different sounds from each other. The same seed gives the same sound |
| A12 | The sound-effect code does not use the rules' random numbers (including the arguments of `sfx(`) |
| A13 | Rules for simultaneous voices (8 voices, taking over, thinning, when full a low one does not play) |
| B1 to B2 | Running 3 seeds on autopilot, simultaneous voices do not exceed 8 in peak 3 and the boss fight, and no sound of priority 1 to 2 is dropped because of simultaneous voices |
| B3 to B5 | When a scene is made and caused, the sound of that name plays exactly once. Chained explosions come in quick succession, and the boss's chain is thinned to 15 to 40. Nothing plays during the fast-forward of a jump partway |
| B6 to B7 | In autopilot runs all sounds of ordinary events play, and all 19 kinds play somewhere |
| B8 | Enabling sound bakes the material of the 19 kinds, and switching with O bakes too, with no errors |
| B9 | The ▲ of enemies from behind appear one at a time in the order they come (at most 2 at once), and the sound is twice for the 1st craft and once each from the 2nd on |
| C1 | Rules other than the score are the same as the latest saved build, 51-bonus2 (the first stage is run through on 2 seeds, and the time, ship, enemies, enemy bullets, kills and hits each 1 s all match). When the rules are changed on purpose, it fails until the next build is saved and the comparison moved to it |

- **No effect on the rules**: `tools/review-test.cjs` (replays match even if sound is enabled partway).
- **Confirm by ear**: telling large, medium and small explosions apart, the differences between the boss's stages, whether rapid fire grates, whether the hit sounds can be heard in peaks, which of board-like and raw is better. The author listens and judges these (they are not decided by numbers). The listening page `sfx.html` plays one sound at a time and per scene.

## 7. Skills consulted

- `retro-arcade-game-finisher:designing-retro-arcade-sound-kits`: calling by event name, combining fixed parts, putting the length limits into automatic checks, deciding loudness by comparing sounds with each other, measuring the output level, not using a compressor. The length limits were fitted to the recorded explosions of Raiden II (1993) and widened further on the author's "light and short" (the skill's guides are sound effects 0.6 s, note figures 1.6 s). The music (§9) followed `retro-arcade-game-finisher:building-era-authentic-game-audio` (deciding the sound contract first, the boundary between events and music, combining layers, switching on the beat, stopping on a hidden page, checks of fixed material).

## 8. State

| Item | State |
|---|---|
| Research | Done |
| The fault of the rules' random numbers in sound effects | Fixed (03-soundsafe) |
| Replacement by calling with event names | Done (04-sfx) |
| The sound effects of §3 (18 kinds) | Done. 04-sfx "light and short overall" → heavier and longer in 05-heavysfx. 05 "a little too loud, especially the destruction of medium craft", "there is no strike sound" → fixed in 06-sfxlevel. 06 "the strike sound is metallic" → dry in 07-softhit. After 07 the charging sound of the firing warning was removed (08-nocharge). 08 "the falling sound of the boss parts is comical" → fixed in 09-warnorder. After 09 (working code): result jingles removed, the boss's appearance made a 3.2 s siren. **09 and the siren have not been listened to yet** |
| Rules for simultaneous voices | Done (04-sfx) |
| Automatic checks of matching and simultaneous voices | Done (`tools/sfx-test.cjs`, 24 items pass; C1 compares with 51-bonus2) |
| Music (BGM) | First attempt "too gentle"; second OK'd, then judged not to fit the game; third (§9, `bgm.js`, not yet saved in a build): chosen by the author from trials, the full form not yet heard. To listen, "曲" in `sfx.html`; in the game, B switches the music |
| Judgment by ear | 04-sfx: light and short overall. 05-heavysfx: a little too loud (especially the destruction of medium craft), no strike sound. 06-sfxlevel: the strike sound is metallic. 07-softhit: the charge sound (firing warning) is not understood → removed. 08-nocharge: the falling sound of the boss parts (the part-break sound) is comical. 09-warnorder: not yet (listening page `sfx.html`; in the game, O switches the texture. In 09 itself sound is enabled with M). The texture: board-like (the author, on the remade music) |

## 9. Music (BGM)

### Background

- First attempt: made in the form the author chose from 5 proposals, "on a base of dark minimal / industrial, layering a riff and main melody in peaks and the boss, and adding and removing layers per section" (132/150 BPM, adding and removing layers).
- The author's judgment: "Too gentle overall, not like the shooting-game BGM of this era". Research the music of Konami's shooters and others, and make fast, assertive music that uses the light-footed music of the time and present chiptune techniques. The sound effects do not need to be the lead.
- Second attempt: remade on the basis of the research (below). The author's judgment: "The music is OK", "Board-like is good" (the texture stays board-like).

- Third music (now): the author, later: "The BGM does not fit the game" (stage and boss). Of three 16-bar trials the author chose "C for the stage, A for the boss". The research and the reasons of the second attempt below are kept as history; what is in the music now is under "What was taken into the music".

### What the research found

| Subject | What was found |
|---|---|
| Gradius (1985), stage 1 | Composed by Miki Higashino. 134 BPM, 4/4 time. A short loop of 13 bars, 23 s, in the form A, A', B, closing link. Borrowed chords in a major key (C, E♭, F, A♭, B♭, G; all the chords of the minor key made major), giving an "uplifted, victorious" sound. The upper voice goes between broken chords and the main melody |
| Salamander (1986) | Goes straight into the main subject without preamble. Stage 1 has a melody running up the scale and suspensions, stage 2 rising broken chords, stage 6 an unbroken beat, broken-chord accompaniment and chromatic movement. The boss music is a melody going between 2 notes |
| Gradius (1985), overall | Bouncing broken chords are characteristic, and the melody flies high over a broken-chord accompaniment. In stages 5 and 6 the melody keeps leaping between 2 notes |
| Gradius II (1988) | Composed by Motoaki Furukawa and others. Light rock, with some pieces in verse-and-chorus form. Long melodies are built from simple scale and broken-chord figures. "Crisp rhythms" |
| The Salamander board | YM2151 (FM 8 voices), K007232 (playback of recordings), VLM5030 (speech synthesis) |
| Making chiptune | Fast broken chords play a chord with a single voice. Echo (playing the melody quietly a few steps late; a slight pitch shift makes it glitter). Vibrato and scoops on the melody. Snare and hi-hat from noise. Write the melody first, repeat a short motif, and vary by timbre, tempo and key change |

What could not be found out: the BPM of each piece (other than 134 for Gradius stage 1), the bass figures, whether echo was used in the music of the time.

### What was taken into the music

| Feature | Form in the music |
|---|---|
| A heavy military game, not a space one | Melody about an octave lower than the second attempt, minor harmony, no fast broken chords (1/50 s) and no echo |
| Stage: fast and minor ("C") | D minor, 150 BPM, led by a distorted lead. A: Dm, B♭, Gm, A; chorus: Dm, C, B♭, A, Gm, Dm, E♭, A. Gallop-like bass in 16ths, plucked stabs on off-beats (brass in the chorus), large snare |
| Boss: heavy riff rock ("A") | E minor with ♭2 and ♭5, 144 BPM, led by a riff of distorted low strings (root and 5th, bass an octave below). Phase 1 feels half-time with anvil hits, phase 2 is a rock beat with brass, phase 3 gallops under a distorted lead |
| Pressure grows | RMS of the boss: phase 1 0.195, phase 2 0.243, phase 3 0.296 (0.425 to 0.433 in the second attempt). Stage: rest 0.142, A 0.176, chorus 0.229 |
| Room for explosions | 30 to 120 Hz was 22 to 29% of the energy in the trials (40 to 49% in the second attempt) |
| No DC | The operators start in phase. In the second attempt they were 0.25 turns apart, which gave 1:1 FM a DC offset of about 0.34 |

### What was decided (the sound contract)

| Item | What was decided |
|---|---|
| Degree of reproduction | Era-inspired. Melody and chords are FM (YM2151-like), drums are playback of recordings (OKI / K007232-like). Not a reproduction of the real hardware. The melodies and harmonies are our own |
| Sound sources | FM: 2 to 3 sine operators, self-feedback, ADSR, scoops, vibrato, broken chords at 1/50 s. Drums: synthesised with the same parts as the sound effects, and passed through about 7.75kHz ADPCM when board-like. When board-like, FM passes through a YM3012-like DAC (10-bit mantissa, 3-bit exponent) |
| Simultaneous voices | FM up to 8 voices (counted per segment, at most 6: melody, layered voice, bass, stabs of 3; or melody, layered voice, riff of 2, bass). Notes do not overlap within one voice. Drums are 3 groups (bass drum / snare and toms / hi-hat, metal, rising noise). At a segment boundary the tail (at most 1 s) overlaps the next segment. Exception: the crash that marks a switch plays outside the segments (it temporarily overlaps the hi-hat group) |
| Form of the music | Segments are joined. The sequence of segments is set per section, and when the section changes, the present segment is cut **at its next phrase boundary** (every 4 bars, or the end of the segment) and the new segment plays from its start (the stage is matched in advance by links; the boss waits for the next bar, at most 1.67 s). If the new sequence contains the present segment, it continues without a cut. The story is in "Joins" below |
| Entering a peak | From about 7.5 s before a peak (4 and a half bars + 0.25 s), a "lead-in". The fill is 1 to 4 bars (the last 1 bar is a snare roll, rising noise and a sustained bass; before that, a melody of rising broken chords and drums). From whichever phrase boundary of the previous segment **brings the start of the chorus closest to the start of the peak**, a fill of the remaining number of bars plays, and the chorus follows the fill. The measured offsets are 0.07 s at all 3 peaks |
| Fixed material | Baked with seeded random numbers only. Uses neither the rules' random numbers `rnd()` nor `Math.random`. The music only reads the game's time and state |
| Loudness | Whole music `BGM_GAIN = 0.5`. Each piece aligns the peak of its loudest segment to 1, saturates lightly (`SAT = 1.8`) to round the peaks, and fits within 0.9 × the piece's `gain` (stage 0.79, boss 0.95: the level at which the trials were heard, within 0.5 dB). The loudness of parts is `PART`, the factor per segment is the segment's `mix`. The music is lowered only for the heaviest explosions (§3, "Added after 91-gamepad") |
| When it stops | Sound disabled, music off (B), paused, when the page is hidden (when hidden, it stops together with the sound effects and on return resumes only if sound is enabled). It plays during autopilot (DEMO) too |
| Baking | Needs no AudioContext, so it starts as the page opens, in slices of 8 ms, the stage piece first (the sound effects too). If the first key comes before the stage piece is done, it is finished on the spot (under 1 s), so that a run starts with its music. A browser allows no sound before the first key or click, so the first DEMO is silent. When the texture is switched, the new material starts from the next segment after baking finishes |

### The sequence of segments per section

| Section | Segments (what follows "\|" repeats) |
|---|---|
| Intro | Music intro \| A → A' |
| Build | A → A' |
| Build 2 | A3 → A' |
| Lead-in (from about 7 s before each peak) | Fill (1 to 4 bars, from a phrase boundary) → the segments of that peak |
| Peak 1 | Chorus C |
| Peak 2 | Chorus C2 |
| Peak 3 | Chorus C → chorus C2 a whole tone up |
| Rest | B |
| Rest 2 | B2 |
| The boss's appearance (3.3 s) | No music (lets the 3.2 s warning sound of the appearance be heard) |
| Boss phase 1 | Boss intro \| boss A → A' |
| Boss phase 2 | Boss B (rock beat, riff and brass) → B2 |
| Boss phase 3 (below 35% health) | Boss C (gallop, distorted lead) → C2 |
| Destroyed or escaped, result | The music fades in 0.8 s (nothing plays on the result screen) |

The section times are read from `SECTIONS` in `main.js`. The match between section names and sequences is `STAGE_CHAINS` and `BOSS_CHAINS` in `bgm.js`. When making a new stage, follow "Music per stage" below.

### Music per stage (decided; done for 7 levels: `stage`, `jungle`, `city`, `snow`, `desert`, `harbour`, `fleet`; the level names its piece, only that and the boss piece are baked; the final boss's piece is `final`, named by the level's `bossMusic`)

The author's decision: "The boss music is shared (only the final boss is different)". The stage music changes per stage. The ideas for each stage's music are in `LEVEL_IDEAS.md`, "Music candidates".

| Item | What was decided |
|---|---|
| Stage music | One piece per stage. Differences between stages come from tempo, key, rhythm and prominent timbre |
| Boss music | Shared by all stages (the present `boss`). Only the final boss has a different piece |
| The same on every stage | The board-like sound, the limit on simultaneous voices (FM 8, drums 3 groups), the form that joins segments (sequences per section, moving at phrase boundaries, a fill of 1 to 4 bars before a peak, a key change at the close), no music during the 3.3 s of the boss's appearance, not touching the rules |
| Sequences of segments | Each stage has sequences matched to the names of its sections (the present `STAGE_CHAINS` assumes the section names of stage 1) |

What to change when making stage 2 (there is one stage now, so it is not changed):

- Split `SONGS` in `bgm.js` into stage music per stage, the shared boss music, and the final boss music. Hold `STAGE_CHAINS` per stage.
- `arrange()` receives the stage and returns that stage's music and sequence. In the boss section it returns the shared boss music (the final boss music on the final stage).
- Bake only the music of the present stage and the boss music (baking all pieces would cause a wait when sound is enabled).
- Repeat the items of `tools/bgm-test.cjs` (tempo, melody, simultaneous voices, order of loudness, a lead-in per peak) for each stage.

### Variation segments (all seven stages, the shared boss and the final boss)

Every stage played the same chorus at peaks 1 and 2 and the same segments in both rests and both builds, and the bosses' phases 2 and 3 repeated 8 bars. The author heard a trial on the farmland and the shared boss and approved it ("ok, extend it"); the other stages and `final` have not been heard by the author yet.

| Where | Before | Now |
|---|---|---|
| Build 2 | A → A' | A3 → A' |
| Peak 2 | C | C2: the chorus with a counter-melody (`counter`, a low distorted lead); its last 4 bars are a new melody that opens upwards |
| Rest 2 | B | B2: B's melody alone on the distorted lead over a thinned accompaniment; the drums come back in its last 4 bars |
| Peak 3 | C → C a tone up | C → C2 a tone up (`Cup`) |
| Boss phase 2 | bB | bB → bB2 (the riff a 4th higher, then back home and up) |
| Boss phase 3 | bC | bC → bC2 (the gallop's root climbs; snare on the off-beats) |

| Stage | A3 | B2 |
|---|---|---|
| Farmland | A on low brass, broken chords, toms | held bass, a sparse bass drum |
| Jungle | A an octave lower, high plucked answers | hand drums and log drum |
| City | A on the low strings, anvil in front | one anvil stroke a bar |
| Snow | A an octave lower over a train-like snare | the bell-like broken chords |
| Desert | brass over hand drums, no snare | the hand drum far off |
| Harbour | distorted lead over a snare march | a quiet snare |
| Air fleet | brass over half-time drums | only the bass's pulse |

- They are made by `vary` in `bgm.js` (A3, B2, C2, Cup from A, B, C). Segments marked `free` are left out when a piece's peak is measured, and `pk` (city, snow, whose loudest segment was the old `Cup`) fixes that peak; so every earlier segment except `Cup` is the same as before, sample for sample.
- FM voices at most 7. Baking: 40 to 45% longer with the added segments, brought back to about 10% over the old time (air fleet 1.9 → 2.1 s here) by a faster `fmNote` that gives the same samples.
- Weak: a boss phase often ends within its first 8 bars (13 s), so bB2 and bC2 are heard late or not at all.
- To listen: `sfx.html`, the buttons of each stage's sections (展開 / 展開2, 山場1 / 山場2, 休み / 休み2).

### Joins

The author: "Is the join unnatural where the BGM changes?" Measured by running the first stage through a fake AudioContext, all 8 section switches cut at a bar in the middle of an 8-bar segment (after bars 1, 2, 3, 6 and 7), and 0 fell on a 4-bar phrase boundary. The sounding notes were cut off in 15 ms. The author approved the recommended combination ("go ahead") and it was fixed as follows.

| What was fixed | Contents |
|---|---|
| Move at a phrase boundary | When the section changes, the present segment continues until its next phrase boundary (every 4 bars, or the end of the segment). Measured switches (stage 1): 2.1 s and 2.6 s late into rests, 2.9 s into boss phase 2, 4.3 s into phase 3 |
| Fill of 1 to 4 bars | Before a peak, the length of the fill is chosen to match the number of bars from the phrase boundary to the start of the peak (2, 3, 2 bars on stage 1). The offset of the chorus start is as before |
| Leave the tail | When cutting at a phrase boundary in the middle of a segment, "tail" material, baked per segment, lets only the notes that started before that boundary (the last note of each voice) run on uncut, and it moves there over 5 ms from 10 ms before the boundary. In the span of the move the values are the same as the original segment, so there is no seam (A3). When cutting at the end of a segment, the tail the segment already has is used |
| Crash | A crash sounds at the start of a segment moved to by a switch, and of the chorus after a fill (1 note outside the segments, 1.2 s) |

Measured seams (`timeline-era.wav`): the largest difference between samples within 15 ms either side of a switch is 0.10 to 0.21, about the same as the largest difference in the 1 s before the switch (0.05 to 0.24) (no sign of a click). Only when the sequence is chosen again on the listening page (`sfx.html`) does it switch without waiting, over 30 ms at the start of the next bar.

### Matching the start of a section

The author: "Can the BGM start sounding right from the start of an area?" As a result of moving at phrase boundaries, switches into rests were 2.1 s and 2.6 s late and the boss's phases 2 and 3 were 2.9 s and 4.3 s late (peaks were matched by fills, so within ±0.6 s). The author chose plan A (the stage is matched in advance; the boss's phases move at the start of the next bar) ("go ahead with A").

| What was fixed | Contents |
|---|---|
| A link before every section | From 7.0 s (`BREAK_LEAD`) before the start of a section where the music changes (a section that cannot continue with the previous section's segments: peaks, rests, and build 2 after a rest), a link is placed. None is placed where the same segments can continue, such as intro → build (`leadNeeded`) |
| 3 kinds of link | To a peak (chorus), the lead-in fills as before (`fill1` to `4`). To a rest (B, Gm), descending broken chords and light drums, ending on the dominant D (`fillB1` to `4`). To a build section (A, Dm), rising broken chords and the drums of A, ending on the dominant A (`fillA1` to `4`) |
| Length fitted in beats | To match the length from the phrase boundary to the start of the section, the link's length is 1 to 4 bars with 0 to 3 beats skipped at its head (`AudioBufferSourceNode.start(when, offset)`). The offset is within half a beat (0.19 s). The music's beat grid shifts there by whole beats (aligned at the start of a beat, not of a bar) |
| The boss's phases per bar | The boss music's tails are baked per bar (`TAIL_EVERY`), and when the phase changes it moves at the start of the next bar (at most 1.36 s), leaving the tail. On the 1 beat before, 4 16ths of snare (gradually stronger, `pickup`) are overlaid, with a crash at the start of the segment moved to |

(With the third music: +0.07 s at all 6 section switches; the boss's phases at most 1 bar, 1.67 s.) In the second attempt: Measured switches (running the first stage through a fake AudioContext; the difference from the start of the section): peak 1 +0.07, rest +0.19, build 2 +0.07, peak 2 +0.19, rest 2 −0.06, peak 3 −0.06 s. The boss's phases (assumed to change at 25 s and 40 s) are 0.18 s and 0.18 s after the change (this is the time to the start of the next bar, so it is 0 to 1.36 s depending on how it is played). The largest difference between samples at the seams is 0.08 to 0.26, about the same as the usual largest difference over 1 s (median 0.18, maximum 0.32). Material for comparing before and after by ear: `reports/bgm-joins/` (`before-*` is before the fix, `after-*` after it; from 8 s before to 6 s after a switch).

### Checks (`node tools/bgm-test.cjs`)

24 items (C5, no DC, and B4, the music starts with the run, were added; T1 is now 140 BPM or more, and T2 counts the riff as well as the melody). Scores (A0 all bars complete, T1 tempo, T2 the melody is almost never interrupted), material (A1 the same sound under the same conditions, A2 lengths and numbers, A3 in the span where a phrase-boundary tail takes over, its values are the same as the original segment), simultaneous voices (A4), sections (A6 every section has a sequence, A7 a lead-in per peak, a link per other section where the music changes, no music during the boss's appearance and after its destruction), playing (the first stage run through a fake AudioContext: B0 the start of the music, and from the top on the next run; B0b segment starts and switches are at the start of a beat; B0f every section switch is at a boundary with a tail (phrases for the stage, bars for the boss, or the end of a segment), with a crash at the start of the segment moved to; B0c the boss music comes after the warning; B0d the chorus start is within ±0.8 s of the start of a peak; B0e no gaps between segments; B0g in sections where the music changes, the start of the segment moved to is within ±0.25 s of the start of the section, and the boss's phases are within 1 bar of the change), loudness (C1 rest < build < chorus, the boss louder per phase, C3 no clipping), C4 no random numbers used, browser (B1 bakes and begins to play, B2 the rules' hash is the same with the music playing, B3 stops with the B key, and jumping to the boss section gives the boss music). `--wav` writes each segment (`seg-*`) and the music through the first stage (`timeline-era.wav`; the boss phases at assumed times) to `reports/bgm/`.

Measurement (RMS per segment, board-like): music intro 0.198, A 0.176, A' 0.184, B 0.142, chorus 0.229, chorus a whole tone up 0.230, fills 0.122 to 0.176, boss intro 0.212, boss A 0.195, A' 0.221, B 0.243, C 0.296.

### Not confirmed (needs judgment by ear)

- The author has heard the 16-bar trials only. Not heard: the stage's intro, A' second half, rest, links and raised chorus; the boss's intro, A' and phase 2.
- How saturation is applied (`SAT`). Stronger makes the sound denser and louder, but muddies the clear sound of FM.
- The balance with the sound effects. Lowering the music briefly at large explosions is in the game now; its depth is not judged yet.
- Whether the switches moved to phrase boundaries sound natural, and whether the crash is noisy (the fix after 09; the author has not listened yet).
- Whether the links matched to the start of a section (links descending to a rest and rising to a build section, the place where the beat grid shifts in a link shortened by skipping beats at its head, the snare before the boss's phases) sound natural (the author has not listened yet; `reports/bgm-joins/`). The last about 3 s of peak 2 is the link to the rest.

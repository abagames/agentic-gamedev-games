# SWATH trailer

A 27-second trailer for X (2026-11-25, made with the person). The finished file is not tracked:
`docs/swath/evidence/trailer/swath-trailer-v4.mp4` (1440x1050, 60 fps, H.264 High at about 20 Mbit/s, AAC 192k,
65 MB) and its soundtrack `sound-v4.wav`. Only how it was made is kept here.

## What it shows

Built from the person's cleared run in session s29 (`tmp/playtests/swath/s29/`, MAGPIE at level 2), played on the build it was
recorded on (`tmp/snapshots/swath/51-traps`). Each segment's state hash was checked against the recording.

| Time | Cut |
|---|---|
| 0-1.9 s | wave 1: the ship and a few chasers, the guns firing on their own |
| 1.9-6.7 s | wave 3: shards gathered, the multiplier at x100, a hit halving it, then a purchase in the shop before wave 5 (1.2 s) |
| 6.7-17.0 s | wave 5, 9, 13, 18; 9, 13 and 18 each after a shorter cut of the purchase made before it (0.7, 0.5, 0.4 s) |
| 17.0-22.1 s | wave 19 at its densest, cut there |
| 22.1-27.3 s | the bell, black, the title's own wipe and logo pass; its line "20 WAVES / MOVE ONLY / GATHER WHAT YOUR GUNS LEAVE" is the only message |

Decisions (the person): 1440x1050, the game's own aspect, chosen for X's mobile timeline; English UI; no captions
(a first version had YOU ONLY MOVE, A HIT HALVES IT, WAVE N, and was dropped); no wave-end banners; no boss; no
opening peek at the late waves (it gave away the growth). The title is shot from a fresh save, so it shows no HIGH.

Sound: the game's own synth, fed the sound calls logged while the same frames were played, so kills fall as drums
and shards as notes on the frames that show them, and the music's tempo and layers rise with the waves (124 to 142
beats a minute). A cut's length is a whole number of beats at its wave's tempo; a shop cut keeps the wave before it
playing, with the purchase on top. Changed from the game: the low-hull low-pass filter is held open and the low-hull
heartbeat dropped (the person's hull was at 1 through waves 17 to 19 and would muffle the climax); the cut to black
plays the bell; the title has the title's music; the last 0.6 s fade. Measured: -15.6 LUFS integrated, -2.1 dBFS peak.
Not measured: how it sounds to a listener, and how X's re-encode treats the late waves' fine lines.

## Making it again

Inputs exist only locally (`tmp/` is not tracked). Work in a scratch folder, e.g. `tmp/video/swath/`:

1. Copy the build without its tests and apply the two capture-only hooks (they are not in the game):
   `build-main.patch` (`__test.frameWith`: one display frame of the live loop, hit-stops included, from a recorded
   input source) and `build-audio.patch` (`SFX.renderPCM`: the offline render returning PCM).
2. `node timeline.cjs <snapshot> <replay.json>`: a per-second summary of the run, for finding cuts.
3. `node capture.cjs build <replay.json> segs.json frames` (and `segs2.json`): the frames, 1440x1050, English
   (`locale en-US`). With `LOG=sfxlog.json NOSHOT=1` and `segs-log.json` it logs every `SFX.play` and `SFX.music`
   call by segment and frame instead.
4. `node sound.cjs build sfxlog.json cuts.json out/sound.wav`, then `python3 assemble.py out/trailer.mp4 out/sound.wav`.

`cuts.json` holds the cut list; `captions.cjs` made the caption plates of the first version (not used now).

## screenshot.gif

`../screenshot.gif` (2026-11-25): the same frames, waves 1, 5, 13, 19 for 9.2 s (`gif-cuts.txt`: segment, first
frame, last frame exclusive), no shop (unreadable at the README's quarter width), 360x262, 12 fps, 64 colours, no
dither, 3.5 MB, looping. Per clip: `trim=end_frame=N,fps=12,scale=360:262:flags=lanczos`; then
`palettegen=max_colors=64:stats_mode=full` and `paletteuse=dither=none:diff_mode=rectangle` over the joined clips.
The camera follows the ship, so the grid moves every frame and a GIF frame saves little: 480 px at 15 fps was 9 to
19 MB. Not yet in the root README (H4: on promotion).

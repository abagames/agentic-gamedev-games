# Level design strategy: the jungle river (`jungle`)

Chosen from `LEVEL_IDEAS.md` (6) because it adds a decision stage 1 does not have and extends machinery that exists (trees that burn and spread). Its place in the order is not decided; it is made at difficulty 1.

## 1. The core

Stage 1 asks where to stand and when to fall back. Here the forest itself is cover for the enemy, and **what burns decides what can be shot**.

| Decision | Mechanism |
|---|---|
| **Strike first, or meet it when it comes out** | Guns hidden under the canopy do nothing while hidden: they neither shoot nor can be shot (the author's rule: an enemy must not attack while hidden). A glint among the leaves tells where one is. Burned out, it is uncovered early, cannot fire for 2.2 s and is hurt by the flames. Left alone, it throws its trees off as the player comes near, is in plain sight for 1.1 s, and then fires |
| **What to set alight, and when** | Fuel dumps stand by the hidden guns: shooting one burns everything within 6.5 units at once. Where there is none, a gunboat sunk near the bank, or an aircraft brought down over the forest, does it (a fire also spreads tree to tree) |
| **River or forest** | Gunboats come along the river in the middle and ease towards the player's column; the hidden guns are on the banks |

Points by speed count a hidden gun from the moment it is out, so striking first and finishing it in the flames pays ×4.

## 2. Sections (14-jungle3)

The skeleton is stage 1's on purpose (the author: vary terrain and enemies, not the skeleton). Each section is a place of its own, its own air enemies make up the body, with some of stage 1's mixed in (30%; the author).

| Time (s) | Section | Place | What newly appears |
|---|---|---|---|
| 0–16 | intro | Estuary with mangrove islets | Chains of pods, gunboats, seaplanes |
| 16–40 | build | Unbroken canopy, clay paths | Drones that lift off, attack helicopters, hidden guns and fuel dumps |
| 40–56 | peak 1 | A great river crossed at its full width | Cargo planes and their mines |
| 56–70 | rest | A stone city | Turrets among pyramids |
| 70–96 | build 2 | Rice terraces | Helicopters in pairs, rows of drones |
| 96–116 | peak 2 | A lotus swamp | The tandem helicopter, seaplanes rising all around |
| 116–128 | rest 2 | A village on the river | Hidden guns and dumps on the banks |
| 128–160 | peak 3 | The enemy's camp: red earth, tents and stores | Everything that flies |
| 160– | boss | A wide reach | The river gunboat, hidden guns on both banks |

## 3. Targets for checking

- Deaths per minute by section of you_s2 and you_s3 within stage 1's range (`LEVEL_AUTHORING.md`): peaks about 1.3 to 1.9, at most one section near 4 to 5.8; rests about 0; boss about 1; human no worse than stage 1; precise about 0.
- Burning matters: with the fire taken away (trees that do not burn), the score from hidden guns and the losses to them get clearly worse.
- idle and sweep do not destroy the boss; human and you_s3 do, in 20 to 35 s.
- Background brightness and saturation in the range of `LEVEL_AUTHORING.md` §8; no pink.

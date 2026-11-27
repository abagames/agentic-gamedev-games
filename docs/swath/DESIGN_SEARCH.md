# Design search

The brief fixed genre, controls, run structure, shop, shards and ship count. What it left open is the thing an
auto-firing game lives on: **what makes where you fly matter**. The search was over that one question
(`exploring-game-design-space`, reduced budget because the brief removes most axes). Status: `review_pending`
(unattended; implementation of one slice was pre-authorised).

Obvious first answer, recorded and then restricted: *kite in a circle while guns fire* (evade / survive /
independent risk). A fixed loop is a state-blind policy, so any candidate it dominates is a hard reject.

| ID | Movement matters because | State read | Risk coupling | Simple policy that attacks it | Status |
|---|---|---|---|---|---|
| G1 | shards fade where the swarm is; they are score, money and levels | shard clusters and their age vs. shapes between | reward consumes safety | circle-kite: survives early, starves | survives; core |
| G2 | targeting rules: position decides what the guns pick (nearest / farthest / weakest / heading) | relative distances | opportunity cost | none needed; weak alone (auto-aim hides it) | merged into G1 as items |
| G3 | shielded fronts must be flanked | facing of slow-turning shapes | same action creates risk (closing in) | ignore them: they accumulate | merged as one enemy and the boss |
| G4 | weapons with range bands (too close / too far does nothing) | distance to nearest | opportunity cost | hold one distance | duplicate of G2 |
| G5 | lunging shapes can be led into other shapes | lunge lines | danger enables reward | n/a | weak: needs friendly fire rules the brief does not ask for; not built |
| G6 | multiplier only grows while near enemies (graze) | proximity | danger enables reward | hug one slow shape | hard reject: a slow shape is a free multiplier |
| G7 | shards drift toward the ship unless enemies stand on them | n/a | independent | idle | hard reject: idle collects |

Kept: **G1** as the core, with **G2** and **G3** as the content that changes its answer.

Checks before building:
- Idle: dies to the first pack. Circle: collects only what lies on the loop, cannot afford the wave-5 gunners.
  Always-greedy (nearest shard): flies into the pack that dropped it. Always-safe: starves.
- Progress event: a shard touching the ship. Nothing else pays.
- What rises with the waves: count, health (quadratic), speed (slightly), and the mix of shapes. The decision stays
  readable because shards are the only gold thing on screen and the shapes keep their one behaviour each.

Unknowns passed to the prototype: whether five seconds is the right shard life for a person; whether the snowball
is acceptable; whether targeting items are worth their minus.

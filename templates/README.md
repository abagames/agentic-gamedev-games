# Templates

`brief/` holds documents for a larger game started from the user's brief, as SWATH, EMBER HAWK and
DAWN LINE were (AGENTS.md, "Larger games from a brief"). Copy what the work needs into
`tmp/games/<slug>/` and fill it in; delete the guidance text as you replace it. None is required.

Keep each build's change small enough to verify, and build a substantial batch before each
hand-over. The optional critic may be a subagent given only captures, figures and the pillar.

| File | When | What it is for |
|---|---|---|
| `DESIGN.md` | before implementation | brief, pillar, what sets it apart and its nearest game, research, decision, sensation, run structure, content plan, look |
| `HANDOFF.md` | from the first hand-over | present state, baselines, the author's decisions for this game, plan, open questions |
| `CONTENT_AUTHORING.md` | when the second element of a kind is built | how to add levels, courses, waves or enemies |
| `CRITIQUE.md` and `CRITIC_PROMPT.md` | for an optional review by an isolated critic | one section per round; the prompt given to the critic |
| `GAME_AGENTS.md` | when the game is promoted to `docs/<slug>/` and developed there | the game's own `AGENTS.md` |

`GAME_AGENTS.md` is not named `AGENTS.md` here so that agents do not read it as instructions for
this directory.

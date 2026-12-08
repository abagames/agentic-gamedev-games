# Critique rounds

Optional: one section per round in which an isolated critic (a subagent that has seen neither the
source nor the design documents) reviews captures of the game with `CRITIC_PROMPT.md`.

## <build> round <n>

- **Given:** the frames or clips (paths), the figures (which), `TASTE.md`, the pillar sentence, what
  is meant to set the game apart.
- **Critic's findings,** verbatim, numbered.
- **Structural findings repeated from an earlier round,** and the structural change built for each,
  with its figures against the build before, kept or reverted (AGENTS.md, "Tune").
- **Decision on each:** fixed (what changed, and the measure that shows it), tested and rejected
  (the evidence), rejected without a test (the reason), or left for the author (the question).

## Prompt used

The prompt is in `templates/brief/CRITIC_PROMPT.md`; record here any change made to it for this game.

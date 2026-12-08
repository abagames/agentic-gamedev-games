# Agentic Gamedev Games

A collection of games created using [Agentic Gamedev Skills](https://github.com/abagames/agentic-gamedev-skills).

Click a game image to play it in your browser.

## Creating a prototype with an agent

Ask an agent to create a game in this repository. The repository instructions in
[`AGENTS.md`](./AGENTS.md) tell it to use your brief, or draw two constraints
from `tags.csv` when the concept is open-ended, then use the relevant Agentic
Gamedev Skills, implement a browser prototype under `tmp/games/`, and validate it.

To draw an optional pair manually:

```sh
node tools/pick-tags.mjs
```

For a larger game like SWATH, EMBER HAWK or DAWN LINE, ask for a feature game, or give a brief
that combines genres or games. The agent then works on the feature track: it draws one play core
and one sensation core from `references.csv` when the concept is open (`node tools/pick-references.mjs`),
researches them, and stops with three pitches whose hooks no existing game has, for you to choose
from. It then writes a design from [`templates/feature/`](./templates/feature/) and critiques each
build against the author's recorded taste ([`TASTE.md`](./TASTE.md)) before handing it over.

## Games in this repository

The source code for each game in this repository lives under [`docs/`](./docs/).

<a href="https://abagames.github.io/agentic-gamedev-games/draft-line/"><img src="./docs/draft-line/screenshot.gif" width="25%" loading="lazy" alt="DRAFT LINE gameplay"></a><a href="https://abagames.github.io/agentic-gamedev-games/blink-scope/"><img src="./docs/blink-scope/screenshot.gif" width="25%" loading="lazy" alt="BLINK SCOPE gameplay"></a><a href="https://abagames.github.io/agentic-gamedev-games/skyhaul/"><img src="./docs/skyhaul/screenshot.gif" width="25%" loading="lazy" alt="SKYHAUL gameplay"></a><a href="https://abagames.github.io/agentic-gamedev-games/wreckfall/"><img src="./docs/wreckfall/screenshot.gif" width="25%" loading="lazy" alt="WRECKFALL gameplay"></a>

<a href="https://abagames.github.io/agentic-gamedev-games/undertow/"><img src="./docs/undertow/screenshot.gif" width="25%" loading="lazy" alt="UNDERTOW gameplay"></a><a href="https://abagames.github.io/agentic-gamedev-games/twin-vector/"><img src="./docs/twin-vector/screenshot.gif" width="25%" loading="lazy" alt="TWIN VECTOR gameplay"></a><a href="https://abagames.github.io/agentic-gamedev-games/head-rush/"><img src="./docs/head-rush/screenshot.gif" width="25%" loading="lazy" alt="HEAD RUSH gameplay"></a><a href="https://abagames.github.io/agentic-gamedev-games/zig-saber/"><img src="./docs/zig-saber/screenshot.gif" width="25%" loading="lazy" alt="ZIG SABER gameplay"></a>

<a href="https://abagames.github.io/agentic-gamedev-games/overturn/"><img src="./docs/overturn/screenshot.gif" width="25%" loading="lazy" alt="OVERTURN gameplay"></a><a href="https://abagames.github.io/agentic-gamedev-games/parallaxia/"><img src="./docs/parallaxia/screenshot.gif" width="25%" loading="lazy" alt="PARALLAXIA gameplay"></a><a href="https://abagames.github.io/agentic-gamedev-games/pileup/"><img src="./docs/pileup/screenshot.gif" width="25%" loading="lazy" alt="PILEUP gameplay"></a><a href="https://abagames.github.io/agentic-gamedev-games/swath/"><img src="./docs/swath/screenshot.gif" width="25%" loading="lazy" alt="SWATH gameplay"></a>

<a href="https://abagames.github.io/agentic-gamedev-games/ember-hawk/"><img src="./docs/ember-hawk/screenshot.gif" width="25%" loading="lazy" alt="EMBER HAWK gameplay"></a><a href="https://abagames.github.io/agentic-gamedev-games/dawn-line/"><img src="./docs/dawn-line/screenshot.gif" width="25%" loading="lazy" alt="DAWN LINE gameplay"></a>

## More games made with Agentic Gamedev Skills

The source for these games lives in [crisp-game-lib-12-games](https://github.com/abagames/crisp-game-lib-12-games).

<a href="https://abagames.github.io/crisp-game-lib-12-games/chain-drift/"><img src="https://github.com/abagames/crisp-game-lib-12-games/raw/main/docs/chain-drift/screenshot.gif" width="25%" loading="lazy" alt="CHAIN DRIFT gameplay"></a><a href="https://abagames.github.io/crisp-game-lib-12-games/comet-slash/"><img src="https://github.com/abagames/crisp-game-lib-12-games/raw/main/docs/comet-slash/screenshot.gif" width="25%" loading="lazy" alt="COMET SLASH gameplay"></a><a href="https://abagames.github.io/crisp-game-lib-12-games/volt-keeper/"><img src="https://github.com/abagames/crisp-game-lib-12-games/raw/main/docs/volt-keeper/screenshot.gif" width="25%" loading="lazy" alt="VOLT KEEPER gameplay"></a>

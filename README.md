# lanternfall-depths

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/miuoas47-gif/lanternfall-depths/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/miuoas47-gif/lanternfall-depths/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Lanternfall Depths** is a complete roguelike deckbuilder that runs in any browser with zero dependencies. You are the last lantern-keeper of a flooded spire: climb a 12-floor branching map of fights, elites, rest sites, shops, events and treasure, draft a deck of moths, tides and ember-light from 28 draftable cards (commons, uncommons and rares, all upgradeable), collect 12 relics and 6 potions, and defeat **The Drowned Sun** — a boss that enrages below half health. Combat is turn-based with energy, draw/discard/exhaust piles, Block, Vulnerable/Weak/Frail/Poison, powers, and telegraphed enemy intents. Runs are seeded (`?seed=anything` in the URL reproduces the exact tower), auto-save in the browser, and support full keyboard play plus WebAudio sound effects with a mute toggle. All art is CSS — no images, no network, no build step.

![Title screen](screenshots/title.png)
![Branching map](screenshots/map.png)
![Card combat](screenshots/combat.png)

## Run it

```sh
node main.ts          # writes the game to ./out and prints how to play
# then open out/index.html in a browser — or simply open index.html directly
```

Controls: click cards and enemies, or use `1`–`9` to play cards, `E` to end the turn, `D` for your deck, `M` to mute, `Esc` to cancel.

---

<sub>Entered on [make.fun](https://make.fun/?ref=6gvkzysc&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>

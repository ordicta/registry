---
id: tooling.headless-balance-bots
title: Balance testing with headless bot runs
summary: Play every level many times without rendering, using simple scripted players of different skill, and record per-wave numbers such as lives lost and how far enemies got, so balance changes are judged by data instead of by feel.
domain: tooling
tags:
  - balance
  - headless-simulation
  - bots
  - testing
  - tower-defence
  - discovered-via-blueprintbin
status: draft
diagram:
  file: headless-balance-bots.svg
  alt: 'Outline of Balance testing with headless bot runs. Left: the 6 steps of the implementation sequence in order, from "Separate game rules from rendering so a world can be built and stepped headless" to "Run the matrix after every balance change and compare tables". Right: the implementation it describes: Last Lantern balance bot (kevintngo/last-lantern). Bottom: the main cost note.'
references:
  - kind: code
    repo: kevintngo/last-lantern
    commit: 7fe42d5e63d72e940849c74775cf25095e7ec420
    path: tools/sim/bot.ts
    lines:
      - 90
      - 116
    sha256: 850e776c753caf53a5875f47121b45000de25eeaea6a2b4542f7d6c7284b78be
    licence: MIT
    note: run in bot.ts
  - kind: code
    repo: kevintngo/last-lantern
    commit: 7fe42d5e63d72e940849c74775cf25095e7ec420
    path: tools/sim/bot.ts
    lines:
      - 145
      - 191
    sha256: 78b8cfd5e15de413209c7d92307039fee2c31a7a471d75e63149f140cc85c19c
    licence: MIT
    note: press in bot.ts
implementations:
  - id: kevintngo-last-lantern
    variant: Last Lantern balance bot
    repo: kevintngo/last-lantern
    commit: 7fe42d5e63d72e940849c74775cf25095e7ec420
    tech: TypeScript
    licence: MIT
    summary: Last Lantern's tool builds a world for a level, layout, difficulty and seed, lets an idle, basic or good bot spend gold every half second and cast spells by simple rules, steps the game at 1/60 s for up to an hour of game time, and records lives lost to each wave and the mean progress of the furthest fifth of each wave's enemies.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: kevintngo/last-lantern
        commit: 7fe42d5e63d72e940849c74775cf25095e7ec420
        path: tools/sim/bot.ts
        lines:
          - 90
          - 116
        sha256: 850e776c753caf53a5875f47121b45000de25eeaea6a2b4542f7d6c7284b78be
        licence: MIT
        note: run in bot.ts
      - kind: code
        repo: kevintngo/last-lantern
        commit: 7fe42d5e63d72e940849c74775cf25095e7ec420
        path: tools/sim/bot.ts
        lines:
          - 145
          - 191
        sha256: 78b8cfd5e15de413209c7d92307039fee2c31a7a471d75e63149f140cc85c19c
        licence: MIT
        note: press in bot.ts
related:
  - tooling.fixed-timestep
  - procedural.pcg-random
  - tooling.camera-capture-hooks
  - gameplay.energy-turn-system
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The game's rules, costs and wave lists. A bot acts through the world's own build, upgrade and cast calls, and only reports."
  - "Drawing and sound. A run builds and steps the game world without them."
  - "The fixed time step. Bots decide every half second of game time and never change how the world advances."
---

## Inputs and assumptions

Game logic that runs without a renderer and takes a seed, the list of levels, layout variants and difficulties, a few bot styles, and the metrics you care about per wave.

## Reference mechanism

The game world is a plain object that can be stepped with a fixed time step and produces events (an enemy leaked, a wave started) instead of drawing anything. A bot is a small rule list that runs every half second of game time. Last Lantern's good bot has a fixed build order of tower types, inserts the level's special tower at a chosen point, places towers on the pads that cover the most path first, and upgrades instead of building when an upgrade is cheaper than a new tower. It calls the next wave early when the field is empty, casts an area spell where at least five enemies (bosses counting more) are bunched together, and casts a slowing spell just ahead of the enemy closest to the gate. An idle bot does nothing, which shows how hard each wave is with no defence, and a basic bot only builds one tower type. Every enemy is tagged with the wave it was born in, so leaks can be charged to the wave that caused them. The pressure of a wave is measured as the average progress of the furthest fifth of its enemies, from 0 at spawn to 1 at the gate, which is more informative than a pass or fail. Running every combination of level, variant, difficulty, style and several seeds gives a table that shows waves that are too easy, spikes, and levels that only a perfect player can finish.

## Data contract

run(levelIndex, variant, difficulty, style, seed, useOwnTower) -> summary, with last = { leaks: number[] per wave, press: number[] per wave in 0 to 1 }. Bot think interval 0.5 s, simulation step 1/60 s, time limit 3600 s.

## Implementation sequence

1. Separate game rules from rendering so a world can be built and stepped headless.
2. Make all randomness come from a seed.
3. Write two or three bot styles, from idle to competent, using simple readable rules.
4. Step the game at a fixed rate, tag enemies by wave, and collect events.
5. Compute per-wave leaks and pressure, and summarise across seeds.
6. Run the matrix after every balance change and compare tables.

## Pitfalls and failure modes

A bot that is much smarter or dumber than players gives misleading tables; keep a range of styles. Different results from the same seed mean hidden randomness or frame-rate dependence. Pass or fail alone hides near misses; record graded pressure. Forgetting a time limit lets a stalemate run for ever.

## Performance notes

Without rendering a level takes a fraction of a second to a few seconds, so hundreds of runs fit in a minute. No numbers were measured for this card.

## Test vectors

A wave of 10 enemies where the furthest two reach 0.9 and 0.7 has pressure 0.8. An idle bot loses lives on wave 1 of a level designed to need towers. The same level, difficulty, style and seed run twice give identical tables.

## Alternatives

Recording real players' sessions gives true data but needs players. Monte Carlo tree search bots find optimal play but are slower and less like people. Spreadsheet models of damage and health balance numbers without the timing effects.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: kevintngo/last-lantern (MIT), read at the pinned commits above. This card is the registry's own description of that code.

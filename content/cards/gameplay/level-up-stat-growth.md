---
id: gameplay.level-up-stat-growth
title: "Level-up stat growth with rates, caps and a minimum gain"
summary: "Award experience after a fight and grow each stat by chance: for each level gained, every stat rolls against its growth rate, gains stop at caps, and if too few stats grew, the highest-rate stats that missed are raised."
domain: gameplay
tags:
  - rpg
  - level-up
  - stats
  - growth
  - experience
  - discovered-via-game-dna
status: draft
diagram:
  file: level-up-stat-growth.svg
  alt: "Outline of Level-up stat growth with rates, caps and a minimum gain. Left: the 5 steps of the implementation sequence in order, from \"Add experience and count levels gained\" to \"Show the results and level-up panels\". Right: the implementation it describes: Game DNA level-up-growth module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/level-up-growth/module/level-up-growth.js"
    lines: [208, 226]
    sha256: 29ba161725ccad1740daf1f4816454c78fc806059f223833632746a7cebc50c3
    licence: MIT
    note: "One level's gains: a seeded roll per stat against its rate, caps applied, then topping up, from the stats most likely to grow, until a minimum number of stats have increased."
implementations:
  - id: lucemia-game-dna-level-up-growth
    variant: "Game DNA level-up-growth module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module implementing this technique, with drawing, input and deterministic timing driven by the game's own updates."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/level-up-growth/module/level-up-growth.js"
        lines: [208, 226]
        sha256: 29ba161725ccad1740daf1f4816454c78fc806059f223833632746a7cebc50c3
        licence: MIT
        note: "One level's gains: a seeded roll per stat against its rate, caps applied, then topping up, from the stats most likely to grow, until a minimum number of stats have increased."
related:
  - procedural.pcg-random
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

Units with stats and levels, experience awards, growth rates per class, caps and seed.

## Reference mechanism

Each unit and level uses its own seeded random stream, so adding a stat does not change the rolls of others. For each stat, the growth rate gives a guaranteed number of increases plus a chance of one more. The roll decides, and the gain is the number of increases times the amount.

If the stat would pass its cap, the gain is reduced to reach the cap exactly. Stats the unit does not have gain nothing.

If fewer stats grew than a minimum, the stats with a growth rate that did not grow and are below their caps are sorted by rate, and the top ones gain their amount until the minimum is met.

A results window counts experience and gold, fills each unit's gauge and shows level ups, then a panel per level shows the gains.

## Data contract

Inputs: units, experience, rates, caps, seed. Settings: minimum gain. State: levels, stats, pending reveals. Output: new stats and results windows.

## Implementation sequence

1. Add experience and count levels gained.
2. For each level, roll each stat from its seeded stream.
3. Apply caps.
4. Raise stats if fewer than the minimum grew.
5. Show the results and level-up panels.

## Pitfalls and failure modes

Unseeded rolls make results differ on replay. No caps let stats grow without limit. Levels with no gains feel bad.

## Performance notes

Small loops per level.

## Test vectors

A stat with rate 100 always grows. A stat at its cap does not grow. A level where all rolls fail still grows the minimum number of stats.

## Alternatives

Fixed growth per level. Player-chosen stat points.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

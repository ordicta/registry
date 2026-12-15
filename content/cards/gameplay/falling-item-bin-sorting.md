---
id: gameplay.falling-item-bin-sorting
title: "Falling-item sorting into matching bins"
summary: "Run a short sorting round: items fall in lanes, correct bins score with a streak multiplier, wrong bins count a strike, and the round ends on time or after a set number of strikes."
domain: gameplay
tags:
  - sorting
  - mini-game
  - streak
  - score
  - casual
  - discovered-via-game-dna
status: draft
diagram:
  file: falling-item-bin-sorting.svg
  alt: "Outline of Falling-item sorting into matching bins. Left: the 5 steps of the implementation sequence in order, from \"Load the skin with items and bins\" to \"End the round on time or strikes and show results\". Right: the implementation it describes: Game DNA elements/drop-sort/module/drop-sort.js module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/drop-sort/module/drop-sort.js"
    lines: [3, 4]
    sha256: ac3404e52bf34fcf5f2e7ec2174a8f339237e5ba359511169c3965779475c1a1
    licence: MIT
    note: "Module notes: correct bins pop and score with a streak multiplier, wrong bins spit the item back out as a strike, streaks speed the fall, and a round ends on time or after the strike limit."
implementations:
  - id: lucemia-game-dna-drop-sort
    variant: "Game DNA drop-sort module"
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
        path: "elements/drop-sort/module/drop-sort.js"
        lines: [3, 4]
        sha256: ac3404e52bf34fcf5f2e7ec2174a8f339237e5ba359511169c3965779475c1a1
        licence: MIT
        note: "Module notes: correct bins pop and score with a streak multiplier, wrong bins spit the item back out as a strike, streaks speed the fall, and a round ends on time or after the strike limit."
related:
  - gameplay.shop-and-stacked-bag
  - gameplay.rhythm-grade-and-barely-tier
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

The game's own state, input and update loop; the module adds the technique on top without changing the game's rules unless noted.

## Reference mechanism

Items belong to categories, each linked to one of two to four bins. Items and bins come from a skin given as data.

Items fall down lanes toward the bins. The lowest item is active and can be moved between lanes, dropped, or thrown into a numbered bin.

If the bin matches the item's category, it scores, with a multiplier for the current streak, and pops. If not, the item is spat back out and a strike is counted. Longer streaks speed up the fall along a speed curve. The round lasts a set time, or ends early after a set number of strikes, then shows a score card with stars.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Load the skin with items and bins.
2. Spawn falling items in lanes.
3. Move or send the active item to a bin.
4. Score correct sorts with streaks; count strikes for wrong ones.
5. End the round on time or strikes and show results.

## Pitfalls and failure modes

Unclear bin labels make wrong sorts feel unfair. Speed curves that rise too fast end rounds quickly.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Three correct sorts in a row raise the multiplier. A wrong bin adds a strike. Reaching the strike limit ends the round.

## Alternatives

Match-three games. Conveyor sorting games.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

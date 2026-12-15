---
id: gameplay.loot-drops-with-rarity-beams
title: "Loot drops that arc out, land apart and show rarity beams"
summary: "After an enemy falls or a chest is opened, throw loot items out in arcs with a ground shadow, bounce them on landing, pick free and uncrowded landing spots, and mark rarer items with coloured light beams and labels."
domain: gameplay
tags:
  - loot
  - drops
  - rarity
  - beams
  - pickups
  - discovered-via-game-dna
status: draft
diagram:
  file: loot-drops-with-rarity-beams.svg
  alt: "Outline of Loot drops that arc out, land apart and show rarity beams. Left: the 6 steps of the implementation sequence in order, from \"Roll items from the drop table\" to \"Pick up items when the player reaches them\". Right: the implementation it describes: Game DNA loot beams module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/loot-beams/module/loot-beams.js"
    lines: [378, 401]
    sha256: a71183592bf765b08fe1125ce4c78f05cf1d8e836ca8c466f9c7560da6889a59
    licence: MIT
    note: "Planning a landing spot: trying angles and distances around the source, rejecting blocked, crowded or beam-blocked spots and paths, with relaxed passes and a fallback."
implementations:
  - id: lucemia-game-dna-loot-beams
    variant: "Game DNA loot beams module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that rolls drops from rarity tables, animates arcs, bounces and settling, draws rarity beams and name labels, handles pickup by walking over or magnet range, and keeps items inside the level bounds."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/loot-beams/module/loot-beams.js"
        lines: [378, 401]
        sha256: a71183592bf765b08fe1125ce4c78f05cf1d8e836ca8c466f9c7560da6889a59
        licence: MIT
        note: "Planning a landing spot: trying angles and distances around the source, rejecting blocked, crowded or beam-blocked spots and paths, and falling back."
related:
  - gameplay.grid-inventory
  - procedural.alias-method-sampling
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

A drop source position, a drop table with items and rarities, level bounds, solid tiles, and the player position. The game decides what items do when picked up.

## Reference mechanism

Each dropped item is given a landing spot. Candidate spots are tried around the source at a list of angle and distance offsets, starting with the preferred direction. A candidate is rejected if the landing spot or the bounce end is blocked, outside bounds, in a keep-out area or hidden, if it is too close to other items, if it lies in another item's beam lane, or if the path from the source is blocked. Later passes relax crowding so icons may touch but not stack, then relax beam lanes. If nothing works, the item stays at the source. If the source itself is blocked, the nearest free spot is used.

The item flies along an arc from the source to the landing spot, with a shadow on the ground that shows height, then bounces a little and settles. Rarer items show a vertical beam of their rarity colour and a label.

## Data contract

Inputs: source, drop table, bounds, solidity, player. Settings: arc height, bounce, separation, beam styles, pickup radius. State: items with positions, velocities, phase and rarity. Output: drawn items, beams and pickup events.

## Implementation sequence

1. Roll items from the drop table.
2. Plan a landing spot for each item with candidate tries and passes.
3. Animate the arc with a ground shadow.
4. Bounce and settle.
5. Draw rarity beams and labels.
6. Pick up items when the player reaches them.

## Pitfalls and failure modes

Items landing inside walls cannot be picked up. Items stacking on one spot hide each other. Beams overlapping make rarity hard to read. Drops from blocked sources need a nearby free spot.

## Performance notes

Planning tries a fixed list of candidates per item. Drawing is a few sprites and beams.

## Test vectors

A chest drops three items that land apart. A rare item shows a coloured beam. A drop beside a wall lands on free ground. A blocked source drops from the nearest free spot.

## Alternatives

Items appearing instantly on the ground are simpler. Loot windows list items without world drops.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

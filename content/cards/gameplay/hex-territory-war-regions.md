---
id: gameplay.hex-territory-war-regions
title: "Turn-based territory war on a hex map"
summary: "Play a turn-based territory war on a generated hex archipelago: group land hexes into regions owned by factions, move or attack neighbouring regions with troops, resolve battles from troop counts, and give income from held regions per turn."
domain: gameplay
tags:
  - strategy
  - hex
  - territory
  - turn-based
  - map-generation
  - discovered-via-game-dna
status: draft
diagram:
  file: hex-territory-war-regions.svg
  alt: "Outline of Turn-based territory war on a hex map. Left: the 5 steps of the implementation sequence in order, from \"Generate the hex map and regions from a seed\" to \"Add income, advance the turn and check the end\". Right: the implementation it describes: Game DNA hex-territory-war module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/hex-territory-war/module/hex-territory-war.js"
    lines: [1196, 1202]
    sha256: 210b44614c43cef84f475bbc68cf73c31798873bfed93d223f2469b6a4e82c52
    licence: MIT
    note: "Starting a war: factions, a seeded map, a new war state and the visible owner and troop copies."
implementations:
  - id: lucemia-game-dna-hex-territory-war
    variant: "Game DNA hex-territory-war module"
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
        path: "elements/hex-territory-war/module/hex-territory-war.js"
        lines: [1196, 1202]
        sha256: 210b44614c43cef84f475bbc68cf73c31798873bfed93d223f2469b6a4e82c52
        licence: MIT
        note: "Starting a war: factions, a seeded map, a new war state and the visible owner and troop copies."
related:
  - terrain.world-map-generation
  - gameplay.grid-movement-and-attack-range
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

A seeded generator grows an archipelago on a pointy-top hex grid: islands of land hexes with sea, shallows, beaches, plains, forests, hills, mountains, lakes and rivers. Land is grouped into regions, and region outlines are built once per map.

A war gives regions to factions and sets troops in each. The visible state keeps copies of owners and troops so moves can be played back with animation.

On a turn, the player selects an owned region and moves or attacks a neighbouring region. Battles compare attacking and defending troops with some variation, and the winner takes the region. At the end of a round, factions gain troops from the regions they hold. The war ends when one faction holds the target share or the others are gone.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Generate the hex map and regions from a seed.
2. Assign regions and troops to factions.
3. Accept moves or attacks between neighbouring regions.
4. Resolve battles and change ownership.
5. Add income, advance the turn and check the end.

## Pitfalls and failure modes

Regions that are not connected split oddly. Battles without variation feel mechanical. Playback must not change the rules state.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Attacking a weaker neighbour takes it. Income grows with regions held. A faction with no regions is out.

## Alternatives

Square-grid strategy. Real-time territory games.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

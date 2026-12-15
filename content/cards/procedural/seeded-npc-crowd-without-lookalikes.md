---
id: procedural.seeded-npc-crowd-without-lookalikes
title: "Seeded townsfolk that avoid look-alikes"
summary: "Generate townsfolk from seeds: build each person from parts such as age, build, skin, hair and clothing, measure how alike two people look, and keep only candidates far enough from everyone already chosen, with unique names."
domain: procedural
tags:
  - npc
  - procedural
  - crowd
  - variety
  - seeded
  - discovered-via-game-dna
status: draft
diagram:
  file: seeded-npc-crowd-without-lookalikes.svg
  alt: "Outline of Seeded townsfolk that avoid look-alikes. Left: the 5 steps of the implementation sequence in order, from \"Generate a candidate spec from a seed\" to \"Stop after the attempt limit\". Right: the implementation it describes: Game DNA npc-generator module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/npc-generator/module/npc-generator.js"
    lines: [266, 276]
    sha256: c368fe5999f8eede49041e263fdb6d290afa32a197b83124d840863a17e9fdc8
    licence: MIT
    note: "Building a crowd: minimum look distance, seeded candidates, and comparing each candidate with those already chosen."
implementations:
  - id: lucemia-game-dna-npc-generator
    variant: "Game DNA npc-generator module"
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
        path: "elements/npc-generator/module/npc-generator.js"
        lines: [266, 276]
        sha256: c368fe5999f8eede49041e263fdb6d290afa32a197b83124d840863a17e9fdc8
        licence: MIT
        note: "Building a crowd: minimum look distance, seeded candidates, and comparing each candidate with those already chosen."
related:
  - procedural.name-generation
  - animation.paper-doll-layered-hero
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

A person is a spec built from a seed: age, build, skin, head shape, hair, clothing and role, chosen from part catalogues. Specs are plain data and can be saved.

A look distance compares two specs by features, weighting differences in age, build, skin, hair and clothes. A pixel distance compares rendered sprites for a second check.

A crowd is built by generating seeded candidates and keeping one only if its look distance and pixel distance to every accepted person are above minimums, its name is unused, and its role is not already used too often. An age mix can be requested, and existing people can be avoided. Attempts are limited so generation always ends.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Generate a candidate spec from a seed.
2. Compare it with accepted people by features and pixels.
3. Reject candidates that are too similar, repeat a name or overuse a role.
4. Accept otherwise, until the crowd is full.
5. Stop after the attempt limit.

## Pitfalls and failure modes

A minimum distance that is too high can leave the crowd short. Feature weights need tuning. Names must be checked for duplicates.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

The same seed gives the same crowd. No two people look alike. Names are unique.

## Alternatives

Hand-made NPC sets. Random generation without similarity checks.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

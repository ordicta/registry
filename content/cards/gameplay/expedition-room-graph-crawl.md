---
id: gameplay.expedition-room-graph-crawl
title: "Expedition crawl through a seeded graph of rooms"
summary: "Send a party through a small seeded graph of rooms shown side-on: in each room pick a passage on the map, scout ahead once to reveal what lies beyond, or turn back; corridor events trigger when the front hero reaches them."
domain: gameplay
tags:
  - expedition
  - dungeon
  - room-graph
  - exploration
  - party
  - discovered-via-game-dna
status: draft
diagram:
  file: expedition-room-graph-crawl.svg
  alt: "Outline of Expedition crawl through a seeded graph of rooms. Left: the 5 steps of the implementation sequence in order, from \"Generate the room graph from a seed\" to \"Handle arrival, battles and fleeing\". Right: the implementation it describes: Game DNA expedition-crawl module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/expedition-crawl/module/expedition-crawl.js"
    lines: [255, 266]
    sha256: 5f6c64e11f944c7e73ec9d669eded66280662a519fe1b21d07cf465b57aa4ed1
    licence: MIT
    note: "The exploration step: walking the party along the strip and triggering corridor events the front hero reaches."
implementations:
  - id: lucemia-game-dna-expedition-crawl
    variant: "Game DNA expedition-crawl module"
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
        path: "elements/expedition-crawl/module/expedition-crawl.js"
        lines: [255, 266]
        sha256: 5f6c64e11f944c7e73ec9d669eded66280662a519fe1b21d07cf465b57aa4ed1
        licence: MIT
        note: "The exploration step: walking the party along the strip and triggering corridor events the front hero reaches."
related:
  - procedural.dungeon-architect
  - procedural.branching-run-map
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

A seeded generator builds a small graph of rooms joined by passages. The current stretch is laid out as a side-on strip: the current room, a corridor and the next room, in world coordinates.

In a room the player chooses a passage from the map, such as east or east-north. Scouting once reveals the events and rooms beyond the next passages. Turning back retraces the way the party came.

The party walks along the strip. When the front hero reaches a corridor segment's event, the party stops and the event plays, such as a battle or a find. A flee runs the party back into the current room and reopens the choice. Arriving in the next room updates the graph position.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Generate the room graph from a seed.
2. Lay out the current room, corridor and next room as a strip.
3. Offer passage choices, scouting and turning back.
4. Walk the party and trigger corridor events.
5. Handle arrival, battles and fleeing.

## Pitfalls and failure modes

Revealing everything removes tension. Events triggered by the rear of the party feel late. Fleeing must not skip events twice.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Choosing a passage moves the party into its corridor. Scouting reveals the next rooms. A flee returns to the room.

## Alternatives

Top-down dungeon exploration. Branching run maps.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

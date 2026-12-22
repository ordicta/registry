---
id: rendering.hit-sparks-and-spell-bursts
title: "Hit sparks and elemental spell bursts"
summary: "On the frame a blow lands, draw a short impact at the contact point, such as a slash, star or ring, in the damage element's colours, throw sparks along the hit direction, stay inside nearby walls, and make critical hits bigger."
domain: rendering
tags:
  - hit-sparks
  - impact
  - combat-feedback
  - particles
  - critical
  - discovered-via-game-dna
status: draft
diagram:
  file: hit-sparks-and-spell-bursts.svg
  alt: "Outline of Hit sparks and elemental spell bursts. Left: the 5 steps of the implementation sequence in order, from \"Receive a hit event and resolve its point\" to \"Update and draw effects and particles until they expire\". Right: the implementation it describes: Game DNA hit sparks module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/hit-sparks/module/hit-sparks.js"
    lines: [226, 245]
    sha256: 35d8aae9c1eeab261c4a15f1572efdb53a8fd6a5fe5fbfe86984b02c5bf5a332
    licence: MIT
    note: "Creating a hit: choosing kind, element colours and direction, limiting reach near obstacles, adding sparks, and requesting hit-stop, shake and flash for critical hits."
implementations:
  - id: lucemia-game-dna-hit-sparks
    variant: "Game DNA hit sparks module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module with slash, star, ring and bolt impacts, colour ramps per element, seeded spark particles, reach limits near walls and UI, follow targets, and hooks for hit-stop, shake and flash."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/hit-sparks/module/hit-sparks.js"
        lines: [226, 245]
        sha256: 35d8aae9c1eeab261c4a15f1572efdb53a8fd6a5fe5fbfe86984b02c5bf5a332
        licence: MIT
        note: "Creating a hit: choosing kind, element colours and direction, limiting reach near obstacles, adding sparks, and requesting hit-stop, shake and flash for critical hits."
related:
  - gameplay.hit-stop-and-screen-shake
  - rendering.particle-system-emitters
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-22
leave_alone:
  - "Damage and hit detection. An effect starts from a contact point the game already has."
  - "Unit and interface rectangles, which are read to keep sparks away from neighbours and the HUD."
  - "The game's shared random generator. Each effect has its own seeded one."
---

## Inputs and assumptions

Hit events with contact point, optional direction, kind, element, critical flag and target. Obstacles and UI rectangles that effects should not cross.

## Reference mechanism

When a hit happens, an effect is created at the contact point. Its kind is slash, star, ring or bolt, or chosen automatically: a slash if a direction is given, otherwise a star. The colour ramp comes from the element, such as fire or ice, or a default impact ramp. The reach of the effect is limited by nearby obstacles so it does not draw through walls.

The effect lasts a few frames and is drawn as pixel shapes that grow and fade. Sparks are emitted in the hit direction, more for critical hits. Critical hits last longer, are larger, and can request hit-stop, shake and a flash from the game.

Spell bursts create elemental explosions with more particles.

## Data contract

Inputs: hit position, direction, kind, element, critical flag, target. Settings: size, lifetime, spark count, hit-stop, shake, flash. State: active effects and particles. Output: drawn effects and callbacks.

## Implementation sequence

1. Receive a hit event and resolve its point.
2. Choose kind, element ramp and direction.
3. Limit reach near obstacles.
4. Emit sparks and request hit-stop or shake for critical hits.
5. Update and draw effects and particles until they expire.

## Pitfalls and failure modes

Effects that last too long clutter the screen. Sparks passing through walls look wrong. Using the same colour for all elements loses information. Randomness without a seed makes recordings differ.

## Performance notes

Effects are short-lived and few particles are emitted per hit.

## Test vectors

A sword hit with a direction draws a slash and sparks along it. A critical hit is larger and triggers shake. A fire spell burst uses fire colours.

## Alternatives

Sprite-sheet impact animations are simpler to art-direct. General particle systems can build similar effects.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

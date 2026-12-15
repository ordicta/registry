---
id: animation.cutout-rig-part-transforms
title: "Animating cut-out characters from separate parts on a rig"
summary: "Animate a painted character without drawing frames: cut it into parts such as torso, head, arms and legs, each with a pivot and joints, drive pose channels from animation sets, and place each part from its joint position, angle and pivot."
domain: animation
tags:
  - cutout
  - rig
  - skeletal
  - 2d-animation
  - parts
  - discovered-via-game-dna
status: draft
diagram:
  file: cutout-rig-part-transforms.svg
  alt: "Outline of Animating cut-out characters from separate parts on a rig. Left: the 5 steps of the implementation sequence in order, from \"Split the art into parts with pivots and joints\" to \"Draw parts in the fixed order\". Right: the implementation it describes: Game DNA cutout-characters module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/cutout-characters/module/cutout-characters.js"
    lines: [188, 200]
    sha256: 2d214ade70a0dfc8655e6627e2b4e0ecaf6a5fba8c1cad3e022dba13b87446c1
    licence: MIT
    note: "Rig solve notes: each part has an atlas rectangle, a pivot and joints, and its world matrix is built from joint position, angle and pivot."
implementations:
  - id: lucemia-game-dna-cutout-characters
    variant: "Game DNA cutout-characters module"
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
        path: "elements/cutout-characters/module/cutout-characters.js"
        lines: [188, 200]
        sha256: 2d214ade70a0dfc8655e6627e2b4e0ecaf6a5fba8c1cad3e022dba13b87446c1
        licence: MIT
        note: "Rig solve notes: each part has an atlas rectangle, a pivot and joints, and its world matrix is built from joint position, angle and pivot."
related:
  - animation.paper-doll-layered-hero
  - animation.linear-blend-skinning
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

The character art is split into parts stored in an atlas. Each part records its rectangle in the atlas, a pivot point in part pixels, and named joints where other parts attach.

Pose channels describe angles and offsets, and animation sets provide values for those channels over time, such as idle, walk or attack.

The rig is solved by computing each part's world transform: translate to the joint position, rotate by the part's angle, then translate by the negative pivot. Angles are absolute in character space. Parts are drawn in a fixed order so near limbs appear in front of the torso and far limbs behind.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Split the art into parts with pivots and joints.
2. Define pose channels and animation sets.
3. Evaluate channels at the current time.
4. Compute each part transform from joint, angle and pivot.
5. Draw parts in the fixed order.

## Pitfalls and failure modes

Wrong pivots make limbs detach. Draw order mistakes put far limbs in front. Mixing relative and absolute angles twists joints.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Rotating an arm turns it around its shoulder joint. A walk cycle swings legs in opposite phases.

## Alternatives

Frame-by-frame sprite animation. Mesh skinning.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

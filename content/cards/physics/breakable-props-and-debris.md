---
id: physics.breakable-props-and-debris
title: "Breakable props that shatter into pieces cut from their own art"
summary: "Let crates, barrels and pots crack when hit and break into pieces cut from their own drawing: split the silhouette so shared edges are jagged alike on both sides, then move each piece as a small rigid body that falls, bounces and fades."
domain: physics
tags:
  - destruction
  - debris
  - fracture
  - props
  - physics
  - discovered-via-game-dna
status: draft
diagram:
  file: breakable-props-and-debris.svg
  alt: "Outline of Breakable props that shatter into pieces cut from their own art. Left: the 5 steps of the implementation sequence in order, from \"Draw cracks as a prop is damaged\" to \"Simulate, bounce, rest and fade the pieces\". Right: the implementation it describes: Game DNA physics-debris module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/physics-debris/module/physics-debris.js"
    lines: [145, 154]
    sha256: 8f3dd27d9d9417f3e3563ddb01c4caac9862f909e42afaa85f9eea729b6b7205
    licence: MIT
    note: "Making a broken edge jagged with two seeded points, ordered the same way for both pieces that share the edge."
implementations:
  - id: lucemia-game-dna-physics-debris
    variant: "Game DNA physics-debris module"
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
        path: "elements/physics-debris/module/physics-debris.js"
        lines: [145, 154]
        sha256: 8f3dd27d9d9417f3e3563ddb01c4caac9862f909e42afaa85f9eea729b6b7205
        licence: MIT
        note: "Making a broken edge jagged with two seeded points, ordered the same way for both pieces that share the edge."
related:
  - physics.mesh-fracture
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

Prop art or built-in props, hit events, walls and floors, and a seed.

## Reference mechanism

A prop has a silhouette and a material. When damaged, cracks are drawn on it. When it breaks, a fracture grid for its material divides the silhouette into cells. Wood splits into planks along the grain with splintered ends; other materials break into irregular shards.

Each edge between two fracture points gets two jittered points. The jitter is seeded from the edge endpoints in a fixed order, so both neighbouring pieces get the same jagged edge and fit together.

Each piece is cut from the prop's drawing, so it shows the right part of the art. Pieces become rigid bodies with position, velocity, angle and spin, thrown outward from the hit. They fall under gravity, bounce with restitution, slide with friction, rest and fade. Dust and a short shake can accompany the break.

## Data contract

Inputs: props, hits, solids, seed. Settings: amount, gravity, bounce, friction, rest and fade times, piece cap. State: damaged props, pieces. Output: drawn cracks and debris.

## Implementation sequence

1. Draw cracks as a prop is damaged.
2. On breaking, build the fracture grid for the material.
3. Make shared edges jagged consistently.
4. Cut pieces from the art and give them velocities.
5. Simulate, bounce, rest and fade the pieces.

## Pitfalls and failure modes

Edges jagged differently on each side leave gaps. Too many pieces cost time. Pieces falling through floors need collision.

## Performance notes

Piece count is capped.

## Test vectors

A crate breaks into planks that fit along their cracks. Pieces bounce on the floor and fade. The same seed gives the same fracture.

## Alternatives

Pre-broken piece sets. Particle bursts without rigid pieces.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

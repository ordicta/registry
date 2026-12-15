---
id: lighting.dynamic-2d-lights-soft-shadows
title: "Dynamic 2D lights with soft shadows from tile walls"
summary: "Build a light map each frame from point lights and spotlights, cut out shadows cast by solid tile edges, soften shadow edges by averaging samples around the light, and multiply the picture by ambient plus light, leaving the HUD untouched."
domain: lighting
tags:
  - 2d-lighting
  - shadows
  - lights
  - tilemap
  - post-process
  - discovered-via-game-dna
status: draft
diagram:
  file: dynamic-2d-lights-soft-shadows.svg
  alt: "Outline of Dynamic 2D lights with soft shadows from tile walls. Left: the 5 steps of the implementation sequence in order, from \"Collect wall edges and normals\" to \"Composite ambient plus light over the frame, skipping the HUD\". Right: the implementation it describes: Game DNA dynamic-lights module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/dynamic-lights/module/dynamic-lights.js"
    lines: [320, 337]
    sha256: 9a34ec6f8b269658d87f7b6f0a0ffe7580f7c5b2ce76036291044cdff5fdcd9a
    licence: MIT
    note: "Shadow shapes from the wall edges that face a light: each edge is extended away from the light into a polygon."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/dynamic-lights/module/dynamic-lights.js"
    lines: [424, 442]
    sha256: f720e7d09e843240cc14ce8a1347cf03b8d2148759a3ca9187ed4b69759e9000
    licence: MIT
    note: "Soft shadows: several samples of an area light, each a disc with its shadow polygons removed, averaged together."
implementations:
  - id: lucemia-game-dna-dynamic-lights
    variant: "Game DNA dynamic-lights module"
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
        path: "elements/dynamic-lights/module/dynamic-lights.js"
        lines: [320, 337]
        sha256: 9a34ec6f8b269658d87f7b6f0a0ffe7580f7c5b2ce76036291044cdff5fdcd9a
        licence: MIT
        note: "Shadow shapes from the wall edges that face a light: each edge is extended away from the light into a polygon."
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/dynamic-lights/module/dynamic-lights.js"
        lines: [424, 442]
        sha256: f720e7d09e843240cc14ce8a1347cf03b8d2148759a3ca9187ed4b69759e9000
        licence: MIT
        note: "Soft shadows: several samples of an area light, each a disc with its shadow polygons removed, averaged together."
related:
  - voxels.flood-fill-lighting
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

The drawn frame, light definitions, wall tiles or rectangles, HUD rectangles, camera and game clock.

## Reference mechanism

Wall edges are collected from the tile map, with an outward normal for each edge. For a light, edges that face the light and lie within its radius are kept. Each edge is pushed slightly into the wall, then extended away from the light to form a shadow polygon.

For soft shadows, the light is treated as a small area. Several sample points are placed around the light. For each sample, a disc is drawn and the shadow polygons from that sample are cut out. The samples are averaged, giving penumbrae that widen with distance.

The result is multiplied by a radial gradient in the light's colour with a smooth falloff that reaches zero at the radius. Spotlights keep only a cone. All lights are added into one light map. A post-process pass multiplies the picture by ambient plus the light map and adds a glow. HUD rectangles pass through unchanged. Lights can flicker, follow actors or flash briefly.

## Data contract

Inputs: frame, lights, occluders, HUD mask. Settings: ambient, tint, softness, glow, maximum lights. State: lights, flashes, wall edges. Output: lit frame.

## Implementation sequence

1. Collect wall edges and normals.
2. Choose visible lights, nearest the view centre first.
3. For each light, build shadow polygons and average area samples.
4. Apply falloff and colour, and add to the light map.
5. Composite ambient plus light over the frame, skipping the HUD.

## Pitfalls and failure modes

Lights behind walls must not leak; push edges into the wall. Too many lights cost time. Hard shadow edges look harsh without samples. Lighting the HUD makes it hard to read.

## Performance notes

Cost grows with lights, wall edges and shadow samples.

## Test vectors

A torch lights a circle and leaves a shadow behind a wall. Softness widens the shadow edge. A spotlight lights only its cone. HUD pixels are unchanged.

## Alternatives

Light maps baked per tile. Shadow volumes in 3D.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

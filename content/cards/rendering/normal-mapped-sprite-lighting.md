---
id: rendering.normal-mapped-sprite-lighting
title: "Normal-mapped lighting for 2D sprites"
summary: "Give flat sprites relief under lights: derive a normal map from each sprite's shape and shading, or use a painted one, then light it with a key light, lamps and rim light, without changing its average brightness."
domain: rendering
tags:
  - normal-maps
  - sprite-lighting
  - 2d
  - relief
  - rim-light
  - discovered-via-game-dna
status: draft
diagram:
  file: normal-mapped-sprite-lighting.svg
  alt: "Outline of Normal-mapped lighting for 2D sprites. Left: the 5 steps of the implementation sequence in order, from \"Derive or load normal maps\" to \"Draw the lit sprites\". Right: the implementation it describes: Game DNA normal-lighting module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/normal-lighting/module/normal-lighting.js"
    lines: [164, 166]
    sha256: ead08671a0d0a04d1cacf407b7a4c73bff56ef5842eaf27e45a1f7ad970c44d0
    licence: MIT
    note: "Deriving normals from a drawn sprite: alpha distance field plus luminance, then a Sobel gradient."
implementations:
  - id: lucemia-game-dna-normal-lighting
    variant: "Game DNA normal-lighting module"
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
        path: "elements/normal-lighting/module/normal-lighting.js"
        lines: [164, 166]
        sha256: ead08671a0d0a04d1cacf407b7a4c73bff56ef5842eaf27e45a1f7ad970c44d0
        licence: MIT
        note: "Deriving normals from a drawn sprite: alpha distance field plus luminance, then a Sobel gradient."
related:
  - lighting.dynamic-2d-lights-soft-shadows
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

Sprites with alpha, optional painted normal maps, and lights with direction and colour.

## Reference mechanism

If no normal map is supplied, one is derived. The distance from each opaque pixel to the outside of the shape is measured, turned into a rounded bevel height, and combined with the sprite's own light and dark shading as small bumps. The height is blurred to soften steps, and a Sobel gradient gives the normal.

The lighting model is multiplicative and energy neutral. The relief uses the sideways part of the normal dotted with the sideways light direction, so a face toward the viewer is unchanged and a round sprite keeps about its mean brightness. The colour is scaled up or down symmetrically and tinted by colours normalised to the same luminance, warm for the key and cool for shadows.

Lamps add fill, and rim light and glints brighten edges turned toward their light.

## Data contract

Inputs: sprite pixels, normal maps, lights. Settings: bevel width, detail, key direction, colours. State: derived normal maps. Output: lit sprites.

## Implementation sequence

1. Derive or load normal maps.
2. Compute height from distance and shading.
3. Convert height to normals.
4. Light with key, lamps and rim.
5. Draw the lit sprites.

## Pitfalls and failure modes

Normal maps with the wrong y direction invert lighting. Strong relief can wash out pixel art. Deriving normals every frame is wasteful.

## Performance notes

Normal derivation is cached per sprite.

## Test vectors

A round sprite lit from the left is brighter on the left. Its average brightness stays close to the original. A lamp adds a rim.

## Alternatives

Hand-painted shading. Flat lighting.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

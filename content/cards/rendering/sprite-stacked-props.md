---
id: rendering.sprite-stacked-props
title: "Sprite stacking: 3D props from flat pixel slices"
summary: "Build crates, barrels, trees and other props as stacks of flat pixel slices, one per height level, rotate each slice for the viewing angle, draw them shifted upward one after another, and cache the result as one image per angle."
domain: rendering
tags:
  - sprite-stacking
  - pseudo-3d
  - pixel-art
  - props
  - billboard
  - discovered-via-game-dna
status: draft
diagram:
  file: sprite-stacked-props.svg
  alt: "Outline of Sprite stacking: 3D props from flat pixel slices. Left: the 5 steps of the implementation sequence in order, from \"Build or load slice models\" to \"Sort stacked props together with flat sprites by depth\". Right: the implementation it describes: Game DNA sprite stacking module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/sprite-stacking/module/sprite-stacking.js"
    lines: [690, 708]
    sha256: 97fa960fffeded976262ebcbea4a23dd1d545f2c9e2c22cc992ec9e78674e7bc
    licence: MIT
    note: "Looking up or baking the stacked image for a model, angle, resolution and scale, including its shadow, and caching it."
implementations:
  - id: lucemia-game-dna-sprite-stacking
    variant: "Game DNA sprite stacking module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module with built-in seeded models for crates, barrels, trees, rocks, houses and carts, camera yaw and pitch, baked images cached per angle bucket, shadows, and a draw order that mixes stacked props with the game's flat sprites."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/sprite-stacking/module/sprite-stacking.js"
        lines: [749, 756]
        sha256: 1c3646f7093cc948cf414b1508cfb4b96d65de010ae5532258574c2ebe469e58
        licence: MIT
        note: "Drawing a baked stack at its projected position, snapped to the pixel grid."
related:
  - rendering.octahedral-impostors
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

A model made of horizontal slices, each a small pixel image or a shape filled per level, plus a viewing angle, a pitch that squashes the ground, and a lift in pixels per slice. The scene is drawn from above at an angle, as in top-down or isometric games.

## Reference mechanism

Each model is a list of slices from bottom to top. To bake a view, the slices are rotated for the viewing angle and projected with the ground squashed by the pitch. Starting from the bottom, each slice is drawn shifted upward by its level times the lift. Later slices cover earlier ones, so the visible result looks like a solid object with sides and a top. Side faces can be shaded darker than tops, and an outline can be added around the silhouette.

The baked image is stored in a cache keyed by model, angle, scale, lift, pitch, outline and lighting. Angles can be snapped to a fixed number of steps so turning the camera reuses bakes. A ground shadow is baked with the image.

When drawing, the cached image is placed at the prop's projected position and snapped to the pixel grid. Props and flat sprites are sorted by depth so nearer objects cover farther ones.

## Data contract

Inputs: models or model names with seeds, positions, angles, scales, camera. Settings: voxel size, lift, pitch, angle steps, outline, light, shadow length, cache size. State: model cache and baked image cache. Output: drawn props and their screen bounds.

## Implementation sequence

1. Build or load slice models.
2. Snap the viewing angle to an angle step if steps are used.
3. Look up the baked image for the model and angle, or bake it by drawing rotated slices from bottom to top with upward offsets.
4. Draw shadows, then draw the baked image at the projected, pixel-snapped position.
5. Sort stacked props together with flat sprites by depth.

## Pitfalls and failure modes

Too few slices leave gaps on the sides when the lift is large. Smoothing when scaling blurs pixel art. Baking every frame wastes time; cache by angle. Sorting by the bottom of the image rather than the ground position makes overlaps wrong.

## Performance notes

Baking costs slices times slice area per angle. Drawing is one image per prop. The cache is cleared when it grows past its limit.

## Test vectors

A crate baked from square slices shows a top and two shaded sides. Rotating the camera changes the visible sides. Drawing the same prop twice uses the cached image.

## Alternatives

Pre-rendered 3D sprites from several angles give similar results with an art pipeline. Octahedral impostors store views of full 3D meshes.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

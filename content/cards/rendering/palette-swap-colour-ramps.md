---
id: rendering.palette-swap-colour-ramps
title: "Palette swaps from detected colour ramps"
summary: "Find the colour ramps in a sprite, such as clothing, trim and skin, group colours by hue, keep outlines and skin unchanged, and recolour chosen ramps to make team colours or variants without new art."
domain: rendering
tags:
  - palette-swap
  - recolour
  - sprites
  - ramps
  - variants
  - discovered-via-game-dna
status: draft
diagram:
  file: palette-swap-colour-ramps.svg
  alt: "Outline of Palette swaps from detected colour ramps. Left: the 5 steps of the implementation sequence in order, from \"Count opaque colours and quantise if there are too many\" to \"Replace ramp colours with target ramp colours and cache the result\". Right: the implementation it describes: Game DNA palette swap module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/palette-swap/module/palette-swap.js"
    lines: [168, 200]
    sha256: 44a3a18d986e6eed84ad6b859d62a7f9702abc4ace7e24e10b6859508628a7dd
    licence: MIT
    note: "Grouping the coloured pixels into ramps by hue and saturation with union-find, protecting skin, and ranking ramps by pixel count with dark browns weighted down."
implementations:
  - id: lucemia-game-dna-palette-swap
    variant: "Game DNA palette swap module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that analyses a sprite once, names ramps primary, secondary, accents and skin, lets designers set ramps by hand, builds recoloured copies for teams or levels, caches them, and supports flashing or pulsing effects."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/palette-swap/module/palette-swap.js"
        lines: [140, 156]
        sha256: 8cea47c104deeec341aa8caf500fe373cc4d372afb842b9cd3b5de6cb30510d7
        licence: MIT
        note: "Counting sprite colours, and quantising smooth art into coarser colour buckets before grouping."
related:
  - voxels.palette-compression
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

A sprite image with a small number of colours, as in pixel art, or smooth art that can be quantised. Optional lists of colours that define ramps by hand. Target colours or team palettes for the swap.

## Reference mechanism

The pixels are counted by colour, ignoring transparent pixels. Smooth or antialiased art is first reduced to coarser buckets. Each colour is converted to hue, saturation and lightness. Very dark colours are marked as outline, and grey or pale colours as neutral, so they are not recoloured.

The remaining colours are grouped by similarity: two colours join the same ramp if their hue difference and saturation difference are small compared with tolerances. Union-find merges chains of similar colours. Skin-like colours, warm and light, are kept as their own ramp when skin protection is on and skin is not the largest area.

Ramps are sorted by pixel count, with dark browns such as leather, wood and hair weighted down so clothing becomes the main ramp. They are named primary, secondary and accents, and colours within a ramp are ordered from dark to light. To recolour, each colour in a ramp is replaced by the matching step of a target ramp, keeping its position from dark to light. Results are cached per sprite and swap.

## Data contract

Inputs: sprite image, optional explicit ramps, target palettes. Settings: hue tolerance, outline keeping, skin protection. State: colour roles, ramps and cached recoloured images. Output: recoloured sprites and the detected ramps.

## Implementation sequence

1. Count opaque colours and quantise if there are too many.
2. Mark outline and neutral colours, and detect skin-like colours.
3. Group the remaining colours into ramps by hue and saturation.
4. Rank and name ramps, and order colours in each ramp by brightness.
5. Replace ramp colours with target ramp colours and cache the result.

## Pitfalls and failure modes

Recolouring outlines or skin makes characters look wrong. Treating every shade as separate loses ramps; grouping by hue keeps them together. Smooth art has many near colours and needs quantising. Swapping without keeping the dark-to-light order flattens shading.

## Performance notes

Analysis is done once per sprite and is quadratic in the number of distinct colours, which is small for pixel art. Recoloured copies are cached.

## Test vectors

A sprite with a red tunic, blue trim and skin tone yields a primary red ramp, a secondary blue ramp and a skin ramp. A team swap turns the tunic blue while skin and outline stay. Two swaps of the same sprite reuse cached images.

## Alternatives

Palette index textures in shaders swap colours on the GPU. Hand-drawn variants give full control but cost art time.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

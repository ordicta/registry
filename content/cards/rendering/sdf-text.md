---
id: rendering.sdf-text
title: Signed distance field text
summary: Store each glyph as a small image of distances to its outline instead of coverage, so a single cheap threshold in the shader draws sharp text at any size, with outlines, glows and shadows almost for free.
domain: rendering
tags:
  - sdf
  - text-rendering
  - distance-transform
  - glyph-atlas
  - ui
status: draft
diagram:
  file: sdf-text.svg
  alt: "Three panels for a letter A on a 14 by 14 grid. Left, the letter as filled and empty cells. Middle, the same letter as a distance field, brightest deep inside, mid tone on the outline, dark outside. Right, the field's outline traced at the edge value as a smooth curve, with a second curve further out as an outline effect. Below, one row of the transform: each seed cell is a parabola and the bold lower envelope of the parabolas is the squared distance; a side panel lists tiny-sdf's steps."
demo:
  id: sdftext
  animated: true
references:
  - kind: code
    repo: mapbox/tiny-sdf
    commit: 81da9d8c66bbaa55018296d00cc1f11755a0e004
    path: index.js
    lines:
      - 95
      - 112
    sha256: a467a7984fb0fbed0095272ccc7f84ef75c498f9599b89014fbbd5a170493471
    licence: BSD-2-Clause
    note: Seeding. Two grids of squared distances, one for outside the glyph and one for inside. Fully covered pixels are inside; partly covered (anti-aliased) pixels get a small starting distance from how far their coverage is from one half.
  - kind: code
    repo: mapbox/tiny-sdf
    commit: 81da9d8c66bbaa55018296d00cc1f11755a0e004
    path: index.js
    lines:
      - 3
      - 9
    sha256: 1f1ce5a1d124a702490c3e7cd6d7d8fe226c714f2427071a07347f114055d761
    licence: BSD-2-Clause
    note: The coverage-to-distance table. Each 8-bit alpha value is gamma-corrected and turned into a signed squared offset from the edge; full coverage maps to minus infinity (deep inside).
  - kind: code
    repo: mapbox/tiny-sdf
    commit: 81da9d8c66bbaa55018296d00cc1f11755a0e004
    path: index.js
    lines:
      - 114
      - 119
    sha256: 1bafbae22d9a61031db772c9a4c1fa7da46e9ab1512e103326dacbd6e0282f53
    licence: BSD-2-Clause
    note: Run the distance transform on both grids. The outer one skips empty padding columns; the inner one is padded by one pixel so glyph pixels on the box edge can see outside seeds.
  - kind: code
    repo: mapbox/tiny-sdf
    commit: 81da9d8c66bbaa55018296d00cc1f11755a0e004
    path: index.js
    lines:
      - 121
      - 129
    sha256: ae3d45ed0f18cebbe3b245f3643645c2fc878aa2197946966997b62a387d104b
    licence: BSD-2-Clause
    note: Signed distance is the square root of the outer grid minus the square root of the inner one, then mapped to a byte so the edge sits at 255 times (1 - cutoff), with radius pixels of range.
  - kind: code
    repo: mapbox/tiny-sdf
    commit: 81da9d8c66bbaa55018296d00cc1f11755a0e004
    path: index.js
    lines:
      - 135
      - 139
    sha256: 77880c2ede3ad52b8de2be4cb30c3e511d831a0bb91b22038acfeb2a0f4c6d8d
    licence: BSD-2-Clause
    note: The 2D Euclidean squared distance transform after Felzenszwalb and Huttenlocher, done as a 1D transform down every column and then along every row.
  - kind: code
    repo: mapbox/tiny-sdf
    commit: 81da9d8c66bbaa55018296d00cc1f11755a0e004
    path: index.js
    lines:
      - 141
      - 169
    sha256: 0c687eebd93c4337d8fec4d7a809e5ecfcf424f6fbb2a20b43a82f515dc48d20
    licence: BSD-2-Clause
    note: The 1D pass. Build the lower envelope of one parabola per cell (v holds which cells are in it, z where each one takes over), then read the envelope's height back at every cell.
  - kind: doc
    title: Green, Improved Alpha-Tested Magnification for Vector Textures and Special Effects (Valve, SIGGRAPH 2007 course notes)
    url: https://steamcdn-a.akamaihd.net/apps/valve/2007/SIGGRAPH2007_AlphaTestedMagnification.pdf
  - kind: doc
    title: Felzenszwalb and Huttenlocher, Distance Transforms of Sampled Functions (Theory of Computing 8, 2012)
    url: https://theoryofcomputing.org/articles/v008a019/
  - kind: doc
    title: Felzenszwalb and Huttenlocher, Distance Transforms of Sampled Functions (author PDF)
    url: https://cs.brown.edu/people/pfelzens/papers/dt-final.pdf
related:
  - rendering.sdf-sphere-tracing
  - voxels.distance-field-skipping
  - rendering.octahedral-impostors
  - geometry.delaunay-triangulation
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A shape to draw sharply at many sizes: font glyphs, icons, decals or foliage cut-outs. A rasterised version of it (binary or anti-aliased coverage), a padding size, a spread (how many pixels of distance to store each side of the edge) and an 8-bit channel to store it in. The GPU's normal bilinear texture filtering does the reconstruction.

## Reference mechanism

Green's Valve paper stores, in each texel of a low-resolution texture, the signed distance to the nearest edge of a high-resolution source image instead of how much of the texel is covered. Distance changes smoothly, so bilinear filtering of distances gives a good estimate of where the edge is between texels, whereas filtering coverage gives wobbly curves. The distance is mapped to 0 to 1 with 0.5 on the edge, so even plain alpha testing at 0.5 draws sharp edges; in the paper a 4096 by 4096 source becomes a 64 by 64 field. With a shader, a smoothstep between two thresholds softens the edge, and extra thresholds give outlines, glows and offset drop shadows. Green builds the field by brute-force search of a small neighbourhood, since only a few texels of distance fit in 8 bits.

Felzenszwalb and Huttenlocher give an exact, linear-time Euclidean distance transform. In one dimension, each cell q contributes a parabola (p - q)^2 + f(q), and the transform at p is the height of the lower envelope of those parabolas. The envelope is built left to right in one pass, keeping the cells that are part of it (v) and the boundaries where each takes over (z); a second pass reads it back. In 2D, running the 1D transform down every column and then along every row gives the exact squared Euclidean distance. Mapbox's tiny-sdf uses this to make glyph fields in the browser: it draws a character on a canvas, seeds an outside grid and an inside grid (with anti-aliased pixels given a small start distance from their coverage), runs the transform on both, subtracts the square roots to get the signed distance, and writes a byte where the edge sits at 255 times (1 - cutoff). Its defaults are a 24 px font, 3 px padding, an 8 px radius and a cutoff of 0.25.

## Data contract

In: glyph coverage (W by H, 8 bits), padding, radius, cutoff. Out: a W by H byte image of signed distance, plus glyph metrics (advance, bearing, size) for layout. Shader input: the atlas texture, the edge value, and a smoothing width (often from screen-space derivatives so edges stay one pixel soft at any scale).

## Implementation sequence

1. Rasterise each glyph with padding equal to the spread.
2. Seed squared distances: 0 for inside cells and infinity for outside in one grid; the reverse in the other.
3. Run the 1D lower-envelope transform down each column, then along each row, for both grids.
4. Signed distance = sqrt(outside grid) - sqrt(inside grid); map to a byte with the edge at a fixed value.
5. Pack glyphs into an atlas and record metrics.
6. In the shader, sample with bilinear filtering and turn distance into alpha with smoothstep around the edge value; add outline or glow thresholds as needed.

## Pitfalls and failure modes

A single distance channel rounds off sharp corners as the field's resolution drops; the Valve paper shows this on the letter G and keeps corners sharp by storing two edges in two channels and combining them with a logical AND in the shader. Too small a spread clips outlines and glows at the stored range; too large wastes the 8 bits on far distances and loses edge precision. Padding must be at least the spread or neighbouring atlas glyphs bleed into each other. Sampling with nearest filtering throws away the whole benefit. Fonts drawn with the canvas's own anti-aliasing need the partial-coverage seeding, or edges land on whole-pixel positions and lose their sub-pixel placement.

## Performance notes

The transform is linear in the number of pixels for any spread, which is why it beats searching a neighbourhood when the spread is large. Rendering costs one texture sample and a smoothstep per pixel, the same as a normal textured quad, so many sizes of text share one small atlas. No timings were taken for this card.

## Test vectors

Run on 14 Dec 2026 with tiny-sdf's 1D transform copied unchanged. 1D squared distances, seeds (0) at cells 1 and 6 of 8, all others infinity: 1, 0, 1, 4, 4, 1, 0, 1. Seed 0 at cell 1 and a starting cost of 4 at cell 4 (7 cells): 1, 0, 1, 4, 4, 5, 8, so a cell keeps its own cost only when no seed is cheaper. 2D, one seed in the centre of a 5 by 5 grid, columns then rows: rows read 8 5 4 5 8 / 5 2 1 2 5 / 4 1 0 1 4 / 5 2 1 2 5 / 8 5 4 5 8, the exact squared distances. Byte mapping with radius 8 and cutoff 0.25: distance -2 (inside) gives 255, 0 gives 191, 2 gives 128, 6 and beyond give 0.

## Alternatives

Multi-channel distance fields, which keep sharp corners by storing more than one edge per texel. Drawing glyph outlines directly from their curves on the GPU, as in Loop and Blinn's work cited by the Valve paper, which is exact at any size but costs more per pixel. Plain bitmap atlases at several sizes, which are simplest and sharpest at their native size. Jump flooding to build distance fields on the GPU, which is approximate but fast for dynamic shapes.

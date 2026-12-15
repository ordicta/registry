---
id: procedural.worley-noise
title: Worley (cellular) noise
summary: Scatter one random point in each grid square and colour every spot by its distance to the nearest few points, which gives cell, crack, stone and scale patterns.
domain: procedural
tags:
  - worley-noise
  - cellular-noise
  - voronoi
  - procedural-texture
  - shaders
status: draft
diagram:
  file: worley-noise.svg
  alt: A three by three block of grid squares, each with one randomly placed feature point. A sample position sits in the centre square, with lines to all nine points; the shortest is labelled F1 and the second shortest F2. Beside it, three notes describe the patterns from F1 (soft round cells), F2 minus F1 (thin lines along cell borders) and the nearest point's id (flat regions).
demo:
  id: worley
  animated: true
references:
  - kind: code
    repo: stegu/webgl-noise
    commit: 22434e04d7753f7e949e8d724ab3da2864c17a0f
    path: src/cellular2D.glsl
    lines:
      - 30
      - 69
    sha256: aa8c455276eee83f89722f4c127fe260e02ad14a524201dfbeab9d4de8f0a7ec
    licence: MIT
    note: 2D cellular noise in GLSL. A permutation polynomial hashes each of the nine surrounding cells to a jittered feature point, squared distances are computed three at a time, sorted down to the smallest two, and the square roots are returned as F1 and F2.
  - kind: doc
    title: Patricio Gonzalez Vivo and Jen Lowe, The Book of Shaders, chapter 12 Cellular Noise
    url: https://thebookofshaders.com/12/
related:
  - procedural.noise-simplex
  - procedural.fractal-noise
  - procedural.poisson-disk-sampling
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The input coordinates and seed, so existing patterns stay where they are."
  - "Other noise in the material or terrain. Worley is one more input to combine."
---

## Inputs and assumptions

A 2D (or 3D) position, a scale, and a hash function that turns integer cell coordinates into repeatable random numbers. Works on the CPU for generation or in a shader per pixel.

## Reference mechanism

The Book of Shaders credits Steven Worley's 1996 paper, A Cellular Texture Basis Function, and explains the key idea: divide space into tiles, give each tile one random feature point, and for each sample check only the points in its own tile and the eight around it, because the nearest point cannot be further away than that. The distance to the nearest point is called F1 and to the second nearest F2. F1 alone gives soft round cells; F2 minus F1 is near zero along cell borders, which gives cracks, veins and cobblestone outlines; the identity of the nearest point gives flat Voronoi regions. The cited GLSL by Stefan Gustavson does this without any lookup table: a permutation polynomial (34x^2 + 10x) mod 289 hashes each of the nine cells, the hash sets a jittered point offset, nine squared distances are computed in three groups of three, and a short sequence of min and max operations keeps the smallest two before taking square roots. A jitter constant below 1 gives a more regular pattern.

## Data contract

In: position, scale, optional jitter (0..1), optional seed. Out: F1 and F2 (and optionally the nearest cell's id for flat colour). Distances are in cell units.

## Implementation sequence

1. Scale the position and split it into integer cell and fractional offset.
2. For each of the 3 x 3 neighbouring cells, hash the cell to a feature point inside it.
3. Compute the distance from the sample to each point.
4. Keep the smallest two (F1, F2) and the id of the nearest.
5. Shape the result: F1 for blobs, F2 - F1 for borders, id for flat regions, and layer octaves like fractal noise.

## Pitfalls and failure modes

Checking only the own cell gives visible seams; you need the full 3 x 3 (or 3 x 3 x 3 in 3D) neighbourhood. The reference's own comment calls the 3 x 3 window the standard search for good F1 and F2 values; shrinking it to save time trades away accuracy. Poor hashes show repeating rows. Low float precision at large coordinates breaks the pattern, so wrap cell coordinates (the reference uses mod 289). Euclidean distance gives round cells; Manhattan or Chebyshev distances give diamond or square shapes, which may or may not be what you want.

## Performance notes

Nine hashes and nine distances per sample in 2D, twenty-seven in 3D, with no texture lookups. Cheaper than several octaves of gradient noise per sample but more than one. No measured numbers were taken for this card.

## Test vectors

At a feature point F1 is 0. On the border between two cells F1 equals F2, so F2 - F1 is 0. With jitter 0 every point sits at a fixed spot in its cell and the pattern is a regular grid. The same input always gives the same output (no hidden state).

## Alternatives

Jump flooding on the GPU for distance fields from arbitrary seeds. Exact Voronoi diagrams (Fortune's algorithm) when you need the cell polygons. Poisson disk sampling plus nearest-neighbour lookup for evenly spaced cells. Gradient (simplex) noise for smooth, cell-free variation.

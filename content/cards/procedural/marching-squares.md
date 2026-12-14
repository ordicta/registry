---
id: procedural.marching-squares
title: Marching squares contours
summary: Turn a 2D grid of numbers, such as heights or densities, into contour lines at a level. Each square of four samples is one of 16 cases; crossings slide along edges by interpolation and join into closed rings and holes.
domain: procedural
tags:
  - contouring
  - isolines
  - marching-squares
  - heightmaps
  - metaballs
status: draft
diagram:
  file: marching-squares.svg
  alt: "Left, a table of the 16 cases of a square with four corners, each corner filled when its value is at or above the level, and the short line segment that each case draws across the square; cases 5 and 10, where opposite corners match, draw two segments. Middle, a 5 by 4 grid of numbers with the level 0.5 traced as a closed blue ring, crossings placed part way along each edge in proportion to the values. Right, a side panel lists the steps: classify the four corners, look up the case, interpolate the crossings, stitch pieces into rings, then sort rings into outlines and holes by their winding."
demo:
  id: msquares
  animated: true
references:
  - kind: code
    repo: d3/d3-contour
    commit: 6e2fa9cd2eaa064ac44a671961d4a375373e5469
    path: src/contours.js
    lines:
      - 9
      - 26
    sha256: cdc8d0704e24eb75ed25e1cb44d458688d1eea1987d856d9b580d2ad5d41d57d
    licence: ISC
    note: The 16-case table. Each entry lists zero, one or two line segments as pairs of edge midpoints in the square; the two saddle cases (5 and 10) list two segments.
  - kind: code
    repo: d3/d3-contour
    commit: 6e2fa9cd2eaa064ac44a671961d4a375373e5469
    path: src/contours.js
    lines:
      - 81
      - 120
    sha256: 5c903d65fbd33754c20252a404533f985ca89d8804da876c0df535cce3c6281d
    licence: ISC
    note: isorings. Walk the grid one row at a time with a one-square border all round, build each square's 4-bit case from which corners are at or above the level, and pass its segments to stitch.
  - kind: code
    repo: d3/d3-contour
    commit: 6e2fa9cd2eaa064ac44a671961d4a375373e5469
    path: src/contours.js
    lines:
      - 122
      - 161
    sha256: b4e81af896a0052de5da3b47871b3ec5d69b2fc9c2c0a613ecd9cf9f01ff497d
    licence: ISC
    note: stitch. Keep open fragments in two lookups, by start point and by end point; each new segment extends, joins or closes a fragment, and a fragment whose ends meet is reported as a ring.
  - kind: code
    repo: d3/d3-contour
    commit: 6e2fa9cd2eaa064ac44a671961d4a375373e5469
    path: src/contours.js
    lines:
      - 168
      - 182
    sha256: f8390b2df8b049babf150951c072e20a268bbbc124d1507d38a6c4f7ca9a2da3
    licence: ISC
    note: smoothLinear. Move each crossing point along its edge from the midpoint to where the straight line between the two neighbouring values reaches the level.
  - kind: code
    repo: d3/d3-contour
    commit: 6e2fa9cd2eaa064ac44a671961d4a375373e5469
    path: src/contours.js
    lines:
      - 220
      - 225
    sha256: 0dac5ffd6dab01c63597afff4e93a46fccaecd0e4309adf76993077146f0d3c8
    licence: ISC
    note: smooth1. The interpolation itself, (level - v0) / (v1 - v0), with care for infinite values.
  - kind: code
    repo: d3/d3-contour
    commit: 6e2fa9cd2eaa064ac44a671961d4a375373e5469
    path: src/contours.js
    lines:
      - 52
      - 79
    sha256: c2298b90866fc1d803b3bfe780c0c95959e44f057f2865c1f112dce62f2f4d5f
    licence: ISC
    note: contour. Smooth each ring, sort rings by the sign of their area into outlines and holes, and put each hole into the outline that contains it.
  - kind: doc
    title: d3-contour README
    url: https://github.com/d3/d3-contour
  - kind: doc
    title: Wong, Metaballs and Marching Squares
    url: https://jamie-wong.com/2014/08/19/metaballs-and-marching-squares/
related:
  - voxels.marching-cubes
  - procedural.fractal-noise
  - procedural.cellular-automata-caves
  - rendering.sdf-text
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A rectangular grid of numbers (a heightmap, a density or signed distance field, metaball strengths), stored row by row, and one level to trace. In d3-contour each value is treated as the centre of a 1 by 1 pixel, so a grid of width dx spans 0 to dx. Missing or non-numeric values count as below every level.

## Reference mechanism

The d3-contour README says the module computes contour polygons by applying marching squares to a rectangular array of numbers. Wong's article explains the method with metaballs: sample the field on a grid, mark each corner as inside or outside, read the four corners of a cell as a 4-bit number that picks one of 16 configurations, and draw that configuration's line. It notes that configurations 5 and 10 are ambiguous, because the centre of the cell could be inside or outside, and that linear interpolation between the corner values places the line far better than the midpoint, without more samples. The same idea in 3D is marching cubes.

d3's table lists, for each case, segments as pairs of points on the square's edges. `isorings` walks the grid with a one-cell border round the outside, so lines that would run off the edge are closed and every result is a ring. It computes the case for each square from which of its four values are at or above the level, offsets the case's segments by the square's position and calls `stitch`. Both saddle cases always draw two separate segments, so d3 treats the saddle centre as below the level and diagonal bumps stay separate. `stitch` keeps unfinished fragments in two arrays keyed by an integer from the point's coordinates, one by start and one by end. A new segment either starts a fragment, extends one at either end, joins two fragments into one, or closes a fragment into a ring, which is passed to the callback. Because neighbouring squares produce the same edge point, the pieces join exactly. `smoothLinear` then moves every point from the edge midpoint to where linear interpolation between the two values either side of that edge reaches the level. `contour` decides outlines and holes by the sign of each ring's area and puts each hole into the outline that contains it, giving a GeoJSON MultiPolygon.

## Data contract

In: values (length dx times dy), the grid size, one level or a list of levels. Out per level: a MultiPolygon, a list of polygons each made of an outer ring and any holes, in grid coordinates (0 to dx, 0 to dy); points sit on cell edges between value centres.

## Implementation sequence

1. Pick the level or levels (d3 can choose evenly spaced ones from the data).
2. For each square, including a border square on every side, build the 4-bit case from the corner tests.
3. Look up the case's segments; offset them to the square.
4. Stitch segments into fragments and close fragments into rings.
5. Move each ring point along its edge by linear interpolation.
6. Sort rings by area sign into outlines and holes; attach holes to outlines.
7. Draw, fill or turn the rings into meshes (for example, extrude terrain bands or collision outlines).

## Pitfalls and failure modes

The saddle cases are a guess: the same values could join or separate the two high corners, and d3 always separates them, so a thin diagonal ridge breaks into pieces (Wong's article makes the opposite assumption, that the centre is inside). Settling it properly needs more information, such as a sample at the cell centre. Features smaller than one cell vanish or flicker as they move, because nothing below the grid spacing is seen. With no interpolation, outlines are made of 45 and 90 degree steps. Values exactly equal to the level count as above, which can create zero-width slivers on flat plateaus at that height. The border trick closes rings at the grid edge, so a shape cut by the edge gets a straight side there rather than an open line. Each level is traced on its own, so many levels cost many passes.

## Performance notes

One pass over every square per level, each doing four comparisons and a table lookup, then a stitch step that is constant time per segment with the start and end lookups. Memory holds the fragments in progress and the two lookups by start and end point, which d3 keeps as sparse arrays keyed by a point index. No timings were taken for this card.

## Test vectors

From a JavaScript port of the cited functions, run on 14 Dec 2026. A 3 by 3 grid of zeros with 1 in the middle, level 0.5: one ring, (2, 1.5), (1.5, 1), (1, 1.5), (1.5, 2), a diamond whose corners lie halfway between the middle centre (1.5, 1.5) and its neighbours. The same grid with 0.8 in the middle and level 0.2: interpolation pushes the corners out to (2.25, 1.5), (1.5, 0.75), (0.75, 1.5), (1.5, 2.25). The 2 by 2 saddle 1, 0 / 0, 1 at level 0.5: two separate diamonds, both outlines. A 3 by 3 grid of ones with 0 in the middle: an outer ring round the whole grid (positive area) and a hole ring round the middle (negative area). A 2 by 2 grid of ones: one ring round the edge of the grid.

## Alternatives

Marching triangles, which splits each square into two triangles so no case is ambiguous, at the cost of outlines that depend on which diagonal is used. Dual contouring in 2D (see the dual contouring card for 3D), which keeps sharp corners if gradients are known. Drawing the level directly in a shader by thresholding an interpolated texture, which gives smooth edges on screen but no outline geometry. Marching cubes for 3D volumes (see the marching cubes card).

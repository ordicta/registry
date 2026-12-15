---
id: terrain.coastal-shelf-distance-sweep
title: Invent a sea floor from shore distance with two chamfer sweeps
summary: When elevation data stores open water as flat zero, measure each water cell's distance to land with two cheap grid sweeps and turn it into a shallow-to-deep ramp, so coasts have a visible shelf instead of a cliff into a plane.
domain: terrain
tags:
  - terrain
  - heightmap
  - water
  - coast
  - distance-field
  - chamfer
status: draft
diagram:
  file: coastal-shelf-distance-sweep.svg
  alt: "Left, two small grids of cells. In the first, a forward sweep arrow runs from top-left to bottom-right and each water cell takes the smallest of its already-visited neighbours plus one cell, or plus 1.41 cells on the diagonal. In the second, a backward sweep arrow runs the other way. Below them, a side view: land on the left, then a sea floor that falls away from the shore as a straight ramp and levels off at minus 46 metres, labelled with the depth formula. Right, the tailfin steps."
references:
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/dem-stitcher.ts
    lines:
      - 196
      - 217
    sha256: 27c1b287ba3aa31978c28f02cd02237208d19ac2c7879d123a1f09a56270f959
    licence: MIT
    note: hasWater, plus the comment explaining that the elevation encoding stores some water as zero, and smoothUnderwaterCoastalShelf running the two passes.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/dem-stitcher.ts
    lines:
      - 219
      - 246
    sha256: a17d0964ec2167d926106ed46256ce039e88341e12c5972a627a352cc1e2051a
    licence: MIT
    note: "sweepShelfForward: land cells are distance 0; each water cell takes the smallest neighbour distance plus one cell, or plus a diagonal, capped at 1200 m."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/dem-stitcher.ts
    lines:
      - 248
      - 274
    sha256: 636f7c06d8472dffc3ab8e91578ee2a155d3ae175aee6983b84be03a1a810679
    licence: MIT
    note: "sweepShelfBackward: the reverse pass, then the depth ramp (distance minus half a cell, times 0.046, at least 0.25 m) written into the height array with a floor."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/cascade-state.ts
    lines:
      - 237
      - 258
    sha256: a0bf84f03476fd700d4cf1662650454c3e68d1ef638a34a0149bd6a062d1e1ae
    licence: MIT
    note: The staged task runs the sweeps as separate phases over row slices, only when the window contains water.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/world-constants.ts
    lines:
      - 90
      - 90
    sha256: 9f5e283f19d84909908e04d56a921da2b6cad5a69b6fb64c1f9e5ca1cee79707
    licence: MIT
    note: "OPEN_OCEAN_BED_Y: the open-ocean floor, -46 m."
related:
  - terrain.nested-window-cascades
  - terrain.map-tile-streaming
  - terrain.world-map-generation
  - engine.frame-budgeted-work
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: tailfin-research-2026-12-14
updated: 2026-12-14
leave_alone:
  - "Heights above sea level. The sweep only invents the sea floor below the shore."
  - "The coastline itself, which comes from the existing height data."
---

## Inputs and assumptions

A square grid of heights in metres in which land is above zero and water is zero or slightly negative, the ground size of the grid, and a depth law. Tailfin works on windows of 28 to 220 km at 1024 to 1536 samples, with elevation tiles in the Terrarium encoding, in which much open water is stored as exactly zero.

## Reference mechanism

If the data says every ocean is zero metres deep, water renders as a flat plane that meets the land with a hard edge, and anything that depends on depth (colour, waves, foam, light absorption) has nothing to work with. The fix needs only the shore distance. It is computed with a chamfer transform: land cells get distance 0; a first pass goes through the grid from the top-left, and every water cell takes the smallest of its already-visited neighbours' distance plus the cell size (up, left) or plus the cell size times 1.414 (the two upper diagonals); a second pass runs from the bottom-right with the lower neighbours. Two passes are enough to give a good metric approximation, and the cost is linear in the cell count. The distance is capped at 1200 m, which also bounds the ramp. Depth is then a straight line: depth = max(0.25, (distance - cell / 2) * 0.046), a slope of about 1 in 22, and the stored height becomes max(min(old, -46), -depth). Water that was stored as zero therefore ends at -46 m far from shore; any deeper source value is replaced by the ramp, which is at most about 55 m. The comment in the code gives the intent: estimate the missing shelf from metric shore distance without bleeding a cliff's height into the sea, which is why the distance is measured from land and the height of land is never smoothed. Lakes inside land get the same treatment for free.

## Data contract

shelf(heights: Float32Array, size, spanMetres): in place. cell = spanMetres / (size - 1). Pass 1 (rows ascending, columns ascending): d[i] = 0 if height > 0, otherwise min(1200, d[left] + cell, d[up] + cell, d[up-left] + cell * sqrt2, d[up-right] + cell * sqrt2), with 1200 at borders. Pass 2 (descending): d[i] = min(d[i], d[right] + cell, d[down] + cell, d[down-left] + cell * sqrt2, d[down-right] + cell * sqrt2). Then for water: height[i] = max(min(height[i], -46), -max(0.25, (d[i] - cell/2) * 0.046)).

## Implementation sequence

1. Decide which values mean water in your data (here: height at or below zero).
2. Allocate a scratch grid for distances; skip all work if there is no water.
3. Pass 1 forwards with the four already-visited neighbours; pass 2 backwards with the other four.
4. Cap the distance so that the ramp and the cost stop at a chosen offshore limit.
5. Convert distance to depth with a slope, a minimum depth and a floor.
6. Write depths only into water cells and leave land heights untouched.
7. Do the passes in row slices inside your frame-budgeted rebuild.
8. Feed the result to whatever shades water by depth.

## Pitfalls and failure modes

Distances in cells instead of metres make the ramp change with the window size; use the cell size. A single pass leaves streaks, because distance only travels in one direction. Forgetting that the cap applies per window means a shelf can end at a window seam if neighbouring windows differ in size. Applying the ramp to real bathymetry throws away good data, so it should be switched off wherever the source has true depth. A fixed slope looks wrong for steep coasts and fjords. Because the shape comes only from the shore distance, islands, bays and straits all get the same law; it is a stand-in for the look of a shelf, not a model of one.

## Performance notes

Two linear passes with eight neighbour reads per cell in total. A 1536 by 1536 detail window has about 2.4 million cells. This card did not time the passes; tailfin splits them into row slices (96 rows per slice) inside the staged task so that none of them holds the main thread for long. In this card's port, a 190 by 190 island window with a lake: 15 percent of water cells end up under 10 m deep and the deepest is 46 m.

## Test vectors

Computed from the formulas, with cell = 28000 / 1535 = 18.24 m: distance 100 m gives depth (100 - 9.12) * 0.046 = 4.18 m; distance 500 m gives 22.6 m; distance 1200 m gives 54.8 m on the ramp, but zero-valued water stops at -46 m. Distance of one cell gives max(0.25, (18.24 - 9.12) * 0.046) = 0.42 m. Diagonal weight 1.414 * cell.

## Alternatives

An exact Euclidean distance transform (the two-pass separable algorithm) is more accurate and needs a little more memory; chamfer is enough for a look. A jump-flooding pass runs well on the GPU. Real bathymetry, where it exists, beats any estimate. Water depth can also be a texture authored by hand in a level, which suits small maps.

## Credits

Technique found in tailfin (https://github.com/felixpy/tailfin), a WebGPU flight simulator by Felix Yang, MIT licence, read at the pinned commit above. This card is the registry's own description of that code and cites it by file and line range; no code or prose is copied. Tailfin's licence covers its code only. The map, elevation, night-lights and sound data it loads keep their own terms (see its docs/third-party.md), and nothing here grants rights to them.

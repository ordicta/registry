---
id: procedural.poisson-disk-sampling
title: Poisson disk sampling (Bridson's method)
summary: Scatter points so that no two are closer than a set distance but there are no big gaps, in time proportional to the number of points.
domain: procedural
tags:
  - blue-noise
  - scattering
  - placement
  - sampling
  - foliage
status: draft
diagram:
  file: poisson-disk-sampling.svg
  alt: "Bridson's Poisson disk sampling. A background grid with cells r divided by the square root of 2 wide holds at most one point per cell. Around an active point a ring between radius r and 2r is shown with candidate points: one inside another point's radius is rejected, one far enough is accepted. The steps are listed: pick an active point, try k candidates in the ring, keep the first valid one, or retire the point after k failures."
demo:
  id: poisson
  animated: true
references:
  - kind: code
    repo: kchapelier/poisson-disk-sampling
    commit: 9536e50c682c8e1d5a5add44a729b7414a276c61
    path: src/implementations/fixed-density.js
    lines:
      - 197
      - 243
    sha256: dc5b5426596036ff99efba6c68864b0f93a292b3b7696a4bead6de5c352e4eb3
    licence: MIT
    note: Main loop. Takes a point from the list, tries up to maxTries candidates in the ring between minDistance and maxDistance, keeps the first one far enough from everything.
  - kind: code
    repo: kchapelier/poisson-disk-sampling
    commit: 9536e50c682c8e1d5a5add44a729b7414a276c61
    path: src/implementations/fixed-density.js
    lines:
      - 158
      - 191
    sha256: 636cf6ba490e4cc1a7482aad090ab7a5d2b7eee2cf241f25d6eb35df356597f3
    licence: MIT
    note: Distance test against only the nearby grid cells, each of which holds at most one point.
  - kind: code
    repo: kchapelier/poisson-disk-sampling
    commit: 9536e50c682c8e1d5a5add44a729b7414a276c61
    path: src/implementations/fixed-density.js
    lines:
      - 54
      - 58
    sha256: 871e31a2663c686bd02cdf13c07aed7366f2e7151f2c7b36f6ea818818136257
    licence: MIT
    note: Grid cell size is the minimum distance divided by the square root of the number of dimensions.
  - kind: doc
    title: Bridson, Fast Poisson Disk Sampling in Arbitrary Dimensions (SIGGRAPH 2007 sketch)
    url: https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf
related:
  - procedural.noise-simplex
  - vegetation.procedural-tree
  - procedural.wave-function-collapse
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
leave_alone:
  - "The seeded random number generator, so the same seed gives the same points."
  - "Placement rules downstream (slope, biome), which filter the points afterwards."
---

## Inputs and assumptions

A rectangular area (or box, in 3D or more), a minimum distance r between points, a number of tries k per point (Bridson suggests k = 30 as typical), and a random number generator. Used for placing trees, rocks, grass clumps, enemies or loot so they look natural: not in a grid, but not clumped the way purely random points are. Such evenly spread random points are called "blue noise".

## Reference mechanism

Bridson's algorithm keeps a background grid whose cells are r / sqrt(n) wide, where n is the number of dimensions. A cell that small can hold at most one point, so the grid is just an array of point indices. To test a new point, only the few cells around it need checking.

Start with one random point and put it on an "active list". Repeatedly pick a point from the active list and throw up to k random candidates into the ring between distance r and 2r around it. The first candidate that is at least r away from every existing point (checked through the grid) is kept and added to the active list. If all k candidates fail, that point is removed from the active list. Stop when the list is empty. Each loop either adds a point or removes one, so N points take 2N - 1 loops and the whole run is linear in N.

The cited JavaScript library follows the same steps with two differences worth knowing. It takes points from the front of the list (oldest first) instead of picking at random, and it stays on one point until that point fails k times in a row, which makes the area fill outward from the start like a growing front. It also adds a tiny epsilon to the minimum distance to avoid floating-point ties.

## Data contract

In: area size, r, k (and optionally a maximum ring radius, default 2r), seeded RNG. Out: a list of points, every pair at least r apart, with close to no space left where another point would fit (it is only close because each point gets k tries, not an exhaustive search).

## Implementation sequence

1. Make the grid: cell = r / sqrt(n), cells = ceil(size / cell), filled with "empty".
2. Add a first point (random, or a chosen seed point) to the grid, the output and the active list.
3. While the active list is not empty: pick a point; try k candidates in the ring r..2r; keep the first that is inside the area and passes the grid check; otherwise remove the picked point.
4. The grid check looks at the cells within two cells of the candidate in each axis and compares squared distances to r². In 2D the cited library uses the 5x5 block minus its four corners (21 cells, which can never hold a point closer than r), sorted nearest first so a clash is usually found early.

## Pitfalls and failure modes

Candidates drawn by picking a uniform radius between r and 2r cluster towards the inner edge; the paper asks for points uniform in the ring (area-weighted). The cited library draws the distance uniformly between r and the maximum, so its candidates sit nearer the inner edge more often than the paper's. Too small a k leaves gaps; very large k costs time for little gain. Points near the area edge have fewer neighbours, so tiled worlds need wrap-around grid lookups or overlapping borders to hide seams. Varying r across the map (for density from a noise map) breaks the one-point-per-cell grid rule; the library has a separate variable-density implementation for that.

## Performance notes

Linear in the number of points with a constant k, and the grid uses one integer per cell. Generation of very large areas is usually split into chunks. No measured numbers were taken for this card.

## Test vectors

Area 100 x 100, r = 10, 2D: cell size 10 / sqrt(2) = 7.07, grid 15 x 15 cells. Any output: minimum pairwise distance >= 10. Loops of the main step = 2 x points - 1.

## Alternatives

Jittered grid (one random point per grid cell): faster and simpler but can place two points almost touching across a cell edge. Pure random scatter: clumps and gaps. Precomputed tileable blue-noise point sets: no runtime cost but repeats. Relaxation (Lloyd's algorithm) on random points: very even but slower and can look too regular.

---
id: physics.spatial-hash-grid
title: Spatial hash grid
summary: Drop every object into the grid squares it touches, using a hash so the grid can be endless, and only test objects that share a square, which turns "check everything against everything" into "check your neighbours".
domain: physics
tags:
  - spatial-hashing
  - broad-phase
  - uniform-grid
  - collision-detection
  - neighbour-search
status: draft
diagram:
  file: spatial-hash-grid.svg
  alt: Seven circles over a square grid, each with a dashed bounding box. Orange lines join only circles whose boxes share a grid cell, giving 4 candidate pairs instead of 21 all-pairs tests. Four steps on the right. Cell equals floor of position over cell size; slot equals hash of column and row mod table size, so an endless world fits a fixed table; pair objects in the same slot, counting shared cells to report each pair once; then run the exact test, since hash collisions only cost time.
demo:
  id: spatialhash
  animated: true
references:
  - kind: code
    repo: liabru/matter-js
    commit: ff01209be07b74f89219efafc6eeb4dc55b607e9
    path: src/collision/Grid.js
    lines:
      - 166
      - 174
    sha256: 5b506ca69c5ebc89ab6d100d71762a05fb6b4b60f85c8d8a79006e94f7da8929
    licence: MIT
    note: Maps a body's bounding box to the range of grid columns and rows it covers by dividing its min and max corners by the bucket size and rounding down.
  - kind: code
    repo: liabru/matter-js
    commit: ff01209be07b74f89219efafc6eeb4dc55b607e9
    path: src/collision/Grid.js
    lines:
      - 229
      - 251
    sha256: 776137f74c20ea93194910dd7ca3e50e5a6ac6b394e5fdf14d208cf0a9bd91ee
    licence: MIT
    note: Adding a body to a bucket creates or counts up a candidate pair with every body already there (skipping static-static pairs), then appends the body. The count records how many buckets the pair shares.
  - kind: code
    repo: liabru/matter-js
    commit: ff01209be07b74f89219efafc6eeb4dc55b607e9
    path: src/collision/Grid.js
    lines:
      - 285
      - 307
    sha256: 393fb3f1662f6806f5d54272e5e8d3f9a461accfede3e7834d45ed52c9ed416f
    licence: MIT
    note: Builds the list of pairs for the narrow phase. Pairs that still share at least one bucket are kept; pairs whose count fell to zero are deleted.
  - kind: doc
    title: Matthias Teschner, Bruno Heidelberger, Matthias Müller, Danat Pomeranets and Markus Gross, Optimized Spatial Hashing for Collision Detection of Deformable Objects (VMV 2003)
    url: https://matthias-research.github.io/pages/publications/tetraederCollision.pdf
  - kind: doc
    title: Matthias Müller, Blazing Fast Neighbor Search with Spatial Hashing (Ten Minute Physics, slides)
    url: https://matthias-research.github.io/pages/tenMinutePhysics/11-hashing.pdf
related:
  - physics.dynamic-aabb-tree
  - ai.boids-flocking
  - voxels.morton-codes
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The narrow phase. The grid only returns candidate pairs to test."
  - "Object data. The grid holds ids and boxes and is rebuilt or updated from them."
---

## Inputs and assumptions

Many objects (particles, bodies, agents) with positions and bounding boxes of broadly similar size, and a question like "which pairs might touch?" or "who is within distance d of me?". Objects move every frame.

## Reference mechanism

Müller's Ten Minute Physics slides start from the problem: checking all pairs is O(n^2), which for 100,000 points means 10,000,000,000 tests. Put the points in a regular grid with cell size h; if h is twice the particle radius, each particle only needs to check its own cell and the neighbours (9 cells in 2D, 27 in 3D). To handle an unbounded world without a huge array, the cell coordinates are hashed into a fixed-size table, and two cells sharing a slot is acceptable because the exact distance test removes false matches. The slides note that a table size equal to the number of particles works well and build the table with a count, prefix sum and fill pass. Teschner and colleagues' 2003 paper used the same idea for deformable objects: positions are divided by a cell size and rounded down, then hashed with (x p1 xor y p2 xor z p3) mod n, using the large primes 73856093, 19349663 and 83492791, where n is the table size; the paper also studies how table size and cell size affect speed. The cited matter.js broad phase (cited at its 0.17.1 release; later releases mark Grid as deprecated and replaced by Matter.Detector, which sorts bodies along the x axis) uses a string-keyed bucket map: each body's bounding box is turned into a column and row range, buckets are updated only when that range changes, adding a body to a bucket counts a candidate pair with each body already there, and pairs that share no bucket any more are dropped before the narrow phase.

## Data contract

In: per object an id and a bounding box (or a centre and radius), cell size h, table size n. Out: candidate pairs (each reported once) or, for a query point, the objects in the surrounding cells. Exact tests are still needed afterwards.

## Implementation sequence

1. Pick the cell size: about the size of a typical object (or twice the radius for equal particles).
2. Each frame (or when an object's cell range changes), compute floor(min / h) and floor(max / h) for its box.
3. Insert the object into every cell in that range, keyed by hash(column, row[, layer]) mod n.
4. For pairs: within each bucket, pair each object with the others, de-duplicate pairs that share several cells (a pair set or "only report in the lowest shared cell").
5. For neighbour queries: look up the 3 x 3 (or 3 x 3 x 3) cells around the query and test exact distance.
6. For a cache-friendly version, use count, prefix sum and fill into flat arrays instead of lists.

## Pitfalls and failure modes

One cell size suits one object size: very large objects cover many cells and very small ones crowd a cell; mix with a tree (see the dynamic AABB tree card) or use several grids. Hash collisions put far-apart objects in one bucket; they cost time but never wrong answers if the exact test follows. Negative coordinates need floor, not truncation towards zero. Pairs that share several cells are found several times unless de-duplicated (matter.js keeps a per-pair count). String keys, as in the cited code, are easy but slow compared with integer hashes.

## Performance notes

With a good cell size, building is linear in the number of objects and each query touches a fixed number of cells, so total work is close to linear instead of quadratic. Teschner's paper reports its own timings for deformable models; no measurements were taken for this card.

## Test vectors

Cell size 1, a point at (2.5, -0.5): cell (2, -1). Two points at (0.4, 0.4) and (5.6, 5.6) with cell size 2: cells (0, 0) and (2, 2), no candidate pair. Two points at (0.4, 0.4) and (1.2, 0.5) with cell size 2: both in cell (0, 0), one candidate pair, reported once. A box from (0.5, 0.5) to (2.5, 0.9) with cell size 1 covers cells (0, 0), (1, 0) and (2, 0).

## Alternatives

Dynamic AABB trees (see their card) for mixed sizes and static worlds. Sort and sweep along one axis, which later matter.js releases use in Matter.Detector. Morton-code sorting (see its card) for GPU-friendly neighbour lists. Fixed dense grids when the world is bounded and small.

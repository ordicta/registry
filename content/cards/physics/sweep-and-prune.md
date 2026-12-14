---
id: physics.sweep-and-prune
title: Sweep and prune
summary: Find which objects might be touching by keeping the start and end of every bounding box sorted along each axis, and only updating pairs when an end point slides past another one.
domain: physics
tags:
  - sweep-and-prune
  - sort-and-sweep
  - broad-phase
  - aabb
  - collision
  - incremental
status: draft
diagram:
  file: sweep-and-prune.svg
  alt: Four boxes drawn above a horizontal axis, with each box's left and right edges dropped onto the axis as min and max markers in one sorted list. One box moves left; its min marker slides past another box's max marker, and at that swap a new candidate pair is added after a check on the other two axes. A second row shows the reverse case, where a min marker moving right past a max marker removes a pair. A side panel notes that end points which do not change order cost nothing, and that there is one sorted list per axis.
demo:
  id: sap
  animated: true
references:
  - kind: code
    repo: bulletphysics/bullet3
    commit: d3afe76132fc76b0f9b2359cbaef47a3766e7fbb
    path: src/BulletCollision/BroadphaseCollision/btAxisSweep3Internal.h
    lines:
      - 45
      - 68
    sha256: 07bbaf8b19ca1a1f06c7ae6f6e2f563ec8e1cdc5a40a6bafded0ced4ef774f02
    licence: Zlib
    note: Data layout. An edge is a position plus a handle index, with the lowest bit of the position marking min or max; each handle stores the array index of its six edges (min and max on three axes).
  - kind: code
    repo: bulletphysics/bullet3
    commit: d3afe76132fc76b0f9b2359cbaef47a3766e7fbb
    path: src/BulletCollision/BroadphaseCollision/btAxisSweep3Internal.h
    lines:
      - 708
      - 750
    sha256: 39702b2b757f9e14f66bc7354e4e95d27673debcbc1542cbdf228dacee19dbde
    licence: Zlib
    note: Moving a box. New bounds are quantised; per axis, a min moving down or a max moving up can only add overlaps, and a min moving up or a max moving down can only remove them.
  - kind: code
    repo: bulletphysics/bullet3
    commit: d3afe76132fc76b0f9b2359cbaef47a3766e7fbb
    path: src/BulletCollision/BroadphaseCollision/btAxisSweep3Internal.h
    lines:
      - 754
      - 799
    sha256: 0d13f3d641bc6668fc980c1d6e8621c190741793c0c7693199a278d986b542b1
    licence: Zlib
    note: Insertion-sort step for a min edge moving down. Each time it passes a max edge, the two boxes are tested on the other two axes and the pair is added if they overlap; edge indices in both handles are updated as edges swap.
  - kind: code
    repo: bulletphysics/bullet3
    commit: d3afe76132fc76b0f9b2359cbaef47a3766e7fbb
    path: src/BulletCollision/BroadphaseCollision/btAxisSweep3Internal.h
    lines:
      - 803
      - 849
    sha256: f34fcae178d5309e54e7c2aeadc894553cf0db5096ae07f3917e384f1900104f
    licence: Zlib
    note: The opposite case, a min edge moving up past a max edge, which removes the pair if the boxes had overlapped.
  - kind: code
    repo: bulletphysics/bullet3
    commit: d3afe76132fc76b0f9b2359cbaef47a3766e7fbb
    path: src/BulletCollision/BroadphaseCollision/btAxisSweep3Internal.h
    lines:
      - 693
      - 705
    sha256: dfeeb25f78ed350e8200b035190954f4795b6584e374891bea0deed1d373f340
    licence: Zlib
    note: The overlap test on two axes compares edge array indices rather than positions, because the arrays are sorted.
  - kind: code
    repo: bulletphysics/bullet3
    commit: d3afe76132fc76b0f9b2359cbaef47a3766e7fbb
    path: src/BulletCollision/BroadphaseCollision/btAxisSweep3Internal.h
    lines:
      - 480
      - 527
    sha256: 97c7048be82579963883a31800a8fe77e007ff3a0027970f1d0ed41c58869a6b
    licence: Zlib
    note: Adding a box. Its edges go in just before the end sentinel on each axis and are sorted down; pairs are only reported while sorting the last axis.
  - kind: code
    repo: bulletphysics/bullet3
    commit: d3afe76132fc76b0f9b2359cbaef47a3766e7fbb
    path: src/BulletCollision/BroadphaseCollision/btAxisSweep3Internal.h
    lines:
      - 436
      - 454
    sha256: 11e4e143725f50b74747c1a6cf92342c06c507fb797cd329e90497f90537bac6
    licence: Zlib
    note: Quantising a point to integers inside the world bounds, clamped at both ends, with the min or max bit set in the lowest bit.
  - kind: code
    repo: bulletphysics/bullet3
    commit: d3afe76132fc76b0f9b2359cbaef47a3766e7fbb
    path: src/BulletCollision/BroadphaseCollision/btAxisSweep3.h
    lines:
      - 30
      - 45
    sha256: 3af73b84b5589eeaf4229756003b24e81789f3a45acbbc6e2e201ed5b28d84ff
    licence: Zlib
    note: The two variants. The 16-bit version defaults to 16384 objects; the 32-bit version allows more (default 1,500,000) at some cost, and the comment points large worlds at the dynamic tree broad phase instead.
  - kind: code
    repo: bulletphysics/bullet3
    commit: d3afe76132fc76b0f9b2359cbaef47a3766e7fbb
    path: src/BulletCollision/BroadphaseCollision/btAxisSweep3.cpp
    lines:
      - 21
      - 26
    sha256: f2bd4ce3b57bc41d70a53b4c0b83d4a60d5e3effbe6c173754f380fc86d2c316
    licence: Zlib
    note: The 16-bit constructor passes a handle mask of 0xfffe and a sentinel of 0xffff, and asserts fewer than 32767 handles.
  - kind: doc
    title: Terdiman, Sweep-and-prune (version 0.2, 2007)
    url: https://www.codercorner.com/SAP.pdf
related:
  - physics.dynamic-aabb-tree
  - physics.spatial-hash-grid
  - physics.gjk-closest-point
  - physics.contact-solver
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

Every object has an axis-aligned bounding box (a box lined up with the world axes that encloses it). Most objects move only a little between frames, so the sorted order of box edges changes little. The job is the broad phase: produce a short list of pairs whose boxes overlap, for an exact collision test later. Bullet's version also needs fixed world bounds, because it stores positions as integers inside them.

## Reference mechanism

Terdiman's article states the key fact: two boxes overlap if and only if their intervals overlap on all three axes. So keep, for each axis, one sorted list of all box end points (a min and a max per box), and a separate pair manager that holds the overlapping pairs. When a box moves, slide its end points to their new sorted places with insertion sort. A pair can only start or stop overlapping on an axis when a min end point passes a max end point. That is the only moment the pair manager needs to be told, after checking the other axes. If nothing changes order, nothing is done, which is why the method is cheap for slowly moving scenes. The article calls this a persistent sweep and prune with incremental results: the structure lives across frames and reports new and removed pairs.

Bullet's btAxisSweep3 is this design with arrays. Each edge stores a quantised integer position, whose lowest bit marks min (0) or max (1), and the index of its box. Each box (a handle) stores the array position of its six edges. Positions are quantised into the world bounds and clamped. When a box's bounds change, each axis is handled separately. A min moving down or a max moving up can only add overlaps, so those cases walk the edge and, at each max edge passed (or min edge, for a max moving up), test the other two axes and add the pair. A min moving up or a max moving down can only remove overlaps, and remove the pair if the boxes had overlapped. The two-axis test compares the stored array indices instead of positions, since sorted order already encodes the comparison. Index 0 is a sentinel box with edges at the very start and end of every axis, so the walking loops stop without bounds checks.

## Data contract

In: world bounds, a maximum object count, and per object an id plus its current box each frame. Internal: three sorted edge arrays, a handle array with six edge indices each, and a pair cache. Out: added and removed overlapping pairs (or the full current set from the pair cache).

## Implementation sequence

1. Choose world bounds and quantise box corners to integers; set the lowest bit for max end points.
2. Keep one edge array per axis with sentinels at both ends.
3. To add a box, append its edges at the end and sort them down; only report pairs on the last axis processed.
4. Each frame, for each moved box and each axis, move its min and max edges with insertion sort.
5. On each min-past-max or max-past-min swap, test the other two axes and add or remove the pair.
6. Hand the pairs to the narrow phase (for example GJK).
7. For removal, sort the edges to the end and drop pairs that contain the box.

## Pitfalls and failure modes

Terdiman lists two problems that grow with object count. Far-away objects still interact when their intervals overlap on one axis, which is common on the up axis of a flat game world, so a moving box keeps swapping past boxes that are nowhere near it. Single insertions and removals can walk long stretches of the arrays. His answer is batching and a grid of smaller sweep-and-prune structures. Quantisation clamps everything outside the world bounds to the edges, so objects outside pile up there. Fast, large moves cost many swaps. The 16-bit Bullet variant supports fewer than 32767 objects, and its comment recommends the 32-bit variant or the dynamic tree broad phase for large worlds with many objects.

## Performance notes

Work per frame is proportional to how many end points change order, not to the number of objects, so a world at rest costs almost nothing (Terdiman notes no time at all with a good implementation). Arrays beat linked lists for cache use, which the article also argues. Worst cases are many objects moving far at once or heavy clustering on one axis. No measurements were taken for this card.

## Test vectors

Boxes on the x axis only: A = [0, 2], B = [1, 3], C = [4, 5]. Sorted end points: A.min 0, B.min 1, A.max 2, B.max 3, C.min 4, C.max 5, so the only overlapping pair on x is A and B. Move C to [2.5, 3.5]: C.min moves down from 4 to 2.5 and passes B.max at 3, so the pair B and C is tested on the other axes and added; it stops before A.max at 2, so A and C are not paired. Move C back to [4, 5]: C.min moves up past B.max and the pair B and C is removed. Bullet's 16-bit variant: handle mask 0xfffe, sentinel 0xffff, default capacity 16384 objects; the 32-bit variant defaults to 1,500,000.

## Alternatives

Dynamic AABB trees, which handle large and uneven worlds and fast insertion. Uniform grids or spatial hashes, which suit many similar-sized objects. Single-axis sort and sweep rebuilt from scratch each frame (Terdiman's box pruning), which is simple and does not depend on objects moving slowly. A grid of several sweep-and-prune structures for big worlds.

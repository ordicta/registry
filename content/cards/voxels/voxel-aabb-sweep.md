---
id: voxels.voxel-aabb-sweep
title: Swept box collision against a voxel grid
summary: Move an axis-aligned box through a voxel world by ray-walking its leading corner from one voxel boundary to the next and testing only the row of voxels its leading face enters, so long moves never tunnel and no axis is favoured.
domain: voxels
tags:
  - collision
  - swept-aabb
  - grid-traversal
  - character-movement
  - sliding
status: draft
diagram:
  file: voxel-aabb-sweep.svg
  alt: Left, a 2D voxel grid with solid cells shaded. A box sits on the left and its movement vector points down and to the right. A dashed ray runs from the box's leading corner; every time the ray crosses a vertical or horizontal grid line, the cells along the box's leading face on that side are outlined and checked. The first outlined cell that is solid stops the box on that axis, and the remaining movement continues along the other axis, so the box ends up sliding along the floor. Below, the per-axis step rule tNext and tDelta. Right, the steps of the voxel-aabb-sweep library.
demo:
  id: aabbsweep
  animated: true
references:
  - kind: code
    repo: fenomas/voxel-aabb-sweep
    commit: 031a033d724cbf1a60b3ad9fb8ea37dcbedfa807
    path: index.js
    lines:
      - 23
      - 73
    sha256: 76b9867545eaf8a1ea27af9d251bd5b6bc63c2df2f67f83b6ecb0bd7f6c508db
    licence: MIT
    note: The core loop - set up the sweep, step to the next voxel boundary, test the leading face there, hand any hit to the callback, and if nothing is hit move the box by the whole vector.
  - kind: code
    repo: fenomas/voxel-aabb-sweep
    commit: 031a033d724cbf1a60b3ad9fb8ea37dcbedfa807
    path: index.js
    lines:
      - 80
      - 104
    sha256: 4efdaf5ea26ba1ea6378ccae255c858b6375002ed8f56ef60a539ae0a1336a9d
    licence: MIT
    note: Sweep setup per axis - step sign, leading and trailing edges as voxel indices, the distance to cross one voxel (tDelta) and the distance to the first boundary (tNext).
  - kind: code
    repo: fenomas/voxel-aabb-sweep
    commit: 031a033d724cbf1a60b3ad9fb8ea37dcbedfa807
    path: index.js
    lines:
      - 109
      - 143
    sha256: a3d7726d2b98fb4799758d2f229b644240c9c1fc67175a5b85ba62d1b471c3f9
    licence: MIT
    note: The leading-face test - on the stepped axis only the new layer of voxels is checked, across the full trailing-to-leading span on the other two axes.
  - kind: code
    repo: fenomas/voxel-aabb-sweep
    commit: 031a033d724cbf1a60b3ad9fb8ea37dcbedfa807
    path: index.js
    lines:
      - 148
      - 184
    sha256: 3b333be1998b45d767c0dca0dfc5643c6d47af8faa13535c52a8dffc46c32e1c
    licence: MIT
    note: On a hit - move the box up to the contact, snap the stopped edge to the voxel boundary, pass the axis, direction and remaining vector to the callback, then restart the sweep with whatever vector the callback left.
  - kind: code
    repo: fenomas/voxel-aabb-sweep
    commit: 031a033d724cbf1a60b3ad9fb8ea37dcbedfa807
    path: index.js
    lines:
      - 189
      - 211
    sha256: 39d5beea39e8d89f3505dd9ed58aeb944463a7373c4f41c10188b1671bb41133
    licence: MIT
    note: Step forward - pick the axis with the nearest boundary, advance the leading index on it, move the trailing edges along the ray, and round edges to voxel indices with a small epsilon.
  - kind: code
    repo: fenomas/voxel-aabb-sweep
    commit: 031a033d724cbf1a60b3ad9fb8ea37dcbedfa807
    path: index.js
    lines:
      - 222
      - 251
    sha256: f7e2a1e26d54c99217630ac6fd4c4f85bed96642bdff42fc746f1bd31076fc31
    licence: MIT
    note: The public sweep function - copy the inputs into scratch arrays, run the sweep, then translate the caller's box by how far its edges moved.
  - kind: doc
    title: John Amanatides and Andrew Woo, A Fast Voxel Traversal Algorithm for Ray Tracing (1987)
    url: https://www.eecs.yorku.ca/~amana/research/grid.pdf
  - kind: doc
    title: fast-voxel-raycast, the ray walk the sweep is built on
    url: https://github.com/fenomas/fast-voxel-raycast
  - kind: doc
    title: noa, the voxel engine that uses this sweep for its physics
    url: https://github.com/fenomas/noa
related:
  - voxels.dda-grid-traversal
  - physics.character-controller
  - physics.time-of-impact
  - physics.spatial-hash-grid
  - voxels.sparse-brick-map
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A world made of unit voxels, with a function that answers "is the voxel at integer (x, y, z) solid?". A moving body represented by an axis-aligned box (AABB: a box whose sides line up with the grid axes, given by its low corner and high corner). A movement vector for this step, usually velocity times the frame time. The goal is to move the box as far as it can go, stop it exactly at the first solid voxel on any axis, and optionally let it keep sliding along the other axes, which is how a player walks along a floor or brushes along a wall.

## Reference mechanism

The simple approach moves the box one axis at a time: all of x, then all of y, then all of z, testing for overlap after each. The voxel-aabb-sweep library's README points out that this is inaccurate for long moves and favours whichever axis is moved first. The library instead treats the move as a ray cast from the box's leading corner (the corner furthest along the movement direction), using the same grid walk as a voxel ray cast (Amanatides and Woo, see the voxel ray walk card).

Setup works per axis. The step sign is +1 or -1 from the direction. The leading edge is the box side facing the motion and the trailing edge the side behind it; both are turned into voxel indices, nudged by a tiny epsilon so a box sitting exactly on a boundary is not counted as inside the next voxel. tDelta is how far along the ray you must travel to cross one whole voxel on that axis, and tNext is how far until the leading edge reaches its first boundary.

Each step picks the axis whose tNext is smallest, moves the leading index on that axis by one voxel and advances tNext by tDelta. It also slides the trailing edges along the ray. At that moment the leading face on the stepped axis has just entered a new layer of voxels, so the library checks exactly that layer: one voxel thick on the stepped axis, and spanning from the trailing edge to the leading edge on the other two. Nothing else can have changed, so nothing else is tested.

If a voxel in that layer is solid, the box is moved up to the contact point, and the stopped edge is snapped to the exact voxel boundary so rounding errors cannot leave it slightly inside. A callback receives the distance so far, the stopped axis, the direction and the remaining vector. If it returns true the sweep stops there (a volumetric ray cast). If it zeroes the stopped component and returns false, the sweep restarts from the new position with what is left, which gives sliding. When the end of the vector is reached without a hit, the whole vector is applied. Finally the caller's box is translated by how far its edges moved.

## Data contract

Input: getVoxel(x, y, z) returning truthy for solid; a box with base (low corner), max (high corner) and a translate(delta) method; a movement vector; a callback(distance, axis, dir, remaining) that may edit remaining and returns true to stop; optional noTranslate and epsilon (default 1e-10). Output: the total distance moved along the path (not the straight-line distance from start to end) and the box moved to its final position. The callback's axis is 0, 1 or 2 and dir is the movement sign on that axis, which is what a physics step needs to zero velocity or set an on-ground flag.

## Implementation sequence

1. From the movement vector, compute the length and the unit direction; return at once for a zero move.
2. Per axis, take the step sign, the leading and trailing edges and their voxel indices (floor with a small epsilon towards the inside).
3. Per axis, compute tDelta = 1 / |direction| and tNext as the distance to the leading edge's first boundary times tDelta; use infinity for an axis with no motion.
4. Loop while t is within the move: choose the axis with the smallest tNext, advance t, the leading index and tNext, and move the trailing edges along the ray.
5. Test the new layer of voxels on the stepped axis across the trailing-to-leading span of the other two axes.
6. On a solid voxel, move the box to the contact, snap the stopped edge to the boundary, and call the callback with the remaining vector.
7. If the callback asks to continue, restart the sweep from step 1 with the remaining vector; otherwise stop.
8. If the loop finishes without a hit, add the whole vector to the box.

## Pitfalls and failure modes

The box must not start inside a solid voxel: the sweep only tests layers it enters, so an overlapping start is never detected and the box passes through. Push it out first. The epsilon decides how far an edge must cross a voxel boundary before it counts, which is what lets a box resting exactly on a floor at y = 1 slide without the floor layer being treated as overlapped; the README's default is 1e-10. The callback must actually reduce the remaining vector on the stopped axis; returning false without changing it makes the sweep hit the same voxel again immediately. The returned distance is the path length, so do not use it as displacement. Very large boxes test many voxels per step (the face area in voxels), and very long moves visit many layers; clamp the per-frame move. The library keeps its scratch arrays at module level, so it is not re-entrant: do not call sweep from inside its own callback. Stepping up small ledges, as players expect on stairs, is not part of the sweep and has to be added by the caller (for example, retry the stopped horizontal move from a raised box).

## Performance notes

Each step does one comparison of three tNext values and tests one layer of voxels, so the cost grows with the distance in voxels times the box's face area in voxels. A one-voxel-wide box moving five voxels tests a handful of cells. The voxel lookup is usually the expensive part, so make getVoxel fast (chunk lookup cached for the last chunk hit). No timings were taken for this card.

## Test vectors

Run on 15 Dec 2026 with the cited library at the pinned commit (Node). The README example, a unit box at the origin swept by [5, 10, -4] with voxels solid where y > 5 and a callback that stops, returns 5.937171043518958, matching the README. A unit box from (0, 0, 0) to (1, 1, 1) swept by [5, 0, 0] with voxels solid where x >= 3 stops at distance 2 with the box from (2, 0, 0) to (3, 1, 1). Sliding: a unit box from (0.5, 2, 0.5) to (1.5, 3, 1.5) swept by [4, -3, 0] with voxels solid where y < 1, and a callback that zeroes the stopped axis, hits once on axis 1 (y, dir -1) at distance 1.6667 with [2.6667, -2, 0] left, then slides; it ends from (4.5, 1, 0.5) to (5.5, 2, 1.5) with a total path length of 4.3333. A thin wall only at x = 2, swept by [10, 0.2, 0] with sliding, stops the box at x from 1 to 2 and lets the full 0.2 of y through.

## Alternatives

Per-axis moves (x, then y, then z) are simpler and fine for small steps, but favour one axis and can tunnel at speed. A general swept-AABB test against each nearby voxel as a box (see time of impact) handles arbitrary shapes but costs more per step. For capsules or rounded characters, use a physics engine's character controller over a voxel collision mesh. For pure ray queries, the voxel ray walk card is the one-point version of this sweep.

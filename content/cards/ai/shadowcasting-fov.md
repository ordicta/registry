---
id: ai.shadowcasting-fov
title: Recursive shadowcasting field of view
summary: Work out which grid cells a character can see by sweeping outwards row by row through eight wedge-shaped slices, narrowing the visible angle at each wall and starting a new sweep for each gap, so every visible cell is visited about once.
domain: ai
tags:
  - field-of-view
  - line-of-sight
  - grid
  - roguelike
  - fog-of-war
status: draft
diagram:
  file: shadowcasting-fov.svg
  alt: A grid with a viewer near the bottom middle and the eight 45-degree wedge borders drawn as dashed lines from it. Cells the viewer can see are shaded blue, walls purple, and cells in shadow are dark. A pair of wall cells four rows above the viewer casts a widening shadow, and two orange lines from the viewer brush past its corners, the slopes the sweep uses. Rows of one wedge are numbered outwards. A side panel lists the rules for starting, narrowing and stopping a sweep.
demo:
  id: shadowcast
  animated: true
references:
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/fov/recursive-shadowcasting.ts
    lines:
      - 3
      - 13
    sha256: ce3e77651a26fc9922582075ac68c1dfd3a4e052e4d090bd3e92da927b8f8fbd
    licence: BSD-3-Clause
    note: Eight transforms, one per octant, that map the single octant the scan is written for onto the real grid by swapping and flipping x and y.
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/fov/recursive-shadowcasting.ts
    lines:
      - 29
      - 35
    sha256: 7f65bba623dd1152436f4e819b6c99b38147b51a13e61d06febb25d21a2a4162
    licence: BSD-3-Clause
    note: A full circle marks the viewer's own cell visible and then runs all eight octants. The 180- and 90-degree versions in the same file run four or two octants around a facing direction.
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/fov/recursive-shadowcasting.ts
    lines:
      - 81
      - 84
    sha256: 8b850e57a55ce921e5178f93663f34b555f91fb08a78717b74e4126ae020b4e8
    licence: BSD-3-Clause
    note: Each octant starts at row 1 with slopes from 1 to 0, and the radius is increased by one to match the coverage of the library's other shadowcasting methods.
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/fov/recursive-shadowcasting.ts
    lines:
      - 100
      - 152
    sha256: 6e0b1d978e66d0d75754cbcc6a68461a9ce55c12c9da1546e16f85ae8894a006
    licence: BSD-3-Clause
    note: The sweep. Walk each row's cells that overlap the light and mark them visible inside the radius. Entering a wall, recurse one row further with the light ending at this wall; leaving a wall, carry on with the start moved past it; stop if the row ended on a wall.
  - kind: doc
    title: Bergström, FOV using recursive shadowcasting (RogueBasin)
    url: https://www.roguebasin.com/index.php/FOV_using_recursive_shadowcasting
  - kind: doc
    title: Milazzo, Roguelike Vision Algorithms (2014)
    url: https://www.adammil.net/blog/v125_Roguelike_Vision_Algorithms.html
related:
  - ai.jump-point-search
  - ai.flow-field-pathfinding
  - procedural.cellular-automata-caves
  - voxels.dda-grid-traversal
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The map data and the lightPasses test's meaning. Field of view only reads the grid."
  - "Lighting and rendering. The visible-cell callback reports cells; drawing fog of war stays a separate step."
---

## Inputs and assumptions

A grid of square cells, each either letting light through or blocking it; a viewer cell; a sight radius. The answer is the set of cells the viewer can see, used for drawing fog of war, for what enemies notice, and for lighting from torches. Cells are treated as squares and the viewer as the centre point of its cell.

## Reference mechanism

Bergström's RogueBasin article describes the method. Plain ray casting visits many cells more than once, so shadowcasting instead splits the view into eight octants (45-degree wedges) and scans each one row by row (or column by column), nearest first. Each scan keeps a start slope and an end slope, the edges of the light it still carries; at the start they are 1 and 0, the whole wedge. When a scan meets a blocking cell, a new scan is started recursively one row further out, covering the light up to the line that brushes past the blocker. The original scan carries on across the blocker, and when it reaches the first open cell after it, its start slope is moved to the line that brushes past the other side of the blocker. A scan that finishes its row on a blocking cell does not continue to the next row; the recursive scans cover what is left. The article notes that only visible open and blocking cells are visited, and that it is especially fast in corridors and small rooms.

rot.js's RecursiveShadowcasting is a direct version of this, credited in its source to Peter Harkins's implementation of Bergström's algorithm. compute marks the viewer's own cell and runs eight octants through a table of axis swaps and flips, so the scan code is written once. Each cell's slope range is worked out from its corners as (dx - 0.5)/(dy + 0.5) and (dx + 0.5)/(dy - 0.5); cells outside the current light are skipped, and cells within the radius are reported visible. Milazzo's survey of roguelike vision algorithms compares this family with others: shadow casting is fast if implemented well, since each tile is visited about once, but it is not symmetric (A seeing B does not mean B sees A), diagonal views are narrower than straight ones, and it has blind corners.

## Data contract

In: a lightPasses(x, y) test, viewer x and y, radius, and optionally a facing direction for 90- or 180-degree cones. Out: a callback for each visible cell with its x, y and distance in rows; callers typically store a visible flag per cell and a separate "seen before" flag for map memory.

## Implementation sequence

1. Mark the viewer's cell visible.
2. For each of the eight octants, call the scan with row 1, start slope 1 and end slope 0.
3. In the scan, stop at once if start slope is less than end slope. For each row out to the radius, walk the row's cells from the start side.
4. For each cell, compute its two corner slopes; skip it if it lies wholly before the light, stop the row if it lies wholly after it.
5. Mark it visible if it is within the radius.
6. Track wall runs: on the first wall cell, recurse one row out with the end slope at this cell's near edge; while on walls, keep updating the pending new start; on the first open cell after walls, set the start slope to the pending value.
7. If the row ended on a wall, stop this scan.

## Pitfalls and failure modes

Results are not symmetric: in the 9 by 6 room test below, 72 of 1,378 pairs of open cells disagree about whether they see each other, which matters if the same test is used for "can I shoot you" and "can you see me". Cells on octant borders are visited by more than one octant, so a callback that adds light (rather than setting a flag) counts them more than once. Using a circular radius test on distance squared versus the row count gives slightly different shapes; pick one and keep it. Recursion depth grows with the number of separate gaps in a row, which is fine for game-sized radii but worth knowing for huge ones.

## Performance notes

Work is close to one visit per visible cell, so cost depends on how much is visible rather than on the radius squared. Results can be cached per viewer and recomputed only when the viewer moves or a door opens. No timings were taken for this card.

## Test vectors

rot.js 2.2.1 from npm (the cited commit is the v2.2.1 tag), run on 14 Dec 2026, eight-way topology, radius 10. A room of open cells 9 wide and 6 tall inside walls (map 11 by 8), one pillar at (5, 3), viewer at (5, 5): 85 cells are reported visible; the two open cells (5, 2) and (5, 1) straight behind the pillar and the wall cell (5, 0) behind them are hidden, and every other open cell and every other wall cell is visible. Over all 1,378 pairs of the 53 open cells in that room, 72 pairs are asymmetric (one sees the other but not the reverse). In a 5 by 4 room with the viewer at (2, 1), the callback fires more than once for 16 of the 35 cells it reports, the cells on octant borders.

## Alternatives

Ray casting to every cell on the edge of the radius, which is simple but visits cells many times and leaves gaps. Permissive field of view, which Milazzo lists as symmetric with no blind corners but slow. Milazzo's own algorithm, which treats wall corners as beveled so the viewer can peek around corners and see through diagonal gaps. For 3D games, rendering a depth map from the viewer (as for shadow maps) or casting a few rays per target.

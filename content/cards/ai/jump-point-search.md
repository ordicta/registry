---
id: ai.jump-point-search
title: Jump point search
summary: Speed up A* on grids with uniform move costs by scanning in straight lines and only storing the few cells where a shortest path could change direction, while still returning a shortest path.
domain: ai
tags:
  - pathfinding
  - jump-point-search
  - a-star
  - grid
  - symmetry-pruning
status: draft
diagram:
  file: jump-point-search.svg
  alt: "Two grids with the same wall, start and goal. On the left, ordinary A* has shaded almost every cell between start and goal because it adds every neighbour to its list. On the right, jump point search scans in straight lines from the start without storing the cells it passes; it stops only at a few ringed jump points next to wall corners, where a shorter path could turn, and only those are stored. Both find the same shortest path. A side panel lists the rule: keep going straight unless a forced neighbour appears, and on a diagonal step first scan the two straight directions."
demo:
  id: jps
  animated: true
references:
  - kind: code
    repo: qiao/PathFinding.js
    commit: 2904a9afba483c02b5a61eb60fefd63e9b2db78c
    path: src/finders/JumpPointFinderBase.js
    lines:
      - 26
      - 59
    sha256: 3e35f7874933bf7ad2e32b4038e599723b52a08344b943ccf0588619aaf60fb4
    licence: MIT
    note: The outer loop is ordinary A*. Pop the open-list node with the lowest f, mark it closed, stop at the goal (expanding the jump-point path into every cell), otherwise find its successors.
  - kind: code
    repo: qiao/PathFinding.js
    commit: 2904a9afba483c02b5a61eb60fefd63e9b2db78c
    path: src/finders/JumpPointFinderBase.js
    lines:
      - 67
      - 112
    sha256: c8bb9f3fa4a3f0492b0a8daf94fde593512f0538dcf0e7a767172f372fe3d941
    licence: MIT
    note: Successors. For each pruned neighbour direction, jump to the next jump point; its cost is the octile distance from the current node, since the two cells may be far apart, and it is added or updated on the open list like any A* node.
  - kind: code
    repo: qiao/PathFinding.js
    commit: 2904a9afba483c02b5a61eb60fefd63e9b2db78c
    path: src/finders/JPFAlwaysMoveDiagonally.js
    lines:
      - 25
      - 70
    sha256: 6e4f2503df1ae4ba9aaec75d8936882bbd48c687d7d43b58acbb55dfb8b9f2de
    licence: MIT
    note: The jump. Step in one direction until a wall (no successor), the goal, or a forced neighbour (a wall beside the scan with an open cell beyond it); on a diagonal, also stop if either straight scan finds a jump point.
  - kind: code
    repo: qiao/PathFinding.js
    commit: 2904a9afba483c02b5a61eb60fefd63e9b2db78c
    path: src/finders/JPFAlwaysMoveDiagonally.js
    lines:
      - 78
      - 147
    sha256: 6756a890f4cb74d38e5e1b8dbd7d94ef413165dd21c56019e8a10118bd698361
    licence: MIT
    note: Neighbour pruning. With a parent, keep only the natural neighbours in the direction of travel plus any forced ones next to walls; the start node, which has no parent, keeps all eight.
  - kind: code
    repo: qiao/PathFinding.js
    commit: 2904a9afba483c02b5a61eb60fefd63e9b2db78c
    path: src/core/Util.js
    lines:
      - 101
      - 126
    sha256: 693aca9d2a200d8c0323ff4a05a015d4b40363e4c43c244857ddc9bde14da806
    licence: MIT
    note: Jump points can be many cells apart, so the final path is filled back in by drawing a grid line between each pair.
  - kind: doc
    title: Harabor and Grastien, Online Graph Pruning for Pathfinding on Grid Maps (AAAI 2011)
    url: https://users.cecs.anu.edu.au/~dharabor/data/papers/harabor-grastien-aaai11.pdf
  - kind: doc
    title: Harabor, Jump Point Search (blog post, 2011)
    url: https://harablog.wordpress.com/2011/09/07/jump-point-search/
related:
  - ai.navmesh-pathfinding
  - ai.flow-field-pathfinding
  - physics.spatial-hash-grid
  - voxels.dda-grid-traversal
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The grid's walkable flags and the level data behind them. The search only reads them."
  - "Movement and steering along the returned path, which follow the cells as before."
---

## Inputs and assumptions

A grid of cells, each open or blocked, where a straight move costs 1 and a diagonal move costs the square root of 2 (the paper calls this an undirected uniform-cost grid). A start cell and a goal cell. Diagonal moves are allowed. Jump point search does not work on grids where cells have different costs (mud, roads), because its pruning relies on many equal-cost paths existing.

## Reference mechanism

On an open grid there are usually many shortest paths between two cells that differ only in the order of their moves, and plain A* opens nearly all of them. Harabor and Grastien's jump point search keeps A* but changes how a node's successors are found. A node remembers the direction it was reached from, and only its natural neighbours are considered: the cell straight ahead when moving straight, and the diagonal plus its two straight parts when moving diagonally. A neighbour is forced when a wall next to the node blocks the cheaper route to it, so this node is the only good way there. From each remaining neighbour the search jumps: it keeps stepping in that direction without storing anything until it reaches a wall (nothing found), the goal, or a cell with a forced neighbour. That cell is a jump point and is the only one put on the open list. A diagonal jump also stops when either of its two straight scans finds a jump point. The paper proves this keeps the result optimal, and that it needs no preprocessing and no extra memory.

PathFinding.js implements this in a base class that runs the A* loop and four variants that differ only in their diagonal rules: always allow diagonals, never, only when no wall touches the corner, or when at most one does. This card follows the always variant. Its jump function checks the forced-neighbour patterns for straight and diagonal moves and recurses forward; its neighbour function prunes by the normalised direction from the parent. A jump point's g value adds the octile distance from the current node, because the two cells may be far apart. At the goal, the gaps between jump points are filled in with grid lines.

## Data contract

In: a grid of walkable flags, a start and a goal, and a diagonal policy. Per node: g, h, f, parent, and opened and closed flags. Out: the list of cells on a shortest path, including both ends, or an empty list. With the octile heuristic the result has the same length as A*'s.

## Implementation sequence

1. Write ordinary A* with an open list ordered by f.
2. Replace neighbour generation: with no parent, use all walkable neighbours; otherwise compute the direction of travel and keep only natural and forced neighbours.
3. Write jump(x, y, from): return nothing on a wall; return the cell if it is the goal or has a forced neighbour; on a diagonal, first run the two straight jumps and return the cell if either finds anything; otherwise step again.
4. Add each jump point with g plus the octile distance, as A* would.
5. At the goal, walk the parents and fill the gaps between jump points.
6. Pick and document the corner rule (may a diagonal move squeeze between two walls?), and keep it the same in A*, JPS and the movement code.

## Pitfalls and failure modes

Corner cutting: the always variant lets a diagonal move pass between two diagonal walls, which characters may not be able to do; PathFinding.js has separate variants for this, and the forced-neighbour rules must change with the policy. Weighted grids break the optimality argument. Recursion depth grows with the length of an open corridor, so a long straight scan on a big map can overflow a recursive implementation; iterative jumps avoid that. The heuristic must match the move costs: PathFinding.js defaults to Manhattan distance in the base class, which overestimates when diagonals are allowed, so the octile heuristic is the safe choice for optimal paths. Scans still touch many cells, so the saving is in open-list work and memory, not in cells looked at.

## Performance notes

The paper reports that jump point search speeds up A* by an order of magnitude and more on its four benchmarks: game maps from Baldur's Gate and Dragon Age, and two sets of generated maps (Adaptive Depth, 100 by 100 maps mixing rectangular rooms with an open area full of obstacles, and Rooms, 256 by 256 maps of small 7 by 7 rooms joined by random doorways). On the 12 by 7 test grid below, PathFinding.js's A* opened 66 nodes and its jump point search opened 9 for a path of the same length. No timings were taken for this card.

## Test vectors

Run with PathFinding.js at the cited commit, diagonal movement always allowed and the octile heuristic. Grid 12 wide by 7 high with a wall at x = 6 for y = 1 to 5; start (1, 3), goal (10, 3). A*: path of 10 cells, 66 nodes opened, 35 closed. Jump point search: path of 10 cells, 9 nodes opened and 9 closed, 77 cells scanned; the compressed path is (1, 3), (4, 0), (6, 0), (9, 3), (10, 3). On an empty 10 by 10 grid from (0, 0) to (9, 9): jump point search opens 2 nodes (start and goal); A* opens 44 and closes 10.

## Alternatives

Plain A* for small grids or grids with varied costs. Hierarchical pathfinding (HPA*) for very large maps, which is faster but not always optimal. Navigation meshes for open 3D worlds, which reduce the number of nodes far more than any grid method. Flow fields when many agents share one goal.

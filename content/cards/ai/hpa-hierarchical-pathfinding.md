---
id: ai.hpa-hierarchical-pathfinding
title: Hierarchical pathfinding (HPA*) with cached chunk entrances
summary: Cut long grid searches down by splitting the map into chunks, placing nodes where open gaps cross chunk borders, caching the paths between nodes inside each chunk, and searching that small node graph instead of every tile.
domain: ai
tags:
  - pathfinding
  - hpa-star
  - a-star
  - grid
  - hierarchical
status: draft
diagram:
  file: hpa-hierarchical-pathfinding.svg
  alt: Left, a 16 by 12 tile grid split into four chunks of 8 by 6 by thicker lines, with some wall tiles. Along each chunk border the open runs carry small node dots on both sides of the border, at the ends of each run and in the middle of a long run. Thin lines inside each chunk join its nodes, standing for the cached paths. A start tile in the top-left chunk and a goal tile in the bottom-right chunk are joined by a thick path that goes start to node, across borders along the node graph, then node to goal. Right, the steps of the hierarchical_pathfinding crate.
demo:
  id: hpa
  animated: true
references:
  - kind: code
    repo: mich101mich/hierarchical_pathfinding
    commit: 51d1089d9fb0be99c6b97937b4b1dc80a9a667bd
    path: src/path_cache/chunk.rs
    lines:
      - 58
      - 172
    sha256: fd8148c120b926d61ce2125af413ed8f83403d59aaf930dea73187a4cf80e93a
    licence: MIT
    note: Border nodes - walk one side of a chunk pairing each tile with the tile across the border, split it into open gaps, and put nodes at both ends of each gap, at tiles cheaper than any seen so far in it, and in the middle of gaps longer than six.
  - kind: code
    repo: mich101mich/hierarchical_pathfinding
    commit: 51d1089d9fb0be99c6b97937b4b1dc80a9a667bd
    path: src/path_cache/chunk.rs
    lines:
      - 174
      - 205
    sha256: d81862be3c0923ab2c5c9ea7d7de99f439f31655120137542fdeab245e4d3e93
    licence: MIT
    note: Intra-chunk edges - from each new node, one Dijkstra search limited to the chunk finds paths to all the other nodes in it, and each path becomes a cached graph edge.
  - kind: code
    repo: mich101mich/hierarchical_pathfinding
    commit: 51d1089d9fb0be99c6b97937b4b1dc80a9a667bd
    path: src/path_cache.rs
    lines:
      - 1441
      - 1477
    sha256: bc2c150c02b34ab9c4e2ee03c459198b948a2ee6dd7d954f3a01b4c7fb9b4618
    licence: MIT
    note: Cross-border edges - a node whose grid neighbour is also a node (the matching node on the other side of the border) gets a one-step edge to it.
  - kind: code
    repo: mich101mich/hierarchical_pathfinding
    commit: 51d1089d9fb0be99c6b97937b4b1dc80a9a667bd
    path: src/path_cache.rs
    lines:
      - 445
      - 530
    sha256: 9e07b67f86a7e2f5815f46c9c6e5bc50c85f5f389547c0f4c8c06b2ee2d28aec
    licence: MIT
    note: Query - connect start and goal to the nearest node in their chunks (falling back to a search inside the start chunk if it reaches no node), run A* on the node graph, then stitch the cached segments into one path.
  - kind: code
    repo: mich101mich/hierarchical_pathfinding
    commit: 51d1089d9fb0be99c6b97937b4b1dc80a9a667bd
    path: src/path_cache.rs
    lines:
      - 939
      - 1006
    sha256: bc7d5f82e7cc88c81831a8f1e17aa0b5013df16e2ea4dcf014bcd524d3897d33
    licence: MIT
    note: Map edits - group changed tiles by chunk and mark which chunk sides, and the matching side of the neighbouring chunk, need their nodes rebuilt.
  - kind: doc
    title: Adi Botea, Martin Müller and Jonathan Schaeffer, Near Optimal Hierarchical Path-Finding (Journal of Game Development, 2004)
    url: https://www.semanticscholar.org/paper/Near-Optimal-Hierarchical-Path-Finding-Botea-M%C3%BCller/b0f0432ba69e4d730b93a75e3d19c8e9d811efac
  - kind: doc
    title: hierarchical_pathfinding README (explanation, use case, advantages and disadvantages)
    url: https://github.com/mich101mich/hierarchical_pathfinding/blob/51d1089d9fb0be99c6b97937b4b1dc80a9a667bd/readme.md
related:
  - ai.jump-point-search
  - ai.flow-field-pathfinding
  - ai.navmesh-pathfinding
  - ai.dijkstra-safety-maps
  - engine.frame-budgeted-work
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A* on a big tile grid gets slow because the number of tiles it has to look at grows quickly with path length, and when the goal cannot be reached at all it ends up visiting every tile it can get to. Hierarchical pathfinding (HPA*, from Botea, Müller and Schaeffer's 2004 paper) trades a little path quality for a much smaller search. Inputs: a grid of fixed size where each tile has a walking cost (a negative cost means a wall), a chunk size (the crate's default is 8 tiles; its low-memory preset uses 64 and stores no tile paths), a neighbourhood rule (four or eight neighbours) with a matching heuristic, and a start and goal. It assumes the map changes rarely compared with how often paths are asked for, because changes force parts of the cache to be rebuilt.

## Reference mechanism

The cited Rust crate, hierarchical_pathfinding, builds a cache in two layers. First it cuts the grid into square chunks. For each side of a chunk that touches another chunk, it walks along the border and pairs each tile with the tile just across it. A pair is blocked if either tile is a wall. Each unbroken run of open pairs is an entrance. The crate puts a node at both ends of every entrance. By default it also adds a node at any tile inside the entrance whose combined cost (this side plus the other side) is lower than any seen so far in that entrance, and one at the middle of entrances longer than six tiles. With the perfect_paths option every tile of every entrance becomes a node, which gives optimal paths at a much higher memory cost. The paper places one or two transition points per entrance depending on its width; the crate's rule is a variation on the same idea.

Second, it connects the nodes. Inside a chunk, each new node runs one Dijkstra search, limited to the chunk's tiles, that finds paths to all the other nodes in that chunk at once. Each path found becomes an edge in the node graph, with its cost, and the tile path itself is cached if the cache_paths option is on. Across borders, a node whose neighbouring tile on the other side is also a node gets a one-step edge to it. The result is a small graph where crossing a chunk is a single edge.

A query connects the start to the nearest node in its chunk and the goal to the nearest node in its chunk (searching backwards from the goal). If the start reaches no node at all, it must be sealed inside a pocket of its chunk, so the crate searches only inside that chunk and returns whatever it finds there. Otherwise it runs A* over the node graph, then stitches the start segment, the cached edge paths and the goal segment into one path. With the default a_star_fallback option, a result whose cost is below twice the chunk size (roughly, a path shorter than two chunks) is re-checked with a plain A* on the tiles, where the cut-through-the-chunk error would be most visible. The README states the trade-off plainly: paths are slightly worse than optimal, a path is found exactly when one exists, the cache takes time to build, and any change to a tile forces its chunk's paths to be recomputed. When tiles change, the crate groups them by chunk, works out which sides of which chunks they touch (and the matching side of the neighbouring chunk), removes the nodes on those sides, rebuilds them and reconnects them.

The paper's abstract reports, on its test maps, searches up to ten times faster than a highly optimised A* with paths within one percent of optimal, and describes extending the idea to more than two levels by grouping small clusters into larger ones.

## Data contract

Grid: width x height, cost(x, y) >= 0 walkable, < 0 wall. Chunk: position, size, set of node ids, which of its four sides touch another chunk. Node: tile position, walk cost of that tile, edges to other nodes as (cost, cached tile path). Query: find_path(start, goal) returns an abstract path that expands to tiles, or nothing if no path exists. Edit: tiles_changed(list of tiles) rebuilds the affected sides.

## Implementation sequence

1. Choose a chunk size and split the grid into chunks.
2. For each chunk side that has a neighbour, find the open runs along the border and place nodes at both ends of each run, plus any extra nodes your quality rule wants.
3. Inside each chunk, run one bounded Dijkstra search per node to reach all other nodes in that chunk and store the costs (and optionally the tile paths) as edges.
4. Link each border node to its partner on the other side with a one-step edge.
5. For a query, connect the start and goal to the nodes of their chunks; handle the case where the start is sealed inside its chunk.
6. Run A* on the node graph and expand the result into tiles; segments whose tile paths were not cached are resolved as the caller walks them.
7. When tiles change, rebuild only the nodes and edges of the chunk sides they touch.

## Pitfalls and failure modes

Paths hug entrance nodes, so they can bend towards a node and away again instead of cutting straight across a chunk; a smoothing pass or a short final A* near the start helps. Too few nodes per entrance makes paths worse, and too many makes the graph and the cache build bigger. Large open areas with many entrances per chunk side produce many nodes and many intra-chunk edges (every node is joined to every other node it can reach in the chunk, so the count grows with the square of the nodes). Changing one tile on a chunk border rebuilds both chunks' sides, so frequent edits, for example doors opening every second, are expensive unless handled separately. Units of different sizes or movement types need separate caches. The crate's docs warn that keeping a path after the grid changes, or resolving it with a different cost function, gives wrong results or panics, so stored paths must be thrown away after an edit. Costs here are per tile, not per move, which the README calls out as part of the intended use case.

## Performance notes

The cost moves from query time to build and edit time. A query touches the start and goal chunks tile by tile and the rest only as graph nodes. The cited crate offers a parallel build (one task per chunk) behind a feature flag. The only measured figures found are those in the paper's abstract; no timings were taken for this card.

## Test vectors

JavaScript port of the cited border rule (calculate_side_nodes without perfect_paths), run on 15 Dec 2026, with tile indices along one chunk side. A side of 12 tiles, all with cost 1 on both sides of the border except a wall at index 4: the open runs are 0 to 3 and 5 to 11, and the nodes are at 0, 3, 5, 8 and 11 (8 is the middle of the seven-tile run). A side of 6 tiles with (this side, other side) costs (2,2), (2,2), (1,2), (2,2), (1,1), (2,2): one run of six; the ends 0 and 5 have combined cost 4; index 2 (cost 3) and index 4 (cost 2) are each cheaper than any seen before them, so the nodes are 0, 2, 4 and 5; the run is not longer than six, so no middle node is added.

## Alternatives

Plain A* for small maps or when optimal paths matter. Jump point search for uniform-cost grids, which skips symmetric paths without any precomputation. Navigation meshes for open 3D worlds. Flow fields when many units share one goal. Landmark (ALT) heuristics or contraction hierarchies when the map is static and memory allows bigger precomputed tables.

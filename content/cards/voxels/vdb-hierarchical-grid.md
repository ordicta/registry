---
id: voxels.vdb-hierarchical-grid
title: VDB hierarchical sparse voxel grid
summary: Store a huge, mostly empty voxel volume as a shallow tree of fixed-size blocks (a root map, two dense child tables and 8x8x8 leaves) where any slot can hold one constant tile value, so lookups are a few shifts.
domain: voxels
tags:
  - sparse-volume
  - voxel-storage
  - vdb
  - bitmask
  - level-sets
status: draft
diagram:
  file: vdb-hierarchical-grid.svg
  alt: "Left, the four levels of a standard VDB tree: a root table of keys, an upper internal node (4096 voxels per side, 32 by 32 slots), a lower internal node (128 per side, 16 by 16 slots) and an 8 by 8 leaf. Some slots hold child pointers, shown with arrows to the next level, others hold one tile value, shown as filled squares. Below, the bits of one x coordinate split into the parts each level uses. Right, the lookup steps: root key by masking, slot index by shifting at each level, and a tile ends the walk early."
demo:
  id: vdbtree
  animated: true
references:
  - kind: code
    repo: AcademySoftwareFoundation/openvdb
    commit: 90212f3554cfb12f8ba87060ffeb39ea336b0471
    path: openvdb/openvdb/tree/Tree.h
    lines:
      - 1070
      - 1077
    sha256: b6de8f064b8f38f2c6f21ba9472af1ccc00b3aa1c5277a9e11f85bbd56016fdd
    licence: Apache-2.0
    note: Tree4 - the standard configuration, a root over two internal node levels over leaves, with log2 sizes 5, 4 and 3 per axis by default (so 32, 16 and 8 slots per side).
  - kind: code
    repo: AcademySoftwareFoundation/openvdb
    commit: 90212f3554cfb12f8ba87060ffeb39ea336b0471
    path: openvdb/openvdb/tree/InternalNode.h
    lines:
      - 3280
      - 3285
    sha256: 4a8e0ae7b9dad28702d3940895187c43885fad75dc3359fd099bdbb5f575b808
    licence: Apache-2.0
    note: coordToOffset - masks each coordinate to the node's extent, shifts away the bits that belong to the child levels and packs x, y, z into one slot index (x most significant).
  - kind: code
    repo: AcademySoftwareFoundation/openvdb
    commit: 90212f3554cfb12f8ba87060ffeb39ea336b0471
    path: openvdb/openvdb/tree/InternalNode.h
    lines:
      - 1781
      - 1786
    sha256: 5921b85e29d0260db2b4e29071171c2e7b1dcd30260913bc4805aba4fff7e1bf
    licence: Apache-2.0
    note: getValue - if the child mask bit for the slot is off, the slot's stored tile value is the answer; otherwise the read recurses into the child node.
  - kind: code
    repo: AcademySoftwareFoundation/openvdb
    commit: 90212f3554cfb12f8ba87060ffeb39ea336b0471
    path: openvdb/openvdb/tree/InternalNode.h
    lines:
      - 1931
      - 1946
    sha256: acd43707dd3ebd5c87dd5bdca9692ce8154b9b8a000b6e105f7f4667e55f92e3
    licence: Apache-2.0
    note: setValueOn - writing into a slot that holds a tile only builds a child when the tile is inactive or holds a different value; the new child starts filled with the tile's value and active state.
  - kind: code
    repo: AcademySoftwareFoundation/openvdb
    commit: 90212f3554cfb12f8ba87060ffeb39ea336b0471
    path: openvdb/openvdb/tree/RootNode.h
    lines:
      - 953
      - 953
    sha256: 31fe34328b259768ad31d9bc2c2337b40721a0a44b3fd37e2660631b4706f0a5
    licence: Apache-2.0
    note: coordToKey - the root's map key is the coordinate (relative to the root origin) with the low bits covered by one upper internal node cleared.
  - kind: doc
    title: Ken Museth, VDB - High-resolution sparse volumes with dynamic topology (ACM Transactions on Graphics, 2013)
    url: https://doi.org/10.1145/2487228.2487235
  - kind: doc
    title: OpenVDB documentation, overview
    url: https://www.openvdb.org/documentation/doxygen/overview.html
related:
  - voxels.sparse-voxel-octree-traversal
  - voxels.sparse-brick-map
  - voxels.sparse-voxel-dag
  - voxels.wide-64-tree
  - voxels.morton-codes
  - voxels.palette-compression
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Integer voxel coordinates that can be anywhere in a very large signed range, one value per voxel (a float distance, a density, a material id), and a "background" value that every untouched voxel reads as. Most of the space is background or a constant region, and the interesting voxels sit near surfaces or in clouds. VDB was introduced by Ken Museth for film effects and is the format behind OpenVDB; it suits games that keep big editable volumes such as destructible terrain, smoke or signed distance fields.

## Reference mechanism

OpenVDB's standard tree has four levels. At the top is a root node holding an ordered map. Its key is the voxel coordinate with the low 12 bits of each axis cleared, so each entry covers a cube 4096 voxels wide; because it is a map rather than an array, the grid has no fixed bounds and negative coordinates work. Each root entry is either an upper internal node or a single tile value.

An upper internal node is a dense table of 32 x 32 x 32 slots, each slot covering 128 voxels per side. A lower internal node is a dense table of 16 x 16 x 16 slots, each covering 8 voxels per side. A leaf is a dense 8 x 8 x 8 block of actual voxel values. Every internal slot stores either a pointer to a child or a tile value, and a child mask bit per slot says which. A second bit mask per node marks values as active or inactive, which lets tools iterate only over the voxels that matter.

To read a voxel, OpenVDB masks the coordinate to the node's extent, shifts out the bits that belong to lower levels, and packs the three remaining small numbers into one slot index with x in the high bits. If the child bit is off, the stored tile is the answer and the walk stops early; otherwise it moves down. Writing a voxel into a tile region first replaces the tile with a child node filled with the tile's value, but only when the new value or active state differs, so uniform regions stay as single tiles. Because the shape of the tree is fixed and shallow, every lookup costs the same few shifts and pointer hops, unlike an octree whose depth depends on the data.

## Data contract

In: integer coordinates (x, y, z) and values of one type. Out: the voxel value and its active flag; untouched voxels return the background. Fixed per tree: the log2 size of each level (5, 4 and 3 in the standard tree), giving leaves of 512 voxels, lower nodes of 4096 slots and upper nodes of 32768 slots. Each internal node stores one slot array of child-or-value unions plus a child mask and an active mask; each leaf stores its 512 values plus an active mask.

## Implementation sequence

1. Pick the log2 size per level; derive each level's total span (3, then 3+4 = 7, then 7+5 = 12 bits per axis).
2. Root: a hash or ordered map keyed by the coordinate with the low 12 bits of each axis cleared; each entry is a child pointer or a tile with an active flag.
3. Internal node: an array of unions (child pointer or value), a child bit mask and an active bit mask, both one bit per slot.
4. Slot index: for each axis take (coord AND (span - 1)) shifted right by the child span, then combine as (x << 2n) + (y << n) + z, where n is the node's log2 size.
5. Read: walk down, stopping at the first tile or at a leaf.
6. Write: walk down; at a tile that differs from the new value, allocate a child filled with the tile value, then continue.
7. Optionally prune: after edits, collapse any child whose voxels are all equal and share one active state back into a tile.
8. Cache the last leaf and internal nodes used (OpenVDB's value accessors do this) so neighbouring lookups skip the top of the tree.

## Pitfalls and failure modes

Do not use a plain integer divide to split negative coordinates; the bit masks and the cleared-bits root key are what make negative space work. Writing one voxel into a large constant tile allocates a whole chain of nodes down to a leaf, so scattered single-voxel edits cost far more memory than their size suggests. Forgetting to prune after an operation leaves many fully uniform leaves in memory. The tree is not thread safe for structural writes; build per thread and merge, or allocate nodes up front. The internal nodes are big (an upper node's slot table alone has 32768 entries), so the format pays off only for large volumes.

## Performance notes

A random read costs a map lookup at the root and up to three array lookups, each a handful of shifts and masks. Neighbouring reads are cheaper through a cached accessor. Memory is roughly proportional to the number of touched leaves (512 values each) plus one internal node per occupied 128-wide and 4096-wide region. No timings were taken for this card.

## Test vectors

Computed with the standard 5-4-3 layout and the root origin at zero. For voxel (1003, 2005, 3007): the leaf index is 3 x 64 + 5 x 8 + 7 = 239, the lower internal slot is 13 x 256 + 10 x 16 + 7 = 3495, the upper internal slot is 7 x 1024 + 15 x 32 + 23 = 7671, and the root key is (0, 0, 0). For voxel (-1, 0, 5000) the root key is (-4096, 0, 4096). One leaf holds 512 voxels, and one upper node spans 4096 voxels per side.

## Alternatives

A sparse voxel octree adapts its depth to the data and suits ray tracing, but lookups cost more steps. A flat brick map (a hash of fixed bricks) is simpler and fine when the volume is bounded. Sparse voxel DAGs share identical subtrees for static, highly repetitive scenes. NanoVDB packs the same tree into one linear buffer for read-only use on the GPU.

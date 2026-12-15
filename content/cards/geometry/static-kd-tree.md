---
id: geometry.static-kd-tree
title: Static k-d tree in flat arrays for 2D point queries
summary: Index fixed 2D points by sorting them in place around medians, alternating x and y, so the tree lives in two flat typed arrays with no node objects; box and radius queries walk that layout with a small stack.
domain: geometry
tags:
  - spatial-index
  - k-d-tree
  - nearest-neighbours
  - range-query
  - typed-arrays
status: draft
diagram:
  file: static-kd-tree.svg
  alt: Left, a square of scattered points split by a vertical line at the median x, then each half split by a horizontal line at its own median y, then again by vertical lines, with small leaf boxes of a few points each. A query rectangle overlaps some of the cells; the cells it overlaps are outlined and the points inside it are highlighted. Below, the same points as one flat array of ids and one of coordinates, with brackets showing that the middle element of each range is the split and the halves to its left and right are the two children. Right, the steps of kdbush.
demo:
  id: kdbush
  animated: true
references:
  - kind: code
    repo: mourner/kdbush
    commit: a54aba994dd208665e71875e083407959c5d4617
    path: index.js
    lines:
      - 54
      - 94
    sha256: 04252fd8111654459bb4d010b6d6f40f8e2aa63ca0ad8ef174f67e864961328a
    licence: ISC
    note: Constructor - one buffer holding an 8-byte header (magic byte, version and coordinate type, node size, item count), the id array (16-bit when there are fewer than 65536 points, else 32-bit), padding to 8 bytes and the coordinate array, so the whole index can be sent to a worker or saved as is.
  - kind: code
    repo: mourner/kdbush
    commit: a54aba994dd208665e71875e083407959c5d4617
    path: index.js
    lines:
      - 102
      - 108
    sha256: 66a000334a077764148d1650fc6cf0a0d669533ff9415fd7de7810ced76b9dcf
    licence: ISC
    note: add - append x and y to the coordinate array and record the item's own index as its id.
  - kind: code
    repo: mourner/kdbush
    commit: a54aba994dd208665e71875e083407959c5d4617
    path: index.js
    lines:
      - 113
      - 123
    sha256: d1f4be31d0dedcb26b2339afb6d1a9c5ffca44e65a19000e02119772385ba728
    licence: ISC
    note: finish - check the expected number of points was added, then k-d sort both arrays starting on the x axis.
  - kind: code
    repo: mourner/kdbush
    commit: a54aba994dd208665e71875e083407959c5d4617
    path: index.js
    lines:
      - 265
      - 277
    sha256: d537e435453fc4a54e06c4126be0ae5d030b576fb2c7a4a6282c824b21b080a2
    licence: ISC
    note: sort - stop once a range is no bigger than the node size, otherwise select the median into the middle slot on the current axis and recurse into both halves on the other axis.
  - kind: code
    repo: mourner/kdbush
    commit: a54aba994dd208665e71875e083407959c5d4617
    path: index.js
    lines:
      - 289
      - 327
    sha256: 5881c7e559f0b15aa9349f2425883f12d2136c2f5931e6bf3d6f9db47eb15539
    licence: ISC
    note: select - Floyd-Rivest selection, which narrows big ranges by sampling before partitioning, so the k-th smallest item lands at position k with smaller items before it and larger after, without fully sorting.
  - kind: code
    repo: mourner/kdbush
    commit: a54aba994dd208665e71875e083407959c5d4617
    path: index.js
    lines:
      - 133
      - 181
    sha256: a3295b9a203508031c74d05bd715d10e1bf0ff00f096fb9bd3cbcf99a33a45bf
    licence: ISC
    note: range - an explicit stack of (left, right, axis) triples; small ranges are scanned linearly, otherwise the middle point is tested and only the halves the query box can reach are pushed.
  - kind: code
    repo: mourner/kdbush
    commit: a54aba994dd208665e71875e083407959c5d4617
    path: index.js
    lines:
      - 207
      - 254
    sha256: eaff0f967dc4ec65519ae1d544b5dde459f9fcca8124ab024d18c6bdc055bb06
    licence: ISC
    note: withinInto - the same walk for a circle, comparing squared distances and writing matches into a caller-supplied array so the query does not allocate.
  - kind: doc
    title: k-d tree (Wikipedia)
    url: https://en.wikipedia.org/wiki/K-d_tree
  - kind: doc
    title: Floyd-Rivest algorithm (Wikipedia)
    url: https://en.wikipedia.org/wiki/Floyd%E2%80%93Rivest_algorithm
  - kind: doc
    title: kdbush repository and README
    url: https://github.com/mourner/kdbush
related:
  - physics.spatial-hash-grid
  - physics.dynamic-aabb-tree
  - geometry.bvh-build-traverse
  - procedural.poisson-disk-sampling
  - networking.interest-management
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A set of 2D points that does not change once built: trees and rocks scattered over a map, spawn points, map labels, resource nodes, or a snapshot of unit positions rebuilt every few frames. Queries ask which points lie inside a box or within a radius of a position. A k-d tree splits space in half again and again, alternating between the x and y axes, so a query only visits the parts of space it touches. This version gives up insertion and deletion after building in exchange for a very compact, fast index with no per-node objects.

## Reference mechanism

kdbush, a small library by Vladimir Agafonkin, stores everything in one buffer: a short header, an id array and a coordinate array with x and y interleaved. Points are added in order; each gets its own position as its id. Building is a recursive in-place sort. For a range of the arrays, if its last index minus its first is at most the node size (64 by default), so it holds at most node size + 1 points, it is left as a leaf. Otherwise the middle index is chosen and a selection algorithm rearranges the range so the point with the median coordinate on the current axis sits in the middle slot, everything smaller before it and everything larger after. The two halves are then processed on the other axis. The tree's shape is implied by the index arithmetic: the middle of any range is that node's split point and the halves are its children, so no pointers are stored.

Selection uses the Floyd-Rivest algorithm, which for ranges bigger than 600 items first recurses on a small sample to bring the bounds close to the answer and then does a partition, which needs fewer comparisons on average than plain quickselect on large inputs.

A query keeps a small stack of (left, right, axis) triples, starting with the whole array on the x axis. Leaf-sized ranges are scanned item by item. Otherwise the middle point is tested against the query, and each half is pushed only if the query can reach it: the left half if the query's minimum on this axis is at most the split coordinate, the right half if the query's maximum is at least it. Radius queries do the same with the circle's bounding interval on each axis and test squared distance. The stack is a shared fixed-size typed array sized for the deepest possible tree, so queries do not allocate apart from the result.

## Data contract

Build: number of points, node size (2 to 65535, default 64), coordinate array type (default 64-bit floats), then exactly that many add(x, y) calls and finish(). Query: range(minX, minY, maxX, maxY) or within(x, y, r), returning ids, which are the order the points were added in; withinInto writes into a supplied array and returns the count. The buffer can be passed to a worker or stored, and rebuilt with KDBush.from.

## Implementation sequence

1. Allocate one buffer for the header, ids (16-bit when under 65536 points) and interleaved coordinates.
2. Add every point, storing its position as the id.
3. Recursively, for each range bigger than the node size: select the median on the current axis into the middle slot, moving ids along with coordinates; recurse on both halves with the other axis.
4. To query, push (0, n - 1, x axis) onto a stack.
5. Pop a range; if it is leaf-sized, test every point in it.
6. Otherwise test the middle point and push each half the query interval overlaps, switching axis.
7. Repeat until the stack is empty; map ids back to your objects.

## Pitfalls and failure modes

The index is static: moving points means rebuilding, which is fine for a few thousand points per frame but not for millions. finish() throws if fewer or more points were added than declared. Results come out in tree order, not by distance; for the nearest point, sort the results of a radius query by distance or use a k-nearest-neighbour search, which kdbush does not provide. Many identical coordinates make the split less useful, though results stay correct. Using 32-bit floats for coordinates saves memory but loses precision for large world coordinates. The node size trades build and query time: small nodes mean a deeper tree and more stack work, large nodes mean more linear scanning.

## Performance notes

Building is roughly n log n for the recursive selection. Memory for 10,000 points with 64-bit coordinates is 180,008 bytes (see the test vectors): 8 header bytes, 20,000 bytes of 16-bit ids and 160,000 bytes of coordinates. Queries visit only the cells the shape overlaps plus the leaves along its edge. No timings were taken for this card.

## Test vectors

Run on 15 Dec 2026 with kdbush index.js at the pinned commit (Node). Five points (1,1), (5,2), (3,8), (9,9), (7,4) with node size 2: after finish() the ids are ordered 0, 2, 1, 3, 4 with (5, 2) in the middle slot as the x median; range(2, 1, 8, 5) returns ids 1 and 4; within(5, 5, 3) returns ids 1 and 4. 10,000 seeded random points in a 100 by 100 square: range(20, 30, 30, 40) returns 106 points and within(50, 50, 5) returns 93, both equal to a brute-force count; the ids use Uint16Array and the buffer is 180,008 bytes. An index declared for 70,000 points uses Uint32Array ids.

## Alternatives

A uniform grid or spatial hash, which handles moving points with cheap updates and is often best when query sizes are similar. A dynamic AABB tree or R-tree (RBush, by the same author, which the README compares it with) for boxes rather than points and for frequent inserts and removals. Flatbush, a packed static R-tree for rectangles in the same flat-array style. A BVH for ray queries against geometry.

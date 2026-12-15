---
id: voxels.morton-codes
title: Morton codes (Z-order curve)
summary: Turn a 3D grid position into one number by interleaving the bits of x, y and z, so cells that are close in space are usually close in memory too.
domain: voxels
tags:
  - z-order
  - space-filling-curve
  - bit-interleaving
  - memory-layout
  - bvh
status: draft
diagram:
  file: morton-codes.svg
  alt: "Left: the bits of x, y and z written out and interleaved into one Morton code, z bit then y bit then x bit for each level. Right: an 8 by 8 grid with the Z-shaped path that visits cells in increasing Morton order, showing four 2 by 2 blocks nested inside each 4 by 4 block, so nearby cells get nearby numbers."
demo:
  id: morton
  animated: true
references:
  - kind: code
    repo: Forceflow/libmorton
    commit: 1ac6131ad153f64c93a8dcb76dc5bbdc515ba7ee
    path: include/libmorton/morton3D.h
    lines:
      - 99
      - 120
    sha256: 3d9b61aecfade0e62f4c5bc0f5e2c704eae818958dc0b2c7549717feaa235430
    licence: MIT
    note: Magic-bits encode. Spreads each coordinate's bits two apart with shift-and-mask steps, then ORs x, y shifted by 1 and z shifted by 2.
  - kind: doc
    title: Karras, Thinking Parallel, Part III - Tree Construction on the GPU (NVIDIA technical blog)
    url: https://developer.nvidia.com/blog/thinking-parallel-part-iii-tree-construction-gpu/
  - kind: doc
    title: Baert, Morton encoding/decoding through bit interleaving - implementations
    url: https://www.forceflow.be/2013/10/07/morton-encodingdecoding-through-bit-interleaving-implementations/
related:
  - voxels.sparse-voxel-octree-traversal
  - voxels.sparse-brick-map
  - geometry.bvh-build-traverse
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Coordinates outside the supported range (2^21 per axis for 64-bit), which need a different key."
  - "Code that iterates in x, y, z order on purpose, which keeps its order."
---

## Inputs and assumptions

Integer grid coordinates: voxel or brick indices, or points quantised to a fixed-point grid. With 64-bit codes, 21 bits per axis fit; with 32-bit codes, 10 bits per axis. Used to lay out voxel chunks and bricks so neighbours share cache lines, to sort objects before building a BVH or octree, and as keys for sparse voxel hash maps.

## Reference mechanism

Write x, y and z in binary. Insert two empty bits after every bit of each coordinate, then interleave them: bit i of x goes to bit 3i, bit i of y to 3i + 1, bit i of z to 3i + 2. Stepping through the codes in increasing order walks the Z-order curve, which visits a 2x2x2 block completely before moving on, then a 4x4x4 block, and so on. Karras' NVIDIA article uses exactly this to sort objects so that ones close in space end up close in the hierarchy.

libmorton's "magic bits" encode spreads bits without a loop. The value is masked to the usable bits, then for 64-bit codes OR'd with itself shifted by 32 and masked, then by 16, 8, 4 and 2, each time with a mask that keeps the bits in their new positions. The three spread values are combined as x | y << 1 | z << 2. libmorton also has lookup-table and BMI2 (pdep/pext) versions; Baert's article compares the methods.

## Data contract

In: three unsigned integers below 2^21 (64-bit) or 2^10 (32-bit). Out: one unsigned integer. Decode is the reverse (compact every third bit). The first three bits of a code are the child index within the parent 2x2x2 block, the next three the parent's index in its parent, and so on, which is why the code doubles as an octree path.

## Implementation sequence

1. Quantise positions to integers in range (for BVH builds, scale the scene bounds to [0, 1) and multiply by 2^10 or 2^21).
2. Spread each coordinate's bits with the shift-and-mask sequence (or a 256-entry table, or pdep on CPUs with BMI2).
3. Combine with shifts of 0, 1 and 2.
4. Sort by code (radix sort on the GPU) or use the code as an array index or hash key.

## Pitfalls and failure modes

Coordinates above the bit budget silently lose their high bits; clamp first. Negative coordinates need an offset. Z-order has jumps: two cells side by side across a big block edge can be far apart in the order, so it improves locality on average, not always. Hilbert curves have no jumps but cost more to compute. Duplicate codes (two objects in one cell) need a tie-break, such as appending the object index, when building trees.

## Performance notes

The magic-bits path is a handful of shifts, ORs and ANDs per axis with no memory reads. Tables trade memory reads for fewer operations. No measured numbers were taken for this card.

## Test vectors

3D: (1, 0, 0) -> 1, (0, 1, 0) -> 2, (0, 0, 1) -> 4, (1, 1, 1) -> 7, (2, 0, 0) -> 8, (5, 3, 1) -> 87.

## Alternatives

Plain row-major (x + y * w + z * w * h): simplest, poor locality along z. Hilbert curve: better locality, more work. Tiled layouts (bricks of 8^3 in row-major order inside) for GPU textures.

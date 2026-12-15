---
id: voxels.sparse-voxel-octree-traversal
title: Sparse voxel octree ray casting
summary: Cast rays through an octree that only stores occupied children, using a small stack to pop back up after a miss.
domain: voxels
tags:
  - octree
  - svo
  - ray-tracing
  - gpu
status: draft
diagram:
  file: sparse-voxel-octree-traversal.svg
  alt: "Left: a square split as a quadtree (2D slice of an octree), only occupied children subdivided, with a ray passing through. Right: one node stores an 8-bit child mask and a pointer to its packed children; traversal pushes the parent on a stack when it descends and pops when the ray leaves."
references:
  - kind: code
    repo: AdamYuan/SparseVoxelOctree
    commit: eaa4319c166184654055fa0d9a1859549a3244eb
    path: shader/octree.glsl
    lines:
      - 12
      - 72
    sha256: 63eab5a43e3d783bb990707cab021d7c0b73ffdc36cbf1f9606a3ddda72e3bcc
    licence: MIT
    note: GLSL port of the Laine and Karras traversal with a per-scale parent stack.
  - kind: doc
    title: Efficient Sparse Voxel Octrees, NVR-2010-001 (Laine and Karras, 2010)
    url: https://users.aalto.fi/~laines9/publications/laine2010tr1_paper.pdf
related:
  - voxels.wide-64-tree
  - voxels.dda-grid-traversal
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-13
leave_alone:
  - "The octree build step and node format. Traversal reads them."
  - "Shading, which receives the same hit position and leaf payload."
---

## Inputs and assumptions

Scene normalised into a cube, commonly [1,2) so float exponent bits encode the level. Each node stores a child mask and a pointer to its packed children.

## Reference mechanism

The ray is mirrored so all direction components are negative, which turns child order into a fixed pattern. At each node the code finds the child cell the ray is in. If that child exists it pushes the parent onto a stack indexed by scale and descends. If not it advances to the next sibling along the ray. When the ray leaves the parent it pops to the highest level whose cell the new position differs in, found from the differing bits of the position.

## Data contract

In: ray origin and direction inside the unit cube. Out: hit position, leaf payload (colour, normal) and iteration count. Node: 8-bit child mask plus child pointer.

## Implementation sequence

1. Normalise the scene to [1,2)^3.
2. Mirror the ray to a negative octant and record the mirror mask.
3. Loop push, advance and pop with a stack of depth equal to the tree height.
4. Unmirror the hit position and normal.

## Pitfalls and failure modes

Float precision limits depth to about 23 levels. Very thin features alias at distance without a level-of-detail cut. The mirroring trick must be undone for normals.

## Performance notes

The paper reports results per scene on 2010 GPUs; count iterations per pixel on your own scenes rather than trusting them.

## Test vectors

None yet.

## Alternatives

A 64-ary tree halves depth and uses popcount for child lookup. A DAG deduplicates repeated subtrees.

---
id: geometry.mesh-simplification
title: Quadric error mesh simplification
summary: Collapse edges in order of least geometric error, measured with quadrics, while protecting borders and seams, to build levels of detail.
domain: geometry
tags:
  - lod
  - simplification
  - quadrics
status: draft
diagram:
  file: mesh-simplification.svg
  alt: "Before: a fan of triangles around edge a to b. After: vertex a is collapsed into b and the two triangles sharing the edge disappear. Each vertex carries a quadric, the sum of its planes' squared-distance matrices; the collapse with the lowest error goes first, and border vertices are locked."
references:
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/simplifier.cpp
    lines:
      - 704
      - 719
    sha256: 02ed2e7f7f9efc63941f4d545c4df74a233f91ffbb583007b20ce305489e5f78
    licence: MIT
    note: Quadric accumulation used to measure collapse error.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/simplifier.cpp
    lines:
      - 368
      - 428
    sha256: 2f340b62d81d3c32d964891e189087c3f7d3d07cd7fa221174ddde0baa16998a
    licence: MIT
    note: Marks border, seam and locked vertices that must not move freely.
  - kind: doc
    title: Surface Simplification Using Quadric Error Metrics (Garland and Heckbert, 1997)
    url: https://www.cs.cmu.edu/~garland/Papers/quadrics.pdf
related:
  - geometry.meshlet-building
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Indexed mesh, target index count, target error.

## Reference mechanism

Each vertex gets a quadric: the sum of squared-distance matrices of its triangles' planes. The cost of collapsing edge (a,b) into b is the quadric error at b. Collapses are applied cheapest first, rejecting those that flip triangles or move border and seam vertices off their edges.

## Data contract

In: indices, positions, target count, max error. Out: new indices and the achieved error (in mesh units, scaled).

## Implementation sequence

1. Build adjacency and classify vertices.
2. Compute quadrics.
3. Rank collapses.
4. Apply in passes until target is met.

## Pitfalls and failure modes

UV seams and normals need attribute-aware quadrics. Very small targets break topology.

## Performance notes

Runs offline or at load.

## Test vectors

None yet.

## Alternatives

Voxel-based remeshing for distant LOD.

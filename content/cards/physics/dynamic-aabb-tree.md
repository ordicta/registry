---
id: physics.dynamic-aabb-tree
title: Dynamic AABB tree broad phase
summary: Keep moving objects' fattened bounding boxes in a balanced binary tree, inserting each new leaf next to the sibling that grows the tree least.
domain: physics
tags:
  - broad-phase
  - bvh
  - collision
status: draft
diagram:
  file: dynamic-aabb-tree.svg
  alt: Fattened bounding boxes A, B and C in a binary tree. A new leaf D is inserted next to the sibling that increases the total internal node area least, found by a branch-and-bound search; then the tree is rebalanced with rotations up the path.
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/dynamic_tree.c
    lines:
      - 258
      - 358
    sha256: eb283eb8f96e8eeeaf94d6699bad5382825d544f6aadf8a3540cf7a5a7aa93de
    licence: MIT
    note: Branch-and-bound search for the cheapest insertion sibling by surface area cost.
  - kind: doc
    title: Dynamic Bounding Volume Hierarchies (Erin Catto, GDC 2019)
    url: https://box2d.org/files/ErinCatto_DynamicBVH_GDC2019.pdf
related:
  - physics.contact-solver
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
leave_alone:
  - "The narrow phase and contact generation. The tree only returns candidate pairs."
  - "Object shapes and transforms. The tree stores fattened boxes and leaves the bodies untouched."
---

## Inputs and assumptions

Proxy AABBs, enlarged by a margin so small motions do not need updates.

## Reference mechanism

Insertion searches for the sibling minimising the total increase in internal node area (the surface area heuristic), using a lower bound to prune branches. After insertion, rotations are applied up the path to reduce cost. Moved proxies are removed and reinserted only when they leave their fattened box. Pair finding queries the tree with each moved proxy.

## Data contract

Node: AABB, parent, children or proxy id, height. Query: AABB -> overlapping proxy ids.

## Implementation sequence

1. Fatten AABBs.
2. Insert with best-sibling search.
3. Rotate to rebalance.
4. Query moved proxies for pairs.

## Pitfalls and failure modes

Too small a margin causes constant reinsertion; too large creates false pairs.

## Performance notes

Insert and query are about O(log n) for balanced trees.

## Test vectors

None yet.

## Alternatives

Sort and sweep; uniform grids for similar-sized objects.

---
id: voxels.sparse-voxel-dag
title: Sparse voxel DAG with editable hashing
summary: Merge identical subtrees of a voxel octree into one, and keep it editable by storing nodes in a hash table.
domain: voxels
tags:
  - dag
  - compression
  - editing
status: draft
diagram:
  file: sparse-voxel-dag.svg
  alt: "Left: a tree with two identical subtrees. Right: the same data as a directed acyclic graph where the identical subtree is stored once and both parents point to it. An edit rebuilds only the path from the changed leaf to a new root."
references:
  - kind: code
    repo: Phyronnaz/HashDAG
    commit: efd7d5d869a687a56a12bff890cdbd32163fe6d3
    path: src/dags/hash_dag/hash_dag.h
    lines:
      - 20
      - 60
    sha256: 0a3a620292e0ded75a6a6aa555b24db3b10df95095c03298c605b3c60528dc80
    licence: MIT
    note: HashDAG edit and undo structures in the main header.
  - kind: doc
    title: High Resolution Sparse Voxel DAGs (Kampe, Sintorn and Assarsson, 2013)
    url: https://www.cse.chalmers.se/~uffe/HighResolutionSparseVoxelDAGs.pdf
related:
  - voxels.sparse-voxel-octree-traversal
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: orvydra-research-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Geometry only (occupancy). Colours or materials are stored separately because they break sharing.

## Reference mechanism

Build an octree bottom-up. Hash each node by its child pointers; identical nodes get the same id, so repeated structure is stored once. HashDAG keeps the hash table at runtime so an edit rebuilds only the path from the changed leaf to the root, reusing every unchanged node.

## Data contract

Node: child mask plus pointers to unique children. Edit: a shape and a value; output a new root id.

## Implementation sequence

1. Voxelise into leaves of 4x4x4.
2. Hash and dedupe level by level.
3. Trace like an octree.
4. For edits, rebuild the root path and garbage-collect unreachable nodes later.

## Pitfalls and failure modes

Attributes destroy sharing. Garbage collection is needed after many edits.

## Performance notes

The 2013 paper reports large memory reductions on static scenes; results depend on repetition in the data.

## Test vectors

None yet.

## Alternatives

Plain octree when data rarely repeats.

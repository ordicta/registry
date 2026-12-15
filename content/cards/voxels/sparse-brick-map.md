---
id: voxels.sparse-brick-map
title: Sparse brick map with masks
summary: "A two-level grid: coarse sectors point at small bricks that are only allocated where there is geometry, with bit masks for fast empty tests."
domain: voxels
tags:
  - brickmap
  - streaming
  - ray-tracing
status: draft
diagram:
  file: sparse-brick-map.svg
  alt: A coarse grid of sectors where only some cells hold allocated bricks. One brick is zoomed to show its voxel mask. A ray takes large steps through empty sectors and small steps inside bricks; an unloaded brick sends a streaming request.
references:
  - kind: code
    repo: dubiousconst282/VoxelRT
    commit: e605812840a9f6abbadf84a436f8602e2972ee43
    path: src/VoxelRT/Shaders/Backends/XBrickMap/Map.slang
    lines:
      - 70
      - 120
    sha256: 29e94d6b6906f23840432f3e4bafb6dc248d3934fb5c3766a3ecd52494e05749
    licence: MIT
    note: Sector and brick masks, address lookup and coarse stepping.
related:
  - voxels.wide-64-tree
  - voxels.distance-field-skipping
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-13
leave_alone:
  - "Material ids and voxel meaning. The brick map changes storage, not content."
  - "Ray traversal's hit format, which shading reads."
---

## Inputs and assumptions

World split into sectors of 4x4x4 bricks, each brick 4x4x4 voxels (VoxelRT layout). Empty bricks have address 0.

## Reference mechanism

A sector stores a 64-bit mask of which bricks exist and a base address. A brick stores a 64-bit voxel mask. Rays step with DDA at sector, brick or voxel size depending on which mask bit is clear, so empty space is crossed in big jumps. Unloaded bricks raise a request so the CPU can stream them in.

## Data contract

Sector: allocation mask (u64), base address. Brick: voxel mask (u64) plus material ids. Request queue: brick positions needing upload.

## Implementation sequence

1. Allocate bricks from a pool on edit or load.
2. Keep masks in sync with brick contents.
3. Hierarchical DDA: choose step size from the first clear mask level.
4. Feed misses on unloaded bricks back to a streaming queue.

## Pitfalls and failure modes

Pool fragmentation after many edits. Requests must be de-duplicated per frame (the reference uses one lane per wave).

## Performance notes

Edits are cheap because only one brick and its sector mask change.

## Test vectors

None yet.

## Alternatives

Tree64 for deeper sparsity; flat grid for small worlds.

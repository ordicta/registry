---
id: rendering.clustered-light-culling
title: Froxel light culling
summary: Split the view frustum into a 3D grid of cells (froxels) and store which lights touch each one, so shading only loops over nearby lights.
domain: rendering
tags:
  - clustered-shading
  - lights
  - froxels
status: draft
diagram:
  file: clustered-light-culling.svg
  alt: A side view of the camera frustum split into depth slices that get thicker with distance, and into tiles. Two light spheres overlap a few cells; those cells store the light indices, so a pixel loops only over its cell's lights.
references:
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: filament/src/Froxelizer.cpp
    lines:
      - 387
      - 447
    sha256: 027aa1219d1cd166d889e9a5442943e009fc15e0d6dd593a53ea8615f4dc54d5
    licence: Apache-2.0
    note: Froxel layout update and light assignment in Filament.
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: filament/src/Froxelizer.cpp
    lines:
      - 286
      - 326
    sha256: be30e6b1580ef18c9d56cf1eeda1596ccb21fcc1cf3866456dee4a4519fdd0cd
    licence: Apache-2.0
    note: Chooses froxel counts and depth slicing.
  - kind: doc
    title: Clustered Deferred and Forward Shading (Olsson, Billeter and Assarsson, HPG 2012)
    url: https://www.cse.chalmers.se/~uffe/clustered_shading_preprint.pdf
related:
  - rendering.pbr-brdf
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Camera projection, viewport, a list of point and spot lights with ranges.

## Reference mechanism

Divide the screen into tiles and depth into slices, usually exponential in view depth so near slices are thin. For each light compute which froxels its bounding sphere overlaps and record its index. Shading finds the pixel's froxel from screen position and depth and loops over that froxel's light list.

## Data contract

Froxel buffer: offset and count per froxel. Record buffer: light indices. Light buffer: position, range, colour.

## Implementation sequence

1. Compute layout on projection change.
2. Assign lights each frame (CPU in Filament, often compute shaders elsewhere).
3. Upload buffers.
4. Index in the fragment shader.

## Pitfalls and failure modes

Too few depth slices waste time on lights far behind the pixel. Large lights fill many froxels.

## Performance notes

Assignment cost scales with lights times overlapped froxels.

## Test vectors

None yet.

## Alternatives

Tiled deferred; plain forward with a few lights.

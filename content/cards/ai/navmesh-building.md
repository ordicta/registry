---
id: ai.navmesh-building
title: Navigation mesh building from geometry
summary: Voxelise level geometry, keep walkable spans, split them into regions with a watershed on a distance field, and trace polygons from region contours.
domain: ai
tags:
  - navmesh
  - voxelisation
  - watershed
status: draft
diagram:
  file: navmesh-building.svg
  alt: "The build pipeline: rasterise level triangles into a voxel heightfield, keep walkable spans and erode by the agent radius, compute each span's distance to a border, grow watershed regions from the highest distance down, trace and simplify region contours, then triangulate them into convex polygons."
references:
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: Recast/Source/RecastRegion.cpp
    lines:
      - 39
      - 99
    sha256: ca954fa654bdb157b6557c62ce9f29cea2d05fb4a267001dd5e2c43d8a9789f4
    licence: Zlib
    note: Distance to the nearest border for each walkable span.
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: Recast/Source/RecastRegion.cpp
    lines:
      - 361
      - 421
    sha256: 80c4615e238083dad8766d5e9b5cba45ddca5ce6d4c83709c66825ad3b718293
    licence: Zlib
    note: Grows watershed regions level by level.
  - kind: doc
    title: Recast Navigation documentation
    url: https://recastnav.com/
related:
  - ai.navmesh-pathfinding
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
leave_alone:
  - "The level geometry and its collision meshes. The navmesh is built from a voxelised copy and does not change them."
  - "Runtime pathfinding queries already in use, until the new mesh has been checked against them."
---

## Inputs and assumptions

Triangle geometry, agent radius, height, max climb, max slope, cell size and height.

## Reference mechanism

Rasterise triangles into a heightfield of spans. Mark walkable spans (slope below the limit, enough clearance). Erode by the agent radius. Compute each span's distance to a border, then flood regions from the highest distance down (watershed). Trace region contours, simplify them, and triangulate into convex polygons with detail meshes.

## Data contract

Config in world units converted to cells. Out: polygon mesh plus detail mesh for height.

## Implementation sequence

1. Rasterise.
2. Filter.
3. Build compact heightfield, erode.
4. Distance field and regions.
5. Contours, polygons, detail.

## Pitfalls and failure modes

Cell size too large loses narrow passages. Watershed can create thin regions; monotone partitioning is faster but uglier.

## Performance notes

Tiles allow rebuilding only changed areas.

## Test vectors

None yet.

## Alternatives

Hand-authored navmeshes; grids for voxel worlds.

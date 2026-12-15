---
id: geometry.meshlet-building
title: Meshlet building
summary: Split a mesh into small clusters of triangles with bounded vertex and triangle counts, grouped for spatial and normal coherence so clusters cull well.
domain: geometry
tags:
  - meshlets
  - mesh-shaders
  - clusters
status: draft
diagram:
  file: meshlet-building.svg
  alt: A triangle mesh coloured into clusters of nearby triangles. Each cluster grows from a seed triangle by adding the adjacent triangle that adds the fewest new vertices and keeps the normal cone tight, until the vertex or triangle limit is reached. Each cluster gets a bounding sphere and a normal cone.
references:
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/clusterizer.cpp
    lines:
      - 243
      - 293
    sha256: 51d1c7520b803964b21b68c653b4671011b47a0a108d5687f6c24e42fc399dbe
    licence: MIT
    note: Adds a triangle to the current meshlet, flushing when vertex or triangle limits are hit.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/clusterizer.cpp
    lines:
      - 173
      - 181
    sha256: 0d192d4664359538dad3da55f4759715c9debebf4f943b215a4648b77e3498d6
    licence: MIT
    note: Scores candidate triangles by distance and normal spread.
  - kind: doc
    title: meshoptimizer documentation
    url: https://meshoptimizer.org/
related:
  - rendering.two-pass-occlusion-culling
  - geometry.mesh-simplification
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
leave_alone:
  - "The source mesh's vertex data and material assignments. Meshlets index into the existing vertex buffer."
  - "The non-meshlet draw path, which stays available as a fallback until meshlet rendering is checked."
---

## Inputs and assumptions

Indexed triangle mesh, positions, limits such as 64 vertices and 124 triangles per meshlet, a cone weight.

## Reference mechanism

Grow a meshlet from a seed triangle by repeatedly adding the best adjacent triangle: one that adds few new vertices, is close to the meshlet's centre and keeps the normal cone tight. When limits are reached start a new meshlet from a nearby seed. Compute bounds and a normal cone per meshlet for culling.

## Data contract

Out: meshlet table (vertex offset, triangle offset, counts), local vertex index list, packed triangle indices, bounds (sphere, cone).

## Implementation sequence

1. Build triangle adjacency.
2. Greedy growth with scoring.
3. Emit bounds with meshopt_computeMeshletBounds.
4. Cull per meshlet on the GPU.

## Pitfalls and failure modes

Limits must match the target mesh shader hardware. Cone culling rejects little on organic meshes.

## Performance notes

Build is offline; runtime benefit comes from culling.

## Test vectors

None yet.

## Alternatives

Plain index buffers with per-object culling.

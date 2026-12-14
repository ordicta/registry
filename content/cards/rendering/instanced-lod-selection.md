---
id: rendering.instanced-lod-selection
title: Per-instance LOD for instanced meshes by screen size
summary: "Draw far copies of an instanced object with cheaper geometry: for each visible instance compute its screen size or distance, pick a detail level from the level thresholds, and collect indices per level for one instanced draw each."
domain: rendering
tags:
  - lod
  - instancing
  - screen-size
  - frustum-culling
  - batching
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: instanced-lod-selection.svg
  alt: "Outline of Per-instance LOD for instanced meshes by screen size. Left: the 6 steps of the implementation sequence in order, from \"Create one child instanced mesh per LOD level with its geometry and threshold, sorted by threshold\" to \"Append the instance index to that level's list and draw each level once\". Right: the implementation it describes: InstancedMesh2 per-instance LOD (agargaro/instanced-mesh). Bottom: the main cost note."
references:
  - kind: code
    repo: agargaro/instanced-mesh
    commit: 56786de4651bf5d45d218d720bb09e95d765db93
    path: src/core/feature/LOD.ts
    lines:
      - 142
      - 162
    sha256: 808ebc2883e1f3aee8a2d72a4619eb83bccc127cf708d51a240a76b1233e0ace
    licence: MIT
    note: getObjectLODIndex in LOD.ts
  - kind: code
    repo: agargaro/instanced-mesh
    commit: 56786de4651bf5d45d218d720bb09e95d765db93
    path: src/core/feature/FrustumCulling.ts
    lines:
      - 359
      - 409
    sha256: 9f06e399ea304862fbbe7a3feed022db77675daaead287bd0b50d5edf95f7ade
    licence: MIT
    note: linearCullingLOD in FrustumCulling.ts
  - kind: code
    repo: agargaro/instanced-mesh
    commit: 56786de4651bf5d45d218d720bb09e95d765db93
    path: src/core/feature/FrustumCulling.ts
    lines:
      - 411
      - 414
    sha256: 8f38150247af8616f60596767f9346e207f0cbf1cc2c7114667f11ecd4cf7737
    licence: MIT
    note: getLODMetricPerspective in FrustumCulling.ts
implementations:
  - id: agargaro-instanced-mesh
    variant: InstancedMesh2 per-instance LOD
    repo: agargaro/instanced-mesh
    commit: 56786de4651bf5d45d218d720bb09e95d765db93
    tech: TypeScript, Three.js
    licence: MIT
    summary: InstancedMesh2 creates a child instanced mesh for each LOD level, and during frustum culling computes for every visible instance either a squared screen-size measure from its bounding sphere radius and squared distance or the squared distance itself, picks the level from the back of the level list, and writes the instance index into that level's index buffer with a per-level count.
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: agargaro/instanced-mesh
        commit: 56786de4651bf5d45d218d720bb09e95d765db93
        path: src/core/feature/LOD.ts
        lines:
          - 142
          - 162
        sha256: 808ebc2883e1f3aee8a2d72a4619eb83bccc127cf708d51a240a76b1233e0ace
        licence: MIT
        note: getObjectLODIndex in LOD.ts
      - kind: code
        repo: agargaro/instanced-mesh
        commit: 56786de4651bf5d45d218d720bb09e95d765db93
        path: src/core/feature/FrustumCulling.ts
        lines:
          - 359
          - 409
        sha256: 9f06e399ea304862fbbe7a3feed022db77675daaead287bd0b50d5edf95f7ade
        licence: MIT
        note: linearCullingLOD in FrustumCulling.ts
      - kind: code
        repo: agargaro/instanced-mesh
        commit: 56786de4651bf5d45d218d720bb09e95d765db93
        path: src/core/feature/FrustumCulling.ts
        lines:
          - 411
          - 414
        sha256: 8f38150247af8616f60596767f9346e207f0cbf1cc2c7114667f11ecd4cf7737
        licence: MIT
        note: getLODMetricPerspective in FrustumCulling.ts
related:
  - rendering.multi-draw-batching
  - rendering.frustum-culling
  - rendering.octahedral-impostors
  - geometry.mesh-simplification
  - vegetation.grass-blade-fields
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: jgrebski-index-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

An instanced mesh holding many copies of one object, each with its own transform, and a set of LOD levels: the original geometry as level 0 and simpler geometries added with a threshold each. The threshold is a screen-size fraction by default, or a distance if distance-based LOD is chosen. Each level may carry a hysteresis value. A camera, perspective or orthographic, used for culling and, separately if wanted, for LOD. The instance transforms and bounding sphere of the geometry.

## Reference mechanism

Each LOD level is its own instanced mesh that shares the instance data but uses a different geometry, and keeps its own list of instance indices to draw. Levels are kept sorted by their threshold.

Every frame, culling walks all instances. Inactive or hidden instances are skipped. For each remaining instance the bounding sphere is transformed by the instance matrix, taking the largest scale on any axis when the geometry is centred. If the sphere is outside the view frustum, the instance is not drawn at all.

For visible instances a metric is computed. With a perspective camera and screen-size LOD, the metric is the squared bounding radius divided by the squared distance times the squared tangent of half the field of view; this is proportional to the squared fraction of the screen height the sphere covers, and avoids square roots. With distance LOD the metric is the squared distance to the camera. With an orthographic camera the screen size is twice the radius divided by the view height.

The level is chosen by scanning levels from the coarsest back toward the first. For screen-size LOD, the first level from the back whose threshold is at least the metric is used, because coarser levels have smaller thresholds; otherwise level 0 is used. For distance LOD, the coarsest level whose threshold, reduced by its hysteresis fraction, is at most the metric is used. Hysteresis stops instances flickering between levels when they hover near a threshold.

The instance index is then appended to the chosen level's index list and that level's count is increased. After culling, each level draws its list with one instanced draw. Shadow passes can use a separate list of shadow LOD levels, and the camera used for LOD can differ from the rendering camera, for example to keep LODs stable in a shadow view.

## Data contract

Level { metric, metricSquared, hysteresis, object (child instanced mesh), index list, count }. Perspective screen metric = radius^2 / (distance^2 * tan(fov / 2)^2). Distance metric = distance^2. Choose: screen mode, from last level down, return i if metric <= level.metricSquared; distance mode, return i if metric >= level.metricSquared * (1 - hysteresis). Output: per-level index buffers and counts.

## Implementation sequence

1. Create one child instanced mesh per LOD level with its geometry and threshold, sorted by threshold.
2. Each frame, reset the per-level counts.
3. For each active instance, build its world bounding sphere and test it against the frustum.
4. Compute the screen-size or distance metric for visible instances.
5. Pick the level by scanning thresholds from the coarsest level, applying hysteresis.
6. Append the instance index to that level's list and draw each level once.

## Pitfalls and failure modes

Screen-size thresholds must decrease for coarser levels, and distance thresholds must increase; mixed orders pick wrong levels. Using distance only ignores object size and field of view, so big objects switch too early. Without hysteresis, instances near a threshold flicker as the camera moves slightly. LOD popping is visible if levels differ a lot; cross-fades or impostors help. Distance LOD is not meaningful for orthographic cameras. Scaled instances need the largest axis scale in the sphere radius.

## Performance notes

Culling and LOD selection cost is linear in the instance count; a BVH over instances can reduce it for large sets when the camera sees a small part. Drawing cost falls because far instances use fewer triangles, while each level adds one draw call. No timings were measured for this card.

## Test vectors

Three levels with screen-size thresholds infinity, 0.1 and 0.02: an instance with metric 0.05 uses level 1; metric 0.01 uses level 2; metric 0.5 uses level 0. Doubling the distance divides the perspective screen metric by four. An instance outside the frustum is not added to any list.

## Alternatives

Octahedral impostors replace far objects with camera-facing images. Continuous LOD such as meshlet or cluster hierarchies change detail smoothly. GPU-driven culling and LOD selection move the work to compute shaders for very large instance counts.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: agargaro/instanced-mesh (MIT), read at the pinned commit above. This card is the registry's own description of that code.

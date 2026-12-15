---
id: lighting.tetrahedral-probe-interpolation
title: Tetrahedral light probe interpolation
summary: Light moving objects from freely placed baked probes by joining the probes into tetrahedra, finding the one around each object, and blending its four probes by barycentric weight, so lighting changes smoothly without a regular grid.
domain: lighting
tags:
  - light-probes
  - global-illumination
  - spherical-harmonics
  - delaunay
  - bsp
status: draft
diagram:
  file: tetrahedral-probe-interpolation.svg
  alt: Left, a top-down view in 2D of light probes scattered around a room, some lit warm by a window and some dark, joined into triangles by a Delaunay triangulation (standing in for tetrahedra in 3D). A moving object sits inside one triangle; lines run from it to the triangle's three corner probes, labelled with barycentric weights that add up to 1, and the light at the object is the weighted mix of the three probes. Two dashed splitting lines show the BSP tree that finds the triangle in a few plane tests. Right, the steps of Godot's LightmapGI probe capture.
demo:
  id: tetprobe
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/3d/lightmap_gi.cpp
    lines:
      - 1584
      - 1632
    sha256: a0045b6b0b415a2f318b866e3749a6504a0cc8d4ad17c4af98c975dfb2a31cc2
    licence: MIT
    note: Bake - Delaunay-tetrahedralise the probe points, and for each tetrahedron store its four vertex indices and the indices of its four face planes, sharing planes that are equal on either side.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/3d/lightmap_gi.cpp
    lines:
      - 585
      - 601
    sha256: 362459b84cf8810067f2c870f0c5b8574e38f91d78d2822dd0cab3d66225f16a
    licence: MIT
    note: BSP plane choice - score each candidate face plane by balance (smaller side over larger) times separation squared (the share of cells not cut by it), so the best plane splits evenly and cuts few tetrahedra.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/storage_rd/light_storage.cpp
    lines:
      - 2236
      - 2284
    sha256: ccdf58226225d5a38dc5dfa08da016f2399e06d339410cad03c034a093079efc
    licence: MIT
    note: Lookup - walk the BSP by plane side to a leaf; an empty leaf gives no probe light; otherwise take the tetrahedron's barycentric coordinates of the point, clamp each to 0..1, and sum the four probes' nine SH coefficients with those weights.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_scene_cull.cpp
    lines:
      - 2119
      - 2149
    sha256: e9f99b76671e70d2db799332d65952167d576419cc29661415647011467919ba
    licence: MIT
    note: Per object - sample at the centre of the object's bounding box, in the lightmap's space, rotate the SH back to world space, and when two or more lightmaps overlap fade each by how close the point is to its bounds' edge.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_scene_cull.cpp
    lines:
      - 3256
      - 3260
    sha256: 4a439c9db27f19ba5ec6299e9748ce1edc2a3a1428fc5bc86d6909884a6655d7
    licence: MIT
    note: Smoothing - each frame the object's SH moves towards the newly sampled target by a lerp with the probe update speed, so crossing a cell boundary does not pop.
  - kind: doc
    title: Robert Cupisz, Light Probe Interpolation Using Tetrahedral Tessellations (GDC 2012)
    url: https://www.gdcvault.com/play/1015312/Light-Probe-Interpolation-Using-Tetrahedral
  - kind: doc
    title: Godot documentation, Using Lightmap global illumination (dynamic objects)
    url: https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/using_lightmap_gi.html
related:
  - lighting.spherical-harmonics-irradiance
  - lighting.ddgi-probes
  - geometry.delaunay-triangulation
  - lighting.box-projected-reflection-probes
  - geometry.bvh-build-traverse
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Baked lightmaps only cover static geometry. Characters, props and vehicles that move need the same bounced light, so the bake also records it at a set of points in space, light probes, usually as spherical harmonics (SH, a handful of numbers per colour channel that describe light from every direction). A regular grid of probes wastes memory in empty space and is too coarse where lighting changes quickly, such as a doorway between a sunny yard and a dark room. Placing probes freely solves that but raises the question of which probes to blend for a point between them. The answer from Robert Cupisz's GDC 2012 talk on Unity's light probes, which Godot's LightmapGI also uses, is to join the probes into tetrahedra and blend the four corners of the one that contains the point. Inputs: probe positions and their baked SH, and each moving object's position.

## Reference mechanism

Godot's bake runs a Delaunay tetrahedralisation of the probe points (probes come from a subdivision setting that scatters them near geometry, from hand-placed LightmapProbe nodes, or both). Each tetrahedron is stored as four probe indices, with indices into a shared list of face planes. To find the tetrahedron containing a point quickly, Godot builds a BSP tree (a binary tree of planes) over the tetrahedra. At each node it tries the face planes of the tetrahedra still in play and scores each by balance (the smaller side's count over the larger side's) times separation squared (the share of tetrahedra the plane does not cut), because cut tetrahedra go into both children and deepen the tree. Leaves are single tetrahedra, or empty when one side has none. There are fallbacks for awkward pairs with no separating face and for broken triangulations.

At run time the renderer samples each object at the centre of its bounding box, moved into the lightmap's local space. It walks the BSP, testing which side of each plane the point is on, to a leaf. An empty leaf means the point is outside the probe set on that side and returns no light. Otherwise it computes the point's barycentric coordinates in that tetrahedron (four weights that sum to 1 and are all between 0 and 1 inside it), clamps each weight to 0..1, and sums the four probes' nine SH coefficients with those weights. The SH is rotated from the lightmap's space to world space; where several LightmapGI volumes overlap, each is faded towards its bounds' edges and the results averaged, and an interior volume replaces exterior ones. Each frame the object's SH eases towards the newly sampled value by the probe update speed, so crossing from one tetrahedron to the next does not pop. Godot's docs note that probes hold indirect light only; direct light on moving objects stays real-time.

Cupisz's talk describes the same tetrahedral interpolation with two differences worth knowing: points outside the probe hull are handled by extruding open cells from the boundary faces rather than returning nothing, and an object can cache its current tetrahedron and walk to a neighbour as it moves instead of searching from the root.

## Data contract

Bake output: probe positions (float3 each), SH per probe (Godot stores 9 colour coefficients, SH bands 0 to 2), tetrahedra (4 probe indices each), BSP nodes (a plane and over and under child indices; negative values encode a leaf tetrahedron as -(index + 1), plus an empty-leaf marker). Per object at run time: current SH (9 colours) and target SH. Lookup cost: one plane test per BSP level plus one barycentric solve.

## Implementation sequence

1. Bake SH at each probe (indirect light only, if direct light stays dynamic).
2. Tetrahedralise the probe positions with Delaunay; drop flat tetrahedra.
3. Build a BSP over the tetrahedra from their face planes, scoring for balance and few cuts.
4. Per moving object, take the bounds' centre in the probe volume's space.
5. Walk the BSP to a leaf; if it is empty, use a fallback (ambient or the nearest volume).
6. Compute barycentric weights, clamp them, and blend the four probes' SH.
7. Rotate the SH to world space; ease the object's SH towards the result.
8. Evaluate the SH in the object's shader with the surface normal.

## Pitfalls and failure modes

A single sample at the bounding-box centre lights a long object uniformly; large objects may need several samples. Probes inside walls bake black and pull nearby objects dark; place or reject them carefully. Delaunay tetrahedralisation of regularly spaced probes has many ties (four or more points on a sphere), which can give slivers or inconsistencies; Godot warns and falls back to splitting by the longest axis. Clamping weights outside a tetrahedron without renormalising, as Godot does, changes the total brightness; renormalise if you extrapolate on purpose. Points outside the hull get no light from an empty leaf; add boundary probes or a fallback. Rotating the volume without rotating the SH lights objects from the wrong direction.

## Performance notes

The lookup is a BSP walk (one plane test per tree level) and one barycentric solve per object per update, then 9 x 4 multiply-adds of colours. Cupisz's GDC abstract calls the algorithm fast and starts to quote a timing for 2000 queries, but the public page cuts off before the figure, so it is not repeated here. No timings were taken for this card.

## Test vectors

JavaScript port of the barycentric blend with Godot's per-weight clamp, run on 15 Dec 2026. Tetrahedron with corners (0,0,0), (1,0,0), (0,1,0), (0,0,1) whose probes hold the values 0, 1, 2 and 3 (one SH coefficient each). Point (0.25, 0.25, 0.25): weights 0.25 each, value 1.5. Point (0.1, 0.2, 0.3): weights 0.4, 0.1, 0.2, 0.3, value 1.4. Point (-0.1, 0.2, 0.3), just outside: raw weights 0.6, -0.1, 0.2, 0.3; clamped 0.6, 0, 0.2, 0.3 (sum 1.1), value 1.3.

## Alternatives

A regular 3D grid of probes blended trilinearly, simple and fast but blind to walls between samples. Nearest-probe or distance-weighted blending, which pops or leaks. Irradiance volumes with visibility (DDGI), which update at run time and handle walls with depth information. Per-vertex or per-pixel probe lookups for large objects.

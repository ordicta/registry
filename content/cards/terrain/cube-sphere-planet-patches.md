---
id: terrain.cube-sphere-planet-patches
title: Planets from cube-face quadtrees or subdivided spheres and one height function
summary: Cover a planet with patches taken from a cube (or a subdivided sphere), push every vertex to the sphere and out by a height function, and refine patches near the viewer by splitting them into four, with fewer vertices for far patches.
domain: terrain
tags:
  - planet
  - terrain
  - quadtree
  - lod
  - cube-sphere
  - heightmap
  - discovered-via-blueprintbin
status: draft
diagram:
  file: cube-sphere-planet-patches.svg
  alt: 'Outline of Planets from cube-face quadtrees or subdivided spheres and one height function. Left: the 6 steps of the implementation sequence in order, from "Choose how to tile the sphere" to "Build patches on worker threads". Right: the 2 implementations the card compares: Planet Generator quadtree patches (Hoimar/Planet-Generator), Solar System sphere meshes and GPU heights (SebLague/Solar-System). Bottom: the main cost note.'
references:
  - kind: code
    repo: Hoimar/Planet-Generator
    commit: a6626b9d600eebcba909183395e34c319e49369e
    path: addons/hoimar.planetgen/scripts/quadtree/cube_quadtree.gd
    lines:
      - 8
      - 18
    sha256: b1992fcf1bdf4281549e17b7db6ea20193b5d18edfb762a91cb43ea003343dca
    licence: NOASSERTION
    note: _face_quadtrees in cube_quadtree.gd
  - kind: code
    repo: Hoimar/Planet-Generator
    commit: a6626b9d600eebcba909183395e34c319e49369e
    path: addons/hoimar.planetgen/scripts/quadtree/quadnode.gd
    lines:
      - 50
      - 89
    sha256: b6548c994dcc9692f22581fc5e80e7e109071643454a3553f8546470e0a282a5
    licence: NOASSERTION
    note: visit in quadnode.gd
  - kind: code
    repo: Hoimar/Planet-Generator
    commit: a6626b9d600eebcba909183395e34c319e49369e
    path: addons/hoimar.planetgen/scripts/terrain/terrain_patch.gd
    lines:
      - 37
      - 88
    sha256: ec775e93f5bf8ff9bc8b187403b4a9f1e7eb4d1f4e7b4ebc70c02de9afb9155b
    licence: NOASSERTION
    note: build in terrain_patch.gd
  - kind: code
    repo: SebLague/Solar-System
    commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
    path: Assets/Scripts/Celestial/SphereMesh.cs
    lines:
      - 67
      - 124
    sha256: 03ab3dca75b2d53fc987fdf182bc4dcabefc46f7d99c6065ab917c0a5df1ebca
    licence: MIT
    note: CreateFace in SphereMesh.cs
  - kind: code
    repo: SebLague/Solar-System
    commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
    path: Assets/Scripts/Celestial/CelestialBodyGenerator.cs
    lines:
      - 428
      - 455
    sha256: 84b319f83ca437d7d05bd58ba3cec2bc331fc019a1658df933a0155b57985c9a
    licence: MIT
    note: ResolutionSettings in CelestialBodyGenerator.cs
  - kind: code
    repo: SebLague/Solar-System
    commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
    path: Assets/Scripts/Celestial/Shaders/Compute/Height/MoonHeight.compute
    lines:
      - 1
      - 36
    sha256: dd67c45e5e6ecf5fde53e428afd969fc5bdabd3c09be3f97ee8457b7712f0311
    licence: MIT
    note: CSMain in MoonHeight.compute
implementations:
  - id: hoimar-planet-generator
    variant: Planet Generator quadtree patches
    repo: Hoimar/Planet-Generator
    commit: a6626b9d600eebcba909183395e34c319e49369e
    tech: GDScript
    licence: NOASSERTION
    summary: Six quadtrees, one per cube face, split a patch into four when the viewer is closer than a distance proportional to the patch size and the planet radius; each patch builds a grid of vertices, normalises each cube point onto the sphere and scales it by an elevation from a shared shape generator that also records the global minimum and maximum height.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Hoimar/Planet-Generator
        commit: a6626b9d600eebcba909183395e34c319e49369e
        path: addons/hoimar.planetgen/scripts/quadtree/cube_quadtree.gd
        lines:
          - 8
          - 18
        sha256: b1992fcf1bdf4281549e17b7db6ea20193b5d18edfb762a91cb43ea003343dca
        licence: NOASSERTION
        note: _face_quadtrees in cube_quadtree.gd
      - kind: code
        repo: Hoimar/Planet-Generator
        commit: a6626b9d600eebcba909183395e34c319e49369e
        path: addons/hoimar.planetgen/scripts/quadtree/quadnode.gd
        lines:
          - 13
          - 47
        sha256: 8d531552859abc58bc81b3184c35f1f8a2abfe3cb985c5aeaa1fc4bdaa27fd0b
        licence: NOASSERTION
        note: terrain_job in quadnode.gd
      - kind: code
        repo: Hoimar/Planet-Generator
        commit: a6626b9d600eebcba909183395e34c319e49369e
        path: addons/hoimar.planetgen/scripts/quadtree/quadnode.gd
        lines:
          - 50
          - 89
        sha256: b6548c994dcc9692f22581fc5e80e7e109071643454a3553f8546470e0a282a5
        licence: NOASSERTION
        note: visit in quadnode.gd
      - kind: code
        repo: Hoimar/Planet-Generator
        commit: a6626b9d600eebcba909183395e34c319e49369e
        path: addons/hoimar.planetgen/scripts/terrain/patch_data.gd
        lines:
          - 21
          - 40
        sha256: fcae72ca307ce407d43d3876a99e50a710fbcec34c412b11a3a7b8cf1d8bbee7
        licence: NOASSERTION
        note: manager in patch_data.gd
      - kind: code
        repo: Hoimar/Planet-Generator
        commit: a6626b9d600eebcba909183395e34c319e49369e
        path: addons/hoimar.planetgen/scripts/terrain/terrain_patch.gd
        lines:
          - 20
          - 33
        sha256: 4459650dbe5917ab2fbfa84ca1fa8c83dd5b152d2bada82ea063f0b799085b92
        licence: NOASSERTION
        note: _process in terrain_patch.gd
      - kind: code
        repo: Hoimar/Planet-Generator
        commit: a6626b9d600eebcba909183395e34c319e49369e
        path: addons/hoimar.planetgen/scripts/terrain/terrain_patch.gd
        lines:
          - 37
          - 88
        sha256: ec775e93f5bf8ff9bc8b187403b4a9f1e7eb4d1f4e7b4ebc70c02de9afb9155b
        licence: NOASSERTION
        note: build in terrain_patch.gd
      - kind: code
        repo: Hoimar/Planet-Generator
        commit: a6626b9d600eebcba909183395e34c319e49369e
        path: addons/hoimar.planetgen/scripts/terrain/terrain_patch.gd
        lines:
          - 90
          - 133
        sha256: c8c3d278c8884985f968edf110fc2e8082f5750825a75409b74d2d90f738f617
        licence: NOASSERTION
        note: init_physics in terrain_patch.gd
      - kind: code
        repo: Hoimar/Planet-Generator
        commit: a6626b9d600eebcba909183395e34c319e49369e
        path: addons/hoimar.planetgen/scripts/terrain/terrain_patch.gd
        lines:
          - 137
          - 179
        sha256: 5befd429bedf4aa8e1b98e29de32575c76e65538ef1a342607649b51c70efeec
        licence: NOASSERTION
        note: calc_normals in terrain_patch.gd
      - kind: code
        repo: Hoimar/Planet-Generator
        commit: a6626b9d600eebcba909183395e34c319e49369e
        path: addons/hoimar.planetgen/scripts/terrain/terrain_patch.gd
        lines:
          - 183
          - 202
        sha256: 8359747742794b0ca4f301647bc9aa042797ee16154c1d7a5f79a1f2582fd6d3
        licence: NOASSERTION
        note: set_visible in terrain_patch.gd
  - id: seblague-solar-system
    variant: Solar System sphere meshes and GPU heights
    repo: SebLague/Solar-System
    commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
    tech: C# / HLSL
    licence: MIT
    summary: A sphere mesh is built from subdivided triangular faces whose inner vertices are placed by spherical interpolation, three detail levels of 300, 100 and 50 subdivisions plus a 100-division collision mesh are built, and a compute shader fills a height per vertex from craters and layered noise before the mesh is displaced.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/SphereMesh.cs
        lines:
          - 17
          - 65
        sha256: f66924451def33cc2179da14de268f9a0a9cd875e8f275c04125f32002de099e
        licence: MIT
        note: SphereMesh in SphereMesh.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/SphereMesh.cs
        lines:
          - 67
          - 124
        sha256: 03ab3dca75b2d53fc987fdf182bc4dcabefc46f7d99c6065ab917c0a5df1ebca
        licence: MIT
        note: CreateFace in SphereMesh.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/CelestialBodyGenerator.cs
        lines:
          - 66
          - 106
        sha256: b389330de345218b1ed0d4711a5e61ed3033b877eaadc2956a381b211109c942
        licence: MIT
        note: HandleGameModeGeneration in CelestialBodyGenerator.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/CelestialBodyGenerator.cs
        lines:
          - 110
          - 167
        sha256: 9c8060490c26e214e4ddfe44ba713e73ce5800d68815b2ab13a21894ae009762
        licence: MIT
        note: HandleEditModeGeneration in CelestialBodyGenerator.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/CelestialBodyGenerator.cs
        lines:
          - 195
          - 203
        sha256: 84d4de8df801ad32319c4cd73260eb74fd16e81e28cc377892f6e20b97676aa0
        licence: MIT
        note: Dummy in CelestialBodyGenerator.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/CelestialBodyGenerator.cs
        lines:
          - 208
          - 264
        sha256: 3440a43948ad00b97cde99af8556851c85f46ec673dd1f4ce8a9c057fd5e84a7
        licence: MIT
        note: GenerateTerrainMesh in CelestialBodyGenerator.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/CelestialBodyGenerator.cs
        lines:
          - 266
          - 291
        sha256: ed02643cef94c316b69658fc39501a91fb00b7fd1468b5e2f6052a365eda088e
        licence: MIT
        note: CreateMesh in CelestialBodyGenerator.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/CelestialBodyGenerator.cs
        lines:
          - 359
          - 402
        sha256: b0c0e0cc7e44184b92f5da35d214390561a7eb0910d3a995677b38e3440145ca
        licence: MIT
        note: ReleaseAllBuffers in CelestialBodyGenerator.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/CelestialBodyGenerator.cs
        lines:
          - 428
          - 455
        sha256: 84b319f83ca437d7d05bd58ba3cec2bc331fc019a1658df933a0155b57985c9a
        licence: MIT
        note: ResolutionSettings in CelestialBodyGenerator.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/Shape/MoonShape.cs
        lines:
          - 13
          - 59
        sha256: 51ec32d6bb03d3ace3f4d365e989d0275fe983acb96b9489860d7a34950318be
        licence: MIT
        note: SetShapeData in MoonShape.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/Shape/MoonShape.cs
        lines:
          - 62
          - 95
        sha256: 555b59792bffb964ea96b1f1cb7ad40a2c196fa8c55880acc8f38cd1f99b5bd2
        licence: MIT
        note: SetRidgeNoiseSettings in MoonShape.cs
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/Shaders/Compute/Height/MoonHeight.compute
        lines:
          - 1
          - 36
        sha256: dd67c45e5e6ecf5fde53e428afd969fc5bdabd3c09be3f97ee8457b7712f0311
        licence: MIT
        note: CSMain in MoonHeight.compute
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/Shaders/Compute/Shading/MoonShading.compute
        lines:
          - 1
          - 57
        sha256: e4aec44894fd8205ccee3838cc966b029c151309073c01ff0ae8f3512a5bace2
        licence: MIT
        note: calcSphereNoise in MoonShading.compute
      - kind: code
        repo: SebLague/Solar-System
        commit: 0c60882be69b8e96d6660c28405b9d19caee76d5
        path: Assets/Scripts/Celestial/Shaders/Compute/Shading/MoonShading.compute
        lines:
          - 59
          - 87
        sha256: b741f906b48aac2ccfc5cf400125f5986d982e876094b0127f4dae18e07f0e75
        licence: MIT
        note: ejectaUV in MoonShading.compute
related:
  - terrain.cdlod-quadtree
  - terrain.geometry-clipmaps
  - atmosphere.precomputed-scattering
  - procedural.fractal-noise
  - voxels.marching-cubes
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The elevation function. Patches sample it identically on every face so edges match."
  - "Gameplay coordinates, which stay on the sphere regardless of which face draws them."
---

## Inputs and assumptions

A planet radius, a height function that takes a direction on the unit sphere and returns an elevation (noise, ridges, craters), a viewer position, and detail settings: vertices per patch edge, maximum quadtree depth and split distance, or a set of resolutions per level of detail.

## Reference mechanism

Two ways of covering a sphere are used. In the first, six quadtrees each represent one face of a cube. The root of a tree is the whole face at depth one with size one. A node owns a patch: a square grid of vertices. For a vertex at fractions x and y along the patch, its point on the cube is the face centre plus offsets along the face's two axes (scaled to include a small border so neighbouring patches overlap for normals), and dividing that point by its length gives the point on the unit sphere. The height function is called with that direction; the vertex is placed at the direction times the scaled elevation, the unscaled elevation goes into a UV channel for colouring, and the patch's minimum and maximum are folded into a global range under a lock because patches are built on worker threads. Every frame each node measures the distance from the viewer to its centre and compares it with a threshold equal to a constant times its size times the planet radius, so the threshold halves with each level of depth. An active node with the viewer in range begins splitting: it makes four children, which start preparing in the background and the parent keeps drawing until every child is ready, then the parent is hidden. A split node whose children are all marked as mergeable after the viewer leaves range merges back, and a node that is still splitting merges at once if the viewer goes away. The depth limit stops further splitting. In the second approach, the sphere is a mesh of triangular faces. Edge vertices are shared between faces, and inner vertices of a face are placed by spherical interpolation between the matching points on its two sides, so the triangles stay evenly spaced. A planet builds one mesh per level of detail (300, 100 and 50 divisions by default, capped at 500) and a coarser one for collision, then a compute shader runs one thread per vertex to compute a height: for the moon, one plus a crater depth plus the sum of a low-frequency shape noise and two ridged noises times 0.01, and the vertex is moved along its direction by that height.

## Data contract

Height function: elevation(directionOnUnitSphere) -> float, evaluated identically for every patch so borders agree. Patch: { face axis, offset, size, depth, vertsPerEdge }. Split rule: split when distance(viewer, patchCenter) < K * size * radius and depth < maxDepth. Mesh levels: resolutions[lod] subdivisions plus a collider resolution.

## Implementation sequence

1. Choose how to tile the sphere: six cube-face quadtrees for streaming detail, or a subdivided sphere mesh for a fixed set of levels.
2. For every vertex, normalise its cube or face point onto the unit sphere.
3. Evaluate one shared height function at that direction and move the vertex by it, keeping the elevation for colour and the min/max for shading and water level.
4. In the quadtree version, compare the viewer distance with a threshold proportional to patch size and split to four children, keeping the parent visible until all children are built.
5. Merge children when the viewer is out of range for all of them.
6. Build patches on worker threads; guard shared statistics with a lock.
7. In the mesh version, build a few resolutions up front and compute heights for all vertices in one GPU dispatch.

## Pitfalls and failure modes

Normals computed per patch show seams where patches meet unless the border vertices overlap or the normals come from the height function. Neighbouring patches of different depth leave cracks at the edge unless skirts or edge stitching are added. Swapping a parent for its children before the children are built makes the planet flash. Cube points mapped straight to the sphere bunch up near corners; many projects remap the face coordinates first. A height function that depends on the patch rather than on direction gives mismatched borders.

## Performance notes

Cost is set by the number of active patches times vertices per patch; because the split distance halves per level, patch counts stay roughly constant as the viewer descends. Height evaluation dominates and is the part worth moving to the GPU. No measurements were taken for this card.

## Test vectors

A node of size 0.25 on a planet of radius 1000 with K = 2.5 splits when the viewer is within 625 units of its centre; its children (size 0.125) split within 312.5. Corner point of the +Y face before normalising: (1, 1, 1) has length 1.732, so the sphere point is (0.577, 0.577, 0.577). Vertex 5 on an edge of a patch with 9 vertices per edge sits at fraction 0.5.

## Alternatives

Geometry clipmaps and CDLOD handle a flat world with one continuous mesh; they need a different mapping to work on a sphere. Marching cubes or dual contouring on a voxel planet allow caves and overhangs where a height function cannot. Icosphere subdivision avoids cube-corner distortion but makes quadtree refinement harder.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Hoimar/Planet-Generator (NOASSERTION), SebLague/Solar-System (MIT), read at the pinned commits above. This card is the registry's own description of that code.

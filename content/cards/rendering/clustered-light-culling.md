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
implementations:
  - id: jpvanoosten-volumetiledforwardshading
    variant: Volume tiled shading with a light BVH
    repo: jpvanoosten/VolumeTiledForwardShading
    commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
    tech: HLSL
    licence: MIT
    summary: Compute shaders sort lights by Morton code, build a shallow bounding-volume tree over them, and walk that tree for each cluster's box to fill the light lists.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/ComputeClusterAABBs_CS.hlsl
        lines:
          - 3
          - 43
        sha256: 2b710998a3b70fd03d68dcf5c6c32162369e3ce5cf64ee795da319ff029b1b54
        licence: MIT
        note: RWClusterAABBs in ComputeClusterAABBs_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/ComputeLightMortonCodes_CS.hlsl
        lines:
          - 3
          - 30
        sha256: bab497ca76dedf41283090d54fad3b54392426ae3b0c0a9e07dd8dde447fb298
        licence: MIT
        note: MortonCode in ComputeLightMortonCodes_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/ComputeLightMortonCodes_CS.hlsl
        lines:
          - 32
          - 78
        sha256: e0c3fe0fd99e8667390ab3b87a15439717f299bd38d911648a7acb04aa21ccf2
        licence: MIT
        note: gs_AABBRange in ComputeLightMortonCodes_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/BuildBVH_CS.hlsl
        lines:
          - 19
          - 66
        sha256: 266bf969ab24f927a90e66afbfb0e41d73e67d0b365485f5fca618dfa47cdec3
        licence: MIT
        note: LogStepReduction in BuildBVH_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/BuildBVH_CS.hlsl
        lines:
          - 77
          - 123
        sha256: fef5599b74c3607f98f7d5a9c74aaf4b2e4b0c986fe0521e3edadfe9539c090c
        licence: MIT
        note: BuildBottom in BuildBVH_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/BuildBVH_CS.hlsl
        lines:
          - 125
          - 162
        sha256: 605ccb29edd89d73045801feb041dad57b93ec15bf0c390ca1ea31f839ee1497
        licence: MIT
        note: RWSpotLightBVH in BuildBVH_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/BuildBVH_CS.hlsl
        lines:
          - 167
          - 214
        sha256: b3cdf7c6ffcec6f32eef240a4ae2fe5a6b33476771be53c16a7f76a1361957be
        licence: MIT
        note: BuildTop in BuildBVH_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/BuildBVH_CS.hlsl
        lines:
          - 215
          - 251
        sha256: fd6d88274400673dfe78092f86d9dec5c0a0287910eaf15e8fd2b4dc64c1a3e8
        licence: MIT
        note: RWSpotLightBVH in BuildBVH_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/AssignLightsToClustersBVH_CS.hlsl
        lines:
          - 3
          - 52
        sha256: 67bf2b8f4273139a39fec3b154f3f6a4a5f9e6c674f1afe3f4659e1a2f076b1d
        licence: MIT
        note: AppendLight in AssignLightsToClustersBVH_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/AssignLightsToClustersBVH_CS.hlsl
        lines:
          - 54
          - 107
        sha256: b8a30c18a573d22c46f23adbdd7feb894ae9e4ddc05199d697648263a8872621
        licence: MIT
        note: GetFirstChild in AssignLightsToClustersBVH_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/AssignLightsToClustersBVH_CS.hlsl
        lines:
          - 109
          - 157
        sha256: 5254d6bb0605ff317efd9df7944506a14c194257ffdb42147c10323e57b0fc61
        licence: MIT
        note: PointLightIndices in AssignLightsToClustersBVH_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/AssignLightsToClustersBVH_CS.hlsl
        lines:
          - 159
          - 193
        sha256: dd22f989cad726e0fbcf0726308cdfab6f43a8d21b3f13742f7ba393cde408f1
        licence: MIT
        note: SpotLightIndices in AssignLightsToClustersBVH_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/AssignLightsToClustersBVH_CS.hlsl
        lines:
          - 195
          - 218
        sha256: b5cddee2c61832249724d7686a5743c8f9ec54f54f8da93cd3d78ffcc49113af
        licence: MIT
        note: RWPointLightGrid_Cluster in AssignLightsToClustersBVH_CS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/Clustered_PS.hlsl
        lines:
          - 3
          - 60
        sha256: d600c1de7e4c2b6fc94ba2e76c40eb5208bbc36f83e44b8392c3b970283219e1
        licence: MIT
        note: DoLighting in Clustered_PS.hlsl
      - kind: code
        repo: jpvanoosten/VolumeTiledForwardShading
        commit: 47ac3a5aad0a2978d60dfcac0be40b04417a33b1
        path: Assets/shaders/Clustered_PS.hlsl
        lines:
          - 155
          - 159
        sha256: 8dd8ec10bcc9ceab023fc46c513a84f4e9ab6c070167f15eb5aec4867b4fdf00
        licence: MIT
        note: ComputeClusterIndex1D in Clustered_PS.hlsl
related:
  - rendering.pbr-brdf
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Light definitions and their falloff. Culling only decides which lights each froxel considers."
  - "Material shading code, which keeps its lighting maths and just loops over a shorter light list."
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

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Volume tiled shading with a light BVH (jpvanoosten/VolumeTiledForwardShading). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

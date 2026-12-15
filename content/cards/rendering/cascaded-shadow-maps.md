---
id: rendering.cascaded-shadow-maps
title: Cascaded shadow maps (practical split scheme)
summary: Cut the camera's view into depth slices and give each slice its own sun shadow map, so shadows stay sharp near the player and still reach the horizon.
domain: rendering
tags:
  - shadows
  - sun
  - directional-light
  - csm
  - pssm
status: draft
diagram:
  file: cascaded-shadow-maps.svg
  alt: Top-down view of a camera frustum split into four depth slices by the practical split scheme. Each slice is covered by its own square shadow map aligned to the sun, small and sharp near the camera, large and coarse far away. A side panel compares where uniform, logarithmic and practical schemes put the splits for near 1 and far 100.
demo:
  id: csm
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/csm/CSM.js
    lines:
      - 293
      - 356
    sha256: 9b934f8a89de1f0a6045f9fc98854859f42e4bdfc706abcd6e40412156ae4fe7
    licence: MIT
    note: Split schemes. Uniform, logarithmic and practical (a 50/50 blend of the two), each returned as fractions of the far distance.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/csm/CSM.js
    lines:
      - 378
      - 397
    sha256: b29f2eccfd5628cae473475f919c96de0d1e9283a15017617bf362f473828fe2
    licence: MIT
    note: Per cascade, fits a light-space box around the slice corners and snaps its centre to whole shadow-map texels so edges do not shimmer as the camera moves.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/csm/CSM.js
    lines:
      - 238
      - 281
    sha256: e85c77801b7a5a03ca39ec8bc08c3b5e5a76a2ba64eed55b43871a6e2c47e139
    licence: MIT
    note: Each cascade's shadow camera is a square whose side is the slice's longest diagonal, so its size does not change when the camera turns.
  - kind: doc
    title: Zhang, Sun and Nyman, Parallel-Split Shadow Maps on Programmable GPUs (GPU Gems 3, chapter 10)
    url: https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-10-parallel-split-shadow-maps-programmable-gpus
  - kind: doc
    title: Microsoft, Cascaded Shadow Maps (DirectX technical article)
    url: https://learn.microsoft.com/en-us/windows/win32/dxtecharts/cascaded-shadow-maps
implementations:
  - id: google-filament
    variant: Filament shadow map manager
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    tech: C++ / FS
    licence: Apache-2.0
    summary: Filament splits the view into cascades by configurable percentages, culls casters per cascade, and packs directional, spot and point shadow maps into a texture array atlas.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/AtlasAllocator.cpp
        lines:
          - 34
          - 79
        sha256: 6fa0dc6c239496ad46e85b2e997cf849f9aeda344991528d647c86867081eee8
        licence: Apache-2.0
        note: unmorton in AtlasAllocator.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/AtlasAllocator.cpp
        lines:
          - 142
          - 195
        sha256: 031e17e944a9b528b0bf942c1f71508809bbdbd506cc36f0f1f379cf65edacc2
        licence: Apache-2.0
        note: candidate in AtlasAllocator.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/AtlasAllocator.cpp
        lines:
          - 209
          - 240
        sha256: c38228fa8d3f0c46d64cabc0cf6ac8714acca6b9c682d67b2a33f492916edd7c
        licence: Apache-2.0
        note: found in AtlasAllocator.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 304
          - 350
        sha256: d1e75ed12b1c997696924168b315f0849c49971627673d872712882095bed017
        licence: Apache-2.0
        note: shadowMap in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 1623
          - 1677
        sha256: c8c48599e70ac74e77009d388652e6643923b9d7a70ea93a09dc5aca1a201305
        licence: Apache-2.0
        note: allocateFromAtlas in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 1249
          - 1299
        sha256: ac45ee722ca03b35d2a81a4320bb2085d49dae9c074f3e5acadd6a8b9174ffb1
        licence: Apache-2.0
        note: cullDirectionalShadowCasters in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 1305
          - 1358
        sha256: b4a123cf0997b8c4d151e8f8db76fb5e8d5cd2cd0a64eb755da52c5e41ab1834
        licence: Apache-2.0
        note: splitPercentages in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 1374
          - 1386
        sha256: 745cc7bb1e77284b19d63778dbaf5c18bd1e9b04ada3ad695777121627925f8e
        licence: Apache-2.0
        note: cascadeHasVisibleShadows in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 401
          - 455
        sha256: 2e249cb6d9ab2a799771d8c24508a3582de5ca2ace7c8e9dc6e2f3586e336b3f
        licence: Apache-2.0
        note: computeLightFrustumBounds in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 473
          - 502
        sha256: 6bba80b3268445b245049dd424af61c06f599a612a7a9fc409794d646da9c9c9
        licence: Apache-2.0
        note: znear in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 821
          - 847
        sha256: a054ab671dbde9347de0d8453c59cfc191f0fe99a5c1773ee2de5e54ff2397bf
        licence: Apache-2.0
        note: computeLightFrustumBounds in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 990
          - 1011
        sha256: 8d0cbb76d5ee60edc5deb576f85936b451933793e61a53763a07258ec5daae20
        licence: Apache-2.0
        note: intersectFrustum in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 152
          - 205
        sha256: f7895eb1cddaaf0b39b9a070a702732152d31b3a900c5a956866e7c51bcd2de7
        licence: Apache-2.0
        note: useLispsm in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 605
          - 645
        sha256: b9e7a9cbc7d31dfcc9d95d1deba714da92217302513c8c1baa844c3860f4a537
        licence: Apache-2.0
        note: computeFocusParams in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 754
          - 765
        sha256: 00519e3944ae9e382beb97a7da3367992808350cc9b9c7d82d0e936cbd2d9f46
        licence: Apache-2.0
        note: computeBoundingSphere in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 849
          - 883
        sha256: 8d8d7ecc0abdc91012d8fe78d05601f7c5568a93a4758617f6d6f623dc076763
        licence: Apache-2.0
        note: snapLightFrustum in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 647
          - 703
        sha256: 27c06aa9d1a28adbb44139e50fc9270832e43dd6c6a1e22f5e1ca6579b52a708
        licence: Apache-2.0
        note: getTextureCoordsMapping in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 1244
          - 1284
        sha256: 1613ef9bd8b1ab2142bcbb9abe39432749cb6102d1b1f3aa5cfbd502ca4938d8
        licence: Apache-2.0
        note: getScissor in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 1286
          - 1317
        sha256: 1f98910215fc63e05d5c2acaf9807befc694d423d612f1ca29a411c3041d0ca9
        licence: Apache-2.0
        note: getClampToEdgeCoords in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 268
          - 296
        sha256: 312fecab98272ecd9612f2af3c690c08f6d923853173edfe54e3b8447ed71620
        licence: Apache-2.0
        note: updatePunctual in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMap.cpp
        lines:
          - 338
          - 385
        sha256: 731ae7c363ddc7ab7fe499e753fd7c2ff1e9fc6edc1a6ac56c66d1f805e0c777
        licence: Apache-2.0
        note: updatePoint in ShadowMap.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 399
          - 455
        sha256: 6759360ad73957115572aa5da1be9d3ff0f5cf8593a274a9c96ff5ffacc347be
        licence: Apache-2.0
        note: passList in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 576
          - 630
        sha256: 8e5ac5aae6a93b74468fc241b702eb55689c86073bd7fc0b558aa44c16b35d02
        licence: Apache-2.0
        note: renderTargetDesc in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 647
          - 700
        sha256: b5bc8bec0e56d6cd76dcb2f808105dda8264113aec9e4d57eae59876494e4f8f
        licence: Apache-2.0
        note: gaussianMipmapPass in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 723
          - 741
        sha256: 8b3e249b90beb83330dc490b65892930316c45d87915fb09204d8704a196ce86
        licence: Apache-2.0
        note: output in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 757
          - 795
        sha256: b56140e85168079b42ffc008ca070deadcf54f08e1144601ef46fcb649a552c3
        licence: Apache-2.0
        note: generateGaussianWeights in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 75
          - 85
        sha256: f2408020ebb2d211268f342cf08cffb6c7857c117c0f5e36a0e4ab60b85242d1
        licence: Apache-2.0
        note: computeDynamicMaxSearchRadius in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 165
          - 222
        sha256: a60ae18076550d57e784599c2b3b3ea6affc2fb8b000257a718707cc483576cf
        licence: Apache-2.0
        note: maxSearchRadius in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 224
          - 245
        sha256: f2737fa3ffdd48d3cf7457f18647026b28df4931804657595a1c91d9178eb881
        licence: Apache-2.0
        note: projectionParam in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 1489
          - 1514
        sha256: e49700c2654814911121fd474851d3a0c5996bced98c307ccc12edcd29fe1543
        licence: Apache-2.0
        note: preparePointShadowMap in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/ShadowMapManager.cpp
        lines:
          - 1797
          - 1839
        sha256: d2c1bcd41aa9b6b2f5f4356429b65017325c9fbfd32650751dfbc43471b4fc46
        licence: Apache-2.0
        note: computeDynamicVsmExponent in ShadowMapManager.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: shaders/src/surface_shadowing.fs
        lines:
          - 24
          - 78
        sha256: 65570a6306929d263b852895f05c4c23e759752ec8bd61b1a92bfdd559c94046
        licence: Apache-2.0
        note: ShadowSample_PCF_Low in surface_shadowing.fs
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: shaders/src/surface_shadowing.fs
        lines:
          - 80
          - 98
        sha256: f38b0096e72798837ad4b50c40de30f874467bc7585c0ab2c745e3dee196b341
        licence: Apache-2.0
        note: ShadowSample_PCF in surface_shadowing.fs
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: shaders/src/surface_shadowing.fs
        lines:
          - 144
          - 202
        sha256: 4e3fdd8b45dceb41969b53ec745320c85ad214602758df0fff48a548aa024e6d
        licence: Apache-2.0
        note: evaluateEVSM in surface_shadowing.fs
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: shaders/src/surface_shadowing.fs
        lines:
          - 215
          - 272
        sha256: 0eb3c1a06416a8c7684492f1851c285331840adefe18eb4759e5213d0c8c58e0
        licence: Apache-2.0
        note: searchLod in surface_shadowing.fs
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: shaders/src/surface_shadowing.fs
        lines:
          - 277
          - 334
        sha256: 76b2f09b3338dba4bd6ef870e22e0dde899bf005df413955327777892968b0f1
        licence: Apache-2.0
        note: idealLod in surface_shadowing.fs
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: shaders/src/surface_shadowing.fs
        lines:
          - 351
          - 388
        sha256: db72d8ee2af153c35123cda4082023b808c6c650ed0252409179ab23538923da
        licence: Apache-2.0
        note: finalMoments in surface_shadowing.fs
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: shaders/src/surface_shadowing.fs
        lines:
          - 13
          - 17
        sha256: 946344a0755b27c932556c952ba0b542b441dc4482d5c707f3cc25314a032e19
        licence: Apache-2.0
        note: SHADOW_SAMPLING_EVSSM_NOISE in surface_shadowing.fs
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: shaders/src/surface_shadowing.fs
        lines:
          - 485
          - 517
        sha256: eb7901a031954e0668cdd642e2f94aa3c699f1dec1f66572ff137dd27da4c279
        licence: Apache-2.0
        note: getPointLightFace in surface_shadowing.fs
  - id: therealmjp-shadows
    variant: MJP Shadows sample
    repo: TheRealMJP/Shadows
    commit: a83ce99377c7b46f2faecfbd7769726004f4db81
    tech: HLSL, Direct3D 11
    licence: MIT
    summary: "MJP's Shadows sample compares shadow filters on cascaded maps: Poisson disc PCF, optionally rotated per pixel, with a receiver-plane depth bias; variance shadow maps turned into visibility by a Chebyshev bound; moment shadow maps with four moments and a Hamburger or Hausdorff bound; and an optimised PCF like the one used in The Witness."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: TheRealMJP/Shadows
        commit: a83ce99377c7b46f2faecfbd7769726004f4db81
        path: Shadows/Mesh.hlsl
        lines:
          - 279
          - 339
        sha256: 3b95e827bfe5ff89ebc8ea9f15981445eced05f26c47222c0dd25cd57b75f233
        licence: MIT
        note: random-disc PCF with receiver-plane bias in Mesh.hlsl
      - kind: code
        repo: TheRealMJP/Shadows
        commit: a83ce99377c7b46f2faecfbd7769726004f4db81
        path: Shadows/Mesh.hlsl
        lines:
          - 445
          - 456
        sha256: 9f9da7f34c3877e95f4a0792d66e665ea3d7ef66f8ad497057cb602c7a302d24
        licence: MIT
        note: VSM sampling in Mesh.hlsl
      - kind: code
        repo: TheRealMJP/Shadows
        commit: a83ce99377c7b46f2faecfbd7769726004f4db81
        path: Shadows/VSM.hlsl
        lines:
          - 69
          - 84
        sha256: 4f61c4f136120fa7b823b3e5c0a8ca2f1741dd8780265210f3e19bd9609f5230
        licence: MIT
        note: ChebyshevUpperBound in VSM.hlsl
      - kind: code
        repo: TheRealMJP/Shadows
        commit: a83ce99377c7b46f2faecfbd7769726004f4db81
        path: Shadows/Mesh.hlsl
        lines:
          - 485
          - 503
        sha256: 9b0532fb742ca58056bc2843580f4867b9e4875c4fb603692d4c76eb8a1cdde3
        licence: MIT
        note: MSM sampling in Mesh.hlsl
      - kind: code
        repo: TheRealMJP/Shadows
        commit: a83ce99377c7b46f2faecfbd7769726004f4db81
        path: Shadows/Mesh.hlsl
        lines:
          - 526
          - 546
        sha256: 67b71cade04c2b73c7235fb3402a31f36be6fb2f8269dc2ca6f8f35a30403925
        licence: MIT
        note: optimised PCF setup in Mesh.hlsl
related:
  - rendering.clustered-light-culling
  - rendering.temporal-antialiasing
  - atmosphere.sky-atmosphere-luts
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Materials and the lighting model. Cascades only change how shadow visibility is looked up."
  - "The camera's near and far planes, which the splits read but do not change."
---

## Inputs and assumptions

One directional light (the sun), a perspective camera with near and far distances, a cascade count (three.js defaults to 3; 3 or 4 is common) and a shadow-map size per cascade. The problem it solves: a single shadow map stretched over the whole view gives blocky shadows near the camera, where each screen pixel covers a tiny patch of ground, and wastes detail far away. GPU Gems 3 calls this perspective aliasing.

## Reference mechanism

Split the view depth range into slices. Each slice gets its own orthographic shadow camera looking along the sun, sized to cover just that slice, and its own shadow map. When shading a pixel, pick the cascade whose slice contains the pixel's depth and sample that map.

Where to cut matters most. Uniform splits (equal depth steps) waste detail far away. Logarithmic splits (each slice a constant ratio longer than the last) match how perspective shrinks things, but make the first slice tiny. The practical split scheme of Zhang et al., used in GPU Gems 3, blends the two with a weight lambda. The cited three.js code has all three plus a custom callback, and its practical mode fixes lambda at 0.5.

For each slice, three.js transforms the eight corners into the light's space, takes their bounding box, and moves the shadow camera to the box centre, pulled back towards the light by a margin. The size of the shadow camera is a square whose side is the longest diagonal of the slice, so it stays the same when the camera turns. Its centre is then rounded down to a whole number of shadow-map texels. Together these stop shadow edges crawling ("shimmering") as the player moves, the artefact Microsoft's article describes.

## Data contract

In: camera near, far (capped by a max distance), field of view, aspect; light direction; cascade count; split mode. Out per cascade: a split distance, a light view-projection matrix and a shadow map; the shader also needs the split distances to choose a cascade.

## Implementation sequence

1. Compute split fractions: uniform near + (far - near) * i / n, log near * (far / near)^(i / n), practical = lerp(uniform, log, lambda).
2. Build the sub-frustum for each slice from the camera projection.
3. Per frame, per cascade: transform its corners into light space, find the box centre, snap it to texel size = width / map size, place the shadow camera there.
4. Render casters into each cascade's map (cull casters per cascade).
5. In the lit shader, compare view depth with the splits, sample that cascade with a depth bias, and optionally fade between neighbouring cascades.

## Pitfalls and failure modes

Shimmering when the box size changes with camera rotation or the centre is not snapped. A visible seam where one cascade hands over to the next; three.js has an optional fade that widens each cascade. Casters outside the slice but between it and the sun must still be drawn, hence the margin towards the light. Each cascade has a different texel size, so a fixed depth bias is wrong for some of them. Recomputing splits every frame from scene depth makes edges shimmer; Microsoft recommends fixed intervals per scene.

## Performance notes

Cost is one extra shadow pass per cascade, so draw-call culling per cascade matters. Far cascades can update less often. No measured numbers were taken for this card.

## Test vectors

Near 1, far 100, 4 cascades. Uniform fractions: 0.2575, 0.505, 0.7525, 1. Logarithmic: 0.0316, 0.1, 0.3162, 1. Practical with lambda 0.5: 0.1446, 0.3025, 0.5344, 1 (split distances about 14.5, 30.3, 53.4 and 100).

## Alternatives

A single shadow map with a warped projection (perspective or light-space perspective shadow maps). Virtual shadow maps (one huge sparse map, only the needed pages rendered). Ray-traced shadows where hardware allows. Baked lightmaps for static scenes.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Filament shadow map manager (google/filament). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/), for the extra implementation listed on this card: MJP Shadows sample (TheRealMJP/Shadows, MIT). The source is the upstream code, read at the pinned commit in that entry. This card is the registry's own description of that code.

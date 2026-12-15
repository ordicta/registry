---
id: lighting.voxel-cone-tracing
title: Voxel cone tracing for indirect light
summary: Voxelise the lit scene into a mipmapped 3D texture, then approximate indirect light by marching a few widening cones that sample coarser mips as they go.
domain: lighting
tags:
  - global-illumination
  - voxels
  - cone-tracing
status: draft
diagram:
  file: voxel-cone-tracing.svg
  alt: "From a surface point several cones open over the hemisphere. Along each cone the sample footprint grows with distance, so samples read coarser mip levels of the voxel radiance texture: mip 0, 1, 2, 3. Colour accumulates front to back until opacity reaches one."
references:
  - kind: code
    repo: Friduric/voxel-cone-tracing
    commit: 746fa6cd1f8c2703ad12937128cc65b1798ec4bd
    path: Shaders/Voxel Cone Tracing/voxel_cone_tracing.frag
    lines:
      - 128
      - 156
    sha256: c5bf991604e8a6e72fb25f83ed8f5ee65f540fa71c71b1ed3b04704951de3962
    licence: MIT
    note: Diffuse cone march with mip level chosen from cone diameter.
  - kind: doc
    title: Interactive Indirect Illumination Using Voxel Cone Tracing (Crassin et al., 2011)
    url: https://research.nvidia.com/sites/default/files/pubs/2011-09_Interactive-Indirect-Illumination/GIVoxels-pg2011-authors.pdf
implementations:
  - id: mrdoob-three-js
    variant: three.js VXGI
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    tech: JavaScript
    licence: MIT
    summary: The three.js VXGI example gathers scene voxels into a radiance and opacity volume, builds its mip levels, and cone-traces it in a node material for indirect light and AO.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIConeTracer.js
        lines:
          - 12
          - 34
        sha256: 946f68175df42e5b70d93cf5ec0ce33d44579383a1b7688616dd1f85c7cd2456
        licence: MIT
        note: intersectVolume in VXGIConeTracer.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIConeTracer.js
        lines:
          - 92
          - 145
        sha256: ea2d1b22bf6c7b3cfed3f871bc25f2235bcfea961cc5f6813c1a02a96f74b3b0
        licence: MIT
        note: aoFalloff in VXGIConeTracer.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIConeTracer.js
        lines:
          - 146
          - 193
        sha256: fa356fcdfbc5a78cbbe7372394cd19ea059bfc7d8efe9567bbd912d881937c7b
        licence: MIT
        note: radiance in VXGIConeTracer.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIConeTracer.js
        lines:
          - 211
          - 242
        sha256: 9c3c13691b994d1ac926f2ec13e73dfa3f3b4ff528f6249744f6af85de0c5635
        licence: MIT
        note: gather in VXGIConeTracer.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGISceneCollector.js
        lines:
          - 275
          - 330
        sha256: 8bceca426ea37a3c1cd53783bf8677486ffd66ef8ee3ba0bd1aeb2b99ce1cde3
        licence: MIT
        note: longest in VXGISceneCollector.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGISceneCollector.js
        lines:
          - 374
          - 420
        sha256: 580f45a0a6e7b22204889572dccc2dfb93c22f319acfed68925d7b98c7397879
        licence: MIT
        note: alpha in VXGISceneCollector.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGISceneCollector.js
        lines:
          - 495
          - 524
        sha256: 698961ab8024ce3ce0d99e3a7f9683a9e56eae73acd44615ae26d97d858b3d09
        licence: MIT
        note: computeSolidVoxels in VXGISceneCollector.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 12
          - 16
        sha256: 87b701fa080f76c1e842f87a6416dca5d83b83c9d5350b13616b1259b2b55b83
        licence: MIT
        note: CLOSENESS_LEVELS in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 89
          - 139
        sha256: 43ecb508974088a9400f7f8ce5c37516c6ded85586892775bde6638ffad34d12
        licence: MIT
        note: resolution in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 141
          - 159
        sha256: 118c4139694e54b87608fa5d903da64cd17697fe0def3168de7f9e1b03e43cca
        licence: MIT
        note: directionalRadiance in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 178
          - 209
        sha256: 7528ad7fb7b9d013093c35c67e6b0fccee93799c08efb4c16633f089cb9f6eba
        licence: MIT
        note: stepScale in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 295
          - 298
        sha256: f758a575fe0ffe9e625de8621622d357c45ff7c8677fb7889464efd8dd6baac7
        licence: MIT
        note: _traceDistance in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 367
          - 395
        sha256: d36721cc739bc0bdfde1320fdf70d96eea8337c6fbee1c4ba7fd2061aca5c2da
        licence: MIT
        note: update in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 410
          - 460
        sha256: 3d6795e6ead2360a9212938b96256f5db93bb27276605ea6123b4fd7a289e4db
        licence: MIT
        note: voxelSize in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 491
          - 550
        sha256: 12c5a1f9938b9991a1c670b8d1fb0abb74fc74f6715f3c715ace41feeffc6cac
        licence: MIT
        note: _allocateGrid in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 542
          - 556
        sha256: 983ebf43377e37f29dd8f00e121e8ed9f59f7a1085b400d87d45969e49ac6bd8
        licence: MIT
        note: _createTexture in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 658
          - 706
        sha256: 977842fd47b51bf2319893aecee85ef51e8819caaf37f4a9a42b67f0231740e5
        licence: MIT
        note: shadowTexture in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 710
          - 742
        sha256: ac9a0c695d81793caeddf7b77ed7344b3d433680846e36c05e3f1ec56ad5b296
        licence: MIT
        note: _updateLighting in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 852
          - 900
        sha256: f97d4aa40d3ac017474d480e1cee4d1c1bd95f5e8fbca5181c108158cd2fcd7a
        licence: MIT
        note: invSubVoxel in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 902
          - 955
        sha256: c8587947b3dc0c207b8228e1d77f3eee934dc21637d908c19d353d533cbb4d57
        licence: MIT
        note: closeness in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 967
          - 1003
        sha256: 0ba688fe45d28610adac648c32f5dbecac8a9fae6a108e5c27f6eb613d4c753e
        licence: MIT
        note: coverage in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 1007
          - 1065
        sha256: 01d861801a3eab518310ba26050e3bee78e54c7408a74f277855101d6cc0eac1
        licence: MIT
        note: combine in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 1067
          - 1104
        sha256: bc1ee37d8616bb0681a2cd680229dace6eba52da71745e7c485874ff40c92c33
        licence: MIT
        note: _createRadianceMipKernel in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 1239
          - 1258
        sha256: 52446100adf1d379efed3b34352e0258a1f630303e56554d0e88035ea1463162
        licence: MIT
        note: maxSteps in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 1274
          - 1313
        sha256: 5f1e2384def261c99ff5442b07fd5fd0515152fb9fcad1d01055818b8255072a
        licence: MIT
        note: visibility in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 1372
          - 1388
        sha256: e95581e7397621955009602a1b341b63e011b03db9b2323f7f541dbf31873392
        licence: MIT
        note: irradiance in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGIVolume.js
        lines:
          - 1396
          - 1440
        sha256: 89de3dcb5fdc5c2dbd1dbc83e0d1cc612cb5d0687551a38d4d082d43c11a0381
        licence: MIT
        note: _createBounceKernel in VXGIVolume.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGINode.js
        lines:
          - 118
          - 173
        sha256: a98a2abe17c239287215f735d1f415cc2f75387c6e13409704a770c887e0bff3
        licence: MIT
        note: normalOffset in VXGINode.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGINode.js
        lines:
          - 429
          - 476
        sha256: fd5d7d8c919968b13267912819e535e58eae83eb79d12a2eb27a46b8f2649ebc
        licence: MIT
        note: occlusion in VXGINode.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/lighting/vxgi/VXGINode.js
        lines:
          - 558
          - 580
        sha256: 0335913b5dbeafac52b552c7fb5e688daf7812528fc6f75e31aba197985687f7
        licence: MIT
        note: outputStruct in VXGINode.js
related:
  - lighting.ddgi-probes
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Direct lighting and shadow maps, which stay as they are; cone tracing adds indirect light."
  - "Scene meshes. Voxelisation renders a copy into a 3D texture."
---

## Inputs and assumptions

A 3D radiance texture with mipmaps, filled by voxelising the scene with direct light.

## Reference mechanism

For diffuse light trace about 5-9 cones over the hemisphere. Along each cone, the sample footprint grows with distance, so the mip level is log2(diameter / voxelSize). Accumulate colour front to back with alpha from occupancy until opacity reaches 1. Specular uses one narrow cone along the reflection.

## Data contract

In: world position, normal, voxel texture bounds. Out: indirect diffuse and specular radiance.

## Implementation sequence

1. Voxelise with conservative rasterisation.
2. Inject direct light.
3. Build mips.
4. Trace cones per pixel.

## Pitfalls and failure modes

Light leaks through thin walls at coarse mips. Re-voxelising dynamic scenes is costly.

## Performance notes

Cone count and step size trade quality for time.

## Test vectors

None yet.

## Alternatives

Probe GI (DDGI) for fewer leaks; screen-space GI for cheap results.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: three.js VXGI (mrdoob/three.js). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

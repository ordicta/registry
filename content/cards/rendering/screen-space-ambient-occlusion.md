---
id: rendering.screen-space-ambient-occlusion
title: Screen-space ambient occlusion (SSAO)
summary: Darken creases, corners and contact points by checking, for each pixel, how many nearby sample points in a small hemisphere are hidden behind the depth buffer.
domain: rendering
tags:
  - ambient-occlusion
  - post-processing
  - depth-buffer
  - hemisphere-kernel
  - g-buffer
status: draft
diagram:
  file: screen-space-ambient-occlusion.svg
  alt: Side view of a floor meeting a wall, with one pixel on the floor near the corner. A half-dome of sample points sits on the pixel, turned to follow the surface normal. Samples that end up inside the wall, behind what the depth buffer shows, are marked as blocked; the rest are open. Below, the steps run from depth and normal, through the rotated kernel, projecting each sample to the screen and comparing depths with a range check, to the blocked fraction, a blur and the final darkening.
demo:
  id: ssao
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/shaders/SSAOShader.js
    lines:
      - 164
      - 196
    sha256: 37bda605fc2a7f6b0fd82a3b5daa6ed8480a17834de18678002478a4b1f19c53
    licence: MIT
    note: Per pixel, turns the kernel into a frame built from the normal and a tiled random vector, projects each sample to the screen, reads the stored depth and counts it as blocked only if the depth gap is between minDistance and maxDistance. Output is 1 minus the blocked fraction.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/postprocessing/SSAOPass.js
    lines:
      - 441
      - 458
    sha256: af34816a44cd41d00e7860589fad31d8339701e40dc65d8ca93c2640c83f7eb2
    licence: MIT
    note: Builds the sample kernel once. Random directions in the upper half (z from 0 to 1), normalised, then scaled by lerp(0.1, 1, (i / n) squared) so more samples sit close to the pixel.
  - kind: doc
    title: John Chapman, SSAO Tutorial (2013)
    url: https://john-chapman-graphics.blogspot.com/2013/01/ssao-tutorial.html
implementations:
  - id: gametechdev-xegtao
    variant: XeGTAO horizon-based AO
    repo: GameTechDev/XeGTAO
    commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
    tech: HLSLI / C / HLSL / C++
    licence: MIT
    summary: Intel's ground-truth AO builds a viewspace depth mip chain, finds the horizon angles along a few screen-space slices per pixel, integrates the visible arc against the normal and then runs an edge-aware denoise.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/vaGTAO.hlsl
        lines:
          - 52
          - 85
        sha256: 1846518e8f906b4538e9c8cda2f368e5189dfa1a71e2b89129cb61150b03f9aa
        licence: MIT
        note: LoadNormal in vaGTAO.hlsl
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.h
        lines:
          - 101
          - 159
        sha256: 127a88feabb869da032511a0adc774d7920b92064fa3a1b8ab91f1a51b857ace
        licence: MIT
        note: GTAOSettings in XeGTAO.h
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.h
        lines:
          - 163
          - 198
        sha256: 178486ef2f055fcb2e72fe8581583093dc820a0e268be149adc6a89f5aab783e
        licence: MIT
        note: GTAOUpdateConstants in XeGTAO.h
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 103
          - 160
        sha256: b179671eea9c2f6f0c6525cbda827f0e3543d042fbb838ac5b13ed8e64168e05
        licence: MIT
        note: XeGTAO_CalculateEdges in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 170
          - 206
        sha256: dbaf2472366d840819c9041bb38cfca5c5e3070726aaa2e9f07493a32cb08b24
        licence: MIT
        note: XeGTAO_OutputWorkingTerm in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 211
          - 243
        sha256: e59f66a4cc1c01840cbfdd6dc150a41e8f991f3c8815e330f8dfb933c5c3ba33
        licence: MIT
        note: XeGTAO_RotFromToMatrix in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 245
          - 287
        sha256: c4729348ee455893f83fff1ec050895e4066c9f0321a37adebd1b4b2c7fb4ecf
        licence: MIT
        note: XeGTAO_MainPass in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 300
          - 352
        sha256: 21a47ffe12b345bee1054ae2a0bea4621e51fc10fba71828301a6c55df073281
        licence: MIT
        note: screenspaceRadius in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 366
          - 414
        sha256: 210d18e5c60211a28c7a9be4b0f1bdd526ebcfa4cbe51199c65f0efb570888fb
        licence: MIT
        note: projectedNormalVec in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 416
          - 442
        sha256: 25ed993aaf50f630d964d54ba35b0a971333242976b11c4b92f5b88a268f86eb
        licence: MIT
        note: mipLevel in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 458
          - 507
        sha256: ccf031d7203a9bdb763d432f098fece9643427d3f48ce3e34f5de9915ccea98d
        licence: MIT
        note: horizonCos0 in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 531
          - 562
        sha256: 9bc47ce372a287126450d01c14da3eb55dd1413f316871f7b15d9068e8aaa514
        licence: MIT
        note: localVisibility in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 578
          - 637
        sha256: 6909de2f76acc9b0f03270953d9900fcd763d0e3a014696e90bdd5f5f2fa42eb
        licence: MIT
        note: XeGTAO_DepthMIPFilter in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 639
          - 696
        sha256: 047e4293783a92418301da036f882a10f0fd0b94f8a3e6ea361669d42798cddf
        licence: MIT
        note: XeGTAO_UnpackEdges in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 704
          - 755
        sha256: 1b01b95a5841d76635d2d39007727f0ba5af272b090c88d37930386b89bf8873
        licence: MIT
        note: XeGTAO_Denoise in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 757
          - 816
        sha256: 9df54a621b6f2177bda2e08c5978129db758676facf0f07d59951acc2d37f1b6
        licence: MIT
        note: edgesC_LRTB in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Shaders/XeGTAO.hlsli
        lines:
          - 829
          - 854
        sha256: 72b6175cc29953a45ff887640134b6c8ba74d2963b36ad56032a9150e2d39e0a
        licence: MIT
        note: XeGTAO_ComputeViewspaceNormal in XeGTAO.hlsli
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Effects/vaGTAO.cpp
        lines:
          - 35
          - 54
        sha256: 3ab36870a90967fe01b492bbd45f4550e58cd514762c53e837e354529836e67d
        licence: MIT
        note: m_hilbertLUT in vaGTAO.cpp
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Effects/vaGTAO.cpp
        lines:
          - 239
          - 287
        sha256: 4aa90310f2bfb38c18f1308ad92c7a3d906625cc5cd382d3335f95fabe4796ab
        licence: MIT
        note: m_workingAOTermPong in vaGTAO.cpp
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Effects/vaGTAO.cpp
        lines:
          - 289
          - 335
        sha256: c51565ea28886caa45432e81113802da107059d9a0300b73b53dee7f0d09b669
        licence: MIT
        note: Compute in vaGTAO.cpp
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Effects/vaGTAO.cpp
        lines:
          - 336
          - 377
        sha256: d30a27462d3d4a6485042f3dc996652c93926b2f30fa43a10a984d7a089a9a36
        licence: MIT
        note: m_CSGenerateNormals in vaGTAO.cpp
      - kind: code
        repo: GameTechDev/XeGTAO
        commit: a5b1686c7ea37788eeb3576b5be47f7c03db532c
        path: Source/Rendering/Effects/vaGTAO.cpp
        lines:
          - 379
          - 401
        sha256: fd144faea88eb2b9d6b51198310a1d633de23359326be1c74e910f0d4b4a3303
        licence: MIT
        note: passCount in vaGTAO.cpp
  - id: n8python-n8ao
    variant: N8AO accumulating hemisphere AO
    repo: N8python/n8ao
    commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
    tech: JavaScript
    licence: CC0-1.0
    summary: A three.js post pass that samples a hemisphere of points around each pixel against a depth mip atlas, blurs the result, and averages frames while the camera stays still.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/EffectShader.js
        lines:
          - 69
          - 107
        sha256: b28261a20284c0c69de1cde3df2c29813805b4b5116bacca8d357371d56bff20
        licence: CC0-1.0
        note: getWorldPosLog in EffectShader.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/EffectShader.js
        lines:
          - 179
          - 238
        sha256: 529c8d0374dfefc734e14796ec20b7dfe2ab73c559b3c7b97f00f704baa02e9b
        licence: CC0-1.0
        note: offset in EffectShader.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/EffectShader.js
        lines:
          - 242
          - 263
        sha256: 7fc2b99a00c308205d0745c705119b6437647ae72e0a7da4e28335e865d1f59b
        licence: CC0-1.0
        note: screenDelta in EffectShader.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/EffectShader.js
        lines:
          - 274
          - 309
        sha256: d9f2390be13b12634f151cd9c1ce1acbc83d11effafc7cc7477de6509d545734
        licence: CC0-1.0
        note: totalWeight in EffectShader.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/N8AOPass.js
        lines:
          - 94
          - 147
        sha256: 4361f5da50b6a527877797a6b32ec1b5e3b363210760a7565df15102cb55691f
        licence: CC0-1.0
        note: accumulate in N8AOPass.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/N8AOPass.js
        lines:
          - 226
          - 285
        sha256: df946e56989b03425f4b5603db1213ea21e1a3d32335eba044e4b7a7a639f6f5
        licence: CC0-1.0
        note: accumulationQuad in N8AOPass.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/N8AOPass.js
        lines:
          - 583
          - 637
        sha256: a67a2b4251972a9dc4c327b9dff8ae3356e8eaccc9987198887e7798d525fa80
        licence: CC0-1.0
        note: generateHemisphereSamples in N8AOPass.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/N8AOPass.js
        lines:
          - 656
          - 710
        sha256: dc75a42ed2a2a29407c57b56d70256aabd1bf8163b4425a3f4ddbc8f317374b4
        licence: CC0-1.0
        note: autoRenderBeauty in N8AOPass.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/N8AOPass.js
        lines:
          - 711
          - 756
        sha256: 0fb4b8070b5c9e2bf631c4a949b97fb2c01c91d4e7acfa253c9ed657576f35c2
        licence: CC0-1.0
        note: beautyRenderTarget in N8AOPass.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/N8AOPass.js
        lines:
          - 759
          - 802
        sha256: 043b4ce03b9c15e9fa01efbc2049478501b610dac24f7603fd088517de3f4e3a
        licence: CC0-1.0
        note: writeTargetInternal in N8AOPass.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/N8AOPass.js
        lines:
          - 816
          - 862
        sha256: 5e72e60014141265fc73078cc2abbf1815c59e5d0dd2c93dc93bff687254d742
        licence: CC0-1.0
        note: effectCompositerQuad in N8AOPass.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/N8AOPass.js
        lines:
          - 906
          - 923
        sha256: 74fcf767bfa9f36228bbe08f8f00c5c06e5eb0f6a61b10c9d4b736c60daef656
        licence: CC0-1.0
        note: mode in N8AOPass.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/DepthMipAtlas.js
        lines:
          - 10
          - 49
        sha256: 4f185fb9f2f40c988e462df68b4a5a6a7b3823ee521cb86ceb35ae6d03b998d0
        licence: CC0-1.0
        note: DEPTH_MIP_BIAS in DepthMipAtlas.js
      - kind: code
        repo: N8python/n8ao
        commit: d86b3e5c3ebc9f00a6b6613f22b391bb0915c579
        path: src/DepthMipAtlas.js
        lines:
          - 61
          - 102
        sha256: c542465b8411ea07c70ce4b49984b93418ac2da2445498e9de07f3bc5fcb8135
        licence: CC0-1.0
        note: atlasWidth in DepthMipAtlas.js
related:
  - voxels.voxel-ambient-occlusion
  - lighting.ddgi-probes
  - rendering.temporal-antialiasing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Direct lighting and shadows. SSAO only darkens ambient light."
  - "The depth and normal buffers, which it reads."
---

## Inputs and assumptions

A depth buffer and per-pixel normals from the main pass (a G-buffer or a normal pre-pass), the camera's projection matrix and near and far planes, and a small tiled noise texture. Chapman's tutorial sets out the method used here: a normal-oriented hemisphere of samples instead of a full sphere, so flat surfaces do not darken themselves.

## Reference mechanism

Once at start-up, the cited three.js pass builds a kernel of n sample vectors in a unit half-dome (z up), and scales sample i by lerp(0.1, 1, (i / n)²) so most samples sit near the centre, where nearby geometry matters most.

Per pixel, the shader rebuilds the view-space position from depth, reads the normal, and makes a tangent frame from the normal and a random vector read from a 4 × 4 noise tile. Rotating the kernel by this frame turns the dome to follow the surface and varies it from pixel to pixel. Each sample point is the pixel position plus the rotated vector times kernelRadius. It is projected to the screen, the stored depth at that spot is read, and the sample counts as blocked if the sample lies behind the stored surface by more than minDistance and less than maxDistance. The upper limit stops a far-away background object from darkening a pixel at a silhouette. Occlusion is the blocked fraction, and the output is 1 minus that. The noisy result is then blurred, which three.js does in a separate pass.

## Data contract

In: depth (and linear depth helpers), view-space normals, projection matrix, kernel (n vec3), noise tile, radius and range limits. Out: one channel, 1 = open, 0 = fully blocked, used to scale ambient or indirect light only, not direct light.

## Implementation sequence

1. Render depth and normals.
2. Build the kernel once (16 to 64 samples) and a small random rotation tile.
3. Run the SSAO pass at full or half resolution.
4. Blur it with a small depth-aware blur to remove the noise-tile pattern.
5. Multiply ambient and indirect lighting by the result.

## Pitfalls and failure modes

Without the range check, dark halos appear around objects in front of distant backgrounds. A kernel radius in the wrong units (it is in view space) makes the effect vanish or smear across the scene. Too few samples without a blur shows the 4 × 4 noise pattern. It only sees what is on screen, so occlusion from off-screen or hidden objects is missing and changes as the camera turns. Applying it to direct sunlight looks wrong; it is meant for ambient light.

## Performance notes

Cost is n texture reads per pixel plus the blur, so sample count and resolution are the main levers; half resolution with a depth-aware upsample is common. No measured numbers were taken for this card.

## Test vectors

A flat floor with nothing nearby: output 1 everywhere (the half-dome never goes below the surface). The inside corner where floor meets wall: noticeably below 1. A sphere floating far in front of a wall: no dark ring on the wall, because the depth gap is larger than maxDistance.

## Alternatives

Horizon-based AO (HBAO) and ground-truth AO (GTAO) march along screen directions and give better-shaped results for similar cost. Baked or voxel AO for static or voxel worlds. Ray-traced AO where hardware allows.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementations listed on this card: XeGTAO horizon-based AO (GameTechDev/XeGTAO) and N8AO accumulating hemisphere AO (N8python/n8ao). The source is the upstream code, read at the pinned commits in those entries. This card is the registry's own description of that code.

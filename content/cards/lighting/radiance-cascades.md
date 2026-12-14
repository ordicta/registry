---
id: lighting.radiance-cascades
title: Radiance cascades for 2D global illumination
summary: Light a 2D scene with short rays from many dense probes and longer rays from fewer sparse ones, each cascade covering the next distance band, then merge the bands coarse to fine for soft shadows.
domain: lighting
tags:
  - global-illumination
  - radiance-cascades
  - probes
  - 2d-lighting
  - distance-field
  - discovered-via-blueprintbin
status: draft
diagram:
  file: radiance-cascades.svg
  alt: 'Outline of Radiance cascades for 2D global illumination. Left: the 6 steps of the implementation sequence in order, from "Render emissive and occluding shapes and build a distance field from them" to "Fix ringing at band seams with longer intervals or a bilinear-correct merge". Right: the 2 implementations the card compares: GameMaker radiance cascades shaders (Yaazarai/GMShaders-Radiance-Cascades), src-dgi surfel cascades (mxcop/src-dgi). Bottom: the main cost note.'
references:
  - kind: code
    repo: Yaazarai/GMShaders-Radiance-Cascades
    commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
    path: RadianceCascades-Optimized/shaders/Shd_RadianceCascades/Shd_RadianceCascades.fsh
    lines:
      - 11
      - 51
    sha256: 1aa126322816a2863b10b6e54c237fd9c26b8941b3a57efdb3c07a5f43b4c019
    licence: Unlicense
    note: cascadeTexelInfo in Shd_RadianceCascades.fsh
  - kind: code
    repo: Yaazarai/GMShaders-Radiance-Cascades
    commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
    path: RadianceCascades-Optimized/shaders/Shd_RadianceCascades/Shd_RadianceCascades.fsh
    lines:
      - 54
      - 85
    sha256: c3e6d6db334fca5bfa3e28fe0f770061cfd1f95fb56c3340ac8eb2bdac6f8e3a
    licence: Unlicense
    note: clampedUVN1 in Shd_RadianceCascades.fsh
  - kind: code
    repo: Yaazarai/GMShaders-Radiance-Cascades
    commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
    path: RadianceCascades/shaders/Shd_RadianceIntervals/Shd_RadianceIntervals.fsh
    lines:
      - 28
      - 84
    sha256: 198e45b0ebda47b3b7a65ef878afb155a58ccca23098fa49ca3a154d8f58a33d
    licence: Unlicense
    note: marchInterval_VanillaBranch in Shd_RadianceIntervals.fsh
implementations:
  - id: yaazarai-gmshaders-radiance-cascades
    variant: GameMaker radiance cascades shaders
    repo: Yaazarai/GMShaders-Radiance-Cascades
    commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
    tech: FSH
    licence: Unlicense
    summary: Yaazarai's GameMaker shaders store each cascade in one texture with probes grouped by direction, sphere-trace a distance field over each probe's interval, and merge with the next cascade in the same pass, with variants that fix bilinear, nearest and interlaced merge artefacts.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Yaazarai/GMShaders-Radiance-Cascades
        commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
        path: RadianceCascades-Optimized/shaders/Shd_RadianceCascades/Shd_RadianceCascades.fsh
        lines:
          - 11
          - 51
        sha256: 1aa126322816a2863b10b6e54c237fd9c26b8941b3a57efdb3c07a5f43b4c019
        licence: Unlicense
        note: cascadeTexelInfo in Shd_RadianceCascades.fsh
      - kind: code
        repo: Yaazarai/GMShaders-Radiance-Cascades
        commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
        path: RadianceCascades-Optimized/shaders/Shd_RadianceCascades/Shd_RadianceCascades.fsh
        lines:
          - 54
          - 85
        sha256: c3e6d6db334fca5bfa3e28fe0f770061cfd1f95fb56c3340ac8eb2bdac6f8e3a
        licence: Unlicense
        note: clampedUVN1 in Shd_RadianceCascades.fsh
      - kind: code
        repo: Yaazarai/GMShaders-Radiance-Cascades
        commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
        path: RadianceCascades-Optimized/shaders/Shd_RadianceCascades_BilinearFix/Shd_RadianceCascades_BilinearFix.fsh
        lines:
          - 11
          - 44
        sha256: 7eab04d40415c0a9d5473a5be773d6d0dd690ba061d5bd0bddc73344b104313d
        licence: Unlicense
        note: mergeNearestProbe in Shd_RadianceCascades_BilinearFix.fsh
      - kind: code
        repo: Yaazarai/GMShaders-Radiance-Cascades
        commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
        path: RadianceCascades-Optimized/shaders/Shd_RadianceCascades_BilinearFix/Shd_RadianceCascades_BilinearFix.fsh
        lines:
          - 48
          - 104
        sha256: b4e5334ab2f0a36a1578a7fadbc6b9c06d66c26549d3738661d87094c1ff8d17
        licence: Unlicense
        note: ray_start in Shd_RadianceCascades_BilinearFix.fsh
      - kind: code
        repo: Yaazarai/GMShaders-Radiance-Cascades
        commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
        path: RadianceCascades-Optimized/shaders/Shd_RadianceCascades_NearestFix/Shd_RadianceCascades_NearestFix.fsh
        lines:
          - 39
          - 84
        sha256: 3e2ae565fe570f5de4b67a03ad82bc1734bf6bdca5d98b6c7554fe25bf8f5f0c
        licence: Unlicense
        note: probeN1 in Shd_RadianceCascades_NearestFix.fsh
      - kind: code
        repo: Yaazarai/GMShaders-Radiance-Cascades
        commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
        path: RadianceCascades-Optimized/shaders/Shd_RadianceCascades_InterlacedFix/Shd_RadianceCascades_InterlacedFix.fsh
        lines:
          - 39
          - 52
        sha256: 6f2d7ea09e884c0efdcd7e3776cc42d654f4c0c17e63613d2e47c490ddba9322
        licence: Unlicense
        note: getInterlacedProbes in Shd_RadianceCascades_InterlacedFix.fsh
      - kind: code
        repo: Yaazarai/GMShaders-Radiance-Cascades
        commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
        path: RadianceCascades-Optimized/shaders/Shd_RadianceCascades_InterlacedFix/Shd_RadianceCascades_InterlacedFix.fsh
        lines:
          - 75
          - 105
        sha256: 96156bd0086d6846f13c1bb990007ca41bac25fb505265c011ab02bbbabf8c0c
        licence: Unlicense
        note: offset in Shd_RadianceCascades_InterlacedFix.fsh
      - kind: code
        repo: Yaazarai/GMShaders-Radiance-Cascades
        commit: 355b2a48e50d4edcf7a75a3da95f220b8d07790c
        path: RadianceCascades/shaders/Shd_RadianceIntervals/Shd_RadianceIntervals.fsh
        lines:
          - 28
          - 84
        sha256: 198e45b0ebda47b3b7a65ef878afb155a58ccca23098fa49ca3a154d8f58a33d
        licence: Unlicense
        note: marchInterval_VanillaBranch in Shd_RadianceIntervals.fsh
  - id: mxcop-src-dgi
    variant: src-dgi surfel cascades
    repo: mxcop/src-dgi
    commit: 01fc1465fc296b982c933be5fb051eb21b275b06
    tech: SLANG / C++
    licence: MIT
    summary: mxcop's Vulkan renderer applies the same cascade idea in 3D to probes placed on surfels, tracing intervals through a BVH, merging cascades in a compute pass and compositing the result as exitant radiance per pixel.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: assets/shaders/surfels/cascade.slang
        lines:
          - 3
          - 34
        sha256: ac31c5b28ada453033cbc13ad3392d01b0745f79091b213735984243c106fa51
        licence: MIT
        note: context_t in cascade.slang
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: assets/shaders/surfels/cascade.slang
        lines:
          - 54
          - 94
        sha256: 3feb1c38232f118da6decede72b28ed17358ce0e97e8aac9cc1096e3699996f4
        licence: MIT
        note: get_interval in cascade.slang
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: assets/shaders/surfels/cascade.slang
        lines:
          - 97
          - 138
        sha256: e050bc59a519af5df59d36578460e7efccf33ca02c08b465005a4975f97b151a
        licence: MIT
        note: merge_intervals in cascade.slang
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: assets/shaders/surfels/gather.slang
        lines:
          - 67
          - 124
        sha256: 4ec2b36e70c21d4cfca7d32f4594dba480831263b887929d5038b83f3ab00c71
        licence: MIT
        note: entry_compute in gather.slang
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: assets/shaders/surfels/gather.slang
        lines:
          - 125
          - 169
        sha256: 2532a0eeb3ab8fc2b0645556b7090304e993a1d247cb259373cdcc47b25ca37b
        licence: MIT
        note: trace_bvh in gather.slang
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: assets/shaders/surfels/merge.slang
        lines:
          - 1
          - 45
        sha256: f0d884ce2d45656e5435a318e23eca38e323eeb5b60167ce62a7b5d3419d3b2e
        licence: MIT
        note: cvt_4x1_2x2 in merge.slang
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: assets/shaders/surfels/merge.slang
        lines:
          - 51
          - 104
        sha256: f795cef6c44011da096b5f7a85df752451c0eb24839c20b1aba2a9e347d80477
        licence: MIT
        note: src_ptrs in merge.slang
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: assets/shaders/surfels/merge.slang
        lines:
          - 111
          - 156
        sha256: 0845799210434fba91ee5526c4435e57d75ad4b5ee8c755d12d9cd25ce099652
        licence: MIT
        note: weights_sum in merge.slang
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: assets/shaders/surfels/composite.slang
        lines:
          - 39
          - 94
        sha256: 77df60666d827bddd94441366e16e84166ac909494fa33db736af867505e6079
        licence: MIT
        note: pixel_pos in composite.slang
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: assets/shaders/surfels/composite.slang
        lines:
          - 96
          - 150
        sha256: 8c9ab02e818b6c2eacc32b59d52d47a6c7aaa735c5c25016d83750258f22ea26
        licence: MIT
        note: exitant_radiance in composite.slang
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: src/wyre/platform/vulkan/pipelines/global-illumination/cascade.cpp
        lines:
          - 9
          - 47
        sha256: f0f11a0221273d86ec3c0911bf52e86a1075b3882058c483e8061d131674d877
        licence: MIT
        note: SurfelCascadeParameters in cascade.cpp
      - kind: code
        repo: mxcop/src-dgi
        commit: 01fc1465fc296b982c933be5fb051eb21b275b06
        path: src/wyre/platform/vulkan/pipelines/global-illumination/cascade.cpp
        lines:
          - 90
          - 135
        sha256: a77b27a70a12fe39ea5236d1282d1cceb16f8acede85b0e350ccc6a6dc9d4645
        licence: MIT
        note: cache_width in cascade.cpp
related:
  - lighting.ddgi-probes
  - lighting.voxel-cone-tracing
  - rendering.sdf-sphere-tracing
  - lighting.spherical-harmonics-irradiance
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A scene texture with emissive colour and occluders, a signed or unsigned distance field built from it (for example by jump flooding), the render size, a base probe spacing, a base interval length and the number of cascades.

## Reference mechanism

The key observation is that a penumbra needs fine angular detail far from a light but fine spatial detail close to it. Cascade 0 places a probe every few pixels and casts 4 rays from each over a short interval. Each higher cascade doubles the probe spacing in each axis (a quarter as many probes) and quadruples the ray count and the interval length, and its interval starts where the previous one ended (the start is the geometric sum of earlier lengths). In the GameMaker shaders every cascade fits the same texture: the texture is split into blocks, one per direction, each holding every probe for that direction, so neighbouring texels are neighbouring probes. A texel works out its cascade's angular count, spacing, interval offset and length, then marches its rays by sampling the distance field and stepping by the stored distance, recording colour and a visibility value of zero when it hits something and one when the interval was clear. Intervals are lengthened by the diagonal of the probe spacing to hide light leaks at band boundaries. Merging runs from the top cascade down: a ray that hit something keeps its own radiance, while a clear ray adds the interpolated radiance of the matching direction in the next cascade, looked up at the nearest coarser probes. Each texel averages its four sub-rays, so a cascade-0 texel ends up holding the light arriving from all distances in its direction, and averaging all directions gives the pixel's irradiance.

## Data contract

Uniforms: render extent, cascade extent, cascade index and count, base spacing, base interval. Textures: distance field, scene colour, previous (higher) cascade. Output per texel: rgb radiance and a visibility term for one direction block of one probe. Final pass: average directions for cascade 0 and convert to display space.

## Implementation sequence

1. Render emissive and occluding shapes and build a distance field from them.
2. For the highest cascade first, compute each texel's probe position, direction, interval start and length.
3. Sphere-trace the distance field along the interval; store colour on a hit, or mark the ray clear.
4. Merge clear rays with the next cascade's interpolated radiance in the same direction.
5. Repeat down to cascade 0, then average directions per pixel for the lit image.
6. Fix ringing at band seams with longer intervals or a bilinear-correct merge.

## Pitfalls and failure modes

Plain bilinear merging between probes that see different occluders produces light leaking and ringing; the bilinear-fix variant merges per neighbour probe with its own ray. Too short a base interval misses thin occluders near probes. The distance field must be in pixel units consistent with the march step or rays overshoot. Light from very small emitters can fall between cascade-0 rays and flicker as it moves.

## Performance notes

Each cascade has about the same number of rays in total, so cost grows with the number of cascades (logarithmic in scene size) rather than with the number of lights. No numbers were measured for this card.

## Test vectors

With 4 base rays and interval 4 px: cascade 1 has 16 rays per probe, a 16 px interval starting at 4 px; cascade 2 has 64 rays, a 64 px interval starting at 20 px. A probe in an empty scene with one emitter receives light only from the direction block that points at it.

## Alternatives

Ray tracing every light with soft shadows is simpler for a few lights. Voxel cone tracing and probe grids with irradiance (DDGI) are the usual 3D counterparts. Light propagation volumes give cheaper but blurrier results.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Yaazarai/GMShaders-Radiance-Cascades (Unlicense), mxcop/src-dgi (MIT), read at the pinned commits above. This card is the registry's own description of that code.

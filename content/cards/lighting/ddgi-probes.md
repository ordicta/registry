---
id: lighting.ddgi-probes
title: Dynamic diffuse GI with irradiance probes
summary: A grid of probes each traces a few rays per frame and blends results into small irradiance and depth maps; surfaces sample nearby probes with visibility weights.
domain: lighting
tags:
  - global-illumination
  - probes
  - ray-tracing
status: draft
diagram:
  file: ddgi-probes.svg
  alt: A grid of light probes around a room with a wall. A shaded point blends its four nearest probes in 2D (eight in 3D); a probe behind the wall gets almost no weight because its stored depth shows the point is not visible from it. Probes trace a few rays each frame.
references:
  - kind: code
    repo: Friduric/voxel-cone-tracing
    commit: 746fa6cd1f8c2703ad12937128cc65b1798ec4bd
    path: Shaders/Voxel Cone Tracing/voxel_cone_tracing.frag
    lines:
      - 185
      - 215
    sha256: 36d319530b627562a0ebb29e0e623878ec5bf2325c0d6417d24eae38497d0f36
    licence: MIT
    note: "Shown for contrast: the voxel cone version of the same diffuse query."
  - kind: doc
    title: Dynamic Diffuse Global Illumination with Ray-Traced Irradiance Fields (Majercik et al., JCGT 2019)
    url: https://jcgt.org/published/0008/02/01/paper.pdf
implementations:
  - id: turanszkij-wickedengine
    variant: Wicked Engine DDGI
    repo: turanszkij/WickedEngine
    commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
    tech: HLSL / C
    licence: MIT
    summary: Wicked Engine traces rays from a grid of probes, can vary the ray count per probe, and blends irradiance and depth moments into octahedral textures.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_rayallocationCS.hlsl
        lines:
          - 15
          - 68
        sha256: b6ebc1ca305d53736696610af6a495fecf06eef3c04c548d64914014ae86af99
        licence: MIT
        note: WaveActiveMax in ddgi_rayallocationCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_rayallocationCS.hlsl
        lines:
          - 69
          - 81
        sha256: 31857924d2236bc8c8b95c65e19ebc4e028b631b010a34b2e99f7d7928538e01
        licence: MIT
        note: rayAllocation in ddgi_rayallocationCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_raytraceCS.hlsl
        lines:
          - 20
          - 68
        sha256: a6667dcf27cd17ae2bd30ef9db43fff66f97954b4420cc6c4cbe5c9d7bfa739f
        licence: MIT
        note: spherical_fibonacci in ddgi_raytraceCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_raytraceCS.hlsl
        lines:
          - 194
          - 251
        sha256: 1cd543daf49d46558740be94c5331aee140a1087b030e60918d86071539427da
        licence: MIT
        note: TraceRay_Closest in ddgi_raytraceCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_raytraceCS.hlsl
        lines:
          - 253
          - 278
        sha256: 439059382b96cb65593205fc0a179626d703e9e6e52c8fb1ecc9c0f2f64913dc
        licence: MIT
        note: saturateMediump in ddgi_raytraceCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_raytraceCS.hlsl
        lines:
          - 289
          - 333
        sha256: e1ef23ddafc89a1b04d872e08831f7aa7dd364a065ffab5fafd4912be83b6d12
        licence: MIT
        note: hit_depth in ddgi_raytraceCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_raytraceCS.hlsl
        lines:
          - 460
          - 511
        sha256: 370a3a6080b59d23e4c8bb45f299488e696d54ba9b0e9316af7937e970a454d0
        licence: MIT
        note: hit_result in ddgi_raytraceCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_updateCS.hlsl
        lines:
          - 39
          - 94
        sha256: 26af0fb83d3ae25d0aaf51c48b25f516b6360e748eaec2872194a44ff5a2f168
        licence: MIT
        note: get_nearby_empty_voxel in ddgi_updateCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_updateCS.hlsl
        lines:
          - 103
          - 160
        sha256: fe25bd55d9ec6ba16fe31a066a7306b825af236dd6a510792aeb5bc34c5cffba
        licence: MIT
        note: WEIGHT_EPSILON in ddgi_updateCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_updateCS.hlsl
        lines:
          - 161
          - 212
        sha256: e60492dc0551a75fa6c029b0650e29be0cc2fd36bb63d495e9026c2e4fba205e
        licence: MIT
        note: probeOffset in ddgi_updateCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ddgi_updateCS.hlsl
        lines:
          - 215
          - 251
        sha256: fc889f5db0af189e2a3a326b356256b93e9811cd0305e6123035694a15cfde37
        licence: MIT
        note: MultiscaleMeanEstimator in ddgi_updateCS.hlsl
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ShaderInterop_DDGI.h
        lines:
          - 6
          - 60
        sha256: 54e3192043bfa6a4dd522aa450fdd7722ac2bb76109497f70c4d0ab91e5ba180
        licence: MIT
        note: DDGIRayDataPacked in ShaderInterop_DDGI.h
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ShaderInterop_DDGI.h
        lines:
          - 63
          - 119
        sha256: e7c05fc982763a3a87bbbe6c9d2fbb6f246ed5985abcb344e28047e6173b2fd6
        licence: MIT
        note: DDGIVarianceDataPacked in ShaderInterop_DDGI.h
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ShaderInterop_DDGI.h
        lines:
          - 119
          - 171
        sha256: 53bea9764a25d4a050c6423e80e6a33c40aa3362a19028b045ddc878970b56fb
        licence: MIT
        note: ddgi_probe_depth_uv in ShaderInterop_DDGI.h
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ShaderInterop_DDGI.h
        lines:
          - 185
          - 241
        sha256: d26a29fdd7edea14d5f6a2d78fb38173352ae5b780adb63f8e5da4475add164c
        licence: MIT
        note: chebyshev_weight in ShaderInterop_DDGI.h
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ShaderInterop_DDGI.h
        lines:
          - 245
          - 298
        sha256: 371ff98c6c260c5b897e6f7f5b9bc8a731e7ed88a84c009a6685992d44af052f
        licence: MIT
        note: net_irradiance in ShaderInterop_DDGI.h
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ShaderInterop_DDGI.h
        lines:
          - 300
          - 317
        sha256: b2d3a79bc01eccd5a3a5cec2640f78e72610e5070a128dd95b701810ed65fa78
        licence: MIT
        note: ApproximateDirectionalLight in ShaderInterop_DDGI.h
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ShaderInterop_DDGI.h
        lines:
          - 319
          - 378
        sha256: 3eaeb8ebec2317e594fc9fc3e575354e0fc9b92dcaf5a9893b9621e067469ee3
        licence: MIT
        note: DDGI_DEPTH_BORDER_OFFSETS in ShaderInterop_DDGI.h
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ShaderInterop_DDGI.h
        lines:
          - 379
          - 388
        sha256: 31bcda153f6389778490db554c839daf87ed7c92972e0eaa6ec4d5d519b4525f
        licence: MIT
        note: uint4 in ShaderInterop_DDGI.h
      - kind: code
        repo: turanszkij/WickedEngine
        commit: 42f03d3b89adf2afe6087555b8d96e6399a24dd2
        path: WickedEngine/shaders/ShaderInterop_DDGI.h
        lines:
          - 390
          - 443
        sha256: 32880b7276d9dc0f6dddb1607d5c445ab8990b683243666db6f932a2697cc58a
        licence: MIT
        note: MultiscaleMeanEstimator in ShaderInterop_DDGI.h
related:
  - lighting.voxel-cone-tracing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Direct lighting and shadows. Probes add indirect diffuse light only."
  - "Materials and albedo values, which the probe shading reads."
---

## Inputs and assumptions

A probe grid, a way to trace rays (hardware or software), and the scene's direct lighting.

## Reference mechanism

Each probe traces rays in rotated directions each frame. Hit radiance is blended into an octahedral irradiance map with hysteresis. Hit distances (mean and mean square) go into a depth map. Shading interpolates the 8 surrounding probes, weighting each by a Chebyshev visibility test from the depth map so probes behind walls contribute little.

## Data contract

Per probe: octahedral irradiance (about 8x8) and depth (about 16x16) texels with border. Shading: trilinear plus visibility weights.

## Implementation sequence

1. Place probes.
2. Trace and blend each frame.
3. Relocate or disable probes stuck in geometry.
4. Sample in shading.

## Pitfalls and failure modes

Leaks still occur with thin walls and coarse grids. Hysteresis causes lag after sudden light changes.

## Performance notes

The paper tables report per-frame costs on 2019 hardware.

## Test vectors

None yet.

## Alternatives

Voxel cone tracing; radiance cascades for 2D or screen space.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Wicked Engine DDGI (turanszkij/WickedEngine). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

---
id: atmosphere.volumetric-clouds
title: Ray-marched volumetric clouds
summary: March rays through a cloud layer, shaping density with weather maps and 3D noise and lighting it with a few steps toward the sun.
domain: atmosphere
tags:
  - clouds
  - ray-marching
  - noise
status: draft
diagram:
  file: volumetric-clouds.svg
  alt: A cloud layer between two curved altitudes. A view ray enters and leaves the layer and is sampled at steps; at one dense sample a short light march heads toward the sun to estimate how much light reaches it. Colour and transmittance accumulate front to back.
references:
  - kind: code
    repo: fede-vaccaro/TerrainEngine-OpenGL
    commit: 9e2b8ecf1d3f5c00418032033bc1f464ce47202a
    path: shaders/volumetric_clouds.comp
    lines:
      - 375
      - 415
    sha256: c10746cf08f49d10e9d45337004775b9d25a9149c400f6ee30228a59aff3aed3
    licence: MIT
    note: GLSL compute shader that marches a cloud shell with noise erosion and light steps.
  - kind: doc
    title: Nubis Cubed (Andrew Schneider, SIGGRAPH Advances 2023)
    url: https://advances.realtimerendering.com/s2023/Nubis%20Cubed%20%28Advances%202023%29.pdf
implementations:
  - id: corporateshark-lightweightvk-ai
    variant: Ray-marched cloud layer (Vulkan)
    repo: corporateshark/lightweightvk_ai
    commit: e077457f78351d70b6c51c20d8af9a565775c576
    tech: C++ / Vulkan / GLSL
    licence: MIT
    summary: A Vulkan demo that marches a cloud layer around a curved planet at reduced resolution, shapes density with Worley fBm and approximates multiple scattering with a few attenuated octaves.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 1893
          - 1941
        sha256: 006b81e783ca5724d909df6ec841e900373cfe71195583ca741702fa8cad5330
        licence: MIT
        note: cloudShape in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 2476
          - 2494
        sha256: 42b2f2eab6957d837e69b2bda9e8fbdf0d0648ceabf2f7319fbe2faeee866d73
        licence: MIT
        note: worleyFbm in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 2583
          - 2591
        sha256: f50fcef5d84002cbd99893210bc922ac05b41a7001476ddd89802456cb222448
        licence: MIT
        note: cloudPhase in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 2640
          - 2645
        sha256: 585ce74d20f84b093b55f14b874e92005da6d94207fbd756cc5238399416cffb
        licence: MIT
        note: sunMultiple in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 2733
          - 2790
        sha256: aa5efc733d92df40f0b9e5ecead45fc7912ecaba03334da2be8c7b87c1fa9bb4
        licence: MIT
        note: jitter in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 2791
          - 2800
        sha256: af53a6332ca506d80a93443687991fea4279f956ade9d7269eccb8a37ba2e5c6
        licence: MIT
        note: tSum in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 2852
          - 2885
        sha256: 724e9f4caa3b695134eff411c8aca445b2b9c28ff5ff7ea61df937a7a10274a2
        licence: MIT
        note: cameraDelta in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 7368
          - 7369
        sha256: 3d5e049cfa99e90799831091908d4fe7bd19ef7564245df745f1e6ce2dd59eeb
        licence: MIT
        note: cloudDensity in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 8812
          - 8812
        sha256: 37c5de38f9c0fb04d8964f3a820ddadcdcaa8ebd49b86f62b8c250ef8e6a1554
        licence: MIT
        note: cloudHistoryValid in 001_GrassField.cpp
  - id: lovisdotio-cloud-lab
    variant: Cloud Lab density forms
    repo: lovisdotio/cloud-lab
    commit: f248776f42401642afb877dee238faee870b957b
    tech: JavaScript / GLSL (WebGL)
    licence: NOASSERTION
    summary: A WebGL cloud study that builds cloud shapes from seeded density forms with carved gaps and checks the result stays stable as parameters move.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: lovisdotio/cloud-lab
        commit: f248776f42401642afb877dee238faee870b957b
        path: engine/forms.mjs
        lines:
          - 13
          - 47
        sha256: cb48cecef7c834d268921b4aaa1fbb5bf98b1e9aa112a48dfdc46ee2f1711725
        licence: NOASSERTION
        note: scaffold in forms.mjs
      - kind: code
        repo: lovisdotio/cloud-lab
        commit: f248776f42401642afb877dee238faee870b957b
        path: engine/volume.glsl
        lines:
          - 68
          - 86
        sha256: a6e3873eba711c444199884f9a81460e294d0633ee504ebe341447eca9de9cee
        licence: NOASSERTION
        note: cleft in volume.glsl
      - kind: code
        repo: lovisdotio/cloud-lab
        commit: f248776f42401642afb877dee238faee870b957b
        path: tests/stability.mjs
        lines:
          - 4
          - 26
        sha256: a83966ba10c459b00c3924f2339ba7a7b1f7515eeab1d0d879d897b2649d0639
        licence: NOASSERTION
        note: checkStability in stability.mjs
  - id: samg-coder-solstice-moving-cloud-shadows
    variant: Solstice cloud shadows
    repo: SamG-Coder/solstice
    commit: 7f12a9e7e22088c67099092ba39b46b3bca509d1
    tech: WGSL
    licence: MIT
    summary: A WGSL pass that marches toward the sun through the cloud density to darken the ground beneath drifting clouds.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: SamG-Coder/solstice
        commit: 7f12a9e7e22088c67099092ba39b46b3bca509d1
        path: crates/solstice-render/shaders/clouds/shadow.wgsl
        lines:
          - 4
          - 21
        sha256: 0419a99f284ffb9635693fa5ddd0f7961428197307e2becb1ad12bf1bcd11b20
        licence: MIT
        note: SAMPLES in shadow.wgsl
      - kind: code
        repo: SamG-Coder/solstice
        commit: 7f12a9e7e22088c67099092ba39b46b3bca509d1
        path: crates/solstice-render/shaders/clouds/shadow.wgsl
        lines:
          - 22
          - 47
        sha256: ab92dbdab3dcac3f16cf599249eda6fcabda5fdff6fec2c5735f82c196b99ba8
        licence: MIT
        note: cloud_density in shadow.wgsl
  - id: samg-coder-solstice
    variant: Solstice coverage histogram
    repo: SamG-Coder/solstice
    commit: 7f12a9e7e22088c67099092ba39b46b3bca509d1
    tech: WGSL
    licence: MIT
    summary: Solstice builds a histogram of the cloud noise so a coverage slider can be mapped to the threshold that actually covers that share of the sky.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: SamG-Coder/solstice
        commit: 7f12a9e7e22088c67099092ba39b46b3bca509d1
        path: crates/solstice-render/shaders/clouds/coverage.wgsl
        lines:
          - 7
          - 19
        sha256: df1b71d9fb062aab998340de0ddb7c7b64ab5b4009e361f6c77ec4a8f9c0d26d
        licence: MIT
        note: histogram in coverage.wgsl
      - kind: code
        repo: SamG-Coder/solstice
        commit: 7f12a9e7e22088c67099092ba39b46b3bca509d1
        path: crates/solstice-render/shaders/clouds/coverage.wgsl
        lines:
          - 21
          - 31
        sha256: 4d9005a1b2ef0009051c301d4ca13e266c1569dc0eeae3ebcd7dd902453c7f2e
        licence: MIT
        note: accumulate in coverage.wgsl
related:
  - atmosphere.sky-atmosphere-luts
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Opaque scene rendering and depth. Clouds composite over it using depth and do not write into the scene."
  - "Sky and sun lighting values, which clouds read rather than redefine."
---

## Inputs and assumptions

Cloud layer altitudes, a 2D weather map (coverage, type), tiling 3D noise textures, sun direction and colour.

## Reference mechanism

Find where the view ray enters and leaves the cloud shell. Step through it, computing density from coverage times a height gradient, eroded by low and high frequency noise. At each dense sample take a few steps toward the sun to estimate light transmittance (Beer-Lambert) and use a phase function (Henyey-Greenstein) for forward scattering. Accumulate colour and transmittance, stopping early when transmittance is near zero.

## Data contract

In: ray, weather map, noise volumes. Out: in-scattered colour and transmittance per pixel, usually at reduced resolution with temporal reprojection.

## Implementation sequence

1. Intersect shell.
2. March with adaptive step (large in empty space).
3. Light march toward the sun.
4. Accumulate, early out.
5. Upsample and reproject.

## Pitfalls and failure modes

Banding without a per-pixel jittered start. Flying through clouds breaks shell assumptions; Nubis Cubed addresses this with voxel cloud data.

## Performance notes

Usually rendered at quarter resolution and spread over frames.

## Test vectors

None yet.

## Alternatives

2D cloud layers or billboards for low-end targets.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementations listed on this card: Ray-marched cloud layer (Vulkan) (corporateshark/lightweightvk_ai), Cloud Lab density forms (lovisdotio/cloud-lab), Solstice cloud shadows (SamG-Coder/solstice) and Solstice coverage histogram (SamG-Coder/solstice). The source is the upstream code, read at the pinned commits in those entries. This card is the registry's own description of that code.

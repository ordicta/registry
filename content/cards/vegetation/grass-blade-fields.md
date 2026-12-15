---
id: vegetation.grass-blade-fields
title: Grass fields of instanced blades
summary: "Draw dense grass as many thin blades generated on the GPU: a field of blade positions wraps around the camera, each blade bends with layered wind noise and fades at the edges, and mesh shaders or culling keep the count affordable."
domain: vegetation
tags:
  - grass
  - instancing
  - wind
  - mesh-shaders
  - vegetation
  - discovered-via-blueprintbin
status: draft
diagram:
  file: grass-blade-fields.svg
  alt: 'Outline of Grass fields of instanced blades. Left: the 6 steps of the implementation sequence in order, from "Build a grid (or blue-noise set) of blade roots covering a fixed area, with a seed each" to "For larger fields, cull and thin blades per patch by distance, ideally in task or compute shaders". Right: the 3 implementations the card compares: Bruno Simon folio 2025 (brunosimon/folio-2025), lightweightvk grass field demo (corporateshark/lightweightvk_ai), WeedsJS (maxliebscher/WeedsJS). Bottom: the main cost note.'
references:
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/World/Grass.js
    lines:
      - 8
      - 46
    sha256: 970ef601b5f663b5d9d0da5b00a5f7613c0f06d15f068ee174f69a18c5b1de81
    licence: MIT
    note: surfaceOverflow in Grass.js
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/World/Grass.js
    lines:
      - 49
      - 90
    sha256: fbb641818d32afd92a85063c55734e8beefb2a56fde50a13472328a1a08342f5
    licence: MIT
    note: heightRandomness in Grass.js
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/World/Grass.js
    lines:
      - 139
      - 182
    sha256: 5aeb0b922b70ee5df6743725e215dc4d3e26f44496e2efda9d3542763a13963a
    licence: MIT
    note: loopPosition in Grass.js
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/Wind.js
    lines:
      - 20
      - 48
    sha256: 18060f6ff1afa61edfa3be6803d1ee5350390499287e8c5757636f0075a17077
    licence: MIT
    note: offsetNode in Wind.js
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/Wind.js
    lines:
      - 50
      - 77
    sha256: 670fc6dd4d776197d40f8bb78ede7e9295f888713583573cb69d5104a36a34e6
    licence: MIT
    note: strengthBinding in Wind.js
implementations:
  - id: brunosimon-folio-2025
    variant: Bruno Simon folio 2025
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    tech: JavaScript
    licence: MIT
    summary: Bruno Simon's 2025 portfolio draws a grid of grass blades in a fixed area that wraps around the vehicle by taking the blade position modulo the area size, varies height with noise, bends tips with a scrolling two-layer wind noise and mixes tip shadow and colour from terrain data.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Grass.js
        lines:
          - 8
          - 46
        sha256: 970ef601b5f663b5d9d0da5b00a5f7613c0f06d15f068ee174f69a18c5b1de81
        licence: MIT
        note: surfaceOverflow in Grass.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Grass.js
        lines:
          - 49
          - 90
        sha256: fbb641818d32afd92a85063c55734e8beefb2a56fde50a13472328a1a08342f5
        licence: MIT
        note: heightRandomness in Grass.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Grass.js
        lines:
          - 92
          - 137
        sha256: bae2210030528cec400bbd1aeea48aa9aa04affdb775b7fb50995057c58eef74
        licence: MIT
        note: tipnessShadowMix in Grass.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Grass.js
        lines:
          - 139
          - 182
        sha256: 5aeb0b922b70ee5df6743725e215dc4d3e26f44496e2efda9d3542763a13963a
        licence: MIT
        note: loopPosition in Grass.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Grass.js
        lines:
          - 198
          - 210
        sha256: 45219f9e732d05878eda06c32880bd32a21a58563c6f0044ac1119d8ee63709b
        licence: MIT
        note: frustumCulled in Grass.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/Wind.js
        lines:
          - 20
          - 48
        sha256: 18060f6ff1afa61edfa3be6803d1ee5350390499287e8c5757636f0075a17077
        licence: MIT
        note: offsetNode in Wind.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/Wind.js
        lines:
          - 50
          - 77
        sha256: 670fc6dd4d776197d40f8bb78ede7e9295f888713583573cb69d5104a36a34e6
        licence: MIT
        note: strengthBinding in Wind.js
  - id: corporateshark-lightweightvk-ai
    variant: lightweightvk grass field demo
    repo: corporateshark/lightweightvk_ai
    commit: e077457f78351d70b6c51c20d8af9a565775c576
    tech: C++ / Vulkan / GLSL
    licence: MIT
    summary: "A lightweightvk sample generates grass blades in Vulkan mesh shaders: task shaders cull and decide density per patch, mesh shaders emit curved blade strips with widening and arc angles, all launched by one draw-mesh-tasks call."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 3151
          - 3204
        sha256: f4202a5639e76d76e7547e8a91bd20d6e3495941899bc9659bde27408d98da65
        licence: MIT
        note: grassKeep in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 3243
          - 3299
        sha256: cd758fbaa8ac588f9516534983f136346e13d8e30b875a20d8239bf4df63bd64
        licence: MIT
        note: EmitMeshTasksEXT in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 3346
          - 3398
        sha256: d1b38ee1230008a960e50776d6759d461cba2cdd85c3c7b335a3a44b7eff50c7
        licence: MIT
        note: maxWidening in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 3464
          - 3514
        sha256: 9444de9b5f400ad993cd5d918932212af0be9f72ceccb5a34293243e6b743bb6
        licence: MIT
        note: arcAngle in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 7601
          - 7607
        sha256: c842134793eebb0b93eb1e610cccc830eb84cbf6a2936766407241a9a7a10449
        licence: MIT
        note: grassDensity in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 8436
          - 8457
        sha256: 3dcf42832c451c844d46aa438b3918f8ea676125962ba96fd6659706c34c8f72
        licence: MIT
        note: cmdDrawMeshTasks in 001_GrassField.cpp
  - id: maxliebscher-weedsjs
    variant: WeedsJS
    repo: maxliebscher/WeedsJS
    commit: 538864c34746df720b21ff773b566e55bbe3af21
    tech: JavaScript / Three.js TSL
    licence: MIT
    summary: WeedsJS scatters grass ribbons by attraction toward wanted spots and ranks candidates so instances keep their place, producing ribbon geometry for a WebGL scene.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: maxliebscher/WeedsJS
        commit: 538864c34746df720b21ff773b566e55bbe3af21
        path: src/grass.js
        lines:
          - 15
          - 58
        sha256: 3204e5089ec00d6bb1d592a1f616dfb366ff980e5b77d548483370744c5c75ab
        licence: MIT
        note: scatterPattern in grass.js
      - kind: code
        repo: maxliebscher/WeedsJS
        commit: 538864c34746df720b21ff773b566e55bbe3af21
        path: src/grass.js
        lines:
          - 60
          - 114
        sha256: a46e417104aa20177a142513bb969867aca20d7f471cd67db1748dfe222f625b
        licence: MIT
        note: attract in grass.js
      - kind: code
        repo: maxliebscher/WeedsJS
        commit: 538864c34746df720b21ff773b566e55bbe3af21
        path: src/grass.js
        lines:
          - 123
          - 164
        sha256: 3f8d481df6f5d7b0b2b58f6ea033d6bce71afec2866cd7dab26b3b1bfc114a92
        licence: MIT
        note: ribbons in grass.js
      - kind: code
        repo: maxliebscher/WeedsJS
        commit: 538864c34746df720b21ff773b566e55bbe3af21
        path: src/grass.js
        lines:
          - 205
          - 222
        sha256: 69e0dbd35a6557379eee41f15aa8e828df8966981f2a6de7b00a43bea421e0f9
        licence: MIT
        note: keep in grass.js
      - kind: code
        repo: maxliebscher/WeedsJS
        commit: 538864c34746df720b21ff773b566e55bbe3af21
        path: src/grass.js
        lines:
          - 261
          - 275
        sha256: d48d619da7a54ff1dc55fa0c86cd94528e8c76cc765c755d2eb74b620421f089
        licence: MIT
        note: sweep in grass.js
      - kind: code
        repo: maxliebscher/WeedsJS
        commit: 538864c34746df720b21ff773b566e55bbe3af21
        path: src/grass.js
        lines:
          - 411
          - 428
        sha256: fde91f2b8a9471b6679e537e0ce324609532ea0adeb741627c6b24743f7f365f
        licence: MIT
        note: wanted in grass.js
      - kind: code
        repo: maxliebscher/WeedsJS
        commit: 538864c34746df720b21ff773b566e55bbe3af21
        path: src/grass.js
        lines:
          - 465
          - 492
        sha256: 76601ff8ea6cccbe8c514c31cf2d845a547edb59542f89c281db4f95ee97fe61
        licence: MIT
        note: reserve in grass.js
      - kind: code
        repo: maxliebscher/WeedsJS
        commit: 538864c34746df720b21ff773b566e55bbe3af21
        path: src/grass.js
        lines:
          - 551
          - 590
        sha256: f1dd7c38a5c51811b556e5474ced7d2adf4432b678ce71f93d9079ab93c0a357
        licence: MIT
        note: attract in grass.js
      - kind: code
        repo: maxliebscher/WeedsJS
        commit: 538864c34746df720b21ff773b566e55bbe3af21
        path: src/grass.js
        lines:
          - 620
          - 626
        sha256: 00e50dda7fe69ac50d6a2a6419c71a9f5505bcbc6d39bd4ab19597260b0c9be9
        licence: MIT
        note: rank in grass.js
      - kind: code
        repo: maxliebscher/WeedsJS
        commit: 538864c34746df720b21ff773b566e55bbe3af21
        path: src/grass.js
        lines:
          - 673
          - 705
        sha256: 3857da7486e37b2b0dd8cd2eb6f7d22b5a13f7b613f7005a4673210b893716b3
        licence: MIT
        note: instanceCount in grass.js
related:
  - procedural.poisson-disk-sampling
  - rendering.frustum-culling
  - procedural.noise-simplex
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The terrain mesh. Grass reads height and density from it and draws on top."
  - "Gameplay collision, which ignores grass blades."
---

## Inputs and assumptions

Terrain height and colour data the grass can sample. A camera or player position to centre the field on. Wind direction, strength and frequency. A blade budget.

## Reference mechanism

The folio grass is a grid of blades covering a square of fixed size centred on the view. Instead of moving blades, the vertex shader takes each blade's stored position relative to the current centre and wraps it with a modulo of the area size, so blades that fall behind reappear ahead and the field seems endless while the buffer never changes. Each blade's world position is then used to look up terrain height and colour, a noise gives height randomness, and blades near the edge of the area shrink so the wrap is invisible. Wind is computed from two layers of noise sampled at the blade position, scrolled along the wind direction over time at different scales, and the result bends the tip more than the base (the vertex's height along the blade is the weight), with a strength uniform that can be animated. Tips get extra brightness and a shadow mix from the terrain so the field reads as lit. The lightweightvk sample does the same work in mesh shaders: a task shader per patch decides how many blades to keep based on distance and frustum, and mesh shaders emit each blade as a small curved strip with a width that tapers to the tip and an arc angle for its bend. WeedsJS takes a different route on the CPU, scattering ribbons toward wanted positions and keeping instance order stable as the camera moves.

## Data contract

Blade instance: position in the area (2D), random seed. Uniforms: area size, centre, wind direction, wind strength, time, position frequency. Per vertex: height fraction along the blade (0 at root, 1 at tip), side. Mesh shader path: patch grid, density by distance, max blades per meshlet.

## Implementation sequence

1. Build a grid (or blue-noise set) of blade roots covering a fixed area, with a seed each.
2. In the vertex shader, wrap each root around the current centre with a modulo of the area size.
3. Sample terrain height, colour and a density mask at the wrapped position; scale height by noise and fade near the area edge.
4. Compute wind from two scrolling noise layers and bend the blade, weighting by height along the blade.
5. Shade with a root-to-tip gradient, terrain colour and a tip highlight; add shadow from the terrain shadow map.
6. For larger fields, cull and thin blades per patch by distance, ideally in task or compute shaders.

## Pitfalls and failure modes

Wrapping without fading at the edges shows blades popping in at the boundary. Bending blades by rotating the whole blade looks stiff; weight by height. A single noise layer gives obvious repeating waves; layer two at different scales and speeds. Too many blades far away cost a lot for little visible difference; thin with distance.

## Performance notes

Hundreds of thousands of blades are affordable when they are generated on the GPU with no per-blade CPU work; cost is dominated by vertex processing and overdraw near the camera. No numbers were measured for this card.

## Test vectors

With area size 40 and centre x = 100, a blade stored at x = 75 relative position wraps into [80, 120]. With wind strength 0, every blade is straight. A blade vertex at height fraction 0 never moves with wind; at fraction 1 it moves the most.

## Alternatives

Grass cards (textured quads with alpha) are cheaper at a distance and are often combined with blades near the camera. Geometry shaders can generate blades but are slow on many GPUs. Shell texturing suits short fur-like lawns.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: brunosimon/folio-2025 (MIT), corporateshark/lightweightvk_ai (MIT), maxliebscher/WeedsJS (MIT), read at the pinned commits above. This card is the registry's own description of that code.

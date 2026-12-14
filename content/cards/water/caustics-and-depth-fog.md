---
id: water.caustics-and-depth-fog
title: Caustics, light shafts and depth fog for water
summary: "Make water read as deep and clear: refract sun rays through wave slopes and sum where they land for caustics, march view rays for light shafts, and fog the background by the water the refracted ray crosses."
domain: water
tags:
  - caustics
  - underwater
  - refraction
  - depth-fog
  - webgpu
  - discovered-via-blueprintbin
status: draft
diagram:
  file: caustics-and-depth-fog.svg
  alt: 'Outline of Caustics, light shafts and depth fog for water. Left: the 6 steps of the implementation sequence in order, from "Sample wave slopes on a dense grid and refract the sun direction through each normal" to "Under water, march view rays for shafts with jitter and a forward-scattering phase". Right: the 2 implementations the card compares: Open Water WebGPU (ivanfioravanti/open-water-webgpu), Crest ocean emission (wave-harmonic/crest). Bottom: the main cost note.'
references:
  - kind: code
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    path: caustics.js
    lines:
      - 16
      - 34
    sha256: 8f1efad808c4c808878287f0b683c3eb4bd65d76e293f3a464b8c34c6761afe4
    licence: NOASSERTION
    note: refractLight in caustics.js
  - kind: code
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    path: caustics.js
    lines:
      - 36
      - 42
    sha256: 8657c8542de8ea95794dbda01439a03e3ee88a51c2d617dcb0fae6674fd246f8
    licence: NOASSERTION
    note: concentrate in caustics.js
  - kind: code
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    path: caustics.js
    lines:
      - 45
      - 63
    sha256: 5a33729bfa39194b7f11c2ebed96c0d57e7e85ab6fa5766341195ecdc74970cd
    licence: NOASSERTION
    note: makeCaustics in caustics.js
  - kind: code
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    path: shafts.js
    lines:
      - 18
      - 48
    sha256: df7949bfd8ecda44aebbd3a4e3dbf065368e2c513149385433ee9b83df56a5a6
    licence: NOASSERTION
    note: scatterLight in shafts.js
implementations:
  - id: ivanfioravanti-open-water-webgpu
    variant: Open Water WebGPU
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    tech: JavaScript / WebGPU (WGSL)
    licence: NOASSERTION
    summary: Open Water draws a 256 by 256 grid of tiny cells, moves each cell's corners to where the refracted sun ray lands on the sea floor, and uses the change in cell area to brighten converging light with additive blending; a compute pass marches the view ray for underwater shafts.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: caustics.js
        lines:
          - 16
          - 34
        sha256: 8f1efad808c4c808878287f0b683c3eb4bd65d76e293f3a464b8c34c6761afe4
        licence: NOASSERTION
        note: refractLight in caustics.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: caustics.js
        lines:
          - 36
          - 42
        sha256: 8657c8542de8ea95794dbda01439a03e3ee88a51c2d617dcb0fae6674fd246f8
        licence: NOASSERTION
        note: concentrate in caustics.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: caustics.js
        lines:
          - 45
          - 63
        sha256: 5a33729bfa39194b7f11c2ebed96c0d57e7e85ab6fa5766341195ecdc74970cd
        licence: NOASSERTION
        note: makeCaustics in caustics.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: shafts.js
        lines:
          - 10
          - 16
        sha256: 884b496d84eecf301ff214ea2ea7bbf3dfcd70c0c0f92e436e7f74a27f2f1668
        licence: NOASSERTION
        note: sunAccess in shafts.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: shafts.js
        lines:
          - 18
          - 48
        sha256: df7949bfd8ecda44aebbd3a4e3dbf065368e2c513149385433ee9b83df56a5a6
        licence: NOASSERTION
        note: scatterLight in shafts.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: shafts.js
        lines:
          - 51
          - 57
        sha256: 3948d698b3c1c502a783a7229b8c2670adea2002932bc121be288c5a0e1db966
        licence: NOASSERTION
        note: makeShafts in shafts.js
  - id: wave-harmonic-crest
    variant: Crest ocean emission
    repo: wave-harmonic/crest
    commit: 03cad6837584918bfcc9c8cb54b8888b987178cc
    tech: HLSL
    licence: MIT
    summary: Crest offsets the scene lookup behind the water by the surface normal, scaled down when the scene is close behind the surface, cancels the offset if it lands in front of the water, and fogs the background by the distance between the water surface and the refracted scene depth.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: wave-harmonic/crest
        commit: 03cad6837584918bfcc9c8cb54b8888b987178cc
        path: crest/Assets/Crest/Crest/Shaders/OceanEmission.hlsl
        lines:
          - 191
          - 211
        sha256: b7ef44cd2b411ef68e06e4b89d4b8fb2bc5c5d58375f3cb98ab7efb5f28d2e08
        licence: MIT
        note: refractOffset in OceanEmission.hlsl
      - kind: code
        repo: wave-harmonic/crest
        commit: 03cad6837584918bfcc9c8cb54b8888b987178cc
        path: crest/Assets/Crest/Crest/Shaders/OceanEmission.hlsl
        lines:
          - 212
          - 251
        sha256: 9f035664ce3177297f88822a72a1ffd0039ee00532822e608fd97988e7e424fd
        licence: MIT
        note: depthFogDistance in OceanEmission.hlsl
related:
  - water.fft-ocean
  - water.gerstner-waves
  - rendering.screen-space-reflections
  - atmosphere.precomputed-scattering
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

Wave slope (normal) textures for the surface, the sun direction, water depth or the scene depth buffer, the scene colour behind the water, refraction strength and absorption colour.

## Reference mechanism

Caustics come from light concentrating where curved wave patches act as lenses. Open Water renders a dense grid of small quads in a texture covering the sea floor. For each vertex it samples the wave slopes (two scales combined), builds a normal, refracts the sun direction through it with the water's index ratio, and compares where that ray lands at the floor depth with where a ray through a flat surface would land. The vertex is moved by that difference. In the fragment shader, screen-space derivatives of the original position tell how much the cell has been squeezed or stretched: the ratio of source area to destination area is the brightness, capped so near-singular cells do not explode. Additive blending sums overlapping cells, which turns converging rays into bright lines. Light shafts are a short march along each view ray under water, sampling a shadow-like pattern projected down from the surface and a phase function that brightens rays looking toward the sun, with per-pixel jitter to hide banding. Crest handles what is seen through the surface: it offsets the background sample by the normal's horizontal part, shrinks the offset when the scene is just behind the water so nearby objects do not smear, and if the offset sample lands on something in front of the water it falls back to the unrefracted sample. The distance between the water surface and the background depth then drives exponential absorption and scattering colour, so shallow water stays clear and deep water turns blue-green.

## Data contract

Caustics pass: grid vertex count (cells x 6), slope textures, sun direction, floor depth; output an additive float texture mapped onto the floor. Shafts: compute pass over a reduced-resolution target with 24 jittered steps. Surface shading: refraction strength, scene depth and colour, absorption and scattering coefficients.

## Implementation sequence

1. Sample wave slopes on a dense grid and refract the sun direction through each normal.
2. Move each grid vertex by the difference between refracted and flat landing points at floor depth.
3. Shade each cell by its source-to-destination area ratio and blend additively into a caustics texture.
4. Project the caustics onto underwater surfaces, fading with depth.
5. When shading the surface, offset the background lookup by the normal, reject offsets that land in front of the water, and fog by the refracted water thickness.
6. Under water, march view rays for shafts with jitter and a forward-scattering phase.

## Pitfalls and failure modes

Area ratios explode where cells fold over; clamp them. Caustics drawn on a fixed tile repeat visibly; scale and blend two layers. Refraction offsets that ignore depth smear objects sticking out of the water. Fog based on unrefracted depth while colour is refracted gives mismatched edges.

## Performance notes

The caustics grid is a single draw of a few hundred thousand vertices into a small texture; shafts run at reduced resolution with a fixed step count. No numbers were measured for this card.

## Test vectors

With a flat surface every cell keeps its area, so the caustics texture is uniform. A sun ray straight down through a flat surface lands directly below its entry point. Water thickness 0 leaves the background colour unchanged; doubling thickness squares the transmittance.

## Alternatives

Pre-baked animated caustic textures cost nothing but do not match the actual waves. Photon mapping into a caustics map from the sun's view gives accurate results on arbitrary receivers. Screen-space refraction with no depth correction is the cheapest surface shading.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ivanfioravanti/open-water-webgpu (NOASSERTION), wave-harmonic/crest (MIT), read at the pinned commits above. This card is the registry's own description of that code.

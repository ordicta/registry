---
id: water.footprint-filtered-water-ripples
title: "Water ripples from noise sheets, filtered by pixel footprint"
summary: "Build water height from noise sheets that are each turned, scaled and drifting differently, drop sheets smaller than the pixel footprint, and on streams carry ripples along the flow in two phases that cross-fade."
domain: water
tags:
  - water-shading
  - ripples
  - footprint-filtering
  - streams
  - flow
  - foam
  - discovered-via-blueprintbin
status: draft
diagram:
  file: footprint-filtered-water-ripples.svg
  alt: "Outline of Water ripples from noise sheets, filtered by pixel footprint. Left: the 6 steps of the implementation sequence in order, from \"Estimate the pixel footprint on the water from distance, pixel size and view angle\" to \"Take finite differences of the height to get the slope and normal\". Right: the implementation it describes: smartcore-monsoon backdrop water shading (SamG-Coder/smartcore-monsoon). Bottom: the main cost note."
references:
  - kind: code
    repo: SamG-Coder/smartcore-monsoon
    commit: 04efb5910c4479e7b065663bcbcb38b8fabc6640
    path: "smartcore/grass/shaders/backdrop.frag.wgsl"
    lines: [174, 194]
    sha256: 07affffefb9e643c19fd8430173b93c20462963054cf46c27989b6c7a5c477be
    licence: MIT
    note: "Turning, scaling and drifting one noise sheet, and summing four sizes of wave with footprint fade-outs."
  - kind: code
    repo: SamG-Coder/smartcore-monsoon
    commit: 04efb5910c4479e7b065663bcbcb38b8fabc6640
    path: "smartcore/grass/shaders/backdrop.frag.wgsl"
    lines: [200, 226]
    sha256: 7cb44c92dea4f743a0d986ec636df895eb56dd2aa7f0a8cc486d1a8a50b95085
    licence: MIT
    note: "Flow direction and speed from the fall of the water surface, slower near the banks."
  - kind: code
    repo: SamG-Coder/smartcore-monsoon
    commit: 04efb5910c4479e7b065663bcbcb38b8fabc6640
    path: "smartcore/grass/shaders/backdrop.frag.wgsl"
    lines: [241, 257]
    sha256: 1e3b4f3f668950cef0cea0140027d252f390c9c35da95d920076af8548621f7e
    licence: MIT
    note: "Stream ripples carried by the flow in two phases half a cycle apart, blended with standing ripples."
implementations:
  - id: samg-coder-smartcore-monsoon-water-surface
    variant: "smartcore-monsoon backdrop water shading"
    repo: SamG-Coder/smartcore-monsoon
    commit: 04efb5910c4479e7b065663bcbcb38b8fabc6640
    tech: "WGSL, WebGPU"
    licence: MIT
    summary: "A fragment shader for lakes and streams. Still water sums four noise sheets at different turns, sizes and drifts, fading small sheets as the pixel footprint grows. Streams take flow from the surface slope and carry ripples in two alternating layouts, with standing ripples and foam. The slope of the height gives the normal."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: SamG-Coder/smartcore-monsoon
        commit: 04efb5910c4479e7b065663bcbcb38b8fabc6640
        path: "smartcore/grass/shaders/backdrop.frag.wgsl"
        lines: [290, 312]
        sha256: bc0923cfe4425a871e421013f568040ab21c8abd5d576bca481b9e6dfb9b3ac3
        licence: MIT
        note: "Pixel footprint from distance and view angle, slope by finite differences, and mixing wind waves with stream ripples."
related:
  - water.flow-maps
  - water.gerstner-waves
  - water.heightfield-water-ripples
  - water.caustics-and-depth-fog
discovered_via:
  name: Blueprintbin
  url: https://blueprintbin.com
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-15
---

## Inputs and assumptions

A water surface on a landscape, seen from any distance and angle, with a noise texture, the wind drift, time, water depth and the terrain under and around the water. The water is shaded, not simulated: the height is a visual field used to tilt the normal. Streams need a water surface that slopes along the direction of flow.

## Reference mechanism

The still-water height is the sum of four samples of a noise texture. Each sample uses coordinates that are shifted by the wind drift times its own carry factor, rotated by its own angle, and divided by its own size. Because the sheets have different turns, sizes and drift directions, their pattern does not line up again and the repetition of the noise is hidden. The four layers are a swell of amplitude 0.060 m, waves of 0.022 m, ripples of 0.008 m and fine ripples of 0.0022 m.

Small waves cannot be seen once a pixel covers more water than the wave is wide; they would only add grain. So each pixel estimates its footprint on the water: distance from the camera times the size of a pixel, divided by how steeply the view meets the surface, with a floor on that angle. Each smaller layer is faded out with a smooth step over a footprint range: waves between 0.7 and 2.8 m, ripples between 0.22 and 0.9 m, fine ripples between 0.07 and 0.3 m.

Streams are handled separately. The flow is found from the water surface itself: central differences of the surface height give the direction of fall, and the steepness and depth set the speed, slower in shallow water near banks. Flat water and implausibly steep spots report no flow. Stream ripples mix a standing part, which stays in place over the bed, with a carried part. The carried pattern is looked up at the position moved back along the flow. If it were carried forever it would stretch where the stream turns or speeds up, so it is laid out twice, half a cycle of 2.6 s apart: each layout runs for one cycle and fades in and out with a triangle weight, while the other takes over. A noise value per spot offsets the cycle so the whole stream does not pulse together. Ripples are stronger where the stream runs quickly over shallows, and foam appears there in streaks carried the same way.

Where water runs, the wind waves are reduced to a fifth and the stream slope is added. The surface normal is built from finite differences of the height along x and z, with the step at least half the footprint. Shading then uses Fresnel reflection of the sky and of land found along the reflected ray, the bed seen through depth-based absorption, and a sun glint whose highlight is widened as the footprint grows, spreading the sun's light as the dropped small waves would have.

## Data contract

Inputs per pixel: world position on the surface, camera distance, view direction, pixel size, time, wind drift, water depth, water surface height samples. Intermediate: footprint, height, slope, flow vector and shallows factor, foam. Output: surface normal, foam amount, shaded colour.

## Implementation sequence

1. Estimate the pixel footprint on the water from distance, pixel size and view angle.
2. Sample four noise sheets, each rotated, scaled and drifted differently, and fade out those smaller than the footprint.
3. For streams, compute flow direction and speed from the slope of the water surface.
4. Build stream height from standing ripples plus two carried layouts blended by triangle weights.
5. Mix wind waves and stream ripples where the water runs, and compute foam.
6. Take finite differences of the height to get the slope and normal.
7. Shade with Fresnel reflection, depth absorption and a footprint-widened sun glint.

## Pitfalls and failure modes

Using noise values directly as the tilt, rather than the slope of a height, can show the same blotches repeating. Keeping small waves at distance produces shimmering grain. Computing the footprint without the view angle underestimates it for grazing views. Carrying a flow pattern indefinitely stretches it at bends. Giving every point the same cycle phase makes the stream pulse as one. A hard Fresnel at the very edge draws a line along banks, so reflection is faded in over the first few centimetres of depth.

## Performance notes

Still water costs four noise samples for the height plus two more for the slope differences, and streams add flow samples and the carried and standing ripple lookups, each with its own differences. All work is per shaded water pixel. No timings were taken for this card.

## Test vectors

Worked from the cited constants on 15 Dec 2026. At a footprint of 0.1 m, fine ripples are partly faded (range 0.07 to 0.3 m) and larger layers are kept. At 1 m, fine ripples are gone and waves are partly faded (0.7 to 2.8 m). At 3 m only the swell remains. For a stream, at the moment one carried layout has weight 1 the other has weight 0, and a quarter cycle later both weigh 0.5.

## Alternatives

Gerstner waves summed analytically, with normals from derivatives. FFT ocean spectra for large open water. Flow maps that scroll two phases of a normal map along an artist-painted flow direction. Simulated height-field ripples for local interactions.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: SamG-Coder/smartcore-monsoon (MIT), read at the pinned commit above. This card is the registry's own description of that code.

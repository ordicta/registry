---
id: rendering.fxaa
title: FXAA post-process anti-aliasing
summary: Smooth jagged edges after the frame is drawn. Find pixels with high brightness contrast, work out which way the edge runs and where it ends, and re-sample each pixel slightly across the edge, in one cheap full-screen pass.
domain: rendering
tags:
  - anti-aliasing
  - post-processing
  - fxaa
  - luminance
  - full-screen-pass
status: draft
diagram:
  file: fxaa.svg
  alt: "Four copies of a 12 by 6 pixel staircase edge. First, pixels that pass the contrast test are orange and flat areas are untouched. Second, each edge pixel is coloured by which side of the horizontal edge it blends towards. Third, an orange bar on one pixel's row shows how far the search along the edge went in each direction. Fourth, the result: each stair step has become a ramp of in-between shades. A panel below lists the steps and thresholds and notes the pass runs after tone mapping, before the HUD."
demo:
  id: fxaa
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: examples/jsm/shaders/FXAAShader.js
    lines:
      - 48
      - 55
    sha256: 05024a969c27f401ff1afa3ff5419fda780afde8d1dda598f0088a3a6ff21716
    licence: MIT
    note: Settings. Six search steps along the edge (1, 1.5, 2, 2, 2, 4 pixels) plus a guess of 8 if no end is found, a contrast threshold of 0.0312, a relative threshold of 0.063 and full sub-pixel blending.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: examples/jsm/shaders/FXAAShader.js
    lines:
      - 84
      - 110
    sha256: 324a99564ea7689001ba478c97793c9da9bb25eeead049e2dd874c4f25f551b6
    licence: MIT
    note: Read the luminance of the pixel and its eight neighbours; contrast is the range of the pixel and its four direct neighbours. Skip the pixel if the contrast is below the larger of the fixed threshold and the relative threshold times the brightest value.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: examples/jsm/shaders/FXAAShader.js
    lines:
      - 112
      - 123
    sha256: cbfb3dde443ca772b6c602fe23c89e2ef52103291c58cc75388851e7afbfdae9
    licence: MIT
    note: Sub-pixel blend. Compare the pixel with a weighted 3x3 average (direct neighbours count twice), divide by the contrast, then smoothstep and square it.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: examples/jsm/shaders/FXAAShader.js
    lines:
      - 133
      - 168
    sha256: ab82d391cce466d6a409e4aead67e97452ff6f4c2b224017b7e42bd8813123f6
    licence: MIT
    note: Edge direction. Weighted second differences across rows and columns decide horizontal or vertical; then pick the side (up or down, left or right) with the larger brightness change.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: examples/jsm/shaders/FXAAShader.js
    lines:
      - 170
      - 260
    sha256: ccf1f66e0f6663d71d2a43e67725102804215f326c36fedd58d46fa2be418a20
    licence: MIT
    note: End-of-edge search. Step along the edge, half a pixel over so one filtered sample averages both sides, until the average differs from the edge's by a quarter of the gradient; blend by how close the nearer end is, and not at all if that end goes the wrong way.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: examples/jsm/shaders/FXAAShader.js
    lines:
      - 262
      - 287
    sha256: e766c0417383bd93ee0d8755a813fb096b6bc1a48128586a6e1f6edb907e2d9a
    licence: MIT
    note: Final step. Take the larger of the sub-pixel and edge blends and move the texture coordinate that far across the edge before one last filtered sample.
  - kind: doc
    title: Lottes, FXAA (NVIDIA white paper)
    url: https://developer.download.nvidia.com/assets/gamedev/files/sdk/11/FXAA_WhitePaper.pdf
  - kind: doc
    title: Flick, FXAA, smoothing jaggies (Catlike Coding, Advanced Rendering)
    url: https://catlikecoding.com/unity/tutorials/advanced-rendering/fxaa/
related:
  - rendering.temporal-antialiasing
  - rendering.aces-filmic-tone-mapping
  - rendering.upscaling-reactive-mask
  - rendering.mip-chain-bloom
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A finished frame with one colour sample per pixel, already tone-mapped to display range, with bilinear texture filtering available. No depth, normals or motion vectors are needed. The pass runs once over the whole screen, before the HUD and UI are drawn.

## Reference mechanism

Lottes's NVIDIA white paper presents FXAA as a single full-screen pixel shader that reduces aliasing on triangle edges and in shader results, on a single-sample image. It lists the steps: estimate luminance; skip pixels whose local contrast (the range across the pixel and its four direct neighbours) is below a threshold that scales with the brightest neighbour and is clamped at a minimum so dark areas are left alone; classify each remaining pixel as part of a horizontal or vertical edge; pick the highest-contrast neighbour pair at right angles to the edge; search along the edge in both directions until the average luminance of that pair changes significantly; turn the pixel's position between the two ends into a sub-pixel shift across the edge and re-sample; finally blend in a low-pass filter depending on how much single-pixel aliasing was found. The paper says the input must be perceptually encoded colour after tone mapping, because the end-of-edge search samples halfway between texels and relies on the filtered value being the perceptual blend; running it on HDR data turns anti-aliasing off on edges that cross the display range. It also says FXAA should be applied before the HUD.

three.js's FXAAShader credits a GLSL port by Dave Hoskins of Jasper Flick's Catlike Coding version, which rebuilds the algorithm step by step. Luminance is a dot product with (0.3, 0.59, 0.11). Pixels are skipped when contrast is below max(0.0312, 0.063 times the brightest value), the lowest thresholds the original suggests. The sub-pixel blend is the difference between the pixel and a weighted 3x3 average, divided by the contrast, passed through smoothstep and squared. Edge direction comes from weighted second differences. The search moves half a pixel onto the edge and then steps 1, 1.5, 2, 2, 2 and 4 pixels each way, stopping when the luminance differs from the edge average by a quarter of the gradient, and guessing 8 pixels further if no end is found. The edge blend is 0.5 minus the distance to the nearer end divided by the edge's length, and is zero when the luminance change at that end goes the same way as the pixel's. The larger of the two blends moves the sample across the edge.

## Data contract

In: the tone-mapped colour texture and the reciprocal of its size in pixels. Out: an anti-aliased colour texture of the same size. Tunable: the two contrast thresholds, the sub-pixel strength, and the search step list.

## Implementation sequence

1. Render the scene, apply bloom, tone mapping and colour grading.
2. Optionally store luminance in alpha in that last pass so FXAA does not recompute it.
3. Draw a full-screen triangle with the FXAA shader reading that texture with bilinear filtering.
4. For each pixel: luminance of the 3x3 neighbourhood; early out on low contrast; sub-pixel blend; edge direction and side; search both ways along the edge; edge blend; take the larger blend; sample once more, shifted.
5. Draw the HUD and UI after FXAA.

## Pitfalls and failure modes

Running FXAA before tone mapping or on linear HDR values weakens or breaks it, as the white paper explains. It softens fine texture detail and text, because it cannot tell an intended sharp detail from a jaggy, which is why UI goes after it. It only sees one frame, so edges still crawl and shimmer when the camera moves; temporal methods fix that and FXAA does not. Very thin lines and features smaller than a pixel break up, since there is no extra coverage information. Edges between two different colours of similar brightness are hardly touched, because only luminance is compared. With full sub-pixel blending an isolated bright pixel is blended away completely (see the test vectors). Using nearest-neighbour sampling instead of bilinear breaks the half-pixel search.

## Performance notes

The white paper gives under 1 ms for a 1920 by 1200 frame on a GTX 480 with preset 2, and says FXAA can save memory compared with multisampling, especially on stereo and multi-display targets, and can be faster than multisampling for deferred renderers. In the cited shader every pixel reads nine luminance samples; pixels that pass the contrast test take up to 13 more (six search steps each way and the final sample). No timings were taken for this card.

## Test vectors

A CPU port of the cited shader's logic with bilinear sampling, run on 14 Dec 2026 (luminance only). Flat 0.5 image: every pixel skipped. A straight horizontal edge, 0 below and 1 above: the dark pixel next to it has contrast 1, sub-pixel blend 0.0672, no edge ends found within range so edge blend 0, and comes out at 0.0672. A single white pixel on black, 5 by 5: sub-pixel blend 1, so the sample moves a whole pixel and the dot comes out 0, removed. A 16 by 8 staircase edge rising one pixel every four columns: 32 of 128 pixels are processed and each step turns into a ramp, for example 0.61, 0.55, 0.32, 0.07, 0.07, 0.02 along one row where the original was 1, 1, 0, 0, 0, 0.

## Alternatives

Multisample anti-aliasing (MSAA), which is exact on geometry edges but costs memory and does not help shader aliasing. SMAA, another post-process edge filter. Temporal anti-aliasing, which also fixes crawling under motion but needs motion vectors and can ghost. Temporal upscalers that anti-alias as they upscale.

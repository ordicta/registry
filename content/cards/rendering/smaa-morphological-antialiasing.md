---
id: rendering.smaa-morphological-antialiasing
title: SMAA morphological anti-aliasing from edge shapes
summary: Smooth jagged edges after the frame is rendered by marking pixels where brightness jumps, measuring each edge run and how its ends turn, and mixing each pixel with one neighbour by a looked-up amount.
domain: rendering
tags:
  - anti-aliasing
  - post-processing
  - edge-detection
  - morphological
  - full-screen-pass
status: draft
diagram:
  file: smaa-morphological-antialiasing.svg
  alt: Left, a pixel grid with a jagged dark-to-light staircase edge. Pass 1 marks the edge pixels along the step boundaries in blue. Pass 2 shows one horizontal edge run with arrows searching left and right to its two ends, the crossing edges at each end marked, and the smooth line the staircase stands for drawn across it, with the shaded area under that line giving the blend weight. Pass 3 shows the same pixels after blending, with soft in-between shades along the edge. Right, the three passes and the quality presets.
demo:
  id: smaa
  animated: true
references:
  - kind: code
    repo: iryoku/smaa
    commit: 71c806a838bdd7d517df19192a20f0c61b3ca29d
    path: SMAA.hlsl
    lines:
      - 689
      - 740
    sha256: 9e3ea2fc6c5c3d697203f194af7d0e9a9d31ba7c5f0ef1fd979be2ad66f34c2a
    licence: MIT
    note: SMAALumaEdgeDetectionPS - luma from Rec. 709 weights, an edge on the left or top side when the difference passes the threshold, then local contrast adaptation drops an edge that is less than half the biggest nearby difference.
  - kind: code
    repo: iryoku/smaa
    commit: 71c806a838bdd7d517df19192a20f0c61b3ca29d
    path: SMAA.hlsl
    lines:
      - 1019
      - 1049
    sha256: 218e9e3a447b8a05b20ab72699eee7071455fe3ceb8159c235eb38fc3877678d
    licence: MIT
    note: SMAASearchXLeft - walks left two pixels per fetch, using bilinear sampling between edge texels, until the edge stops or a crossing edge breaks it, then refines the end with the small search texture.
  - kind: code
    repo: iryoku/smaa
    commit: 71c806a838bdd7d517df19192a20f0c61b3ca29d
    path: SMAA.hlsl
    lines:
      - 1145
      - 1200
    sha256: 63fe0174532c11d02ec906db6a7f65eac0f78e631ba7735e2520caf3585a2098
    licence: MIT
    note: SMAABlendingWeightCalculationPS, horizontal part - diagonals first, otherwise search left and right, read the crossing edges at both ends, turn the distances into pixels and look up the coverage area.
  - kind: code
    repo: iryoku/smaa
    commit: 71c806a838bdd7d517df19192a20f0c61b3ca29d
    path: SMAA.hlsl
    lines:
      - 1091
      - 1103
    sha256: 95bb40dd8cad678a5c77dcb4c9723f564bbe8b996271ada5cb332b25eec38794
    licence: MIT
    note: SMAAArea - the precomputed area texture is indexed by the end shapes (crossing edges at each end, rounded to quarter steps) and by the square root of the two distances.
  - kind: code
    repo: iryoku/smaa
    commit: 71c806a838bdd7d517df19192a20f0c61b3ca29d
    path: SMAA.hlsl
    lines:
      - 1252
      - 1300
    sha256: a37e0e8b2855361a467cddf0e404a20458928c8a623c45e92e406a8d934bd986
    licence: MIT
    note: SMAANeighborhoodBlendingPS - gathers the four weights that touch the pixel, keeps it as is when they are all near zero, otherwise picks the horizontal or vertical pair with the larger weight and mixes with bilinear fetches.
  - kind: code
    repo: iryoku/smaa
    commit: 71c806a838bdd7d517df19192a20f0c61b3ca29d
    path: SMAA.hlsl
    lines:
      - 304
      - 323
    sha256: bc24a3f99b1493e17f491b8f86d89cdb007fb441e7f110b5d708930d3a03abb6
    licence: MIT
    note: Quality presets - threshold 0.15, 0.1, 0.1 and 0.05; search steps 4, 8, 16 and 32; low and medium turn off diagonal and corner handling, high and ultra add diagonal steps and corner rounding 25.
  - kind: code
    repo: iryoku/smaa
    commit: 71c806a838bdd7d517df19192a20f0c61b3ca29d
    path: SMAA.hlsl
    lines:
      - 100
      - 134
    sha256: 66efb8a9f26eb5b732b2fcda15aaebf4cda02ed334ddfad4d37bf056ad8f0e1d
    licence: MIT
    note: Integration notes - clear the edges and weights targets every frame, load the shipped area and search textures (BC5 and BC4 compression is allowed), linear clamp samplers, and no sRGB reads or writes except the input and output of the blending pass.
  - kind: code
    repo: iryoku/smaa
    commit: 71c806a838bdd7d517df19192a20f0c61b3ca29d
    path: SMAA.hlsl
    lines:
      - 182
      - 185
    sha256: e80ecda92db2479cc3828bd59208d066142d42013cc2326cdd6bb965ac4b98c4
    licence: MIT
    note: Optimisation note - write a stencil mask in the first pass and use it to limit the second pass; the last pass runs on every pixel.
  - kind: doc
    title: Jorge Jimenez, Jose I. Echevarria, Tiago Sousa and Diego Gutierrez, SMAA - Enhanced Subpixel Morphological Antialiasing (Computer Graphics Forum, Eurographics 2012)
    url: https://www.iryoku.com/smaa/
related:
  - rendering.fxaa
  - rendering.temporal-antialiasing
  - rendering.specular-antialiasing
  - rendering.edge-adaptive-upscaling
  - rendering.upscaling-reactive-mask
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A finished colour image, before UI is drawn, plus two small lookup textures that ship with the reference code: an area texture and a search texture, both precomputed once. Optionally depth or a second buffer for a different edge test. The reference is the SMAA shader by Jorge Jimenez and co-authors (Eurographics 2012), released under MIT as one HLSL/GLSL header that an engine includes and drives with its own three full-screen passes. The idea it builds on is morphological anti-aliasing: instead of filtering every pixel, look at the shape of an aliased edge (a staircase) and work out what the smooth line behind it would have covered.

## Reference mechanism

Pass one marks edges. For each pixel it computes brightness (luma, from the usual 0.2126, 0.7152, 0.0722 weights) and compares it with the pixels to the left and above. A difference at or over the threshold sets that side's edge flag; if neither side is set the pixel is discarded early, so most of the screen costs almost nothing. It then looks at a few more neighbours (right, below, and two steps left and up) and keeps an edge only if it is at least half as strong as the biggest nearby difference. That local contrast rule stops a strong edge from causing weak false edges beside it.

Pass two works out blend weights, only on edge pixels. For a top edge it walks left and right along the edge to find where it ends. Each fetch samples between two edge texels with bilinear filtering, so one read covers two pixels; the walk stops when the edge runs out, when an edge crossing it breaks the line, or at the preset's step limit. The small search texture refines exactly where the end lies. At each end it reads the crossing edges, which say whether the staircase turns up, turns down or stops there. The two distances (square-rooted, because the area texture is packed that way) and the two end shapes index the area texture, which returns how much of the pixel's neighbour across the edge should be mixed in. Diagonal patterns are tried first and win when found; sharp corners get their weight reduced so real corners are not rounded off. Left edges are handled the same way vertically.

Pass three blends. Each pixel gathers the four weights that touch it (from itself and its right and lower neighbours). If they are all close to zero the colour is passed through. Otherwise it picks whichever direction, horizontal or vertical, has the larger weight and mixes with that neighbour, again using a bilinear fetch placed between the two pixels so one read does the mix.

## Data contract

In: colour (gamma-encoded and read without sRGB conversion for the luma and colour edge tests, as the header notes), area texture, search texture, render target size. Pass one writes a two-channel edges texture (left, top). Pass two writes a four-channel weights texture. Pass three writes the final colour. The edges and weights targets should be cleared each frame, and the stencil buffer can be used to run pass two only where pass one wrote. Optional: subsample indices and a velocity buffer for the temporal and multisample modes.

## Implementation sequence

1. Load the shipped area and search textures once; do not regenerate them at runtime.
2. Pick a preset (low, medium, high or ultra) or set the threshold and search steps yourself.
3. Pass one: luma (or colour, or depth) edge detection into an edges target; mark written pixels in the stencil buffer.
4. Pass two: blending weight calculation over edge pixels only, into a weights target.
5. Pass three: neighbourhood blending over the full screen into the output.
6. Run before UI and text, which are already clean and would be smeared.

## Pitfalls and failure modes

Feeding linear-light colour to the luma or colour test misjudges edge strength; the header asks for gamma-encoded input read without sRGB conversion. Sampling the area or search textures through sRGB views, or with point or wrapping samplers, corrupts the lookups; the notes call for linear, clamped samplers. The search texture lookups depend on exact texel centres, so wrong render target metrics give shifted or broken edges. Thin features less than a pixel wide and shimmering under motion are not fixed by one frame of SMAA; the temporal and multisample modes exist for that. A threshold set too low treats texture detail as edges and softens it. Forgetting to clear the edges target leaves stale edges from the last frame.

## Performance notes

Three full-screen passes, but the last two do real work only on edge pixels thanks to the early discard and the stencil mask. The search is bounded by the preset (4 to 32 steps of two pixels each). Memory is two extra render targets plus the two small lookup textures. No timings were taken for this card; the paper reports its own measurements.

## Test vectors

Computed from the cited edge test with the default threshold of 0.1. A pixel of luma 0.5 with a left neighbour of 0.3 and a top neighbour of 0.5: the left difference is 0.2, so the left edge is set and the top is not. If the pixel two steps to the left differs from the left neighbour by 0.5, the biggest nearby difference (0.5) is more than twice 0.2, so the left edge is dropped by local contrast adaptation. Pure red (1, 0, 0) next to black has luma difference 0.2126, which passes. In the blending pass, a pixel whose four gathered weights sum to less than 0.00001 is returned unchanged.

## Alternatives

FXAA, a single pass that blurs along detected edges; cheaper and simpler, but softer and less exact on long edges. MSAA, which is exact on geometry edges but costs memory and does not help shading aliasing. Temporal anti-aliasing, which also handles crawling under motion but needs motion vectors and can ghost. SMAA's temporal and multisample modes combine its edge reconstruction with those.

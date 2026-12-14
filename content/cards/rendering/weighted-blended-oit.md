---
id: rendering.weighted-blended-oit
title: Weighted blended order-independent transparency
summary: Draw see-through surfaces in any order into two buffers, a depth-weighted sum of colours and the product of how much each lets through, then combine them in one pass, so glass, smoke and leaves need no sorting and never pop.
domain: rendering
tags:
  - transparency
  - blending
  - order-independent
  - render-targets
  - webgpu
status: draft
diagram:
  file: weighted-blended-oit.svg
  alt: "Left, a camera looking through three overlapping coloured panes in front of an opaque wall, labelled with their depths. Below, two buffers: an accumulation buffer that adds each pane's colour times alpha times a depth weight, and a revealage buffer that multiplies (1 - alpha) for each pane, both marked as order-free. A resolve box divides the summed colour by the summed weight and mixes it over the wall by the revealage. A small chart shows the weight falling steeply with distance, clamped between 0.01 and 3000. Right, three.js OITPassNode's steps from the opaque pass to the resolve."
demo:
  id: oit
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/tsl/display/OITPassNode.js
    lines:
      - 162
      - 203
    sha256: 14d953932f2619a73145eb699dbad8dd675d7c534a1d161b141fa27702d0bc64
    licence: MIT
    note: Accumulation - weight from the paper's equation 9, alpha x clamp(0.03 / ((z / 200)^4 + 1e-5), 0.01, 3000) on view depth z; premultiplied colour and alpha times weight added with One, One; alpha into a one-channel revealage target with Zero, OneMinusSrcColor; clears 0 and 1.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/tsl/display/OITPassNode.js
    lines:
      - 236
      - 243
    sha256: 35ed020da338cc30249ed42129500c82fb5cd8df850bd97170467c3184703ff7
    licence: MIT
    note: The resolve - average colour = accumulated rgb / max(accumulated alpha, 1e-5), mixed over the opaque image by the revealage.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/tsl/display/OITPassNode.js
    lines:
      - 278
      - 305
    sha256: f995c2900a5c40efb673c1b702773788bb4e7a8c7a851a5032107374376d70eb
    licence: MIT
    note: Pass order - opaque and unsuitable objects first into the normal target, then the transparent ones into the two accumulation targets with the scene background cleared and the opaque depth buffer shared but not cleared.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/tsl/display/OITPassNode.js
    lines:
      - 330
      - 337
    sha256: 9f57bc74b4a12acc22054139bdb84e1d2c218550ab2f208052940c5ef5ec7d63
    licence: MIT
    note: Which materials take part - transparent with normal blending, and no transmission or backdrop effects; everything else is drawn the usual way.
  - kind: doc
    title: McGuire and Bavoil, Weighted Blended Order-Independent Transparency (Journal of Computer Graphics Techniques, vol. 2, no. 2, 2013)
    url: https://jcgt.org/published/0002/02/09/
related:
  - rendering.gaussian-splat-rasterizer
  - rendering.software-strand-hair
  - rendering.draw-call-sort-keys
  - atmosphere.volumetric-clouds
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A scene with opaque objects and many partly transparent surfaces (windows, particles, smoke, leaves, water planes), each with a colour and an opacity called alpha (0 is invisible, 1 is solid). The GPU must support several render targets at once with a different blend mode on each, and a 16-bit floating-point colour target. The normal way to draw transparency is to sort surfaces from back to front and blend each one over what is behind it. Sorting per object breaks down when objects overlap or intersect, the order can flip from one frame to the next (visible popping), and sorting thousands of particles costs time.

## Reference mechanism

Blending in order is exact but depends on order. McGuire and Bavoil's method replaces it with two sums that do not care about order. The first is the colour each surface contributes, times its alpha, times a weight that is larger for surfaces nearer the camera; adding these up and dividing by the sum of alpha times weight gives a weighted average colour of all the transparent layers. The second is "revealage": how much of the background still shows through, which is the product of (1 - alpha) for every layer. Multiplication does not depend on order either, so revealage is exactly right. The final pixel is the average colour over (1 - revealage) of the pixel, with the opaque scene showing through the rest. Coverage is therefore always correct; only the colour mix inside the transparent layers is an estimate, and the depth weight pushes it towards the nearer layers, which is what ordered blending would also favour.

three.js implements it as OITPassNode for its WebGPU renderer. The pass first draws opaque objects, and transparent materials that cannot take part, into the normal colour and depth targets. It then draws the suitable transparent materials again into a second target with two attachments that share the opaque depth buffer, so transparent pixels behind walls are rejected, but with depth writes switched off. The first attachment (16-bit float RGBA) receives premultiplied colour and alpha multiplied by the weight, with additive blending, from a clear of 0. The second (8-bit, one channel) receives alpha, blended as destination times (1 - source) from a clear of 1, which builds the product. The weight is equation 9 of the paper: alpha x clamp(0.03 / ((view depth / 200) to the fourth + 0.00001), 0.01, 3000). The resolve divides the accumulated colour by the accumulated weight and mixes it over the opaque image using the revealage.

## Data contract

Per transparent fragment in: colour rgb, alpha, view depth z. Target 0 (RGBA16F, clear 0): += (rgb x alpha, alpha) x w(z, alpha). Target 1 (R8, clear 1): x= (1 - alpha). Resolve in: opaque colour, target 0, target 1. Out: (target0.rgb / max(target0.a, 1e-5)) x (1 - target1) + opaque x target1. The depth buffer from the opaque pass is read, not written.

## Implementation sequence

1. Draw all opaque geometry normally with depth writes on.
2. Create the accumulation target (RGBA16F, cleared to 0) and the revealage target (R8, cleared to 1), both using the opaque depth buffer with depth test on and depth writes off.
3. Draw every transparent surface in any order. Write (premultiplied colour, alpha) times the weight to target 0 with One, One blending, and alpha to target 1 with Zero, OneMinusSrcColor blending.
4. Resolve with one full-screen pass: average colour = accumulated rgb divided by accumulated alpha (clamped away from 0), then blend it over the opaque image by revealage.
5. Tune the weight to the scene's depth range; the paper gives several and says it tuned them for 16-bit float targets with view depths between 0.1 and 500.

## Pitfalls and failure modes

The colour mix is an estimate: two layers at similar depths get similar weights, so a red layer in front of a blue one and the reverse give nearly the same purple, where ordered blending would show the front colour more strongly (see the test vectors). Very near surfaces with high weights saturate a 16-bit float target after about 20 layers, which the paper warns about. The weight's depth scale is tied to scene units: a world in kilometres needs a different curve. Effects that need what is behind a surface (refraction, transmission, blurred backdrops) cannot use it, which is why three.js leaves those materials out. Additive or multiplicative blend modes do not fit either; three.js only accepts normal blending. Surfaces close to opaque look slightly see-through where the weights are mixed; nearly opaque things are better drawn as opaque.

## Performance notes

Two extra render targets (8 bytes plus 1 byte per pixel) and one full-screen resolve; no sorting and no per-pixel lists. The cost grows with the number of transparent pixels drawn, as with ordinary blending. three.js turns off multisampling for this pass on its WebGL backend because the shared depth buffer cannot be multisampled there. No timings were taken for this card.

## Test vectors

The three.js weight (paper equation 9) evaluated on 14 Dec 2026 for alpha 1: 3000 at z = 0.5 and 1 (clamped), 1846 at 10, 7.66 at 50, 0.480 at 100, 0.0300 at 200 and 0.0100 at 500 (clamped). A red layer (alpha 0.5, z = 2) in front of a blue layer (alpha 0.5, z = 300) over white: revealage 0.25, result (1.0, 0.25, 0.25) because the near weight (1498.5) dwarfs the far one (0.005); sorted blending gives (0.75, 0.25, 0.5). The same two layers at z = 5 and 5.5: result (0.628, 0.25, 0.622), while sorted blending gives (0.75, 0.25, 0.5) with red in front and (0.5, 0.25, 0.75) with blue in front.

## Alternatives

Sorting transparent objects back to front each frame (exact for separate, non-overlapping objects; three.js does this by default). Depth peeling draws the scene several times and keeps one more layer each time; exact but costs a pass per layer. Per-pixel linked lists or fixed arrays store every fragment and sort in a resolve pass; exact up to a layer limit at a large memory cost. Alpha-to-coverage and stochastic transparency turn alpha into a pattern of covered samples, which suits foliage cut-outs.

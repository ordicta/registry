---
id: rendering.aces-filmic-tone-mapping
title: ACES filmic tone mapping (fitted curve)
summary: Squeeze the huge range of brightness in a rendered scene into what a screen can show, with a film-like curve that keeps dark detail and rolls bright highlights off gently.
domain: rendering
tags:
  - tone-mapping
  - hdr
  - colour
  - post-processing
  - filmic
status: draft
diagram:
  file: aces-filmic-tone-mapping.svg
  alt: A graph of output brightness against scene brightness on a log scale. A straight clamp hits white early and cuts off highlights. The ACES fitted curve has a gentle toe in the shadows, a steeper middle and a long shoulder that approaches white slowly. Below, the pipeline runs scene colour, times exposure, input matrix, the rational fit a over b, output matrix, clamp, then the sRGB transfer.
demo:
  id: tonemap
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js
    lines:
      - 35
      - 41
    sha256: 3a3bfe45a4021822eac6a7044ae3903115edf99f1a4cc5ff6d6a648f0e2580d8
    licence: MIT
    note: The rational fit of the ACES reference transform, a / b with a = v (v + 0.0245786) - 0.000090537 and b = v (0.983729 v + 0.4329510) + 0.238081.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js
    lines:
      - 46
      - 74
    sha256: ef4043ac3e295d26c0a8aeb01021e79e7c66709a548fefaa8b26697127c80ffc
    licence: MIT
    note: Full operator. Scales by exposure / 0.6, converts to the ACES working colour space with an input matrix, applies the fit, converts back with an output matrix and clamps to 0..1.
  - kind: doc
    title: Narkowicz, ACES Filmic Tone Mapping Curve (2016)
    url: https://knarkowicz.wordpress.com/2016/01/06/aces-filmic-tone-mapping-curve/
related:
  - rendering.pbr-brdf
  - rendering.temporal-antialiasing
  - atmosphere.sky-atmosphere-luts
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Lighting values and exposure upstream. Tone mapping only maps the final HDR colour to the display range."
  - "UI and text, which are drawn after tone mapping in display space."
---

## Inputs and assumptions

A rendered image stored in linear, high dynamic range colour (a sky can be thousands of times brighter than a shadow) and an exposure value. The screen can only show 0 to 1. Tone mapping is the curve that decides how the big range is squeezed into the small one; it runs once per pixel at the end of the frame, before converting to sRGB.

## Reference mechanism

ACES is a film-industry colour system with a carefully designed display curve. Narkowicz describes fitting a small formula to sampled ACES output so games can get the look without running full ACES. His curve is x (2.51 x + 0.03) / (x (2.43 x + 0.59) + 0.14), clamped; he notes the data was pre-exposed so 1 in maps to about 0.8 out, and that multiplying the input by 0.6 gives the original ACES curve. He reports a maximum fit error of 0.0138.

The cited three.js operator is a more faithful variant. It multiplies colour by exposure / 0.6 (its comments say the 1/0.6 scale suits a brighter viewing environment and is subjective), converts into the ACES working colour space with an input matrix, applies a rational fit a / b of the reference transforms, converts back with an output matrix, and clamps. The matrices make bright saturated colours shift towards white the way film does, which a per-channel curve alone does not do.

## Data contract

In: linear HDR RGB, exposure. Out: display-ready RGB in 0..1 (still linear), then apply the sRGB transfer function. Do it in the last full-screen pass, after bloom and before any UI.

## Implementation sequence

1. Render the scene in a floating-point target.
2. Multiply by exposure (fixed, or from auto-exposure).
3. Apply the input matrix, the fit, the output matrix and a clamp (or the simpler Narkowicz curve per channel).
4. Convert to sRGB for the display and draw UI on top.

## Pitfalls and failure modes

Applying tone mapping twice (for example in a material and again at the end) makes everything grey and flat. Tone mapping an sRGB-encoded image instead of linear colour gives wrong contrast. The per-channel Narkowicz curve over-saturates bright colours compared with the matrix version. ACES darkens and shifts mid-tones compared with no tone mapping, so artists must light for it. Banding appears in dark gradients if the target is 8-bit before tone mapping.

## Performance notes

A handful of multiply-adds and one divide per channel per pixel, in a pass you already have. Cost is negligible next to lighting. No measured numbers were taken for this card.

## Test vectors

Narkowicz curve: input 0 gives 0; very large inputs approach 2.51 / 2.43 before the clamp, so they reach 1. Input 1 gives about 0.80. Increasing the input never decreases the output.

## Alternatives

Reinhard x / (1 + x) (simple, washes out highlights). AgX and Khronos PBR Neutral (keep hues and product colours truer). A custom 3D look-up table for a graded look.

---
id: rendering.mip-chain-bloom
title: Bloom with a blurred mip chain
summary: Make bright lights glow by keeping only the brightest pixels, blurring them at several smaller sizes, and adding the blurred layers back over the image.
domain: rendering
tags:
  - bloom
  - post-processing
  - hdr
  - gaussian-blur
  - mip-chain
status: draft
diagram:
  file: mip-chain-bloom.svg
  alt: A pipeline from left to right. The HDR frame goes through a brightness threshold that keeps only the light sources. That bright image is blurred and halved in size five times, each level using a wider blur, giving five ever larger soft halos. The five levels are weighted 1.0, 0.8, 0.6, 0.4 and 0.2, with a radius setting that shifts weight toward the wide levels, summed, scaled by strength and added on top of the original frame before tone mapping.
demo:
  id: bloom
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/postprocessing/UnrealBloomPass.js
    lines:
      - 307
      - 337
    sha256: 0e7e1acc0d3dfcd48ea94d7a2db3e7ff5926a8231aeedc3e2ba3933f056ca0d3
    licence: MIT
    note: The frame passes a luminosity high-pass (threshold) into a bright target, then each of five mip levels is blurred horizontally and then vertically with a separable Gaussian, and each level's output feeds the next, smaller one.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/postprocessing/UnrealBloomPass.js
    lines:
      - 511
      - 526
    sha256: 480ef4aa6f556574d800c441f34bbf8363b5f07f680e8055f918743b3cf59eaf
    licence: MIT
    note: Composite. Each blurred level gets a factor mixed between its base weight and 1.2 minus that weight by bloomRadius, is tinted and summed, and the sum is scaled by 3 times bloomStrength.
  - kind: doc
    title: Jorge Jimenez, Next Generation Post Processing in Call of Duty Advanced Warfare (SIGGRAPH 2014)
    url: https://www.iryoku.com/next-generation-post-processing-in-call-of-duty-advanced-warfare
related:
  - rendering.aces-filmic-tone-mapping
  - rendering.temporal-antialiasing
  - rendering.pbr-brdf
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The scene's HDR colour, which bloom reads and adds to without changing it."
  - "Tone mapping, which runs after bloom with its own settings."
---

## Inputs and assumptions

An HDR frame (floating-point colour, values above 1 allowed) before tone mapping. Jimenez's talk explains why a chain of progressively smaller, blurred copies gives a wide, smooth glow cheaply and how to keep it stable from frame to frame; the cited three.js pass is a simpler version of the same idea.

## Reference mechanism

The cited three.js pass works in three steps. First a high-pass keeps only pixels brighter than a luminance threshold. Second, it walks five mip levels: each level is half the size of the one before and is blurred with a separable Gaussian (a horizontal pass, then a vertical pass) with kernel sizes 6, 10, 14, 18 and 22. Each level reads the previous level's result, so the blur grows quickly while the pixel count falls. Third, the composite adds the five levels with weights 1.0, 0.8, 0.6, 0.4 and 0.2. The radius setting mixes each weight toward 1.2 minus the weight, which moves energy into the wider levels, and the total is scaled by strength and added over the frame.

## Data contract

In: HDR colour, threshold, strength, radius, optional per-level tint. Out: an HDR bloom layer added to the frame before tone mapping. Needs five pairs of render targets at halving sizes.

## Implementation sequence

1. Render the scene in HDR.
2. Threshold (or soft-knee threshold) into a bright buffer.
3. For each of about five levels, downsample and blur horizontally then vertically.
4. Combine the levels with falling weights and add to the frame.
5. Tone map and output.

## Pitfalls and failure modes

Doing bloom after tone mapping clips highlights first, so the glow looks flat and grey. A hard threshold makes the glow pop on and off as brightness crosses it; a soft knee or a very low threshold avoids this. Single bright pixels shimmer and flicker as the camera moves (Jimenez's talk spends time on this); averaging carefully in the first downsample and temporal anti-aliasing help. Too much strength washes out the image.

## Performance notes

Most of the work happens at reduced resolution, so cost is a little over one full-screen pass. Each blur is two one-dimensional passes rather than one two-dimensional pass. No measured numbers were taken for this card.

## Test vectors

A black frame with one pixel at value 50 gives a round, soft halo whose edge falls off smoothly and whose total brightness scales with strength. A frame with every value below the threshold gives no bloom. Raising radius from 0 to 1 widens the halo without moving its centre.

## Alternatives

A dual-filter (Kawase-style) downsample and upsample chain with no separate Gaussian, as in the Call of Duty talk and many engines. Convolution bloom with an FFT for lens-shaped streaks. A single wide blur at one size (cheaper, blotchier).

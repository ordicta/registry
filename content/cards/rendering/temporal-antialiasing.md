---
id: rendering.temporal-antialiasing
title: Temporal anti-aliasing with history clipping
summary: Jitter the camera each frame, reproject last frame's result with motion vectors, and clip it to the current neighbourhood colour range before blending.
domain: rendering
tags:
  - taa
  - reprojection
  - anti-aliasing
status: draft
diagram:
  file: temporal-antialiasing.svg
  alt: "Left: a 3 by 3 neighbourhood of current-frame colours. Right: those colours plotted as points with their min-max box; the reprojected history colour lies outside the box and is clipped along the line toward the box centre before blending."
references:
  - kind: code
    repo: playdeadgames/temporal
    commit: 4795aa0007d464371abe60b7b28a1cf893a4e349
    path: Assets/Shaders/TemporalReprojection.shader
    lines:
      - 122
      - 162
    sha256: 28728295aaf233a7b713af8ca2a4c6fcd1f0facde92b0ea04b421d2a5587a50e
    licence: MIT
    note: Clips history colour toward the neighbourhood box centre.
  - kind: code
    repo: playdeadgames/temporal
    commit: 4795aa0007d464371abe60b7b28a1cf893a4e349
    path: Assets/Shaders/TemporalReprojection.shader
    lines:
      - 212
      - 272
    sha256: 63263b9b25d4173461bf9a4111180cab7b4e3497f4207b429af7e81d6961f3e5
    licence: MIT
    note: "Full resolve: dilated velocity, neighbourhood min/max, clip, blend."
  - kind: doc
    title: Temporal Reprojection Anti-Aliasing in INSIDE (Lasse Jon Fuglsang Pedersen, GDC 2016)
    url: https://gdcvault.com/play/1022970/Temporal-Reprojection-Anti-Aliasing-in
related:
  - rendering.upscaling-reactive-mask
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-14
leave_alone:
  - "UI and text, drawn after TAA so they are not smeared."
  - "Motion vectors' meaning. Every moving object must keep writing correct velocities."
---

## Inputs and assumptions

Jittered current colour, depth, per-pixel motion vectors, last frame's resolved history.

## Reference mechanism

Pick the motion vector from the closest-depth pixel in a 3x3 area (dilation) so edges move with foreground. Sample history at the reprojected position. Compute the min and max (or mean and variance) of current colours in the neighbourhood and clip history toward the box centre if outside. Blend current into history with a small weight, raised when motion is high.

## Data contract

In: colour, depth, velocity, history. Out: new history and output. Jitter from a low-discrepancy sequence (Halton 2,3).

## Implementation sequence

1. Apply sub-pixel jitter to the projection.
2. Write motion vectors including camera motion.
3. Resolve with clipping.
4. Sharpen lightly.

## Pitfalls and failure modes

Ghosting from missing motion vectors (particles, scrolling textures). Blurring from bilinear history sampling; a bicubic filter helps.

## Performance notes

One full-screen pass.

## Test vectors

None yet.

## Alternatives

Upscalers (FSR, DLSS) do the same with lower input resolution.

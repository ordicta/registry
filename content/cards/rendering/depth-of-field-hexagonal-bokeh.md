---
id: rendering.depth-of-field-hexagonal-bokeh
title: Depth of field with a hexagonal bokeh blur
summary: Work out from depth how wide each pixel's out-of-focus blur (circle of confusion) should be, then blur with three one-direction box blurs pointing 120 degrees apart, in two passes, so bright points spread into lens-like hexagons.
domain: rendering
tags:
  - depth-of-field
  - bokeh
  - post-processing
  - camera
  - blur
status: draft
diagram:
  file: depth-of-field-hexagonal-bokeh.svg
  alt: "Top left, a lens diagram: a point at the focal distance converges to a point on the sensor, while a nearer point converges behind it and lands as a disc, the circle of confusion. Its formula in pixels is shown. Bottom left, three line-shaped box blurs from one pixel, straight down, at minus 30 degrees and at minus 150 degrees, and the three parallelograms they make sharing a corner at the pixel and fitting together into a hexagon. Right, Bevy's steps for the circle of confusion and the two bokeh passes."
demo:
  id: bokeh
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/dof/dof.wesl
    lines:
      - 1
      - 16
    sha256: b96bef2c42805d22dd3d6036288f722c79e0183d9c8da364c99666be2c239c53
    licence: MIT OR Apache-2.0
    note: Overview - a separable Gaussian mode, and a bokeh mode built from separable box blurs along skewed directions that together make a hexagon, done in two passes with two render targets.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/dof/dof.wesl
    lines:
      - 96
      - 140
    sha256: 86d538c7c08d08cedad89cfa4be169b6dfffd2bde294cfab0c17a0a105f1a5fb
    licence: MIT OR Apache-2.0
    note: Circle of confusion per pixel - view-space depth clamped to max_depth, scale x |depth - focus| x focus / depth for perspective, converted to pixels and clamped to the maximum diameter.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/dof/dof.wesl
    lines:
      - 142
      - 165
    sha256: d291860f844e0e94658f12fa65c5e6c2f7abd6c37326d5a7282e427cde6c6b4d
    licence: MIT OR Apache-2.0
    note: One-direction box blur - round(coc / 2) + 1 evenly weighted samples starting at the pixel and stepping along a given direction.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/dof/dof.wesl
    lines:
      - 207
      - 241
    sha256: b07a1cae450dbb788223877774c3f93647fcb8322e2e76517dfffad94f461fd2
    licence: MIT OR Apache-2.0
    note: The two bokeh passes - pass A writes a vertical blur and a vertical-plus-diagonal mix to two targets; pass B blurs them along -30 and -150 degrees and averages the results.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/dof/mod.rs
    lines:
      - 702
      - 734
    sha256: fdfd5a675382741d29d313448c441bb8961f0f10cb2995828b07eb34d40b33db
    licence: MIT OR Apache-2.0
    note: The CPU side - view height at the focal plane (2 x focus x tan(fov / 2) for perspective) and the premultiplied scale sensor_height / (f-stops x V x (V - sensor_height)).
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/dof/mod.rs
    lines:
      - 72
      - 167
    sha256: 5888c2344872ce2fc1f3ba243fcc88e19861c087b7b54a861bc07421eade98e8
    licence: MIT OR Apache-2.0
    note: The DepthOfField settings - focal distance, sensor height, f-stops, maximum blur diameter, maximum depth, and the Bokeh and Gaussian modes (Gaussian is the default).
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/dof/mod.rs
    lines:
      - 330
      - 342
    sha256: f7911f14c5bcdaa9e3353b2c4e997561f6a5206fa14d78f09d88ea7739eb65e3
    licence: MIT OR Apache-2.0
    note: Defaults - focus 10 m, 64-pixel maximum blur, no depth limit, camera f-stops and sensor height from PhysicalCameraParameters.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_camera/src/camera.rs
    lines:
      - 320
      - 329
    sha256: bf17e411f1009151049560a6c371fdb00737516535065b6bef3df888b028e383
    licence: MIT OR Apache-2.0
    note: PhysicalCameraParameters defaults - f/1.0 and an 18.66 mm (Super 35) sensor height.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_camera/src/projection.rs
    lines:
      - 416
      - 426
    sha256: 0691c0bac0fd655eb9e8558850d261613effeaf37d23adab1fe8f9bf75c29d14
    licence: MIT OR Apache-2.0
    note: Default perspective field of view, pi / 4 (45 degrees vertical), used in the card's worked numbers.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/dof/mod.rs
    lines:
      - 257
      - 257
    sha256: 8a3b2f96cbdc705a6d81d115631522bd253bf50d07353641b0b8f44cf3e82b9e
    licence: MIT OR Apache-2.0
    note: Scheduling - depth of field runs after bloom and before tone mapping.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/dof/mod.rs
    lines:
      - 851
      - 921
    sha256: 3ff581434ceb49de4d8978657bdff658faaa9e8f84464c9f8430442364d14117
    licence: MIT OR Apache-2.0
    note: Pass wiring - the second bokeh pass reads the first pass's main output as texture a and the auxiliary target as texture b; the first pass writes to both.
  - kind: doc
    title: Barré-Brisebois, Hexagonal Bokeh Blur Revisited, part 2 (improved 2-pass version)
    url: https://colinbarrebrisebois.com/2017/04/18/hexagonal-bokeh-blur-revisited-part-2-improved-2-pass-version/
related:
  - rendering.per-pixel-motion-blur
  - rendering.mip-chain-bloom
  - rendering.dual-kawase-blur
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The depth buffer, which is only read to work out how wide each pixel's blur should be."
  - "Colour at the focal distance. The blur size there is zero, so the hexagonal mode returns the pixel's own colour."
---

## Inputs and assumptions

A rendered HDR colour image and its depth buffer, plus camera settings: the distance that should be sharp (focal distance), an aperture in f-stops and a sensor height, which together set how quickly things blur away from focus. Used for cutscenes, photo modes, aiming down sights, menus over a blurred scene and tilt-shift miniature looks. It runs after lighting; Bevy schedules it after bloom and before tone mapping, so bright highlights are still bright when they spread.

## Reference mechanism

A real lens brings only one distance into sharp focus. A point nearer or further away lands on the sensor as a small disc, the circle of confusion, and its size grows with the distance from the focal plane. Bevy computes that size per pixel. On the CPU it finds the height V of the view at the focal plane (2 x focus x tan(fov / 2) for a perspective camera) and premultiplies one factor, sensor height / (f-stops x V x (V - sensor height)). The shader reads the depth, converts it to a view distance d (clamped to a maximum so skyboxes at infinity do not get unlimited blur), and computes scale x |d - focus|, multiplied by focus / d for perspective cameras. The comment in the shader derives this from the thin-lens formula. Multiplying by the screen height gives a diameter in pixels, clamped to a maximum (64 by default).

The blur itself has two modes. The default, Gaussian, is a separable blur sized by that diameter: one horizontal and one vertical pass. Bokeh mode imitates the hexagon-shaped highlights of a lens with a six-sided aperture. It uses a trick described by Colin Barré-Brisebois: a box blur along one direction smears a point into a line, two of them in sequence make a parallelogram, and three evenly spaced directions can be combined into a hexagon. Each of Bevy's box blurs takes round(diameter / 2) + 1 equal-weight samples starting at the pixel and stepping one pixel at a time along its direction. Pass A writes two images at once: a vertical blur, and the average of the vertical blur and a blur along -30 degrees. Pass B blurs the first image along -30 degrees and the second along -150 degrees and averages them. The three directions are 120 degrees apart, so the three parallelograms this produces share a corner at the pixel and fit together into one hexagon centred on it. Two passes, two render targets, and every sample is a plain texture read.

## Data contract

In: colour texture, depth texture, focal distance (metres, default 10), f-stops (default 1.0), sensor height (metres, default 0.01866), maximum blur diameter (pixels, default 64), maximum depth (default infinity), mode (Gaussian or Bokeh). Out: a colour image of the same size. Bokeh mode needs two extra full-size targets between its passes.

## Implementation sequence

1. Each frame on the CPU: V = 2 x focus x tan(fov / 2) (or the orthographic view height), scale = sensor height / max(f-stops x V x (V - sensor height), a tiny epsilon).
2. In each blur pass, per pixel: d = min(view distance from depth, max depth); coc = scale x |d - focus| x (focus / d for perspective); diameter = clamp(coc x screen height, 0, max).
3. Gaussian mode: blur horizontally, then vertically, each with a kernel sized from the diameter.
4. Bokeh pass A: n = round(diameter / 2); output 0 = average of n + 1 samples straight down the screen's vertical axis; output 1 = average of output 0 and the same blur along -30 degrees.
5. Bokeh pass B: average of (box blur of output 0 along -30 degrees) and (box blur of output 1 along -150 degrees).
6. Composite into the frame before tone mapping.

## Pitfalls and failure modes

Each pixel's blur is gathered using its own diameter, so a sharp foreground object does not spread over a blurred background behind it and a blurred foreground object keeps a hard edge where it meets an in-focus background; that is the usual limit of gather-style depth of field. Background colour can also leak into the blur of an in-focus edge because samples are not weighted by depth. Following the mixing weights in the two passes, the final average gives the parallelogram made from the vertical and -30 degree blurs half the weight and the other two a quarter each, so one third of the hexagon comes out brighter than the rest; adjust the mixes if you need an evenly lit hexagon. When the view height at the focal plane is at or below the sensor height, the scale blows up and Bevy clamps it to a large finite value, which saturates every out-of-focus pixel at the maximum blur. A focal distance of zero gives no blur rather than NaN, thanks to the same clamp. Sky pixels count as infinitely far for a perspective camera; set a maximum depth if the background blurs too much. The cost grows with the blur diameter, so the maximum diameter is a performance limit as much as a look.

## Performance notes

Bokeh mode is two full-screen passes. Pass A does two box blurs per pixel, pass B two more, each with round(diameter / 2) + 1 samples, so about diameter + 2 reads per pass; at the default 64-pixel limit that is up to 33 reads per blur, 132 per pixel in total. Bevy's settings note that Gaussian mode needs less video memory bandwidth than bokeh. No timings were taken for this card.

## Test vectors

Computed on 14 Dec 2026 from the cited formulas with Bevy's defaults (focus 10 m, f/1.0, 18.66 mm sensor, 45-degree vertical field of view) on a 1080-pixel-tall screen; not produced by running Bevy. The view height at the focal plane is 8.2843 m and the scale is 2.7251e-4. Blur diameters: 26.49 px at 1 m, 11.77 px at 2 m, 2.94 px at 5 m, 0.33 px at 9 m, 0 at 10 m, 0.27 px at 11 m, 1.47 px at 20 m, 2.65 px at 100 m, and it approaches 2.94 px (scale x focus x 1080) as the distance goes to infinity. At 2 m the box blurs take round(11.77 / 2) + 1 = 7 samples. Closing the aperture to f/2 halves the 2 m blur to 5.89 px, and f/8 gives 1.47 px.

## Alternatives

Scatter-based bokeh draws a textured sprite for each bright out-of-focus pixel, which gives accurate, arbitrary aperture shapes at a high fill cost. Tile-based gather methods (as in several commercial engines) separate near and far fields so blurred foregrounds spread over sharp backgrounds. A plain mip-chain blur (rendering.mip-chain-bloom, rendering.dual-kawase-blur) chosen per pixel by blur size is the cheapest and looks soft rather than lens-like. Ray-traced or accumulated renders with a sampled lens aperture are exact but expensive.

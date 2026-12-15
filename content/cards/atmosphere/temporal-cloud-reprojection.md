---
id: atmosphere.temporal-cloud-reprojection
title: Accumulating noisy cloud frames by reprojecting from the ray's hit distance
summary: Ray-march clouds at reduced resolution with a different sub-pixel offset each frame, then blend each pixel with last frame's result found by rebuilding the cloud's world position from how far the ray travelled, since clouds have no depth.
domain: atmosphere
tags:
  - clouds
  - temporal
  - reprojection
  - ray-marching
  - denoising
  - webgpu
status: draft
diagram:
  file: temporal-cloud-reprojection.svg
  alt: "Left, a side view of two camera positions, last frame and this frame, both looking at the same patch of cloud. A ray from each camera meets the cloud at the hit distance, which is how the world point is rebuilt and projected back into last frame's image. Below, three boxes: gather a three by three neighbourhood and its colour statistics, clip the history sample into the mean plus or minus a multiple of the spread, and blend with a weight near 0.86 to 0.93 that drops during camera motion. Right, the tailfin steps from jittered march to history reset."
references:
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/cloud-history.ts
    lines:
      - 23
      - 42
    sha256: 87ae3cf4db0ac033e3e8bc89a825db35be8defbe931ba938f1db15349756a4c1
    licence: MIT
    note: "begin(camera): history is valid only if the camera moved at most 120 m and turned at most 0.45 rad since the last frame; the motion factor is the turn divided by 0.09, clamped."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/cloud-sampling.ts
    lines:
      - 103
      - 119
    sha256: 6e3ef9ea603816f982929a8a17349439d7f3df4a4b00508b289b0aef48fb1645
    licence: MIT
    note: Eight sub-pixel offsets in sixteenths of a pixel, one per frame, so successive ray bundles cover different positions inside each pixel.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/cloud-raymarch-pass.ts
    lines:
      - 36
      - 54
    sha256: 46a514566a2f28a0c09542ac1861be9773de953071c0a76d40b7d65c362aa4dd
    licence: MIT
    note: "computeCappedCloudRTSize: the raw cloud target is a fraction of the screen, capped on its long edge."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/atmosphere-uniforms.ts
    lines:
      - 33
      - 35
    sha256: 4bdbbf2e5ba5af88f736bd5692289cc240dfa1a039a115efd78edce5d1a0dfcb
    licence: MIT
    note: CLOUD_RT_SCALE 0.74, MAX_CLOUD_RT_LONG_EDGE 1280, MAX_CLOUD_RESOLVE_EDGE 2304.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/cloud-resolve-shader.ts
    lines:
      - 29
      - 48
    sha256: 3903f84ae216b6283871ace152f94f50dcaf55ace540111c7f3a504eced264d9
    licence: MIT
    note: Colour change to YCoCg and a function that pulls a history sample back inside an axis-aligned box.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/cloud-resolve-shader.ts
    lines:
      - 59
      - 80
    sha256: 4dafb4dea2d5c753ed06bcde6a1dd27bbad1803293a00c2e3a5f2421ca2b839f
    licence: MIT
    note: History fetch with a cubic filter collapsed into five taps that keeps the negative lobes, so repeated resampling does not blur fine wisps.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/cloud-resolve-shader.ts
    lines:
      - 92
      - 96
    sha256: 34a6a39a0fc9aefd415f99b39459c96c3c03bc7ee44191b3c956aac20cfcb836
    licence: MIT
    note: Foreground bypass from log distance, and a sharpness weight that falls as history becomes trustworthy.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/cloud-resolve-shader.ts
    lines:
      - 112
      - 150
    sha256: 2a07a207cfad1af877d9bbec022cef9bf3c5e6c4e294edd99081a1cb7922533d
    licence: MIT
    note: "The 3x3 gather: depth-similar taps are blended spatially, accumulate colour statistics in YCoCg with a brightness weight, and average the recorded ray hit distance."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/cloud-resolve-shader.ts
    lines:
      - 166
      - 249
    sha256: d7ed50856e95d1eab743d1fc2b839a539208e0da5eb04c69065ba42401c8ff62
    licence: MIT
    note: "Temporal step: rebuild the cloud's world position from the hit distance plus wind drift, project it with last frame's matrix, clip history to mean plus or minus a multiple of the deviation, clamp transmittance, then blend."
related:
  - atmosphere.volumetric-clouds
  - rendering.temporal-antialiasing
  - rendering.upscaling-reactive-mask
  - engine.floating-origin-rebasing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: tailfin-research-2026-12-14
updated: 2026-12-14
leave_alone:
  - "The cloud density and lighting model. Reprojection only reuses last frame's result."
  - "Other temporal effects' history buffers, such as TAA. Clouds keep their own history."
---

## Inputs and assumptions

A ray-marched cloud pass that writes, per pixel, a colour, a transmittance and the distance at which the ray first met cloud, at a fraction of screen resolution; the scene depth buffer; this frame's and last frame's view-projection matrices; the wind drift since the last frame; a camera that can cut or jump. In tailfin the raw target is 0.74 of the screen size, capped at 1280 pixels on its long edge, and the resolved image is capped at 2304.

## Reference mechanism

The march is deliberately noisy and cheap. Each frame it takes a different one of eight sub-pixel offsets, written in sixteenths of a pixel, so over eight frames every pixel is sampled at eight positions. The resolve pass turns this into a stable image in four moves. First it gathers a three-by-three neighbourhood of raw results. Taps whose scene distance differs a lot from the centre's are down-weighted or ignored, so cloud edges in front of terrain do not leak. The weighted average is the spatially denoised current value, and the same loop collects the mean and spread of the neighbourhood in YCoCg colour space after a brightness weight that stops bright pixels dominating, and an average of the recorded ray hit distance. Second, it rebuilds where this pixel's cloud is in the world: camera position plus the view ray times that mean hit distance, nudged by the wind drift since last frame so a moving cloud is followed. Scene depth cannot be used because the cloud is not in the depth buffer. Third, it projects that point with last frame's matrices, fetches history there with a sharpening cubic filter, converts it to the same colour space and clips it into a box of mean plus or minus a multiple of the spread (about 1.9 in calm areas, 0.75 on foreground depth edges or during lightning flashes). Transmittance is clamped to the neighbours' range with a tiny slack. Fourth, it blends: roughly 0.86 to 0.93 of the result is history when the camera is steady, falling to about 0.72 when it turns, lower still on depth edges, and zero for geometry closer than roughly 23 m. A separate check marks history invalid after any frame where the camera moved more than 120 m or turned more than 0.45 rad, which restarts accumulation instead of smearing across a cut.

## Data contract

Raw target: rgb, transmittance, plus a second target holding hit distance and its log. Per frame uniforms: previous view-projection, camera position, wind advect step, sub-pixel offset, history-valid flag (0 or 1) and motion factor (0 to 1). History: a ping-pong pair of resolved images with transmittance in alpha. Output: resolved rgb and transmittance for the composite pass.

## Implementation sequence

1. March at reduced resolution; each frame add the next sub-pixel offset to every ray and record the hit distance.
2. Gather the 3x3 raw taps around each output pixel, weight by depth similarity and pixel distance, and keep mean and spread of brightness-weighted YCoCg.
3. Average the hit distance of the taps and rebuild the cloud's world position, adding the wind drift.
4. Project with last frame's matrix; if the point lands off screen, use the spatial result alone.
5. Sample history with a sharpening filter, clip it to the neighbourhood box and clamp transmittance.
6. Blend with a weight that drops under camera motion, on depth edges and during flashes, and is zero near the camera.
7. Each frame decide history validity from camera translation and rotation; on a cut, reset accumulation.
8. When the world origin moves, shift the saved camera position and previous matrix by the same amount.

## Pitfalls and failure modes

Reprojecting with scene depth leaves clouds ghosting: the sky behind has no depth, and for a cloud 400 m away the error is nearly a pixel per frame at airliner speeds (see the test vectors). Hit distance from a single noisy ray is itself noisy, so it is averaged across taps. Clipping history too tightly removes the benefit of accumulation; too loosely leaves ghosts, so the box widens or narrows with context. Not resetting on a camera cut smears one view into the next. The jitter offsets must not be reused to reproject: motion is evaluated at the centre of the display pixel. A moving origin invalidates saved matrices unless they are shifted.

## Performance notes

The march dominates; accumulation lets a cheap, noisy march at roughly half the screen's pixels stand in for many samples per pixel. The resolve is nine taps for the current frame and five for history. No GPU timings were measured for this card.

## Test vectors

Sub-pixel sequence: the first offsets are (1, -3)/16, (-1, 3)/16, (5, 1)/16 pixels. Foreground bypass: the weight reaches full at log2(distance + 1) = 6, which is 63 m, and is zero below 4.6, which is 23.3 m. Reprojection error in this card's own toy scene (not tailfin's numbers): a camera moving 4 m sideways per frame with a 91-pixel focal length moves a point 380 m away by about 0.96 pixels, while treating it as 100 km away predicts 0.004 pixels, so the error is about 0.95 pixels per frame. In the toy simulation (seed 11, noise deviation 0.2, history weight 0.86) the error against the noise-free image after 90 frames is about 0.197 for raw frames, 0.071 with far-depth history and 0.052 with hit-distance history.

## Alternatives

Using scene depth as if the cloud were at the horizon is simpler but smears near cloud. Reprojecting from a mean ray distance still fails where one pixel mixes two layers; per-layer history or cloud-density-weighted depth handles that at more cost. Plain temporal anti-aliasing suits geometry, which has real depth. Spatial-only filtering avoids ghosts but cannot reach the same noise level at this ray count. Sampling more rays per pixel is clean but costs several times as much.

## Credits

Technique found in tailfin (https://github.com/felixpy/tailfin), a WebGPU flight simulator by Felix Yang, MIT licence, read at the pinned commit above. This card is the registry's own description of that code and cites it by file and line range; no code or prose is copied. Tailfin's licence covers its code only. The map, elevation, night-lights and sound data it loads keep their own terms (see its docs/third-party.md), and nothing here grants rights to them.

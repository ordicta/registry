---
id: rendering.per-pixel-motion-blur
title: Per-pixel motion blur from motion vectors
summary: Blur each pixel along its own screen-space motion vector, scaled by a shutter angle, and drop samples from slower surfaces that could not have smeared over it, so moving objects streak while a tracked object stays sharp.
domain: rendering
tags:
  - motion-blur
  - post-processing
  - motion-vectors
  - shutter-angle
  - camera
status: draft
diagram:
  file: per-pixel-motion-blur.svg
  alt: "Left, a moving car shape over a background with an arrow for its motion vector. A pixel on the car has its exposure vector, the motion vector times the shutter angle, drawn as a segment with sample dots spread along it. A second panel shows a sharp, tracked object in front of a streaking background: samples from the background around it are rejected because their motion, projected on the pixel's motion, is too short to reach it. Right, Bevy's steps, from the exposure vector to the fallback to the sharp colour."
demo:
  id: motionblur
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/motion_blur/mod.rs
    lines:
      - 42
      - 116
    sha256: 551bd12ce3b2fb6e43a753c1ee27cfd9efa460de7f1d6e09b076a2724570e6a3
    licence: MIT OR Apache-2.0
    note: The MotionBlur camera component - known artefacts, shutter_angle as the fraction of a frame the shutter is open (default 0.5), samples per direction (default 1), and the motion-vector prepass it requires.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/motion_blur/motion_blur.wesl
    lines:
      - 53
      - 76
    sha256: 685a7a1775138449f8104e889eedcd3d03428ed64fedf11bc41faeabb703b574
    licence: MIT OR Apache-2.0
    note: Exposure vector = shutter angle x motion vector; per-pixel noise offsets the sample positions; samples step along the exposure vector and skip off-screen positions.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/motion_blur/motion_blur.wesl
    lines:
      - 94
      - 141
    sha256: ae05adba84a2a9a705900ab5faed01f209519a4fc58871599450990102f5746e
    licence: MIT OR Apache-2.0
    note: Sample weighting - a nearer sample counts only if its own motion, projected on this pixel's motion, is long enough to reach it; fall back to the unblurred colour when nothing is accepted or the pixel moved less than one pixel.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_post_process/src/motion_blur/mod.rs
    lines:
      - 177
      - 180
    sha256: 044c2359b9c983a7f0397c1e6c865e9be037c7c93be95c3f0f5355cd97ab133b
    licence: MIT OR Apache-2.0
    note: Scheduling - the motion blur pass runs in the post-process set, before bloom.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/render/utils.wesl
    lines:
      - 43
      - 46
    sha256: 4505c77d2be2fd4ce9c180e316f55ba175811a0033a4bd596f8aaba8f69dd77c
    licence: MIT OR Apache-2.0
    note: Interleaved gradient noise with a per-frame offset, used to jitter the sample positions.
  - kind: doc
    title: McGuire, Hennessy, Bukowski, Osman, A Reconstruction Filter for Plausible Motion Blur (I3D 2012)
    url: https://doi.org/10.1145/2159616.2159639
related:
  - rendering.temporal-antialiasing
  - rendering.dual-kawase-blur
  - rendering.depth-of-field-hexagonal-bokeh
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The motion vectors and depth, which are only read. Wrong vectors have to be fixed in the pass that writes them."
  - "Pixels that moved less than one pixel. They keep their original colour so that anti-aliasing is not undone."
---

## Inputs and assumptions

A rendered colour image, a depth buffer and a motion-vector buffer: for every pixel, how far its surface moved on screen since the previous frame, in UV units. Motion vectors come from a prepass that draws each object with both this frame's and last frame's transforms, so skinned and moving objects get their own motion, not only camera motion. Bevy runs the effect in its post-processing stage, before bloom. Typical uses: fast vehicles, spinning wheels and blades, sword swings, camera whips in racing and action games.

## Reference mechanism

A real camera keeps its shutter open for part of each frame, so anything that moves during that time is smeared along its path. The shutter angle says what fraction of the frame the shutter is open: Bevy's documentation gives 0.5 (the 180-degree film convention) as the default and as common for 24 fps film, and notes that values above 1 are not physical.

Bevy's shader multiplies the pixel's motion vector by the shutter angle to get an exposure vector, the distance the surface travelled while the shutter was open. It then takes samples along that vector centred on the pixel, at offsets of half the exposure times (i + noise) / n for i from -n to n - 1, where n is the samples setting and the noise is interleaved gradient noise that changes every frame, so neighbouring pixels sample at different points and the banding turns into fine noise. Samples that fall off screen are skipped.

Plain averaging would let a moving background smear over a stationary object in front of it. Bevy's fix compares motion, not depth: for a sample that the shader's depth comparison treats as in front of this pixel, it projects that sample's own motion onto this pixel's step and keeps the sample only if the sample's surface moved far enough to have covered this pixel. A car the camera is tracking therefore has near-zero motion and rejects the streaks of the background behind it. Samples with no depth written (a skybox) always count. If no sample is accepted, or the pixel moved less than one pixel, the shader returns the original colour so that still images stay sharp and anti-aliasing is not undone.

## Data contract

In: colour texture, motion-vector texture (rg, UV units per frame), depth texture (0 meaning nothing was drawn there), shutter angle (float, default 0.5), samples (integer, default 1), and a frame counter for the noise. Out: a blurred colour texture of the same size. Multisampled targets are read per sample with the same logic.

## Implementation sequence

1. Render a motion-vector prepass: per pixel, current clip position minus previous clip position, converted to UV.
2. In a full-screen pass, read this pixel's colour, motion and depth; exposure = shutter angle x motion.
3. Pick a per-pixel noise value (interleaved gradient noise plus a per-frame offset).
4. Loop i from -n to n - 1: offset = 0.5 x exposure x (i + noise) / n; skip samples off screen.
5. For each sample, read colour, motion and depth. If the sample has depth and is in front of this pixel, keep it only if its projected motion reaches this pixel; otherwise weight 1.
6. Accumulate weighted colour; if total weight is 0 or this pixel moved under one pixel, output the original colour, else output the weighted average.

## Pitfalls and failure modes

Bevy's documentation lists the method's known artefacts: a fast object in front of something stationary, or in front of empty space, does not get blurred edges, because the blur only gathers along each pixel's own motion and the background pixels next to the object have no motion; and transparent objects write no depth or motion vectors, so they are not blurred. The shutter angle is tied to the frame rate, so the same setting blurs less at 120 fps than at 30 fps; Bevy notes that for a film look at 60 fps you either lock to 24 fps or raise the angle (its example: 60 / 24 x 0.5 = 1.25), which stretches blur further than objects really moved. The samples field's documentation describes 2n + 1 samples, but the loop at this commit runs i from -n to n - 1, which is 2n samples with no separate centre tap; count from the shader if you budget samples. Motion vectors must include camera motion and per-object motion consistently, and must be cleared or zero for the sky. Bevy schedules the pass before bloom; if you reorder passes, decide on purpose whether bloom sees blurred or sharp highlights.

## Performance notes

One full-screen pass. Each pixel reads colour, motion and depth for 2n samples (two with the default samples = 1), plus its own three reads, so cost scales with n and with screen resolution, not with scene complexity. Bevy's documentation calls it relatively inexpensive compared with reconstruction-filter methods. No timings were taken for this card.

## Test vectors

Computed from the cited sample-offset formula on 14 Dec 2026 (not by running Bevy). With samples = 1 the offsets, as fractions of the exposure vector, are -0.5 and 0 when the noise is 0, and -0.25 and 0.25 when the noise is 0.5. With samples = 3 they are -0.5, -0.333, -0.167, 0, 0.167 and 0.333 at noise 0, and -0.417, -0.25, -0.083, 0.083, 0.25 and 0.417 at noise 0.5. With the default shutter angle 0.5, a pixel that moved 40 pixels this frame has an exposure of 20 pixels, so its samples span about 10 pixels either side. A pixel that moved 0.8 pixels in x and 0.5 in y (length about 0.94) is below the one-pixel threshold and returns its colour unchanged.

## Alternatives

The reconstruction filter of McGuire and others (2012) splits the screen into tiles, finds the largest motion in each neighbourhood and blurs across object edges as well, so fast objects get soft silhouettes; Bevy's documentation describes it as more correct but more expensive and complex. Camera-only motion blur reconstructs motion from depth and the camera's previous view, which is cheaper but ignores moving objects. Accumulating several sub-frame renders is exact but multiplies the rendering cost. Temporal anti-aliasing (rendering.temporal-antialiasing) uses the same motion vectors for a different job.

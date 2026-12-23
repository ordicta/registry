---
id: rendering.histogram-auto-exposure
title: Histogram auto exposure (eye adaptation)
summary: Meter the HDR frame on the GPU into a histogram of log brightness, average it after dropping the darkest and brightest pixels, and ease the camera's exposure towards that target over real time, faster when brightening than when darkening.
domain: rendering
tags:
  - exposure
  - eye-adaptation
  - hdr
  - histogram
  - compute-shader
status: draft
diagram:
  file: histogram-auto-exposure.svg
  alt: "Left top, a histogram of scene brightness in EV100 from -8 to 20, with bars for a dark interior around 2 and a bright sky and sun around 15 and 19; the darkest 10 percent and brightest 10 percent of pixels are drawn as outlines only and a marker shows the average of the rest. Left bottom, a graph of the adapted exposure over time moving towards the target: a straight ramp at a fixed number of stops per second while far away, then an exponential ease once within 1.5 stops. Right, the steps of Bevy's auto exposure shader."
demo:
  id: autoexpo
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: bb65af814ec54425c7953d1dfb2e43533ed79d13
    path: crates/bevy_post_process/src/auto_exposure/auto_exposure.wesl
    lines:
      - 91
      - 108
    sha256: 7f864295e7d1d9d0d959cd881e4751aab54a7dc1aa1d9bb7da1340547705266f
    licence: MIT OR Apache-2.0
    note: Pixel to bin - luminance from RGB, undo the view's exposure, convert to EV100 and map the metering range onto the middle 126 of 128 bins, with under- and over-range pixels in the end bins.
  - kind: code
    repo: bevyengine/bevy
    commit: bb65af814ec54425c7953d1dfb2e43533ed79d13
    path: crates/bevy_post_process/src/auto_exposure/auto_exposure.wesl
    lines:
      - 127
      - 164
    sha256: a70482c10b8a42f2b663e1235732137aacdecd6ad2a2f01149e6727bdfbf1db5
    licence: MIT OR Apache-2.0
    note: Histogram pass - each 16 x 16 workgroup clears a shared histogram, adds every pixel's bin weighted by the metering mask with atomics, then adds its non-zero bins into the global histogram.
  - kind: code
    repo: bevyengine/bevy
    commit: bb65af814ec54425c7953d1dfb2e43533ed79d13
    path: crates/bevy_post_process/src/auto_exposure/auto_exposure.wesl
    lines:
      - 167
      - 209
    sha256: 84ca74885d28bf29374df3eefa23a81e36dcd31f6cb1dd3d1fd3c9544a03ce3d
    licence: MIT OR Apache-2.0
    note: Average pass - total the bins, clamp the running sum between the low and high percentiles so the darkest and brightest pixels are dropped, average the remaining bin positions in EV100 and clear the histogram for the next frame.
  - kind: code
    repo: bevyengine/bevy
    commit: bb65af814ec54425c7953d1dfb2e43533ed79d13
    path: crates/bevy_post_process/src/auto_exposure/auto_exposure.wesl
    lines:
      - 212
      - 249
    sha256: 2fc419e909b7c85f861808f95142954ca6c4e699916ab247a6d814b716447b76
    licence: MIT OR Apache-2.0
    note: Target and adaptation - apply the compensation curve, move the stored exposure towards the target at a capped rate with an exponential ease near it, clamp to the allowed correction, and add the difference to the colour grading exposure.
  - kind: code
    repo: bevyengine/bevy
    commit: bb65af814ec54425c7953d1dfb2e43533ed79d13
    path: crates/bevy_post_process/src/auto_exposure/settings.rs
    lines:
      - 132
      - 143
    sha256: dc1f9662f874f54ba84de4eaf262b96203aa35a59cb9989e15d3aa88294ebc83
    licence: MIT OR Apache-2.0
    note: Defaults - metering range -8 to 20 EV100, keep the 10 to 90 percent band, brighten at 3 and darken at 1 stop per second, switch to the exponential ease within 1.5 stops.
  - kind: doc
    title: Krzysztof Narkowicz, Automatic Exposure
    url: https://knarkowicz.wordpress.com/2016/01/09/automatic-exposure/
  - kind: doc
    title: Sebastien Lagarde and Charles de Rousiers, Moving Frostbite to Physically Based Rendering (SIGGRAPH 2014 course notes)
    url: https://seblagarde.wordpress.com/wp-content/uploads/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
  - kind: doc
    title: Bevy 0.14 release notes, auto exposure
    url: https://bevy.org/news/bevy-0-14/
related:
  - rendering.aces-filmic-tone-mapping
  - rendering.mip-chain-bloom
  - rendering.lut-colour-grading
  - tooling.adaptive-resolution-governor
  - atmosphere.sky-atmosphere-luts
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The HDR frame, which is only measured. The result changes the exposure used later by tone mapping, not the pixels."
  - "The camera's own exposure. The correction is stored separately and kept within set limits around it."
---

## Inputs and assumptions

A frame rendered in linear high dynamic range (HDR) colour, before tone mapping, with lighting in roughly physical units so a sunny field is thousands of times brighter than a room. A camera exposure the frame was rendered with. The goal is the camera behaviour of an eye or a phone: walk out of a cave and the image starts too bright, then settles; walk back in and it slowly opens up. Brightness here is measured in EV100, a photographer's log scale where one step (a "stop") doubles or halves the light; in the cited code, a luminance of L candela per square metre is log2(L) + 3 EV100.

## Reference mechanism

Bevy's auto exposure runs as two small compute passes after the main render, following the approach described by Krzysztof Narkowicz.

The histogram pass converts each pixel's colour to luminance with fixed RGB weights, divides out the exposure the frame was rendered with so it measures the scene rather than the image, and converts to EV100. The metering range (by default -8 to 20 EV100) is split across 128 bins: the first and last bins collect anything below or above the range, the middle 126 split it evenly. Each 16 by 16 tile of pixels builds its own histogram in fast shared memory with atomic adds, then adds its non-zero bins into one global histogram. A metering mask texture can weight pixels, for example to favour the centre of the screen; its value is turned into an integer weight from 0 to 16.

The average pass runs on one thread. It walks the bins with a running total, clamped between the 10th and 90th percentiles by default, so each bin contributes only the part of its pixels that falls inside that band. The result is the average EV100 of the middle of the image, ignoring the darkest shadows and the sun and its reflections. That is the key difference from averaging every pixel: a few very bright pixels no longer drag the exposure down.

An optional compensation curve then shifts the result by scene brightness (for example, letting night scenes stay darker than mid-grey). The target exposure is chosen so the metered average lands at 1.0 before tone mapping. The stored exposure moves towards the target each frame by at most speed times frame time, with separate speeds for brightening (3 stops per second by default) and darkening (1 stop per second). Close to the target, within 1.5 stops by default, the step becomes a fraction of the remaining distance instead, an exponential ease that stops small frame-to-frame changes from making the image flicker. The result is clamped to an allowed correction around the camera's own exposure, stored for the next frame, and added to the colour grading exposure that the tone mapping pass applies.

## Data contract

Input: the HDR colour texture, the view's current exposure, a metering mask, settings (range, percentile band, two speeds, transition distance, correction limits) and the real frame time. Persistent state: the adapted exposure in EV100 and an initialised flag. Output: an exposure adjustment in stops written into the view's colour grading. The speeds are in stops per second of real time, not game time.

## Implementation sequence

1. After the main HDR render, dispatch one thread per pixel in 16 by 16 groups.
2. Per pixel, take luminance, remove the current exposure, convert to EV100 and map it to a bin; send zero, negative and NaN values to the lowest bin.
3. Accumulate in a shared-memory histogram with atomics, then merge non-zero bins into a global buffer.
4. In a single-thread pass, total the bins and convert the low and high percentages to pixel counts.
5. Walk the bins with a running total clamped to that band; sum each bin's contribution times its centre position and divide by the count; clear the bins as you go.
6. Convert to a target exposure, apply compensation, and on the first valid frame jump straight to it.
7. After that, step towards the target by at most speed times frame time, using an exponential fraction when close.
8. Clamp to the allowed correction, store it, and feed it to tone mapping.

## Pitfalls and failure modes

A black first frame (loading) would set a wildly bright exposure; the cited code refuses to initialise until some pixels are above the lowest bin and the pipelines are ready. Metering after tone mapping or after bloom measures the wrong thing: meter the linear HDR image. Forgetting to divide out the current exposure creates a feedback loop where the exposure chases itself. A range that is too narrow puts sky and interiors in the end bins and the average stops responding. Equal brighten and darken speeds feel wrong, because people expect bright light to be handled quickly and darkness slowly. UI and HUD pixels must not be in the metered image. In this version the averaging pass loops over the bins with a running sum, rather than keeping a cumulative array, to avoid a shader compiler fault noted in the code, so check this if porting from an older version. A frame with a bright flash (an explosion) changes the target sharply; the speed cap is what keeps it from strobing.

## Performance notes

The histogram pass reads every pixel once with shared-memory atomics; it can run at reduced resolution (a downsampled mip) with little change in the result. The average pass is 128 iterations on one thread. The adapted value stays on the GPU, so there is no readback stall. No timings were taken for this card.

## Test vectors

Computed on 15 Dec 2026 with a JavaScript port of the cited binning, averaging and adaptation code, using the default settings. A frame where every pixel has luminance 1 cd/m² (3 EV100) lands in bin 50, averages to 3.000 EV100, and gives a target of -0.263 EV100, which renders that luminance at exactly 1.0. A frame that is 80 percent at 0.5 cd/m², 15 percent at 5000 and 5 percent at 100000 averages to 3.556 EV100 after the 10 to 90 percent filter, against 15.489 for the plain average luminance, so the interior stays visible. Adapting from 5.0 to -0.263 at 60 frames per second (darkening at 1 stop per second) gives 4.000 after 60 frames and 3.000 after 120, then slows inside the last 1.5 stops: 0.392 after 300 frames and -0.240 after 600. Brightening from 6 stops below the same target gives -3.263 after 60 frames (3 stops per second).

## Alternatives

A fixed, hand-set exposure per area, which is predictable and common in stylised games. Averaging the log luminance of a small downsampled image (a geometric mean), which is cheaper but more sensitive to small very bright areas. Physical camera exposure from aperture, shutter and ISO with no adaptation, for photographic control. Local tone mapping operators that adjust brightness per region rather than one value for the whole image.

---
id: animation.gltf-cubic-spline-keyframes
title: Cubic spline keyframes with in and out tangents (glTF)
summary: Store each keyframe as an incoming tangent, a value and an outgoing tangent, and evaluate between keys with the cubic Hermite polynomial, scaling tangents by the key spacing and renormalising rotations.
domain: animation
tags:
  - keyframes
  - hermite
  - gltf
  - curves
  - interpolation
status: draft
diagram:
  file: gltf-cubic-spline-keyframes.svg
  alt: "Left top, a curve through three keyframes on a time axis. At the middle key the incoming tangent and outgoing tangent are drawn as two handles with different slopes, so the curve has a corner in slope there. Left bottom, the output array layout for one channel: in, value, out for key 0, then key 1, then key 2, with the unused first in-tangent and last out-tangent greyed. Below that the four Hermite weights as small curves from 0 to 1. Right, the evaluation steps."
demo:
  id: cubicspline
  animated: true
references:
  - kind: code
    repo: KhronosGroup/glTF
    commit: 5fee79829eb718a9a62c5913de82ef0b02f81f05
    path: specification/2.0/Specification.adoc
    lines:
      - 3219
      - 3235
    sha256: 6b7fb3782a5e065a0fba45bfbca71bc87b6d413e50d7d5f346ed6861dc0b4ba3
    licence: CC-BY-4.0
    note: Output layout for CUBICSPLINE samplers - for key k with n components, the in-tangent starts at k * 3n, the value at k * 3n + n and the out-tangent at k * 3n + 2n; the first key's in-tangent and the last key's out-tangent are unused and should be zero.
  - kind: code
    repo: KhronosGroup/glTF
    commit: 5fee79829eb718a9a62c5913de82ef0b02f81f05
    path: specification/2.0/Specification.adoc
    lines:
      - 3459
      - 3500
    sha256: a60e069670b60e04d814276e603ec5a19c4e4b99abaf1c578c4f20eb46dd4713
    licence: CC-BY-4.0
    note: The Hermite formula with the out-tangent of key k and in-tangent of key k+1 multiplied by the segment duration, the same curve in power-basis form, and the rule that rotations are renormalised after interpolation.
  - kind: code
    repo: mrdoob/three.js
    commit: 039934f902a4f805f9a81176b08bb0e7cf4e537f
    path: examples/jsm/loaders/GLTFLoader.js
    lines:
      - 2181
      - 2259
    sha256: a9c913fd861909a27ab67d7acf30c93e4cbcdb8300c490e464666a482e57c13a
    licence: MIT
    note: three.js evaluation - the four Hermite weights from p, p^2 and p^3, the value and tangents read at stride three times the value size, tangents scaled by the key gap, and a quaternion subclass that normalises the result.
  - kind: code
    repo: mrdoob/three.js
    commit: 039934f902a4f805f9a81176b08bb0e7cf4e537f
    path: examples/jsm/loaders/GLTFLoader.js
    lines:
      - 4791
      - 4797
    sha256: 4715ca26b12f4be0d3a8ea58d569530692f5a86bbdd325869880b00af2bc7d08
    licence: MIT
    note: The loader divides the track's value size by three, because each time holds in-tangent, value and out-tangent, and picks the quaternion interpolant for rotation tracks.
related:
  - animation.catmull-rom-splines
  - animation.quaternion-slerp
  - animation.easing-functions
  - animation.clip-compression-bit-rates
  - animation.weighted-clip-crossfade
  - geometry.de-casteljau-bezier
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A list of key times and, for each key, a value plus two tangents: the slope arriving at the key and the slope leaving it. Animation tools export curves this way, and glTF 2.0 stores them as the CUBICSPLINE interpolation mode. The two tangents do not have to match, so a curve can have a sharp change of slope at a key while staying continuous in value. three.js reads these tracks in its GLTFLoader.

## Reference mechanism

Layout. A CUBICSPLINE sampler's output array has three entries per key time. For key k with n components each (3 for a translation, 4 for a rotation, one per morph target for weights), the in-tangent starts at index k * 3n, the value at k * 3n + n and the out-tangent at k * 3n + 2n. The first key's in-tangent and the last key's out-tangent are never used and should be zero. The loader therefore treats the value size of a track as a third of what is stored.

Evaluation. Find the keys k and k+1 around the requested time. Let td be the gap between their times and t the fraction of the way through, from 0 to 1. The result is a cubic Hermite curve: (2t^3 - 3t^2 + 1) times value k, plus (t^3 - 2t^2 + t) times out-tangent k times td, plus (-2t^3 + 3t^2) times value k+1, plus (t^3 - t^2) times in-tangent k+1 times td. The tangents are stored per second, which is why they are multiplied by td: that turns them into slopes per unit of t. The same curve can be written as A t^3 + B t^2 + C t + D with the coefficients computed once per segment.

three.js computes the four weights from p, p^2 and p^3, reads the value and the two needed tangents for each component, scales the tangents by the key gap and sums. When it needs a key's own value, such as before the first key or after the last, it copies the middle (value) entry of that key. For rotations, a subclass normalises the resulting quaternion, because the four components are interpolated independently and the result is no longer unit length. The specification asks exporters to avoid segments where all four quaternion components cross zero at the same time, since normalising a near-zero quaternion is unstable.

## Data contract

In: key times (seconds, ascending), and a flat array of in-tangent, value, out-tangent triples per key. Out: the sampled value at a time; for rotations a unit quaternion. Tangents are in value units per second.

## Implementation sequence

1. Find the segment containing the time (binary search, or keep the last index for playback).
2. Compute td and the fraction t.
3. Compute the weights 2t^3 - 3t^2 + 1, t^3 - 2t^2 + t, -2t^3 + 3t^2 and t^3 - t^2.
4. For each component, combine value k, out-tangent k times td, value k+1 and in-tangent k+1 times td.
5. Normalise if the channel is a rotation.

## Pitfalls and failure modes

Forgetting to multiply by td makes curves wrong whenever keys are not one second apart. Reading the value at index k * n instead of k * 3n + n picks up a tangent. Tangents for quaternions are not angular velocities; they are slopes of the four raw components, so editing them by hand is awkward. Curves can overshoot between keys when tangents are large; that is intended by the artist but surprises code that assumes values stay in range. Resampling to linear keys at load time is a common shortcut but loses the corners in slope unless the keys are dense.

## Performance notes

About a dozen multiply-adds per component per sample, plus the segment search. The array is three times the size of a linear track. No timings were taken for this card.

## Test vectors

Computed from the formula. Keys at t = 0 (value 0, out-tangent 0) and t = 2 (value 1, in-tangent 0): at time 1 the fraction is 0.5 and the result is 0.5. With the first out-tangent changed to 1 per second the result at time 1 becomes 0.5 + (0.125 - 0.5 + 0.5) x 1 x 2 = 0.75. For a two-component channel (n = 2), key 3's value starts at index 3 x 6 + 2 = 20.

## Alternatives

LINEAR mode with spherical interpolation for rotations is smaller and simpler. Catmull-Rom splines compute tangents from neighbouring keys instead of storing them. Bezier keys with explicit handles hold the same kind of information as control points instead of slopes.

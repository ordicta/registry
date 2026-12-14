---
id: animation.additive-blending
title: Additive animation blending
summary: Store an animation as the difference from a reference pose, then add that difference on top of whatever the character is already doing, so one breathing, aiming or flinch clip works over walking, running and idling alike.
domain: animation
tags:
  - additive-animation
  - animation-layers
  - quaternions
  - skeletal-animation
  - blending
status: draft
diagram:
  file: additive-blending.svg
  alt: "Left top, three stick arms: the reference pose of an extra clip at 30 degrees, a key of the same clip at 90 degrees, and the stored change of 60 degrees found as the inverse of the reference times the key. Left bottom, a base pose at 10 degrees from a walk with the change added on top at weight 1 (70 degrees) and weight 0.5 (40 degrees). Notes show that numbers are stored as value minus reference and added back times the weight. Right, three.js's steps from makeClipAdditive to applying the accumulator."
demo:
  id: additive
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/animation/AnimationUtils.js
    lines:
      - 263
      - 336
    sha256: 91446516a0a80d57120733744e146f42fbb84683b90703dfafa2778703a36b6e
    licence: MIT
    note: makeClipAdditive, part 1 - for each numeric track, find the matching track by name and type and sample the reference value at the reference frame (first or last key outside the clip, interpolated inside).
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/animation/AnimationUtils.js
    lines:
      - 338
      - 387
    sha256: 015df85e6383ba79dd79d99c8e3d6d57091e9b747d2bb5e280263674a0260f86
    licence: MIT
    note: makeClipAdditive, part 2 - rotations become the inverse reference times each key, other numbers have the reference subtracted, and the clip is marked additive. The clip is changed in place.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/animation/AnimationAction.js
    lines:
      - 612
      - 625
    sha256: 2e7a7acbcb8b6fbb006a91eb050e7e74a0e42008ffc9046a8841343ecaea25e0
    licence: MIT
    note: An additive action sends its sampled values to a separate additive accumulator instead of the normal weighted blend.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/animation/PropertyMixer.js
    lines:
      - 172
      - 191
    sha256: 96080bbcf478badc6b6e8a77e130bcf39979d0f934b2126be80d93f727eda78d
    licence: MIT
    note: The additive accumulator starts at identity (zero, or the identity rotation) each frame and adds each additive layer scaled by its weight.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/animation/PropertyMixer.js
    lines:
      - 198
      - 229
    sha256: d2cfefbdfcb021abf8f333bc41adf85b8cc33a5756379459d1bbee97ec7b985c
    licence: MIT
    note: Apply - first fill any missing normal weight with the original value, then add the summed additive layers on top.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/animation/PropertyMixer.js
    lines:
      - 344
      - 380
    sha256: 6cecf3bcdc286d4e5afa5ae00c9d20404e2b2de63706d685eaded699d56bda0b
    licence: MIT
    note: The add operations - rotations multiply then slerp from the current value by the weight; numbers add the delta times the weight.
  - kind: doc
    title: three.js example, skinning and additive blending (pinned revision)
    url: https://github.com/mrdoob/three.js/blob/f5438f1ad4aa0ac8eb35f1358f0643dffa67faae/examples/webgl_animation_skinning_additive_blending.html
related:
  - animation.blend-space-2d
  - animation.quaternion-slerp
  - animation.inertialization
  - animation.linear-blend-skinning
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A base animation that drives the whole body (idle, walk, run, or a blend of them), and one or more extra clips made for the same skeleton: breathing, a head turn, leaning into a turn, a hit flinch, or a set of aim poses. Each extra clip has a reference pose, usually its first frame, that counts as "no change". The skeleton's bones must have the same names in every clip, because tracks are matched by name. Normal blending averages poses and so needs weights that add up to 1; additive blending does not average, it adds a change, so it can be layered over anything.

## Reference mechanism

The idea is to store a clip as a change from its reference pose, not as the pose itself. For positions, scales and other plain numbers, the change is the value minus the reference value. For rotations, which are stored as quaternions (four numbers describing a rotation), the change is the rotation that turns the reference into the key: the inverse of the reference multiplied by the key. At play time the change is put back on top of the current pose: added for numbers, multiplied in for rotations. A weight between 0 and 1 scales the change, from no effect to the full effect.

three.js does this in two places. makeClipAdditive converts a clip in place: for each track it samples the reference value at a chosen frame (the first or last key if the frame is outside the clip, otherwise the interpolated value), then rewrites every key as the change from that value, skips true/false and text tracks, and marks the clip additive. At play time, an additive action sends its values to a separate accumulator in each property's mixer. Each frame the accumulator starts at identity (0 for numbers, the identity rotation for quaternions) and gathers every additive layer: numbers add delta times weight, rotations multiply by the delta and then slerp (spherical blend) from the previous value by the weight. After the normal layers are blended, and any missing normal weight is filled with the original value, the summed change is applied on top with full weight.

## Data contract

Per track: name, value type, key times and values; additive tracks hold numeric deltas or delta quaternions. Per action: weight in 0..1 and blend mode (normal or additive). Per property per frame: normal accumulator (weighted average, weights summing to at most 1), additive accumulator (starts at identity). Result: numbers = blended + sum(delta_i x weight_i); rotations = blended x d1' x d2' ..., where each d' is the identity rotation slerped towards the delta by that layer's weight.

## Implementation sequence

1. Author the extra clip on the same skeleton and choose its reference pose (often frame 0, or a matching frame from the base idle).
2. Convert it once at load time: numbers minus reference, rotations as inverse reference times key.
3. Each frame, blend the normal layers into the base pose as usual.
4. Start an additive accumulator at identity and add each additive layer scaled by its weight.
5. Apply the accumulated change on top of the base pose: add numbers, multiply rotations.
6. Drive weights from gameplay (aim amount, breath rate, hit strength) and fade them rather than snapping.

## Pitfalls and failure modes

The wrong reference pose bakes an offset into every frame, so the character leans or crouches when the layer is at full weight; the reference should be the pose the artist meant as "no change". makeClipAdditive changes the clip it is given, so clone the clip first if the original is still needed. Scales are treated as plain numbers, so the change is added, not multiplied: a delta of +0.5 on a base scale of 2 gives 2.5, not 3. Large rotation changes over a very different base pose can push joints past natural limits, because the change is applied in each bone's local space without knowing the base; keep additive clips small or author them over a neutral base. Tracks are matched by name and type, so a renamed bone or a track with a different value type is silently skipped. Root motion in an additive clip moves the character every time the layer plays; most layers should not touch the root.

## Performance notes

Each additive layer costs one sample per track and one add or one quaternion multiply plus slerp per track per frame, similar to a normal layer. The conversion is done once at load. No timings were taken for this card.

## Test vectors

Worked from the cited lines on 14 Dec 2026. Number track with keys 0.1 and 0.4 and reference frame 0: stored deltas 0 and 0.3. At the second key with weight 0.5 over a base value of 0.5: accumulator 0 + 0.3 x 0.5 = 0.15, result 0.65. Rotation about one axis: reference 30 degrees, key 90 degrees, delta = inverse(30) x 90 = 60 degrees. Over a base of 10 degrees at weight 1: 70 degrees. At weight 0.5: the accumulator slerps from identity half way to 60, giving 30, and the result is 40 degrees. Scale: base 2, clip keys 1 and 1.5 with reference frame 0, at full weight: 2 + 0.5 = 2.5.

## Alternatives

Normal weighted blending (layer masks per body part) when the extra motion should replace, not add to, the base. Procedural layers (look-at, aim IK, procedural breathing) when the change should follow a target exactly. Blend spaces for motion that depends on speed and direction. Partial-body override layers for upper-body actions such as reloading.

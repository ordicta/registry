---
id: animation.root-motion-extraction
title: Root motion extraction and accumulation
summary: Pull a clip's root travel and turning into motion tracks, bake it out so the body animates in place, then move the character each frame by the change in the motion track, carried across loops.
domain: animation
tags:
  - root-motion
  - locomotion
  - animation-clips
  - character-movement
  - motion-tracks
status: draft
diagram:
  file: root-motion-extraction.svg
  alt: "Left top, a walk clip seen from the side: the hips travel forward from 0 to 1 metre while the legs step. Extraction copies that travel into a motion track and bakes it out, so the clip walks in place with only a small bob left on the hips. Left bottom, runtime: the character moves by the change in the motion track each frame, and across a loop the motion to the clip's end and the motion since its start are added, so the path keeps going instead of snapping back. Right, the steps of ozz-animation's MotionExtractor and motion sampler."
demo:
  id: rootmotion
  animated: true
references:
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: include/ozz/animation/offline/motion_extractor.h
    lines:
      - 43
      - 92
    sha256: cc655855d7a585208795ef442ae179800dee23aa08756e7de8104f244d108dc8
    licence: MIT
    note: MotionExtractor settings - which root joint, which position axes and rotation angles to take, the reference (absolute, rest pose or first frame), whether to bake the motion out and whether to make it loop; defaults take X and Z position and yaw only.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/offline/motion_extractor.cc
    lines:
      - 119
      - 160
    sha256: 522c8acacff0a3ac48527618d85127f9b0ab267a393dfe0f9adae9295839ff86
    licence: MIT
    note: Extraction - copy each root key into a motion track as the difference from the reference, masked to the chosen position axes and to the chosen Euler angles for rotation.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/offline/motion_extractor.cc
    lines:
      - 162
      - 182
    sha256: 1ecc03f8676c7c63f1687349c5d9f0f932e83e320a126397c3b4611be4875684
    licence: MIT
    note: Bake - remove the extracted rotation and position from the root's keys so the clip plays in place.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/offline/motion_extractor.cc
    lines:
      - 186
      - 220
    sha256: aa4a904e5c7ef76615bad9f41b1f3e0b2b96c16f1b730dc5bdafd039945fdddd
    licence: MIT
    note: Loopify - spread the difference between the first and last motion keys linearly over the clip so the end equals the start.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/offline/motion_extractor.cc
    lines:
      - 222
      - 240
    sha256: 00b8e43d8ababac76631f4e95dfca3b189a89f6702eb2941646c80af273421ed
    licence: MIT
    note: Fix up the root translation by the inverse motion rotation, because at runtime the character's rotation is applied before the joint's translation.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: samples/framework/motion_utils.cc
    lines:
      - 110
      - 125
    sha256: 61b0c63741b1a7887687587c916f403d872071ed9e537be967d2571930c9f06f
    licence: MIT
    note: The accumulator - rotate each frame's motion delta by the accumulated heading, add it to the current transform, and keep the delta for physics.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: samples/framework/motion_utils.cc
    lines:
      - 173
      - 223
    sha256: fa64135420c6b03ebfdb7b725f77618032a9dc87269950004acd936ea554197f
    licence: MIT
    note: Handling loops - for each wrap, add the motion up to the clip's end and restart from the motion at its start, then add the motion since the wrap.
  - kind: doc
    title: ozz-animation, Motion extraction sample
    url: https://guillaumeblanc.github.io/ozz-animation/samples/motion_extraction/
  - kind: doc
    title: ozz-animation, Motion playback sample
    url: https://guillaumeblanc.github.io/ozz-animation/samples/motion_playback/
related:
  - animation.motion-matching
  - animation.blend-space-2d
  - physics.character-controller
  - animation.inertialization
  - animation.procedural-leg-stepping
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Locomotion clips (walk, run, turn, vault) captured or keyed with the character really moving through space: the root joint, usually the hips or a dedicated root bone, travels forward and turns. A game wants the character's position to be owned by gameplay and physics (a capsule that collides), not by the animation. If the game moves the capsule at a fixed speed and plays the clip in place, the feet slide whenever the speeds disagree. If the clip is played with its travel left in, the body drifts away from the capsule and snaps back at every loop. Root motion solves both: the clip's own travel drives the capsule.

## Reference mechanism

ozz-animation, an open-source animation runtime, splits the job into an offline extraction step and a runtime accumulation step, shown in its motion extraction and motion playback samples.

Extraction takes the raw clip and the skeleton. It picks a reference transform for the root joint: the identity (absolute), the root's rest pose in the skeleton, or the root's first key in the clip. For every root position key it stores the key minus the reference into a position motion track, multiplied by a mask of which axes to keep. The default keeps X and Z, the ground plane, so vertical bobbing stays in the animation. For every rotation key it removes the reference rotation, converts the result to Euler angles, keeps only the chosen angles (yaw by default, so the character turns but does not lean the capsule) and stores that in a rotation motion track. Keys are stored against the clip's time ratio from 0 to 1.

Baking then removes what was extracted: each root rotation key is multiplied by the inverse of the motion rotation, and each root position key has the motion position subtracted. The clip now plays in place, facing forward, with only the leftover movement (bobbing, sway) on the root. Because at runtime the character transform rotates first and then the joint's translation is applied, baking also rotates the remaining root translation by the inverse of the motion rotation sampled at that key.

An optional loop setting spreads the difference between the last and first motion keys linearly over the clip, so the track ends where it starts. This is meant for clips that should not travel overall, and for rotation on clips that should face the same way at both ends; the motion playback sample uses it for yaw.

At runtime the motion tracks are sampled at the same time ratio as the animation. The character is moved by the change in the sampled motion since the previous frame, not by its absolute value, so it keeps going when the clip loops. The sample's accumulator rotates each frame's position delta by the heading accumulated so far, adds it, and combines the rotations. When the clip wraps one or more times in a frame, the sampler adds the motion from the last sample to the clip's end, restarts its origin at the motion at the clip's start, repeats for each wrap, and then adds the motion from the start to the new time. Playing backwards swaps the ends. The per-frame delta is what a physics character controller should receive as desired movement.

## Data contract

Offline input: raw clip, skeleton, root joint index, position settings (x, y, z flags, reference, bake, loop), rotation settings (yaw, pitch, roll flags, reference, bake, loop). Offline output: in-place clip, position track (float3 by time ratio), rotation track (quaternion by time ratio). Runtime state: last sampled motion transform, current accumulated transform, accumulated extra rotation, and the delta of the last update. Runtime input each frame: new time ratio and the number of loops (positive forward, negative backward).

## Implementation sequence

1. Choose the root joint and decide which axes are motion (usually X and Z position and yaw).
2. Extract motion keys as the root minus the reference, masked to those axes.
3. Bake them out of the clip; correct the remaining root translation for the motion rotation.
4. Optionally loop the yaw (and position for in-place clips) so the track ends where it starts.
5. At runtime, advance the clip time and count how many times it wrapped.
6. Sample the motion track; accumulate deltas across each wrap, then the delta since the last wrap.
7. Pass the delta to the character controller as desired movement and use the controller's result as the character transform.
8. Draw the skeleton at that transform with the in-place pose.

## Pitfalls and failure modes

Turning on position looping for a clip that travels forward flattens its travel to nothing: a walk from 0 to 1 metre gets the whole metre subtracted again by the end. Applying the absolute sampled motion instead of the delta makes the character jump back to the start at every loop, and the motion extraction sample does exactly that (it resets the transform and applies the absolute sample each frame), so its character returns to the start whenever the clip loops. Extracting the vertical axis moves the capsule up and down with every step; keep Y in the animation unless the clip climbs or jumps. Blending two root-motion clips needs blended motion deltas, not blended positions. If the controller stops movement (a wall), the in-place animation keeps walking; switch to an idle or turn clip rather than letting the feet slide. Skipping the translation fix-up after baking rotation puts the root in the wrong place in clips that turn, because the character's rotation is applied before the joint's translation. Different reference choices give different results for clips whose first frame is not at the origin.

## Performance notes

Extraction runs offline once per clip. At runtime the cost is sampling two short tracks per character and a few vector and quaternion operations, negligible next to sampling the skeleton. The ozz sample optimises the motion tracks with its track optimiser before building them, which removes keys that interpolation already reproduces within a tolerance. No timings were taken for this card.

## Test vectors

Traced by hand from the cited code with default settings (X and Z position, yaw only, skeleton rest-pose reference), a root rest pose at (0, 1, 0) and no rotation. Root position keys (0, 1, 0) at ratio 0, (0.5, 1.05, 0.1) at 0.5 and (1, 1, 0) at 1 give motion keys (0, 0, 0), (0.5, 0, 0.1) and (1, 0, 0), and baked root keys (0, 1, 0), (0, 1.05, 0) and (0, 1, 0). With position loop on, the difference of first minus last, (-1, 0, 0), is spread over the keys, giving (0, 0, 0), (0, 0, 0.1) and (0, 0, 0). At runtime, going from ratio 0.9 to ratio 0.1 with one forward loop moves the character by (1.0 - 0.9) + (0.1 - 0.0) = 0.2 in x on that track.

## Alternatives

Code-driven movement with in-place clips, where the controller sets the speed and the animation's playback rate or stride is matched to it (with foot locking or stride warping to hide sliding). Motion matching, which picks clips to fit a desired trajectory and usually uses root motion underneath. Physics-driven characters where the animation is a target for a simulated body. Hybrid schemes where gameplay owns the speed but root motion owns short special moves such as vaults and attacks.

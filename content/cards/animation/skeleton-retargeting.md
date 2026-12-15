---
id: animation.skeleton-retargeting
title: Skeleton retargeting by matching world rotations
summary: Play one skeleton's animation on another by pairing bones by name, copying each source bone's world rotation, converting it to local space through the target's parent, and keeping the target's bone lengths.
domain: animation
tags:
  - retargeting
  - skeletons
  - skinning
  - animation-reuse
  - bones
status: draft
diagram:
  file: skeleton-retargeting.svg
  alt: "Left, a short source stick figure and a taller target with longer legs and arms, matching bones joined by dashed lines (hip, upper arm). Both raise one arm at the same world angle, so the longer arm points the same way. A note shows the hip translation multiplied by a scale. Right, the three.js steps: reset to bind pose, map names, take the source bone's world rotation without scale, rebuild the local matrix from the parent's inverse, restore bone offsets except the hip."
demo:
  id: retarget
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 039934f902a4f805f9a81176b08bb0e7cf4e537f
    path: examples/jsm/utils/SkeletonUtils.js
    lines:
      - 39
      - 60
    sha256: df72262b55acea37e05c192672335fdc5e476200f2f21388cadc3350b6848e7d
    licence: MIT
    note: retarget options - keep bone matrices and bone positions by default, a hip bone name (default "hip"), a per-axis hip influence, an overall scale and a name map from target bone names to source bone names.
  - kind: code
    repo: mrdoob/three.js
    commit: 039934f902a4f805f9a81176b08bb0e7cf4e537f
    path: examples/jsm/utils/SkeletonUtils.js
    lines:
      - 112
      - 183
    sha256: e67ece9f0ce5fa415386f8e97fbdb548d2b29774ccbc7a4d7a77317aa4d644fe
    licence: MIT
    note: Per bone - take the matched source bone's world matrix (relative to the target object by default), divide out its scale and keep the rotation, scale the hip translation, then set the local matrix to the parent's inverse world matrix times the new world matrix.
  - kind: code
    repo: mrdoob/three.js
    commit: 039934f902a4f805f9a81176b08bb0e7cf4e537f
    path: examples/jsm/utils/SkeletonUtils.js
    lines:
      - 73
      - 88
    sha256: 0a63e43d849c308d86cf8eec12ff285a7c2d3f9b82a7aaeccb6f0b046e3d2f5b
    licence: MIT
    note: Before retargeting, the target bones' local positions are saved (later restored for every bone but the hip, so the target keeps its own proportions) and the target's world matrix is temporarily reset.
  - kind: doc
    title: three.js documentation, SkeletonUtils
    url: https://threejs.org/docs/pages/module-SkeletonUtils.html
related:
  - animation.linear-blend-skinning
  - animation.root-motion-extraction
  - animation.two-bone-ik
  - animation.additive-blending
  - animation.motion-matching
  - animation.quaternion-slerp
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A source skeleton playing an animation, a target skeleton with a different shape (other bone lengths, perhaps other bone names), and a mapping from target bone names to source bone names. Both rigs should face the same way and share a similar bind pose (for example, both in a T-pose), because the method copies orientations rather than reasoning about limbs. three.js ships this as SkeletonUtils.retarget for one pose and retargetClip for a whole clip.

## Reference mechanism

The target is first put back into its bind pose and the local position of every bone is saved. Then, bone by bone from the root down, three.js looks up the partner bone in the source skeleton. It takes that bone's world matrix, expressed relative to the target object, divides out any scale, and keeps only its rotation. That rotation becomes the target bone's new world rotation. To store it, the code multiplies the inverse of the parent's world matrix by the new world matrix, giving a local matrix, and splits it into position, rotation and scale. Each bone's world matrix is refreshed before moving to its children, so every child sees its parent's new orientation.

Copying world positions directly would drag the target's joints to where the source's joints are, stretching or shrinking limbs. So after the pass, every bone except the hip gets its saved local position back, which keeps the target's own proportions. The hip is the one bone whose translation carries the motion (walking forward, crouching), so its translation is kept and multiplied by an overall scale and a per-axis influence, and an optional fixed hip offset can be added. Clip retargeting samples the source at a fixed rate, runs this pose retarget on each sample and records the target's rotations (and the hip's position) as new tracks.

## Data contract

In: source pose (bone world matrices), target skeleton in bind pose, a name map, the hip bone name, a scale and a per-axis hip influence, optional per-bone local offset matrices. Out: target local positions, rotations and scales for one pose, or new keyframe tracks for a clip. Bones without a partner keep their bind-pose world transform.

## Implementation sequence

1. Reset the target to its bind pose; save each bone's local position.
2. For each target bone in parent-first order, find its source partner through the name map.
3. Take the partner's world matrix relative to the target root; remove scale; keep rotation.
4. Optionally multiply by a per-bone offset rotation to fix differing bind poses.
5. For the hip, keep the translation and multiply it by scale and influence; add any hip offset.
6. Local matrix = inverse(parent world) x new world; decompose into position, rotation, scale; update this bone's world matrix.
7. Restore saved local positions for every bone except the hip.
8. For a clip, sample the source at a fixed frame rate and record the results as tracks.

## Pitfalls and failure modes

Different bind poses (A-pose against T-pose) give wrong arm angles, because the world rotation is copied as is; supply local offsets or fix the rest pose first. A missing or misspelled name in the map leaves that bone frozen in its bind pose. Using the wrong hip scale makes feet slide: a taller character must cover more ground per step, so scale should follow the ratio of leg lengths. Copying rotations does not keep feet planted or hands on props when proportions differ; add IK afterwards for contacts. Twist bones and extra helper bones on one rig have no partner and need separate handling.

## Performance notes

One matrix inverse, a few matrix multiplies and a decomposition per bone per sampled frame. Baking a clip once at load time removes the runtime cost entirely. No timings were taken for this card.

## Test vectors

From reading the code, not from a run. If source and target have identical rest poses and the names match one to one, the target's local rotations equal the source's. With scale 0.5 and hip influence (1, 0, 1), a source hip at world position (2, 1, 4) gives a target hip at (1, 0, 2) before any hip offset, and every other bone keeps its bind-pose local position.

## Alternatives

Engine retargeters (Unreal's IK Retargeter, Unity's Humanoid avatar) map onto a shared reference skeleton and can correct limb chains with IK. Retargeting in local space is cheaper but needs matching bone axes. Motion matching or IK-only rigs avoid retargeting by generating poses for the target directly.

---
id: animation.aim-ik-look-at
title: Aim IK for look-at and aiming chains
summary: Rotate a joint so a forward axis starting at an offset point, such as the eyes, points at a target, keep its roll steady with a pole vector, and share the turn across spine, neck and head joints with partial weights.
domain: animation
tags:
  - inverse-kinematics
  - look-at
  - aim
  - procedural-animation
  - quaternions
status: draft
diagram:
  file: aim-ik-look-at.svg
  alt: "Left, a side view of a stick figure's spine, neck and head joints with a target point ahead and above. The eye point sits in front of the head joint; the corrected forward vector runs from the head joint to where a line from the eyes meets a circle through the target, so the eyes, not the joint, end up looking at it. Below, the chain weights: head 0.35, neck 0.35, spine 1.0 last, processed child to parent, and the pole vector that fixes roll. Right, ozz-animation's IKAimJob steps from moving the target into joint space to the weighted correction."
demo:
  id: aimik
  animated: true
references:
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/runtime/ik_aim_job.cc
    lines:
      - 56
      - 83
    sha256: f79e801d0a40c9bd36cf02f6701824ad3dd49a356bb05fd5b2f1e1aca0c5b1b9
    licence: MIT
    note: Offset forward - when the aiming point (the eyes) sits off the joint, find the forward vector that makes that point, not the joint, line up with the target; report the target unreachable if the offset reaches past it.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/runtime/ik_aim_job.cc
    lines:
      - 86
      - 122
    sha256: 4a9f0415b5e90a377dcdaaf5f695c3be3048cad0a3c8cddcc1b157e00fc05693
    licence: MIT
    note: Job setup - bring the target into the joint's local space, compute the offset forward, and return an identity correction if the target cannot be aimed at or sits on the joint.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/runtime/ik_aim_job.cc
    lines:
      - 124
      - 175
    sha256: 8e8dd511adf04f2748511fc9a82368ba590d3c97f3b65b9147dc36246b87f070
    licence: MIT
    note: The aim and the roll - a shortest-arc rotation turns forward onto the target, then a second rotation about the aim axis turns the joint's up vector into the plane that contains the pole vector.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/runtime/ik_aim_job.cc
    lines:
      - 177
      - 206
    sha256: 0b7f41e1c24c0310d8f5df9c1a170f9198947f30abb3554d7e520938171043bf
    licence: MIT
    note: Optional twist about the aim axis, the sign fix that keeps w positive, and the weight, applied by normalised lerp from identity.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: samples/look_at/sample_look_at.cc
    lines:
      - 118
      - 180
    sha256: 5fbad0ceef4f43982379c9bbbd0416d3c6bd4f15849960dbd177154e7f1e7927
    licence: MIT
    note: Chain use - head first, then neck and spine joints towards the pelvis, each aiming with a partial weight while forward and offset are carried through the previous correction; the last joint gets full weight so the target is reached.
  - kind: doc
    title: ozz-animation, Look at sample (IKAimJob on a chain of joints)
    url: https://guillaumeblanc.github.io/ozz-animation/samples/look_at/
related:
  - animation.two-bone-ik
  - animation.fabrik-inverse-kinematics
  - animation.ccd-inverse-kinematics
  - animation.quaternion-slerp
  - animation.additive-blending
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A posed skeleton with each joint's model-space matrix (its position and orientation relative to the character), a target point in the same space, and for the joint being aimed: a forward axis in the joint's own frame (the direction the head or weapon faces), an offset (where the aiming point sits relative to the joint, for example the eyes in front of the neck pivot), an up axis in the joint's frame and a pole vector in model space that says which way "up" should end up pointing. A weight between 0 and 1 says how much of the correction to apply. The animation underneath keeps playing; aim IK adds a correction on top, usually after the animation is sampled and before skinning.

## Reference mechanism

ozz-animation's IKAimJob works on one joint and returns a correction rotation (a quaternion) to multiply onto that joint's local rotation. It first moves the target into the joint's own frame by inverting the joint matrix, so all the maths happens relative to the joint.

If the aiming point is offset from the joint, pointing the joint's forward axis at the target is not enough: the eyes would look parallel to the right direction but past the target. The job therefore finds a corrected forward vector. It draws a sphere around the joint with the target's distance as radius, slides from the offset point along the forward direction until it meets that sphere, and uses the joint-to-meeting-point vector as the new forward. If the offset point is further from the joint than the target, no such point exists; the job reports the target as not reached and returns no correction.

The aim itself is the shortest-arc rotation that turns the corrected forward onto the joint-to-target vector. That rotation alone leaves the roll around the aim line undefined, so a head would tilt sideways as the target moves. A second rotation fixes the roll: about the aim line, the job turns the joint's (already aimed) up vector until it lies in the plane formed by the aim line and the pole vector, using the angle between the two planes' normals and flipping the direction as needed. An optional twist angle adds a deliberate roll on top. Before the weight is applied, the quaternion is made to have a positive w so that blending from "no rotation" takes the short way round; the weight then blends from identity to the correction with a normalised lerp.

A real look-at moves more than the head. The ozz sample runs the job down a chain, from the head through the neck to a spine joint. The head is processed first with the true forward and eye offset and a partial weight (0.35 by default), so it turns only part of the way. For each next joint towards the pelvis, the forward and offset are carried through the previous correction and re-expressed in that joint's frame, and the job runs again with the same partial weight. The last joint in the chain gets full weight, which guarantees the eyes end up on the target. Because the joints are processed child before parent, the model-space matrices do not need to be rebuilt between steps; one update from the last joint downwards afterwards is enough.

## Data contract

IKAimJob in: joint (model-space matrix), target (model space), forward (unit, joint space), offset (joint space), up (joint space), pole_vector (model space), twist_angle (radians), weight in [0, 1]. Out: joint_correction (quaternion, joint space), reached (bool, optional). Steps: t = inverse(joint) x target; f' = offset + forward x (sqrt(|t|^2 - |offset|^2 + (forward.offset)^2) - forward.offset), or fail if the offset is outside the target sphere; aim = fromVectors(f', t); up' = aim(up); pole' = inverse(joint)(pole_vector); roll about t by the angle between cross(pole', t) and cross(up', t); q = twist x roll x aim; if q.w < 0 negate; correction = weight < 1 ? normalise(lerp(identity, q, weight)) : q. Chain use: joints ordered child to parent, weight w for all but the last (weight 1), forward and offset re-expressed in each joint's frame after the previous correction.

## Implementation sequence

1. Sample and blend the animation to local transforms and build model-space matrices.
2. Choose the chain (for example head, neck, upper spine) and per-joint forward, up and offset in the head's frame.
3. For the first joint, run the aim with the real forward and offset and a partial weight.
4. For each next joint, push forward and offset through the last correction into model space, then into this joint's frame, and run the aim again; give the last joint full weight.
5. Multiply each correction onto the joint's local rotation.
6. Rebuild model-space matrices from the last (highest) joint in the chain downwards, then skin.
7. Fade the overall chain weight in and out over time when the target appears or is lost, and clamp angles if the character must not turn its head right round.

## Pitfalls and failure modes

Without the pole vector, the head rolls as the target crosses over it. Leaving the eye offset out makes characters look slightly past near targets; including it makes targets closer than the offset unreachable, which the job reports instead of guessing. A target exactly at the joint has no direction and returns identity. The pole vector must not be parallel to the aim line or the roll is undefined; the job falls back to no roll in that case. Weighting in the wrong order (parent first) or forgetting to carry the forward through earlier corrections makes the chain overshoot or fall short. Normalised lerp only follows the short arc if the sign is fixed first; when porting, apply the positive-w fix to the quaternion you actually blend. Aim IK has no joint limits; add clamps for necks and spines. Snapping the weight on and off pops; blend it over a few frames.

## Performance notes

One matrix inverse, a few cross and dot products, a reciprocal square root and two or three quaternion products per joint, so a three-joint look-at costs very little next to sampling the animation. ozz uses SIMD types throughout. The model-space update afterwards only needs to cover the chain's subtree. No timings were taken for this card.

## Test vectors

Worked by hand from the cited code on 15 Dec 2026, joint at the origin with an identity matrix, forward +y, up +z and pole vector +z (so no roll is needed). Target (1, 1, 0), no offset: the correction turns 45 degrees about -z, quaternion about (0, 0, -0.3827, 0.9239); with weight 0.5 the normalised lerp gives about (0, 0, -0.1951, 0.9808), exactly 22.5 degrees. Offset (1, 0, 0) and target (0, 2, 0): the corrected forward is (1, 1.732, 0), the joint turns 30 degrees about +z, the eye point moves to (0.866, 0.5, 0) and its forward ray passes through the target. Same offset with target (0, 0.5, 0): the target sphere is smaller than the offset, reached is false and the correction is identity.

## Alternatives

Two-bone IK for arms and legs with a hinge. CCD or FABRIK for longer chains that must reach a point rather than face it. A simple look-at matrix on a single head joint with angle clamps, cheaper but stiff. Additive aim poses blended from a 2D grid of authored aim offsets, which keep an animator's style. Full-body solvers when the hips and feet must move too.

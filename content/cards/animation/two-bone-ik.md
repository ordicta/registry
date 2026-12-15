---
id: animation.two-bone-ik
title: Analytic two-bone IK
summary: Make an arm or leg reach a target in one step. The law of cosines gives the elbow or knee angle from the three side lengths, one rotation swings the chain onto the target, and a pole vector sets the bend side.
domain: animation
tags:
  - inverse-kinematics
  - law-of-cosines
  - pole-vector
  - foot-placement
  - skeletal-animation
status: draft
diagram:
  file: two-bone-ik.svg
  alt: "Left, hip a, knee b and heel c form a shaded triangle with the heel on target t; sides are labelled L1, L2 and d. The law of cosines for the knee angle is printed above with its value. A dashed line shows the pose before solving and a pole arrow points from the knee to the side it should bend. Steps listed below: open the knee, swing about the hip, roll to the pole. Right, a graph of reached length against target distance: a dashed line that stops dead at full length and a softened curve that eases into it."
demo:
  id: twobone
  animated: true
references:
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/runtime/ik_two_bone_job.cc
    lines:
      - 113
      - 178
    sha256: 613ead243093f9c277e12981c33505c9eeb06b9bd538949dfc3a32c2cff16d43
    licence: MIT
    note: SoftenTarget. Past a set fraction of the chain length, pull the target in along an ease curve 1 - 3^4 / (alpha + 3)^4 so the chain never snaps straight; report whether the target is reachable.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/runtime/ik_two_bone_job.cc
    lines:
      - 181
      - 222
    sha256: 25e8115f1ccd899a3c0d8b9f251ad2596239d2b4915b0d64705dff3070437694
    licence: MIT
    note: ComputeMidJoint. Law of cosines for the wanted and current middle joint angles (cosine clamped to -1..1), signed by which side the joint bends, and a rotation about mid_axis by the difference.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/runtime/ik_two_bone_job.cc
    lines:
      - 225
      - 298
    sha256: 23d83304c3b7ab603b418b4faacc252225b7f12dbcd3c7639198ba8635656e86
    licence: MIT
    note: ComputeStartJoint. Rotate the start joint so the corrected chain's end points at the target, then turn the chain's plane about the start-to-target line to match the plane of the pole vector, plus an optional twist.
  - kind: code
    repo: guillaumeblanc/ozz-animation
    commit: 744eb9d99f606eda849acb0b1204f7a3dc20bca1
    path: src/animation/runtime/ik_two_bone_job.cc
    lines:
      - 301
      - 331
    sha256: a3a8d22f27b2828c0b2e400ea4e5aa82dde0b04e7363f5ce1c420eb01680418a
    licence: MIT
    note: WeightOutput. Make both corrections' w positive, then blend each from identity by the weight with a normalised lerp, so IK can fade in and out.
  - kind: doc
    title: ozz-animation, Two bone IK sample
    url: https://guillaumeblanc.github.io/ozz-animation/samples/two_bone_ik/
  - kind: doc
    title: Holden, Simple Two Joint IK
    url: https://theorangeduck.com/page/simple-two-joint
  - kind: doc
    title: Juckett, Analytic Two-Bone IK in 2D
    url: https://www.ryanjuckett.com/analytic-two-bone-ik-in-2d/
related:
  - animation.ccd-inverse-kinematics
  - animation.fabrik-inverse-kinematics
  - animation.linear-blend-skinning
  - animation.quaternion-slerp
  - physics.character-controller
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Bone lengths and the rest of the skeleton above the start joint."
  - "The animation clips. IK adjusts the evaluated pose after sampling instead of editing clip data."
---

## Inputs and assumptions

Three joints on one chain, called start, middle and end here (shoulder, elbow, wrist or hip, knee, ankle), with their model-space matrices from the animation pose. A target position for the end joint, a pole vector saying which way the middle joint should point, the middle joint's hinge axis, and optional soften, twist and weight values. Bone lengths come from the pose. The three joints do not have to be next to each other in the hierarchy, only on the same chain, as the ozz sample page notes.

## Reference mechanism

The two bones and the line from the start joint to the target make a triangle whose three sides are known: the upper length, the lower length and the start-to-target distance. The law of cosines, c^2 = a^2 + b^2 - 2ab cos C, gives the angle at the middle joint directly; Juckett's article derives the 2D case this way. Holden's article describes the same idea in two steps: first rotate the hip and knee so the hip-to-heel distance equals the hip-to-target distance, then rotate the hip so the heel swings onto the target, with the target distance clamped a little short of full extension so the leg never looks locked straight.

ozz-animation's `IKTwoBoneJob` works in the start joint's space and outputs two corrective rotations, one for the start joint and one for the middle joint. `SoftenTarget` first measures the target distance. With soften s (default 1, meaning off), softening starts at da = s times the chain length; past that, with alpha = (distance - da) / (chain length - da), it moves the target in to da + ds (1 - 3^4 / (alpha + 3)^4), where ds is the remaining length. The comment in the code says the curve approximates an exponential, has slope 1 where it starts and never exceeds the full length. It also reports whether the target was reachable: closer than the softened maximum and further than the difference of the two bone lengths. `ComputeMidJoint` uses the law of cosines twice, once for the wanted angle and once for the current pose's angle, clamps each cosine to -1..1, signs the current angle by whether the joint is bent the wrong way relative to `mid_axis`, and rotates about `mid_axis` by the difference. `ComputeStartJoint` takes the end position after that correction, builds the rotation that turns the start-to-end vector onto the start-to-target vector, and then rotates about the start-to-target line so the chain's plane lines up with the plane holding the target line and the pole vector, adding the twist angle if one is set. `WeightOutput` makes both quaternions' w positive and, if the weight is below 1, blends each from identity with a normalised lerp.

## Data contract

In: start, middle and end joint model-space matrices; target and pole vector in model space; mid_axis (unit length, in the middle joint's space); soften in 0..1; twist angle; weight in 0..1. Out: two quaternions, multiplied onto the start and middle joints' local rotations, and an optional reached flag. Only rotations change; bone lengths stay fixed.

## Implementation sequence

1. Sample and blend the animation; compute model-space matrices.
2. Convert target and pole into model space; set up the job with the three joint matrices.
3. Soften the target distance if it is near full reach.
4. Middle joint: law of cosines for wanted and current angles; rotate about the hinge axis by the difference.
5. Start joint: rotate the corrected end onto the target, then roll the chain's plane to the pole vector's plane, then apply twist.
6. Blend both corrections by the weight; multiply them onto the joints' local rotations.
7. Recompute model-space matrices for the chain and its children before skinning.

## Pitfalls and failure modes

When the pole vector lines up with the start-to-target line the plane is undefined and the knee can flip; the ozz header says avoiding that is the caller's job. Without softening, a target moving through full reach makes the knee snap straight and back at high speed, which softening is there to stop. Targets closer than the difference of the bone lengths cannot be reached; the chain folds as far as it can and reached is false. With a soften value below 1 the reached flag is false for any target past the softening start, even when the chain gets visibly close (see test vectors). The hinge axis must be right in the middle joint's space or the joint bends sideways. This solves two bones only; spines, tails and fingers need CCD or FABRIK. It does not respect joint limits beyond the bend side.

## Performance notes

The solve is closed form: a few matrix inverses and transforms, two acos calls, square roots and quaternion builds, with no iterations. ozz writes it with SIMD types and reciprocal square root estimates. No timings were taken for this card.

## Test vectors

From a 2D JavaScript port of the same steps (law of cosines and ozz's soften formula), run on 14 Dec 2026, start joint at the origin. Bones 1 and 1, target (1.5, 0), soften 1: middle joint interior angle 97.18 degrees (bend 82.82 from straight), middle joint at (0.75, 0.6614), end exactly on target, reached true. Bones 1 and 1, target (0, 1): interior angle 60 degrees. Soften 0.9 with bones 1 and 1: softening starts at 1.8; a target at distance 1.9 gives alpha 0.5 and a reached distance of 1.892 (reached false); a target at 2.5 gives 1.9909. Soften 1 with target at 2.5: the chain goes fully straight at length 2, reached false. Bones 1 and 0.6 with a target 0.2 away: the cosine clamps to 1, the chain folds completely with the end at 0.4, reached false.

## Alternatives

CCD (cyclic coordinate descent, see the CCD IK card) and FABRIK (see the FABRIK card) handle any number of bones by iterating. Jacobian-based solvers for many joints with several targets and constraints. Full-body IK systems that solve legs, spine and arms together. Holden's two-step version above, which uses only dot products, acos and cross products in world space.

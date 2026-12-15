---
id: animation.swing-twist-decomposition
title: Swing-twist decomposition for joint limits
summary: Split a joint's rotation into a twist, the roll about the bone's own axis, and a swing, the tilt of that axis, so each part can be limited, blended or driven separately, as ragdoll joints and procedural animation need.
domain: animation
tags:
  - quaternion
  - joint-limits
  - ragdoll
  - procedural-animation
  - constraints
status: draft
diagram:
  file: swing-twist-decomposition.svg
  alt: "Left, a bone drawn as a long arrow along the x axis from a shoulder joint, shown twice. In the first view the full rotation tips the bone up and to the side and also rolls it, marked by a small fin on the bone. Below, the same rotation split into two parts: twist, a roll of the fin around the bone's own axis by 60 degrees, and swing, which tips the bone's axis by 40 degrees without any roll. A dashed cone around the rest axis marks a swing limit, and a note shows the 60 degree twist clamped to a 30 degree limit. Right, the steps of Jolt's GetSwingTwist and ClampSwingTwist."
demo:
  id: swingtwist
  animated: true
references:
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Math/Quat.h
    lines:
      - 218
      - 230
    sha256: f7eb5ebf462bb7f8d7aa57fbebcd6143db890fc6ed488d167016facdf4b6e6b8
    licence: MIT
    note: Contract - q = q_swing x q_twist, where the twist only rotates about the x axis and the swing only about y and z; cites van den Bergen's GDC 2016 talk on rotational joint limits.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Math/Quat.inl
    lines:
      - 362
      - 370
    sha256: 4f3623c8110e152d7103176775ddb63c729660218dd712b5a78cb7eacfaa845e
    licence: MIT
    note: GetTwist for any axis - keep the vector part projected onto the axis with the original w, then normalise; identity if the result has zero length.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Math/Quat.inl
    lines:
      - 372
      - 387
    sha256: f99e5e9b0adc8e368c8e8085d44c710f972c985e3908cc4e5b2767f3b9c872d3
    licence: MIT
    note: GetSwingTwist for the x axis - s = sqrt(w^2 + x^2), twist = (x/s, 0, 0, w/s), swing = (0, (wy - xz)/s, (wz + xy)/s, s); when x and w are both zero the twist is identity and the swing is the whole rotation.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Physics/Constraints/ConstraintPart/SwingTwistConstraintPart.h
    lines:
      - 175
      - 220
    sha256: cc5b5a83c50172d71ed8e61e210f8b35d1dc9fa36f87ccc73d0c918ef668bb8a
    licence: MIT
    note: ClampSwingTwist, twist part - flip both quaternions to w > 0, then compare the twist's x (the sine of half the angle) against the sines of the half limits and snap to the nearer limit, recording which side clamped.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Physics/Constraints/ConstraintPart/SwingTwistConstraintPart.h
    lines:
      - 286
      - 297
    sha256: 60499e085bd5ecddbb83b93cb934abfa8fdbcde91ca454b2195d5673664ef848
    licence: MIT
    note: Cone swing limit - treat the swing's (y, z) as a point, and if it is outside the ellipse with radii sin(half max angle) per axis, move it to the closest point on the ellipse and rebuild w.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Physics/Constraints/ConstraintPart/SwingTwistConstraintPart.h
    lines:
      - 337
      - 345
    sha256: c9e283f157616b47cfa8e3b72ca7066b73fa27f39c7d0b363f5722f994efad29
    licence: MIT
    note: Use in the solver - each step decomposes the joint's current relative rotation, clamps a copy, and builds limit constraints from the difference between the clamped and actual parts.
  - kind: doc
    title: Allen Chou, Game Math - Swing-Twist Interpolation (...Sterp?) (2018)
    url: https://allenchou.net/2018/05/game-math-swing-twist-interpolation-sterp/
  - kind: doc
    title: Jolt Physics documentation, SwingTwistConstraint class reference
    url: https://jrouwe.github.io/JoltPhysics/class_swing_twist_constraint.html
related:
  - animation.quaternion-slerp
  - animation.aim-ik-look-at
  - animation.two-bone-ik
  - animation.fabrik-inverse-kinematics
  - physics.xpbd-distance-constraints
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A shoulder, hip, neck or ragdoll joint is usually described by two separate freedoms: how far the bone can tilt away from its rest direction (swing) and how far it can roll around its own length (twist). A forearm can swing a long way but twist only so far; a neck can twist further than it can tilt back. Storing the joint as one quaternion makes those limits hard to state, because a single quaternion mixes both. Swing-twist decomposition splits the rotation into two quaternions, one for each freedom. Inputs: the joint's rotation as a unit quaternion q, expressed in the joint's own frame, and a chosen twist axis (the bone direction). Jolt puts the twist axis on x, so the joint frame must be set up with the bone along x.

## Reference mechanism

The decomposition writes q = swing x twist: first roll about the bone, then tilt the bone. The twist is the part of q that turns about the twist axis. Jolt's general GetTwist takes the quaternion's vector part, keeps only its component along the axis, pairs it with the original w and normalises; if that has zero length, the twist is the identity. With the axis fixed to x, GetSwingTwist reduces to a few multiplies: s = sqrt(w^2 + x^2), twist = (x/s, 0, 0, w/s), and swing = q x conjugate(twist), which simplifies to (0, (wy - xz)/s, (wz + xy)/s, s). The swing has no x part, so it never rolls the bone; the twist has no y or z part, so it never tilts it. When both x and w are zero the rotation is 180 degrees about some axis at right angles to the bone; the split is not unique there, and Jolt returns an identity twist with the whole rotation as swing.

Jolt's swing-twist constraint uses the split to apply limits. ClampSwingTwist first makes w positive on both parts, so each describes the shorter way round. For the twist it compares the twist's x, which is the sine of half the twist angle, with the sines of half the minimum and maximum angles; if it is outside, it snaps to the nearer limit and records which side clamped. For the swing there are several cases: one or both swing axes locked, a cone limit (the swing's y and z, as a point, must stay inside an ellipse whose radii are the sines of half the two maximum angles; outside, the point moves to the closest point on the ellipse and w is rebuilt) or a pyramid limit (separate half angles about y and z, clamped and recombined without adding twist). Each solver step decomposes the bodies' current relative rotation, clamps a copy, and turns the gap between the clamped and actual rotations into limit constraints about the right axes.

Allen Chou's article derives the same split for any twist axis (project the vector part onto the axis, keep w, normalise, then swing = q x inverse(twist)) and uses it for animation: slerping the swing and the twist separately from the identity makes the tip of a long bone travel along the shortest arc, which plain slerp of the whole rotation does not.

## Data contract

In: unit quaternion q = (x, y, z, w) in the joint frame, twist axis x (or a unit axis a for the general form). Out: swing and twist, unit quaternions with swing x twist = q, twist = (tx, 0, 0, tw), swing = (0, sy, sz, sw). Limits stored as sines and cosines of half angles (twist min and max, swing y and z min and max) so clamping needs no trigonometry per step. Optional out: flags saying which limit clamped.

## Implementation sequence

1. Express the joint rotation in a frame whose x axis runs along the bone.
2. Compute s = sqrt(w^2 + x^2). If s is zero, return twist = identity and swing = q.
3. Twist = (x/s, 0, 0, w/s); swing = (0, (wy - xz)/s, (wz + xy)/s, s).
4. Flip either quaternion if its w is negative.
5. Clamp the twist's x between sin(min/2) and sin(max/2), rebuilding w from the clamped angle.
6. Clamp the swing: inside an ellipse of (sy, sz) for a cone, or by half angles for a pyramid.
7. For animation, recombine clamped swing x twist; for physics, build limit constraints from the difference.

## Pitfalls and failure modes

Order matters: Jolt uses q = swing x twist (twist applied first, in the bone's frame); the other order gives a different split. q and -q are the same rotation but give twists of opposite sign, so make w positive before comparing angles, as Jolt does. Near the 180-degree singularity the twist flips suddenly as the rotation passes through it; joints that can reach it need limits that keep them away or special handling. The twist axis must be the bone axis in the joint's frame, not in world space. A cone limit with very different radii is an ellipse, and clamping to the closest point on it is not the same as scaling the point. Interpolating swing and twist separately is not the same path as slerp; pick one on purpose.

## Performance notes

The decomposition is one square root, a division and a handful of multiplies. The cone clamp needs a closest point on an ellipse, which Jolt solves iteratively, only when the swing is outside. No timings were taken for this card.

## Test vectors

JavaScript port of the cited GetSwingTwist, run on 15 Dec 2026. q = rotation of 40 degrees about y times rotation of 60 degrees about x = (0.4698, 0.2962, -0.1710, 0.8138): twist = (0.5, 0, 0, 0.8660), which is 60 degrees about x, swing = (0, 0.3420, 0, 0.9397), which is 40 degrees about y, and swing x twist gives q back. q = 90 degrees about z = (0, 0, 0.7071, 0.7071): twist = identity, swing = q. q = 180 degrees about y = (0, 1, 0, 0): x and w are zero, so twist = identity and swing = q. Clamping the 60-degree twist to a limit of plus or minus 30 degrees: its x is 0.5, above sin(15 degrees) = 0.2588, so it snaps to the maximum.

## Alternatives

Euler angles per joint, which are easy to limit but suffer from gimbal lock and order dependence. Swing as a vector (axis times angle) in the plane at right angles to the bone, used by some ragdoll tools. Full 3-axis limits in a six-degrees-of-freedom constraint, which Jolt also offers. Limiting in a cone around the rest direction only, ignoring twist, for simple look-at chains.

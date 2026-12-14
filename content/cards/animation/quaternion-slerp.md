---
id: animation.quaternion-slerp
title: Quaternion slerp (spherical linear interpolation)
summary: Blend between two rotations at a constant turning speed by moving along the arc between them on the sphere of unit quaternions, taking the shorter way round, and fall back to a normalised straight blend when the two are almost equal.
domain: animation
tags:
  - quaternions
  - interpolation
  - rotation
  - keyframes
  - slerp
status: draft
diagram:
  file: quaternion-slerp.svg
  alt: "Left, a quarter of a circle standing for the unit quaternion sphere, with q0 and q1 on it at an angle theta apart. Five blue dots along the arc are evenly spaced: slerp. Five orange dots on the straight chord between q0 and q1, pushed out to the circle, bunch towards the middle: lerp then normalise. A dashed q1 on the opposite side shows that minus q1 is the same rotation, and an arrow notes the code flips it when the dot product is negative. A side panel gives the weights sin((1 minus t) theta) over sin theta and sin(t theta) over sin theta and the 0.9995 cut-over to the straight blend."
demo:
  id: slerp
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: src/math/Quaternion.js
    lines:
      - 709
      - 758
    sha256: a61f188ee38303767ad3f57284b9519f728ec3492a9391939dbf3565dc22c924
    licence: MIT
    note: Quaternion.slerp. Negate the target if the dot product is negative (shorter way round); if the dot is below 0.9995 use the sine weights, otherwise blend in a straight line and normalise.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: src/math/Quaternion.js
    lines:
      - 60
      - 127
    sha256: 53edd74c81fb66556a6ff559fbcc3842e6438d187b054db9d0795a073c9f2ef5
    licence: MIT
    note: slerpFlat. The same steps on plain number arrays with offsets, so animation tracks can blend keyframes stored in one flat buffer without creating objects.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: src/math/Quaternion.js
    lines:
      - 512
      - 536
    sha256: cf1739be62bec569cc2053e435167f1547acd18982f56ee8db6cab0609ba5b87
    licence: MIT
    note: angleTo and rotateTowards. The rotation angle between two quaternions is twice the arc-cosine of the absolute dot product; rotateTowards turns by at most a given angle per call by slerping a fraction step / angle, so it never overshoots.
  - kind: doc
    title: Shoemake, Animating Rotation with Quaternion Curves (SIGGRAPH 1985; copy hosted on a CMU course page)
    url: https://www.cs.cmu.edu/~kiranb/animation/p245-shoemake.pdf
  - kind: doc
    title: Eberly, A Fast and Accurate Estimate for SLERP (Geometric Tools)
    url: https://www.geometrictools.com/Documentation/FastAndAccurateSlerp.pdf
related:
  - animation.dual-quaternion-skinning
  - animation.linear-blend-skinning
  - animation.catmull-rom-splines
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

Two unit quaternions (x, y, z, w) for the start and end orientations, and a blend factor t, normally from 0 to 1. A unit quaternion stores a rotation by angle a about a unit axis as (axis times sin(a/2), cos(a/2)). Quaternions here are always kept at length 1.

## Reference mechanism

Shoemake's 1985 SIGGRAPH paper argues that the rotations of tumbling bodies and cameras in animation are best described with quaternions, and that unit quaternions are the ones suited to animation. It points out that any scalar multiple of a quaternion gives the same rotation, so a quaternion and its negative are the same orientation, and that the rotations live on the surface of a four-dimensional sphere. Blending the four numbers in a straight line cuts across the inside of that sphere instead of following the arc. The paper's spherical linear interpolation, Slerp(q1, q2; u), weights q1 by sin((1 - u) theta) / sin theta and q2 by sin(u theta) / sin theta, where theta is the angle between them on the sphere, and so moves along the arc at a constant rate. The same paper builds a spline curve on the sphere through a sequence of keys by repeated slerps.

three.js's `Quaternion.slerp` takes the dot product of the two quaternions, which is cos theta. If it is negative it negates the target, because the negative is the same rotation and is on the nearer side of the sphere; without this the blend would turn the long way round. If the dot is below 0.9995 it computes theta with acos, then the two sine weights, and adds the weighted quaternions. If the dot is 0.9995 or more, sin theta is close to zero and dividing by it loses precision, so it blends the numbers in a straight line and normalises the result, which for such small angles is almost the same. `slerpFlat` repeats the logic on flat arrays, and three.js's linear interpolation of quaternion keyframe tracks calls it. `angleTo` returns 2 acos(|dot|), the actual rotation angle between the two, and `rotateTowards` uses it to slerp by step / angle, capped at 1, so a character turns at a fixed speed and stops exactly on target.

Eberly's note says slerp of quaternions is a common operation in keyframe animation and replaces the trigonometric calls with a polynomial estimate in two variables, with error bounds and an SSE version, for when the sines and arc-cosine are too slow.

## Data contract

In: start quaternion, end quaternion, t. Out: a unit quaternion. Facts worth keeping: dot = cos(theta) where theta is half the rotation angle between them; the rotation angle between the two orientations is 2 acos(|dot|); the cut-over threshold in three.js is a dot of 0.9995, a rotation difference of about 3.6 degrees.

## Implementation sequence

1. dot = q0 . q1.
2. If dot < 0, negate q1 and dot.
3. If dot < 0.9995: theta = acos(dot); w0 = sin((1 - t) theta) / sin theta; w1 = sin(t theta) / sin theta.
4. Else: w0 = 1 - t, w1 = t, and normalise after step 5.
5. Result = w0 q0 + w1 q1.
6. For fixed turn speed: angle = 2 acos(|dot|); t = min(1, maxStep / angle); slerp.

## Pitfalls and failure modes

Skipping the sign flip makes some blends spin almost a full turn the long way. Blending the four numbers and normalising (often called nlerp) follows the same path but at an uneven speed: for a 170 degree turn it is 35.8 degrees in at t = 0.25 where slerp is 42.5 degrees (see test vectors), which shows up as easing nobody asked for. Slerp blends exactly two rotations; chaining slerps across several keyframes gives the right poses at the keys but kinks in angular velocity between them, which is why Shoemake builds spline curves from it. Feeding in quaternions that have drifted from length 1 gives results that are not rotations; normalise inputs that come from repeated multiplication. t outside 0 to 1 extrapolates. Blending more than two rotations at once (for example in a blend tree) is not a slerp; the usual approach is a weighted sum with sign alignment, then normalising.

## Performance notes

One slerp is a dot product, one acos, three sines and a division per call, plus a branch; the near-equal branch replaces those with a square root. Where that is too slow, Eberly's note gives a polynomial estimate, and some animation code uses a normalised straight blend instead; ozz-animation's two-bone IK, for example, weights its corrections that way (see the two-bone IK card). No timings were taken for this card.

## Test vectors

From a JavaScript port of the cited slerp, run on 14 Dec 2026. Identity to 90 degrees about Y, (0, 0.7071, 0, 0.7071), at t = 0.5 gives (0, 0.3827, 0, 0.9239), a 45 degree rotation; passing the negated target gives the same answer. Identity to 170 degrees about Y: slerp gives 42.50, 85.00 and 127.50 degrees at t = 0.25, 0.5 and 0.75; normalised straight blending gives 35.77, 85.00 and 134.23. Identity to 270 degrees about Y, (0, 0.7071, 0, -0.7071): the dot is negative, so the target flips and t = 0.5 gives (0, -0.3827, 0, 0.9239), 45 degrees the other way (the short way round is 90 degrees). Identity to 2 degrees about Y takes the straight-blend branch and gives (0, 0.0087, 0, 1.0000) at t = 0.5.

## Alternatives

Normalised linear blending (nlerp), cheaper and fine when steps are small or speed does not matter. Blending axis-times-angle vectors, which is simple for small rotations. Euler angle blending, which is easy to edit but has gimbal lock and odd paths. Spherical spline curves through many keys (Shoemake's construction) when angular speed must be smooth across keys. Dual quaternions when translation must blend with rotation (see the dual quaternion skinning card).

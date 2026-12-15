---
id: animation.critically-damped-spring
title: Critically damped spring smoothing
summary: Move a value toward a moving target as fast as possible without overshooting, using an exact spring update controlled by a single half-life setting.
domain: animation
tags:
  - spring-damper
  - critical-damping
  - smoothing
  - half-life
  - procedural-animation
status: draft
diagram:
  file: critically-damped-spring.svg
  alt: A graph of position over time after the target jumps from 0 to 1. The under-damped spring overshoots above 1 and wobbles. The over-damped spring creeps up slowly. The critically damped spring rises quickly and settles on 1 without going past it. Below, the half-life is converted to damping and the exact exponential step is written out.
demo:
  id: spring
  animated: true
references:
  - kind: code
    repo: orangeduck/Spring-It-On
    commit: 4d97b497a78e40c7b47d49e8a9da27e4aa5616d6
    path: common.h
    lines:
      - 366
      - 385
    sha256: e4271e03c282f9a1bd569e157f7da75bad5a7d9f67865c687a462386d6d4fcf8
    licence: MIT
    note: Exact critically damped spring step. Damping comes from the half-life, y = damping / 2, j0 = x - c, j1 = v + j0 * y, then x = e^(-y dt) (j0 + j1 dt) + c and v = e^(-y dt) (v - j1 y dt), where c is the goal adjusted for a goal velocity.
  - kind: code
    repo: orangeduck/Spring-It-On
    commit: 4d97b497a78e40c7b47d49e8a9da27e4aa5616d6
    path: common.h
    lines:
      - 213
      - 216
    sha256: 0ee3c4cd731a132799b0d6dde1f7ada92f7d14be3920206618fc99d9c9db25de
    licence: MIT
    note: Half-life to damping conversion, damping = 4 ln 2 / half-life.
  - kind: code
    repo: orangeduck/Spring-It-On
    commit: 4d97b497a78e40c7b47d49e8a9da27e4aa5616d6
    path: common.h
    lines:
      - 85
      - 88
    sha256: e1a89565ef2d6e77fa93a00e2899dfd52d800d440d4d51a83adc6194b6839a96
    licence: MIT
    note: Cheap approximation of e^(-x) as 1 / (1 + x + 0.48 x^2 + 0.235 x^3), used in place of expf.
  - kind: doc
    title: Daniel Holden, Spring-It-On, The Game Developer's Spring-Roll-Call
    url: https://theorangeduck.com/page/spring-roll-call
related:
  - tooling.fixed-timestep
  - animation.ccd-inverse-kinematics
  - networking.snapshot-interpolation
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The target value's own source (input, AI or gameplay). The spring only smooths what is displayed or followed."
  - "Physics and collision, which should not be fed spring-smoothed positions unless that is the intent."
---

## Inputs and assumptions

A value (a camera position, a look angle, a character's facing, a UI element) that should follow a target which may jump or keep moving. You keep two numbers per value: its current position and its current velocity. Frame times vary.

## Reference mechanism

Holden's article walks from a simple damper (move a fixed fraction of the way each frame, which behaves differently at different frame rates) to an exact spring-damper solved in closed form, so the result is the same however the time is cut into frames. He controls it with a half-life, the time it takes to cover half the remaining distance, because that is easier to tune than stiffness and damping. In the cited code the half-life becomes a damping value of 4 ln 2 divided by the half-life. With critical damping the stiffness is fixed at damping squared over four, which is exactly the boundary between wobbling (under-damped) and creeping (over-damped). The step then computes two terms, j0 (how far from the goal) and j1 (velocity plus j0 times half the damping), and advances them with one exponential: x = e^(-y dt) (j0 + j1 dt) + goal, v = e^(-y dt) (v - j1 y dt). The code replaces e^(-x) with a cheap rational approximation.

## Data contract

In: x, v, goal, optional goal velocity, half-life, dt. Out: new x and v. State is two floats per channel (or two vectors). Works on each axis independently; for rotations, run it on an angle difference or in a tangent space.

## Implementation sequence

1. Store position and velocity for each smoothed value.
2. Convert the half-life to damping once (4 ln 2 / half-life) and set y = damping / 2.
3. Each frame compute j0 = x - goal and j1 = v + j0 * y.
4. Compute e = exp(-y * dt) (or the approximation) and update x and v.
5. For angles, wrap the difference into -180..180 degrees before step 3.

## Pitfalls and failure modes

Lerping by a fixed fraction per frame changes the feel with frame rate; the exact form does not. A half-life of zero divides by zero, so add a small epsilon as the reference does. Forgetting to keep velocity between frames turns it back into a plain damper with a visible kink when the target moves. Smoothing angles without wrapping spins the long way round. The approximation of e^(-x) drifts for very large x (huge dt or tiny half-life); clamp dt.

## Performance notes

A handful of multiplies and one exponential (or one division with the approximation) per channel per frame, with no iteration. No measured numbers were taken for this card.

## Test vectors

x = 0, v = 0, goal = 1, half-life 0.1 s: after exactly 0.1 s, x is below 1 and above 0, and x never exceeds 1 at any later time. Stepping 0.1 s once or as ten steps of 0.01 s gives the same x (within the approximation error). Starting at the goal with v = 0 stays put.

## Alternatives

Plain exponential damper (no velocity, kinks on moving targets). Under-damped spring for bouncy, playful motion. Inertialization (also in Holden's article) for blending between animations. A second-order low-pass filter in signal-processing form.

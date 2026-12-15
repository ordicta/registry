---
id: animation.inertialization
title: Inertialization blending
summary: Switch from one animation to another without blending two poses. At the switch, store the gap between the old output and the new animation as an offset with a velocity, then decay that offset to zero with a spring while adding it on.
domain: animation
tags:
  - animation-blending
  - transitions
  - inertialization
  - springs
  - skeletal-animation
status: draft
diagram:
  file: inertialization.svg
  alt: "Left, a graph of a joint value over time. The old animation (faint dashed grey) runs until a switch at the dashed vertical line; the new animation (purple) starts elsewhere. The output (blue) leaves the switch with the old animation's position and slope and curves onto the new animation. Below it, the offset starts at the gap between the two and decays smoothly to zero. Right, a panel with the two steps: at the switch store offset = old output minus new pose, for position and velocity; every frame decay the offset with a critically damped spring and add it to the new pose."
demo:
  id: inertia
  animated: true
references:
  - kind: code
    repo: orangeduck/Spring-It-On
    commit: 4d97b497a78e40c7b47d49e8a9da27e4aa5616d6
    path: inertialization.c
    lines:
      - 5
      - 12
    sha256: 8bd9c11e49737952e73bb5d0f7911206ba512fc8751f12a462a852ad80e30194
    licence: MIT
    note: inertialize_transition. The new offset is the old animation plus the old offset (what is on screen) minus the new animation, for position and for velocity, so a switch during a switch carries on smoothly.
  - kind: code
    repo: orangeduck/Spring-It-On
    commit: 4d97b497a78e40c7b47d49e8a9da27e4aa5616d6
    path: inertialization.c
    lines:
      - 14
      - 24
    sha256: 2747be6cf32a25f3b39cb191584568f672fe958e784a2debb47a78b8b017b043
    licence: MIT
    note: inertialize_update. Each frame, decay the offset with the exact critically damped spring for the half-life and time step, then output the new animation plus the offset, position and velocity.
  - kind: code
    repo: orangeduck/Spring-It-On
    commit: 4d97b497a78e40c7b47d49e8a9da27e4aa5616d6
    path: common.h
    lines:
      - 403
      - 415
    sha256: 65843a9d5ab1b8901a54f1a690e18825decbe3ad12d7cb7f34ad25cb9e9ac388
    licence: MIT
    note: decay_spring_damper_exact. A critically damped spring towards zero in closed form, with y = half the damping from the half-life, j1 = v + x y and one negative exponential, so the result does not depend on frame rate.
  - kind: code
    repo: orangeduck/Spring-It-On
    commit: 4d97b497a78e40c7b47d49e8a9da27e4aa5616d6
    path: common.h
    lines:
      - 85
      - 88
    sha256: e1a89565ef2d6e77fa93a00e2899dfd52d800d440d4d51a83adc6194b6839a96
    licence: MIT
    note: fast_negexp. A cheap rational approximation of exp(-x), 1 / (1 + x + 0.48 x^2 + 0.235 x^3), used by the decay.
  - kind: code
    repo: orangeduck/Spring-It-On
    commit: 4d97b497a78e40c7b47d49e8a9da27e4aa5616d6
    path: inertialization.c
    lines:
      - 101
      - 122
    sha256: 415f9f312581dbbcfa7fc3439490378735e19ef1aa77c5648f30d6a2597e45e8
    licence: MIT
    note: The demo's switch. The source position is the previous frame's animation sample and its velocity a finite difference over the last two frames; the destination is sampled at the current time; then the offset is recorded.
  - kind: doc
    title: Holden, Spring-It-On (The Spring-Roll-Call), section on inertialization
    url: https://theorangeduck.com/page/spring-roll-call
  - kind: doc
    title: Bollo, Inertialization - High-Performance Animation Transitions in Gears of War (GDC 2018)
    url: https://www.gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions
  - kind: doc
    title: Holden, Dead Blending
    url: https://theorangeduck.com/page/dead-blending
related:
  - animation.critically-damped-spring
  - animation.motion-matching
  - animation.quaternion-slerp
  - animation.linear-blend-skinning
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The animation clips and the state machine that chooses them. Inertialization only fades the offset at a switch."
  - "Root motion and gameplay positions, which keep coming from the destination animation."
---

## Inputs and assumptions

Two streams of animation for each animated value (a joint's position, a rotation in some offset form, a camera height): the one playing now and the one to switch to. At the moment of the switch, the value and velocity of what is on screen, and the value and velocity of the new animation at that time. A half-life in seconds (the speed at which the offset fades) and the frame's time step. After the switch, only the new animation is sampled. Rotations need an offset that can be scaled and decayed, such as a scaled angle-axis vector; the reference code works on single floats.

## Reference mechanism

A cross-fade samples both animations for the length of the blend and mixes them. Inertialization, as Holden's article describes it, records instead the difference between the currently playing animation and the one being switched to, switches straight away, adds the recorded difference back, and fades the difference out over time. Holden notes that the original presentation (Bollo's GDC 2018 talk on Gears of War) fades the offset with a polynomial over a set time, and that a spring can be used instead.

In Spring-It-On, `inertialize_transition` sets the offset position to the source value plus the current offset minus the destination value, and the same for velocity. Adding the current offset means a switch that happens while an earlier offset is still fading starts from what is actually on screen. `inertialize_update` decays the offset each frame with `decay_spring_damper_exact` and outputs the new animation plus the offset, for both position and velocity. The decay is the closed-form critically damped spring towards zero: y is half the damping derived from the half-life (damping = 4 ln 2 / half-life), j1 = v + x y, and the new values are e^(-y dt) (x + j1 dt) for position and e^(-y dt) (v - j1 y dt) for velocity, with the exponential taken from `fast_negexp`. In the demo program the switch takes the source value from the previous frame's sample and its velocity from a difference of the last two samples.

Holden points out that the spring has no fixed blend time and can overshoot, but fades to something negligible quickly, needs no stored transition time, and is cheap when every joint uses the same half-life and time step. He uses this method for switching in his motion matching work.

## Data contract

State per animated value: offset position and offset velocity (both zero when no switch is fading). In at a switch: source value and velocity as displayed, destination value and velocity. In each frame: new animation value and velocity, half-life, dt. Out: displayed value and velocity. Memory is two numbers per channel; nothing about the old animation is kept.

## Implementation sequence

1. Sample the current animation every frame and keep its velocity (analytic, or from the last two samples).
2. When a switch is requested, sample the new animation at the switch time.
3. Offset = (displayed value) minus (new value); same for velocity.
4. From then on sample only the new animation.
5. Each frame, decay the offset with the exact critically damped spring for this dt.
6. Output = new animation + offset; feed the output into skinning.
7. Treat rotations in a vector form that can be scaled (for example the log of the offset quaternion), and pick the short way round before taking the offset.

## Pitfalls and failure modes

A bad velocity at the switch (for example from a single noisy frame or a teleport) makes the output shoot off in the wrong direction; the offset carries that velocity in. The spring can overshoot the new animation, which shows as a small bounce; Holden mentions this. Very short half-lives look like a pop, very long ones make the character slide. Rotation offsets taken the long way round spin the joint almost a full turn. The polynomial version from the original talk has a fixed blend time; the spring version does not.

## Performance notes

After the switch, one animation is sampled instead of two, which is the point of the technique according to Holden's article. The decay is a few multiplies and one approximate exponential per channel, and the exponential can be shared when all joints use the same half-life and dt. No timings were taken for this card.

## Test vectors

From a JavaScript port of `decay_spring_damper_exact` with `fast_negexp`, run on 14 Dec 2026. Offset position 1, velocity 0, half-life 0.1 s, dt 1/60 s: after 6 frames (0.1 s) the offset is 0.5976 with velocity -4.812; after 12 frames 0.2366; after 30 frames 0.0078; after 60 frames it rounds to 0.0000. Offset position 0, velocity 5: the offset rises to a peak of 0.1324 at frame 4 and returns to zero. A switch with source (2, velocity 1), destination (-1, velocity 3) and no previous offset gives offset (3, velocity -2). Frame-rate independence with the exact exponential: one step of 1/30 s and two steps of 1/60 s from offset 1 both give 0.921064. fast_negexp(1) is 0.36832 against exp(-1) = 0.36788.

## Alternatives

Cross-fading, which samples both animations for the blend time. The polynomial inertialization from Bollo's talk, which fades the offset over a fixed time. Dead blending (Holden's later article): extrapolate the old animation forward from its last position and velocity and cross-fade from that extrapolation to the new animation. Plain critically damped springs on the final pose (see the critically damped spring card), which smooth everything, not only switches.

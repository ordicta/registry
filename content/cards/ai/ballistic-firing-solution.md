---
id: ai.ballistic-firing-solution
title: Ballistic firing solutions for turrets and throwers
summary: Work out the launch velocity that lands a fixed-speed projectile on a target under gravity, with a quadratic for a still target, a quartic in flight time for a moving one, or by fixing the peak height and solving for gravity.
domain: ai
tags:
  - aiming
  - projectiles
  - ballistics
  - turrets
  - kinematics
status: draft
diagram:
  file: ballistic-firing-solution.svg
  alt: "Left, a launcher on the left and a target to the right and slightly higher, with two dashed parabolas joining them: a flat low arc and a tall high arc, labelled low angle and high angle. A dotted outer curve marks the edge of reach, beyond which no arc arrives. Below, the formula for the tangent of the angle with the square root term that decides whether the target can be reached. Right, the steps for a fixed target, a moving target and the fixed-peak variant."
demo:
  id: ballistic
  animated: true
references:
  - kind: code
    repo: forrestthewoods/lib_fts
    commit: 350529579db315c3d0c579f70d871ef13400d418
    path: code/fts_ballistic_trajectory.cs
    lines:
      - 285
      - 337
    sha256: eaa96fcaef4fd67992e5779e8b55ba62fb611aeafbd2e6061c19b6de3495d226
    licence: Public domain (dual-licensed, see the file header)
    note: Still target - split the offset into ground distance x and height y, form the square-root term speed^4 - g(g x^2 + 2 y speed^2), return no solution when it is negative, otherwise take atan2(speed^2 -/+ root, g x) as the low and high angles and build both velocities.
  - kind: code
    repo: forrestthewoods/lib_fts
    commit: 350529579db315c3d0c579f70d871ef13400d418
    path: code/fts_ballistic_trajectory.cs
    lines:
      - 354
      - 437
    sha256: 6a8953d4bcb801b0a9d9e9934d76837de4f50c6d21c382d75fb5db808e22ba2c
    licence: Public domain (dual-licensed, see the file header)
    note: Target moving at a constant velocity - the speed constraint and the three position equations reduce to a quartic in flight time; positive real roots are sorted so the earliest hit comes first, and each root gives a velocity by dividing the offset at that time by the time.
  - kind: code
    repo: forrestthewoods/lib_fts
    commit: 350529579db315c3d0c579f70d871ef13400d418
    path: code/fts_ballistic_trajectory.cs
    lines:
      - 454
      - 485
    sha256: 35ca98c1adea6a181cfce2b1586effed6c062ade2f193f1741939b60bbef8c1b
    licence: Public domain (dual-licensed, see the file header)
    note: Fixed sideways speed - flight time is ground distance over that speed, and requiring the arc to reach a chosen peak height at half time and the target at full time gives gravity = -4(a - 2b + c)/T^2 and vertical speed = -(3a - 4b + c)/T.
  - kind: doc
    title: Forrest Smith, Solving Ballistic Trajectories
    url: https://www.forrestthewoods.com/blog/solving_ballistic_trajectories/
related:
  - ai.steering-behaviours
  - gameplay.bullet-pattern-emitter
  - physics.time-of-impact
  - physics.semi-implicit-euler
  - gameplay.tower-defense-waves-and-placement
  - animation.aim-ik-look-at
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A launch point, a target point, a launch speed and a gravity strength (positive meaning downward), with no air drag. A turret, an archer or a grenade-throwing enemy needs the direction to fire in. The cited library, lib_fts by Forrest Smith, gives three solvers: a still target, a target moving in a straight line at constant speed, and an arc with a fixed sideways speed that is shaped by choosing its peak height.

## Reference mechanism

For a still target the solver works in the vertical plane that contains both points. The ground distance x is the length of the horizontal part of the offset and the height difference y is its vertical part. Writing the flight as x = v t cos(angle) and y = v t sin(angle) - g t^2 / 2 and removing t gives a quadratic in the tangent of the angle. Its discriminant is v^4 - g (g x^2 + 2 y v^2). When that is negative the target is out of reach and the function returns zero solutions. Otherwise, with r its square root, the low angle is atan2(v^2 - r, g x) and the high angle atan2(v^2 + r, g x). Each angle becomes a velocity: the horizontal direction times cos(angle) times v plus straight up times sin(angle) times v. If the two angles are equal there is one solution, at the very edge of reach.

For a moving target the unknowns are the three velocity components and the flight time. Four equations tie them together: three that say the projectile and target are in the same place at that time, and one that says the velocity has the given speed. Removing the velocity leaves a quartic (fourth-degree) polynomial in time. The library solves it with a closed-form quartic solver ported from Graphics Gems, sorts the roots, skips zero, negative and invalid ones, and keeps at most two. Each kept time gives a velocity: the target's offset at that time divided by the time, with the gravity term added back to the vertical part.

The third solver drops the fixed speed. The caller picks a sideways speed and a peak height. Flight time T is the ground distance divided by that speed. Asking the arc to be at the peak height b at T/2 and at the target height c at T, starting from height a, gives two linear equations whose answer is gravity = -4 (a - 2b + c) / T^2 and vertical speed = -(3a - 4b + c) / T. That projectile then has to be simulated with its own gravity value, not the world's.

## Data contract

In: launch position, target position, optional target velocity, speed (or sideways speed and peak height), gravity. Out: the number of solutions (0, 1 or 2) and the launch velocity for each, in a fixed order: low arc first for a still target, earliest hit first for a moving one; for the fixed-peak solver, one velocity plus the gravity to use. No state is kept between calls.

## Implementation sequence

1. Take the offset from launcher to target; split it into ground distance and height.
2. Still target: compute the discriminant; stop with no solution if it is negative.
3. Take its square root; compute the low and high angles with atan2.
4. Turn each angle into a velocity along the ground direction plus an up component.
5. Moving target: build the five quartic coefficients from the offsets, target velocity, speed and gravity; solve; drop non-positive roots; turn each remaining time into a velocity.
6. Fixed-peak arc: time from distance and sideways speed; gravity and vertical speed from the two formulas; give the projectile that gravity.
7. Choose between solutions by game rules (low arc for speed, high arc to clear walls), and check the chosen path for obstacles separately.

## Pitfalls and failure modes

Real projectiles with drag fly shorter than these arcs; the formulas assume none. The functions assert on bad input (same launch and target point, zero speed, zero gravity) rather than returning gracefully. The moving-target solve assumes the target keeps its velocity for the whole flight, so a dodging player is missed by design; that is often what a game wants. A quartic solver in floating point can return roots that are slightly off; recomputing the hit point and checking the miss distance catches bad ones. The fixed-peak solver changes gravity per projectile, so physics that applies world gravity to everything will break the arc. None of the solvers test for walls in the way.

## Performance notes

The still-target case is one square root and two atan2 calls. The moving case solves a cubic and up to two quadratics inside the quartic solver; it is still a handful of math calls, cheap enough to run for many turrets each frame. No timings were taken for this card.

## Test vectors

Computed from the still-target formula. Speed 10, gravity 9.81, target 5 away on level ground: discriminant about 7594.1, low angle about 14.69 degrees, high angle about 75.31 degrees (they add to 90 on level ground). Same speed, target 6 away and 2 up: discriminant about 2611.5, angles about 39.72 and 68.72 degrees. Level range at 45 degrees is v^2/g, about 10.19; beyond that the discriminant is negative. Fixed-peak arc from height 0 to height 0 with peak 4, sideways speed 5 and distance 10: T = 2, gravity 8, vertical speed 8, and the arc is at height 4 at t = 1.

## Alternatives

Iterative aiming (simulate a shot, adjust the angle, repeat) handles drag and wind at the cost of several simulated flights. Lead-only aiming for fast bullets ignores gravity and solves a quadratic for intercept time. Physics engines with drag often precompute a table of range against angle.

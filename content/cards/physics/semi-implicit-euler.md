---
id: physics.semi-implicit-euler
title: Semi-implicit Euler integration
summary: Advance a physics body by first updating its velocity from forces, then moving it with that new velocity; this one swap from plain Euler keeps orbits and springs from gaining energy, which is why most game physics engines use it.
domain: physics
tags:
  - integration
  - symplectic-euler
  - rigid-body
  - time-step
  - damping
status: draft
diagram:
  file: semi-implicit-euler.svg
  alt: Left, a phase plot of a mass on a spring, position across and velocity up. The exact motion is a dashed circle. Explicit Euler, which moves the position with the old velocity, spirals outwards step by step. Semi-implicit Euler, which updates the velocity first and then moves with the new velocity, traces a slightly squashed closed loop that stays on top of the circle. Below, the two update orders are written side by side. Right, the steps Box2D follows in each sub-step.
demo:
  id: symplectic
  animated: true
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/solver.c
    lines:
      - 53
      - 77
    sha256: 617075d7a13920997955bb9d2c0608307915adca98c75481a17f28216c5c7e95
    licence: MIT
    note: Integrate velocities - the velocity change is h times (inverse mass times force plus gravity scale times gravity), and damping is applied as v / (1 + h c), a cheap Pade approximation of exp(-c h); angular velocity is updated the same way from torque.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/solver.c
    lines:
      - 103
      - 122
    sha256: 4df0e5e401aa44c54d9ef266daaf4454ea871f5ac2c9342302e2af2b86b20599
    licence: MIT
    note: Integrate positions - clamp linear and angular speed to their maximums, then add h times the new velocity to the accumulated position change and integrate the rotation with the new angular velocity.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/solver.c
    lines:
      - 1110
      - 1119
    sha256: d0df4ca64662fe377655b4961c3afeaabe18d094a61a58f6add85dccfa7fe207
    licence: MIT
    note: "The solver stage order: prepare joints and contacts, integrate velocities, warm start, solve, integrate positions, relax, restitution, store impulses - so positions always move with velocities that already include forces and constraint impulses."
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: include/box2d/math_functions.h
    lines:
      - 290
      - 300
    sha256: 2a81f428b7e65c01ceeb628ea38656f672d6f8b9d5f39f2e8c4cb615b87bb372
    licence: MIT
    note: b2IntegrateRotation - rotate the stored (cos, sin) pair by a small angle with a first-order step and renormalise it, so the rotation stays a unit pair.
  - kind: doc
    title: Glenn Fiedler, Integration Basics (Gaffer On Games)
    url: https://gafferongames.com/post/integration_basics/
  - kind: doc
    title: Box2D documentation, Simulation
    url: https://box2d.org/documentation/md_simulation.html
  - kind: doc
    title: Erin Catto, Solver2D (2024)
    url: https://box2d.org/posts/2024/02/solver2d/
related:
  - tooling.fixed-timestep
  - physics.contact-solver
  - physics.xpbd-distance-constraints
  - animation.verlet-secondary-motion
  - physics.speculative-contacts
  - animation.critically-damped-spring
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
leave_alone:
  - "Contact and joint solving, which runs between the velocity update and the position update."
  - "The step length. The integrator is handed a fixed sub-step and must not stretch it to match the frame."
  - "Mass and inertia, which it only reads. Bodies with no inverse mass get no gravity."
---

## Inputs and assumptions

Integration is how a simulation turns forces into motion: given where a body is and how fast it moves now, find where it is one time step later. The simplest rule, explicit (forward) Euler, moves the position with the current velocity and then updates the velocity from the current acceleration. Semi-implicit Euler, also called symplectic Euler, does the same two updates in the other order: velocity first, then position using the velocity just computed. Both cost the same and are first-order accurate, but the swapped order keeps the energy of springs and orbits bounded instead of letting it grow every step. Inputs: per body, position, rotation, linear and angular velocity, inverse mass and inertia, accumulated force and torque, damping coefficients; per step, gravity and a fixed time step h.

## Reference mechanism

Glenn Fiedler's Integration Basics compares the rules on a spring: explicit Euler gains energy and blows up, while semi-implicit Euler stays close to the exact answer even though it is no more accurate on paper. He puts the difference down to the method being symplectic. In plain terms, a symplectic step preserves areas in the plot of position against velocity, so the state cannot steadily spiral outwards the way it does with explicit Euler. He recommends it as the default for games.

Box2D v3 is built around it. Each sub-step runs a fixed sequence of stages: prepare constraints, integrate velocities, warm start, solve, integrate positions, relax, restitution, store impulses. Integrating velocities adds h times inverse mass times force, plus h times gravity scaled per body, to the velocity, and applies damping by dividing by 1 + h times the damping coefficient. That is a cheap stand-in for multiplying by exp(-c h): it can never flip the sign of the velocity, however large the damping. The solver then corrects the velocities with constraint impulses. Only after that are positions integrated: speeds are clamped to a maximum, which caps how far a body can move in one sub-step, the accumulated position change grows by h times the new velocity, and the rotation, stored as a cosine and sine pair, is advanced by h times the angular velocity with a first-order step and then renormalised so it stays a valid rotation.

Because positions use the velocity after forces and constraint impulses, a resting box sees gravity pull its velocity down, the contact solver cancel it, and the position not move at all. With the explicit order the box would move first with a stale velocity and sink before the contact could react.

## Data contract

Per body: position (or accumulated delta position during the step), rotation as a unit (cos, sin) pair in 2D or a unit quaternion in 3D, linear and angular velocity, inverse mass, inverse inertia, force, torque, linear and angular damping, gravity scale. Per step: h (the sub-step), gravity, maximum linear speed, maximum rotation per step. Bodies with zero inverse mass (static or kinematic) get no gravity.

## Implementation sequence

1. Accumulate forces and torques for the step.
2. Velocity: v += h (invMass F + gravityScale g); w += h invI torque.
3. Damping: v /= 1 + h c (and the same for w).
4. Solve constraints and contacts on velocities.
5. Clamp speeds to the maximums.
6. Position: x += h v (with the new v); rotation advanced by h w and renormalised.
7. Repeat per sub-step; keep h fixed (see the fixed time step card).

## Pitfalls and failure modes

Writing the two lines in the wrong order is the classic bug: the code looks almost identical but energy grows. Semi-implicit Euler is only conditionally stable: for a spring of angular frequency omega it stays bounded only while h omega < 2, so very stiff springs still need smaller steps, sub-steps or an implicit solver. Its energy is bounded, not exactly conserved, so it oscillates slightly around the true value. A variable time step breaks the area-preserving property; use a fixed step. Damping applied as v (1 - c h) goes negative when c h > 1; the 1 / (1 + c h) form does not. Forgetting to renormalise the rotation lets it drift away from unit length, which shows up as shearing or scaling.

## Performance notes

Two multiply-adds per degree of freedom per sub-step, plus a square root to renormalise each rotation. Box2D runs both stages over all awake bodies in parallel blocks. No timings were taken for this card.

## Test vectors

JavaScript, run on 15 Dec 2026. Spring with unit mass and stiffness (omega = 1), x = 1, v = 0, h = 0.1, starting energy 0.5. After 100 steps (t = 10): exact x = -0.8391, v = 0.5440; explicit Euler x = -1.4088, v = 0.8485, energy 1.3524; semi-implicit x = -0.8094, v = 0.5482, energy 0.4778. After 1000 steps: explicit energy 10479.6, semi-implicit 0.5213. Stability: semi-implicit with h = 2.1 reaches energy around 1e110 after 200 steps, while h = 1.9 stays bounded (about 10). Free fall from rest at 60 Hz for 1 s with g = 9.8: exact drop 4.9 m, semi-implicit 4.9817 m, explicit 4.8183 m. Box2D's damping with c = 2 per second and h = 1/240: factor 0.991736 against exp(-c h) = 0.991701. One rotation step of 0.1 rad with the renormalised first-order rule gives 0.099669 rad.

## Alternatives

Explicit Euler (avoid for anything with springs or orbits). Velocity Verlet and leapfrog, second-order and also symplectic, used in molecular dynamics and some cloth codes. Position-based (Verlet) integration, which stores the previous position instead of velocity, as in many cloth and rope solvers and XPBD. Runge-Kutta 4, more accurate per step but not symplectic and awkward with constraints. Implicit (backward) Euler for very stiff systems, which needs a linear solve per step and adds artificial damping.

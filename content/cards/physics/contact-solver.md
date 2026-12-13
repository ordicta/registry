---
id: physics.contact-solver
title: Soft-step contact solver
summary: Resolve contacts with sequential impulses using soft constraints and substeps, relaxing at the end to remove overshoot, as in Box2D v3.
domain: physics
tags:
  - solver
  - contacts
  - substepping
  - box2d
status: draft
diagram:
  file: contact-solver.svg
  alt: "Each physics step runs several substeps: integrate velocities, warm start with last impulses, solve contacts as soft spring-damper constraints, integrate positions. After the substeps a relax pass removes overshoot, then restitution is applied and impulses are stored for the next step."
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/contact_solver.c
    lines:
      - 407
      - 497
    sha256: 6834d61a95018615924caa83faf55490e4f27bf7624e5c10c432d105969fdf12
    licence: MIT
    note: Contact velocity solve with soft constraint terms and friction.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/contact_solver.c
    lines:
      - 25
      - 85
    sha256: 39fdf7bcb868a60c552f20a56b8c5a056418f37aa0f22c3a881050e4eb7488b1
    licence: MIT
    note: Precomputes effective masses and softness per contact point.
  - kind: doc
    title: Solver2D (Erin Catto, 2024)
    url: https://box2d.org/posts/2024/02/solver2d/
related:
  - physics.dynamic-aabb-tree
  - physics.vehicle-suspension
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Contact manifolds (points, normal, separation), body masses and inertias, time step, substep count, contact hertz and damping ratio.

## Reference mechanism

Each step is split into substeps. In each: integrate velocities, warm start with last impulses, solve contacts with a soft constraint (a spring-damper defined by hertz and damping ratio rather than Baumgarte), integrate positions. After the substeps, a relax pass solves without the position bias to remove extra energy, then restitution is applied. Friction is clamped by mu times the normal impulse.

## Data contract

Per contact point: anchor offsets, normal and tangent mass, normal and tangent impulse (accumulated, clamped >= 0 for normal).

## Implementation sequence

1. Prepare contacts.
2. For each substep: integrate, warm start, solve, integrate positions.
3. Relax.
4. Restitution.
5. Store impulses for next frame.

## Pitfalls and failure modes

Mass ratios above about 10:1 converge slowly. Without warm starting stacks jitter.

## Performance notes

Box2D v3 adds graph colouring and SIMD wide paths; this card cites the scalar overflow path for readability.

## Test vectors

None yet.

## Alternatives

XPBD for soft bodies and simpler code.

---
id: physics.vehicle-suspension
title: Raycast vehicle suspension
summary: Model each wheel as a ray or shape cast from the chassis, with a spring-damper along the suspension and tyre friction at the contact.
domain: physics
tags:
  - vehicles
  - suspension
  - constraints
status: draft
diagram:
  file: vehicle-suspension.svg
  alt: A car body with a wheel. A cast goes from the wheel attachment along the suspension direction to the ground. Compression drives a spring-damper force; longitudinal and lateral friction act at the contact point, limited by slip curves; an anti-roll bar links left and right.
references:
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 188b780ec42eeb4f70464864e7f16dee7ea98968
    path: Jolt/Physics/Vehicle/VehicleConstraint.cpp
    lines:
      - 152
      - 232
    sha256: f11e18f6c4718bfe0e439b5f65e1701c81f43409c06a7b53eecc6a07beff3047
    licence: MIT
    note: Per-wheel casts and contact data each physics step.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 188b780ec42eeb4f70464864e7f16dee7ea98968
    path: Jolt/Physics/Vehicle/VehicleConstraint.cpp
    lines:
      - 425
      - 485
    sha256: d3e25b33bee168bd221812ddd137b9c80b405f6abf987ded6257ae1671ea8b58
    licence: MIT
    note: Suspension and friction constraint setup.
  - kind: doc
    title: "Jolt Physics documentation: vehicles"
    url: https://jrouwe.github.io/JoltPhysics/index.html
related:
  - physics.contact-solver
  - physics.character-controller
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Chassis body, wheel positions, suspension direction, min and max length, spring frequency and damping, wheel radius, tyre friction curves.

## Reference mechanism

Each step casts from the wheel attachment along the suspension direction. On a hit, suspension compression gives the spring force; Jolt expresses it as a soft constraint with frequency and damping so it stays stable. Longitudinal and lateral friction are solved as constraints at the contact point, limited by friction curves that depend on slip. An anti-roll bar couples left and right compression.

## Data contract

Per wheel: contact point, normal, suspension length, angular velocity. Controller: engine torque, brake, steering.

## Implementation sequence

1. Cast each wheel.
2. Compute suspension constraint.
3. Compute friction from slip.
4. Integrate wheel rotation and drivetrain.

## Pitfalls and failure modes

Ray casts miss thin edges and fall through small gaps; shape casts are more robust. High spring stiffness needs substeps.

## Performance notes

One cast per wheel per step.

## Test vectors

None yet.

## Alternatives

Full rigid-body wheels with hinge joints (costly, less stable).

---
id: physics.traffic-collision-handoff
title: Traffic cars on rails that hand over to physics when hit
summary: Drive civilian cars cheaply along lanes, test them against other cars as oriented boxes, and only switch a car to full physics when the hit is hard enough; a light touch leaves it on its lane and treats it as immovable.
domain: physics
tags:
  - vehicles
  - traffic
  - collision
  - oriented-boxes
  - impulse
  - discovered-via-blueprintbin
status: draft
diagram:
  file: traffic-collision-handoff.svg
  alt: 'Outline of Traffic cars on rails that hand over to physics when hit. Left: the 6 steps of the implementation sequence in order, from "Move lane cars kinematically and only keep a box for collision" to "Use the impulse size for damage, sound and camera shake". Right: the implementation it describes: Red Clay Chase traffic hits (noclipepe/red-clay-chase). Bottom: the main cost note.'
references:
  - kind: code
    repo: noclipepe/red-clay-chase
    commit: a929a5327982b9d220c31e751316b385a11c6b1f
    path: js/game.js
    lines:
      - 249
      - 273
    sha256: 5c1e0dbdd5b8c8a6d76aa8b5206252d5944a082df447b89826b5afbbfe1eec1d
    licence: MIT
    note: sat in game.js
  - kind: code
    repo: noclipepe/red-clay-chase
    commit: a929a5327982b9d220c31e751316b385a11c6b1f
    path: js/game.js
    lines:
      - 272
      - 298
    sha256: 5b183bd17feabc05dce8a61868a17d003ea200462e2a6d75b8c4154782a5dd60
    licence: MIT
    note: resolve in game.js
  - kind: code
    repo: noclipepe/red-clay-chase
    commit: a929a5327982b9d220c31e751316b385a11c6b1f
    path: js/game.js
    lines:
      - 299
      - 319
    sha256: 01a2f4263daff5eae2726f05a615eb53aad21bd76fdd710da852375041efbd81
    licence: MIT
    note: pair in game.js
implementations:
  - id: noclipepe-red-clay-chase
    variant: Red Clay Chase traffic hits
    repo: noclipepe/red-clay-chase
    commit: a929a5327982b9d220c31e751316b385a11c6b1f
    tech: JavaScript
    licence: MIT
    summary: Red Clay Chase tests car pairs with a bounding circle and a four-axis separating test on rectangles, averages the corners found inside the other box as the contact point, resolves with a restitution and friction impulse, makes a car braced for a roadblock behave heavier, and lets a lane car stay fixed for closing speeds under 2.4 m/s unless the other car is a police car.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: noclipepe/red-clay-chase
        commit: a929a5327982b9d220c31e751316b385a11c6b1f
        path: js/game.js
        lines:
          - 249
          - 273
        sha256: 5c1e0dbdd5b8c8a6d76aa8b5206252d5944a082df447b89826b5afbbfe1eec1d
        licence: MIT
        note: sat in game.js
      - kind: code
        repo: noclipepe/red-clay-chase
        commit: a929a5327982b9d220c31e751316b385a11c6b1f
        path: js/game.js
        lines:
          - 272
          - 298
        sha256: 5b183bd17feabc05dce8a61868a17d003ea200462e2a6d75b8c4154782a5dd60
        licence: MIT
        note: resolve in game.js
      - kind: code
        repo: noclipepe/red-clay-chase
        commit: a929a5327982b9d220c31e751316b385a11c6b1f
        path: js/game.js
        lines:
          - 299
          - 319
        sha256: 01a2f4263daff5eae2726f05a615eb53aad21bd76fdd710da852375041efbd81
        licence: MIT
        note: pair in game.js
related:
  - physics.separating-axis-test
  - physics.contact-solver
  - physics.vehicle-suspension
  - physics.island-sleeping
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The lane and route data that drives cars on rails. Hit cars leave it; others keep following it."
  - "The player's vehicle physics, which stays fully simulated throughout."
---

## Inputs and assumptions

Cars as rectangles with centre, heading, half length, half width, mass, moment of inertia and linear and angular velocity, plus a mode per car (lane, free or wreck).

## Reference mechanism

Most cars in traffic follow lanes with simple kinematics and are never simulated. Collision checks start with a cheap circle test using the sum of half lengths plus a margin. Pairs that pass get a separating axis test on the two rectangles: the four candidate axes are each car's forward and side directions; for each axis the two boxes' projected radii are added and compared with the projected distance between centres, and any gap means no contact. The axis with the least overlap gives the normal and the penetration depth. The contact point is the average of the corners of each box that lie inside the other, or the midpoint between centres if none do. Before resolving, each lane car decides whether to hand over: if the closing speed along the normal is below 2.4 m/s and the other car is not a police car, it stays on its lane and gets zero inverse mass, so it acts like a wall and the other car just stops. Otherwise it becomes free and is simulated from now on. Resolution pushes the cars apart in proportion to inverse mass (leaving 1 cm of overlap), then computes the relative velocity at the contact point including spin; if they are separating nothing happens, otherwise a normal impulse with restitution and a tangential friction impulse clamped to 0.4 times the normal impulse change both velocities and spins. A car braced for a roadblock multiplies its mass and inertia by 2.6.

## Data contract

sat(A, B, out) -> bool, writing normal (nx, nz), penetration and contact (cx, cz). resolve(A, B, contact) -> normal impulse j (0 if separating). Car: hw, hl, mass, inertia = mass (hw² + hl²) / 3, x, z, yaw, vx, vz, w, mode, fixed, brace.

## Implementation sequence

1. Move lane cars kinematically and only keep a box for collision.
2. For each nearby pair do a circle test, then the four-axis rectangle test.
3. Take the least-overlap axis as the normal and average inside corners for the contact.
4. Decide per lane car whether the hit is hard enough to switch it to free physics.
5. Separate by penetration, then apply normal and friction impulses with spin.
6. Use the impulse size for damage, sound and camera shake.

## Pitfalls and failure modes

Making every touched car dynamic turns light bumps into traffic pile-ups and costs simulation time. Using centres instead of inside corners for the contact gives no spin on glancing hits. Pushing out the full penetration every step causes jitter; leave a small slop. A fixed car must have zero inverse inertia as well as zero inverse mass.

## Performance notes

Lane cars cost a few operations each; the box test runs only for pairs inside the bounding circle. No numbers were measured for this card.

## Test vectors

Two axis-aligned cars 4.38 m long side by side with centres 1.8 m apart and half widths 0.95 overlap by 0.1 m along x. Closing speed 1.5 m/s into a lane car: it stays fixed. Closing speed 6 m/s: it becomes free and spins if hit off centre.

## Alternatives

A full rigid-body engine for every car is simpler to write but costs more and makes traffic unstable. Sleeping bodies give some of the savings automatically. Pure scripted reactions without impulses look canned.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: noclipepe/red-clay-chase (MIT), read at the pinned commits above. This card is the registry's own description of that code.

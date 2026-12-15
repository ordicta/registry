---
id: physics.floating-capsule-character-controller
title: "Character controller that floats a capsule above the ground"
summary: "Move a character as a capsule held above the ground by a spring: cast down from the capsule, keep the nearest hit whose slope is walkable, and apply a spring force that holds the capsule at a floating distance, smoothing small steps."
domain: physics
tags:
  - character-controller
  - capsule
  - spring
  - ground-detection
  - ecctrl
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: floating-capsule-character-controller.svg
  alt: "Outline of Character controller that floats a capsule above the ground. Left: the 5 steps of the implementation sequence in order, from \"Cast down from the capsule\" to \"Apply movement from input\". Right: the implementation it describes: ecctrl character controller (pmndrs/ecctrl). Bottom: the main cost note."
references:
  - kind: code
    repo: pmndrs/ecctrl
    commit: e2cab804f9f15661a642e76f52d09f0b2db63f35
    path: "src/character/Ecctrl.tsx"
    lines: [545, 558]
    sha256: e3d47a6a92fc06ff4c43946164a600b87838c7d0e099818038bf038f6249f9b2
    licence: MIT
    note: "Scanning ray hits below the character and keeping the nearest hit whose slope is walkable."
implementations:
  - id: ecctrl-character-controller
    variant: "ecctrl character controller"
    repo: pmndrs/ecctrl
    commit: e2cab804f9f15661a642e76f52d09f0b2db63f35
    tech: "TypeScript, React Three Fiber, Rapier"
    licence: MIT
    summary: "A character controller that detects ground with a ray or shape cast and floats a capsule on a spring above it."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: pmndrs/ecctrl
        commit: e2cab804f9f15661a642e76f52d09f0b2db63f35
        path: "src/character/Ecctrl.tsx"
        lines: [545, 558]
        sha256: e3d47a6a92fc06ff4c43946164a600b87838c7d0e099818038bf038f6249f9b2
        licence: MIT
        note: "Scanning ray hits below the character and keeping the nearest hit whose slope is walkable."
related:
  - physics.character-controller
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

The character body is a capsule. Ground is found by casting downward from the capsule, either a ray or a shape cast. All hits within the maximum distance are visited, and hits on colliders excluded from character detection are ignored.

For each hit, the slope angle between the hit normal and the up axis is compared with the maximum walkable slope. Only walkable hits count, and the nearest one is kept, along with its distance.

A spring then pushes the capsule toward the floating distance above that ground, with a spring strength setting. Because the capsule does not rest directly on the ground, small steps and bumps are smoothed. Movement input applies forces or velocities, and slopes steeper than the limit are not treated as ground.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Cast down from the capsule.
2. Ignore excluded colliders.
3. Keep the nearest hit with a walkable slope.
4. Apply the spring force toward the floating distance.
5. Apply movement from input.

## Pitfalls and failure modes

A spring that is too soft bounces; too stiff jitters. Missing ground must switch to falling. Excluded colliders must include the character itself.

## Performance notes

One cast per step plus a spring calculation.

## Test vectors

The capsule hovers at the floating distance. A steep slope is not treated as ground.

## Alternatives

Kinematic sweep-and-slide controllers. Rigid body characters.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: pmndrs/ecctrl (MIT), read at the pinned commit above. This card is the registry's own description of that code.

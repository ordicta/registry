---
id: gameplay.tap-to-walk-pet
title: Tap to walk a pet on a small diorama
summary: Turn a tap on the screen into a ray from the fixed camera, find where it meets the ground, pull that point back inside an allowed walking ellipse, and send the pet there.
domain: gameplay
tags:
  - pet
  - touch-controls
  - raycast
  - diorama
  - picking
  - discovered-via-blueprintbin
status: draft
diagram:
  file: tap-to-walk-pet.svg
  alt: 'Outline of Tap to walk a pet on a small diorama. Left: the 6 steps of the implementation sequence in order, from "Describe the camera with forward, right and up vectors and the half field of view tangent" to "Use project to place speech bubbles or tap targets over the pet". Right: the implementation it describes: Pocketling mound world (kevintngo/pocketling). Bottom: the main cost note.'
references:
  - kind: code
    repo: kevintngo/pocketling
    commit: 2aff56d7ed699c8899a327a962eae069313d826e
    path: src/pet/world.ts
    lines:
      - 21
      - 32
    sha256: 791c713c0583606dcb3cf1b4ab5f407fc1f761ef9f67aeaab6467645eaa0b277
    licence: MIT
    note: clampWalk in world.ts
  - kind: code
    repo: kevintngo/pocketling
    commit: 2aff56d7ed699c8899a327a962eae069313d826e
    path: src/pet/world.ts
    lines:
      - 44
      - 64
    sha256: 46839938bf2dfb3024434e96202f0d95d22a24ade1da8715a04f17f97118393a
    licence: MIT
    note: rayAt in world.ts
implementations:
  - id: kevintngo-pocketling
    variant: Pocketling mound world
    repo: kevintngo/pocketling
    commit: 2aff56d7ed699c8899a327a962eae069313d826e
    tech: TypeScript
    licence: MIT
    summary: Pocketling's pet lives on a mound shaped like half an ellipsoid; screen coordinates become rays from a hand-built camera basis, the ground height comes from the ellipsoid formula, and targets outside an ellipse of 0.36 by 0.2 units are scaled back onto its edge.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: kevintngo/pocketling
        commit: 2aff56d7ed699c8899a327a962eae069313d826e
        path: src/pet/world.ts
        lines:
          - 21
          - 32
        sha256: 791c713c0583606dcb3cf1b4ab5f407fc1f761ef9f67aeaab6467645eaa0b277
        licence: MIT
        note: clampWalk in world.ts
      - kind: code
        repo: kevintngo/pocketling
        commit: 2aff56d7ed699c8899a327a962eae069313d826e
        path: src/pet/world.ts
        lines:
          - 44
          - 64
        sha256: 46839938bf2dfb3024434e96202f0d95d22a24ade1da8715a04f17f97118393a
        licence: MIT
        note: rayAt in world.ts
related:
  - geometry.ray-triangle-intersection
  - ai.navmesh-pathfinding
  - animation.critically-damped-spring
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A fixed camera described by position, forward, right and up vectors and the tangent of half the field of view, the screen resolution, a ground shape, and the walkable area as an ellipse.

## Reference mechanism

Pocketling avoids a general physics raycast by keeping the world simple. The camera is just a position and three unit vectors. To turn a tap at normalised screen coordinates u and v into a ray, it maps them to the range minus one to one and adds the right and up vectors scaled by those values and by the half field of view tangent to the forward vector, then normalises. The reverse, projecting a world point to the screen, takes dot products of the offset from the camera with the three vectors and divides by depth. The ground is a mound: half an ellipsoid with a centre and three radii, so the height at any x and z is a square root of one minus the scaled squared distances, never below zero. A tap ray is marched or solved against that surface to find the target point. The pet is allowed to wander only inside an ellipse centred on the mound. If the target is outside, it is scaled towards the centre by its normalised elliptical distance so it lands exactly on the boundary in the same direction. The pet then walks to the clamped point, with its height taken from the mound at every step.

## Data contract

rayAt(u, v) -> direction. project(p) -> { x, y, depth } in pixels. groundY(x, z) -> height. clampWalk(x, z) -> [x, z]: the elliptical distance is the length of the vector (x over 0.36, z over 0.2), and the point is divided by it when it exceeds 1.

## Implementation sequence

1. Describe the camera with forward, right and up vectors and the half field of view tangent.
2. Convert a tap to a ray by mixing those vectors.
3. Intersect the ray with the analytic ground shape.
4. Clamp the hit point into the walkable ellipse.
5. Send the pet towards the clamped point and follow the ground height as it walks.
6. Use project to place speech bubbles or tap targets over the pet.

## Pitfalls and failure modes

Forgetting the aspect ratio when mapping taps on a non-square screen skews the ray sideways. Clamping with a circle instead of the ellipse leaves the pet stuck on one axis. Rays that miss the mound should fall back to the flat ground plane, not be ignored. Tapping on the pet itself should open interaction, not move it.

## Performance notes

A ray, a few square roots and a clamp per tap. No numbers were measured for this card.

## Test vectors

Target (0.72, 0) with radii 0.36 and 0.2: k = 2, clamped to (0.36, 0). Target (0.1, 0.1): k about 0.57, unchanged. Tap at the screen centre gives the camera's forward vector.

## Alternatives

A navmesh with a raycast against the scene handles complex levels. Drag to steer or a virtual joystick gives direct control. Grid-based tap to move suits tile worlds.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: kevintngo/pocketling (MIT), read at the pinned commits above. This card is the registry's own description of that code.

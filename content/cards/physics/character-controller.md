---
id: physics.character-controller
title: Kinematic character controller
summary: Move a character shape by sweeping and sliding along contacts, handling slopes, steps and moving platforms outside the rigid-body solver.
domain: physics
tags:
  - character
  - controller
  - collide-and-slide
status: draft
diagram:
  file: character-controller.svg
  alt: A capsule moves toward a wall. Its desired velocity points into the wall; contacts become planes, and the velocity is projected onto the wall plane so the character slides along it. A small ledge is climbed by moving up, forward and down within the step height.
references:
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 188b780ec42eeb4f70464864e7f16dee7ea98968
    path: Jolt/Physics/Character/CharacterVirtual.cpp
    lines:
      - 702
      - 742
    sha256: 598798c04d378bfcbe564e8eeacad009fadb94fb7e1d4087f822d2bb7a3f3385
    licence: MIT
    note: Turns contacts into planes the movement solver slides along.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 188b780ec42eeb4f70464864e7f16dee7ea98968
    path: Jolt/Physics/Character/CharacterVirtual.cpp
    lines:
      - 569
      - 609
    sha256: b47422265a7f387c54f2b8a95d65ab961263c486845defa89d844eabffb136c1
    licence: MIT
    note: Rejects movement that would penetrate or tunnel.
  - kind: doc
    title: "Jolt Physics documentation: character controllers"
    url: https://jrouwe.github.io/JoltPhysics/index.html
related:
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

Character shape (capsule), desired velocity, up direction, max slope angle, step height.

## Reference mechanism

Collect contacts around the character, convert each into a constraint plane, and solve for a velocity that does not move into any plane (iteratively projecting). Sweep the shape along that velocity; on a hit, move to the contact and repeat with the remaining time. Slopes steeper than the limit are treated as walls. Stair stepping tries moving up, forward and down.

## Data contract

In: position, velocity, delta time. Out: new position, ground state (on ground, on steep ground, in air), ground velocity.

## Implementation sequence

1. Gather contacts.
2. Build planes, solve velocity.
3. Sweep and slide.
4. Stair step and stick to floor.

## Pitfalls and failure modes

Corners with two steep planes can trap the character. Moving platforms need their velocity added.

## Performance notes

Several shape queries per character per frame.

## Test vectors

None yet.

## Alternatives

Dynamic rigid-body characters for physics-heavy games.

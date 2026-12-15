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
implementations:
  - id: dimforge-rapier
    variant: Rapier kinematic character controller
    repo: dimforge/rapier
    commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
    tech: Rust
    licence: Apache-2.0
    summary: Rapier casts the character's shape along the desired motion, slides along what it hits, climbs small steps with an autostep probe, snaps down to the ground and pushes itself out of penetrations.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 50
          - 85
        sha256: d241f8b5e6a64da413f465327dfadd52e4b4846ff26c4c24441cb3018e13665b
        licence: Apache-2.0
        note: CharacterAutostep in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 208
          - 232
        sha256: 580aee9808356412635bcf0ca414580d2e6f8fa2cabf41915e673230629e5a35
        licence: Apache-2.0
        note: EffectiveCharacterMovement in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 240
          - 293
        sha256: cadc65443a48404c9733ff4eefe8e517bd3ce08365a99325d1c4260c4e23f39c
        licence: Apache-2.0
        note: check_and_fix_penetrations in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 297
          - 352
        sha256: 1cb1d9b4031d66f68e4a382556bee7bf95ee360f4dff2881569daf5b532c638d
        licence: Apache-2.0
        note: move_shape in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 353
          - 400
        sha256: d3a8dcf27de50eca4138557f61d4519a90a987ab076121ea09256175a754f96c
        licence: Apache-2.0
        note: CharacterCollision in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 401
          - 455
        sha256: ecdc802406da7bcf4133a7bc87b6f80a0be01e6b9ae1c8f5ae1d2effb0886aa2
        licence: Apache-2.0
        note: grounded_at_starting_pos in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 457
          - 514
        sha256: cb7d8d4e6d5575ffb4331d59c7f2a0e00e914cc43ca4672bdeb26fa374929cb9
        licence: Apache-2.0
        note: predict_ground in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 518
          - 574
        sha256: 3769bffc369dcc1501f485eedf470cf74d0993d9a4601631e27c9deb656ca81c
        licence: Apache-2.0
        note: normal_target_mvt in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 575
          - 621
        sha256: e884410e5716fb35f47e0b3976d9c1d3cdf998561ac567deafe02cd344980f57
        licence: Apache-2.0
        note: is_grounded_at_contact_manifold in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 623
          - 680
        sha256: fdb6875ad233a4e8973bca9c6cea52a663e23d1a6b5e16a0595889631a0c37a8
        licence: Apache-2.0
        note: handle_slopes in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 683
          - 718
        sha256: b48b3c08fa6de019d78ae38569cf377229b92d5548e78d6ad43a436f7b8910bb
        licence: Apache-2.0
        note: compute_dims in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 721
          - 770
        sha256: 61b85f99d04c8a2ec254aec435a97017f92842334ef691350c15850a51ce244c
        licence: Apache-2.0
        note: handle_stairs in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 772
          - 829
        sha256: 7fa4b2ed8ace9a172c3b4471c09e50a96ee0dbfccbc9c83ae46efc6ef6fe0866
        licence: Apache-2.0
        note: shifted_character_pos in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 830
          - 873
        sha256: 06b32c6abcae0f4e8d3dcc8b631faf7a6b7cab87b2dafea9cb31d531864d5876
        licence: Apache-2.0
        note: step_height in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 880
          - 929
        sha256: 7d009332eda13de7e434c233a2526d0b06a0c5c066e3bbe2a41791f31a35fea7
        licence: Apache-2.0
        note: movement_to_transfer in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 931
          - 988
        sha256: 647bad9a4772c32e9953f0b8bde9288f5beec79e16f7b49c17351b0734daacf0
        licence: Apache-2.0
        note: subtract_hit in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 1101
          - 1141
        sha256: 24dd53925ae624c8bd906b12847bfcb4893b8eec013421f26614bdce05c334e7
        licence: Apache-2.0
        note: exclude_rigid_body in character_controller.rs
      - kind: code
        repo: dimforge/rapier
        commit: 475caa3ff4646fd9a796b67d14116256f4962bc7
        path: src/control/character_controller.rs
        lines:
          - 1331
          - 1385
        sha256: 4759e5a6eb351a929c0440b7082c4761997fb72c4bb911ab76db30f5bd07fe00
        licence: Apache-2.0
        note: movement in character_controller.rs
related:
  - physics.vehicle-suspension
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Rigid bodies in the physics world. A kinematic controller sweeps against them but is not simulated by the solver."
  - "Animation and camera, which read the controller's position and ground state."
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

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Rapier kinematic character controller (dimforge/rapier). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

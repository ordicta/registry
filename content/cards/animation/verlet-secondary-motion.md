---
id: animation.verlet-secondary-motion
title: Secondary motion with damped Verlet bodies
summary: "Make hanging charms and trinkets swing believably: Verlet at a fixed small step, damping relative to the anchor, a stick threshold so they truly stop, a twist spring, and sleep once they have been calm."
domain: animation
tags:
  - secondary-motion
  - verlet
  - springs
  - sleeping
  - charms
  - discovered-via-blueprintbin
status: draft
diagram:
  file: verlet-secondary-motion.svg
  alt: 'Outline of Secondary motion with damped Verlet bodies. Left: the 6 steps of the implementation sequence in order, from "Accumulate frame time and run fixed 1/240 s steps up to a cap" to "Track calm, quiet and held times and sleep the system". Right: the 2 implementations the card compares: Pocketling charms (kevintngo/pocketling2), three-vrm spring bones (pixiv/three-vrm). Bottom: the main cost note.'
references:
  - kind: code
    repo: kevintngo/pocketling2
    commit: b0dcd3b4c15d1d787377defd0af211e76f7cb3d7
    path: src/device/charms/physics.ts
    lines:
      - 13
      - 31
    sha256: a47751e0a628a2fe7e23ad066ae06d6a85aa46e3b1487a3a45d516e4b0060d28
    licence: MIT
    note: SWING_DAMP in physics.ts
  - kind: code
    repo: kevintngo/pocketling2
    commit: b0dcd3b4c15d1d787377defd0af211e76f7cb3d7
    path: src/device/charms/physics.ts
    lines:
      - 690
      - 733
    sha256: 26558dbb37a5e64f35161a1d2b193e14624b558154fe50a51558751656138772
    licence: MIT
    note: TW_K in physics.ts
  - kind: code
    repo: kevintngo/pocketling2
    commit: b0dcd3b4c15d1d787377defd0af211e76f7cb3d7
    path: src/device/charms/physics.ts
    lines:
      - 761
      - 782
    sha256: ee5de1d62e19ac875fb9d40ac66c1b23b97753b7646fa2a203cb5211bb1a488d
    licence: MIT
    note: sleep in physics.ts
implementations:
  - id: kevintngo-pocketling2
    variant: Pocketling charms
    repo: kevintngo/pocketling2
    commit: b0dcd3b4c15d1d787377defd0af211e76f7cb3d7
    tech: TypeScript
    licence: MIT
    summary: "Pocketling 2 hangs charms from a ring and steps them at 240 Hz with up to 24 substeps per frame: position Verlet relative to the moving anchor with separate swing and settle damping, a small friction that zeroes tiny velocities, a twist spring at 1.6 Hz, and sleep tests for calm, quiet and held states."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: kevintngo/pocketling2
        commit: b0dcd3b4c15d1d787377defd0af211e76f7cb3d7
        path: src/device/charms/physics.ts
        lines:
          - 13
          - 31
        sha256: a47751e0a628a2fe7e23ad066ae06d6a85aa46e3b1487a3a45d516e4b0060d28
        licence: MIT
        note: SWING_DAMP in physics.ts
      - kind: code
        repo: kevintngo/pocketling2
        commit: b0dcd3b4c15d1d787377defd0af211e76f7cb3d7
        path: src/device/charms/physics.ts
        lines:
          - 279
          - 292
        sha256: 216be5dd8daf7994dc79b48585364118def7ceffa0dbd28c1685a1fa147a8cd3
        licence: MIT
        note: MAX_STEPS in physics.ts
      - kind: code
        repo: kevintngo/pocketling2
        commit: b0dcd3b4c15d1d787377defd0af211e76f7cb3d7
        path: src/device/charms/physics.ts
        lines:
          - 690
          - 733
        sha256: 26558dbb37a5e64f35161a1d2b193e14624b558154fe50a51558751656138772
        licence: MIT
        note: TW_K in physics.ts
      - kind: code
        repo: kevintngo/pocketling2
        commit: b0dcd3b4c15d1d787377defd0af211e76f7cb3d7
        path: src/device/charms/physics.ts
        lines:
          - 761
          - 782
        sha256: ee5de1d62e19ac875fb9d40ac66c1b23b97753b7646fa2a203cb5211bb1a488d
        licence: MIT
        note: sleep in physics.ts
  - id: pixiv-three-vrm-springbone
    variant: three-vrm spring bones
    repo: pixiv/three-vrm
    commit: 52e006029a3180f004a3fcbcdbfe2cb8ee193d89
    tech: TypeScript, three.js
    licence: MIT
    summary: "three-vrm moves each spring bone's tail with Verlet: the last frame's movement carries on, reduced by a drag force and measured relative to an optional centre object, then stiffness pulls the tail toward the rest direction and gravity pulls it down. The tail keeps the bone length, is pushed out of colliders, and the bone turns to point at it."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: pixiv/three-vrm
        commit: 52e006029a3180f004a3fcbcdbfe2cb8ee193d89
        path: packages/three-vrm-springbone/src/VRMSpringBoneJoint.ts
        lines:
          - 259
          - 317
        sha256: 4785d2712fa022042b34e4bed41354629c58d01d4433381999602337d8ab7bb9
        licence: MIT
        note: VRMSpringBoneJoint update
related:
  - animation.critically-damped-spring
  - physics.xpbd-distance-constraints
  - tooling.fixed-timestep
  - physics.island-sleeping
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

An anchor that moves with the character or object (a ring, a belt, a bone), the hanging bodies with rest offsets and twist rest angles, gravity, damping constants and a fixed step.

## Reference mechanism

Pocketling 2 steps its charms at a fixed 1/240 s, running as many steps as needed for the frame up to a cap so a long frame cannot spiral. Each body stores its current and previous position (Verlet), so velocity is implicit. Every step it first moves the attachment point to where it is now on the ring and pushes it out of the host's surface. The body's velocity relative to the attachment's own motion is damped by an exponential factor, with heavier damping while settling than while swinging, and a small stick threshold subtracts a fixed amount from that relative velocity, zeroing it when tiny, which is what lets charms come to a genuine stop instead of trembling forever. The new position is the old one plus the attachment's motion, plus the damped relative velocity, plus gravity scaled by step squared along a direction that can tilt. Twist is a separate one-dimensional Verlet value with its own spring (about 1.6 Hz), damping and stick, and is nudged by the swing so sideways motion makes the charm spin a little. Bodies that fall off continue as free particles with air damping. Every step it also tracks how long the system has been calm (slow and settled), quiet (very slow) or held (barely moved from a remembered pose); if any of those lasts long enough and the anchor is not accelerating, the system sleeps and costs nothing until a jolt wakes it.

## Data contract

Constants: H = 1/240, MAX_STEPS = 24, swing damping exp(-2.1 H), settle damping exp(-14 H), stick 7 H², twist stiffness (2π · 1.6)², twist damping exp(-3.6 H). Body: C, Cp (current and previous), tw, twp, rest twist, slot. Sleep thresholds: calm 0.35 s, quiet 1.5 s, held 2 s; wake above an acceleration threshold.

## Implementation sequence

1. Accumulate frame time and run fixed 1/240 s steps up to a cap.
2. Move each attachment point to the anchor's current position.
3. Damp the body's velocity relative to the attachment and apply a stick threshold.
4. Integrate position with Verlet plus gravity; integrate twist with its own spring.
5. Apply length constraints and collisions with the host a few iterations.
6. Track calm, quiet and held times and sleep the system; wake it on strong acceleration.

## Pitfalls and failure modes

Damping absolute velocity instead of velocity relative to the anchor makes charms lag behind a running character as if in syrup. Without a stick threshold bodies never fully stop and never sleep. Variable steps change damping and spring behaviour with frame rate; keep the step fixed. Waking only on position changes misses sudden accelerations; test acceleration.

## Performance notes

A handful of bodies at 240 Hz costs microseconds per frame; sleeping removes even that when nothing moves. No numbers were measured for this card.

## Test vectors

A 60 Hz frame runs 4 steps of 1/240 s. A relative velocity per step smaller than the stick amount becomes zero. A twist spring of 1.6 Hz with no damping oscillates with a period of 0.625 s.

## Alternatives

Critically damped springs per bone are cheaper and never overshoot but look stiff. Full rigid-body physics with joints handles collisions between charms. Baked cloth or jiggle animations need no simulation but cannot react to the player.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: kevintngo/pocketling2 (MIT), read at the pinned commits above. This card is the registry's own description of that code.

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/), for the extra implementation listed on this card: three-vrm spring bones (pixiv/three-vrm, MIT). The source is the upstream code, read at the pinned commit in that entry. This card is the registry's own description of that code.

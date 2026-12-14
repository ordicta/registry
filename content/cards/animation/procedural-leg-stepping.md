---
id: animation.procedural-leg-stepping
title: Procedural leg stepping with IK
summary: "Animate many-legged creatures without clips: each leg keeps its foot planted until the IK chain can no longer reach well, then steps to a new ground point found by raycasts, with legs grouped so alternate sets move together."
domain: animation
tags:
  - procedural-animation
  - inverse-kinematics
  - gait
  - legs
  - creatures
  - discovered-via-blueprintbin
status: draft
diagram:
  file: procedural-leg-stepping.svg
  alt: 'Outline of Procedural leg stepping with IK. Left: the 6 steps of the implementation sequence in order, from "Give each leg an IK chain and a planted target" to "Animate each step as an arc from the old to the new target over the step time". Right: the implementation it describes: Unity wall-walking spider (PhilS94/Unity-Procedural-IK-Wall-Walking-Spider). Bottom: the main cost note.'
references:
  - kind: code
    repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
    commit: 047de61354d955454437ee6304af018ac63341da
    path: Assets/Scripts/IKStepper.cs
    lines:
      - 197
      - 243
    sha256: 9d3314c2866c0c43c2f37232fc3fad4cd21931fe7bda1e38b738ec10a5d0df0e
    licence: NOASSERTION
    note: updateCasts in IKStepper.cs
  - kind: code
    repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
    commit: 047de61354d955454437ee6304af018ac63341da
    path: Assets/Scripts/IKStepper.cs
    lines:
      - 244
      - 280
    sha256: de3401e28c6c786ca5b53a127d11e898f5c6ac1853ef5c52d92046cceafc205d
    licence: NOASSERTION
    note: getCast in IKStepper.cs
  - kind: code
    repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
    commit: 047de61354d955454437ee6304af018ac63341da
    path: Assets/Scripts/IKStepper.cs
    lines:
      - 293
      - 345
    sha256: 84f9cddbda745b67473d2004b2b153125207d4f4b9c433d31ac7838310356ccb
    licence: NOASSERTION
    note: allowedToStep in IKStepper.cs
  - kind: code
    repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
    commit: 047de61354d955454437ee6304af018ac63341da
    path: Assets/Scripts/IKStepper.cs
    lines:
      - 352
      - 392
    sha256: d3735188c94704ea0529af5aabe64ab578f910d6fb90ab695676388d7d2544d7
    licence: NOASSERTION
    note: Step in IKStepper.cs
  - kind: code
    repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
    commit: 047de61354d955454437ee6304af018ac63341da
    path: Assets/Scripts/IKStepper.cs
    lines:
      - 399
      - 430
    sha256: dd37799b7160ca7b56605c7329e42ef4ecd6266e644b801f38f16fb676da4f66
    licence: NOASSERTION
    note: calculateDesiredPosition in IKStepper.cs
  - kind: code
    repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
    commit: 047de61354d955454437ee6304af018ac63341da
    path: Assets/Scripts/IKStepper.cs
    lines:
      - 437
      - 474
    sha256: fd32f11e8983ff8b768e6d058ff365f6af3ae26a406c70c7a4a1c8ef5acd956f
    licence: NOASSERTION
    note: findTargetOnSurface in IKStepper.cs
  - kind: code
    repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
    commit: 047de61354d955454437ee6304af018ac63341da
    path: Assets/Scripts/IKStepper.cs
    lines:
      - 476
      - 511
    sha256: 7f22a672e8ba7ae456a89e3f97f3fc930a8a81477834d3a6d7950bc406286516
    licence: NOASSERTION
    note: getLastResortTarget in IKStepper.cs
  - kind: code
    repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
    commit: 047de61354d955454437ee6304af018ac63341da
    path: Assets/Scripts/IKStepManager.cs
    lines:
      - 17
      - 23
    sha256: a6c0b92b676d6d37958e0e9f9af8c328560a54e03376a91787f517e2029cb2da
    licence: NOASSERTION
    note: DefaultExecutionOrder in IKStepManager.cs
implementations:
  - id: phils94-unity-procedural-ik-wall-walking-spider
    variant: Unity wall-walking spider
    repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
    commit: 047de61354d955454437ee6304af018ac63341da
    tech: C#
    licence: NOASSERTION
    summary: A Unity project in which a spider's legs are CCD IK chains whose targets stay planted until a step is needed; a stepper finds new foot positions by casting rays toward the surface and a manager steps the legs in alternating groups (an alternating tetrapod gait).
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepper.cs
        lines:
          - 197
          - 243
        sha256: 9d3314c2866c0c43c2f37232fc3fad4cd21931fe7bda1e38b738ec10a5d0df0e
        licence: NOASSERTION
        note: updateCasts in IKStepper.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepper.cs
        lines:
          - 244
          - 280
        sha256: de3401e28c6c786ca5b53a127d11e898f5c6ac1853ef5c52d92046cceafc205d
        licence: NOASSERTION
        note: getCast in IKStepper.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepper.cs
        lines:
          - 293
          - 345
        sha256: 84f9cddbda745b67473d2004b2b153125207d4f4b9c433d31ac7838310356ccb
        licence: NOASSERTION
        note: allowedToStep in IKStepper.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepper.cs
        lines:
          - 352
          - 392
        sha256: d3735188c94704ea0529af5aabe64ab578f910d6fb90ab695676388d7d2544d7
        licence: NOASSERTION
        note: Step in IKStepper.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepper.cs
        lines:
          - 399
          - 430
        sha256: dd37799b7160ca7b56605c7329e42ef4ecd6266e644b801f38f16fb676da4f66
        licence: NOASSERTION
        note: calculateDesiredPosition in IKStepper.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepper.cs
        lines:
          - 437
          - 474
        sha256: fd32f11e8983ff8b768e6d058ff365f6af3ae26a406c70c7a4a1c8ef5acd956f
        licence: NOASSERTION
        note: findTargetOnSurface in IKStepper.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepper.cs
        lines:
          - 476
          - 511
        sha256: 7f22a672e8ba7ae456a89e3f97f3fc930a8a81477834d3a6d7950bc406286516
        licence: NOASSERTION
        note: getLastResortTarget in IKStepper.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepManager.cs
        lines:
          - 17
          - 23
        sha256: a6c0b92b676d6d37958e0e9f9af8c328560a54e03376a91787f517e2029cb2da
        licence: NOASSERTION
        note: DefaultExecutionOrder in IKStepManager.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepManager.cs
        lines:
          - 66
          - 117
        sha256: bfdadeb232256222393a9c89ab62b7143954d3672451467907d90299d10da35a
        licence: NOASSERTION
        note: LateUpdate in IKStepManager.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepManager.cs
        lines:
          - 119
          - 172
        sha256: 54e35567f9d48ba120e4832b1988bb115a66ccda8eea4b5d4ebac6d0da8819e5
        licence: NOASSERTION
        note: QueueStepMode in IKStepManager.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepManager.cs
        lines:
          - 174
          - 215
        sha256: bacae5a176cd453a28e28e636d35358f343e7b8736585ddab12e44915abb9325
        licence: NOASSERTION
        note: AlternatingTetrapodGait in IKStepManager.cs
      - kind: code
        repo: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider
        commit: 047de61354d955454437ee6304af018ac63341da
        path: Assets/Scripts/IKStepManager.cs
        lines:
          - 217
          - 235
        sha256: 8c0710b5da22a1f72a84bf53f54911b4db80b26c4441d331fbae72868d911561
        licence: NOASSERTION
        note: calculateAverageStepTime in IKStepManager.cs
related:
  - animation.ccd-inverse-kinematics
  - animation.fabrik-inverse-kinematics
  - animation.two-bone-ik
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A body that moves by its own controller (walking on ground or walls). Several legs, each an IK chain from a hip to a foot with a tolerance. Collision geometry for finding foot placements. A gait pattern: which legs belong to which group.

## Reference mechanism

Each leg's foot target stays where it was placed while the body moves. Every frame the stepper asks whether this leg should step. It never starts a new step while one is in progress, and it stops stepping after the creature has stood still for a while so legs do not shuffle forever. Otherwise it steps if the current target is no longer on the ground, if the IK solver's error (how far the foot ends from the target) exceeds the chain's tolerance, which happens when the body has moved so far that the leg cannot reach, or if the target has come too close to the hip. To choose where to step, it predicts a desired position ahead of the body in the direction of motion, then casts rays from above and around that point toward the surface, falling back to further casts if the first ones miss, so feet land on walls and ledges. The step itself moves the target along an arc to the new position over a step time. The step manager decides when legs may step: in the alternating tetrapod gait it switches between two groups of legs on a timer equal to the group's average step time, and only legs in the current group that report they need to step actually move, which keeps at least half the legs planted.

## Data contract

Leg: IK chain (joints, tolerance), target {position, normal, grounded}, isStepping, step time, rest offset. Stepper: stepCheck(), calculateDesiredPosition(), findTargetOnSurface() returning a target or a last-resort target, Step(target). Manager: gait mode, groups A and B, nextSwitchTime.

## Implementation sequence

1. Give each leg an IK chain and a planted target; solve IK every frame toward the target.
2. Each frame, check per leg whether it needs a step: not grounded, IK error above tolerance, or too close to the hip; skip if already stepping or after standing still long enough.
3. Predict a desired foot position ahead of the body using its velocity.
4. Cast rays toward the surface around that point to find a real foothold; fall back to wider casts.
5. Let the gait manager allow only the current group to step; switch groups when their step time elapses.
6. Animate each step as an arc from the old to the new target over the step time.

## Pitfalls and failure modes

Stepping on distance alone makes feet slide when the body rotates in place; using IK error catches both. Without a group rule, all legs can lift at once and the body floats. Raycasts that start inside geometry return the wrong surface; start them above the expected surface along its normal. Legs that keep stepping while standing still look nervous; add the standing-still cut-off.

## Performance notes

Each leg costs an IK solve and, when stepping, a handful of raycasts; dozens of creatures are cheap. No numbers were measured for this card.

## Test vectors

With the body stationary, no leg steps after the standing-still timeout. Moving the body forward by more than the leg's reach makes the IK error exceed tolerance and triggers a step. In the tetrapod gait with 8 legs in two groups of 4, at most 4 legs are stepping at any time.

## Alternatives

Hand-authored walk cycles blended by speed look polished but do not adapt to terrain. Physics-based ragdoll locomotion adapts fully but is hard to control. Motion matching with foot IK fixes suits humanoids with mocap data.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: PhilS94/Unity-Procedural-IK-Wall-Walking-Spider (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.

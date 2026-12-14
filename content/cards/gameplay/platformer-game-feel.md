---
id: gameplay.platformer-game-feel
title: "Platformer game feel: forgiveness and tuning"
summary: Make a 2D platformer feel fair and responsive with tuned acceleration and gravity, variable jump height, coyote time, jump buffering and corner correction that nudges the player past ledge corners.
domain: gameplay
tags:
  - platformer
  - game-feel
  - coyote-time
  - jump-buffer
  - corner-correction
  - discovered-via-blueprintbin
status: draft
demo:
  id: jump
  animated: false
diagram:
  file: platformer-game-feel.svg
  alt: 'Outline of Platformer game feel: forgiveness and tuning. Left: the 6 steps of the implementation sequence in order, from "Move horizontally toward the input direction at RunAccel (scaled by AirMult in the air) and slow down at RunReduce when over the cap" to "On an upward collision, try nudging up to 4 pixels sideways before stopping the jump". Right: the implementation it describes: Celeste player controller (NoelFB/Celeste). Bottom: the main cost note.'
references:
  - kind: code
    repo: NoelFB/Celeste
    commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
    path: Source/Player/Player.cs
    lines:
      - 23
      - 33
    sha256: 22da1ce27a2cf58faa9e1d9dc510ea00fa7c79005f98b66e1201e8d64ee0a5a9
    licence: MIT
    note: Gravity in Player.cs
  - kind: code
    repo: NoelFB/Celeste
    commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
    path: Source/Player/Player.cs
    lines:
      - 48
      - 54
    sha256: 143126d4220d3967db59fa983f77b7385c65dc3cb3901a0a0ff3c9ff93e10c21
    licence: MIT
    note: JumpGraceTime in Player.cs
  - kind: code
    repo: NoelFB/Celeste
    commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
    path: Source/Player/Player.cs
    lines:
      - 68
      - 84
    sha256: 68101dbe6c0af114bb9ce153533a431dcfe12a5cdb48685a3d9f02df1543824d
    licence: MIT
    note: DashHJumpThruNudge in Player.cs
  - kind: code
    repo: NoelFB/Celeste
    commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
    path: Source/Player/Player.cs
    lines:
      - 263
      - 268
    sha256: d859a2dfaf9ef0475706a56e9c0d42a1474c01993ef45132db6f1d1b16864ab6
    licence: MIT
    note: normalHitbox in Player.cs
  - kind: code
    repo: NoelFB/Celeste
    commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
    path: Source/Player/Player.cs
    lines:
      - 1784
      - 1796
    sha256: 8931290042a4867bb78c322752f14cca9992d14a6d12eb6d3ba0f765fd2b9dfb
    licence: MIT
    note: SuperWallJump in Player.cs
  - kind: code
    repo: NoelFB/Celeste
    commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
    path: Source/Player/Player.cs
    lines:
      - 2583
      - 2606
    sha256: f67dbf0c26820e9c0b9a0dd07f32566efb943b6f9ce8db903d037dc003759c9d
    licence: MIT
    note: UpwardCornerCorrection in Player.cs
  - kind: code
    repo: NoelFB/Celeste
    commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
    path: Source/Player/Player.cs
    lines:
      - 3861
      - 3890
    sha256: fb062eb01b954dc68b149f0b117b24f59e2b22e92cfcd041a3c19a29a837384f
    licence: MIT
    note: RedDashUpdate in Player.cs
  - kind: code
    repo: NoelFB/Celeste
    commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
    path: Source/Player/Player.cs
    lines:
      - 3950
      - 3959
    sha256: c8ec2026ce269ccfb1e04ee78d1303fd85ec2afcd0785bdd941af30a84591ad4
    licence: MIT
    note: ConsumeBuffer in Player.cs
implementations:
  - id: noelfb-celeste
    variant: Celeste player controller
    repo: NoelFB/Celeste
    commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
    tech: C#
    licence: MIT
    summary: Maddy Thorson and Noel Berry's Celeste player class keeps its feel in plain constants (run acceleration, air control, gravity with a half-gravity band at the apex, jump grace time, variable jump time) and handles forgiveness in the movement code.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: NoelFB/Celeste
        commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
        path: Source/Player/Player.cs
        lines:
          - 23
          - 33
        sha256: 22da1ce27a2cf58faa9e1d9dc510ea00fa7c79005f98b66e1201e8d64ee0a5a9
        licence: MIT
        note: Gravity in Player.cs
      - kind: code
        repo: NoelFB/Celeste
        commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
        path: Source/Player/Player.cs
        lines:
          - 48
          - 54
        sha256: 143126d4220d3967db59fa983f77b7385c65dc3cb3901a0a0ff3c9ff93e10c21
        licence: MIT
        note: JumpGraceTime in Player.cs
      - kind: code
        repo: NoelFB/Celeste
        commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
        path: Source/Player/Player.cs
        lines:
          - 68
          - 84
        sha256: 68101dbe6c0af114bb9ce153533a431dcfe12a5cdb48685a3d9f02df1543824d
        licence: MIT
        note: DashHJumpThruNudge in Player.cs
      - kind: code
        repo: NoelFB/Celeste
        commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
        path: Source/Player/Player.cs
        lines:
          - 263
          - 268
        sha256: d859a2dfaf9ef0475706a56e9c0d42a1474c01993ef45132db6f1d1b16864ab6
        licence: MIT
        note: normalHitbox in Player.cs
      - kind: code
        repo: NoelFB/Celeste
        commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
        path: Source/Player/Player.cs
        lines:
          - 1784
          - 1796
        sha256: 8931290042a4867bb78c322752f14cca9992d14a6d12eb6d3ba0f765fd2b9dfb
        licence: MIT
        note: SuperWallJump in Player.cs
      - kind: code
        repo: NoelFB/Celeste
        commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
        path: Source/Player/Player.cs
        lines:
          - 2583
          - 2606
        sha256: f67dbf0c26820e9c0b9a0dd07f32566efb943b6f9ce8db903d037dc003759c9d
        licence: MIT
        note: UpwardCornerCorrection in Player.cs
      - kind: code
        repo: NoelFB/Celeste
        commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
        path: Source/Player/Player.cs
        lines:
          - 3861
          - 3890
        sha256: fb062eb01b954dc68b149f0b117b24f59e2b22e92cfcd041a3c19a29a837384f
        licence: MIT
        note: RedDashUpdate in Player.cs
      - kind: code
        repo: NoelFB/Celeste
        commit: 1b0ce45c75e05649ae91b44a8bb6b196684e4352
        path: Source/Player/Player.cs
        lines:
          - 3950
          - 3959
        sha256: c8ec2026ce269ccfb1e04ee78d1303fd85ec2afcd0785bdd941af30a84591ad4
        licence: MIT
        note: ConsumeBuffer in Player.cs
related:
  - physics.character-controller
  - camera.platformer-camera
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A kinematic player with integer pixel collision against solids, read once per fixed update. Input with a short buffer on the jump button so a press can be remembered for a few frames.

## Reference mechanism

Celeste keeps its tuning in constants near the top of Player.cs: maximum run speed 90 px/s reached with acceleration 1000 and slowed with 400, air control scaled by 0.65, gravity 900 px/s squared with a normal maximum fall of 160 and a faster fall of 240 when holding down. Near the top of a jump, while the vertical speed is within 40 px/s of zero and jump is held, gravity is halved, which gives a floaty apex without slowing the whole jump. A jump sets vertical speed to -105 and adds 40 px/s in the facing direction; holding jump keeps the upward speed at the take-off value for up to 0.2 s, so a tap gives a short hop and a hold a full jump. JumpGraceTime of 0.1 s lets a jump start shortly after walking off a ledge (coyote time). Jump presses are buffered by the input layer, so a press slightly before landing still jumps; when nothing can use the press, the code consumes the buffer so it does not fire later by surprise. When the head bumps a ceiling while moving up, the code tries moving the player up to 4 pixels sideways (in the direction of travel, or both ways when not moving horizontally) and continues the jump if that spot is free.

## Data contract

Constants in pixels and seconds: MaxRun 90, RunAccel 1000, RunReduce 400, AirMult 0.65, Gravity 900, HalfGravThreshold 40, MaxFall 160, FastMaxFall 240, JumpSpeed -105, JumpHBoost 40, VarJumpTime 0.2, JumpGraceTime 0.1, UpwardCornerCorrection 4, WallSpeedRetentionTime 0.06. State: speed, grace timer, variable-jump timer, buffered jump input.

## Implementation sequence

1. Move horizontally toward the input direction at RunAccel (scaled by AirMult in the air) and slow down at RunReduce when over the cap.
2. Apply gravity, halved inside the apex band while jump is held, and clamp fall speed.
3. Refill the grace timer while grounded and count it down in the air; allow a jump while it is positive.
4. On jump, set vertical speed and add the horizontal boost, start the variable-jump timer, and hold the upward speed while the button stays down and the timer runs.
5. Read jump through a short input buffer and consume it when it is used or cannot be.
6. On an upward collision, try nudging up to 4 pixels sideways before stopping the jump.

## Pitfalls and failure modes

Coyote time without clearing the grace timer on jump allows a double jump. A jump buffer that is never consumed fires a jump long after the press. Corner correction that searches both directions while moving sideways can pull the player backwards onto ledges. Tuning in frames instead of seconds breaks when the update rate changes; Celeste's constants are per second and it runs at a fixed 60 Hz.

## Performance notes

All of this is a handful of comparisons per frame. No numbers were measured for this card.

## Test vectors

Tap jump, released at once, no half gravity: apex height 105 squared / (2 * 900) = about 6.1 px. Full hold: 0.2 s at 105 px/s (21 px), then 105 to 40 px/s at 900 (about 5.2 px), then 40 to 0 at 450 (about 1.8 px), about 28 px in total. A 60 Hz step that updates speed before position lands a little lower, about 5.3 px and 23.8 px, which is what this card's render measures. A player who walks off a ledge and presses jump 0.08 s later still jumps; at 0.12 s they do not.

## Alternatives

Physics-driven controllers with forces and friction feel weightier but are harder to make precise. Jump arcs defined by height and time to apex (deriving gravity and jump speed from them) make tuning more intuitive than raw constants. Rollback-friendly controllers keep all of this state in a small struct so it can be saved and restored.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: NoelFB/Celeste (MIT), read at the pinned commits above. This card is the registry's own description of that code.

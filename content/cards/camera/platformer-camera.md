---
id: camera.platformer-camera
title: 2D platformer camera follow modes
summary: "Five ways to make a 2D camera follow a platformer character: lock on, clamp to the map, smooth chase, level out only on landing, and push only when the player leaves a box."
domain: camera
tags:
  - camera
  - 2d
  - platformer
  - follow
  - discovered-via-blueprintbin
status: draft
diagram:
  file: platformer-camera.svg
  alt: 'Outline of 2D platformer camera follow modes. Left: the 6 steps of the implementation sequence in order, from "Keep the camera as target plus screen offset so modes can change either independently" to "Add a dead-zone box for exploration-heavy games". Right: the implementation it describes: raylib camera platformer example (raysan5/raylib). Bottom: the main cost note.'
references:
  - kind: code
    repo: raysan5/raylib
    commit: 1afdde72024e1baa55a7564c32ba140811d0188e
    path: examples/core/core_2d_camera_platformer.c
    lines:
      - 21
      - 38
    sha256: f060b6a70d69d3331414620ef968715469f05a03718dfa910c43ebefca076dab
    licence: Zlib
    note: PLAYER_HOR_SPD in core_2d_camera_platformer.c
  - kind: code
    repo: raysan5/raylib
    commit: 1afdde72024e1baa55a7564c32ba140811d0188e
    path: examples/core/core_2d_camera_platformer.c
    lines:
      - 53
      - 102
    sha256: ba99ce5132a04c5838b20c3c913effe96d1850adb292c30b1ca2ef89ef0e9f8c
    licence: Zlib
    note: cameraUpdaters in core_2d_camera_platformer.c
  - kind: code
    repo: raysan5/raylib
    commit: 1afdde72024e1baa55a7564c32ba140811d0188e
    path: examples/core/core_2d_camera_platformer.c
    lines:
      - 105
      - 157
    sha256: c29e6cbb08cb57baea55490a5d3ca6a82bc2d19b84267ff008cac275dcd40440
    licence: Zlib
    note: BeginMode2D in core_2d_camera_platformer.c
  - kind: code
    repo: raysan5/raylib
    commit: 1afdde72024e1baa55a7564c32ba140811d0188e
    path: examples/core/core_2d_camera_platformer.c
    lines:
      - 169
      - 210
    sha256: 160173be0dd5aab80dcbe7dee41c32323105d6ae22871cc3eee7ded0a9dbefd3
    licence: Zlib
    note: UpdatePlayer in core_2d_camera_platformer.c
  - kind: code
    repo: raysan5/raylib
    commit: 1afdde72024e1baa55a7564c32ba140811d0188e
    path: examples/core/core_2d_camera_platformer.c
    lines:
      - 212
      - 234
    sha256: f994975cb8b208b5e2f5bcd42a580c0c7c70135ba601ba596358c3eafcf3f0c6
    licence: Zlib
    note: GetWorldToScreen2D in core_2d_camera_platformer.c
  - kind: code
    repo: raysan5/raylib
    commit: 1afdde72024e1baa55a7564c32ba140811d0188e
    path: examples/core/core_2d_camera_platformer.c
    lines:
      - 236
      - 251
    sha256: ed253d66db29c4db6f53ae32874dfd1c7f22ef2fa63958b1fb544453ef80ae02
    licence: Zlib
    note: minEffectLength in core_2d_camera_platformer.c
  - kind: code
    repo: raysan5/raylib
    commit: 1afdde72024e1baa55a7564c32ba140811d0188e
    path: examples/core/core_2d_camera_platformer.c
    lines:
      - 253
      - 293
    sha256: 877f26b5238fe0f8178d181ae7ae1f08a24e8856698587d2e563d1c76b22f20f
    licence: Zlib
    note: evenOutTarget in core_2d_camera_platformer.c
  - kind: code
    repo: raysan5/raylib
    commit: 1afdde72024e1baa55a7564c32ba140811d0188e
    path: examples/core/core_2d_camera_platformer.c
    lines:
      - 295
      - 307
    sha256: 053ea010a2de88fff1370880c55f570c969524dcfcf94aeb2fb8636812356ed7
    licence: Zlib
    note: GetScreenToWorld2D in core_2d_camera_platformer.c
implementations:
  - id: raysan5-raylib
    variant: raylib camera platformer example
    repo: raysan5/raylib
    commit: 1afdde72024e1baa55a7564c32ba140811d0188e
    tech: C
    licence: Zlib
    summary: A single-file raylib example that swaps between five camera update functions at run time over the same jumping player, which makes the differences easy to see.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: raysan5/raylib
        commit: 1afdde72024e1baa55a7564c32ba140811d0188e
        path: examples/core/core_2d_camera_platformer.c
        lines:
          - 21
          - 38
        sha256: f060b6a70d69d3331414620ef968715469f05a03718dfa910c43ebefca076dab
        licence: Zlib
        note: PLAYER_HOR_SPD in core_2d_camera_platformer.c
      - kind: code
        repo: raysan5/raylib
        commit: 1afdde72024e1baa55a7564c32ba140811d0188e
        path: examples/core/core_2d_camera_platformer.c
        lines:
          - 53
          - 102
        sha256: ba99ce5132a04c5838b20c3c913effe96d1850adb292c30b1ca2ef89ef0e9f8c
        licence: Zlib
        note: cameraUpdaters in core_2d_camera_platformer.c
      - kind: code
        repo: raysan5/raylib
        commit: 1afdde72024e1baa55a7564c32ba140811d0188e
        path: examples/core/core_2d_camera_platformer.c
        lines:
          - 105
          - 157
        sha256: c29e6cbb08cb57baea55490a5d3ca6a82bc2d19b84267ff008cac275dcd40440
        licence: Zlib
        note: BeginMode2D in core_2d_camera_platformer.c
      - kind: code
        repo: raysan5/raylib
        commit: 1afdde72024e1baa55a7564c32ba140811d0188e
        path: examples/core/core_2d_camera_platformer.c
        lines:
          - 169
          - 210
        sha256: 160173be0dd5aab80dcbe7dee41c32323105d6ae22871cc3eee7ded0a9dbefd3
        licence: Zlib
        note: UpdatePlayer in core_2d_camera_platformer.c
      - kind: code
        repo: raysan5/raylib
        commit: 1afdde72024e1baa55a7564c32ba140811d0188e
        path: examples/core/core_2d_camera_platformer.c
        lines:
          - 212
          - 234
        sha256: f994975cb8b208b5e2f5bcd42a580c0c7c70135ba601ba596358c3eafcf3f0c6
        licence: Zlib
        note: GetWorldToScreen2D in core_2d_camera_platformer.c
      - kind: code
        repo: raysan5/raylib
        commit: 1afdde72024e1baa55a7564c32ba140811d0188e
        path: examples/core/core_2d_camera_platformer.c
        lines:
          - 236
          - 251
        sha256: ed253d66db29c4db6f53ae32874dfd1c7f22ef2fa63958b1fb544453ef80ae02
        licence: Zlib
        note: minEffectLength in core_2d_camera_platformer.c
      - kind: code
        repo: raysan5/raylib
        commit: 1afdde72024e1baa55a7564c32ba140811d0188e
        path: examples/core/core_2d_camera_platformer.c
        lines:
          - 253
          - 293
        sha256: 877f26b5238fe0f8178d181ae7ae1f08a24e8856698587d2e563d1c76b22f20f
        licence: Zlib
        note: evenOutTarget in core_2d_camera_platformer.c
      - kind: code
        repo: raysan5/raylib
        commit: 1afdde72024e1baa55a7564c32ba140811d0188e
        path: examples/core/core_2d_camera_platformer.c
        lines:
          - 295
          - 307
        sha256: 053ea010a2de88fff1370880c55f570c969524dcfcf94aeb2fb8636812356ed7
        licence: Zlib
        note: GetScreenToWorld2D in core_2d_camera_platformer.c
related:
  - camera.third-person-camera
  - animation.critically-damped-spring
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The player's movement and physics. The camera reads position and on-ground state and never moves the player."
  - "Level bounds data, which the clamping mode reads as given."
---

## Inputs and assumptions

A 2D camera described by a target (the world point it looks at), an offset (where that point appears on screen), zoom and rotation. A player position updated each frame. The bounds of the level, for the clamping mode.

## Reference mechanism

The raylib example keeps one Camera2D and an array of update functions, cycled with a key.

Centre: target = player position and offset = half the screen, so the player stays dead centre.

Centre inside map: as centre, but it computes the bounding box of every level piece, projects its corners to the screen, and shifts the offset whenever an edge of the level would come inside the screen, so the view never shows beyond the map.

Smooth follow: the target moves towards the player at a speed of 0.8 times the remaining distance per second, never slower than 30 units per second, and only when the gap is more than 10 units. This gives an exponential-looking catch-up without overshoot.

Even out on landing: the camera follows the player horizontally at once, but only changes height when the player lands on a platform at a new height, then moves vertically at a fixed 700 units per second until it reaches the new level. Jumps alone do not move the camera vertically.

Player bounds push: an invisible box covering the middle 20% of the screen in each axis; while the player stays inside it the camera does not move, and when the player crosses an edge the camera is pushed by exactly the overshoot.

## Data contract

Per frame: camera (target, offset, zoom), player position and on-ground state, level bounds, frame delta, screen size. Each mode is a function that only writes the camera. Constants in the example: smooth follow 0.8 fraction, minimum speed 30, dead zone 10; landing speed 700; push box 20% of the screen.

## Implementation sequence

1. Keep the camera as target plus screen offset so modes can change either independently.
2. Implement hard follow first as the baseline.
3. Add map clamping by projecting the level bounds to screen space and correcting the offset.
4. Add smoothing: move towards the player at a speed proportional to the distance, with a floor speed and a small dead zone.
5. For platformers, separate the axes: follow x continuously and only re-target y when the player lands.
6. Add a dead-zone box for exploration-heavy games.
7. Expose the modes behind a switch to tune them with real level layouts.

## Pitfalls and failure modes

Proportional smoothing written as a fixed fraction per frame depends on frame rate; the example scales by delta time. The landing mode keeps state in function-level statics, which breaks with two cameras or split screen. Clamping fails when the level is smaller than the screen in one axis, because both edges cannot be satisfied. Zoom changes move the projected bounds, so clamping must run after zoom is applied. Vertical following during jumps makes many players feel sick, which is what the landing mode avoids.

## Performance notes

Each mode is a handful of arithmetic per frame; the clamping mode loops over level pieces to find bounds, which could be cached for static levels. No measured numbers were taken for this card.

## Test vectors

Smooth follow, gap 100 units, delta 1/60 s: speed = max(0.8 x 100, 30) = 80, the target moves 80/60 = 1.33 units towards the player. Gap 20: speed max(16, 30) = 30, moves 0.5 units. Gap 8: inside the 10-unit dead zone, no movement. Push box on an 800 x 450 screen: box spans x 320 to 480 and y 180 to 270 in screen space.

## Alternatives

Spring-damper smoothing (critically damped) gives smoother starts and stops. Look-ahead cameras lead in the direction of movement. Hand-placed camera zones per room, common in metroidvanias, override automatic modes.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: raysan5/raylib (Zlib), read at the pinned commits above. This card is the registry's own description of that code.

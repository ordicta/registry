---
id: rendering.camera-facing-billboard-sprites
title: "Painted sprites standing in a 3D scene as upright billboards"
summary: "Stand 2D character sprites in a 3D world on upright quads that turn to face the camera, choose left or right facing art from the direction on screen, and mirror it when only one side exists."
domain: rendering
tags:
  - billboard
  - sprites
  - 2-5d
  - three-js
  - facing
  - discovered-via-game-dna
status: draft
diagram:
  file: camera-facing-billboard-sprites.svg
  alt: "Outline of Painted sprites standing in a 3D scene as upright billboards. Left: the 5 steps of the implementation sequence in order, from \"Load sprite sources and create upright quads anchored at the feet\" to \"Advance animation and draw\". Right: the implementation it describes: Game DNA billboard sprites module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/billboard-sprites-3d/module/billboard-sprites-3d.js"
    lines: [276, 290]
    sha256: 1ed8ddef99291e9713cae1b8f0dde65cbef06150486ee6bc00775c2195e2b7c0
    licence: MIT
    note: "Choosing the frame set and whether to mirror it, from the wanted side, the source's native facing and whether mirroring is allowed."
implementations:
  - id: lucemia-game-dna-billboard-sprites
    variant: "Game DNA billboard sprites module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A browser module for three.js that loads painted sprite sheets or canvases, anchors feet on floors or tile tops, picks idle, walk, attack and down frames, turns quads toward the camera around the vertical axis, handles light direction when mirroring painted art, and exposes anchors for HUD elements."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/billboard-sprites-3d/module/billboard-sprites-3d.js"
        lines: [262, 275]
        sha256: 00b0d7a36b4f6307e21b06d266e8d7cf58d156a289036d5dce3d64b6a99a43df
        licence: MIT
        note: "Deciding which side a sprite should face from its target or movement, measured on screen, with a dead zone."
related:
  - rendering.particle-system-emitters
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

A 3D scene with a camera, sprite art for characters with frames for animations, and world positions on the ground. Sprites may have art for both sides or only one side.

## Reference mechanism

Each sprite is a quad whose feet sit at its ground position. Each frame the quad rotates around the vertical axis so it faces the camera, while staying upright, which keeps characters from tilting when the camera looks down.

The side the character faces is chosen from its target if it has one, otherwise from its movement direction. The direction is converted to a horizontal screen direction, and the side changes only when that screen offset is larger than a dead zone, which stops flicker when moving straight toward or away from the camera. During knockback or lunges the previous side is kept.

If the wanted side matches the art's native facing, that art is used. If the other side has its own art, it is used. Otherwise the native art is mirrored, unless mirroring is forbidden, for example when painted lighting must stay from one side. Animation frames are chosen from idle, walk, one-shot actions and downed states.

## Data contract

Inputs: sprite sources, positions, movement, targets, camera. Settings: dead zone, mirror policy, filtering. State: side, animation and timers per sprite. Output: quads in the scene and anchor points.

## Implementation sequence

1. Load sprite sources and create upright quads anchored at the feet.
2. Each frame, rotate quads about the vertical axis toward the camera.
3. Decide the wanted side from target or movement on screen, with a dead zone.
4. Pick the frame set and mirror flag for that side.
5. Advance animation and draw.

## Pitfalls and failure modes

Full billboards that tilt toward the camera make characters lean. Mirroring painted art reverses its lighting. Changing sides when the screen offset is near zero causes flicker. Transparent sprite edges can show sorting artefacts; use alpha test or sorted transparency.

## Performance notes

One quad per sprite. Texture uploads happen once per source.

## Test vectors

A sprite keeps its feet on the ground when the camera tilts. Moving right on screen shows the right-facing art. A source with mirroring forbidden keeps its native side.

## Alternatives

Eight-direction sprite sheets avoid mirroring and show front and back views. Full 3D characters avoid billboards entirely.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

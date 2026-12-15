---
id: animation.scripted-cutscene-staging
title: "Scripted cutscenes staged in the game world"
summary: "Stage a scene inside the running game from a short script: characters walk to points with frames that advance with distance, route around obstacles, the camera frames actors, emotes and lines appear, and skipping jumps to each end state."
domain: animation
tags:
  - cutscenes
  - scripting
  - staging
  - camera
  - dialogue
  - discovered-via-game-dna
status: draft
diagram:
  file: scripted-cutscene-staging.svg
  alt: "Outline of Scripted cutscenes staged in the game world. Left: the 5 steps of the implementation sequence in order, from \"Read the next command\" to \"On skip, apply end states in order\". Right: the implementation it describes: Game DNA scripted-cutscenes module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/scripted-cutscenes/module/scripted-cutscenes.js"
    lines: [207, 212]
    sha256: e018ce17becfd062a19e8cff40dfb2603b90b9a77c98d22dfccf11695339b6af
    licence: MIT
    note: "Sending an actor around obstacles on its way to a point, used when the game supplies a solidity test and a tile size."
implementations:
  - id: lucemia-game-dna-scripted-cutscenes
    variant: "Game DNA scripted-cutscenes module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module implementing this technique, with drawing, input and deterministic timing driven by the game's own updates."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/scripted-cutscenes/module/scripted-cutscenes.js"
        lines: [207, 212]
        sha256: e018ce17becfd062a19e8cff40dfb2603b90b9a77c98d22dfccf11695339b6af
        licence: MIT
        note: "Sending an actor around obstacles on its way to a point, used when the game supplies a solidity test and a tile size."
related:
  - ui.typewriter-dialogue-box
  - camera.virtual-camera-rigs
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

A script of commands, actors in the world, optional solidity checks and the camera.

## Reference mechanism

Commands move actors, show lines, show emotes, move the camera, wait and call game functions. Dialogue is divided into pages without regard to the viewport, which keeps the timing consistent at every size, and letters appear at a steady speed with short pauses after punctuation.

Actors walk to points with walk frames that advance with the distance covered, and face their path. When the game provides a solidity test and a tile size, an actor whose direct route is blocked walks around the obstacles instead.

Camera commands frame one actor, a point between two actors, or a list of actors, moving the centre as little as possible so every framed sprite is inside the visible stage between the letterbox bars.

Skipping applies every remaining command's end state in order, firing calls once but not replaying cues and lines.

## Data contract

Inputs: script, actors, solidity, camera. Settings: walk speed, text speed, bars. State: command pointer, actor paths, camera. Output: staged scene.

## Implementation sequence

1. Read the next command.
2. Move actors along paths or routes.
3. Show lines and emotes.
4. Frame actors with the camera.
5. On skip, apply end states in order.

## Pitfalls and failure modes

Walk frames tied to time slide on the ground. Skipping that replays calls can trigger events twice. Page splits that depend on size change timing.

## Performance notes

Small updates per frame.

## Test vectors

An actor walks around a wall to its point. The camera frames two actors. Skipping ends with actors at their final positions.

## Alternatives

Pre-rendered cutscenes. Timeline editors.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

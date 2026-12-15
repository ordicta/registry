---
id: rendering.webgl-post-overlay-for-2d-canvas
title: "WebGL post-processing overlay for games drawn on a 2D canvas"
summary: "Add post-processing to a game drawn on a 2D canvas: lay a WebGL canvas over it in the same box without capturing pointer events, upload the game canvas each frame, run passes such as bloom or grading, and fall back if WebGL fails."
domain: rendering
tags:
  - post-processing
  - webgl
  - canvas
  - overlay
  - effects
  - discovered-via-game-dna
status: draft
diagram:
  file: webgl-post-overlay-for-2d-canvas.svg
  alt: "Outline of WebGL post-processing overlay for games drawn on a 2D canvas. Left: the 5 steps of the implementation sequence in order, from \"Create the overlay canvas and match its layout\" to \"Fall back to the plain canvas if WebGL fails\". Right: the implementation it describes: Game DNA webgl-post module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/webgl-post/module/webgl-post.js"
    lines: [416, 430]
    sha256: 7babb44c096c456e091e2c505109dcc5c010c7620e0aefcedcff354960d62d8c
    licence: MIT
    note: "Uploading the game canvas as a texture: choosing nearest or linear filtering and copying the canvas pixels."
implementations:
  - id: lucemia-game-dna-webgl-post
    variant: "Game DNA webgl-post module"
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
        path: "elements/webgl-post/module/webgl-post.js"
        lines: [416, 430]
        sha256: 7babb44c096c456e091e2c505109dcc5c010c7620e0aefcedcff354960d62d8c
        licence: MIT
        note: "Uploading the game canvas as a texture: choosing nearest or linear filtering and copying the canvas pixels."
related:
  - rendering.mip-chain-bloom
  - rendering.lut-colour-grading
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

The game's own state, input and update loop; the module adds the technique on top without changing the game's rules unless noted.

## Reference mechanism

The game keeps drawing to its 2D canvas as before. A WebGL canvas is placed over it, matching its content box, at device resolution, with pointer events disabled so input reaches the game.

Each frame the game canvas is uploaded into a texture, flipped vertically to match WebGL coordinates, with nearest or linear filtering depending on the sampling mode. Extra inputs such as depth or light masks can be uploaded from host canvases.

Passes are drawn in order, each reading the previous result, with uniforms from the current state. Rendering is requested after the current task so call order around the game's draw does not matter. If WebGL is unavailable, a no-op instance leaves the game canvas visible, and context loss is handled.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Create the overlay canvas and match its layout.
2. Upload the game canvas as a texture.
3. Run the passes in order.
4. Present the result on the overlay.
5. Fall back to the plain canvas if WebGL fails.

## Pitfalls and failure modes

Layout drift leaves the overlay misaligned. Uploading every frame costs bandwidth. Premultiplied alpha can darken edges.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

The overlay lines up with the game canvas. Clicks reach the game. Without WebGL the game still shows.

## Alternatives

Drawing effects directly in 2D. Engine post-processing stacks.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

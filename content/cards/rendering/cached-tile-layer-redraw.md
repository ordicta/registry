---
id: rendering.cached-tile-layer-redraw
title: "Caching tile layers into textures and redrawing only when needed"
summary: "Draw a static tile map once into its own texture or canvas, then draw that cached layer each frame with the camera transform instead of redrawing every tile; when tiles change, redraw into the layer's own target in its own pixel space."
domain: rendering
tags:
  - tiles
  - caching
  - tilemap
  - render-target
  - littlejs
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: cached-tile-layer-redraw.svg
  alt: "Outline of Caching tile layers into textures and redrawing only when needed. Left: the 5 steps of the implementation sequence in order, from \"Create a layer with its own target\" to \"End the redraw and restore settings\". Right: the implementation it describes: LittleJS TileLayer (KilledByAPixel/LittleJS). Bottom: the main cost note."
references:
  - kind: code
    repo: KilledByAPixel/LittleJS
    commit: cee5e5254e9f2c3bdffc9aae25b8e6bca260d45f
    path: "src/engineTileLayer.js"
    lines: [1119, 1140]
    sha256: 6c2ea932c20468a5251116f0e170e11481f86c3058eda24abf07aa314c511a08
    licence: MIT
    note: "Starting a layer redraw: saving the current render settings and target, and drawing plain tiles into the layer."
implementations:
  - id: littlejs-tilelayer
    variant: "LittleJS TileLayer"
    repo: KilledByAPixel/LittleJS
    commit: cee5e5254e9f2c3bdffc9aae25b8e6bca260d45f
    tech: "JavaScript, Canvas 2D, WebGL"
    licence: MIT
    summary: "A tile layer that renders its tiles into its own canvas or WebGL texture and redraws into it between redraw start and end calls."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: KilledByAPixel/LittleJS
        commit: cee5e5254e9f2c3bdffc9aae25b8e6bca260d45f
        path: "src/engineTileLayer.js"
        lines: [1119, 1140]
        sha256: 6c2ea932c20468a5251116f0e170e11481f86c3058eda24abf07aa314c511a08
        licence: MIT
        note: "Starting a layer redraw: saving the current render settings and target, and drawing plain tiles into the layer."
related:
  - terrain.map-tile-streaming
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

A tile layer stores tile data and owns a drawing target, a canvas or a WebGL texture, in the layer's own pixel space. The tiles are drawn into that target once, and each frame the cached layer is drawn to the screen with the camera position, scale and angle applied.

When tiles change, a redraw starts. The current render settings and render target are saved, the target switches to the layer, and tiles are drawn plain; any shader belonging to the layer applies later when the layer itself is drawn. The layer can be cleared first. A redraw started inside another pass, such as a shadow map pass, draws the tiles in colour and restores that target afterwards. Ending the redraw restores the saved settings.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Create a layer with its own target.
2. Draw all tiles into the target once.
3. Each frame draw the cached layer with the camera transform.
4. On change, save settings, switch to the layer target and redraw tiles.
5. End the redraw and restore settings.

## Pitfalls and failure modes

Redrawing every frame loses the benefit. Forgetting to restore the previous target breaks later drawing. Large layers use much texture memory.

## Performance notes

Drawing cost per frame is one textured quad per layer instead of one draw per tile.

## Test vectors

Moving the camera does not redraw tiles. Changing one tile triggers a redraw.

## Alternatives

Drawing tiles every frame with culling. Chunked tile caches.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: KilledByAPixel/LittleJS (MIT), read at the pinned commit above. This card is the registry's own description of that code.

---
id: rendering.integer-pixel-scaling
title: "Integer scaling for sharp pixel-art canvases"
summary: "Draw a low-resolution pixel-art canvas at native size and scale it up by a whole number that fits the window, in device pixels, so every game pixel is an equal square; use a fractional fit only when the window is smaller than the canvas."
domain: rendering
tags:
  - pixel-art
  - scaling
  - integer-scale
  - canvas
  - display
  - discovered-via-game-dna
status: draft
diagram:
  file: integer-pixel-scaling.svg
  alt: "Outline of Integer scaling for sharp pixel-art canvases. Left: the 6 steps of the implementation sequence in order, from \"Read native size, available area and device pixel ratio\" to \"Map pointer positions to game pixels\". Right: the implementation it describes: Game DNA pixel scaler module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/pixel-scaler/module/pixel-scaler.js"
    lines: [190, 200]
    sha256: a66a3714427bd4ffcf11d853b708d2414f6ae82635f1108334b5a5e64a3d4198
    licence: MIT
    note: "Choosing the scale: whole-number fit from available device pixels, maximum scale, and fractional fallback when the window is smaller than the native size."
implementations:
  - id: lucemia-game-dna-pixel-scaler
    variant: "Game DNA pixel scaler module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that wraps a canvas, computes layout on resize, device pixel ratio changes and fullscreen, centres the canvas, draws optional borders or CRT effects, places a fullscreen button, and converts pointer positions between screen and game coordinates."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/pixel-scaler/module/pixel-scaler.js"
        lines: [190, 200]
        sha256: a66a3714427bd4ffcf11d853b708d2414f6ae82635f1108334b5a5e64a3d4198
        licence: MIT
        note: "Choosing the scale from available device pixels, maximum scale and fractional fallback."
related:
  - rendering.edge-adaptive-upscaling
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

A canvas with a fixed native width and height, the available page area, and the device pixel ratio. Pixel art should be drawn without smoothing.

## Reference mechanism

The available width and height are converted to device pixels. The largest whole number scale that fits both dimensions is chosen, optionally capped by a maximum. The canvas is displayed at native size times that scale divided by the device pixel ratio, and centred. Image smoothing is turned off.

If the window is smaller than the native size, the canvas is shrunk to fit rather than overflowing. On phones, a fractional fit may be used when the integer scale would be below 2 and the fractional fit is larger. Layout is recomputed on resize, device pixel ratio change and fullscreen change.

Pointer coordinates are converted from screen space to game pixels using the displayed rectangle.

## Data contract

Inputs: canvas, native size, container, device pixel ratio. Settings: mode, fill, maximum scale, border, CRT. State: current scale and displayed rectangle. Output: styled canvas and coordinate mapping.

## Implementation sequence

1. Read native size, available area and device pixel ratio.
2. Compute available device pixels.
3. Choose the largest fitting whole scale, with caps and fallbacks.
4. Set the displayed size and centre the canvas.
5. Recompute on resize, pixel ratio and fullscreen changes.
6. Map pointer positions to game pixels.

## Pitfalls and failure modes

CSS scaling by fractional factors makes some pixels wider than others. Ignoring device pixel ratio gives blurry output on high-density screens. Smoothing enabled blurs pixels. Pointer mapping that ignores borders gives wrong coordinates.

## Performance notes

Layout runs only on changes. Scaling is done by the browser.

## Test vectors

A 320 by 180 canvas in a 1280 by 720 window scales by 4. A window slightly smaller uses the next lower whole scale. A window smaller than native shrinks to fit.

## Alternatives

Fractional scaling fills the screen but makes uneven pixels. Shader upscalers smooth edges while keeping detail.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

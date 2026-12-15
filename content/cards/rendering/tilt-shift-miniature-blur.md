---
id: rendering.tilt-shift-miniature-blur
title: "Tilt-shift blur that makes levels look like miniatures"
summary: "Keep a horizontal band of the finished picture sharp and blur above and below it more with distance from the band, using a downsampled blur whose radius follows a smooth ramp, so a top-down level reads like a small model on a table."
domain: rendering
tags:
  - tilt-shift
  - blur
  - depth-of-field
  - post-process
  - miniature
  - discovered-via-game-dna
status: draft
diagram:
  file: tilt-shift-miniature-blur.svg
  alt: "Outline of Tilt-shift blur that makes levels look like miniatures. Left: the 5 steps of the implementation sequence in order, from \"Compute each pixel's distance from the band\" to \"Composite sharp and blurred, keeping the band and HUD sharp\". Right: the implementation it describes: Game DNA tilt-shift module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/tilt-shift/module/tilt-shift.js"
    lines: [50, 60]
    sha256: f90345471ace488d13ecb65c96f4e37a5752c01b16a45e4f9d25f24894bce869
    licence: MIT
    note: "Distance from the focus band, by rows or by a depth map, and the smooth ramp that sets the blur amount outside the band."
implementations:
  - id: lucemia-game-dna-tilt-shift
    variant: "Game DNA tilt-shift module"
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
        path: "elements/tilt-shift/module/tilt-shift.js"
        lines: [50, 60]
        sha256: f90345471ace488d13ecb65c96f4e37a5752c01b16a45e4f9d25f24894bce869
        licence: MIT
        note: "Distance from the focus band, by rows or by a depth map, and the smooth ramp that sets the blur amount outside the band."
related:
  - rendering.depth-of-field-hexagonal-bokeh
  - rendering.dual-kawase-blur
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

The finished frame, band position and size, optional depth map, HUD rectangles and game clock.

## Reference mechanism

The distance from the focus band is measured for each pixel. In row mode it is the distance from a horizontal line, optionally tilted by a normal. In depth mode it is the difference between a depth value supplied by the game and the focus depth.

The blur amount is zero inside the band's half width, then rises with a smoothstep ramp over a falloff distance until it reaches full blur.

The effect runs as passes on a post-process chain: a masked downsample, horizontal and vertical Gaussian blurs whose radius grows with the blur amount, and a composite that mixes the sharp picture and the blurred one by the blur amount, keeping the band pixel-exact. Colours can be lifted slightly. HUD pixels are kept sharp with a mask. The band can follow a target with a damped spring or move over time.

## Data contract

Inputs: frame, band, depth, HUD mask. Settings: band width, falloff, maximum radius, colour lift. State: band position and spring. Output: blurred frame.

## Implementation sequence

1. Compute each pixel's distance from the band.
2. Turn it into a blur amount with the ramp.
3. Downsample the frame.
4. Blur horizontally and vertically with radius by amount.
5. Composite sharp and blurred, keeping the band and HUD sharp.

## Pitfalls and failure modes

Blurring the HUD makes it unreadable. Hard transitions between sharp and blurred look wrong. Large blurs at full resolution are costly.

## Performance notes

Blur runs at reduced resolution.

## Test vectors

Pixels inside the band are unchanged. Pixels far above or below are blurred. HUD pixels stay sharp.

## Alternatives

Depth of field based on scene depth. Vignette blur.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

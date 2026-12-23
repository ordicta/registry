---
id: rendering.seamless-parallax-backdrop-layers
title: "Seamless parallax backdrop layers for side-view games"
summary: "Replace a flat background with several generated layers, such as sky, clouds, far and near ranges, each repeating seamlessly and scrolling at its own fraction of the camera speed, so the scene gains depth as the camera moves."
domain: rendering
tags:
  - parallax
  - backdrop
  - layers
  - scrolling
  - side-view
  - discovered-via-game-dna
status: draft
diagram:
  file: seamless-parallax-backdrop-layers.svg
  alt: "Outline of Seamless parallax backdrop layers for side-view games. Left: the 5 steps of the implementation sequence in order, from \"Choose theme and palette\" to \"Repeat layers to cover the view\". Right: the implementation it describes: Game DNA parallax-layers module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/parallax-layers/module/parallax-layers.js"
    lines: [37, 40]
    sha256: 4db6b7c6fd7376b7dd16a7fc30a4b0aff24ffdf9a7dba2c19bd4e2db4cd90fad
    licence: MIT
    note: "Periodic value noise that repeats every period, so layers tile seamlessly."
implementations:
  - id: lucemia-game-dna-parallax-layers
    variant: "Game DNA parallax-layers module"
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
        path: "elements/parallax-layers/module/parallax-layers.js"
        lines: [37, 40]
        sha256: 4db6b7c6fd7376b7dd16a7fc30a4b0aff24ffdf9a7dba2c19bd4e2db4cd90fad
        licence: MIT
        note: "Periodic value noise that repeats every period, so layers tile seamlessly."
related:
  - rendering.layered-weather-particles
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-23
leave_alone:
  - "The camera. Its position is read for each draw, and any idle sway is added to a copy."
  - "The layer images while scrolling. Movement only changes the offset at which each finished image is repeated."
---

## Inputs and assumptions

A theme, palette, time of day, view size and camera position.

## Reference mechanism

Layers are generated from noise and shapes. The noise is periodic, repeating every period, so each layer tiles seamlessly when repeated horizontally.

The sky is fixed to the view. Clouds, far ranges, back ranges and the near line of trees, cliffs or buildings are tiled layers, each with a base height and amplitude. Colour bands use dithering only at transitions for pixel styles.

Each layer scrolls at a fraction of the camera movement: far layers move slowly, near layers faster. Ambient items such as drifting clouds move on their own, drawn so their amount does not change the layout.

Palettes are graded by time of day. Cave themes use ceilings, stalactites and light shafts.

## Data contract

Inputs: theme, camera, time. Settings: layer count, parallax factors, palette. State: generated layer images. Output: drawn backdrop.

## Implementation sequence

1. Choose theme and palette.
2. Generate each layer with periodic noise.
3. Grade colours for time of day.
4. Draw layers with offsets by camera times factor.
5. Repeat layers to cover the view.

## Pitfalls and failure modes

Layers that do not tile show seams. Similar speeds remove the depth effect. Regenerating layers every frame is wasteful.

## Performance notes

Layers are generated once and drawn as repeated images.

## Test vectors

Scrolling the camera moves near layers faster than far ones. A layer repeated across the view shows no seam.

## Alternatives

Painted parallax art. Single background image.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

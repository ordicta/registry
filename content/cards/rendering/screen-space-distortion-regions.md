---
id: rendering.screen-space-distortion-regions
title: "Screen-space distortion for heat haze, water and shockwaves"
summary: "Bend the finished picture in chosen regions: rising shimmer above fires, rippling water reflections, swirling portals, and expanding shockwave rings from impacts, by offsetting texture lookups in a post-process pass masked to those regions."
domain: rendering
tags:
  - distortion
  - heat-haze
  - shockwave
  - post-process
  - refraction
  - discovered-via-game-dna
status: draft
diagram:
  file: screen-space-distortion-regions.svg
  alt: "Outline of Screen-space distortion for heat haze, water and shockwaves. Left: the 5 steps of the implementation sequence in order, from \"Draw the game frame\" to \"Run the distortion shader and show the result\". Right: the implementation it describes: Game DNA screen distortion module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/screen-distortion/module/screen-distortion.js"
    lines: [253, 262]
    sha256: 93a6df166d8875d8dc2024cf7bd5f64be0e6dfc2fe54e66b1834826417f049ef
    licence: MIT
    note: "Updating live shockwaves: radius grows with an ease-out, amplitude and shine fade over the wave's life."
implementations:
  - id: lucemia-game-dna-screen-distortion
    variant: "Game DNA screen distortion module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D, WebGL"
    licence: MIT
    summary: "A browser module that copies the game's 2D canvas into a WebGL layer, runs a fragment shader with heat, water and portal region kinds, adds shockwave rings on events, builds a mask of regions, and uses game time so frozen frames stay deterministic."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/screen-distortion/module/screen-distortion.js"
        lines: [253, 262]
        sha256: 93a6df166d8875d8dc2024cf7bd5f64be0e6dfc2fe54e66b1834826417f049ef
        licence: MIT
        note: "Updating live shockwaves: radius grows with an ease-out, amplitude and shine fade over the wave's life."
related:
  - water.flow-maps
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

The finished frame, a list of distortion regions with kind, position and size, shockwave events, and a game clock.

## Reference mechanism

The game draws normally to its canvas. The frame is used as a texture in a post-process pass. For each pixel, the shader checks whether it lies in a distortion region. Heat regions offset the lookup with fine rising noise, stronger near the bottom of the region. Water regions ripple horizontally and vertically. Portal regions swirl and pull samples toward the centre, with a rippling rim.

Shockwaves are rings expanding from an impact point. The radius grows quickly then slows, and the amplitude and shine fade over the wave's life. Pixels near the ring are pushed outward along the radius. Expired waves are removed.

## Data contract

Inputs: frame texture, regions, shockwaves, time. Settings: amplitudes per kind, strength, shine. State: live shockwaves. Output: the distorted frame.

## Implementation sequence

1. Draw the game frame.
2. Upload it as a texture.
3. Build or update the region mask.
4. Update shockwave radius and fade.
5. Run the distortion shader and show the result.

## Pitfalls and failure modes

Distorting the whole screen makes UI unreadable; mask regions and exclude HUD. Large offsets sample outside the frame; clamp coordinates. Wall-clock time breaks deterministic captures.

## Performance notes

One full-screen pass. Cost grows with resolution and region count.

## Test vectors

Heat above a fire shimmers upward. A shockwave expands and fades. Pixels outside regions are unchanged.

## Alternatives

Refraction buffers for water surfaces. Vertex displacement of meshes.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

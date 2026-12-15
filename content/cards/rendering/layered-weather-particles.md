---
id: rendering.layered-weather-particles
title: "Layered weather particles with wind and ground splashes"
summary: "Draw rain, snow, dust, leaves and fireflies as seeded particles in three depth layers with parallax and gusting wind, splash or settle them on the ground line, and cross-fade weather within a budget."
domain: rendering
tags:
  - weather
  - particles
  - parallax
  - rain
  - ambient
  - discovered-via-game-dna
status: draft
diagram:
  file: layered-weather-particles.svg
  alt: "Outline of Layered weather particles with wind and ground splashes. Left: the 5 steps of the implementation sequence in order, from \"Read the weather mix and compute counts per kind and layer\" to \"Skip or dim particles over HUD, then draw\". Right: the implementation it describes: Game DNA weather particles module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/weather-particles/module/weather-particles.js"
    lines: [186, 215]
    sha256: 99040e47602ac6cf11b9e66e22e24704c6f1abaa6465f8bfd4917a0e0350a967
    licence: MIT
    note: "Collecting the particles for one pass: weather mix, per-layer counts scaled to view area, budget cap, parallax offsets and hiding particles over UI."
implementations:
  - id: lucemia-game-dna-weather-particles
    variant: "Game DNA weather particles module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that computes every particle from its id and the time, so no particle state is stored, splits drawing into a back pass and a front pass around the sprites, reads the ground line from the game, dims the scene slightly in rain or snow, and hides or dims particles that overlap HUD rectangles."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/weather-particles/module/weather-particles.js"
        lines: [176, 185]
        sha256: 7a7e184cc03dab4152910cbdc2d08da827e00c93b840234ff89fbb6d55be056a
        licence: MIT
        note: "Particle counts per layer from density, view area, intensity and the budget cap."
related:
  - rendering.particle-system-emitters
  - atmosphere.collision-aware-rain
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

A view rectangle, camera scroll, the current weather and intensity, a ground line or function from the game, and HUD rectangles. Particles are decorative and do not affect gameplay.

## Reference mechanism

Weather is a mix of kinds with weights, so one kind can fade into another. For each kind, the number of particles depends on density, view area and intensity, and is split across far, middle and near layers. If the total exceeds the budget, all counts are scaled down.

Each particle's position is computed from its id and the current time, so the system stores no per-particle state and is repeatable. Falling particles move down and sideways with wind that gusts over time. Far layers move less with the camera than near layers, giving parallax. The back pass draws far and middle layers behind sprites, and the front pass draws the near layer in front.

Rain that reaches the ground line splashes, snow settles briefly, and leaves rest. Particles over HUD rectangles are hidden or dimmed.

## Data contract

Inputs: view, camera, weather mix, ground function, UI rectangles. Settings: density, intensity, front share, parallax, wind, budget cap, shade, UI mode. Output: particles to draw per pass and statistics.

## Implementation sequence

1. Read the weather mix and compute counts per kind and layer.
2. Scale counts down if the budget is exceeded.
3. For each pass, compute each particle from its id and time, with wind and parallax.
4. Handle ground contact as splash, melt or rest.
5. Skip or dim particles over HUD, then draw.

## Pitfalls and failure modes

Storing and updating particles individually can drift or cost memory; computing from id and time avoids that. Weather that ignores the ground line falls through floors. Particles covering HUD text hurt readability. Too many particles on large screens need a cap.

## Performance notes

Cost is proportional to particle count, which is capped. No allocation per particle is needed if items are reused.

## Test vectors

Rain falls and splashes at the ground line. Snow drifts sideways with gusts. Changing weather cross-fades counts. Camera movement shifts near particles more than far ones.

## Alternatives

GPU particle systems scale to more particles. Simple scrolling overlay textures are cheaper but less lively.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

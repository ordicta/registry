---
id: ui.world-space-unit-hud
title: "World-space unit HUD with health rings and name plates"
summary: "Draw HUD pieces in the world that follow the camera: a ring under each unit's feet with a health arc and a delayed loss segment, and name plates above heads that move up or sideways with a leader line when they would overlap."
domain: ui
tags:
  - world-hud
  - name-plates
  - health-rings
  - overlap
  - camera
  - discovered-via-game-dna
status: draft
diagram:
  file: world-space-unit-hud.svg
  alt: "Outline of World-space unit HUD with health rings and name plates. Left: the 5 steps of the implementation sequence in order, from \"Project unit positions to the screen\" to \"Fade ghosts of previous positions\". Right: the implementation it describes: Game DNA world-space HUD module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/world-hud/module/world-hud.js"
    lines: [674, 681]
    sha256: 97a196eaf5b0c26f8245f7ef65c23a5a5ad02aabd561a3531c6e41a3550605ce
    licence: MIT
    note: "Keeping a fading ghost of a plate's previous slot, and deciding when a plate needs a leader line to its unit."
implementations:
  - id: lucemia-game-dna-world-hud
    variant: "Game DNA world-space HUD module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D, WebGL"
    licence: MIT
    summary: "A dependency-free browser module that draws foot rings with health arcs and delayed loss segments, name plates with level and health, overlap resolution by stepping plates into slots, leader lines, objective markers, and crisp pixel or smooth drawing."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/world-hud/module/world-hud.js"
        lines: [674, 681]
        sha256: 97a196eaf5b0c26f8245f7ef65c23a5a5ad02aabd561a3531c6e41a3550605ce
        licence: MIT
        note: "Fading ghost of a plate's previous slot and leader line decision."
related:
  - ui.draining-health-bars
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

Units with world positions, names, levels, health and teams, the camera, and HUD rectangles. The module draws on top of the world.

## Reference mechanism

Each unit gets a ring on the ground under its feet, drawn as an ellipse in perspective. A health arc around the ring shows current health, and a pale segment shows recently lost health that drains after a delay.

Name plates float above heads with name, level and health. Plates are placed in order, and if a plate overlaps another plate, a HUD rectangle or the view edge, it is moved to another slot above or to the side. A thin leader line connects a moved plate to its unit. When a plate changes slot, a ghost of the old position fades out so the change is smooth.

Objective markers can point to goals.

## Data contract

Inputs: units, camera, HUD rectangles. Settings: ring size, plate options, maximum plates, leader lines. State: plate slots, delayed health, ghosts. Output: drawn rings, plates and markers.

## Implementation sequence

1. Project unit positions to the screen.
2. Draw foot rings and health arcs with delayed loss.
3. Place name plates above heads.
4. Move overlapping plates to free slots and draw leader lines.
5. Fade ghosts of previous positions.

## Pitfalls and failure modes

Overlapping plates become unreadable. Plates without leader lines lose their owner when moved. Rings drawn without perspective look flat.

## Performance notes

Overlap checks grow with the number of plates, which is capped.

## Test vectors

A unit shows a ring and plate. Two close units get plates in different slots with leader lines. After a hit, the pale segment drains.

## Alternatives

Screen-corner party panels. Health bars only above heads.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

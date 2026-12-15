---
id: gameplay.torchlight-risk-tiers
title: "Torchlight meter with darkness tiers and risk"
summary: "Track a party's light as it walks and refill it with torches, mapping light to tiers: each darker tier darkens the screen outside a smaller light pool and changes loot, surprise and critical multipliers, keeping the HUD bright."
domain: gameplay
tags:
  - torch
  - light
  - darkness
  - risk
  - dungeon
  - discovered-via-game-dna
status: draft
diagram:
  file: torchlight-risk-tiers.svg
  alt: "Outline of Torchlight meter with darkness tiers and risk. Left: the 5 steps of the implementation sequence in order, from \"Drain light while walking\" to \"Expose multipliers to the game\". Right: the implementation it describes: Game DNA torch-meter module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/torch-meter/module/torch-meter.js"
    lines: [23, 26]
    sha256: 4f30c7daafc7ca4127fe3fabc20b07d6beffc108182c42fb8f11b4a0996853b3
    licence: MIT
    note: "Tier table data: thresholds, darkness, sight radius and multipliers for loot, surprise and critical hits."
implementations:
  - id: lucemia-game-dna-torch-meter
    variant: "Game DNA torch-meter module"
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
        path: "elements/torch-meter/module/torch-meter.js"
        lines: [23, 26]
        sha256: 4f30c7daafc7ca4127fe3fabc20b07d6beffc108182c42fb8f11b4a0996853b3
        licence: MIT
        note: "Tier table data: thresholds, darkness, sight radius and multipliers for loot, surprise and critical hits."
related:
  - lighting.dynamic-2d-lights-soft-shadows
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

Party light level, movement, torch items and tier tables.

## Reference mechanism

The light runs from 100 down to 0 while the party walks and comes back when a torch is lit. Tier tables are plain data, brightest first. A tier holds while light is above its threshold, and the last tier holds everything below.

Each tier sets the darkness outside the light pool, the pool radius as a share of full, and multipliers for loot, surprise and critical hits that the game applies.

The displayed light eases toward the real value and never jumps in one frame. In the darkest tiers, pairs of eyes open beyond the light pool. HUD rectangles are cut out of the darkness. A meter widget is placed once away from the HUD and steps aside if a window covers it.

## Data contract

Inputs: light, movement, torches, tiers. Settings: drain rate, tier thresholds. State: light, tier, display value. Output: darkness overlay, meter and multipliers.

## Implementation sequence

1. Drain light while walking.
2. Refill when a torch is lit.
3. Find the current tier.
4. Draw darkness outside the light pool, skipping the HUD.
5. Expose multipliers to the game.

## Pitfalls and failure modes

Darkness covering the HUD hurts play. Sudden tier changes look harsh without easing. Multipliers must be balanced.

## Performance notes

One overlay per frame.

## Test vectors

Walking lowers the light. A darker tier shrinks the light pool. Lighting a torch restores the bright tier.

## Alternatives

Static darkness. Fuel systems.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

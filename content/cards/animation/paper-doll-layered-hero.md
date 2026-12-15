---
id: animation.paper-doll-layered-hero
title: "Paper-doll hero built from swappable layered parts"
summary: "Draw a pixel hero from layered parts such as body, hair, hat, clothes, boots and weapon, all drawn against a single rig, which keeps every combination aligned, with tints turned into shade ramps and walk frames made by moving the limbs."
domain: animation
tags:
  - paper-doll
  - layers
  - customisation
  - pixel-art
  - rig
  - discovered-via-game-dna
status: draft
diagram:
  file: paper-doll-layered-hero.svg
  alt: "Outline of Paper-doll hero built from swappable layered parts. Left: the 5 steps of the implementation sequence in order, from \"Read the look for each slot\" to \"Cache the result\". Right: the implementation it describes: Game DNA paper-doll module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/paper-doll/module/paper-doll.js"
    lines: [69, 72]
    sha256: 1d1afd726d78eb007c6099b8628f2a2e5558aef669cb417d57b0ea4deef69e47
    licence: MIT
    note: "Deriving a five-shade ramp from one base colour for tints."
implementations:
  - id: lucemia-game-dna-paper-doll
    variant: "Game DNA paper-doll module"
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
        path: "elements/paper-doll/module/paper-doll.js"
        lines: [69, 72]
        sha256: 1d1afd726d78eb007c6099b8628f2a2e5558aef669cb417d57b0ea4deef69e47
        licence: MIT
        note: "Deriving a five-shade ramp from one base colour for tints."
related:
  - rendering.palette-swap-colour-ramps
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

A look describing the style and tint of each slot, a facing direction and an animation frame.

## Reference mechanism

Each slot has styles, and each style belongs to a material with a list of tints. A tint is one base colour, and a ramp derives five shades from it: deep, dark, base, light and highlight, with cool shadows and warm lights.

All parts are painted on one shared rig in a fixed frame. The rig is an anchor table giving positions of shoulders, hands, hips and feet for each direction and frame. Side views are authored facing right and mirrored for the left.

Limbs are drawn from shoulder to hand and hip to foot using the anchors, so clothing follows the body. Walk frames move the anchors. A held weapon keeps the hand steady, while free hands swing.

Parts are drawn in layer order so hats cover hair and weapons sit in the hand.

## Data contract

Inputs: look, direction, frame. Settings: palettes, layer order. State: cached sprites per look and frame. Output: drawn hero.

## Implementation sequence

1. Read the look for each slot.
2. Build shade ramps from tints.
3. Look up rig anchors for direction and frame.
4. Paint parts in layer order on the anchors.
5. Cache the result.

## Pitfalls and failure modes

Parts drawn on different rigs do not line up. Tints without shade ramps look flat. Mirroring can put weapons in the wrong hand.

## Performance notes

Sprites are cached per look and frame.

## Test vectors

Changing a hat keeps it aligned with the head. A tint changes all shades together. Walk frames move legs and arms.

## Alternatives

Pre-drawn sprite sheets per outfit. Skeletal animation.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

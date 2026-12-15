---
id: gameplay.shaped-inventory-polyomino-packing
title: "Inventory bags packed with shaped items"
summary: "Give each item a shape of grid cells, like a three-cell staff or an L-shaped axe, and let players drag and rotate items in a grid bag; a placement is valid only if every cell is inside the bag and free, and new items take the first fit."
domain: gameplay
tags:
  - inventory
  - packing
  - polyomino
  - grid
  - items
  - discovered-via-game-dna
status: draft
diagram:
  file: shaped-inventory-polyomino-packing.svg
  alt: "Outline of Inventory bags packed with shaped items. Left: the 5 steps of the implementation sequence in order, from \"Build the occupancy map\" to \"Auto-sort when asked\". Right: the implementation it describes: Game DNA shaped-inventory module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/shaped-inventory/module/shaped-inventory.js"
    lines: [691, 705]
    sha256: 73f59280a5d675685f37b67b83d561019f6453ed1aad6cea8df34fcb7fadbea8
    licence: MIT
    note: "Occupancy of the bag, testing a placement for cells outside the bag or already taken, and finding the first fit across orientations and positions."
implementations:
  - id: lucemia-game-dna-shaped-inventory
    variant: "Game DNA shaped-inventory module"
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
        path: "elements/shaped-inventory/module/shaped-inventory.js"
        lines: [691, 705]
        sha256: 73f59280a5d675685f37b67b83d561019f6453ed1aad6cea8df34fcb7fadbea8
        licence: MIT
        note: "Occupancy of the bag, testing a placement for cells outside the bag or already taken, and finding the first fit across orientations and positions."
related:
  - gameplay.grid-inventory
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

Item definitions with shapes, bag size and shape, and player drag, key and rotate input.

## Reference mechanism

Each item shape is a list of cells. Rotations are quarter turns of the shape and its art, never mirrors. The bag keeps an occupancy map from cell to item.

To test a placement, the shape's cells are offset to the position. Any cell outside the usable bag area, or occupied by another item, makes the placement invalid. The test reports which cells are outside and which items are hit, so the interface can show why.

To add an item automatically, stacks of the same item are topped up first. Then the first fit scans orientations, preferring the current one, and positions from top to bottom and left to right, returning the first valid placement so items stay upright when there is room.

Players drag items with mouse or touch, or move them with keys, and rotate them. Auto-sort merges stacks and packs larger items first.

## Data contract

Inputs: items, bag, input. Settings: rotations allowed, stack sizes. State: placed items with position and orientation, held item. Output: bag layout.

## Implementation sequence

1. Build the occupancy map.
2. Test placements cell by cell.
3. Add items by topping up stacks, then first fit.
4. Handle dragging, rotating and dropping.
5. Auto-sort when asked.

## Pitfalls and failure modes

Mirroring instead of rotating changes shapes wrongly. Allowing overlap loses items. Auto-sort that fails should keep the old layout.

## Performance notes

Placement tests check a few cells each.

## Test vectors

An L-shaped item fits only where its cells are free. A rotated staff fits a vertical gap. First fit keeps an item upright when possible.

## Alternatives

Rectangle inventories. Slot lists without shapes.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

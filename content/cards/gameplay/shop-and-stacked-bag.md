---
id: gameplay.shop-and-stacked-bag
title: "Shop window with buy and sell lists and a stacked bag"
summary: "Show a shop window with buy and sell lists, icons, prices and an amount picker, beside a bag of stacked items with a maximum stack and capacity, with tooltips and arrows comparing equipment, checking gold and space before each trade."
domain: gameplay
tags:
  - shop
  - inventory
  - trading
  - stacks
  - economy
  - discovered-via-game-dna
status: draft
diagram:
  file: shop-and-stacked-bag.svg
  alt: "Outline of Shop window with buy and sell lists and a stacked bag. Left: the 5 steps of the implementation sequence in order, from \"Open the shop and show lists\" to \"Show tooltips and comparisons\". Right: the implementation it describes: Game DNA shop-inventory module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/shop-inventory/module/shop-inventory.js"
    lines: [308, 312]
    sha256: c75c7b46362aba71cc84188a56f85714862807a72ae99b1303f20409934a5c1b
    licence: MIT
    note: "The module-owned bag: a compact list of stacks limited by capacity."
implementations:
  - id: lucemia-game-dna-shop-inventory
    variant: "Game DNA shop-inventory module"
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
        path: "elements/shop-inventory/module/shop-inventory.js"
        lines: [308, 312]
        sha256: c75c7b46362aba71cc84188a56f85714862807a72ae99b1303f20409934a5c1b
        licence: MIT
        note: "The module-owned bag: a compact list of stacks limited by capacity."
related:
  - gameplay.grid-inventory
  - gameplay.shaped-inventory-polyomino-packing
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

Item table with prices, shop stock, the player's gold and bag contents.

## Reference mechanism

The bag is a compact list of stacks, limited to a capacity of stacks. Items merge into stacks up to a maximum stack size.

The shop window shows buy and sell tabs. Lists show icons, names and prices, and an amount picker chooses how many to trade. The details panel shows a description and, for equipment, arrows comparing stats with what is equipped.

Buying checks gold and bag space, then moves items and subtracts gold. Selling checks the bag and adds gold. Tooltips explain items.

An autopilot can walk the cursor, buy and leave deterministically for testing.

## Data contract

Inputs: items, stock, gold, bag, input. Settings: capacity, max stack, prices. State: bag stacks, selection, amount. Output: trades and drawn window.

## Implementation sequence

1. Open the shop and show lists.
2. Select an item and amount.
3. Check gold and space.
4. Move items and update gold.
5. Show tooltips and comparisons.

## Pitfalls and failure modes

Buying without space checks loses items. Stack limits must be respected. Price differences between buy and sell should be clear.

## Performance notes

Small lists.

## Test vectors

Buying an item reduces gold and adds it to a stack. A full bag refuses a purchase. Selling adds gold.

## Alternatives

Shaped inventories. Menu-only shops.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

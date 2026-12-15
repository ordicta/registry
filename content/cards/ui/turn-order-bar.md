---
id: ui.turn-order-bar
title: "Turn-order bar of upcoming actors"
summary: "Show who acts next as a strip of portraits, with the current actor first in a larger frame, slide the strip forward when a turn ends, and animate units that join, leave, die or change place by matching the old and new orders."
domain: ui
tags:
  - turn-order
  - initiative
  - hud
  - turn-based
  - animation
  - discovered-via-game-dna
status: draft
diagram:
  file: turn-order-bar.svg
  alt: "Outline of Turn-order bar of upcoming actors. Left: the 6 steps of the implementation sequence in order, from \"Accept a copy of the game's order, the current actor, waits and newly dead ids\" to \"Animate unmatched old items out as deaths, finished turns or drops, and new items in\". Right: the implementation it describes: Game DNA turn-order bar module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/turn-order-bar/module/turn-order-bar.js"
    lines: [209, 240]
    sha256: 0be58e73ab9975500ccc49394cac10f76a0310dfe60a88e35c6fe5e60183e0d8
    licence: MIT
    note: "Receiving the order list, optional wait numbers, the current actor and dead ids, and rebuilding only when the order key changes."
implementations:
  - id: lucemia-game-dna-turn-order-bar
    variant: "Game DNA turn-order bar module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that draws the order the game already decided. It fits as many portraits as the space allows and shows the rest as a +N tab, matches old and new orders by longest common subsequence so unchanged units just slide, hops a unit that moved to another place, and plays separate exits for a finished turn, a death and a removal."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/turn-order-bar/module/turn-order-bar.js"
        lines: [242, 270]
        sha256: 207465aba01545b45cbb4a6bca46b1b086aa682edb2524326e28d1b724c2ca8a
        licence: MIT
        note: "Choosing how many slots fit, then matching the new sequence to live items by longest common subsequence and by identity for moved units."
related:
  - gameplay.active-time-battle
  - gameplay.energy-turn-system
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

The game already knows its turn order and passes a copy of it as a list of unit ids, the id of the unit acting now, optional wait counts, and ids that just died. The bar never decides who acts and never changes the game's list. A function maps each id to its side for colouring, and the game can draw each portrait.

## Reference mechanism

The bar is a plate along one screen edge holding small portraits in frames coloured by side. The current actor is first, in a larger gold frame that bounces. A special divider entry can separate this round from the next. Optional wait numbers show how long a unit must wait.

The game calls in a new order whenever it changes. The list is cleaned: the current actor is put first if missing, empty dividers at the ends and doubled dividers are removed, and dead ids are remembered briefly. A key built from the ids, current actor and layout settings avoids rebuilding when nothing changed.

How many entries fit is worked out from the room along the edge, allowing for the larger current slot and room for the overflow tab. Units beyond that become a +N tab.

To animate the change, the old visible items and the new visible entries are matched with a longest common subsequence, so every unit that kept its relative order keeps its item and simply slides to its new slot. A new entry that is the same unit as an unmatched old item is treated as that unit moving: it hops over the others instead of leaving and coming back. Old items with no match leave: a unit marked dead crumbles, the finished current actor slides out as the turn advances, and others drop. New items pop in, staggered on first show, or slide in at the tail. Items ease their position and size toward their targets, and the plate length eases to fit.

Placement runs along the chosen edge and avoids HUD rectangles, keeping its spot unless that spot becomes blocked.

## Data contract

Inputs: ordered ids (with optional divider), current id, waits as a map or parallel array, dead ids, side lookup, portrait drawing, HUD rectangles. State: live items with position, target, size, animation state and timers, plate length, overflow count. Output: the drawn strip.

## Implementation sequence

1. Accept a copy of the game's order, the current actor, waits and newly dead ids.
2. Normalise the list and build a key; skip the rebuild if the key is unchanged.
3. Work out how many entries fit and count the overflow.
4. Match old visible items to new entries with a longest common subsequence.
5. Pair remaining entries with unmatched old items of the same unit and mark them as hops.
6. Animate unmatched old items out as deaths, finished turns or drops, and new items in.
7. Ease positions, sizes and plate length, and draw the strip clear of the HUD.

## Pitfalls and failure modes

Feeding the bar by shifting or sorting the game's own queue changes gameplay. Matching by index alone makes every unit appear to leave and rejoin when the front unit finishes. Treating a unit that moved as a removal plus an insertion makes it blink out and back. Forgetting to mark deaths makes dead units leave with the ordinary exit. Rebuilding every frame restarts animations.

## Performance notes

Matching is quadratic in the number of visible slots, which is small, typically under a dozen. Other work is per visible item per frame. No timings were taken for this card.

## Test vectors

None yet. A useful check: start with order A B C D, current A; after A acts, pass B C D A with current B. A leaves with the advance exit, and B, C and D keep their items and slide forward.

## Alternatives

A static list redrawn without animation. A timeline of predicted future turns computed from speed or energy, as in active-time battle gauges. Portraits placed next to the units in the world instead of in a strip.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

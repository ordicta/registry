---
id: ui.toast-notifications-stack
title: "Toast notifications that stack and avoid the HUD"
summary: "Show achievement, quest and item notices as small cards that slide in from a screen edge, stack in a column, move past HUD and other obstacles to find room, hold for a time based on their content, then slide out."
domain: ui
tags:
  - toasts
  - notifications
  - hud
  - stack
  - achievements
  - discovered-via-game-dna
status: draft
diagram:
  file: toast-notifications-stack.svg
  alt: "Outline of Toast notifications that stack and avoid the HUD. Left: the 5 steps of the implementation sequence in order, from \"Queue notification requests\" to \"Restack remaining cards and show queued ones\". Right: the implementation it describes: Game DNA toasts module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/toasts/module/toasts.js"
    lines: [253, 275]
    sha256: 9701b2373ecf5829260f1cecadb683c21c37ab85061961398620c3fdb2b6f305
    licence: MIT
    note: "Finding room for a card in a column: stepping past blocking rectangles, nudging sideways for small overlaps, and trying nearby columns when the edge column has no room."
implementations:
  - id: lucemia-game-dna-toasts
    variant: "Game DNA toasts module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module with card styles for achievements, quest updates and items, badges, stacking with limits, slide-in and slide-out motion, hold times, queues, and placement that avoids HUD rectangles."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/toasts/module/toasts.js"
        lines: [253, 275]
        sha256: 9701b2373ecf5829260f1cecadb683c21c37ab85061961398620c3fdb2b6f305
        licence: MIT
        note: "Finding room for a card in a column by stepping past blocking rectangles and trying nearby columns."
related:
  - gameplay.quest-log-and-objectives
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

Notification requests with kind, title, optional detail and icon, HUD rectangles to avoid, and the screen area.

## Reference mechanism

Each request becomes a card measured to fit its text. Cards are placed in a column at a chosen corner. To find room, the card starts at the column's edge position and, if it overlaps a blocking rectangle, moves past that rectangle along the column, repeating a limited number of times. Small overlaps on the inner side are fixed by nudging the card toward the edge instead. If the edge column has no room, nearby columns beside blocking rectangles are tried, nearest first.

Cards slide in from the edge, hold for a time based on content, then slide out. When a card leaves, others move to fill the gap. Extra cards wait in a queue.

## Data contract

Inputs: notification requests, obstacles, screen area. Settings: corner, maximum visible cards, hold time, gaps. State: visible cards, queue, positions and timers. Output: drawn cards.

## Implementation sequence

1. Queue notification requests.
2. Measure each card.
3. Find a free slot in the column, avoiding obstacles.
4. Slide the card in, hold, then slide out.
5. Restack remaining cards and show queued ones.

## Pitfalls and failure modes

Toasts covering HUD hide important information. Too many at once overwhelm players. Cards that never leave clutter the screen. Long text must be shortened.

## Performance notes

Placement checks a few rectangles per card.

## Test vectors

An achievement card slides in at the corner and leaves after its hold. Two cards stack. A card moves past a HUD panel. A full column queues new cards.

## Alternatives

Banner announcements suit major moments. Log windows keep history.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

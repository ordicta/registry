---
id: gameplay.floating-damage-numbers
title: "Floating damage numbers that bounce and avoid overlap"
summary: "Show each hit as a number that pops up, bounces, holds and drifts away, placed by scoring candidate spots so it never covers the interface, another number or the wrong unit, and folded into a running total when the same target is hit again."
domain: gameplay
tags:
  - damage-numbers
  - combat-feedback
  - ui-layout
  - game-feel
  - readability
  - discovered-via-game-dna
status: draft
diagram:
  file: floating-damage-numbers.svg
  alt: "Outline of Floating damage numbers that bounce and avoid overlap. Left: the 6 steps of the implementation sequence in order, from \"Define the vertical curve as a function of age divided by lifetime, with arcs, overshoots, a hold and a drift\" to \"Fall back to the target's own spot at a smaller size, capping the bounce\". Right: the implementation it describes: Game DNA bouncing damage numbers module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/damage-numbers/module/damage-numbers.js
    lines:
      - 84
      - 93
    sha256: 735f547c023f4ec154de28e9843a9795484043d9a5da5a43af2229d02c81d0aa
    licence: MIT
    note: "Vertical motion over a number's life: first arc, one-pixel overshoot, smaller bounces, hold, then a short upward drift."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/damage-numbers/module/damage-numbers.js
    lines:
      - 192
      - 220
    sha256: ec555630f4350df8f938651279f0fe10ad21bc26c5c209746ce392f9ceef2a86
    licence: MIT
    note: "Placement: candidate offsets around the anchor are scored by overlap with interface and other numbers, sprites, and distance from the anchor and from other units."
implementations:
  - id: lucemia-game-dna-damage-numbers
    variant: "Game DNA bouncing damage numbers module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that draws damage, critical, miss and status numbers with a bounce-and-drift curve. It asks the game for each target's anchor and for rectangles to avoid, tries a grid of candidate positions, and scores them so a settled number ends up nearer its own unit than any other. Repeat hits on one target merge into a single total."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/damage-numbers/module/damage-numbers.js
        lines:
          - 256
          - 300
        sha256: a866ff997ea9a757e0efa9acaa57b52a2aa3b32b4eef86ba9d0ac7b3c640cbab
        licence: MIT
        note: "Trying to place a new number: displace older ones, fold into a same-target number, or queue it."
related:
  - rendering.particle-system-emitters
  - ui.draining-health-bars
  - gameplay.hit-stop-and-screen-shake
discovered_via:
  name: Game DNA
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: game-dna-2026-12-14
updated: 2026-12-22
leave_alone:
  - "Damage and health. Merging repeat hits changes only the number on screen."
  - "Unit positions and interface rectangles, which are read to choose a clear spot and never moved."
  - "The game clock. Numbers age only by the time passed to their update."
---

## Inputs and assumptions

A game that reports hits as they happen: a target id, an amount and a kind (normal damage, critical, miss, healing or a status word). For each target the game can return an anchor rectangle (its sprite or tile), and it can list rectangles that numbers must not cover, such as health bars, menus and banners. Numbers are drawn in screen space above the scene. The font can be a bitmap font so numbers stay crisp.

## Reference mechanism

A damage number has to be noticed, read and gone quickly, and it must be obvious which unit it belongs to. The Game DNA module gives every number the same vertical motion as a fraction of its lifetime. In the first fifth it rises and falls along a parabola that peaks at a tenth of the life. On landing it overshoots one pixel below its resting height, makes a second bounce a third as high, and a third bounce about an eighth as high. It then holds still until 78 percent of its life, and finally drifts up a few pixels while fading in four alpha steps.

Placement is a search. Around the point just above the target, the module lays out candidate offsets: columns to the left and right, rows upward, and, if needed, spots beside or inside the target's own body. Each candidate is clamped inside the view and rejected if it is too far from the anchor. The rest are scored. Overlap with interface rectangles and other numbers counts heavily, overlap with sprites and reserved zones counts more heavily still, and soft props count a little. Distance from the anchor adds a small cost. Spots are also scored down when the number would sit nearer a different unit than the one it belongs to, allowing a two-pixel safety margin, since readers would otherwise attribute it to the wrong unit. The lowest score wins.

When the area is crowded, the search first tries a tighter radius and widens only if nothing is free. If a new number cannot be placed cleanly, older numbers may be moved aside, shrunk, or sent back to a waiting queue rather than deleted while they are still young. A new hit on a target that already has a damage number showing can be folded into that number, which restarts as the running total. If there is no free spot at all, the number can be shown at one-times size on the target's own spot, with its bounce height capped so it does not rise into a neighbour above.

## Data contract

Spawn in: target id, amount, kind, optional label. Callbacks: anchor rectangle for a target, list of obstacle rectangles with kinds. Parameters: lifetime, bounce height, scale, gap above the anchor, stagger between glyphs. State per number: birth time, offset from anchor, merged total, bounce cap, queued flag. Output: glyph rectangles drawn each frame, for testing overlap.

## Implementation sequence

1. Define the vertical curve as a function of age divided by lifetime, with arcs, overshoots, a hold and a drift.
2. Ask the game for the target anchor and build a list of candidate offsets around it.
3. Score each candidate by weighted overlap with interface, numbers, sprites and props, plus distance from the anchor and from other units.
4. Prefer a tight radius in crowds, then widen.
5. Move, shrink or requeue older numbers that block a new one, and merge repeat hits on the same target into one total.
6. Fall back to the target's own spot at a smaller size, capping the bounce.
7. Fade numbers in steps near the end of their life and remove them.

## Pitfalls and failure modes

Spawning at the anchor without a search makes numbers stack on top of each other in crowded fights. Placing a number nearer another unit makes it look like that unit took the hit. Deleting an old number the instant a new one needs its space hides information the player has not read yet. Letting a number rise into a health bar or banner covers it. Using real time instead of the game clock makes screenshots and replays differ.

## Performance notes

Each placement scores a few dozen candidates against a few dozen rectangles, which is cheap for the handful of numbers on screen at once. Layout of glyph bitmaps can be cached per text. No timings were taken for this card.

## Test vectors

Worked from the cited curve on 14 Dec 2026 with bounce height 10 px. At age 0 the offset is 0. At 10 percent of the life the first arc peaks at -10 px. At 20 percent it lands, and between 20 and 23 percent it sits 1 px below rest. The second bounce peaks at -3 px, and the third at about -1 px. From 41 to 78 percent the offset is 0. At the end of the life it has drifted up by 4 px. With the weights in the cited scoring, one pixel of overlap with another number costs 1000 and one pixel over a sprite costs 2000, so a clear spot farther away beats an overlapping spot nearby.

## Alternatives

Damage numbers fixed above the unit with no search, fine when units are far apart. A combat log at the side of the screen. Health bars that show the loss as a draining segment, which pairs well with numbers.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

---
id: ui.springy-window-motion
title: "Springy open and close motion for game windows"
summary: "Animate windows and menus a game already draws: open with a damped spring whose overshoot is a set percentage, close faster with a curve that moves at once, stagger list rows, and keep a copy of a closing window so it can finish afterwards."
domain: ui
tags:
  - ui
  - animation
  - spring
  - menus
  - motion
  - discovered-via-game-dna
status: draft
diagram:
  file: springy-window-motion.svg
  alt: "Outline of Springy open and close motion for game windows. Left: the 5 steps of the implementation sequence in order, from \"Detect when a window is drawn\" to \"On close, animate a copy out with the close curve\". Right: the implementation it describes: Game DNA springy-ui module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/springy-ui/module/springy-ui.js"
    lines: [35, 46]
    sha256: 00ba243c8c3e2b5b4fbb9623f21aaff4747f1a361ddfe8203f512f250c29c13f
    licence: MIT
    note: "Turning a wanted overshoot into a damping ratio, the spring step response over normalised time, and the close curve that moves at once."
implementations:
  - id: lucemia-game-dna-springy-ui
    variant: "Game DNA springy-ui module"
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
        path: "elements/springy-ui/module/springy-ui.js"
        lines: [35, 46]
        sha256: 00ba243c8c3e2b5b4fbb9623f21aaff4747f1a361ddfe8203f512f250c29c13f
        licence: MIT
        note: "Turning a wanted overshoot into a damping ratio, the spring step response over normalised time, and the close curve that moves at once."
related:
  - animation.critically-damped-spring
  - animation.easing-functions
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

The game's own window drawing, open and close timing, and the fixed step.

## Reference mechanism

The wanted overshoot, such as 12 percent, is converted into a damping ratio. The spring response over normalised time starts at 0, overshoots by that amount and settles to exactly 1 at the end of the open time. With no overshoot, a critically damped curve is used.

Closing uses a separate curve that moves immediately and slows toward the end, so a close never looks like a pause. Closing is shorter than opening.

The module wraps the game's window drawing and applies alpha, scale, translation or a clip depending on the chosen style: pop, slide or unfold. List rows appear one after another with a small delay. Cursors glide between items and numbers count up.

When a window closes, a copy of how it was last drawn is kept and animated out after the game stops drawing it. If a new window opens in the same place, the closing copy is drawn around it.

## Data contract

Inputs: drawn windows, step time. Settings: open and close durations, overshoot, style, stagger, reduced motion. State: window states, closing copies, row timers. Output: animated windows.

## Implementation sequence

1. Detect when a window is drawn.
2. Compute open progress from the spring curve.
3. Apply scale, slide, clip and alpha.
4. Stagger rows and glide cursors.
5. On close, animate a copy out with the close curve.

## Pitfalls and failure modes

Too much overshoot looks silly. Closing as slowly as opening feels sluggish. Animations that block input frustrate players. Reduced motion settings should be respected.

## Performance notes

A few transforms per window.

## Test vectors

A window pops open with a small overshoot. Closing is quicker and starts at once. Rows appear in sequence. A closing copy finishes after the game stops drawing the window.

## Alternatives

Simple linear fades. Timeline animation authored by hand.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

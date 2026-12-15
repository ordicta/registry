---
id: ui.bevelled-windows-and-pointer-cursor
title: "Bevelled windows that grow open, with a bobbing pointer"
summary: "Draw text boxes and menus as bevelled gradient windows that grow from their centre when opened, with a pointing hand bobbing beside the selected row, a selected-row band and a more-text arrow, following a skin's fonts, colours and motion."
domain: ui
tags:
  - windows
  - menus
  - cursor
  - bevel
  - ui
  - discovered-via-game-dna
status: draft
diagram:
  file: bevelled-windows-and-pointer-cursor.svg
  alt: "Outline of Bevelled windows that grow open, with a bobbing pointer. Left: the 5 steps of the implementation sequence in order, from \"Choose skin or built-in look\" to \"Show the more-text arrow if needed\". Right: the implementation it describes: Game DNA window-cursor module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/window-cursor/module/window-cursor.js"
    lines: [186, 190]
    sha256: 52ed1d400be036d210dbd882bb145d64d2390f7a43e593984d8e206215bdcbf9
    licence: MIT
    note: "Window grow and shrink curve taken from the skin's motion rules, with easing and frame stepping."
implementations:
  - id: lucemia-game-dna-window-cursor
    variant: "Game DNA window-cursor module"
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
        path: "elements/window-cursor/module/window-cursor.js"
        lines: [186, 190]
        sha256: 52ed1d400be036d210dbd882bb145d64d2390f7a43e593984d8e206215bdcbf9
        licence: MIT
        note: "Window grow and shrink curve taken from the skin's motion rules, with easing and frame stepping."
related:
  - ui.nine-slice-scaling
  - ui.springy-window-motion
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

Window contents, selected row, open state and optional skin.

## Reference mechanism

Windows are drawn with bevelled gradient frames. When a window opens, it grows from its centre; the growth curve comes from the skin's motion rules, applying easing such as an overshoot, and frame-stepped skins step it.

A pointing glove or the skin's hand bobs beside the selected row. Pixel skins bob in whole pixels; smooth skins animate from the clock. The selected row gets a band. A small down arrow shows when more text follows.

Fonts are chosen by role, such as titles and notes. Windows drawn over other windows get an opaque under-fill so translucent skins do not show through. Extra punctuation glyphs are drawn when a font lacks them.

## Data contract

Inputs: contents, selection, open state, skin. Settings: motion, fonts, pointer style. State: open progress, bob phase. Output: drawn windows.

## Implementation sequence

1. Choose skin or built-in look.
2. Compute open progress and growth curve.
3. Draw the bevelled frame and contents.
4. Draw the selected-row band and pointer.
5. Show the more-text arrow if needed.

## Pitfalls and failure modes

Translucent windows over others become unreadable without under-fill. Pointers covering text distract. Growth that blocks input slows menus.

## Performance notes

Small draws per window.

## Test vectors

A window grows from its centre when opened. The pointer bobs beside the selected row. A more-text arrow appears when text continues.

## Alternatives

Plain rectangles. Nine-slice panels.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

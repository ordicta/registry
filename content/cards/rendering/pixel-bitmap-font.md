---
id: rendering.pixel-bitmap-font
title: "Crisp pixel bitmap fonts snapped to whole pixels"
summary: "Draw every letter from a small bitmap font at whole pixels so text stays as sharp as the sprites, with inline colour codes, word wrap, a typewriter reveal, and positions snapped to whole device pixels after scaling."
domain: rendering
tags:
  - pixel-art
  - fonts
  - text
  - bitmap-font
  - crisp
  - discovered-via-game-dna
status: draft
diagram:
  file: pixel-bitmap-font.svg
  alt: "Outline of Crisp pixel bitmap fonts snapped to whole pixels. Left: the 5 steps of the implementation sequence in order, from \"Parse colour codes and escapes\" to \"Draw glyphs from the atlas, revealing them for typewriter text\". Right: the implementation it describes: Game DNA pixel-font module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/pixel-font/module/pixel-font.js"
    lines: [296, 306]
    sha256: 28aea7d67a22d2baf25d398d77e6a2d40b22cc4e752d6c423e75602635acaa49
    licence: MIT
    note: "Snapping a text position so it lands on whole device pixels, and on the native pixel grid when the transform is a whole-number scale."
implementations:
  - id: lucemia-game-dna-pixel-font
    variant: "Game DNA pixel-font module"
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
        path: "elements/pixel-font/module/pixel-font.js"
        lines: [296, 306]
        sha256: 28aea7d67a22d2baf25d398d77e6a2d40b22cc4e752d6c423e75602635acaa49
        licence: MIT
        note: "Snapping a text position so it lands on whole device pixels, and on the native pixel grid when the transform is a whole-number scale."
related:
  - rendering.integer-pixel-scaling
  - rendering.sdf-text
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

Strings, font choice, colours, a maximum width and the canvas transform.

## Reference mechanism

Glyphs are stored as small bitmaps, for example 6 by 8 pixels, and drawn without smoothing. An atlas holds each glyph in each colour, with an optional outline made by expanding the glyph by one pixel.

Text is parsed for colour codes, pauses and escaped braces. It is split into words and laid out into lines that wrap at a width, ignoring trailing spaces when measuring. If text must fit a width, a smaller font is tried, then the text is cut with an ellipsis.

Before drawing, the position is snapped. The current transform is read; if it is a scale and translation, the position is rounded so the result lands on whole device pixels, and on the native pixel grid when the scale is a whole number.

A typewriter reveals characters over time, keyed by an id so the same text does not restart.

## Data contract

Inputs: text, options, transform. Settings: font, outline, wrap width, fit width. State: atlases, typewriter reveals. Output: drawn text and measurements.

## Implementation sequence

1. Parse colour codes and escapes.
2. Lay out words into wrapped lines.
3. Fit or shorten if needed.
4. Snap the position to whole pixels.
5. Draw glyphs from the atlas, revealing them for typewriter text.

## Pitfalls and failure modes

Smoothing or fractional positions blur pixel text. Wrapping that counts colour codes as characters breaks lines early. Scaling text by fractions makes uneven strokes.

## Performance notes

Atlas draws are cheap; layouts can be cached.

## Test vectors

Text drawn at a fractional position snaps to whole pixels. Long text wraps at spaces. A colour code changes the following letters.

## Alternatives

Signed distance field fonts for smooth scaling. Browser fonts.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

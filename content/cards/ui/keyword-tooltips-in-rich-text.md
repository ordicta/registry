---
id: ui.keyword-tooltips-in-rich-text
title: "Keyword tooltips inside rich text"
summary: "Parse text markup that marks keywords such as statuses, stats or rules, draw those words highlighted, and when the pointer hovers or focus lands on one, open a tooltip explaining it, which can contain keywords that open further tooltips."
domain: ui
tags:
  - tooltips
  - keywords
  - rich-text
  - hover
  - ui
  - discovered-via-game-dna
status: draft
diagram:
  file: keyword-tooltips-in-rich-text.svg
  alt: "Outline of Keyword tooltips inside rich text. Left: the 5 steps of the implementation sequence in order, from \"Parse markup into items\" to \"Open and place tooltips, including nested ones\". Right: the implementation it describes: Game DNA keyword tooltips module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/keyword-tooltips/module/keyword-tooltips.js"
    lines: [260, 282]
    sha256: 0818674a149b09ff0c277718aa72c20d39c3f69bd06919643eeccba2ed2e35d4
    licence: MIT
    note: "Parsing markup into plain words, spaces, line breaks, numbers and keyword items, showing unknown keywords as plain text."
implementations:
  - id: lucemia-game-dna-keyword-tooltips
    variant: "Game DNA keyword tooltips module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that parses bracket markup, lays out wrapped rich text, highlights keywords and numbers, opens tooltips on hover, focus or tap, nests tooltips without loops, keeps them on screen, and supports pixel and HD fonts."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/keyword-tooltips/module/keyword-tooltips.js"
        lines: [260, 282]
        sha256: 0818674a149b09ff0c277718aa72c20d39c3f69bd06919643eeccba2ed2e35d4
        licence: MIT
        note: "Parsing markup into plain words, spaces, line breaks, numbers and keyword items."
related:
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

Text with keyword markup, a table of keyword definitions with titles and descriptions, font settings, and pointer or focus input.

## Reference mechanism

The markup is scanned for keyword tags. Text outside tags is split into words, spaces and line breaks, and numbers can be marked for highlighting. Each keyword tag is looked up; unknown keywords are shown as plain text. A keyword inside its own tooltip is not made live, which prevents loops.

The items are laid out into wrapped lines, and keyword positions are recorded as anchors. Keywords are drawn in a highlight colour. When the pointer hovers over an anchor, or it is focused or tapped, a tooltip opens next to it with the keyword's description, placed to stay on screen. Keywords inside a tooltip can open nested tooltips.

## Data contract

Inputs: markup text, keyword table, fonts, pointer. Settings: colours, tooltip delay, nesting. State: parsed items, layout, anchors, open tooltips. Output: drawn text and tooltips.

## Implementation sequence

1. Parse markup into items.
2. Lay out items into wrapped lines and record keyword anchors.
3. Draw text with highlighted keywords.
4. Detect hover, focus or tap on anchors.
5. Open and place tooltips, including nested ones.

## Pitfalls and failure modes

Keyword loops can open endless tooltips. Tooltips off screen cannot be read. Touch devices need tap handling. Unknown keywords should not break the text.

## Performance notes

Layout is cached until text or width changes.

## Test vectors

A sentence with a keyword shows it highlighted. Hovering opens its tooltip. A tooltip containing another keyword opens a nested tooltip. An unknown keyword shows as plain text.

## Alternatives

A glossary screen lists terms separately. Footnotes suit static text.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

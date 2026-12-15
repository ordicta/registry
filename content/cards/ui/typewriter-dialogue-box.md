---
id: ui.typewriter-dialogue-box
title: "Typewriter dialogue box with paging and fast-forward"
summary: "Show story lines in a framed box, reveal each line letter by letter at a set speed with pauses at punctuation, let a press finish the line or move on, and place the box so it does not cover the speaker or other HUD."
domain: ui
tags:
  - dialogue
  - typewriter
  - text-box
  - story
  - ui
  - discovered-via-game-dna
status: draft
diagram:
  file: typewriter-dialogue-box.svg
  alt: "Outline of Typewriter dialogue box with paging and fast-forward. Left: the 5 steps of the implementation sequence in order, from \"Open with a list of lines and lay out wrapping and pages\" to \"Close at the end and notify the game\". Right: the implementation it describes: Game DNA dialogue box module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/dialogue-box/module/dialogue-box.js"
    lines: [423, 450]
    sha256: 012d2520ad7de6ad6fcba8aca114f67529fbff798f1071f2c697855b1af70ba2
    licence: MIT
    note: "Updating the box: opening, typing letters over time with punctuation pauses and fast-forward, and finishing the line on a press."
implementations:
  - id: lucemia-game-dna-dialogue-box
    variant: "Game DNA dialogue box module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that wraps and pages lines, supports coloured text runs, inline pauses and jumps, a speaker name plate and portrait, autoplay, fast-forward while holding, and placement above or below the speaker that avoids obstacles."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/dialogue-box/module/dialogue-box.js"
        lines: [451, 463]
        sha256: aaf15aca947f2a7b207fe7f844a62cee9bc3644586be3f59d2b207d719a9329d
        licence: MIT
        note: "Waiting after a line is fully shown, then advancing on a press, while holding, or after the autoplay delay."
related:
  - gameplay.dialogue-scripting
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

Lines of text with optional speaker, portrait and markup for colour, pauses and jumps. The game sends presses and hold state, and passes the step time. Portraits and speakers may have screen rectangles that the box should avoid.

## Reference mechanism

The box moves through stages: opening, typing, waiting and closing. While opening, input is ignored for a short arming time so the press that started the conversation does not skip the first letters.

During typing, letters are revealed one at a time as time accumulates at the typing speed. Punctuation can add a pause, and a press instantly reveals the rest of the line. Holding the advance input types faster. A callback can play a small sound every few letters.

When the line is fully shown, the box waits. A press advances to the next page or line, holding advances after a short delay, and autoplay advances after a reading delay based on line length. At the end the box closes and reports whether it was skipped. Layout wraps text to the box width and splits long lines into pages. The box is placed at the top or bottom, choosing the side that leaves the speaker visible and avoids HUD rectangles.

## Data contract

Inputs: lines, presses, hold state, step time, speaker rectangles, obstacles. Settings: typing speed, fast-forward multiplier, open time, arming time, autoplay, placement. State: stage, shown letter count, accumulators, current line and page. Output: the drawn box, tick callbacks and end events.

## Implementation sequence

1. Open with a list of lines and lay out wrapping and pages.
2. Play the opening animation, ignoring input during the arming time.
3. Reveal letters over time, honouring pauses, and finish the line on a press.
4. Wait for a press, hold or autoplay delay, then advance to the next page or line.
5. Close at the end and notify the game.

## Pitfalls and failure modes

Counting letters by string index can split emoji or combined characters; count visible items instead. A press that opens the box can also skip it unless input is armed after opening. Very large step times after a tab switch can reveal a whole line at once; clamp the step. Placing the box over the speaker hides expressions.

## Performance notes

Drawing is a few dozen glyphs per frame. Glyph images can be cached per character and colour.

## Test vectors

A line types out over time and a press completes it at once. A second press moves to the next line. Holding advance speeds typing and then advances. The opening press does not skip the first line.

## Alternatives

Showing whole lines at once is simpler but less lively. Dialogue trees add choices on top of this box.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

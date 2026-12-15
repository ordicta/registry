---
id: ui.world-space-speech-bubbles
title: "Speech bubbles above characters that avoid overlap"
summary: "Show short lines in bubbles above characters while play continues, follow each speaker as it moves, and try a list of positions around the head until the bubble is clear of other bubbles, HUD and the screen edge."
domain: ui
tags:
  - speech-bubbles
  - barks
  - world-space
  - placement
  - ui
  - discovered-via-game-dna
status: draft
diagram:
  file: world-space-speech-bubbles.svg
  alt: "Outline of Speech bubbles above characters that avoid overlap. Left: the 5 steps of the implementation sequence in order, from \"Create a bubble for a speaker and line, and measure the wrapped text\" to \"Animate pop, typing, hold and fade, and remove finished bubbles\". Right: the implementation it describes: Game DNA bark bubbles module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/bark-bubbles/module/bark-bubbles.js"
    lines: [265, 281]
    sha256: 7085d49427236c3aca0f48e3de6d216e7a7a3c1822f1854aab614d78776b768f
    licence: MIT
    note: "Candidate bubble positions around the speaker's head, each with a side for the tail and a preference cost."
implementations:
  - id: lucemia-game-dna-bark-bubbles
    variant: "Game DNA bark bubbles module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that picks lines for events from voice tables without repeating the last line, pops bubbles out of the speaker, types the text, keeps bubbles apart and off HUD rectangles, points to speakers that are off screen, and limits how many bubbles show at once."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/bark-bubbles/module/bark-bubbles.js"
        lines: [265, 281]
        sha256: 7085d49427236c3aca0f48e3de6d216e7a7a3c1822f1854aab614d78776b768f
        licence: MIT
        note: "Candidate bubble positions around the speaker's head, each with a side for the tail and a preference cost."
related:
  - ui.typewriter-dialogue-box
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

Characters with ids and head positions, short lines of text or event names that choose a line from a voice table, and rectangles of HUD elements to avoid. The game keeps running while bubbles show.

## Reference mechanism

A bubble is created for a speaker with a line, wraps the text to a width and measures its size. It pops out from the speaker, types its letters, holds, then fades.

Placement is stored as an offset from the speaker's head, so the bubble follows the speaker. Candidate positions are tried in order of preference: centred above the head, shifted left or right above it, higher up, beside the head on either side, and below the character. Each candidate is scored by overlap with other bubbles, HUD rectangles and the screen edge, plus its preference cost, and the best is chosen. The tail points from the bubble toward the speaker.

If the speaker is off screen, the bubble stays inside the screen with a pointer toward the speaker. A limit on the number of bubbles removes the oldest when needed.

## Data contract

Inputs: speaker ids and anchors, text or events, voice tables, obstacles. Settings: lifetime, typing speed, maximum bubbles, margins, style. State: active bubbles with offsets, timers and chosen positions. Output: drawn bubbles.

## Implementation sequence

1. Create a bubble for a speaker and line, and measure the wrapped text.
2. Build candidate positions around the speaker's head.
3. Score candidates by overlap with bubbles, HUD and edges, and pick the best.
4. Store the offset relative to the head so the bubble follows movement.
5. Animate pop, typing, hold and fade, and remove finished bubbles.

## Pitfalls and failure modes

Bubbles fixed to screen positions drift away from moving characters. Crowded fights stack bubbles on top of each other unless overlap is checked. Bubbles covering HUD hide important information. Repeating the same line often feels robotic.

## Performance notes

Placement checks a small list of candidates against a few rectangles per bubble.

## Test vectors

A guard spotting the player shows an alarm bubble above its head. Two nearby speakers get bubbles in different positions. A speaker walking keeps its bubble above it. A speaker off screen gets a bubble at the edge pointing toward it.

## Alternatives

Fixed subtitle text at the bottom is simpler but loses who is speaking. Speech in a dialogue box pauses play.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

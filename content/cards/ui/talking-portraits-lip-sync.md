---
id: ui.talking-portraits-lip-sync
title: "Talking portraits whose mouths follow typed dialogue"
summary: "Show the speaker's portrait beside dialogue and move its mouth only while letters are typed: spaces close the mouth, punctuation adds a pause, and inline tags can change the expression mid-line, while the portrait blinks and breathes."
domain: ui
tags:
  - portraits
  - dialogue
  - lip-sync
  - expressions
  - typewriter
  - discovered-via-game-dna
status: draft
diagram:
  file: talking-portraits-lip-sync.svg
  alt: "Outline of Talking portraits whose mouths follow typed dialogue. Left: the 5 steps of the implementation sequence in order, from \"Parse the speaker and expression tags\" to \"Blink and breathe between lines\". Right: the implementation it describes: Game DNA talking-portraits module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/talking-portraits/module/talking-portraits.js"
    lines: [41, 42]
    sha256: 276409fba8bc09545d4dfd19c72a983b728809818431d90a94e32a538d2c286e
    licence: MIT
    note: "Classing each character as speech, a space or a pause for the mouth."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/talking-portraits/module/talking-portraits.js"
    lines: [246, 265]
    sha256: fa1537e5ed3ae046b689fd5da5c3c484db07e4f0a13f2fa57d7680635677cbbf
    licence: MIT
    note: "Starting a line: finding the speaker from a name prefix, reading expression tags, and choosing the starting expression and side."
implementations:
  - id: lucemia-game-dna-talking-portraits
    variant: "Game DNA talking-portraits module"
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
        path: "elements/talking-portraits/module/talking-portraits.js"
        lines: [41, 42]
        sha256: 276409fba8bc09545d4dfd19c72a983b728809818431d90a94e32a538d2c286e
        licence: MIT
        note: "Classing each character as speech, a space or a pause for the mouth."
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/talking-portraits/module/talking-portraits.js"
        lines: [246, 265]
        sha256: fa1537e5ed3ae046b689fd5da5c3c484db07e4f0a13f2fa57d7680635677cbbf
        licence: MIT
        note: "Starting a line: finding the speaker from a name prefix, reading expression tags, and choosing the starting expression and side."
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

Dialogue lines, a cast of portraits with expressions, and the typewriter progress.

## Reference mechanism

A line can name its speaker with a prefix, or the game passes the speaker. Expression tags in the text are read and removed, and their positions are kept. The starting expression comes from the option, a tag at the start, or the previous expression.

As the typewriter reveals characters, each character is classed. A letter is speech and the mouth moves between frames. A space closes the mouth. Punctuation is a pause, with longer pauses after stronger marks.

When a tag position is reached, the expression changes. The portrait blinks at intervals and breathes slightly, and can shift posture. The portrait panel can sit inside the dialogue box or rise above it on either side.

## Data contract

Inputs: line, speaker, expressions. Settings: typing speed, pause lengths, side. State: shown characters, mouth frame, expression, blink timer. Output: portrait and typed text.

## Implementation sequence

1. Parse the speaker and expression tags.
2. Reveal characters over time.
3. Class the current character and set the mouth.
4. Apply expression changes at tag positions.
5. Blink and breathe between lines.

## Pitfalls and failure modes

Mouths moving during spaces look odd. Tags shown as text break immersion. Portraits that jump when posture changes distract.

## Performance notes

Small sprite draws per frame.

## Test vectors

The mouth moves while letters type and closes on spaces. A comma pauses typing. An expression tag changes the face mid-line.

## Alternatives

Audio-driven lip sync from voice volume. Static portraits.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

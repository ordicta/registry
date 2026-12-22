---
id: audio.chip-music-tracker-synthesis
title: "Chip music synthesised from tracker patterns"
summary: "Play four-channel chip music from pattern data: two pulse leads, a triangle bass and a noise drum kit, compiled from an order of patterns into timed events, synthesised with arpeggios, vibrato and slides, and looped without a seam."
domain: audio
tags:
  - chip-music
  - tracker
  - synthesis
  - web-audio
  - loop
  - discovered-via-game-dna
status: draft
diagram:
  file: chip-music-tracker-synthesis.svg
  alt: "Outline of Chip music synthesised from tracker patterns. Left: the 5 steps of the implementation sequence in order, from \"Parse and validate the song\" to \"Play and loop on the music clock\". Right: the implementation it describes: Game DNA chip-music module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/chip-music/module/chip-music.js"
    lines: [80, 84]
    sha256: 843f5c2218066c7a997681166dc48577f1eb8ddaa8c1286c1fb4764891985b94
    licence: MIT
    note: "Compiling a song: reading tempo, rows per beat and the order of patterns before flattening them into per-channel events."
implementations:
  - id: lucemia-game-dna-chip-music
    variant: "Game DNA chip-music module"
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
        path: "elements/chip-music/module/chip-music.js"
        lines: [80, 84]
        sha256: 843f5c2218066c7a997681166dc48577f1eb8ddaa8c1286c1fb4764891985b94
        licence: MIT
        note: "Compiling a song: reading tempo, rows per beat and the order of patterns before flattening them into per-channel events."
related:
  - audio.procedural-sfx-synthesis
  - audio.lookahead-scheduling
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-22
leave_alone:
  - "The game's state and its random numbers. The synthesiser plays song data and reports a clock; it does not change play."
  - "The game's input handling. The player only listens for the first press or tap, which a browser needs before sound can start."
  - "The song data, which is read as given. A bad token is reported rather than quietly rewritten."
---

## Inputs and assumptions

Song data: tempo, rows per beat, patterns per channel, an order list, loop settings and instrument settings.

## Reference mechanism

Each pattern lists tokens per channel: notes, drum hits, holds and rests, with lengths in rows. The compiler checks tempo and order, then flattens the order of patterns into event lists per channel with absolute rows. Each note lasts until the following event begins, unless a hold lengthens it.

The synthesiser renders each channel to samples: pulse waves with duty cycles, a stepped triangle bass and noise drums, with effects such as arpeggio, vibrato and slides.

For seamless loops, the loop length is a whole number of samples. The song is synthesised for a first pass, then a second pass over the loop region continues from the state at the end of the first pass until tails die out, and the loop region is copied so the wrap joins without a seam. Note starts reset oscillator phase with a short crossfade.

## Data contract

Inputs: song data. Settings: instruments, effects, loop point. State: compiled events, rendered buffers. Output: audio buffers per channel and mixed output.

## Implementation sequence

1. Parse and validate the song.
2. Flatten the order into channel events.
3. Synthesise channels to samples.
4. Render a second pass for the loop region.
5. Play and loop on the music clock.

## Pitfalls and failure modes

Loops with fractional sample lengths click. Tails cut at the loop point are audible. Invalid tokens should be reported, not crash.

## Performance notes

Rendering is offline or cached; playback is cheap.

## Test vectors

A song compiles into events per channel. The loop wraps without a click. A bad token reports a problem.

## Alternatives

Recorded music files. Sample-based trackers.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

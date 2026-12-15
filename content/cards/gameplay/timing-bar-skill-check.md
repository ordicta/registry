---
id: gameplay.timing-bar-skill-check
title: "Timing bar skill checks with graded hit zones"
summary: "Show a bar with coloured zones and a marker that sweeps back and forth, grade the press by the zone under the marker as perfect, good or miss, support several hits in a row, and speed up or ease the marker to change difficulty."
domain: gameplay
tags:
  - skill-check
  - timing
  - minigame
  - grading
  - input
  - discovered-via-game-dna
status: draft
diagram:
  file: timing-bar-skill-check.svg
  alt: "Outline of Timing bar skill checks with graded hit zones. Left: the 5 steps of the implementation sequence in order, from \"Start a check and lay out zones\" to \"Repeat for the number of hits, then show the summary\". Right: the implementation it describes: Game DNA timing bar module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/timing-bar/module/timing-bar.js"
    lines: [250, 286]
    sha256: 3ed8db0318d56e232c97cde7adbe7c69ea2c86c4e0040dc9f76c36a22b4dddd0
    licence: MIT
    note: "Marker speed with optional acceleration, and resolving a press: grade from the column under the marker, offset from the best centre, result record and next stage."
implementations:
  - id: lucemia-game-dna-timing-bar
    variant: "Game DNA timing bar module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module for lock picking, timed attack bonuses, forging and fishing checks, with zone layouts, linear or back-and-forth motion, sine easing, acceleration, timeouts, result bursts and summaries, and placement clear of HUD."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/timing-bar/module/timing-bar.js"
        lines: [237, 249]
        sha256: c51234ef3c9d2a65e2c28d5b8674ef111e332e5f9b5720756126914db7d9670a
        licence: MIT
        note: "Marker motion: folding back and forth, sine easing, and finding when the marker crosses a column."
related:
  - gameplay.rhythm-beat-judging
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

A skill check request with number of hits, speed, zone sizes and motion. The player presses a button. The game receives grades.

## Reference mechanism

The marker moves along the bar. Its phase increases with time at the set speed, which can accelerate as hits go on. For back-and-forth motion the phase is folded so the marker reverses at the ends. Optional sine easing slows the marker near the ends.

Zones are placed on the bar, with a narrow perfect zone inside a wider good zone. On a press, the column under the marker gives the grade, and the offset from the best centre is recorded. A timeout counts as a miss. Each result triggers a burst, sound and optional shake. After the required hits, a summary grade is shown.

## Data contract

Inputs: check settings, presses, step time. State: phase, zones, hits, results, stage. Output: grades, offsets, summary and drawn bar.

## Implementation sequence

1. Start a check and lay out zones.
2. Advance the marker phase each update.
3. On press, find the marker column and grade it.
4. Record the result and show feedback.
5. Repeat for the number of hits, then show the summary.

## Pitfalls and failure modes

Reading presses on a later frame can misgrade near zone edges. Zones that are too small feel unfair. A marker that moves with frame rate changes difficulty.

## Performance notes

Constant work per frame.

## Test vectors

Pressing in the perfect zone gives perfect. Pressing outside zones gives miss. A timeout gives miss. Several hits produce a summary.

## Alternatives

Rhythm note lanes suit music games. Hold-and-release power meters suit casting strength.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

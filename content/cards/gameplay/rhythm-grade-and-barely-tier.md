---
id: gameplay.rhythm-grade-and-barely-tier
title: "Rhythm grading with a barely tier and section results"
summary: "Add grading on top of beat judging: a fourth tier, barely, at the edge of the good window, a sound per tier played on the beat, a score from tier weights turned into a letter grade, and results per section."
domain: gameplay
tags:
  - rhythm
  - grading
  - score
  - feedback
  - music
  - discovered-via-game-dna
status: draft
diagram:
  file: rhythm-grade-and-barely-tier.svg
  alt: "Outline of Rhythm grading with a barely tier and section results. Left: the 5 steps of the implementation sequence in order, from \"Receive judged presses with tiers\" to \"Choose the grade and build section results\". Right: the implementation it describes: Game DNA rhythm-grade module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/rhythm-grade/module/rhythm-grade.js"
    lines: [96, 100]
    sha256: f0e51598bd032fdd0a43e143d448b91ee8b8d173ce45de46130c55788a2440fb
    licence: MIT
    note: "Score as the average tier weight, and grade from the highest grade whose minimum the score reaches."
implementations:
  - id: lucemia-game-dna-rhythm-grade
    variant: "Game DNA rhythm-grade module"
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
        path: "elements/rhythm-grade/module/rhythm-grade.js"
        lines: [96, 100]
        sha256: f0e51598bd032fdd0a43e143d448b91ee8b8d173ce45de46130c55788a2440fb
        licence: MIT
        note: "Score as the average tier weight, and grade from the highest grade whose minimum the score reaches."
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
updated: 2026-12-22
leave_alone:
  - "The beat judge's windows and ratings. Grading reads each rating and only splits the outer part of good into barely."
  - "The judge's combo and claimed beats, which stay with the judge."
---

## Inputs and assumptions

Judged events with tier, timing offset and section, and grading rules with weights and grade thresholds.

## Reference mechanism

Each judged press gets a tier: perfect, good, barely or miss. Barely sits at the outer edge of the good window.

The score is the average of the tier weights over all events. Grades are sorted by minimum score, and the grade is the highest one whose minimum the score reaches.

Each tier has its own sound, played on the beat it answered. A late press sounds at the press itself rather than a frame later.

Results include counts per tier, early and late tendencies, and per-section results. A failed perfect challenge names the section of the miss that ended it. Rating pops are placed where they do not cover characters.

## Data contract

Inputs: judged events, rules. Settings: weights, grade thresholds, sounds. State: events, sections. Output: score, grade, results and sounds.

## Implementation sequence

1. Receive judged presses with tiers.
2. Add the barely tier at the edge of good.
3. Play the tier sound on the beat.
4. Average tier weights into a score.
5. Choose the grade and build section results.

## Pitfalls and failure modes

Weights that reward misses distort grades. Sounds played late feel off beat. Rules from outside packs must be validated.

## Performance notes

Scoring is linear in events.

## Test vectors

All perfect gives the top grade. A run of barely results lowers the grade. A failed challenge names its section.

## Alternatives

Simple hit counts. Combo multipliers.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

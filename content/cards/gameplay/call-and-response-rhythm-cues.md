---
id: gameplay.call-and-response-rhythm-cues
title: "Call-and-response rhythm cues on the beat"
summary: "Have a caller show a rhythm on the beat, then ask the player to repeat it a set number of beats later: build a timeline of tell, call and answer beats, open an answer window around the due presses, and grade each press against its due beat."
domain: gameplay
tags:
  - rhythm
  - call-and-response
  - cues
  - timing
  - music
  - discovered-via-game-dna
status: draft
diagram:
  file: call-and-response-rhythm-cues.svg
  alt: "Outline of Call-and-response rhythm cues on the beat. Left: the 5 steps of the implementation sequence in order, from \"Build the pattern timeline\" to \"Report the result\". Right: the implementation it describes: Game DNA call-response module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/call-response/module/call-response.js"
    lines: [96, 101]
    sha256: 60c1a203d4b5dbd9d45532741d04ddfe4d512fcaf111b684eed1504e4f3cb312
    licence: MIT
    note: "Building a pattern's timeline relative to the tell beat: call beats, answer beats a gap later, and the end."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/call-response/module/call-response.js"
    lines: [388, 392]
    sha256: 6058b3c7adbfd385486e85bc8ea374a1f3d24d401ad4a52e3a843f7676200e65
    licence: MIT
    note: "When presses can count as answers: a window opening shortly before the cue's earliest due beat and closing after the last one."
implementations:
  - id: lucemia-game-dna-call-response
    variant: "Game DNA call-response module"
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
        path: "elements/call-response/module/call-response.js"
        lines: [96, 101]
        sha256: 60c1a203d4b5dbd9d45532741d04ddfe4d512fcaf111b684eed1504e4f3cb312
        licence: MIT
        note: "Building a pattern's timeline relative to the tell beat: call beats, answer beats a gap later, and the end."
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/call-response/module/call-response.js"
        lines: [388, 392]
        sha256: 6058b3c7adbfd385486e85bc8ea374a1f3d24d401ad4a52e3a843f7676200e65
        licence: MIT
        note: "When presses can count as answers: a window opening shortly before the cue's earliest due beat and closing after the last one."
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
  - "The game's damage and other rules. A cue says when a press is due and how it was rated, and the game decides the result."
  - "Presses made when no answer is due. They stay free for the game's own actions."
  - "The shared beat clock, output latency and calibration offset, which are read from the beat judge when there is one."
---

## Inputs and assumptions

Patterns, beat clock or tempo, and player presses with timestamps.

## Reference mechanism

A pattern lists call beats as fractions of a beat, a lead before the first call, and a gap between the call and the answer. The timeline places the tell at beat zero, the calls after the lead, the answers the gap later, and the end shortly after the last answer.

A cue starts on the first grid beat after the previous cue ends plus a rest. The caller shows each call beat with a visual and sound. The player repeats the rhythm on the answer beats.

Answers are accepted from a little under a beat ahead of the earliest expected press until the final timing window closes. Presses in the zone are matched to due beats and graded by distance. Presses nowhere near any expected beat are ignored, but a press that lands close yet outside a window counts against the nearest beat, so mashing does not score.

Cues can be read with sound off through visual tells.

## Data contract

Inputs: patterns, beat clock, presses. Settings: gap, windows, rest beats. State: live cues, slots and ratings. Output: cue visuals, sounds and results.

## Implementation sequence

1. Build the pattern timeline.
2. Schedule the cue on the beat grid.
3. Show and play the call beats.
4. Collect presses in the answer zone and grade them.
5. Report the result.

## Pitfalls and failure modes

Judging by frame time instead of event time adds latency. Mashing must not score. Clock stalls desynchronise cues.

## Performance notes

Small per cue.

## Test vectors

A pattern's answers fall the gap after its calls. A press on the due beat is perfect. A stray press far away costs nothing.

## Alternatives

Falling-note rhythm games. Free-form rhythm judging.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

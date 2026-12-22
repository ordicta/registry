---
id: animation.beat-synced-character-motion
title: "Beat-synced bobbing, squash and stumble for characters"
summary: "Move characters and props on the music beat: lean back and rise just before each beat, squash on the beat, deeper on the first beat of a bar, then bounce, sway or hop, with an accent on a hit beat and a stumble on a miss."
domain: animation
tags:
  - rhythm
  - beat
  - animation
  - squash
  - music
  - discovered-via-game-dna
status: draft
diagram:
  file: beat-synced-character-motion.svg
  alt: "Outline of Beat-synced bobbing, squash and stumble for characters. Left: the 5 steps of the implementation sequence in order, from \"Choose the beat source and read phase and tempo\" to \"Apply the pose when drawing each object\". Right: the implementation it describes: Game DNA beat-synced animation module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/beat-pose/module/beat-pose.js"
    lines: [322, 340]
    sha256: 74423a292f4aa58a0ceafcd3bd93fdc39d86c2aa8dc7ddcd86e3e585c009bd8b
    licence: MIT
    note: "Accent on a landed beat, scaled by rating, and a stumble on a miss that lasts a little over one beat."
implementations:
  - id: lucemia-game-dna-beat-pose
    variant: "Game DNA beat-synced animation module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that reads beat phase from chip music, a beat judge or its own tempo, attaches motion styles to characters and props, adds accents and stumbles from hit ratings, and respects reduced-motion settings."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/beat-pose/module/beat-pose.js"
        lines: [322, 340]
        sha256: 74423a292f4aa58a0ceafcd3bd93fdc39d86c2aa8dc7ddcd86e3e585c009bd8b
        licence: MIT
        note: "Accent on a landed beat, scaled by rating, and a stumble on a miss that lasts a little over one beat."
related:
  - gameplay.rhythm-beat-judging
  - animation.squash-and-stretch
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
  - "Positions, collision shapes and game state. The pose is applied only when a character or prop is drawn."
  - "Input handling and the game's random numbers, which the motion never uses."
  - "The beat clock and the hit ratings, which are read as given."
---

## Inputs and assumptions

A beat clock giving the current beat phase and tempo, a list of attached characters or props with a motion style, and optional hit ratings from a rhythm judge.

## Reference mechanism

For each attached object, the beat phase from 0 to 1 drives a pose. Just before the beat the object rises and leans back slightly as a tell. On the beat it squashes, more strongly on the first beat of each bar. After the beat it returns with a bounce, sway, hop, float or glow depending on its style.

When the player lands a beat, an accent is added, stronger for perfect than for good or barely. A landed beat also ends a stumble in progress. When the player misses, a stumble makes the object lurch to one side for a little more than one beat.

The beat source can be the music, a beat judge or an internal tempo clock.

## Data contract

Inputs: beat phase, tempo, attachments with style, ratings. Settings: strength, reduced motion. State: events for accents and stumbles with start time and duration. Output: offsets, scale and rotation for each attached object.

## Implementation sequence

1. Choose the beat source and read phase and tempo.
2. Attach objects with motion styles.
3. Compute the base pose from beat phase, with anticipation before the beat and squash on it.
4. Add accents from landed beats and stumbles from misses.
5. Apply the pose when drawing each object.

## Pitfalls and failure modes

Using frame time instead of the audio clock drifts from the music. Motion that is too strong makes the game hard to read. Ignoring reduced-motion preferences can cause discomfort.

## Performance notes

Pose calculation is a few trigonometric operations per attached object.

## Test vectors

On each beat the object squashes and returns. The first beat of a bar squashes more. A perfect hit adds a bigger accent than a good hit. A miss causes a stumble.

## Alternatives

Pre-animated sprite loops synced to tempo are simpler but less reactive. Audio-reactive scaling from loudness follows volume rather than beats.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

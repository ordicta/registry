---
id: gameplay.sword-swing-arc-combos
title: "Sword swings with anticipation, a sweeping arc and combos"
summary: "Swing a sword through anticipation, active and recovery frames; during the active frames the hit arc sweeps from one side to the other, so each enemy is struck when the blade reaches it, and a late press chains the next swing."
domain: gameplay
tags:
  - sword
  - melee
  - combo
  - hitbox
  - input-buffer
  - discovered-via-game-dna
status: draft
diagram:
  file: sword-swing-arc-combos.svg
  alt: "Outline of Sword swings with anticipation, a sweeping arc and combos. Left: the 5 steps of the implementation sequence in order, from \"Read the combo step's frame data\" to \"Buffer a late press and chain the next step, or finish recovery\". Right: the implementation it describes: Game DNA sword-combat module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/sword-combat/module/sword-combat.js"
    lines: [117, 146]
    sha256: b51175fb40012cd323a7f791ace1d49be3c6bc0fcd3df42e8a526c1e866f8954
    licence: MIT
    note: "Frame data per combo step, starting a swing, its phase, the swept angle range and the sector test."
implementations:
  - id: lucemia-game-dna-sword-combat
    variant: "Game DNA sword-combat module"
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
        path: "elements/sword-combat/module/sword-combat.js"
        lines: [117, 146]
        sha256: b51175fb40012cd323a7f791ace1d49be3c6bc0fcd3df42e8a526c1e866f8954
        licence: MIT
        note: "Frame data per combo step, starting a swing, its phase, the swept angle range and the sector test."
related:
  - gameplay.hit-stop-and-screen-shake
  - gameplay.attack-telegraphs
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
  - "The player's walking code. The module moves the player only for knockback and reports when walking is allowed."
  - "The game's wall test. Knockback asks it whether a position is blocked and never moves a body into a blocked one."
---

## Inputs and assumptions

The game's own state, input and update loop; the module adds the technique on top without changing the game's rules unless noted.

## Reference mechanism

Each combo step has its own frame counts for anticipation, active and recovery, plus reach, arc width, damage and knockback; the finisher is slower, wider and hits harder. A swing starts facing a direction quantised to four or eight ways, and remembers which enemies it has already hit.

The phase comes from the frame counter. During the active frames the blade's angle moves across the arc, and the swept range runs from the arc's start to the blade's current angle. An enemy is hit when a point of its hurtbox lies inside that swept sector within reach, and each enemy is hit once per swing.

A press during the last few frames of a swing is buffered and starts the next combo step, cutting the recovery short. A press earlier than that is ignored.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Read the combo step's frame data.
2. Start the swing in the chosen direction.
3. Advance anticipation, then active frames, tracking the swept arc.
4. Test enemy hurtboxes against the swept sector and record hits.
5. Buffer a late press and chain the next step, or finish recovery.

## Pitfalls and failure modes

Testing only the final arc hits everything at once and looks wrong. Forgetting per-swing hit memory damages the same enemy every frame. Buffering too early makes combos feel automatic.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

A swing hits an enemy on the frame the blade passes it. A press near the end starts the next swing. The finisher hits harder.

## Alternatives

Static arc hitboxes. Animation-event hitboxes.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

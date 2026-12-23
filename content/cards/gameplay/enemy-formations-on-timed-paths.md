---
id: gameplay.enemy-formations-on-timed-paths
title: "Enemy formations that follow paths by age"
summary: "Send enemies into a shooter in groups: each member follows a path that depends only on its age, members start with staggered delays depending on the formation, such as line, fan, swoop or column, and the group tracks how many are alive."
domain: gameplay
tags:
  - shooter
  - formations
  - waves
  - paths
  - enemies
  - discovered-via-game-dna
status: draft
diagram:
  file: enemy-formations-on-timed-paths.svg
  alt: "Outline of Enemy formations that follow paths by age. Left: the 5 steps of the implementation sequence in order, from \"Read the group definition\" to \"Track kills and drops\". Right: the implementation it describes: Game DNA vertical-shooter module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/vertical-shooter/module/vertical-shooter.js"
    lines: [169, 180]
    sha256: e76558c7a141308a151503694e88af83757ccd7c28f60d0de424f878c5adfbe6
    licence: MIT
    note: "Spawning a group: formation choice, member count, and staggered start delays per formation."
implementations:
  - id: lucemia-game-dna-vertical-shooter
    variant: "Game DNA vertical-shooter module"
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
        path: "elements/vertical-shooter/module/vertical-shooter.js"
        lines: [169, 180]
        sha256: e76558c7a141308a151503694e88af83757ccd7c28f60d0de424f878c5adfbe6
        licence: MIT
        note: "Spawning a group: formation choice, member count, and staggered start delays per formation."
related:
  - gameplay.bullet-pattern-emitter
  - gameplay.horde-survival-auto-weapons
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-23
leave_alone:
  - "The bullets. This module decides when an enemy fires, and the bullet module moves the bullets and tests them against the player."
  - "Enemy positions between steps. They are worked out again from age every step, so a push written straight into the position is lost."
---

## Inputs and assumptions

The game's own state, input and update loop; the module adds the technique on top without changing the game's rules unless noted.

## Reference mechanism

A wave lists groups, each with an enemy type, a count, a formation and a side to enter from. Unknown enemy types are reported and skipped.

Each member has an age that starts negative by a delay depending on the formation: a line staggers members slightly, a fan a little more, a swoop more still, and a column the most. A member becomes active when its age reaches zero.

A member's position is computed from its age and formation, so the path is the same every time and can be replayed or frozen for stills. The group counts alive and killed members, and can drop an item when the group is cleared.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Read the group definition.
2. Create the group and its members.
3. Give each member a staggered negative starting age.
4. Update positions from age and formation.
5. Track kills and drops.

## Pitfalls and failure modes

Paths tied to frame count drift with frame rate. Members spawning on screen look sudden. Group drop logic must handle members leaving.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

A column enters one by one. The same age gives the same position. Clearing a group can drop an item.

## Alternatives

Scripted per-enemy paths. Physics-driven enemies.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

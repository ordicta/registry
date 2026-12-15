---
id: gameplay.rank-lines-and-skill-reach
title: "Battle ranks: who can use a skill and whom it can hit"
summary: "Place each side of a turn battle in a line of ranks from front to back, give every skill a list of ranks it may start from and the enemy or ally ranks it can reach, and update ranks when units move, swap, fall or die."
domain: gameplay
tags:
  - ranks
  - turn-based
  - skills
  - targeting
  - battle
  - discovered-via-game-dna
status: draft
diagram:
  file: rank-lines-and-skill-reach.svg
  alt: "Outline of Battle ranks: who can use a skill and whom it can hit. Left: the 5 steps of the implementation sequence in order, from \"Build lines for each side\" to \"Animate slides\". Right: the implementation it describes: Game DNA rank positions module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/rank-positions/module/rank-positions.js"
    lines: [279, 302]
    sha256: 34077232a6b1ae250ec4e82ca414b6204a331628db1ec58ab6c7b1845ba7c92a
    licence: MIT
    note: "Checking whether an actor can use a skill from its current rank, and listing the living targets in the ranks the skill can hit."
implementations:
  - id: lucemia-game-dna-rank-positions
    variant: "Game DNA rank positions module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that keeps each side's line, moves, swaps and shifts units with slide animations, closes gaps when units fall or die, keeps corpses in place when needed, revives units, and reports why a skill cannot be used."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/rank-positions/module/rank-positions.js"
        lines: [279, 302]
        sha256: 34077232a6b1ae250ec4e82ca414b6204a331628db1ec58ab6c7b1845ba7c92a
        licence: MIT
        note: "Checking whether an actor can use a skill from its current rank and listing targets."
related:
  - gameplay.active-time-battle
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

Two sides, each with units in an ordered line, and skill definitions that list usable ranks, target side and reachable ranks. The game applies damage and effects.

## Reference mechanism

Each side has a line of entries, rank 1 at the front. A skill lists the ranks from which it can be used and the ranks it can hit on its target side. To check a skill, the actor must be alive and in the line, its rank must be in the skill's usable ranks, and there must be at least one valid target unless the skill targets itself or moves the actor.

Targets are entries on the chosen side whose rank is in the skill's hit ranks, skipping dead units unless the skill targets corpses.

When units move forward or back, swap or are pushed, the line order changes and slides are animated. When a unit dies, units behind move forward to close the gap unless corpses stay.

## Data contract

Inputs: lines per side, skills, move requests. State: order, corpses, slide animations. Output: usable checks with reasons, target lists, rank queries.

## Implementation sequence

1. Build lines for each side.
2. For a skill, check actor rank against usable ranks.
3. List targets in reachable ranks on the target side.
4. Apply moves, swaps and deaths, updating order.
5. Animate slides.

## Pitfalls and failure modes

Not closing gaps after deaths leaves skills unable to reach. Allowing skills from wrong ranks breaks positioning tactics. Forgetting corpses can break revive skills.

## Performance notes

Checks scan a line of a few units.

## Test vectors

A front-rank sword skill cannot be used from the back rank. A bow hits back ranks. When the front unit dies, the next moves forward.

## Alternatives

Grid positions with ranges are more spatial. Free placement suits action battles.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

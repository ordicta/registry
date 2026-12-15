---
id: gameplay.squad-formation-front-and-back-rows
title: "Squad formations with front and back rows"
summary: "Arrange each side's units on a small grid with a front row facing the enemy and a back row behind: melee reach only the front row while anyone stands there, ranged and magic attacks reach the back, and units are seated with melee in front."
domain: gameplay
tags:
  - squad
  - formation
  - rows
  - tactics
  - targeting
  - discovered-via-game-dna
status: draft
diagram:
  file: squad-formation-front-and-back-rows.svg
  alt: "Outline of Squad formations with front and back rows. Left: the 5 steps of the implementation sequence in order, from \"Create or refresh squads\" to \"Draw the formation\". Right: the implementation it describes: Game DNA squad-formation module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/squad-formation/module/squad-formation.js"
    lines: [197, 200]
    sha256: d9e077f67d07031bc3bf32a333d8aa23bb3083624ecfa1ce1725753e3bb0e17b
    licence: MIT
    note: "Whether one blow is allowed and its multiplier, from the attacker's and target's slots."
implementations:
  - id: lucemia-game-dna-squad-formation
    variant: "Game DNA squad-formation module"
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
        path: "elements/squad-formation/module/squad-formation.js"
        lines: [197, 200]
        sha256: d9e077f67d07031bc3bf32a333d8aa23bb3083624ecfa1ce1725753e3bb0e17b
        licence: MIT
        note: "Whether one blow is allowed and its multiplier, from the attacker's and target's slots."
related:
  - gameplay.rank-lines-and-skill-reach
  - gameplay.enemy-threat-range-overlay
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

Squads of units with roles such as melee, ranged or magic, and attacks between them.

## Reference mechanism

Each squad has slots in two rows, a front row facing the enemy and a back row behind. Units already seated keep their slot; new units take a given free slot, otherwise a suggested slot, otherwise any free slot. Suggestions put melee units in front, the sturdiest in the middle lane, and ranged or magic units behind.

For one blow, the rules decide whether it is allowed, its multiplier and why. Melee can only reach the front row while anyone stands there; once the front row is empty, the back row can be reached. Ranged and magic attacks can reach the back row. A back-row melee attacker may be unable to strike, depending on settings.

Units not in a squad get no row effect.

## Data contract

Inputs: squads, slots, units, attacks. Settings: row rules, back-row melee. State: slot assignments. Output: allowed targets, multipliers and drawn formations.

## Implementation sequence

1. Create or refresh squads.
2. Seat units in slots.
3. For an attack, find attacker and target slots.
4. Decide if the blow is allowed and its multiplier.
5. Draw the formation.

## Pitfalls and failure modes

Rows that never open make back units unreachable. Reseating units every refresh loses player choices. Units outside squads need clear rules.

## Performance notes

Small rule checks.

## Test vectors

Melee cannot hit the back row while the front row stands. After the front row falls, melee can reach the back. Ranged attacks hit the back row.

## Alternatives

Rank lines. Free positioning.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

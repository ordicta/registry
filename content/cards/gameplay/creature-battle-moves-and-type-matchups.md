---
id: gameplay.creature-battle-moves-and-type-matchups
title: "Turn-based creature battles with moves and type matchups"
summary: "Run a turn-based creature battle where each side chooses a command, such as one of up to four moves with limited uses, an item or a switch; order actions by priority and speed, and compute damage from level, power, stats, types and rolls."
domain: gameplay
tags:
  - battle
  - turn-based
  - types
  - moves
  - damage
  - discovered-via-game-dna
status: draft
diagram:
  file: creature-battle-moves-and-type-matchups.svg
  alt: "Outline of Turn-based creature battles with moves and type matchups. Left: the 5 steps of the implementation sequence in order, from \"Collect commands for each active creature\" to \"Apply status effects and show the results as beats\". Right: the implementation it describes: Game DNA four-move-battle module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/four-move-battle/module/four-move-battle.js"
    lines: [425, 428]
    sha256: e9c2b8a257582c73b866c581cea7cae6c9c9190d0129f11c800a2c0f0694750c
    licence: MIT
    note: "The damage formula: level, move power, attack and defence, then same-type bonus, effectiveness, critical and roll."
implementations:
  - id: lucemia-game-dna-four-move-battle
    variant: "Game DNA four-move-battle module"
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
        path: "elements/four-move-battle/module/four-move-battle.js"
        lines: [425, 428]
        sha256: e9c2b8a257582c73b866c581cea7cae6c9c9190d0129f11c800a2c0f0694750c
        licence: MIT
        note: "The damage formula: level, move power, attack and defence, then same-type bonus, effectiveness, critical and roll."
related:
  - gameplay.active-time-battle
  - ui.combat-forecast-window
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

The game's own state, input and update loop; the module adds the technique on top without changing the game's rules unless noted.

## Reference mechanism

Each side has creatures on the field and others on the bench. In the command phase the player picks a command per active creature: fight with one of up to four moves that each have uses left, use an item, switch, or flee. The opposing side chooses with its own logic.

Actions are ordered by priority, then speed. A move's targets depend on its target rule: the chosen foe, all foes, an ally or the user. Damage starts from level, power, attack and defence, then multiplies by the same-type bonus when the move matches the user's type, the type chart effectiveness, a critical multiplier, a random roll and guard. Burn can lower attack.

Status effects such as burn, sleep and numbness apply unless the target's type is immune, and each result becomes a message and animation beat.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Collect commands for each active creature.
2. Order actions by priority and speed.
3. Resolve targets for each move.
4. Compute damage with type matchup, bonuses and roll.
5. Apply status effects and show the results as beats.

## Pitfalls and failure modes

Dividing by zero defence breaks damage. Ignoring immunities applies impossible statuses. Moves with no uses left must be refused.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

A move strong against the target's type deals more. A faster creature acts first. An immune target is not affected.

## Alternatives

Real-time battles. Card-based battles.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

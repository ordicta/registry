---
id: gameplay.match-three-battle-board
title: "Match-three board that powers a battle"
summary: "Run a battle on the match-three board: swap neighbouring gems, if lines of three or more form, clear them, drop and refill gems and resolve cascades; count cleared gems by colour, weighting later cascades more, and turn counts into attacks."
domain: gameplay
tags:
  - match-3
  - puzzle
  - battle
  - cascades
  - combos
  - discovered-via-game-dna
status: draft
diagram:
  file: match-three-battle-board.svg
  alt: "Outline of Match-three board that powers a battle. Left: the 5 steps of the implementation sequence in order, from \"Accept a swap between neighbouring gems\" to \"Apply the tallies to the battle, then let foes act\". Right: the implementation it describes: Game DNA match3-battle module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/match3-battle/module/match3-battle.js"
    lines: [544, 552]
    sha256: 5f1afd92c13224572549cd2da89abcdb914d3af51a5e99d7f16266b92e2a8eb0
    licence: MIT
    note: "Trying a swap: checking the gems are neighbours and the swap makes a match, then animating it."
implementations:
  - id: lucemia-game-dna-match3-battle
    variant: "Game DNA match3-battle module"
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
        path: "elements/match3-battle/module/match3-battle.js"
        lines: [544, 552]
        sha256: 5f1afd92c13224572549cd2da89abcdb914d3af51a5e99d7f16266b92e2a8eb0
        licence: MIT
        note: "Trying a swap: checking the gems are neighbours and the swap makes a match, then animating it."
related:
  - gameplay.deck-building-card-battle
  - gameplay.upgrade-draft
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

The board holds gems in cells. A swap is accepted only in the idle phase, between neighbours, when both cells hold gems. If the swap makes no match, the gems slide across and back and the turn is not spent.

A valid swap starts a timeline of steps: the swap animation, then resolving matches. Matches are grouped; long or crossing groups can create special gems. Cleared gems are tallied by colour, and each cascade step adds a combo weight, so later cascades count more. Gems fall and new ones refill from above, and resolving repeats until no match remains.

When the board settles, the tallies drive the heroes' attacks or healing, then the foes act.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Accept a swap between neighbouring gems.
2. Reject swaps that make no match by sliding back.
3. Find and clear matching groups, creating specials where rules allow.
4. Tally cleared colours with cascade weights, drop and refill.
5. Apply the tallies to the battle, then let foes act.

## Pitfalls and failure modes

Letting invalid swaps spend a turn frustrates players. Cascades without a weight feel flat. Boards with no possible move need reshuffling.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

An invalid swap returns the gems. A cascade raises the tally weight. Tallies become attacks.

## Alternatives

Real-time match games. Puzzle battles without cascades.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

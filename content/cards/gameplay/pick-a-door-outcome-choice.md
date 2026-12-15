---
id: gameplay.pick-a-door-outcome-choice
title: "Pick-a-door choice with rewards, traps and retries"
summary: "Offer a choice between scenes: show two or three doors hiding rewards, traps or comic failures, play the chosen outcome, board up wrong doors and let the player pick again."
domain: gameplay
tags:
  - choice
  - doors
  - outcomes
  - mini-game
  - rewards
  - discovered-via-game-dna
status: draft
diagram:
  file: pick-a-door-outcome-choice.svg
  alt: "Outline of Pick-a-door choice with rewards, traps and retries. Left: the 5 steps of the implementation sequence in order, from \"Define door sets with outcomes\" to \"Board up wrong doors and finish on a right door\". Right: the implementation it describes: Game DNA pick-door module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/pick-door/module/pick-door.js"
    lines: [26, 40]
    sha256: 64cc7388d52222600a64322119b4d12f329ae87c5af992f5c89ebb518643f352
    licence: MIT
    note: "Outcome types such as spikes, flame and rocks, each with a kind and stat, and a door set listing each door's look and outcome."
implementations:
  - id: lucemia-game-dna-pick-door
    variant: "Game DNA pick-door module"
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
        path: "elements/pick-door/module/pick-door.js"
        lines: [26, 40]
        sha256: 64cc7388d52222600a64322119b4d12f329ae87c5af992f5c89ebb518643f352
        licence: MIT
        note: "Outcome types such as spikes, flame and rocks, each with a kind and stat, and a door set listing each door's look and outcome."
related:
  - procedural.branching-run-map
  - gameplay.dialogue-choices-with-flags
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

A door set lists doors, each with a look and an outcome. Outcomes have a kind, such as reward, trap or funny failure, a stat they change, an amount and a label.

Between scenes the game pauses and the doors appear. The player picks one by tapping or with arrows and confirm. The door swings open and its outcome plays out.

The game applies the outcome through a callback using its own heal, gold and damage code. A wrong door is boarded up and, if retries are on, the player picks again; a right door ends the choice and the game continues.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Define door sets with outcomes.
2. Pause between scenes and show the doors.
3. Open the chosen door and play its outcome.
4. Apply the outcome through the game's callback.
5. Board up wrong doors and finish on a right door.

## Pitfalls and failure modes

Outcomes applied twice if callbacks repeat. Without retries a trap can end the choice harshly.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Opening a reward door gives gold. A trap door costs health and is boarded up. A right door ends the choice.

## Alternatives

Branching maps. Dialogue choices.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

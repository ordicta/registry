---
id: gameplay.deck-building-card-battle
title: "Deck-building card battle with energy and enemy intents"
summary: "Run a turn-based card battle where each turn the player draws a hand and gets a small energy pool, cards spend energy to deal damage, gain block or apply statuses, and each enemy shows the move it will use next turn before the player acts."
domain: gameplay
tags:
  - card-battle
  - deck-building
  - intents
  - turn-based
  - roguelike
  - discovered-via-game-dna
status: draft
diagram:
  file: deck-building-card-battle.svg
  alt: "Outline of Deck-building card battle with energy and enemy intents. Left: the 6 steps of the implementation sequence in order, from \"Build the fight state from the deck, enemies, hero and seed, and shuffle the draw pile\" to \"On end of turn, discard, tick statuses, let enemies act out their intents, tick enemy statuses and roll new intents\". Right: the implementation it describes: Game DNA card battle with intents module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/card-battle/module/card-battle.js
    lines:
      - 108
      - 115
    sha256: 5a3673f7511fb8adce3cbf09aa4aa3ed2f57ca61f7b6b48cfe7d7ae05224dece
    licence: MIT
    note: "Damage calculation: additive modifiers from the attacker's statuses, then multipliers from attacker and target, floored."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/card-battle/module/card-battle.js
    lines:
      - 122
      - 138
    sha256: e6d757d76f9500494b54bec72d266153b02cd936ebea87564418b59c97e3b2ca
    licence: MIT
    note: "Applying damage: block absorbs first unless the hit pierces, health loss is recorded as an event, and thorns-style statuses hit back."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/card-battle/module/card-battle.js
    lines:
      - 149
      - 157
    sha256: 4459c2af38659bbac394443dad4768db25397e24a49b9637fef603e0720abe14
    licence: MIT
    note: "Drawing: reshuffle the discard pile into the draw pile with the seeded generator when the draw pile is empty."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/card-battle/module/card-battle.js
    lines:
      - 242
      - 256
    sha256: 8fa13b2ddd0ecdf29a74a7f50065f59261a0401f70dafa85a1be9326e664c4f4
    licence: MIT
    note: "Choosing an enemy intent: a pattern function or list if given, otherwise a weighted pick that avoids repeating the same move three times."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/card-battle/module/card-battle.js
    lines:
      - 280
      - 315
    sha256: e906f278854f4ddcebc7643fd824f1758ef7c3362da4c2b344acb9cd20e442b8
    licence: MIT
    note: "End of turn: discard the hand, tick the hero's statuses, enemies act out their shown intents, tick enemy statuses, then roll new intents, reset energy and draw."
implementations:
  - id: lucemia-game-dna-card-battle
    variant: "Game DNA card battle with intents module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module with a pure rules core that turns plays and end-of-turn actions into lists of timed steps and events, so the drawing code can animate them. Cards, enemies and statuses are data; effects can also be code that uses a small API. The fight is driven by a seeded random generator, and block is cleared at the start of each side's turn."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/card-battle/module/card-battle.js
        lines:
          - 230
          - 240
        sha256: 894229fb6a8f6afd498c6759e06a795e81f77aa5f6236903015b03559c958825
        licence: MIT
        note: "Status ticks at the end of a unit's turn: damage over time that pierces block, then durations count down."
related:
  - gameplay.energy-turn-system
  - gameplay.effects-and-attributes
  - procedural.pcg-random
  - gameplay.active-time-battle
discovered_via:
  name: Game DNA
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: game-dna-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

A battle between one hero and one or more enemies. Cards, enemies and statuses are data: a card has a cost, a target rule and a list of effects; an enemy has health, moves and optionally a pattern; a status has flags for how it changes damage, ticks or counts down. The fight starts from a deck list, enemy list, hero health and a seed. The rules produce events; presentation is separate.

## Reference mechanism

In a deck-building card battle the player builds a deck over a run and plays cards from a hand each turn. In the Game DNA module each player turn starts by clearing the hero's block, refilling energy to its maximum, 3 by default, and drawing a hand of 5. Drawing takes cards from the draw pile; when it is empty the discard pile is shuffled into it with the seeded generator. A full hand stops drawing.

A card can be played only on the player's turn if it is playable and its cost is at most the current energy. Playing it spends the energy, moves the card to the discard pile and runs its effects in order. Damage starts from a base value, adds flat bonuses from the attacker's statuses, multiplies by the attacker's damage multipliers and by the target's damage-taken multipliers, and is floored. Block absorbs damage first unless the hit pierces; the rest reduces health. Some statuses deal damage back to an attacker.

Enemies announce their next move. At the end of a round each living enemy picks an intent: a pattern function or a fixed pattern list if the enemy defines one, otherwise a weighted random move that excludes a move used on the two previous turns when there are alternatives. The intent is shown above the enemy with its current numbers, so the player can decide whether to block or attack.

Ending the player's turn throws away every card in hand unless it is marked to be kept, advances the hero's status effects, and then lets each foe act on the intent it displayed, dropping any block it had first. Then enemy statuses tick, the turn counter advances, new intents are rolled and the next player turn begins. Statuses that deal damage over time pierce block and count down; duration statuses count down each turn. The fight ends when the hero dies or no enemies remain.

## Data contract

State: hero and enemies (health, block, statuses, intent, move history), draw pile, hand, discard pile, energy, turn, side, seeded generator, event list. Card: cost, target, effects. Enemy: health, moves with effects and weights, pattern. Status: kind, stacks or duration, damage modifiers, tick flag. Input: play card with target, end turn. Output: ordered steps with waits and events such as draw, damage, block, status, intent, death and end.

## Implementation sequence

1. Build the fight state from the deck, enemies, hero and seed, and shuffle the draw pile.
2. Start each player turn by clearing block, refilling energy and drawing the hand.
3. Check cost and turn before playing a card, then run its effects as steps.
4. Compute damage with status modifiers, absorb with block, and apply the rest to health.
5. Reshuffle the discard pile into the draw pile when needed.
6. On end of turn, discard, tick statuses, let enemies act out their intents, tick enemy statuses and roll new intents.
7. Record every change as an event for animation and end the fight when a side is defeated.

## Pitfalls and failure modes

Showing intents after the player acts removes the planning the genre relies on. Letting enemies repeat one move forever makes fights dull; the repeat filter helps. Not clearing block each turn lets it pile up. Using an unseeded random generator makes runs impossible to replay. Reshuffling the discard pile together with cards that should stay out changes deck odds.

## Performance notes

Rules work on a handful of cards and units, so cost is negligible. Keeping rules pure and separate from drawing makes them easy to test and replay. No timings were taken for this card.

## Test vectors

Worked from the cited rules on 14 Dec 2026. A hit of 6 against a target with 4 block uses up the block and removes 2 health, leaving 0 block. A base hit of 5 from an attacker with 2 stacks of a flat bonus deals 7 before multipliers. A target with a damage-taken multiplier of 1.5 takes floor(7.5) = 7. With a deck of 10 and a hand of 5, the second turn draws the remaining 5; the third turn reshuffles the 10 discarded cards.

## Alternatives

Fixed-deck card games without run progression. Active-time battles with gauges. Classic menu battles with commands chosen each turn.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

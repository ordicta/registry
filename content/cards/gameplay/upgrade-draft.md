---
id: gameplay.upgrade-draft
title: "Upgrade draft: seeded pick-one-of-three choices"
summary: "Offer a small hand of upgrades at level-ups or rewards, drawn deterministically from a seed, draft number and reroll number: roll a rarity by weight, then an upgrade of that rarity, skipping maxed or locked upgrades."
domain: gameplay
tags:
  - roguelite
  - upgrade
  - draft
  - weighted-random
  - seeded
  - discovered-via-game-dna
status: draft
diagram:
  file: upgrade-draft.svg
  alt: "Outline of Upgrade draft: seeded pick-one-of-three choices. Left: the 6 steps of the implementation sequence in order, from \"Seed a generator from the seed, draft number and reroll number\" to \"Offer the fallback if the hand is empty\". Right: the implementation it describes: Game DNA upgrade draft module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/upgrade-draft/module/upgrade-draft.js"
    lines: [242, 262]
    sha256: f2d25c309d151a14dd74f47d50df3b5fe75c0fe500c140d81f3570982b94ad4c
    licence: MIT
    note: "The draw: seed from seed, draft number and reroll, filter by stack limit and prerequisites, roll rarity then upgrade, and use a fallback if nothing can be drawn."
implementations:
  - id: lucemia-game-dna-upgrade-draft
    variant: "Game DNA upgrade draft module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that pauses the world and deals three upgrade cards with a fan and flip animation. Upgrades are a designer table with rarity, tags, stack limits, stat deltas or custom apply code, and prerequisites. It supports rerolls and skipping, shows stat previews and synergies with owned upgrades, and applies the pick through the game's own callbacks."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/upgrade-draft/module/upgrade-draft.js"
        lines: [330, 350]
        sha256: 757e9eca488fbdae235e42f8ce41afca065e462fb38e17495417cf759d48c47a
        licence: MIT
        note: "Opening a draft and dealing its hand."
related:
  - procedural.alias-method-sampling
  - gameplay.deck-building-card-battle
  - procedural.pcg-random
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

A roguelite where the player picks one of a few upgrades at moments such as level-up, a chest or a cleared wave. Upgrades are a table with id, name, rarity (common, rare or epic), tags, text, stack limit, weight within rarity, stat changes or custom code, and optional prerequisites. The game tracks owned stacks per upgrade and applies picks.

## Reference mechanism

A hand is drawn only from the seed, the draft number and the reroll number, so replaying with the same seed and choices always deals identical hands, whatever the frame rate.

The pool is every upgrade whose owned stacks are below its limit and whose prerequisites are all owned. For each slot in the hand, the draw considers pool entries not already in the hand and with weight above zero. It lists the rarities still present among them and rolls one by the rarity weights, normalised over the present rarities. It then picks an upgrade of that rarity weighted by its own weight. If nothing can be drawn and a fallback upgrade is given, the fallback is offered alone.

When the player picks, stat changes are applied through the game's callback, and custom code can run for effects a stat change cannot express. The cards show rarity, tags, stack pips, and a preview of stat changes when the game reports current stats. Rerolling draws again with the reroll number increased.

## Data contract

Upgrade: id, name, rarity, tags, text, value, max stacks, weight, stat deltas, apply code, prerequisites. Draw input: table, owned stacks, seed, draft number, reroll number, hand size, rarity weights, fallback. Output: the hand of upgrades, and the chosen upgrade.

## Implementation sequence

1. Seed a generator from the seed, draft number and reroll number.
2. Build the pool of upgrades below their stack limit with prerequisites met.
3. For each slot, list available upgrades not already in the hand.
4. Roll a rarity among those still available by rarity weight.
5. Pick an upgrade of that rarity by its weight and add it to the hand.
6. Offer the fallback if the hand is empty.
7. Apply the chosen upgrade and record the stack.

## Pitfalls and failure modes

Drawing with an unseeded generator makes runs irreproducible and breaks replays. Offering an upgrade already at its maximum wastes a choice. Offering an evolution before its prerequisite confuses players. Rolling rarity without checking which rarities are still available can pick an empty group. Allowing duplicates in one hand reduces the choice.

## Performance notes

A hand of three scans a small table a few times, so the cost is negligible. No timings were taken for this card.

## Test vectors

None yet. A useful check: deal with the same seed, draft number and reroll twice and confirm identical hands; set all upgrades of one rarity to their maximum and confirm that rarity is never rolled.

## Alternatives

A shop where upgrades are bought with currency. Fixed upgrade trees chosen between runs. Weighted draws without rarity tiers.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

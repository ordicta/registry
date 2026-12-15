---
id: ai.conditional-tactic-rules
title: "Ordered condition-to-action tactic rules for units"
summary: "Let each unit decide with an ordered list of rules of the form condition, action and target, such as heal a hurt ally; test rules in order on a battle snapshot, use the first that holds and is usable, and fall back to a default."
domain: ai
tags:
  - tactics
  - ai
  - rules
  - conditions
  - units
  - discovered-via-game-dna
status: draft
diagram:
  file: conditional-tactic-rules.svg
  alt: "Outline of Ordered condition-to-action tactic rules for units. Left: the 5 steps of the implementation sequence in order, from \"Normalise rules\" to \"Fall back if nothing succeeds\". Right: the implementation it describes: Game DNA tactic-rules module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/tactic-rules/module/tactic-rules.js"
    lines: [178, 182]
    sha256: 1f72eda054ee86f221a03e61754640d6f4c575f2d5f82cf8022879fe51b48cc3
    licence: MIT
    note: "Trying an action for a rule: missing actions and unusable actions fail with a note."
implementations:
  - id: lucemia-game-dna-tactic-rules
    variant: "Game DNA tactic-rules module"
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
        path: "elements/tactic-rules/module/tactic-rules.js"
        lines: [178, 182]
        sha256: 1f72eda054ee86f221a03e61754640d6f4c575f2d5f82cf8022879fe51b48cc3
        licence: MIT
        note: "Trying an action for a rule: missing actions and unusable actions fail with a note."
related:
  - ai.utility-ai
  - ai.behaviour-trees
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

A snapshot of the battle, each unit's ordered rules, and the actions it can use.

## Reference mechanism

Conditions are data with pure tests over a snapshot: an ally whose health has dropped below a limit, an enemy that flies or wears armour, a back-row target, own health or magic, and so on. A condition can name subjects, which become preferred targets.

Rules are written with action roles such as attack, magic, heal, guard or item. Each role is matched to an action the unit actually owns, and any rule naming a role the unit cannot perform is removed.

The evaluator goes through rules in order. For each, it tests the condition, then tries the action. A missing action fails, and an unusable action fails with a reason. The first rule that succeeds is chosen, with its target.

If no rule succeeds, a fallback chooses whichever usable action comes first, preferring attacks and moves. Presets provide common rule lists.

## Data contract

Inputs: battle snapshot, rules, actions. Settings: presets, thresholds. State: none beyond rules. Output: chosen action, target and reasons.

## Implementation sequence

1. Normalise rules.
2. Resolve roles to actions.
3. Test conditions in order.
4. Try the action and target.
5. Fall back if nothing succeeds.

## Pitfalls and failure modes

Rules that never succeed waste turns. Order matters, so urgent rules go first. Unusable actions need reasons for debugging.

## Performance notes

Linear in rules.

## Test vectors

A healer rule triggers when an ally is low. A rule with an unusable action is skipped. No matching rule uses the fallback.

## Alternatives

Utility AI. Behaviour trees.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

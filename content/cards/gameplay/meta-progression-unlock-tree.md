---
id: gameplay.meta-progression-unlock-tree
title: "Between-runs unlock tree for permanent upgrades"
summary: "Keep currency earned in every run, and show a hub between runs with a tree of permanent upgrades with costs, prerequisites and ranks. Each node is locked, affordable, too expensive or maxed, and bought bonuses apply once next run."
domain: gameplay
tags:
  - roguelite
  - meta-progression
  - unlocks
  - upgrades
  - currency
  - discovered-via-game-dna
status: draft
diagram:
  file: meta-progression-unlock-tree.svg
  alt: "Outline of Between-runs unlock tree for permanent upgrades. Left: the 5 steps of the implementation sequence in order, from \"End the run and add earnings\" to \"Apply bonuses once at the next run start\". Right: the implementation it describes: Game DNA meta-progression module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/meta-progression/module/meta-progression.js"
    lines: [72, 85]
    sha256: f14599a2728dc9e5344b704ab3e1bf1b1c85ef6d93a865c7fe5e8f9f48b77053
    licence: MIT
    note: "Node state and buying: maxed, locked by missing prerequisites, affordable or short of currency, then paying the cost and raising the rank."
implementations:
  - id: lucemia-game-dna-meta-progression
    variant: "Game DNA meta-progression module"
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
        path: "elements/meta-progression/module/meta-progression.js"
        lines: [72, 85]
        sha256: f14599a2728dc9e5344b704ab3e1bf1b1c85ef6d93a865c7fe5e8f9f48b77053
        licence: MIT
        note: "Node state and buying: maxed, locked by missing prerequisites, affordable or short of currency, then paying the cost and raising the rank."
related:
  - gameplay.upgrade-draft
  - procedural.branching-run-map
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

Run results, node definitions with costs, prerequisites, ranks and effects, and saved progress.

## Reference mechanism

At the end of a run, earnings are computed from run results and added to a wallet, and a summary counts them up. In the hub, each node shows its state. If it is at its maximum rank it is maxed. If any prerequisite is not owned it is locked and lists what is missing. Otherwise it is affordable or short, depending on the wallet and the cost for the next rank.

Buying an affordable node subtracts the cost and raises its rank by one. Costs can differ per rank. Each rank adds an effect, and the total bonus for a stat is the sum over owned ranks.

At the start of the next run, the bonuses are applied once. Progress is saved under its own key.

## Data contract

Inputs: earnings, nodes, saved state. Settings: cost scale. State: wallet, owned ranks, runs. Output: node states, bonuses for the next run.

## Implementation sequence

1. End the run and add earnings.
2. Open the hub and compute each node's state.
3. Buy affordable nodes, paying cost and raising rank.
4. Sum bonuses from owned ranks.
5. Apply bonuses once at the next run start.

## Pitfalls and failure modes

Applying bonuses more than once stacks them wrongly. Prerequisites that form cycles lock nodes forever. Unsaved progress loses unlocks.

## Performance notes

State checks are small loops over nodes.

## Test vectors

A node with a missing prerequisite is locked. A node costing more than the wallet is short. Buying raises its rank and lowers the wallet. Bonuses apply once.

## Alternatives

Unlocks granted by achievements. Linear upgrade lists.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

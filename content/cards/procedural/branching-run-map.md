---
id: procedural.branching-run-map
title: "Branching roguelite run map with non-crossing paths"
summary: "Generate a seeded roguelite run map by walking several paths upward, each step one column left, ahead or right and never crossing an edge, then assign node types so choices stay varied and every node leads to the boss."
domain: procedural
tags:
  - roguelite
  - run-map
  - procedural-generation
  - seeded
  - graph
  - discovered-via-game-dna
status: draft
diagram:
  file: branching-run-map.svg
  alt: "Outline of Branching roguelite run map with non-crossing paths. Left: the 6 steps of the implementation sequence in order, from \"Clamp parameters and seed a generator from the seed and shape\" to \"Vary forks whose branches are identical and add a shop if a longer run has none\". Right: the implementation it describes: Game DNA branching run map module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/run-map/module/run-map.js"
    lines: [323, 345]
    sha256: b6cf7de34fd35eaa0ba2525773a2ef7708c75bdc2cfe6b65ac38a44571490d40
    licence: MIT
    note: "Walking each path upward: candidate columns shuffled, skipping a diagonal that would cross an existing one, and adding edges."
implementations:
  - id: lucemia-game-dna-run-map
    variant: "Game DNA branching run map module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module whose seeded generator builds floors, columns and non-crossing paths, joins the top floor to a boss, and jitters nodes, pulling them back when an edge passes near another node. Node types follow weight and spacing rules. Audit functions count crossings, near misses, orphans and dead ends."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/run-map/module/run-map.js"
        lines: [371, 400]
        sha256: 9ea45d02ced8d1a403094fec9bc787b7e851aca4a2b92c873289d9e918303e36
        licence: MIT
        note: "Assigning node types: fixed rows, weighted rolls with allowance rules, varying identical forks and guaranteeing a shop on longer runs."
related:
  - procedural.dungeon-architect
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

A roguelite that shows a route between fights. Parameters: number of floors below the boss (3 to 14), width in columns (3 to 7), number of paths (2 to 6), the first floor where elites may appear, whether the floor before the boss is a rest, and weights for battle, elite, event, shop and rest nodes. A seed selects the map.

## Reference mechanism

The same seed and shape settings always produce exactly the same map. A seeded generator places each path's start on a random column of the bottom row; the second path retries if it starts on the same column as the first. From each node the path steps to the next row in the column to the left, the same column, or the column to the right, within bounds. The candidate columns are shuffled, and a diagonal is skipped if the opposite diagonal between the same two rows already exists, because those two edges would cross. The chosen step adds the node and edge if new. After all paths, every node on the last floor is joined to a single boss node at the top centre.

Nodes are then jittered slightly from their grid positions for a hand-drawn look. Several passes look for a line that runs too close to a node that is not one of its own two ends; when one is found, those nodes are moved a little of the way back to where the grid places them.

Node types: the bottom row is always battle, the boss is boss, and the row below the boss is rest when that option is on. Other nodes roll a type by weight, retrying up to 14 times when the type is not allowed. Elites are not allowed before their starting floor. Elite, shop and rest nodes are not allowed directly before or after another node of the same type. If a fork's branches are all the same type, the last branch is rerolled to a different allowed type so the fork is a real choice. On runs of five or more floors with shop weight above zero, if no shop exists, one eligible battle or event node becomes a shop.

Audit functions count crossing edge pairs, edges grazing other nodes, nodes not reachable from the starts, and nodes with no route to the boss.

## Data contract

Input: seed and parameters. Output: nodes with id, row, column, jittered x and y, type, and lists of next and previous node ids; start node ids; boss id. Audit output: crossings, grazes, orphans, dead ends, edge and node counts, and counts by type.

## Implementation sequence

1. Clamp parameters and seed a generator from the seed and shape.
2. For each path, choose a start column and walk upward, choosing among left, same and right columns without crossing existing diagonals.
3. Join every node on the top floor to the boss.
4. Jitter node positions and relax nodes whose edges pass too close to other nodes.
5. Assign fixed types, then roll other types by weight under the allowance rules.
6. Vary forks whose branches are identical and add a shop if a longer run has none.
7. Audit the map for crossings, near misses and unreachable nodes.

## Pitfalls and failure modes

Allowing crossing diagonals makes routes ambiguous to follow. Placing elites on the first floors can end runs too early. Two rests in a row reduce tension, and identical fork branches make choices meaningless. Jitter can make an edge pass through another node, which is why relaxation exists. Using an unseeded random source makes a run impossible to reproduce.

## Performance notes

The map has at most a few dozen nodes, so generation and the relaxation passes are cheap. No timings were taken for this card.

## Test vectors

None yet. A useful check: generate many seeds with the audit function and confirm zero crossings, zero grazes, zero orphans and zero dead ends.

## Alternatives

Hand-authored fixed maps. A layered graph generated by connecting each node to random nodes on the next layer and then removing crossings. Dungeon layouts on a tile grid rather than a route map.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

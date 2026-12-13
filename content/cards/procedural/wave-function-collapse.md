---
id: procedural.wave-function-collapse
title: Wave function collapse
summary: Fill a grid with tiles that obey local adjacency rules by repeatedly fixing the most constrained cell and propagating what that rules out.
domain: procedural
tags:
  - wfc
  - constraint-solving
  - tiles
status: draft
diagram:
  file: wave-function-collapse.svg
  alt: A grid where each unresolved cell shows how many tiles are still possible. The cell with the fewest options is collapsed to one tile, then its neighbours drop tiles that no longer have support in that direction, and the counts shrink outward.
demo:
  id: wfc
  animated: true
references:
  - kind: code
    repo: mxgmn/WaveFunctionCollapse
    commit: de7d22e705e816b62b4d613199d0463820fcaef3
    path: Model.cs
    lines:
      - 73
      - 98
    sha256: e5b3aa56654eecf5e57669be7b46f59d728aec21e8cb1a04bb5642b1f17bf0c2
    licence: MIT
    note: "Main loop: pick, observe, propagate, until done or contradiction."
  - kind: code
    repo: mxgmn/WaveFunctionCollapse
    commit: de7d22e705e816b62b4d613199d0463820fcaef3
    path: Model.cs
    lines:
      - 143
      - 181
    sha256: 8f4932d02ff46ed94d58f931dc9405cd89e7ede4c1ed12a214a654da6b7fba90
    licence: MIT
    note: Constraint propagation with support counters.
  - kind: doc
    title: WaveFunctionCollapse README (Maxim Gumin)
    url: https://github.com/mxgmn/WaveFunctionCollapse/blob/master/README.md
related:
  - procedural.noise-simplex
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Tile set with weights and adjacency rules (learned from a sample image or written by hand), grid size, seed.

## Reference mechanism

Every cell starts with all tiles possible. Pick the unobserved cell with lowest entropy (with a little noise to break ties) and collapse it to one tile chosen by weight. Propagate: for each neighbour remove tiles that no longer have a supporting tile in the collapsed direction, using counters so each removal is O(1). Repeat until all cells are fixed or a cell has no options (contradiction; restart or backtrack).

## Data contract

In: patterns, propagator table [direction][tile] -> compatible tiles, weights. Out: tile index per cell or failure.

## Implementation sequence

1. Build the propagator.
2. Initialise wave and compatibility counts.
3. Loop observe and propagate.
4. Restart with a new seed on contradiction.

## Pitfalls and failure modes

Large outputs hit contradictions more often. Global structure (paths, rooms) needs extra constraints.

## Performance notes

Propagation dominates.

## Test vectors

None yet.

## Alternatives

Grammar or graph-based generation for guaranteed structure.

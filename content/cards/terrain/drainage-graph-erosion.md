---
id: terrain.drainage-graph-erosion
title: Large-scale erosion on a drainage graph
summary: Shape mountain ranges by routing water down a drainage graph and lowering each node by a stream power law balanced against tectonic uplift.
domain: terrain
tags:
  - erosion
  - stream-power
  - uplift
  - geology
status: draft
diagram:
  file: drainage-graph-erosion.svg
  alt: A grid of nodes where each node drains to its steepest lower neighbour, forming a tree that ends at an outlet. Drainage area grows toward the outlet. Heights update by uplift minus k times area to the m times slope to the n, solved from the outlet upward.
references:
  - kind: code
    repo: SebLague/Hydraulic-Erosion
    commit: f245576d204978e3186f41c8abbd75c326c6857e
    path: Assets/Scripts/Erosion.cs
    lines:
      - 47
      - 67
    sha256: 8eb46b918d2ef2d7eeeb8c053e54ad9b5272447e4bf5157542f51a23244a3d7c
    licence: MIT
    note: Small-scale droplet erosion, shown for contrast with the graph method.
  - kind: doc
    title: FastFlow (Jain et al., Pacific Graphics 2024)
    url: https://www-sop.inria.fr/reves/Basilic/2024/JKGFC24/FastFlowPG2024_Author_Version.pdf
  - kind: doc
    title: Analytical erosion (Tzathas et al., Eurographics 2024)
    url: https://www-sop.inria.fr/reves/Basilic/2024/TGSC24/Analytical_Terrains_EG.pdf
  - kind: doc
    title: Procedural Tectonic Planets (Cortial et al., 2019)
    url: https://perso.liris.cnrs.fr/eric.galin/Articles/2019-planets.pdf
related:
  - terrain.particle-hydraulic-erosion
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-13
leave_alone:
  - "Hand-placed features such as roads and sites, which are applied after erosion."
  - "The seed and inputs, so the same world comes out each time."
---

## Inputs and assumptions

An uplift field (from tectonics or a painted map), erodibility, stream power exponents m and n, cell size.

## Reference mechanism

Each cell drains to its steepest lower neighbour, forming a tree. Drainage area accumulates from the leaves to outlets. Elevation update: dh/dt = U - k A^m S^n, solved implicitly from outlet upward so it is stable for large time steps. Depressions are routed through a graph of basins so water always reaches an outlet; FastFlow does this on the GPU.

## Data contract

In: heights, uplift, erodibility. Out: heights at steady state or after a time span, drainage areas usable for river placement.

## Implementation sequence

1. Compute receivers.
2. Resolve depressions.
3. Accumulate drainage area.
4. Implicit stream power update in topological order.
5. Iterate to steady state.

## Pitfalls and failure modes

Plain local minima trap water without depression routing. Implicit order is serial; GPU versions need the parallel schemes from the papers.

## Performance notes

Authors report timings in their tables; this card has no measured numbers of its own.

## Test vectors

None yet.

## Alternatives

Particle erosion for local detail on top.

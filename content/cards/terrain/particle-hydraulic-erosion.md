---
id: terrain.particle-hydraulic-erosion
title: Particle-based hydraulic erosion
summary: Drop many simulated water droplets on a heightmap; each picks up sediment going downhill and deposits it when it slows or the slope flattens.
domain: terrain
tags:
  - erosion
  - heightmap
  - droplets
status: draft
diagram:
  file: particle-hydraulic-erosion.svg
  alt: Contour lines of a hill with a droplet path running downhill. Where the droplet speeds up on steep ground it erodes with a radial brush; where it slows or the slope flattens it deposits sediment. Capacity is the larger of minus height change times speed times water times a factor, and a minimum.
demo:
  id: erosion
  animated: true
references:
  - kind: code
    repo: SebLague/Hydraulic-Erosion
    commit: f245576d204978e3186f41c8abbd75c326c6857e
    path: Assets/Scripts/Erosion.cs
    lines:
      - 47
      - 147
    sha256: d79a0755a98de7452a5f47e5716d67b1e89a4e212b4c9c10ef6b0e7a7be7e53e
    licence: MIT
    note: "The full droplet loop: gradient, inertia, capacity, erosion brush and deposition."
  - kind: doc
    title: Hydraulic-Erosion repository README (Sebastian Lague)
    url: https://github.com/SebLague/Hydraulic-Erosion
related:
  - terrain.drainage-graph-erosion
  - water.fft-ocean
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The random seed and map size, so a given seed erodes the same way."
  - "Height-based placement that runs after erosion, such as rivers or scatter, which reads the eroded map."
---

## Inputs and assumptions

A square float heightmap. Parameters: inertia, sediment capacity factor, minimum capacity, erode speed, deposit speed, evaporation, gravity, lifetime, brush radius.

## Reference mechanism

Each droplet starts at a random cell. It samples the height gradient with bilinear interpolation, blends it with its previous direction by inertia, and moves one cell length. Capacity = max(-deltaHeight * speed * water * factor, minCapacity). If carrying more than capacity or moving uphill it deposits; otherwise it erodes up to the height difference using a radial brush. Speed and water update each step; water evaporates.

## Data contract

In/out: heightmap float[mapSize*mapSize]. Deterministic given the RNG seed.

## Implementation sequence

1. Precompute brush indices and weights.
2. For N droplets run up to lifetime steps.
3. Deposit bilinearly at the old position, erode with the brush.
4. Repeat for tens of thousands of droplets.

## Pitfalls and failure modes

Order dependence makes GPU parallel versions differ from CPU. Without a minimum capacity, flat areas never erode. Edges need clamping.

## Performance notes

Linear in droplets times lifetime. No measured numbers yet.

## Test vectors

None yet.

## Alternatives

Grid-based shallow water erosion for rivers; stream power on a drainage graph for large scales.

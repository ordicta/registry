---
id: vegetation.procedural-tree
title: Procedural tree generation
summary: Grow a tree as recursive branches with per-level parameters for length, taper, angle, gnarliness and leaves, then build geometry and LODs.
domain: vegetation
tags:
  - trees
  - procedural
  - threejs
status: draft
diagram:
  file: procedural-tree.svg
  alt: A trunk walked in sections, each perturbed by gnarliness and a growth force. Child branches start along the parent at an angle and inherit a fraction of its radius; this repeats per level, and leaves go on the outer levels. Labels mark branch angle, length and taper.
demo:
  id: tree
  animated: true
references:
  - kind: code
    repo: dgreenheck/ez-tree
    commit: dcf309bd86bd521083d9c70f01f2de45fdc7c457
    path: src/lib/tree.js
    lines:
      - 468
      - 528
    sha256: b59cd376ff199d9b1c46da4927b3380de6d2f490fc2224f3096bf03512ea82b3
    licence: MIT
    note: Places child branches along a parent with angle and radius rules.
  - kind: code
    repo: dgreenheck/ez-tree
    commit: dcf309bd86bd521083d9c70f01f2de45fdc7c457
    path: src/lib/tree.js
    lines:
      - 563
      - 603
    sha256: b08da12c93b732603039b6af6e7ff92d951fe7538a0e840dd9c7daffa1d9ea84
    licence: MIT
    note: Distributes leaf quads along the outer branches.
  - kind: doc
    title: Real-Time GPU Tree Generation (Kuth et al., 2025)
    url: https://coburggraphicslab.github.io/files/Kuth25RTG.pdf
implementations:
  - id: samg-coder-procthreetree
    variant: ProcThreeTree growth
    repo: SamG-Coder/ProcThreeTree
    commit: b50623b6e55085abba9e2a9d97c7e3e65eb26c4c
    tech: JavaScript (three.js)
    licence: MIT
    summary: A three.js tree generator that grows ranked branches recursively and places leaf clusters with a seeded random generator.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: SamG-Coder/ProcThreeTree
        commit: b50623b6e55085abba9e2a9d97c7e3e65eb26c4c
        path: src/grow.js
        lines:
          - 132
          - 172
        sha256: fe259b9a82f924ebc52c5b00141177798b5b9294f87ab286bce4c20b74fcc605
        licence: MIT
        note: leafRand in grow.js
      - kind: code
        repo: SamG-Coder/ProcThreeTree
        commit: b50623b6e55085abba9e2a9d97c7e3e65eb26c4c
        path: src/grow.js
        lines:
          - 1303
          - 1332
        sha256: dd3793321bb8b8fbab45f99865f928a4289324321e9e99960c4b98e67b84406c
        licence: MIT
        note: rank in grow.js
related:
  - procedural.noise-simplex
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The seed and options of trees already placed, so they regenerate the same."
  - "The scattering that places trees, which only gets meshes from the generator."
---

## Inputs and assumptions

A seed and an options object per branch level: count, length, radius, taper, angle, twist, gnarliness, sections, segments; leaf settings.

## Reference mechanism

Start with a trunk. Walk it in sections; at each section perturb the direction by gnarliness and a growth force (for example toward the sun). Child branches start at evenly spread positions with an angle from the parent and inherit a radius fraction. Repeat for each level. Leaves are placed on the last levels. Geometry is a swept ring mesh along each branch.

## Data contract

In: seeded options (JSON). Out: branch mesh, leaf mesh, optional LOD meshes. Deterministic for a seed.

## Implementation sequence

1. Seed the RNG.
2. Generate the branch graph level by level.
3. Sweep geometry.
4. Generate LODs by dropping levels and sections.

## Pitfalls and failure modes

Non-deterministic RNG breaks reproducible worlds. Too many sections inflate vertex counts.

## Performance notes

Generation is CPU-side per tree; instance trees for forests.

## Test vectors

None yet.

## Alternatives

Space colonisation for crown-shaped growth; L-systems for grammar-driven plants.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: ProcThreeTree growth (SamG-Coder/ProcThreeTree). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

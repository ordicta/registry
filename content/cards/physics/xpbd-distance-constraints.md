---
id: physics.xpbd-distance-constraints
title: XPBD distance constraints with substeps
summary: Simulate ropes, cloth and soft bodies by moving particles directly to fix stretched links, with a softness setting that does not change with step size.
domain: physics
tags:
  - xpbd
  - position-based-dynamics
  - soft-body
  - cloth
  - rope
  - substepping
status: draft
diagram:
  file: xpbd-distance-constraints.svg
  alt: "Two particles joined by a link that is longer than its rest length. Both are pulled towards each other along the link by the length error, the lighter one moving more; the divisor is w0 + w1 + compliance over substep time squared. Below, one substep: predict positions with velocity and gravity, apply each constraint once, rebuild velocity from the movement, repeated n times per frame."
demo:
  id: xpbd
  animated: true
references:
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 188b780ec42eeb4f70464864e7f16dee7ea98968
    path: Jolt/Physics/SoftBody/SoftBodyMotionProperties.cpp
    lines:
      - 573
      - 601
    sha256: fdb6ab694fbcc7fda5e111ab981ea3a43b1cdd74b1a0450c94e1dec0f44585b3
    licence: MIT
    note: Edge (distance) constraint. Moves both ends along the edge by the length error, weighted by inverse mass, softened by compliance over substep time squared.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 188b780ec42eeb4f70464864e7f16dee7ea98968
    path: Jolt/Physics/SoftBody/SoftBodyMotionProperties.cpp
    lines:
      - 325
      - 350
    sha256: 0f50dc4e15e483be7021b42cc981dd5c0d71084c1ca09e563fa5ad6ccd824aaf
    licence: MIT
    note: Predict step. Adds gravity and damping to each vertex velocity, stores the old position, and moves the vertex by velocity times the substep.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 188b780ec42eeb4f70464864e7f16dee7ea98968
    path: Jolt/Physics/SoftBody/SoftBodyMotionProperties.cpp
    lines:
      - 700
      - 714
    sha256: 507d60191dbb33d7cf4185286bad6bffe5250b190e9599f663a9fa21d6560490
    licence: MIT
    note: After the constraints, velocity is rebuilt from how far each vertex actually moved during the substep.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 188b780ec42eeb4f70464864e7f16dee7ea98968
    path: Jolt/Physics/SoftBody/SoftBodyMotionProperties.cpp
    lines:
      - 951
      - 953
    sha256: e5879b107f5f501d232c553aecc0cdd9ce33c5db4b0b1d60d77638577a4545df
    licence: MIT
    note: The soft body's iteration count is used as a substep count; each substep is the frame step divided by it.
  - kind: doc
    title: Macklin, Müller and Chentanez, XPBD (Motion in Games 2016)
    url: https://matthias-research.github.io/pages/publications/XPBD.pdf
  - kind: doc
    title: Macklin et al., Small Steps in Physics Simulation (SCA 2019)
    url: https://mmacklin.com/smallsteps.pdf
  - kind: doc
    title: Jolt Physics documentation
    url: https://jrouwe.github.io/JoltPhysics/index.html
implementations:
  - id: matthias-research-pages
    variant: Ten Minute Physics GPU cloth
    repo: matthias-research/pages
    commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
    tech: Python
    licence: NOASSERTION
    summary: Matthias Müller's Python GPU cloth demo groups distance constraints into independent passes so each pass can be projected in parallel within every substep.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 34
          - 64
        sha256: f4e979ed9546fa28e13787b7e4399237cf655a4d86eddd22069eef61370ec1fc
        licence: NOASSERTION
        note: numSubsteps in 16-GPUCloth.py
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 70
          - 120
        sha256: 4f9acde7df307b48c23a082547bc079f47c4f5f797f9650cbb2c0f02ad8c5b4e
        licence: NOASSERTION
        note: computeRestLengths in 16-GPUCloth.py
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 128
          - 160
        sha256: f9572183e0173d7dc04be25d6f4f9b9ba76a60ba75ab4bd94e9b6861feec9a54
        licence: NOASSERTION
        note: passIndependent in 16-GPUCloth.py
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 162
          - 192
        sha256: 64b87aa8b79df57afe2569fe434545cd1f78350d2ecc365b3b2d1420738fbe9c
        licence: NOASSERTION
        note: distConstIds in 16-GPUCloth.py
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 194
          - 217
        sha256: 3d5ca6d30a5ca15707aa1b88b640f0976a3639eead06a239c9c23c0a95e5e203
        licence: NOASSERTION
        note: triIds in 16-GPUCloth.py
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 228
          - 254
        sha256: f2baa2818636ff201d323bf7e26e32f3f0a6f4cb22064c1a8dc9c751518cc910
        licence: NOASSERTION
        note: updateMesh in 16-GPUCloth.py
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 258
          - 292
        sha256: 8847dba0ee068e6084619e2cd506cc4a4dcb4b2602499ec4a3912853f3c152b7
        licence: NOASSERTION
        note: integrate in 16-GPUCloth.py
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 295
          - 344
        sha256: 9118d8b6748b322c4fbdb784e36e9aac98018adb90173277cf9a1c5d7a19ed49
        licence: NOASSERTION
        note: solveDistanceConstraints in 16-GPUCloth.py
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 347
          - 395
        sha256: bf9e74c4a08eafbabfb3627534cf002ef9c136340f4f1bd0ef3f4a567a5e0c04
        licence: NOASSERTION
        note: simulate in 16-GPUCloth.py
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 770
          - 784
        sha256: 455f5f26bcad63c18d2ea27657ae2a9b82e8498358c059e73b91c8fc50df8018
        licence: NOASSERTION
        note: handleKeyDown in 16-GPUCloth.py
      - kind: code
        repo: matthias-research/pages
        commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
        path: tenMinutePhysics/16-GPUCloth.py
        lines:
          - 794
          - 816
        sha256: e097ec9ca0e156867288f264ba576fe834f24a707a42e57de0f4bd7f85412727
        licence: NOASSERTION
        note: timerCallback in 16-GPUCloth.py
related:
  - physics.contact-solver
  - tooling.fixed-timestep
  - vegetation.procedural-tree
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

Particles (vertices) with position, velocity and inverse mass (1 / mass; 0 means pinned in place). Links between pairs of particles with a rest length and a compliance. Compliance is the inverse of stiffness: 0 is a rigid link, larger values stretch more easily. A fixed frame step.

## Reference mechanism

Position-based dynamics (PBD) does not compute spring forces. It first moves every particle as if nothing held it (velocity plus gravity), then fixes each broken rule, a "constraint", by moving the particles directly, and finally works out the new velocity from how far each particle really moved.

For a distance constraint the error is C = current length - rest length. In Jolt's edge constraint the two ends move along the line between them by an amount proportional to the error, each scaled by its own inverse mass, so a heavy or pinned end moves less. The divisor is w0 + w1 + compliance / dt², where w is inverse mass and dt is the substep. That last term is the XPBD part: in plain PBD, how stiff a link feels depends on the time step and the number of solver passes. Dividing compliance by dt² (the XPBD paper calls it alpha-tilde) makes the softness a physical setting that stays the same when the step size or pass count changes.

The "Small Steps" paper found that splitting each frame into n substeps with one constraint pass each beats one step with n passes. Jolt follows that pattern: its soft body iteration count is used as the number of substeps, each one dt / n long, and each substep predicts positions, applies the constraints once, then sets velocity = (new position - previous position) / dt. With one pass per substep the running Lagrange multiplier the XPBD paper keeps starts at zero every time, and the Small Steps paper shows the update then simplifies; Jolt's edge constraint keeps no such multiplier.

## Data contract

Vertex: position, previous position, velocity, inverse mass. Edge: two vertex indices, rest length, compliance. Step in: frame dt, substep count, gravity. Step out: updated positions and velocities.

## Implementation sequence

1. For each substep (dt_s = dt / n): for each free vertex, v += gravity * dt_s, store previous position, x += v * dt_s.
2. For each edge: d = x1 - x0, L = |d|; skip if L is tiny; correction = d * (L - rest) / (L * (w0 + w1 + compliance / dt_s²)); x0 += w0 * correction; x1 -= w1 * correction.
3. Handle collisions by pushing vertices out of shapes.
4. v = (x - previous) / dt_s.
5. Repeat for every substep.

## Pitfalls and failure modes

Edges are solved one after another, each seeing the positions the previous ones left, so the order can bias the result towards the edges solved last; changing or alternating the order helps. Very long chains with few substeps still stretch under heavy load; more substeps fix it, more passes in one big step help less. A zero-length edge has no direction; the code skips edges when the divisor is close to zero. Damping that is too strong makes cloth look like it moves through syrup.

## Performance notes

Work is linear in edges times substeps, with no matrix solve. Each edge touches only two vertices, which makes it easy to batch or run on many threads when edges that share a vertex are kept apart. The Small Steps paper's first figure is a cloth of 150k particles and 896k spring constraints: one step with 30 passes took 12.4 ms per frame and visibly stretched, while 30 substeps of one pass each took 13.5 ms per frame and stretched much less. No other measured numbers were taken for this card.

## Test vectors

Two particles, both w = 1, rest length 1, current length 1.2, compliance 0: each moves 0.1 towards the other and the length becomes 1.0. Same, with one end pinned (w = 0): the free end moves the whole 0.2. With compliance 1 and dt_s = 1: the divisor is 1 + 1 + 1 = 3 instead of 2, so each end moves 0.0667 and the link stays slightly stretched.

## Alternatives

Mass-spring systems with explicit forces: easy, but stiff springs need tiny steps to stay stable. Implicit (backward Euler) solvers: stable with large steps but need a linear system solve each step. Projective dynamics: a middle ground with a pre-factored system.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Ten Minute Physics GPU cloth (matthias-research/pages). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

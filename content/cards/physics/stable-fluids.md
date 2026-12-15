---
id: physics.stable-fluids
title: Stable fluids on a grid
summary: Simulate smoke or dye on a grid by moving it backwards along the flow, then fixing the velocity so fluid neither piles up nor vanishes, which stays stable at any time step.
domain: physics
tags:
  - fluid-simulation
  - semi-lagrangian
  - pressure-projection
  - jacobi
  - eulerian-grid
status: draft
diagram:
  file: stable-fluids.svg
  alt: One simulation step on a grid, from left to right. Forces are added to the velocity. The velocity is advected by tracing each cell backwards along the flow. The divergence is measured. A pressure field is found by twenty relaxation passes. The pressure gradient is subtracted so the velocity no longer gathers or spreads. Finally the dye is advected by the corrected velocity.
demo:
  id: fluid
  animated: true
references:
  - kind: code
    repo: PavelDoGreat/WebGL-Fluid-Simulation
    commit: a2d292931f19d9b3b9f564e23e6c32729d2121c3
    path: script.js
    lines:
      - 1231
      - 1294
    sha256: 7f3fbd9f407dac986e0b86be6576f2aa38a33239eecbbbeaf036262834eeeaac
    licence: MIT
    note: One step on the GPU. Curl and vorticity confinement, divergence, pressure cleared to a fraction of its old value, PRESSURE_ITERATIONS Jacobi passes, gradient subtraction, then advection of velocity and of dye.
  - kind: code
    repo: PavelDoGreat/WebGL-Fluid-Simulation
    commit: a2d292931f19d9b3b9f564e23e6c32729d2121c3
    path: script.js
    lines:
      - 746
      - 784
    sha256: f4dfa02bd856b4ff73683d91b9d73504fe11372f023e65274670cde12fae7bdf
    licence: MIT
    note: Semi-Lagrangian advection. Each texel looks back along its own velocity by dt, samples the source there with bilinear filtering, and divides by 1 + dissipation * dt.
  - kind: code
    repo: PavelDoGreat/WebGL-Fluid-Simulation
    commit: a2d292931f19d9b3b9f564e23e6c32729d2121c3
    path: script.js
    lines:
      - 868
      - 890
    sha256: 8ca44cfb461edc7b36e7bf90ceb4f9f191b59f79b836b8f658ee053c7b985e61
    licence: MIT
    note: One Jacobi pass for pressure. New pressure = (left + right + bottom + top - divergence) / 4.
  - kind: doc
    title: Jos Stam, Real-Time Fluid Dynamics for Games (GDC 2003)
    url: https://www.dgp.toronto.edu/public_user/stam/reality/Research/pdf/GDC03.pdf
  - kind: doc
    title: Mark J. Harris, Fast Fluid Dynamics Simulation on the GPU (GPU Gems, chapter 38)
    url: https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu
related:
  - physics.xpbd-distance-constraints
  - tooling.fixed-timestep
  - water.fft-ocean
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Rigid-body physics and gameplay collision. The fluid grid is its own simulation that only takes forces and splats in."
  - "Rendering of the scene. The dye texture is drawn as one more layer."
---

## Inputs and assumptions

A 2D (or 3D) grid holding a velocity per cell and one or more carried quantities such as dye density or temperature. The fluid is treated as incompressible: it can swirl but cannot be squeezed. The goal is believable motion in real time, not engineering accuracy.

## Reference mechanism

Stam's GDC 2003 paper explains why the method never blows up: instead of pushing quantities forward (which explodes when the step is too large), each cell traces backwards along the velocity and copies what it finds there, and diffusion and the pressure solve use relaxation that only ever averages. The step has three parts. Advect: move velocity and dye along the flow by looking back. Project: measure how much each cell's velocity spreads out or gathers in (divergence), solve for a pressure field whose gradient cancels that, and subtract it, which Stam describes as forcing the velocity to conserve mass. Add sources: forces and dye from input. Stam's code runs 20 Gauss-Seidel relaxation sweeps. The cited WebGL version does the same on the GPU: divergence, 20 Jacobi passes (PRESSURE_ITERATIONS), gradient subtraction, then advection of velocity and dye with a small decay. It also adds vorticity confinement to put back small swirls that the method smooths away. Harris's GPU Gems chapter sets out the same pipeline for GPUs.

## Data contract

In: velocity grid (two floats per cell in 2D), dye grid, dt, force and dye splats, iteration count, dissipation. Out: updated velocity and dye. Needs scratch grids for divergence and pressure, and double buffers (read one, write the other) for anything updated in place on the GPU.

## Implementation sequence

1. Allocate velocity, dye, pressure and divergence grids, double-buffered.
2. Add forces and dye where the player interacts.
3. Optionally compute curl and apply vorticity confinement.
4. Compute divergence from neighbouring velocities, with walls reflecting velocity.
5. Run 20 or so relaxation passes for pressure.
6. Subtract the pressure gradient from velocity.
7. Advect velocity by itself, then advect dye by the velocity, each by tracing back and sampling bilinearly.

## Pitfalls and failure modes

Tracing back and blending smears detail every step (numerical dissipation), so smoke looks thick and laminar; vorticity confinement or higher-order advection counters it. Too few pressure passes leave the fluid slightly compressible, so dye bunches up or drains away. Wrong wall handling leaks fluid out of the box. On the GPU, reading and writing the same texture in one pass gives garbage, so ping-pong buffers. Low-precision textures make the pressure solve noisy.

## Performance notes

Cost scales with cells times relaxation passes; the pressure solve dominates. The cited demo runs velocity at a 128 base resolution and dye at 1024, so the flow is computed coarse and the colour is carried fine. No measured numbers were taken for this card.

## Test vectors

A still fluid with no forces stays still. A uniform velocity field has zero divergence, so projection leaves it unchanged. A single dye blob in a uniform flow moves at that speed and blurs slightly. After projection, the measured divergence is close to zero everywhere and shrinks as you add passes.

## Alternatives

FLIP and PIC particle-grid hybrids for water with less smearing. Smoothed particle hydrodynamics (SPH) and position-based fluids for splashy liquids. Lattice Boltzmann methods. Multigrid or conjugate-gradient pressure solvers for faster convergence on big grids.

---
id: physics.flip-fluid
title: FLIP fluid with particles on a pressure grid
summary: Simulate splashy liquid with velocity carried on particles and pressure solved on a grid, giving particles back mostly the grid's velocity change (FLIP) plus a little grid velocity (PIC) to stay calm.
domain: physics
tags:
  - fluid-simulation
  - particles
  - pressure-solve
  - pic-flip
  - liquids
status: draft
diagram:
  file: flip-fluid.svg
  alt: "Left, a grid of square cells. Particles shown as small dots fill the lower left cells. Each cell has a short horizontal arrow on its left face and a vertical arrow on its bottom face, the staggered velocities. Cells are tinted: grey solid walls, blue fluid cells containing particles, dark air cells. One particle has four thin lines to the four nearest faces, labelled bilinear splat. Below, the blend formula: new velocity equals 0.1 times PIC plus 0.9 times FLIP, where FLIP is the old velocity plus the grid change. Right, the seven stages of a step."
demo:
  id: flip
  animated: true
references:
  - kind: code
    repo: matthias-research/pages
    commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
    path: tenMinutePhysics/18-flip.html
    lines:
      - 643
      - 662
    sha256: 5e932f8051a35d0fd0decb2087dea1d6bf26fc408f9b98497611f2af4e5ca111
    licence: MIT
    note: simulate - per step, move particles under gravity, push overlapping particles apart, collide with walls and the obstacle, splat velocities to the grid, measure particle density, solve incompressibility, then read velocities back with the FLIP ratio.
  - kind: code
    repo: matthias-research/pages
    commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
    path: tenMinutePhysics/18-flip.html
    lines:
      - 143
      - 150
    sha256: 4c51e1800b85534158c4e8d0d78abfb6ce9527630dc49801344486f3693298e1
    licence: MIT
    note: integrateParticles - add gravity to vertical velocity, then move each particle by its velocity times the time step.
  - kind: code
    repo: matthias-research/pages
    commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
    path: tenMinutePhysics/18-flip.html
    lines:
      - 152
      - 251
    sha256: 26774ef4a490bdd630118eccb9e9753e30e0bb34569a1b585da85349ed16bb7c
    licence: MIT
    note: pushParticlesApart - bucket particles into a hash grid by counting and prefix sums, then move any two closer than twice the radius half the overlap each, for a couple of iterations.
  - kind: code
    repo: matthias-research/pages
    commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
    path: tenMinutePhysics/18-flip.html
    lines:
      - 382
      - 498
    sha256: 3165b75798dcc3ae2844b4a9b2d775a2305a1495f4e4c69b81a5eb99e9e682b3
    licence: MIT
    note: transferVelocities - to the grid, mark cells as solid, air or fluid and splat each velocity component with bilinear weights onto the staggered faces; back to particles, interpolate only from faces next to non-air cells and blend PIC and FLIP by the ratio.
  - kind: code
    repo: matthias-research/pages
    commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
    path: tenMinutePhysics/18-flip.html
    lines:
      - 313
      - 380
    sha256: 1e2ee449c46c62110c5264eec4cff141a5c9fff97b8cc7170556fda9deb46baa
    licence: MIT
    note: updateParticleDensity - splat a weight of one per particle to cell centres; on the first step, the average over fluid cells becomes the rest density.
  - kind: code
    repo: matthias-research/pages
    commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
    path: tenMinutePhysics/18-flip.html
    lines:
      - 500
      - 558
    sha256: 8b1bb69464c060c328f293b10d3f076915e9cb48c439645e51f4d25a1f1de9ea
    licence: MIT
    note: solveIncompressibility - Gauss-Seidel over fluid cells, divergence from the four face velocities, reduced where particles are packed denser than rest density, over-relaxed and spread to the non-solid faces.
  - kind: code
    repo: matthias-research/pages
    commit: bfc4b63667c7e3ef683a7d6491c26f13c7e0d831
    path: tenMinutePhysics/18-flip.html
    lines:
      - 691
      - 721
    sha256: 003b679d01335abd6cd1e4ef1f3bb10765bd245ed45e504b24dbdfe271f8121a
    licence: MIT
    note: Scene setup - time step 1/60, 50 pressure iterations, 2 separation iterations, over-relaxation 1.9, 100 cells across the tank, particle radius 0.3 of a cell, particles in a hexagonal block for a dam break.
  - kind: doc
    title: Yongning Zhu and Robert Bridson, Animating Sand as a Fluid (SIGGRAPH 2005), which brought FLIP to graphics
    url: https://www.cs.ubc.ca/~rbridson/docs/zhu-siggraph05-sandfluid.pdf
  - kind: doc
    title: Matthias Müller, Ten Minute Physics (tutorial 18 builds this FLIP simulator)
    url: https://matthias-research.github.io/pages/tenMinutePhysics/index.html
related:
  - physics.stable-fluids
  - physics.sph-particle-fluid
  - physics.spatial-hash-grid
  - water.heightfield-water-ripples
  - physics.falling-sand-cellular-automaton
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A tank or level described as a grid of cells marked solid or open, a block of particles for the liquid, gravity, and a fixed time step. Grid-only fluid solvers (such as stable fluids) blur fine motion each step because velocities are resampled on the grid; particle-only solvers (such as SPH) struggle to keep the liquid from compressing. FLIP, introduced to graphics by Zhu and Bridson in 2005, uses both: particles carry the liquid and its velocity, the grid enforces that it does not compress. The reference is the 2D simulator from Matthias Müller's Ten Minute Physics tutorial 18, a single MIT-licensed HTML page.

## Reference mechanism

Each step runs seven stages. Particles first move: gravity is added to their velocity and they move by velocity times the time step. Particles closer than two radii are pushed apart by half the overlap each, using a hash grid built with counts and prefix sums, so the liquid does not clump. Particles are then pushed out of walls and the obstacle.

Velocities go to the grid. The grid is staggered: horizontal velocity lives on the left face of each cell, vertical velocity on the bottom face. Cells are marked solid from the scene, fluid if any particle is inside, air otherwise. Each particle adds its velocity to the four nearest faces with bilinear weights, and each face divides by the total weight it received. The previous grid velocities are kept for later. Particle density is measured the same way at cell centres, and on the first step the average over fluid cells is stored as the rest density.

Pressure makes the flow incompressible. For each fluid cell, divergence is the outflow through the four faces: right minus left plus top minus bottom. Where particles are packed above the rest density, the divergence target is lowered by the excess, which pushes clumps apart over time and counters volume loss (drift compensation). The correction is divergence divided by the number of open neighbours, multiplied by an over-relaxation factor of 1.9 to converge faster, and added to or taken from each open face. This Gauss-Seidel sweep repeats a fixed number of times (50 in the scene).

Velocities go back to the particles. Only faces next to at least one non-air cell count. Each particle gets two candidates: PIC, the grid velocity interpolated at its position, and FLIP, its old velocity plus the interpolated change in grid velocity during this step. The new velocity is a mix, by default 0.9 FLIP and 0.1 PIC. Pure PIC is stable but syrupy; pure FLIP keeps detail but gets noisy, so a little PIC damps the noise.

## Data contract

In: grid size and cell size, solid flags per cell, particle positions and velocities, particle radius, rest density (measured), time step, gravity, FLIP ratio, pressure and separation iteration counts, over-relaxation. State: face velocities and their previous values, face weights, cell types, cell densities, pressures, a particle hash grid. Out: updated particle positions and velocities each step; pressures and densities for colouring.

## Implementation sequence

1. Build the grid with solid boundary cells and fill a block with particles about two radii apart.
2. Each step: integrate particles with gravity.
3. Push overlapping particles apart with a hash grid (one or two passes).
4. Resolve collisions with walls and moving obstacles.
5. Mark cell types and splat particle velocities to the staggered faces; keep a copy of the result.
6. Splat particle density to cell centres; set the rest density once.
7. Run the pressure sweeps with drift compensation and over-relaxation.
8. Interpolate PIC and FLIP velocities back to particles and blend them.

## Pitfalls and failure modes

Interpolating from faces that border only air cells pulls particles towards zero velocity; the code skips such faces. Forgetting to restore solid faces after splatting lets liquid leak into walls. Pure FLIP (ratio 1) gets jittery; pure PIC (ratio 0) looks thick. Without particle separation or drift compensation the liquid slowly loses volume and clumps. Too few pressure iterations leave the liquid springy; over-relaxation only converges for factors below 2. Particles that end up in solid cells must be pushed out or they inject velocity into walls. Large time steps let particles skip cells; keep movement under about a cell per step or substep.

## Performance notes

Cost is linear in particles for the splats and separation and linear in fluid cells times iterations for the pressure solve, which dominates. The tutorial runs on the CPU in JavaScript with typed arrays and draws with WebGL; a fixed number of Gauss-Seidel sweeps is simple but converges slowly on large grids, where faster pressure solvers pay off. No timings were taken for this card.

## Test vectors

Computed from the cited code. A particle with velocity 1.0, where the interpolated grid velocity after the pressure solve is 0.5 and the grid changed by -0.2 at its position this step: PIC gives 0.5, FLIP gives 1.0 - 0.2 = 0.8, and the default mix gives 0.1 x 0.5 + 0.9 x 0.8 = 0.77. A fluid cell with four open neighbours and divergence 0.4 gets a correction of -0.4 / 4 x 1.9 = -0.19, so its left face velocity rises by 0.19, its right face falls by 0.19, and likewise for bottom and top. If the same cell's particle density is 1.3 against a rest density of 1.0, the divergence used is 0.4 - 0.3 = 0.1.

## Alternatives

Stable fluids on a grid alone, simple and smooth but diffusive, better for smoke than splashes. SPH and position based fluids, particle only, easy to couple with rigid bodies but harder to keep incompressible. APIC and MPM, which carry a small velocity gradient per particle to transfer more exactly. Height-field water, much cheaper for calm surfaces without overturning waves.

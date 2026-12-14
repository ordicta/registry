---
id: physics.sph-particle-fluid
title: Particle fluids with smoothed particle hydrodynamics
summary: Simulate liquid as particles that measure density from neighbours within a smoothing radius, push apart where density is above a target, add viscosity, and find neighbours through a sorted spatial hash so everything runs in compute shaders.
domain: physics
tags:
  - fluid
  - sph
  - particles
  - compute-shader
  - spatial-hash
  - discovered-via-blueprintbin
status: draft
diagram:
  file: sph-particle-fluid.svg
  alt: "Outline of Particle fluids with smoothed particle hydrodynamics. Left: the 6 steps of the implementation sequence in order, from \"Apply gravity and predict positions a short step ahead\" to \"Resolve collisions with the container, then repeat for each substep\". Right: the 2 implementations the card compares: Sebastian Lague's Fluid-Sim (SebLague/Fluid-Sim), WebGPU-Ocean MLS-MPM (matsuoka-601/WebGPU-Ocean). Bottom: the main cost note."
references:
  - kind: code
    repo: SebLague/Fluid-Sim
    commit: 4717b7259718d349b0001c82836f24ce5fec81d7
    path: Assets/Scripts/Simulation/Compute/FluidMaths3D.hlsl
    lines:
      - 49
      - 88
    sha256: 4d081578098306bd18e7df6ed86ec583f8d96fbf03b8cf146a71870f65e8cf3e
    licence: MIT
    note: NearDensityDerivative in FluidMaths3D.hlsl
  - kind: code
    repo: SebLague/Fluid-Sim
    commit: 4717b7259718d349b0001c82836f24ce5fec81d7
    path: Assets/Scripts/Simulation/Compute/FluidSim.compute
    lines:
      - 187
      - 239
    sha256: 158746537b6ff59b33a35f8a71b5b77fca60c8feb91a485aebaa5e462e4ac7fc
    licence: MIT
    note: CalculateDensitiesAtPoint in FluidSim.compute
  - kind: code
    repo: SebLague/Fluid-Sim
    commit: 4717b7259718d349b0001c82836f24ce5fec81d7
    path: Assets/Scripts/Simulation/Compute/FluidSim.compute
    lines:
      - 268
      - 326
    sha256: 2acecfe285a4df514f21b720da2dbf7558f39e360e13927296a1a4011e233c91
    licence: MIT
    note: CalculatePressureForce in FluidSim.compute
  - kind: code
    repo: SebLague/Fluid-Sim
    commit: 4717b7259718d349b0001c82836f24ce5fec81d7
    path: Assets/Scripts/Simulation/FluidSim.cs
    lines:
      - 265
      - 308
    sha256: 94e0ea4061792c69fcff321687ccb8c3d8e0eee6aa7e02ac95e6bc49e53456c1
    licence: MIT
    note: RunSimulationFrame in FluidSim.cs
implementations:
  - id: seblague-fluid-sim
    variant: Sebastian Lague's Fluid-Sim
    repo: SebLague/Fluid-Sim
    commit: 4717b7259718d349b0001c82836f24ce5fec81d7
    tech: HLSL / C#
    licence: MIT
    summary: Sebastian Lague's Unity project runs SPH in compute shaders with predicted positions, a density plus near-density pressure model using spiky kernels, viscosity, and a spatial hash rebuilt each step by sorting keys and storing per-key start offsets; it renders with a screen-space fluid surface.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/SpatialHash3D.hlsl
        lines:
          - 1
          - 38
        sha256: 6b86fbc724af5104f780c5b713d22a402d2503171d4726bbaeb663d8feb837c6
        licence: MIT
        note: offsets3D in SpatialHash3D.hlsl
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/SpatialHash3D.hlsl
        lines:
          - 40
          - 68
        sha256: 42039dd1d3a001efda27102d877341721c1bfb69b04f46e5f77ca7b7c0f8d4ff
        licence: MIT
        note: HashCell3D in SpatialHash3D.hlsl
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Helpers/SpatialHash/Offsets/Resources/SpatialOffsets.compute
        lines:
          - 11
          - 37
        sha256: 3bd16902151266388199a24e5ed8a33df6703387269a16a5e75e896dc3e4e4f9
        licence: MIT
        note: CalculateOffsets in SpatialOffsets.compute
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/FluidMaths3D.hlsl
        lines:
          - 1
          - 47
        sha256: 9acee4881156ba2bac19550d369c3a240b052bf0478b70fa752db6b19d720f8c
        licence: MIT
        note: SmoothingKernelPoly6 in FluidMaths3D.hlsl
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/FluidMaths3D.hlsl
        lines:
          - 49
          - 88
        sha256: 4d081578098306bd18e7df6ed86ec583f8d96fbf03b8cf146a71870f65e8cf3e
        licence: MIT
        note: NearDensityDerivative in FluidMaths3D.hlsl
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/FluidSim.compute
        lines:
          - 17
          - 29
        sha256: a1dd2a697a2e38c3843b9f3cbb3bd6db6abd3717df5a744f93a95ea1441d9ce4
        licence: MIT
        note: ThreadGroupSize in FluidSim.compute
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/FluidSim.compute
        lines:
          - 85
          - 131
        sha256: 4678deb9bc12a7e8fe3a3b2f180501e372f887e07fabfb9c541b4258315afd9c
        licence: MIT
        note: ResolveCollisions in FluidSim.compute
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/FluidSim.compute
        lines:
          - 133
          - 185
        sha256: 4b405ef95ee8838eed4787ead530c388da4b6d0ab499eb3c0c15a5b0c648420f
        licence: MIT
        note: ExternalForces in FluidSim.compute
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/FluidSim.compute
        lines:
          - 187
          - 239
        sha256: 158746537b6ff59b33a35f8a71b5b77fca60c8feb91a485aebaa5e462e4ac7fc
        licence: MIT
        note: CalculateDensitiesAtPoint in FluidSim.compute
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/FluidSim.compute
        lines:
          - 268
          - 326
        sha256: 2acecfe285a4df514f21b720da2dbf7558f39e360e13927296a1a4011e233c91
        licence: MIT
        note: CalculatePressureForce in FluidSim.compute
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/FluidSim.compute
        lines:
          - 327
          - 379
        sha256: 475ccce94e98cf3d5f0d2533945de1222c40d9925c3f1285a1e5f0d9d98a40d6
        licence: MIT
        note: neighbourCount in FluidSim.compute
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/FluidSim.compute
        lines:
          - 409
          - 459
        sha256: d9ba45fe94935af7271e4c77af515eaff671f78940fa1e65332dceb525ee11d9
        licence: MIT
        note: CalculateViscosity in FluidSim.compute
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/Compute/FluidSim.compute
        lines:
          - 461
          - 488
        sha256: 77ecbbe547b1200468646d20b8200875e394c2783b096af6a16d6aa2d5191c3e
        licence: MIT
        note: UpdateDensityTexture in FluidSim.compute
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/FluidSim.cs
        lines:
          - 15
          - 26
        sha256: 323fb0fac374ed2d9797e94bd5861421c0e0d87da734f54150f14c46301ec84b
        licence: MIT
        note: smoothingRadius in FluidSim.cs
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/FluidSim.cs
        lines:
          - 96
          - 132
        sha256: bdb109763328ce9178c83103ae2371c587eb594cd802ba72805e9dc4255528fe
        licence: MIT
        note: positionBuffer in FluidSim.cs
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/FluidSim.cs
        lines:
          - 265
          - 308
        sha256: 94e0ea4061792c69fcff321687ccb8c3d8e0eee6aa7e02ac95e6bc49e53456c1
        licence: MIT
        note: RunSimulationFrame in FluidSim.cs
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/FluidSim.cs
        lines:
          - 323
          - 378
        sha256: 4d4dc49816b462266c0091a3ae0f552e84eecc5b15397149380b2a59a6c5fc39
        licence: MIT
        note: UpdateSmoothingConstants in FluidSim.cs
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/FluidSim.cs
        lines:
          - 391
          - 402
        sha256: ee33bb426eb3099bf31f7e11ba3a7864604fa729ece07212c6412718edf430eb
        licence: MIT
        note: SetInitialBufferData in FluidSim.cs
      - kind: code
        repo: SebLague/Fluid-Sim
        commit: 4717b7259718d349b0001c82836f24ce5fec81d7
        path: Assets/Scripts/Simulation/FluidSim.cs
        lines:
          - 435
          - 445
        sha256: 14c77a39af439a02c747a9ddb31aa3faefb0527aabae740b13583bd3c273dee1
        licence: MIT
        note: OnDestroy in FluidSim.cs
  - id: matsuoka-601-webgpu-ocean
    variant: WebGPU-Ocean MLS-MPM
    repo: matsuoka-601/WebGPU-Ocean
    commit: 3bd932778650b5e756ba2590969ed618313843ad
    tech: WGSL / TypeScript
    licence: MIT
    summary: "WebGPU-Ocean uses MLS-MPM instead: particles scatter mass and momentum to a background grid with quadratic weights using fixed-point atomics, the grid is updated with pressure and gravity, and particles gather velocity and an affine matrix back."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/p2g_1.wgsl
        lines:
          - 1
          - 34
        sha256: 638741bca9d7ddfa500729627d052eab5c0987453979004808a0a9d65ac89296
        licence: MIT
        note: encodeFixedPoint in p2g_1.wgsl
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/p2g_1.wgsl
        lines:
          - 36
          - 60
        sha256: 6cc5cfe7188b3dfb4d1f58ca192b7f4de65b23bf488b15caba1e6fd082a0bfa2
        licence: MIT
        note: mass_contrib in p2g_1.wgsl
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/p2g_2.wgsl
        lines:
          - 13
          - 59
        sha256: d6eb389f548ee20ee62ad6295f47b8ad09b3ae09bcdd517d2489c02787465d12
        licence: MIT
        note: decodeFixedPoint in p2g_2.wgsl
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/p2g_2.wgsl
        lines:
          - 61
          - 89
        sha256: b327bd6441cbf69da743849f39f8623437660ade52ae0a41e63bb6fbc9af99f5
        licence: MIT
        note: stress in p2g_2.wgsl
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/updateGrid.wgsl
        lines:
          - 15
          - 43
        sha256: dc68370b71a96ebf52a883a3e61ee0378f05fb0ba79430a462eb1d5971bc1225
        licence: MIT
        note: updateGrid in updateGrid.wgsl
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/g2p.wgsl
        lines:
          - 26
          - 69
        sha256: b0afb6701aee31706412d1174d5b9845115739a2b6bd44be1a486910f4c8aaed
        licence: MIT
        note: weighted_velocity in g2p.wgsl
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/g2p.wgsl
        lines:
          - 72
          - 90
        sha256: 6b9f9430cc3eff56f8794119e2cd22dec4450fc957e723b9d94893757f6c40f5
        licence: MIT
        note: wall_stiffness in g2p.wgsl
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/mls-mpm.ts
        lines:
          - 10
          - 45
        sha256: 759034ba11cacaa6ba41ccc2718443d65fbb5452df4efb56b105899946f8a869
        licence: MIT
        note: mlsmpmParticleStructSize in mls-mpm.ts
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/mls-mpm.ts
        lines:
          - 53
          - 111
        sha256: cf2e432e5f4115055e1bffe8464ccfa036a1dfcb422663aae86df399bf4c8e92
        licence: MIT
        note: constants in mls-mpm.ts
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/mls-mpm.ts
        lines:
          - 122
          - 142
        sha256: ebb3193a9bdd4cb0bd596f8fb5fb339a19f74b5b3bf06fb1df77ada27d2bc35a
        licence: MIT
        note: cellBuffer in mls-mpm.ts
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/mls-mpm.ts
        lines:
          - 184
          - 222
        sha256: fce8c4d9a51fd123a7da4808e777a5286d2ab85deefb5b6021a97d0fe1cedf28
        licence: MIT
        note: initDambreak in mls-mpm.ts
      - kind: code
        repo: matsuoka-601/WebGPU-Ocean
        commit: 3bd932778650b5e756ba2590969ed618313843ad
        path: mls-mpm/mls-mpm.ts
        lines:
          - 225
          - 274
        sha256: 91f4cb163edd051ab04e9d36fba8ad807315b13e51a4ff91b273013f7365f747
        licence: MIT
        note: execute in mls-mpm.ts
related:
  - physics.stable-fluids
  - physics.spatial-hash-grid
  - engine.gpu-radix-sort
  - physics.xpbd-distance-constraints
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

Particle positions and velocities, a smoothing radius, a target density, pressure and near-pressure multipliers, viscosity strength, gravity, collision bounds and a time step with a number of substeps.

## Reference mechanism

Each substep first applies gravity and external forces and computes a predicted position a short time ahead; neighbour search and forces use the predicted positions, which makes the simulation much more stable at large steps. Neighbours are found with a spatial hash: every particle's cell (position divided by the smoothing radius) is hashed to a key, the keys are sorted, and an offsets table records where each key's run begins. Looking up the 27 surrounding cells then means walking short runs of the sorted array and stopping when the key changes. Density at a particle is the sum of a kernel over neighbours within the radius; Sebastian Lague's version sums two kernels, a spiky kernel of power 2 for density and of power 3 for a near density that grows sharply when particles crowd. Pressure is proportional to density minus the target, and near pressure is proportional to near density, which pushes particles apart at short range and prevents clumping without making the fluid compressible. The pressure force on a particle sums, over neighbours, the kernel's derivative along the direction to the neighbour times the average of both particles' pressures divided by the neighbour's density. Viscosity pulls each particle's velocity toward its neighbours' weighted average. Velocities are integrated, positions updated, and collisions with the container resolve by reflecting and damping the velocity. The frame is split into several substeps and the time step is capped so slow frames do not explode.

## Data contract

Buffers: positions, predicted positions, velocities, densities (density, near density), spatial keys, spatial offsets, sorted indices. Kernels: SpikyPow2 for density, SpikyPow3 for near density, their derivatives for forces, Poly6 for viscosity. Passes per substep: external forces, hash and sort, offsets, densities, pressure, viscosity, integrate and collide.

## Implementation sequence

1. Apply gravity and predict positions a short step ahead.
2. Hash each particle's cell, sort by key and build the start offset for each key.
3. Sum density and near density over neighbours in the 27 surrounding cells.
4. Convert to pressure and near pressure and accumulate symmetric pressure forces.
5. Add viscosity and integrate velocity and position.
6. Resolve collisions with the container, then repeat for each substep.

## Pitfalls and failure modes

Using the current position instead of a predicted one for forces causes particles to overshoot and jitter. A cell size different from the smoothing radius either misses neighbours or wastes checks. Hash collisions between distant cells are expected; always check the actual distance. Large time steps without substeps make the fluid explode; cap the step.

## Performance notes

Neighbour search dominates; with sorted hashing each particle checks a few dozen neighbours, and hundreds of thousands of particles run in real time on a desktop GPU. No numbers were measured for this card.

## Test vectors

Two particles further apart than the smoothing radius contribute no density to each other. A particle at the target density feels no pressure force from symmetric neighbours. With the spiky power-2 kernel, the contribution at distance zero is the maximum and falls to zero at the radius.

## Alternatives

Position-based fluids enforce density as a constraint and allow bigger steps. MLS-MPM transfers to a grid and handles incompressibility and solids with fewer particles. Grid-based solvers (stable fluids, FLIP) are better for smoke and large bodies of water.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: SebLague/Fluid-Sim (MIT), matsuoka-601/WebGPU-Ocean (MIT), read at the pinned commits above. This card is the registry's own description of that code.

---
id: rendering.particle-system-emitters
title: "Particle systems: emitters, pooled particles and over-life behaviours"
summary: "Emit sparks, smoke and magic: spawn particles at a rate, in bursts or by distance moved, reuse pooled slots, run behaviours that change size, colour or speed over each particle's life, and swap dead particles out in constant time."
domain: rendering
tags:
  - particles
  - vfx
  - emitter
  - pooling
  - billboards
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: particle-system-emitters.svg
  alt: 'Outline of Particle systems: emitters, pooled particles and over-life behaviours. Left: the 6 steps of the implementation sequence in order, from "Define the particle record and a pool array with a live count" to "Compact dead particles by swapping with the last live one". Right: the implementation it describes: three.quarks CPU particle systems (Alchemist0823/three.quarks). Bottom: the main cost note.'
references:
  - kind: code
    repo: Alchemist0823/three.quarks
    commit: 9d0445c5949c7da570f412ad7007efecd0357886
    path: packages/three.quarks/src/ParticleSystem.ts
    lines:
      - 804
      - 913
    sha256: 5a35059f8e636b2badbb9cc84e8d94c39b9c3054c53b3d6e308ebc6f3b3ff3e3
    licence: MIT
    note: spawn in ParticleSystem.ts
  - kind: code
    repo: Alchemist0823/three.quarks
    commit: 9d0445c5949c7da570f412ad7007efecd0357886
    path: packages/three.quarks/src/ParticleSystem.ts
    lines:
      - 966
      - 1059
    sha256: 608a5f72daa7fe8757b7e9c3afb6edaa9e82006cb13d96fd44894548c0ed2af9
    licence: MIT
    note: update in ParticleSystem.ts
  - kind: code
    repo: Alchemist0823/three.quarks
    commit: 9d0445c5949c7da570f412ad7007efecd0357886
    path: packages/three.quarks/src/ParticleSystem.ts
    lines:
      - 1066
      - 1106
    sha256: bbcd6b159f0adbc8e623efb36796ec9ab876c1eb6750feccb18aa0d9c2a2c1a7
    licence: MIT
    note: emit in ParticleSystem.ts
  - kind: code
    repo: Alchemist0823/three.quarks
    commit: 9d0445c5949c7da570f412ad7007efecd0357886
    path: packages/quarks.core/src/Particle.ts
    lines:
      - 6
      - 56
    sha256: 40895ee2b331cb9dddb37748c4ac3122f4e83c7ca3483563e17b85c1f90ddf7c
    licence: MIT
    note: IParticle in Particle.ts
implementations:
  - id: alchemist0823-three-quarks
    variant: three.quarks CPU particle systems
    repo: Alchemist0823/three.quarks
    commit: 9d0445c5949c7da570f412ad7007efecd0357886
    tech: TypeScript, Three.js
    licence: MIT
    summary: three.quarks keeps each particle system as an array of particle objects with a live count, spawns from rate-over-time, bursts and rate-over-distance, lets an emitter shape set the starting position and direction, applies behaviours such as forces, colour and size over life, and removes dead particles by swapping in the last live one.
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: Alchemist0823/three.quarks
        commit: 9d0445c5949c7da570f412ad7007efecd0357886
        path: packages/three.quarks/src/ParticleSystem.ts
        lines:
          - 804
          - 913
        sha256: 5a35059f8e636b2badbb9cc84e8d94c39b9c3054c53b3d6e308ebc6f3b3ff3e3
        licence: MIT
        note: spawn in ParticleSystem.ts
      - kind: code
        repo: Alchemist0823/three.quarks
        commit: 9d0445c5949c7da570f412ad7007efecd0357886
        path: packages/three.quarks/src/ParticleSystem.ts
        lines:
          - 966
          - 1059
        sha256: 608a5f72daa7fe8757b7e9c3afb6edaa9e82006cb13d96fd44894548c0ed2af9
        licence: MIT
        note: update in ParticleSystem.ts
      - kind: code
        repo: Alchemist0823/three.quarks
        commit: 9d0445c5949c7da570f412ad7007efecd0357886
        path: packages/three.quarks/src/ParticleSystem.ts
        lines:
          - 1066
          - 1106
        sha256: bbcd6b159f0adbc8e623efb36796ec9ab876c1eb6750feccb18aa0d9c2a2c1a7
        licence: MIT
        note: emit in ParticleSystem.ts
related:
  - atmosphere.collision-aware-rain
  - rendering.weighted-blended-oit
  - physics.sph-particle-fluid
  - animation.verlet-secondary-motion
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: jgrebski-index-2026-12-14
updated: 2026-12-23
leave_alone:
  - "The game's seeded random numbers. Burst chances use the ordinary Math.random, so particles cannot be part of a state that must replay exactly."
  - "Particles that are still alive when emission ends. They play out their remaining life before the system is removed."
---

## Inputs and assumptions

An emitter placed in the scene with a duration, a loop flag, an emission rate over time, optional bursts (time, count, probability), an optional rate per metre moved, an emitter shape (sphere, cone, box and so on), start values for colour, speed, lifetime, size, rotation and texture tile, a list of behaviours, and a render mode (billboard, stretched billboard, mesh or trail). A frame time delta. Particles can live in world space, where they stay put as the emitter moves, or in local space, where they follow it.

## Reference mechanism

Each particle stores its position, velocity, age, lifetime, size, rotation, colour, texture tile index and a small memory used by random generators so a particle's random choices stay consistent over its life. The system keeps particles in an array and a count of live ones; the array only grows, and dead slots are reused, which avoids allocating per particle.

Emission uses a waiting counter. Each update adds delta times the rate over time, evaluated at the system's normalised time, to the counter; the whole-number part is spawned and subtracted, so fractional rates work over several frames. Bursts fire when the system time passes each burst's time, if a random roll beats the burst probability. Emission over distance adds the distance the emitter travelled and spawns one particle per set distance. When the system time passes its duration it either wraps around and resets behaviours if looping, or stops emitting.

Spawning takes a free slot, resets it, and samples the start values from generators that can be constants, ranges or curves over the system's time. The emitter shape sets the starting position and velocity. In world space the position, size and velocity are transformed by the emitter's world matrix. Each behaviour then gets a chance to initialise the particle.

Updating clamps the delta to 0.1 seconds so a hitch cannot jump the simulation far. It emits, lets the shape and each behaviour update once per frame, then lets each behaviour update every live particle. Positions move by velocity times delta times a per-particle speed modifier, and ages increase by delta. Dead particles are removed by swapping the dead slot with the last live particle and lowering the live count, then checking the same index again. Trail particles stay until their recorded trail has faded. A looping system can prewarm by running many small updates at start so it looks as if it had been running already. Systems whose emitter is no longer in a scene dispose themselves.

## Data contract

Particle { position, velocity, age, life, size, startSize, rotation, color, startColor, uvTile, speedModifier, memory, died = age >= life }. EmissionState { time, waitEmitting, burstIndex, travelDistance }. Update(delta): delta = min(delta, 0.1); emit; behaviours update; integrate; age; compact dead by swap with last live.

## Implementation sequence

1. Define the particle record and a pool array with a live count.
2. Track system time, a fractional emission counter, burst index and travelled distance.
3. Each frame, spawn the whole particles owed by rate, bursts and distance.
4. Initialise spawned particles from start-value generators and the emitter shape.
5. Run behaviours per frame and per particle, then integrate positions and ages.
6. Compact dead particles by swapping with the last live one.
7. Upload live particles to instanced billboards, meshes or trails for drawing.

## Pitfalls and failure modes

Allocating a new object for every particle causes garbage collection pauses; reuse slots. Removing dead particles with array splicing shifts later elements and costs time proportional to the count. Without a delta clamp, returning from a background tab can spawn or age particles by seconds at once. Mixing world and local space rules makes particles drift when the emitter moves. Random values sampled every frame instead of once at spawn make particles flicker. Prewarming long-lived looping systems can take many updates.

## Performance notes

Simulation cost is proportional to live particles times the number of behaviours, plus emission. Drawing is usually done with instancing so many particles share one draw call. No timings were measured for this card.

## Test vectors

A rate of 10 per second over 0.25 s frames spawns 2, 3, 2, 3 particles in successive frames (fraction carried over). A particle with life 1.0 dies once its age reaches 1.0. A delta of 0.5 s is clamped to 0.1 s. With three live particles where the first dies, the third moves into slot 0 and the live count becomes 2.

## Alternatives

GPU particle systems simulate in compute shaders and draw straight from buffers, scaling to far more particles but making gameplay interactions harder. Animated sprite sheets are cheap and fixed. Mesh-based effects such as expanding rings suit shockwaves better than many small particles.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: Alchemist0823/three.quarks (MIT), read at the pinned commit above. This card is the registry's own description of that code.

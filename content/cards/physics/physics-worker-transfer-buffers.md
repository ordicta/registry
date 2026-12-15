---
id: physics.physics-worker-transfer-buffers
title: "Physics in a worker behind one interface: flat transfer array, batched commands"
summary: Run any physics engine in a Web Worker behind the same message vocabulary. Results come back in one flat typed array with fixed section offsets, and add, remove and change commands are batched and applied just before each step.
domain: physics
tags:
  - web-worker
  - physics
  - typed-arrays
  - fixed-timestep
  - engine-abstraction
  - transferables
  - discovered-via-blueprintbin
status: draft
diagram:
  file: physics-worker-transfer-buffers.svg
  alt: 'Outline of Physics in a worker behind one interface: flat transfer array, batched commands. Left: the 6 steps of the implementation sequence in order, from "Define the item maxima and floats per item once, in a shared module" to "In the worker, apply removes, adds, changes and controls, step the world, write every section, post the array". Right: the implementation it describes: Worker facade over Jolt, Ammo, Rapier and others (lo-th/phy). Bottom: the main cost note.'
references:
  - kind: code
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    path: src/core/Config.js
    lines:
      - 4
      - 39
    sha256: 69cb8726eca64f696d842f664e9ae22f6a460a4a8f1db3e50bb72416d5f7e600
    licence: MIT
    note: initArray in Config.js
  - kind: code
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    path: src/core/Config.js
    lines:
      - 44
      - 81
    sha256: 1295c990263e042c34b628b1c7b2170d8c4eb6483f2490b309e53a4144a70a80
    licence: MIT
    note: getArray in Config.js
  - kind: code
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    path: src/motor/Engine.js
    lines:
      - 277
      - 318
    sha256: 48de88409697288ef630e1d6d19760a5375468288d9b5e09fb4309572e3a7aa3
    licence: MIT
    note: outsideStep in Engine.js
  - kind: code
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    path: src/motor/Engine.js
    lines:
      - 370
      - 384
    sha256: b54af54c19b6bf077735960fd6cc16f4b145d6d8b77668388ee1c46857dd60c3
    licence: MIT
    note: reflow in Engine.js
  - kind: code
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    path: src/motor/Engine.js
    lines:
      - 416
      - 444
    sha256: 4fdb7f623b751e84f8709aad0083dd4089fb37173c13ac89c8cadfd55155ac2d
    licence: MIT
    note: addToFlow in Engine.js
  - kind: code
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    path: src/motor/Engine.js
    lines:
      - 609
      - 631
    sha256: d56e4ce3e645276ef48a29e4bdd3fb080acf21e21aff8d1242790bd11615bcd8
    licence: MIT
    note: isBuffer in Engine.js
  - kind: code
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    path: src/_jolt/engine.js
    lines:
      - 309
      - 366
    sha256: a24c1476ed68c7d22d8b7e982013e36c771a45fdf7df96e859838b13f17ef8e0
    licence: MIT
    note: tmpStep in engine.js
  - kind: code
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    path: src/_jolt/engine.js
    lines:
      - 373
      - 429
    sha256: e327a69b06b1cdd339af4e6cf6a90dd0763498549ade1e472a9a6998417bcea1
    licence: MIT
    note: deltaTime in engine.js
  - kind: code
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    path: src/_ammo/engine.js
    lines:
      - 304
      - 328
    sha256: 70fdba4b5e0f3d9098ccdfce60ece6a6a3e3576bd3cc20fb161c37f091b5a33c
    licence: MIT
    note: stepSimulation in engine.js
  - kind: code
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    path: src/_rapier/engine.js
    lines:
      - 248
      - 271
    sha256: 929dd2264c8063944b6e955eb7776d7c0408b887a2c3d040675967d63aee981a
    licence: MIT
    note: timestep in engine.js
implementations:
  - id: lo-th-phy
    variant: Worker facade over Jolt, Ammo, Rapier and others
    repo: lo-th/phy
    commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
    tech: JavaScript
    licence: MIT
    summary: A main-thread engine object posts command messages to a backend worker or runs the same backend inline. Each backend sizes one array from shared constants, adopts the array that arrives with a message, applies queued commands, steps with a fixed or variable timestep and substeps, and posts the array back.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/core/Config.js
        lines:
          - 4
          - 39
        sha256: 69cb8726eca64f696d842f664e9ae22f6a460a4a8f1db3e50bb72416d5f7e600
        licence: MIT
        note: initArray in Config.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/core/Config.js
        lines:
          - 44
          - 81
        sha256: 1295c990263e042c34b628b1c7b2170d8c4eb6483f2490b309e53a4144a70a80
        licence: MIT
        note: getArray in Config.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/motor/Engine.js
        lines:
          - 70
          - 86
        sha256: 4111c1ba5ef3567107d18a30583f25b192d271fd0d3fa1cdb08c1ad8667b2b9f
        licence: MIT
        note: noBuffer in Engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/motor/Engine.js
        lines:
          - 174
          - 207
        sha256: 0eadcfcf07492e390200fb89a2cdb5bd9c2c10bda1af8ea5cc5157edd03cd73f
        licence: MIT
        note: settings in Engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/motor/Engine.js
        lines:
          - 277
          - 318
        sha256: 48de88409697288ef630e1d6d19760a5375468288d9b5e09fb4309572e3a7aa3
        licence: MIT
        note: outsideStep in Engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/motor/Engine.js
        lines:
          - 370
          - 384
        sha256: b54af54c19b6bf077735960fd6cc16f4b145d6d8b77668388ee1c46857dd60c3
        licence: MIT
        note: reflow in Engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/motor/Engine.js
        lines:
          - 416
          - 444
        sha256: 4fdb7f623b751e84f8709aad0083dd4089fb37173c13ac89c8cadfd55155ac2d
        licence: MIT
        note: addToFlow in Engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/motor/Engine.js
        lines:
          - 609
          - 631
        sha256: d56e4ce3e645276ef48a29e4bdd3fb080acf21e21aff8d1242790bd11615bcd8
        licence: MIT
        note: isBuffer in Engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/motor/Engine.js
        lines:
          - 1135
          - 1149
        sha256: 0eee3c0b46ffd21cd9ce72fab6735c6fbde73f04b0bf44b7cd9f692561817358
        licence: MIT
        note: stepItems in Engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_jolt/engine.js
        lines:
          - 69
          - 106
        sha256: ea76337e17257715060c6b22d8f40cde4dd73e29a246725a1256707488923757
        licence: MIT
        note: returnMessage in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_jolt/engine.js
        lines:
          - 114
          - 168
        sha256: 676da285e88c9619f8cb8619bfb571f8416d74a08848b2e70ae4f94f2d5f9232
        licence: MIT
        note: ArPos in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_jolt/engine.js
        lines:
          - 25
          - 43
        sha256: b2da1fe61fccd3221066c6617f4b9ded1f36045c9a7b5001e73249dd207355f5
        licence: MIT
        note: maxAccumulator in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_jolt/engine.js
        lines:
          - 309
          - 366
        sha256: a24c1476ed68c7d22d8b7e982013e36c771a45fdf7df96e859838b13f17ef8e0
        licence: MIT
        note: tmpStep in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_jolt/engine.js
        lines:
          - 373
          - 429
        sha256: e327a69b06b1cdd339af4e6cf6a90dd0763498549ade1e472a9a6998417bcea1
        licence: MIT
        note: deltaTime in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_ammo/engine.js
        lines:
          - 65
          - 104
        sha256: 2e6ea8fd40634a3e1931588446d16620e08e9565097ddca9e19c2e376a131167
        licence: MIT
        note: returnMessage in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_ammo/engine.js
        lines:
          - 110
          - 169
        sha256: c543bb3b8ec992034538bd12ad740a097edf5f2c2a56df08452e7a2b2e1f8918
        licence: MIT
        note: ArPos in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_ammo/engine.js
        lines:
          - 226
          - 279
        sha256: 6b0ce1e843f644ea0d1229de9cf199927089715492ce04482d0d8b1f533ae465
        licence: MIT
        note: dispatch in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_ammo/engine.js
        lines:
          - 304
          - 328
        sha256: 70fdba4b5e0f3d9098ccdfce60ece6a6a3e3576bd3cc20fb161c37f091b5a33c
        licence: MIT
        note: stepSimulation in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_rapier/engine.js
        lines:
          - 58
          - 99
        sha256: 49685c6a78091beb3f063a8b6e62ea4396123b5149aa81bc22278496eaff669a
        licence: MIT
        note: returnMessage in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_rapier/engine.js
        lines:
          - 108
          - 165
        sha256: ee4c8314184b37fe9ea0d96655524d95229d4f9a775899d2a42b597bcc7f5b4d
        licence: MIT
        note: ArPos in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_rapier/engine.js
        lines:
          - 203
          - 246
        sha256: a01a7402c1e156c52bd972bc8c21ff561e2df1c1980d90709e8a5c14fb6b48cc
        licence: MIT
        note: dispatch in engine.js
      - kind: code
        repo: lo-th/phy
        commit: 7fe6ca802f581bfdeb3835147bb1923f372cc622
        path: src/_rapier/engine.js
        lines:
          - 248
          - 271
        sha256: 929dd2264c8063944b6e955eb7776d7c0408b887a2c3d040675967d63aee981a
        licence: MIT
        note: timestep in engine.js
related:
  - engine.spsc-ring-buffer
  - engine.frame-budgeted-work
  - networking.snapshot-interpolation
  - physics.contact-solver
  - physics.cross-platform-deterministic-math
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The physics engine's own behaviour. The worker wraps it behind messages without changing its results."
  - "Game code that reads transforms. It keeps reading the same values, now copied from the transfer array each frame."
---

## Inputs and assumptions

A choice of physics backend, a settings object (frame rate, fixed or variable step, substeps, gravity, world scale, whether bodies report the full set of fields), and commands: add a body, joint, ray, character or vehicle, change one, remove one. Every backend must expose the same small set of message names, so that the code which calls it never mentions which engine is underneath. The browser needs to allow workers, and transferring an array needs no special headers, while sharing memory would need cross-origin isolation.

## Reference mechanism

The design has four layers. First, a shared layout. Constants give the maximum count of each kind of item (thousands of bodies, a thousand joints, a few hundred rays and characters) and how many floats each item occupies in the output, with a bigger record per body when full detail is requested. A function walks those kinds in a fixed order, adds a running offset for each, and returns a map from kind to start offset plus a total, so one flat typed array can hold everything. Vehicles and solver data are added only for the engines that support them. Both sides compute the map from the same function, and the main thread also sends it in the settings message, so they cannot disagree. Second, the message protocol. The main thread's engine object is a thin facade whose post method wraps a command into a message with a name and a payload, optionally rescaling positions by a world scale. If no worker is in use it hands the message to the same handler synchronously, so the backend runs inline with identical code. Third, batching. Adds and removes are not posted one by one. They are pushed into lists in a flow object and sent with the next step, along with pending property changes, key states and the current control target. The worker applies them in a fixed order, removes, adds, changes, controls, immediately before stepping, so the world never changes while it is stepping. Direct sends are kept for things that must happen at once, such as the solver. Fourth, the step. After applying the flow, the worker computes the time step. In fixed mode the step is the inverse of the frame rate, otherwise the measured elapsed time. A substep count divides the step further, and each backend maps that to its own call: one passes a step and a substep count, one passes the step, the number of substeps and the substep size, one lowers the world's step size and loops. Each item type then writes its results into its own section of the array. The array and a small stats object are posted back. When transfer is available the array is listed as transferable, so the worker gives it away without copying and the receiver adopts it from the message; the main thread tests this once at startup by sending a one-byte buffer and checking whether its length drops to zero. A small step-state flag prevents overlapping steps: the step function refuses to run if a step is already in progress or the world is stopped. Scheduling comes in three flavours: the main thread drives each step, the worker reschedules itself with a timeout shortened by how long the last step took, or the worker runs an accumulator loop that adds the frame time, caps the total at ten steps and runs as many whole fixed steps as fit.

## Data contract

offset(kind) = sum over earlier kinds of (maxCount * floatsPerItem); total = sum of all. floatsPerItem: body 8 (14 when full), joint 16, ray 11, contact 1, character 16, vehicle 72, solver 128. Max: body 4000, joint 1000, contact 4000, ray 100, character 100, vehicle 50, solver 20. Message = { m: name, o: payload, Ar?: Float32Array, flow?: { add, remove, tmp, key, current } }. Step: apply flow; dt = fixed ? 1 / fps : elapsed; world.step(dt, substeps); every item type writes into Ar at offset(kind); post({ m: 'step', reflow, Ar }, [Ar.buffer]). Accumulator: acc = min(acc + frame, 10 * dt); while acc >= dt: step(dt), acc -= dt.

## Implementation sequence

1. Define the item maxima and floats per item once, in a shared module.
2. Compute the offset map and total from it, for the chosen backend.
3. Start the worker, test whether transfer works, and send the settings including the offset map.
4. Allocate the array in the worker and adopt whichever array arrives in later messages.
5. Queue adds, removes and changes on the main thread and send them with the next step.
6. In the worker, apply removes, adds, changes and controls, step the world, write every section, post the array.
7. On the main thread, adopt the array, read each section by offset and update the renderable objects.
8. Cap the accumulator so a long stall cannot trigger a long chain of catch-up steps.

## Pitfalls and failure modes

After a transfer the sender's array has length zero; touching it throws or silently reads nothing, so keep exactly one owner at a time and never hold a view into a buffer you have sent. Counting on the same layout on both sides is easy to break by changing a maximum in only one place. Applying commands while the world is stepping corrupts it; keep the flow queue and flush it at one point. Without an accumulator cap a long tab stall makes the physics try to run seconds of steps at once and stall again. Variable step times make results depend on frame rate and break replays. Substeps do not mean the same in every engine, so check what each backend does with the number. Messages posted every frame with plain objects allocate heavily; keep payloads small and put bulk data in the array.

## Performance notes

The array is the only large payload per step. With the default maxima and eight floats per body, the shared array holds 54,700 floats: 218,800 bytes as 32-bit floats, moved by transfer with no copy. Copying it by structured clone instead would be a memcpy of that size every step, which still costs far less than most physics steps but adds garbage collection pressure. The cap of ten steps bounds the worst catch-up burst at ten times the single-step cost. No timings were measured for this card.

## Test vectors

Default layout, no vehicle: body 0, joint 32000, ray 48000, contact 49100, character 53100, total 54700. With full bodies at 14 floats: body 0, joint 56000, ray 72000, contact 73100, character 77100, total 78700. Adding vehicles at 50 times 72 floats gives total 58300, and adding solver data at 20 times 128 gives 60860. At 60 Hz the step is 0.016667 s and the cap is 0.16667 s; a stalled frame of 0.5 s produces exactly 10 steps and drops 0.333 s of simulated time.

## Alternatives

A shared array with atomic flags removes the ownership dance and lets the main thread read at any time, but needs cross-origin isolation headers and care about tearing. Running physics on the main thread is simplest and fine for small scenes. Compiling the engine into the render thread's module avoids messages but blocks drawing during the step. Sending one message per body is easy to read and slow once there are hundreds of bodies. Interpolating between the last two arrays smooths the display when the physics rate differs from the draw rate.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: lo-th/phy (MIT), read at the pinned commits above. This card is the registry's own description of that code.

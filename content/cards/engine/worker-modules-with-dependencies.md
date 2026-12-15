---
id: engine.worker-modules-with-dependencies
title: "Worker modules that run functions off the main thread with dependencies"
summary: "Move logic off the main thread without worker plumbing: define a module as a function plus dependencies, register it in a worker once, and call it as an async function that returns a promise."
domain: engine
tags:
  - workers
  - threading
  - modules
  - dependencies
  - troika
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: worker-modules-with-dependencies.svg
  alt: "Outline of Worker modules that run functions off the main thread with dependencies. Left: the 5 steps of the implementation sequence in order, from \"Define the init function and dependencies\" to \"Resolve the returned promise with the result\". Right: the implementation it describes: troika-worker-modules (protectwise/troika). Bottom: the main cost note."
references:
  - kind: code
    repo: protectwise/troika
    commit: cf8cdf3ae39aa99019c946785b29e240b5d2ed47
    path: "packages/troika-worker-utils/src/WorkerModules.js"
    lines: [13, 24]
    sha256: e09395a66a464164592f109aa32ea38de0734efdecec0571f04150e07b3c9a09
    licence: MIT
    note: "Defining a worker module: an init function, optional dependencies, transferables and a worker id."
implementations:
  - id: troika-worker-modules
    variant: "troika-worker-modules"
    repo: protectwise/troika
    commit: cf8cdf3ae39aa99019c946785b29e240b5d2ed47
    tech: "JavaScript, Web Workers"
    licence: MIT
    summary: "A utility that defines functions to run in a web worker, registers their dependencies there, and exposes them as async calls."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: protectwise/troika
        commit: cf8cdf3ae39aa99019c946785b29e240b5d2ed47
        path: "packages/troika-worker-utils/src/WorkerModules.js"
        lines: [13, 24]
        sha256: e09395a66a464164592f109aa32ea38de0734efdecec0571f04150e07b3c9a09
        licence: MIT
        note: "Defining a worker module: an init function, optional dependencies, transferables and a worker id."
related:
  - physics.physics-worker-transfer-buffers
  - engine.frame-budgeted-work
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

A worker module is defined by an init function, which runs once inside the worker and returns the function to call, plus optional dependencies, a function listing transferable objects, and a worker id that chooses which worker runs it.

Dependencies may be plain functions, which are wrapped as modules with no dependencies, or other worker modules. On the first call the module and its dependencies are registered in the worker: their source is sent, dependencies are registered first, and the init function receives the resolved dependency values.

The returned function can be called with arguments. It sends them to the worker, runs the module there, and resolves a promise with the result. If workers are unavailable, a main-thread fallback runs the same module.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Define the init function and dependencies.
2. Choose a worker id if needed.
3. Register the module and dependencies on first call.
4. Call the module with arguments.
5. Resolve the returned promise with the result.

## Pitfalls and failure modes

Closures over outside variables are not sent to the worker. Large copies cost time unless transferred. Errors in dependencies stop registration.

## Performance notes

Registration happens once; later calls only send arguments.

## Test vectors

A module with a helper dependency runs in the worker and returns its result. Without workers the fallback gives the same result.

## Alternatives

Hand-written worker message handlers. Running work on the main thread.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: protectwise/troika (MIT), read at the pinned commit above. This card is the registry's own description of that code.

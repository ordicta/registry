---
id: engine.frame-budgeted-work
title: Spreading heavy work across frames with a time budget
summary: Put expensive jobs such as mesh rebuilds or GPU warm-up in a queue and work through it a little each frame until a few milliseconds are spent, oldest first, so changes and new content arrive without a frame hitch.
domain: engine
tags:
  - frame-budget
  - streaming
  - work-queue
  - stutter
  - shader-warmup
  - discovered-via-blueprintbin
status: draft
diagram:
  file: frame-budgeted-work.svg
  alt: 'Outline of Spreading heavy work across frames with a time budget. Left: the 6 steps of the implementation sequence in order, from "Split the heavy task into independent jobs small enough to fit in a frame most of the time" to "Watch for frames that still exceed budget and split those jobs further". Right: the 2 implementations the card compares: littlecity.io rebuild budget (yaoderek/littlecity.io), AI Portals world warm-up (emollick/ai-portals). Bottom: the main cost note.'
references:
  - kind: code
    repo: yaoderek/littlecity.io
    commit: dc6db1187aa241887afb423b1ba26b76fdf4d4b1
    path: src/render/rebuild-budget.ts
    lines:
      - 6
      - 16
    sha256: 56b2b8d63bf60881f4e71b150b22f9bb31afd5e2dbc8597cc617e79e9fa2c3a0
    licence: MIT
    note: oldestFirst in rebuild-budget.ts
  - kind: code
    repo: yaoderek/littlecity.io
    commit: dc6db1187aa241887afb423b1ba26b76fdf4d4b1
    path: src/render/rebuild-budget.ts
    lines:
      - 22
      - 48
    sha256: e9c5f5044a4aee1af32645cd6b429d2d5c9d7bf1ec9c8db79d9b17f50a91aadd
    licence: MIT
    note: buildWithin in rebuild-budget.ts
  - kind: code
    repo: emollick/ai-portals
    commit: 210133f4e718acb7b461f2a40c90661a40a2397f
    path: src/core/engine.js
    lines:
      - 307
      - 324
    sha256: ef5b1fe30aef150db4db3cce89f26ee390b6aa7420f87492c5dde665bd20c904
    licence: NOASSERTION
    note: _budget in engine.js
  - kind: code
    repo: emollick/ai-portals
    commit: 210133f4e718acb7b461f2a40c90661a40a2397f
    path: src/core/engine.js
    lines:
      - 325
      - 356
    sha256: 8be3e8efcf9f8230384512a4bdb5572fe6e72b2f3536ab572b2ab51001347937
    licence: NOASSERTION
    note: _prepare in engine.js
implementations:
  - id: yaoderek-littlecity-io
    variant: littlecity.io rebuild budget
    repo: yaoderek/littlecity.io
    commit: dc6db1187aa241887afb423b1ba26b76fdf4d4b1
    tech: TypeScript
    licence: MIT
    summary: littlecity.io keeps a queue of city pieces whose meshes need rebuilding, keeps waiting pieces in front of newly changed ones, drops pieces that no longer need it, and rebuilds in order until 6 ms have gone, always doing at least one.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: yaoderek/littlecity.io
        commit: dc6db1187aa241887afb423b1ba26b76fdf4d4b1
        path: src/render/rebuild-budget.ts
        lines:
          - 6
          - 16
        sha256: 56b2b8d63bf60881f4e71b150b22f9bb31afd5e2dbc8597cc617e79e9fa2c3a0
        licence: MIT
        note: oldestFirst in rebuild-budget.ts
      - kind: code
        repo: yaoderek/littlecity.io
        commit: dc6db1187aa241887afb423b1ba26b76fdf4d4b1
        path: src/render/rebuild-budget.ts
        lines:
          - 22
          - 48
        sha256: e9c5f5044a4aee1af32645cd6b429d2d5c9d7bf1ec9c8db79d9b17f50a91aadd
        licence: MIT
        note: buildWithin in rebuild-budget.ts
  - id: emollick-ai-portals
    variant: AI Portals world warm-up
    repo: emollick/ai-portals
    commit: 210133f4e718acb7b461f2a40c90661a40a2397f
    tech: JavaScript
    licence: NOASSERTION
    summary: "AI Portals prepares the next world behind a portal before it is seen: shader programs, then textures, then geometry and first draws into a tiny hidden buffer, a few objects per frame, with a per-frame allowance that grows as the camera nears the reveal and is unlimited when nothing is on screen."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: emollick/ai-portals
        commit: 210133f4e718acb7b461f2a40c90661a40a2397f
        path: src/core/engine.js
        lines:
          - 307
          - 324
        sha256: ef5b1fe30aef150db4db3cce89f26ee390b6aa7420f87492c5dde665bd20c904
        licence: NOASSERTION
        note: _budget in engine.js
      - kind: code
        repo: emollick/ai-portals
        commit: 210133f4e718acb7b461f2a40c90661a40a2397f
        path: src/core/engine.js
        lines:
          - 325
          - 356
        sha256: 8be3e8efcf9f8230384512a4bdb5572fe6e72b2f3536ab572b2ab51001347937
        licence: NOASSERTION
        note: _prepare in engine.js
related:
  - engine.spsc-ring-buffer
  - tooling.job-system
  - rendering.frame-graph
  - tooling.frame-profiler
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A list of jobs that can each run on their own (rebuild one mesh, compile one shader program, upload one texture, draw one object once), a clock, and a budget in milliseconds per frame that may depend on what the player can currently see.

## Reference mechanism

The core loop is tiny: note the time, run the next job, and stop when the elapsed time reaches the budget, returning the jobs not yet done. The first job always runs, so even a job longer than the whole budget makes progress instead of blocking the queue for ever. The checks happen after each job because job lengths are not known in advance. littlecity.io adds rules for ordering: when a new set of changed pieces arrives, pieces already waiting keep their place, new ones join at the back, and anything no longer in the changed set leaves the queue, so a piece edited repeatedly is not rebuilt over and over and nothing starves. Before rebuilding it can also compare keys and anchor data with the previous build and skip pieces that would come out the same. AI Portals applies the same budget to the GPU's first-use costs. A freshly built world would normally compile its shader programs, upload its textures and set up its buffers in the first frame that shows it, which freezes the screen. Instead, while the player is still travelling towards the portal, the engine walks the world's objects in pieces: first compiling programs for the same kind of render target the world will really use, then textures, then drawing each object once into a 16 pixel buffer nobody sees. The budget changes with context: unlimited when nothing is on screen anyway, about 4 ms while the reveal is far off, 10 ms when it is close, and everything at once if the reveal is under a second and a half away.

## Data contract

buildWithin(ids, build, budgetMs, clock) -> ids left, in order. oldestFirst(waiting, changed) -> queue. Budget function: () -> ms for this frame (1e9 meaning no limit). Defaults seen: 6 ms for rebuilds; 4 ms, 10 ms or unlimited for warm-up.

## Implementation sequence

1. Split the heavy task into independent jobs small enough to fit in a frame most of the time.
2. Keep a queue: preserve waiting jobs' order, append new ones, drop ones that no longer apply.
3. Each frame run jobs until the budget is spent, always at least one.
4. Pick the budget from context: more when the result is about to be needed or nothing is on screen.
5. For GPU warm-up, compile programs against the real target format, then upload textures, then draw each object once off screen.
6. Watch for frames that still exceed budget and split those jobs further.

## Pitfalls and failure modes

Checking the clock only before a job lets one long job blow the budget unnoticed; split large jobs. Requeueing changed items at the front starves old ones. Warming shaders against the wrong render target compiles programs that are never used, and the real ones still compile on first view. Objects that render the scene themselves, such as mirrors, should warm up last.

## Performance notes

The overhead is one clock read per job. The budget trades latency (how long until all work is done) for smoothness. No numbers were measured for this card.

## Test vectors

Jobs costing 2, 3, 2, 4 ms with a 6 ms budget: frame 1 runs the first three (7 ms, the check after the third stops it), frame 2 runs the last. A single 15 ms job still runs alone in one frame. Waiting [a, b] with changed [b, c] gives the queue [b, c].

## Alternatives

Worker threads move the work off the main thread entirely where the API allows it. Precompiled shader caches remove the warm-up need on platforms that support them. Loading screens hide the cost instead of spreading it.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: yaoderek/littlecity.io (MIT), emollick/ai-portals (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.

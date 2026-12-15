---
id: tooling.adaptive-resolution-governor
title: Resolution governor that only keeps cuts that help
summary: Watch the frame rate for a while; if it is low, try rendering at a smaller size and measure again, keep the smaller size only when it clearly raised the frame rate, and otherwise put the original size back and stop trying.
domain: tooling
tags:
  - adaptive-quality
  - resolution-scaling
  - frame-rate
  - testing
  - webgl
  - discovered-via-blueprintbin
status: draft
diagram:
  file: adaptive-resolution-governor.svg
  alt: 'Outline of Resolution governor that only keeps cuts that help. Left: the 6 steps of the implementation sequence in order, from "Measure the frame rate over a fixed window once play has started, not during loading" to "Log every window and expose the state so an automated browser test can check each case". Right: the implementation it describes: Firefly Jar governor and its browser test (StarKnightt/firefly-jar). Bottom: the main cost note.'
references:
  - kind: code
    repo: StarKnightt/firefly-jar
    commit: 5ec7b01b1252e22d6fab8cc46703317faf1c6542
    path: tools/govtest.mjs
    lines:
      - 10
      - 26
    sha256: 78a72394a178c205539dffe480b7a1a9f0dc4bca3f0a7304a5ee4f5e8097dd0b
    licence: NOASSERTION
    note: throttle in govtest.mjs
  - kind: code
    repo: StarKnightt/firefly-jar
    commit: 5ec7b01b1252e22d6fab8cc46703317faf1c6542
    path: tools/govtest.mjs
    lines:
      - 29
      - 37
    sha256: f1617dccf2ed140d14a231028aefc02efb7ebe3781b6b940e18efce1f92e49c9
    licence: NOASSERTION
    note: gov in govtest.mjs
implementations:
  - id: starknightt-firefly-jar
    variant: Firefly Jar governor and its browser test
    repo: StarKnightt/firefly-jar
    commit: 5ec7b01b1252e22d6fab8cc46703317faf1c6542
    tech: JavaScript (three.js)
    licence: NOASSERTION
    summary: "Firefly Jar exposes its governor's state, render scale and per-window frame-rate log on a debug object, and a Playwright script checks three cases: a healthy machine is left alone, a GPU-bound target gets a lower resolution that sticks, and a CPU-bound phone is tried, shows no gain, and gets its resolution back."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: StarKnightt/firefly-jar
        commit: 5ec7b01b1252e22d6fab8cc46703317faf1c6542
        path: tools/govtest.mjs
        lines:
          - 10
          - 26
        sha256: 78a72394a178c205539dffe480b7a1a9f0dc4bca3f0a7304a5ee4f5e8097dd0b
        licence: NOASSERTION
        note: throttle in govtest.mjs
      - kind: code
        repo: StarKnightt/firefly-jar
        commit: 5ec7b01b1252e22d6fab8cc46703317faf1c6542
        path: tools/govtest.mjs
        lines:
          - 29
          - 37
        sha256: f1617dccf2ed140d14a231028aefc02efb7ebe3781b6b940e18efce1f92e49c9
        licence: NOASSERTION
        note: gov in govtest.mjs
related:
  - tooling.frame-profiler
  - rendering.edge-adaptive-upscaling
  - rendering.upscaling-reactive-mask
  - tooling.scripted-flythrough-benchmark
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "UI resolution, which stays native while the 3D scene scales."
  - "Quality settings other than render scale. The governor changes one thing at a time."
---

## Inputs and assumptions

The canvas or render target size, a target frame rate, a list of scale steps below 1, the length of a measuring window in seconds, and the minimum improvement that counts as a real gain (Firefly Jar's test expects more than 20 percent).

## Reference mechanism

The governor is a small state machine. While watching, it averages the frame rate over a window. If the average meets the target it does nothing. If it falls short it lowers the render scale one step, resizes the drawing buffer, waits a moment for the change to settle and measures another window. The comparison matters: lowering resolution only helps when the GPU is the bottleneck, because fewer pixels means less fragment work. When the main thread is the bottleneck (game logic, physics, draw call submission) the frame rate barely moves and the picture just gets blurrier. So each trial window is compared with the window before the cut. A clear gain means the cut is kept and the governor may try one more step; no gain means the cut is undone, the scale goes back to 1 and the governor finishes, so it never flips back and forth during play. Every window is logged with its scale and frame rate, which is what makes the behaviour testable: the Firefly Jar test reads the state, the scale, the log and the real canvas size from a debug hook after a few seconds of play, with the browser's CPU throttling used to fake a slow phone and a query string used to demand an impossible frame rate from a desktop GPU.

## Data contract

State: watch, trial or done. Scale: 1 or one of the steps. Log: list of { scale, fps } per window. Debug hook returns state, scale, log, canvas width and height and the game phase. Test cases: healthy (state watch, scale 1, canvas unchanged), GPU-bound (state done, scale below 1, smaller canvas, second window at least 1.2 times the first), CPU-bound (state done, scale 1, canvas unchanged).

## Implementation sequence

1. Measure the frame rate over a fixed window once play has started, not during loading.
2. If it is below target, lower the render scale one step and resize the drawing buffer.
3. Let one short period pass, then measure a new window at the new size.
4. Keep the cut only if the frame rate rose by a clear margin; otherwise restore scale 1.
5. Stop after a restore or after the last useful step, so quality does not oscillate.
6. Log every window and expose the state so an automated browser test can check each case.

## Pitfalls and failure modes

Measuring during loading or a scene change makes every machine look slow. Comparing against the target instead of against the previous window cuts resolution on CPU-bound devices for nothing. Restarting the search whenever the frame rate dips makes the image visibly pump. Forgetting the device pixel ratio when resizing leaves the real buffer size unchanged.

## Performance notes

The governor itself costs nothing measurable; its value is in the GPU time it saves. Each trial costs a few seconds of possibly worse frames. No numbers were measured for this card.

## Test vectors

Target 60 fps, measured 40 fps at scale 1, 55 fps at scale 0.8: gain 1.375, keep 0.8. Measured 40 fps at scale 1 and 41 fps at 0.8: gain 1.025, restore 1 and finish. Measured 62 fps: no action.

## Alternatives

Dynamic resolution driven by GPU timer queries reacts per frame and needs no trial, where timers are available. Fixed quality presets chosen by a startup benchmark are simpler. Temporal upscalers let the governor cut further with less visible loss.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: StarKnightt/firefly-jar (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.

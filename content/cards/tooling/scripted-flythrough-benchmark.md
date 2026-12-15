---
id: tooling.scripted-flythrough-benchmark
title: Scripted fly-through benchmark with frame-time percentiles
summary: Fly the camera along the same path every time, record each frame's wall time and GPU time after a short warm-up, and report average, 99th percentile, maximum and frames over budget, plus where on the path each slow frame happened.
domain: tooling
tags:
  - benchmark
  - frame-time
  - p99
  - soak-test
  - webgpu
  - discovered-via-blueprintbin
status: draft
diagram:
  file: scripted-flythrough-benchmark.svg
  alt: 'Outline of Scripted fly-through benchmark with frame-time percentiles. Left: the 6 steps of the implementation sequence in order, from "Define the path as a pure function of flight time so every run sees the same views" to "For soak testing loop the path, log stalls with positions and mark them for the profiler". Right: the implementation it describes: Atlantis fly-through and soak (Noniv/atlantis). Bottom: the main cost note.'
references:
  - kind: code
    repo: Noniv/atlantis
    commit: db852e84a0f47e7c211d5cd906d8e7288e245aad
    path: source/src/dev.js
    lines:
      - 4
      - 16
    sha256: 9271fe66301d0c9d51f0d8a5671ea448fe629b366c50620b1b11e572d808785b
    licence: MIT
    note: logFrame in dev.js
  - kind: code
    repo: Noniv/atlantis
    commit: db852e84a0f47e7c211d5cd906d8e7288e245aad
    path: source/src/dev.js
    lines:
      - 17
      - 28
    sha256: c126c42fc3052eb2007659c0c750f8a55278f8f87571ea50a2a8b09de9e85991
    licence: MIT
    note: flyAt in dev.js
implementations:
  - id: noniv-atlantis
    variant: Atlantis fly-through and soak
    repo: Noniv/atlantis
    commit: db852e84a0f47e7c211d5cd906d8e7288e245aad
    tech: WebGPU
    licence: MIT
    summary: Atlantis wraps its render function so a flag drives the camera along a timed flight path, logs frame and GPU timestamps into fixed float arrays after half a second, reports avg, p99 and max with the count of frames over 16.7 ms and long main-thread tasks, and has a soak mode that loops the flight and lists each stall with its time and camera position.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Noniv/atlantis
        commit: db852e84a0f47e7c211d5cd906d8e7288e245aad
        path: source/src/dev.js
        lines:
          - 4
          - 16
        sha256: 9271fe66301d0c9d51f0d8a5671ea448fe629b366c50620b1b11e572d808785b
        licence: MIT
        note: logFrame in dev.js
      - kind: code
        repo: Noniv/atlantis
        commit: db852e84a0f47e7c211d5cd906d8e7288e245aad
        path: source/src/dev.js
        lines:
          - 17
          - 28
        sha256: c126c42fc3052eb2007659c0c750f8a55278f8f87571ea50a2a8b09de9e85991
        licence: MIT
        note: flyAt in dev.js
related:
  - tooling.frame-profiler
  - tooling.camera-capture-hooks
  - tooling.adaptive-resolution-governor
  - tooling.duplicate-frame-suppression
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Game settings during a run. The benchmark records what is set and does not change it."
  - "The camera path once recorded, so runs stay comparable."
---

## Inputs and assumptions

A camera path as a function of time, a flight length in seconds, a per-frame clock, GPU timestamp queries if available, and a frame budget (16.7 ms for 60 fps).

## Reference mechanism

Atlantis does not add a separate benchmark scene; it wraps the normal render function. When flying, each frame advances the flight clock by the frame's time step, places the camera on the path for that time and zeroes the player's velocity so input cannot drift it. After half a second of flight (shaders and caches settle in that time) the wall time between frames is written into a preallocated array, and whenever a new GPU timing result arrives it is written to a second array; preallocating avoids the benchmark itself making garbage. Any frame over budget is also noted with the flight time it happened at. When the flight ends the arrays are sorted and the report gives average, 99th percentile and maximum for both, the number of frames over 16.7 ms, and a count of browser long tasks over 50 ms from a PerformanceObserver, which separates the game's own stalls from frames the browser delivered late. A soak mode loops the flight for a set duration and logs every frame slower than a threshold with the camera position, and marks it in the performance timeline so it lines up with a profiler trace.

## Data contract

Arrays: Float32Array(65536) for frame ms and GPU ms. Report: resolution, frame count, seconds, mean fps, frame avg, p99, max, over-budget count with flight times, long-task count and max, GPU avg, p99, max or 'unavailable'. Soak: duration, threshold ms, list of stalls with path time and camera xyz.

## Implementation sequence

1. Define the path as a pure function of flight time so every run sees the same views.
2. Wrap rendering so the flight clock drives the camera and input is ignored.
3. Skip the first half second, then log frame and GPU times into preallocated arrays.
4. Record each over-budget frame with its flight time.
5. At the end sort and report average, p99, max and over-budget count.
6. For soak testing loop the path, log stalls with positions and mark them for the profiler.

## Pitfalls and failure modes

Averages hide stutter; always report a high percentile and the maximum. A path driven by wall time instead of the frame's step makes slow machines see different views. Allocating per frame in the logger creates the garbage-collection pauses it is trying to find. GPU timings arrive a few frames late; pair them by arrival, not by frame number.

## Performance notes

Logging is two array writes per frame; sorting 65,536 floats at the end takes milliseconds. No numbers were measured for this card.

## Test vectors

Frame times 10, 12, 30 ms: avg 17.33, max 30, one frame over 16.7. For 1,000 frames the p99 is the 990th smallest value (index 990 after sorting). A 20 s flight at 60 fps logs about 1,170 frames after the warm-up.

## Alternatives

Engine-side profilers with capture files give per-scope detail but are not one-number comparisons. Recording input and replaying it tests gameplay paths but is harder to keep stable across builds. Browser performance traces give everything but need a person to read them.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Noniv/atlantis (MIT), read at the pinned commits above. This card is the registry's own description of that code.

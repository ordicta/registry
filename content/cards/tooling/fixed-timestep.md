---
id: tooling.fixed-timestep
title: Fixed timestep game loop with an accumulator
summary: Run game logic and physics in equal-sized steps no matter how long each rendered frame takes, and blend the last two steps when drawing.
domain: tooling
tags:
  - game-loop
  - fixed-update
  - determinism
  - interpolation
  - physics-step
status: draft
diagram:
  file: fixed-timestep.svg
  alt: A timeline of rendered frames of uneven length above a row of equal fixed simulation steps. Each frame adds its length to an accumulator; while the accumulator holds a whole step, one step runs and the step length is subtracted. The left-over fraction, alpha, blends the previous and current states for drawing.
demo:
  id: timestep
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_time/src/fixed.rs
    lines:
      - 216
      - 258
    sha256: 0d368cc5cf17d29b348d0d1ee20e381a4eba8ce4d8efbd971be06c0dd9be30f0
    licence: MIT OR Apache-2.0
    note: Adds the frame's virtual delta to an overstep accumulator, then runs the fixed schedule once for every whole timestep it holds.
  - kind: doc
    title: Fix Your Timestep! (Glenn Fiedler, Gaffer On Games)
    url: https://gafferongames.com/post/fix_your_timestep/
  - kind: doc
    title: Bevy API docs, Time<Fixed>
    url: https://docs.rs/bevy/latest/bevy/time/struct.Fixed.html
implementations:
  - id: xikhar-papertrails
    variant: Paper Trails clamped frame loop
    repo: xikhar/papertrails
    commit: 5a284f71164ea3bd54ee788553e21f7f21a1b7b7
    tech: JavaScript
    licence: MIT
    summary: "Paper Trails uses the simplest relative of a fixed step: a requestAnimationFrame loop that measures the real gap since the last frame, caps it at 1/20 s so a background tab or a hitch cannot launch objects across the map, and passes that one capped step to update and render, with start and stop guards and running time and frame counters."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: xikhar/papertrails
        commit: 5a284f71164ea3bd54ee788553e21f7f21a1b7b7
        path: src/core/loop.js
        lines:
          - 3
          - 19
        sha256: 8d7928d174e9e80284724b62945ac9af467ebb0f561f1aca228b6cedfbe99ce8
        licence: MIT
        note: createLoop in loop.js
      - kind: code
        repo: xikhar/papertrails
        commit: 5a284f71164ea3bd54ee788553e21f7f21a1b7b7
        path: src/core/loop.js
        lines:
          - 20
          - 32
        sha256: 064a5dfa75bf6aaedfac36a6d51cbf97b3c45999099acdec91d4554ee41fa168
        licence: MIT
        note: stop in loop.js
related:
  - networking.rollback
  - physics.contact-solver
  - tooling.job-system
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Rendering, which keeps running once per display frame and interpolates."
  - "Input sampling, which stays per frame and is fed into each fixed step."
---

## Inputs and assumptions

A frame loop that measures how much real time passed since the last frame (the "frame delta"). Game logic, usually physics, that behaves best when it always advances by the same small amount of time (the "timestep", for example 1/64 of a second). Rendering that can run at whatever rate the screen and GPU allow.

## Reference mechanism

Keep a running total of time owed to the simulation, called the accumulator (Bevy calls it "overstep"). Each frame, add the frame delta to it. Then, while the accumulator holds at least one whole timestep, subtract one timestep and run one simulation step. Whatever is left over (less than one step) carries into the next frame. So a slow frame runs two or more steps, a fast frame may run none, and over time the simulation keeps pace with the clock while every single step has the same size.

In Bevy, `run_fixed_main_schedule` adds the virtual-time delta to the overstep, then loops on `expend`, which subtracts one timestep and advances the fixed clock if enough time is stored, running the `FixedMain` schedule each time. During those runs the generic clock reports the fixed delta; afterwards it is switched back to the per-frame virtual clock.

The left-over fraction (overstep divided by timestep, a number from 0 to 1, often called alpha) says how far the real time has moved past the last completed step. Gaffer On Games draws a blend of the previous and current simulation states using alpha, so motion looks smooth even when the step rate and the screen rate do not line up. Bevy exposes the fraction as `overstep_fraction`.

To stop a very long frame (a hitch, or the app being paused in a debugger) from demanding hundreds of catch-up steps, the frame delta is capped before it is added: Gaffer's example clamps it to 0.25 s, and Bevy's virtual clock has a default maximum delta of 250 ms.

## Data contract

State: `timestep` (fixed duration, never zero), `accumulator` (duration, 0 or more), previous and current simulation state. Per frame in: frame delta. Per frame out: 0..n simulation steps, each of exactly `timestep`, and alpha = accumulator / timestep for drawing.

## Implementation sequence

1. Read the frame delta from a monotonic clock and clamp it to a maximum (for example 0.25 s).
2. Add it to the accumulator.
3. While accumulator >= timestep: copy current state to previous, step the simulation by timestep, subtract timestep.
4. Compute alpha = accumulator / timestep.
5. Draw a blend of previous and current state by alpha (positions lerped, rotations slerped).
6. Keep input handling that must line up with simulation steps (for rollback or replays) inside the fixed step.

## Pitfalls and failure modes

"Spiral of death": if one step costs more real time than the timestep it simulates, each frame owes more steps than the last and the game falls further behind. The delta clamp limits the damage; the real fix is a cheaper step or a longer timestep.

Bevy's docs note that 60 Hz can interact badly with a 60 Hz display, alternating between two steps and zero steps per frame, which is one reason its default is 64 Hz.

Drawing the raw current state without blending makes motion stutter when the step rate and refresh rate differ. Blending means the picture is up to one step behind the newest state.

Code that runs outside the fixed loop and reads physics positions sees values that only change on step boundaries.

## Performance notes

The loop itself costs almost nothing; cost is the number of steps per frame times the cost of one step. No measured numbers were taken for this card.

## Test vectors

From Bevy's own test at the cited commit: timestep 2 s, accumulate 1 s: no step runs, overstep stays 1 s, fraction 0.5. With timestep 10 ms and a 35 ms frame: three steps run, 5 ms is carried over, alpha = 0.5.

## Alternatives

Variable timestep (step by the raw frame delta): simplest, but physics behaves differently at different frame rates. Semi-fixed timestep (step by min(delta, max_step) until the frame is consumed): stable at low frame rates without interpolation, but steps are not all equal. Lock-step with the display: only works when the refresh rate is known and fixed.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Paper Trails clamped frame loop (xikhar/papertrails). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

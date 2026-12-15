---
id: physics.fixed-step-flight-physics
title: "Fixed-step flight physics at 180 Hz with capped substeps"
summary: "Advance an aircraft in fixed 1/180 s steps from an accumulator, run more steps rather than longer ones when time is sped up, cap steps per frame, and refresh the autopilot at 60 Hz of simulated time."
domain: physics
tags:
  - flight
  - fixed-timestep
  - accumulator
  - substeps
  - autopilot
  - time-scale
  - discovered-via-blueprintbin
status: draft
diagram:
  file: fixed-step-flight-physics.svg
  alt: "Outline of Fixed-step flight physics at 180 Hz with capped substeps. Left: the 6 steps of the implementation sequence in order, from \"Choose a fixed step short enough for the flight model, here 1/180 s\" to \"Skip the physics while a replay is posing the aircraft\". Right: the implementation it describes: FableFlight 180 Hz flight loop with time scaling (FableFlightTeam/FableFlight). Bottom: the main cost note."
references:
  - kind: code
    repo: FableFlightTeam/FableFlight
    commit: 9f4b559d958e424503527ac725749a83d8c00e62
    path: "src/game/frame.rs"
    lines: [362, 392]
    sha256: 381947f3700d915e2fed15c787bc3c01741816b0158571668db124faa66402bc
    licence: MIT
    note: "Fixed step of 1/180 s, accumulator clamped to the substep cap, and the loop that runs whole steps."
  - kind: code
    repo: FableFlightTeam/FableFlight
    commit: 9f4b559d958e424503527ac725749a83d8c00e62
    path: "src/game/frame.rs"
    lines: [335, 348]
    sha256: 78a4829d9975da54fda02e93ccd18b6b226ae51a222dc835e7d70d660bf06f56
    licence: MIT
    note: "Replay playback poses the aircraft instead of stepping physics."
implementations:
  - id: fableflightteam-fableflight-fixed-step
    variant: "FableFlight 180 Hz flight loop with time scaling"
    repo: FableFlightTeam/FableFlight
    commit: 9f4b559d958e424503527ac725749a83d8c00e62
    tech: "Rust"
    licence: MIT
    summary: "A browser flight simulator that advances its aircraft, weapons, gauges and flight log in whole steps of 1/180 s. The accumulator is clamped to 45 steps times the time rate. At faster-than-real time the autopilot refreshes once per 1/60 s of simulated time. Replays pose the aircraft instead."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: FableFlightTeam/FableFlight
        commit: 9f4b559d958e424503527ac725749a83d8c00e62
        path: "src/game/frame.rs"
        lines: [362, 392]
        sha256: 381947f3700d915e2fed15c787bc3c01741816b0158571668db124faa66402bc
        licence: MIT
        note: "The step size, the substep cap scaled by the time rate, and the autopilot cadence."
related:
  - tooling.fixed-timestep
  - physics.banked-turn-flight-control
  - physics.semi-implicit-euler
discovered_via:
  name: Blueprintbin
  url: https://blueprintbin.com
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-15
---

## Inputs and assumptions

An aircraft state (position, velocity, orientation, control surfaces, engine and systems) and the pilot's or autopilot's control inputs. Each rendered frame supplies the real time since the last frame and a time rate (1 for real time, higher for fast-forward). The flight model is assumed to be stable only for short steps, which is why the step is fixed and small. Controls are read once per frame.

## Reference mechanism

A flight model integrates forces and moments that change quickly with speed and angle of attack, so the length of the step changes the result. The loop therefore always advances the aircraft by the same small step, 1/180 s, and never by the frame time. Frame time multiplied by the time rate is added to an accumulator. While the accumulator holds at least one step, one step is subtracted and the aircraft, its weapons, gauges and flight log advance by that step.

Speeding up time does not stretch the step. Instead the frame contributes more simulated time, so more 1/180 s steps run in the same frame. To stop a long frame or a very high rate from doing unbounded work, the accumulator is clamped to the step length times a cap of 45 steps multiplied by the rate, and the loop also stops once that many steps have run. Simulated time beyond the cap is dropped, so the flight slows down rather than jumping.

The autopilot is a controller tuned for a slower cadence. When time runs faster than real time, or a training approach is being flown, it recomputes its controls once every 1/60 s of simulated time, and the steps in between reuse the last controls. That keeps its behaviour the same at 16x as at 1x. At normal speed with a human pilot, the frame's controls go straight to each step.

Playback of a recorded flight is separate: while a replay is playing, the physics loop is skipped and the replay places the aircraft from its recorded samples.

## Data contract

State: aircraft state, accumulator in seconds, time rate, autopilot countdown. Input per frame: real frame time, time rate, controls. Constants: step 1/180 s, cap 45 steps times the rate, autopilot period 1/60 s. Output: the aircraft state after the whole steps that fitted, with a leftover accumulator smaller than one step.

## Implementation sequence

1. Choose a fixed step short enough for the flight model, here 1/180 s.
2. Each frame, add frame time times the time rate to the accumulator.
3. Clamp the accumulator to the step times 45 times the rate.
4. While a whole step is stored and the cap is not reached, subtract one step and advance the aircraft and its attached systems.
5. When time is sped up or a trainer flies, refresh the autopilot controls every 1/60 s of simulated time and hold them between.
6. Skip the physics while a replay is posing the aircraft.

## Pitfalls and failure modes

Using the frame time as the step makes handling change with frame rate. Stretching the step for fast-forward changes the physics instead of the pace. Leaving the accumulator unclamped lets one stalled frame run hundreds of steps and stall the next frame too, which can cascade. Running the autopilot every physics step at high rates can make it react differently from real time. Letting the replay and the physics both write the aircraft fights the recorded poses.

## Performance notes

At real time and 60 frames per second, a frame runs about three steps. The cost per frame grows with the time rate and is bounded by the cap of 45 steps times the rate. No timings were taken for this card.

## Test vectors

Worked from the cited constants on 15 Dec 2026. At rate 1, a frame of 1/60 s adds 0.01667 s, which is three steps of 1/180 s exactly. At rate 16, the same frame adds 0.2667 s, 48 steps, and the cap is 45 x 16 = 720 steps, so all 48 run. A stalled frame of 2 s at rate 1 would need 360 steps, but the accumulator is clamped to 45 steps, 0.25 s, and the rest is dropped. At 16x the autopilot refreshes every three steps.

## Alternatives

A general fixed timestep loop with interpolation between the last two states for rendering. Adaptive substeps that shorten the step when forces are large. Integrating the flight model with a higher-order method at a lower rate.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: FableFlightTeam/FableFlight (MIT), read at the pinned commit above. This card is the registry's own description of that code.

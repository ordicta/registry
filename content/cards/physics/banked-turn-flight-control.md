---
id: physics.banked-turn-flight-control
title: "Fly a banked turn: rate-limited roll, held bank and a physical turn rate"
summary: "Drive an aircraft's heading from its bank angle: limit the roll rate and acceleration, ramp authority while a key is held, hold the bank on release, and turn at g times tan of bank over speed, in fixed substeps for any frame rate."
domain: physics
tags:
  - flight
  - vehicle
  - controls
  - roll
  - bank
  - turn-rate
  - frame-rate-independence
status: draft
diagram:
  file: banked-turn-flight-control.svg
  alt: "Six stages from top to bottom: a roll command becomes a target bank, either the limit or the captured hold bank; the bank error times a gain gives a roll rate limited by a ramped maximum; a lag and an acceleration limit give the actual roll rate; the rate is integrated into bank at 120 hertz; the turn rate is gravity times tangent of bank over speed; the track is advanced. Side notes give each rule. Right, the steps."
references:
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/simulation/lateral-control.ts
    lines:
      - 20
      - 44
    sha256: 088841a09c251f6918574ee8b0f47c38cf9c6bf47fe6901e7a69a775cd55ef68
    licence: MIT
    note: "State: bank, roll rate, aileron and rudder demands, a held-bank target, and a track heading kept separate from the nose heading."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/simulation/lateral-control.ts
    lines:
      - 52
      - 70
    sha256: 2e80878cd649deb84b49797bd5ba6067fdc80904c1e412d36467f942f5a154cb
    licence: MIT
    note: "Control-axis handling: roll and acceleration limits, a hold bank captured at the point where the roll would stop, level and auto-level modes."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/simulation/lateral-control.ts
    lines:
      - 72
      - 100
    sha256: 5967aac614ed54d08fd7488afcdce95d7b3f2264e243eb0c6abff6f76cb21434
    licence: MIT
    note: "The substep loop (at most 1/120 s per step): ramped authority while a key is held, immediate authority to arrest an opposite roll, a gain on the bank error, a lagged roll rate, and an acceleration limit."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/simulation/lateral-control.ts
    lines:
      - 101
      - 109
    sha256: e554b4370556459a733f36535221f975e09eb7b4ba352baa662957c4a7fa3f21
    licence: MIT
    note: Surface demand with roll damping, the coordinated turn rate g times tan of the mean bank over speed (floored at 45 m/s), and the mean track returned for the frame.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/config/flight-profiles.ts
    lines:
      - 69
      - 78
    sha256: c88f141df36bea92c7c88ffe3b02fd49c605c435529b35d09f0d9025cdf617d3
    licence: MIT
    note: "The light-aircraft values: bank limit 30 degrees, roll rate 22 degrees a second, roll acceleration 88, ramp 0.52 s, gain 3.2, lag 0.068 s."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/engine/core/math.ts
    lines:
      - 5
      - 7
    sha256: 3e4786df90f85b50bbb5f50d2d3d38d5c743d265863593299f42af433dffc0a3
    licence: MIT
    note: "damp(): frame-rate independent exponential approach."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: tests/lateral-control.test.ts
    lines:
      - 40
      - 58
    sha256: 97d26ace37a888d295d3ac39ed3be763f556d1b0b5edf985d1cf97fb877bbdd1
    licence: MIT
    note: Test of a tap, a hold, a limit of 30 degrees and a reversal that respects the rate and acceleration limits.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: tests/lateral-control.test.ts
    lines:
      - 60
      - 70
    sha256: 4bfd76810b288d59296051c9c04d36e1c53b1b537e496925ddf1dcdfe22b352c
    licence: MIT
    note: Test that the turn rate equals g tan(bank) over speed and halves when the speed doubles.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: tests/lateral-control.test.ts
    lines:
      - 83
      - 102
    sha256: 477ca52ca7ec2c934160047edb25994adf064def9a64ddfb228dabc5165464c5
    licence: MIT
    note: Test that the same timed inputs give the same bank and track at 15, 30, 45, 60, 90 and 240 frames per second.
related:
  - animation.critically-damped-spring
  - tooling.fixed-timestep
  - physics.vehicle-suspension
  - gameplay.input-rebinding
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: tailfin-research-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

A roll axis from -1 to 1 (keys or a stick), a level command, the true speed, a time step that may vary, and a tuning set per aircraft: bank limit, roll rate, roll acceleration, a ramp time for authority, a gain, a lag time and a pedal range. Tailfin's light aircraft use 30 degrees, 22 degrees a second, 88 degrees a second squared, a 0.52 s ramp, a gain of 3.2 and a 0.068 s lag; a heavy aircraft is slower and softer (25 degrees, 10.5 degrees a second, 32 degrees a second squared).

## Reference mechanism

Bank angle is the state that matters, and heading follows from it. While the player holds a roll key the target bank is the limit in that direction; the controller turns the bank error into a desired roll rate with a gain, caps it at a maximum rate, then approaches that rate through a short lag and limits how fast the rate itself can change. That is a rate limit and an acceleration limit around a smooth first-order response, which is what makes the airframe feel heavy rather than snapping to angles. The maximum rate is not constant: right after a key goes down it is only 38 percent of full, rising with a smoothstep over the ramp time, so a tap rolls a degree or two and a hold rolls fully; a command opposite to the current bank restores full authority at once, so a reversal is never sluggish. On release, the bank is held: the controller captures where the roll would have stopped (bank plus rate times its absolute value over twice the acceleration) and uses that as the new target, so the aircraft stays banked and keeps turning until levelled, which is how a real light aircraft behaves, and a level command or auto-level takes the target to zero. Heading comes from physics, not from the key: the turn rate is g times the tangent of the bank divided by the speed (floored at 45 m/s so the number stays sane at low speed), and the track is advanced with the bank averaged over each substep. The whole update runs in substeps of at most 1/120 s, so a 15 Hz and a 240 Hz client give the same result. The controller also produces aileron and rudder demands for the visual model: they are mostly the change in rate with a share of the rate for damping, so steady bank needs almost no aileron.

## Data contract

step(dt, speed, rollAxis, level, tuning) -> meanTrackYaw. State: bank, rollRate, trackYaw, heldSeconds, holdBank | null. Invariants: |rollRate| <= rate, |d rollRate / dt| <= acceleration, |bank| <= limit (gusts excepted). With dt = 0 nothing changes. For a steady bank b at speed v the heading rate is g * tan(b) / max(45, v), and the turn radius is v^2 / (g * tan(b)).

## Implementation sequence

1. Keep bank as the state and derive heading from it; never set heading from the key directly.
2. Pick a bank limit, a roll rate and a roll acceleration per aircraft.
3. Convert the target to a rate with a gain, clamp it, then approach it with a lag and an acceleration clamp.
4. Ramp authority up over a fraction of a second after a key press, and give opposite commands full authority immediately.
5. On release capture the stopping bank and hold it; offer a level command.
6. Update in substeps of at most 1/120 s with trapezoidal integration of the roll rate.
7. Compute the turn rate from true speed with a floor, and advance the heading with the bank averaged over the step.
8. Test the same inputs at several frame rates and check the limits.

## Pitfalls and failure modes

Setting the roll rate straight from the key makes the aircraft snap and feel like a toy. A constant authority makes a tap throw the aircraft to 30 degrees. Without the stopping-distance term the hold target is wherever the bank is when the key is released, so a fast roll overshoots and wobbles back. Taking the heading change from the bank at the start of the step (rather than the mean) shows up as a frame-rate dependence. Dividing by speed without a floor sends the turn rate to infinity at rest. This controller is a flight-feel model: it does not model stall, adverse yaw, sideslip or load factor. Tailfin adds a bank load factor in its propulsion code; this card does not cover it. The bank limit and the tuning values are for one family of aircraft, and heavy aircraft need the softer values.

## Performance notes

A handful of floating-point operations per substep; at 60 fps that is two substeps a frame. No timing was measured for this card. In this card's reduced port (manual axis and hold only, for the light-aircraft tuning, with speed fixed) the same command script at 15, 60 and 240 fps stays within 0.02 degrees at shared times.

## Test vectors

Steady 30 degree bank, v = 200 m/s: 9.81 * tan(30 deg) / 200 = 0.0283 rad/s = 1.62 deg/s, radius 7062 m. At v = 100 m/s: 3.25 deg/s, radius 1766 m. From the cited test: at 20 degrees the heading change in one second is g tan(20 deg) / v, and turn(100) equals twice turn(200). Roll limits observed in the cited test: reversal never exceeds 22.01 deg/s or 88.01 deg/s squared, never overshoots 30 degrees, and ends at -30 degrees. In this card's port, 60 s at a held 30 degree bank turns about 96 degrees at 200 m/s and about 192 degrees at 100 m/s.

## Alternatives

A direct-heading model (the key sets a turn rate) is simplest and suits arcade games. A full rigid-body flight model with lift, drag and control surfaces gives richer behaviour at a much higher tuning cost. A critically damped spring on the bank angle is a simpler stand-in for the rate and acceleration limits, but gives no direct control over the peak roll rate. For vehicles on the ground, the same structure applies to steering angle and yaw rate.

## Credits

Technique found in tailfin (https://github.com/felixpy/tailfin), a WebGPU flight simulator by Felix Yang, MIT licence, read at the pinned commit above. This card is the registry's own description of that code and cites it by file and line range; no code or prose is copied. Tailfin's licence covers its code only. The map, elevation, night-lights and sound data it loads keep their own terms (see its docs/third-party.md), and nothing here grants rights to them.

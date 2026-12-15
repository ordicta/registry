---
id: gameplay.one-euro-filter
title: One Euro filter for jittery input
summary: Smooth a noisy input signal with a low-pass filter whose cutoff rises with the signal's speed, so a still hand or cursor stops shaking while fast moves stay responsive with little lag.
domain: gameplay
tags:
  - input-smoothing
  - low-pass-filter
  - jitter
  - motion-tracking
  - latency
status: draft
diagram:
  file: one-euro-filter.svg
  alt: "Left, a graph of a noisy input over time: flat and shaking at first, then a fast rise, then flat again. A fixed heavy smoother removes the shake but trails far behind the rise; the One Euro output stays flat when the input is still and follows the rise closely. Below it, the cutoff frequency used at each moment: low when still, jumping up during the fast move. Right, the steps the filter runs for every new sample."
demo:
  id: oneeuro
  animated: true
references:
  - kind: code
    repo: casiez/OneEuroFilter
    commit: 3e2b68b692be3465444057698819ac258ddcdc71
    path: typescript/src/OneEuroFilter.ts
    lines:
      - 204
      - 221
    sha256: 456dbdf844d309dea0f26741c8a52162aa626b2f983aa9685807adcbb31cc3b1
    licence: BSD-3-Clause
    note: The filter step - update the rate from timestamps, estimate speed as (value - last filtered value) x rate, smooth that speed with a fixed derivative cutoff, set cutoff = mincutoff + beta x |smoothed speed|, then smooth the value with that cutoff.
  - kind: code
    repo: casiez/OneEuroFilter
    commit: 3e2b68b692be3465444057698819ac258ddcdc71
    path: typescript/src/OneEuroFilter.ts
    lines:
      - 96
      - 100
    sha256: 43535759411384e31e2780c2170f6ce83013fdf9f8055dabe0334f6a4854a90a
    licence: BSD-3-Clause
    note: Turning a cutoff frequency into a smoothing factor - with sample period te and time constant tau = 1 / (2 pi cutoff), alpha = 1 / (1 + tau / te).
  - kind: code
    repo: casiez/OneEuroFilter
    commit: 3e2b68b692be3465444057698819ac258ddcdc71
    path: typescript/src/OneEuroFilter.ts
    lines:
      - 50
      - 60
    sha256: dfb322b1668ff40dc6a08e168c9f235b51adca294996515b0bffdc566bb1da30
    licence: BSD-3-Clause
    note: The inner exponential smoother - the first sample passes through unchanged, after that output = alpha x input + (1 - alpha) x previous output, and both the raw and smoothed values are kept.
  - kind: doc
    title: Gery Casiez, Nicolas Roussel and Daniel Vogel, 1 Euro Filter (project page with tuning procedure and implementations)
    url: https://gery.casiez.net/1euro/
  - kind: doc
    title: Gery Casiez, Nicolas Roussel and Daniel Vogel, 1 Euro Filter - A Simple Speed-based Low-pass Filter for Noisy Input in Interactive Systems (CHI 2012)
    url: https://gery.casiez.net/publications/CHI2012-casiez.pdf
related:
  - animation.critically-damped-spring
  - gameplay.stick-dead-zones
  - camera.orbit-controls-damping
  - networking.snapshot-interpolation
  - gameplay.input-rebinding
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Hand tracking, head tracking in VR, gyro aiming, touch positions and camera-based pose estimates all arrive with jitter: small random wobble on top of the real movement. A plain smoother (an exponential moving average) has one knob. Turn it down and the wobble stays; turn it up and every movement lags behind the player. The One Euro filter (named after its low cost) gets out of that trade by changing the amount of smoothing on every sample: heavy smoothing when the signal is barely moving, where jitter is what people notice, and light smoothing when it moves fast, where lag is what people notice. Inputs: the raw value each sample (one filter per axis), a timestamp or a fixed sample rate, and three settings: the minimum cutoff (in Hz), beta (how quickly the cutoff rises with speed) and the cutoff used to smooth the speed estimate (1 Hz by default). It assumes the noise is fast compared with the real motion.

## Reference mechanism

The reference TypeScript version from the filter's authors builds everything out of one first-order low-pass filter. That inner filter keeps its last output; each new output is alpha times the new input plus one minus alpha times the old output, and the very first sample passes straight through. Alpha comes from a cutoff frequency and the sample period: with the time constant tau equal to 1 over 2 pi times the cutoff, alpha is 1 over 1 plus tau divided by the period. A lower cutoff gives a smaller alpha and more smoothing.

The One Euro filter runs two of these. For each sample it first updates the sample rate from the timestamps if they are given. It then estimates how fast the signal is moving: the new value minus the previous filtered value, times the rate (zero on the first sample). That speed is itself noisy, so it goes through the second low-pass filter with the fixed derivative cutoff. The cutoff for the value is then the minimum cutoff plus beta times the absolute smoothed speed, and the value goes through the first low-pass filter with that cutoff. When the input sits still the speed is near zero and the cutoff falls to its minimum; during a fast move the cutoff rises and alpha approaches 1, so the output keeps up.

The authors' project page gives a two-step tuning procedure: set beta to 0 and adjust the minimum cutoff while holding still until the jitter is acceptable, then move quickly and raise beta until the lag is acceptable. Beta depends on the units of the signal, so start very small (0.001 or less for pixel-scale data) and change it by factors of ten.

## Data contract

Per filtered axis: two smoother states (last raw value, last output, an initialised flag), the last timestamp, the current rate. Settings: min cutoff in Hz (above 0), beta (0 or more, in units of 1 over the signal's units), derivative cutoff in Hz (1 by default). Input: value and optional timestamp in seconds. Output: the filtered value. A 2D or 3D position uses one filter per axis; orientations need a quaternion variant (spherical interpolation in place of the weighted sum).

## Implementation sequence

1. Write the low-pass step: first sample passes through; afterwards out = alpha x in + (1 - alpha) x previous out.
2. Write alpha(cutoff, rate) = 1 / (1 + (1 / (2 pi cutoff)) x rate).
3. For each new sample, if a timestamp is present and later than the last one, set rate = 1 / (t - last t).
4. Speed estimate: (value - previous filtered value) x rate, or 0 on the first sample; smooth it with alpha(derivative cutoff).
5. cutoff = min cutoff + beta x |smoothed speed|; return the value smoothed with alpha(cutoff).
6. Keep one filter per axis and per tracked point; reset it when tracking is lost so it does not glide from a stale value.
7. Tune with the two-step procedure using the real device and units.

## Pitfalls and failure modes

Beta has units, so values copied from a project working in metres are wrong by orders of magnitude for pixels. Timestamps that repeat or go backwards are ignored by the reference code (the old rate is kept), but a very small gap gives a huge rate and a spike in the speed estimate, so feed real sample times, not frame times of a renderer that batches events. Filtering each axis on its own lets the axes adapt differently, which can bend straight diagonal moves slightly; using the length of the speed vector for all axes avoids that. Not resetting after a tracking gap makes the cursor slide in from where it was lost. The filter only adapts to speed: slow drift or offset errors are not removed, and a sudden large jump (a teleport) is followed quickly only if beta is large enough.

## Performance notes

A few multiplies and divides per sample and a handful of floats of state, so the cost is negligible: in a JavaScript port of the reference code, one million samples took about 36 ms in Node.js on a server CPU. No allocation per sample.

## Test vectors

JavaScript port of the reference TypeScript code, run on 15 Dec 2026. At 60 Hz, alpha is 0.0948 for a 1 Hz cutoff and 0.5115 for 10 Hz. Step input (0 then 1 from the second sample) at 60 Hz with min cutoff 1: with beta 0 the output reads 0.0948, 0.3922, 0.6306 and 0.9496 after 1, 5, 10 and 30 samples; with beta 0.1 it reads 0.1411, 0.6451, 0.8941 and 0.9963; with beta 1 it reads 0.4119, 0.9664, 0.9983 and 1.0000. A signal held at 0 for 1 s, ramped to 100 over 0.25 s and held, with seeded uniform noise of plus or minus 1 (raw RMS 0.583): min cutoff 1, beta 0 leaves RMS 0.103 while still but trails the ramp by up to 49.0 and reads 89.1 at 1.5 s; min cutoff 1, beta 0.05 gives RMS 0.139 and at most 7.0 behind; min cutoff 0.5, beta 0.05 gives RMS 0.100 and at most 7.4 behind.

## Alternatives

A fixed exponential moving average: simplest, but one fixed trade-off between jitter and lag. A moving average over the last N samples: more lag for the same smoothing. A Kalman filter: optimal when the motion and noise models are known, but needs those models and more tuning. A critically damped spring towards the raw value: smooth output with a fixed response time (see that card). Dead zones on sticks remove small offsets near rest rather than jitter during motion (see that card). Prediction (extrapolating with the estimated speed) can be layered on top to hide the remaining lag.

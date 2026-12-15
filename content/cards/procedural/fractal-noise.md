---
id: procedural.fractal-noise
title: Fractal noise (fBm) and domain warping
summary: Sum octaves of noise with rising frequency and falling amplitude, and optionally offset the input by more noise, to make natural-looking terrain and textures.
domain: procedural
tags:
  - noise
  - fbm
  - terrain
status: draft
diagram:
  file: fractal-noise.svg
  alt: Three octaves of noise drawn as waves, each with double the frequency and half the amplitude of the one before, and their sum below, which has broad shapes plus fine detail. The sum is divided by the total amplitude, 1.75 for three octaves with gain 0.5.
demo:
  id: fbm
  animated: true
references:
  - kind: code
    repo: Auburn/FastNoiseLite
    commit: 785f37a9ad76e283586a379675085f2063ae03f7
    path: C/FastNoiseLite.h
    lines:
      - 805
      - 825
    sha256: 30d4adebc2d81f346228caaf36e7d2164436d3ce0885fcff53b1fa5355df596e
    licence: MIT
    note: fBm loop with lacunarity, gain and weighted strength.
  - kind: doc
    title: FastNoiseLite documentation
    url: https://github.com/Auburn/FastNoiseLite/wiki/Documentation
related:
  - procedural.noise-simplex
  - terrain.particle-hydraulic-erosion
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
leave_alone:
  - "The base noise function. fBm sums octaves of it without changing it."
  - "Existing seeds and world coordinates, so saved worlds generate the same way."
---

## Inputs and assumptions

Base noise function, octaves, lacunarity (frequency multiplier, often 2), gain (amplitude multiplier, often 0.5), seed.

## Reference mechanism

sum = 0; amp = 1; for each octave: sum += noise(seed + i, p * freq) * amp; freq *= lacunarity; amp *= gain. The result is normalised by the sum of amplitudes. Domain warping evaluates noise at p + warp(p), giving swirled, eroded-looking features.

## Data contract

In: position, settings. Out: float in about [-1, 1] after normalisation.

## Implementation sequence

1. Choose base noise.
2. Loop octaves with per-octave seeds.
3. Normalise.
4. Optionally warp.

## Pitfalls and failure modes

Same seed per octave produces visible alignment. Too many octaves cost time below pixel size.

## Performance notes

Cost scales with octave count.

## Test vectors

octaves 3, gain 0.5: amplitude sum 1.75, used for normalisation.

## Alternatives

Erosion simulation for physically shaped terrain.

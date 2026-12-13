---
id: water.fft-ocean
title: FFT ocean waves
summary: Generate a tiling ocean surface by filling a wave spectrum in frequency space and transforming it to heights and displacements with an inverse FFT.
domain: water
tags:
  - ocean
  - fft
  - spectrum
  - tessendorf
status: draft
diagram:
  file: fft-ocean.svg
  alt: "Pipeline: an initial spectrum h0(k) on a frequency grid shaped by wind, advanced each frame by phase omega(k) times t using the dispersion relation, then inverse FFTs give height and choppy displacement, tiled in several cascades."
demo:
  id: ocean
  animated: true
references:
  - kind: code
    repo: gasgiant/FFT-Ocean
    commit: ac3ea95448376eb61265ff7a4c71a5d7d82d6a83
    path: Assets/ComputeShaders/InitialSpectrum.compute
    lines:
      - 91
      - 121
    sha256: f62ec6a49ea457356373135b85e162755205b9cb8de5cfedbb20705b8be28fdc
    licence: MIT
    note: Directional spreading and spectrum shaping (JONSWAP, TMA depth correction).
  - kind: code
    repo: gasgiant/FFT-Ocean
    commit: ac3ea95448376eb61265ff7a4c71a5d7d82d6a83
    path: Assets/ComputeShaders/FastFourierTransform.compute
    lines:
      - 75
      - 95
    sha256: 10332605b8e96fcfa7062671c02db7a28023f834beb70fb6ac41c04d90ee9ede
    licence: MIT
    note: One butterfly pass of the GPU inverse FFT.
  - kind: doc
    title: Simulating Ocean Water (Jerry Tessendorf, course notes)
    url: https://people.computing.clemson.edu/~jtessen/reports/papers_files/coursenotes2004.pdf
related:
  - terrain.particle-hydraulic-erosion
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Wind speed and direction, fetch, depth, patch size in metres, grid size (power of two).

## Reference mechanism

Build an initial spectrum h0(k) by multiplying Gaussian random numbers by the square root of an ocean spectrum (JONSWAP in the reference) with directional spreading. Each frame advance phase by the dispersion relation omega(k) = sqrt(g k tanh(k d)), combine h0(k) and conj(h0(-k)), and run inverse FFTs for height, horizontal choppy displacement and slopes.

## Data contract

Out: displacement texture (x, y, z) and derivative textures per cascade. Units in metres. Tiles with period equal to the patch size.

## Implementation sequence

1. Precompute h0 and twiddle factors.
2. Per frame compute time-dependent spectra.
3. Inverse FFT rows then columns (log2 N butterfly passes each).
4. Merge into displacement and normal maps; use several cascades of different sizes to hide tiling.

## Pitfalls and failure modes

Visible tiling with one cascade. Choppiness above about 1 folds the surface; use the Jacobian to detect folds and place foam.

## Performance notes

Cost is a handful of compute dispatches per cascade.

## Test vectors

Deep water (tanh -> 1), k = 1 rad/m, g = 9.81: omega = 3.13 rad/s.

## Alternatives

Gerstner wave sums for few waves; shallow water simulation for rivers and interactive water.

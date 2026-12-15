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
implementations:
  - id: ivanfioravanti-open-water-webgpu
    variant: WebGPU three-band ocean
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    tech: JavaScript / WebGPU (WGSL)
    licence: NOASSERTION
    summary: A browser ocean that runs three 256x256 wave bands through a compute inverse FFT and combines their displacement and derivatives.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: waves.js
        lines:
          - 14
          - 50
        sha256: 1f11f894435ed6644ceadc7f48e248353488892ce5360c270d0c9c5ebbeafb06
        licence: NOASSERTION
        note: omega in waves.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: waves.js
        lines:
          - 80
          - 91
        sha256: 33b8df0e6225bc36a3bdc3d41b89c4b55ce9873af02a27b13cd54cce1ca7804b
        licence: NOASSERTION
        note: propagate in waves.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: waves.js
        lines:
          - 93
          - 118
        sha256: 6dfbb2cc12c6db441d83090c9ab22eddacdc25755a38eea59d70368b3dc54791
        licence: NOASSERTION
        note: butterflies in waves.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: waves.js
        lines:
          - 120
          - 130
        sha256: 733121920404a5a9164aa7486cd3ae3c2ff2a4a167a0050ed9d34d25d3a5224b
        licence: NOASSERTION
        note: columns in waves.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: waves.js
        lines:
          - 140
          - 152
        sha256: 0c7c2095a19fe4f669ddd09c0478da7378d1487093c2167fb37a27ee585f5011
        licence: NOASSERTION
        note: derive in waves.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: waves.js
        lines:
          - 167
          - 191
        sha256: 5c5ea7e390f42df5e2cd7863ec3cfb6c10106b343ec7393508fcf92a9676b727
        licence: NOASSERTION
        note: makeWaves in waves.js
  - id: popov72-oceandemo
    variant: WebGPU ocean cascades in TypeScript
    repo: Popov72/OceanDemo
    commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
    tech: TypeScript / WGSL
    licence: MIT
    summary: "A WebGPU port of the cascaded FFT ocean: per-cascade spectra in WGSL, time evolution, an FFT pass and merged displacement and derivative textures, driven from TypeScript."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/assets/ocean/initialSpectrum.wgsl
        lines:
          - 1
          - 45
        sha256: 14a9f9c4a9f544e8cfad40a5d39e90e4a8d6c0039f95a360cba65d47e5f72a56
        licence: MIT
        note: frequencyDerivative in initialSpectrum.wgsl
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/assets/ocean/initialSpectrum.wgsl
        lines:
          - 47
          - 75
        sha256: 8b60e243061548cbf0d39616e17c487a54844188001471684c488fb82633b3a5
        licence: MIT
        note: spreadPower in initialSpectrum.wgsl
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/assets/ocean/initialSpectrum.wgsl
        lines:
          - 77
          - 111
        sha256: 458583ec19fc527bfdcd8004907c8d974873e9f6baa18e90c197908d38c7dffc
        licence: MIT
        note: JONSWAP in initialSpectrum.wgsl
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/assets/ocean/initialSpectrum.wgsl
        lines:
          - 113
          - 138
        sha256: fa3e347460e1d3b1312a9afcefd8a27baddbec6189ddaa62e861d36837c5e3b6
        licence: MIT
        note: calculateInitialSpectrum in initialSpectrum.wgsl
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/assets/ocean/timeDependentSpectrum.wgsl
        lines:
          - 1
          - 46
        sha256: 07feb09a3c617b8a870b0a0db5bfeec6569b48416da423e625fa1452ce66cbd7
        licence: MIT
        note: calculateAmplitudes in timeDependentSpectrum.wgsl
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/scenes/wavesGenerator.ts
        lines:
          - 23
          - 69
        sha256: b5fafeae105a497f27b6dd5af9d4169f5554c0a7abe83f7aa28ff0f321b8952d
        licence: MIT
        note: initializeCascades in wavesGenerator.ts
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/scenes/wavesGenerator.ts
        lines:
          - 79
          - 135
        sha256: 4153aa0b170818c15089dd3d53ee61ff0a686f676b95b90680ee206f2e0996ba
        licence: MIT
        note: _generateNoiseTexture in wavesGenerator.ts
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/scenes/wavesCascade.ts
        lines:
          - 43
          - 86
        sha256: a2301927af9641fee80566ca3d6838c56bdc12e274db3690afd94c1be468122d
        licence: MIT
        note: _initialSpectrum in wavesCascade.ts
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/scenes/wavesCascade.ts
        lines:
          - 109
          - 134
        sha256: 4937364bc39c0bace43b3c257cc13923b240b9a99e98fd81918a35327c13bd5b
        licence: MIT
        note: calculateInitials in wavesCascade.ts
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/scenes/wavesCascade.ts
        lines:
          - 137
          - 169
        sha256: 991a67e428f4cdd4d8638f71e806dd6e4c8f2480e6456d5464db662b1395a31d
        licence: MIT
        note: calculateWavesAtTime in wavesCascade.ts
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/scenes/fft.ts
        lines:
          - 31
          - 58
        sha256: 3f2723724c6afde577f8358847013558099b5dbcb204594a5af8e7dd834a41e8
        licence: MIT
        note: precomputeTwiddleFactorsAndInputIndices in fft.ts
      - kind: code
        repo: Popov72/OceanDemo
        commit: 3b9866a1e8ac36e27025f5eb708f1fa5bf21564b
        path: src/scenes/fft.ts
        lines:
          - 61
          - 114
        sha256: c1161bfb08da341afbbff32020417b39e8dc9cb59102d0c7c58bef76f796645b
        licence: MIT
        note: IFFT2D in fft.ts
related:
  - terrain.particle-hydraulic-erosion
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Scene geometry and terrain. The ocean is its own surface."
  - "Buoyancy and gameplay height queries, which need a CPU path rather than reading the GPU textures directly."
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

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementations listed on this card: WebGPU three-band ocean (ivanfioravanti/open-water-webgpu) and WebGPU ocean cascades in TypeScript (Popov72/OceanDemo). The source is the upstream code, read at the pinned commits in those entries. This card is the registry's own description of that code.

---
id: procedural.noise-simplex
title: Simplex noise on the GPU
summary: Coherent noise built on a simplex grid with a texture-free permutation, cheap enough to evaluate per pixel or per voxel.
domain: procedural
tags:
  - noise
  - simplex
  - glsl
status: draft
diagram:
  file: noise-simplex.svg
  alt: A grid skewed into triangles (simplices in 2D). A sample point lies in one triangle; each of its three corners has a pseudo-random gradient arrow and a radially falling kernel, and the noise value is the sum of kernel times gradient dot offset from each corner.
demo:
  id: noise
  animated: true
references:
  - kind: code
    repo: stegu/webgl-noise
    commit: 22434e04d7753f7e949e8d724ab3da2864c17a0f
    path: src/noise3D.glsl
    lines:
      - 30
      - 100
    sha256: 81444545c635655b2f8792d3eda0cc36a79a2601c1d26bbd494fa26b6949553d
    licence: MIT
    note: 3D simplex noise using a mod-289 permutation polynomial instead of a lookup table.
  - kind: doc
    title: Efficient computational noise in GLSL (McEwan, Sheets, Gustavson and Richardson, 2012)
    url: https://arxiv.org/abs/1204.1461
implementations:
  - id: auburn-fastnoiselite
    variant: FastNoiseLite OpenSimplex2
    repo: Auburn/FastNoiseLite
    commit: 785f37a9ad76e283586a379675085f2063ae03f7
    tech: C / GLSL
    licence: MIT
    summary: A single-header noise library whose OpenSimplex2 sampler skews space, hashes lattice gradients with primes and sums the falloff-weighted contributions of nearby lattice points.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 114
          - 129
        sha256: e6c3ded6fde3c5cd10d5d1056bc983f5a4f94c80593a20a221af6fae917cd3b5
        licence: MIT
        note: FastNoiseLite in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 295
          - 338
        sha256: 672f96e261f69e67d9ff6c36327483584649c7ca85f7ef1671b05fc3bf86321c
        licence: MIT
        note: GetNoise in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 449
          - 453
        sha256: 09719ef7e05b4d7f5de5472609122c9fa7190643691dff856ad130e32036d59b
        licence: MIT
        note: FastFloor in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 487
          - 506
        sha256: a7f38eb3525de5c00269247dba5978b212d082651d9ae85ee81f4d1ce53efb88
        licence: MIT
        note: Hash in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 529
          - 553
        sha256: 16e6cd1845288120c42e1a718f787a5142fc5174501a0337f3672925cf5a3dd5
        licence: MIT
        note: GradCoord in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 617
          - 658
        sha256: 843d9f4dafa04a5c5a1893d00e1cab167061759f6dcb157c2cde7cc75597ff86
        licence: MIT
        note: GenNoiseSingle in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 983
          - 1016
        sha256: 3e3795781f88b1cc92ca91920cb62d80e8275ccf1ef3065608a698ddcec8908e
        licence: MIT
        note: SingleSimplex in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 1050
          - 1085
        sha256: 9c01ac15fcf8930fa31fd7ab70a24fb15e1f3a18a977f439a89790863b83efb5
        licence: MIT
        note: SingleOpenSimplex2 in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 1142
          - 1150
        sha256: 7957ebb14fa82284e028b5b48607c34c05edc7ba1b70ac69836d0aa3c40ce152
        licence: MIT
        note: seed in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 1156
          - 1190
        sha256: 917caed967d94eaf4ea803e4c6d1eda9758afd1d4f5c56921ffbf2ba6fcde8b0
        licence: MIT
        note: SingleOpenSimplex2S in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 1283
          - 1318
        sha256: 2830bee3323d0b133122c8c722704e55ada96b7e59d6a69c2cf5b386cf1d1187
        licence: MIT
        note: SingleOpenSimplex2S in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 1468
          - 1477
        sha256: 818a53931bfa45c6843c337e16b1798f9cc423932524e32dde0ab200697d0cc1
        licence: MIT
        note: value in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 2455
          - 2489
        sha256: 8050cd0baae7b8372f30a5e89600ec0044f468da54670984d93e070b74051faa
        licence: MIT
        note: Gradients2D in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: Cpp/FastNoiseLite.h
        lines:
          - 2529
          - 2547
        sha256: 56fe5dc2aef680d65deb32be39f3079f8d855ce20d76050ccc6206e82425491c
        licence: MIT
        note: Gradients3D in FastNoiseLite.h
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: GLSL/FastNoiseLite.glsl
        lines:
          - 449
          - 469
        sha256: e58ac4572e596b0e29a545472df2e137842455540e4e4994fb9ae82c1ead7c1d
        licence: MIT
        note: _fnlTransformNoiseCoordinate2D in FastNoiseLite.glsl
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: GLSL/FastNoiseLite.glsl
        lines:
          - 471
          - 517
        sha256: fe08eb3c75562b3ae40890b61c64eafa4fbb3874a3c5b7dcb5cfa664805aa57e
        licence: MIT
        note: _fnlTransformNoiseCoordinate3D in FastNoiseLite.glsl
      - kind: code
        repo: Auburn/FastNoiseLite
        commit: 785f37a9ad76e283586a379675085f2063ae03f7
        path: GLSL/FastNoiseLite.glsl
        lines:
          - 2152
          - 2171
        sha256: 3a50f0a2b21cc3ad12779807b3f5d43b614ed15a39af383681de1f2df7f281d9
        licence: MIT
        note: fnlCreateState in FastNoiseLite.glsl
related:
  - procedural.fractal-noise
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The input coordinates and their scale, which callers already depend on."
  - "Other noise functions in use. Simplex is added alongside, not swapped in silently."
---

## Inputs and assumptions

A 3D position. No textures or tables.

## Reference mechanism

Skew space so the grid becomes simplices (tetrahedra in 3D), find the simplex containing the point, and sum the contributions of its 4 corners: a radially falling kernel (0.6 - r^2)^4 times a dot product with a pseudo-random gradient. Gradients come from permuting the corner coordinates with permute(x) = mod((34x + 1) x, 289).

## Data contract

In: vec3. Out: float roughly in [-1, 1].

## Implementation sequence

1. Skew and find the base corner.
2. Order the other corners.
3. Hash to gradients.
4. Sum kernels and scale.

## Pitfalls and failure modes

mod 289 loses precision far from the origin in 32-bit floats; offset or wrap coordinates.

## Performance notes

Tens of ALU operations, no memory reads.

## Test vectors

snoise is continuous and returns values close to 0 at lattice points; exact values depend on the implementation.

## Alternatives

Value or Perlin noise; FastNoiseLite on the CPU.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: FastNoiseLite OpenSimplex2 (Auburn/FastNoiseLite). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

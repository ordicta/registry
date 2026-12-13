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
related:
  - procedural.fractal-noise
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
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

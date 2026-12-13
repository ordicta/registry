---
id: atmosphere.sky-atmosphere-luts
title: Scalable sky and atmosphere LUTs
summary: Recompute small sky lookup tables every frame, including an approximate multiple-scattering table, so time of day and planet parameters can change freely.
domain: atmosphere
tags:
  - sky
  - aerial-perspective
  - multiple-scattering
status: draft
diagram:
  file: sky-atmosphere-luts.svg
  alt: "The per-frame pipeline: transmittance lookup table, then a small multiple-scattering table, then a sky-view table around the camera, then a froxel volume for aerial perspective, then compositing sky and geometry."
references:
  - kind: code
    repo: sebh/UnrealEngineSkyAtmosphere
    commit: 183ead5bdacc701b3b626347a680a2f3cd3d4fbd
    path: Resources/RenderSkyRayMarching.hlsl
    lines:
      - 24
      - 64
    sha256: fae7128a092cbc14225c5bd2e62b3d7da1c474fd72c636d6ec5b4c46978755e6
    licence: MIT
    note: Reference ray march that accumulates luminance and the multiple-scattering term.
  - kind: doc
    title: A Scalable and Production Ready Sky and Atmosphere Rendering Technique (Sebastien Hillaire, EGSR 2020)
    url: https://sebh.github.io/publications/egsr2020.pdf
related:
  - atmosphere.precomputed-scattering
  - atmosphere.volumetric-clouds
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: orvydra-research-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

The same physical atmosphere parameters as Bruneton. Camera altitude and sun direction per frame.

## Reference mechanism

A 2D transmittance LUT, a small 2D multiple-scattering LUT (assuming isotropic higher orders), a sky-view LUT in latitude and longitude around the camera, and a froxel volume for aerial perspective. Each is a short ray march using the tables before it.

## Data contract

Transmittance LUT (r, mu). Multi-scatter LUT (r, mu_s). Sky-view LUT around the camera. Aerial perspective 3D texture aligned with the view frustum.

## Implementation sequence

1. Transmittance LUT.
2. Multi-scattering LUT.
3. Sky-view LUT each frame.
4. Aerial perspective froxels each frame.
5. Composite sky and apply aerial perspective to geometry.

## Pitfalls and failure modes

Sky-view resolution near the horizon matters most. Going to space needs the ray-marched fallback described in the paper.

## Performance notes

The paper (section 7, table 2) reports per-pass costs on the author's hardware.

## Test vectors

None yet.

## Alternatives

Precomputed 4D tables when parameters never change.

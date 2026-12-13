---
id: atmosphere.precomputed-scattering
title: Precomputed atmospheric scattering
summary: Precompute transmittance and multiple scattering into lookup textures so a physically based sky and aerial perspective cost a few texture reads.
domain: atmosphere
tags:
  - sky
  - scattering
  - lut
status: draft
diagram:
  file: precomputed-scattering.svg
  alt: A planet surface arc with an atmosphere shell above it. A view ray from altitude r at view cosine mu runs to the top of the atmosphere. Transmittance depends only on r and mu and is baked into a 2D table; scattering is baked into a 4D table indexed by r, mu, mu_s and nu.
references:
  - kind: code
    repo: ebruneton/precomputed_atmospheric_scattering
    commit: 34f14e745cff948f4ca3157d1b62a445ffa7286f
    path: atmosphere/functions.glsl
    lines:
      - 306
      - 336
    sha256: 11bac6167c8c131e21ac3fbcf02fcec57d4ea071afa8df9fb7d30590583cba68
    licence: BSD-3-Clause
    note: Transmittance from optical length integrated along the ray to the top of the atmosphere.
  - kind: doc
    title: "Precomputed Atmospheric Scattering: a New Implementation (Eric Bruneton, documentation)"
    url: https://ebruneton.github.io/precomputed_atmospheric_scattering/
related:
  - atmosphere.sky-atmosphere-luts
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: orvydra-research-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Planet radius, atmosphere height, Rayleigh and Mie coefficients and density profiles, ozone layer, sun irradiance. Units are explicit (lengths in metres or km).

## Reference mechanism

Transmittance to the top of the atmosphere depends only on altitude r and view cosine mu, so it is integrated once into a 2D texture. Single and multiple scattering are then built order by order into 4D tables (r, mu, mu_s, nu). At runtime sky colour, sun light and aerial perspective are read from these tables.

## Data contract

Transmittance(r, mu) in [0,1] per wavelength. Scattering(r, mu, mu_s, nu) in radiance units. Parameter mapping functions define the texture coordinates.

## Implementation sequence

1. Implement density profiles and optical length.
2. Bake transmittance, direct irradiance, single scattering.
3. Iterate scattering orders (4 is typical).
4. Sample tables at runtime for sky and objects.

## Pitfalls and failure modes

Parameterisation near the horizon needs the special mapping in the reference or banding appears. Precompute must rerun when atmosphere parameters change.

## Performance notes

Runtime is texture lookups; precompute takes noticeable GPU time.

## Test vectors

None yet.

## Alternatives

Hillaire 2020 LUTs recompute cheaply each frame and support changing parameters.

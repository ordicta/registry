---
id: atmosphere.volumetric-clouds
title: Ray-marched volumetric clouds
summary: March rays through a cloud layer, shaping density with weather maps and 3D noise and lighting it with a few steps toward the sun.
domain: atmosphere
tags:
  - clouds
  - ray-marching
  - noise
status: draft
diagram:
  file: volumetric-clouds.svg
  alt: A cloud layer between two curved altitudes. A view ray enters and leaves the layer and is sampled at steps; at one dense sample a short light march heads toward the sun to estimate how much light reaches it. Colour and transmittance accumulate front to back.
references:
  - kind: code
    repo: fede-vaccaro/TerrainEngine-OpenGL
    commit: 9e2b8ecf1d3f5c00418032033bc1f464ce47202a
    path: shaders/volumetric_clouds.comp
    lines:
      - 375
      - 415
    sha256: c10746cf08f49d10e9d45337004775b9d25a9149c400f6ee30228a59aff3aed3
    licence: MIT
    note: GLSL compute shader that marches a cloud shell with noise erosion and light steps.
  - kind: doc
    title: Nubis Cubed (Andrew Schneider, SIGGRAPH Advances 2023)
    url: https://advances.realtimerendering.com/s2023/Nubis%20Cubed%20%28Advances%202023%29.pdf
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

Cloud layer altitudes, a 2D weather map (coverage, type), tiling 3D noise textures, sun direction and colour.

## Reference mechanism

Find where the view ray enters and leaves the cloud shell. Step through it, computing density from coverage times a height gradient, eroded by low and high frequency noise. At each dense sample take a few steps toward the sun to estimate light transmittance (Beer-Lambert) and use a phase function (Henyey-Greenstein) for forward scattering. Accumulate colour and transmittance, stopping early when transmittance is near zero.

## Data contract

In: ray, weather map, noise volumes. Out: in-scattered colour and transmittance per pixel, usually at reduced resolution with temporal reprojection.

## Implementation sequence

1. Intersect shell.
2. March with adaptive step (large in empty space).
3. Light march toward the sun.
4. Accumulate, early out.
5. Upsample and reproject.

## Pitfalls and failure modes

Banding without a per-pixel jittered start. Flying through clouds breaks shell assumptions; Nubis Cubed addresses this with voxel cloud data.

## Performance notes

Usually rendered at quarter resolution and spread over frames.

## Test vectors

None yet.

## Alternatives

2D cloud layers or billboards for low-end targets.

---
id: lighting.voxel-cone-tracing
title: Voxel cone tracing for indirect light
summary: Voxelise the lit scene into a mipmapped 3D texture, then approximate indirect light by marching a few widening cones that sample coarser mips as they go.
domain: lighting
tags:
  - global-illumination
  - voxels
  - cone-tracing
status: draft
diagram:
  file: voxel-cone-tracing.svg
  alt: "From a surface point several cones open over the hemisphere. Along each cone the sample footprint grows with distance, so samples read coarser mip levels of the voxel radiance texture: mip 0, 1, 2, 3. Colour accumulates front to back until opacity reaches one."
references:
  - kind: code
    repo: Friduric/voxel-cone-tracing
    commit: 746fa6cd1f8c2703ad12937128cc65b1798ec4bd
    path: Shaders/Voxel Cone Tracing/voxel_cone_tracing.frag
    lines:
      - 128
      - 156
    sha256: c5bf991604e8a6e72fb25f83ed8f5ee65f540fa71c71b1ed3b04704951de3962
    licence: MIT
    note: Diffuse cone march with mip level chosen from cone diameter.
  - kind: doc
    title: Interactive Indirect Illumination Using Voxel Cone Tracing (Crassin et al., 2011)
    url: https://research.nvidia.com/sites/default/files/pubs/2011-09_Interactive-Indirect-Illumination/GIVoxels-pg2011-authors.pdf
related:
  - lighting.ddgi-probes
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: orvydra-research-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

A 3D radiance texture with mipmaps, filled by voxelising the scene with direct light.

## Reference mechanism

For diffuse light trace about 5-9 cones over the hemisphere. Along each cone, the sample footprint grows with distance, so the mip level is log2(diameter / voxelSize). Accumulate colour front to back with alpha from occupancy until opacity reaches 1. Specular uses one narrow cone along the reflection.

## Data contract

In: world position, normal, voxel texture bounds. Out: indirect diffuse and specular radiance.

## Implementation sequence

1. Voxelise with conservative rasterisation.
2. Inject direct light.
3. Build mips.
4. Trace cones per pixel.

## Pitfalls and failure modes

Light leaks through thin walls at coarse mips. Re-voxelising dynamic scenes is costly.

## Performance notes

Cone count and step size trade quality for time.

## Test vectors

None yet.

## Alternatives

Probe GI (DDGI) for fewer leaks; screen-space GI for cheap results.

---
id: lighting.ddgi-probes
title: Dynamic diffuse GI with irradiance probes
summary: A grid of probes each traces a few rays per frame and blends results into small irradiance and depth maps; surfaces sample nearby probes with visibility weights.
domain: lighting
tags:
  - global-illumination
  - probes
  - ray-tracing
status: draft
diagram:
  file: ddgi-probes.svg
  alt: A grid of light probes around a room with a wall. A shaded point blends its four nearest probes in 2D (eight in 3D); a probe behind the wall gets almost no weight because its stored depth shows the point is not visible from it. Probes trace a few rays each frame.
references:
  - kind: code
    repo: Friduric/voxel-cone-tracing
    commit: 746fa6cd1f8c2703ad12937128cc65b1798ec4bd
    path: Shaders/Voxel Cone Tracing/voxel_cone_tracing.frag
    lines:
      - 185
      - 215
    sha256: 36d319530b627562a0ebb29e0e623878ec5bf2325c0d6417d24eae38497d0f36
    licence: MIT
    note: "Shown for contrast: the voxel cone version of the same diffuse query."
  - kind: doc
    title: Dynamic Diffuse Global Illumination with Ray-Traced Irradiance Fields (Majercik et al., JCGT 2019)
    url: https://jcgt.org/published/0008/02/01/paper.pdf
related:
  - lighting.voxel-cone-tracing
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: orvydra-research-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

A probe grid, a way to trace rays (hardware or software), and the scene's direct lighting.

## Reference mechanism

Each probe traces rays in rotated directions each frame. Hit radiance is blended into an octahedral irradiance map with hysteresis. Hit distances (mean and mean square) go into a depth map. Shading interpolates the 8 surrounding probes, weighting each by a Chebyshev visibility test from the depth map so probes behind walls contribute little.

## Data contract

Per probe: octahedral irradiance (about 8x8) and depth (about 16x16) texels with border. Shading: trilinear plus visibility weights.

## Implementation sequence

1. Place probes.
2. Trace and blend each frame.
3. Relocate or disable probes stuck in geometry.
4. Sample in shading.

## Pitfalls and failure modes

Leaks still occur with thin walls and coarse grids. Hysteresis causes lag after sudden light changes.

## Performance notes

The paper tables report per-frame costs on 2019 hardware.

## Test vectors

None yet.

## Alternatives

Voxel cone tracing; radiance cascades for 2D or screen space.

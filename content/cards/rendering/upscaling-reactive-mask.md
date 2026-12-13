---
id: rendering.upscaling-reactive-mask
title: Temporal upscaling inputs and reactive masks
summary: Render at lower resolution and let a temporal upscaler rebuild full resolution, giving it masks for pixels whose history should not be trusted.
domain: rendering
tags:
  - upscaling
  - fsr
  - temporal
status: draft
diagram:
  file: upscaling-reactive-mask.svg
  alt: A coarse render grid with jittered sample positions over several frames accumulates into a finer output grid. A reactive mask marks an area, such as particles, where the current frame should dominate the history.
references:
  - kind: code
    repo: playdeadgames/temporal
    commit: 4795aa0007d464371abe60b7b28a1cf893a4e349
    path: Assets/Shaders/TemporalReprojection.shader
    lines:
      - 163
      - 187
    sha256: 0d5c85c1cb20a034067f4e32b847027fadaae687531e695e26863d15c1aea772
    licence: MIT
    note: Velocity dilation, the same input preparation step upscalers require.
  - kind: doc
    title: AMD FidelityFX Super Resolution 3.1 upscaler manual
    url: https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-upscaler/
related:
  - rendering.temporal-antialiasing
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: orvydra-research-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Low-resolution colour, depth, motion vectors, jitter offset, exposure, optional reactive and transparency masks.

## Reference mechanism

The upscaler accumulates jittered samples over frames in a full-resolution history. A reactive mask marks pixels (particles, alpha, animated textures) where the current frame should dominate. A transparency and composition mask marks pixels where motion vectors do not describe the visible change.

## Data contract

Motion vectors in render-resolution pixels, pointing from current to previous. Jitter matches the projection. Reactive values in [0,1].

## Implementation sequence

1. Choose a scale factor.
2. Provide inputs as the manual specifies.
3. Write reactive values for alpha-blended effects.
4. Run post effects that need full resolution after the upscale.

## Pitfalls and failure modes

Wrong motion vector sign or units causes smearing. Newly revealed strips at fast camera turns need history rejection.

## Performance notes

Saves shading cost roughly in proportion to pixel count reduction.

## Test vectors

None yet.

## Alternatives

Plain TAA at native resolution.

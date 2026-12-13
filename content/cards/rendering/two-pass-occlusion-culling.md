---
id: rendering.two-pass-occlusion-culling
title: Two-pass GPU occlusion culling
summary: Draw what was visible last frame, build a depth pyramid, then test everything else against it and draw the newly visible objects.
domain: rendering
tags:
  - culling
  - hi-z
  - gpu-driven
status: draft
diagram:
  file: two-pass-occlusion-culling.svg
  alt: Early pass draws objects visible last frame; their depth is reduced into a depth pyramid; the late pass tests every remaining object's screen bounds against the pyramid level that covers it, draws the newly visible ones and stores visibility bits for the next frame.
references:
  - kind: code
    repo: zeux/niagara
    commit: 4a6e611ffe68ecdead6ca86b665dd9cf0093b472
    path: src/shaders/drawcull.comp.glsl
    lines:
      - 54
      - 114
    sha256: 4e4b6549b6d856581386e98175b45af1bca52f5c9ad4dda9ef1e340b87ea51bd
    licence: MIT
    note: Early and late culling passes against a depth pyramid with per-draw visibility bits.
  - kind: doc
    title: "Nanite: A Deep Dive (Karis et al., SIGGRAPH Advances 2021), two-pass occlusion slides"
    url: https://advances.realtimerendering.com/s2021/Karis_Nanite_SIGGRAPH_Advances_2021_final.pdf#page=75
related:
  - geometry.meshlet-building
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: orvydra-research-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Per-object bounds, last frame's visibility bits, a depth pyramid (max-depth mips).

## Reference mechanism

Early pass: draw objects marked visible last frame after frustum culling. Build the depth pyramid from that depth. Late pass: test all objects' screen-space bounds against the pyramid level whose texel covers the bounds; draw those that pass and were not drawn early; update visibility bits for next frame.

## Data contract

Visibility buffer: one bit or int per draw. Depth pyramid: conservative (farthest depth per texel for standard depth).

## Implementation sequence

1. Early cull and draw.
2. Reduce depth into a pyramid.
3. Late cull and draw.
4. Store visibility.

## Pitfalls and failure modes

Reversed-Z flips min and max in the reduction. Non-power-of-two pyramids need care at edges.

## Performance notes

Removes most hidden geometry with two cheap compute passes.

## Test vectors

None yet.

## Alternatives

CPU occlusion queries; portal culling for indoor scenes.

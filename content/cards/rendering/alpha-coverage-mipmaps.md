---
id: rendering.alpha-coverage-mipmaps
title: Alpha-test coverage preserving mipmaps for foliage and fences
summary: Stop alpha-tested leaves, grass and fences from thinning out with distance by scaling each mip level's alpha so the share of texels that pass the alpha test matches the full-size texture.
domain: rendering
tags:
  - mipmaps
  - alpha-testing
  - foliage
  - texture-processing
  - level-of-detail
status: draft
diagram:
  file: alpha-coverage-mipmaps.svg
  alt: "Left, three rows of small cut-out textures. Top row, ordinary mipmaps: a leaf shape is full at the top level, thinner at half size because averaged alpha falls below the test value, and gone at quarter size. Middle row, coverage kept: each level's alpha is multiplied by a scale found by search, so the same share of the leaf passes at every level. Bottom, the search: try scales between 0 and 4 by halving the interval ten times, keep the one whose coverage is closest. Right, the steps."
demo:
  id: alphacov
  animated: true
references:
  - kind: code
    repo: castano/nvidia-texture-tools
    commit: aeddd65f81d36d8cb7b169b469ef25156666077e
    path: src/nvimage/FloatImage.cpp
    lines:
      - 1379
      - 1422
    sha256: c640e2540c150e1f980c509c46a788bc52dae8ac2ac08f3d4cf6b198fd32ea69
    licence: MIT
    note: FloatImage::alphaTestCoverage - for each square between four neighbouring texels, blend their scaled and clamped alpha bilinearly at 4 x 4 sample points and count samples above the reference; return the passing share.
  - kind: code
    repo: castano/nvidia-texture-tools
    commit: aeddd65f81d36d8cb7b169b469ef25156666077e
    path: src/nvimage/FloatImage.cpp
    lines:
      - 1424
      - 1490
    sha256: 40a9fc7fcbadf37be5d7b576ccf4d4624684907d57e63935d4c7dfb6f824dfe3
    licence: MIT
    note: FloatImage::scaleAlphaToCoverage - binary search for an alpha scale between 0 and 4, at most ten tries, remembering the scale with the smallest coverage error; multiply the alpha channel by it and clamp to 0..1. An older search over the reference value is kept but disabled.
  - kind: code
    repo: castano/nvidia-texture-tools
    commit: aeddd65f81d36d8cb7b169b469ef25156666077e
    path: src/nvtt/tests/process_alpha_map.cpp
    lines:
      - 117
      - 140
    sha256: 7a46a8a661e488ee934641068fc31e27d21646a5c6088f88b45509e2142a5570
    licence: MIT
    note: Example use - measure coverage of the top level once (reference 0.95 here, in linear space), then for every new mip built from the previous one, scale alpha to that coverage before compressing it.
  - kind: doc
    title: Ignacio Castaño, Computing Alpha Mipmaps (The Witness development blog, 2010)
    url: https://www.the-witness.net/news/2010/09/computing-alpha-mipmaps/
related:
  - rendering.hashed-alpha-testing
  - vegetation.grass-blade-fields
  - vegetation.procedural-tree
  - rendering.specular-antialiasing
  - rendering.bc1-block-compression
  - rendering.octahedral-impostors
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A texture whose alpha channel marks which parts are solid, drawn with alpha testing: pixels below a fixed threshold (the alpha reference, often 0.5) are thrown away and the rest are drawn as opaque. Leaves, grass cards, hair cards, chain-link fences and lace all work this way. Mipmaps are the chain of half-size copies the GPU reads from when the surface is small on screen. The reference is NVIDIA Texture Tools (NVTT), an MIT-licensed texture processing library maintained by Ignacio Castaño, who described the problem and fix in a 2010 post about vegetation in The Witness.

## Reference mechanism

Ordinary mipmaps average four texels into one. Around thin leaves and stems, solid texels (alpha 1) are averaged with empty ones (alpha 0), so the smaller levels hold in-between alpha values, and more and more of them fall below the threshold. The share of the texture that passes the test, its coverage, shrinks level by level. On screen, trees go thin and see-through with distance and can vanish entirely.

The fix is to measure the coverage of the full-size texture once and then force every smaller level to have the same coverage by multiplying its alpha by a per-level scale. NVTT measures coverage carefully: for each square between four neighbouring texels it blends their alpha bilinearly at a 4 by 4 grid of sample points, the way the GPU would filter between texels, and counts the samples above the reference. The coverage is the passing share over all squares.

Finding the scale is a search, because coverage only changes in steps as the scale grows. NVTT tries scales between 0 and 4 with a binary search of at most ten steps: if coverage is too low it raises the lower bound, if too high it lowers the upper bound, and it remembers whichever tried scale came closest. The alpha channel is then multiplied by that scale and clamped to 0..1. Each new level is built from the previous, already scaled level, as in NVTT's example. The 2010 post described searching for a new reference value and dividing by it; the current code searches the scale directly and keeps the older version disabled.

## Data contract

In: the top mip level's alpha, the alpha reference the shader will use, and the mip filter. Out: a mip chain whose alpha is scaled per level (colour untouched), plus the scales if wanted. The shader keeps the same reference value. Coverage is a share between 0 and 1. The work happens when textures are processed, not at runtime.

## Implementation sequence

1. Load the texture in linear space; pick the alpha reference that matches the material.
2. Measure the top level's coverage with the bilinear sub-sampled count.
3. Build the next mip level from the previous one with the usual filter.
4. Search for the alpha scale whose coverage is closest to the top level's; multiply and clamp.
5. Repeat for every level, then compress (for example BC1 with 1-bit alpha or BC7).
6. Use the same reference value in the shader, or alpha-to-coverage with multisampling.

## Pitfalls and failure modes

The scale keeps the amount of solid area, not its shape: at the smallest levels the cut-out becomes a few blocky texels that stay solid, which can look like a coarse blob instead of thin leaves. When a level's alpha is almost uniform the coverage jumps from 0 to 1 at one scale, and no scale lands near the target. The search range stops at 4, so very sparse textures cannot be fully recovered. Changing the shader's reference after processing breaks the match. Compression after scaling can shift alpha values and coverage slightly. Colour still averages with the background colour stored in empty texels, so dark or bright halos need colour bleeding or a dilation step first.

## Performance notes

All cost is offline: each search step re-measures coverage at 16 samples per texel square, up to ten times per level, which is small next to compression. There is no runtime cost and no shader change. No timings were taken for this card.

## Test vectors

Computed with a JavaScript port of the cited functions on a 64 by 64 alpha texture holding a 4 by 4 grid of ellipses, each 12 texels wide and 4.8 high, alpha 1 inside and 0 outside, reference 0.5, mip levels made by averaging 2 by 2 blocks. Top level coverage: 0.1764. Level 1 (32 by 32): coverage 0.1748 without scaling, and the search keeps scale 1. Level 2 (16 by 16): coverage 0 without scaling, so the ellipses vanish; the search picks scale 1.2813 and coverage becomes 0.1600.

## Alternatives

Hashed alpha testing, which replaces the fixed threshold with a stable random one so coverage follows average alpha. Alpha-to-coverage with multisampling. Scaling alpha in the shader by distance or by the mip level estimated from texture gradients. Limiting the lowest mip used. Alpha blending with sorting, which avoids the test but costs order-dependent transparency.

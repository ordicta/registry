---
id: rendering.edge-adaptive-upscaling
title: Edge-adaptive spatial upscaling and sharpening
summary: Upscale a frame in one pass by analysing local edge direction and strength from a 12-tap neighbourhood and shaping a Lanczos-like kernel to match, then sharpen with a contrast-adaptive filter whose strength is limited to avoid ringing.
domain: rendering
tags:
  - upscaling
  - fsr
  - sharpening
  - post-process
  - resolution
  - discovered-via-blueprintbin
status: draft
diagram:
  file: edge-adaptive-upscaling.svg
  alt: 'Outline of Edge-adaptive spatial upscaling and sharpening. Left: the 6 steps of the implementation sequence in order, from "Render the scene at a lower resolution and tone map it so the upscaler works in display space" to "Draw UI at native resolution after upscaling". Right: the implementation it describes: Magpie FSR effects (Blinue/Magpie). Bottom: the main cost note.'
references:
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/FSR/FSR_EASU.hlsl
    lines:
      - 10
      - 24
    sha256: 3f3aa592be73f4c98a5071dbfda6ab5a20e49cdc784177256205947d574ec8ba
    licence: GPL-3.0
    note: INPUT in FSR_EASU.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/FSR/FSR_EASU.hlsl
    lines:
      - 35
      - 65
    sha256: 13cb3a6693363add1be79fd670b51babb287fd177f2d044efe15dc0ab9b5a354
    licence: GPL-3.0
    note: FsrEasuTapH in FSR_EASU.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/FSR/FSR_EASU.hlsl
    lines:
      - 200
      - 235
    sha256: 07f13fcc5716d6565ca6184a63c63ed47aeb66d64d2f4281a6d6135f2a644738
    licence: GPL-3.0
    note: FsrEasuTapF in FSR_EASU.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/FSR/FSR_EASU.hlsl
    lines:
      - 239
      - 289
    sha256: 300563f81dcbf867f7f9700913e4911a9e95a201cbe726baa64c3d6212d8d8ec
    licence: GPL-3.0
    note: FsrEasuSetF in FSR_EASU.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/FSR/FSR_EASU.hlsl
    lines:
      - 292
      - 338
    sha256: b1d66c6ccb0de7ed4b3bf1b7eab39a2c53f7a34c5aaeaf6bceac1389a190d623
    licence: GPL-3.0
    note: FsrEasu in FSR_EASU.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/FSR/FSR_EASU.hlsl
    lines:
      - 352
      - 409
    sha256: aaa37d5e60c756aee0a3e37135eb9f3b7879e32d40e93662a8a4744e81ab794a
    licence: GPL-3.0
    note: FsrEasuTapF in FSR_EASU.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/FSR/FSR_EASU.hlsl
    lines:
      - 414
      - 470
    sha256: 4846420d9ba38bb4685e860aa9edc3ed6c4e9456d5465ccc1db9805dd8c703c6
    licence: GPL-3.0
    note: Pass1 in FSR_EASU.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/FSR/FSR_RCAS.hlsl
    lines:
      - 10
      - 41
    sha256: e792c873a6136bd586a0e665708bf3dec493d07d8a07219003189281e995f22d
    licence: GPL-3.0
    note: sharpness in FSR_RCAS.hlsl
implementations:
  - id: blinue-magpie
    variant: Magpie FSR effects
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    tech: HLSL
    licence: GPL-3.0
    summary: "Magpie, a Windows tool that upscales other applications' windows, ships AMD FidelityFX Super Resolution 1 as two effect passes: EASU for edge-adaptive upscaling from a 12-tap pattern and RCAS for robust contrast-adaptive sharpening."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_EASU.hlsl
        lines:
          - 10
          - 24
        sha256: 3f3aa592be73f4c98a5071dbfda6ab5a20e49cdc784177256205947d574ec8ba
        licence: GPL-3.0
        note: INPUT in FSR_EASU.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_EASU.hlsl
        lines:
          - 35
          - 65
        sha256: 13cb3a6693363add1be79fd670b51babb287fd177f2d044efe15dc0ab9b5a354
        licence: GPL-3.0
        note: FsrEasuTapH in FSR_EASU.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_EASU.hlsl
        lines:
          - 200
          - 235
        sha256: 07f13fcc5716d6565ca6184a63c63ed47aeb66d64d2f4281a6d6135f2a644738
        licence: GPL-3.0
        note: FsrEasuTapF in FSR_EASU.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_EASU.hlsl
        lines:
          - 239
          - 289
        sha256: 300563f81dcbf867f7f9700913e4911a9e95a201cbe726baa64c3d6212d8d8ec
        licence: GPL-3.0
        note: FsrEasuSetF in FSR_EASU.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_EASU.hlsl
        lines:
          - 292
          - 338
        sha256: b1d66c6ccb0de7ed4b3bf1b7eab39a2c53f7a34c5aaeaf6bceac1389a190d623
        licence: GPL-3.0
        note: FsrEasu in FSR_EASU.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_EASU.hlsl
        lines:
          - 352
          - 409
        sha256: aaa37d5e60c756aee0a3e37135eb9f3b7879e32d40e93662a8a4744e81ab794a
        licence: GPL-3.0
        note: FsrEasuTapF in FSR_EASU.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_EASU.hlsl
        lines:
          - 414
          - 470
        sha256: 4846420d9ba38bb4685e860aa9edc3ed6c4e9456d5465ccc1db9805dd8c703c6
        licence: GPL-3.0
        note: Pass1 in FSR_EASU.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_RCAS.hlsl
        lines:
          - 10
          - 41
        sha256: e792c873a6136bd586a0e665708bf3dec493d07d8a07219003189281e995f22d
        licence: GPL-3.0
        note: sharpness in FSR_RCAS.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_RCAS.hlsl
        lines:
          - 69
          - 105
        sha256: 19759d683ec97762c56615b1ed292059d6c8ef7cf884438bd214c0c2fa439208
        licence: GPL-3.0
        note: mx4R in FSR_RCAS.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_RCAS.hlsl
        lines:
          - 135
          - 179
        sha256: 3d5ce20008ea0ffaca196785d0b9f5f106326c1ebb7bbec592be30c1aaba9535
        licence: GPL-3.0
        note: lobe in FSR_RCAS.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/FSR/FSR_RCAS.hlsl
        lines:
          - 184
          - 237
        sha256: 1ed9c3d31a565cee5d9063b0ee5109052482d116f32c5d794a4ec2c6d525545e
        licence: GPL-3.0
        note: Pass1 in FSR_RCAS.hlsl
related:
  - rendering.temporal-antialiasing
  - rendering.upscaling-reactive-mask
  - rendering.fxaa
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A rendered frame at lower resolution (after tone mapping, in a perceptual space), the target output size, and a sharpness setting. A pixel or compute shader pass over the output resolution.

## Reference mechanism

EASU (edge adaptive spatial upsampling) works per output pixel. It finds the four input pixels around the sample position and reads a 12-tap neighbourhood shaped like a diamond around them. From the luma of those taps it estimates, for each of the four nearest input pixels, a gradient direction and how strongly the area is an edge, and blends these by the sample's position into one direction and one edge length. It then builds a filter kernel that is stretched along the edge and squeezed across it, an approximation of a windowed Lanczos lobe whose negative lobe is reduced when the area is flat so noise is not amplified. Each of the 12 taps is weighted by this rotated, scaled kernel, the weighted colours are summed and normalised, and the result is clamped to the minimum and maximum of the nearest four pixels to remove ringing. RCAS (robust contrast adaptive sharpening) is a second pass at output resolution: it reads a cross of five pixels, computes how much it can sharpen without pushing any channel past the local minimum or maximum, derives a negative lobe weight from that limit and the user's sharpness, and applies it, so strong edges are not over-sharpened and flat areas stay clean.

## Data contract

EASU input: low-resolution texture, scale factors and offsets as constants. Output: upscaled texture. RCAS input: upscaled texture, sharpness (stops, 0 is strongest). Both run as full-screen passes; EASU uses bilinear-free point reads of 12 taps per pixel; RCAS uses 5 taps.

## Implementation sequence

1. Render the scene at a lower resolution and tone map it so the upscaler works in display space.
2. For each output pixel, compute its position in the input and fetch the 12-tap neighbourhood.
3. Estimate edge direction and strength from luma differences around the four nearest pixels.
4. Weight the taps with a kernel stretched along the edge and normalised; clamp to the local min and max.
5. Run the sharpening pass with its lobe limited by local contrast.
6. Draw UI at native resolution after upscaling.

## Pitfalls and failure modes

Running EASU on linear HDR values makes edge detection and clamping behave badly; feed it tone-mapped colour. Upscaling the UI blurs text; composite UI after. Sharpening already sharp content creates halos; expose the setting. Spatial upscaling cannot invent detail lost to aliasing, so pair it with good anti-aliasing at render resolution.

## Performance notes

One upscale pass and one sharpen pass at output resolution, a fraction of a millisecond at 1440p on a current GPU, against the larger saving of rendering at lower resolution. No numbers were measured for this card.

## Test vectors

Upscaling a flat colour image returns the same flat colour. Upscaling a vertical black and white edge keeps it vertical with no new colours outside the black-to-white range (because of the clamp). RCAS on a flat region leaves it unchanged.

## Alternatives

Bilinear upscaling is free but blurry. Temporal upscalers (FSR 2 and later, DLSS, XeSS) reconstruct real detail from previous frames but need motion vectors and integration. Lanczos or bicubic filters without edge adaptation give a middle ground.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Blinue/Magpie (GPL-3.0), read at the pinned commits above. This card is the registry's own description of that code.

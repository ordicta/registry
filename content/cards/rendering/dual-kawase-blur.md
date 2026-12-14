---
id: rendering.dual-kawase-blur
title: Dual Kawase blur (dual filtering)
summary: Blur an image cheaply by shrinking it to half size a few times with a five-sample filter, then growing it back with an eight-sample filter, so a very wide blur costs only a handful of texture reads per pixel.
domain: rendering
tags:
  - blur
  - dual-filtering
  - kawase
  - post-processing
  - bandwidth
  - mobile-gpu
status: draft
diagram:
  file: dual-kawase-blur.svg
  alt: "Two sample patterns and a chain of shrinking and growing images. Left, the downsample pattern: a centre sample weighted one half and four diagonal samples half a pixel out, each weighted one eighth. Right, the upsample pattern: four diagonal samples weighted one sixth and four samples along the axes weighted one twelfth. Below, a row of images halves in size three times (full, half, quarter, eighth) and then doubles back to full, with arrows labelled 'down' and 'up', and a note that each pass reads 5 or 8 texels however wide the blur."
demo:
  id: kawase
  animated: true
references:
  - kind: code
    repo: yshui/picom
    commit: 244c795714107402bdc5b95ce82254674c292841
    path: src/backend/gl/blur.c
    lines:
      - 164
      - 216
    sha256: fc63e4509f5bb85bd81b0f80c37da865501d6489d524dec210f60259c61be525
    licence: MPL-2.0 AND MIT (project LICENSE.spdx)
    note: The downsample chain. The first pass reads the window's back buffer; each later pass reads the previous blur texture and draws into the next, smaller one, doubling the scale factor each time and passing one over the source size so offsets are in source pixels.
  - kind: code
    repo: yshui/picom
    commit: 244c795714107402bdc5b95ce82254674c292841
    path: src/backend/gl/blur.c
    lines:
      - 735
      - 752
    sha256: 4da3905e10af0e1068d868e03d7055dd283193d9d3dbf68267ced89f30f940d9
    licence: MPL-2.0 AND MIT (project LICENSE.spdx)
    note: Downsample shader - the centre sample times 4 plus four diagonal samples at half the offset, divided by 8 (centre weight 1/2, corners 1/8 each).
  - kind: code
    repo: yshui/picom
    commit: 244c795714107402bdc5b95ce82254674c292841
    path: src/backend/gl/blur.c
    lines:
      - 786
      - 814
    sha256: 2af031e6e05bb2c664ab8dc4f099f0541f45ba261c8ca00eea3a0f07c3ffcabc
    licence: MPL-2.0 AND MIT (project LICENSE.spdx)
    note: Upsample shader - four samples one offset out along the axes (weight 1) and four diagonal samples at half the offset (weight 2), divided by 12, then multiplied by opacity and the mask.
  - kind: code
    repo: yshui/picom
    commit: 244c795714107402bdc5b95ce82254674c292841
    path: src/backend/gl/blur.c
    lines:
      - 233
      - 257
    sha256: dddfaaa5fa35a64e27563f3bcb1e8bdf215689459d85829c0c7bd5664d275655
    licence: MPL-2.0 AND MIT (project LICENSE.spdx)
    note: The upsample chain runs from the smallest texture back up, halving the scale factor each pass; every pass but the last draws into the next larger blur texture, and the last draws straight into the target.
  - kind: code
    repo: yshui/picom
    commit: 244c795714107402bdc5b95ce82254674c292841
    path: src/backend/backend_common.c
    lines:
      - 270
      - 320
    sha256: d01287ebf42912ac0a5a983ceb0fe1f4b79f391832e2ee09652ce2cf0565c548
    licence: MPL-2.0 (SPDX header in file)
    note: Twenty strength levels map to 1 to 5 iterations and a sample offset in half-pixels; if only a Gaussian radius is given, the first level whose approximate radius reaches it is used; with neither, strength defaults to 5.
  - kind: doc
    title: Marius Bjørge, Bandwidth-Efficient Rendering (SIGGRAPH 2015, Moving Mobile Graphics course, slides)
    url: https://community.arm.com/cfs-file/__key/communityserver-blogs-components-weblogfiles/00-00-00-20-66/siggraph2015_2D00_mmg_2D00_marius_2D00_slides.pdf
related:
  - rendering.mip-chain-bloom
  - rendering.screen-space-ambient-occlusion
  - rendering.aces-filmic-tone-mapping
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

An image on the GPU to blur (a bloom source, a frosted-glass background behind a panel, a depth-of-field input), a render-to-texture setup with bilinear filtering, and a blur strength. The result only needs to look like a wide Gaussian blur, not match it exactly.

## Reference mechanism

Bjørge's slides start from the usual blurs: a 5 x 5 box blur needs 25 samples, or 10 when split into horizontal and vertical passes; a Gaussian is separable the same way; and bilinear filtering can merge pairs of taps so a 9 x 9 Gaussian costs about as much as a 5 x 5. Mixing resolutions (blurring at lower resolution) saves more but gets complicated with separable kernels. Kawase's blur, from a GDC 2003 talk the slides cite, runs a series of passes at increasing sample distances; the comparison first downsamples to 1/16 resolution and then uses distances 0, 1, 2, 3, 4, 4, 5, 6 and 7. Bjørge's "dual filtering" uses two different filters: a downsample filter that reads the centre with weight 1/2 and four diagonal points with weight 1/8 each, and an upsample filter that reads four diagonal points with weight 1/6 and four points along the axes with weight 1/12. Because the image halves at every downsample, the same small pattern covers a wider area each time.

In his comparison, against a 97 x 97 Gaussian reference, dual filtering with 8 passes reached a PSNR (a similarity score, higher is closer) of 49.78 dB and Kawase 50.02 dB. On a Mali-T760 MP8 at 1080p the chart gives 41.9 ms for the Gaussian, 21.4 ms for the box blur, 23.5 ms for a 5 x 5 Gaussian, 4.5 ms for Kawase and 2.8 ms for dual filtering; at 720p 19.2, 9.9, 7.0, 2.8 and 1.7 ms. His summary lists the dual filter blur under bloom.

The picom compositor uses exactly these two patterns to blur what is behind windows. Its downsample loop reads the back buffer first and then each previous texture, drawing into a chain of smaller textures and doubling a scale factor each pass; its shader adds the centre times 4 and four diagonal samples at half the offset, and divides by 8. The upsample loop walks back up the chain; its shader adds four axis samples at one offset and four diagonal samples at half the offset with weight 2, divides by 12, and the last pass writes straight into the target with opacity and a mask. A table of 20 strength levels sets the pass count (1 to 5) and the sample offset; a Gaussian radius from the user's settings is mapped to the first level that reaches it, and the default is level 5.

## Data contract

In: source texture, number of iterations N, sample offset (in half-pixels, as picom's table comment says), a chain of N textures each half the previous size. Out: a blurred image at the source size (or written straight into the target). Every pass reads 5 texels (down) or 8 texels (up) per output pixel.

## Implementation sequence

1. Allocate N render targets, each half the width and height of the one before.
2. Downsample: for i = 0 to N - 1, draw from level i - 1 (the source for i = 0) into level i with the 5-tap filter.
3. Upsample: for i = N - 1 down to 1, draw from level i into level i - 1 with the 8-tap filter; for the last step draw into the output at full size.
4. Pick N and the offset from a strength setting; more iterations widen the blur far more than a larger offset does.
5. Sample with bilinear filtering and clamp to the edge.

## Pitfalls and failure modes

Too large an offset for the level skips texels and can show a grid or ringing pattern; picom's table keeps offsets between 1.25 and 8.50 and adds iterations as strength rises. Odd sizes lose a pixel when halved; keep each level's real size, as picom does, so texel offsets stay correct. Wrap-around sampling at the edges bleeds the opposite side into the blur. Small bright points can shimmer as the camera moves because the downsample drops detail; the mip-chain bloom card covers careful averaging in the first downsample for this. The blur only approximates a Gaussian; picom's table matches strength levels to approximate Gaussian radii.

## Performance notes

Bjørge's measurements above show dual filtering at 2.8 ms against 41.9 ms for the Gaussian at 1080p on a Mali-T760 MP8. Most of the work happens at reduced resolution: the first downsample writes a quarter of the source pixels and each later level a quarter of the one before. No measurements were taken for this card.

## Test vectors

Downsample weights: 4 / 8 = 1/2 for the centre and 1/8 for each of four corners, summing to 1. Upsample weights: 2 / 12 = 1/6 for each of four diagonals and 1/12 for each of four axis samples, summing to 4/6 + 4/12 = 1. Picom level 5 is 2 iterations with offset 4.25; level 20 is 5 iterations with offset 8.50. A 1920 x 1080 source with 3 iterations uses levels of 960 x 540, 480 x 270 and 240 x 135.

## Alternatives

A separable Gaussian with linear-sampling taps (exact, cost grows with radius). The downsample and upsample filters in the mip-chain bloom card. Box blurs repeated a few times. Compute-shader blurs that load a tile into shared memory once.

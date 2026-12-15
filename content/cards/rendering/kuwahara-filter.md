---
id: rendering.kuwahara-filter
title: Kuwahara filter
summary: An edge-preserving smoothing filter that averages each pixel over four corner windows and keeps the one whose colours vary least, turning noise and detail into flat painted patches while leaving outlines sharp.
domain: rendering
tags:
  - post-processing
  - painterly
  - edge-preserving
  - image-filter
  - stylised-rendering
status: draft
diagram:
  file: kuwahara-filter.svg
  alt: "Left, a 7 by 7 grid of pixels split by a sharp boundary: dark on the left, light on the right, with some noise. The centre pixel sits just left of the boundary. Four overlapping square windows, one per corner direction and each sharing the centre pixel, are outlined. The two windows that straddle the boundary have high variance; the upper-left window, all dark, has the lowest variance, so the centre pixel takes that window's mean and the edge stays sharp. Right, the steps from Blender's classic Kuwahara shader."
demo:
  id: kuwahara
  animated: true
references:
  - kind: code
    repo: blender/blender
    commit: 41624226e2de440bcb2ad070f9ec40ec7e997c87
    path: source/blender/compositor/shaders/compositor_kuwahara_classic.glsl
    lines:
      - 26
      - 55
    sha256: ae750409a5e20c89caa058753ed2b7a28a3c33aa3cd18b56b2feda9fa13406df
    licence: GPL-2.0-or-later
    note: For each of four quadrants, sum colour and squared colour over the window toward that corner (a direct loop, or two summed-area tables for large sizes) and divide by the pixel count clipped to the image. Described here, not copied.
  - kind: code
    repo: blender/blender
    commit: 41624226e2de440bcb2ad070f9ec40ec7e997c87
    path: source/blender/compositor/shaders/compositor_kuwahara_classic.glsl
    lines:
      - 58
      - 73
    sha256: 4cbd69acf6d49fc68504303c9a28ed776c94dff8d2a42ffb85ca8ba76f125d34
    licence: GPL-2.0-or-later
    note: Variance per quadrant is mean of squares minus square of mean, summed over red, green and blue; the pixel is written with the mean colour of the quadrant with the smallest variance.
  - kind: doc
    title: Kuwahara, Hachimura, Eiho and Kinoshita, Processing of RI-angiocardiographic images (1976)
    url: https://link.springer.com/chapter/10.1007/978-1-4684-0769-3_13
related:
  - rendering.toon-shading-outlines
  - rendering.depth-aware-bilateral-upsampling
  - rendering.dual-kawase-blur
  - rendering.lut-colour-grading
  - rendering.output-dithering
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Most blurs smear edges along with noise. The Kuwahara filter, first described in 1976 for cleaning up medical images, smooths flat areas but leaves edges crisp, and on rendered frames it gives a painted, brush-stroke look that stylised games and compositors use. For every pixel it looks at four square windows, each reaching from the pixel toward one corner (up-left, up-right, down-left, down-right), and each including the pixel itself. A window that crosses an edge contains two very different colours and so has a high variance (a measure of how spread out the values are); a window that stays on one side has a low variance. The pixel takes the average colour of the calmest window, so it is always averaged with neighbours from its own side of any edge. Inputs: an image and a radius. Output: a filtered image of the same size.

## Reference mechanism

Blender's compositor has a classic Kuwahara compute shader; Blender is GPL, so this card describes it in its own words. For each pixel and each of the four quadrants it works out which way the quadrant extends from the sign pattern of the quadrant index, then the window's lower and upper bounds: the pixel plus up to radius pixels in that direction on each axis, so each window is radius + 1 pixels wide and tall. The bounds are clipped to the image to count how many pixels really lie inside.

It then needs two sums per quadrant: the colours and the squared colours. For small sizes it loops over the window directly, reading zero outside the image. For large sizes it reads both sums from two summed-area tables (images where each pixel holds the total of everything above and to the left of it, so any rectangle's sum costs four reads), which makes the cost independent of the radius. Dividing by the clipped pixel count gives the mean and the mean of squares.

Variance per channel is the mean of squares minus the square of the mean; the shader adds the red, green and blue variances into one number. It picks the quadrant with the smallest total and writes that quadrant's mean colour. The radius can be one value for the whole image or read per pixel from a size input, which lets an artist vary the effect across the frame.

## Data contract

Input: linear RGBA image; radius in pixels, at least 0 (0 returns the input). Output: RGBA image where every pixel is the mean of one (radius + 1)-square window that contains it. Optional inputs: per-pixel radius image; two summed-area tables of colour and colour squared.

## Implementation sequence

1. For each pixel, for each quadrant q of four: direction signs sx, sy = plus or minus 1.
2. Sum colour and colour squared over the (radius + 1) x (radius + 1) window from the pixel toward (sx, sy); or read the sums from summed-area tables.
3. Divide both by the number of in-image pixels in the window.
4. Variance = mean of squares - mean squared, summed over r, g and b.
5. Output the mean colour of the quadrant with the least variance.

## Pitfalls and failure modes

The classic version produces blocky, square-edged patches at large radii, and can flicker when the chosen quadrant changes between frames on noisy or moving input; generalised and anisotropic variants use circular or stretched sectors and soft weights to fix both. Variance from squared sums loses precision in half-float buffers; use 32-bit floats for the sums, especially for summed-area tables of a large image. Where two quadrants tie, small noise decides, which shows as speckle on gradients. Thin lines narrower than a window disappear, because every window around them is mostly background. Running it in sRGB rather than linear colour changes which quadrant looks calmest.

## Performance notes

The direct loop costs four times (radius + 1) squared reads per pixel, which grows quickly. Summed-area tables make it a fixed 16 reads per pixel (four corners, two tables, four quadrants) plus the cost of building the tables once per frame. No timings were taken for this card.

## Test vectors

JavaScript port of the classic filter, run on 15 Dec 2026, with radius 1 (2 x 2 windows) and zero outside the image. A 5 x 5 grey image whose three left columns are 0 and two right columns are 1: the pixel at column 2 (last dark column) stays 0 and the pixel at column 3 (first light column) stays 1, while a 3 x 3 box blur gives 0.333 and 0.667. A 3 x 3 patch (rows 0.2 0.4 0.9 / 0.3 0.5 0.8 / 0.1 0.6 1.0), centre pixel 0.5: the up-left window has mean 0.35 and variance 0.0125, up-right 0.65 and 0.0425, down-left 0.375 and 0.0369, down-right 0.725 and 0.0369, so the output is 0.35.

## Alternatives

Bilateral filtering weights neighbours by both distance and colour difference: smoother results, more tuning. Anisotropic Kuwahara follows the local edge direction for a more brush-like look at higher cost. Median filters remove speckle while keeping edges but do not flatten gradients the same way. A plain box or Kawase blur is cheaper but softens every edge.

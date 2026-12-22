---
id: procedural.void-and-cluster-blue-noise
title: "Void-and-cluster blue noise textures"
summary: Build a small tileable threshold texture whose pixels switch on in an evenly scattered order at every brightness, by repeatedly finding the tightest cluster and the largest gap in a blurred dot pattern.
domain: procedural
tags:
  - blue-noise
  - dithering
  - sampling
  - noise
  - precomputed-texture
status: draft
diagram:
  file: void-and-cluster-blue-noise.svg
  alt: "Left, two 8 by 8 grids. The first has six dots, four of them clumped in a corner; the second shows the same number of dots after four moves, spread out evenly across the wrapping tile. Below, a bar of ranks from 0 to N split into three passes: remove clusters going down from the starting count, fill voids up to half, then work on the empty pixels to the end. Right, the steps in words."
references:
  - kind: code
    repo: gkjohnson/three-gpu-pathtracer
    commit: 0405d9ca8e8d019f4d51daad5a874dd4aafc32f2
    path: src/textures/blueNoise/BlueNoiseGenerator.js
    lines:
      - 33
      - 65
    sha256: 972363e3f33ec438a072da8f9acd05e2b0156f35d668d8f8a90899e24517b525
    licence: MIT
    note: "generate (JavaScript) - scatter the starting pixels, then keep moving one from the tightest cluster to the largest void until a pixel would go back where it came from."
  - kind: code
    repo: gkjohnson/three-gpu-pathtracer
    commit: 0405d9ca8e8d019f4d51daad5a874dd4aafc32f2
    path: src/textures/blueNoise/BlueNoiseGenerator.js
    lines:
      - 68
      - 111
    sha256: 9fe2be93cf72733090c4987ab101d60e24445bbf4e5e2e9e764a3966ce748b47
    licence: MIT
    note: "generate (JavaScript) - the three ranking passes: downwards from the settled pattern, upwards to half full, then on the inverted pattern to the end."
  - kind: code
    repo: gkjohnson/three-gpu-pathtracer
    commit: 0405d9ca8e8d019f4d51daad5a874dd4aafc32f2
    path: src/textures/blueNoise/BlueNoiseSamples.js
    lines:
      - 74
      - 105
    sha256: e706e4b6f4741b448ad2d570a605a96e14dfed5fb6c5011fcfcf710af3da13ec
    licence: MIT
    note: "setSigma (JavaScript) - a precomputed table of Gaussian weights, cut off where the weight reaches about e to the power -10."
  - kind: code
    repo: gkjohnson/three-gpu-pathtracer
    commit: 0405d9ca8e8d019f4d51daad5a874dd4aafc32f2
    path: src/textures/blueNoise/BlueNoiseSamples.js
    lines:
      - 145
      - 178
    sha256: 0c5d2952f5f14d69eb94e191c7599eca69cdba22cfc76825e03f83abf46f027e
    licence: MIT
    note: "updateScore (JavaScript) - adds or subtracts one pixel's Gaussian in the running score map, wrapping round the tile edges."
  - kind: code
    repo: gkjohnson/three-gpu-pathtracer
    commit: 0405d9ca8e8d019f4d51daad5a874dd4aafc32f2
    path: src/textures/BlueNoiseTexture.js
    lines:
      - 47
      - 85
    sha256: 8cc1fb510b9c564ae5fcefe26924dba73c1f7812c6c45eaa409aeb2d0ca72ae6
    licence: MIT
    note: "update (three.js) - runs the generator once per colour channel and stores rank divided by pixel count in a float texture."
  - kind: code
    repo: MomentsInGraphics/BlueNoise
    commit: 03147ffd50f97c500913cf84031b4cfa6648db78
    path: BlueNoise.py
    lines:
      - 34
      - 63
    sha256: 8eee3208621929175c17917d7252a421e9007baed394fb925b143fbff2fac887
    licence: CC0-1.0
    note: "FindLargestVoid and FindTightestCluster (Python) - blur the whole pattern with an uncut Gaussian through a Fourier transform, always treating the rarer value as the points."
  - kind: code
    repo: MomentsInGraphics/BlueNoise
    commit: 03147ffd50f97c500913cf84031b4cfa6648db78
    path: BlueNoise.py
    lines:
      - 90
      - 125
    sha256: 31b86060dcf554a676ec681fd48a5076c5b6264cc1a98081fa851cd2c0bfae80
    licence: CC0-1.0
    note: "GetVoidAndClusterBlueNoise (Python) - the same swap loop and three passes for a tile with any number of dimensions."
  - kind: code
    repo: MomentsInGraphics/BlueNoise
    commit: 03147ffd50f97c500913cf84031b4cfa6648db78
    path: BlueNoise.py
    lines:
      - 391
      - 401
    sha256: ea1c861e347413498405fae49cbce21a9c478b201be3cc9a69867236fe86e254
    licence: CC0-1.0
    note: "UniformToTriangularDistribution (Python) - remaps the evenly spread ranks to a tent-shaped spread from -1 to 1, one pixel at a time."
  - kind: doc
    title: "Robert Ulichney, The void-and-cluster method for dither array generation (1993)"
    url: https://cv.ulichney.com/papers/1993-void-cluster.pdf
related:
  - rendering.output-dithering
  - procedural.poisson-disk-sampling
  - procedural.halton-low-discrepancy
  - rendering.hashed-alpha-testing
  - lighting.path-tracing-progressive
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-22
  review: unreviewed
updated: 2026-12-22
---

## Inputs and assumptions

A tile size (64 by 64 is the default in the three.js version), a blur width called sigma (1.5 pixels in both versions read), the share of pixels to start with (a tenth), and a random generator, which is used only once. The tile is assumed to repeat, so distances wrap round its edges. The work is done offline or at load time and the result is read as a texture. Two implementations were read: a JavaScript one inside a three.js path tracer, and a Python one written for tiles of any dimension.

"Blue" noise is noise with little slow variation: neighbouring values differ strongly, but any patch of a few pixels averages close to the same value. The eye blurs fine grain more easily than blotches, so blue noise hides rounding and sampling errors better than plain random values, which are called white noise.

## Reference mechanism

The output gives every pixel a different rank from 0 to N - 1, where N is the pixel count. Comparing the ranks with a threshold turns on a chosen share of the pixels. The aim is an order in which the pixels that are on look evenly scattered whatever the threshold is.

Crowding is measured with a blur. Each pixel that is on adds a small Gaussian bump to a score map. The pixel that is on with the highest score sits in the tightest cluster. The pixel that is off with the lowest score sits in the middle of the largest void.

First comes a starting pattern. A tenth of the pixels are switched on at random, then the one in the tightest cluster is moved to the largest void, over and over. The loop ends when the pixel just taken out would go straight back, which means no move helps any more.

Ranking then takes three passes. The first copies the settled pattern and removes the tightest cluster each time, giving out ranks downwards from the starting count to 0. The second returns to the settled pattern and fills the largest void each time, counting upwards until half the pixels are on. In the last half the pixels that are off are the rare ones, so the third pass swaps the roles: it scores the empty pixels and takes away the most crowded one each time, until none are left.

The two programs differ in how they keep the score. The JavaScript one keeps a running map and only touches a 15 by 15 square around each changed pixel, because its Gaussian is cut off where it becomes tiny. The Python one blurs the entire pattern again for every step through a Fourier transform, since its author did not want even a tiny difference to alter the ranking.

## Data contract

In: tile width and height, sigma, starting share (above 0 and below one half), seed. Out: an integer per pixel, each value from 0 to N - 1 exactly once, so every brightness is equally common. As a texture value, use (rank + 0.5) / N to centre it; the three.js code stores rank / N, whose average falls half a rank short of 0.5. The texture is read by whole pixel position modulo the tile size, with nearest filtering and repeat wrapping.

## Implementation sequence

1. Build a table of Gaussian weights for sigma 1.5.
2. Switch on a tenth of the pixels at random and add their bumps to the score map, wrapping at the edges.
3. Move the tightest cluster to the largest void until nothing changes, then save the pattern and its scores.
4. First pass: remove clusters, ranking down to 0.
5. Second pass: restore the saved pattern and fill voids, ranking up to N / 2.
6. Third pass: invert the pattern, rebuild the scores, and remove clusters while ranking up to N - 1.
7. Check that every rank occurs once, then store the tile.
8. In the shader, compare or offset by the tile value at the pixel's screen position.

## Pitfalls and failure modes

Forgetting to wrap the blur leaves a visible seam when the tile repeats. Linear filtering, mipmaps, lossy compression and scaling all average neighbours, which removes the very property the texture was made for. An sRGB texture format bends the values, so the tile should be read as plain data.

Too few starting pixels give an ordered pattern. The extreme case is shown in the test vectors: one starting pixel on an 8 by 8 tile reproduces the well-known Bayer matrix, cross-hatching included.

Ties are common in symmetric patterns, so different scan orders or number precision give different, equally valid tiles. A score map that is added to and subtracted from thousands of times in 32-bit floats also gathers rounding error. A test should check the properties of a tile, not compare it byte for byte with another program's.

Values are evenly spread between neighbours in the tile, not between frames. Showing the same tile every frame leaves a fixed grain, and shifting it at random each frame gives plain white noise over time. For several independent values per pixel, both programs generate a separate tile for each channel; copying one tile into all channels makes the choices move together.

The Python file uses number type names that newer NumPy releases have removed, so it needs small edits to run there.

## Performance notes

Reading the tile costs one texture fetch. Building it is the slow part: each of the N ranks needs a scan of all N pixels, so doubling the side of the tile means about sixteen times the scanning. The Python version pays for whole-tile transforms at every step instead. A separate JavaScript port written for this card, with an uncut wrapped Gaussian, built one 64 by 64 tile in about 0.16 seconds in Node on an Apple M2 Max; it was a single run, not a benchmark. Larger tiles are better stored as files.

## Test vectors

Computed on 22 Dec 2026 with that separate port (sigma 1.5, uncut wrapped Gaussian, 64-bit floats, ties within one billionth go to the first pixel in reading order).

- 8 by 8, only pixel (0, 0) on at the start: the first two rows of ranks are 0 32 8 40 2 34 10 42 and 48 16 56 24 50 18 58 26. All 64 ranks equal the 8 by 8 Bayer matrix.
- 8 by 8, starting with (0,0), (1,0), (0,1), (1,1), (3,3) and (4,4): four moves, settling at (1,0), (5,0), (7,2), (3,3), (7,5) and (3,6).
- 64 by 64, a tenth on, one seed: all 4,096 ranks occur once. With a quarter of the pixels on, the share that is on in each 4 by 4 window strays from 0.25 by 0.050 (root mean square), against 0.111 for a random order. At a tenth on, the closest two pixels are 2 apart, against 1 for the random order.
- Same tile: average power at 8 cycles per tile or lower, excluding the constant part, is 0.0004 of the overall average, against 1.04 for the random order.

## Alternatives

A Bayer matrix, which needs no texture and has even less error in small blocks but shows a grid. Interleaved gradient noise, a one-line formula for screen positions. White noise from a hash, the simplest and the blotchiest. Low-discrepancy sequences such as Halton, which spread samples well over time at one pixel. Poisson disk sampling, when the need is a set of points and not a value for every pixel. Tiles in three dimensions, which the Python version can also build, though a flat slice of one is not the same as a tile made in two.

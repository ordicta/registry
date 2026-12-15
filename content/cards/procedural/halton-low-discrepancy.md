---
id: procedural.halton-low-discrepancy
title: Halton low-discrepancy sequences
summary: Spread sample points evenly by writing the sample index in a prime base and mirroring its digits after the point (the radical inverse), one prime per dimension, with optional digit scrambling; used for jitter and sampling.
domain: procedural
tags:
  - sampling
  - quasi-random
  - jitter
  - halton
  - radical-inverse
status: draft
diagram:
  file: halton-low-discrepancy.svg
  alt: "Left, two squares with 64 points each. In the first the points are random: some clump together and some patches are empty. In the second the points are the first 64 Halton points in bases 2 and 3: they spread evenly, with no clumps and no big gaps. Below, a worked example of the radical inverse: the index 6 is written in base 2 as 110, its digits are mirrored after the point to give 0.011 in base 2, which is 0.375. Right, the steps pbrt follows to make a Halton coordinate."
demo:
  id: halton
  animated: true
references:
  - kind: code
    repo: mmp/pbrt-v4
    commit: 20e41fd83789f12550e2c31b2047898c9e20e46c
    path: src/pbrt/util/lowdiscrepancy.h
    lines:
      - 86
      - 102
    sha256: a48f6068abd0917c160a3f16305aa8ece2bde1c4e16ce59ad90b9523cb9d75c9
    licence: Apache-2.0
    note: Radical inverse - look up the prime for the dimension, peel digits off the index with divide and remainder, build the reversed number and the matching power of 1/base, stop before the reversed value could overflow, and cap the result just below 1.
  - kind: code
    repo: mmp/pbrt-v4
    commit: 20e41fd83789f12550e2c31b2047898c9e20e46c
    path: src/pbrt/util/lowdiscrepancy.h
    lines:
      - 115
      - 134
    sha256: 4adca2771fc1ba1bb269ab0b4cfcff5b8d422db531eed461b43d0499122c18ef
    licence: Apache-2.0
    note: Scrambled radical inverse - the same digit loop, but every digit goes through a per-position permutation table, and the loop runs for every digit position the floating-point result can hold, so leading zero digits are permuted too.
  - kind: code
    repo: mmp/pbrt-v4
    commit: 20e41fd83789f12550e2c31b2047898c9e20e46c
    path: src/pbrt/util/lowdiscrepancy.h
    lines:
      - 30
      - 49
    sha256: 2dd1fa56e99eda46f32a5c96792529d34cb958e54635d93bde211bc347d8fd06
    licence: Apache-2.0
    note: Digit permutation tables - count how many base-b digits a float can resolve, then build one random permutation of 0..b-1 per digit position from a hash of the base, the position and a seed.
  - kind: code
    repo: mmp/pbrt-v4
    commit: 20e41fd83789f12550e2c31b2047898c9e20e46c
    path: src/pbrt/samplers.h
    lines:
      - 74
      - 93
    sha256: 240d98eda5c556d8b7f2d732046b304b9b8f2a36735cd894edb6ec791e720c4e
    licence: Apache-2.0
    note: Using it as a sampler - each 1D or 2D request takes the next dimension(s), wrapping back to dimension 2 when the prime table runs out; the pixel position uses dimensions 0 and 1 (bases 2 and 3).
  - kind: code
    repo: mmp/pbrt-v4
    commit: 20e41fd83789f12550e2c31b2047898c9e20e46c
    path: src/pbrt/samplers.h
    lines:
      - 119
      - 130
    sha256: 121d9df0a95e1e580f8a91d9bb6117079140da931e70731ad8aa572c2d4e3dcc
    licence: Apache-2.0
    note: Choosing the randomisation - plain radical inverse, permuted digits, or Owen scrambling hashed from the dimension.
  - kind: doc
    title: Physically Based Rendering, 4th edition, The Halton Sampler (Pharr, Jakob and Humphreys)
    url: https://pbr-book.org/4ed/Sampling_and_Reconstruction/Halton_Sampler
related:
  - rendering.temporal-antialiasing
  - procedural.poisson-disk-sampling
  - procedural.pcg-random
  - lighting.path-tracing-progressive
  - rendering.upscaling-reactive-mask
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Plain random numbers clump: throw 64 random dots into a square and some will sit almost on top of each other while other patches stay empty. A low-discrepancy sequence places points so that every region gets close to its fair share, even for a short run of points, while still not forming a regular grid. Games use this for the sub-pixel camera jitter in temporal anti-aliasing and upscalers, for sample directions in ambient occlusion or reflections, and for spreading props or stars evenly. The Halton sequence is the simplest of these. Inputs: a sample index (a whole number counting up from 0 or 1) and a dimension number. Output: a value in [0, 1) for that dimension; a 2D point uses two dimensions. It assumes each dimension gets a different prime base.

## Reference mechanism

The building block is the radical inverse. Write the index in a base, for example 6 in base 2 is 110. Then mirror the digits around the decimal point: 0.011 in base 2, which is 1/4 + 1/8 = 0.375. Counting 1, 2, 3, 4 in base 2 gives 0.5, 0.25, 0.75, 0.125: each new point lands in the biggest gap left so far. pbrt's RadicalInverse does this with whole numbers. It looks up the prime for the dimension, then repeatedly takes the remainder after dividing by the base (the lowest digit), appends it to a reversed number, divides the index by the base, and multiplies a running scale by 1/base. The result is the reversed number times the scale, capped just below 1. It stops early if appending another digit could overflow a 64-bit integer.

A Halton point uses the radical inverse in base 2 for the first coordinate, base 3 for the second, base 5 for the third and so on. Because the bases share no factors, the coordinates do not repeat in step. pbrt's HaltonSampler maps pixel position to dimensions 0 and 1, then hands out dimensions from 2 upwards for every other random choice, wrapping when its prime table runs out.

Large primes have a weakness: the first few points in base 29 and base 31 are 1/29, 2/29, ... and 1/31, 2/31, ..., which lie on a straight line. pbrt fixes this by scrambling. For each base it builds one random reordering of the digits 0 to b-1 per digit position, seeded by a hash, and its ScrambledRadicalInverse passes every digit through that table. It keeps going for every digit a floating-point number can hold, so even the zero digits above the index's top digit are reordered. The sequence stays evenly spread, but the lines are broken up. pbrt also offers Owen scrambling, which hashes each digit with the digits before it.

## Data contract

Inputs: index (unsigned integer), dimension (picks the prime), optional seed for the permutation tables. Output: a float in [0, 1). Permutation tables: one entry per digit value per digit position per base. A sampler adds a current dimension counter that advances by one per 1D request and by two per 2D request.

## Implementation sequence

1. Keep a table of the first primes: 2, 3, 5, 7, 11, 13 and so on.
2. Radical inverse: reversed = 0, scale = 1; while the index is not 0, digit = index mod base, reversed = reversed x base + digit, scale = scale / base, index = index / base (whole-number division).
3. Return reversed x scale, capped just below 1.
4. Point i in 2D: (radical inverse of i in base 2, radical inverse of i in base 3).
5. For more dimensions, give each its own next prime.
6. For high dimensions, build seeded digit permutations per base and per digit position, and pass each digit through them, including the leading zeros.
7. For camera jitter, take point (frame mod N) of a short sequence such as the first 8 or 16 points in bases 2 and 3, and shift it to the range -0.5 to 0.5 of a pixel.

## Pitfalls and failure modes

Index 0 gives 0 in every dimension, the corner point, so jitter tables often start at index 1. Unscrambled high bases give visible stripes and lines, and pairs of nearby primes are the worst. Reusing the same dimension for two different choices (for example light choice and reflection direction) makes them move in lockstep and shows as structured artefacts; every choice needs its own dimension. The evenness only holds over a run of consecutive indices, so skipping or reordering indices loses it. In TAA, a jitter sequence that is too long converges slowly after the camera moves, and one that is too short leaves a visible repeating pattern, so the loop length is a tuning choice. Floating-point output must stay below 1, or a later floor() can index past the end of a table.

## Performance notes

One coordinate costs one divide and remainder per digit, about log base b of the index digits: 10 steps for a 1000th point in base 2, fewer for larger bases. The scrambled version always runs for the full digit count a float can resolve, so it costs more per call, plus the memory for one table per base. No timings were taken for this card.

## Test vectors

JavaScript port of the radical inverse, run on 15 Dec 2026. Base 2, indices 1 to 8: 0.5, 0.25, 0.75, 0.125, 0.625, 0.375, 0.875, 0.0625. Base 3, indices 1 to 8: 0.3333, 0.6667, 0.1111, 0.4444, 0.7778, 0.2222, 0.5556, 0.8889. Base 5, indices 1 to 5: 0.2, 0.4, 0.6, 0.8, 0.04. Bases 29 and 31, indices 1 to 5: (0.0345, 0.0323), (0.069, 0.0645), (0.1034, 0.0968), (0.1379, 0.129), (0.1724, 0.1613), all on one straight line through the origin. 256 points in bases 2 and 3 (indices 1 to 256) dropped into an 8 x 8 grid of cells: every cell got between 3 and 5 points; 256 points from a seeded mulberry32 generator (seed 7) gave between 1 and 9 points per cell.

## Alternatives

Sobol sequences: also low discrepancy, built from base-2 bit operations, usually better behaved in many dimensions; pbrt-v4 has Sobol-based samplers too. The R2 sequence (golden-ratio steps): one multiply-add per point, very even in 2D. Blue noise textures: even per pixel across the screen rather than over time, good for dithering. Stratified jitter: split the square into a grid and pick one random point per cell, simple when the sample count is known in advance. Poisson disk sampling (see that card): points with a guaranteed minimum distance, better for placing objects.

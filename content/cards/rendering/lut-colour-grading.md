---
id: rendering.lut-colour-grading
title: Colour grading with 3D lookup tables
summary: Apply a whole colour grade in one texture read, where each pixel's red, green and blue are coordinates into a small cube of pre-computed output colours, and the GPU blends between the nearest stored entries.
domain: rendering
tags:
  - colour-grading
  - lut
  - post-processing
  - 3d-texture
  - cube-file
status: draft
diagram:
  file: lut-colour-grading.svg
  alt: Left, a pixel's colour (r, g, b) used as a position inside a cube of stored colours, with the eight nearest lattice points that trilinear filtering blends. Below, a strip of five texels showing that texture coordinate 0 is the outer edge of the first texel, and that the shader moves inputs 0 and 1 to the first and last texel centres with uvw = 0.5/N + rgb x (1 - 1/N). Right, three.js's steps from loading a .cube file to mixing the graded colour by intensity.
demo:
  id: lut
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/postprocessing/LUTPass.js
    lines:
      - 37
      - 53
    sha256: bd3e1ab08cd9aeeeccc51e0ccd1dfe4571df7c739215fe84197232aeb30cd226
    licence: MIT
    note: The lookup - shrink the colour into the range between the first and last texel centres, read the 3D texture with filtering, keep the original alpha and mix by intensity.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/postprocessing/LUTPass.js
    lines:
      - 99
      - 116
    sha256: 36bb51f0240acb0339ab51e8d6863c5ebd1bdbeced06aa59bb18226db15be49b
    licence: MIT
    note: Setting a LUT copies its width into the lutSize uniform the shader uses for the half-texel inset.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/loaders/LUTCubeLoader.js
    lines:
      - 110
      - 168
    sha256: 6d6a6f8a75b9f20a74f5d9be7c616a8545ef7bed976610b8d99fb3cedd4668dd
    licence: MIT
    note: Parsing a .cube file - LUT_3D_SIZE, optional DOMAIN_MIN and DOMAIN_MAX, then every data line in file order into RGBA, as bytes (x 255) or floats.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/loaders/LUTCubeLoader.js
    lines:
      - 170
      - 182
    sha256: 2beb60fd6b7ee08ad10487a762047e0199b5ba8b42bad0cd82d2d84c92112e9f
    licence: MIT
    note: The texture - a size x size x size 3D texture with linear filtering, clamped edges and no mipmaps.
  - kind: doc
    title: GPU Gems 2, Chapter 24 - Using Lookup Tables to Accelerate Color Transformations (NVIDIA)
    url: https://developer.nvidia.com/gpugems/gpugems2/part-iii-high-quality-rendering/chapter-24-using-lookup-tables-accelerate-color
related:
  - rendering.aces-filmic-tone-mapping
  - rendering.oklab-colour-space
  - rendering.mip-chain-bloom
  - rendering.fxaa
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "Alpha, which is carried over from the input. The table only supplies red, green and blue."
  - "The stored table. Fading a grade in or out changes the mix with the ungraded colour, not the entries."
---

## Inputs and assumptions

A finished frame with colours in the 0 to 1 range (usually after tone mapping), and a grade made elsewhere: a colourist adjusts a reference image in an editing tool and exports the change as a lookup table, often a .cube text file. A 3D lookup table (LUT) is a small cube of colours, for example 33 x 33 x 33 entries. The entry at position (r, g, b) holds the colour that input (r, g, b) should become. Any colour change that depends only on the pixel's own colour can be stored this way, however complicated it was to make: curves, hue shifts, a film emulation. Changes that depend on neighbouring pixels (blur, sharpening, vignettes) cannot.

## Reference mechanism

At run time the grade costs one texture read per pixel. The pixel's red, green and blue become the three texture coordinates into the cube, and the GPU's trilinear filtering blends the eight nearest entries, so colours that fall between the stored points get a smooth in-between answer. GPU Gems 2 (chapter 24) describes this approach and notes that small cubes such as 32 on a side are usually enough, because most grades change slowly across colour space.

three.js's LUTPass is a full-screen pass that does exactly this. One detail matters: the first entry of the cube should be read for input 0 and the last entry for input 1, but texture coordinate 0 is the outer edge of the first texel, not its centre. The shader therefore squeezes the colour into the range from half a texel to one minus half a texel (half texel = 0.5 / size). Without that inset the in-between colours are slightly wrong, because the filter blends towards the wrong neighbours. The result keeps the original alpha and is mixed with the ungraded colour by an intensity value, so a grade can be faded in and out.

three.js's LUTCubeLoader reads the .cube format: a LUT_3D_SIZE line, optional DOMAIN_MIN and DOMAIN_MAX lines, and then one line of three numbers per entry. It writes the entries in file order into a size x size x size 3D texture, so the texture's first axis follows red, the second green and the third blue, matching the order the shader uses. The texture uses linear filtering, clamps at the edges and has no mipmaps.

## Data contract

Input: colour texture with values in 0..1 and the LUT size N. LUT: an N x N x N RGBA 3D texture, red along x, green along y, blue along z; 8-bit (the loader's default) or 32-bit float (after setType). Per pixel: uvw = 0.5 / N + rgb x (1 - 1 / N); graded = texture(lut, uvw).rgb; out = mix(original, graded with original alpha, intensity). The loader returns the title, size, domain minimum and maximum and the texture; LUTPass itself reads only the texture and its width.

## Implementation sequence

1. Grade a reference image in a colour tool and export a .cube file (or build the cube in code by running a grading function on every entry).
2. Load it into an N x N x N 3D texture with linear filtering and clamp-to-edge wrapping.
3. Place the pass after tone mapping, where colours are in 0..1 and in the encoding the LUT was made for.
4. For each pixel, inset the colour by half a texel at both ends and read the cube once.
5. Mix with the ungraded colour by an intensity value to fade between grades; two LUT reads with a mix gives a cross-fade between two looks.
6. Check with an identity cube (entry i holds i / (N - 1)) that the pass leaves the image unchanged.

## Pitfalls and failure modes

Leaving out the half-texel inset shifts mid-tones slightly and is easy to miss on photos; the identity test catches it (see test vectors). A LUT is made for one input encoding: feeding linear values into a cube authored for gamma-encoded input, or the reverse, shifts the whole grade. Values above 1 are clamped at the cube's edge, so grading before tone mapping loses highlights unless the cube is built for a wider input range with a shaper curve. DOMAIN_MIN and DOMAIN_MAX are parsed by the loader but LUTPass does not use them, so a file with a domain other than 0..1 will be read as if it were 0..1. The loader's default 8-bit storage can band on steep grades; float storage avoids that at four times the memory.

## Performance notes

One filtered 3D texture read per pixel, plus one 2D read of the frame. A 33-entry cube is 35,937 entries: 143,748 bytes in 8-bit RGBA, 574,992 bytes in float RGBA. Cost does not depend on how complicated the grade was. No timings were taken for this card.

## Test vectors

Worked from the cited lines on 14 Dec 2026, with an identity cube of size 33 (entry i holds i / 32). Input 0 maps to texture coordinate 0.5 / 33 = 0.01515, the centre of the first texel; input 1 maps to 32.5 / 33 = 0.98485, the centre of the last; input 0.5 maps to 0.5, the centre of texel 16, which holds 0.5. Input 0.25 with the inset lands on texel coordinate 8.5, the centre of texel 8, so the output is 8 / 32 = 0.25. Without the inset it lands on 8.25, three quarters of the way from texel 7's centre to texel 8's, giving 7.75 / 32 = 0.2422, a visible error on an identity grade. Intensity 0.4 with input 0.2 and graded 0.7 gives 0.2 + 0.4 x 0.5 = 0.4.

## Alternatives

Analytic grading in the shader (lift, gamma and gain, saturation, curves as functions): no texture, but every new look needs code. 2D strip LUTs (the cube's slices laid out side by side in one 2D texture) for platforms without 3D textures, which need two reads and a manual blend between slices. 1D curves per channel, which are cheaper but cannot mix channels, so they cannot do hue shifts. Grading in a perceptual space such as Oklab for edits that should keep lightness steady.

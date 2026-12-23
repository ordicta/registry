---
id: rendering.output-dithering
title: Output dithering against banding
summary: Adds about one level of per-pixel noise just before a frame is rounded to 8 bits, so smooth gradients such as skies round up in some pixels and down in others, turning bands into fine grain that averages to the true colour.
domain: rendering
tags:
  - dithering
  - banding
  - quantisation
  - post-processing
  - noise
status: draft
diagram:
  file: output-dithering.svg
  alt: "Left top, a strip of pixels whose true value 76.5 lies between two 8-bit levels: without dithering every pixel rounds to 77, a flat band; with triangular noise of up to one level added first, pixels land on 76 or 77 (sometimes 75 or 78) and average 76.5. Left bottom, the flat shape of uniform noise and the tent shape of triangular noise, which gives the same grain at every brightness. Right, Filament's steps from the final colour to the 8-bit target."
demo:
  id: dither
  animated: true
references:
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/inline_dithering.fs
    lines:
      - 46
      - 59
    sha256: 93299f66832d4f9615939a0d168a0cd8f39689f25933ed7592409ec4240dfd76
    licence: Apache-2.0
    note: The default operator - triangle noise from the pixel's normalised position, nudged by a per-frame value, in the range -1 to 1, divided by 255 and added to all four channels; credits Gjøl 2016.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/inline_dithering.fs
    lines:
      - 18
      - 27
    sha256: 40b6ffe3921b3d729c9bbcd351627ed6b9a3b951307a78106ef9c597fe2c708e
    licence: Apache-2.0
    note: Triangle noise - a hash of the position, then the sum of two pseudo-random fractions minus one, which gives a tent-shaped spread from -1 to 1.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/inline_dithering.fs
    lines:
      - 33
      - 44
    sha256: 2cf6e87e9ab92347826f9d561ce48f4a808f070b7445bd133a58c62257949eaa
    licence: Apache-2.0
    note: Alternative operator - interleaved gradient noise from window coordinates, shifted to -0.5 to 0.5 and divided by 255; credits Jimenez 2014.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/inline_dithering.fs
    lines:
      - 61
      - 71
    sha256: 80639393a87588eba7b74ddacd42941b80a3e6a0ab44d7921750de7ebfed6c7d
    licence: Apache-2.0
    note: Alternative operator - a different uniform noise value per colour channel from one dot product and three moduli, leaving alpha alone; credits Vlachos 2016.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/inline_dithering.fs
    lines:
      - 95
      - 112
    sha256: 02b62e3aada153d965e64c17c5b60d6796d1a9e6d6a90f633c73963e1d8cb5f4
    licence: Apache-2.0
    note: The dispatch and its contract - input already in the final colour space, an 8-bit target assumed, and alpha dithered too because the output is premultiplied.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: filament/src/materials/colorGrading/colorGrading.mat
    lines:
      - 169
      - 176
    sha256: 5121c0de7a0a0223c3bb740ae8e7707f51e5e432397bd95a9e59ae241a45f8d5
    licence: Apache-2.0
    note: Where it runs - the very end of the colour grading pass, after the grade and the premultiply, when dithering is switched on.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: filament/include/filament/Options.h
    lines:
      - 737
      - 744
    sha256: 61ddb1c41122f3fe12f4dca5bd437c4ac4e70b1bd478db82d3470a4ce6b7930a
    licence: Apache-2.0
    note: The public setting - none or temporal dithering, temporal being the default.
  - kind: doc
    title: Mikkel Gjøl, Banding in Games - A Noisy Rant (Playdead, revision 5)
    url: https://loopit.dk/banding_in_games.pdf
related:
  - rendering.aces-filmic-tone-mapping
  - rendering.lut-colour-grading
  - rendering.mip-chain-bloom
  - rendering.exponential-height-fog
  - rendering.hashed-alpha-testing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "Tone mapping, grading and display encoding, which must all be finished before the noise is added."
  - "The noise size, which is set for an 8-bit target. Change it only when the output's bit depth changes."
---

## Inputs and assumptions

The final colour of each pixel, already tone mapped, graded and converted to the display's colour encoding (for example sRGB), held at higher precision than the output; the pixel's screen position; a number that changes every frame; and an output buffer with 8 bits per channel (256 levels). The method assumes the banding comes from that last rounding to 256 levels, not from low precision earlier in the pipeline, and that fine noise of about one level is less objectionable than visible steps.

## Reference mechanism

A slow gradient, such as a dusk sky or fog fading with distance, can change by less than one 8-bit level over dozens of pixels. Rounding sends all of those pixels to the same level, then suddenly to the next, so the eye sees flat bands with edges between them, even though the shader computed a smooth ramp. Dithering adds a small random offset to each pixel before the rounding. A pixel whose true value is 76.5 then rounds to 76 in some places and 77 in others, about half of each, so neighbouring pixels average out to the true value and the bands become an even grain. Changing the noise each frame lets the eye average over time too.

The shape of the noise matters. Mikkel Gjøl's Playdead talk compares distributions: uniform noise works, but how visible the grain is depends on where the true value falls between two levels, so the grain itself forms faint bands. Triangular noise, the sum of two uniform random numbers with a tent-shaped spread, does not have that "noise modulation", so the grain looks the same everywhere. His notes add that GPUs round to the nearest level, so the noise should span -1 to 1 levels, and that near pure black and white the noise is clipped on one side, which slightly shifts the average there.

Filament follows that talk by default. At the end of its colour grading pass, after the colour is graded, encoded and premultiplied by alpha, it computes triangle noise from the pixel's position (scaled to 0..1 over the viewport and nudged by the per-frame value), giving a number from -1 to 1, divides it by 255 and adds it to red, green, blue and alpha. Two other operators are in the same file: Jimenez's interleaved gradient noise (uniform, half a level either way) and Vlachos's per-channel noise from his VR rendering talk, which uses a different value for each colour channel. The public setting is just none or temporal, temporal being the default.

## Data contract

Input: rgba in the final encoding (0..1, high precision), pixel coordinate (x, y), viewport size, per-frame value t in 0..1. uv = (x, y) / viewport + 0.07 x t. n = fract(uv x (5.3987, 5.4421)); n += dot(n.yx, n.xy + (21.5351, 14.3137)); xy = n.x x n.y; noise = fract(xy x 95.4307) + fract(xy x 75.04961) - 1, in [-1, 1). Output: rgba + noise / 255, written to the 8-bit target, which rounds to the nearest level.

## Implementation sequence

1. Keep the frame in a high-precision buffer (16-bit float or better) until the very last pass.
2. Do tone mapping, grading and the conversion to the display encoding first; dither only the final values.
3. In that last pass, compute a per-pixel noise value with a triangular spread of about -1 to 1 levels.
4. Vary the noise every frame with a per-frame offset.
5. Add noise / 255 (for an 8-bit target) to every channel, including alpha if the output is premultiplied.
6. Write to the 8-bit target and compare gradients with and without the dither.

## Pitfalls and failure modes

Dithering before the conversion to sRGB, or before grading, puts the noise at the wrong scale: dark areas get too much or too little. Banding introduced earlier, for example by an 8-bit intermediate texture or a low-precision lookup table, is not fixed by dithering only the output. The noise amount must match the target: 1/255 is right for 8 bits, but a 10-bit display needs 1/1023, and too much noise looks like film grain. Near black and white the noise is clipped on one side, so the average drifts slightly, as Gjøl's notes point out. Noise that is the same every frame can look like a dirty screen; noise that changes every frame without temporal filtering can shimmer in very dark scenes. Filament's code notes it uses the viewport size where the buffer size would be more correct.

## Performance notes

A handful of multiplies, two fract calls and one add per pixel in a pass that already runs, so the cost is close to zero. No timings were taken for this card.

## Test vectors

Computed on 14 Dec 2026 from the cited triangle noise over a 256 x 256 viewport (pixel centres, per-frame value 0): the noise ranges from -0.999 to 0.996, and its four quarter-ranges hold 8,308, 24,509, 24,687 and 8,032 of the 65,536 pixels, close to the 1 : 3 : 3 : 1 split of a tent shape. A flat input of 0.3 (76.5 levels) without dithering rounds to 77 everywhere; with dithering the rounded pixels average 76.4993. Triangle noise at uv (0, 0): -1; (0.25, 0.5): 0.158999; (0.5, 0.5): -0.593614.

## Alternatives

Higher-precision output, such as 10-bit swap chains, which reduces but does not remove banding. Blue-noise textures, which push the grain to high frequencies so it is less visible. Ordered (Bayer) dithering, which is cheap and stable but forms a visible pattern. Error diffusion, as used for printing, which needs neighbouring pixels and does not fit a single pixel shader pass. Adding grain on purpose as an art choice.

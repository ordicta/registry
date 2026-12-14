---
id: rendering.oklab-colour-space
title: Oklab perceptual colour space
summary: Convert colours into Oklab, where lightness, chroma and hue line up with what people see, so gradients, palettes, colour blends and saturation changes look even instead of drifting in hue or brightness.
domain: rendering
tags:
  - colour
  - gradients
  - palettes
  - perceptual
  - colour-space
status: draft
diagram:
  file: oklab-colour-space.svg
  alt: "Top left, the conversion pipeline as boxes: sRGB, undo the sRGB curve to linear light, a 3 by 3 matrix to XYZ, a matrix to cone-like LMS, a cube root on each channel, then a second matrix to L, a and b. Under it, polar form: chroma C is the length of (a, b) and hue h is its angle. Bottom left, two gradients from blue to white: blending in sRGB passes through purple, blending in Oklab keeps the blue hue. Right, the steps from color.js and the note that the blend's middle can land slightly outside sRGB and must be clipped."
demo:
  id: oklab
  animated: true
references:
  - kind: code
    repo: color-js/color.js
    commit: 50cffdd9b4335cd0ed1a3f583403627f98757f7d
    path: src/spaces/oklab.js
    lines:
      - 14
      - 37
    sha256: f8c45b5693cb0a5783e96bc44f1ae9d39f5d518b15e58c16cf34c44f566d0403
    licence: MIT
    note: The four matrices - XYZ (D65) to LMS, its inverse, LMS to Lab and its inverse - recalculated for a consistent reference white.
  - kind: code
    repo: color-js/color.js
    commit: 50cffdd9b4335cd0ed1a3f583403627f98757f7d
    path: src/spaces/oklab.js
    lines:
      - 59
      - 80
    sha256: 2f94a0d58135fe7873aa1471a7b77131ac299991a912b9c53f7120b8d1691db8
    licence: MIT
    note: fromBase and toBase. XYZ to LMS, cube root of each channel, matrix to Lab; the reverse cubes the LMS values.
  - kind: code
    repo: color-js/color.js
    commit: 50cffdd9b4335cd0ed1a3f583403627f98757f7d
    path: src/spaces/srgb.js
    lines:
      - 15
      - 44
    sha256: dabd9d99f108b1b7ea158bca46651b960273cb1319c23530f5fa2220c4734474
    licence: MIT
    note: sRGB transfer curve both ways - linear segment below 0.0031308 (0.04045 encoded), 1.055 x^(1/2.4) - 0.055 above - mirrored for negative values.
  - kind: code
    repo: color-js/color.js
    commit: 50cffdd9b4335cd0ed1a3f583403627f98757f7d
    path: src/spaces/lch.js
    lines:
      - 26
      - 42
    sha256: 62d363998c7298fb349cb6fb7953e94ac4831e81e8bb7d1d58d011e44d2be56e
    licence: MIT
    note: Polar form shared by LCh and OkLCh - C = sqrt(a^2 + b^2), h = atan2(b, a) in degrees, and hue set to none for near-grey colours.
  - kind: doc
    title: Ottosson, A perceptual color space for image processing (introducing Oklab, 2020)
    url: https://bottosson.github.io/posts/oklab/
related:
  - rendering.aces-filmic-tone-mapping
  - rendering.pbr-brdf
  - procedural.fractal-noise
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

Colours in sRGB (or linear RGB) with a D65 white, which is what most screens, textures and UI colours use. Typical game uses: generating palettes for procedural art, sky and fog gradients, health-bar and heat-map ramps, tinting and desaturating sprites, colour pickers, and keeping UI colours at matched brightness. It is a colour-handling tool, not a lighting model: lighting maths stays in linear RGB.

## Reference mechanism

RGB values do not match how people see colour. Blending two colours in RGB, or stepping hue in HSV, gives uneven results: Ottosson's post shows an HSV hue sweep at constant value and saturation in which yellow, magenta and cyan look much lighter than red and blue, and notes that blending white with blue drifts towards purple in CIELAB, CIELUV and HSV. He designed Oklab to predict perceived lightness, chroma and hue well while staying simple and numerically well behaved. It uses a D65 white, and its coordinates are L (lightness), a (green to red) and b (blue to yellow). The polar form uses chroma C = sqrt(a^2 + b^2) and hue h = atan2(b, a).

color.js implements the conversion from XYZ (D65). One 3 x 3 matrix maps XYZ to approximate cone responses (LMS), each channel goes through a cube root, and a second matrix maps the result to L, a and b. The way back multiplies by the inverse matrix, cubes each channel and applies the inverse of the first matrix. From sRGB the full path is: undo the sRGB transfer curve (a linear segment near black and a 2.4 power curve above it) to get linear light, convert linear RGB to XYZ, then the steps above. Its LCh code turns (a, b) into chroma and hue in degrees and treats colours with almost no chroma as having no hue. Once in Oklab, a gradient is a straight-line blend of L, a and b, a hue sweep keeps L and C fixed and turns h, and desaturating means shrinking C.

## Data contract

In: sRGB triple in 0..1. Out: Oklab (L about 0..1, a and b roughly -0.4..0.4 as color.js's reference ranges) or OkLCh (L, C, h in degrees). Converting back can produce RGB values outside 0..1 when the Oklab colour is outside the sRGB gamut; the caller decides how to bring them back in.

## Implementation sequence

1. sRGB to linear: c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055)^2.4.
2. Linear RGB to XYZ (D65), then XYZ to LMS with color.js's matrix (or fold both into one RGB-to-LMS matrix).
3. Cube root each LMS channel; multiply by the LMS-to-Lab matrix.
4. Do the work in Lab or LCh: lerp for gradients, rotate h for hue shifts, scale C for saturation.
5. Convert back with the inverse matrices and cubes, re-apply the sRGB curve, then clip or gamut-map into 0..1.

## Pitfalls and failure modes

Blending in Oklab can leave the sRGB gamut: the midpoint of pure blue and white converts back to sRGB with a blue channel above 1 (see the test vectors), and naive per-channel clamping shifts hue, so clip by reducing chroma if accuracy matters. Hue is undefined for greys, so interpolating hue between a grey and a colour needs a rule (color.js stores no hue for near-grey colours). Interpolating in LCh along the hue circle takes the short or long way round; pick one deliberately. Applying the matrices to gamma-encoded sRGB without linearising first gives wrong results. Oklab is meant for colour design and image processing; it does not replace linear light for lighting, blending light or physically based shading. Different libraries publish slightly different matrices (color.js recalculated them for a consistent white), so tiny differences between implementations are expected.

## Performance notes

Per colour: two 3 x 3 matrix multiplies (after the sRGB curve), three cube roots, and the reverse path for output. That is cheap enough to evaluate per pixel in a shader or to precompute ramps into a small lookup texture. No timings were taken for this card.

## Test vectors

color.js at the cited commit, run on 14 Dec 2026, converting sRGB to Oklab: white (1, 1, 1) gives L = 1.0000, a = 0, b = 0; red (1, 0, 0) gives (0.6280, 0.2249, 0.1258); green (0, 1, 0) gives (0.8664, -0.2339, 0.1795); blue (0, 0, 1) gives (0.4520, -0.0325, -0.3115); mid grey (0.5, 0.5, 0.5) gives L = 0.5982 with a = b = 0. Blending blue and white halfway in Oklab gives (0.7260, -0.0162, -0.1558), which keeps blue's OkLCh hue of 264.05 degrees and converts back to sRGB (0.4530, 0.6381, 1.0360), just outside the gamut. Blending halfway in sRGB instead gives (0.5, 0.5, 1), whose OkLCh hue is 280.08 degrees: about 16 degrees towards purple.

## Alternatives

CIELAB and CIELCh, older and widely supported but with the hue drift noted above. HSV and HSL, cheap and familiar but far from perceptual. CAM16-UCS and other appearance models, more complete but heavier. For lighting and tone mapping, stay in linear RGB and use a tone curve (rendering.aces-filmic-tone-mapping).

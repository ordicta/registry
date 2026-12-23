---
id: rendering.agx-tone-mapping
title: AgX tone mapping
summary: Fit bright scene colours into display range by mixing them in wider Rec. 2020 primaries, log-encoding them between fixed limits and applying an S-shaped curve, so very bright lights fade towards white, not flat saturated blobs.
domain: rendering
tags:
  - tone-mapping
  - hdr
  - colour
  - post-processing
  - display
status: draft
diagram:
  file: agx-tone-mapping.svg
  alt: "Left, a chain of boxes from linear scene colour to display colour: exposure, sRGB to Rec. 2020, inset matrix, log2 encode between -12.47 and +4.03 stops, sixth-order contrast curve, outset matrix, power 2.2, Rec. 2020 to sRGB, clamp. Below, a small plot of the S-shaped contrast curve over the 0 to 1 log range, with middle grey marked. Right, notes on what three.js does: constants from Filament and Blender, the polynomial fit, and the clamp used as gamut mapping."
demo:
  id: agx
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js
    lines:
      - 113
      - 166
    sha256: 6ad2e1a2575fe50861da95c1d4aa242860e8ca7454f58ed58785d31fa432ce8f
    licence: MIT
    note: AgXToneMapping - exposure, linear sRGB to Rec. 2020, inset matrix, log2 (floored at 1e-10) mapped from -12.47393..4.026069 onto 0..1 and clamped, contrast curve, outset matrix, power 2.2, back to linear sRGB and a plain clamp as gamut mapping; the look step is commented out.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js
    lines:
      - 93
      - 106
    sha256: 9120be802cf729efe91cdcd9389cdf9ab022a02a5032741e961a6646ef6591b2
    licence: MIT
    note: agxDefaultContrastApprox - a sixth-order polynomial fitted to AgX's default contrast curve (the comment gives a mean squared error of about 3.7e-6), evaluated per channel with powers built from x squared and x to the fourth.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js
    lines:
      - 79
      - 89
    sha256: 339849c3d88bad6cb6c7162c2c7fa2506186028b03ddd087172301bfc9a5f677
    licence: MIT
    note: The two primaries conversions, linear Rec. 2020 to linear sRGB and back, written column by column for GLSL.
  - kind: doc
    title: Filament pull request 7236, adding AgX tone mapping (the base three.js cites)
    url: https://github.com/google/filament/pull/7236
  - kind: doc
    title: Minimal AgX implementation (iolite engine blog), source of the polynomial fit
    url: https://iolite-engine.com/blog_posts/minimal_agx_implementation
related:
  - rendering.aces-filmic-tone-mapping
  - rendering.histogram-auto-exposure
  - rendering.lut-colour-grading
  - rendering.oklab-colour-space
  - rendering.mip-chain-bloom
  - rendering.output-dithering
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The display's transfer curve. This function returns linear colour, and the renderer's output stage still has to encode it."
  - "The log range and the contrast curve, which belong together. Change the exposure to brighten or darken the picture."
---

## Inputs and assumptions

A linear, high dynamic range scene colour per pixel in linear sRGB (Rec. 709 primaries), where 1.0 has no special meaning and lights can be many times brighter, plus an exposure multiplier. The output is linear sRGB in 0 to 1; the renderer applies the display's transfer curve afterwards. AgX comes from Blender's colour management; three.js follows Filament's port of it, and replaces the original contrast lookup with a polynomial fit published on the iolite engine blog.

## Reference mechanism

Simple curves such as Reinhard, applied to each red, green and blue channel separately, run into a problem with saturated colours. A very bright pure red light then keeps red at the maximum while green and blue stay near zero, so it saturates into a flat blob instead of becoming whiter the way film or eyes behave. AgX reduces that by doing the curve in a different set of axes.

three.js first multiplies by the exposure and converts the colour to linear Rec. 2020, a wider set of primaries. It then applies an "inset" matrix that pulls each primary slightly towards the others, so a pure colour picks up some of the other two channels. Each channel is turned into a logarithm: base-2 log of the value (floored at 1e-10 so the log is defined), then remapped so that the range from -12.47393 to 4.026069 becomes 0 to 1 and clamped. Those limits are 10 stops below and 6.5 stops above middle grey 0.18, written as log2 values. On that log scale an S-shaped contrast curve is applied, approximated by a sixth-order polynomial. An "outset" matrix (generated from Filament's inverse of its outset matrix) undoes most of the inset mixing, a power of 2.2 turns the curve's output back into linear light, the colour returns to linear sRGB primaries, and a final clamp to 0 to 1 stands in for proper gamut mapping. Because the channels were mixed before the curve, a bright saturated colour rolls off towards white.

## Data contract

In: linear sRGB colour and an exposure value. Out: linear sRGB colour in 0 to 1. Fixed constants: the two primaries conversion matrices, the inset and outset matrices, the log range limits and the seven polynomial coefficients. The curve is defined only over its log range: anything 10 stops below middle grey or darker maps to black, and anything 6.5 stops above or brighter maps to the curve's top.

## Implementation sequence

1. Multiply the colour by the exposure.
2. Convert linear sRGB to linear Rec. 2020 with a 3x3 matrix.
3. Apply the inset matrix.
4. Floor at a tiny positive value, take log2, map the log range onto 0 to 1 and clamp.
5. Apply the contrast polynomial to each channel.
6. Apply the outset matrix.
7. Raise to the power 2.2 (after flooring at 0).
8. Convert back to linear sRGB and clamp to 0 to 1.
9. Let the renderer's output stage apply the sRGB transfer curve and any dithering.

## Pitfalls and failure modes

Do not apply the 2.2 power and then forget that the renderer still applies the sRGB curve; this function returns linear values. The default look is flatter and less saturated than ACES fits, which some art directors read as washed out; Blender offers "punchy" and other looks, and the three.js code leaves the look step commented out. Changing the log range limits without refitting the curve shifts where middle grey lands. The final clamp is not real gamut mapping, so extreme colours can still shift hue slightly at the edge of the display range. Exposure has to be right before the curve: AgX does not adapt by itself, so pair it with auto-exposure.

## Performance notes

Four 3x3 matrix multiplies, a log2, a power and a polynomial per pixel, in the final full-screen pass. That is small next to lighting, and could be baked into a 3D lookup table if needed. No timings were taken for this card.

## Test vectors

Computed by running the three.js steps in floating point with exposure 1. Black (0,0,0) gives (0,0,0). Middle grey (0.18, 0.18, 0.18) gives about 0.2145 in each channel. White (1,1,1) gives about 0.590. A bright grey of 16 gives about 0.995. A bright pure red (10, 0, 0) gives about (1.0, 0.605, 0.490): the red channel is at the top and the other two have risen, which is the roll towards white.

## Alternatives

ACES filmic fits are punchier but skew hues and saturate bright colours. Khronos PBR Neutral keeps base colours close to their authored values for product views. Reinhard is simple but washes out highlights. A custom 3D lookup table can bake any of these together with a colour grade.

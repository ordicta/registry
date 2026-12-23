---
id: lighting.windowed-light-falloff
title: Windowed inverse-square light falloff
summary: Dim a point or spot light with distance by the physical inverse-square law, then multiply by a smooth window that reaches exactly zero at the light's range, so the light can be culled beyond its range without a visible edge.
domain: lighting
tags:
  - point-lights
  - attenuation
  - inverse-square
  - light-range
  - physically-based
status: draft
diagram:
  file: windowed-light-falloff.svg
  alt: Left, light strength against distance for a point light with range 10. A dashed curve, plain inverse square, drops steeply but never reaches zero. A thin curve, the window (one minus distance over range to the fourth power, squared), stays near 1 for most of the range and falls smoothly to zero at 10. A thick curve, their product, follows the inverse square near the light and bends down to reach zero exactly at the range. A dotted line marks the range; below, a worked value at 8 units. Right, the steps three.js and Godot follow.
demo:
  id: lightfalloff
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderChunk/lights_pars_begin.glsl.js
    lines:
      - 13
      - 28
    sha256: 81910e714be5b4267fe464f34fd29bfd59a098dfb27a7a61700848dede36bffe
    licence: MIT
    note: Distance attenuation - one over distance to the power of the decay, with the denominator held at 0.01 or more; when a cutoff distance is set, multiply by the square of (1 - (distance / cutoff)^4) clamped to 0..1. The comment credits the Frostbite physically based rendering course notes.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderChunk/lights_pars_begin.glsl.js
    lines:
      - 88
      - 100
    sha256: 0a38278bfd9e6c7bb26f56c7c8ae8e927fd867aaed234b1c957362c0561cd00a
    licence: MIT
    note: Point light use - the vector to the light gives the direction and distance, the light colour is scaled by the attenuation, and the light is marked not visible when the result is exactly zero.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/lights/PointLight.js
    lines:
      - 26
      - 29
    sha256: 399629e5bd71eb22fc6798e9bf9fe7219fcd4ddc8ef34fbd8b7271b086a8024d
    licence: MIT
    note: Defaults - distance 0 means no limit, and decay 2 (inverse square).
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/scene_forward_lights_inc.glsl
    lines:
      - 456
      - 463
    sha256: 92572e643344780feecaaaae4d7e2fea29da180ae6df0349686b313a38504878
    licence: MIT
    note: Godot's omni and spot attenuation - the same window, (1 - (distance x inverse range)^4) squared and kept at 0 or above, times distance to the power of minus the attenuation exponent, with the distance held at 0.0001 or more.
  - kind: doc
    title: three.js documentation, PointLight
    url: https://threejs.org/docs/#api/en/lights/PointLight
  - kind: doc
    title: Godot documentation, OmniLight3D (omni_attenuation and omni_range)
    url: https://docs.godotengine.org/en/stable/classes/class_omnilight3d.html
  - kind: doc
    title: SIGGRAPH 2013 course, Physically Based Shading in Theory and Practice (includes Real Shading in Unreal Engine 4, Brian Karis)
    url: https://blog.selfshadow.com/publications/s2013-shading-course/
  - kind: doc
    title: SIGGRAPH 2014 course, Physically Based Shading in Theory and Practice (includes Moving Frostbite to PBR, Lagarde and de Rousiers)
    url: https://blog.selfshadow.com/publications/s2014-shading-course/
related:
  - rendering.clustered-light-culling
  - rendering.pbr-brdf
  - rendering.point-light-cube-shadows
  - audio.distance-attenuation-doppler
  - lighting.ltc-area-lights
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
leave_alone:
  - "The light's colour and intensity settings. The falloff is a separate factor multiplied into them."
  - "The surface shading function, which receives light that has already been dimmed."
  - "The cone edge of a spot light, which is a separate factor from distance."
---

## Inputs and assumptions

Real light spreads out as it travels, so its brightness falls with the square of the distance: twice as far, a quarter as bright. That inverse-square curve never reaches zero, which is a problem for a game: every lamp would touch every pixel in the level, and the renderer could never skip a light. Clipping the light at a fixed range leaves a visible ring where the light suddenly stops. The windowed falloff keeps the inverse-square shape close to the light and multiplies it by a smooth curve that bends down to exactly zero at the range. Inputs: distance from the light to the point being lit, the light's range (three.js calls it distance, Godot calls it range), and a decay exponent (2 for inverse square). Output: a factor between 0 and a cap, multiplied into the light's colour and intensity. It assumes a point or spot light with no physical size.

## Reference mechanism

three.js's getDistanceAttenuation starts with 1 divided by distance to the power of the decay. The bottom of that fraction is held at 0.01 or more, so a surface right at the light gets at most 100 times the light's intensity instead of infinity. If the light has a cutoff distance above zero, the result is multiplied by a window: take distance divided by cutoff, raise it to the fourth power, subtract it from 1, clamp to the range 0 to 1, and square it. The window stays close to 1 for most of the range (above 0.87 up to half the range), falls through 0.5 at about 74 percent of the range and reaches 0 exactly at the cutoff with a flat slope, so there is no visible edge. The point light code then scales the light's colour by this factor and marks the light as not visible for that pixel when the factor is exactly zero. A cutoff of 0 means no window at all, and decay defaults to 2. The code comment names the window from the Frostbite course notes on moving to physically based rendering.

Godot's get_omni_attenuation uses the same window, computed with an inverse range and repeated squaring, multiplied by distance to the power of minus the attenuation exponent. It guards the near case differently: it holds the distance itself at 0.0001 or more, so very close surfaces can get far brighter than three.js allows. Godot's documentation notes that an attenuation of 2 gives inverse-square falloff, and that a value of 0 keeps the brightness nearly constant until the window fades it at the edge. Brian Karis's 2013 course notes on Unreal Engine 4 give the same window divided by distance squared plus 1, where the added 1 stops the value blowing up next to the light; the notes point out that changing a light's radius then does not change its effective brightness.

Because the factor is exactly zero beyond the range, the range defines a sphere (or cone) outside of which the light contributes nothing. Light culling (see the clustered light culling card) and shadow maps can use that sphere and stay correct.

## Data contract

Per light: position, colour times intensity, range (0 for unlimited in three.js), decay or attenuation exponent. Per pixel: distance to the light. Output: a non-negative factor, zero at and beyond the range. Culling input: the light's range as its bounding radius.

## Implementation sequence

1. Compute the vector from the surface to the light and its length d.
2. falloff = 1 / max(d^decay, small number), or d held above a small number first.
3. If the range r is above zero: t = clamp(1 - (d / r)^4, 0, 1); falloff = falloff x t x t.
4. Multiply the light's colour and intensity by falloff before the BRDF.
5. Use r as the light's bounding radius when culling it into tiles or clusters.

## Pitfalls and failure modes

A range set too small cuts off light that should still be visible, and the scene looks dim at the edges of each light; a range too large wastes culling. Turning the decay down from 2 makes lights look flat and unrealistic, while keeping decay 2 means intensities must be much larger than old-style lighting values. The near-distance guard sets the brightest possible value; three.js's 0.01 floor and Godot's 0.0001 floor give very different peaks right next to the light, so the same scene will not match between engines. Units matter: a scene built in centimetres and lit with metre values comes out 10,000 times too bright or too dark. The window changes energy: with a short range, a light is noticeably dimmer than pure inverse square in the outer part of its range.

## Performance notes

A divide, a power (or a multiply for decay 2), and a few multiplies and a clamp per light per pixel. The real saving is upstream: lights that are exactly zero beyond their range can be skipped entirely by culling. No timings were taken for this card.

## Test vectors

JavaScript port of the three.js and Godot formulas, run on 15 Dec 2026, with range 10 and decay 2. Distance 1: 0.9998 (plain inverse square 1). Distance 2: 0.2492 (0.25). Distance 5: 0.0352 (0.04). Distance 8: 0.0054 (0.0156). Distance 9: 0.0015 (0.0123). Distance 9.5: 0.0004 (0.0111). Distance 10 and 12: 0 (0.01 and 0.0069). The window on its own: 0.9998 at distance 1, 0.8789 at 5, 0.3486 at 8, 0.1183 at 9, 0.0344 at 9.5, and it crosses 0.5 at 0.7357 of the range. Near the light, at distance 0.05: three.js gives 100 (held by the 0.01 floor) and Godot gives 400; at distance 0.1 both give 100. With decay 0 in three.js, the factor is the window alone.

## Alternatives

Pure inverse square with no range: physically correct, but every light must be shaded everywhere or cut by an arbitrary threshold. A hard cutoff at a threshold brightness: cheap, but shows a ring. Older constant, linear and quadratic attenuation terms: easy to tune by eye but not physical, and they still need a cutoff. A smoothstep fade near the range: similar result to the window but with a different curve shape. For lights with size, area lighting (see the LTC card) changes the falloff near the light as well.

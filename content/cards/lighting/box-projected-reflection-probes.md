---
id: lighting.box-projected-reflection-probes
title: Box-projected reflection probes (parallax-corrected cube maps)
summary: Line up a reflection captured at one point with the room by intersecting the reflected ray with the probe box and looking up the cube map towards that hit point instead of along the raw ray, fading near the walls.
domain: lighting
tags:
  - reflections
  - reflection-probes
  - cube-maps
  - parallax-correction
  - image-based-lighting
status: draft
diagram:
  file: box-projected-reflection-probes.svg
  alt: Left, a room seen from above as a box, with the probe capture point in the middle and a shaded point near the right wall. Its reflected ray runs to the upper right until it leaves the box. A dashed arrow from the capture point along the raw ray direction points at the wrong spot on the wall; a solid arrow from the capture point to where the ray actually leaves the box is the corrected lookup. A dashed inner outline marks the blend band near the walls. Right, the steps of Godot's reflection_process.
demo:
  id: boxproj
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/scene_forward_lights_inc.glsl
    lines:
      - 1314
      - 1332
    sha256: 46037ae4886e8dc12d1e05ff3318cede3dc5bcd94060aa3b223f027784e7e805
    licence: MIT
    note: Entry - move the shaded point into the probe's local space, skip the probe if the point is outside its box, and build a blend weight that falls from 1 to 0 over the blend distance inside each wall, multiplied across the three axes and squared.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/scene_forward_lights_inc.glsl
    lines:
      - 1340
      - 1350
    sha256: 0ebbd6bdb3acbe5e3b67cfa2c446cfff5d9e38d3774010a348ec895246389129
    licence: MIT
    note: Box projection - distances along the normalised reflected ray to the max and min planes per axis, pick the plane the ray is heading towards on each axis, take the nearest, and turn the hit point minus the capture offset into the lookup direction.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/scene_forward_lights_inc.glsl
    lines:
      - 1354
      - 1364
    sha256: ebcce71003ec641be2a16aae1d68ce41fc20995e520a62b5f8d59c9d842d09a7
    licence: MIT
    note: Sampling and accumulation - the mip level comes from the square root of roughness, the direction is turned into octahedral atlas coordinates, and the colour is added with a weight of whatever coverage earlier probes left, times intensity.
  - kind: doc
    title: Sébastien Lagarde, Image-based Lighting approaches and parallax-corrected cubemap (2012)
    url: https://seblagarde.wordpress.com/2012/09/29/image-based-lighting-approaches-and-parallax-corrected-cubemap/
  - kind: doc
    title: Godot Engine documentation, Reflection probes
    url: https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/reflection_probes.html
related:
  - lighting.split-sum-ibl
  - rendering.screen-space-reflections
  - rendering.octahedral-normal-encoding
  - lighting.spherical-harmonics-irradiance
  - rendering.pbr-brdf
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
leave_alone:
  - "The surface normal and the reflected direction used outside the probe. Only the probe's own lookup direction is corrected."
  - "The probe's blurred levels and the rule that picks one from roughness. Box projection changes neither."
  - "The ambient lookup along the normal, which the cited code leaves without box projection."
---

## Inputs and assumptions

A reflection probe is a cube map (six images, or here one octahedral image in an atlas) rendered from one point in a room, usually blurred into mip levels for rough surfaces. Looking it up with the raw reflected direction treats the room as infinitely far away, which is fine for sky but wrong indoors: a puddle near one wall reflects the opposite wall in the wrong place, and the reflection slides as the camera moves. Box projection assumes the room is roughly a box, given by the probe's extents, and corrects the lookup for the shaded point's position inside it. Inputs per pixel: world position, reflected view direction, roughness; per probe: a world-to-local matrix, half-extents of the box, the capture offset, a blend distance and an intensity.

## Reference mechanism

Sébastien Lagarde's 2012 article set out the idea and its variants for games; Godot's forward renderer has a compact version. For each probe that touches a pixel, the shaded point and the reflected ray are moved into the probe's local space. If the point is outside the box the probe is skipped. Inside, a blend weight fades the probe out over a band inside each wall, so neighbouring probes overlap without a seam.

With box projection switched on, the shader normalises the local reflected ray and, for each axis, works out how far along the ray it reaches the positive face and the negative face. Per axis it keeps the face the ray is moving towards, then takes the smallest of the three, which is where the ray leaves the box. The hit point minus the capture position (the box offset) becomes the direction used for the lookup. Because the point is inside the box, the ray always leaves it, so the distance is positive.

The mip level is the square root of roughness times the maximum level, so rough surfaces read blurrier mips. The direction becomes octahedral coordinates in a probe atlas. Contributions accumulate in an RGBA total whose alpha records how much coverage is used, and each probe adds only what is left (its blend minus the coverage so far), so probes processed earlier take priority where they overlap.

## Data contract

Per probe: local matrix (world to probe), box half-extents, box offset (capture point relative to the box centre), blend distance, intensity, box-project flag, atlas index, exposure normalisation, ambient mode. Per pixel in: world position, reflected direction, normal, roughness. Out: accumulated reflection colour and coverage, and an ambient colour and coverage from the same probes.

## Implementation sequence

1. Capture each probe's cube map from its capture point and prefilter mips for roughness.
2. In the shader, find the probes that cover the pixel, using whatever culling structure the renderer already has for lights.
3. Move the position and the reflected ray into the probe's local space; skip if outside the box.
4. Compute the wall blend: per axis, 1 minus (distance into the blend band / band width), clamped, multiply the three, square.
5. If box projection is on: per axis, (extent - p) / d and (-extent - p) / d; pick by the sign of d; take the minimum; hit = p + d x t; lookup direction = hit - capture offset.
6. Sample at mip sqrt(roughness) x max level, weight by remaining coverage times intensity, accumulate.
7. Fall back to the sky or environment map for whatever coverage remains.

## Pitfalls and failure modes

Rooms that are not boxes (round rooms, L-shapes, outdoor areas) get distorted reflections; Godot's documentation notes this. Objects in the middle of the room are treated as if painted on the walls, so they appear stretched. A reflected direction with a component of exactly zero divides by zero: in the JavaScript port in the test vectors, the min-side plane on that axis gives minus infinity and the hit point becomes NaN; real reflections rarely hit exactly zero, but a hand-built direction can. A box that does not match the walls makes reflections slide; fit it to the room, not to the probe's influence. Capturing a probe while the reflective object is visible bakes the object into its own reflection. The correction is exact only for mirror reflections of things lying on the box walls; blurred mips for rough surfaces reuse the same single hit point, which is only an approximation.

## Performance notes

The projection adds two vector divides, a select, two mins and a multiply-add per probe per pixel, which is small next to the texture fetch. The cost of probes is mostly capture and prefiltering (once at load, or every frame for "Always" update mode) and the atlas memory. No timings were taken for this card.

## Test vectors

JavaScript port of the cited projection lines, run on 15 Dec 2026, with box half-extents (5, 3, 5) and the capture point at the box centre. From point (3, 1, 2) along the direction (1, 0.5, 1) normalised, the ray leaves the box after 3.0 units at (5, 2, 4), so the lookup direction is (5, 2, 4) instead of (1, 0.5, 1). From the centre along the same direction the hit is (5, 2.5, 5), parallel to the raw direction, as expected when the shaded point is the capture point. From (3, 1, 2) along (1, 0, 1) the result is NaN. Wall blend with distance 1 on the same box: local x = 4 (one unit from the wall) gives 1; x = 4.5 gives 0.25; x = 4.5, y = 2.5 gives 0.0625.

## Alternatives

Plain infinite-distance cube maps for outdoor scenes and sky. Sphere-shaped proxies (simpler maths, fits round rooms). Screen-space reflections layered on top, with probes as the fallback for rays that leave the screen. Planar reflections for a single large mirror or water plane. Hardware ray-traced reflections where the budget allows.

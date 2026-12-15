---
id: rendering.shadow-bias-normal-offset
title: Shadow bias and normal offset
summary: Stop a surface from shadowing itself in a shadow map by moving the point you look up, either a little towards the light (depth bias) or sideways along the surface normal by about one shadow-map texel (normal offset).
domain: rendering
tags:
  - shadows
  - shadow-acne
  - peter-panning
  - shadow-map
  - bias
status: draft
diagram:
  file: shadow-bias-normal-offset.svg
  alt: "Left, a side view of flat ground lit by a low sun from the right, with the shadow map's texels drawn as a staircase of stored depths along the light direction. Without bias, the right half of every texel is deeper than the stored step, so the ground shows alternating dark stripes (shadow acne). A small inset shows the two fixes on one receiver point: a constant bias moves the lookup point towards the light, and a normal offset moves it sideways along the surface normal, scaled by the texel size, with the part along the light removed. Right, the steps Godot follows."
demo:
  id: normaloffset
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/forward_clustered/scene_forward_clustered.glsl
    lines:
      - 2426
      - 2434
    sha256: 505e8b562205afffbe9f0445fdf67278a3c2f326b60ad66c4ea8f2908913448c
    licence: MIT
    note: "Directional shadow lookup - the base offset is the geometric normal times (1 - max(0, L . -N)): full on faces towards the light, fading on faces turned away. BIAS_FUNC moves the point towards the light by the depth bias and adds the per-cascade normal offset minus its part along the light."
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/storage_rd/light_storage.cpp
    lines:
      - 849
      - 851
    sha256: 19bcb669afc314d8fb261ff61c55086840f2eb7176776097f71de0c0508c65d3
    licence: MIT
    note: Per cascade, the depth bias is the user setting / 100 times a scale from the cascade's depth range, and the normal bias is the user setting times the cascade's world-space texel size, so the offset stays about the same number of texels whatever the cascade size.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_scene_cull.cpp
    lines:
      - 2401
      - 2402
    sha256: 8f63b47187d1b193a12771177fa6af621ae09d065beaed196b998f5c25fcc697
    licence: MIT
    note: A cascade's texel size is its bounding diameter divided by the shadow texture size; the cascade's depth range becomes the bias scale.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/scene_forward_lights_inc.glsl
    lines:
      - 812
      - 815
    sha256: 398d08525ee5d9401726f17a8ba8c4091673be8926ac98ed5350b50c75fcd23e
    licence: MIT
    note: Spot light lookup - the normal offset is scaled by distance to the light and by (1 - |N . L|), so it vanishes on surfaces facing the light head-on and is largest at grazing angles.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: src/renderers/shaders/ShaderChunk/shadowmap_vertex.glsl.js
    lines:
      - 7
      - 13
    sha256: 9d335b1f4059190e871f522e2dcc8c1add415115af9d9e98b221c9f83f84fb21
    licence: MIT
    note: three.js transforms the normal to world space so the receiver position can be pushed along it before it is projected into the shadow map (a zero normal is used when the mesh has none).
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: src/renderers/shaders/ShaderChunk/shadowmap_vertex.glsl.js
    lines:
      - 33
      - 38
    sha256: f013e105db808b932231c07a1dc484d6cf43a7bc628fc53860a16bc76e6c1eea
    licence: MIT
    note: Directional shadows - the world position plus normal times normalBias (world units) is multiplied by the shadow matrix to get the lookup coordinate.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: src/renderers/shaders/ShaderChunk/shadowmap_pars_fragment.glsl.js
    lines:
      - 150
      - 163
    sha256: 8d54e5072d585c4c717e6be7065235632e632a176066400769cea76d5012f7a5
    licence: MIT
    note: getShadow adds the depth bias to the receiver's normalised depth after the perspective divide, with the sign flipped for a reversed depth buffer.
  - kind: doc
    title: Microsoft, Common Techniques to Improve Shadow Depth Maps
    url: https://learn.microsoft.com/en-us/windows/win32/dxtecharts/common-techniques-to-improve-shadow-depth-maps
  - kind: doc
    title: Microsoft, Depth Bias (Direct3D 11)
    url: https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-output-merger-stage-depth-bias
  - kind: doc
    title: Godot documentation, 3D lights and shadows (shadow bias)
    url: https://docs.godotengine.org/en/stable/tutorials/3d/lights_and_shadows.html
  - kind: doc
    title: three.js documentation, LightShadow (bias and normalBias)
    url: https://threejs.org/docs/pages/LightShadow.html
related:
  - rendering.cascaded-shadow-maps
  - rendering.percentage-closer-soft-shadows
  - rendering.variance-shadow-maps
  - rendering.screen-space-contact-shadows
  - rendering.reversed-z-depth
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A shadow map is a depth picture of the scene taken from the light. To shade a point, the renderer projects it into that picture and asks: is something nearer to the light than me? The picture is made of texels (its pixels), and each texel stores one depth for a whole patch of surface. When the surface is tilted relative to the light, part of that patch is further from the light than the stored value, so the surface wrongly shadows itself. The result is shadow acne: stripes or speckles of dark on surfaces that should be lit. Inputs: the receiver's world position and geometric normal, the light direction, the shadow map's world-space texel size (for each cascade, if using cascaded shadow maps), and two user settings, a depth bias and a normal bias.

## Reference mechanism

There are two common fixes, and engines usually ship both. A depth bias moves the receiver a fixed amount towards the light (or, equivalently, adds a small number to its depth before the comparison). It is simple, but the error it must cover grows with the slope of the surface relative to the light, roughly with the cotangent of the light's angle above the surface, so a value that cures acne on steep faces is too small on surfaces lit at a grazing angle; and a value large enough for grazing angles pushes shadows away from the objects that cast them. That gap is called peter-panning. Graphics APIs offer slope-scaled depth bias in the rasteriser for the same reason, as the Microsoft articles describe.

A normal offset instead moves the lookup point along the surface normal before it is projected into the shadow map. Moving off the surface by about one texel shifts the lookup into a neighbouring texel whose stored depth is safely behind the receiver, and because the shift is measured in texels it works the same at any angle.

Godot's forward renderer does both for directional lights. Per cascade it turns the user's depth bias into world units using the cascade's depth range, and the user's normal bias into world units by multiplying by the cascade's texel size (the cascade diameter divided by the texture size). In the shader it starts from the geometric normal times a factor that is 1 on surfaces facing the light and falls to 0 on surfaces facing directly away, multiplies by the normal bias, removes the part of that vector that points along the light direction (so the offset only slides sideways across the map and does not also change the depth), and adds it together with the depth bias along the light direction. For spot lights the offset also grows with distance to the light, because a perspective shadow map's texels get bigger further away, and it is scaled by one minus the absolute cosine between normal and light, so surfaces facing the light head-on get none. Godot's documentation recommends raising the normal bias before the depth bias, because it causes less peter-panning, and warns that it can make shadows look thinner.

three.js uses the plain version: in the vertex shader the world position is moved along the world normal by normalBias (in world units, not texels) before projection, and the fragment shader adds bias to the normalised depth, with the sign flipped when the depth buffer is reversed.

## Data contract

Per light and cascade: depth bias (world units along the light, or a depth-buffer offset), normal bias (texels, or world units in three.js), texel size in world units, light direction. Per receiver: world position, geometric normal (the interpolated vertex normal, not a normal-mapped one). Output: the biased world position that is projected into the shadow map; the depth comparison and filtering are unchanged.

## Implementation sequence

1. Compute each cascade's world-space texel size (cascade width / texture size).
2. Convert the user's normal bias from texels to world units with it; convert the depth bias using the cascade's depth range.
3. In the receiver shader, take the geometric normal and scale it by the normal bias.
4. Optionally fade it out on faces turned away from the light (Godot) or on faces turned towards it (Godot spot lights).
5. Remove the component along the light direction so only the sideways shift remains.
6. Add the depth bias along the light direction and the normal offset, then project with the shadow matrix.
7. Compare and filter as usual. Tune the normal bias first; add depth bias only for what remains.

## Pitfalls and failure modes

Using the normal-mapped normal makes the offset follow surface detail and creates noise; use the geometric normal. A normal offset larger than the gap between a caster and the receiver lifts the lookup point past the caster, so thin objects resting close to the ground lose their shadow or show light leaking under them. Normal offset also shrinks shadows by about the offset at their edges, which is the "thinner shadows" Godot warns about. Measuring the offset in world units (as three.js does) means it must be re-tuned when the shadow camera's size changes; tying it to the texel size avoids that. With cascades, a fixed world-space bias is too much in the near cascade and too little in the far one. At grazing light angles a depth bias alone often has no value that removes acne without also causing visible peter-panning. Back faces need care: casting shadows from back faces (front-face culling in the shadow pass) is another common partial fix, and it interacts with the bias values.

## Performance notes

Both biases are a few multiply-adds per lookup, done once per receiver per light (in the vertex shader in three.js, in the fragment shader in Godot). The cost of shadow mapping is elsewhere. No timings were taken for this card.

## Test vectors

JavaScript 2D cross-section written for this card from the cited Godot directional-light rule, run on 15 Dec 2026: flat ground, a sun at elevation e from one side, an orthographic shadow map with 0.1 m texels that stores the nearest depth at each texel centre, and a 2 m wide, 0.1 m thick board floating 0.3 m above the ground. "Acne" is the share of truly lit ground that tests as shadowed; "kept" is the share of the true shadow that stays dark. No bias: about 50% acne at every angle (41% at 60 degrees). Depth bias 0.09 m (enough for 30 degrees, which needs half a texel times cot 30 = 0.087 m): 0.0% acne at 30 degrees, but 27.0% at 15 degrees and 35.8% at 10 degrees. Normal offset of one texel: 0.6% acne at 30 degrees, 3.2% at 15 and 4.5% at 10, with 87.8%, 76.9% and 85.2% of the shadow kept: it holds across angles but thins the shadow edge.

## Alternatives

Slope-scaled depth bias in the rasteriser (glPolygonOffset, D3D DepthBias and SlopeScaledDepthBias with a clamp). Rendering back faces into the shadow map. Receiver-plane depth bias, which uses screen-space derivatives to estimate the depth slope per pixel. Tighter shadow frusta and higher resolution, which shrink the texels and so the bias needed. Filtered methods such as variance shadow maps trade acne for light bleeding. Screen-space contact shadows to restore the contact that bias removes.

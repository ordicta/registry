---
id: rendering.point-light-cube-shadows
title: Point light shadows with cube maps
summary: Give a point light shadows in every direction by rendering depth into the six faces of a cube around it, then let each shaded point pick its face from the largest axis of the light-to-point vector and compare depths.
domain: rendering
tags:
  - shadows
  - shadow-mapping
  - point-lights
  - cube-maps
  - pcf
status: draft
diagram:
  file: point-light-cube-shadows.svg
  alt: "Left, a top-down view of a point light at the centre of a square split by its diagonals into four 90-degree faces (the 2D slice of a cube's six faces). Two boxes stand near the light and cast shadow wedges outwards. A shaded point is marked: the vector from the light to it has its largest component along +X, so it uses the +X face, and its depth along that face's axis is compared with the depth stored for that direction. Right, the steps three.js runs to render and sample the cube shadow map."
demo:
  id: cubeshadow
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: cd1b5c48f51d253d300276e834998d5f51dbda09
    path: src/renderers/webgl/WebGLShadowMap.js
    lines:
      - 21
      - 29
    sha256: 31a1a14ab70c948a99e96de6b94d5b41fe5137ffb6db33b9678dbdb0fa867869
    licence: MIT
    note: The six face directions (+X, -X, +Y, -Y, +Z, -Z) and the up vector used for each face's camera.
  - kind: code
    repo: mrdoob/three.js
    commit: cd1b5c48f51d253d300276e834998d5f51dbda09
    path: src/renderers/webgl/WebGLShadowMap.js
    lines:
      - 287
      - 325
    sha256: 12f3b33bda52894abc179aabb36d9bc713e11a4182c4fe8888273839b6c40758
    licence: MIT
    note: The face loop - for a point light, six faces; each places the shadow camera at the light, looks along that face's direction with its up vector, sets far from the light's distance, stores a translation by minus the light position as the shadow matrix and rebuilds the culling frustum.
  - kind: code
    repo: mrdoob/three.js
    commit: cd1b5c48f51d253d300276e834998d5f51dbda09
    path: src/renderers/webgl/WebGLShadowMap.js
    lines:
      - 248
      - 249
    sha256: 63b840cd8cd22f7df3aa6a6713808f7adf566622b4e32ff8663b0f8cb58abbde
    licence: MIT
    note: Point lights get a cube render target with a cube depth texture, one square face per direction at the shadow map size.
  - kind: code
    repo: mrdoob/three.js
    commit: cd1b5c48f51d253d300276e834998d5f51dbda09
    path: src/lights/PointLightShadow.js
    lines:
      - 16
      - 16
    sha256: 046be6673d6de01fa1de12e936d6953fd436e5f81e5722287afba7888118cb24
    licence: MIT
    note: The shadow camera - a 90-degree perspective camera with aspect 1 (near 0.5, far 500 by default), so six of them tile the full sphere around the light.
  - kind: code
    repo: mrdoob/three.js
    commit: cd1b5c48f51d253d300276e834998d5f51dbda09
    path: src/renderers/shaders/ShaderChunk/shadowmap_pars_fragment.glsl.js
    lines:
      - 430
      - 465
    sha256: 5bd0c2bee60b3f4ce820f45c43edc401aa91ea71785f3e0237692fece914d68e
    licence: MIT
    note: Basic lookup - the face's view depth is the largest absolute component of the light-to-fragment vector; convert it to perspective depth far x (z - near) / (z x (far - near)), add the bias, sample the cube in that direction and compare.
  - kind: code
    repo: mrdoob/three.js
    commit: cd1b5c48f51d253d300276e834998d5f51dbda09
    path: src/renderers/shaders/ShaderChunk/shadowmap_pars_fragment.glsl.js
    lines:
      - 356
      - 420
    sha256: 3e67aa04e49bc7f77130b25a82dbd5cfd24b50b154c8677f0ab4f6fabede9613
    licence: MIT
    note: Filtered lookup - five directions on a small Vogel disk around the fragment's direction, rotated per pixel by interleaved gradient noise; each recomputes the face depth for its own direction so samples that cross a cube edge compare correctly, using hardware depth comparison.
  - kind: doc
    title: Philipp Gerasimov, Omnidirectional Shadow Mapping (GPU Gems, chapter 12)
    url: https://developer.nvidia.com/gpugems/gpugems/part-ii-lighting-and-shadows/chapter-12-omnidirectional-shadow-mapping
  - kind: doc
    title: three.js documentation, PointLightShadow
    url: https://threejs.org/docs/pages/PointLightShadow.html
related:
  - rendering.shadow-bias-normal-offset
  - rendering.cascaded-shadow-maps
  - rendering.percentage-closer-soft-shadows
  - rendering.variance-shadow-maps
  - rendering.clustered-light-culling
  - lighting.box-projected-reflection-probes
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A torch, a lamp on a table or an explosion lights everything around it, so its shadows have to work in every direction at once. An ordinary shadow map is one camera looking one way. A cube shadow map puts six cameras at the light, each with a 90-degree square view, looking along plus and minus X, Y and Z; together they cover the whole sphere. Each camera renders the depth of the shadow casters into one face of a cube texture. When shading, a point asks the cube for the depth stored in the direction from the light to the point and is in shadow if it is further away. Inputs: the light position and range, near and far distances, a face resolution, the casters, and a depth bias. It assumes the GPU supports cube textures with depth formats (WebGL2, Vulkan, Metal and D3D all do).

## Reference mechanism

In three.js, a point light's shadow uses a 90-degree, aspect-1 perspective camera and a cube render target with a cube depth texture. Each frame the shadow pass loops over the six faces. For each face it moves the camera to the light, points it along that face's direction with a fixed up vector chosen so the faces line up in the cube texture's convention, sets the far plane from the light's range, rebuilds the culling frustum, selects that face of the cube target, clears it and draws the casters. The shadow matrix is just a translation by minus the light position, so in the shader the "shadow coordinate" is the vector from the light to the fragment.

Each face stores ordinary perspective depth along its own view axis, not the straight-line distance from the light. So the shader first finds that axis distance: the largest of the absolute x, y and z of the light-to-fragment vector, which is also the rule the GPU uses to choose the cube face. Fragments outside near to far are left lit. The basic path turns the axis distance z into the same perspective depth the camera wrote, far times (z minus near) over z times (far minus near), adds the bias, samples the cube in the fragment's direction and compares. The filtered path takes five directions on a small disk around the fragment's direction, rotated per pixel by a noise pattern, and recomputes the expected depth for each direction from its own largest component, so a sample that falls onto a neighbouring face is compared correctly. Hardware depth comparison with linear filtering then blends four texels per sample.

The GPU Gems chapter by Gerasimov describes the same structure with an older storage choice: the squared distance to the light written into a floating-point cube map, compared against the fragment's squared distance. That avoids the per-face depth conversion but needs a custom depth shader and float textures.

## Data contract

A cube depth texture with six square faces of N x N (24-bit or 32-bit depth). Per light: position, near, far (the light's range when set), bias, filter radius. Per frame: six view matrices (one per face direction and up vector) and one shared 90-degree projection. In the shader: the light-to-fragment vector (from a translation-only shadow matrix), near, far, bias, map size. Output: a visibility factor between 0 and 1, mixed with an intensity setting.

## Implementation sequence

1. Create a cube depth target with N x N faces for the light.
2. Build one 90-degree, aspect-1 projection with near and far set from the light's range.
3. For each of the six faces: view matrix looking from the light along +X, -X, +Y, -Y, +Z or -Z with the matching up vector; cull casters against that face's frustum; render depth into that face.
4. In the lit pass, compute v = fragment position - light position.
5. z = max(|v.x|, |v.y|, |v.z|); skip if z is outside near to far.
6. Expected depth = far x (z - near) / (z x (far - near)) + bias (or the reversed-depth equivalent).
7. Sample the cube in direction v with depth comparison; for soft edges, average a few jittered directions, recomputing the expected depth for each.
8. Skip faces with no casters, and update static lights only when something near them moves.

## Pitfalls and failure modes

Comparing the stored axis depth with the radial distance to the light is the classic bug: they agree only along the face centres, so shadows shift towards the cube edges. Six renders per light is expensive, so many-light scenes cap the number of shadowed point lights or render them at low resolution. Perspective depth is very uneven: with near 0.5 and far 500, points 20 and 20.05 units away differ by 6.2e-5 in stored depth (about a thousand steps of a 24-bit depth buffer), but at 200 units the same 0.05 gap is only 6.3e-7 (about ten steps), so a near plane that is too small wastes precision and distant receivers need more bias. Filtering across face edges is wrong unless each sample recomputes its own expected depth (the three.js code does). The up vectors must match the cube-map face convention or faces appear rotated. Very close to the light (inside near) nothing is shadowed.

## Performance notes

The cost is six depth passes per light per update, each culled to its own frustum, plus up to five comparison taps per shaded pixel in the filtered path (each tap filtered by the hardware over four texels). Lights and casters that did not move can keep last frame's faces, which removes most of the cost in static scenes. On the shading side the face selection and depth conversion are a few arithmetic operations. No GPU timings were taken for this card; the demo on this card is a 2D slice computed on the CPU.

## Test vectors

JavaScript, run on 15 Dec 2026, with near 0.5 and far 500 and the three.js formulas. Light-to-point vector (3, -1, 0.5): face +X, axis depth 3, radial distance 3.2016, stored depth 0.834168. Vector (-0.2, 4, 1): face +Y, axis depth 4, stored depth 0.875876. Vector (0.3, 0.3, -10): face -Z, axis depth 10, stored depth 0.950951. In every case the filtered path's form, far / range - near x far / (range x radial distance x largest component of the unit direction), gives the same value as the basic formula. Points 20 and 20.05 units along +X store 0.9759760 and 0.9760384.

## Alternatives

Dual-paraboloid shadow maps: two renders instead of six, with distortion near the seam and on large triangles. Writing linear or squared distance into a float cube map (the GPU Gems approach): simpler comparison, needs a custom depth shader. A shadow atlas that packs the faces of many lights into one large 2D texture: fewer texture bindings and a resolution chosen per light, at the cost of doing the face lookup and edge handling yourself. Variance or moment shadow maps on the cube faces for soft filtering (see the variance shadow maps card). Ray-traced shadows where hardware ray tracing is available. Spot lights instead of point lights where the light only needs to cast one way: one shadow map instead of six.

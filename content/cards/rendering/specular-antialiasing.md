---
id: rendering.specular-antialiasing
title: Geometric specular anti-aliasing
summary: Measures how fast the surface normal turns across each pixel and adds that spread to the roughness, so tiny sharp highlights on glossy curved or distant objects widen just enough to stop sparkling as things move.
domain: rendering
tags:
  - anti-aliasing
  - specular
  - roughness
  - pbr
  - shading
status: draft
diagram:
  file: specular-antialiasing.svg
  alt: "Left top, a glossy curved surface crossing three pixels, with the surface normal fanning out widely inside the middle pixel. Below, the fix: the normal's change to the next pixel across (du) and down (dv), kernel = min(2 x variance x (du.du + dv.dv), threshold), and roughness squared plus the kernel, with a narrow highlight lobe before and a wider one after. Right, Filament's steps from the geometric normal's derivatives to filtering the base, clear coat and sheen lobes."
demo:
  id: specaa
  animated: true
references:
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/surface_lighting.fs
    lines:
      - 101
      - 132
    sha256: aeead4c3ece078048618d42e253152025f75aa31aa299ed52c0930ba1cd99b3f
    licence: Apache-2.0
    note: The filter - the kernel from the squared derivatives of the world-space normal times the variance setting and a resolution correction, clamped by the threshold, then added to roughness squared; comments credit Kaplanyan 2016 and Tokuyoshi and Kaplanyan 2017 and 2019.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/surface_shading_lit.fs
    lines:
      - 242
      - 247
    sha256: e9e5d3d38cfc4635fa5b5d5ec9f00d95f917a5df5360ac6d7cfbbe22368a4311
    licence: Apache-2.0
    note: The kernel is computed once per pixel from the geometric normal and shared by the sheen and clear coat lobes (zero when the feature is off).
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/surface_lighting.fs
    lines:
      - 184
      - 187
    sha256: e989878f75b73952dcf639b65121cabd58dc547b398e94b4397d9c68ac8c6098
    licence: Apache-2.0
    note: The base layer's perceptual roughness, and a second roughness where the material has one, go through the same filter.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/surface_material.fs
    lines:
      - 37
      - 43
    sha256: 117596dbcba251997dbf8e5bbb4295d0e579668d3a2360f66ed653a117baccfb
    licence: Apache-2.0
    note: Roughness conventions - the GGX roughness is perceptual roughness squared, and back again with a square root.
  - kind: doc
    title: Filament Materials guide, specularAntiAliasing, specularAntiAliasingVariance and specularAntiAliasingThreshold
    url: https://google.github.io/filament/Materials.html
  - kind: doc
    title: Yusuke Tokuyoshi and Anton S. Kaplanyan, Improved Geometric Specular Antialiasing (I3D 2019, author's version)
    url: https://www.jp.square-enix.com/tech/library/pdf/ImprovedGeometricSpecularAA.pdf
related:
  - rendering.pbr-brdf
  - rendering.temporal-antialiasing
  - rendering.fxaa
  - rendering.hashed-alpha-testing
  - geometry.vertex-tangent-generation
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The shading normal and any normal map. The filter only measures the geometric normal and changes roughness."
  - "The roughness stored in the material. The widened value exists for the current pixel only."
  - "Edge anti-aliasing, which handles a different problem and is still needed."
---

## Inputs and assumptions

A physically based material with a roughness value, the interpolated world-space normal of the triangle (not the normal-mapped one), the GPU's screen-space derivative instructions (dFdx and dFdy in GLSL), and two tuning numbers: a variance scale and a clamp threshold. Filament's material docs give defaults of 0.15 for the variance and 0.2 for the threshold, and a threshold of 0 turns the effect off. The method assumes that the normal's change from one pixel to the next is a fair estimate of how many directions the surface faces inside one pixel, and that a wider highlight is a better answer than a flickering one.

## Reference mechanism

A glossy surface reflects light in a narrow cone, so its highlight can be smaller than a pixel. When a curved object is far away, or a surface is highly tessellated with small bumps, the normal swings through many directions within one pixel, but the shader evaluates only one. In some frames that one normal lines up with the light and the pixel flashes bright; in the next it misses. The result is sparkling and crawling highlights that ordinary edge anti-aliasing does not fix, because the problem is inside the shading, not at triangle edges.

The fix, from Kaplanyan's 2016 "stable specular highlights" work and refined by Tokuyoshi and Kaplanyan, is to treat that spread of normals as extra roughness. The GPU already shades pixels in 2 x 2 groups and can report how much any value changes to the next pixel across and down. Filament takes those two changes of the geometric normal, squares their lengths, adds them, and scales by the variance setting and by a correction for rendering at a different resolution from the screen. Twice that, capped by the threshold, is the filter kernel. It is added to the GGX roughness squared (GGX is the usual highlight-shape model, and its roughness is the artist's perceptual roughness squared), and the result is turned back into a perceptual roughness. Flat or slowly curving surfaces have derivatives near zero and keep their roughness; tightly curved or distant ones get rougher highlights, which spread the energy instead of letting it flicker.

Filament's comments note that the papers' version was designed for deferred rendering and that the exact forward-rendering version would need an expensive per-light transform, so it uses the deferred form in forward rendering as an approximation, as the 2019 paper discusses. The kernel is computed once per pixel and reused for the base layer, a second roughness where present, the clear coat layer and the sheen layer.

## Data contract

Inputs per pixel: geometric world normal n; perceptual roughness p (per lobe); uniforms variance v (default 0.15), threshold T (default 0.2), derivative scale s (resolution correction, 1 at native resolution). du = dFdx(n), dv = dFdy(n). kernel = min(2 x v x (dot(du, du) x s.x^2 + dot(dv, dv) x s.y^2), T). alpha = p^2; alpha'^2 = clamp(alpha^2 + kernel, 0, 1); p' = sqrt(sqrt(alpha'^2)). Output: p' replaces p for that lobe; everything else in the lighting is unchanged.

## Implementation sequence

1. Find where the material's perceptual roughness is turned into the per-pixel lighting parameters.
2. Compute the screen-space derivatives of the interpolated geometric normal in world space.
3. Form the kernel from their squared lengths, the variance setting and any resolution scale, and clamp it.
4. Add the kernel to roughness squared (GGX alpha squared) and convert back to perceptual roughness.
5. Apply the same kernel to every specular lobe (clear coat, sheen) the material has.
6. Expose the variance and threshold to artists, with the effect off for matte materials where it only costs time.

## Pitfalls and failure modes

Derivatives are taken across 2 x 2 pixel groups, so the kernel is coarse and can show faint blockiness along sharp creases. Using the normal-mapped normal instead of the geometric one would also catch bump detail but makes the derivatives noisy; Filament uses the geometric normal, so aliasing from fine normal maps needs separate treatment such as filtering the normal map's mip levels. At triangle edges of faceted, flat-shaded meshes the normal jumps, giving a sudden rough band; the threshold limits how far roughness can rise. Too high a variance makes glossy objects look dull from a distance; too low leaves sparkles. Rendering at a different internal resolution changes the derivatives, which is why Filament scales them. The method does not remove aliasing from very bright lights on rough surfaces or from geometric edges; it complements temporal or multisample anti-aliasing.

## Performance notes

Two derivative instructions on a 3-vector, two dot products, a min and a few multiplies per pixel, plus a square root and conversion per filtered lobe. Filament's docs note it increases the cost of the material and say it is most useful on glossy (low-roughness) materials. No timings were taken for this card.

## Test vectors

Computed from the cited formula on 14 Dec 2026 with variance 0.15, threshold 0.2 and derivative scale 1. Perceptual roughness 0.2 on a flat surface (derivatives 0): stays 0.2. Perceptual roughness 0.2 with dot(du, du) + dot(dv, dv) = 0.05: kernel 0.015, new perceptual roughness 0.358944. Perceptual roughness 0.6, same derivatives: 0.616655 (rough materials barely change). Perceptual roughness 0.2 with derivative sum 2 (a silhouette or distant sphere): kernel clamped to 0.2, new perceptual roughness 0.670074. Perceptual roughness 0.05 with derivative sum 0.01: kernel 0.003, new perceptual roughness 0.234157.

## Alternatives

Temporal anti-aliasing, which averages the flicker over frames but can leave shimmer and ghosting. Supersampling or multisampling with per-sample shading, which is correct but expensive. Toksvig-style or LEAN mapping filtering of normal maps, which widens roughness from the averaged normal length in each mip level and targets bump detail rather than geometry. Vlachos's earlier geometric approach, which Filament's comment says this implementation improves on.

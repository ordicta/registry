---
id: rendering.triplanar-mapping
title: Triplanar mapping
summary: Texture a 3D surface without texture coordinates by projecting the same texture from three directions (along x, y and z) and blending the three samples by how much the surface normal points along each axis.
domain: rendering
tags:
  - triplanar
  - texture-projection
  - terrain
  - voxel-meshes
  - materials
status: draft
diagram:
  file: triplanar-mapping.svg
  alt: "Left, a rock-like sphere with a texture projected from above only: the sides show the texture smeared into long streaks. Middle, the same texture projected three times, along x, y and z, each picture shown as a flat square facing its axis. Right, the three projections blended per pixel with weights taken from how much the surface normal points along each axis, so the top uses the y projection, the sides use x and z, and the seams in between are soft. A side panel gives the weight rule: take the absolute normal, raise it to a sharpness power, divide by the sum so the weights add up to one."
demo:
  id: triplanar
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/resources/material.cpp
    lines:
      - 1371
      - 1424
    sha256: d79d733c23ec6693677ad8709d1e13c693a9a6a93e2703bb433f4d8f3551f682
    licence: MIT
    note: Vertex stage. A tangent frame is built from the normal, picking a fixed tangent axis per dominant axis. The blend weights are the absolute normal raised to the sharpness, divided by their sum, and the triplanar position is the vertex (or its world position) scaled and offset, with y flipped.
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/resources/material.cpp
    lines:
      - 1485
      - 1491
    sha256: 7f5ff64077372a077cdb953b46d462caba0737c0314d61da46a19773a1753abe
    licence: MIT
    note: The fragment helper samples the texture at (x, y) for the z weight, (x, z) for the y weight and (-z, y) for the x weight, and adds the weighted results.
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/resources/material.cpp
    lines:
      - 1167
      - 1168
    sha256: fafadf1bf50ab210bb63f97947fd4dd2e61d6a87bb6d5eb6c53b399f98143203
    licence: MIT
    note: The sharpness uniform is exposed with a range of 0 to 150.
  - kind: doc
    title: Geiss, GPU Gems 3, Chapter 1, Generating Complex Procedural Terrains Using the GPU (Texturing and Shading)
    url: https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-1-generating-complex-procedural-terrains-using-gpu
  - kind: doc
    title: Quilez, Biplanar mapping
    url: https://iquilezles.org/articles/biplanar/
  - kind: doc
    title: Godot docs, Standard Material 3D (Triplanar Mapping)
    url: https://docs.godotengine.org/en/stable/tutorials/3d/standard_material_3d.html
related:
  - rendering.pbr-brdf
  - rendering.parallax-occlusion-mapping
  - terrain.geometry-clipmaps
  - voxels.marching-cubes
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A surface mesh (a terrain, a rock, a voxel mesh, or any object whose UVs stretch), a tiling texture, the world or object position of each point, and its normal. A texture scale, offset, and a blend sharpness. No UV coordinates are needed.

## Reference mechanism

GPU Gems 3 chapter 1 describes the problem: one planar projection of a texture looks fine from one angle but stretches badly on surfaces facing another way. Triplanar texturing projects the same texture along each of the three main axes and, at each point, uses the projection with the least stretching, blending in the areas between. It also notes that bump maps need a tangent basis per projection.

Godot's StandardMaterial3D generates the code for this. In the vertex stage it takes the normal (in model space, or world space when world triplanar is on), raises the absolute value of each component to the blend sharpness, and divides by the sum of the three, so the weights add up to one. Higher sharpness narrows the blended area between projections. The triplanar position is the vertex position times the UV scale plus the offset, with the y component flipped. In the fragment stage a small helper samples the texture three times: at (x, y) of that position for the z weight, at (x, z) for the y weight, and at (-z, y) for the x weight. Godot also builds a tangent and binormal from the normal for each dominant axis, so normal maps can be applied. The Godot docs describe triplanar mapping as an alternative to UVs, sometimes called autotexture, and say it can run in world or object space.

## Data contract

In: position and normal per shaded point, textures, scale, offset, sharpness. Out: the blended texture value (colour, roughness, emission, or a packed normal map).

## Implementation sequence

1. Pass the object-space or world-space position and normal to the fragment stage.
2. Compute weights: take the absolute normal, raise it to the sharpness power, divide by the sum.
3. Build the three texture coordinates from the two other axes of the scaled position.
4. Sample the texture three times and add the weighted results.
5. For normal maps, either decode each sample in its own projection's tangent frame and blend the world normals, or accept Godot's cheaper single-frame blend.
6. Optionally skip projections whose weight is zero.

## Pitfalls and failure modes

Three texture samples per map multiply texture bandwidth; a material with several triplanar maps pays for each. Seams show on 45-degree slopes with very sharp blends, and ghosting (two projections overlapping visibly) with very soft ones. Normal maps need care: GPU Gems notes that each projection needs its own tangent basis, while Godot's generated code blends the three packed normal-map samples and applies them with one tangent frame chosen by the dominant axis, which is a cheaper approximation. Godot warns that height mapping (parallax) and MSDF are not supported together with triplanar mapping. Object-space and world-space modes differ when an object moves, rotates or has non-uniform scale. In world-space mode, very large coordinates lose floating-point precision in the texture lookup.

## Performance notes

Cost is up to three texture samples per map per pixel instead of one, plus a few arithmetic operations for weights. No measurements were taken for this card.

## Test vectors

Weights for a normal (0.6, 0.8, 0): sharpness 1 gives (0.4286, 0.5714, 0); sharpness 4 gives (0.2404, 0.7596, 0); sharpness 8 gives (0.0910, 0.9090, 0). A normal equally tilted on all axes, (0.577, 0.577, 0.577), gives (1/3, 1/3, 1/3) at any sharpness. Godot's default sharpness is 1.

## Alternatives

Generated UVs (box, cylindrical or spherical unwraps) for single objects. UV unwrapping in a modelling tool, with seams placed where they do not matter. Texture arrays with splatting by slope or height. Biplanar mapping (Inigo Quilez), which uses two texture fetches instead of three at the cost of some extra arithmetic.

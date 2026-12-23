---
id: rendering.reoriented-normal-blending
title: Reoriented normal mapping for layering detail normals
summary: Combine a base normal map with a detail normal map by rotating the detail normal so that its "straight up" lines up with the base normal, which keeps both sets of bumps at full strength instead of flattening them the way averaging does.
domain: rendering
tags:
  - normal-mapping
  - detail-maps
  - shading
  - tangent-space
  - materials
status: draft
diagram:
  file: reoriented-normal-blending.svg
  alt: "Left, three panels side by side. The first shows a tilted base normal arrow on a slope and a detail normal arrow tilted the other way on flat ground. The second, labelled average, shows their normalised average: a shorter tilt that loses most of both. The third, labelled reoriented, shows the detail arrow rotated so its vertical axis follows the base arrow, giving a combined tilt. Below, the three lines of the formula: t is the base plus (0, 0, 1), u is the detail with x and y negated, r is t over t.z times dot(t, u) minus u. Right, the steps."
demo:
  id: rnmblend
  animated: true
references:
  - kind: code
    repo: Unity-Technologies/Graphics
    commit: 09e812d2cbd497aa507fe67c07319cd9e384388c
    path: Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonMaterial.hlsl
    lines:
      - 300
      - 316
    sha256: f67f4c5f70991726592d8ec1bfb425124d70a856201005138702c103f3bca4db
    licence: Unity Companion License (see LICENSE.md in the repository)
    note: BlendNormalRNM for unpacked, normalised tangent-space normals - t = n1 + (0, 0, 1), u = n2 with x and y negated, result (t / t.z) * dot(t, u) - u; followed by the cheaper BlendNormal, normalize(n1.xy * n2.z + n2.xy * n1.z, n1.z * n2.z).
  - kind: code
    repo: Unity-Technologies/Graphics
    commit: 09e812d2cbd497aa507fe67c07319cd9e384388c
    path: Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonMaterial.hlsl
    lines:
      - 287
      - 298
    sha256: 400b751175413e25ffa78cf4c9b28d60ce6d67638d73eaf3a62a546964997d3a
    licence: Unity Companion License (see LICENSE.md in the repository)
    note: World-space form, marked untested in the source - build the shortest-arc quaternion from the vertex normal to one normal and rotate the other with it; a vertex normal of (0, 0, 1) gives the tangent-space formula.
  - kind: doc
    title: Colin Barré-Brisebois and Stephen Hill, Blending in Detail (Self Shadow, 2012)
    url: https://blog.selfshadow.com/publications/blending-in-detail/
related:
  - geometry.vertex-tangent-generation
  - rendering.triplanar-mapping
  - rendering.octahedral-normal-encoding
  - rendering.pbr-brdf
  - rendering.parallax-occlusion-mapping
  - rendering.specular-antialiasing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
leave_alone:
  - "The two source normal maps, which are only read. The blend happens per pixel."
  - "The tangent frame. Both inputs and the result stay in tangent space, and the usual transform to world space follows."
---

## Inputs and assumptions

Two tangent-space normals for the same pixel, both already unpacked from the texture to the range -1 to 1 and normalised: a base normal (large shapes such as planks or rock faces) and a detail normal (fine grain, scratches, pores), usually tiled at a much higher rate. Materials layer them all the time. The question is how to merge two normals into one. The method here was published by Colin Barré-Brisebois and Stephen Hill on the Self Shadow blog as reoriented normal mapping; Unity's render pipeline core library ships it as BlendNormalRNM.

## Reference mechanism

A tangent-space normal map describes a tilt away from (0, 0, 1), the surface's own up. The detail map was authored on a flat surface. Placing it on top of the base surface means treating the base normal as the new "up" and tilting the detail normal by the same rotation that turns (0, 0, 1) into the base normal. That is the whole idea: rotate, do not average.

The shader code does that rotation without building a matrix or a quaternion. With n1 the base and n2 the detail: t is n1 plus (0, 0, 1); u is n2 with its x and y negated; the result is t divided by t.z, times the dot product of t and u, minus u. When both inputs are unit length the result is unit length, so no final normalise is needed.

Unity keeps two related functions next to it. A cheaper blend, normalize(n1.xy * n2.z + n2.xy * n1.z, n1.z * n2.z), adds the slopes scaled by the other map's z and is close for gentle maps. A world-space version builds the shortest-arc quaternion from the vertex normal to one normal and rotates the other with it; the source notes that with a vertex normal of (0, 0, 1) it reduces to the tangent-space formula, and marks it as untested.

## Data contract

In: two unit tangent-space normals as float3. Out: one unit tangent-space normal, then transformed to world space with the usual tangent frame. No state; per pixel.

## Implementation sequence

1. Sample both normal maps; unpack each to -1..1 (and rebuild z for two-channel formats).
2. Optionally scale the detail strength by lerping its xy towards zero before the blend.
3. Compute t = base + (0, 0, 1) and u = detail * (-1, -1, 1).
4. Compute r = t * dot(t, u) / t.z - u.
5. Transform r with the tangent, bitangent and normal into world space for lighting.

## Pitfalls and failure modes

Both inputs must be unpacked and unit length; feeding it raw texture values in 0..1 gives wrong results. The formula divides by t.z, which is 1 plus the base normal's z, so a base normal pointing straight down into the surface (z = -1) divides by zero; tangent-space normal maps should never contain that. Which input is the base matters: swapping them rotates the wrong one. Compressed two-channel normal maps need z rebuilt before blending. Blending detail normals does nothing for silhouettes or for the lighting of very rough materials; pair strong detail with specular antialiasing.

## Performance notes

One add, one dot product, one divide and a multiply-subtract per pixel, a few more instructions than the cheaper blend. No timings were taken for this card.

## Test vectors

Computed from the cited formula. A flat base (0, 0, 1) returns the detail normal unchanged, and a flat detail (0, 0, 1) returns the base unchanged. Base (0.6, 0, 0.8) with detail (0, 0.6, 0.8) gives (0.48, 0.6, 0.64), which has length 1. For the same inputs Unity's cheaper blend gives about (0.514, 0.514, 0.686), and a plain normalised average gives about (0.331, 0.331, 0.883): flatter, because the two tilts partly cancel in the sum.

## Alternatives

Plain averaging (normalise the sum) is cheap but flattens both. Whiteout-style blends that add the slopes are a close and cheaper middle ground. Partial-derivative blending adds the slopes of height fields and suits many layers. For world-space layering, rotate with a full tangent frame or the shortest-arc quaternion.

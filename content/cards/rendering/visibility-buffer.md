---
id: rendering.visibility-buffer
title: Visibility buffer
summary: First write only "which triangle is visible here" into each pixel, then look that triangle up, rebuild its surface details and shade it, so the big buffer of surface data that deferred shading usually needs is never written.
domain: rendering
tags:
  - visibility-buffer
  - deferred-shading
  - g-buffer
  - barycentrics
  - meshlets
status: draft
diagram:
  file: visibility-buffer.svg
  alt: "Two pipelines compared. Top, a g-buffer path: the geometry pass writes several per-pixel textures (normal, colour, roughness; 16 to 32 bytes per sample) and a lighting pass reads them. Bottom, a visibility buffer path: the geometry pass writes one 4-byte id per pixel, cluster shifted left 7 bits with a 7-bit triangle index, and the shading pass fetches the triangle's three vertices, computes barycentric weights and interpolates before shading. A small pixel grid shows each pixel tinted by its triangle."
demo:
  id: visbuffer
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/meshlet/visibility_buffer_hardware_raster.wesl
    lines:
      - 28
      - 65
    sha256: 076f08c62b5b2b2a4c0461672bcbf243bf97deea6225dbfd53a58ed760c89e24
    licence: MIT OR Apache-2.0
    note: The raster pass. The vertex shader packs the cluster id and the triangle's index within the meshlet as (cluster_id << 7) | triangle_id; the fragment shader puts the depth in the top 32 bits of a 64-bit value with the packed ids below and writes it with an atomic max, so one value per pixel survives.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/meshlet/visibility_buffer_resolve.wesl
    lines:
      - 102
      - 131
    sha256: c76ce066ae9c74c13e57d154f68bd4a1457482da9cf84cba199a59bc4ad195a3
    licence: MIT OR Apache-2.0
    note: The resolve. Reads the packed ids for the pixel, splits them into cluster and triangle (low 7 bits), loads the triangle's three vertices, transforms them to world space, computes barycentric coordinates for the pixel and interpolates the world position.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/meshlet/visibility_buffer_resolve.wesl
    lines:
      - 39
      - 82
    sha256: bc3b9f2fbb8bdbe7c0c6b931212f2bceb418b644b8b1b95b880139db64863eef
    licence: MIT OR Apache-2.0
    note: Perspective-correct barycentrics and their screen-space derivatives computed analytically from the three projected vertices; the comment links the ConfettiFX The-Forge visibility buffer code it follows. The derivatives replace the hardware's automatic ones for texture filtering.
  - kind: doc
    title: Christopher A. Burns and Warren A. Hunt, The Visibility Buffer - A Cache-Friendly Approach to Deferred Shading (Journal of Computer Graphics Techniques 2(2), 2013)
    url: https://jcgt.org/published/0002/02/04/paper.pdf
related:
  - geometry.meshlet-building
  - rendering.two-pass-occlusion-culling
  - rendering.pbr-brdf
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

Opaque geometry whose vertex and index data stay available to shaders during shading (in buffers the GPU can read at random), and a renderer that wants deferred shading: lighting only the surfaces that end up visible. Transparent surfaces are handled in a separate forward pass.

## Reference mechanism

Burns and Hunt list two problems with the usual g-buffer (a set of screen-sized textures holding normal, colour, roughness and so on per pixel): it is large, which they put at 16 to 32 bytes per sample in optimised systems, and the first pass still computes those attributes for surfaces that are later covered. Their visibility buffer stores only a triangle id and an instance id per sample, in as few as four bytes (eight for very large scenes). After visibility is decided, the shading pass uses the ids to load the triangle's vertices, computes barycentric coordinates (the pixel's position as weights of the three corners), interpolates the vertex data, works out texture coordinate derivatives and shades. They pay for the smaller buffer by recomputing those values per pixel, and argue that on bandwidth-limited platforms this trade is worth it; their results show the largest gains at high sample counts (multisampling) on GPUs with deep cache hierarchies. Their pipeline does not address transparency.

Bevy's meshlet renderer shows a current version. Geometry is drawn as clusters (meshlets) whose triangle index gets 7 bits, so at most 128 triangles each; the raster pass packs (cluster id << 7) | triangle index, puts the depth in the upper 32 bits of a 64-bit value with the ids below, and writes it with an atomic max, so the depth decides which surface each pixel keeps in a single write. The material pass reads the ids back, fetches the three vertices, transforms them and computes perspective-correct barycentrics and their screen-space derivatives analytically, following code from ConfettiFX's The-Forge that the source links. Those derivatives stand in for the hardware's automatic ones, which are not available because the triangle is not being rasterised at that point.

## Data contract

In: per pixel a packed id (and depth); per frame the cluster or instance tables, vertex and index buffers, transforms and materials. Out: shaded colour, or the attributes a later pass needs. The id layout limits counts: in Bevy's packing, 7 bits of triangle index per cluster and the remaining bits for the cluster id.

## Implementation sequence

1. Draw all opaque geometry once with a minimal shader that outputs depth and a packed id (instance or cluster, plus triangle).
2. Resolve visibility with the depth test, or with a 64-bit atomic that holds depth above the ids if software rasterisation or compute is used.
3. In a full-screen or tiled pass, unpack the id for each pixel and load the triangle's three vertices.
4. Transform them, compute barycentrics for the pixel centre and their derivatives across neighbouring pixels.
5. Interpolate normals, texture coordinates and other attributes; sample textures with the computed derivatives.
6. Shade; group pixels by material (Burns and Hunt build per-material tile lists) to keep shader work coherent.
7. Draw transparent geometry afterwards in a forward pass.

## Pitfalls and failure modes

Wrong derivatives make textures shimmer or pick the wrong mip level. Id bit budgets overflow quietly in big scenes; size the fields for the worst case. Every pixel re-fetches vertex data, so a vertex format that is slow to read or decompress makes shading slower. Materials with many shader variants need sorting or tiling by material, or one large shader with branches. Transparency and blending do not fit, as the paper says. Perspective correction is easy to get wrong; the barycentrics must account for each vertex's depth (the 1/w terms in the cited code).

## Performance notes

The write per pixel is small: four bytes against a g-buffer of 16 to 32 bytes per sample in the paper's figures. The paper reports its own speedups over a g-buffer pipeline, largest at high sample counts; no measurements were taken for this card.

## Test vectors

Packing as in Bevy: cluster 5, triangle 3 gives (5 << 7) | 3 = 643; unpacking 643 gives cluster 643 >> 7 = 5 and triangle 643 & 127 = 3. Barycentrics: a triangle with corners (0, 0), (1, 0) and (0, 1) on screen, all at the same depth, and a pixel at (0.25, 0.25) give weights (0.5, 0.25, 0.25). Storage at 1920 x 1080: 4 bytes per pixel is 8,294,400 bytes, against 49,766,400 bytes for a 24-byte g-buffer.

## Alternatives

Classic deferred shading with a g-buffer, simpler with ordinary materials. Forward or clustered forward shading (see the clustered light culling card), which handles transparency and many materials directly. A depth prepass followed by forward shading, which also avoids shading covered surfaces at the cost of drawing geometry twice.

---
id: rendering.hex-tiling
title: Hex-tiling to hide texture repetition
summary: Hide the grid of a repeating texture by blending three randomly offset and rotated samples per pixel from the nearest hexagonal tiles, with sharp weights that favour bright or bumpy samples so seams follow the texture.
domain: rendering
tags:
  - texture-tiling
  - anti-repetition
  - texture-bombing
  - stochastic-texturing
  - materials
status: draft
diagram:
  file: hex-tiling.svg
  alt: "Left top, a patch of hexagons with three highlighted centres joined into a triangle around a pixel, labelled with barycentric weights w1, w2 and w3; each hexagon has its own offset and rotation from its id. Below, the blend: each weight raised to the 7th power and multiplied by the sample's luminance (or a normal map's slope), then normalised, and a seam profile showing a narrow transition compared with a plain average. Right, the steps of Mikkelsen's hextiling.h from the triangle grid to the blended result."
demo:
  id: hextile
  animated: true
references:
  - kind: code
    repo: mmikk/hextile-demo
    commit: 43c3ed7e18e1e4539fa9323f72d5e2a65147ebb3
    path: hextile-demo/hextiling.h
    lines:
      - 10
      - 36
    sha256: dc35e86517d9a21ccaade9e82c7e64c75337af9abe75484dafaf433c92899564
    licence: MIT
    note: The triangle grid - scale the coordinates, skew them into a simplex grid, find the three surrounding hex centres and the barycentric weight of each.
  - kind: code
    repo: mmikk/hextile-demo
    commit: 43c3ed7e18e1e4539fa9323f72d5e2a65147ebb3
    path: hextile-demo/hextiling.h
    lines:
      - 155
      - 176
    sha256: 5951ff5c6ecb5c7f81aa5ff9408d1edc8dd1e9d8e350550810405fae75f0f270
    licence: MIT
    note: Hex centre back in texture space, and a per-tile rotation angle made from the integer tile id, remapped to plus or minus pi and scaled by the rotation strength.
  - kind: code
    repo: mmikk/hextile-demo
    commit: 43c3ed7e18e1e4539fa9323f72d5e2a65147ebb3
    path: hextile-demo/hextiling.h
    lines:
      - 110
      - 152
    sha256: 7806a77b6bd319d423001d0e87105bd5a72966d57233005ea6c3cecb91e09f84
    licence: MIT
    note: Colour lookup - rotate and offset the coordinates per tile, sample with rotated gradients so mip selection stays right, weight by luminance and the barycentric weights raised to the 7th power, normalise and blend.
  - kind: code
    repo: mmikk/hextile-demo
    commit: 43c3ed7e18e1e4539fa9323f72d5e2a65147ebb3
    path: hextile-demo/hextiling.h
    lines:
      - 58
      - 103
    sha256: 9988010871eaed8de758c3a61ea9f0779d3ef1755f6a2bca4248f59186c11fcc
    licence: MIT
    note: Normal map version - the same three lookups, but the slope of each sampled normal is used as the per-tile weight and the derivatives are rotated back before blending.
  - kind: code
    repo: mmikk/hextile-demo
    commit: 43c3ed7e18e1e4539fa9323f72d5e2a65147ebb3
    path: hextile-demo/hextiling.h
    lines:
      - 197
      - 209
    sha256: 1f62cd841fcf7a89f0f2a703c06602f26eb6084c6b20c089c1275d3577d1c882
    licence: MIT
    note: Gain3 - an optional contrast curve on the three weights that sharpens or softens the seams between tiles, renormalised to sum to one.
  - kind: doc
    title: Morten S. Mikkelsen, Practical Real-Time Hex-Tiling (Journal of Computer Graphics Techniques, 2022)
    url: https://jcgt.org/published/0011/03/05/
  - kind: doc
    title: Eric Heitz and Fabrice Neyret, High-Performance By-Example Noise using a Histogram-Preserving Blending Operator (HPG 2018)
    url: https://eheitzresearch.wordpress.com/722-2/
related:
  - rendering.triplanar-mapping
  - procedural.herringbone-wang-tiles
  - rendering.parallax-occlusion-mapping
  - procedural.noise-simplex
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

One ordinary tiling texture (colour, or a tangent-space normal map), texture coordinates that may be scaled up so the texture repeats many times across a floor, wall or terrain, and a pixel shader that can take screen-space derivatives and sample with explicit gradients. A repeat of the texture is called a tile. When the same tile repeats across a big surface, the eye quickly spots the grid. Hex-tiling assumes the texture looks plausible when it is shifted and turned a little, which is true for ground, rock, grass, sand and most organic surfaces, and less true for bricks, planks or text, which have a fixed direction and layout.

## Reference mechanism

The surface is covered by an invisible grid of hexagons, each hexagon about a third of a texture repeat across. Every hexagon gets its own random offset into the texture and, optionally, its own rotation, both derived from the hexagon's integer id so they are stable from frame to frame with no stored data. Inside a hexagon the pixel would show only that hexagon's shifted, rotated copy, which on its own would leave hard seams. To hide the seams, every pixel blends the copies of the three nearest hexagon centres.

Mikkelsen's demo finds those three centres with a triangle grid. The coordinates are scaled by 2 times the square root of 3 and skewed so that equilateral triangles become right-angled cells, the same trick simplex noise uses. The cell's integer corner gives the three triangle corners, which are the hexagon centres, and the fractional part gives three barycentric weights that add up to one: one at a centre, falling to zero at the far edge of its hexagon. For each of the three centres the shader rotates the coordinates about that centre, adds a hash of the centre's id as the random offset, and samples the texture. It passes the rotated screen-space gradients to the sampler explicitly, because the rotated coordinates jump between neighbouring pixels at hexagon borders, and automatic mip selection there would pick the smallest mip and leave a line of blur.

The blend is what separates this method from older texture bombing. Simply averaging three random copies washes out contrast and looks blurry. Here each barycentric weight is raised to the 7th power, which makes one tile dominate almost everywhere and keeps the transition band narrow. Each weight is also multiplied by a measure of the sample itself: for colour, its luminance; for a normal map, how steep the sampled normal is. A bright or bumpy sample wins over a dull or flat one in the overlap, so the seam follows features in the texture, such as the edge of a pebble, instead of cutting a straight line through them. Those measures are softened with a fixed contrast of 0.6 so they nudge rather than override the geometric weight. The weights are then normalised to sum to one, and an optional gain curve can make the seams sharper or softer.

The paper builds on Heitz and Neyret's by-example noise, which keeps the texture's histogram intact by blending in a transformed space but needs a precomputed transform texture and an inverse lookup. Mikkelsen drops histogram preservation and uses the weighting above, so the shader samples the original texture and nothing has to be baked.

## Data contract

Input: texture T, sampler, uv, rotation strength r in [0, 1] (0 is offsets only), optional gain g (0.5 means none). Per pixel: dUVdx, dUVdy = screen derivatives of uv. TriangleGrid(uv) -> (w1, w2, w3), integer centres v1, v2, v3. For each i: rot_i = rotation by angle(v_i) x r, where angle comes from |x y| + |x + y| + pi folded into [-pi, pi]; cen_i = centre of v_i in uv space; uv_i = rot_i(uv - cen_i) + cen_i + hash(v_i); c_i = T.SampleGrad(uv_i, rot_i dUVdx, rot_i dUVdy). Weights: D_i = luminance(c_i) for colour, or sqrt(|d_i|^2 / (1 + |d_i|^2)) for normals, the sine of how far the sampled normal tilts from straight up, where d_i is its slope; D_i = lerp(1, D_i, 0.6); W_i = D_i x w_i^7; W /= sum(W); optional gain. Output: sum of W_i c_i. For normal maps the sampled slopes are rotated back by rot_i before blending.

## Implementation sequence

1. Port the triangle-grid function: scale, skew, floor, and the two cases for the upper and lower triangle of each cell.
2. Add a cheap 2D hash of the integer centre for the offset, and the per-centre rotation from the same id.
3. Take the screen derivatives of the unrotated uv once, then rotate them for each of the three samples and sample with explicit gradients.
4. Weight by luminance (colour) or slope (normals), raise the barycentrics to the 7th power, normalise and blend.
5. For normal maps, sample derivatives, rotate them back into the surface frame, blend, and rebuild the normal; keep the rotation strength low or zero if the normal map's average is tilted.
6. Expose tile rate, rotation strength and seam contrast to artists, and apply the same hexagons to every texture of a material so colour, normal and roughness stay aligned.

## Pitfalls and failure modes

Sampling without the rotated gradients gives a thin line of wrong mip level at every hexagon border. Rotating a normal map whose average normal is not straight up shows each hexagon tilted a different way under lighting; the demo's notes point out that a tiling normal map is not always a tiling height map, and rotation should be reduced or the map corrected. Directional textures (brick, wood grain, tyre tracks) look wrong when rotated; use offsets only. Very large texture coordinates far from the origin lose precision in the skew and hash; the repository ships a separate world-space variant for that reason. Blending three different copies of each texture in a material separately with different weights makes colour and normal disagree at seams; compute the weights once and share them. The method does not preserve the texture's histogram exactly, so very sparse features can thin out slightly in the overlap bands. Features larger than a hexagon get cut in half.

## Performance notes

Three texture samples instead of one for every hex-tiled texture, plus a little arithmetic, so the cost grows with the number of textures in the material; sharing one set of weights and centres across all of them keeps the extra work to the samples themselves. Explicit-gradient sampling may be slightly slower than implicit sampling on some hardware. No timings were taken for this card.

## Test vectors

Traced by hand from the cited code on 15 Dec 2026. TriangleGrid at uv (0, 0): weights (1, 0, 0), first centre (0, 0); the pixel shows only that tile. At uv (0.1, 0.05): weights about (0.554, 0.200, 0.246) with centres (0, 0), (0, 1) and (1, 0). Hexagon centre (1, 0) lies at uv (0.2887, 0) and centre (0, 1) at (0.1443, 0.25), so neighbouring centres are 1/(2 sqrt 3), about 0.289 texture units apart. Rotation angle before scaling: centre (0, 0) gives pi, (1, 0) gives -2.1416, (1, 1) gives -0.1416 radians. Barycentrics (0.5, 0.3, 0.2) with equal luminance blend as about (0.971, 0.027, 0.002) after the 7th power and normalising; equal barycentrics (1/3 each) stay equal.

## Alternatives

Plain tiling with large detail textures or macro variation blended on top. Texture bombing with random stamps over a base. Wang tiles or herringbone tiles, which pick whole pre-made tiles whose edges match. Histogram-preserving by-example noise (Heitz and Neyret), higher quality for stochastic textures but with a precomputed transform. Texture synthesis offline into one huge unique texture, or virtual texturing.

---
id: lighting.ltc-area-lights
title: Rectangular area lights with linearly transformed cosines
summary: Light surfaces from a glowing rectangle such as a window or screen by turning the shading integral into a closed-form sum over its four edges, with a small fitted table bending it to match glossy highlights.
domain: lighting
tags:
  - area-lights
  - ltc
  - pbr
  - form-factor
  - shading
status: draft
diagram:
  file: ltc-area-lights.svg
  alt: Left, a shaded point on a floor under a rectangular light, with the four corner directions drawn from the point to the light. Middle, the same rectangle after the inverse transform from a lookup table, drawn as a squashed quadrilateral on a hemisphere, and the four edge terms that add up to a vector form factor. A note shows the diffuse case uses the identity matrix. Right, three.js's steps, from building the corners to adding the specular and diffuse results.
demo:
  id: ltc
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js
    lines:
      - 278
      - 293
    sha256: c4636e82162a141fb2c79182e9e55d663f9dc08cbea3cbfa341ab44f1353c4b7
    licence: MIT
    note: Table lookup coordinates - roughness across, sqrt(1 - cos of the view angle) down, on a 64 x 64 table with half-texel scale and bias.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js
    lines:
      - 295
      - 321
    sha256: 3101512c58c8d0654bcd2ff5e263f647edec421378f41d05b6cd0d7af1dfa644
    licence: MIT
    note: Per-edge term, the cross product of two corner directions scaled by a rational fit to theta over sin(theta) over 2 pi, and the horizon-clipping approximation (l squared + f.z) / (l + 1).
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js
    lines:
      - 323
      - 385
    sha256: d3fe69425c8f1c8f0c1ea46e251dcc2d8a879f19ead764a9668217b49b581a30
    licence: MIT
    note: LTC_Evaluate - skip points behind the light, build a frame from normal and view, apply the inverse matrix, normalise the corners, sum the four edge terms and clip to the horizon.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js
    lines:
      - 502
      - 525
    sha256: 9089c84f2b11e16f53f1f00307f14b662a98391bbb85ba261f8c31c9bfb8309d
    licence: MIT
    note: The rect light - corners from centre and half extents, two table reads, a matrix with four non-trivial entries, a Fresnel scale and bias from the second table, then specular with that matrix and diffuse with the identity.
  - kind: doc
    title: Heitz, Dupuy, Hill and Neubelt, Real-Time Polygonal-Light Shading with Linearly Transformed Cosines (SIGGRAPH 2016, project page)
    url: https://eheitzresearch.wordpress.com/415-2/
  - kind: doc
    title: Linearly transformed cosines reference code and fitting tools (selfshadow/ltc_code)
    url: https://github.com/selfshadow/ltc_code
  - kind: doc
    title: SIGGRAPH 2016 Advances in Real-Time Rendering course notes (Hill and Heitz, area lights from research to production)
    url: https://blog.selfshadow.com/publications/s2016-advances/
related:
  - rendering.pbr-brdf
  - lighting.spherical-harmonics-irradiance
  - rendering.clustered-light-culling
  - rendering.percentage-closer-soft-shadows
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A shaded point with a position, a surface normal, a view direction and a material roughness, plus a light shaped like a flat rectangle (a window, a TV screen, a ceiling panel) given by its centre and two half-extent vectors, with a uniform brightness. Ordinary game lights are points or spots: all their light comes from one spot, so highlights stay tiny and soft lighting from a large source looks wrong. Getting the right answer for a large light means adding up the material's response over every direction the rectangle covers, which is far too slow to do by sampling in real time. The method needs two small precomputed tables (64 by 64 texels) that were fitted offline to the GGX reflection model.

## Reference mechanism

The key fact is old: for a perfectly matte surface, the light arriving from a flat polygon has an exact formula. Project the polygon's corners onto a unit sphere around the shaded point, and for each edge take the angle between its two corner directions and the direction perpendicular to both; adding those four terms gives a vector (the "vector form factor") whose up component is the answer. Heitz, Dupuy, Hill and Neubelt showed that a glossy reflection lobe can be approximated by taking that matte (cosine) lobe and stretching, squashing and tilting it with a 3 x 3 matrix. Integrating the stretched lobe over the light is the same as integrating the plain cosine lobe over the light after moving its corners by the inverse matrix, so the same exact edge formula still works. The fitted inverse matrices, one per roughness and viewing angle, are what the table stores.

three.js does this for its RectAreaLight. It builds the four corners counter-clockwise from the centre and half extents, and returns nothing if the point is behind the light's plane. It looks up the table with roughness on one axis and sqrt(1 - cos of the view angle) on the other, and reads four numbers that fill the non-trivial entries of the inverse matrix. It builds a frame from the normal and the view direction, moves the corners into that frame and through the matrix, normalises them, and sums four edge terms. Each edge term uses a cheap rational fit in place of the angle divided by its sine. Light from below the surface's horizon is removed with an approximation that treats the summed vector as if it came from a sphere. The specular result is scaled by a Fresnel factor read from the second table; the diffuse result runs the same code with the identity matrix, which is the exact matte formula.

## Data contract

In: shaded position P, normal N, view V, roughness, light centre, half-width and half-height vectors, colour; tables ltc_1 (inverse matrix entries a, b, c, d) and ltc_2 (Fresnel scale and bias). Inverse matrix: [[a, 0, b], [0, 1, 0], [c, 0, d]] by column, as three.js builds it. Out: a specular and a diffuse factor in 0..1, multiplied by the light colour and the material's specular and diffuse colours. The rectangle must be wound counter-clockwise seen from its lit side; three.js's light shines along its local negative Z.

## Implementation sequence

1. Store the light as centre plus two half-extent vectors and build the four corners in a fixed counter-clockwise order.
2. Bake or ship the two fitted tables (the reference fitting code is public) and upload them as filtered textures.
3. Per pixel, return zero if the point is behind the light plane.
4. Look up the table from roughness and view angle, and build the inverse matrix.
5. Build the frame from N and V, transform the four corners, normalise them and add the four edge terms.
6. Clip to the horizon and take the result; repeat with the identity matrix for diffuse.
7. Multiply specular by the table's Fresnel terms and both by the light colour.

## Pitfalls and failure modes

Winding matters: with the corners in the wrong order the sign flips and the light either vanishes or turns negative. The horizon step is an approximation. In this card's checks (see test vectors) it matched the exact matte answer when the light was straight overhead but came out 8% too bright for a light offset to the side and about 20% too bright for a wall-mounted panel low over the floor. three.js keeps a commented-out table-based version of that step. The tables are fitted to one reflection model (GGX) and one Fresnel approximation; other materials need new fits. Area lights cast no shadows in this method; shadows need a separate technique and usually do not match the light's size. Textured lights (a TV showing a picture) need extra work: the paper and course notes describe filtered texture lookups.

## Performance notes

Two texture reads and roughly the cost of four edge terms twice (specular and diffuse) per light per pixel; no sampling and no noise. Cost grows with the number of area lights touching each pixel, so pair it with light culling. The tables are small (64 x 64, two RGBA textures). No timings were taken for this card.

## Test vectors

Diffuse (identity matrix), float64 port of the cited three.js lines run on 14 Dec 2026, against the exact polygon formula. A 2 m x 2 m light facing straight down onto a point on the floor: 1 m above gives 0.5541 (exact 0.5541); 2 m above gives 0.2395 (exact 0.2395); 1 m above but with its centre 1.5 m to the side gives 0.1755 (exact 0.1624). A 2 m x 2 m vertical panel 2 m away, spanning heights 0.2 to 2.2 m, gives 0.0919 (exact 0.0768). The same panel wound the other way gives 0 because of the back-face test. For comparison, treating the overhead 2 m x 2 m light at 1 m as a point at its centre gives 4 / pi = 1.273, more than twice the true value.

## Alternatives

Several point lights scattered over the rectangle (simple, noisy or banded). The "representative point" trick, which picks one point on the light for the highlight (cheap, less accurate for rough materials). Spherical-harmonics or baked lightmaps for lights that never move. Stochastic sampling with denoising, as in ray-traced renderers, which also gives soft shadows but needs a denoiser.

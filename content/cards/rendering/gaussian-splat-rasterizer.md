---
id: rendering.gaussian-splat-rasterizer
title: Rendering 3D Gaussian splats with tiles, depth sort and front-to-back blending
summary: Project each 3D Gaussian to a 2D ellipse, count the screen tiles it touches, sort by depth, and let each pixel blend its tile's ellipses front to back until it is opaque.
domain: rendering
tags:
  - gaussian-splatting
  - rasterisation
  - compute
  - tiles
  - radiance-field
  - sorting
  - discovered-via-blueprintbin
status: draft
diagram:
  file: gaussian-splat-rasterizer.svg
  alt: 'Outline of Rendering 3D Gaussian splats with tiles, depth sort and front-to-back blending. Left: the 6 steps of the implementation sequence in order, from "For each splat, cull by depth, finiteness and opacity, then project its covariance to 2D and invert it" to "Launch one thread per pixel". Right: the implementation it describes: Brush splat renderer (ArthurBrussee/brush). Bottom: the main cost note.'
references:
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-render/src/render.rs
    lines:
      - 168
      - 214
    sha256: caad7c7b3816c3efe03b7552317ce279bb6f84f9bc81aa23892a8d5f837656e8
    licence: Apache-2.0
    note: radix_argsort in render.rs
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-render/src/kernels/project_forward.rs
    lines:
      - 40
      - 93
    sha256: 6aa620fbfe65e60359a25d9676efad148f342285e5787c28b9357ec9edc413fc
    licence: Apache-2.0
    note: mean_c in project_forward.rs
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-render/src/kernels/project_forward.rs
    lines:
      - 94
      - 149
    sha256: baaadb07247ed44f2ea647dd2a4afec444e905122a4dd2efe841fcdfe7d8e809
    licence: Apache-2.0
    note: power_threshold in project_forward.rs
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-render/src/kernels/rasterize.rs
    lines:
      - 40
      - 98
    sha256: 27473c3b3faed14dbfc5be6fa42414d773744383ee6298aa2a579e02461c1a65
    licence: Apache-2.0
    note: pixel_coord_x in rasterize.rs
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-render/src/kernels/rasterize.rs
    lines:
      - 101
      - 159
    sha256: 31d850673a69e305520d793948a8363df8bc8eca2e892f8a070ee4cb4067a112
    licence: Apache-2.0
    note: alpha_eff in rasterize.rs
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-render/src/kernels/rasterize.rs
    lines:
      - 162
      - 189
    sha256: 0807c68c956e030a1ef8b524f50f294664f31347f543072cf937cdc9eb86534d
    licence: Apache-2.0
    note: max_useful_isect in rasterize.rs
implementations:
  - id: arthurbrussee-brush
    variant: Brush splat renderer
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    tech: Rust
    licence: Apache-2.0
    summary: A project kernel culls splats and turns each into a 2D ellipse with an inverse covariance and an opacity-based bounding box; a radix sort orders the visible splats by depth, a prefix sum of per-splat tile counts builds the tile lists, and a rasterise kernel per pixel loads batches of its tile's splats into shared memory and blends them until transmittance is nearly zero.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/render.rs
        lines:
          - 54
          - 100
        sha256: 2512191b0cbd948ef464026e3c7bcb7a940b69e79621f3a72ff7860efa046165
        licence: Apache-2.0
        note: half_max_render_fov in render.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/render.rs
        lines:
          - 168
          - 214
        sha256: caad7c7b3816c3efe03b7552317ce279bb6f84f9bc81aa23892a8d5f837656e8
        licence: Apache-2.0
        note: radix_argsort in render.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/render.rs
        lines:
          - 280
          - 339
        sha256: 1225e56b8a2f4179da0029f1841ee8a6a383b4ad31349c08c70576a11bf80c01
        licence: Apache-2.0
        note: out_img in render.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/kernels/project_forward.rs
        lines:
          - 40
          - 93
        sha256: 6aa620fbfe65e60359a25d9676efad148f342285e5787c28b9357ec9edc413fc
        licence: Apache-2.0
        note: mean_c in project_forward.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/kernels/project_forward.rs
        lines:
          - 94
          - 149
        sha256: baaadb07247ed44f2ea647dd2a4afec444e905122a4dd2efe841fcdfe7d8e809
        licence: Apache-2.0
        note: power_threshold in project_forward.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/kernels/rasterize.rs
        lines:
          - 40
          - 98
        sha256: 27473c3b3faed14dbfc5be6fa42414d773744383ee6298aa2a579e02461c1a65
        licence: Apache-2.0
        note: pixel_coord_x in rasterize.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/kernels/rasterize.rs
        lines:
          - 101
          - 159
        sha256: 31d850673a69e305520d793948a8363df8bc8eca2e892f8a070ee4cb4067a112
        licence: Apache-2.0
        note: alpha_eff in rasterize.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/kernels/rasterize.rs
        lines:
          - 162
          - 189
        sha256: 0807c68c956e030a1ef8b524f50f294664f31347f543072cf937cdc9eb86534d
        licence: Apache-2.0
        note: max_useful_isect in rasterize.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/bwd/kernels/rasterize_backwards.rs
        lines:
          - 25
          - 65
        sha256: 9fb0c426ee548a24854353ac3d836d91a0f342270298fdc96b96d795251861d6
        licence: Apache-2.0
        note: SPLAT_BATCH in rasterize_backwards.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/bwd/kernels/rasterize_backwards.rs
        lines:
          - 75
          - 98
        sha256: 85ed0978f7c3dfcfd1dde6e305c9b8f952111aa2ba3c6cb966ea1d0bc1811353
        licence: Apache-2.0
        note: CasAtomicAdd in rasterize_backwards.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/bwd/kernels/rasterize_backwards.rs
        lines:
          - 118
          - 159
        sha256: 632608aa8fe420e2db56ed19ce59850931800b7c8e7794f2b88278681114916b
        licence: Apache-2.0
        note: v_splats in rasterize_backwards.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/bwd/kernels/rasterize_backwards.rs
        lines:
          - 191
          - 228
        sha256: d4ccd33f5d4514485425364e09d872f09c0a20b824731aaa9049116206b6b13e
        licence: Apache-2.0
        note: load_pixel_state in rasterize_backwards.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/bwd/kernels/rasterize_backwards.rs
        lines:
          - 274
          - 331
        sha256: fe3bd6d27105b7f90eb5fb4750602b39c26d3b402352fbca979b8fdb320168be
        licence: Apache-2.0
        note: pixel_rank in rasterize_backwards.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/bwd/kernels/rasterize_backwards.rs
        lines:
          - 332
          - 389
        sha256: 8c4af76516a29a7a96ea52591085b8f59089aa5e5ca4c116ffff5c40a2b84f39
        licence: Apache-2.0
        note: v_alpha_eff in rasterize_backwards.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/bwd/kernels/project_backwards.rs
        lines:
          - 79
          - 123
        sha256: 9713d4baabd65c39d315975cba95d06cad03e69a772710bbd3f2f838d3e2be4a
        licence: Apache-2.0
        note: inverse2x2_vjp in project_backwards.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/bwd/kernels/project_backwards.rs
        lines:
          - 200
          - 249
        sha256: 61d7235e6483f27830c06829f68ce2f34f60aa2240c589583c80512270735e13
        licence: Apache-2.0
        note: v_opac_base in project_backwards.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/bwd/kernels/project_backwards.rs
        lines:
          - 250
          - 302
        sha256: e12580ce2e552c5fc946fa89dce0b63176b8379201d4acd9570e84aded225c1a
        licence: Apache-2.0
        note: v_cov2d in project_backwards.rs
related:
  - engine.gpu-radix-sort
  - rendering.visibility-buffer
  - rendering.frame-graph
  - voxels.sparse-voxel-octree-traversal
  - geometry.meshlet-building
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A set of splats, each with a 3D mean, a rotation quaternion, three log scales, a raw opacity and a colour; a camera with view transform and projection; the image and tile sizes (tiles are square blocks of pixels, 16 on a side is typical); a background colour. A GPU with atomics, a prefix sum and a radix sort over key-value pairs.

## Reference mechanism

A pass over all splats first decides which are worth drawing. Each splat's mean is moved into view space and dropped if it is not finite, beyond a huge distance, or closer than 0.01 in front of a pinhole camera (other camera models drop splats by angle from the axis instead). The scale is exponentiated, the quaternion must have a non-zero length, and opacity is passed through a sigmoid. The 3D covariance (rotation times scale, squared) is projected to a 2D covariance with the local Jacobian of the projection, optionally with the Mip-Splatting filter that enforces a minimum footprint and compensates opacity for it. A splat with opacity below one 255th is dropped because it could never change an 8-bit pixel. The inverse of the 2D covariance, the conic, defines the ellipse. Setting the pixel contribution equal to one 255th gives a power threshold, the natural log of opacity times 255, and from it the half-width and half-height of the ellipse's bounding box. The box is compared with the screen, and the number of tiles it covers (testing each against the ellipse, not just the box) is stored; the total over all splats is accumulated with an atomic add. The visible splats are then sorted by view depth with a radix argsort, a prefix sum over their tile counts gives each splat its slot in a big list of splat-tile intersections, and that list is sorted by tile so each tile has a contiguous range. Rasterisation runs one thread per pixel in workgroups of one tile. The workgroup reads its tile's range, then loops over it in batches: threads cooperatively copy a batch of projected splats (centre, conic, colour and opacity) into shared memory, synchronise, and each pixel walks the batch in depth order. For a splat it computes sigma, half of the squared distance from the splat centre measured with the conic, takes alpha as the opacity times the exponential of minus sigma, capped at 0.999, and skips it if sigma is negative or alpha is below a small cutoff. Otherwise it adds alpha times transmittance times the colour to the pixel and multiplies the transmittance by one minus alpha. A pixel is done once the next transmittance would drop to 1e-4 or below, and the tile stops fetching batches when all its pixels are done. The final colour adds the leftover transmittance times the background, and alpha is one minus transmittance.

## Data contract

Splat: { mean: vec3, quat: vec4, logScale: vec3, rawOpacity, colour }. Projected splat lanes: { x, y, conic00, conic01, conic11, opacity, r, g, b }. Per pixel: sigma = 0.5 (c00 dx^2 + 2 c01 dx dy + c11 dy^2); alpha = min(0.999, opacity * exp(-sigma)); colour += T * alpha * c; T *= 1 - alpha; stop when T <= 1e-4. Counts: numVisible, numIntersections (atomic).

## Implementation sequence

1. For each splat, cull by depth, finiteness and opacity, then project its covariance to 2D and invert it.
2. Compute the opacity-based power threshold and the ellipse's bounding box; skip it if off-screen.
3. Count the tiles the ellipse touches and add them to a global total.
4. Read the visible and intersection counts back, then sort visible splats by depth.
5. Prefix-sum the tile counts, write one (tile, depth) key per intersection and sort by tile.
6. Launch one thread per pixel; each workgroup stages its tile's splats into shared memory in batches.
7. Blend front to back with transmittance; stop early when the pixel is opaque.
8. Write the packed colour and alpha.

## Pitfalls and failure modes

A bounding box from a fixed multiple of the largest scale wastes tiles on thin needle-shaped splats; the opacity-based extent follows the actual ellipse. Sorting once per frame by centre depth gives popping when large splats overlap, which is an accepted approximation. The counts must be read back before sizing the intersection buffers, which stalls the pipeline unless the buffers are over-allocated. Barriers inside non-uniform control flow are illegal on WebGPU, so loop bounds read from shared memory must be marked uniform. Skipping the alpha cutoff leaves faint haze from thousands of nearly transparent splats.

## Performance notes

Cost depends on the number of splat-tile intersections, so large, nearby splats are the expensive ones; the early exit once transmittance is tiny cuts per-pixel work in dense scenes. The depth sort and the intersection sort are the main fixed costs. No timings were measured for this card.

## Test vectors

Opacity 0.5 gives a power threshold of ln(127.5) = 4.85, so the ellipse extends to where sigma is 4.85. A splat with opacity 0.003 is below 1/255 = 0.0039 and is culled. A pixel with two splats in front-to-back order, alphas 0.5 and 0.5, ends with transmittance 0.25 and weights 0.5 and 0.25 on the two colours.

## Alternatives

Rendering splats as sorted alpha-blended quads in a vertex and fragment pipeline is simpler and runs everywhere, at the cost of per-pixel overdraw. Ray-marching a voxel radiance field needs no sort but samples empty space. Converting a splat scene to a triangle mesh loses view-dependent colour. Order-independent approximations avoid the sort but blend incorrectly where splats overlap.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ArthurBrussee/brush (Apache-2.0), read at the pinned commits above. This card is the registry's own description of that code.

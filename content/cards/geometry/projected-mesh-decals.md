---
id: geometry.projected-mesh-decals
title: Projected mesh decals
summary: Put a bullet hole, footprint or sticker on any surface by clipping the target mesh's triangles to a box-shaped projector and taking texture coordinates from the box, so the decal wraps over curves and corners as a small extra mesh.
domain: geometry
tags:
  - decals
  - clipping
  - meshes
  - uv
  - threejs
status: draft
diagram:
  file: projected-mesh-decals.svg
  alt: "Left, a curved surface seen from the side with a box-shaped projector over it. The triangles inside the box are kept, those outside are cut away, and one triangle crossing the box's side is shown being clipped: with one corner outside, the part inside becomes a four-sided shape split into two triangles; with two corners outside, one smaller triangle remains. A small square shows the texture coordinates coming from the box: u = 0.5 + x / width, v = 0.5 + y / height. Right, three.js DecalGeometry's steps, from moving the mesh into projector space to drawing with a polygon offset."
demo:
  id: decal
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/geometries/DecalGeometry.js
    lines:
      - 189
      - 207
    sha256: f6bdbf53bb928ccbe131bdf586893f8612db8a5beba54b713b33580c6c6868d2
    licence: MIT
    note: pushDecalVertex - each vertex goes from the mesh's local space to world space, then into the projector's space through the inverse of its matrix; normals are moved to world space with the mesh's normal matrix.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/geometries/DecalGeometry.js
    lines:
      - 149
      - 187
    sha256: 7ff223e4fd055e9aed9168b8c1828544f68f192363c25086c9d6b5f35fca028e
    licence: MIT
    note: The six clips against the projector box (plus and minus x, y and z), then UVs of 0.5 + x / width and 0.5 + y / height while still in projector space, then each vertex moved back to world space.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/geometries/DecalGeometry.js
    lines:
      - 209
      - 358
    sha256: f20a6b8d7d259e66ae778fb5bfe46a7515c7b51f605c8cd531d97e916418d4f8
    licence: MIT
    note: clipGeometry - per triangle, count corners beyond the plane at half the box size; none keeps it, one splits the remaining quad into two triangles, two keeps one smaller triangle, three drops it.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/geometries/DecalGeometry.js
    lines:
      - 360
      - 392
    sha256: d2890ed7615bef8136221f01e98d72b4412659f5416192dc947f816e6b98daee
    licence: MIT
    note: clip - the new corner where an edge crosses the plane, at the fraction d0 / (d0 - d1) along the edge, with the normal interpolated the same way.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/webgl_decals.html
    lines:
      - 61
      - 73
    sha256: bf719c681405c66d4a920035fdbc8981d7518d9170fa20ed7b492a6dfdda9329
    licence: MIT
    note: The decal material in the three.js example - transparent, depth test on, depth writes off and a polygon offset factor of -4 so the decal wins the depth test against the surface it lies on.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/webgl_decals.html
    lines:
      - 261
      - 271
    sha256: 9fd4ffee32a5d78948c0d50c4ddd175ab4213ce27c9811f8214d97322507dad6
    licence: MIT
    note: Placing a decal - position at the ray hit, orientation from a helper turned to face along the surface normal, an optional random spin about that axis, a random size, then a new DecalGeometry mesh with a fixed render order.
  - kind: doc
    title: three.js documentation, DecalGeometry
    url: https://threejs.org/docs/pages/DecalGeometry.html
related:
  - geometry.ray-triangle-intersection
  - terrain.vehicle-track-deformation
  - geometry.vertex-tangent-generation
  - rendering.weighted-blended-oit
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A target mesh (any triangles, with or without normals), a point on it where the decal should go (usually where a ray from the camera or a bullet hit it), an orientation that faces along the surface normal, a size (width, height and depth of the projector box) and a decal texture. Decals add detail that was not modelled: bullet holes, scorch marks, footprints, blood, graffiti, road markings, stickers. Painting them into the mesh's own texture would need unique texture space everywhere; a decal mesh only adds a few triangles where the decal is.

## Reference mechanism

Think of the decal as a slide projector shaped like a box. Everything of the target mesh inside the box gets the picture; everything outside is cut away. three.js DecalGeometry does exactly that on the CPU. It moves every triangle of the target into the box's own coordinate system, where the box is centred on the origin and lined up with the axes, so "inside" is simply each coordinate being within half the box size. It then clips the whole triangle list against the box's six faces, one face at a time. For each triangle it counts how many corners lie beyond the face. If none, the triangle is kept. If all three, it is dropped. If one corner is outside, the part left inside is a four-sided shape, which is split into two triangles using two new corners where the edges cross the face. If two corners are outside, one smaller triangle remains. New corners are placed where the edge crosses the plane, and their normals are blended the same way.

Because the surviving pieces are already in box space, texture coordinates come for free: u = 0.5 + x / width and v = 0.5 + y / height, so the box's front face maps the whole picture once. The pieces are moved back to world space and become a new mesh drawn on top of the target. The three.js example draws it with a transparent material, depth testing on but depth writes off, and a negative polygon offset so the decal is pushed slightly towards the camera and does not flicker against the surface it lies on.

## Data contract

In: the target's positions (and normals if present) and world matrix; the projector's position, rotation (Euler angles) and size vector. Out: a non-indexed triangle list with position, uv (0 to 1 across the box's width and height) and, if the target had normals, normal. Every output vertex is inside the box. The decal mesh is a separate object; the target is not changed.

## Implementation sequence

1. Build the projector matrix from position and rotation, and its inverse.
2. For every triangle corner of the target: local to world, then world to projector space. Move normals with the target's normal matrix.
3. Clip the triangle list against the six planes x = plus or minus width / 2, y = plus or minus height / 2, z = plus or minus depth / 2, one plane at a time, with the 0, 1, 2 or 3 corners outside rule.
4. For every surviving vertex, set u = 0.5 + x / width, v = 0.5 + y / height.
5. Move the vertices back to world space with the projector matrix and build the mesh.
6. Draw it with depth test on, depth writes off and a small polygon offset, after the surface it sits on.

## Pitfalls and failure modes

Triangles are not filtered by which way they face, so if the box is deeper than a thin wall the decal appears on both sides (see the test vectors); keep the depth small or drop triangles whose normal points away from the projector. On surfaces that slope steeply away from the projector the picture is stretched along the slope, since UVs come only from x and y in box space. Every decal is a new mesh and, in the example, a new draw call; games cap the number of decals and remove the oldest. Clipping a dense target is done on the CPU for every triangle, so large meshes should be narrowed first (only triangles whose bounds touch the box). Skinned or animated targets move away from a static decal mesh unless the decal is skinned too. Without a polygon offset or depth bias the decal flickers against the surface (z-fighting).

## Performance notes

Cost is linear in the number of target triangles, because every triangle is transformed and tested against six planes, plus a little for each one that is split; output size depends only on how much surface is inside the box. No timings were taken for this card.

## Test vectors

three.js DecalGeometry at the cited commit, run on 14 Dec 2026, size (1, 1, 1) unless stated. A 2 x 2 x 2 box mesh (12 triangles) with the projector at the centre of its front face (0, 0, 1), facing the default direction: 8 triangles (24 vertices), u and v from 0 to 1, all normals facing +z. The projector at the corner (1, 1, 1): 10 triangles wrapping three faces, u and v from 0 to 0.5 (only a quarter of the picture lies on the box). A thin 2 x 2 x 0.2 slab with the projector at its centre: 16 triangles, 8 on the front (normals +z) and 8 on the back (normals -z), so the decal shows on both sides. A sphere of radius 1 with 32 x 16 segments (960 triangles), projector at (0, 0, 1) sized (0.8, 0.8, 2): 93 triangles, all facing +z.

## Alternatives

Deferred or screen-space decals draw the projector box itself and, for each pixel it covers, rebuild the surface position from the depth buffer and look up the decal texture; no mesh clipping and cheap to add many, but they need a depth buffer and can bleed onto objects that pass through the box. Clustered decals list decals per screen cluster and apply them while shading. Painting into a texture unique to the surface (as the vehicle track card does for snow) keeps marks indefinitely at a fixed memory cost.

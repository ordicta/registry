---
id: rendering.planar-reflections-oblique-clipping
title: Planar reflections with an oblique near clip plane
summary: Draw a flat mirror or water surface by rendering the scene again from the camera reflected in its plane, with the projection matrix bent so its near plane lies on the mirror and nothing behind the mirror leaks into the reflection.
domain: rendering
tags:
  - reflections
  - projection-matrix
  - clipping
  - water
  - render-to-texture
status: draft
diagram:
  file: planar-reflections-oblique-clipping.svg
  alt: Left, a side view of a scene with a horizontal mirror line. The main camera is above the mirror looking down at it; the reflection camera is its mirror image below the line. The reflection camera's view frustum is drawn with its near plane tilted to lie exactly along the mirror, so a rock that sticks down through the mirror is cut off at the mirror line and only the part above it is rendered. A dashed line shows the ordinary near plane, which would have let the part below the mirror leak into the reflection. Right, the steps of three.js Reflector.
demo:
  id: oblique
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Reflector.js
    lines:
      - 128
      - 162
    sha256: 4b0e39d580156e37a7b60cfc01903de3e070655483d103d6e8df10ee4472380d
    licence: MIT
    note: Mirrored camera - skip if the mirror faces away (unless forced), reflect the camera position and its look-at target in the mirror plane, reflect the up vector, copy the projection and negate the view-offset terms because the image is flipped.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Reflector.js
    lines:
      - 164
      - 172
    sha256: 291bb9aa629151583a22edff5d5ce20e6dd61c032b864c8d8fad458f881f61e4
    licence: MIT
    note: Texture matrix - a 0.5 scale-and-bias times the reflection camera's projection and view times the mirror's world matrix, so the mirror's own vertices find where they land in the reflection texture.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Reflector.js
    lines:
      - 175
      - 218
    sha256: 7dc6421c0383484d9a43393d516ba7cfb7f46ba8001452d842038f40ad9c9936
    licence: MIT
    note: Oblique clipping, credited to Lengyel - the mirror plane in reflection-camera space, q = the frustum corner opposite the plane, plane scaled by 2 / dot(plane, q) replaces the third row (with +1 and an optional clip bias), with a separate orthographic branch.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Reflector.js
    lines:
      - 223
      - 238
    sha256: 523a11c683855e6725045989499b2b6216e2c0afb142e95c2b783e872a57b8e8
    licence: MIT
    note: Render pass - hide the mirror, turn off XR and shadow-map updates, render the scene into the multisampled half-float target with the reflection camera, then restore state.
  - kind: doc
    title: Eric Lengyel, Oblique View Frustum Depth Projection and Clipping (Journal of Game Development, 2005)
    url: https://terathon.com/lengyel/Lengyel-Oblique.pdf
  - kind: doc
    title: three.js documentation, Reflector
    url: https://threejs.org/docs/pages/Reflector.html
related:
  - rendering.screen-space-reflections
  - lighting.box-projected-reflection-probes
  - rendering.frustum-culling
  - rendering.reversed-z-depth
  - water.gerstner-waves
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A flat mirror, a polished floor or a calm lake can show an exact reflection by drawing the scene a second time from a camera mirrored in the surface's plane, into a texture the surface then samples. Unlike screen-space reflections it can show things that are off screen or hidden; unlike a cube map probe it is exact for that plane. The catch is that the mirrored camera sits behind the mirror, so anything between it and the mirror (the floor's underside, a rock that pokes below the water) would appear in the reflection. A seventh clip plane would fix it, but the cheap way, from Eric Lengyel's 2005 paper, is to move the projection's near plane onto the mirror. Inputs: the main camera's world matrix and projection, the mirror's plane (a point and a normal), and a render target.

## Reference mechanism

three.js Reflector does this each frame before the mirror is drawn. It takes the mirror's position and normal from its world matrix and gives up early if the camera is behind the mirror. It reflects the camera's position and a point one unit ahead of it in the mirror plane, places the reflection camera at the reflected position looking at the reflected point, reflects the up vector, and copies the main projection. Because a mirror image is flipped left to right, it negates the two projection terms that hold a view offset (elements 8 and 12) so off-centre projections still line up.

It then builds a texture matrix: a matrix that scales and offsets clip space from -1..1 to 0..1, times the reflection camera's projection and view, times the mirror's world matrix. In the mirror's shader each vertex is multiplied by this matrix and the fragment samples the reflection texture with a projective lookup, which lands each mirror pixel on the reflected scene behind it.

Finally the oblique clipping. The mirror plane is moved into the reflection camera's view space as (a, b, c, d). The point q is the corner of the view frustum farthest on the far side, chosen from the signs of a and b: q = ((sign(a) + P8) / P0, (sign(b) + P9) / P5, -1, (1 + P10) / P14) for a perspective projection P stored column by column. The plane is scaled by 2 / dot(plane, q) and written into the projection's third row, with 1 added to the z term and an optional clip bias subtracted. Clip-space z is now negative exactly behind the mirror plane, so the GPU's ordinary near clipping removes everything there. The side planes do not change. Lengyel shows the price: the far plane is no longer at the far distance but tilts to pass through q (the scale is chosen so it still clips nothing the original frustum could see), and depth precision is spread unevenly across the view. Reflector has a separate branch for orthographic cameras, where the -1 goes into the constant term. With the mirror hidden, it renders the scene into a multisampled half-float target, with XR and shadow-map updates turned off for the pass.

## Data contract

In: main camera (world matrix, projection), mirror world matrix (plane normal is its local +z), texture size, clip bias. Out per frame: reflection render target, texture matrix for the mirror shader. The modified projection is only valid for this pass; its depth values cannot be compared with the main view's.

## Implementation sequence

1. Get the mirror's world position and normal; stop if the camera is on the back side.
2. Reflect the camera position, a look-at point and the up vector in the plane.
3. Copy the projection; negate the view-offset terms for the flipped image.
4. Build the texture matrix: bias x projection x view x mirror world.
5. Transform the plane into the reflection camera's view space.
6. Compute q from the projection and the plane's signs; scale the plane by 2 / dot(plane, q).
7. Replace the projection's third row with the scaled plane (+1 on z, minus a clip bias).
8. Hide the mirror and render the scene into the target; restore state.
9. In the mirror shader, sample the target with the projected coordinates.

## Pitfalls and failure modes

The method assumes the camera is on the negative side of the clip plane, which is why the plane normal must face away from the reflection camera; render only when the main camera faces the mirror. Depth precision suffers most when the plane is nearly edge-on to the view direction, because the near and far planes then meet at a steep angle; the 2 / dot(plane, q) scale is Lengyel's choice that keeps the far plane from clipping any part of the original frustum while keeping that angle as small as possible, so do not replace it with a plain normalisation. Forgetting to flip the view offset can misalign the reflection for off-axis projections set through a view offset. Rendering the mirror into its own reflection recurses; hide it during the pass. The reflection is a full scene render, so it costs as much as the main view at its resolution; lower the texture size or limit layers. Shadows, XR and any per-camera caches must be told this is a secondary pass.

## Performance notes

The matrix work is a few dozen multiplies per mirror per frame; the cost is the extra scene render, at whatever resolution the target uses (512 by 512 by default in Reflector). Oblique clipping itself is free, unlike a user clip plane in every shader. No timings were taken for this card.

## Test vectors

JavaScript port of the cited perspective branch, run on 15 Dec 2026, with a 90-degree, square projection, near 1, far 100 (P0 = P5 = 1, P10 = -101/99, P14 = -200/99, P8 = P9 = 0). Mirror plane in view space through (0, 0, -3) with normal (0, 0.6, -0.8): plane (0, 0.6, -0.8, -2.4); q = (0, 1, -1, 0.01); dot = 1.376; new third row (0, 0.8721, -0.1628, -3.4884). Normalised depth of (0, 0, -3), on the plane: -1, exactly the near plane. (0, 0, -2), between camera and mirror: -1.58, clipped. (0, 0, -4): -0.71, kept. (0, 0, -100), which was on the far plane before: 0.13, showing how the depth range is redistributed.

## Alternatives

Screen-space reflections, cheap but missing whatever is off screen. Reflection probes, including box-projected cube maps, which are approximate but shared by many surfaces. A user clip plane (gl_ClipDistance or discard in the shader), which keeps the depth range but touches every shader. Stencil-masked mirrors drawn into the main frame instead of a texture. Ray-traced reflections where hardware allows.

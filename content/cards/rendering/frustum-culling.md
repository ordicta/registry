---
id: rendering.frustum-culling
title: View frustum culling
summary: Skip drawing anything that is outside what the camera can see by testing each object's simple bounding box against the six sides of the view.
domain: rendering
tags:
  - culling
  - visibility
  - bounding-volumes
  - planes
  - draw-calls
status: draft
diagram:
  file: frustum-culling.svg
  alt: Top-down view of a camera and its view volume, drawn as a wedge bounded by left, right, near and far planes. Boxes fully inside are drawn, boxes fully outside are skipped, and a box straddling the left plane is kept. A side panel shows the box test, which for each plane takes the box corner furthest along the plane normal and rejects the box if even that corner is behind the plane.
demo:
  id: frustum
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/math/Frustum.js
    lines:
      - 97
      - 138
    sha256: e7070ee74a4c7c2e345f9cabcc7ab075b2272b51b269f65299fdac0140a6d90d
    licence: MIT
    note: Builds the six planes straight from the combined projection-view matrix by adding or subtracting the fourth row and one other row, then normalising; the near plane differs between WebGL and WebGPU depth ranges and with reversed depth.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/math/Frustum.js
    lines:
      - 232
      - 256
    sha256: b60be0598de7ac97162e0625b143a2fc5fb791cb6297bc9f3fa43e05a8df876f
    licence: MIT
    note: Box test. For each plane it picks the box corner furthest along the plane normal and returns false if that corner is behind the plane.
  - kind: doc
    title: LearnOpenGL, Frustum Culling (guest article, 2021)
    url: https://learnopengl.com/Guest-Articles/2021/Scene/Frustum-Culling
related:
  - rendering.two-pass-occlusion-culling
  - geometry.bvh-build-traverse
  - rendering.clustered-light-culling
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Objects' bounds data, which culling reads."
  - "Shadow and reflection passes, which use their own frustums instead of the main camera's."
---

## Inputs and assumptions

A camera (projection and view matrices) and a list of objects, each with a simple bounding volume: a box or a sphere that fully contains the mesh. The LearnOpenGL article explains the idea: test the cheap bounding volume instead of the mesh, and skip anything whose volume is outside the camera's view.

## Reference mechanism

The camera's view is a truncated pyramid with six sides (left, right, top, bottom, near, far). The cited three.js code gets all six planes directly from the combined projection-view matrix: each plane is the fourth row plus or minus one of the other rows, normalised. It handles the near plane differently for WebGL depth (-1 to 1), WebGPU depth (0 to 1) and reversed depth.

To test a box, three.js takes, for each plane, the box corner that lies furthest along the plane's normal (pick max or min on each axis by the sign of the normal). If even that corner is behind a plane, the whole box is outside and is culled. If it survives all six planes it is kept. This is conservative: a few boxes near the corners of the view are kept even though they are not visible, but nothing visible is ever dropped.

## Data contract

In: the projection-view matrix, bounding boxes (min, max) or spheres (centre, radius) in world space. Out: a visible flag or list per object. Recompute planes once per camera per frame.

## Implementation sequence

1. Multiply projection by view and extract the six planes; normalise them.
2. Keep a world-space bounding box or sphere per object, updated when it moves.
3. For each object, run the plane tests and stop at the first plane that rejects it.
4. For large scenes, test a hierarchy (BVH or octree nodes) first so whole groups are rejected at once.

## Pitfalls and failure modes

Bounding volumes that are not updated after an object moves or animates cause objects to vanish at the screen edge. Using the wrong depth convention for the near plane culls too much or too little. Shadow-casting objects outside the view may still cast shadows into it, so shadow passes need their own culling volume. Large boxes near the view's corners pass the test while being invisible; that is expected.

## Performance notes

Six dot products per object at most, often fewer because the loop exits early. With thousands of objects a hierarchy avoids testing every one. No measured numbers were taken for this card.

## Test vectors

A unit box at the origin with the camera at z = 5 looking at it: visible. The same box at z = 10 (behind a camera looking down -z): culled by the near plane. A box straddling the left plane: kept.

## Alternatives

Bounding sphere tests (cheaper, looser). Occlusion culling to also skip things hidden behind other things. GPU-driven culling in a compute shader for very large instance counts.

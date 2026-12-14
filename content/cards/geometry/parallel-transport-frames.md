---
id: geometry.parallel-transport-frames
title: Parallel transport frames along a curve
summary: Give every point on a 3D curve a stable orientation (tangent, normal, binormal) by carrying the previous frame forward with the smallest rotation that matches the new tangent, so tubes, ropes, roads and camera rails do not twist or flip.
domain: geometry
tags:
  - curves
  - splines
  - tubes
  - frames
  - extrusion
status: draft
diagram:
  file: parallel-transport-frames.svg
  alt: "Left, a curve snaking across the panel with frames drawn at several points: a tangent arrow along the curve and a normal arrow at right angles that turns smoothly with it. An inset shows one step: the previous tangent and the new tangent, their cross product as the rotation axis and the angle between them, which rotates the previous normal into the new one. A note says Frenet frames flip at inflections while transported frames do not. Right, the three.js steps, from the first normal to spreading the leftover twist on closed curves and building tube rings."
demo:
  id: ptframes
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/extras/core/Curve.js
    lines:
      - 338
      - 450
    sha256: 1e262f9008d74a611d87c64f48a6265837ae71bc90d1b40a8eaf604f86eb5842
    licence: MIT
    note: computeFrenetFrames - tangents at evenly spaced points, a first normal from the axis where the tangent is smallest, then each normal rotated by the angle between consecutive tangents about their cross product; closed curves spread the leftover twist evenly.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/geometries/TubeGeometry.js
    lines:
      - 152
      - 191
    sha256: 651d2f49ba4f8c8da320e4556d9a2f9e534bcedf7dbf1da537f03aeab8261d9a
    licence: MIT
    note: Using the frames - each ring of tube vertices is the point on the curve plus radius x (cos a x N + sin a x B), and that direction is also the vertex normal.
  - kind: doc
    title: Wang, Jüttler, Zheng, Liu, Computation of rotation minimizing frames (ACM Transactions on Graphics, 2008)
    url: https://doi.org/10.1145/1330511.1330513
related:
  - animation.catmull-rom-splines
  - animation.quaternion-slerp
  - vegetation.procedural-tree
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A smooth 3D curve you can sample for points and unit tangents (a spline, a Bezier path, a parametric knot), and how many segments to cut it into. Used wherever something is swept along a path: tubes, cables, ropes, pipes, tentacles, roads and rails (which need a consistent "up" and side), ribbons and trails, and cameras that follow a track. The curve's tangent must not be zero anywhere; repeated control points make it undefined.

## Reference mechanism

Sweeping a shape along a curve needs a frame at every point: the tangent T (the direction of travel) and two directions at right angles to it, a normal N and a binormal B, that say which way the cross-section faces. The textbook Frenet frame takes N from the curve's bending, which breaks down on straight parts (no bending, no normal) and flips suddenly where the bending changes side. Parallel transport avoids both: start with any normal at the first point and, from each point to the next, rotate the previous normal by the smallest rotation that turns the old tangent into the new one. The normal then never spins about the tangent unless the curve's shape forces it.

three.js implements this in Curve.computeFrenetFrames (the name is historical; the method is parallel transport, and its comment points to a technical report from Indiana University). It samples unit tangents at segments + 1 evenly spaced points. For the first normal it picks the world axis along which the first tangent has its smallest component, crosses the tangent with it and crosses again, so the start normal is never close to the tangent. Then, for each step, it takes the cross product of the previous and the current tangent as the rotation axis and the angle between them (from the clamped dot product) as the angle, rotates a copy of the previous normal by that, and sets B = T x N. If the two tangents are parallel it copies the normal unchanged. For a closed curve the transported normal usually does not come back to where it started, so three.js measures the leftover angle between the first and last normals and adds an equal share of the opposite twist at every step. TubeGeometry then places each ring of vertices at P + radius x (cos a x N + sin a x B) around the curve point P.

## Data contract

In: a curve with getTangentAt(u) and getPointAt(u) on arc-length parameter u in 0..1; segment count n; closed flag. Out: three arrays of n + 1 unit vectors (tangents, normals, binormals), with N and B at right angles to T and to each other. Tube output: (n + 1) x (radial segments + 1) vertices with normals, UVs and indices.

## Implementation sequence

1. Sample unit tangents T[0..n] at evenly spaced arc-length positions.
2. Start normal: choose the world axis where |T[0]| is smallest, v = normalise(T[0] x axis), N[0] = T[0] x v, B[0] = T[0] x N[0].
3. For i = 1..n: axis = T[i-1] x T[i]; if its length is above a tiny epsilon, rotate N[i-1] about the normalised axis by acos(clamp(T[i-1] . T[i], -1, 1)) to get N[i]; otherwise N[i] = N[i-1]. Then B[i] = T[i] x N[i].
4. Closed curves: theta = angle between N[0] and N[n], divided by n, sign chosen from T[0] . (N[0] x N[n]); rotate N[i] about T[i] by theta x i and recompute B[i].
5. Sweep: for each i and each angle a around the ring, vertex = P[i] + r (cos a N[i] + sin a B[i]).

## Pitfalls and failure modes

An open curve's frames depend on where you start: transporting from the other end gives a different twist, so build both ends of a road from the same direction. Closed curves need the twist correction, or the tube shows a seam where the last ring meets the first rotated by tens of degrees (the trefoil knot in the test vectors ends 127 degrees out). Each step is only as good as the tangent sampling: too few segments on a tight bend cut the corner and the rotation per step gets large. A tangent that reverses direction (a cusp) has no well-defined smallest rotation. Gravity-aligned objects such as road surfaces and rail cars often want an up vector tied to the world instead, with parallel transport used only where the path is near vertical. Parallel transport removes twist about the tangent; if you want a deliberate twist (a corkscrew), add it on top as an angle along the length.

## Performance notes

O(n) with one cross product, one acos and one axis-angle rotation per step; cheap enough to rebuild every frame for a rope or tentacle of a few hundred segments. Wang and others (2008) describe a double-reflection method that approximates the rotation-minimising frame with reflections instead of an axis-angle rotation and an acos per step. No timings were taken for this card.

## Test vectors

three.js computeFrenetFrames at the cited commit, run on 14 Dec 2026. A straight line along +x (2 segments) gives T = (1, 0, 0), N = (0, 0, -1), B = (0, 1, 0): y and z tie for the smallest component, and the last axis checked (z) wins. A trefoil knot, (sin a + 2 sin 2a, cos a - 2 cos 2a, -sin 3a) x 0.4 for a from 0 to 2 pi, with 128 segments: with closed = false the last normal is 127.46 degrees away from the first; with closed = true it is 0.04 degrees away. Every normal stays at right angles to its tangent (largest |N . T| about 2e-14), and the largest change between neighbouring normals is 9.9 degrees. TubeGeometry on a two-turn helix with 64 tubular and 8 radial segments makes 585 vertices and 3072 indices.

## Alternatives

Frenet frames from the curve's first and second derivatives: well defined on curved parts with constant bending direction, undefined on straight parts and liable to flip at inflection points. Fixed-up frames (N from a world up vector): simple and right for roads and cameras until the path goes vertical. The double-reflection rotation-minimising frame of Wang and others (2008). Quaternion-based transport (animation.quaternion-slerp) does the same rotation in quaternion form.

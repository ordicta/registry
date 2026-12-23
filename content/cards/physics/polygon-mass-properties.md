---
id: physics.polygon-mass-properties
title: Polygon mass properties
summary: Work out a shape's mass, centre of mass and rotational inertia by splitting it into a fan of triangles and adding up each triangle's exact integrals, then shifting the inertia to the centre of mass.
domain: physics
tags:
  - mass
  - inertia
  - centre-of-mass
  - rigid-body
  - parallel-axis-theorem
status: draft
diagram:
  file: polygon-mass-properties.svg
  alt: Left, a convex hexagon split into a fan of four triangles from its first vertex. Each triangle shows its own centroid as a small dot, sized by its signed area; the overall centre of mass is the area-weighted average of those dots, drawn as a larger ring. A dashed arrow from the first vertex to the centre of mass shows the parallel-axis shift used to move the rotational inertia from the reference point to the centre of mass. Right, the steps Box2D follows.
demo:
  id: polymass
  animated: true
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/geometry.c
    lines:
      - 347
      - 397
    sha256: 19df57331fb5bd23c32c9a91c4210a0f5a37908834558775134d6b5bfff7ce55
    licence: MIT
    note: b2ComputePolygonMass core - fan of triangles from the first vertex; each adds area D / 2 with D = cross(e1, e2), an area-weighted centroid term and the inertia term (D / 12)(ex1^2 + ex1 ex2 + ex2^2 + ey1^2 + ey1 ey2 + ey2^2); the inertia is then shifted to the centre of mass.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/geometry.c
    lines:
      - 323
      - 336
    sha256: 9d354d4237e6d28ae904fed7523169f98abf4a31867b7dc84ee46124bd959197
    licence: MIT
    note: Rounded polygons - approximate the rounding by pushing each vertex out along the average of its two edge normals by about sqrt(2) times the radius before integrating.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/geometry.c
    lines:
      - 221
      - 233
    sha256: 52920385c3875dd49911e90a49866ba4e2f18be3c3996164ed61b9c82203c70a
    licence: MIT
    note: b2ComputeCircleMass - mass = density x pi r^2, inertia about the centre = mass x r^2 / 2.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/geometry.c
    lines:
      - 244
      - 269
    sha256: 9854129e77872bc69be0b9c138d36662b70524673a54e7b58a4346120cc803c4
    licence: MIT
    note: b2ComputeCapsuleMass - a box plus two half discs; the half discs' inertia is moved twice with the parallel-axis theorem, using the half-disc centroid at 4 r / (3 pi).
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/body.c
    lines:
      - 579
      - 628
    sha256: 98dfb7279e06918f017fde8ad29ab115d10547670c0da3d1d3bb77ead49853b9
    licence: MIT
    note: b2UpdateBodyMassData - sum shape masses and mass-weighted centres to get the body's centre of mass, then a second loop adds each shape's inertia plus mass x distance^2 to that centre; shapes with zero density are skipped.
  - kind: doc
    title: David Eberly, Polyhedral Mass Properties (Revisited) (Geometric Tools)
    url: https://www.geometrictools.com/Documentation/PolyhedralMassProperties.pdf
  - kind: doc
    title: Box2D documentation, Geometry (b2ComputePolygonMass and related functions)
    url: https://box2d.org/documentation/group__geometry.html
related:
  - physics.semi-implicit-euler
  - physics.contact-solver
  - physics.separating-axis-test
  - geometry.quickhull
  - geometry.ear-clipping-triangulation
  - physics.mesh-fracture
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
leave_alone:
  - "Shape vertices, winding and density. The integration reads them and returns mass, centre and inertia."
  - "The body's position and rotation. Recomputing the centre of mass moves the balance point, never the shapes themselves."
  - "Static and kinematic bodies, whose inverse mass and inverse inertia stay zero."
---

## Inputs and assumptions

A physics engine needs three numbers for every 2D body before it can move it: the mass (how hard it is to push), the centre of mass (the point it spins around when nothing holds it) and the rotational inertia, also called the moment of inertia (how hard it is to spin). Guessing them, for example using the bounding box, makes long or lopsided objects turn the wrong way or too easily when struck. For a polygon of uniform density they can be computed exactly. Inputs: the polygon's vertices in order (counter-clockwise), an optional rounding radius, and a density in mass per unit area. Box2D's polygons are convex; the same fan sum also works for any simple polygon because triangles outside the shape get negative area and cancel.

## Reference mechanism

Mass, centre and inertia are integrals over the shape's area: of 1, of position, and of squared distance from an axis. Box2D's b2ComputePolygonMass splits the polygon into triangles fanning out from its first vertex, which it uses as the origin to keep round-off small. For a triangle with edge vectors e1 and e2 from that vertex, D = cross(e1, e2) is twice its signed area. The triangle adds D / 2 to the area and its area times its centroid, (e1 + e2) / 3 from the origin, to a running sum. The inertia integral over the triangle has a closed form, which the comments say was derived with computer algebra: D / 12 times (ex1^2 + ex1 ex2 + ex2^2 + ey1^2 + ey1 ey2 + ey2^2). After the loop, mass = density x area, the centre is the weighted sum divided by the area plus the first vertex, and the inertia, so far taken about the first vertex, is moved to the centre of mass with the parallel-axis theorem: subtract mass times the squared distance between the two points. Rounded polygons are handled approximately by pushing each vertex outwards along the average of its two edge normals before integrating. Circles and capsules have their own closed forms; the capsule treats its round ends as two half discs and moves their inertia with the parallel-axis theorem twice.

A body with several shapes is combined in b2UpdateBodyMassData: add the masses, take the mass-weighted average of the shape centres as the body's centre, then add each shape's own inertia plus its mass times the squared distance from its centre to the body's centre.

Eberly's note does the same job in 3D for closed triangle meshes: the divergence theorem turns each volume integral into a sum over the surface triangles, and the result is the volume, centre of mass and full 3x3 inertia tensor.

## Data contract

Input: vertices (counter-clockwise, at least three for a polygon), radius, density. Output, per shape: mass, centre (in the shape's local frame), rotational inertia about that centre. Per body: total mass and its inverse, local centre, total inertia about the centre and its inverse; zero for static and kinematic bodies.

## Implementation sequence

1. If rounded, push vertices out along the corner normals.
2. r = first vertex; for i = 1 .. n - 2: e1 = v[i] - r, e2 = v[i + 1] - r, D = cross(e1, e2).
3. area += D / 2; centroidSum += (D / 2) x (e1 + e2) / 3; I += D / 12 x (ex1^2 + ex1 ex2 + ex2^2 + ey1^2 + ey1 ey2 + ey2^2).
4. mass = density x area; c = centroidSum / area.
5. I_centre = density x I - mass x |c|^2; centre in shape space = r + c.
6. Per body: sum masses, centre = sum(m c) / M, inertia = sum(I_i + m_i |c_i - centre|^2).
7. Store inverses (zero when mass is zero) for the solver.

## Pitfalls and failure modes

Clockwise vertices give negative area and negative inertia; Box2D asserts area > epsilon and inertia >= 0. Computing the inertia about the world origin far from the shape loses precision, which is why the first vertex is used as the origin and the shift happens last. Forgetting the parallel-axis shift makes off-centre shapes spin too easily. Self-intersecting polygons give meaningless results. Moving a body's centre of mass changes the velocity of the centre if the body is spinning; Box2D updates the centre's velocity when it recomputes the mass. A shape with density 0 adds nothing; Box2D skips such shapes when it sums a body's mass.

## Performance notes

A handful of multiply-adds per triangle; done once when a shape is created or changed, never per step. No timings were taken.

## Test vectors

JavaScript, run on 15 Dec 2026, using the cited formulas with density 1. Unit square centred at the origin: mass 1, centre (0, 0), inertia 0.1667 (= 1/6). A 2 x 1 box: mass 2, inertia 0.8333 (= m (w^2 + h^2) / 12); the same box with corners (3, 1) and (5, 2): centre (4, 1.5), same inertia. Right triangle (0, 0), (1, 0), (0, 1): mass 0.5, centre (0.3333, 0.3333), inertia 0.0556. Circle of radius 1: mass 3.1416, inertia 1.5708. Capsule with radius 0.5 and segment length 1: mass 1.7854, inertia 0.6279, matching a 4-million-sample numerical integration of the same shape to four decimals. Two unit squares centred at (+1, 0) and (-1, 0) on one body: inertia 2 x (0.1667 + 1 x 1) = 2.3333.

## Alternatives

Approximate with a bounding box or circle (fast, wrong for long or uneven shapes). Sum point masses or voxels (simple, works for any shape, converges slowly). 3D meshes: the surface-integral method in Eberly's note (after Mirtich), or a sum over tetrahedra from an interior point. Let artists set mass and inertia by hand when gameplay needs a specific feel.

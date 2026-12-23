---
id: physics.separating-axis-test
title: Separating axis test and clipped contacts for convex polygons
summary: Two convex polygons are apart if some edge's outward direction separates them. Test every edge, keep the best one and, if they overlap, clip the facing edges against each other to get up to two contact points.
domain: physics
tags:
  - collision-detection
  - separating-axis-theorem
  - contact-manifold
  - polygons
  - box2d
status: draft
diagram:
  file: separating-axis-test.svg
  alt: "Left, two overlapping boxes A and B, B tilted. For each of A's four edge directions a bar shows how far B's deepest corner is from that edge; the bar for A's right edge is the least negative, so that edge is the reference face, drawn bold. B's edge that faces most directly against it is the incident edge, drawn orange. Dashed side lines at the ends of the reference face clip the incident edge, and two dots mark the contact points with their depths. A side panel lists the steps: separation per axis, early out if any is positive, reference and incident edges, clip, keep depths."
demo:
  id: sat
  animated: true
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/manifold.c
    lines:
      - 721
      - 748
    sha256: c0897d1b13415623b0ebc5a9cc968a3cf30646d26afbd6d11087ef454cb7a4d9
    licence: MIT
    note: Separation along one polygon's edge normals (scalar path of b2FindMaxSeparation). For each edge, the separation is the smallest signed distance of the other polygon's vertices from that edge; keep the edge with the largest.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/manifold.c
    lines:
      - 802
      - 860
    sha256: 6603ed6f03b760b39f52a1808f394ace967627a36dd5afe2a0f72fdf4ae1e925
    licence: MIT
    note: b2CollidePolygons. Test A's normals, then B's, leaving early if either separation is beyond the speculative distance; the larger separation picks the reference polygon, and the incident edge is the one whose normal points most against the reference normal.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/manifold.c
    lines:
      - 515
      - 603
    sha256: 90eb70e5397058a1f76ff795396987549d77566a83b52bb77b19efe26c0047e5
    licence: MIT
    note: b2ClipPolygons. Project the incident edge onto the reference edge's direction, cut it to the reference edge's extent, measure each end's depth along the normal, and place the two contact points halfway between the surfaces.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/manifold.c
    lines:
      - 862
      - 899
    sha256: 19544ee2e4bd7411b4b45d348a0e4d3adb69e4be4e868e6a02c3db219276c96e
    licence: MIT
    note: Shapes that are close but not touching. Find the closest points between the two edges; clip as usual unless a corner-to-corner contact is clearly closer, which becomes a single point.
  - kind: doc
    title: Catto, Contact Manifolds (GDC 2007 slides)
    url: https://box2d.org/files/ErinCatto_ContactManifolds_GDC2007.pdf
  - kind: doc
    title: Box2D documentation, Collision (contact manifolds)
    url: https://box2d.org/documentation/md_collision.html
  - kind: doc
    title: "Gregorius, Physics for Game Programmers: The Separating Axis Test between Convex Polyhedra (GDC 2013, GDC Vault)"
    url: https://www.gdcvault.com/play/1017646/Physics-for-Game-Programmers-The
related:
  - physics.gjk-closest-point
  - physics.contact-solver
  - physics.dynamic-aabb-tree
  - physics.sweep-and-prune
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Both polygons and their transforms. The test reads them and returns a manifold."
  - "Body velocities and any push apart. The solver decides how to respond to the contact."
  - "The broad phase, which has already chosen the pair."
---

## Inputs and assumptions

Two convex polygons, each with vertices in counter-clockwise order and a unit outward normal per edge (edge i runs from vertex i to vertex i + 1). The broad phase (an AABB tree or sweep and prune) has already said the pair might touch. Box2D's polygons may also have a rounding radius; this card treats the radius as zero, which is what plain boxes use. Box2D measures in metres by default.

## Reference mechanism

The separating axis theorem says two convex shapes do not overlap exactly when some direction exists along which their shadows (projections) do not overlap. For two polygons in 2D, the only directions worth trying are the edge normals of both shapes. Catto's GDC 2007 slides use this for box-box contact: find the axis of minimum penetration (in 2D it is a face normal), call that face the reference face, find the incident face on the other box, and clip the incident face against the side planes of the reference face, keeping points with positive penetration. They also warn about feature flip-flop, where two axes are nearly tied and the chosen face jumps between frames, and suggest storing the pair of edge numbers with each point as a contact ID so last frame's impulses can be reused.

Box2D v3's `b2CollidePolygons` follows that plan. `b2FindMaxSeparation` loops over the first polygon's edges; for each it takes the smallest signed distance of the second polygon's vertices from the edge, which is how far the deepest vertex sits outside (positive) or inside (negative). The largest of these is the separation along the best axis of that polygon. It runs once with A's edges and once with B's, and returns no contact as soon as either result is more than the speculative distance (4 times the linear slop of 0.005 m, so 0.02 m) beyond the combined radius. Whichever polygon has the larger separation owns the reference edge (A wins ties, which keeps the choice stable). The incident edge is the edge of the other polygon whose normal has the lowest dot product with the reference normal, meaning it faces it most directly.

`b2ClipPolygons` then works along the reference edge. It measures the reference edge from 0 to its length along its tangent, measures the incident edge's two ends along the same tangent, and returns nothing if the two ranges do not overlap. Otherwise it cuts the incident edge where it passes either end of the reference edge, giving two points. Each point's depth is its signed distance along the reference normal. The stored point is moved halfway back towards the reference surface so it lies between the two shapes, and each point gets an ID from the two edge numbers that produced it. When the shapes are slightly apart (either separation more than a tenth of the slop), Box2D first computes the closest points between the two edges; if a corner-to-corner contact is clearly closer than what clipping gives, it uses that single point instead.

## Data contract

In: polygon A and polygon B (vertices, normals, count, radius) and B's transform relative to A. Out: a manifold with a normal pointing from A to B and zero, one or two points, each with a position, a separation (negative means overlap, small positive means speculative contact) and a feature ID made from two edge indices.

## Implementation sequence

1. Express B in A's frame (Box2D also shifts both to A's first vertex to reduce rounding error).
2. Separation along A's normals; leave if beyond the speculative distance.
3. Separation along B's normals; leave if beyond the speculative distance.
4. Pick the reference polygon (larger separation, A on ties) and its edge.
5. Pick the incident edge: the other polygon's edge whose normal is most opposite.
6. Clip the incident edge to the reference edge's ends; compute each end's depth along the reference normal.
7. Store the points halfway between the surfaces with their separations and edge-pair IDs; flip the normal if B owned the reference edge.
8. Hand the manifold to the contact solver, which matches IDs with last frame's points to warm start.

## Pitfalls and failure modes

When two axes give almost the same separation, the reference face can swap from frame to frame and stacks jitter; Catto's slides suggest weighting one axis over the other, and Box2D's tie rule favours A. The test only works for convex shapes; concave shapes must be split into convex pieces. Polygon edge normals cover 2D only. In 3D the candidate axes also include the cross products of pairs of edges, one from each shape, which adds many more axes to test; Gregorius's GDC 2013 talk is about that 3D case. Clipped points can have positive separation when the shapes are only just apart; they are kept on purpose as speculative contacts, so the solver must treat them as "may touch soon" rather than as overlap. Very thin or degenerate polygons (two vertices almost on top of each other) give poorly defined normals.

## Performance notes

The cost is two passes of (edges of one shape) times (vertices of the other) dot products, then a single edge pair to clip. For boxes that is 32 dot products before clipping. Box2D has an SSE2 or AVX2 path that tests four normals of the first polygon against each vertex of the second at once when the polygon has at most four edges. Shapes are expressed in A's frame relative to its first vertex to keep numbers small. No timings were taken for this card.

## Test vectors

From a JavaScript port of the cited code (radius zero, speculative distance 0.02), run on 14 Dec 2026. Boxes are 1 by 1 (half-width 0.5), A at the origin. B at (0.9, 0.2), not rotated: separation along A's normals is -0.1 (edge 1, the +x face) and along B's is -0.1 (edge 3); A keeps the reference edge on the tie, normal (1, 0), two points at (0.45, -0.3) and (0.45, 0.5), both with separation -0.1. B at (1.5, 0): separation 0.5, no contact. B at (1.01, 0): separation 0.01, inside the speculative distance, two points at x = 0.505 with separation 0.01. B at (0.3, 0.95) rotated 0.3 radians: separation -0.1754 along A's top face and -0.3065 along B's best edge, so A's top face is the reference, normal (0, 1), points with separation -0.0115 and -0.1754.

## Alternatives

GJK (see the GJK card), which works on any convex shape given a support function and gives the closest points when shapes are apart; the cited Box2D code already uses a closest-points step between two edges when shapes are slightly apart. The 3D separating axis test over face normals and edge-pair cross products for convex polyhedra (Gregorius, GDC 2013). Sampling contact points from a signed distance field, which handles concave shapes at the cost of storing the field.

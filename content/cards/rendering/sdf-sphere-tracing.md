---
id: rendering.sdf-sphere-tracing
title: Sphere tracing signed distance fields
summary: Draw shapes described by a distance function by moving each camera ray forward by the distance to the nearest surface, a jump that can never overshoot, until the ray is close enough to count as a hit.
domain: rendering
tags:
  - sdf
  - sphere-tracing
  - raymarching
  - implicit-surfaces
  - smooth-minimum
status: draft
diagram:
  file: sdf-sphere-tracing.svg
  alt: A side view of a camera ray heading towards two round shapes. At each step a circle is drawn around the current point with radius equal to the distance function's value, the distance to the nearest surface, so the circle touches a shape but never crosses one; the ray then jumps to the edge of that circle. The circles shrink near the surface and the march stops below a small threshold. A second ray passes close to the edge of a shape and takes many small steps, showing why silhouettes cost the most. A side panel lists the loop and notes that the normal comes from a few extra distance samples.
demo:
  id: spheretrace
  animated: true
references:
  - kind: code
    repo: stackgl/glsl-raytrace
    commit: b3bc4b0967bd69cc730edee6cc38634e706ac115
    path: index.glsl
    lines:
      - 4
      - 25
    sha256: 6bbebd32d61b2ba84aebd9f29059d19a950eef942eff431f6283b82ae00fc103
    licence: MIT
    note: The march. Up to a fixed number of steps, stop when the last distance is below the precision or the ray is past the far limit; otherwise evaluate the scene's map() at the current point and advance by the returned distance. Returns the distance travelled and a material id, or -1 for a miss.
  - kind: code
    repo: stackgl/glsl-sdf-normal
    commit: ec81d5898ba6a680181e58fefc37e4d24a973efc
    path: index.glsl
    lines:
      - 4
      - 14
    sha256: b51121e80b010e311f438bd197bd6a5275df6d4b87508293746f633233e6dd8d
    licence: MIT
    note: The surface normal from four distance samples at the corners of a small tetrahedron around the hit point, each weighted by its corner direction, then normalised.
  - kind: code
    repo: stackgl/glsl-smooth-min
    commit: 8d3de0da55e375b2d907cfe33caf79a11fa7258e
    path: poly.glsl
    lines:
      - 1
      - 4
    sha256: b434bb7a1dfa49ef72c596c253dcedfbc47dd49ba0cdddd9cfd56777192cf453
    licence: MIT
    note: Polynomial smooth minimum. Within distance k of each other, two shapes' distances are blended and lowered so the shapes melt together; farther apart it is the plain minimum.
  - kind: doc
    title: Hart, Sphere Tracing, a geometric method for the antialiased ray tracing of implicit surfaces (The Visual Computer, DOI 10.1007/s003710050084)
    url: https://graphics.stanford.edu/courses/cs348b-20-spring-content/uploads/hart.pdf
  - kind: doc
    title: Quilez, Normals for an SDF
    url: https://iquilezles.org/articles/normalsSDF/
  - kind: doc
    title: Quilez, Smooth minimum for SDFs
    url: https://iquilezles.org/articles/smin/
  - kind: doc
    title: Quilez, Distance functions
    url: https://iquilezles.org/articles/distfunctions/
related:
  - voxels.distance-field-skipping
  - voxels.dda-grid-traversal
  - rendering.screen-space-reflections
  - atmosphere.volumetric-clouds
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A scene written as a signed distance function (SDF): for any point it returns how far the nearest surface is, negative inside. Shapes come from formulas (spheres, boxes, tori) combined with min for union, max for intersection, and blends such as the smooth minimum. A camera ray per pixel, a hit threshold epsilon, a far limit and a maximum step count. The function must never overestimate the true distance.

## Reference mechanism

Hart's paper defines sphere tracing. If f is a signed distance bound, the value at a point is the radius of a sphere that contains no surface, which he calls an unbounding sphere. So a ray can safely move forward by that amount: t(i+1) = t(i) + f(r(t(i))), starting at t = 0. The loop stops with a hit when the distance drops below epsilon and with a miss when t passes the far distance D. Any Lipschitz function (one whose slope is bounded by a constant L) can be used after dividing it by L, and the sequence converges to the first surface along the ray. The paper also notes that the method is most costly at silhouette edges, where a grazing ray passes close to a surface and its steps shrink without reaching it.

stackgl's glsl-raytrace is a small GLSL version taken from an Inigo Quilez Shadertoy: a loop of up to a fixed number of steps that evaluates the scene function map(), which returns a distance and a material id, adds the distance to the ray length, and stops on precision or the far limit; the default is a far limit of 20 and a precision of 0.001. glsl-sdf-normal computes the normal from four extra map() calls at the corners of a tetrahedron around the hit point, which Quilez's article explains as a central-difference method that needs four evaluations instead of six. glsl-smooth-min gives smooth blends between shapes; Quilez's smooth-minimum article lists several such functions (exponential, root, sigmoid, polynomial and circular) with different trade-offs.

## Data contract

In: a distance function map(p) returning distance and material, ray origin and direction, epsilon, far limit, step limit. Out: hit distance t and material, or a miss. From the hit: position, normal from the gradient, and any lighting.

## Implementation sequence

1. Write each shape as a distance function and combine them with min, max or smooth minimum.
2. For each pixel, build a camera ray.
3. March: t = 0; loop evaluating d = map(origin + t times direction); hit if d < epsilon; miss if t > far; else t += d.
4. On a hit, take the normal from a few extra map() evaluations around the point.
5. Shade, and reuse the same function for shadows and ambient occlusion by marching from the surface towards the light.
6. Cap the step count and scale epsilon with distance so far objects do not cost more than near ones.

## Pitfalls and failure modes

Distance functions that overestimate (from stretching, twisting or careless blends) make rays step through thin parts, so surfaces show holes; Hart's fix is to divide by the Lipschitz bound, which also slows the march. Grazing rays near silhouettes use up the step limit and can be reported as misses, which shows as dark or ragged edges. Too large an epsilon rounds off fine detail; too small wastes steps. Starting a shadow ray exactly on the surface returns zero distance at once, so it must start slightly off the surface. A fixed far limit and step limit both need to suit the scene scale.

## Performance notes

Cost per pixel is steps times the cost of one map() call, so scenes with many shapes need bounding volumes or a grid to skip distant ones. Rays that hit a surface head-on finish in a few steps; rays that skim an edge take many more. No timings were taken for this card.

## Test vectors

Unit sphere at the origin, sdf(p) = length(p) - 1, ray from (0, y, -5) along +z, epsilon 0.001, far limit 20, counting distance evaluations: y = 0 hits at t = 4 after 2 evaluations (the first returns 4, the second 0); y = 0.5 hits at t = 4.1337 after 5; y = 0.9 at t = 4.5626 after 11; y = 0.99 at t = 4.8526 after 24; y = 0.999 at t = 4.9373 after 37; y = 1.01 misses after 48 evaluations (the last step takes t from under 20 to 31.135); y = 1.1 misses after 17. Rays that pass just outside the sphere take the most steps. Polynomial smooth minimum with k = 0.5: smin(1, 1) = 0.875, smin(1, 2) = 1, smin(0.2, 0.3) = 0.12.

## Alternatives

Rasterising a mesh made from the SDF (marching cubes or dual contouring), which is faster to draw but loses exact smooth blends. Ray tracing analytic shapes directly when there are only a few. Sparse distance-field volumes or bricks, which store distances instead of computing them. Interval or Lipschitz-based root finding for functions that are not true distance bounds.

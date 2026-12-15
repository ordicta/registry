---
id: rendering.barycentric-wireframe
title: Single-pass barycentric wireframe
summary: Draw clean, even-width wireframe lines over a mesh in one pass by giving each triangle corner a different unit vector and lighting up pixels where the smallest interpolated component is close to zero.
domain: rendering
tags:
  - wireframe
  - barycentric
  - fwidth
  - debug-view
  - stylised-rendering
status: draft
diagram:
  file: barycentric-wireframe.svg
  alt: "Left, one triangle whose three corners carry the vectors (1,0,0), (0,1,0) and (0,0,1). Inside, the interpolated values fade so that each component is 0 along the edge opposite its corner. A thin band along every edge is shaded where the smallest component is below the screen-space width from fwidth times the thickness, which draws the edge. Below, the formula: edge = 1 - min of smoothstep((thickness - 1) x fwidth, thickness x fwidth, centre). Right, the steps from the three.js wireframe example."
demo:
  id: barywire
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/webgl_materials_wireframe.html
    lines:
      - 35
      - 48
    sha256: 7397494672cc0a690e87d9f9dd8c7850491486b21a58778471c9babbf66f0dc8
    licence: MIT
    note: Fragment shader - fwidth of the interpolated centre attribute, smoothstep each component between (thickness - 1) and thickness times that width, take 1 minus the smallest as alpha; front faces pale, back faces darker.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/webgl_materials_wireframe.html
    lines:
      - 159
      - 176
    sha256: 2142cd37515ef47c177803cfc01545f1a7f02944df23781669002bd6b1c49f82
    licence: MIT
    note: Setup - for a non-indexed geometry, vertex i gets the unit vector (1,0,0), (0,1,0) or (0,0,1) by i mod 3, stored as the centre attribute.
  - kind: doc
    title: Baerentzen, Nielsen, Gjol, Larsen and Christensen, Single-pass wireframe rendering (SIGGRAPH 2006 sketch)
    url: https://www2.imm.dtu.dk/pubdb/edoc/imm4884.pdf
  - kind: doc
    title: NVIDIA, Solid Wireframe (Direct3D 10 SDK whitepaper)
    url: https://developer.download.nvidia.com/SDK/10/direct3d/Source/SolidWireframe/Doc/SolidWireframe.pdf
  - kind: doc
    title: three.js example, materials / wireframe
    url: https://threejs.org/examples/#webgl_materials_wireframe
related:
  - rendering.screen-space-wide-lines
  - rendering.toon-shading-outlines
  - geometry.ray-triangle-intersection
  - rendering.specular-antialiasing
  - tooling.frame-profiler
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Graphics APIs can draw a mesh as lines, but those lines are usually one pixel wide, alias badly, and need a second draw on top of the solid mesh. The single-pass approach, described by Baerentzen and colleagues in 2006 and in NVIDIA's Solid Wireframe sample, draws the lines inside the normal triangle pass. Each triangle's three corners get different values, (1,0,0), (0,1,0) and (0,0,1). The GPU blends vertex values across the triangle, so inside it every pixel gets three numbers that add to 1, called barycentric coordinates; one of them is 0 exactly on each edge. A pixel is on a line when its smallest coordinate is near zero. Inputs: a mesh in which no corner is shared between triangles, plus a line thickness in pixels. Output: an alpha value per pixel that is 1 on edges and 0 inside faces.

## Reference mechanism

The three.js wireframe example loads a model as a non-indexed geometry (every triangle has its own three vertices) and adds an attribute it calls center. Its setup loop gives vertex i the vector (1,0,0), (0,1,0) or (0,0,1) according to i mod 3, so the three corners of every triangle always differ. The vertex shader passes the attribute through untouched.

The fragment shader turns "near zero" into a width measured in pixels. It calls fwidth on the interpolated vector, which returns, per component, how much that value changes from one pixel to the next on screen (the sum of the absolute changes across and down). It then runs smoothstep on each component, from (thickness - 1) times that change up to thickness times it, which gives 0 well inside the line, 1 well outside, and a one-pixel soft ramp between. One minus the smallest of the three results is the edge strength, used as the output alpha. Because the width is divided out by the screen-space rate of change, a line stays the same number of pixels wide whether the face is close, far, or seen at an angle.

The colour is pale for front faces and darker for back faces (the material is double-sided, so hidden edges show through). The material turns on alpha to coverage, which uses multisampling to smooth the soft edges without sorting transparent pixels, when the renderer has antialiasing on.

## Data contract

Input: triangle list with three unique vertices per triangle, a centre attribute of one unit vector per vertex (distinct within each triangle), thickness in pixels. Output per pixel: edge alpha in [0, 1]. Requires derivative support in the fragment stage (standard in WebGL 2 and WebGPU, an extension in WebGL 1).

## Implementation sequence

1. Convert the mesh to a non-indexed triangle list.
2. Add a three-component attribute: vertex i gets the i mod 3 unit vector.
3. Pass it from vertex to fragment shader.
4. In the fragment shader: w = fwidth(c); e = smoothstep((k - 1) w, k w, c) per component; edge = 1 - min(e.x, e.y, e.z).
5. Use edge as alpha, or mix between a fill colour and a line colour by it.

## Pitfalls and failure modes

Indexed meshes share vertices, so one vertex cannot carry a different vector for each triangle it touches; the mesh must be un-indexed (up to three times the vertex data), or the barycentrics must come from a geometry shader or a built-in barycentric input where available. Every triangle edge is drawn, including the diagonals that split quads, which may not be wanted; a fourth flag per edge can hide chosen edges. The line lies only inside each triangle, so at silhouettes it is half as wide as interior lines that get contributions from both sides. Very thin slivers have huge fwidth values and can fill completely. Transparent edges without alpha to coverage need sorting, or they show the wrong faces through.

## Performance notes

One extra attribute per vertex and a few instructions per pixel, with no second pass and no line primitives. The main cost is the larger vertex buffer from un-indexing. No timings were taken for this card.

## Test vectors

JavaScript port of the fragment formula, run on 15 Dec 2026, with thickness 1.5 and fwidth 0.01 for every component (so the ramp runs from 0.005 to 0.015). Centre (0.5, 0.3, 0.2), deep inside: edge 0. Centre (0.005, 0.5, 0.495): edge 1. Centre (0.0, 0.6, 0.4), exactly on an edge: edge 1. Centre (0.01, 0.5, 0.49): edge 0.5. Centre (0.015, 0.5, 0.485): edge 0.

## Alternatives

Native line drawing (polygon mode or a line list of edges): simplest, but thin and aliased, and a second pass. Screen-space wide lines (see that card) give full control over width and caps at the cost of building quads per edge. Geometry shaders can compute the distance from each pixel to each edge in screen space, which handles silhouettes better. Edge detection on depth and normals as a post effect draws outlines of shapes rather than every triangle.

---
id: rendering.screen-space-wide-lines
title: Wide lines from instanced quads expanded in screen space
summary: Draw lines of any pixel width with round ends, which GPU line primitives cannot, by drawing each segment as an instance of a small fixed mesh whose corners the vertex shader pushes sideways in screen space.
domain: rendering
tags:
  - lines
  - instancing
  - vertex-shader
  - debug-drawing
  - ui
status: draft
diagram:
  file: screen-space-wide-lines.svg
  alt: "Left top, the shared instance mesh: eight vertices in three stacked quads labelled start cap, body and end cap, x -1 and 1 for the sides, y -1 to 2 along the segment. Left bottom, one projected segment from A to B with a screen direction arrow along it and a perpendicular arrow across it. The body is offset by half the width on each side, the caps extend half a width past each end and are cut to half-discs. A note gives the offset as side times width over viewport height times w. Right, the steps of three.js LineMaterial."
demo:
  id: widelines
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/lines/LineSegmentsGeometry.js
    lines:
      - 43
      - 47
    sha256: e0d018ee567b30f792fa7a1f1d6972d75317fefcba66acb9be02b48c6f49980a
    licence: MIT
    note: The shared mesh drawn once per segment - eight vertices in three stacked quads (start cap, body, end cap), with x as the side and y as the position along the segment.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/lines/LineMaterial.js
    lines:
      - 164
      - 177
    sha256: 5e3553ca15a3f5b6e6ce52fa4512fe750921fae2ba34f6c8f8909bae5e8b576a
    licence: MIT
    note: Project both ends, divide by w to reach normalised device coordinates, and take the screen direction with the aspect ratio applied so the direction is correct in pixels.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/lines/LineMaterial.js
    lines:
      - 222
      - 253
    sha256: a22bab921c887eac669b815a9def915db6ea52c9287515b4b980e671e1ff2130
    licence: MIT
    note: Offset each corner along the perpendicular (and along the direction for cap vertices), scale by width over viewport height, multiply by w to return to clip space, and add to the projected end point.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/lines/LineMaterial.js
    lines:
      - 73
      - 86
    sha256: cfabe2199b3d26c1230a8dac84829c4324fb8e69c5440061465afe58833ff764
    licence: MIT
    note: Estimate where the near plane is from the projection matrix (with a separate formula for reversed depth) and return how far along a segment to cut it there.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/lines/LineMaterial.js
    lines:
      - 127
      - 149
    sha256: 3dbf55153db903b5b573a06c3c23126a2f75f0c97b31dda611512762cd38a0de
    licence: MIT
    note: With a perspective camera, a segment that crosses behind the camera is shortened to the near plane before projecting, so the divide by w cannot flip it.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/lines/LineMaterial.js
    lines:
      - 408
      - 422
    sha256: 8e0e404e87f54c6ca66e7aa522a87a10523c36f81db8aad9c2843c5f50d96d95
    licence: MIT
    note: Round caps - in the cap quads, discard fragments whose distance from the end point (in the quad's own coordinates) is more than one, with a smoothstep version when alpha-to-coverage is on.
  - kind: doc
    title: Matt DesLauriers, Drawing Lines is Hard (2015)
    url: https://mattdesl.svbtle.com/drawing-lines-is-hard
  - kind: doc
    title: three.js example, webgl_lines_fat
    url: https://threejs.org/examples/webgl_lines_fat.html
related:
  - rendering.ribbon-motion-trails
  - tooling.transform-gizmo
  - rendering.reversed-z-depth
  - animation.catmull-rom-splines
  - rendering.sdf-text
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Graphics APIs have a line primitive, but in WebGL and WebGPU it is drawn one pixel wide whatever width is requested, with no control over the ends. Paths, outlines, debug rays, selection boxes, trails and map routes need thicker lines that keep the same width on screen however far away they are. The usual fix is to turn each segment into triangles. Inputs: segment end points in model space, the model-view and projection matrices, the viewport size in pixels and the width in pixels.

## Reference mechanism

Matt DesLauriers's article surveys the ways to do this (triangulating on the CPU, expanding in the vertex shader, joins and caps) and the problems each has. three.js's Line2, LineSegments2 and LineMaterial examples expand in the vertex shader with instancing. The geometry is one small mesh of eight vertices and six triangles: three quads stacked along the segment, a start cap, the body and an end cap. Each vertex's x is -1 or 1 (which side of the line) and its y says which end and whether it is in a cap. The segment's two end points are per-instance attributes, so one draw call renders every segment.

In the vertex shader both end points go to camera space. With a perspective camera, if one end is behind the camera plane, the segment is first cut at an estimate of the near plane taken from the projection matrix (the formula differs for reversed depth), because dividing by a negative w would flip that end across the screen. Both ends are then projected and divided by w. The screen direction is the difference of the two, with x multiplied by the aspect ratio so that it is measured in square pixels, then normalised. The perpendicular is that direction turned by 90 degrees. After undoing the aspect scaling, each vertex gets the perpendicular (negated for the other side), plus or minus the direction itself for cap vertices. The offset is multiplied by the width and divided by the viewport height, which converts pixels to normalised units for a half-width, then multiplied by the chosen end's w so it survives the later divide, and added to that end's clip position.

In the fragment shader the cap quads are cut down to half-discs: a fragment in a cap whose distance from the segment end, measured in the quad's own coordinates, is more than one is discarded (or faded with a smoothstep when alpha-to-coverage is on). A separate world-units mode builds the box in camera space and works out the distance from each fragment to the segment exactly, for lines whose width should scale with distance.

## Data contract

In: per instance, start and end (vec3); per vertex, position (x in -1 or 1, y in -1..2) and uv; uniforms linewidth (pixels), resolution (pixels), matrices. Out: clip position = projected end + (perpendicular x side + direction x cap) x linewidth / resolution.y x w. Width on screen: linewidth pixels, independent of depth.

## Implementation sequence

1. Store segments as pairs of points in an instanced attribute, and build the eight-vertex, three-quad mesh once.
2. In the vertex shader, transform both end points to camera space.
3. For perspective cameras, cut any segment that crosses the camera plane at the near plane.
4. Project both ends, divide by w, and compute the screen direction corrected for aspect ratio.
5. Offset each corner by the perpendicular (and the direction for caps), scaled from pixels to normalised units, then multiply by w.
6. In the fragment shader, discard cap fragments outside the unit circle for round ends.
7. Keep the resolution uniform equal to the current viewport size.

## Pitfalls and failure modes

Forgetting to update the resolution after a resize makes every line the wrong width; three.js's LineSegments2 sets it from the renderer's viewport before each draw. Joins are not handled: each segment is drawn independently with round caps, so the overlap at a joint is hidden only because the caps are round; with transparency the overlap shows as a darker spot. Without near-plane trimming, segments that pass behind the camera produce huge triangles across the screen. Very short segments seen end-on have an undefined screen direction. Depth is taken from the end points, so a wide line can be partly hidden by a nearby surface it should overlap. The width is measured in whatever pixels the resolution uniform uses, so mixing device pixels and CSS pixels makes lines the wrong width on high-density screens; three.js documents the width as CSS pixels. Alpha-to-coverage needs multisampling to give smooth edges; without it, the caps are hard-edged by discarding.

## Performance notes

Six triangles per segment in a single instanced draw, and a small, fixed amount of vertex shader work. The fragment work is a few operations plus discards in the caps, and discarding can disable early depth testing on some GPUs. No timings were taken for this card.

## Test vectors

JavaScript port of the screen-space offset, run on 15 Dec 2026, with a viewport of 800 x 600 pixels, linewidth 10 and w = 1. A horizontal segment from (-0.5, 0) to (0.5, 0) in normalised coordinates: the body corner on the negative side is offset by (0, 0.016667) normalised units, which is (0, 5) pixels, so the line is 10 pixels wide. A vertical segment from (0, 0) to (0, 1): offset (0.0125, 0) normalised, again 5 pixels, because the x offset is divided by the aspect ratio. A segment from (0, 0) to (0.3, 0.4), which runs at 45 degrees on this screen: offset (0.008839, -0.011785) normalised, which is (3.536, -3.536) pixels, length 5.

## Alternatives

Triangulating paths on the CPU with proper miter or round joins (better joins, rebuilt when the camera moves for screen-space widths). Geometry or mesh shaders that expand lines on the GPU without instancing. Signed distance field rendering of curves in a full-screen or bounding-box pass. Native wide lines where an API supports them, which still lack round caps and joins.

---
id: rendering.container-culling-against-view
title: "Culling 2D containers against the visible view"
summary: "Skip drawing 2D objects outside the visible area: before rendering, walk the scene tree, and for each object marked cullable test its own cull rectangle, transformed into view space, or its bounds against the view, and mark it culled."
domain: rendering
tags:
  - culling
  - 2d
  - scene-graph
  - bounds
  - pixi
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: container-culling-against-view.svg
  alt: "Outline of Culling 2D containers against the visible view. Left: the 5 steps of the implementation sequence in order, from \"Mark objects that may be culled\" to \"Mark culled objects so rendering skips them\". Right: the implementation it describes: PixiJS Culler (pixijs/pixijs). Bottom: the main cost note."
references:
  - kind: code
    repo: pixijs/pixijs
    commit: 279e1bbe570ed75f24371425715f4ec175f4f69f
    path: "src/culling/Culler.ts"
    lines: [99, 125]
    sha256: 0c81931c65513e8378cd5588d284802a01d339bb99e0876e64a5692bde80e585
    licence: MIT
    note: "Recursive culling: a cullable container is tested by its cull area transformed into the view, or by its global bounds."
implementations:
  - id: pixijs-culler
    variant: "PixiJS Culler"
    repo: pixijs/pixijs
    commit: 279e1bbe570ed75f24371425715f4ec175f4f69f
    tech: "TypeScript, WebGL, WebGPU"
    licence: MIT
    summary: "A culler that walks a container tree and marks cullable containers as culled when their cull area or bounds do not meet the view rectangle."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: pixijs/pixijs
        commit: 279e1bbe570ed75f24371425715f4ec175f4f69f
        path: "src/culling/Culler.ts"
        lines: [99, 125]
        sha256: 0c81931c65513e8378cd5588d284802a01d339bb99e0876e64a5692bde80e585
        licence: MIT
        note: "Recursive culling: a cullable container is tested by its cull area transformed into the view, or by its global bounds."
related:
  - rendering.frustum-culling
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

Each container can be marked cullable, and can define its own cull area rectangle. Culling walks the tree from a root. For a cullable container with a cull area, the view rectangle is tested for intersection with that area after applying the container's world transform, and the container is marked culled when they do not meet.

Without a cull area, the container's global bounds are computed and compared with the view: it is culled when the bounds lie completely to the right, below, left or above the view. Containers that are not cullable are still walked so their children can be culled.

Culling helps most when many objects are off screen at once, such as large worlds; for small scenes the test itself can cost more than drawing.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Mark objects that may be culled.
2. Optionally set a cull area per object.
3. Walk the tree each frame with the view rectangle.
4. Test cull area or bounds against the view.
5. Mark culled objects so rendering skips them.

## Pitfalls and failure modes

Stale transforms give wrong bounds. Culling containers that hold children outside their own bounds hides visible children. Testing every object can cost more than drawing.

## Performance notes

One tree walk per frame, with reused temporary rectangles and bounds.

## Test vectors

An object far to the right of the view is culled. An object overlapping the view edge is drawn.

## Alternatives

Manual visibility flags. Spatial grids of objects.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: pixijs/pixijs (MIT), read at the pinned commit above. This card is the registry's own description of that code.

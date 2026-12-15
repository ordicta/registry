---
id: ui.flexbox-layout-for-3d-interfaces
title: "Flexbox layout for interfaces in 3D scenes"
summary: "Lay out interface panels in a 3D scene with flexbox properties, computing layout when something changes and applying the results to panels and text."
domain: ui
tags:
  - ui
  - flexbox
  - layout
  - 3d-ui
  - uikit
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: flexbox-layout-for-3d-interfaces.svg
  alt: "Outline of Flexbox layout for interfaces in 3D scenes. Left: the 5 steps of the implementation sequence in order, from \"Create layout nodes for elements\" to \"Apply positions and sizes to rendered elements\". Right: the implementation it describes: uikit flex layout (pmndrs/uikit). Bottom: the main cost note."
references:
  - kind: code
    repo: pmndrs/uikit
    commit: 3663585411ab409161c010046f58e8385e0ef27f
    path: "packages/uikit/src/flex/node.ts"
    lines: [99, 107]
    sha256: 56cac873fee40dd05195ffb2667be871393e8b5c81f6b61c3e67030a67c8d360
    licence: MIT
    note: "Calculating layout: committing values to the layout node, computing the layout, and updating measurements."
implementations:
  - id: uikit-flex-layout
    variant: "uikit flex layout"
    repo: pmndrs/uikit
    commit: 3663585411ab409161c010046f58e8385e0ef27f
    tech: "TypeScript, Three.js, Yoga"
    licence: MIT
    summary: "A layout layer that maps component properties to flex layout nodes, computes layout on request, and writes results back to components."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: pmndrs/uikit
        commit: 3663585411ab409161c010046f58e8385e0ef27f
        path: "packages/uikit/src/flex/node.ts"
        lines: [99, 107]
        sha256: 56cac873fee40dd05195ffb2667be871393e8b5c81f6b61c3e67030a67c8d360
        licence: MIT
        note: "Calculating layout: committing values to the layout node, computing the layout, and updating measurements."
related:
  - ui.nine-slice-scaling
  - ui.keyword-tooltips-in-rich-text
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

Each interface element has layout properties similar to CSS flexbox: direction, wrapping, gaps, padding, margins, alignment, justification, fixed or flexible sizes, and grow and shrink factors. Text and images can provide a measure function so their natural size is known.

The element tree is mirrored by layout nodes. When properties or children change, the root is asked to recalculate layout, so layout is not recomputed more than needed.

Calculation commits current values to the layout nodes, runs the flex layout computation, and then updates measurements, writing each element's position and size back so panels, backgrounds and text are drawn in the right place.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Create layout nodes for elements.
2. Set flex properties and measure functions.
3. Request layout when properties or children change.
4. Compute the flex layout.
5. Apply positions and sizes to rendered elements.

## Pitfalls and failure modes

Recomputing layout every frame wastes work. Measure functions that change size can cause repeated layout. Units must be consistent with the scene scale.

## Performance notes

Layout runs only when requested.

## Test vectors

A row with a gap spaces children evenly apart. Growing children share spare space. Text wraps within its container.

## Alternatives

Manual positioning. CSS layout in DOM overlays.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: pmndrs/uikit (MIT), read at the pinned commit above. This card is the registry's own description of that code.

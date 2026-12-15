---
id: terrain.material-clipmap-cache
title: "Terrain material clipmaps: nested toroidal caches of blended surface data"
summary: "Cache the costly blend of terrain layers in nested texture rings around the viewer, regenerate only the strips that slide into view within a per-frame budget, and shade from the cache."
domain: terrain
tags:
  - clipmap
  - material-cache
  - terrain-shading
  - toroidal-update
  - amortised-work
  - discovered-via-blueprintbin
status: draft
diagram:
  file: material-clipmap-cache.svg
  alt: "Outline of Terrain material clipmaps: nested toroidal caches of blended surface data. Left: the 6 steps of the implementation sequence in order, from \"Allocate the detail and macro stacks as layered textures, one layer per ring\" to \"Generate those texels once with the full material blend\". Right: the implementation it describes: SomniumEngine nested material clipmaps (ReanSchwarzer1/SomniumEngine). Bottom: the main cost note."
references:
  - kind: code
    repo: ReanSchwarzer1/SomniumEngine
    commit: 0824386c63f70545228995265961c05db218afaf
    path: "crates/somnium_renderer/src/terrain/clipmap.rs"
    lines: [11, 37]
    sha256: 8b9309638c2b3e0e1d7247fc7884decbc38b3a46daa498e9d53b81d6c79453d2
    licence: MIT OR Apache-2.0
    note: "Ring sizes, densities and the ring counts of the detail and macro stacks."
  - kind: code
    repo: ReanSchwarzer1/SomniumEngine
    commit: 0824386c63f70545228995265961c05db218afaf
    path: "crates/somnium_renderer/src/terrain/clipmap.rs"
    lines: [42, 68]
    sha256: fe126ee0630426cb526c6ef0ef8668fdc3ed89696382563a81c1f9c6fffd08f3
    licence: MIT OR Apache-2.0
    note: "Generation budget per frame and the two ring orders: near first for ready rings, coarse first for rings not yet ready."
  - kind: code
    repo: ReanSchwarzer1/SomniumEngine
    commit: 0824386c63f70545228995265961c05db218afaf
    path: "crates/somnium_renderer/src/terrain/clipmap.rs"
    lines: [643, 680]
    sha256: 3f8c3b2f7d3e7f801f13001e3e24b9490776586f8653f604b112a2f43cceb5a8
    licence: MIT OR Apache-2.0
    note: "Recentring one ring and collecting the dirty strips."
implementations:
  - id: reanschwarzer1-somniumengine-material-clipmap
    variant: "SomniumEngine nested material clipmaps"
    repo: ReanSchwarzer1/SomniumEngine
    commit: 0824386c63f70545228995265961c05db218afaf
    tech: "Rust, WGSL, wgpu"
    licence: MIT OR Apache-2.0
    summary: "Two stacks of toroidal RGBA caches around the look-at point: eight detail rings of 1024 texels from 512 texels per metre, and four macro rings from 4 texels per metre. A compute pass blends layers once per dirty texel, at most one ring per frame. The design was studied from the O3DE terrain clipmap manager."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ReanSchwarzer1/SomniumEngine
        commit: 0824386c63f70545228995265961c05db218afaf
        path: "crates/somnium_renderer/src/terrain/clipmap.rs"
        lines: [397, 420]
        sha256: 7eebaea5cab8c03d390fa5b02865b6cec90751d97cbf23fdbaa50798756a49c2
        licence: MIT OR Apache-2.0
        note: "Taking generation jobs within a texel budget, serving rings that are already on screen before rings that are not ready."
related:
  - terrain.geometry-clipmaps
  - terrain.nested-window-cascades
  - rendering.hex-tiling
  - rendering.triplanar-mapping
discovered_via:
  name: Blueprintbin
  url: https://blueprintbin.com
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-15
---

## Inputs and assumptions

A terrain whose surface shading blends several material layers, optionally with hex tiling to hide repetition and height blending at layer borders. The blend depends on world position, layer weights and heights, and is costly when repeated for every shaded pixel. The viewer or look-at point moves over the terrain, and the terrain can be edited. The cache stores the blended result, not geometry.

## Reference mechanism

This is a clipmap of material, not of mesh. Several square rings share a centre near the viewer. Each ring is the same number of texels across, and each coarser ring covers twice the distance per texel, so the rings nest: fine close to the viewer, coarse further out. In the SomniumEngine implementation the detail stack has eight rings of 1024 texels, the finest at 512 texels per metre, reaching about 128 m. A second, coarser stack of four rings starting at 4 texels per metre covers the range out to about a kilometre, beyond which a coarse colour map supplies the hue.

Each ring is stored toroidally: the texture wraps, and a ring keeps an origin offset so that moving the ring does not move the texels that stay valid. When the centre moves, it snaps to whole texels. A ring only recentres after the viewer has moved at least 16 texels, which stops small walking motions from regenerating the finest ring every frame. The strips of the ring that slid into new ground are marked dirty, with a margin of two extra texels so bilinear filtering near the edge does not read stale neighbours. If the move is as large as the ring, or the terrain edit counter changed, the whole ring is dirty. A ring with dirty work still queued does not slide again, because its queued rectangles are stored in the current origin's texel space.

A compute pass generates dirty rectangles, evaluating the layer blend once per texel and writing albedo and packed surface data. Generation is limited to about one full 1024 by 1024 ring per frame, split across at most 32 rectangles per stack. Rings already being sampled are served first, because a strip that just slid into view and is not written yet would shade as empty data. Among rings not yet ready, the order goes from coarse to fine, so some data covers the whole area before the near area is sharpened; the code comments record that filling near first left a small sharp patch surrounded by a flat fallback band.

A ring is marked ready only after it has been fully generated at its current centre, and shading skips rings that are not ready so an empty fine ring cannot hide a usable coarser one. Shading then picks the finest ready ring that contains the point and samples the cached result.

## Data contract

Per ring: centre snapped to texels, toroidal origin, texels per metre, size, up to eight dirty rectangles, ready flag. Per stack: ring array, generation order for ready and not-ready rings. Inputs: look-at position on the ground plane, terrain edit counter, texel budget per frame. Output: cached albedo and surface textures per ring, plus the addressing data shading needs.

## Implementation sequence

1. Allocate the detail and macro stacks as layered textures, one layer per ring.
2. Each frame, snap each ring's centre to its texel grid around the look-at point.
3. If a ring moved at least 16 texels and has no queued work, shift its toroidal origin and queue the newly exposed strips with a two-texel margin.
4. Mark whole rings dirty after large jumps or terrain edits.
5. Take queued rectangles up to the frame budget, ready rings first, then not-ready rings from coarse to fine.
6. Generate those texels once with the full material blend.
7. Mark rings ready when complete, and shade from the finest ready ring covering each point.

## Pitfalls and failure modes

Sliding a ring while old dirty rectangles are queued writes them at the wrong world position. Too few dirty slots overflow on diagonal moves, where each of two arms can split at the wrap seam, and force needless full refreshes. Sampling a ring before its newly exposed strip is generated shades with empty data, which in this engine removed indirect light from the ground. Generating finest rings first on a cold cache leaves a visible flat band around a small sharp area. Forgetting the margin leaves seams under bilinear filtering. Large stacks cost memory, about 96 MiB per terrain in the cited engine, which is why streamed terrain windows there keep the cache dormant.

## Performance notes

The blend cost moves from every shaded pixel to every newly exposed texel, so steady walking costs thin strips and standing still costs nothing. The per-frame cap spreads a full refresh over several frames. Memory is two RGBA8 textures per ring: eight detail rings and four macro rings of 1024 squared. No timings were taken for this card.

## Test vectors

Worked from the cited constants on 15 Dec 2026. Detail ring k has 512 / 2^k texels per metre, so ring 0 has texels of about 1.95 mm and ring 3 of about 15.6 mm, covering 1024 texels, about 16 m across. The 16-texel movement threshold is about 3 cm at the finest ring. One 1024 by 1024 ring is 1,048,576 texels, the per-frame budget. GPU memory is 2 x 1024 x 1024 x 4 bytes x 12 rings, which is 100,663,296 bytes, about 96 MiB.

## Alternatives

Blending layers directly in the shading pass, simpler but paid per pixel. Baking the whole terrain material into one large texture or virtual texture, which costs memory with world size. Geometry clipmaps, which manage mesh detail rather than surface material.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ReanSchwarzer1/SomniumEngine (MIT or Apache-2.0), read at the pinned commit above. This card is the registry's own description of that code.

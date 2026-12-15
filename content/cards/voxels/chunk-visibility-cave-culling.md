---
id: voxels.chunk-visibility-cave-culling
title: Cave culling with per-chunk face connectivity
summary: For each 16-block chunk, store which pairs of its six faces are joined by open space, then walk chunks outward from the camera breadth-first, entering a neighbour only when the entry face links to the exit face.
domain: voxels
tags:
  - occlusion-culling
  - visibility
  - chunks
  - flood-fill
  - breadth-first-search
status: draft
diagram:
  file: chunk-visibility-cave-culling.svg
  alt: "Left top, one chunk drawn as a square with a cave of open cells inside: a flood fill from the open cells touches the left and top faces, so those two faces are linked; a sealed pocket touches nothing. Next to it, the 6 by 6 face table with the linked pairs filled in. Left bottom, a grid of chunks with the camera in one; arrows spread outward chunk by chunk, entering only where the entry and exit faces are linked, and greyed chunks behind solid rock are never reached. Right, the steps to build the table and to walk the grid."
demo:
  id: caveculling
  animated: true
references:
  - kind: doc
    title: Tommaso Checchi, The Advanced Cave Culling Algorithm, or, making Minecraft faster (2014)
    url: https://tomcc.github.io/2014/08/31/visibility-1.html
  - kind: doc
    title: Tommaso Checchi, The Advanced Cave Culling Algorithm Part 2, traversing the graph (2014)
    url: https://tomcc.github.io/2014/08/31/visibility-2.html
  - kind: code
    repo: CaffeineMC/sodium
    commit: c31b8e664d2d2d9c34cd0180b0b02240a82e9f9d
    path: common/src/main/java/net/caffeinemc/mods/sodium/client/render/chunk/occlusion/VisibilityEncoding.java
    lines:
      - 8
      - 47
    sha256: b0520a34799c4a7b3f970de9291a49f9d25da520b3470cfad00c2e360783bb11
    licence: PolyForm Shield 1.0.0 (described only, no code reused)
    note: The face-pair table packed into a 64-bit integer at bit from * 8 + to; the outgoing faces for a set of incoming faces are found by masking those rows and folding the 64 bits down to one byte with shifts and ORs.
  - kind: code
    repo: CaffeineMC/sodium
    commit: c31b8e664d2d2d9c34cd0180b0b02240a82e9f9d
    path: common/src/main/java/net/caffeinemc/mods/sodium/client/render/chunk/occlusion/OcclusionCuller.java
    lines:
      - 280
      - 336
    sha256: d32cf209428aa12d1bd1fde22618fb6edfbc1eda03a9a07284e9b75c81dba73f
    licence: PolyForm Shield 1.0.0 (described only, no code reused)
    note: The breadth-first walk - for each queued section, read its connectivity, keep only exits linked to any face it was entered through, drop exits facing back towards the camera's section, then visit the neighbours; without visibility data a section is a dead end.
  - kind: code
    repo: CaffeineMC/sodium
    commit: c31b8e664d2d2d9c34cd0180b0b02240a82e9f9d
    path: common/src/main/java/net/caffeinemc/mods/sodium/client/render/chunk/occlusion/OcclusionCuller.java
    lines:
      - 176
      - 188
    sha256: 3b400b60204fef11ec0490ac84839d1c2390bf0989012ec25992338678f41fda
    licence: PolyForm Shield 1.0.0 (described only, no code reused)
    note: The outward rule - a section may only be left towards the west if it is not east of the camera's section, towards the east if it is not west of it, and likewise on the other two axes.
  - kind: code
    repo: CaffeineMC/sodium
    commit: c31b8e664d2d2d9c34cd0180b0b02240a82e9f9d
    path: common/src/main/java/net/caffeinemc/mods/sodium/client/render/chunk/occlusion/OcclusionCuller.java
    lines:
      - 452
      - 462
    sha256: 49221755085f12fcb17fc6d9a84d430ee72a173b95df8fd2438bff1f0782e2da
    licence: PolyForm Shield 1.0.0 (described only, no code reused)
    note: Entering a neighbour records the opposite of the step direction as one of its incoming faces, so a section reached from several sides keeps the union of them.
related:
  - voxels.flood-fill-lighting
  - rendering.frustum-culling
  - rendering.two-pass-occlusion-culling
  - voxels.binary-greedy-meshing
  - voxels.clipbox-lod-streaming
  - voxels.dda-grid-traversal
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A block world split into cubic chunks of 16 by 16 by 16, each block opaque or not, and a camera. Underground caves produce huge numbers of hidden triangles that frustum culling keeps. Tommaso Checchi described this method for Minecraft Pocket Edition 0.9 (it was later used in the PC version too), after trying hardware occlusion queries and a check for fully solid chunk walls; he reports cull ratios from 50% to 99% of the geometry depending on the scene. Sodium, an open-source Minecraft renderer, implements the same walk with extra refinements.

## Reference mechanism

Building the table. For each chunk, record which pairs of its six faces are joined by connected open space: 15 possible pairs. To fill it, start a 3D flood fill from every open block not yet visited, with an empty set of faces; whenever the fill tries to leave the chunk through a face, add that face to the set; when the fill ends, mark every pair of faces in the set as connected. Open pockets that touch no face add nothing. The table must be rebuilt whenever an opaque block in the chunk changes; Checchi reports about 0.1 to 0.2 ms per rebuild on the devices he tried, so both games do it off the main thread.

Walking the chunks. Start with the chunk containing the camera and queue its neighbours. Each queued step carries the chunk and the face it was entered through. For a chunk B entered from chunk A, a neighbour C is visited only if B's table links the entry face to the face towards C. The walk never steps back towards the camera: Checchi allows only faces whose normal points away from the view direction, and Sodium allows only directions that lead away from the camera's chunk on each axis. A neighbour that passes those tests is frustum culled last, because that is the most expensive test, then queued. Because it is breadth-first, the chunks come out roughly front to back, which also helps the GPU reject hidden pixels.

Sodium stores the table as a 64-bit integer with the bit for "entering through face f, leaving through face g" at position f times 8 plus g. A chunk can be reached from several neighbours, so it keeps the union of its incoming faces; masking those rows and folding the 64 bits down with shifts and ORs gives all allowed exits at once. The camera's own chunk has no incoming face, so every face linked to anything counts as an exit.

The walk only approximates line of sight. A path can go ten chunks forward and then down a deep ravine, which no straight ray could follow. Checchi added a step budget for this: in Pocket Edition, going down below sea level cost one extra step and crossing a completely dark chunk three, so long winding paths through caves end sooner. He reports that this added 5% to 15% to the cull ratio.

## Data contract

Per chunk: a 15-bit face-pair table (Sodium uses 64 bits for faster masking), rebuilt when opacity changes. Per frame: a queue of (chunk, incoming faces), a visited marker per chunk, and the output list of visible chunks in breadth-first order.

## Implementation sequence

1. On chunk load or opacity change, run the flood fills and write the face-pair table.
2. Find the camera's chunk; mark it visible; queue its neighbours through every face linked to any other face.
3. Pop a chunk; draw it (or schedule it for meshing).
4. Collect the exits linked to any of its incoming faces.
5. Remove exits that point back towards the camera.
6. For each remaining exit, frustum test the neighbour; if it passes, add the opposite face to its incoming set and queue it once.
7. Optionally charge extra steps for chunks that look like caves and stop branches that run out.

## Pitfalls and failure modes

It is conservative per chunk, not per pixel: an open chunk lets the walk through even if only a thin crack connects the faces, so large open caves still render. The never-go-back rule can hide chunks that are visible round a bend at the edge of the view in unusual layouts; the Sodium source tracks extra "wide" and "local" path sets next to the regular one, with a looser outward rule for the wide set. Tables must be ready before a chunk is walked through; a chunk without data blocks the walk, so newly loaded areas can briefly vanish. Transparent blocks such as glass and leaves must count as open.

## Performance notes

The walk is linear in the number of chunks reached, and replaces separate frustum culling and depth sorting passes. Checchi notes thousands of loaded chunks at maximum render distance on PC (17,000 is not uncommon) as the reason not to use per-chunk raycasts. No timings were taken for this card.

## Test vectors

Computed from the description. A chunk with no opaque blocks links all 15 face pairs. A chunk with one completely solid horizontal layer across its middle links 14: every pair except top with bottom, since each side face touches both halves. A completely solid chunk links none. In Sodium's encoding, entering from face 2 and leaving through face 5 is bit 21.

## Alternatives

Hardware occlusion queries test real depth but answer a frame or more late. Software rasterised occlusion (a small CPU depth buffer of big occluders) is more exact but costs more. Portal systems do the same walk for hand-built levels with explicit doorways. Two-pass GPU occlusion culling with a depth pyramid needs no connectivity data.

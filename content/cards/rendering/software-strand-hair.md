---
id: rendering.software-strand-hair
title: Strand hair drawn by a software rasteriser with tiles and depth bins
summary: Turn each hair segment into a thin screen quad, find which screen tiles and depth bins it covers, then blend each pixel's segments front to back in a compute pass instead of using the hardware triangle rasteriser.
domain: rendering
tags:
  - hair
  - rasterisation
  - compute
  - webgpu
  - tiles
  - order-independent
  - discovered-via-blueprintbin
status: draft
diagram:
  file: software-strand-hair.svg
  alt: "Outline of Strand hair drawn by a software rasteriser with tiles and depth bins. Left: the 6 steps of the implementation sequence in order, from \"Project every strand segment to a four-vertex billboard of the fibre's width\" to \"For each unfinished pixel, compute across and along coordinates and shade\". Right: the implementation it describes: Frostbitten hair in WebGPU (Scthe/frostbitten-hair-webgpu). Bottom: the main cost note."
references:
  - kind: code
    repo: Scthe/frostbitten-hair-webgpu
    commit: 4478dd129525ff7db92978178b55f760716cbd72
    path: src/passes/swHair/hairTilesPass.wgsl.ts
    lines:
      - 66
      - 125
    sha256: 04fdacd4301dfc1e23e7089d0e21ba41c2c9bca6ba19ac3f22ec3586a6da9ad3
    licence: MIT
    note: INVALID_TILES_PER_SEGMENT_THRESHOLD in hairTilesPass.wgsl.ts
  - kind: code
    repo: Scthe/frostbitten-hair-webgpu
    commit: 4478dd129525ff7db92978178b55f760716cbd72
    path: src/passes/swHair/hairTilesPass.wgsl.ts
    lines:
      - 167
      - 217
    sha256: 0377e82a68019f3494a15208b1322e2a785ebc33d17944ad292e14f8e2c00e27
    licence: MIT
    note: hairDepthBin in hairTilesPass.wgsl.ts
  - kind: code
    repo: Scthe/frostbitten-hair-webgpu
    commit: 4478dd129525ff7db92978178b55f760716cbd72
    path: src/passes/swHair/shaderImpl/swRasterizeHair.wgsl.ts
    lines:
      - 27
      - 68
    sha256: b1262ed1ece84ecf0e4a7d34350c3b87409536872ca47887916c5984df70c34c
    licence: MIT
    note: projectHairSegment in swRasterizeHair.wgsl.ts
  - kind: code
    repo: Scthe/frostbitten-hair-webgpu
    commit: 4478dd129525ff7db92978178b55f760716cbd72
    path: src/passes/swHair/shaderImpl/swRasterizeHair.wgsl.ts
    lines:
      - 170
      - 203
    sha256: 9256fc37986c0e9fc20236859277aa7401017ff7f024f3922d7ee05a8b805482
    licence: MIT
    note: interpolateHairQuad in swRasterizeHair.wgsl.ts
  - kind: code
    repo: Scthe/frostbitten-hair-webgpu
    commit: 4478dd129525ff7db92978178b55f760716cbd72
    path: src/passes/swHair/hairFinePass.wgsl.ts
    lines:
      - 205
      - 264
    sha256: 35d364935bc1c9359035e2819db3cf284d99ffea5beeb19a4eaef42a063e8c4e
    licence: MIT
    note: MAX_PROCESSED_SEGMENTS in hairFinePass.wgsl.ts
  - kind: code
    repo: Scthe/frostbitten-hair-webgpu
    commit: 4478dd129525ff7db92978178b55f760716cbd72
    path: src/passes/swHair/shaderImpl/reduceHairSlices.wgsl.ts
    lines:
      - 9
      - 51
    sha256: c6d892f971b1068d5fbd2b01ef8c8d35e4044842114baffc85924c7e1ddf5932
    licence: MIT
    note: reduceHairSlices in reduceHairSlices.wgsl.ts
implementations:
  - id: scthe-frostbitten-hair-webgpu
    variant: Frostbitten hair in WebGPU
    repo: Scthe/frostbitten-hair-webgpu
    commit: 4478dd129525ff7db92978178b55f760716cbd72
    tech: TypeScript
    licence: MIT
    summary: Compute shaders project every strand segment to a billboard quad, bin it into screen tiles by edge functions and into a few view-depth bins per tile using the depth buffer to reject hidden segments, then a fine pass walks each tile's segment list per depth bin and blends the results into per-pixel slices front to back until the pixel is nearly opaque.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/hairTilesPass.wgsl.ts
        lines:
          - 23
          - 39
        sha256: 744ecfa02530ddf1af4bb7e66bf74f633823deddf3a2a125e7a663642f484e26
        licence: MIT
        note: SHADER_PARAMS in hairTilesPass.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/hairTilesPass.wgsl.ts
        lines:
          - 66
          - 125
        sha256: 04fdacd4301dfc1e23e7089d0e21ba41c2c9bca6ba19ac3f22ec3586a6da9ad3
        licence: MIT
        note: INVALID_TILES_PER_SEGMENT_THRESHOLD in hairTilesPass.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/hairTilesPass.wgsl.ts
        lines:
          - 167
          - 217
        sha256: 0377e82a68019f3494a15208b1322e2a785ebc33d17944ad292e14f8e2c00e27
        licence: MIT
        note: hairDepthBin in hairTilesPass.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/hairTilesPass.wgsl.ts
        lines:
          - 220
          - 246
        sha256: 0ba7fa271746f77fd80416d0fe1078beb871bb8c918bd3e0a9b8534546f8eac3
        licence: MIT
        note: getHairDepthBoundsVS in hairTilesPass.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/shaderImpl/swRasterizeHair.wgsl.ts
        lines:
          - 27
          - 68
        sha256: b1262ed1ece84ecf0e4a7d34350c3b87409536872ca47887916c5984df70c34c
        licence: MIT
        note: projectHairSegment in swRasterizeHair.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/shaderImpl/swRasterizeHair.wgsl.ts
        lines:
          - 77
          - 129
        sha256: aff5d1cfd24d92a47710f3eee8a614ec28b95f31b78dd100d837ad8e16dd3505
        licence: MIT
        note: projectHairPoint in swRasterizeHair.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/shaderImpl/swRasterizeHair.wgsl.ts
        lines:
          - 170
          - 203
        sha256: 9256fc37986c0e9fc20236859277aa7401017ff7f024f3922d7ee05a8b805482
        licence: MIT
        note: interpolateHairQuad in swRasterizeHair.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/hairTileSortPass.sort.wgsl.ts
        lines:
          - 43
          - 75
        sha256: 5b4cf74f7c86fc3b6682e250b91820436394e9b25c4d111b4ceb91e10136a498
        licence: MIT
        note: calculateOffsetsForEachBucket in hairTileSortPass.sort.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/hairFinePass.wgsl.ts
        lines:
          - 41
          - 83
        sha256: cda27f89f78ce4f289c1c276b234a31c1c1aefd3f6c8dac63071e2978a4d421a
        licence: MIT
        note: ALPHA_CUTOFF in hairFinePass.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/hairFinePass.wgsl.ts
        lines:
          - 151
          - 202
        sha256: 905a8bb4a67ac2b47d8d21130eaa4440d3f4f8b59dbb4de8f703234554376f76
        licence: MIT
        note: sliceDataOffset in hairFinePass.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/hairFinePass.wgsl.ts
        lines:
          - 205
          - 264
        sha256: 35d364935bc1c9359035e2819db3cf284d99ffea5beeb19a4eaef42a063e8c4e
        licence: MIT
        note: MAX_PROCESSED_SEGMENTS in hairFinePass.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/shaderImpl/reduceHairSlices.wgsl.ts
        lines:
          - 9
          - 51
        sha256: c6d892f971b1068d5fbd2b01ef8c8d35e4044842114baffc85924c7e1ddf5932
        licence: MIT
        note: reduceHairSlices in reduceHairSlices.wgsl.ts
      - kind: code
        repo: Scthe/frostbitten-hair-webgpu
        commit: 4478dd129525ff7db92978178b55f760716cbd72
        path: src/passes/swHair/shaderImpl/reduceHairSlices.wgsl.ts
        lines:
          - 61
          - 78
        sha256: c8498ce9cfb0527f27fef13ff33b9d55fa158e28e391466d44bf712f35543e3f
        licence: MIT
        note: isPixelDone in reduceHairSlices.wgsl.ts
related:
  - rendering.gaussian-splat-rasterizer
  - animation.verlet-secondary-motion
  - rendering.visibility-buffer
  - rendering.octahedral-impostors
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The hair simulation. The rasteriser only draws the strands it is given."
  - "The main mesh renderer, which hair composites over using depth."
---

## Inputs and assumptions

A buffer of strands, each a fixed number of points (32 in the reference, so 31 segments) in model space; a fibre radius; the camera matrices and viewport; the scene's depth texture; and compute shaders with atomics and linked-list buffers. Hair is simulated elsewhere; this card is the drawing.

## Reference mechanism

Hardware rasterisers waste most of their work on triangles thinner than a pixel, so the reference draws hair in compute. A first pass runs one thread per strand and segment (the thirty-second thread of each strand is discarded because there are only thirty-one segments). It projects the segment's two end points as a billboard: at each point, two screen positions one fibre radius either side of the strand, together with a depth for each, so a segment becomes a quad of four screen vertices. The quad's bounding rectangle is converted to tile coordinates, and the pass walks the pixels of each overlapped tile. For a pixel it evaluates four edge functions against the quad's edges; if all four are non-negative the pixel is inside. The reference deliberately tests at the pixel's corner, not the centre, because it found a half-pixel offset caused small z-fighting against the depth buffer, and it never multisamples hair this way. For an inside pixel it interpolates the hair's depth across the quad, compares it with the scene depth buffer and discards it if it lies behind, then converts that depth into a bin index: a small fixed number of view-depth ranges per tile, numbered so that bin zero is the nearest. The tile records the minimum and maximum depth and the nearest bin touched, and the segment is appended to that tile and bin's linked list (a pointer to the next entry). A fine pass then works tile by tile and bin by bin from the nearest. For each segment in the list, one thread of the workgroup projects it again and the barrier shares it; every pixel of the tile that is not already finished tests whether it is covered, with the same edge functions, and computes two coordinates: how far across the strand's width it is, and how far along the segment. The across-width value is the distance from the pixel to the quad's side edge divided by the width at that point, where the width at the far end is the near-end width scaled by the cosine of the turn between neighbouring segments. The results are put into per-pixel slices. A last step reduces each pixel's slices front to back, adding each slice's colour times one minus the accumulated alpha, and stops early once the pixel is done, clearing the slice heads it used for the next frame.

## Data contract

Strand data: strandsCount, pointsPerStrand, positions[strand][point]. Projected segment: { v00, v01, v10, v11: vec2, depths: vec4 }. Tile entry: { strandIdx, segmentIdx, nextPtr }. Per-pixel slice: packed colour and alpha plus a next pointer. Interpolated coordinates: (across in 0 to 1, along in 0 to 1). Blend: result += slice * (1 - result.alpha).

## Implementation sequence

1. Project every strand segment to a four-vertex billboard of the fibre's width.
2. Bound the quad in tiles and test each pixel with four edge functions.
3. Reject covered pixels whose depth is behind the scene depth buffer.
4. Convert the depth to one of a few bins per tile and append the segment to that tile and bin's list.
5. Process tiles in bin order, nearest first; each workgroup projects the next segment and shares it.
6. For each unfinished pixel, compute across and along coordinates and shade; write into per-pixel slices.
7. Reduce the slices front to back, stop when opaque, and clear the heads for reuse.

## Pitfalls and failure modes

Using the pixel centre for the edge tests produced faint depth-fighting artefacts in the reference, so check how your depth test and test position interact. A segment longer than the tile bounds list can overflow the linked-list buffer; the reference sets a maximum number of drawn segments and a threshold on how many tiles one segment may overlap. Hair thinner than a pixel flickers unless width is clamped or coverage is used for alpha. The end edge of a quad is not perpendicular to the strand; using the start width for the whole segment makes joints look pinched. Multisampling by this method double counts coverage.

## Performance notes

Work is proportional to the number of segment-tile overlaps, not to triangle count, which is why it suits very thin primitives. The depth bins let a tile skip hidden hair early. Linked lists are the usual pain point because they are not cache friendly. No timings were measured for this card.

## Test vectors

A strand of 32 points has 31 segments. Four edge functions all non-negative means inside. With the start edge 2.0 pixels wide and a turn of 60 degrees to the next segment, the end width is 2.0 x cos 60 = 1.0 pixel. A depth range split into 4 bins sends a hair at 10 percent of the tile's depth span to bin 3 in the nearest-is-zero numbering after inversion.

## Alternatives

Hardware rasterising of ribbons or tubes is simplest and works with MSAA, at the price of heavy overdraw on tiny triangles. Hair cards (textured strips) are the cheapest and look flat at close range. Voxel or volume hair methods avoid sorting but blur strands. Stochastic transparency with temporal accumulation avoids the linked lists and adds noise.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Scthe/frostbitten-hair-webgpu (MIT), read at the pinned commits above. This card is the registry's own description of that code.

---
id: rendering.jump-flood-distance-field
title: Jump flooding for distance fields on the GPU
summary: Build a signed distance field from a mask in about log2(size) GPU passes, each pixel keeping the nearest edge pixel found by neighbours at halving distances, so outlines, glows, soft shadows and 2D lighting know how far the nearest edge is.
domain: rendering
tags:
  - distance-field
  - sdf
  - compute
  - voronoi
  - 2d-lighting
status: draft
diagram:
  file: jump-flood-distance-field.svg
  alt: "Left, four small grids showing jump flooding on a mask with one solid shape. The first pass compares each pixel with neighbours half the grid away, the next with a quarter, then an eighth and finally one pixel, with arrows from a pixel to its eight neighbours at the current stride shrinking each time. The last panel shows the finished distance field as rings around the shape, negative inside. Right, the Godot steps: load with a sign, the stride loop from the next power of two down to 1 with ping-pong buffers, and the store pass scaled by 16384."
demo:
  id: jfa
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 1c0ed854a9a9ecf52891d1bba3b2f1eea2eea886
    path: servers/rendering/renderer_rd/shaders/canvas_sdf.glsl
    lines:
      - 32
      - 36
    sha256: 0b367f367d7b7df13ba72a422bfea440338780c74db0a7a01482d7fd4176932a
    licence: MIT
    note: Load - every pixel of the occluder mask starts with a far-away coordinate, stored negated for solid pixels so the sign records which side of the edge it is on.
  - kind: code
    repo: godotengine/godot
    commit: 1c0ed854a9a9ecf52891d1bba3b2f1eea2eea886
    path: servers/rendering/renderer_rd/shaders/canvas_sdf.glsl
    lines:
      - 75
      - 132
    sha256: c65950e5501dea721b30ca7401ca65d6a1bd6adeff80964131fa9f4e6fa4ebbb
    licence: MIT
    note: One jump-flood step - look at the 8 pixels stride away; a neighbour on the other side of the edge offers its own position, one on the same side offers the position it has found; keep the closest. Pixels already pointing at themselves are skipped.
  - kind: code
    repo: godotengine/godot
    commit: 1c0ed854a9a9ecf52891d1bba3b2f1eea2eea886
    path: servers/rendering/renderer_rd/shaders/canvas_sdf.glsl
    lines:
      - 134
      - 154
    sha256: 8c2045e994db402aefa1f798e4d1fbfe108aeb5995a746b72c2ef1f6284f04d7
    licence: MIT
    note: Store - distance to the found coordinate, negative inside, divided by 16384 and clamped into a 16-bit signed normalised texture.
  - kind: code
    repo: godotengine/godot
    commit: 1c0ed854a9a9ecf52891d1bba3b2f1eea2eea886
    path: servers/rendering/renderer_rd/storage_rd/texture_storage.cpp
    lines:
      - 5266
      - 5286
    sha256: d45cb49b4ceb3c2ac1efc436e4ef16d458cc68f3ff26581294b01d27c18f5711
    licence: MIT
    note: The pass loop - begin with a step no smaller than half the longer side, rounded up to a power of two, then cut the step in half until it reaches 1, alternating between two buffers and placing a barrier between passes.
  - kind: doc
    title: Rong and Tan, Jump Flooding in GPU with Applications to Voronoi Diagram and Distance Transform (I3D 2006)
    url: https://www.comp.nus.edu.sg/~tants/jfa/i3d06.pdf
related:
  - rendering.sdf-text
  - lighting.radiance-cascades
  - procedural.worley-noise
  - terrain.coastal-shelf-distance-sweep
  - rendering.sdf-sphere-tracing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A mask image where each pixel is either solid (inside a shape, a wall, a light occluder) or empty, usually drawn by the GPU this frame. The output is a distance field: for every pixel, how far it is from the nearest edge, negative inside shapes. Distance fields drive outlines and glows of any width, soft 2D shadows and lighting, ray marching (Godot makes this one available to 2D shaders through its SDF functions), and Voronoi patterns. The shapes change every frame, so the field has to be rebuilt quickly on the GPU, where checking every pixel against every edge pixel is far too slow.

## Reference mechanism

Jump flooding (Rong and Tan, 2006) gives each pixel a "nearest seed" slot and fills it in a handful of passes. In each pass every pixel looks at the eight pixels a fixed step away (diagonals included) and at itself, and keeps whichever candidate seed is closest to it. The step starts at about half the image size and halves each pass until it reaches one pixel, so a 1024-pixel image needs 10 passes. Information jumps across the image in big strides first, then gets refined locally. The result is not always exact, because the true nearest seed can be missed when another seed blocks the path, but errors are rare and small.

Godot's 2D distance field shader stores, per pixel, the coordinate of the nearest pixel on the other side of the edge, with the sign of the stored value saying whether the pixel itself is solid. It has no separate seed list: during a step, a neighbour on the other side of the edge offers its own position as a candidate, and a neighbour on the same side offers the position it has already found. A pixel whose stored coordinate is itself is skipped. On the C++ side, the opening step is half the longer image side, rounded up to a power of two; each step is one compute dispatch, a memory barrier separates dispatches, and the two buffers exchange roles after every dispatch. A final pass turns each stored coordinate into a distance, makes it negative for solid pixels, and writes it, divided by 16384, into a 16-bit signed texture. Optional modes build the field at half or quarter resolution, first reducing each block of pixels to its nearest solid pixel.

## Data contract

In: a mask (Godot: R8, solid when above 0.5) of W x H pixels. Working buffers: two images of 16-bit integer pairs per pixel, holding a coordinate, negated minus one for solid pixels. Passes: ceil(log2) of the larger side. Out: a signed distance in pixels per pixel (Godot: divided by 16384 into an R16 signed-normalised texture), positive outside shapes and negative inside, measured to the centre of the nearest pixel of the other kind.

## Implementation sequence

1. Load: write "no seed yet" (a far-away coordinate) into every pixel, with the sign marking solid pixels.
2. Start with a stride equal to half of the larger of W and H, rounded up to a power of two.
3. For each pixel, read the 8 neighbours at plus or minus stride on each axis (skip those outside the image). A neighbour of the other kind is a candidate at its own position; a neighbour of the same kind offers its stored coordinate. Keep the candidate closest to this pixel.
4. Write to the other buffer, put a barrier between passes, halve the stride and repeat until the pass with stride 1 is done.
5. Store: distance = length(found coordinate - pixel), negative if the pixel is solid, scaled into the output format.

## Pitfalls and failure modes

Jump flooding is approximate: a few pixels pick a seed that is not quite the nearest, which shows up as small kinks in very smooth outlines (the test vectors count them). Running one or two extra passes with a small stride afterwards removes most of them (the test vectors measure this). Reading and writing the same buffer within a pass gives order-dependent results; ping-pong between two. Distances are measured between pixel centres, so the field steps in pixel units next to the edge; anti-aliased edges need a sub-pixel correction from the mask's grey values. Integer coordinates limit the image size (Godot stores 16-bit values, with 32767 as "none"). Godot's output is scaled by 16384, so a reader must multiply back to get pixels.

## Performance notes

Each pass reads 9 values per pixel and every pass costs the same, so the total is about 9 x W x H x log2(max(W, H)) reads; it does not depend on how many shapes there are. Building the field at half or quarter resolution, as Godot can, cuts the work by 4 or 16 times at the cost of a coarser edge. No timings were taken for this card.

## Test vectors

A line-for-line JavaScript port of the cited Godot load, process and store modes and the stride loop, compared on 14 Dec 2026 with a brute-force search over every pixel. 64 x 64 with a solid disc of radius 12 at (32, 32): strides 32, 16, 8, 4, 2, 1 (6 passes); the centre stores -12, the corner (0, 0) stores 33.941; 5 of 4096 pixels differ from the exact answer, by at most 0.140 pixels. 64 x 64 with two single solid pixels at (10, 10) and (50, 40): 1 pixel wrong, by 0.374. 96 x 64 with a ring (radius 14 to 18) and a bar: strides 64 down to 1 (7 passes), 25 of 6144 pixels wrong, by at most 0.560 pixels. Adding extra passes at strides 2 and 1 after the normal sequence (not something Godot does) brings these to 0, 0 and 6 wrong pixels.

## Alternatives

Exact distance transforms that work one axis at a time give the true answer and run well on a CPU or in a compute shader, at the cost of more complex code. Brute force with a search radius is fine for thin glows a few pixels wide. Analytic distance functions (circles, boxes, combined with min and max) need no image at all. Building the field from vector outlines, as for font glyphs in the signed distance field text card, is exact but needs the shape's curves.

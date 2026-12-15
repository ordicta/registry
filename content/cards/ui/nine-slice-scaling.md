---
id: ui.nine-slice-scaling
title: Nine-slice scaling for UI panels
summary: Draw a resizable panel or button from one small image cut into a 3 x 3 grid; corners stay at their real size, edges stretch (or tile) in one direction and the centre fills the rest, so borders never blur or distort.
domain: ui
tags:
  - nine-slice
  - nine-patch
  - ui-skin
  - sprites
  - layout
status: draft
diagram:
  file: nine-slice-scaling.svg
  alt: "Left top, a small square source image with a rounded border, cut by four dashed lines into a 3 by 3 grid of corners, edges and centre. An arrow leads to the same frame drawn much wider and a little taller: the four corners are the same size as in the source, the top and bottom edges are stretched sideways, the left and right edges stretched up and down, and the centre fills the rest. Below, the same wide panel in tile mode, with the middle strip repeated ten times. Right, the steps for computing positions and texture coordinates."
demo:
  id: nineslice
  animated: true
references:
  - kind: code
    repo: phaserjs/phaser
    commit: f23171b8caf432b53c2600fe4bfdb40a608ea08e
    path: src/gameobjects/nineslice/NineSlice.js
    lines:
      - 598
      - 658
    sha256: 0fac153a8e88baa2f606bba5206a7a184d510403784d4bd63bedc5b4647e867d
    licence: MIT
    note: Building the vertex grid - column edges at the left side, left side + left width, right side - right width and the right side (rows likewise, in a -0.5 to 0.5 box scaled by the size); the middle is split into the tile count; one row of quads per top, middle repeat and bottom.
  - kind: code
    repo: phaserjs/phaser
    commit: f23171b8caf432b53c2600fe4bfdb40a608ea08e
    path: src/gameobjects/nineslice/NineSlice.js
    lines:
      - 517
      - 549
    sha256: 08c0a438b35c9f82d03cf999b8a8e1be896d925281c02ecaa091d65f4d387e5f
    licence: MIT
    note: Texture coordinates - the cut lines in the image are left / frame width, 1 - right / frame width, top / frame height and 1 - bottom / frame height; they depend only on the image, so resizing does not change them.
  - kind: code
    repo: phaserjs/phaser
    commit: f23171b8caf432b53c2600fe4bfdb40a608ea08e
    path: src/gameobjects/nineslice/NineSlice.js
    lines:
      - 566
      - 581
    sha256: 867b70363e9ab8ec0e1bc45bcf67c6744441f365b03865c66d052a7d1ac6ef07
    licence: MIT
    note: One row of texture coordinates - the left cap, then the same middle strip once per repeat, then the right cap.
  - kind: code
    repo: phaserjs/phaser
    commit: f23171b8caf432b53c2600fe4bfdb40a608ea08e
    path: src/gameobjects/nineslice/NineSlice.js
    lines:
      - 742
      - 757
    sha256: ba7bd011d31f01b516594fa3583b68200e26590829bdafd62e6ced15e28f794f
    licence: MIT
    note: One row of positions - left cap quad, the middle quads side by side at equal widths, right cap quad.
  - kind: code
    repo: phaserjs/phaser
    commit: f23171b8caf432b53c2600fe4bfdb40a608ea08e
    path: src/gameobjects/nineslice/NineSlice.js
    lines:
      - 673
      - 681
    sha256: 247d921a63e2cdfd4ea75bc2aca4a9f3c44c0389b3a5538ab218711369c76d48
    licence: MIT
    note: Tile count - how many whole copies of the original middle fit in the new middle, rounded down, never less than 1.
  - kind: code
    repo: phaserjs/phaser
    commit: f23171b8caf432b53c2600fe4bfdb40a608ea08e
    path: src/gameobjects/nineslice/NineSlice.js
    lines:
      - 74
      - 92
    sha256: 87d553830328f303a7eaa27d51e79506e5a128a32dc671c841e7a32250d7ebdb
    licence: MIT
    note: The documented limits - minimum size is left + right wide and top + bottom tall (scale for anything smaller), a nine-slice costs about as much as nine sprites and batches with them, borders can come from the atlas file, and trimmed atlas frames are not supported.
  - kind: doc
    title: Phaser 3.60 change log, Nine Slice Game Object (at the pinned commit)
    url: https://github.com/phaserjs/phaser/blob/f23171b8caf432b53c2600fe4bfdb40a608ea08e/changelog/v3/3.60/NineSliceGameObject.md
  - kind: doc
    title: Android developers, Drawables overview (nine-patch images)
    url: https://developer.android.com/develop/ui/views/graphics/drawables
related:
  - ui.immediate-mode-ui
  - ui.draining-health-bars
  - tooling.rectangle-packing
  - rendering.multi-draw-batching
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

Dialogue boxes, buttons, tooltips and inventory frames come in many sizes, but artists want to draw the frame once. Stretching the whole image to a new size blurs the border and turns rounded corners into ovals. Nine-slicing (Android calls it nine-patch) fixes that by deciding, for each part of the image, how it may stretch. Inputs: the source image (often a frame in a texture atlas), four border sizes in pixels (left, right, top and bottom) that mark where the corners end, the target width and height, and optionally whether the edges and centre should tile instead of stretch. It assumes the edges and centre look the same along their length, so repeating or stretching them looks natural, and that the target is at least as big as the two corners together.

## Reference mechanism

The four border sizes cut the image into a 3 x 3 grid: four corners, four edges and a centre. When the panel is resized, the corners are drawn at their original pixel size; the top and bottom edges stretch only sideways; the left and right edges stretch only up and down; the centre stretches both ways.

Phaser builds this as a grid of textured quads (each quad is two triangles). The positions work in a box from minus 0.5 to plus 0.5, scaled by the object's size. The column edges are the left side, the left side plus the left border divided by the width, the right side minus the right border divided by the width, and the right side; the row edges are found the same way from the top and bottom borders and the height. Because the border is divided by the current width, it always covers the same number of pixels on screen. The texture coordinates of the cut lines depend only on the image: left border over image width, one minus right border over image width, and the same for top and bottom. Resizing the panel therefore recomputes positions but leaves texture coordinates alone.

With tiling switched on, Phaser works out how many whole copies of the original middle strip fit in the new middle (the new middle length divided by the original, rounded down, at least 1). It then emits that many middle quads per row, all sharing the same middle texture coordinates and splitting the middle span into equal widths, so each copy is stretched slightly to fill the space exactly with no partial tile. For rows it does the same with the vertical repeat count. A three-slice variant keeps only one row (left cap, middle, right cap) for bars and buttons that only grow sideways.

The documented minimum size is the left plus right border wide and the top plus bottom border tall; below that, the corners would overlap.

## Data contract

Input: source frame (texture, its pixel width and height), left, right, top and bottom border sizes in pixels, target width and height, tile flags for x and y. Output: (columns) x (rows) quads, where columns = 2 + horizontal repeats and rows = 2 + vertical repeats (one row for three-slice), each quad with four corner positions and texture coordinates; 9 quads (54 vertices as separate triangles) without tiling. Positions change on resize; texture coordinates change only when the frame or borders change.

## Implementation sequence

1. Keep the four border sizes with the image (atlas tools can export them).
2. Texture cut lines: u = left / image width and 1 - right / image width; v = top / image height and 1 - bottom / image height.
3. Position cut lines for the target size: x = 0, left, width - right, width; y = 0, top, height - bottom, height.
4. If tiling, repeats = max(1, floor((target middle) / (image middle))) per axis; split the middle span into that many equal parts.
5. For each row (top, each middle repeat, bottom) emit the left corner or edge quad, the middle quads and the right quad, pairing each with the matching texture rectangle.
6. Rebuild positions on resize; rebuild the quad count only when the repeat counts change.
7. Clamp the target to at least left + right by top + bottom, or switch to uniform scaling below that.

## Pitfalls and failure modes

Below the minimum size the middle cut lines cross: in a 24 by 24 panel cut from a 48 by 48 image with 16 pixel borders, the left middle edge sits at 16 and the right middle edge at 8, so the middle quads are drawn backwards over the corners. With texture filtering on, a stretched edge can pick up colour from the neighbouring atlas frame or from the corner; leave padding around atlas frames and avoid mipmaps on UI atlases. Borders measured in image pixels look tiny on a high-density screen unless the whole panel is scaled for the display. Tiled middles stretch each copy a little, so a pattern with fine detail can shimmer while the panel animates its size. Phaser's version does not support trimmed atlas frames, because the trimming moves the cut lines.

## Performance notes

Nine quads (or a few more when tiling) per panel, all from one texture, so many panels can be batched into a single draw with other sprites; the Phaser documentation compares a nine-slice to nine sprites in a row and says its vertices batch with other sprites. Resizing is a handful of divides and vertex writes. No measured numbers.

## Test vectors

Worked from Phaser's formulas on 15 Dec 2026, for a 48 by 48 image with 16 pixel borders on all sides. Texture cut lines: 0, 0.3333, 0.6667, 1 on both axes. Stretched to 200 by 100: column edges at 0, 16, 184 and 200 pixels, row edges at 0, 16, 84 and 100, 9 quads. With horizontal tiling at 200 wide: floor((200 - 32) / (48 - 32)) = floor(10.5) = 10 middle copies, each 16.8 pixels wide, with edges at 16, 32.8, 49.6 and so on to 184, and 12 quads per row. At 40 by 40: edges at 0, 16, 24, 40, so the middle is 8 pixels. At 24 by 24 (below the 32 pixel minimum): edges at 0, 16, 8, 24, with the middle reversed.

## Alternatives

Plain scaling: fine for images with no border detail. Signed distance field or vector shapes drawn in a shader (rounded rectangles with a border width): any size and resolution from no texture at all, but harder for hand-painted art. Building panels from separate corner, edge and centre sprites: the same result with more objects and draw calls. Engines ship this built in: Godot's NinePatchRect, Unity's sliced sprites and Android's nine-patch images, which mark the stretch regions with pixels on a 1-pixel border of the image itself.

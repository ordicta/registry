---
id: tooling.pixel-perfect-strokes
title: "Pixel-perfect pencil strokes: gap filling, elbow removal and one undo per stroke"
summary: "Turn sparse mouse samples into a one-pixel-wide stroke: join samples with lines, then drop the middle pixel of every L-shaped bend using a three-pixel window, and commit the whole stroke as one undo step."
domain: tooling
tags:
  - pixel-art
  - editor
  - brush
  - undo
  - blending
  - tools
  - discovered-via-blueprintbin
status: draft
diagram:
  file: pixel-perfect-strokes.svg
  alt: 'Outline of Pixel-perfect pencil strokes: gap filling, elbow removal and one undo per stroke. Left: the 6 steps of the implementation sequence in order, from "At stroke start, snap the pointer, take an undo snapshot and reset every drawer window" to "On release, commit one undo step for the stroke and reset temporary state". Right: the implementation it describes: Pixel-perfect drawer with a pencil colour op (Orama-Interactive/Pixelorama). Bottom: the main cost note.'
references:
  - kind: code
    repo: Orama-Interactive/Pixelorama
    commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
    path: src/Classes/Drawers.gd
    lines:
      - 3
      - 34
    sha256: 3f74df4daf6bf5db70ba28503506cc21bdd9f13298866d23ae68c01b14381564
    licence: MIT
    note: ColorOp in Drawers.gd
  - kind: code
    repo: Orama-Interactive/Pixelorama
    commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
    path: src/Classes/Drawers.gd
    lines:
      - 37
      - 59
    sha256: 633fdfa3a70cd5c7e0ec285b0a06e4edeb072109d2dd6b4c2147cb6b0ab8a8ad
    licence: MIT
    note: last_pixels in Drawers.gd
  - kind: code
    repo: Orama-Interactive/Pixelorama
    commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
    path: src/Classes/Drawers.gd
    lines:
      - 62
      - 84
    sha256: 41652a6b67fca327d232be9f970cc3f42e568ca41eb6e23633258275ef9838d7
    licence: MIT
    note: pixel_perfect_drawers in Drawers.gd
  - kind: code
    repo: Orama-Interactive/Pixelorama
    commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
    path: src/Tools/DesignTools/Pencil.gd
    lines:
      - 3
      - 27
    sha256: f90f96df8d03da475d862b70e2c51f526e97500a24ed64887542f31c7f148c9f
    licence: MIT
    note: PencilOp in Pencil.gd
  - kind: code
    repo: Orama-Interactive/Pixelorama
    commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
    path: src/Tools/DesignTools/Pencil.gd
    lines:
      - 96
      - 136
    sha256: e4fab5bd3d0a70f503224809f28eed0b32e2d6c69fddde632a3a959c07b28f82
    licence: MIT
    note: draw_start in Pencil.gd
  - kind: code
    repo: Orama-Interactive/Pixelorama
    commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
    path: src/Tools/DesignTools/Pencil.gd
    lines:
      - 140
      - 163
    sha256: ec2f53d51bf3631394cacb7cd80fff396a3eb8b83d95c2a59bcbca290135281a
    licence: MIT
    note: draw_fill_gap in Pencil.gd
  - kind: code
    repo: Orama-Interactive/Pixelorama
    commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
    path: src/Tools/DesignTools/Pencil.gd
    lines:
      - 194
      - 199
    sha256: 1850ea0214c51dddcd30390ac553e2e922f562621b9db77e97a0549d5b9910b7
    licence: MIT
    note: commit_undo in Pencil.gd
implementations:
  - id: orama-interactive-pixelorama
    variant: Pixel-perfect drawer with a pencil colour op
    repo: Orama-Interactive/Pixelorama
    commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
    tech: GDScript
    licence: MIT
    summary: The pencil routes every pixel through a drawer. A plain drawer writes it; the pixel-perfect drawer keeps the last two writes and, when the newest is diagonal to the one before and straight from the previous, puts the previous pixel back to its old colour. A colour op blends or overwrites.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Orama-Interactive/Pixelorama
        commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
        path: src/Classes/Drawers.gd
        lines:
          - 3
          - 34
        sha256: 3f74df4daf6bf5db70ba28503506cc21bdd9f13298866d23ae68c01b14381564
        licence: MIT
        note: ColorOp in Drawers.gd
      - kind: code
        repo: Orama-Interactive/Pixelorama
        commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
        path: src/Classes/Drawers.gd
        lines:
          - 37
          - 59
        sha256: 633fdfa3a70cd5c7e0ec285b0a06e4edeb072109d2dd6b4c2147cb6b0ab8a8ad
        licence: MIT
        note: last_pixels in Drawers.gd
      - kind: code
        repo: Orama-Interactive/Pixelorama
        commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
        path: src/Classes/Drawers.gd
        lines:
          - 62
          - 84
        sha256: 41652a6b67fca327d232be9f970cc3f42e568ca41eb6e23633258275ef9838d7
        licence: MIT
        note: pixel_perfect_drawers in Drawers.gd
      - kind: code
        repo: Orama-Interactive/Pixelorama
        commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
        path: src/Tools/DesignTools/Pencil.gd
        lines:
          - 3
          - 27
        sha256: f90f96df8d03da475d862b70e2c51f526e97500a24ed64887542f31c7f148c9f
        licence: MIT
        note: PencilOp in Pencil.gd
      - kind: code
        repo: Orama-Interactive/Pixelorama
        commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
        path: src/Tools/DesignTools/Pencil.gd
        lines:
          - 96
          - 136
        sha256: e4fab5bd3d0a70f503224809f28eed0b32e2d6c69fddde632a3a959c07b28f82
        licence: MIT
        note: draw_start in Pencil.gd
      - kind: code
        repo: Orama-Interactive/Pixelorama
        commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
        path: src/Tools/DesignTools/Pencil.gd
        lines:
          - 140
          - 163
        sha256: ec2f53d51bf3631394cacb7cd80fff396a3eb8b83d95c2a59bcbca290135281a
        licence: MIT
        note: draw_fill_gap in Pencil.gd
      - kind: code
        repo: Orama-Interactive/Pixelorama
        commit: dd9699473c65f62cb40f0cc6594f97927cc862a6
        path: src/Tools/DesignTools/Pencil.gd
        lines:
          - 194
          - 199
        sha256: 1850ea0214c51dddcd30390ac553e2e922f562621b9db77e97a0549d5b9910b7
        licence: MIT
        note: commit_undo in Pencil.gd
related:
  - gameplay.single-step-undo
  - rendering.perceptual-downscaling
  - tooling.transform-gizmo
  - ui.immediate-mode-ui
  - geometry.irregular-quad-grid
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The image outside the current stroke. Only pixels the stroke touched can be restored."
  - "Undo history for whole strokes, which stays a separate step."
---

## Inputs and assumptions

A pixel image with a way to read and write single pixels, the stream of pointer positions already converted to integer pixel coordinates, the ink colour with its opacity, and a few switches: pixel-perfect on or off, overwrite or blend, line mode, snapping and position smoothing. Mouse events arrive much more sparsely than pixels, so consecutive positions can be several pixels apart.

## Reference mechanism

Drawing is split into three small pieces. A colour operation decides what a written pixel becomes: the pencil's operation multiplies the ink's alpha by a strength, then either returns the ink as is (overwrite) or blends it over what was there. It also records that something changed, so an empty stroke can be thrown away. A drawer decides how a pixel is written. The simple drawer reads the old colour, asks the operation for the new one, and writes it only if it differs. The pixel-perfect drawer does the same write but also remembers the last two pixels it wrote, each with the colour that was there before. After writing the newest pixel it looks at the one two steps back and the one just before. If the newest pixel is diagonal to the older one and directly next to the previous one, the previous pixel is the corner of an L and is redundant, because the diagonal neighbours already connect. The drawer restores that pixel's saved colour and treats the older pixel as the new previous one. A thick line of pixels with 8-connectivity is left with no pixel that has more than two neighbours along the stroke. A small fixed set of eight drawers is created up front, each with its own window, and every one is reset at the start of a stroke so state never leaks from one stroke to the next. Starting a stroke snaps the position, notifies listeners that the content is final, prepares the undo record, refreshes the mask that protects pixels from being overwritten, clears the change flag and resets the drawers. For moving, the tool does not trust the sample to be adjacent: it draws a line from the last position to the new one, so a fast flick leaves no gaps, and each of those pixels flows through the drawer in order, so the elbow rule sees them as one continuous path. Line mode holds the start and draws a preview line that can be constrained to fixed angles, drawing it only on release. Ending the stroke records the undo step once, for the entire stroke, and clears temporary text and state.

## Data contract

Window = [prev2, prev1], each (position, colourBefore). On write(p): save old = image[p]; image[p] = op(ink, old); push (p, old); corner = pop oldest; neighbour = remaining oldest. If both exist and p - corner is one of the four diagonals and p - neighbour is one of the four straight steps, then image[neighbour.pos] = neighbour.old and the window's oldest entry becomes corner. op(ink, old) = overwrite ? ink with alpha*strength : blend(old, ink with alpha*strength).

## Implementation sequence

1. At stroke start, snap the pointer, take an undo snapshot and reset every drawer window.
2. Convert each pointer position to an integer pixel and, from the second sample on, rasterise a line from the last pixel to this one, taking care not to write the start pixel twice.
3. Send every line pixel through the drawer in order.
4. In the pixel-perfect drawer, write the pixel, then test the three-pixel window and undo the middle pixel when it is an L.
5. In line mode, hold the start and show a preview line, with optional angle constraints.
6. On release, commit one undo step for the stroke and reset temporary state.

## Pitfalls and failure modes

Restoring a pixel to its previous colour is only correct if that pixel was not already drawn earlier in the same stroke; revisiting an old pixel with the window can erase ink the stroke had put there. Blending means a revisited pixel gets darker, so strokes that cross themselves look uneven unless an overwrite or a protection mask is used. Do not apply the rule across stroke boundaries: reset the window or the first pixel of a new stroke can delete the last pixel of the last one. Smoothing and snapping must happen before the drawer, or the window sees pre-snap positions. Undo must be one entry per stroke, not one per pixel or per mouse event, or one long stroke floods the history. Alpha-locked layers and selection masks need a check before every write, which is why the check sits in the drawer's entry point.

## Performance notes

Work is linear in pixels written: one read, one write and a constant-size window check per pixel. The line fill keeps the pixel count close to the stroke length. Cost is invisible next to redrawing the canvas, so the only thing worth optimising is marking the changed region for redraw instead of the whole image.

## Test vectors

Writing (0,0), (1,0), (1,1) in order: at the third write the corner two back is (0,0) and the new pixel (1,1) is diagonal to it, while (1,0) is straight from (1,1), so (1,0) is restored to its old colour and the stroke becomes (0,0), (1,1). Writing (0,0), (1,0), (2,0) removes nothing, because (2,0) is not diagonal to (0,0). Writing (0,0), (1,1), (2,2) removes nothing, because (2,2) is not next to (1,1) in a straight line. An empty stroke that never changes a pixel is not worth an undo step.

## Alternatives

A stroke can be post-processed after release, which is simpler and can look at both neighbours, but the user sees the elbows while drawing. Vector strokes rasterised at the end avoid the issue but are not pixel art. Fitting a spline and snapping it gives smoother results at the cost of surprising pixel placement. Stabilising the pointer with a lag reduces wobble before it ever reaches the drawer and combines well with the elbow rule.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Orama-Interactive/Pixelorama (MIT), read at the pinned commits above. This card is the registry's own description of that code.

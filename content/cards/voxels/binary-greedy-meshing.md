---
id: voxels.binary-greedy-meshing
title: Binary greedy meshing
summary: Build block meshes using bit operations on 64-bit columns to find visible faces and merge them into large quads.
domain: voxels
tags:
  - meshing
  - bitwise
  - chunks
status: draft
diagram:
  file: binary-greedy-meshing.svg
  alt: A 64-bit occupancy column 0110 shifted by one bit shows visible faces as col AND NOT shifted col. Then a slice of face bits is merged greedily into large rectangles, extending each run row by row while the next row has the same bits.
demo:
  id: greedy
  animated: true
references:
  - kind: code
    repo: cgerikj/binary-greedy-meshing
    commit: af8c688ed3af63e98f9631c05774f30e1350a021
    path: src/mesher.h
    lines:
      - 107
      - 167
    sha256: 71b87d81531cdfd9ab6b317ce94ede618df81025a80db58b6c89a56f4ce7b5b5
    licence: MIT
    note: Face culling with shifted bit columns, then greedy merge per slice.
  - kind: doc
    title: Meshing in a Minecraft Game (Mikola Lysenko, 0fps, 2012)
    url: https://0fps.net/2012/06/30/meshing-in-a-minecraft-game/
related:
  - voxels.voxel-ambient-occlusion
  - procedural.transvoxel
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

A chunk of 62^3 voxels padded to 64^3 so each row fits one 64-bit word.

## Reference mechanism

Pack occupancy into 64-bit columns per axis. A face is visible where a voxel is solid and its neighbour is empty, which is col & ~(col >> 1) for one direction. Collect face bits per slice and material, then greedily extend each run along rows while the next row has the same bits, producing big quads.

## Data contract

In: uint8 voxel types with 1-voxel padding. Out: packed quads (x, y, z, width, height, type) per face direction.

## Implementation sequence

1. Build axis column masks.
2. Compute face masks per direction with shifts.
3. For each slice, run greedy merge with count-trailing-zeros.
4. Emit quads into per-direction buffers.

## Pitfalls and failure modes

Merging ignores AO and lighting unless they are part of the key. Padding must hold neighbour chunk data or seams appear.

## Performance notes

The README reports per-chunk timings on the author's machine.

## Test vectors

Column 0b0110: faces toward -x at bit 1, toward +x at bit 2.

## Alternatives

Naive culled meshing is simpler; ray casting avoids meshes altogether.

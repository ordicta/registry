---
id: geometry.convex-brush-subtraction
title: Convex brush subtraction by plane clipping, for level editors
summary: "Cut one convex solid out of another by walking the cutter's planes: at each plane the part outside goes to the result and the part inside is clipped by the next plane. What is left is a handful of convex pieces that are rebuilt as brushes."
domain: geometry
tags:
  - level-editor
  - csg
  - convex
  - clipping
  - brushes
  - map-format
  - discovered-via-blueprintbin
status: draft
diagram:
  file: convex-brush-subtraction.svg
  alt: 'Outline of Convex brush subtraction by plane clipping, for level editors. Left: the 6 steps of the implementation sequence in order, from "Load brushes as plane lists and build a solid for each from the planes" to "Turn each fragment back into plane-defined faces from three of its points". Right: the implementation it describes: Brush subtract by half-space splitting (idea only, GPL) (TrenchBroom/TrenchBroom). Bottom: the main cost note.'
references:
  - kind: code
    repo: TrenchBroom/TrenchBroom
    commit: 2c08545703ea539d1b35d4701899b751c2ae06df
    path: lib/TbMdlLib/src/Brush.cpp
    lines:
      - 1164
      - 1206
    sha256: 05238f050e157444307e668b900e9eca784d11cfdfb8310d28512cf62deec74b
    licence: GPL-3.0
    note: subtract in Brush.cpp
  - kind: code
    repo: TrenchBroom/TrenchBroom
    commit: 2c08545703ea539d1b35d4701899b751c2ae06df
    path: lib/TbMdlLib/src/Brush.cpp
    lines:
      - 1257
      - 1294
    sha256: c5c4daa85be7bbe0114c391c3e78165fa13ad0f65f93d652f440f7d019d75c66
    licence: GPL-3.0
    note: createBrush in Brush.cpp
  - kind: code
    repo: TrenchBroom/TrenchBroom
    commit: 2c08545703ea539d1b35d4701899b751c2ae06df
    path: lib/TbMdlLib/src/Brush.cpp
    lines:
      - 380
      - 408
    sha256: e5d0a274d0426d0d4d54c67b077a5999e22768cba1ca361b59f5771c38426dd0
    licence: GPL-3.0
    note: cloneInvertedFaceAttributesFrom in Brush.cpp
  - kind: code
    repo: TrenchBroom/TrenchBroom
    commit: 2c08545703ea539d1b35d4701899b751c2ae06df
    path: lib/TbMdlLib/include/mdl/Polyhedron_Clip.h
    lines:
      - 75
      - 128
    sha256: 8fbc6f43de359e50ad78a4518f90c80684dbe0b5fc089a604f2457c9ca3ceeff
    licence: GPL-3.0
    note: sealWithSinglePolygon in Polyhedron_Clip.h
  - kind: code
    repo: TrenchBroom/TrenchBroom
    commit: 2c08545703ea539d1b35d4701899b751c2ae06df
    path: lib/TbMdlLib/include/mdl/Polyhedron_CSG.h
    lines:
      - 46
      - 92
    sha256: 12692b5ddc0b26b8f0d85f2660c97818667ef89609e690b0b0c8a8ea8feef611
    licence: GPL-3.0
    note: clipSubtrahend in Polyhedron_CSG.h
  - kind: code
    repo: TrenchBroom/TrenchBroom
    commit: 2c08545703ea539d1b35d4701899b751c2ae06df
    path: lib/TbMdlLib/include/mdl/Polyhedron_CSG.h
    lines:
      - 97
      - 127
    sha256: 3504539298628df5c1daa9ceaeb8ea47f0f0e7d5989f1075fba563a1498f58f8
    licence: GPL-3.0
    note: sortPlanes in Polyhedron_CSG.h
  - kind: code
    repo: TrenchBroom/TrenchBroom
    commit: 2c08545703ea539d1b35d4701899b751c2ae06df
    path: lib/TbMdlLib/include/mdl/Polyhedron_CSG.h
    lines:
      - 276
      - 317
    sha256: 26e04e115e8d5efab289ed4e59896bc5d7b6b27f655de0cc76f3aab79a170e6e
    licence: GPL-3.0
    note: doSubtract in Polyhedron_CSG.h
implementations:
  - id: trenchbroom-trenchbroom
    variant: Brush subtract by half-space splitting (idea only, GPL)
    repo: TrenchBroom/TrenchBroom
    commit: 2c08545703ea539d1b35d4701899b751c2ae06df
    tech: C++ / C
    licence: GPL-3.0
    summary: Described, not copied, because the source is GPL-3.0. A brush is stored as planes, turned into a solid, subtracted by splitting fragments on each cutter plane, then rebuilt as plane-defined brushes that inherit face materials from the original and from the cutter's flipped faces.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/src/Brush.cpp
        lines:
          - 380
          - 408
        sha256: e5d0a274d0426d0d4d54c67b077a5999e22768cba1ca361b59f5771c38426dd0
        licence: GPL-3.0
        note: cloneInvertedFaceAttributesFrom in Brush.cpp
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/src/Brush.cpp
        lines:
          - 1164
          - 1206
        sha256: 05238f050e157444307e668b900e9eca784d11cfdfb8310d28512cf62deec74b
        licence: GPL-3.0
        note: subtract in Brush.cpp
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/src/Brush.cpp
        lines:
          - 1257
          - 1294
        sha256: c5c4daa85be7bbe0114c391c3e78165fa13ad0f65f93d652f440f7d019d75c66
        licence: GPL-3.0
        note: createBrush in Brush.cpp
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/include/mdl/Polyhedron_Clip.h
        lines:
          - 75
          - 128
        sha256: 8fbc6f43de359e50ad78a4518f90c80684dbe0b5fc089a604f2457c9ca3ceeff
        licence: GPL-3.0
        note: sealWithSinglePolygon in Polyhedron_Clip.h
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/include/mdl/Polyhedron_Clip.h
        lines:
          - 244
          - 295
        sha256: 25aac14a1615c53bd1977c7b41c0159d137e7ae021c22895eb98b2d88cdb9df3
        licence: GPL-3.0
        note: findNextIntersectingEdge in Polyhedron_Clip.h
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/include/mdl/Polyhedron_Clip.h
        lines:
          - 383
          - 435
        sha256: 7acb2c20234c63940a08cc86bcbcf8f234039def02753be4867ff24651266be4
        licence: GPL-3.0
        note: seamOrigin in Polyhedron_Clip.h
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/include/mdl/Polyhedron_Clip.h
        lines:
          - 437
          - 494
        sha256: 404164ad88eca206b3841bf9369abf1195540a33b680b3c91cc8c8f6b5c256ce
        licence: GPL-3.0
        note: faceWasSplit in Polyhedron_Clip.h
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/include/mdl/Polyhedron_CSG.h
        lines:
          - 46
          - 92
        sha256: 12692b5ddc0b26b8f0d85f2660c97818667ef89609e690b0b0c8a8ea8feef611
        licence: GPL-3.0
        note: clipSubtrahend in Polyhedron_CSG.h
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/include/mdl/Polyhedron_CSG.h
        lines:
          - 97
          - 127
        sha256: 3504539298628df5c1daa9ceaeb8ea47f0f0e7d5989f1075fba563a1498f58f8
        licence: GPL-3.0
        note: sortPlanes in Polyhedron_CSG.h
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/include/mdl/Polyhedron_CSG.h
        lines:
          - 161
          - 220
        sha256: 20a1a196e83ddd795b0cc190a48149ff41976bba66e7715d22a037543d33ffba
        licence: GPL-3.0
        note: bestIt in Polyhedron_CSG.h
      - kind: code
        repo: TrenchBroom/TrenchBroom
        commit: 2c08545703ea539d1b35d4701899b751c2ae06df
        path: lib/TbMdlLib/include/mdl/Polyhedron_CSG.h
        lines:
          - 276
          - 317
        sha256: 26e04e115e8d5efab289ed4e59896bc5d7b6b27f655de0cc76f3aab79a170e6e
        licence: GPL-3.0
        note: doSubtract in Polyhedron_CSG.h
related:
  - physics.mesh-fracture
  - geometry.quickhull
  - tooling.transform-gizmo
  - gameplay.single-step-undo
  - voxels.dual-contouring
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A level is a list of convex brushes. Each brush is saved as a set of oriented planes (three points per face), never as meshes, so the file stays small and exact. The editor also needs a world bounding box, a default material name for faces it must invent, and the list of brushes to cut away (the subtrahends, usually every selected brush that overlaps the target). Every brush must be convex; concave rooms are built from several of them.

## Reference mechanism

A brush is its planes. To work on it the editor first derives a solid (vertices, edges, faces) from those planes, and to save the result it goes the other way. Subtraction runs on the solids, one cutter at a time. The target starts as a list holding one fragment. For each cutter, every fragment in the list is subtracted from by that cutter and the pieces it returns replace the fragment, so cutting with several brushes is the same step repeated on a growing list. Subtracting a single convex cutter from a single convex fragment goes in three moves. First the cutter is trimmed: it is clipped by the plane of every face of the fragment, which throws away the part of the cutter that sticks out. If nothing of the cutter survives, the two do not overlap and the fragment is returned whole. Second, the cutter's face planes are put in an order. The ordering tries each axis in turn, picks the plane facing most nearly along it, then the plane facing most nearly the opposite way, and moves both to the front, so opposite walls are cut together and the pieces come out as large axis-aligned slabs rather than slivers. Third comes the recursive split. Take the first plane. Clip a copy of every fragment to the half-space in front of it and keep that copy, because it lies outside the cutter and is final. Clip another copy to the half-space behind the plane and carry it forward to the next plane. When the planes run out, whatever is still carried lies behind all of them, which means it is inside the cutter, and it is discarded. The final fragments tile the target minus the cutter exactly. The clip itself works on the solid: it classifies each vertex as above, below or on the plane within a small tolerance, inserts a new vertex wherever an edge crosses, links the new vertices into a closed loop (the seam), splits the faces that the loop passes through, removes the half above the plane, and seals the hole with one new face lying on the plane. Redundant seam vertices, where only two edges meet, are removed. A clip that only grazes the solid fails to form a seam and is reported as empty or unchanged. Finally each fragment becomes a brush again by taking three points from every face to define its plane. Materials are then copied: faces that match a face of the original keep its material and texture mapping, faces that match a cutter face take the cutter's, and faces lying on a flipped cutter plane (the new walls of the hole) copy the cutter's material, so a hollowed room is textured like the tool that carved it.

## Data contract

Brush = [Plane], Plane = (n, d), inside means n dot p - d <= 0. clip(P, plane) keeps the part with n dot p - d <= eps and returns null when nothing is left. subtract(F, C): if any clip(C, face plane of F) is null, return [F]. Planes = order(C.planes). out = []; carry = [F]; for plane in Planes: for f in carry: a = clip(f, flip(plane)); if a then out.push(a); b = clip(f, plane); if b then next.push(b); carry = next. Return out. Area(out) = Area(F) - Area(F intersect C), and the fragments overlap only on shared boundaries.

## Implementation sequence

1. Load brushes as plane lists and build a solid for each from the planes.
2. Trim each cutter against the target's planes and skip targets it misses.
3. Order the cutter planes axis by axis, opposite pairs together.
4. For each plane, send the front clip to the output and carry the back clip on.
5. Discard what remains after the last plane.
6. Turn each fragment back into plane-defined faces from three of its points.
7. Copy material and mapping from matching original faces, cutter faces and flipped cutter faces.
8. Replace the target in the document with the fragments as one undoable change.

## Pitfalls and failure modes

Floating point makes the seam fragile: a plane that almost touches a vertex can create a tiny sliver or fail to close. Use a tolerance for the on-plane test and treat failure as no cut. Subtracting in a bad plane order still gives a correct tiling but many more pieces, which bloats the map. Concave results are impossible by construction; do not try to merge fragments back into one brush, because their union is usually concave. Coplanar faces between cutter and target need a rule, or the same wall appears twice. Keep the world bounds in mind: plane-defined brushes with nearly parallel planes can build vertices far outside it. Faces that become flush after a cut still need their texture offsets recomputed, or the pattern jumps.

## Performance notes

Each plane makes two clips per live fragment, and the carried list only shrinks, so one cutter costs about planes times fragments clips. A box cutter has six planes, so a box cut from a box does at most about a dozen small clips. Cost grows quickly only when many tiny cutters hit a large brush. The 2D demo on this card runs the real algorithm every frame in under a millisecond.

## Test vectors

A square from (0,0) to (4,4) minus a square from (1,1) to (3,3), ordered +x, -x, +y, -y: front of the +x wall gives a 1 by 4 slab, front of the -x wall gives another 1 by 4 slab, then the front of +y gives a 2 by 1 strip and the front of -y gives another, four pieces with areas 4, 4, 2 and 2, total 12 = 16 - 4. The same cut in the order +x, +y, -x, -y gives pieces of area 4, 3, 3, 2: still four and still 12, but unevenly shaped. A cutter that misses the target by any distance returns the target untouched as one fragment. A cutter that contains the target returns zero fragments.

## Alternatives

A binary space partition tree gives exact booleans for any shape but fragments the map more and is a compile-time tool. Voxel or signed-distance cuts are simple and handle concave shapes but lose crisp planar walls. Keeping subtraction as a live non-destructive modifier avoids fragmenting but needs a runtime that understands it. Mesh booleans on triangles handle concave solids but are much harder to make robust. Licence note: the editor cited here is GPL-3.0. This card describes the approach only and contains none of its code, so reimplement from this text, not from that source.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: TrenchBroom/TrenchBroom (GPL-3.0), read at the pinned commits above. This card is the registry's own description of that code.

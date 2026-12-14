---
id: geometry.bvh-accelerated-csg
title: "Mesh booleans with BVHs: split intersections and classify pieces"
summary: "Union, subtract or intersect two closed meshes: find touching triangle pairs with two BVHs, split those triangles along the contacts, then keep, drop or flip each piece by testing whether it lies inside the other mesh."
domain: geometry
tags:
  - csg
  - boolean
  - bvh
  - mesh-cutting
  - triangle-splitting
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: bvh-accelerated-csg.svg
  alt: "Outline of Mesh booleans with BVHs: split intersections and classify pieces. Left: the 6 steps of the implementation sequence in order, from \"Build or reuse a BVH for each input mesh\" to \"Assemble the result, transform it into the first mesh's frame and merge material groups\". Right: the implementation it describes: three-bvh-csg triangle splitting (gkjohnson/three-bvh-csg). Bottom: the main cost note."
references:
  - kind: code
    repo: gkjohnson/three-bvh-csg
    commit: 7d33b1885fce105694196af65ed9e9ba814b882a
    path: src/core/operations/operations.js
    lines:
      - 34
      - 79
    sha256: 56414d0a1ccbe8b834c5082f68d08c381767e77de98ce3d0ad2767a05fdcf141
    licence: MIT
    note: performOperation in operations.js
  - kind: code
    repo: gkjohnson/three-bvh-csg
    commit: 7d33b1885fce105694196af65ed9e9ba814b882a
    path: src/core/operations/operationsUtils.js
    lines:
      - 43
      - 59
    sha256: acba2a30bb63d091838e9d88555a5a7db1673a74d0b8a54fd5d7acae82d97da8
    licence: MIT
    note: getHitSide in operationsUtils.js
  - kind: code
    repo: gkjohnson/three-bvh-csg
    commit: 7d33b1885fce105694196af65ed9e9ba814b882a
    path: src/core/operations/operationsUtils.js
    lines:
      - 139
      - 179
    sha256: e482cb279b420b18981190bf8c3e9e77837644865521a7e23395e6284994be87
    licence: MIT
    note: getOperationAction in operationsUtils.js
implementations:
  - id: gkjohnson-three-bvh-csg
    variant: three-bvh-csg triangle splitting
    repo: gkjohnson/three-bvh-csg
    commit: 7d33b1885fce105694196af65ed9e9ba814b882a
    tech: JavaScript, Three.js
    licence: MIT
    summary: three-bvh-csg builds a BVH for each input mesh, finds intersecting triangle pairs by traversing both trees together, splits those triangles into smaller triangles, classifies each piece as facing out of or into the other solid with a ray from its midpoint along its normal, and writes the kept pieces into the result with their materials.
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: gkjohnson/three-bvh-csg
        commit: 7d33b1885fce105694196af65ed9e9ba814b882a
        path: src/core/operations/operations.js
        lines:
          - 34
          - 79
        sha256: 56414d0a1ccbe8b834c5082f68d08c381767e77de98ce3d0ad2767a05fdcf141
        licence: MIT
        note: performOperation in operations.js
      - kind: code
        repo: gkjohnson/three-bvh-csg
        commit: 7d33b1885fce105694196af65ed9e9ba814b882a
        path: src/core/operations/operationsUtils.js
        lines:
          - 43
          - 59
        sha256: acba2a30bb63d091838e9d88555a5a7db1673a74d0b8a54fd5d7acae82d97da8
        licence: MIT
        note: getHitSide in operationsUtils.js
      - kind: code
        repo: gkjohnson/three-bvh-csg
        commit: 7d33b1885fce105694196af65ed9e9ba814b882a
        path: src/core/operations/operationsUtils.js
        lines:
          - 139
          - 179
        sha256: e482cb279b420b18981190bf8c3e9e77837644865521a7e23395e6284994be87
        licence: MIT
        note: getOperationAction in operationsUtils.js
related:
  - geometry.convex-brush-subtraction
  - geometry.bvh-build-traverse
  - geometry.mesh-simplification
  - physics.mesh-fracture
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: jgrebski-index-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

Two meshes, each with a world transform, that represent closed solids: every edge shared by exactly two faces and normals pointing outward. Each mesh needs a bounding volume hierarchy (BVH) over its triangles. An operation: union (addition), subtraction, reverse subtraction, intersection, and hollow versions that keep only surfaces. Materials and geometry groups may be carried through to the result. Inputs that are open, self-intersecting or have inconsistent normals can give wrong results.

## Reference mechanism

The first step finds which triangles of one mesh meet triangles of the other. Rather than testing every pair, the two BVHs are traversed together: pairs of boxes that do not overlap are skipped, and only leaf pairs have their triangles tested. The result is, for each triangle, the list of triangles from the other mesh that intersect it. Nearly coplanar overlapping triangles are treated as intersecting when they are very close, to avoid missing contacts because of rounding.

Triangles with no intersections are handled whole. Triangles that do intersect are cut by a splitter into smaller triangles whose edges follow the intersection lines, so that each piece lies entirely inside, entirely outside, or on the surface of the other solid.

Each piece is then classified. A ray starts at the piece's midpoint and goes along the piece's normal, transformed into the other mesh's space. The first hit against the other mesh's BVH tells the side: if the ray hits the back of a face, the midpoint is inside the other solid; otherwise it is outside. Coplanar pieces are marked as aligned or opposite depending on whether the two surfaces face the same way.

The operation decides what to do with each classified piece. For a union, pieces of each mesh that are outside the other are kept. For a subtraction, pieces of the first mesh outside the second are kept, and pieces of the second mesh inside the first are kept with their winding reversed, so the cut surface faces outward. Intersection keeps the inside pieces of both. Hollow variants skip adding the second mesh's pieces. The kept pieces are written into a result geometry in the first mesh's frame, with material groups merged where they point to the same material. Several operations can be evaluated together and share the splitting work.

## Data contract

Input: brush A, brush B (geometry with boundsTree, matrixWorld), operations[]. Intersection maps: triangle index to list of intersecting triangle indices in the other mesh. Classification: FRONT_SIDE (outside), BACK_SIDE (inside), COPLANAR_ALIGNED, COPLANAR_OPPOSITE. Action: add piece, add inverted piece, or skip. Output: result geometry with attributes and groups.

## Implementation sequence

1. Build or reuse a BVH for each input mesh.
2. Traverse both BVHs together to collect intersecting triangle pairs.
3. Copy non-intersecting triangles whole and split intersecting ones along contact lines.
4. Classify each piece by a ray from its midpoint along its normal against the other BVH.
5. Keep, drop or flip pieces according to the operation and which mesh they came from.
6. Assemble the result, transform it into the first mesh's frame and merge material groups.

## Pitfalls and failure modes

Open meshes or flipped normals break the inside test, because the ray side depends on face orientation. Coplanar faces are the hardest case; without a tolerance, tiny gaps make overlapping faces look separate. Splitting can create very thin slivers, which later operations amplify. Repeated booleans on the same result accumulate slivers and rounding error. Ray classification can be wrong if the midpoint lands exactly on an edge or vertex of the other mesh.

## Performance notes

Finding intersections with two BVHs costs far less than testing all triangle pairs when the meshes only overlap in part. Splitting and classification cost grows with the number of intersecting triangles and the pieces they produce. No timings were measured for this card.

## Test vectors

Two overlapping boxes: the union has the outer surfaces of both minus the parts inside each other; the subtraction removes the overlap from the first and adds the inverted inner surface of the second; the intersection keeps only the shared volume. A piece whose midpoint ray hits a back face of the other mesh is classified as inside.

## Alternatives

Exact arithmetic libraries such as Manifold guarantee watertight results and handle more degeneracies, at the cost of a WebAssembly dependency. Voxel or signed-distance booleans are robust but resample the surface and lose sharp detail. Convex brush subtraction works only for convex pieces, as in brush-based level editors.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: gkjohnson/three-bvh-csg (MIT), read at the pinned commit above. This card is the registry's own description of that code.

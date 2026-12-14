---
id: gameplay.plate-armour-penetration
title: Shell hits traced through layered armour plates
summary: Model armour as named plates in hull, turret and gun frames, trace each shot through them in local space, order hits from the outer layer in, and report the first main plate and its impact angle.
domain: gameplay
tags:
  - armour
  - ballistics
  - tanks
  - ray-casting
  - damage-model
  - discovered-via-blueprintbin
status: draft
diagram:
  file: plate-armour-penetration.svg
  alt: 'Outline of Shell hits traced through layered armour plates. Left: the 6 steps of the implementation sequence in order, from "Author plates as polygons in hull, turret or gun frames with thickness values and a layer kind" to "Walk the sorted hits to the first main plate and pass plate and angle to the damage model". Right: the implementation it describes: Claude of Tanks armour tracer (Kevin-Liu-01/Claude-of-Tanks). Bottom: the main cost note.'
references:
  - kind: code
    repo: Kevin-Liu-01/Claude-of-Tanks
    commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
    path: src/sim/armor.ts
    lines:
      - 73
      - 99
    sha256: 3ca2d1e491c0103f04ad850e4ef595acfc48fe15be63e87fdcc86a1eebb6ba6d
    licence: MIT
    note: ArmorPlate in armor.ts
  - kind: code
    repo: Kevin-Liu-01/Claude-of-Tanks
    commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
    path: src/sim/armor.ts
    lines:
      - 475
      - 529
    sha256: 6fc4514c2ce2a86bf361c6cb4a319a98499ca40fb59c6e4006b969a81aa1a58a
    licence: MIT
    note: breakCoplanarTies in armor.ts
  - kind: code
    repo: Kevin-Liu-01/Claude-of-Tanks
    commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
    path: src/sim/armor.ts
    lines:
      - 537
      - 572
    sha256: 6ca2452f759908055b5f745176ef08fbc31753e37572f891b6688486f3b2050b
    licence: MIT
    note: intersectConvexCell in armor.ts
  - kind: code
    repo: Kevin-Liu-01/Claude-of-Tanks
    commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
    path: src/sim/armor.ts
    lines:
      - 919
      - 939
    sha256: 41dee7c157b2e3a164bc714d4673748fc007aa289ea3407a8318840081228b54
    licence: MIT
    note: intersectAABB in armor.ts
  - kind: code
    repo: Kevin-Liu-01/Claude-of-Tanks
    commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
    path: src/sim/armor.ts
    lines:
      - 1492
      - 1534
    sha256: b08c59f0ec0ecf113248a4c63d82e14198692fa918491a46332cf7a835ca815d
    licence: MIT
    note: traceTank in armor.ts
  - kind: code
    repo: Kevin-Liu-01/Claude-of-Tanks
    commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
    path: src/sim/armor.ts
    lines:
      - 1552
      - 1578
    sha256: ee02d5f768db312ee885b4f43817e724b5f91064bcd742c7b43e5441b512e9f1
    licence: MIT
    note: queryAimArmor in armor.ts
implementations:
  - id: kevin-liu-01-claude-of-tanks
    variant: Claude of Tanks armour tracer
    repo: Kevin-Liu-01/Claude-of-Tanks
    commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
    tech: TypeScript
    licence: MIT
    summary: Claude of Tanks stores plates with physical, kinetic-equivalent and chemical-equivalent thickness and a kind (reactive, external, spaced or main), transforms the shot segment into hull, turret and gun frames, clips it against bounding boxes and convex cells with slab tests, breaks ties at shared points by layer, thickness and name, and stops the aim query at the first main plate.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 73
          - 99
        sha256: 3ca2d1e491c0103f04ad850e4ef595acfc48fe15be63e87fdcc86a1eebb6ba6d
        licence: MIT
        note: ArmorPlate in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 225
          - 248
        sha256: edc5e70cba86b9ec51d9cb24f5a37a3e951cb93d6b4c4053b7e734a8b0440e6b
        licence: MIT
        note: ArmorPlateIntersection in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 394
          - 448
        sha256: cb4e2b61f511b1d151fe3405a05e8130d973288d51e691c6a0314069b7823aba
        licence: MIT
        note: buildFrames in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 475
          - 529
        sha256: 6fc4514c2ce2a86bf361c6cb4a319a98499ca40fb59c6e4006b969a81aa1a58a
        licence: MIT
        note: breakCoplanarTies in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 537
          - 572
        sha256: 6ca2452f759908055b5f745176ef08fbc31753e37572f891b6688486f3b2050b
        licence: MIT
        note: intersectConvexCell in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 654
          - 713
        sha256: 89505412b78492747c109e115ae53da2d6c9e7d05765ca49e3902d448d867895
        licence: MIT
        note: traceCollisionShell in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 727
          - 751
        sha256: 40eb5c7a22e67e566df7fdeecdd6ae12670955fd5f589c35624364be572d6d09
        licence: MIT
        note: finishFrameHit in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 760
          - 795
        sha256: 2ce82ad876ecc7cc541e44fc57e53dff64755c8470bbe879a18cbc0075cfc3c4
        licence: MIT
        note: intersectQuad in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 798
          - 842
        sha256: 3c8a4d9fbc8fd4cc2fc0d8e8a25edd2bd36a3cd12dee05a2b032e4dcfeb66a08
        licence: MIT
        note: intersectConvexPlate in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 845
          - 897
        sha256: 58360a7fd8afbc7e4a9515f64e0846206de0e30058b121f33073e0d9b0ef9828
        licence: MIT
        note: intersectPlatePolygon in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 919
          - 939
        sha256: 41dee7c157b2e3a164bc714d4673748fc007aa289ea3407a8318840081228b54
        licence: MIT
        note: intersectAABB in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 1262
          - 1308
        sha256: 273950be0ee463393f4bbc556f271169e38d25323ba88d5e70c613fc3852a9f6
        licence: MIT
        note: tracePlates in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 1492
          - 1534
        sha256: b08c59f0ec0ecf113248a4c63d82e14198692fa918491a46332cf7a835ca815d
        licence: MIT
        note: traceTank in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/armor.ts
        lines:
          - 1552
          - 1578
        sha256: ee02d5f768db312ee885b4f43817e724b5f91064bcd742c7b43e5441b512e9f1
        licence: MIT
        note: queryAimArmor in armor.ts
      - kind: code
        repo: Kevin-Liu-01/Claude-of-Tanks
        commit: 87a56ad799107d7dfd6e1bd369638502dc5ff187
        path: src/sim/aimPenetration.ts
        lines:
          - 9
          - 39
        sha256: c04fae5e4fb0163c6428b25b9a1ddf0f68a6bd1221c41527a419f6b16206bac6
        licence: MIT
        note: aimPenRatio in aimPenetration.ts
related:
  - geometry.bvh-build-traverse
  - geometry.ray-triangle-intersection
  - physics.separating-axis-test
  - physics.mesh-fracture
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

An armour model with hull and turret plate lists (polygon vertices, thickness values, kind, optional link to an internal module), optional convex collision cells, the vehicle pose (position, yaw, pitch, roll, turret yaw, gun pitch), and a shot segment from muzzle to a maximum distance.

## Reference mechanism

Each plate is a flat polygon given in the frame it moves with: hull, turret or gun. It carries a physical thickness in millimetres and two effective thicknesses, one against kinetic rounds and one against shaped charges, plus a kind that says where it sits in the stack: explosive reactive tiles outermost, then external fittings, then spaced plates, then the main armour. Rather than transforming every plate into the world, the tracer builds the frame matrices for the current pose once and moves the shot segment into each frame. Bounding boxes are tested first with the slab method: for each axis the entry and exit parameters along the segment are computed and the overlap of the three intervals is kept. Plates are intersected as polygons (normal from the summed cross products of a fan, then a point-in-polygon test) and convex cells by clipping the segment against each face plane, keeping the latest entry and earliest exit. Each hit stores the segment parameter, the point, the normal, the frame and the impact angle between the shot and the normal. Reactive tiles already used up are skipped. When two plates meet the shot at the same point within a micrometre, the order is decided by layer first, then by thicker plate, then by name, so the result never depends on floating-point noise. For aiming, the hits are walked in order, every plate is collected as a layer, the first main or spaced plate becomes the reported plate, and the walk stops at the first main plate because what lies behind it is the inside of the vehicle. The game then compares the round's penetration with the plate's effective thickness at that angle to show a penetration chance on the reticle.

## Data contract

ArmorPlate: { name, verts, physicalMm, keMm, ceMm, kind, era?, moduleLink?, gunFollow? }. traceTank(from, to, pose, model, eraSpent) -> hits sorted by t, each { kind: plate, module or crew, t, point, normal, impactAngleDeg, impactFrame }. queryAimArmor(from, dir, maxDist, pose, model) -> { plate, impactAngleDeg, point, distM, layers } or null.

## Implementation sequence

1. Author plates as polygons in hull, turret or gun frames with thickness values and a layer kind.
2. For each pose build the frame matrices and their inverses once.
3. Move the shot segment into each frame and reject plates and cells by bounding box slabs.
4. Intersect the remaining plates and convex cells and record parameter, normal and impact angle.
5. Sort hits by parameter and break exact ties by layer, thickness and name.
6. Walk the sorted hits to the first main plate and pass plate and angle to the damage model.

## Pitfalls and failure modes

Transforming plates to world space every shot wastes time and accumulates error; transform the segment instead. Ties at shared edges decided by float order make the same shot hit different plates from frame to frame. Forgetting the gun frame makes a mantlet plate stay still while the barrel moves. Spent reactive tiles must be excluded or they absorb every later hit.

## Performance notes

A few matrix transforms per shot and a slab test per plate or cell before any polygon work; the cost scales with plate count, which is in the dozens. No numbers were measured for this card.

## Test vectors

A segment along +x from (-1, 0, 0) to (1, 0, 0) against a box from -0.5 to 0.5 enters at t = 0.25 and leaves at t = 0.75. A shot hitting a plate with its normal 60 degrees away has an impact angle of 60 degrees. Two plates hit at the same t, a spaced one and a main one, are ordered spaced first.

## Alternatives

Mesh-based armour with per-triangle thickness maps detail at the cost of authoring tools. Simple hit-zone boxes with fixed armour values are enough for arcade games. Full ballistic simulation of ricochet and normalisation adds realism on top of the same trace.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Kevin-Liu-01/Claude-of-Tanks (MIT), read at the pinned commits above. This card is the registry's own description of that code.

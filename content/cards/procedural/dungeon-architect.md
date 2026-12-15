---
id: procedural.dungeon-architect
title: Dungeon carving with reachability and loops
summary: Carve rooms, caves and passages into an unformed grid, fill the leftovers as rock only where that keeps every open tile reachable, then add short loops and find chokepoints for gated areas.
domain: procedural
tags:
  - dungeon
  - roguelike
  - level-generation
  - flood-fill
  - connectivity
  - discovered-via-blueprintbin
status: draft
diagram:
  file: dungeon-architect.svg
  alt: 'Outline of Dungeon carving with reachability and loops. Left: the 6 steps of the implementation sequence in order, from "Seed the generator and mark every tile unformed, placing water first if the level has it" to "On the finished map, mark loop cells by peeling, then chokepoints, then count the area behind each chokepoint". Right: the 2 implementations the card compares: Hauberk architects (munificent/hauberk), Brogue loop and chokepoint analysis (BrogueCE/BrogueCE). Bottom: the main cost note.'
references:
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/content/stage/architect.dart
    lines:
      - 101
      - 148
    sha256: 108759f7044e1c7b36229bb4f516f24aafffb6294677cdbe31acb0cb42fe25bb
    licence: NOASSERTION
    note: _carve in architect.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/content/stage/architect.dart
    lines:
      - 152
      - 209
    sha256: 5f7c54ff36ce854fc9ab0d9d41c73557886e1e42c57d33ab577d6c83fa48abde
    licence: NOASSERTION
    note: _fillPassages in architect.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/content/stage/architect.dart
    lines:
      - 215
      - 252
    sha256: ec3d95193d9097de8cb34b94c4a12f31197594b39c2e88b1871b5b8aec7ecbbe
    licence: NOASSERTION
    note: _addShortcuts in architect.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/content/stage/architect.dart
    lines:
      - 260
      - 312
    sha256: 56646011219b9fa89a411e46eef422e6eb321a188daf7316aa6581f348dbc856
    licence: NOASSERTION
    note: _tryShortcut in architect.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/content/stage/architect.dart
    lines:
      - 484
      - 508
    sha256: 06b7c35cb22b68e447d5c6dad2cab3f967bdbb79dacc26564ec77ee9d83207e3
    licence: NOASSERTION
    note: _LengthPathfinder in architect.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/content/stage/reachability.dart
    lines:
      - 13
      - 38
    sha256: 3de1e352b32050ccde5dd0c566a332c87821dc3cc5f875bbf41554c34b97fbe9
    licence: NOASSERTION
    note: Reachability in reachability.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/content/stage/reachability.dart
    lines:
      - 42
      - 94
    sha256: d87e0717b56891eef0aac483bc6720cdf88963849183d71b71a169a33c42c82d
    licence: NOASSERTION
    note: fill in reachability.dart
implementations:
  - id: munificent-hauberk
    variant: Hauberk architects
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    tech: DART
    licence: NOASSERTION
    summary: Hauberk lets several architectures (rooms, caverns, catacombs) claim and carve regions of an unformed stage, then decides each leftover tile with an undoable flood-fill reachability map and adds straight shortcut passages where the walking route is long.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/architect.dart
        lines:
          - 11
          - 27
        sha256: e286d596c87df9495a2a6ef2204c2a3c774c1f1286628bed9c6832857598a663
        licence: NOASSERTION
        note: Region in architect.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/architect.dart
        lines:
          - 101
          - 148
        sha256: 108759f7044e1c7b36229bb4f516f24aafffb6294677cdbe31acb0cb42fe25bb
        licence: NOASSERTION
        note: _carve in architect.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/architect.dart
        lines:
          - 152
          - 209
        sha256: 5f7c54ff36ce854fc9ab0d9d41c73557886e1e42c57d33ab577d6c83fa48abde
        licence: NOASSERTION
        note: _fillPassages in architect.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/architect.dart
        lines:
          - 215
          - 252
        sha256: ec3d95193d9097de8cb34b94c4a12f31197594b39c2e88b1871b5b8aec7ecbbe
        licence: NOASSERTION
        note: _addShortcuts in architect.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/architect.dart
        lines:
          - 260
          - 312
        sha256: 56646011219b9fa89a411e46eef422e6eb321a188daf7316aa6581f348dbc856
        licence: NOASSERTION
        note: _tryShortcut in architect.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/architect.dart
        lines:
          - 314
          - 366
        sha256: 89b82d30fc9b499c89e3a6a474140e6f6eb0a3b5e74a60638b8f4a2803389983
        licence: NOASSERTION
        note: _makePassage in architect.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/architect.dart
        lines:
          - 368
          - 389
        sha256: b236a82cd75a6ebc7bb3194e9aa661b7050805c9a2d5950167d0863cf9177826
        licence: NOASSERTION
        note: _claimNeighbors in architect.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/architect.dart
        lines:
          - 420
          - 433
        sha256: b68a72bee5d1f87a240cd8af4a6c2113e52314e460af049aca8186ec511ac091
        licence: NOASSERTION
        note: carvedDensity in architect.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/architect.dart
        lines:
          - 465
          - 476
        sha256: 7274e9910e6ca550cad265d36f75fb4715c1a679bf852abce7deda972bec0d70
        licence: NOASSERTION
        note: preventPassage in architect.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/architect.dart
        lines:
          - 484
          - 508
        sha256: 06b7c35cb22b68e447d5c6dad2cab3f967bdbb79dacc26564ec77ee9d83207e3
        licence: NOASSERTION
        note: _LengthPathfinder in architect.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/reachability.dart
        lines:
          - 13
          - 38
        sha256: 3de1e352b32050ccde5dd0c566a332c87821dc3cc5f875bbf41554c34b97fbe9
        licence: NOASSERTION
        note: Reachability in reachability.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/reachability.dart
        lines:
          - 42
          - 94
        sha256: d87e0717b56891eef0aac483bc6720cdf88963849183d71b71a169a33c42c82d
        licence: NOASSERTION
        note: fill in reachability.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/reachability.dart
        lines:
          - 96
          - 141
        sha256: b0268d57bbe09de078876b66f13d3cb48006de1bf3aaef39c43e7c02f73ae10f
        licence: NOASSERTION
        note: undoFill in reachability.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/reachability.dart
        lines:
          - 143
          - 183
        sha256: d33a6423dd8f15ba6151c416276e399442225daece09980b5a15a38e5dce4440
        licence: NOASSERTION
        note: _process in reachability.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/dungeon.dart
        lines:
          - 20
          - 79
        sha256: 24069764dbdde3552b3c97987fb23a28562288747c9d5d2fdd618d74819e4127
        licence: NOASSERTION
        note: Dungeon in dungeon.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/dungeon.dart
        lines:
          - 82
          - 97
        sha256: c61692a6941e994c4a124707e0b6e80c54668c90e5b3151ca2def7fea0827884
        licence: NOASSERTION
        note: _tryPlaceRoom in dungeon.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/cavern.dart
        lines:
          - 14
          - 53
        sha256: 01efc65610b38c88ea075e5bb373eb5478d84e798fa8bd9a51036d80ba2b0f3d
        licence: NOASSERTION
        note: build in cavern.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/cavern.dart
        lines:
          - 55
          - 88
        sha256: 58090ee0a51a114b54d1d168604d5be32ca74d2bd167e41463c898e5b03f53e6
        licence: NOASSERTION
        note: _density in cavern.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/catacomb.dart
        lines:
          - 19
          - 77
        sha256: 27b2f3e19bb1d0b4af03b863f54d56612a733d18b883bdc3f70e1ce39e21f0aa
        licence: NOASSERTION
        note: Catacomb in catacomb.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/content/stage/catacomb.dart
        lines:
          - 79
          - 107
        sha256: 84aec874dd2bf7a302f9ec803461645f72c6de27820a4be9610b1cae40e49b18
        licence: NOASSERTION
        note: _tryPlaceCave in catacomb.dart
  - id: broguece-broguece
    variant: Brogue loop and chokepoint analysis
    repo: BrogueCE/BrogueCE
    commit: 66231522a04d5fc71f91e338582e295b1c680ab7
    tech: C
    licence: AGPL-3.0
    summary: Brogue CE marks which passable cells sit on a loop by peeling away cells whose loopy neighbours form fewer than two separate runs, flags the remaining non-loop cells that split the map, and counts the area behind each chokepoint so vaults can be gated.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 57
          - 115
        sha256: 7a76a55e358a7cee2d2df98fd6fd8d9e438b8884df6fa03575a34c7832c8778d
        licence: AGPL-3.0
        note: checkLoopiness in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 121
          - 162
        sha256: e4b8eb768063bf544eeffb9f8674ea00a23fdbdfec0923cdd9c718246f673e5f
        licence: AGPL-3.0
        note: floodFillCount in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 192
          - 244
        sha256: b12197f8e3380dc60ef89b19ad470c20d0514194dbc2070e286b8649db701b07
        licence: AGPL-3.0
        note: analyzeMap in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 246
          - 290
        sha256: c8cb33ac062ba82925f7c77037a33e27f1accf3bb58da385a265a6fec3ca3389
        licence: AGPL-3.0
        note: IS_CHOKEPOINT in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 294
          - 335
        sha256: 9cc8a8fbd79ce831d6a46de5044dd10aba438d1b7dba369abc57e923fea1d35c
        licence: AGPL-3.0
        note: chokeMap in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 164
          - 189
        sha256: 9b43c525c44e45537b1e487cf744276660c77e9e097c0294a458cdcc0f44bcb7
        licence: AGPL-3.0
        note: passableArcCount in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 400
          - 429
        sha256: 45a43b23abc61ad717047faac623a31d14be028f060b6a40aaf6f283e1dc4bfd
        licence: AGPL-3.0
        note: addTileToMachineInteriorAndIterate in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 455
          - 489
        sha256: 1bcc2da87196fc91e8b49b48b72ff773a8a426bca9d8fb3e884b1662b14ab8ca
        licence: AGPL-3.0
        note: blueprintQualifies in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 492
          - 535
        sha256: fbe8fd796de16f64f658a89b662d0c78e03869c14a27893ec01723109bd07bda
        licence: AGPL-3.0
        note: cellIsFeatureCandidate in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 537
          - 588
        sha256: 2f695e4d6d5c30adaffcbaffa0c07e82a69eaec576f9fb47f526c81807536a5f
        licence: AGPL-3.0
        note: distanceBound in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 591
          - 646
        sha256: 8ddd373942f4561b394283a29a1d50e35080332852986ccf83f6e5b02a2d24f2
        licence: AGPL-3.0
        note: expandMachineInterior in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 856
          - 879
        sha256: 955653668dda088efd30fb3adf2ac3a9a84ab240cf9511fb76ed63f7e217e218
        licence: AGPL-3.0
        note: BP_OPEN_INTERIOR in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 1097
          - 1120
        sha256: 111712c6ee0cc11891284e97ed6f9bcbdcf645a3eddb84f35caf798dd79fb57f
        licence: AGPL-3.0
        note: gateCandidates in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 1586
          - 1596
        sha256: 81650e68bed066bf2dddb883c5405ec8bbe39ad117352da9ec9711abed8ef23d
        licence: AGPL-3.0
        note: machineNumberBeforeReserving in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 1744
          - 1750
        sha256: b7ace49e2d6ba67ce6dac4ddca15ffeb2b2b241f792cf825d1d9c08f27a34bbd
        licence: AGPL-3.0
        note: addMachines in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 1769
          - 1788
        sha256: 584f4e6c07a17c4c78653dce9e3025374e6f2c4d758c5dcfe652d5e8117aa109
        licence: AGPL-3.0
        note: failsafe in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Architect.c
        lines:
          - 2905
          - 2957
        sha256: 014bbdf3626f26e7802087772ba8158f9b49a4ae8bdfd97280ac01dd0bcc32a8
        licence: AGPL-3.0
        note: level in Architect.c
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Rogue.h
        lines:
          - 1304
          - 1329
        sha256: 0b3b634622fcf47885f2116d2c0ffd9259c2501eeaeb217636d9b4721e06bd9f
        licence: AGPL-3.0
        note: pcell in Rogue.h
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Rogue.h
        lines:
          - 2608
          - 2631
        sha256: 5ca8a97e3ad73a386623228c5a719f67f0451010d259e090a5bc5cce9e507343
        licence: AGPL-3.0
        note: minimumInstanceCount in Rogue.h
      - kind: code
        repo: BrogueCE/BrogueCE
        commit: 66231522a04d5fc71f91e338582e295b1c680ab7
        path: src/brogue/Rogue.h
        lines:
          - 2641
          - 2668
        sha256: 14c213d7f2b465855527936c44d3ac468efbf638d4f04e3526091b0a01857025
        licence: AGPL-3.0
        note: blueprint in Rogue.h
related:
  - procedural.cellular-automata-caves
  - ai.jump-point-search
  - procedural.wave-function-collapse
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Hand-authored vaults and special rooms, placed before carving and protected from it."
  - "Gameplay systems that read the map, such as spawning and lighting, which keep reading tile types."
---

## Inputs and assumptions

A grid of tiles that starts unformed (neither floor nor wall yet), optionally with water already placed. A set of carving strategies, each able to claim a region and turn tiles into floor. A random generator with a seed so a level can be rebuilt.

## Reference mechanism

Hauberk's Architect hands regions of the stage to architectures in turn. Carving a tile marks it open and records the architecture as its owner, and the owner also claims the eight neighbours so it can later paint its own walls. A tile can only be carved if it is inside the stage, unowned and not water. Once carving stops, every remaining unformed tile is visited in shuffled order and turned into solid rock, unless doing so would cut some open tiles off from the rest; a Reachability object keeps a flood-fill distance map from a start tile near the centre and can undo a fill, so the test is cheap. Tiles that must stay open become passages. Shortcuts come last: from open tiles that face a straight run of solid rock with open tiles on both flanks, a straight passage is walked until it meets open space, and it is kept only when the existing route between its ends is long compared with the passage (a length-limited pathfinder answers that), with longer attempts rejected more often. Brogue's analyzeMap answers a different question on the finished map: it starts with every passable cell marked as in a loop, then repeatedly clears the flag from cells whose loopy neighbours, read clockwise, form fewer than two separate runs. What survives lies on a cycle. A non-loop cell becomes a chokepoint when its ring of eight neighbours switches between passable and blocked more than twice and it has walls on opposite sides, and a flood fill counts how many cells each chokepoint guards.

## Data contract

Grid: width by height tiles with a type per tile (unformed, unformed-wet, open, solid, passage) and an owner per tile. Reachability: start tile, distance per tile, fill(tile) and undoFill() so a trial wall can be rolled back. Brogue output: per-cell IN_LOOP and IS_CHOKEPOINT flags plus a choke map of guarded-area sizes.

## Implementation sequence

1. Seed the generator and mark every tile unformed, placing water first if the level has it.
2. Run each carving strategy; carve a tile only if it is in bounds, unowned and dry, and claim its neighbours for the carver.
3. Pick an open start tile near the centre and build a reachability map from it.
4. Visit the unformed tiles in shuffled order: wall each one, and if the reachable count drops, undo and make it a passage instead.
5. Collect candidate shortcut starts (open tile, solid ahead, open on both flanks) and walk straight passages, keeping only those that save a long detour; cap how many are added.
6. On the finished map, mark loop cells by peeling, then chokepoints, then count the area behind each chokepoint.
7. Use the choke map to place locked rooms or treasure behind a single entrance.

## Pitfalls and failure modes

Rebuilding reachability from scratch for every trial wall is quadratic; an undoable fill keeps it local. A shortcut that opens into the side of a corridor looks wrong, so Hauberk rejects walks that pass open tiles on either flank. Unbounded shortcuts turn a dungeon into a grid of loops; cap them and bias against long ones. Brogue treats secret doors as passable when finding loops, so hidden routes do not create false chokepoints; forgetting this gates areas that are actually reachable. Recursive flood fills overflow the stack on big open maps; use an explicit queue.

## Performance notes

Carving is linear in carved tiles. The reachability pass touches each unformed tile once plus the region an undo has to restore. Brogue's loop peeling repeats until nothing changes, which settles in a few passes on typical 79 by 29 maps. No numbers were measured for this card.

## Test vectors

Loop test: in a 5 by 5 ring of floor around a solid 3 by 3 block, every ring cell keeps IN_LOOP. A one-tile corridor joining two rooms has no loop cells, and each corridor tile with walls on both sides is a chokepoint whose choke-map value is the size of the smaller room plus the corridor beyond it. Reachability: walling the only tile that connects two open areas must reduce the reachable count, so that tile is kept as a passage.

## Alternatives

Cellular-automaton caves are simpler but need a separate connectivity fix-up. Binary space partitioning gives tidy rooms with a guaranteed tree of corridors but no loops unless added. Wave function collapse can enforce local tile rules but not global reachability. Graph-first generation (plan rooms and locks as a graph, then embed it) controls pacing better at the cost of more machinery.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: munificent/hauberk (NOASSERTION), BrogueCE/BrogueCE (AGPL-3.0), read at the pinned commits above. This card is the registry's own description of that code.

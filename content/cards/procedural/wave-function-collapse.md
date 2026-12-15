---
id: procedural.wave-function-collapse
title: Wave function collapse
summary: Fill a grid with tiles that obey local adjacency rules by repeatedly fixing the most constrained cell and propagating what that rules out.
domain: procedural
tags:
  - wfc
  - constraint-solving
  - tiles
status: draft
diagram:
  file: wave-function-collapse.svg
  alt: A grid where each unresolved cell shows how many tiles are still possible. The cell with the fewest options is collapsed to one tile, then its neighbours drop tiles that no longer have support in that direction, and the counts shrink outward.
demo:
  id: wfc
  animated: true
references:
  - kind: code
    repo: mxgmn/WaveFunctionCollapse
    commit: de7d22e705e816b62b4d613199d0463820fcaef3
    path: Model.cs
    lines:
      - 73
      - 98
    sha256: e5b3aa56654eecf5e57669be7b46f59d728aec21e8cb1a04bb5642b1f17bf0c2
    licence: MIT
    note: "Main loop: pick, observe, propagate, until done or contradiction."
  - kind: code
    repo: mxgmn/WaveFunctionCollapse
    commit: de7d22e705e816b62b4d613199d0463820fcaef3
    path: Model.cs
    lines:
      - 143
      - 181
    sha256: 8f4932d02ff46ed94d58f931dc9405cd89e7ede4c1ed12a214a654da6b7fba90
    licence: MIT
    note: Constraint propagation with support counters.
  - kind: doc
    title: WaveFunctionCollapse README (Maxim Gumin)
    url: https://github.com/mxgmn/WaveFunctionCollapse/blob/master/README.md
implementations:
  - id: boristhebrave-debroglie
    variant: DeBroglie AC-4 propagation
    repo: BorisTheBrave/DeBroglie
    commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
    tech: C#
    licence: MIT
    summary: DeBroglie counts, for every cell, pattern and direction, how many neighbours still support it; bans propagate when a count hits zero, and the counts can be rolled back for backtracking.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/Ac4PatternModelConstraint.cs
        lines:
          - 61
          - 117
        sha256: 798568939ba9c73861590997197b9beeb74b4ed6b26256cd711341fe38fc3622
        licence: MIT
        note: Clear in Ac4PatternModelConstraint.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/Ac4PatternModelConstraint.cs
        lines:
          - 119
          - 145
        sha256: facf1bcfc5ef95d630333f5c37b5e1e535a52a163db06dc983c9114cc2c9bf63
        licence: MIT
        note: DoSelect in Ac4PatternModelConstraint.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/Ac4PatternModelConstraint.cs
        lines:
          - 147
          - 201
        sha256: d32b9088ab828a52de00a0375560e18d8344674d717f51a6fbd7f10bc6740dc8
        licence: MIT
        note: UndoBan in Ac4PatternModelConstraint.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/Ac4PatternModelConstraint.cs
        lines:
          - 203
          - 245
        sha256: f531559d519543efe69466e86b4ac4f8fea34785b538a5769babd52dd027533a
        licence: MIT
        note: PropagateBanCore in Ac4PatternModelConstraint.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/Ac4PatternModelConstraint.cs
        lines:
          - 246
          - 276
        sha256: 1463be2315dc8049767961c3f5a1e53bb405587614a1d78c37cda0cb151aa3a8
        licence: MIT
        note: PropagateSelectCore in Ac4PatternModelConstraint.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/Wave.cs
        lines:
          - 27
          - 68
        sha256: 742c50e8d39f0d8391332c3d7702c71ea3b9d5f665ef42d36e0efdfb1684c6e0
        licence: MIT
        note: RemovePossibility in Wave.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/WavePropagator.cs
        lines:
          - 78
          - 109
        sha256: 3f6c8a1e45a0e102dae24353c597d3d904b8d4b54c114d3d4ec55812d068089a
        licence: MIT
        note: EntropyTracker in WavePropagator.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/WavePropagator.cs
        lines:
          - 128
          - 177
        sha256: 96aa9d7c8cab7d8c754b922da5254c1e56dfb8e2c2474a6ae86c0a68705cc151
        licence: MIT
        note: InternalBan in WavePropagator.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/WavePropagator.cs
        lines:
          - 390
          - 417
        sha256: 0a43a6971364ca17b5992841860028b7f2756b9024141806767f8c6a31916dfb
        licence: MIT
        note: RecordBacktrack in WavePropagator.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/WavePropagator.cs
        lines:
          - 419
          - 469
        sha256: 914b177ab98988bef95e85d6338e9d2c5182e8fdcc67f2ecd535437a5f2cfe6d
        licence: MIT
        note: GetBackjump in WavePropagator.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/WavePropagator.cs
        lines:
          - 472
          - 494
        sha256: 7559c6801a7f6716f1606b337d8862c25a98531f71bd5494c4f28321c3a6c23e
        licence: MIT
        note: DoBacktrack in WavePropagator.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/WavePropagator.cs
        lines:
          - 528
          - 555
        sha256: 3a45654d0965add83b68cd4a0c2b7cad43687e90fcbfa5b818411ae3aee3a310
        licence: MIT
        note: ToTopoArray in WavePropagator.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/IBacktrackPolicy.cs
        lines:
          - 7
          - 17
        sha256: 8d603ccf17bc7a98ef8ea2deb7466f181713ef91924f5b1f81ae8bd1f81964da
        licence: MIT
        note: GetBackjump in IBacktrackPolicy.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/IBacktrackPolicy.cs
        lines:
          - 55
          - 95
        sha256: 7cbb1347077bdbc66dc52875e9b743f35ef39c44e3ec615a9dbbb60a508e9c73
        licence: MIT
        note: CreateLevel in IBacktrackPolicy.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Wfc/IBacktrackPolicy.cs
        lines:
          - 96
          - 127
        sha256: c1f5a88a16d4b3730e281b6a75fe0d94c58381b915cc7074960203ad21a83cc1
        licence: MIT
        note: GetBackjump in IBacktrackPolicy.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Trackers/HeapEntropyTracker.cs
        lines:
          - 62
          - 109
        sha256: 9302f3df605a4580c953f8b21bcd02d2e583903d0122f88b568d40b0c444b190
        licence: MIT
        note: Tiebreaker in HeapEntropyTracker.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Trackers/HeapEntropyTracker.cs
        lines:
          - 114
          - 170
        sha256: c8667105ed6a263c61be2547c8cd8bf967386080168217a42d4eacd7ae507f71
        licence: MIT
        note: GetRandomIndex in HeapEntropyTracker.cs
      - kind: code
        repo: BorisTheBrave/DeBroglie
        commit: 27b37fa7a54f7c532b52634622f36eddd2a3c7da
        path: DeBroglie/Trackers/HeapEntropyTracker.cs
        lines:
          - 172
          - 226
        sha256: c68e719e989d448fd139fbf89450253496e1aaf5c6846aad7757621f7ca73b82
        licence: MIT
        note: RecomputeEntropy in HeapEntropyTracker.cs
  - id: marian42-wavefunctioncollapse
    variant: Infinite 3D city WFC
    repo: marian42/wavefunctioncollapse
    commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
    tech: C#
    licence: MIT
    summary: marian42's generator collapses 3D tile slots around the player in an endless map, keeps a removal history and backtracks when a slot runs out of modules.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/AbstractMap.cs
        lines:
          - 8
          - 34
        sha256: 72badcf24d1016f60e9ad6062fcbadf13ef90747d001db21efa5aab46afb0bc5
        licence: MIT
        note: HISTORY_SIZE in AbstractMap.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/AbstractMap.cs
        lines:
          - 43
          - 76
        sha256: 7faae45fde0596da7b41650f1c2b0cf93249eb930a903ca86adaaf5fd9ec0314
        licence: MIT
        note: FinishRemovalQueue in AbstractMap.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/AbstractMap.cs
        lines:
          - 78
          - 111
        sha256: fe9ef0b0e57d7e337d6d61295b007fc6336c7df9462f61a072f56af8efb86cec
        licence: MIT
        note: backtrackBarrier in AbstractMap.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/AbstractMap.cs
        lines:
          - 138
          - 194
        sha256: 2b7f47be38dbf3adaeba70a6b98d7f24ffba02feddbae28d440ad2b3563efe63
        licence: MIT
        note: createInitialModuleHealth in AbstractMap.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/Slot.cs
        lines:
          - 22
          - 67
        sha256: 2881744d676d5e9225a2cd8e1bd77c01a1c0800ae6b66b2efd655ab6807de55b
        licence: MIT
        note: Collapsed in Slot.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/Slot.cs
        lines:
          - 81
          - 112
        sha256: 32ecbe00bfbad974ca53cd3e93e75d01674b9574acbef20f658a84d908684422
        licence: MIT
        note: CollapseRandom in Slot.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/Slot.cs
        lines:
          - 114
          - 151
        sha256: dcebeb0a739347a6d6ebf8ba39d7758ecfa1a7063d97367bd08885194c9e8a1d
        licence: MIT
        note: neighbor in Slot.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/Slot.cs
        lines:
          - 157
          - 205
        sha256: 6d16ecc5a1e9b60ab328453740402e2e92587757611633a121c11dbcd7e9eba1
        licence: MIT
        note: AddModules in Slot.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/InfiniteMap.cs
        lines:
          - 8
          - 47
        sha256: ae0c2b81b27bd85fb2dfc018c815a535e1eb75bf109889225a100d534f949ab7
        licence: MIT
        note: GetSlot in InfiniteMap.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/InfiniteMap.cs
        lines:
          - 49
          - 76
        sha256: efe2eef23effb97454b20f6093a30e09b73a51e1e57b51e2f08ae80ff3b324d4
        licence: MIT
        note: ApplyBoundaryConstraints in InfiniteMap.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/ModuleSet.cs
        lines:
          - 147
          - 182
        sha256: 4193765e2c4d8fef9fb8498b5f4c34ba0ad5094d7c9ff36115af9061a8a5c5e3
        licence: MIT
        note: Intersect in ModuleSet.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/WaveFunctionCollapse/ModuleSet.cs
        lines:
          - 204
          - 236
        sha256: c1edc284fdc16561daecbd8367ffe73196a8f0c954628b20eb2f1bd4d405df4e
        licence: MIT
        note: calculateEntropy in ModuleSet.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/GenerateMapNearPlayer.cs
        lines:
          - 11
          - 32
        sha256: 3331d620b6991b5f4c1ebdb016fbe7bc4d48147b76a6af6ae019e48aadd3ec0b
        licence: MIT
        note: OnGenerateChunk in GenerateMapNearPlayer.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/GenerateMapNearPlayer.cs
        lines:
          - 38
          - 63
        sha256: db013815475816142a2e20df8e422c57b2ef9dcab6b7e83fcdcd07941817501b
        licence: MIT
        note: BuildAllSlots in GenerateMapNearPlayer.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/GenerateMapNearPlayer.cs
        lines:
          - 69
          - 112
        sha256: 5d19d9f385ea7de58c89e3f4b3a91dd30d1541e4979cd6d2f2572e9161d96add
        licence: MIT
        note: createChunk in GenerateMapNearPlayer.cs
      - kind: code
        repo: marian42/wavefunctioncollapse
        commit: 8750c537e6c8f95806ba709e2ae5d940fd51bff3
        path: Assets/Code/GenerateMapNearPlayer.cs
        lines:
          - 114
          - 150
        sha256: 0c46f27aa256ec1989a1cf9179a0b7ef1abf72f004653caa29bfcd1d38e39e77
        licence: MIT
        note: generatorThread in GenerateMapNearPlayer.cs
related:
  - procedural.noise-simplex
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The tile set and adjacency rules once authored. The solver only picks tiles that obey them."
  - "Cells fixed in advance, which are set before propagation and never re-collapsed."
---

## Inputs and assumptions

Tile set with weights and adjacency rules (learned from a sample image or written by hand), grid size, seed.

## Reference mechanism

Every cell starts with all tiles possible. Pick the unobserved cell with lowest entropy (with a little noise to break ties) and collapse it to one tile chosen by weight. Propagate: for each neighbour remove tiles that no longer have a supporting tile in the collapsed direction, using counters so each removal is O(1). Repeat until all cells are fixed or a cell has no options (contradiction; restart or backtrack).

## Data contract

In: patterns, propagator table [direction][tile] -> compatible tiles, weights. Out: tile index per cell or failure.

## Implementation sequence

1. Build the propagator.
2. Initialise wave and compatibility counts.
3. Loop observe and propagate.
4. Restart with a new seed on contradiction.

## Pitfalls and failure modes

Large outputs hit contradictions more often. Global structure (paths, rooms) needs extra constraints.

## Performance notes

Propagation dominates.

## Test vectors

None yet.

## Alternatives

Grammar or graph-based generation for guaranteed structure.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementations listed on this card: DeBroglie AC-4 propagation (BorisTheBrave/DeBroglie) and Infinite 3D city WFC (marian42/wavefunctioncollapse). The source is the upstream code, read at the pinned commits in those entries. This card is the registry's own description of that code.

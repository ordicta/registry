---
id: procedural.markov-rewrite-rules
title: Markov rewrite rules on a grid
summary: Grow levels and pictures by repeatedly finding small coloured patterns in a grid and replacing them, one match at a time or all at once, with rules tried in order like a Markov algorithm.
domain: procedural
tags:
  - rewrite-rules
  - pattern-matching
  - level-generation
  - grammar
  - voxels
  - discovered-via-blueprintbin
status: draft
diagram:
  file: markov-rewrite-rules.svg
  alt: "Outline of Markov rewrite rules on a grid. Left: the 6 steps of the implementation sequence in order, from \"Define the colour alphabet and parse each rule's input and output patterns\" to \"After writing, use the changed cells and the per-colour offsets to add new candidate matches and drop stale ones\". Right: the implementation it describes: MarkovJunior interpreter (mxgmn/MarkovJunior). Bottom: the main cost note."
references:
  - kind: code
    repo: mxgmn/MarkovJunior
    commit: 42aaf24bcf54ae164fba49c0a59348297904a676
    path: source/Rule.cs
    lines:
      - 18
      - 52
    sha256: 3f3e0814c60d785736a038aba7de2080d067dc5687b73b81992d7198197429a3
    licence: MIT
    note: ishifts in Rule.cs
  - kind: code
    repo: mxgmn/MarkovJunior
    commit: 42aaf24bcf54ae164fba49c0a59348297904a676
    path: source/Rule.cs
    lines:
      - 63
      - 114
    sha256: 3f54ccfb6c2dcd6c5ee146cb779fc886ed926d12fa4afc2f20fa62a7d7c60e99
    licence: MIT
    note: Symmetries in Rule.cs
  - kind: code
    repo: mxgmn/MarkovJunior
    commit: 42aaf24bcf54ae164fba49c0a59348297904a676
    path: source/Rule.cs
    lines:
      - 203
      - 221
    sha256: abf27ad41fffd972c5f1e511d9ea0f3d97083e7b1385878377e773c959f5e33b
    licence: MIT
    note: gin in Rule.cs
  - kind: code
    repo: mxgmn/MarkovJunior
    commit: 42aaf24bcf54ae164fba49c0a59348297904a676
    path: source/Rule.cs
    lines:
      - 250
      - 281
    sha256: 8c752be55db44eddab02296887c50296b648efe0ede592c32a06743dbbb6c49c
    licence: MIT
    note: output in Rule.cs
  - kind: code
    repo: mxgmn/MarkovJunior
    commit: 42aaf24bcf54ae164fba49c0a59348297904a676
    path: source/RuleNode.cs
    lines:
      - 31
      - 64
    sha256: 28ae82b53b20f48ae08e025b06d0520af3dd8ebeaee342bd674b767520bab49f
    licence: MIT
    note: ruleSymmetry in RuleNode.cs
  - kind: code
    repo: mxgmn/MarkovJunior
    commit: 42aaf24bcf54ae164fba49c0a59348297904a676
    path: source/RuleNode.cs
    lines:
      - 105
      - 146
    sha256: 257aa1f1a09418d9b915288f6189f1dad8ae3b9854a78b4d212416e21fe2cd71
    licence: MIT
    note: lastMatchedTurn in RuleNode.cs
  - kind: code
    repo: mxgmn/MarkovJunior
    commit: 42aaf24bcf54ae164fba49c0a59348297904a676
    path: source/RuleNode.cs
    lines:
      - 148
      - 198
    sha256: 016ee03766b60840e12d8de7f169eb1be827b6783add3cd205b3f674b0a888f6
    licence: MIT
    note: ishifts in RuleNode.cs
  - kind: code
    repo: mxgmn/MarkovJunior
    commit: 42aaf24bcf54ae164fba49c0a59348297904a676
    path: source/RuleNode.cs
    lines:
      - 200
      - 217
    sha256: 7b653351615f4470e79b1f5a16cd4faabcc53bdeb39d7da1074706fd3583a6fe
    licence: MIT
    note: fields in RuleNode.cs
implementations:
  - id: mxgmn-markovjunior
    variant: MarkovJunior interpreter
    repo: mxgmn/MarkovJunior
    commit: 42aaf24bcf54ae164fba49c0a59348297904a676
    tech: C#
    licence: MIT
    summary: Maxim Gumin's C# interpreter runs XML programs of rewrite rules over 2D and 3D grids, with nodes that apply one random match, all non-overlapping matches, or every match in parallel, plus field-guided and search-based choice.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/Rule.cs
        lines:
          - 18
          - 52
        sha256: 3f3e0814c60d785736a038aba7de2080d067dc5687b73b81992d7198197429a3
        licence: MIT
        note: ishifts in Rule.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/Rule.cs
        lines:
          - 63
          - 114
        sha256: 3f54ccfb6c2dcd6c5ee146cb779fc886ed926d12fa4afc2f20fa62a7d7c60e99
        licence: MIT
        note: Symmetries in Rule.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/Rule.cs
        lines:
          - 203
          - 221
        sha256: abf27ad41fffd972c5f1e511d9ea0f3d97083e7b1385878377e773c959f5e33b
        licence: MIT
        note: gin in Rule.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/Rule.cs
        lines:
          - 250
          - 281
        sha256: 8c752be55db44eddab02296887c50296b648efe0ede592c32a06743dbbb6c49c
        licence: MIT
        note: output in Rule.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/RuleNode.cs
        lines:
          - 31
          - 64
        sha256: 28ae82b53b20f48ae08e025b06d0520af3dd8ebeaee342bd674b767520bab49f
        licence: MIT
        note: ruleSymmetry in RuleNode.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/RuleNode.cs
        lines:
          - 105
          - 146
        sha256: 257aa1f1a09418d9b915288f6189f1dad8ae3b9854a78b4d212416e21fe2cd71
        licence: MIT
        note: lastMatchedTurn in RuleNode.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/RuleNode.cs
        lines:
          - 148
          - 198
        sha256: 016ee03766b60840e12d8de7f169eb1be827b6783add3cd205b3f674b0a888f6
        licence: MIT
        note: ishifts in RuleNode.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/RuleNode.cs
        lines:
          - 200
          - 217
        sha256: 7b653351615f4470e79b1f5a16cd4faabcc53bdeb39d7da1074706fd3583a6fe
        licence: MIT
        note: fields in RuleNode.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/OneNode.cs
        lines:
          - 9
          - 49
        sha256: 50cf0d9f727b6202ed55dcc8157a9aaef5af9dbddebc9f2158e1eb5661d82c0d
        licence: MIT
        note: Apply in OneNode.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/OneNode.cs
        lines:
          - 51
          - 83
        sha256: 9712055ea7c99857457d056d59a43b0d9752e66745c1a5c065bb51bf7fe1fda2
        licence: MIT
        note: trajectory in OneNode.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/OneNode.cs
        lines:
          - 84
          - 138
        sha256: 96baa9cd73491f0c57feb9a633a17d65296b484f032674604b6d4bd7b9754fe4
        licence: MIT
        note: matchCount in OneNode.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/AllNode.cs
        lines:
          - 10
          - 54
        sha256: 8219fe043b818f9dac5b948f4275daa0818a61442f651362e5d463f2dfb8bc2f
        licence: MIT
        note: Fit in AllNode.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/AllNode.cs
        lines:
          - 56
          - 108
        sha256: d9d0218a1b6135fc18f962f29236dbba28ea2564bc27f09641905d3bf0f3dbd2
        licence: MIT
        note: matchMask in AllNode.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/Node.cs
        lines:
          - 16
          - 46
        sha256: c79a735fa7570678851e37f96a6a29986b52d424652b8bfe8f5b5fa358712857
        licence: MIT
        note: Factory in Node.cs
      - kind: code
        repo: mxgmn/MarkovJunior
        commit: 42aaf24bcf54ae164fba49c0a59348297904a676
        path: source/Node.cs
        lines:
          - 57
          - 109
        sha256: 61429d9d38b9632401bee297ce2b9168fff9eaa2dadd0ae5a1e47591ec44b32e
        licence: MIT
        note: WFCNode in Node.cs
related:
  - procedural.wave-function-collapse
  - procedural.cellular-automata-caves
  - procedural.l-systems
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A grid of small integers (colours), usually starting all one colour with a seed cell. A program: an ordered list of rules, each an input pattern and an output pattern of the same size, grouped into nodes that say how matches are applied. A seeded random generator.

## Reference mechanism

A Rule stores its input as one bitmask per cell, so a single input cell can accept several colours, and its output as bytes where 0xff means leave this cell alone. When a rule is built it also records, for every colour, the offsets in the pattern where that colour is accepted (ishifts); when a cell changes, those offsets tell the interpreter exactly which rule placements might newly match, so matches are found incrementally rather than by rescanning the grid. Rotated and mirrored copies of each rule are generated up front to give the symmetry the program asks for. A OneNode keeps a list of current matches, drops any that no longer fit, picks one (at random, or by a heuristic from distance fields with a temperature that blends greedy and random choice), writes its output and records the changed cells. An AllNode collects matches and applies as many as fit without overlapping, marking written cells so later matches that would touch them are skipped. Nodes sit in sequence and Markov groups: a Markov group restarts from its first child whenever any child succeeds, which is what makes the whole program behave like a Markov algorithm.

## Data contract

Grid: MX by MY by MZ bytes. Rule: input int[] (colour bitmasks), output byte[] (0xff = keep), sizes, ishifts[colour][] offsets, probability p. Node interface: Go() returns true if it changed the grid this step. Changes list: coordinates written this step, used to update matches.

## Implementation sequence

1. Define the colour alphabet and parse each rule's input and output patterns.
2. Expand each rule into its rotated and mirrored variants per the requested symmetry, removing duplicates.
3. Precompute per-colour offsets for every rule.
4. Scan the starting grid once for all matches.
5. Each step, let the current node apply: one match (One), all non-overlapping matches (All), or all matches simultaneously (parallel).
6. After writing, use the changed cells and the per-colour offsets to add new candidate matches and drop stale ones.
7. Move through sequence and Markov nodes until no node can change the grid.

## Pitfalls and failure modes

Rescanning the full grid after each rewrite makes large grids crawl; the incremental match list is the whole point. Rules whose output recreates their own input never terminate in a One node; give them a step limit. Overlapping writes in an All node must be resolved by order, otherwise results depend on scan direction. Symmetry expansion can produce identical rules that double the chance of some rewrites; deduplicate.

## Performance notes

Each rewrite costs work proportional to the pattern size times the number of rules whose offsets touch the changed colours. Matching is bitmask tests, so 3D grids of tens of thousands of cells run interactively in the reference implementation. No numbers were measured for this card.

## Test vectors

Rule B to W (1x1) on an all-black 3x3 grid in a One node: after 9 steps every cell is white and the node reports no match on step 10. Rule WB to WW (1x2 with all symmetries) seeded with one white centre cell on a 5x5 grid: the white region grows by one cell per step and fills the grid after 24 steps. An All node with rule B to W changes all 9 cells in one step.

## Alternatives

Wave function collapse fills a grid to satisfy adjacency constraints rather than applying rewrites. L-systems rewrite strings in parallel and then interpret them geometrically. Cellular automata apply one rule everywhere at once with no ordering. Shape grammars rewrite labelled shapes instead of grid cells.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: mxgmn/MarkovJunior (MIT), read at the pinned commits above. This card is the registry's own description of that code.

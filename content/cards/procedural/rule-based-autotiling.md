---
id: procedural.rule-based-autotiling
title: Rule-based autotiling from an int grid
summary: Paint a coarse integer grid and let an ordered list of small neighbourhood rules choose the actual tiles, with chance, noise masks, flips and break-on-match so later rules fill in what earlier ones left.
domain: procedural
tags:
  - autotiling
  - tilemap
  - level-editor
  - pattern-matching
  - 2d
  - discovered-via-blueprintbin
status: draft
diagram:
  file: rule-based-autotiling.svg
  alt: 'Outline of Rule-based autotiling from an int grid. Left: the 6 steps of the implementation sequence in order, from "Store the IntGrid and the rule list in evaluation order" to "On edits, recompute only the edited rectangle grown by half the largest pattern size". Right: the implementation it describes: LDtk auto-layer rules (deepnight/ldtk). Bottom: the main cost note.'
references:
  - kind: code
    repo: deepnight/ldtk
    commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
    path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
    lines:
      - 71
      - 93
    sha256: 857f03c311086d4226f9d781b73fd85a9905a5c8b892d43cf919ea4c9e9178b6
    licence: MIT
    note: get__perlin in AutoLayerRuleDef.hx
  - kind: code
    repo: deepnight/ldtk
    commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
    path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
    lines:
      - 125
      - 137
    sha256: 1fcab5e6d0b4d645b1f73cccaa22a35dfaadeae5985db1515013507d241364c4
    licence: MIT
    note: initPattern in AutoLayerRuleDef.hx
  - kind: code
    repo: deepnight/ldtk
    commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
    path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
    lines:
      - 196
      - 229
    sha256: e56f2e6d2fd86adfc436d4534317032e3bfb835e322f4246b1bd0c73d7ed634b
    licence: MIT
    note: breakOnMatch in AutoLayerRuleDef.hx
  - kind: code
    repo: deepnight/ldtk
    commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
    path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
    lines:
      - 317
      - 338
    sha256: 68c804a622ae63887a48fad3807b6b6788db4b6295669409e3f8c192eb7a5c99
    licence: MIT
    note: isRelevantInLayerAt in AutoLayerRuleDef.hx
  - kind: code
    repo: deepnight/ldtk
    commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
    path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
    lines:
      - 340
      - 394
    sha256: 2fb950c8c9f8cb687cb25237b9c67356110d12366878660e75714bbbc2c9896d
    licence: MIT
    note: matches in AutoLayerRuleDef.hx
  - kind: code
    repo: deepnight/ldtk
    commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
    path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
    lines:
      - 440
      - 461
    sha256: 6710cd652ce74f8f22ea4052dd7fa9c870fe65ab430d3d3846f18ecdba27c68b
    licence: MIT
    note: getRandomTileRectIdsForCoord in AutoLayerRuleDef.hx
  - kind: code
    repo: deepnight/ldtk
    commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
    path: src/electron.renderer/data/inst/LayerInstance.hx
    lines:
      - 22
      - 60
    sha256: 92d6ce592e568f848a40e927188d7ec30bdd4b2750e546770bd490492e9fae68
    licence: MIT
    note: autoTilesCache in LayerInstance.hx
  - kind: code
    repo: deepnight/ldtk
    commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
    path: src/electron.renderer/data/inst/LayerInstance.hx
    lines:
      - 77
      - 125
    sha256: b7bee05c54bb80c5ee42d646dfbaa71554da46e355fc005de228f0fe6b6fc21b
    licence: MIT
    note: hasIntGridValueInArea in LayerInstance.hx
implementations:
  - id: deepnight-ldtk
    variant: LDtk auto-layer rules
    repo: deepnight/ldtk
    commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
    tech: HX
    licence: MIT
    summary: The LDtk level editor matches each rule's square pattern of required, forbidden or don't-care values against an IntGrid layer, picks a tile deterministically from the cell coordinates and seed, and lets matched cells lock out lower rules.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
        lines:
          - 71
          - 93
        sha256: 857f03c311086d4226f9d781b73fd85a9905a5c8b892d43cf919ea4c9e9178b6
        licence: MIT
        note: get__perlin in AutoLayerRuleDef.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
        lines:
          - 125
          - 137
        sha256: 1fcab5e6d0b4d645b1f73cccaa22a35dfaadeae5985db1515013507d241364c4
        licence: MIT
        note: initPattern in AutoLayerRuleDef.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
        lines:
          - 196
          - 229
        sha256: e56f2e6d2fd86adfc436d4534317032e3bfb835e322f4246b1bd0c73d7ed634b
        licence: MIT
        note: breakOnMatch in AutoLayerRuleDef.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
        lines:
          - 317
          - 338
        sha256: 68c804a622ae63887a48fad3807b6b6788db4b6295669409e3f8c192eb7a5c99
        licence: MIT
        note: isRelevantInLayerAt in AutoLayerRuleDef.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
        lines:
          - 340
          - 394
        sha256: 2fb950c8c9f8cb687cb25237b9c67356110d12366878660e75714bbbc2c9896d
        licence: MIT
        note: matches in AutoLayerRuleDef.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/def/AutoLayerRuleDef.hx
        lines:
          - 440
          - 461
        sha256: 6710cd652ce74f8f22ea4052dd7fa9c870fe65ab430d3d3846f18ecdba27c68b
        licence: MIT
        note: getRandomTileRectIdsForCoord in AutoLayerRuleDef.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/inst/LayerInstance.hx
        lines:
          - 22
          - 60
        sha256: 92d6ce592e568f848a40e927188d7ec30bdd4b2750e546770bd490492e9fae68
        licence: MIT
        note: autoTilesCache in LayerInstance.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/inst/LayerInstance.hx
        lines:
          - 77
          - 125
        sha256: b7bee05c54bb80c5ee42d646dfbaa71554da46e355fc005de228f0fe6b6fc21b
        licence: MIT
        note: hasIntGridValueInArea in LayerInstance.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/inst/LayerInstance.hx
        lines:
          - 242
          - 263
        sha256: 98b1acda5357bd1696eeb23ee728f2f2781cb2b984f466239981937e77dcbc2f
        licence: MIT
        note: iterateActiveRulesInDisplayOrder in LayerInstance.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/inst/LayerInstance.hx
        lines:
          - 307
          - 331
        sha256: 24abef7708c8f767bce5ac9ede7a8e76706f4ef014df961ebfe1f9d99ea759a1
        licence: MIT
        note: getRuleStampRenderInfos in LayerInstance.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/inst/LayerInstance.hx
        lines:
          - 458
          - 464
        sha256: 00748a74f1a2693e5ae352b17fcffa0d6df0fbc3ab790800f71c577779f8d3d4
        licence: MIT
        note: coordId in LayerInstance.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/inst/LayerInstance.hx
        lines:
          - 641
          - 644
        sha256: 728105d7419a86195ac10f1c6dcc50154d83ab96c74b09460ed7c713a358f206
        licence: MIT
        note: getIntGrid in LayerInstance.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/inst/LayerInstance.hx
        lines:
          - 889
          - 919
        sha256: 2e89ac128405847c5684d8326111623bcd0c7fd3fb221f1cce8dcb59ffec5243
        licence: MIT
        note: addRuleTilesAt in LayerInstance.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/inst/LayerInstance.hx
        lines:
          - 943
          - 984
        sha256: 698c0591e45e57567aaad929edfbc000308b464563508dbe8e0a5ce76ec947af
        licence: MIT
        note: applyRuleAt in LayerInstance.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/inst/LayerInstance.hx
        lines:
          - 1042
          - 1075
        sha256: 31acb0822fc59359b2b4943bc98502a9174e3deac938c258831f3995b46907f2
        licence: MIT
        note: applyBreakOnMatchesArea in LayerInstance.hx
      - kind: code
        repo: deepnight/ldtk
        commit: 2b7b5512f2f88fa281cb6492debbb26ead7838d4
        path: src/electron.renderer/data/inst/LayerInstance.hx
        lines:
          - 1079
          - 1122
        sha256: 4d8fb4ace0e60436de9808807455d41021b89d6b16cc6fa121effe40ff6988dc
        licence: MIT
        note: applyAllRulesAt in LayerInstance.hx
related:
  - procedural.marching-squares
  - procedural.wave-function-collapse
  - tooling.rectangle-packing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The int grid itself. Autotiling reads it and writes tile choices to a separate layer."
  - "Hand-painted tiles marked as fixed, which the rules skip."
---

## Inputs and assumptions

An IntGrid layer: one small integer per cell (0 for empty, then values such as wall, grass, water), optionally grouped. A tileset. An ordered list of rules, each with an odd-sized square pattern, a list of candidate tiles and options (chance, noise mask, flips, modulo and offsets, break on match).

## Reference mechanism

A rule matches a cell when every non-zero entry of its pattern agrees with the IntGrid around that cell. A positive entry demands a value and a negative entry forbids it; special codes mean anything non-empty (or empty when negative), and values above 999 refer to a group of values instead of one. Cells outside the level read as the rule's out-of-bounds value, and if that is unset the rule fails there. Before the pattern is even tested, a chance below 1 rejects the cell using a random number derived from the layer seed, rule id and coordinates, and an optional Perlin mask rejects cells where the noise is negative, so the result is stable every time the map is rebuilt. Flipped variants test the same pattern mirrored in x, y or both. A matching rule picks one of its tiles, again from a seeded coordinate hash, with optional random pixel offsets. Rules are evaluated in order and their tiles are cached per rule and cell. A second pass walks the cells, and once a rule with break-on-match has produced a tile there (or an opaque tile with no offset), the cell is locked and tiles that lower rules put there are discarded. Editing a few cells re-runs only a rectangle grown by half the maximum pattern size.

## Data contract

IntGrid: cWid by cHei ints. Rule: size (odd), pattern int[size*size] with 0 = ignore, +v = must equal, -v = must not equal, anything codes and group codes (> 999); tileRectsIds; chance 0 to 1; optional perlin scale and octaves; flipX, flipY; xModulo, yModulo, offsets; breakOnMatch. Output: per rule, a map from cell id to the tiles placed there with flip bits and pixel offsets.

## Implementation sequence

1. Store the IntGrid and the rule list in evaluation order.
2. For each rule and cell, apply modulo and offset filters, the seeded chance test and the noise mask.
3. Test the pattern, then its flipped variants if enabled; on a match, choose a tile and offsets from a seeded hash of rule, seed, flips and coordinates.
4. Cache the placed tiles per rule and cell.
5. Walk cells in rule order and lock a cell after a break-on-match rule or an opaque tile; drop lower tiles in locked cells.
6. On edits, recompute only the edited rectangle grown by half the largest pattern size.

## Pitfalls and failure modes

Using a global random generator instead of a coordinate hash makes every rebuild reshuffle the map. Forgetting the out-of-bounds value makes edges either never match or always match. Rule order is behaviour: a broad fill rule placed above a corner rule hides the corners unless break-on-match is off. Group codes and value codes share one integer, so a value of 1000 or more silently becomes a group test.

## Performance notes

Matching costs rules times cells times pattern area, but most rules fail on the first non-zero entry. Incremental rebuilds keep editing interactive on large levels. No numbers were measured for this card.

## Test vectors

A 3x3 rule with centre +1 and top -1 places a ground-top tile on every value-1 cell with an empty cell above: on a 4-wide platform row that is all 4 cells, and none on the rows below it. Chance 0.5 on a 100 by 100 field of value 1 places tiles on close to half the cells, and the same seed places them on the same cells every rebuild. With flipX on, a rule written for a left edge also matches right edges.

## Alternatives

Blob or 47-tile bitmask autotiling looks up one tile from the 8-neighbour mask and needs no rule list, but cannot express chance or layered decoration. Marching squares on corner values gives smoother transitions between two materials. Wave function collapse can enforce adjacency between whole tiles but is slower and less predictable to edit.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: deepnight/ldtk (MIT), read at the pinned commits above. This card is the registry's own description of that code.

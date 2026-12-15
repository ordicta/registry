---
id: engine.save-load-serialization
title: Save and load with a named-field visitor
summary: "Use one visit function per type for both saving and loading: it enters named regions and visits named fields, so the same code writes a tree of fields and later finds them by name, tolerating added or missing fields."
domain: engine
tags:
  - serialization
  - save-game
  - versioning
  - binary-format
  - reflection
  - discovered-via-blueprintbin
status: draft
diagram:
  file: save-load-serialization.svg
  alt: 'Outline of Save and load with a named-field visitor. Left: the 6 steps of the implementation sequence in order, from "Implement a visit function for each saveable type that enters a region and visits fields by name" to "Bump the format version when a change cannot be handled by defaults, and migrate on load". Right: the implementation it describes: Fyrox Visitor (FyroxEngine/Fyrox). Bottom: the main cost note.'
references:
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-core/src/visitor/mod.rs
    lines:
      - 85
      - 106
    sha256: f7a39261a068b3f434afcd8bc2a37b5b7f1eea21febca1bcbeeb6a21e5070bfb
    licence: MIT
    note: CURRENT_VERSION in mod.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-core/src/visitor/mod.rs
    lines:
      - 124
      - 174
    sha256: 7622a35fc1c0698a7c6137d72627723c0cd98b2f233853a8f59ad24c3b06d832
    licence: MIT
    note: BinaryBlob in mod.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-core/src/visitor/mod.rs
    lines:
      - 212
      - 269
    sha256: 61004d882da7b176f8fe21ef0d874982012af08c4a508947d5347fcda2f4c376
    licence: MIT
    note: RegionGuard in mod.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-core/src/visitor/mod.rs
    lines:
      - 413
      - 452
    sha256: 15871e7ceeb6b87d52be8f4e803d2fe2978851deeffd40835438c71719cc781c
    licence: MIT
    note: Visit in mod.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-core/src/visitor/mod.rs
    lines:
      - 587
      - 609
    sha256: 9ae9906ef9b1dcfcc2d414ec8a194916ea4c77cba0d62eb087acab465f18c076
    licence: MIT
    note: find_field in mod.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-core/src/visitor/mod.rs
    lines:
      - 621
      - 673
    sha256: 76b4a193d302884d72482893c62771eca757e03b12beb75a3aa161b1dcf2c5e1
    licence: MIT
    note: enter_region in mod.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-core/src/visitor/mod.rs
    lines:
      - 701
      - 716
    sha256: e3ca95378ddcaaade9f60981e681f3f886a39924a160e83078b64deff6d0f9d6
    licence: MIT
    note: leave_region in mod.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-core/src/visitor/mod.rs
    lines:
      - 755
      - 775
    sha256: d9e816245477ea0f030c71e40e77ba966ba6872811e1ec9027e2ccc6374dfd4f
    licence: MIT
    note: AsciiReader in mod.rs
implementations:
  - id: fyroxengine-fyrox
    variant: Fyrox Visitor
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    tech: Rust
    licence: MIT
    summary: The Fyrox engine's Visitor builds a tree of named nodes holding typed fields; every type implements visit, which writes or reads depending on the visitor's mode, and the tree can be stored as a compact binary or a readable text format with a version header.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 85
          - 106
        sha256: f7a39261a068b3f434afcd8bc2a37b5b7f1eea21febca1bcbeeb6a21e5070bfb
        licence: MIT
        note: CURRENT_VERSION in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 124
          - 174
        sha256: 7622a35fc1c0698a7c6137d72627723c0cd98b2f233853a8f59ad24c3b06d832
        licence: MIT
        note: BinaryBlob in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 212
          - 269
        sha256: 61004d882da7b176f8fe21ef0d874982012af08c4a508947d5347fcda2f4c376
        licence: MIT
        note: RegionGuard in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 413
          - 452
        sha256: 15871e7ceeb6b87d52be8f4e803d2fe2978851deeffd40835438c71719cc781c
        licence: MIT
        note: Visit in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 587
          - 609
        sha256: 9ae9906ef9b1dcfcc2d414ec8a194916ea4c77cba0d62eb087acab465f18c076
        licence: MIT
        note: find_field in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 621
          - 673
        sha256: 76b4a193d302884d72482893c62771eca757e03b12beb75a3aa161b1dcf2c5e1
        licence: MIT
        note: enter_region in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 701
          - 716
        sha256: e3ca95378ddcaaade9f60981e681f3f886a39924a160e83078b64deff6d0f9d6
        licence: MIT
        note: leave_region in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 755
          - 775
        sha256: d9e816245477ea0f030c71e40e77ba966ba6872811e1ec9027e2ccc6374dfd4f
        licence: MIT
        note: AsciiReader in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 810
          - 830
        sha256: de6c54832e67665b02808400e48d6257d7177fc263819f1de2ab37503c4a98db
        licence: MIT
        note: load_from_memory in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 894
          - 907
        sha256: 6bda88ff38e9f3c92ff5b3844a741646da26cc8d7f90976d2e5c303817de6177
        licence: MIT
        note: Weaks in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/mod.rs
        lines:
          - 1079
          - 1136
        sha256: 201e5abda7a06bdb2dec5e96c2e939823fa2fbee1723e4f20338ab5360355866
        licence: MIT
        note: expected_objects in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/reader/binary.rs
        lines:
          - 63
          - 115
        sha256: 6680b8f980aecb0eeb01864b582e79e8b2409192586d772ce6dd5f7e5c564953
        licence: MIT
        note: read_field in binary.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/reader/binary.rs
        lines:
          - 205
          - 240
        sha256: add6808eefc2b1ea1ad923602c90b4f82261312ffd004a014c55b9ba72052b30
        licence: MIT
        note: read_node in binary.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/reader/binary.rs
        lines:
          - 242
          - 270
        sha256: db2ff8aaef7e70d1712fa5937bd5219c088752f070d413a6da6e040c0f6aac52
        licence: MIT
        note: read in binary.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/writer/binary.rs
        lines:
          - 48
          - 93
        sha256: 51b1f71306fe0f6218beb3803b4f2ba53de9101891c59c8d355884c34b742945
        licence: MIT
        note: write_field in binary.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/writer/binary.rs
        lines:
          - 104
          - 123
        sha256: 62cafaafe34ce1f057f94ed0dfcbe2339356071856553aae674264135d1f1726
        licence: MIT
        note: FieldKind in binary.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/writer/binary.rs
        lines:
          - 255
          - 285
        sha256: c3d4a93f69ecf79e17ddaa0e2d3738dbfc041e1339e747979bb6ec2e93faa8de
        licence: MIT
        note: write_node in binary.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/writer/ascii.rs
        lines:
          - 33
          - 63
        sha256: 09e48f37b9306ec3af763e9ea5c43ef0b9e83264ff7f5544a4ae781d2b6d1da9
        licence: MIT
        note: write_field in ascii.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/writer/ascii.rs
        lines:
          - 188
          - 204
        sha256: b9f8954bb355b5c52d964163cc8df0e9904471900f200a7d8a933aef89502b40
        licence: MIT
        note: FieldKind in ascii.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-core/src/visitor/writer/ascii.rs
        lines:
          - 210
          - 260
        sha256: 588e9f32610423650c76f0ee8dfb6da42551eb1d8d2e358417a3a521c2659de5
        licence: MIT
        note: write_node in ascii.rs
related:
  - engine.hot-reload
  - gameplay.dialogue-scripting
  - networking.state-replication
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The game types' runtime layout. The visitor names fields for saving without changing the structs."
  - "Old save files, which must still load: new fields are added under new names with defaults."
---

## Inputs and assumptions

Game objects with fields to save. A decision about which fields are persistent. A storage target (file or memory buffer) and a format version number.

## Reference mechanism

Fyrox's Visitor holds a tree of nodes. Each node has a name, a list of typed fields (integers, floats, vectors, strings, binary blobs and so on) and child nodes. Every saveable type implements visit(name, visitor). Inside, it calls enter_region(name) to get a guard for a child node and then visits each of its fields by name; the guard leaves the region when dropped. The same function is used for both directions: when the visitor is writing, enter_region creates the child (and fails if a sibling with that name already exists) and visiting a field stores its value; when reading, enter_region looks for an existing child with that name (and fails if there is none) and visiting a field finds it by name and copies the value out. Because lookups are by name, a newer build reading an older save can treat a missing field as 'keep the default', and fields that no longer exist are simply ignored. Shared references are handled by giving each shared object an id the first time it is written and writing just the id afterwards, so the graph is restored with sharing intact. The tree is written either as a binary stream (for each field: name length, name bytes, a one-byte type id and the little-endian value; nodes nest their fields and children) or as text for debugging, after a header with a magic string and the format version.

## Data contract

Node: name, fields [{name, kind}], children. Field kinds: tagged union with a one-byte id (u8, i8, u16 ... f64, vectors, matrices, strings, binary blobs). Visitor: reading flag, current node, enter_region(name) returning a guard, find_field(name). Trait: visit(&mut self, name, visitor) -> Result. File: magic, version, root node.

## Implementation sequence

1. Implement a visit function for each saveable type that enters a region and visits fields by name.
2. To save, create a writing visitor, call visit on the root object, then write the tree to binary or text.
3. To load, read the tree, create a reading visitor, construct default objects and call the same visit functions.
4. Treat a missing field as the default where that makes sense, and fail clearly where it does not.
5. Give shared objects ids so references are restored to the same instance.
6. Bump the format version when a change cannot be handled by defaults, and migrate on load.

## Pitfalls and failure modes

Two fields with the same name in one region overwrite or fail; names must be unique per region. Renaming a field silently loses old data unless the old name is also read. Saving raw pointers or handles that depend on allocation order breaks on load; save stable ids. Binary saves from an untrusted source must be bounds-checked before allocating sizes they claim.

## Performance notes

Name lookups make reading slower than a fixed binary layout, but saves are small and infrequent. Binary output is compact; text output is several times larger but diffable. No numbers were measured for this card.

## Test vectors

Writing a region 'Player' with fields hp: u32 = 80 and name: string = 'Ana' and reading it back gives the same values. Reading the same save with a build that added a field 'stamina' leaves stamina at its default. Two references to one shared object load as two references to one instance.

## Alternatives

Fixed binary layouts (memcpy of structs) are fastest but break on any change. Schema-based formats (Protocol Buffers, FlatBuffers) give versioning with generated code. Reflection-driven serde to JSON or RON is convenient in Rust and C# but larger.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: FyroxEngine/Fyrox (MIT), read at the pinned commits above. This card is the registry's own description of that code.

---
id: engine.swiss-table-hash-map
title: Swiss table hash map with SIMD control bytes
summary: An open-addressing hash table with one control byte per slot (empty, deleted or a 7-bit hash tag) in its own array, so a lookup filters 16 slots at once with SIMD and compares keys only on likely matches.
domain: engine
tags:
  - hash-map
  - containers
  - simd
  - open-addressing
  - memory-layout
status: draft
diagram:
  file: swiss-table-hash-map.svg
  alt: "Left, a hash value split into two parts: most of it picks the starting group, 7 bits become the tag. Below, a row of 16 control bytes for one group, some empty (marked E), one deleted (D) and several holding 7-bit tags; the tag 0x35 is broadcast into all 16 lanes, compared, and the matching positions light up as a 16-bit mask. Under that, the slot array with the candidate slots highlighted, and a dotted triangular probe path jumping to the next group by 16, 32 and 48 slots. Right, the find, insert and erase steps."
demo:
  id: swisstable
  animated: true
references:
  - kind: code
    repo: abseil/abseil-cpp
    commit: 6dc8cb17acfd29f4e9af004f86121b000bf742ab
    path: absl/container/internal/raw_hash_set.h
    lines:
      - 109
      - 181
    sha256: 11c0b3ffcb735aec665e5ede397488cfc7142aaddeb8518519a4bde85b92c8a1
    licence: Apache-2.0
    note: Design overview - H1 picks where probing starts, H2 is a 7-bit filter; find checks only slots whose byte equals H2 and stops at a group with an empty slot; insert takes the first empty or deleted slot and grows past 7/8 load; erase leaves a tombstone unless provably safe.
  - kind: code
    repo: abseil/abseil-cpp
    commit: 6dc8cb17acfd29f4e9af004f86121b000bf742ab
    path: absl/container/internal/raw_hash_set.h
    lines:
      - 1067
      - 1083
    sha256: c615e457306f95fe6b5f4e791dc03cfd6f5d6f0dec250ed880c612727e382488
    licence: Apache-2.0
    note: How the hash is split at this revision - H1 is the whole hash and the starting offset comes from its high bits mixed with a per-table seed; H2 is the 7 least significant bits, stored as the control byte of a full slot.
  - kind: code
    repo: abseil/abseil-cpp
    commit: 6dc8cb17acfd29f4e9af004f86121b000bf742ab
    path: absl/container/internal/hashtable_control_bytes.h
    lines:
      - 181
      - 187
    sha256: 049b72031476011aa3b55263bca571521ea683dc39d353e29e7af44681379d33
    licence: Apache-2.0
    note: Control byte values - empty is -128 (1000 0000), deleted is -2 (1111 1110), the end sentinel is -1 (1111 1111); a full slot holds its 0 to 127 tag, so the top bit alone tells full from special.
  - kind: code
    repo: abseil/abseil-cpp
    commit: 6dc8cb17acfd29f4e9af004f86121b000bf742ab
    path: absl/container/internal/hashtable_control_bytes.h
    lines:
      - 274
      - 308
    sha256: b09607fcfd366da862de41ae7627eeb989eeda8ad6f927d428a844ef3dc4a0cb
    licence: Apache-2.0
    note: The SSE2 group - 16 control bytes are loaded at once; Match broadcasts the tag to all lanes, compares for equality and packs the 16 results into a bit mask; MaskEmpty does the same against the empty value.
  - kind: code
    repo: abseil/abseil-cpp
    commit: 6dc8cb17acfd29f4e9af004f86121b000bf742ab
    path: absl/container/internal/raw_hash_set.h
    lines:
      - 2162
      - 2202
    sha256: bb43d367bbe5e62bda3ea5008a1e8b3d64fba688040fc44e84d5a502e54ed1a6
    licence: Apache-2.0
    note: The probe sequence - each step moves on by a growing multiple of the group width (triangular probing, which visits every group when the slot count is a power of two), capped so non-power-of-two tables fall back to reverse linear probing.
  - kind: code
    repo: abseil/abseil-cpp
    commit: 6dc8cb17acfd29f4e9af004f86121b000bf742ab
    path: absl/container/internal/raw_hash_set.h
    lines:
      - 477
      - 497
    sha256: e161aa456fd5f3139392b7fba1375013adef398e213d9af042287e9921764845
    licence: Apache-2.0
    note: Load factor - large tables grow after capacity minus capacity/8 entries (7/8); tables up to 63 slots leave one slot empty, and tables smaller than a group fill completely because they never probe.
  - kind: doc
    title: Abseil, Swiss Tables design notes
    url: https://abseil.io/about/design/swisstables
related:
  - engine.hashed-string-ids
  - engine.generational-slot-map
  - ecs.sparse-set-storage
  - physics.spatial-hash-grid
  - procedural.pcg-random
  - engine.bump-arena-allocator
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Keys with a good hash function and an equality test. Engines use hash maps everywhere: asset lookup by id, entity to component maps, string interning, spatial buckets. A plain chained hash map follows a pointer per entry; a plain open-addressing map compares keys slot by slot. The Swiss table, Abseil's flat_hash_map and its relatives, keeps slots in one flat array and adds a parallel array of one-byte control values so most slots can be ruled out without touching the slot at all.

## Reference mechanism

Each slot has a control byte. Empty is -128 (bit pattern 1000 0000), deleted is -2 (1111 1110) and an end-of-table sentinel is -1 (1111 1111). A full slot stores a 7-bit tag taken from the key's hash, a value from 0 to 127, so the top bit alone separates full slots from the rest. At the cited revision the tag (H2) is the hash's lowest 7 bits, and the starting position comes from the high bits of the hash (H1) mixed with a per-table seed.

Slots are examined in groups. In the SSE2 version a group is 16 slots: the group's 16 control bytes are loaded into one register. To find candidates the tag is copied into all 16 byte lanes, the two registers are compared lane by lane, and the sign bits of the result are packed into a 16-bit mask: each set bit is a slot worth checking. Empty slots are found the same way by comparing against the empty value.

Lookup: start at the group picked by H1, take the match mask, compare the real key only in those slots, and return on equality. If the group contains any empty slot the key cannot be further along, so the search stops. Otherwise move to the next group. The step grows by one group width each time (16, then 32, then 48 slots on), which is triangular probing; for a power-of-two number of slots it visits every group. Tombstones never match a tag and never stop the search.

Insert first runs a lookup. If the key is missing it walks the same probe sequence to the first group with an empty or deleted slot, places the value there and writes the tag. When the table is too full it is resized and every element reinserted. Large tables allow 7/8 of the slots to be filled; tables of up to 63 slots leave one empty; tables smaller than a group fill completely because the whole table is one group. Erase destroys the value and writes a tombstone, unless the group still has an empty slot, in which case no search could have passed through it and the slot can be marked empty again.

The comments estimate the cost of false matches: with k wrong slots seen along a probe, about k/128 share the tag by chance, and since k stays under 32 even at high load, the key comparison runs on a wrong slot less than one time in eight per lookup.

## Data contract

In: key, hash, equality. Storage: a control byte array, ended by the sentinel, and a slot array with one slot per control byte. Out: a pointer or iterator to the slot, or not found. Pointers are invalidated by a rehash.

## Implementation sequence

1. Hash the key; split it into the start offset and the 7-bit tag.
2. Load the 16 control bytes at the current probe position.
3. Compare with the broadcast tag; for each set bit, compare keys; return on a hit.
4. If any byte in the group is empty, report not found.
5. Advance the probe by the next multiple of the group width and repeat.
6. To insert, find the first empty or deleted byte along the same sequence; store the value and its tag; grow first if the load limit is reached.
7. To erase, write deleted, or empty if the group has an empty byte.

## Pitfalls and failure modes

A weak hash defeats it: if the tag bits are not well mixed, many slots share a tag and the filter stops filtering. Heavy erase-and-insert churn fills a table with tombstones, which lengthen probes until a rehash clears them. Iteration order depends on hashes and the per-table seed, so it must not be relied on (and differs between runs). Storing large values inline makes rehashing expensive; store handles or use the node-based variant.

## Performance notes

Most lookups read one 16-byte control group and one slot. The design notes and the comments in the code describe the speed benefit qualitatively; no timings were taken for this card.

## Test vectors

Computed from the cited code. A hash ending in hex 0x...b5 gives the tag 0x35 (the low 7 bits). A group whose bytes start [0x35, empty, 0x07, 0x35, deleted, ...] matched against 0x35 gives a mask with bits 0 and 3 set; the empty mask has bit 1 set, so the lookup ends in this group. Growth limits: capacity 127 allows 112 entries (127 - 127/8 in integer division), capacity 63 allows 62, capacity 7 allows 7. With 64 positions and groups of 16 starting at 0, the probe visits offsets 0, 16, 48 and 32 (96 wrapped), so all four groups.

## Alternatives

Robin Hood hashing keeps probe lengths even by moving entries on insert. Chained hashing (std::unordered_map) keeps pointers stable but follows one per entry. A sparse set or slot map is better when keys are small dense integers such as entity ids.

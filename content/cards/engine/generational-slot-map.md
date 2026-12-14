---
id: engine.generational-slot-map
title: Generational slot map (handles with version counters)
summary: Store game objects in a flat array and hand out keys made of a slot index plus a version number, so a key to a deleted object is detected instead of silently pointing at whatever reused its slot.
domain: engine
tags:
  - handles
  - generational-index
  - free-list
  - entity-ids
  - memory
status: draft
diagram:
  file: generational-slot-map.svg
  alt: "Left, a row of six slots. Slot 0 is a grey sentinel. Occupied slots have odd version numbers and hold a value; vacant slots have even version numbers and are linked into a free list that starts at free_head. A key (index 1, version 1) points at slot 1, which now holds version 3 after a delete and a reuse, so the old key is rejected and the new key (1, 3) is accepted. Right, the slotmap rules: insert takes the free-list head and sets the version to odd, remove bumps the version to even and pushes the slot on the free list, get compares the key's version with the slot's."
demo:
  id: slotmap
  animated: true
references:
  - kind: code
    repo: orlp/slotmap
    commit: eccedefc5e09746944678ddcb854d1d709abb444
    path: src/basic.rs
    lines:
      - 20
      - 46
    sha256: 333ac93fee8add37ba9a4656bae380390aadfeb346835d77836b6c0ac13a647c
    licence: Zlib
    note: Slot layout. A union of the stored value or the next free index, plus a 32-bit version; an even version means vacant, odd means occupied.
  - kind: code
    repo: orlp/slotmap
    commit: eccedefc5e09746944678ddcb854d1d709abb444
    path: src/basic.rs
    lines:
      - 199
      - 216
    sha256: d4e4a95e0dc711eea1c7204112b20bd4a482247f57635cbd5a8ac438cbc4755c
    licence: Zlib
    note: Construction. Slot 0 is a sentinel with version 0 and the free list starts at index 1, so the first real key has index 1.
  - kind: code
    repo: orlp/slotmap
    commit: eccedefc5e09746944678ddcb854d1d709abb444
    path: src/basic.rs
    lines:
      - 436
      - 475
    sha256: 4743c79d91134940e6a6ba2a1db963c01ce97dcec1bb08766a676a0a763cec85
    licence: Zlib
    note: Insert. Reuse the free-list head with version | 1, or push a new slot with version 1; the key is (index, version).
  - kind: code
    repo: orlp/slotmap
    commit: eccedefc5e09746944678ddcb854d1d709abb444
    path: src/basic.rs
    lines:
      - 477
      - 492
    sha256: 281b56798fa7672d29cf184dd18366395a8caa28e5f765f7fc56862f0304abcf
    licence: Zlib
    note: Remove. Take the value out, push the slot on the free list and add 1 to the version (wrapping), which makes it even and kills every old key.
  - kind: code
    repo: orlp/slotmap
    commit: eccedefc5e09746944678ddcb854d1d709abb444
    path: src/basic.rs
    lines:
      - 700
      - 706
    sha256: 1a3ed68c60332a2414f6eeafc429c0cafe7ece1044478191259f22cf95c5b471
    licence: Zlib
    note: Get. Index the slot array and return the value only if the slot's version equals the key's version.
  - kind: code
    repo: orlp/slotmap
    commit: eccedefc5e09746944678ddcb854d1d709abb444
    path: src/lib.rs
    lines:
      - 245
      - 259
    sha256: a9d2c7b5fe4661791dc10bdfa08e3babb6b765f05dda40778440a8073acabda2
    licence: Zlib
    note: KeyData. A 32-bit index and a non-zero 32-bit version; new() forces the version odd.
  - kind: doc
    title: slotmap crate documentation (docs.rs)
    url: https://docs.rs/slotmap/latest/slotmap/
related:
  - ecs.sparse-set-storage
  - ecs.archetype-storage
  - engine.offset-allocator
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

Objects that are created and destroyed often (entities, particles, nodes in a scene or graph) and other code that wants to refer to them without owning them. One thread owns the container, or access is locked. Keys are small plain values that can be copied, stored and sent around freely.

## Reference mechanism

A pointer or a plain array index to an object goes stale when the object is deleted, and worse, it quietly starts pointing at whatever is stored there next. A slot map fixes this by pairing each index with a version number. The crate's documentation describes it as a container with persistent unique keys where insert, remove and access all take constant time, suited to game entities or graph nodes that need safe references without clear ownership.

In `orlp/slotmap` each slot holds either a value or, when empty, the index of the next empty slot, plus a 32-bit version. The version doubles as the occupied flag: odd means a value is present, even means the slot is free. Slot 0 is a sentinel with version 0 and the free list starts at index 1. Insert looks at the free-list head: if it points at an existing slot, it pops it, sets the version to `version | 1` (odd) and stores the value; otherwise it appends a new slot with version 1. The key returned is the pair (index, version). Remove takes the value out, links the slot onto the front of the free list and adds 1 to the version, so it becomes even. Get, contains and remove all start the same way: fetch slot `index` and accept it only if its version equals the key's version. After a remove and a reuse, the slot's version is 2 higher than an old key's, so the old key fails the check instead of reaching the new object.

## Data contract

In: values to store; keys returned by insert. Out: a key (32-bit index, 32-bit odd version) per insert; `get(key)` returns the value or nothing; `remove(key)` returns the value once and nothing after. The slot array only grows; removed slots are reused before new ones are added.

## Implementation sequence

1. Keep an array of slots {value or next_free, version} and a free_head index; put a sentinel at index 0 if you want 0 to mean "no key".
2. Insert: if free_head points at a slot, pop it and set version |= 1; else append a slot with version 1. Return (index, version).
3. Get: bounds-check index, then compare versions; mismatch means the object is gone.
4. Remove: check the key as in get, take the value, set next_free = free_head, free_head = index, version += 1.
5. Store keys in other systems instead of pointers; check them each time you use them.

## Pitfalls and failure modes

Versions wrap: the crate adds 1 with wrapping arithmetic, so after about 2^31 reuses of the same slot an ancient key could match again; that is rarely a practical risk with 32-bit versions but matters if you shrink the version to 8 or 16 bits to pack keys. A key from one map is not valid in another, and nothing in the key says which map it came from. Values live in a sparse array, so iterating skips holes; when you need tight iteration over live values the crate offers a dense variant (`DenseSlotMap`), and the sparse-set card describes another way to keep values packed. Holding a reference into the array across an insert is unsafe in languages where the array can reallocate. Deleting while iterating needs care.

## Performance notes

Every operation is one array index plus a compare, with no hashing and no allocation except when the array grows. The crate states insert, remove and access take O(1) time with low overhead. A key packs into 64 bits (index in the low half, version in the high half in the crate's FFI form), so it is as cheap to store as a pointer. No timings were taken for this card.

## Test vectors

Run against the cited commit on 14 Dec 2026: a new map, insert "a" gives key index 1 version 1, insert "b" gives index 2 version 1. Remove "a" returns it. Insert "c" reuses slot 1 and gets version 3. Now get with the old key (1, 1) returns nothing, get (1, 3) returns "c", and the length is 2. The packed 64-bit forms are 0x100000001 for the old key and 0x300000001 for the new one.

## Alternatives

Raw pointers or indices with manual discipline. Reference counting or weak pointers, which allocate and cost more per access. Hash maps keyed by a growing integer id, which never reuse ids but pay for hashing. Sparse sets (ecs.sparse-set-storage) and archetype tables (ecs.archetype-storage), which many ECS libraries combine with generational entity ids.

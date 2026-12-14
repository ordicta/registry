---
id: ecs.change-detection
title: Change detection with ticks
summary: Stamp each component with the tick it was added and the tick it was last written, and compare those stamps with the tick of a system's previous run, so systems can skip entities that have not changed since they last looked.
domain: ecs
tags:
  - change-detection
  - ticks
  - ecs
  - wraparound
  - query-filters
status: draft
diagram:
  file: change-detection.svg
  alt: Left top, a timeline of world ticks from 8 to 16 with a system's last run at 10 and this run at 15; three components carry changed stamps at 9, 12 and 15, and the two newer than the last run are highlighted as seen. Left bottom, a ring showing the 32-bit counter wrapping, with ages measured backwards from this run, the rule that a stamp is new when its age is less than the last run's age, and the periodic clamp to the maximum age. Right, Bevy's steps from stamping writes to the clamping scan.
demo:
  id: changeticks
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 4d5e1f4335f4fb457019688229cf229ba055eadf
    path: crates/bevy_ecs/src/change_detection/tick.rs
    lines:
      - 53
      - 74
    sha256: 133e4c3aa6dcedd47b84533fdee3395de5ca13a1e01ad7435b6cd7bb075f8d2e
    licence: MIT OR Apache-2.0
    note: is_newer_than - compare ages measured back from this run with wrapping subtraction, clamp both to the maximum age, and call a tick new if it is younger than the system's last run.
  - kind: code
    repo: bevyengine/bevy
    commit: 4d5e1f4335f4fb457019688229cf229ba055eadf
    path: crates/bevy_ecs/src/change_detection/tick.rs
    lines:
      - 294
      - 307
    sha256: b82b8eca905d59fc27372a3a2273930bf6088978838f71fe7c03b62a85f6aa10
    licence: MIT OR Apache-2.0
    note: ComponentTicks - one added tick and one changed tick per component value; is_added and is_changed both use is_newer_than.
  - kind: code
    repo: bevyengine/bevy
    commit: 4d5e1f4335f4fb457019688229cf229ba055eadf
    path: crates/bevy_ecs/src/change_detection/traits.rs
    lines:
      - 494
      - 500
    sha256: f4d2ebad60fc93307112627172cf12f59a1ea44a7f340c8b0be11d887620c7da
    licence: MIT OR Apache-2.0
    note: Taking a mutable reference through the smart pointer marks the value changed, whether or not it is then modified.
  - kind: code
    repo: bevyengine/bevy
    commit: 4d5e1f4335f4fb457019688229cf229ba055eadf
    path: crates/bevy_ecs/src/change_detection/traits.rs
    lines:
      - 446
      - 453
    sha256: 82936bfbdd816161593fe173c6cbe0cb35364083a80ca5c654b53005e303383f
    licence: MIT OR Apache-2.0
    note: set_changed - write this run's tick into the changed stamp and raise the column's summary tick if there is one.
  - kind: code
    repo: bevyengine/bevy
    commit: 4d5e1f4335f4fb457019688229cf229ba055eadf
    path: crates/bevy_ecs/src/change_detection/traits.rs
    lines:
      - 221
      - 233
    sha256: 5791efa862626e6e825090927c3c55e1e3933cee5afa6e674c257a06bbae90b5
    licence: MIT OR Apache-2.0
    note: set_if_neq - compare without triggering detection, and only write and mark changed when the new value differs.
  - kind: code
    repo: bevyengine/bevy
    commit: 4d5e1f4335f4fb457019688229cf229ba055eadf
    path: crates/bevy_ecs/src/query/filter.rs
    lines:
      - 1242
      - 1284
    sha256: ef3413f5662afd947c6fdb8b83821b603e326a8eb008bb298e81c4d27083b0ef
    licence: MIT OR Apache-2.0
    note: The Changed filter - skip a whole table when its summary tick says nothing changed, otherwise test each row's changed tick, for table and sparse-set storage.
  - kind: code
    repo: bevyengine/bevy
    commit: 4d5e1f4335f4fb457019688229cf229ba055eadf
    path: crates/bevy_ecs/src/change_detection/mod.rs
    lines:
      - 15
      - 26
    sha256: 25c60f6e48aefb115a4340a8810fd45c69da0876231301cbdf7d4cc769b591d5
    licence: MIT OR Apache-2.0
    note: The constants - scan every 518,400,000 ticks, and treat anything older than u32::MAX minus twice that (less one) as the maximum age.
  - kind: code
    repo: bevyengine/bevy
    commit: 4d5e1f4335f4fb457019688229cf229ba055eadf
    path: crates/bevy_ecs/src/change_detection/tick.rs
    lines:
      - 77
      - 91
    sha256: 38926c32ff9d26994d45a79a2750a9ab52aaef86c1d11eeec19425dfd40766d7
    licence: MIT OR Apache-2.0
    note: check_tick - a stamp older than the maximum age is moved forward to exactly the maximum age, so its age can never overflow.
  - kind: code
    repo: bevyengine/bevy
    commit: 4d5e1f4335f4fb457019688229cf229ba055eadf
    path: crates/bevy_ecs/src/world/mod.rs
    lines:
      - 3386
      - 3417
    sha256: cfd351cb5f5bd7e4e1774115f5fd9213b6bd13336b727b5d04d1d66d6268395a
    licence: MIT OR Apache-2.0
    note: The world runs the clamping scan over tables, sparse sets, non-send data, entities and schedules once the threshold has passed since the last scan.
  - kind: doc
    title: bevy_ecs API documentation, change_detection module
    url: https://docs.rs/bevy_ecs/latest/bevy_ecs/change_detection/index.html
related:
  - ecs.archetype-storage
  - ecs.sparse-set-storage
  - ecs.system-scheduling
  - networking.state-replication
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

An entity component system (ECS): entities are IDs, components are plain data attached to them, and systems are functions that run over every entity with certain components. Many systems only need to act when something changed: rebuild a mesh when its voxels change, update a transform's children when the parent moves, send a network update when health changes. Checking every value against a saved copy would cost memory and time. Instead the world keeps a counter, the tick, that moves forward as systems run. Each system remembers the tick of its previous run (last run) and is handed the current tick (this run).

## Reference mechanism

Bevy stores two 32-bit stamps next to every component value: the tick when it was added and the tick when it was last changed. Any write through Bevy's mutable smart pointer stamps "changed" with the current system's tick; this happens when the mutable reference is taken, so merely asking to write counts as a change. A helper, set_if_neq, compares first and only writes (and stamps) when the new value is different. A system asks "changed since I last ran?" by comparing stamps, and a Changed query filter keeps only entities whose stamp passes.

The comparison has to survive the counter wrapping around past 2^32. Bevy never compares raw tick values. It measures two ages backwards from this run with wrapping subtraction: the age of the stamp and the age of the system's last run. The stamp is new if it is younger than the last run. Both ages are clamped to a maximum age so results are the same however often clean-up has run. The clean-up is a scan: once 518,400,000 ticks have passed since the previous scan (the source comment works this out as 1,000 ticks per frame at 144 frames per second for an hour), the world walks every stored stamp and moves any stamp older than the maximum age forward to exactly that age. Between scans no age can grow past 2^32, so the wrapping subtraction always gives the true age. A per-column summary tick also records the newest change in a table, so the Changed filter can skip whole tables in which nothing could have changed, without looking at each row.

## Data contract

Per component value: added: u32 and changed: u32 (8 bytes), plus optionally the source location of the last change when that tracking is enabled. Per system: last_run tick. Per world: current change tick and the tick of the last scan. Per table column (for components that have one): a summary tick. Query: is_newer_than(stamp, last_run, this_run) = min(this_run - last_run, MAX) > min(this_run - stamp, MAX), with wrapping subtraction. Constants: CHECK_TICK_THRESHOLD = 518,400,000; MAX_CHANGE_AGE = 2^32 - 1 - (2 x 518,400,000 - 1) = 3,258,167,296.

## Implementation sequence

1. Store added and changed ticks beside each component value, in the same table layout as the data.
2. Give every system run a fresh tick and remember each system's previous tick.
3. Route all writes through a wrapper that stamps "changed" with the current tick (and offer a compare-then-write helper).
4. Compare with wrapping subtraction and ages, never with raw tick values.
5. Filter queries by changed or added stamps; keep a per-table newest-change tick to skip whole tables.
6. Periodically clamp stamps older than the maximum age, before any age can overflow.

## Pitfalls and failure modes

Taking a mutable reference marks the value changed even if nothing is written, so a system that loops with mutable access and writes only sometimes reports every entity as changed; compare first or use set_if_neq. A system does not see its own writes as changes on its next run, because they carry the same tick as its last run, and a stamp equal to the last run does not count as newer. Changes are seen once per system: two different systems each see the same change, but a system that skips a run sees changes from the whole gap. Writes that bypass the wrapper (interior mutability, raw pointers, or Bevy's bypass_change_detection) are invisible unless stamped by hand. A custom store of ticks that the world does not know about must be clamped too, or old stamps will eventually wrap and look new; Bevy fires an event for this. Stamps that reach the maximum age stop counting as changed, which is the intended behaviour for very old data.

## Performance notes

Memory is 8 bytes per component value for the two stamps. A Changed filter still visits every row of a table whose summary tick says something may have changed, doing one subtraction and comparison per row, so it saves work in the system body rather than in the iteration. The summary tick lets whole unchanged tables be skipped. The clamping scan touches every stamp but runs only once per 518,400,000 ticks. No timings were taken for this card.

## Test vectors

Worked from the cited lines on 14 Dec 2026. last_run 10, this_run 15: stamp 12 has age 3 against a last-run age of 5, so it is new; stamp 10 has age 5, not younger than 5, so it is not new; stamp 15 (written this run) has age 0, new. Wraparound: last_run 4,294,967,290, this_run 4 (wrapped), stamp 2: last-run age 4 - 4,294,967,290 wrapping = 10, stamp age 2, so new. Clamping: present tick 4,000,000,000 and stamp 100 give age 3,999,999,900, above MAX_CHANGE_AGE, so the stamp becomes 4,000,000,000 - 3,258,167,296 = 741,832,704.

## Alternatives

Dirty flags per component, cleared by the one system that consumes them (simple, but only one reader can use them). Event queues of changes, which carry what changed but need to be read before they are dropped. Comparing against a saved copy (double buffering), which costs memory but catches every kind of write. Version counters per component type or per chunk, which some engines check before walking a whole chunk.

---
id: engine.hierarchical-timing-wheel
title: Hierarchical timing wheel
summary: Keep thousands of pending timers (cooldowns, respawns, buff expiries, network timeouts) in a few rings of slots grouped by how far away they are, so adding, cancelling and firing a timer costs about the same no matter how many are waiting.
domain: engine
tags:
  - timers
  - scheduling
  - timing-wheel
  - bit-tricks
  - data-structures
status: draft
diagram:
  file: hierarchical-timing-wheel.svg
  alt: "Left, three rings of eight slots drawn as rows of boxes, labelled level 0 (one tick per slot), level 1 (eight ticks per slot) and level 2 (sixty-four ticks per slot). A pointer marks the current time in each row. Timers are dots in slots: near ones sit in level 0, later ones higher up. An arrow shows a level 1 slot being emptied when its time arrives and its timers dropping into exact level 0 slots. Right, the steps tokio follows: pick the level from the highest differing bit, find the next busy slot with a bit mask, cascade or fire."
demo:
  id: timewheel
  animated: true
references:
  - kind: code
    repo: tokio-rs/tokio
    commit: c0187b1b035d88c25f42d1fc3e60011791ad8196
    path: tokio/src/runtime/time/wheel/mod.rs
    lines:
      - 286
      - 299
    sha256: ef521872672266b8a69f5e2094decba966be8fecbaa85e6d8536357e191ffcde
    licence: MIT
    note: Level choice - XOR the current time with the deadline, force the low six bits on, and divide the position of the highest set bit by six. Anything a full top-level rotation or more away is placed in the top level.
  - kind: code
    repo: tokio-rs/tokio
    commit: c0187b1b035d88c25f42d1fc3e60011791ad8196
    path: tokio/src/runtime/time/wheel/level.rs
    lines:
      - 184
      - 186
    sha256: d81eff0b29b4f9a3d94ce15cce25a15ceb42f83b1a5ef6ce6cbd609df4fa165e
    licence: MIT
    note: Slot inside a level - shift the deadline right by six bits per level and keep the low six bits, so each level has 64 slots.
  - kind: code
    repo: tokio-rs/tokio
    commit: c0187b1b035d88c25f42d1fc3e60011791ad8196
    path: tokio/src/runtime/time/wheel/level.rs
    lines:
      - 109
      - 128
    sha256: b614e95f9521bedccee129cf89411aa1dcaa1bccd5f2cfb75ede74be877c30d4
    licence: MIT
    note: Next busy slot - each level keeps a 64-bit mask of non-empty slots; rotating it to start just after the current slot and counting trailing zeros finds the next one without scanning.
  - kind: code
    repo: tokio-rs/tokio
    commit: c0187b1b035d88c25f42d1fc3e60011791ad8196
    path: tokio/src/runtime/time/wheel/level.rs
    lines:
      - 52
      - 107
    sha256: 49f96603f2f9e4422dc83440af8fcdc5614a2f02c2c1b3e8c1a182a252949d41
    licence: MIT
    note: Deadline of that slot - mask the current time down to the start of the level's span and add slot times slot width; a result at or before now can only happen on the top level and means one rotation later.
  - kind: code
    repo: tokio-rs/tokio
    commit: c0187b1b035d88c25f42d1fc3e60011791ad8196
    path: tokio/src/runtime/time/wheel/mod.rs
    lines:
      - 223
      - 261
    sha256: 2ccd8212bcfe5704d6bb2f83108f990c999fb4a6eb863373aad90aaafdfccb46
    licence: MIT
    note: Processing a slot - take the whole list out first, then either mark each entry as fired or re-insert it at the level its own deadline now calls for (the cascade).
  - kind: code
    repo: tokio-rs/tokio
    commit: c0187b1b035d88c25f42d1fc3e60011791ad8196
    path: tokio/src/runtime/time/wheel/mod.rs
    lines:
      - 140
      - 171
    sha256: b6b14d67cf0f50615643870ba887635bc4581594e48c3f48ef214e489c8bf913
    licence: MIT
    note: Advancing - hand out fired entries one at a time; while the earliest busy slot is due, process it and move the wheel's clock to that slot's deadline; otherwise jump the clock straight to now.
  - kind: code
    repo: tokio-rs/tokio
    commit: c0187b1b035d88c25f42d1fc3e60011791ad8196
    path: tokio/src/runtime/time/wheel/mod.rs
    lines:
      - 88
      - 112
    sha256: 32b63e1034236fb25f1e4891dcce7d40a9e25dce4bbc09f6888309860e1f4f93
    licence: MIT
    note: Insert - a deadline at or before the wheel's clock is refused so the caller fires it at once; otherwise it is pushed onto the list of the slot chosen by level and slot.
  - kind: doc
    title: Varghese and Lauck, Hashed and hierarchical timing wheels (SOSP 1987)
    url: https://dl.acm.org/doi/10.1145/41457.37504
  - kind: doc
    title: tokio documentation, the time module
    url: https://docs.rs/tokio/latest/tokio/time/index.html
related:
  - engine.frame-budgeted-work
  - engine.generational-slot-map
  - tooling.fixed-timestep
  - networking.reliable-udp
  - engine.spsc-ring-buffer
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Games are full of things that should happen later: an ability comes off cooldown in 8 seconds, a corpse despawns in 30, a packet is resent if no reply comes in 200 milliseconds, a shop restocks tomorrow. Keeping these in a sorted list or a heap works, but every insert and cancel costs more as the pile grows, and a server with tens of thousands of entities can hold a lot of them. A timing wheel, described by George Varghese and Tony Lauck in 1987, works like a clock face: time is cut into ticks, each slot on the face holds the timers due in that tick, and a hand moves around. One ring only covers a short span, so the hierarchical version stacks several rings: the first counts single ticks, the next counts whole turns of the first, and so on, like the seconds, minutes and hours hands of a clock. Inputs: an integer tick clock (tokio uses milliseconds) and timers with an absolute deadline in ticks. Assumption: firing a timer up to one tick late is acceptable.

## Reference mechanism

tokio's wheel has six levels of 64 slots. A slot on level L spans 64 to the power L ticks, so level 0 covers 64 ms in 1 ms steps and level 5 covers roughly two years. Each slot is an intrusive linked list (the list links live inside the timer itself, so no allocation happens), and each level keeps a 64-bit mask with one bit per non-empty slot.

To insert, tokio compares the deadline with the wheel's own clock (elapsed). It XORs the two, which leaves set bits only where they differ, forces the bottom six bits on so the answer is never below level 0, and takes the index of the highest set bit divided by six. That is the level of the coarsest digit, in base 64, where now and the deadline disagree. Inside that level the slot is the deadline's own base-64 digit for that level (shift right by six times the level, keep six bits). Deadlines at or before the clock are rejected so the caller can fire them straight away.

To find what happens next, each level rotates its mask so that the slot after the current one comes first and counts trailing zeros, which gives the next busy slot in a couple of instructions. The slot's deadline is the start of the current span on that level plus the slot index times the slot width. Levels are checked from the bottom, and the first that has anything is the earliest, because a timer only sits on a higher level when it differs from now in a higher digit.

When the clock reaches a slot's deadline, tokio takes the entire list out of the slot and clears its bit before touching any entry. Each entry is then either marked as fired (its deadline has arrived) or re-inserted using its own deadline and the slot's deadline as the new "now", which drops it to a lower level with a finer slot. This step is the cascade. Taking the list first matters on the top level, where far-future timers wrap around and may go straight back into the same slot. Polling repeats this until no busy slot is due, then moves the clock to the requested time. Cancelling a timer looks up its level and slot the same way and unlinks it, clearing the slot's bit if it became empty.

## Data contract

Clock: a monotonically increasing integer tick count that the wheel never moves backwards. Timer: an absolute deadline in ticks plus list links and a state flag. Wheel: levels x slots lists plus one occupancy mask per level, with the slot count a power of two equal to the mask width. Guarantees: a timer fires no earlier than its deadline; it fires during the first poll whose time is at or after its deadline; insert and cancel do not depend on how many timers are stored; a timer moves down at most once per level before it fires.

## Implementation sequence

1. Choose the tick (1 ms, or one simulation step for gameplay timers) and the bits per level (6 gives 64 slots and a 64-bit mask).
2. level = index of highest set bit of ((now XOR deadline) OR (slots - 1)) divided by bits per level, capped at the top level.
3. slot = (deadline >> (bits x level)) AND (slots - 1). Push the timer onto that list and set the bit.
4. Next deadline: for each level from 0, rotate its mask to start after the current slot, count trailing zeros, and convert slot back to a time. Stop at the first level with an answer.
5. Poll(now): while the next deadline is at or before now, empty that slot, fire entries that are due and re-insert the rest, then set the clock to that deadline. Finally set the clock to now.
6. Cancel: recompute level and slot from the stored deadline, unlink, clear the bit if the list is empty.

## Pitfalls and failure modes

Computing the level from the time the timer was created, not from the wheel's current clock, files timers in the wrong slot. The wheel's clock is not the wall clock: if the game pauses, decide whether timers should freeze (feed game time) or keep running (feed real time). Timers further away than one rotation of the top level wrap around; tokio caps the level and relies on the fired check to send early wakeups back in. Processing entries while still iterating the slot list can loop forever when an entry is re-inserted into the same slot. Rescheduling a timer must cancel it from its old slot first, because the slot is derived from the deadline. Resolution is one tick: timers due in the same tick fire in list order, not deadline order, so do not rely on ordering within a tick.

## Performance notes

Insert, cancel and the next-deadline query are constant time: a few shifts, an XOR, a leading-zero and a trailing-zero count, plus a level loop bounded by the number of levels (six in tokio). A timer is touched at most once per level as it cascades down. Idle time is skipped in one jump because the masks reveal the next busy slot directly. Memory is fixed at levels x slots list heads regardless of load. No timings were taken for this card.

## Test vectors

Worked by hand from tokio's formulas (6 bits, 64 slots). Clock 0, deadline 10: 10 OR 63 = 63, highest bit 5, level 0, slot 10. Clock 0, deadline 100: 100 OR 63 = 127, highest bit 6, level 1, slot 100 >> 6 = 1. Clock 0, deadline 5000: 5000 OR 63 has highest bit 12, level 2, slot 5000 >> 12 = 1. Clock 64, deadline 100: 64 XOR 100 = 36, OR 63 = 63, level 0, slot 100 AND 63 = 36, so the timer filed on level 1 earlier now drops to level 0 slot 36 when the level 1 slot starting at 64 is processed.

## Alternatives

A binary heap (priority queue) is simpler and orders timers exactly, at a cost that grows with the logarithm of the count; it is fine for hundreds of timers. A single flat wheel with a round counter per timer (the hashed wheel) is simple but must visit every slot and decrement counters. Sorting events by time in a frame-budgeted queue suits gameplay scripts with few timers. Storing an expiry time on each component and scanning them every frame is the easiest approach and costs one check per entity per frame.

---
id: ecs.double-buffered-messages
title: Double-buffered event messages
summary: Keep each message type in two buffers that swap once per frame, with a per-reader counter of how far it has read, so many systems can read the same events without consuming them and old events drop after two frames.
domain: ecs
tags:
  - events
  - messages
  - double-buffering
  - systems
  - bevy
status: draft
diagram:
  file: double-buffered-messages.svg
  alt: "Left, three frames in a row. In each frame, writers append numbered messages to buffer B while buffer A still holds the previous frame's messages; at the frame boundary the two buffers swap, and the one that becomes B is emptied. Two readers are drawn as pointers into the running message numbers: one reads every frame and sees every message, one reads every third frame and finds that the oldest messages have already been dropped. Right, the steps Bevy runs for writing, reading and updating."
demo:
  id: dbmsg
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_ecs/src/message/messages.rs
    lines:
      - 72
      - 80
    sha256: 64233e984567a7b1749edf0163dc7837eacdd14b352dd1c3ef70f6bbbce07f20
    licence: MIT OR Apache-2.0
    note: The documented contract - two buffers swapped on every update; readers read both; a reader that reads at least once per update never misses a message, and one that waits two updates misses everything older.
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_ecs/src/message/messages.rs
    lines:
      - 130
      - 148
    sha256: 467b4d67b5510ca5cdf93cecdb6bd5cf9065c37aa187ea9da01be8923ba15f0b
    licence: MIT OR Apache-2.0
    note: Writing - the message gets the running message count as its id, is pushed onto the newer buffer (messages_b), and the count goes up by one.
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_ecs/src/message/messages.rs
    lines:
      - 227
      - 235
    sha256: d56a4f3e00dc8e4cb3193ad66c39b0e44aa6e9c549505aa2e200b8e7921cc435
    licence: MIT OR Apache-2.0
    note: The per-frame update - swap the two buffers, clear the one that is now the newer buffer and set its start id to the current count, so the older buffer always ends exactly where the newer one starts.
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_ecs/src/message/iterators.rs
    lines:
      - 54
      - 76
    sha256: 2c6929a6b7be1bc4e9dd2964e2e85290e123b2d713b9f5861cad4b0a63a18ad3
    licence: MIT OR Apache-2.0
    note: Reading - from the reader's last seen count, work out where to start in each buffer (saturating at 0), take the unread tail of the older buffer then the newer one, and move the reader's counter forward.
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_ecs/src/message/messages.rs
    lines:
      - 304
      - 324
    sha256: 90b3b05123e5e098469db9fe3edf2d2d5c763402901196bb510ab6bff86ba873
    licence: MIT OR Apache-2.0
    note: Looking up a message by id - ids below the oldest buffer's start are gone; otherwise the id picks the buffer by comparing with the newer buffer's start, and the index is the id minus that buffer's start.
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_ecs/src/message/update.rs
    lines:
      - 27
      - 41
    sha256: d39e53141cffd1bb31639e13b56ff9edda400815c3b40186048c977b7c101483
    licence: MIT OR Apache-2.0
    note: The system that updates every registered message type, then, unless it is set to always update, waits for the next fixed-update signal before running again.
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_time/src/lib.rs
    lines:
      - 102
      - 106
    sha256: 124d7724ba5832a6321f4d57d88297d3344c1843f6cbe4bd486c6d2385436f62
    licence: MIT OR Apache-2.0
    note: With the time plugin, the fixed-update loop signals the message update and the registry starts in the waiting state, so messages are kept until fixed-timestep systems have had a chance to see them.
  - kind: doc
    title: Bevy API documentation, Messages (bevy::ecs::message)
    url: https://docs.rs/bevy/latest/bevy/ecs/message/struct.Messages.html
  - kind: doc
    title: Bevy example, ecs/message.rs (at the pinned commit)
    url: https://github.com/bevyengine/bevy/blob/a4caf9f0a0975d18427011840ffe9dd5792e4459/examples/ecs/message.rs
  - kind: doc
    title: Bevy migration guide 0.16 to 0.17 (the Event to Message rename)
    url: https://bevy.org/learn/migration-guides/0-16-to-0-17/
related:
  - ecs.deferred-command-queues
  - ecs.change-detection
  - ecs.system-scheduling
  - tooling.fixed-timestep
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

Game systems need to tell each other that something happened: a hit landed, a door opened, the player pressed jump. Calling the listeners directly couples the systems and makes the order of calls matter. A shared queue that the first reader drains leaves nothing for the second reader. Bevy's messages (called events in versions before 0.17) solve this with a buffer per message type that every interested system can read on its own schedule, and that cleans itself up without anyone deciding who reads last. Inputs: the message types, the writers and readers (systems), and one update point per frame. It assumes readers run at least once every frame or so; it is not a durable log.

## Reference mechanism

Bevy stores each message type in a Messages resource with two sequences, A (older) and B (newer), plus a running count of messages ever written. Writing stamps the message with the current count as its id, pushes it onto B and increments the count. Each sequence remembers the id of its first message, and the code keeps the invariant that A's start plus A's length equals B's start, so the two buffers together hold one unbroken run of ids.

Readers do not remove anything. A reader is just a cursor holding the count it had reached. To read, it works out an index into each buffer by subtracting that buffer's start id from its own count (clamped at zero), takes whatever is left of A and then of B, oldest first, and sets its count to the total. Any number of readers can do this independently; each sees each message once.

Once per frame an update system calls update on every registered message type: swap A and B, clear the new B and set its start to the current count. Messages written during a frame therefore survive the next swap in A and disappear at the one after. The documentation states the contract that follows: a reader that runs at least once per update never misses a message, one that runs once in two updates may see some, and one that waits longer than two updates loses the older ones. A reader can ask how many it missed (the oldest stored id minus its count). With the time plugin, the update is also held back until a fixed-timestep step has run, so systems in the fixed loop, which may not run every frame, still see messages written in between.

## Data contract

Per message type: two growable arrays of (id, message) with a start id each, and a total count (a machine-sized integer that never resets). Per reader: one integer, the last count read. Lookup by id: below A's start means dropped; below B's start means A at index id - A.start; otherwise B at id - B.start. Writers need exclusive access to the buffer for a moment; readers only shared access, so many readers can run in parallel.

## Implementation sequence

1. Give each message type a resource with buffers A and B, their start ids, and a running count.
2. write(m): push (count, m) onto B; count += 1.
3. A reader holds last; read(): start in A at max(0, last - A.start), in B at max(0, last - B.start); yield A's tail then B's tail; last = count.
4. Once per frame (or once per fixed step that consumes messages), swap A and B, clear B, set B.start = count.
5. Register an update for every message type so none grows forever.
6. Optionally report missed = max(0, A.start - last) so a slow reader can log what it lost.
7. For messages that must not be dropped, keep a reader that runs every frame or use a different structure.

## Pitfalls and failure modes

A system that only runs sometimes (behind a run condition, in a state, or every few frames) silently misses messages: in a test with 26 messages over 10 frames, a reader running every third frame got 15 by the end of the run and was told it had missed 7. Systems ordered before the writer in the same frame see the message one frame later, which adds a frame of latency to chains of reactions. If nothing calls update, the buffers grow without limit. Messages are copied into the buffer, so large payloads should be handles or ids. Because ids are global counts, a reader created late still sees whatever is stored (up to two frames' worth), which can surprise code that expected to start fresh; clear the cursor first. Messages are not ordered across different message types.

## Performance notes

Writes are an array push; reads are two slices and a counter update with no locking between readers; the update is a swap and a clear (the arrays keep their capacity). In a JavaScript model of the same structure, one million messages written in batches of 100 per frame and read by one reader took about 24 ms in Node.js on a server CPU. Memory is bounded by about two frames of messages per type when the update runs.

## Test vectors

JavaScript model of the Bevy logic, run on 15 Dec 2026, writing 3, 2, 4, 1, 5, 2, 3, 0, 2 and 4 messages in frames 0 to 9 and updating at the end of each frame. Stored counts at each frame's read point: 3, 5, 6, 5, 6, 7, 5, 3, 2, 6; start ids of A and B at frame 4's read: 9 and 10. A reader every frame receives all 26. A reader in frames 2, 5 and 8 receives 15 and reports 7 missed (the last 4 are still unread at the end). A new reader after one update sees both messages x and y; after two more updates it sees none, and the oldest stored id is 2.

## Alternatives

Observers or callbacks that run immediately when an event is triggered (Bevy has these too, for entity events): no frame delay, but the handler runs inside the trigger. A single queue drained by one consumer: simplest when only one system cares. A ring buffer with per-reader cursors and fixed capacity: no allocation, but readers that fall a full lap behind lose data (see the ring buffer card). Change detection on components when the "event" is really "this value changed" (see that card). A durable event log with acknowledgements for networking or saves, where nothing may be dropped.

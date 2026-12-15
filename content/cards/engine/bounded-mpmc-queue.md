---
id: engine.bounded-mpmc-queue
title: Bounded MPMC queue with per-slot stamps
summary: Share a fixed ring of slots between many producer and many consumer threads by giving every slot a stamp that says whose turn it is, so each push or pop needs one compare-and-swap on the tail or head and never a lock.
domain: engine
tags:
  - concurrency
  - lock-free
  - queues
  - atomics
  - job-system
status: draft
diagram:
  file: bounded-mpmc-queue.svg
  alt: Left, a ring of four slots drawn as a row, each with a value box and a stamp number underneath. Head and tail are drawn as counters made of a lap number and an index. A producer whose tail equals the slot's stamp claims the slot with a compare-and-swap on the tail, writes the value, then sets the stamp to tail plus one. A consumer whose head plus one equals the stamp claims it with a compare-and-swap on the head, reads the value, then sets the stamp to head plus one lap. Right, the steps crossbeam's ArrayQueue follows for push and pop, including how it detects full and empty.
demo:
  id: mpmc
  animated: true
references:
  - kind: code
    repo: crossbeam-rs/crossbeam
    commit: 58a39b3e30e02871ac32a0f66969a9af8b2cf8d4
    path: crossbeam-queue/src/array_queue.rs
    lines:
      - 5
      - 8
    sha256: e90c2f2b228783610a79e6da24fc15b75a4b48a4956e3e0a8b0bdbaf020aebf1
    licence: MIT OR Apache-2.0
    note: Credits the design to Dmitry Vyukov's bounded MPMC queue and links his write-up.
  - kind: code
    repo: crossbeam-rs/crossbeam
    commit: 58a39b3e30e02871ac32a0f66969a9af8b2cf8d4
    path: crossbeam-queue/src/array_queue.rs
    lines:
      - 113
      - 145
    sha256: 8f568e75f979d5eec8cf08716137103baf8bfe50a8ca31e8468aec022ed43baf
    licence: MIT OR Apache-2.0
    note: Construction - head and tail start at 0, slot i gets stamp i, and one lap is the smallest power of two above the capacity, so a counter packs a lap number above an index; head and tail are padded onto separate cache lines.
  - kind: code
    repo: crossbeam-rs/crossbeam
    commit: 58a39b3e30e02871ac32a0f66969a9af8b2cf8d4
    path: crossbeam-queue/src/array_queue.rs
    lines:
      - 147
      - 207
    sha256: f31bf81476f51dceb37bb423def5863bbe828882b2d43c7e0dc89349b6c2d1f2
    licence: MIT OR Apache-2.0
    note: Push - split the tail into index and lap, work out the next tail (index + 1, or index 0 of the next lap), and if the slot's stamp equals the tail, compare-and-swap the tail, write the value and set the stamp to tail + 1; if the stamp is a lap behind, check for full; otherwise back off and retry.
  - kind: code
    repo: crossbeam-rs/crossbeam
    commit: 58a39b3e30e02871ac32a0f66969a9af8b2cf8d4
    path: crossbeam-queue/src/array_queue.rs
    lines:
      - 223
      - 235
    sha256: 2ccbbf2e1f82db77bcb6eb2e95c54f19c150e9e781d136536afc3a5c3502248b
    licence: MIT OR Apache-2.0
    note: The full check used by push - the queue is full when the head plus one lap equals the tail, and the value is handed back to the caller.
  - kind: code
    repo: crossbeam-rs/crossbeam
    commit: 58a39b3e30e02871ac32a0f66969a9af8b2cf8d4
    path: crossbeam-queue/src/array_queue.rs
    lines:
      - 338
      - 400
    sha256: 776e8c928f04d7efa92879a821b30d540db710de07ceb675b0416b56613c23a1
    licence: MIT OR Apache-2.0
    note: Pop - if the slot's stamp is head + 1 the slot holds a value, so compare-and-swap the head, read the value and set the stamp to head + one lap (free for the producer one lap later); if the stamp equals the head and the tail equals the head, the queue is empty.
  - kind: doc
    title: Dmitry Vyukov, Bounded MPMC queue (1024cores, archived copy of 30 Dec 2019)
    url: https://web.archive.org/web/20191230132848/http://www.1024cores.net:80/home/lock-free-algorithms/queues/bounded-mpmc-queue
  - kind: doc
    title: crossbeam-queue API documentation, ArrayQueue
    url: https://docs.rs/crossbeam-queue/latest/crossbeam_queue/struct.ArrayQueue.html
related:
  - engine.spsc-ring-buffer
  - tooling.job-system
  - engine.bump-arena-allocator
  - ecs.deferred-command-queues
  - engine.frame-budgeted-work
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Engines pass work between threads all the time: a job system hands tasks to workers, worker threads send finished results back, audio and streaming threads post requests. When several threads put items in and several take them out, a queue guarded by a mutex works but makes every thread wait for every other. Dmitry Vyukov's bounded multi-producer multi-consumer (MPMC) queue, which Rust's crossbeam implements as ArrayQueue, replaces the lock with one atomic compare-and-swap per operation on a fixed array. Inputs: the capacity (fixed at creation), the item type, and any number of producer and consumer threads. It assumes a fixed upper bound on items in flight is acceptable: a full queue rejects the push instead of growing.

## Reference mechanism

The queue is an array of slots plus two counters, head (next to pop) and tail (next to push), kept on separate cache lines so producers and consumers do not fight over the same cache line. Each counter packs two numbers: an index into the array in the low bits and a lap number above them; one lap is the smallest power of two larger than the capacity. Every slot also has its own stamp, an atomic counter in the same format, which starts at the slot's own index.

The stamp says whose turn the slot is. A producer reads the tail, finds the slot at its index and loads that slot's stamp. If the stamp equals the tail, the slot is free for exactly this position, so the producer tries to move the tail forward (to index + 1, or to index 0 of the next lap at the end of the array) with a compare-and-swap. If that wins, it owns the slot: it writes the value and then stores tail + 1 into the stamp, which tells consumers the value is ready. If the stamp is one lap behind, the slot still holds an item from the previous lap, and the producer checks whether the head is a full lap behind the tail; if so the queue is full and the value is handed back. Any other stamp means another thread is halfway through this slot, so the producer backs off briefly and reloads the tail.

A consumer mirrors this. It loads the head and the slot's stamp; if the stamp is head + 1, a value is ready, so it moves the head forward with a compare-and-swap, reads the value and stores head + one lap into the stamp, which makes the slot free for the producer that arrives one lap later. If the stamp equals the head, no value has been written yet, and if the tail also equals the head the queue is empty. Vyukov's write-up notes that it is not lock-free in the formal sense, only free of mutexes: in practice a thread stalled between its compare-and-swap and its stamp store holds up the threads waiting on that slot. It needs no allocation during use and one compare-and-swap per operation.

## Data contract

An array of capacity slots, each an atomic stamp plus storage for one item. Two atomic counters, head and tail, each padded to its own cache line. one_lap = next power of two above capacity; index = counter AND (one_lap - 1); lap = counter AND NOT (one_lap - 1). Stamps: slot i starts at i; after a push at position t it is t + 1; after a pop at position h it is h + one_lap. push returns success or gives the item back when full; pop returns an item or nothing when empty. Items from one producer come out in the order they went in when there is one consumer.

## Implementation sequence

1. Allocate capacity slots; set slot i's stamp to i; head = tail = 0; one_lap = next power of two above capacity.
2. push: load tail; index and lap from it; next = index + 1 < capacity ? tail + 1 : lap + one_lap.
3. Load the slot's stamp (acquire). If stamp == tail, compare-and-swap tail to next; on success write the item, then store stamp = tail + 1 (release) and return.
4. If stamp + one_lap == tail + 1, load head; if head + one_lap == tail, return full; otherwise reload tail and retry.
5. Otherwise spin or yield briefly and reload tail.
6. pop: load head; load the slot's stamp. If stamp == head + 1, compare-and-swap head to the next position; on success read the item, store stamp = head + one_lap (release) and return it.
7. If stamp == head, load tail; if tail == head, return empty; otherwise retry. Otherwise back off and retry.
8. Back off with a few spins, then a thread yield, so waiting threads do not burn a core.

## Pitfalls and failure modes

Writing the item before winning the compare-and-swap lets two producers write the same slot. Publishing the stamp before the item is written (or with relaxed ordering) lets a consumer read garbage; the stamp store must be a release and the stamp load an acquire. A thread descheduled between its compare-and-swap and its stamp store makes others spin on that slot, which is why this queue is not strictly lock-free; with more threads than cores, back off to yielding. Capacity has to be chosen up front: a full queue rejects work, so callers need a fallback (run the job inline, drop it, or wait). Head and tail on the same cache line, or slots packed tightly, cause false sharing that can cost more than the lock it replaced. Order across producers is not defined, and with several consumers items can finish in a different order than they were popped.

## Performance notes

One compare-and-swap, one acquire load and one release store per operation, and no allocation after creation. Vyukov reported about 75 cycles per enqueue or dequeue on his dual-core laptop in a synthetic multi-threaded benchmark (a figure from his write-up, not measured here). Contention on the single head or tail counter is the limit when many threads hammer the queue; sharding into several queues or giving each worker a local deque reduces it. The step-by-step JavaScript model used for this card's tests ran 8000 items through 4 producers and 4 consumers in 143,991 interleaved steps; that is a correctness check, not a speed measurement.

## Test vectors

JavaScript model of the crossbeam logic, run on 15 Dec 2026. Capacity 3 gives one_lap 4 and starting stamps 0, 1, 2. Pushing a, b, c: tail goes 1, 2, then 4 (lap 1, index 0) and stamps become 1, 2, 3; pushing d then reports full. Popping returns a, head becomes 1 and slot 0's stamp becomes 4; d can now be pushed (tail 5, stamps 5, 2, 3). Popping three more returns b, c, d with head 2, 4, 5 and final stamps 8, 5, 6; the next pop reports empty. With random interleaving of every atomic step: 4 producers and 4 consumers at capacity 8 delivered all 8000 items exactly once (10 pushes saw full and retried); 2 producers and 1 consumer at capacity 3 delivered 6000 items exactly once with each producer's items in order.

## Alternatives

A mutex around a ring buffer or deque: simpler and fine at low contention. A single-producer single-consumer ring (see that card): no compare-and-swap at all when the roles are fixed. Unbounded linked or segmented queues (crossbeam's SegQueue, the Michael-Scott queue): never full, but allocate. Work-stealing deques per worker (Chase-Lev), as job systems use: the owner pushes and pops without contention and only thieves compete (see the job system card). Per-thread buffers merged at a sync point (see the deferred command queues card) when ordering can wait until the end of the frame.

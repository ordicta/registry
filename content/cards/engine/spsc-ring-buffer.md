---
id: engine.spsc-ring-buffer
title: Single-producer single-consumer ring buffer
summary: Pass messages between exactly two threads, such as the game and audio threads, through a fixed array with one write index and one read index, no locks, and each side caching the other's index to cut cache traffic.
domain: engine
tags:
  - threading
  - lock-free
  - queue
  - audio-thread
  - cache-lines
status: draft
diagram:
  file: spsc-ring-buffer.svg
  alt: "Left, a ring of eight slots, filled from the read index to just before the write index; one slot always stays empty so read equal to write means empty. Two boxes show each side's cache line: the producer's write index with a cached read index, the consumer's read index with a cached write index. Right, the rigtorp steps: write the slot, then publish the write index with a release store; reload the other side's index with an acquire load only when the cached copy says full or empty."
demo:
  id: spsc
  animated: true
references:
  - kind: code
    repo: rigtorp/SPSCQueue
    commit: cd49c7cb430fbb298d981c1793c0d46348c4c9d5
    path: include/rigtorp/SPSCQueue.h
    lines:
      - 64
      - 98
    sha256: d3864a069bd3d5e5327e5126d8bdd7a408e865f5aa979e8b5ea8d469441478cb
    licence: MIT
    note: Constructor. Capacity at least 1, plus one slack slot so full and empty can be told apart; the slot array is padded at both ends against false sharing.
  - kind: code
    repo: rigtorp/SPSCQueue
    commit: cd49c7cb430fbb298d981c1793c0d46348c4c9d5
    path: include/rigtorp/SPSCQueue.h
    lines:
      - 142
      - 164
    sha256: 3855ca54c2c0443bfe7a213845f7740688163f5222d45c5e725cd9dfbbfb3eaf
    licence: MIT
    note: try_emplace. Next index wraps at capacity; if it equals the cached read index, reload readIdx_ (acquire) and give up if still full; construct the item, then store the new write index with release.
  - kind: code
    repo: rigtorp/SPSCQueue
    commit: cd49c7cb430fbb298d981c1793c0d46348c4c9d5
    path: include/rigtorp/SPSCQueue.h
    lines:
      - 215
      - 241
    sha256: 103b84c75a43ef41e615d788f7212569018244910cb71f04a5ccd4cc02c29249
    licence: MIT
    note: front and pop. Reload writeIdx_ (acquire) only when the cached copy says empty; pop destroys the item, wraps the read index and stores it with release.
  - kind: code
    repo: rigtorp/SPSCQueue
    commit: cd49c7cb430fbb298d981c1793c0d46348c4c9d5
    path: include/rigtorp/SPSCQueue.h
    lines:
      - 326
      - 377
    sha256: ae5ea343d629169fae6a5e9432ea943765b37f756999b3f794179646f97b195b
    licence: MIT
    note: Layout. False-sharing range 128 bytes on x86-64 and AArch64; the two shared atomic indices and each side's private copies live on separate aligned lines.
  - kind: doc
    title: Rigtorp, Optimizing a ring buffer for throughput
    url: https://rigtorp.se/ringbuffer/
  - kind: doc
    title: SPSCQueue README at the cited commit (cached indices, benchmarks)
    url: https://github.com/rigtorp/SPSCQueue/blob/cd49c7cb430fbb298d981c1793c0d46348c4c9d5/README.md
related:
  - tooling.job-system
  - audio.lookahead-scheduling
  - audio.node-graph-mixing
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

Exactly one thread that pushes and exactly one that pops, fixed in advance. Typical game uses: game thread to audio callback (play this sound, change this parameter), main thread to render thread command lists, a loader thread handing finished assets back, and log or telemetry streams. Items are small or are handles to bigger data. The capacity is fixed at creation.

## Reference mechanism

A ring buffer is an array used in a circle: the producer writes at a write index and moves it forward, the consumer reads at a read index and moves it forward, and both wrap to 0 at the end. With only one writer and one reader, each index has a single owner, so no locks or compare-and-swap loops are needed: each side just stores its own index and loads the other's. rigtorp's queue documents its non-blocking operations as wait-free when the underlying atomic loads and stores are.

The constructor adds one slack slot to the requested capacity. That keeps one slot always empty, so "read index equals write index" means empty and "next write index equals read index" means full. `try_emplace` computes the next write index, wrapping at the capacity. It first compares it with its private cached copy of the read index; only if that says full does it load the real read index with acquire ordering, and it fails if the queue is still full. Then it constructs the item in the slot and publishes the new write index with a release store, so the consumer cannot see the index before it can see the item. `front` does the mirror image: it compares the read index with a cached copy of the write index and reloads the real one (acquire) only when the cache says empty. `pop` destroys the item, advances the read index and publishes it with release. The two shared atomics, and each side's private index and cached copy, are placed on separate cache-line-sized blocks (128 bytes on x86-64 and AArch64) and the slot array is padded at both ends. The README explains why the caching helps: without it, every operation reads the other side's index and pulls that cache line back and forth between cores; with it, many reads or writes complete before the other side's line is touched again.

## Data contract

Construct with a capacity; actual capacity is reported by `capacity()`. Producer only: `push` (spins while full), `try_push` (returns false when full). Consumer only: `front` (pointer or null), `pop`, `try_pop`. `size()` and `empty()` may be called from any thread but are only a snapshot. Items come out in the order they went in.

## Implementation sequence

1. Allocate capacity + 1 slots; keep writeIdx and readIdx as atomics on separate cache lines.
2. Producer keeps a private readIdxCache; consumer keeps a private writeIdxCache.
3. Push: next = write + 1 (wrap). If next == readIdxCache, reload readIdx (acquire); still equal means full. Write the slot, then store writeIdx = next (release).
4. Pop: if read == writeIdxCache, reload writeIdx (acquire); still equal means empty. Read the slot, then store readIdx = read + 1 wrapped (release).
5. Decide what the producer does when full: drop, overwrite policy, or wait. The audio thread must never wait.

## Pitfalls and failure modes

It is only safe with one producer and one consumer; a second producer corrupts it silently, so use a multi-producer queue or one ring per producer. Getting the memory ordering wrong (relaxed stores, or publishing the index before writing the item) can appear to work on x86 in testing and then fail on ARM phones and Apple silicon, which reorder memory more freely. Blocking `push` spins while full, which is unacceptable on a real-time audio thread; use `try_push`. Pushing objects that allocate or free memory moves that cost onto the consumer thread when it destroys them. `size()` reads both indices separately, so it can be stale. Placing the indices next to each other in memory causes false sharing and throws away most of the speed. Capacity must cover the worst burst, since there is no growth.

## Performance notes

The README reports median results on an AMD Ryzen 7 8745HS with two threads pinned to separate physical cores sharing L3: 717.3 million operations per second decoupled, 219.3 million bounded, and round trips of 91 ns warm and 142 ns cold. Each push or pop is a slot write or read plus one release store, with an acquire load only when the cached index runs out. No timings were taken for this card.

## Test vectors

The queue at the cited commit, compiled and run on 14 Dec 2026: created with capacity 4, `capacity()` reports 4. try_push of 0, 1, 2 and 3 succeeds, and try_push of 4 fails because the queue is full. size() is 4 and front() is 0. After one pop, size() is 3, try_push of 5 succeeds and size() is 4 again.

## Alternatives

A mutex-protected queue, simpler and fine at low message rates but able to block the real-time side. Multi-producer queues when several threads send to one consumer. Double-buffered command lists swapped once per frame, common between game and render threads. Job systems (tooling.job-system) for spreading work across many threads rather than streaming between two.

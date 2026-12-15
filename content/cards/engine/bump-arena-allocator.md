---
id: engine.bump-arena-allocator
title: Bump arena allocation with chunk growth and mass reset
summary: Make thousands of short-lived allocations per frame nearly free by handing out memory from a block with a single moving pointer, growing by chaining bigger blocks when one fills, and freeing everything at once by moving the pointer back.
domain: engine
tags:
  - memory
  - allocator
  - arena
  - frame-allocator
  - performance
status: draft
diagram:
  file: bump-arena-allocator.svg
  alt: Left top, a 448-byte chunk as a long bar with its footer at the right end. Allocations of 10, 8, 4 and 100 bytes fill it from the right, with small padding gaps where the pointer was rounded down to an alignment. The bump pointer sits at offset 304 with free space to its left, and a 400-byte request does not fit. Left bottom, a new chunk twice the size linked in front of the old one, then after reset only the newest chunk, with its pointer back at the end. Right, the steps of bumpalo.
demo:
  id: bumparena
  animated: true
references:
  - kind: code
    repo: fitzgen/bumpalo
    commit: 0e6b2b525c00c2b3768eb2aa12bbfded9bb77ce2
    path: src/lib.rs
    lines:
      - 1238
      - 1330
    sha256: a0c0ba849d89efb1a98166da8649c6fc09d2128edbed0aad85c5eab4f30444fd
    licence: MIT OR Apache-2.0
    note: Fast path - the bump pointer moves down from the chunk's end; round the size up, round the pointer down for larger alignments, fail if the room left is too small, else store and return the new pointer.
  - kind: code
    repo: fitzgen/bumpalo
    commit: 0e6b2b525c00c2b3768eb2aa12bbfded9bb77ce2
    path: src/lib.rs
    lines:
      - 1357
      - 1418
    sha256: d0ebdb15d7658210717ff57189508e74df49f3f1e187e13f597926aca19c1e65
    licence: MIT OR Apache-2.0
    note: Slow path, kept out of line - ask for a new chunk about twice the size of the current one (at least the request), halving on failure, respecting an optional limit, link it in front and retry the fast path.
  - kind: code
    repo: fitzgen/bumpalo
    commit: 0e6b2b525c00c2b3768eb2aa12bbfded9bb77ce2
    path: src/lib.rs
    lines:
      - 809
      - 831
    sha256: eb6676231504770f829cad7f7a1c58da347a81f51f5f65aaed865389b8a91db2
    licence: MIT OR Apache-2.0
    note: Reset - free every chunk except the newest (the largest), and move its pointer back to the end, so the next frame starts with one big chunk.
  - kind: code
    repo: fitzgen/bumpalo
    commit: 0e6b2b525c00c2b3768eb2aa12bbfded9bb77ce2
    path: src/lib.rs
    lines:
      - 502
      - 523
    sha256: b8cce9132e66a3203ab6ee20b4d487b3fd580f5bd3a8d1c787a0f84bb62b8526
    licence: MIT OR Apache-2.0
    note: Sizing - the first chunk aims at 512 bytes including the footer and an allowance for the system allocator's own overhead, so the request does not spill into the next size class.
  - kind: doc
    title: Nick Fitzgerald, Always Bump Downwards (2019)
    url: https://fitzgeraldnick.com/2019/11/01/always-bump-downwards.html
related:
  - engine.offset-allocator
  - engine.generational-slot-map
  - engine.frame-budgeted-work
  - engine.spsc-ring-buffer
  - tooling.job-system
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Much of the memory a game allocates lives for one frame or one task: temporary arrays for culling, command lists, strings for the debug overlay, scratch space for pathfinding or a level load. A general-purpose allocator has to track every block so each can be freed on its own, which costs time and spreads data around memory. A bump arena (also called a linear or frame allocator) drops that ability: objects cannot be freed one at a time, only all together. Inputs: a request size and alignment for each allocation, and a point in the program (end of frame, end of load) where everything allocated since the last reset is known to be dead.

## Reference mechanism

bumpalo, a widely used Rust crate, keeps a list of chunks. Each chunk ends with a small footer recording where its data starts, its size, a link to the previous chunk, the current bump pointer and the running total of allocated bytes. The pointer starts at the footer (the end of the chunk) and moves down. Nick Fitzgerald's post explains why: when bumping downwards, rounding the pointer down to an alignment and subtracting the size needs fewer checks than bumping upwards, and in his benchmark the downward version had up to 19% better allocation throughput, at about 2.7 nanoseconds per allocation, at the cost of a 4% slowdown in a benchmark that repeatedly grows the last allocation.

The fast path rounds the size up to the alignment, rounds the pointer down to the alignment when that is larger than the arena's minimum, checks that the room between the start of the chunk and the pointer is big enough, subtracts, stores the new pointer and returns it. If the room is too small it returns nothing and the caller drops to a slow path that is marked cold and never inlined, so the common case stays small. The slow path asks the system allocator for a new chunk twice the size of the current one (and at least as big as the request), halving the size and trying again if the system refuses, and respecting an optional total limit. The new chunk is linked in front of the old one and the fast path is retried.

Reset frees every chunk except the current one, which is the largest, and moves its pointer back to its end. After a few frames the arena settles on one chunk big enough for a whole frame, so steady-state frames make no system allocations at all. Objects in the arena are not destroyed individually on reset (their Drop code does not run), which the README states plainly.

## Data contract

Chunk: [data start ... bump pointer ... footer]; free space is between data start and the pointer. alloc(size, align): p = roundDown(ptr, align) - roundUp(size, align); fails to the slow path if p < data start. reset(): keep the newest chunk, ptr = its footer. Out: aligned pointers valid until the next reset.

## Implementation sequence

1. Allocate a first chunk and put the bump pointer at its end.
2. On each request, round the size up and the pointer down to the alignment, check the room left, then subtract.
3. When a chunk is full, allocate a new one about twice as large (at least the request size) and link it in front.
4. Keep the growth logic in a separate, rarely called function.
5. At the end of the frame or task, free all but the newest chunk and move its pointer back to the end.
6. Make sure nothing holds a pointer into the arena across a reset, and run any needed clean-up code before resetting.

## Pitfalls and failure modes

Pointers into the arena become invalid at reset; keeping one past the end of the frame is a use-after-free bug. bumpalo's reset takes exclusive access so Rust's borrow checker rules this out; in C or C++ it is up to the programmer. Destructors do not run on reset, so objects that own other resources (file handles, GPU buffers, heap memory) leak unless cleaned up separately. One unusually large frame grows the arena and the memory stays reserved, since reset keeps the largest chunk. A bump arena is not safe to share between threads without locking; the common pattern is one arena per thread or per job. Growing the last allocation in place is cheap only when bumping upwards; bumping downwards, a resized allocation's start moves, so its data has to be copied. Choosing a first chunk size just under a power of two, as bumpalo does with its 512-byte target minus overhead, avoids wasting most of a larger size class in the system allocator.

## Performance notes

An allocation on the fast path is a few arithmetic instructions and one branch; freeing everything is a pointer reset plus freeing the older chunks. The only measured figures found are those in the cited post; no timings were taken for this card. Data allocated together ends up next to each other in memory, which helps the cache.

## Test vectors

JavaScript port of the cited fast path, run on 15 Dec 2026, with the arena's minimum alignment 1, chunk data starting at offset 0 and the pointer at offset 448 (the first chunk's usable size on a 64-bit target by our reading of the size constants: a 512-byte goal minus a 64-byte overhead for the footer and the system allocator). Allocating 10 bytes with alignment 1 returns offset 438. Then 8 bytes with alignment 8: the pointer is rounded down to 432 and the result is 424. Then 4 bytes with alignment 4 returns 420. Then 100 bytes with alignment 16: the pointer is rounded down to 416 and the size up to 112, so the result is 304. A further 400-byte request does not fit in the 304 bytes left and goes to the slow path.

## Alternatives

A general-purpose allocator (malloc, mimalloc and similar) for objects with independent lifetimes. Pools or free lists for many objects of one size that come and go individually. Stack allocators with markers, which free back to a saved point instead of all at once (bumpalo offers checkpoints for this too). Double-buffered frame arenas, where one frame's data must survive into the next, for example for the GPU to read.

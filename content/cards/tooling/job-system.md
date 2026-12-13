---
id: tooling.job-system
title: Task scheduler with range splitting
summary: Split a parallel range into sub-tasks on per-thread queues; idle threads take work from others, and waiting threads run tasks instead of blocking.
domain: tooling
tags:
  - threads
  - jobs
  - parallel-for
status: draft
diagram:
  file: job-system.svg
  alt: A parallel range is split into chunks and pushed onto the calling thread's queue. Each worker thread pops from its own queue and steals chunks from another thread's queue when empty. A thread waiting for a task runs other tasks instead of blocking.
references:
  - kind: code
    repo: dougbinks/enkiTS
    commit: c947c2c4acfc1af535a28ab0bc9af0081242305c
    path: src/TaskScheduler.cpp
    lines:
      - 812
      - 857
    sha256: 6bea8078a2d1f20960b0eba0228b2febe31b1628fd48084b5d86ec44104302e0
    licence: Zlib
    note: Splits a task set range into chunks and pushes them to the thread's pipe.
  - kind: code
    repo: dougbinks/enkiTS
    commit: c947c2c4acfc1af535a28ab0bc9af0081242305c
    path: src/TaskScheduler.cpp
    lines:
      - 552
      - 602
    sha256: af1406ed2498d59132a34e73133c71581c6ec05943be93b45fbaad2a21db733e
    licence: Zlib
    note: Runs local work first, then tries other threads' pipes.
  - kind: doc
    title: enkiTS README
    url: https://github.com/dougbinks/enkiTS/blob/master/README.md
related:
  - ecs.archetype-storage
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Task sets with a range size and minimum chunk size, number of worker threads.

## Reference mechanism

Adding a task set splits its range into chunks and pushes them to the calling thread's lock-free pipe. Workers pop from their own pipe and steal from others when empty. WaitforTask runs other tasks while waiting so threads are not idle. Sleeping workers are woken with a semaphore when work arrives.

## Data contract

Task: ExecuteRange(range, threadnum). Completion counted atomically.

## Implementation sequence

1. Create the scheduler with N threads.
2. Derive task sets.
3. AddTaskSetToPipe.
4. WaitforTask.

## Pitfalls and failure modes

Chunks too small cost more in overhead than they save. Tasks that block on I/O starve the pool.

## Performance notes

Scales near linearly for well-sized chunks.

## Test vectors

None yet.

## Alternatives

Fibre-based job systems for deep dependency graphs.

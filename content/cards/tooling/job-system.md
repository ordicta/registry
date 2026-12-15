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
implementations:
  - id: google-filament
    variant: Filament work-stealing job system
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    tech: C++ / C
    licence: Apache-2.0
    summary: Filament gives each worker a work-stealing deque; jobs carry a parent link and a running count, so a parent finishes only when all its children do.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/include/utils/WorkStealingDequeue.h
        lines:
          - 47
          - 101
        sha256: 2ffbde5269ad923ccb1bf62d57433ee8d9d0e6ffa9923372d7cc40e81accafec
        licence: Apache-2.0
        note: getCount in WorkStealingDequeue.h
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/include/utils/WorkStealingDequeue.h
        lines:
          - 109
          - 166
        sha256: e296b3f031db301398e1021bf45734df61bc23768d7d77a0c08c196570fe14e9
        licence: Apache-2.0
        note: pop in WorkStealingDequeue.h
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/include/utils/WorkStealingDequeue.h
        lines:
          - 177
          - 211
        sha256: 6efc2695cd5ab0a823ea626f3b7a061b58ba20f34bf6669fc37dc347233a149c
        licence: Apache-2.0
        note: steal in WorkStealingDequeue.h
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/include/utils/JobSystem.h
        lines:
          - 54
          - 113
        sha256: c9d6547516fd922b061febc7339a91dc005dc5c39c53d4e4e9cdc4782984e3c5
        licence: Apache-2.0
        note: runningJobCount in JobSystem.h
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/include/utils/JobSystem.h
        lines:
          - 438
          - 472
        sha256: a65bb5643dbb5b2c4a722851d79a3bdef69550d41f446e640723120c1b1adc68
        licence: Apache-2.0
        note: nextJob in JobSystem.h
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/include/utils/JobSystem.h
        lines:
          - 506
          - 538
        sha256: a5b81692b4ea07894c7c0ead883c3f2e5af62f1df0e86c346d1d3c6256dc155b
        licence: Apache-2.0
        note: mActiveJobs in JobSystem.h
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 279
          - 327
        sha256: 25e01ceec3ecc775b21c36e881318f5e4fcf1ca20e576a3051ddddda76e43229
        licence: Apache-2.0
        note: decRef in JobSystem.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 395
          - 427
        sha256: 15ddfb4c8f103eab3a7b59061eea6f849803869a2ea7922e2a1280abb141d3ad
        licence: Apache-2.0
        note: wakeOne in JobSystem.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 433
          - 483
        sha256: 9281865f3cef7f61484a63e1e1fc7995954f1bdb7dff8c6f354a4075e8a5b964
        licence: Apache-2.0
        note: put in JobSystem.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 485
          - 524
        sha256: 5e427c0a91cad2c4336086fd5b93353b67bf6dea1b4b5af0a16e8dde66717c83
        licence: Apache-2.0
        note: getStateToStealFrom in JobSystem.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 526
          - 585
        sha256: 0bca8329855784f7f6d50de4dabc4fa8b58f83075e736237af6de1529ca0a0fe
        licence: Apache-2.0
        note: prevActiveJobs in JobSystem.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 587
          - 638
        sha256: 9d39201891f9cda8d9f5f089671e6cc1997d731dfcb557f29b322d44659e5f89
        licence: Apache-2.0
        note: execute in JobSystem.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 641
          - 679
        sha256: 534ce3104b1291074f690f88a2299a08ec9b2593c95d246fa5acf1f077d75900
        licence: Apache-2.0
        note: finish in JobSystem.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 685
          - 728
        sha256: 81a2282ab2bafedac09f4a1d21c484f101e958b8034f29a5d8dfc531eba60e3c
        licence: Apache-2.0
        note: create in JobSystem.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 730
          - 768
        sha256: 6f381886dcdde93d257493b8f6f827595f52952e1c514e52e478fe1f87337334
        licence: Apache-2.0
        note: runAndRetain in JobSystem.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 770
          - 825
        sha256: c60f3b68b5cc9fe007dcf7d9981d59038010ee1b3a4686470ac8e531470d816d
        licence: Apache-2.0
        note: waitAndRelease in JobSystem.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: libs/utils/src/JobSystem.cpp
        lines:
          - 837
          - 875
        sha256: d82b8bc5b822a3b8fcefbbceeb5275ae0af83768c161c5e17a16a20877627238
        licence: Apache-2.0
        note: mActiveThreadCount in JobSystem.cpp
related:
  - ecs.archetype-storage
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Each task's own work. The scheduler only splits ranges and runs them."
  - "Code that must stay on the main thread, such as graphics API calls in many engines."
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

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Filament work-stealing job system (google/filament). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

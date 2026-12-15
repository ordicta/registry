---
id: engine.channel-lane-asset-streaming
title: Streaming files through channels, lanes and chunked reads on IO threads
summary: Send load requests into per-channel queues, let a fixed number of lanes per channel own the requests being read, and read each file whole or in fixed chunks on a worker, with every result handed back through the main loop.
domain: engine
tags:
  - streaming
  - assets
  - io
  - threads
  - queues
  - web
  - discovered-via-blueprintbin
status: draft
diagram:
  file: channel-lane-asset-streaming.svg
  alt: 'Outline of Streaming files through channels, lanes and chunked reads on IO threads. Left: the 6 steps of the implementation sequence in order, from "Allocate a request pool, a ring of lane numbers and four rings per channel, all sized up front" to "On the IO thread, read the whole file or one chunk and mark the request finished or failed". Right: the implementation it describes: sokol_fetch request pipeline (floooh/sokol). Bottom: the main cost note.'
references:
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 242
      - 278
    sha256: 0d4e05b663e1466af144e6ca2512532359148cfb10f8c7af559affe673898d8f
    licence: Zlib
    note: user_data in sokol_fetch.h
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 1823
      - 1876
    sha256: 5e2f30bc3ed5de91c8b719c9b07f33a22da88e41e8d04a0257dbab63828875fb
    licence: Zlib
    note: _sfetch_thread_enqueue_incoming in sokol_fetch.h
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 2071
      - 2111
    sha256: f96975cc8755ee098414e9a84995a4ddadcae20dfcc8bf0af987c25175b29d3a
    licence: Zlib
    note: _sfetch_request_handler in sokol_fetch.h
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 2112
      - 2159
    sha256: b83cb7157cf7f76cfddf49812585dc8a1f605feec38fdc618d93ede8681e63c3
    licence: Zlib
    note: bytes_to_read in sokol_fetch.h
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 2162
      - 2181
    sha256: 62a41f7f31952a1823f398062eaeb2ca73fab1f3c3510665de13752171636dc9
    licence: Zlib
    note: _sfetch_channel_thread_func in sokol_fetch.h
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 2390
      - 2431
    sha256: cb7a0138ebe9d8f68ccf1d7d6ee5e72059ca16768830ab0bd69e63466443173d
    licence: Zlib
    note: _sfetch_channel_init in sokol_fetch.h
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 2433
      - 2487
    sha256: 2da9d102cc79d5840bb57a8fa58f4399d5236a9cd4293e925fe373d02cba4819
    licence: Zlib
    note: _sfetch_invoke_response_callback in sokol_fetch.h
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 2489
      - 2533
    sha256: 5e5d6d7c26188180aec7a3be02e0731bcb57ee9a668e21ff634936ae62e9a14e
    licence: Zlib
    note: _sfetch_thread_dequeue_outgoing in sokol_fetch.h
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 2535
      - 2576
    sha256: bb7f96b627b1acbb6daa5934d5169ab5c780d590c7e6ea6834d3c7834b7ade75
    licence: Zlib
    note: _sfetch_pool_item_free in sokol_fetch.h
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 2578
      - 2621
    sha256: 8ab38c0558137808f50de5cee34f8c6ef3fa3380d2e37424282b953d7c11cc56
    licence: Zlib
    note: _sfetch_validate_request in sokol_fetch.h
  - kind: code
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    path: sokol_fetch.h
    lines:
      - 2693
      - 2746
    sha256: 16b1871251587545d05b4a79bcdd19cc80cd37c5a5158d8cce26bbc5f2096948
    licence: Zlib
    note: sfetch_dowork in sokol_fetch.h
implementations:
  - id: floooh-sokol
    variant: sokol_fetch request pipeline
    repo: floooh/sokol
    commit: 6658226af31cb10cc5857b188a10925a30409350
    tech: C
    licence: Zlib
    summary: Requests wait in a per-channel sent queue until a lane is free, a lane's request is passed to the channel's IO thread through a pair of mutex-guarded ring queues, and each pass reads either the whole file or one chunk into a caller-supplied buffer and hands back through a response callback that runs inside the per-frame work call.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 23
          - 27
        sha256: f20bfdf352f2840862058170099eb93eba83337b3cb6436f0083c588207964e5
        licence: Zlib
        note: SFETCH_MAX_PATH in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 242
          - 278
        sha256: 0d4e05b663e1466af144e6ca2512532359148cfb10f8c7af559affe673898d8f
        licence: Zlib
        note: user_data in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 361
          - 373
        sha256: 0084195849a8c10ac984e21b2814f3a310903e1c40282622ed193d535e121483
        licence: Zlib
        note: sfetch_bind_buffer in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 1794
          - 1809
        sha256: f65f2a411b4cf8aa546bb3420570f60c3c4e726a7a1123b3991a3e14fdd30ef1
        licence: Zlib
        note: _sfetch_thread_join in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 1823
          - 1876
        sha256: 5e2f30bc3ed5de91c8b719c9b07f33a22da88e41e8d04a0257dbab63828875fb
        licence: Zlib
        note: _sfetch_thread_enqueue_incoming in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 1926
          - 1941
        sha256: 4d4eb74c5f286c0f0a85c02a973266fef5e9e5ee1f784e62233b99323c823151
        licence: Zlib
        note: _sfetch_file_read in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2071
          - 2111
        sha256: f96975cc8755ee098414e9a84995a4ddadcae20dfcc8bf0af987c25175b29d3a
        licence: Zlib
        note: _sfetch_request_handler in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2112
          - 2159
        sha256: b83cb7157cf7f76cfddf49812585dc8a1f605feec38fdc618d93ede8681e63c3
        licence: Zlib
        note: bytes_to_read in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2162
          - 2181
        sha256: 62a41f7f31952a1823f398062eaeb2ca73fab1f3c3510665de13752171636dc9
        licence: Zlib
        note: _sfetch_channel_thread_func in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2277
          - 2294
        sha256: add923b4c30a6e847366e02ed5507da65a2046ab275617e32c9eda61729f1f11
        licence: Zlib
        note: _sfetch_emsc_get_response in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2390
          - 2431
        sha256: cb7a0138ebe9d8f68ccf1d7d6ee5e72059ca16768830ab0bd69e63466443173d
        licence: Zlib
        note: _sfetch_channel_init in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2433
          - 2487
        sha256: 2da9d102cc79d5840bb57a8fa58f4399d5236a9cd4293e925fe373d02cba4819
        licence: Zlib
        note: _sfetch_invoke_response_callback in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2489
          - 2533
        sha256: 5e5d6d7c26188180aec7a3be02e0731bcb57ee9a668e21ff634936ae62e9a14e
        licence: Zlib
        note: _sfetch_thread_dequeue_outgoing in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2535
          - 2576
        sha256: bb7f96b627b1acbb6daa5934d5169ab5c780d590c7e6ea6834d3c7834b7ade75
        licence: Zlib
        note: _sfetch_pool_item_free in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2578
          - 2621
        sha256: 8ab38c0558137808f50de5cee34f8c6ef3fa3380d2e37424282b953d7c11cc56
        licence: Zlib
        note: _sfetch_validate_request in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2630
          - 2672
        sha256: 7b4410dae5d24d17933fdba1fb1865cd8f0f0f8e2f9bcd44ac7166321069dfc3
        licence: Zlib
        note: sfetch_shutdown in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2693
          - 2746
        sha256: 16b1871251587545d05b4a79bcdd19cc80cd37c5a5158d8cce26bbc5f2096948
        licence: Zlib
        note: sfetch_dowork in sokol_fetch.h
      - kind: code
        repo: floooh/sokol
        commit: 6658226af31cb10cc5857b188a10925a30409350
        path: sokol_fetch.h
        lines:
          - 2748
          - 2804
        sha256: b4f441dac72e91218d87e54e5e3a6947fb14f0b97d55b00859d2c21ae9dc17f1
        licence: Zlib
        note: sfetch_cancel in sokol_fetch.h
related:
  - engine.spsc-ring-buffer
  - engine.frame-budgeted-work
  - tooling.job-system
  - engine.offset-allocator
  - engine.save-load-serialization
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The asset formats and decoders. Streaming only changes how bytes are read and delivered."
  - "The main thread's frame loop, which receives responses through callbacks instead of blocking on reads."
---

## Inputs and assumptions

A list of files or URLs to load, a pool size for in-flight requests, a number of channels and a number of lanes per channel, and one callback per request. Optional per request: a channel index, a chunk size, a buffer to read into, and a small copied block of user data. The loop that calls the work function runs once per frame on the main thread.

## Reference mechanism

The system is built from fixed-size queues so that no allocation happens while loading. A global pool holds request records. Each channel has its own sent queue, a ring of free lane numbers, four small rings that carry requests between the main thread and the channel's IO thread, and one thread. Sending a request validates it, takes a record from the pool, and puts its slot number in the sent queue of the chosen channel; the call returns a handle at once. Channels separate traffic that should not wait on each other, for example texture loads on one channel and a long music stream on another, while lanes limit how many requests of one channel are in flight together. Once per frame the work call visits every channel. First it moves requests from the sent queue to the in-flight queue, as many as there are free lanes. A request that was cancelled while waiting is finished on the spot. A moved request gets a lane. If no buffer was supplied, the response callback runs right then with a dispatched flag so the user can allocate and bind one. Second, it prepares every in-flight request: pause, continue and cancel flags set by the user are applied and the request is set to fetching. Third, it pushes the prepared requests into the IO thread's incoming ring and pulls finished ones out of the outgoing ring, each under its own mutex, and wakes the thread. The IO thread blocks on a condition variable until a request arrives, calls the request handler, and puts the request on the outgoing ring. The handler opens the file on its first visit and records the size. In whole-file mode it reads everything in one go and fails with a buffer-too-small error if the buffer cannot hold it. In chunk mode it reads at most one chunk from the current offset, clipped at the end of the file, and fails if a chunk cannot fit the buffer. It marks the request finished when the offset reaches the size or when anything failed. Fourth, back on the main thread, finished work is drained: output values such as the fetched size and offset are copied into the user-visible side of the record, the state becomes fetched or failed, and the response callback runs with fields saying whether the request is fetched, finished, failed or cancelled and where the data begins. A finished request returns its lane and its pool slot. An unfinished chunked request is fed back into the in-flight queue so the next chunk is read on the next pass. Because user and thread halves of a record are separate and only synchronised at those hand-offs, the callback never races the reader. In a browser the same state machine is driven by HTTP range requests instead of threads.

## Data contract

Request { path, channel, chunk_size, buffer { ptr, size }, user_data, callback }. Response { dispatched, fetched, paused, finished, failed, cancelled, error_code, channel, lane, data { ptr, size }, data_offset = fetched_offset - fetched_size }. Setup { max_requests (default 128), num_channels (1), num_lanes (1) }. Rules: chunk_size <= buffer.size; the buffer holds a whole file when chunk_size is 0; callbacks run only inside the per-frame work call on the thread that sent the request.

## Implementation sequence

1. Allocate a request pool, a ring of lane numbers and four rings per channel, all sized up front.
2. Start one blocking IO thread per channel.
3. On send, validate the request, take a pool slot and queue it in the channel's sent queue.
4. Each frame: move sent requests onto free lanes, calling back for a buffer if none was given.
5. Apply pause, continue and cancel flags, then hand the requests to the IO thread and collect finished ones.
6. On the IO thread, read the whole file or one chunk and mark the request finished or failed.
7. On the main thread, publish the result, call the callback, and either recycle the lane and slot or re-queue for the next chunk.
8. At shutdown stop the threads first, then free the pool.

## Pitfalls and failure modes

The queue sizes must match the lane count, or a full ring silently stalls requests; the reference sizes each ring from the lane count. Handles are only valid on the thread that created them. A buffer smaller than the file, or smaller than one chunk, is reported as an error rather than truncated. Choosing a huge chunk makes a long stream hog its lane and stalls anything behind it, so keep streaming on its own channel. A request that is cancelled before it gets a lane still produces a callback, so cleanup code must handle the cancelled flag. Compressed HTTP responses make the byte counts of a range differ from the decoded data, which the browser path has to track separately. The pool can run out; sending then returns an invalid handle and the caller must check it.

## Performance notes

Per-frame cost is a few ring operations per channel and one mutex round trip per direction, independent of file size. Throughput is limited by the number of lanes times the read speed, and latency by the frame rate because results appear only at the next work call. Chunk size trades callback overhead against how long a lane is held. No timings were measured for this card.

## Test vectors

One channel, two lanes, files of 3, 5 and 2 units: the first two start together, the third starts when the 3-unit file finishes. A 28-unit stream with chunk size 4 produces 7 callbacks with data offsets 0, 4, 8, 12, 16, 20 and 24; the last one has the finished flag. A 6-unit file into a 5-unit buffer fails with a buffer-too-small error and the file is closed.

## Alternatives

Spawning a thread per file is simple but unbounded. A general job system can run reads as tasks but gives no ordering or priority between traffic kinds. Memory-mapping avoids copies but not page-fault stalls. Platform async IO such as overlapped reads or io_uring needs fewer threads but is not portable to the web. In a browser, the fetch API with streaming bodies replaces the thread and the chunk loop.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: floooh/sokol (Zlib), read at the pinned commits above. This card is the registry's own description of that code.

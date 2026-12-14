---
id: tooling.frame-profiler
title: Instrumented frame profiler
summary: Wrap code in named scopes that write begin and end timestamps into a per-thread byte stream with almost no overhead, collect every thread's stream once per frame, and draw the nested scopes as a flame graph.
domain: tooling
tags:
  - profiler
  - instrumentation
  - flame-graph
  - scopes
  - performance
  - discovered-via-blueprintbin
status: draft
diagram:
  file: frame-profiler.svg
  alt: 'Outline of Instrumented frame profiler. Left: the 6 steps of the implementation sequence in order, from "Provide a cheap global on/off flag and a monotonic nanosecond clock" to "In the viewer, parse records into a tree per thread and draw them as nested bars on a timeline". Right: the 2 implementations the card compares: puffin (EmbarkStudios/puffin), Tracy (wolfpld/tracy). Bottom: the main cost note.'
references:
  - kind: code
    repo: EmbarkStudios/puffin
    commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
    path: puffin/src/lib.rs
    lines:
      - 49
      - 84
    sha256: a980a1f7597853bc8c7d8e60af0420e3779f688fe7ccbf33a66e2c9f2d14d0ab
    licence: Apache-2.0
    note: MACROS_ON in lib.rs
  - kind: code
    repo: EmbarkStudios/puffin
    commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
    path: puffin/src/lib.rs
    lines:
      - 90
      - 129
    sha256: 95e915bb41c532891578bd57b22ad5a9dfdf021072ef1be8dd45573fc5b003fb
    licence: Apache-2.0
    note: now_ns in lib.rs
  - kind: code
    repo: EmbarkStudios/puffin
    commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
    path: puffin/src/lib.rs
    lines:
      - 134
      - 169
    sha256: df00864748933d2af06b6ec54cfc40304977cfb46b5d07af468c0bd3981fc0c4
    licence: Apache-2.0
    note: ProfilerScope in lib.rs
  - kind: code
    repo: EmbarkStudios/puffin
    commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
    path: puffin/src/lib.rs
    lines:
      - 261
      - 283
    sha256: fb778d51dc0a56b72962a1958c99d146ef517dbed50a96566a264ca2792ff552
    licence: Apache-2.0
    note: profile_function_if in lib.rs
  - kind: code
    repo: EmbarkStudios/puffin
    commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
    path: puffin/src/lib.rs
    lines:
      - 333
      - 356
    sha256: b6eab7978c62635a6cb308d4e0dc6517cd8cd30e3f0b0fbcfe829416eee2304a
    licence: Apache-2.0
    note: profile_scope_custom_if in lib.rs
  - kind: code
    repo: EmbarkStudios/puffin
    commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
    path: puffin/src/thread_profiler.rs
    lines:
      - 15
      - 60
    sha256: d4b2d5da299db74b9a8b15b20bb55eb033cb579917ed55b9d314e7681daf0e5b
    licence: Apache-2.0
    note: internal_profile_reporter in thread_profiler.rs
  - kind: code
    repo: EmbarkStudios/puffin
    commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
    path: puffin/src/thread_profiler.rs
    lines:
      - 62
      - 98
    sha256: 39bc707ade77d41bd5cfdf1f91420c8c63f517d3614dd0f269cc6e4b7ee558fe
    licence: Apache-2.0
    note: register_named_scope in thread_profiler.rs
  - kind: code
    repo: EmbarkStudios/puffin
    commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
    path: puffin/src/thread_profiler.rs
    lines:
      - 100
      - 158
    sha256: b1bcd3b5874ac7dc28ab1beec87e606e1c873deb461177d84f8a7ab39ee32f0f
    licence: Apache-2.0
    note: end_scope in thread_profiler.rs
implementations:
  - id: embarkstudios-puffin
    variant: puffin
    repo: EmbarkStudios/puffin
    commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
    tech: Rust
    licence: Apache-2.0
    summary: Embark's puffin, a Rust profiler, appends scope begin and end records to a thread-local stream, registers scope names once by id, and on each new frame gathers all threads' completed streams into frame data that viewers and network sinks consume.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/lib.rs
        lines:
          - 49
          - 84
        sha256: a980a1f7597853bc8c7d8e60af0420e3779f688fe7ccbf33a66e2c9f2d14d0ab
        licence: Apache-2.0
        note: MACROS_ON in lib.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/lib.rs
        lines:
          - 90
          - 129
        sha256: 95e915bb41c532891578bd57b22ad5a9dfdf021072ef1be8dd45573fc5b003fb
        licence: Apache-2.0
        note: now_ns in lib.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/lib.rs
        lines:
          - 134
          - 169
        sha256: df00864748933d2af06b6ec54cfc40304977cfb46b5d07af468c0bd3981fc0c4
        licence: Apache-2.0
        note: ProfilerScope in lib.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/lib.rs
        lines:
          - 261
          - 283
        sha256: fb778d51dc0a56b72962a1958c99d146ef517dbed50a96566a264ca2792ff552
        licence: Apache-2.0
        note: profile_function_if in lib.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/lib.rs
        lines:
          - 333
          - 356
        sha256: b6eab7978c62635a6cb308d4e0dc6517cd8cd30e3f0b0fbcfe829416eee2304a
        licence: Apache-2.0
        note: profile_scope_custom_if in lib.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/thread_profiler.rs
        lines:
          - 15
          - 60
        sha256: d4b2d5da299db74b9a8b15b20bb55eb033cb579917ed55b9d314e7681daf0e5b
        licence: Apache-2.0
        note: internal_profile_reporter in thread_profiler.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/thread_profiler.rs
        lines:
          - 62
          - 98
        sha256: 39bc707ade77d41bd5cfdf1f91420c8c63f517d3614dd0f269cc6e4b7ee558fe
        licence: Apache-2.0
        note: register_named_scope in thread_profiler.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/thread_profiler.rs
        lines:
          - 100
          - 158
        sha256: b1bcd3b5874ac7dc28ab1beec87e606e1c873deb461177d84f8a7ab39ee32f0f
        licence: Apache-2.0
        note: end_scope in thread_profiler.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/thread_profiler.rs
        lines:
          - 161
          - 174
        sha256: 623573033ea71ecdef1b5cdbaeb939070f932d03f92cbfde257b68789c35ee55
        licence: Apache-2.0
        note: ThreadInfo in thread_profiler.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/data.rs
        lines:
          - 23
          - 33
        sha256: 4f465b73d00e1ca5328e96871b59d4efb533883f70bc8aabe8c740629dc556a5
        licence: Apache-2.0
        note: SCOPE_BEGIN in data.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/data.rs
        lines:
          - 115
          - 159
        sha256: 7ba08084d04610c5d0ca5fc15380401c135dae95c8b1a3061ae4ce9042e76053
        licence: Apache-2.0
        note: begin_scope in data.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/data.rs
        lines:
          - 161
          - 186
        sha256: ea451ca895783134ef4a50f36ee607eb8b4d91eabbfdb02fe3a2e78b3ddf675b
        licence: Apache-2.0
        note: write_str in data.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/data.rs
        lines:
          - 192
          - 218
        sha256: f93bedf0843e9f7dd9d4d9eba4c561f09717451e2d55a7b33a9aca5c7768de6b
        licence: Apache-2.0
        note: StreamInfo in data.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/data.rs
        lines:
          - 247
          - 278
        sha256: aa23bb286cda26216d7642726d7b15aa4ffaf3f68acffbc71824fa4586d9d803
        licence: Apache-2.0
        note: extend in data.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/data.rs
        lines:
          - 300
          - 309
        sha256: 370a7162539c6f3546992538b95df66c16e2b4657bf0110c34769dae9db686d7
        licence: Apache-2.0
        note: ScopeSize in data.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/data.rs
        lines:
          - 348
          - 389
        sha256: 83a29bb3ffc0c680f2759d6e8208c2315be308b084139fd057f2e2a41fc2c942
        licence: Apache-2.0
        note: parse_scope in data.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/global_profiler.rs
        lines:
          - 12
          - 51
        sha256: 6b24836486220ce0d33414a6fbcc0f4ebabf3ac8a72d44594ea5d29253cec86e
        licence: Apache-2.0
        note: GlobalProfiler in global_profiler.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/global_profiler.rs
        lines:
          - 53
          - 108
        sha256: d49c7f99d8e6639b5f392b9e6fb279dc750848d0311f94323d441c11758eb364
        licence: Apache-2.0
        note: new_frame in global_profiler.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/global_profiler.rs
        lines:
          - 140
          - 157
        sha256: 17aa3f72d0db7eecb6f2d88a455d626666c022bb8fc8f93d2f37d43bd25497f5
        licence: Apache-2.0
        note: report in global_profiler.rs
      - kind: code
        repo: EmbarkStudios/puffin
        commit: 65e2bfe6e2902e3ff32b5bcf097e7f811508a462
        path: puffin/src/global_profiler.rs
        lines:
          - 168
          - 188
        sha256: fa6f03945af1926357240cfde30dc4d61a89f0346393e891a72868a57468ab40
        licence: Apache-2.0
        note: emit_scope_snapshot in global_profiler.rs
  - id: wolfpld-tracy
    variant: Tracy
    repo: wolfpld/tracy
    commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
    tech: C++
    licence: NOASSERTION
    summary: Tracy is a C++ frame profiler with nanosecond zones, lock-free per-thread queues sent to a separate viewer over the network, and GPU, memory, lock and context-switch tracking.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/client/TracyProfiler.hpp
        lines:
          - 177
          - 216
        sha256: 6a3eb8fabe24cb47a959ee85766c3155b4f3851848a3819acf35d364cff3cd73
        licence: NOASSERTION
        note: TracyLfqCommit in TracyProfiler.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/client/TracyProfiler.hpp
        lines:
          - 277
          - 309
        sha256: 6d8a36fc38294e26db3ecb2fa6324584f6ff8b10f7e8d6da925779e664f8d1c5
        licence: NOASSERTION
        note: GetTime in TracyProfiler.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/client/TracyProfiler.hpp
        lines:
          - 328
          - 350
        sha256: 3e33876afce4af2e2cd00d7d16cea98f91b5e6b444790766affff5767c6f81d7
        licence: NOASSERTION
        note: CLOCK_MONOTONIC_RAW in TracyProfiler.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/client/TracyProfiler.hpp
        lines:
          - 365
          - 411
        sha256: edb29901afe8551d9b14fa50d39661580fc48d41cd3be1aaf7c36817f9a8f6ef
        licence: NOASSERTION
        note: SendFrameMark in TracyProfiler.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/client/TracyProfiler.hpp
        lines:
          - 1015
          - 1065
        sha256: cca7c93f138723c8bf714081c86ab90ae9d50e01967905ea6b37a4eb274eb4d5
        licence: NOASSERTION
        note: NeedDataSize in TracyProfiler.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/client/TracyProfiler.cpp
        lines:
          - 2647
          - 2673
        sha256: 712f950094dbe6f4035c278fa5aa3dbb2e49ed044075779390f27bf4996c1d28
        licence: NOASSERTION
        note: ThreadCtxCheck in TracyProfiler.cpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/common/TracyQueue.hpp
        lines:
          - 150
          - 202
        sha256: 4e712bd837566fe25d4b2b5eb462bf7e914d1c9af1f44229978bfadcb78b98f7
        licence: NOASSERTION
        note: QueueZoneBegin in TracyQueue.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/common/TracyQueue.hpp
        lines:
          - 236
          - 245
        sha256: e798494d0845fd4b455c2ab0b7d3db73452ebf613e496a4bb0f0c8190582f061
        licence: NOASSERTION
        note: QueueFrameMark in TracyQueue.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/common/TracyQueue.hpp
        lines:
          - 853
          - 876
        sha256: b03e71f1789e62bd7f3f61ee6efc8f1f4494d1b22a3278cec3b6822f47e907ff
        licence: NOASSERTION
        note: QueueHeader in TracyQueue.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/common/TracyQueue.hpp
        lines:
          - 969
          - 1002
        sha256: 09438600967beae18f4a387f7e75d840f378af9b99f47a2e36827330e647fb53
        licence: NOASSERTION
        note: QueueDataSize in TracyQueue.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/common/TracyQueue.hpp
        lines:
          - 1048
          - 1063
        sha256: 8fded72b91ddf71588be66b2f50f57b64f5248a2e5b6f20d725a21d49d916666
        licence: NOASSERTION
        note: QueueFrameMark in TracyQueue.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: public/common/TracyQueue.hpp
        lines:
          - 1109
          - 1114
        sha256: 46d8d611e777e05d0d5ac1bce22c96771f5923ba55573a508ff5db5595123d8b
        licence: NOASSERTION
        note: QueueItemSize in TracyQueue.hpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: server/TracyWorker.cpp
        lines:
          - 105
          - 138
        sha256: 0bd5c03d2970c6636b1134cf93d75b80db37b73db0b4a31f652e1dd8a58dae87
        licence: NOASSERTION
        note: LZ4_createStreamDecode in TracyWorker.cpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: server/TracyWorker.cpp
        lines:
          - 219
          - 257
        sha256: fcd8c7cf81c01cc01a3daace6fcded4e83c492d009d6092cfccd74372afe9078
        licence: NOASSERTION
        note: NewZone in TracyWorker.cpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: server/TracyWorker.cpp
        lines:
          - 2745
          - 2767
        sha256: a144ca7b47faaeb75d4d5f2a8bde3cc1074d8a5b97d478442c261d1aa7b52d64
        licence: NOASSERTION
        note: TscTime in TracyWorker.cpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: server/TracyWorker.cpp
        lines:
          - 5247
          - 5285
        sha256: 89a9c637bc73066d9aebedb79d143280af8cc6a89fe39339092f1fb78eb5de6c
        licence: NOASSERTION
        note: ProcessFrameMark in TracyWorker.cpp
      - kind: code
        repo: wolfpld/tracy
        commit: f5bc14a2d1ca1535542738a004f4b952a1b548f6
        path: server/TracyWorker.cpp
        lines:
          - 5287
          - 5327
        sha256: 678c7d572b9554ef7a5e98c2c490662ac2ba629469afb4a8f6828acd2f7ae6de
        licence: NOASSERTION
        note: ProcessFrameMarkEnd in TracyWorker.cpp
related:
  - tooling.job-system
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

Code with natural nesting (frame, systems, functions) that can be wrapped in scope guards. A monotonic high-resolution clock. One stream per thread. A frame boundary call made once per frame.

## Reference mechanism

puffin's profiling macros create a guard object; its constructor begins a scope and its destructor ends it. Beginning a scope appends a marker byte, the scope's id, a placeholder timestamp, an optional data string and a placeholder for the total size of the scope's record to the thread's stream, and only then reads the clock and writes the start time into the placeholder, so the cost of serialising is not counted in the scope. Ending writes the end time and goes back to fill in the size, which lets a reader skip a whole subtree without parsing it. Scope details (name, file, line) are registered once and referred to by a small id afterwards, so a scope inside a hot loop costs a few bytes per call. Profiling can be switched off globally, in which case the macros reduce to a flag check. At the start of each frame the global profiler takes every thread's finished stream, attaches newly registered scope details (or a full set when a new viewer connects), wraps them as frame data and hands them to sinks such as an in-app viewer or a TCP server. Tracy follows the same idea at larger scale with lock-free queues and a separate viewer application.

## Data contract

Stream: bytes. Scope record: begin marker, scope id (varint), start ns (i64), data string, size placeholder; children; end marker, end ns. Registry: scope id to name, function, file, line. Frame data: frame index, per-thread streams, new scope details.

## Implementation sequence

1. Provide a cheap global on/off flag and a monotonic nanosecond clock.
2. Implement a scope guard that writes a begin record on creation and an end record on drop, patching the size field.
3. Register each scope's static details once and use the id afterwards.
4. Keep a stream per thread so no locks are taken while recording.
5. Once per frame, swap out every thread's stream and package them with any new scope details.
6. In the viewer, parse records into a tree per thread and draw them as nested bars on a timeline.

## Pitfalls and failure modes

Leaving a scope open across the frame boundary (for example a scope around the whole main loop) means it never appears; end scopes before the frame call or let the viewer handle unfinished scopes. Reading the clock before writing the record charges serialisation to the scope; puffin writes first, then reads. Scopes in tight inner loops can still dominate the cost; profile at the level of systems first. Clocks that are not monotonic produce negative durations.

## Performance notes

A recorded scope costs a couple of clock reads and a few bytes of writes, tens of nanoseconds; disabled scopes cost one branch. No numbers were measured for this card.

## Test vectors

A frame with scope A containing B and C: the stream holds begin A, begin B, end B, begin C, end C, end A, and A's duration is at least the sum of B and C. With profiling disabled, the stream for the frame is empty. Registering the same scope twice returns the same id.

## Alternatives

Sampling profilers (perf, Instruments, Superluminal) need no code changes and catch unexpected hot spots, but cannot name game-specific phases or show per-frame variation as clearly. GPU timestamp queries are the equivalent for render passes. Chrome trace JSON is an easy output format that existing viewers can load.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: EmbarkStudios/puffin (Apache-2.0), wolfpld/tracy (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.

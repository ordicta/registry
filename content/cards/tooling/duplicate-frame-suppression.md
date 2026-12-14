---
id: tooling.duplicate-frame-suppression
title: Skipping duplicate frames with adaptive checks
summary: Before reprocessing a captured or rendered frame, compare it with the previous one on the GPU; skip work when nothing changed, and back off how often you check when frames keep changing so the comparison itself stays cheap.
domain: tooling
tags:
  - frame-pacing
  - power
  - compute-shader
  - capture
  - post-process
  - discovered-via-blueprintbin
status: draft
diagram:
  file: duplicate-frame-suppression.svg
  alt: 'Outline of Skipping duplicate frames with adaptive checks. Left: the 6 steps of the implementation sequence in order, from "Keep a copy of the previous frame on the GPU" to "Expose statistics so users can see how many frames were skipped". Right: the implementation it describes: Magpie duplicate frame detection (Blinue/Magpie). Bottom: the main cost note.'
references:
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Magpie.Core/FrameSourceBase.cpp
    lines:
      - 15
      - 20
    sha256: e3ddcc3b7ec773ae52c8a3d722b46a450f5f37a07af5c733a94ec5f054d3b8b8
    licence: GPL-3.0
    note: INITIAL_CHECK_COUNT in FrameSourceBase.cpp
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Magpie.Core/FrameSourceBase.cpp
    lines:
      - 40
      - 91
    sha256: 29b058a0b4ebb0b139916002869e19974bbbd6c1bedf12d1f4cb6947911eea2f
    licence: GPL-3.0
    note: _outputSrv in FrameSourceBase.cpp
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Magpie.Core/FrameSourceBase.cpp
    lines:
      - 99
      - 155
    sha256: b967fa4b88903c2a53ba17de7eaf35f87859ec2ae8a9af5a86f34bf755c4e852
    licence: GPL-3.0
    note: _nextSkipCount in FrameSourceBase.cpp
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Magpie.Core/FrameSourceBase.cpp
    lines:
      - 248
      - 306
    sha256: 0d5b8dcec34cf8eae05d5c5c63bc5207099ef138cb1bf11143263f209ca23322
    licence: GPL-3.0
    note: BLOCK_SIZE in FrameSourceBase.cpp
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Magpie.Core/FrameSourceBase.cpp
    lines:
      - 308
      - 339
    sha256: 910b3eacaf50c269ab0de91c1bd448d5f99a0389885bd29c66c80e46b7c03d6e
    licence: GPL-3.0
    note: _IsDuplicateFrame in FrameSourceBase.cpp
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Magpie.Core/shaders/DuplicateFrameCS.hlsl
    lines:
      - 2
      - 35
    sha256: a7396ef83b440cff28be099b20507f8390c35ce5a982ec981bc7cbabc9dba82b
    licence: GPL-3.0
    note: GatherBlue in DuplicateFrameCS.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Magpie.Core/Renderer.cpp
    lines:
      - 873
      - 904
    sha256: d65c10ac61f0f44e577e905d4193b603a78fd0fc6f83a4ca31d278ca2023b6d8
    licence: GPL-3.0
    note: ForceNewFrame in Renderer.cpp
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Magpie.Core/Renderer.cpp
    lines:
      - 1007
      - 1061
    sha256: 2ab1580241b22f9e370476f9211779dae5dac8e6b32596f6462b48711020db1a
    licence: GPL-3.0
    note: _BackendRender in Renderer.cpp
implementations:
  - id: blinue-magpie
    variant: Magpie duplicate frame detection
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    tech: C++ / HLSL
    licence: GPL-3.0
    summary: Magpie compares each captured window frame with the previous one in a compute shader that reports any difference to a small buffer, skips the expensive scaling effects when nothing changed, and increases the number of frames it skips checking while content keeps changing.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/FrameSourceBase.cpp
        lines:
          - 15
          - 20
        sha256: e3ddcc3b7ec773ae52c8a3d722b46a450f5f37a07af5c733a94ec5f054d3b8b8
        licence: GPL-3.0
        note: INITIAL_CHECK_COUNT in FrameSourceBase.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/FrameSourceBase.cpp
        lines:
          - 40
          - 91
        sha256: 29b058a0b4ebb0b139916002869e19974bbbd6c1bedf12d1f4cb6947911eea2f
        licence: GPL-3.0
        note: _outputSrv in FrameSourceBase.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/FrameSourceBase.cpp
        lines:
          - 99
          - 155
        sha256: b967fa4b88903c2a53ba17de7eaf35f87859ec2ae8a9af5a86f34bf755c4e852
        licence: GPL-3.0
        note: _nextSkipCount in FrameSourceBase.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/FrameSourceBase.cpp
        lines:
          - 248
          - 306
        sha256: 0d5b8dcec34cf8eae05d5c5c63bc5207099ef138cb1bf11143263f209ca23322
        licence: GPL-3.0
        note: BLOCK_SIZE in FrameSourceBase.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/FrameSourceBase.cpp
        lines:
          - 308
          - 339
        sha256: 910b3eacaf50c269ab0de91c1bd448d5f99a0389885bd29c66c80e46b7c03d6e
        licence: GPL-3.0
        note: _IsDuplicateFrame in FrameSourceBase.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/shaders/DuplicateFrameCS.hlsl
        lines:
          - 2
          - 35
        sha256: a7396ef83b440cff28be099b20507f8390c35ce5a982ec981bc7cbabc9dba82b
        licence: GPL-3.0
        note: GatherBlue in DuplicateFrameCS.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/Renderer.cpp
        lines:
          - 873
          - 904
        sha256: d65c10ac61f0f44e577e905d4193b603a78fd0fc6f83a4ca31d278ca2023b6d8
        licence: GPL-3.0
        note: ForceNewFrame in Renderer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/Renderer.cpp
        lines:
          - 1007
          - 1061
        sha256: 2ab1580241b22f9e370476f9211779dae5dac8e6b32596f6462b48711020db1a
        licence: GPL-3.0
        note: _BackendRender in Renderer.cpp
related:
  - tooling.frame-profiler
  - rendering.edge-adaptive-upscaling
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A stream of frames from a capture source or a render loop, a costly processing chain applied to each (upscaling, filters), and a copy of the previous frame on the GPU.

## Reference mechanism

Magpie's frame source checks whether a new frame is a duplicate of the previous one. The comparison is a compute dispatch over the frame in blocks: both textures are bound, each thread compares its pixels with point sampling, and any difference sets a value in a tiny result buffer that is cleared beforehand and copied back for the CPU to read. If the frame is a duplicate, the source reports that it is waiting and the renderer skips running the effect chain and presenting again. Checking every frame costs bandwidth, so the source adapts. When a duplicate is found it enters a checking phase for a few frames. When frames keep changing, it stops checking for a while and lets frames through unexamined, and each time it comes back and still sees change it increases the number of frames it will skip checking next time, up to a maximum. A duplicate resets the counters, so static content such as a paused video or an idle desktop is caught quickly, while games and videos at full motion pay for very few comparisons. The previous-frame copy is only refreshed when it will be needed for the next comparison.

## Data contract

State: checking flag, frames left in the current phase, next skip count (grows up to a maximum), initial check and skip counts. GPU: current frame, previous frame copy, result buffer (cleared to zero, any non-zero means different), readback buffer. Result per frame: new frame or waiting.

## Implementation sequence

1. Keep a copy of the previous frame on the GPU.
2. To compare, clear a result buffer, dispatch a compute shader over blocks that writes non-zero on any differing pixel, and read the buffer back.
3. On a duplicate, skip processing and presentation, and enter a short checking phase.
4. On a change, copy the frame to the previous-frame texture only if another check is coming.
5. When change persists, skip checks for a growing number of frames, up to a cap; reset on the next duplicate.
6. Expose statistics so users can see how many frames were skipped.

## Pitfalls and failure modes

Reading the result back synchronously stalls the CPU on the GPU; it is acceptable here because the buffer is tiny and the frame was about to be processed anyway, but use asynchronous readback in a busy renderer. Exact comparison fails on sources with dithering or noise; allow a small threshold if needed. Skipping presentation can confuse frame-rate counters or variable refresh displays. Forgetting to refresh the previous frame makes every later frame look new.

## Performance notes

The comparison reads two frames once, much cheaper than a multi-pass upscaling chain; on static content the saving is nearly the whole chain. No numbers were measured for this card.

## Test vectors

Two identical frames make the result buffer stay zero and the frame is skipped. Changing one pixel makes it non-zero. With frames changing every time, the number of unchecked frames between checks grows by one after each check until the maximum.

## Alternatives

Asking the source for dirty rectangles (as desktop duplication APIs can) avoids comparing at all when supported. Hashing frames on the CPU works for small images. Variable refresh rate displays reduce the need when the application simply renders less often.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Blinue/Magpie (GPL-3.0), read at the pinned commits above. This card is the registry's own description of that code.

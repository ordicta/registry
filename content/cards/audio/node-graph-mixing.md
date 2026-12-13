---
id: audio.node-graph-mixing
title: Audio node graph mixing
summary: Pull audio through a graph of nodes from the output back to the sources, each node reading its inputs, processing and writing a block of frames.
domain: audio
tags:
  - mixing
  - dsp
  - graph
status: draft
diagram:
  file: node-graph-mixing.svg
  alt: Sources feed effects, which feed a mixer and the endpoint. The audio callback reads from the endpoint, which reads its inputs recursively, so data is pulled backwards through the graph one block at a time; a guard stops a shared node from processing twice per block.
references:
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 10862
      - 10912
    sha256: 877c80d50bd6add1c4116a757a72b7b5561df66b62eb6b6d5c0c7d8b573fc1da
    licence: Public domain or MIT-0
    note: Reading from the graph endpoint drives the whole pull.
  - kind: doc
    title: miniaudio programming manual
    url: https://miniaud.io/docs/manual/index.html
related:
  - audio.lookahead-scheduling
  - audio.binaural-hrtf
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

Nodes (sources, effects, splitters, mixers) with input and output buses, a sample rate, a block size.

## Reference mechanism

The device callback asks the graph's endpoint for N frames. The endpoint reads its inputs, which recursively read theirs; each node mixes its attached inputs and runs its process function. A per-node read guard prevents processing a node twice per block when several outputs share it. Nodes can be attached and detached with lock-free updates from other threads.

## Data contract

Float PCM, interleaved, fixed channel counts per bus. Block size can vary per callback.

## Implementation sequence

1. Create the graph and endpoint.
2. Attach sources and effects.
3. In the audio callback, read from the graph.
4. Change routing from the game thread with atomic updates.

## Pitfalls and failure modes

Never allocate or lock in the audio callback. Cycles must be forbidden or explicitly delayed.

## Performance notes

Cost is the sum of node processing per block.

## Test vectors

None yet.

## Alternatives

Web Audio API on the web, which provides the same model natively.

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
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: "miniaudio.h"
    lines: [2425, 2428]
    sha256: 92a7f71b80917af634bb7730184b408b53672c82c3ac36cace715c6f461a816e
    licence: Public domain or MIT-0
    note: "Threading - reading the graph is meant to be lock-free, while attaching, detaching and uninitialising nodes use spinlocks that the reading side does not need."
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: "miniaudio.h"
    lines: [2268, 2280]
    sha256: 95712d290f5ad5e60fea1cdd55e416728124db5b56323cabe749d99082f7f531
    licence: Public domain or MIT-0
    note: "A node normally stops being processed when its inputs deliver nothing; this flag keeps it running, which echo-like effects need for their tail."
  - kind: doc
    title: miniaudio programming manual
    url: https://miniaud.io/docs/manual/index.html
implementations:
  - id: jarikomppa-soloud
    variant: SoLoud voice-limited bus mixer
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    tech: C++
    licence: NOASSERTION
    summary: SoLoud mixes only the loudest voices up to a fixed active count, ticks the rest silently so they stay in time, resamples each voice into the bus and clips the sum at the end.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 154
          - 172
        sha256: 07f49562702fccdf7d0ea3475eb42e176a7b9e388c8170bf43190463b6d1533e
        licence: NOASSERTION
        note: mMaxActiveVoices in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 591
          - 611
        sha256: ec6816f956deb4b0b0bbf56dc8769783b3376fdbbcd988341aabe49213a39c07
        licence: NOASSERTION
        note: postinit_internal in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 910
          - 935
        sha256: c0cfd17b873005aa229da147e3637a31ea981f4af9808e5974f83096bc0025e6
        licence: NOASSERTION
        note: mPostClipScaler in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 939
          - 991
        sha256: f313f56b101322ab06f3105f88850d98e7b5c443decd3f235c163d7814af1c15
        licence: NOASSERTION
        note: resample_catmullrom in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 992
          - 1049
        sha256: 8a26918cfbb76d514bb224c3f86ae44a20b13e7573c7571ccfa4ef4ad293760b
        licence: NOASSERTION
        note: resample_linear in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 1053
          - 1085
        sha256: 5e4b0ac55cdf46e6cb5fb200fcbb681f7e343bef7c8b651f30043dd17b89a93f
        licence: NOASSERTION
        note: panAndExpand in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 1198
          - 1256
        sha256: 70aa6bb577a7f46488425d6d96aaa5b34f5c3b661a1f41818d98909be81a3ea0
        licence: NOASSERTION
        note: pan1delta in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 1598
          - 1653
        sha256: 07474942a35c1535db5cc27fe5c300bb70999df9e46d9bdcd560674b10f0933b
        licence: NOASSERTION
        note: mixBus_internal in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 1653
          - 1700
        sha256: b97f15180dc548a461b81f2f2c4cbdc4a103fb89fe37da03ef01b7d42e1ce25d
        licence: NOASSERTION
        note: getAudio in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 1701
          - 1743
        sha256: 05f98f8d330192acc2d5087de6deae065dcbc7218562a59ba9f4de973b3f15ce
        licence: NOASSERTION
        note: mLeftoverSamples in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 1744
          - 1801
        sha256: 1d2f6a6e9e26020acc36a5f8219e2b3ae38f2cfbdf5fc3d010cd3ce469d91a65
        licence: NOASSERTION
        note: RESAMPLER_POINT in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 1802
          - 1854
        sha256: ef73e8d9d16e74ca58da7cac89ec2bbc2db88c6355c323cd94db87795d941dd1
        licence: NOASSERTION
        note: INAUDIBLE_TICK in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 1856
          - 1911
        sha256: e2d3d1a733b0871e4b4863eddcf938cf9a2efc5c1b86432e5a2045abe2879f3c
        licence: NOASSERTION
        note: mSrcOffset in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 1914
          - 1964
        sha256: 8264903ef758cc75cf4cf07ad97dcab63b2edf3d816cba30f5da8c596735d6cd
        licence: NOASSERTION
        note: mapResampleBuffers_internal in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 1966
          - 2011
        sha256: c82aa9a9f1303f1dbca0bbf44b1ea8943d6061ef101ad7f159515b1d9f81df35
        licence: NOASSERTION
        note: calcActiveVoices_internal in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 2015
          - 2053
        sha256: cbf4c1d20c24302ada02fd76da7ccecbd865443fa7a8e0d1a20f8476ebadf4b2
        licence: NOASSERTION
        note: mOverallVolume in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 2114
          - 2161
        sha256: b1a3bf0603543ac0616725491f85de31f2450d3b8bb0ed41be7427c762381095
        licence: NOASSERTION
        note: buffertime in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 2164
          - 2210
        sha256: f9b9942e618a9adcd6de13d13868f717e28b26662a2c49c1cbb44f431e7a2139
        licence: NOASSERTION
        note: mActiveVoiceDirty in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud.cpp
        lines:
          - 2254
          - 2282
        sha256: fc3589e8dd9e2054dd9e42b0ee0e05c2d98119e9213162d1f4574e9a5492b3f9
        licence: NOASSERTION
        note: interlace_samples_float in soloud.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud_bus.cpp
        lines:
          - 31
          - 57
        sha256: ff4fec14104c71a354a0b33fbc7115f2e4b07c56f25e6b4739a96a86a2275312
        licence: NOASSERTION
        note: BusInstance::getAudio in soloud_bus.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud_bus.cpp
        lines:
          - 99
          - 119
        sha256: 78a3fba0040344dbf841cd6b2474883ce36a95c24970554a939f010ef2334d8b
        licence: NOASSERTION
        note: hasEnded in soloud_bus.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud_bus.cpp
        lines:
          - 146
          - 176
        sha256: 3699ae8b931e271a7700074ce90b90af76bf6f826462f71d4592df3e3ef87db8
        licence: NOASSERTION
        note: findBusHandle in soloud_bus.cpp
      - kind: code
        repo: jarikomppa/soloud
        commit: e82fd32c1f62183922f08c14c814a02b58db1873
        path: src/core/soloud_bus.cpp
        lines:
          - 236
          - 255
        sha256: 18775dd2c184f281fcfa743b915c812b2ab12b3671098bfe471c31cf40053dd8
        licence: NOASSERTION
        note: setFilter in soloud_bus.cpp
related:
  - audio.lookahead-scheduling
  - audio.binaural-hrtf
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The sounds feeding the graph. A node writes to its own output block and leaves the data behind its inputs as it was."
  - "The audio thread's lock-free read. Adding, moving and removing nodes happens on other threads."
---

## Inputs and assumptions

Nodes (sources, effects, splitters, mixers) with input and output buses, a sample rate, a block size.

## Reference mechanism

The device callback asks the graph's endpoint for N frames. The endpoint reads its inputs, which recursively read theirs; each node mixes its attached inputs and runs its process function. A per-node read guard prevents processing a node twice per block when several outputs share it. Nodes can be attached and detached from other threads while sound plays. In miniaudio only the read is meant to be lock-free: attaching and detaching take short spinlocks that the reading side does not need, and a detach can wait until the audio thread has finished with that node.

## Data contract

Float PCM, interleaved, fixed channel counts per bus. Block size can vary per callback.

## Implementation sequence

1. Create the graph and endpoint.
2. Attach sources and effects.
3. In the audio callback, read from the graph.
4. Change routing from the game thread, never from inside the audio callback.

## Pitfalls and failure modes

Never allocate or lock in the audio callback. Cycles must be forbidden or explicitly delayed. An echo or reverb node can be cut off when the sound feeding it ends, because a node with no incoming data is not processed by default; miniaudio has a continuous processing flag for this.

## Performance notes

Cost is the sum of node processing per block.

## Test vectors

None yet.

## Alternatives

Web Audio API on the web, which provides the same model natively.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: SoLoud voice-limited bus mixer (jarikomppa/soloud). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

---
id: engine.offset-allocator
title: Two-level bin offset allocator
summary: Hand out ranges of a big GPU buffer or heap in constant time using size classes laid out like a tiny floating-point number and two bitmasks that find a free bin with one bit scan.
domain: engine
tags:
  - memory
  - allocator
  - gpu-buffers
  - tlsf
  - discovered-via-blueprintbin
status: draft
diagram:
  file: offset-allocator.svg
  alt: "Outline of Two-level bin offset allocator. Left: the 6 steps of the implementation sequence in order, from \"Choose the bin encoding\" to \"Clear a bin's bit when its list empties and set it when a node is added\". Right: the implementation it describes: sebbbi OffsetAllocator (sebbbi/OffsetAllocator). Bottom: the main cost note."
references:
  - kind: code
    repo: sebbbi/OffsetAllocator
    commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
    path: offsetAllocator.hpp
    lines:
      - 14
      - 64
    sha256: b0c3791bbc9dd24df0b43b8f530aa66e32730dac551d72586040e8d90022c09f
    licence: MIT
    note: NUM_LEAF_BINS in offsetAllocator.hpp
  - kind: code
    repo: sebbbi/OffsetAllocator
    commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
    path: offsetAllocator.hpp
    lines:
      - 70
      - 93
    sha256: 7c0d9c072ecac8f099255de121e38667db39318078b4d19039ddea2d7d483d9a
    licence: MIT
    note: Node in offsetAllocator.hpp
  - kind: code
    repo: sebbbi/OffsetAllocator
    commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
    path: offsetAllocator.cpp
    lines:
      - 26
      - 84
    sha256: e92470f096a47c28f4d2c03c7304d635780b581b25cc345c95d3af6c79fc4f73
    licence: MIT
    note: uintToFloatRoundUp in offsetAllocator.cpp
  - kind: code
    repo: sebbbi/OffsetAllocator
    commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
    path: offsetAllocator.cpp
    lines:
      - 86
      - 134
    sha256: fd2cf562aee2d91af6dc2b15d6ce3862ba6518a4ae4526d7fcf639b2ee0369b1
    licence: MIT
    note: floatToUint in offsetAllocator.cpp
  - kind: code
    repo: sebbbi/OffsetAllocator
    commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
    path: offsetAllocator.cpp
    lines:
      - 169
      - 202
    sha256: 616acee71b1b4df60d4ba0d8d106ba4db82b2a9101096faed7247046f64a1171
    licence: MIT
    note: reset in offsetAllocator.cpp
  - kind: code
    repo: sebbbi/OffsetAllocator
    commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
    path: offsetAllocator.cpp
    lines:
      - 204
      - 244
    sha256: c99c2eb5adfc4b375c33cd3122518892dadc360d4718196c4c20d4fdc1b67028
    licence: MIT
    note: allocate in offsetAllocator.cpp
  - kind: code
    repo: sebbbi/OffsetAllocator
    commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
    path: offsetAllocator.cpp
    lines:
      - 246
      - 288
    sha256: 1f4936e92a00f467da91843ebac8aa0fe14fbecba68ed58fa13a8f4144eae2e9
    licence: MIT
    note: reminderSize in offsetAllocator.cpp
  - kind: code
    repo: sebbbi/OffsetAllocator
    commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
    path: offsetAllocator.cpp
    lines:
      - 290
      - 349
    sha256: 9621872bffcb60b5879471aac44e475ea5c5d21ea3654f3979e88868bc7ccff0
    licence: MIT
    note: combinedNodeIndex in offsetAllocator.cpp
implementations:
  - id: sebbbi-offsetallocator
    variant: sebbbi OffsetAllocator
    repo: sebbbi/OffsetAllocator
    commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
    tech: C++
    licence: MIT
    summary: "Sebastian Aaltonen's MIT allocator manages offsets only, not memory: 256 size bins encoded as 5-bit exponent plus 3-bit mantissa, a top bitmask and per-top-bin leaf bitmasks, and a node pool linking neighbours for merging on free."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.hpp
        lines:
          - 14
          - 64
        sha256: b0c3791bbc9dd24df0b43b8f530aa66e32730dac551d72586040e8d90022c09f
        licence: MIT
        note: NUM_LEAF_BINS in offsetAllocator.hpp
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.hpp
        lines:
          - 70
          - 93
        sha256: 7c0d9c072ecac8f099255de121e38667db39318078b4d19039ddea2d7d483d9a
        licence: MIT
        note: Node in offsetAllocator.hpp
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.cpp
        lines:
          - 26
          - 84
        sha256: e92470f096a47c28f4d2c03c7304d635780b581b25cc345c95d3af6c79fc4f73
        licence: MIT
        note: uintToFloatRoundUp in offsetAllocator.cpp
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.cpp
        lines:
          - 86
          - 134
        sha256: fd2cf562aee2d91af6dc2b15d6ce3862ba6518a4ae4526d7fcf639b2ee0369b1
        licence: MIT
        note: floatToUint in offsetAllocator.cpp
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.cpp
        lines:
          - 169
          - 202
        sha256: 616acee71b1b4df60d4ba0d8d106ba4db82b2a9101096faed7247046f64a1171
        licence: MIT
        note: reset in offsetAllocator.cpp
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.cpp
        lines:
          - 204
          - 244
        sha256: c99c2eb5adfc4b375c33cd3122518892dadc360d4718196c4c20d4fdc1b67028
        licence: MIT
        note: allocate in offsetAllocator.cpp
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.cpp
        lines:
          - 246
          - 288
        sha256: 1f4936e92a00f467da91843ebac8aa0fe14fbecba68ed58fa13a8f4144eae2e9
        licence: MIT
        note: reminderSize in offsetAllocator.cpp
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.cpp
        lines:
          - 290
          - 349
        sha256: 9621872bffcb60b5879471aac44e475ea5c5d21ea3654f3979e88868bc7ccff0
        licence: MIT
        note: combinedNodeIndex in offsetAllocator.cpp
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.cpp
        lines:
          - 350
          - 389
        sha256: 1a2630ffab13a04d0c7f038eb9aa0dfd18f7b1b1fe214a337fba8be121110270
        licence: MIT
        note: insertNodeIntoBin in offsetAllocator.cpp
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.cpp
        lines:
          - 391
          - 439
        sha256: 9b87d40ec43b73e4c9694c3b6e5389e7d60a2082c9f3b440bcf3fe91af14fae2
        licence: MIT
        note: removeNodeFromBin in offsetAllocator.cpp
      - kind: code
        repo: sebbbi/OffsetAllocator
        commit: 3610a7377088b1e8c8f1525f458c96038a4e6fc0
        path: offsetAllocator.cpp
        lines:
          - 441
          - 485
        sha256: 829fd03f3506998d9ca836402ee95473fe9f4771f109e9623b72a3ddf35f12c7
        licence: MIT
        note: storageReportFull in offsetAllocator.cpp
related:
  - tooling.job-system
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The GPU buffer or heap itself and how it is bound. The allocator only hands out offsets into it."
  - "Allocations already handed out. Their offsets stay valid until freed."
---

## Inputs and assumptions

A fixed-size address range (for example a GPU buffer for meshes or uniforms) and a maximum number of live allocations. Allocation requests are sizes; the allocator returns an offset into the range and a handle used to free it.

## Reference mechanism

OffsetAllocator never touches the memory it manages; it only tracks which offsets are free, which makes it suitable for GPU memory the CPU cannot read.

Sizes map to 256 bins through a small float format: 3 mantissa bits and the rest exponent, with sizes below 8 stored exactly like denormals. Each power-of-two range is therefore split into 8 bins and the wasted space per bin stays roughly constant in percentage terms. A request rounds its size up to a bin, so any free block found in that bin or above is big enough; a freed block is filed under its size rounded down.

Two levels of bitmask track non-empty bins: a 32-bit top mask (one bit per exponent) and one 8-bit leaf mask per top bin. Allocation first looks for a set leaf bit at or after the wanted bin inside the same top bin; if none, it finds the next set top bit and takes that top bin's lowest leaf. Both are count-trailing-zero instructions, so the search is constant time. The block at the head of the bin's list is taken; if it is bigger than needed the remainder becomes a new free node inserted into its own bin.

Nodes live in a preallocated array with a stack of free node indices. Each node keeps its offset, size, links in its bin list and links to the neighbouring blocks in address order, so freeing a block merges it with free neighbours before re-binning. Reset starts with one free node covering the whole range.

## Data contract

allocate(size) -> { offset, metadata } or NO_SPACE (0xffffffff) when no bin fits or the node pool is empty. free(allocation) takes that handle back. Reports give total free space and the largest free region. Node indices are 32-bit by default, 16-bit with a compile flag.

## Implementation sequence

1. Choose the bin encoding: 3 mantissa bits gives 8 bins per doubling and 256 bins over 32-bit sizes.
2. Write round-up and round-down conversions from size to bin and back.
3. Keep a top bitmask and a leaf bitmask per top bin, plus a head node index per bin.
4. Allocate: round up, scan leaf bits from the wanted bin, then top bits above it, pop the head node, split off the remainder.
5. Free: mark the node unused, merge with free address neighbours, insert the merged block by its rounded-down bin.
6. Clear a bin's bit when its list empties and set it when a node is added.
7. Preallocate the node array and free-node stack so allocation itself never calls the system allocator.

## Pitfalls and failure modes

Rounding requests up wastes up to about 12.5% per allocation with 3 mantissa bits. Running out of nodes fails allocations even when space is free, so size maxAllocs for the worst case. Fragmentation is still possible; merging only joins address neighbours. Alignment is not handled by the bins, so aligned requests must pad the size. The CPU-side node array must stay in sync with GPU use; freeing a range still in flight on the GPU needs a deferred free queue outside the allocator.

## Performance notes

Allocation and free are constant time: a few bit scans and list operations, independent of how many blocks exist. Memory overhead is one node per live or free block plus the fixed bin tables. No measured numbers were taken for this card.

## Test vectors

Bin encoding with 3 mantissa bits: size 7 -> bin 7 (exact), size 8 -> bin 8, size 9 rounds up to bin 9 (covers up to 9), size 1000: highest set bit 9, mantissa start bit 6, exponent 7, mantissa (1000 >> 6) & 7 = 7, bin (7 << 3) | 7 = 63 when rounded down. Fresh allocator of 1 MiB: first allocate(256) returns offset 0, second returns offset 256.

## Alternatives

TLSF (two-level segregated fit) is the general-purpose ancestor with the same idea. Buddy allocators split powers of two and merge cheaply but waste more. Linear or ring allocators suit per-frame transient data. Vulkan Memory Allocator offers several of these behind one API.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: sebbbi/OffsetAllocator (MIT), read at the pinned commits above. This card is the registry's own description of that code.

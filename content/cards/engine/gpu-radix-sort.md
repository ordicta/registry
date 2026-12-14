---
id: engine.gpu-radix-sort
title: GPU radix sort
summary: "Sort millions of integer keys on the GPU four bits at a time: count each workgroup's digits, prefix-sum the counts across all workgroups, then scatter every key to its global position, keeping equal digits in order."
domain: engine
tags:
  - radix-sort
  - compute-shader
  - prefix-sum
  - gpu
  - sorting
  - discovered-via-blueprintbin
status: draft
diagram:
  file: gpu-radix-sort.svg
  alt: 'Outline of GPU radix sort. Left: the 6 steps of the implementation sequence in order, from "Choose bits per pass and the number of passes from the significant key bits" to "After the last pass the output holds keys in order with their values". Right: the 2 implementations the card compares: Brush radix argsort (ArthurBrussee/brush), GPUSorting OneSweep (b0nes164/GPUSorting). Bottom: the main cost note.'
references:
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-sort/src/lib.rs
    lines:
      - 14
      - 62
    sha256: a21a2d9ca365dda71b049a393e92aec21e4ea97c5d88eefd73f3ebd0e526b5b6
    licence: Apache-2.0
    note: radix_argsort in lib.rs
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-sort/src/kernels.rs
    lines:
      - 7
      - 58
    sha256: 774d85a85408bf9fd0d5079237cf00b47ebcd9118543619c5ca3871444371f16
    licence: Apache-2.0
    note: sort_count_kernel in kernels.rs
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-sort/src/kernels.rs
    lines:
      - 60
      - 93
    sha256: 84a8872ba12166ccd073b4253a90b21652a7c0e9fa22f25832439504f5a569c2
    licence: Apache-2.0
    note: sort_reduce_kernel in kernels.rs
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-sort/src/kernels.rs
    lines:
      - 95
      - 133
    sha256: 93e0b379bee5bd847432344f563543d591cf817e0a7047d337a0eead0a35557f
    licence: Apache-2.0
    note: sort_scan_kernel in kernels.rs
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-sort/src/kernels.rs
    lines:
      - 135
      - 180
    sha256: 916999b90bcb7f566035a3702301b4b8963788f02bc17e24cda06cfe73ce2aee
    licence: Apache-2.0
    note: sort_scan_add_kernel in kernels.rs
  - kind: code
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    path: crates/brush-sort/src/kernels.rs
    lines:
      - 249
      - 289
    sha256: 2658ba5a9eb3a960dcaa89cc47471ada7aa0f78b7a2f9bb0041757374bd49e73
    licence: Apache-2.0
    note: bin_offset_cache in kernels.rs
implementations:
  - id: arthurbrussee-brush
    variant: Brush radix argsort
    repo: ArthurBrussee/brush
    commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
    tech: Rust
    licence: Apache-2.0
    summary: "Brush, a Gaussian splatting trainer and viewer in Rust, sorts splat keys with a 4-bit-per-pass GPU radix sort written in CubeCL: count, reduce, scan, scan-add and scatter kernels, used to order splats by tile and depth before rasterising."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/lib.rs
        lines:
          - 14
          - 62
        sha256: a21a2d9ca365dda71b049a393e92aec21e4ea97c5d88eefd73f3ebd0e526b5b6
        licence: Apache-2.0
        note: radix_argsort in lib.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/lib.rs
        lines:
          - 64
          - 107
        sha256: 140d9f2bc63b0f4376b83db393879dc63204e44be6da63081cc664cc2a3386bc
        licence: Apache-2.0
        note: reduced_buf_size in lib.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/lib.rs
        lines:
          - 109
          - 129
        sha256: 4fa737900a2a0c623176079790a0fac765c85bd3172d414b8d9bafc168aebdb9
        licence: Apache-2.0
        note: cur_vals in lib.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/kernels.rs
        lines:
          - 7
          - 58
        sha256: 774d85a85408bf9fd0d5079237cf00b47ebcd9118543619c5ca3871444371f16
        licence: Apache-2.0
        note: sort_count_kernel in kernels.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/kernels.rs
        lines:
          - 60
          - 93
        sha256: 84a8872ba12166ccd073b4253a90b21652a7c0e9fa22f25832439504f5a569c2
        licence: Apache-2.0
        note: sort_reduce_kernel in kernels.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/kernels.rs
        lines:
          - 95
          - 133
        sha256: 93e0b379bee5bd847432344f563543d591cf817e0a7047d337a0eead0a35557f
        licence: Apache-2.0
        note: sort_scan_kernel in kernels.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/kernels.rs
        lines:
          - 135
          - 180
        sha256: 916999b90bcb7f566035a3702301b4b8963788f02bc17e24cda06cfe73ce2aee
        licence: Apache-2.0
        note: sort_scan_add_kernel in kernels.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/kernels.rs
        lines:
          - 195
          - 247
        sha256: 9f340177e1035e5bf908b9fd1c6ca642743109c24b626b2d0aba2f3c8554d5c9
        licence: Apache-2.0
        note: cube_exclusive_sum in kernels.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/kernels.rs
        lines:
          - 249
          - 289
        sha256: 2658ba5a9eb3a960dcaa89cc47471ada7aa0f78b7a2f9bb0041757374bd49e73
        licence: Apache-2.0
        note: bin_offset_cache in kernels.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/render.rs
        lines:
          - 168
          - 209
        sha256: c9c401161c4de01a403c14a74f047182af8f36eb6b5417bd912dfe478adea1ca
        licence: Apache-2.0
        note: global_from_compact_gid in render.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/render.rs
        lines:
          - 210
          - 258
        sha256: f2a3875659cf6796447163a00b89e7f095554b1a2f3cc55d5d690e88fc1a2251
        licence: Apache-2.0
        note: compact_gid_from_isect in render.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/render.rs
        lines:
          - 259
          - 279
        sha256: 17007cd47b2e1292b7ba8520b435814891349a7c2bdc4e023a7963b1fd68242e
        licence: Apache-2.0
        note: get_tile_offsets in render.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-render/src/render.rs
        lines:
          - 300
          - 332
        sha256: 944fc9813eece012420dd30ef73384c104d3f875ff13e30a6f33fa008c8d93d6
        licence: Apache-2.0
        note: rasterize_kernel in render.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/lib.rs
        lines:
          - 248
          - 293
        sha256: 4c2c9ecfc04c81e0c90bd5ff32cfd4f6703191fa7e5fbb27c9e89849f996ee51
        licence: Apache-2.0
        note: test_sorting_large in lib.rs
      - kind: code
        repo: ArthurBrussee/brush
        commit: d43bd1e6b232c4d85112bdf7ad1c317b3973915e
        path: crates/brush-sort/src/lib.rs
        lines:
          - 295
          - 344
        sha256: 7a86449cca4a3590b07b26ea13482ab28f408b88304ac7e29e65b9b5dcd4b408
        licence: Apache-2.0
        note: test_sorting_above_scan_block_size in lib.rs
  - id: b0nes164-gpusorting
    variant: GPUSorting OneSweep
    repo: b0nes164/GPUSorting
    commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
    tech: HLSL / CU
    licence: NOASSERTION
    summary: Thomas Smith's GPUSorting implements OneSweep in HLSL and CUDA, computing all digit histograms in one pass and then scattering each 8-bit digit pass with decoupled look-back, so each partition learns its global offset from its predecessors without a separate scan pass.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingD3D12/Shaders/SweepCommon.hlsl
        lines:
          - 18
          - 63
        sha256: 72a93450dcf86712cd4ce81165ce4069e147ec20977b7fc0c6137dda084d4e80
        licence: NOASSERTION
        note: InitSweep in SweepCommon.hlsl
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingD3D12/Shaders/SweepCommon.hlsl
        lines:
          - 69
          - 117
        sha256: a17824d9dd1728fec25b27894902896d72fbf2470f1b2e00d339ff364ba0a8dc
        licence: NOASSERTION
        note: GlobalHistogram in SweepCommon.hlsl
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingD3D12/Shaders/SweepCommon.hlsl
        lines:
          - 122
          - 143
        sha256: 4849f55addc3cb1ba2d084a9a610b8d2b82ba2c269e58b7e33011508c8d58d40
        licence: NOASSERTION
        note: GlobalHistExclusiveScanWGE16 in SweepCommon.hlsl
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingD3D12/Shaders/SweepCommon.hlsl
        lines:
          - 200
          - 244
        sha256: 948da4228f085036f9326a18685af484ad741c93b6453462f76d94f5c8ca16e5
        licence: NOASSERTION
        note: AssignPartitionTile in SweepCommon.hlsl
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingD3D12/Shaders/SweepCommon.hlsl
        lines:
          - 268
          - 295
        sha256: d5be9baba3261e2f14fd83033358075d72f4773bd532da4a1626d46ef7a4ab03
        licence: NOASSERTION
        note: Lookback in SweepCommon.hlsl
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingD3D12/Shaders/SweepCommon.hlsl
        lines:
          - 317
          - 368
        sha256: bdba1ea14e0d0e9213ff380d023a7bee6e6a38c89faeaf56cc7f4aa0bc4e489d
        licence: NOASSERTION
        note: LookbackWithFallback in SweepCommon.hlsl
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingD3D12/Shaders/OneSweep.hlsl
        lines:
          - 77
          - 130
        sha256: 2c42da4bbef143e17fb072720cc0c4b14a842dd584e30089978aa0310ba8e2d2
        licence: NOASSERTION
        note: ScatterDevicePartial in OneSweep.hlsl
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingD3D12/Shaders/SortCommon.hlsl
        lines:
          - 337
          - 375
        sha256: 8662da3bc43efc230bce133ec8f8b5b7e839ec2bf4a45170bace6d168fc9169d
        licence: NOASSERTION
        note: WarpLevelMultiSplitWGE16 in SortCommon.hlsl
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingD3D12/Shaders/SortCommon.hlsl
        lines:
          - 400
          - 457
        sha256: d643fcb66d4d272c41e7f05634c9b1ef0d4d2b01affbfcd3cd155d226db19c8d
        licence: NOASSERTION
        note: RankKeysWLT16 in SortCommon.hlsl
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingCUDA/Sort/OneSweep.cu
        lines:
          - 17
          - 42
        sha256: a38b1d958fe74915cd953097780cff8d0c1d7033227ef1b3752b7da2e0bd4189
        licence: NOASSERTION
        note: BIN_PART_SIZE in OneSweep.cu
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingCUDA/Sort/OneSweep.cu
        lines:
          - 64
          - 110
        sha256: 573d0ca90ee5fcdef714463ef4320927240d771fb9c8bf8030d61837159b5db4
        licence: NOASSERTION
        note: G_HIST_VEC_SIZE in OneSweep.cu
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingCUDA/Sort/OneSweep.cu
        lines:
          - 256
          - 304
        sha256: 24cbed421a1e5cee8587b9d8546a8cbfe317a93b5db932a861fbc37ce648b28d
        licence: NOASSERTION
        note: s_localHistogram in OneSweep.cu
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingCUDA/Sort/OneSweep.cu
        lines:
          - 305
          - 344
        sha256: 364233129adf37481fc7fc1282746943d5b93374b9f5d070516c4af72b6e581f
        licence: NOASSERTION
        note: passHistogram in OneSweep.cu
      - kind: code
        repo: b0nes164/GPUSorting
        commit: 09a6081d964b682bbb58838b83ab75aebe7f4e05
        path: GPUSortingCUDA/Sort/OneSweep.cu
        lines:
          - 522
          - 556
        sha256: ff9a3dcfbf0ab9477b44fd8fd0f5296dadfc56d1b789ce830ce42f06c26c0203
        licence: NOASSERTION
        note: altPayload in OneSweep.cu
related:
  - rendering.draw-call-sort-keys
  - physics.spatial-hash-grid
  - rendering.gpu-driven-indirect-draws
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

An array of unsigned integer keys on the GPU, optionally with values (for an argsort the values are the original indices). The number of significant key bits, so passes over always-zero high bits can be skipped. Compute shaders with workgroup shared memory.

## Reference mechanism

A least-significant-digit radix sort makes one pass per digit, and each pass must be stable. Brush uses 4-bit digits, so 16 bins. In each pass the count kernel has every workgroup read its block of keys and build a 16-entry histogram of the current digit in shared memory, writing it out per workgroup. The reduce and scan kernels then turn the table of per-workgroup counts into an exclusive prefix sum laid out bin-major, so the entry for (bin b, workgroup w) is the number of keys with a smaller digit anywhere plus the keys with digit b in earlier workgroups. The scatter kernel re-reads the block, ranks each key among keys with the same digit inside the workgroup (preserving input order), adds the global offset for its bin and workgroup, and writes key and value to that position in the output buffer. The buffers swap and the next pass shifts the key by four more bits. OneSweep, in GPUSorting, uses wider 8-bit digits, computes the histograms for all digit positions in one up-front pass, and replaces the separate scan with decoupled look-back: each partition publishes its local counts, then waits on its predecessors' published values to learn its global offset, so each digit pass reads and writes the keys only once.

## Data contract

Input: keys u32[n], values u32[n], n, significant bits. Per pass: counts u32[bins x workgroups], scanned offsets of the same shape, ping-pong output buffers. Constants: bits per pass (4 in Brush, 8 in OneSweep), workgroup size, elements per thread. Output: keys sorted ascending, values permuted the same way.

## Implementation sequence

1. Choose bits per pass and the number of passes from the significant key bits.
2. Count: each workgroup builds a histogram of the current digit for its block.
3. Scan: exclusive prefix sum over the counts in bin-major order across workgroups.
4. Scatter: each key computes its stable rank within the workgroup for its digit, adds the scanned offset, and writes key and value to the output.
5. Swap buffers and shift to the next digit; repeat.
6. After the last pass the output holds keys in order with their values.

## Pitfalls and failure modes

Ranking within a workgroup must keep input order or the sort is not stable and earlier passes are scrambled. Sorting all 32 bits when keys only use 20 wastes passes; pass the bit count. Signed integers and floats need a bit transform first (flip the sign bit, or all bits for negative floats). Decoupled look-back relies on forward-progress guarantees that some GPUs and APIs do not give, which is why GPUSorting has a fallback path.

## Performance notes

Each pass reads and writes every key a small constant number of times, so cost is linear in n times passes; on desktop GPUs this sorts tens of millions of keys per millisecond-scale budget. Fewer, wider digits mean fewer passes but bigger histograms. No numbers were measured for this card.

## Test vectors

Keys [3, 1, 2, 1] with values [0, 1, 2, 3] sort to keys [1, 1, 2, 3] and values [1, 3, 2, 0] (stable: the first 1 keeps index 1). 16-bit keys at 4 bits per pass need 4 passes; 32-bit keys need 8. A digit histogram of a block with keys 0x12 and 0x32 for the low digit has count 2 in bin 2.

## Alternatives

Bitonic sort is simpler and in-place but costs n log squared n work, fine for a few thousand keys. Merge sort on the GPU suits keys that are not integers. Sorting on the CPU and uploading works for small arrays but stalls on readback for GPU-generated keys.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ArthurBrussee/brush (Apache-2.0), b0nes164/GPUSorting (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.

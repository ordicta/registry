---
id: rendering.draw-call-sort-keys
title: Draw call sort keys
summary: Pack view, pass type, blend state, shader program and depth into one 64-bit integer per draw so a single radix sort orders the frame to cut state changes and keep transparent geometry back to front.
domain: rendering
tags:
  - sort-keys
  - draw-calls
  - state-changes
  - radix-sort
  - render-queue
  - discovered-via-blueprintbin
status: draft
diagram:
  file: draw-call-sort-keys.svg
  alt: 'Outline of Draw call sort keys. Left: the 6 steps of the implementation sequence in order, from "Decide the field widths from the maximum number of views, programs and depth bits" to "Walk the sorted list, decode the view and program, and issue only the state changes needed since the previous item". Right: the implementation it describes: bgfx sort keys (bkaradzic/bgfx). Bottom: the main cost note.'
references:
  - kind: code
    repo: bkaradzic/bgfx
    commit: 885f53c938896cda9623203a9c02569284453794
    path: src/bgfx_p.h
    lines:
      - 268
      - 272
    sha256: 564433d0d77216d5e3048502933b484ab666b404bdebcde7ab2b089a387c25f4
    licence: BSD-2-Clause
    note: RenderItemCount in bgfx_p.h
  - kind: code
    repo: bkaradzic/bgfx
    commit: 885f53c938896cda9623203a9c02569284453794
    path: src/bgfx_p.h
    lines:
      - 1443
      - 1474
    sha256: aab8d8d99ff1806d38e6472113fc1e35a39824686154108d23f8e3ea11ec21dd
    licence: BSD-2-Clause
    note: kSortKeyDrawTypeProgram in bgfx_p.h
  - kind: code
    repo: bkaradzic/bgfx
    commit: 885f53c938896cda9623203a9c02569284453794
    path: src/bgfx_p.h
    lines:
      - 1477
      - 1511
    sha256: e29211f84a65376851a158aa515932dc6d0267f525c477cd81be032ba66aed6d
    licence: BSD-2-Clause
    note: kSortKeyComputeSeqShift in bgfx_p.h
  - kind: code
    repo: bkaradzic/bgfx
    commit: 885f53c938896cda9623203a9c02569284453794
    path: src/bgfx_p.h
    lines:
      - 1617
      - 1667
    sha256: bc08f00bba1277e127fdd794a9dca99307c63b56d5caca57d81b4c26c3a9a518
    licence: BSD-2-Clause
    note: encodeDraw in bgfx_p.h
  - kind: code
    repo: bkaradzic/bgfx
    commit: 885f53c938896cda9623203a9c02569284453794
    path: src/bgfx_p.h
    lines:
      - 1669
      - 1724
    sha256: 82e14f992a70ebdef814120f3ee2aa1f7b5beb9da873d2df46303ab65fdae168
    licence: BSD-2-Clause
    note: remapView in bgfx_p.h
  - kind: code
    repo: bkaradzic/bgfx
    commit: 885f53c938896cda9623203a9c02569284453794
    path: src/bgfx_p.h
    lines:
      - 1726
      - 1741
    sha256: c1c7c53c2843a9e45ce44e8955fb933d8870fb223211db89adb5e7fbbb676587
    licence: BSD-2-Clause
    note: m_depth in bgfx_p.h
  - kind: code
    repo: bkaradzic/bgfx
    commit: 885f53c938896cda9623203a9c02569284453794
    path: src/bgfx_p.h
    lines:
      - 4688
      - 4708
    sha256: ba97b597a19a2afec5243ea7ef2ca0674abaaed1fd81f8f14e87b1523aadc4d0
    licence: BSD-2-Clause
    note: m_viewOrder in bgfx_p.h
  - kind: code
    repo: bkaradzic/bgfx
    commit: 885f53c938896cda9623203a9c02569284453794
    path: src/bgfx_p.h
    lines:
      - 5009
      - 5035
    sha256: 0e1cc3dca3ef732c7e7bfd4d0abc8298f0d25998b1444cdbbcce95863f028b15
    licence: BSD-2-Clause
    note: setState in bgfx_p.h
implementations:
  - id: bkaradzic-bgfx
    variant: bgfx sort keys
    repo: bkaradzic/bgfx
    commit: 885f53c938896cda9623203a9c02569284453794
    tech: C / C++
    licence: BSD-2-Clause
    summary: bgfx encodes each submitted draw or compute dispatch as a 64-bit key whose top bits are the view, followed by a draw bit and a two-bit sort mode (program first, depth first or submission order), then radix sorts the keys before the backend walks them.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx_p.h
        lines:
          - 268
          - 272
        sha256: 564433d0d77216d5e3048502933b484ab666b404bdebcde7ab2b089a387c25f4
        licence: BSD-2-Clause
        note: RenderItemCount in bgfx_p.h
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx_p.h
        lines:
          - 1443
          - 1474
        sha256: aab8d8d99ff1806d38e6472113fc1e35a39824686154108d23f8e3ea11ec21dd
        licence: BSD-2-Clause
        note: kSortKeyDrawTypeProgram in bgfx_p.h
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx_p.h
        lines:
          - 1477
          - 1511
        sha256: e29211f84a65376851a158aa515932dc6d0267f525c477cd81be032ba66aed6d
        licence: BSD-2-Clause
        note: kSortKeyComputeSeqShift in bgfx_p.h
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx_p.h
        lines:
          - 1617
          - 1667
        sha256: bc08f00bba1277e127fdd794a9dca99307c63b56d5caca57d81b4c26c3a9a518
        licence: BSD-2-Clause
        note: encodeDraw in bgfx_p.h
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx_p.h
        lines:
          - 1669
          - 1724
        sha256: 82e14f992a70ebdef814120f3ee2aa1f7b5beb9da873d2df46303ab65fdae168
        licence: BSD-2-Clause
        note: remapView in bgfx_p.h
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx_p.h
        lines:
          - 1726
          - 1741
        sha256: c1c7c53c2843a9e45ce44e8955fb933d8870fb223211db89adb5e7fbbb676587
        licence: BSD-2-Clause
        note: m_depth in bgfx_p.h
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx_p.h
        lines:
          - 4688
          - 4708
        sha256: ba97b597a19a2afec5243ea7ef2ca0674abaaed1fd81f8f14e87b1523aadc4d0
        licence: BSD-2-Clause
        note: m_viewOrder in bgfx_p.h
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx_p.h
        lines:
          - 5009
          - 5035
        sha256: 0e1cc3dca3ef732c7e7bfd4d0abc8298f0d25998b1444cdbbcce95863f028b15
        licence: BSD-2-Clause
        note: setState in bgfx_p.h
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx.cpp
        lines:
          - 1664
          - 1711
        sha256: 6fcbc874bc7f91bdc0525e84204f19ec7a8caea88c30168ebc6a6ca05fb316b5
        licence: BSD-2-Clause
        note: renderItemIdx in bgfx.cpp
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx.cpp
        lines:
          - 1732
          - 1739
        sha256: e345b1ca2d21abcc184ea76d3718a4b9ecf1642331690d7e82025e7607d88148
        licence: BSD-2-Clause
        note: m_renderItem in bgfx.cpp
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx.cpp
        lines:
          - 1785
          - 1824
        sha256: 32e901f176b5df08a5c52bc2bd67a5d0efdd8b0025feb0f00a24398a82a3db21
        licence: BSD-2-Clause
        note: encodeCompute in bgfx.cpp
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx.cpp
        lines:
          - 1865
          - 1875
        sha256: 9b030b0117477aed9deda599cd4d3531b8b98a8f205d0e476dd6202907f167b6
        licence: BSD-2-Clause
        note: remapSortKeys in bgfx.cpp
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx.cpp
        lines:
          - 1914
          - 1927
        sha256: 89e4083b7d4dc4013f369311c04e3d1e9b7161f3366cc75f75f000ef5fbd28b5
        licence: BSD-2-Clause
        note: radixSort in bgfx.cpp
      - kind: code
        repo: bkaradzic/bgfx
        commit: 885f53c938896cda9623203a9c02569284453794
        path: src/bgfx.cpp
        lines:
          - 1988
          - 2001
        sha256: 353449e22a5ddaa5da1319fdba331ef07be9f0655387fc99df9a9e32ef890f2f
        licence: BSD-2-Clause
        note: m_sortValues in bgfx.cpp
related:
  - rendering.gpu-driven-indirect-draws
  - rendering.frustum-culling
  - tooling.job-system
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "What each draw renders. Sort keys change submission order only."
  - "Transparent objects' back-to-front order, which keeps its own depth field in the key."
---

## Inputs and assumptions

A list of draw submissions collected during the frame, each with a view (render pass) id, shader program index, blend mode, an alpha-test flag, a depth value and a submission sequence number. A rule per view saying how its draws should be ordered.

## Reference mechanism

bgfx reserves the highest bits of a 64-bit key for the view number, so every draw for view 0 sorts ahead of view 1 whatever else it contains. Below the view sits one bit that separates draws from compute dispatches and a two-bit field that names the sort mode. Each mode lays out the remaining bits differently. In program mode the blend field comes first, then the alpha-reference flag, then the program index, then depth, so opaque draws using the same shader end up adjacent and the backend binds each program once. In depth mode depth moves up ahead of blend and program, which gives front-to-back or back-to-front order inside the view. Sequence mode puts the submission counter first, for passes such as UI where the order the app submitted things matters. Every field is shifted into place and masked so an out-of-range value cannot spill into a neighbour. Before sorting, view ids can be remapped so the app can reorder whole passes without changing its view numbers. The keys, paired with an index into the render item array, are sorted with a radix sort, and the renderer walks the result, comparing each item's state with the last one and only issuing the API calls for what changed.

## Data contract

Key: uint64 with fields [view | draw bit | sort mode | mode-specific: blend, alpha ref, program, depth or sequence]. Field widths come from configuration (maximum views, programs, depth bits). Sort value: uint32 index into the frame's render items. Output: keys and values sorted together, ascending.

## Implementation sequence

1. Decide the field widths from the maximum number of views, programs and depth bits.
2. When a draw is submitted, quantise its depth to the depth field width and record view, program, blend and flags.
3. Encode the key using the layout for the view's sort mode; compute dispatches use their own layout with the draw bit clear.
4. Remap view ids if the app reordered passes.
5. Radix sort the keys with their item indices.
6. Walk the sorted list, decode the view and program, and issue only the state changes needed since the previous item.

## Pitfalls and failure modes

Depth stored as a float bit pattern only sorts correctly if it is non-negative; quantise to an unsigned integer first. Transparent draws need back-to-front order, so invert the depth for them or give them a view in depth mode. Too few program bits silently wraps indices onto each other, which mixes shaders in the sort. Encoding a field without masking lets a large value overwrite the field above it.

## Performance notes

One radix sort over a few thousand 64-bit keys is a fraction of a millisecond on one core, and the saving in redundant state changes on the GPU side is usually much larger. No numbers were measured for this card.

## Test vectors

With 8 views, view 2's draws all sort after view 1's even if their depth is 0. Two draws in program mode with the same blend, program 5 and program 3: the program 3 draw comes first. In depth mode, depths 100 and 40 with the same program sort as 40 then 100. A list of 24 random draws over 4 programs needs at most 4 program binds per view and blend group after sorting.

## Alternatives

Sorting arrays of structs with a comparator is easier to read but slower and harder to tune. Bucketing by material and then sorting within buckets suits engines with a fixed set of passes. GPU-driven rendering with indirect draws sidesteps much of this by batching on the GPU.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: bkaradzic/bgfx (BSD-2-Clause), read at the pinned commits above. This card is the registry's own description of that code.

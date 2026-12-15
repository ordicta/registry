---
id: tooling.rectangle-packing
title: Rectangle packing for texture atlases
summary: Pack sprites or glyphs into one texture by keeping a list of empty rectangles, placing each image in the first space it fits and splitting the leftover into at most two new spaces.
domain: tooling
tags:
  - atlas
  - rectangle-packing
  - sprites
  - glyphs
  - discovered-via-blueprintbin
status: draft
diagram:
  file: rectangle-packing.svg
  alt: 'Outline of Rectangle packing for texture atlases. Left: the 6 steps of the implementation sequence in order, from "Sort the rectangles by a size heuristic such as area or longest side, largest first" to "If something does not fit, retry with a larger bin or a different sort order and keep the smallest success". Right: the implementation it describes: rectpack2D empty-space splitting (TeamHypersomnia/rectpack2D). Bottom: the main cost note.'
references:
  - kind: code
    repo: TeamHypersomnia/rectpack2D
    commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
    path: src/rectpack2D/empty_spaces.h
    lines:
      - 13
      - 61
    sha256: 33fcffda640a3c027ff6a30394d951c21b1714e2ee0f6619c35559e3223caf0f
    licence: MIT
    note: insert in empty_spaces.h
  - kind: code
    repo: TeamHypersomnia/rectpack2D
    commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
    path: src/rectpack2D/empty_spaces.h
    lines:
      - 63
      - 92
    sha256: 336430ee3e8f13ed498802aa775f87788d870b24fd756e6f4134c9ec9da895b9
    licence: MIT
    note: current_aabb in empty_spaces.h
  - kind: code
    repo: TeamHypersomnia/rectpack2D
    commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
    path: src/rectpack2D/empty_spaces.h
    lines:
      - 94
      - 144
    sha256: 03057e752e3815fa7ec9034fbe437a9bfa9aa5b5d2f28a91cbdd507df3b33875
    licence: MIT
    note: flipping_mode in empty_spaces.h
  - kind: code
    repo: TeamHypersomnia/rectpack2D
    commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
    path: src/rectpack2D/insert_and_split.h
    lines:
      - 25
      - 78
    sha256: 5aca7a646ab19998b64e6c86d4728e9e74048404cc41f119d632051d60826853
    licence: MIT
    note: insert_and_split in insert_and_split.h
  - kind: code
    repo: TeamHypersomnia/rectpack2D
    commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
    path: src/rectpack2D/insert_and_split.h
    lines:
      - 101
      - 134
    sha256: c99b6f25482559483f024ecd5c6401d78a4d3f80377712bc85e5afd4bd5a3f4c
    licence: MIT
    note: lesser_split in insert_and_split.h
  - kind: code
    repo: TeamHypersomnia/rectpack2D
    commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
    path: src/rectpack2D/empty_space_allocators.h
    lines:
      - 7
      - 54
    sha256: 28e77f368132d21f7c9e6ce2229d64dcf7475be603d1fd869a2aa528e5f836d0
    licence: MIT
    note: default_empty_spaces in empty_space_allocators.h
  - kind: code
    repo: TeamHypersomnia/rectpack2D
    commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
    path: src/rectpack2D/best_bin_finder.h
    lines:
      - 64
      - 119
    sha256: 8ad867f6dde47f4ac2e4c342d0f8a20d7ba624eb50d14a2af4878c67ff8946e9
    licence: MIT
    note: best_packing_for_ordering_impl in best_bin_finder.h
  - kind: code
    repo: TeamHypersomnia/rectpack2D
    commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
    path: src/rectpack2D/best_bin_finder.h
    lines:
      - 121
      - 174
    sha256: e11dd088c26603bf6a1e97c998c2e2dcf1af57f82e716726c80d0f9820c345e2
    licence: MIT
    note: tries_before_discarding in best_bin_finder.h
implementations:
  - id: teamhypersomnia-rectpack2d
    variant: rectpack2D empty-space splitting
    repo: TeamHypersomnia/rectpack2D
    commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
    tech: C
    licence: MIT
    summary: The MIT library behind Hypersomnia's atlases keeps a flat list of empty spaces, tries each image unrotated and rotated, prefers the placement that leaves fewer new spaces, and searches for the smallest bin that fits everything.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/empty_spaces.h
        lines:
          - 13
          - 61
        sha256: 33fcffda640a3c027ff6a30394d951c21b1714e2ee0f6619c35559e3223caf0f
        licence: MIT
        note: insert in empty_spaces.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/empty_spaces.h
        lines:
          - 63
          - 92
        sha256: 336430ee3e8f13ed498802aa775f87788d870b24fd756e6f4134c9ec9da895b9
        licence: MIT
        note: current_aabb in empty_spaces.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/empty_spaces.h
        lines:
          - 94
          - 144
        sha256: 03057e752e3815fa7ec9034fbe437a9bfa9aa5b5d2f28a91cbdd507df3b33875
        licence: MIT
        note: flipping_mode in empty_spaces.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/insert_and_split.h
        lines:
          - 25
          - 78
        sha256: 5aca7a646ab19998b64e6c86d4728e9e74048404cc41f119d632051d60826853
        licence: MIT
        note: insert_and_split in insert_and_split.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/insert_and_split.h
        lines:
          - 101
          - 134
        sha256: c99b6f25482559483f024ecd5c6401d78a4d3f80377712bc85e5afd4bd5a3f4c
        licence: MIT
        note: lesser_split in insert_and_split.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/empty_space_allocators.h
        lines:
          - 7
          - 54
        sha256: 28e77f368132d21f7c9e6ce2229d64dcf7475be603d1fd869a2aa528e5f836d0
        licence: MIT
        note: default_empty_spaces in empty_space_allocators.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/best_bin_finder.h
        lines:
          - 64
          - 119
        sha256: 8ad867f6dde47f4ac2e4c342d0f8a20d7ba624eb50d14a2af4878c67ff8946e9
        licence: MIT
        note: best_packing_for_ordering_impl in best_bin_finder.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/best_bin_finder.h
        lines:
          - 121
          - 174
        sha256: e11dd088c26603bf6a1e97c998c2e2dcf1af57f82e716726c80d0f9820c345e2
        licence: MIT
        note: tries_before_discarding in best_bin_finder.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/best_bin_finder.h
        lines:
          - 177
          - 217
        sha256: 5f8e2f4e127c4a213a8cfec3a92a5c77646efa220d3e1f8c0bc524c13d7b2e2f
        licence: MIT
        note: best_packing_for_ordering in best_bin_finder.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/best_bin_finder.h
        lines:
          - 232
          - 275
        sha256: 2fc5a29bfc1ae10243118da8917d2031573097c60bc52278b10fba44c7871cdb
        licence: MIT
        note: best_order in best_bin_finder.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/best_bin_finder.h
        lines:
          - 277
          - 299
        sha256: e0416e04419c91d894dc88dd846425b4bb124e05bc3bd7464e0a95d699354a14
        licence: MIT
        note: get_rects_aabb in best_bin_finder.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/finders_interface.h
        lines:
          - 42
          - 55
        sha256: c1738a39d8d7c60cd0cd9a4fdd8fbcd66e303af9491ff33c25e375464e8407bd
        licence: MIT
        note: find_best_packing_dont_sort in finders_interface.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/finders_interface.h
        lines:
          - 77
          - 99
        sha256: 900f6fa805e67d18a9e23e6011a2b503c412669d628fe76047c463fdf8f67b6d
        licence: MIT
        note: count_valid_subjects in finders_interface.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/finders_interface.h
        lines:
          - 106
          - 137
        sha256: b5b2766795aa5be86b8be0b72a023000a6933e232c630f96b83c6f16a2f32642
        licence: MIT
        note: make_order in finders_interface.h
      - kind: code
        repo: TeamHypersomnia/rectpack2D
        commit: 7dde22ed7a707b952b9f8fb263bf3c94f4cef898
        path: src/rectpack2D/finders_interface.h
        lines:
          - 145
          - 172
        sha256: 69ebf4d3c593206f5e4db3846b15b4ee1a1d331874679ebcabe2b526d3d47894
        licence: MIT
        note: find_best_packing in finders_interface.h
related:
  - rendering.sdf-text
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The source images. Packing only decides where each goes in the atlas."
  - "UV coordinates in meshes, which are remapped from the packing output rather than edited by hand."
---

## Inputs and assumptions

A set of rectangles (image sizes in pixels), usually sorted largest first, and either a fixed bin size or a maximum size within which the smallest workable bin is searched. A flag saying whether 90-degree rotation is allowed.

## Reference mechanism

rectpack2D keeps the free area of the bin as a plain array of empty rectangles, starting with one rectangle the size of the bin. To insert an image it tries the empty spaces in turn with insert_and_split until one accepts it.

insert_and_split compares the image with the space. If the image is larger in either axis it fails. If it fits exactly, the space is consumed with no remainder. If it matches in one axis, one remainder strip is created. Otherwise the leftover L shape is cut into two rectangles: when the free width is larger than the free height the cut runs vertically, giving a tall strip to the right of the image (full space height) and a small piece below it (image width); otherwise the cut runs horizontally, giving a wide strip below (full space width) and a small piece to the right. Splitting along the longer leftover keeps the bigger remaining piece as large as possible.

With rotation enabled, both orientations are tried in the same space; if both fit, the one that creates fewer new spaces wins. The chosen space is removed by swapping the last element into its slot and popping, the new splits are appended, and the bounding box of everything placed so far grows to include the result. A wrapper in the library repeats the packing at different bin sizes (and can try several orderings) to find the smallest bin that holds every image.

## Data contract

Input: list of (w, h), maximum bin side, rotation flag. Output per image: x, y, w, h and a flipped flag when rotation is allowed; the final bin size is the bounding box of the placements. An insertion that fits nowhere returns no result.

## Implementation sequence

1. Sort the rectangles by a size heuristic such as area or longest side, largest first.
2. Start with one empty space covering the bin.
3. For each rectangle, scan the empty spaces and try to fit it, also rotated if allowed.
4. On a fit, remove that space and add the at most two leftover pieces, splitting along the larger leftover dimension.
5. Track the bounding box of placed rectangles to report the used size.
6. If something does not fit, retry with a larger bin or a different sort order and keep the smallest success.
7. Add padding to each rectangle before packing if filtering or mipmaps would bleed between neighbours.

## Pitfalls and failure modes

Without padding, bilinear filtering and mipmaps bleed colour across sprite edges. Rotated sprites need the rotation recorded and applied in UV mapping. Empty spaces are never merged, so packing many small items late can fail even with free area; sorting largest first reduces this. Swapping-and-popping changes the order of spaces, so results depend on insertion order; keep inputs sorted deterministically for reproducible atlases.

## Performance notes

Each insertion scans the empty-space list, which stays small because each placement removes one space and adds at most two. The bin-size search multiplies this by the number of trial sizes and orders. No measured numbers were taken for this card.

## Test vectors

Space 100 x 100, image 30 x 20: free width 70 > free height 80? No, 70 < 80, so cut horizontally: bigger split (0, 20, 100, 80) and lesser split (30, 0, 70, 20). Image 100 x 100 in that space: exact fit, no splits. Image 120 x 10: fails, too wide.

## Alternatives

Skyline packing tracks the top contour and is fast for glyph atlases that grow. MaxRects keeps overlapping maximal free rectangles and packs tighter at higher cost. Shelf packing places rows of similar heights and is the simplest.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: TeamHypersomnia/rectpack2D (MIT), read at the pinned commits above. This card is the registry's own description of that code.

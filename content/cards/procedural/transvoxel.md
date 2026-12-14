---
id: procedural.transvoxel
title: Transvoxel seams between LOD levels
summary: Extract smooth isosurfaces with marching cubes and stitch chunks of different resolution with special transition cells, so there are no cracks.
domain: procedural
tags:
  - marching-cubes
  - lod
  - isosurface
status: draft
diagram:
  file: transvoxel.svg
  alt: "Left: a coarse chunk next to a finer chunk leaves a crack where their surfaces meet. Right: a thin transition cell samples nine points on the fine face and four on the coarse face and uses its own table to join them without cracks."
references:
  - kind: code
    repo: EricLengyel/Transvoxel
    commit: 51a494f03c5b024cd153b596bcc7152eb3cc93a6
    path: Transvoxel.cpp
    lines:
      - 15
      - 35
    sha256: cbb8b0cc6ac0697f15fb76db5add8f3bde357402c2689449696235f6d3a32ed6
    licence: MIT
    note: Data layout for the regular (marching cubes) cell classes.
  - kind: doc
    title: Transvoxel Algorithm (Eric Lengyel)
    url: https://transvoxel.org/
implementations:
  - id: zylann-godot-voxel
    variant: godot_voxel Transvoxel mesher
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    tech: C++
    licence: MIT
    summary: The Godot voxel module's Transvoxel mesher builds regular cells with vertex reuse and adds transition cells on chunk faces that border a coarser level of detail.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 1
          - 26
        sha256: 44b8618d99e476f5f4b7074e39db09ee08863568756fe17bcf2017d9279a84fe
        licence: MIT
        note: sign_f in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 29
          - 59
        sha256: c00882d8dc722957cf02edc80c50a273406f6524ad5b2c2065952aa4a10e5b6c
        licence: MIT
        note: get_border_offset in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 61
          - 116
        sha256: e522321c60bba81d91be2ee924784e49a8d672c58e788eedd66244fc41908470
        licence: MIT
        note: get_secondary_position in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 198
          - 254
        sha256: 7613301e9cb4cf5df6be38d8f861b4a3c625cd673b1b7a2768b4b7ce426fb9fc
        licence: MIT
        note: isolevel in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 267
          - 296
        sha256: c46a63d5b5f244b925f14b7746d3d215ac8f3337ec4996485fff7f65dd1a876a
        licence: MIT
        note: case_code in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 317
          - 355
        sha256: 38ad1e77844588d36824bd7176635706bff0deb406ef2a1a661c162d86fdec3a
        licence: MIT
        note: corner_positions in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 362
          - 409
        sha256: 181703d3879363b8990534c72e0f6389ac0552702954d58829b110e77ddc8c6c
        licence: MIT
        note: reuse_dir in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 418
          - 477
        sha256: b0dea9bd9bdb18f64a95464e7e59e7f615a7c07592f8c4946e38450acf41ae6b
        licence: MIT
        note: vertex_border_mask in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 492
          - 535
        sha256: 17c4ae7d73c7481c59fbd813ab4958955fc56674e27b943bbe2570246128e742
        licence: MIT
        note: VOXEL_TRANSVOXEL_REUSE_VERTEX_ON_COINCIDENT_CASES in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 580
          - 595
        sha256: 0198e37855ba2208f15499f04a6c28cf8d303434b556338f25c487d346bd9a15
        licence: MIT
        note: effective_triangle_count in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 610
          - 638
        sha256: 7a1844672467b9d2e498b0fa74d936cffcd6ab09cf299d310914d102ed45c59e
        licence: MIT
        note: face_to_block in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 729
          - 752
        sha256: ccdec920e19dd63503691288e1c741382f4179fa648bafd49d813b86abbc56db
        licence: MIT
        note: get_face_axes in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 778
          - 822
        sha256: b13ee408b25d9b930e2402452623ff08f6594196a34d1e3b6065ec2c49c86341
        licence: MIT
        note: transition_hint_mask in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 830
          - 867
        sha256: a3e143d71f5c5cec17dfe0eb54e836c77960c94c35d035b66d17ad6f3863bf9c
        licence: MIT
        note: cell_samples in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 871
          - 926
        sha256: 638c8706347043d018a8f69a598844f3bcce62d55f4458c62d16908b083b2617
        licence: MIT
        note: cell_gradients in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 928
          - 976
        sha256: 03c757f255800eb1163c5e3684348fc9abe7dc565f71a136e35488b57eaa6a53
        licence: MIT
        note: reuse_direction in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 979
          - 1016
        sha256: e82b1b4fcc77517d92460fe0e88f003f7385a81640ed7cd1e3191b7c0586a6a4
        licence: MIT
        note: fullres_side in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 1024
          - 1068
        sha256: 19eb6d2e48c4a4bda6645ab2008eab8b3d682ab2e925312246a54d2d979d4239
        licence: MIT
        note: corner_data in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/transvoxel.cpp
        lines:
          - 1074
          - 1086
        sha256: 7a654696dcd09309aac7dabbbaf9d29a1d2a58f73e6b13006602c5612de37eae
        licence: MIT
        note: flip_triangles in transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/voxel_mesher_transvoxel.cpp
        lines:
          - 97
          - 134
        sha256: 0265b837d0b0a3e724c158f57c422ecbacd373f36a7191f6bae919a0ab7648de
        licence: MIT
        note: fill_surface_arrays in voxel_mesher_transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/voxel_mesher_transvoxel.cpp
        lines:
          - 281
          - 333
        sha256: 67fff63d31c256841c0e553cb7836a58bf3e9c27f47cf9594836e2cdc9e3ad7f
        licence: MIT
        note: tls_cache in voxel_mesher_transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/voxel_mesher_transvoxel.cpp
        lines:
          - 350
          - 386
        sha256: dd94cdd4e1883f3069901d6f232f145f5e838dcd0355ff68c0943577eb4d84cc
        licence: MIT
        note: collision_surface in voxel_mesher_transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/voxel_mesher_transvoxel.cpp
        lines:
          - 402
          - 443
        sha256: 25fe1028b3bcbd3d64b0b9e9e30c6db1acb897c66aee2095363b8c4886ca9978
        licence: MIT
        note: build_transition_mesh in voxel_mesher_transvoxel.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: meshers/transvoxel/voxel_mesher_transvoxel.cpp
        lines:
          - 502
          - 508
        sha256: f81b02f90b1d5f37e616a4d29c7731df975b66c830df7bf5972b2b2d099a8dd2
        licence: MIT
        note: set_edge_clamp_margin in voxel_mesher_transvoxel.cpp
related:
  - voxels.binary-greedy-meshing
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A signed density field sampled on a grid, chunked at several resolutions.

## Reference mechanism

Inside chunks, the 8 corner signs of each cell index a table of triangulations (a modified marching cubes table that avoids holes). Where a chunk borders a finer one, a thin transition cell samples 9 points on the fine face and 4 on the coarse face and uses a second table to connect them without cracks.

## Data contract

Tables: regular cell class, vertex data, transition cell class and data. In: densities. Out: triangles with vertex positions on edges.

## Implementation sequence

1. Sample density.
2. Regular cells via tables.
3. Transition cells on faces bordering finer chunks.
4. Reuse vertices along shared edges.

## Pitfalls and failure modes

Normals across LOD borders need the shifted vertex trick from the dissertation.

## Performance notes

Linear in cells.

## Test vectors

None yet.

## Alternatives

Dual contouring for sharp features.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: godot_voxel Transvoxel mesher (Zylann/godot_voxel). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

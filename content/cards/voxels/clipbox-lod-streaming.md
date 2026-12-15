---
id: voxels.clipbox-lod-streaming
title: "Voxel streaming: sliding boxes per detail level, counted blocks, seamless swaps"
summary: Each detail level keeps a box of blocks around every viewer. Moving loads or drops only the slabs between old and new box. Viewer counts keep shared blocks alive, and a coarse block stays until its finer children are ready.
domain: voxels
tags:
  - voxels
  - streaming
  - lod
  - chunks
  - clipbox
  - meshing
  - collision
  - large-world
  - discovered-via-blueprintbin
status: draft
diagram:
  file: clipbox-lod-streaming.svg
  alt: 'Outline of Voxel streaming: sliding boxes per detail level, counted blocks, seamless swaps. Left: the 6 steps of the implementation sequence in order, from "For every viewer and level compute a box of block coordinates from position and distances" to "Keep a coarse block until all its finer children are loaded, then swap in one step". Right: the implementation it describes: Per-level boxes, neighbour rule, counted blocks, parent-child swap (Zylann/godot_voxel). Bottom: the main cost note.'
references:
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 53
      - 104
    sha256: 5f76ecacce61f00a307cc6479664fcaad8e92c257d2be794f4d90315ad7aa86b
    licence: MIT
    note: get_base_box_in_chunks in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 106
      - 135
    sha256: be428b9fb0de623ed5439b23f94765ace424328a44668dac4e32dea4830b19a4
    licence: MIT
    note: get_relative_lod_distance_in_chunks in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 151
      - 199
    sha256: 8fcb9e9ebdca04fabdddb164ca6743c4fa27f2c3c5bdfa266467cd6fb529bdde
    licence: MIT
    note: view_distance_scale in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 262
      - 313
    sha256: 8cdbe759814799bbf70a80c9195c7e962c434e2c7d5b2372d47a69f2383166c9
    licence: MIT
    note: enforce_neighboring_rule in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 341
      - 399
    sha256: 2a0fd6170a5cc22ab0233d30ced5d4132affb4cd9396e6a22d459395da2463dc
    licence: MIT
    note: mesh_to_data_factor in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 416
      - 469
    sha256: 7901e1d791ecd2fd3f055586f02c778712535cc3051389c830b71d9a08fbacfe
    licence: MIT
    note: add_loading_block in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 558
      - 617
    sha256: 0c9fa0cfce4249414ebb8838df7e306f625c89baacf68650705f0a0766f975a8
    licence: MIT
    note: unview_area in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 789
      - 840
    sha256: eb64042b95744e453b01399a3dec75e24d18478c5a8b65e5c878a46d3f7795e7
    licence: MIT
    note: data_available in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 901
      - 957
    sha256: 535d7885edddc12695561c86d6bccae7d730a030dfa47a12501139860596db5f
    licence: MIT
    note: collision_needed in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 974
      - 1033
    sha256: 5d9aa4e7912a64b8af3b7f5c8eee2b4c19e438209990b7ba10ca5c11b61ad6c7
    licence: MIT
    note: child_bpos0 in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 1125
      - 1165
    sha256: 9591cae64aa4913ae7e623b572f61e6036ef4c661a8b5f36129d57ad6845a0ae
    licence: MIT
    note: difference_to_vec in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 1524
      - 1569
    sha256: 80971d91734b1d5fee8f01552ef315b3cc547ab5f51bdc83588c67c0a866079c
    licence: MIT
    note: all_siblings_loaded in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 1594
      - 1621
    sha256: 02c74bec2f96312da26488acee41d82c8fd4503dde19a36827886b99772571e3
    licence: MIT
    note: update_transition_masks in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
    lines:
      - 1647
      - 1687
    sha256: 307564b04210669965582524c545689a7cb96567bc2234e56c2264564f7cfdde
    licence: MIT
    note: process_mesh_blocks_sliding_box in voxel_lod_terrain_update_clipbox_streaming.cpp
  - kind: code
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    path: terrain/variable_lod/voxel_lod_terrain_update_octree_streaming.cpp
    lines:
      - 205
      - 219
    sha256: b6143a17b4a73cbce280087eec392687021a55cca8b3e4b6c5e5356e020e5f5f
    licence: MIT
    note: octree_region_extent in voxel_lod_terrain_update_octree_streaming.cpp
implementations:
  - id: zylann-godot-voxel
    variant: Per-level boxes, neighbour rule, counted blocks, parent-child swap
    repo: Zylann/godot_voxel
    commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
    tech: C++ / C
    licence: MIT
    summary: Each viewer gets a data box and a mesh box per detail level. Boxes are rounded to even coordinates and grown so each finer level has a coarser ring around it. Each tick only the difference between new and old boxes loads or unloads; blocks count viewers separately for visuals and collisions. Transition masks fix seams.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 53
          - 104
        sha256: 5f76ecacce61f00a307cc6479664fcaad8e92c257d2be794f4d90315ad7aa86b
        licence: MIT
        note: get_base_box_in_chunks in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 106
          - 135
        sha256: be428b9fb0de623ed5439b23f94765ace424328a44668dac4e32dea4830b19a4
        licence: MIT
        note: get_relative_lod_distance_in_chunks in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 151
          - 199
        sha256: 8fcb9e9ebdca04fabdddb164ca6743c4fa27f2c3c5bdfa266467cd6fb529bdde
        licence: MIT
        note: view_distance_scale in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 210
          - 249
        sha256: fc8aeccdb9ff3ea537bc79b14caadbcb220fce7cca0fd366616281df2e5a78ce
        licence: MIT
        note: local_position_voxels in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 262
          - 313
        sha256: 8cdbe759814799bbf70a80c9195c7e962c434e2c7d5b2372d47a69f2383166c9
        licence: MIT
        note: enforce_neighboring_rule in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 341
          - 399
        sha256: 2a0fd6170a5cc22ab0233d30ced5d4132affb4cd9396e6a22d459395da2463dc
        licence: MIT
        note: mesh_to_data_factor in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 416
          - 469
        sha256: 7901e1d791ecd2fd3f055586f02c778712535cc3051389c830b71d9a08fbacfe
        licence: MIT
        note: add_loading_block in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 558
          - 617
        sha256: 0c9fa0cfce4249414ebb8838df7e306f625c89baacf68650705f0a0766f975a8
        licence: MIT
        note: unview_area in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 726
          - 745
        sha256: 9a5ac9b0ca194e678300bfe946b52905566f2a21215ceabd71aab3eeb68f2169
        licence: MIT
        note: schedule_mesh_load in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 789
          - 840
        sha256: eb64042b95744e453b01399a3dec75e24d18478c5a8b65e5c878a46d3f7795e7
        licence: MIT
        note: data_available in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 901
          - 957
        sha256: 535d7885edddc12695561c86d6bccae7d730a030dfa47a12501139860596db5f
        licence: MIT
        note: collision_needed in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 956
          - 965
        sha256: 9b866cfd435baaf65c40715384140ebaab3a61bdd1df69832b1bd72d613ce743
        licence: MIT
        note: mesh_blocks_to_drop_collision in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 974
          - 1033
        sha256: 5d9aa4e7912a64b8af3b7f5c8eee2b4c19e438209990b7ba10ca5c11b61ad6c7
        licence: MIT
        note: child_bpos0 in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 1125
          - 1165
        sha256: 9591cae64aa4913ae7e623b572f61e6036ef4c661a8b5f36129d57ad6845a0ae
        licence: MIT
        note: difference_to_vec in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 1172
          - 1192
        sha256: 70a009dbb866df441ca3ecaf2d018c22e24df6570ff6da26c769e52e6fc72e8f
        licence: MIT
        note: unview_mesh_box in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 1524
          - 1569
        sha256: 80971d91734b1d5fee8f01552ef315b3cc547ab5f51bdc83588c67c0a866079c
        licence: MIT
        note: all_siblings_loaded in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 1594
          - 1621
        sha256: 02c74bec2f96312da26488acee41d82c8fd4503dde19a36827886b99772571e3
        licence: MIT
        note: update_transition_masks in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_clipbox_streaming.cpp
        lines:
          - 1647
          - 1687
        sha256: 307564b04210669965582524c545689a7cb96567bc2234e56c2264564f7cfdde
        licence: MIT
        note: process_mesh_blocks_sliding_box in voxel_lod_terrain_update_clipbox_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_octree_streaming.cpp
        lines:
          - 23
          - 81
        sha256: 577085937daee985f384fe7de4992ecb090e8ee72a98b1bc9fd275edce16fde3
        licence: MIT
        note: data_block_region_extent in voxel_lod_terrain_update_octree_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_octree_streaming.cpp
        lines:
          - 130
          - 187
        sha256: 7908f30761b34f16785530cd23278d5f96d732a0b1e316f36d0f9e803ca87426
        licence: MIT
        note: mesh_block_region_extent in voxel_lod_terrain_update_octree_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_octree_streaming.cpp
        lines:
          - 205
          - 219
        sha256: b6143a17b4a73cbce280087eec392687021a55cca8b3e4b6c5e5356e020e5f5f
        licence: MIT
        note: octree_region_extent in voxel_lod_terrain_update_octree_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_octree_streaming.cpp
        lines:
          - 257
          - 315
        sha256: ac3d47de336fb2c674daf3e861b5b8310b06c08ae03a39b4e4e86fa6fb9d5008
        licence: MIT
        note: last_octree_region_box in voxel_lod_terrain_update_octree_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_octree_streaming.cpp
        lines:
          - 467
          - 524
        sha256: c3c9efe152dd3705158353d19b54d42c468dc79fc8e516271cb0b731fe0e08dc
        licence: MIT
        note: data_blocks_box in voxel_lod_terrain_update_octree_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_octree_streaming.cpp
        lines:
          - 537
          - 553
        sha256: 615a5fa92c37adc11e5cdaa24d7397f49fa101925bb1b8e43d6fb68fdf9508b1
        licence: MIT
        note: force_update_octrees in voxel_lod_terrain_update_octree_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_octree_streaming.cpp
        lines:
          - 643
          - 678
        sha256: 4dd5e3cd436e1f37ba4c98efda0bed1d53d9017194831f3d372932e89aa7f1a2
        licence: MIT
        note: can_split in voxel_lod_terrain_update_octree_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_octree_streaming.cpp
        lines:
          - 681
          - 738
        sha256: 34b944db56e157d00b91895240ff3136dfcf221cc7d894a3381b7d18b29a0119
        licence: MIT
        note: can_join in voxel_lod_terrain_update_octree_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_octree_streaming.cpp
        lines:
          - 743
          - 781
        sha256: bfaf3dba2121e51cb5d7ab670a049af53a6d6005143672258c4ed5ff8a0201fc
        licence: MIT
        note: process_octree_streaming in voxel_lod_terrain_update_octree_streaming.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/lod_octree.h
        lines:
          - 194
          - 215
        sha256: ec07940c36a846cb781517ce0e736e8b5927d6fe432b07a13d0032d08049e39e
        licence: MIT
        note: is_below_split_distance in lod_octree.h
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/lod_octree.h
        lines:
          - 286
          - 341
        sha256: fb2264ebde25ae11386547d374985b9f630bfd7559d804b1e953c15b43c95bc4
        licence: MIT
        note: has_split_child in lod_octree.h
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_task.cpp
        lines:
          - 127
          - 185
        sha256: ac8e6af0916f7389c0eb2bf470b6ee8700efa45177797ee49919462adbf7dc3e
        licence: MIT
        note: quick_reloading_blocks in voxel_lod_terrain_update_task.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_task.cpp
        lines:
          - 229
          - 268
        sha256: 9e31e944749f99d33fd4bb17bb79d4862b76252628253dbdce3d7d1e856fc3de
        licence: MIT
        note: apply_block_data_requests_as_empty in voxel_lod_terrain_update_task.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_task.cpp
        lines:
          - 344
          - 394
        sha256: 341b8c4b511465ee6cd5a8da65f742b7e404982d6dadbed01ecd3ae80ba2c4e2
        licence: MIT
        note: get_blocks_with_voxel_data in voxel_lod_terrain_update_task.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_task.cpp
        lines:
          - 703
          - 738
        sha256: be25edba4c7876863569f9157c45713a19343f1d25bff31d90c0d23bcd225679
        licence: MIT
        note: visible_neighbors_of_same_lod in voxel_lod_terrain_update_task.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_task.cpp
        lines:
          - 740
          - 795
        sha256: 9662e0ae0f6d503e509dce35e6514bf30d51c9c0834e2ff95576e07d97c0763a
        licence: MIT
        note: lower_neighbor_pos in voxel_lod_terrain_update_task.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_task.cpp
        lines:
          - 797
          - 844
        sha256: 6beee3d16b1ab4593f352c58268cc37fffa3c854c276082f76a9d859c5cbb293
        licence: MIT
        note: update_transition_masks in voxel_lod_terrain_update_task.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_task.cpp
        lines:
          - 912
          - 971
        sha256: 1a9ce37ade5a185b89dcaf5ffec5b07ae2abb748a9cfa3f0eedb2ca187f591fe
        licence: MIT
        note: flush_pending_lod_edits in voxel_lod_terrain_update_task.cpp
      - kind: code
        repo: Zylann/godot_voxel
        commit: 5c13111d4589f0a2b0ea7fb07837776ab714230b
        path: terrain/variable_lod/voxel_lod_terrain_update_task.cpp
        lines:
          - 991
          - 1047
        sha256: d12bf6415d8df4c2042b6e5b7b8085f06496af58f23434ebc5b32c8be8f7176d
        licence: MIT
        note: send_mesh_requests in voxel_lod_terrain_update_task.cpp
related:
  - procedural.transvoxel
  - terrain.cdlod-quadtree
  - terrain.map-tile-streaming
  - terrain.nested-window-cascades
  - voxels.sparse-brick-map
  - voxels.marching-cubes
  - tooling.job-system
  - engine.frame-budgeted-work
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The voxel data on disk or in the generator. Streaming only decides which blocks to load."
  - "Gameplay queries near the player, which read the finest level."
---

## Inputs and assumptions

A voxel volume with bounds, divided into data blocks (the stored voxels) and larger or equal mesh blocks (the drawn and collidable geometry). A number of detail levels, where level n has blocks 2^n times wider. Settings: how far level 0 reaches, an extra distance added for every further level, and the maximum view distance. Viewers, each with a world position, a horizontal and a vertical view distance, and flags for whether it needs visuals and whether it needs collisions (a server-side or physics-only viewer needs only collisions). A task system that loads or generates data blocks and builds meshes in the background, and tasks that can be cancelled.

## Reference mechanism

Boxes. For each viewer and each detail level the update computes a box of block coordinates. The viewer's position is converted to volume voxels and its view distances are scaled by the volume's transform and capped by the volume's own maximum. The distance in blocks for level 0 is the level 0 distance divided by the mesh block size (at least 1). For level n above 0 it is the level 0 distance shifted right by n plus the extra distance, so each level reaches roughly the same area in its own bigger blocks. The last level is stretched to at least the maximum view distance. The box is then floor((position - distance) / block size) to ceil((position + distance + 1) / block size). For every level except the last, the minimum is rounded down and the maximum rounded up to even numbers, so that blocks of a level always come in groups that exactly tile one block of the next level.

Neighbour rule. Level n's box is merged with the smallest box that contains the next finer level's box halved, plus one block of padding, again rounded to even. That guarantees a ring of coarser blocks around every finer block, so adjacent blocks never differ by more than one level, which is what the seam fix needs. Boxes are clipped to the volume bounds. When streaming is on, the data box for each level is the mesh box scaled to data block units and padded by one block (meshing needs the neighbours' voxels), then clipped.

Difference, not rebuild. Each tick, for each level where the new box differs from the previous one, the code takes the new box minus the old box (up to six slabs) and views those blocks, and the old box minus the new box and unviews them. A data block that is requested is put in a loading map with a viewer count and a cancellation token the first time it is wanted; a second viewer only raises the count. Unviewing lowers the count, and at zero the task is cancelled and the entry removed. Blocks already in memory are only counted. Unloaded blocks that were modified are returned in a list so they can be saved.

Meshes. Mesh blocks count viewers separately for visuals and for collisions. The first viewer of either kind triggers an update: it is scheduled only when all the data blocks in the padded area are present (otherwise it waits for the data to arrive), and scheduling a block that is already scheduled just ORs in the visual flag. When viewers leave, the counts drop; if both are zero the pending task is cancelled, the block is taken off the pending list by swapping the last entry into its slot and fixing that entry's index, and the block is queued for unloading. If only the visual count or only the collision count reaches zero, just that part is dropped.

Swapping detail levels. A coarse block stays visible until the finer ones are ready. When a finer block leaves the range, the parent covering it is switched on if it is not already (unless that parent's first child still has a viewer), and separately for visuals and collisions. When a new block finishes loading, the code looks at its parent: if the parent is active and all eight siblings are loaded, the parent is switched off and the eight children are switched on, and the same check runs one level further down. Because a block is only switched off after its replacements are loaded, there are no holes and no moment with both showing. After any activation change, the affected levels (a bit mask covering three levels starting at the changed one) have their transition masks recomputed, so border blocks rebuild their edge strips to meet the neighbouring level without a crack.

Tick order. Update viewers and their boxes, then data blocks, then mesh blocks, then drop viewers that were removed, then start meshing for data that has just loaded, and finally process visibility changes for meshes that have just finished.

Octree alternative. An older path keeps one box per level centred on the viewer's block with an extent derived from the level 0 distance, and a set of large octree roots around the viewer (extent from the view distance divided by the octree size) that decide subdivision as the viewer approaches.

## Data contract

box(level, viewer) = [floor((p - d)/c), ceil((p + d + 1)/c)) per axis, c = blockSize << level, d = distanceInBlocks(level) * c. distanceInBlocks(0) = max(1, ceil(lod0Distance)/meshBlock); distanceInBlocks(n>0) = (lod0Blocks >> n) + extraBlocks; the last level is at least ceil(maxViewVoxels / c). Round to even on every level except the last. box(n) = merge(box(n), pad(halve(box(n-1)), 1)). Loading set = new - old; unloading set = old - new. Block.visualViewers and Block.collisionViewers are counters; the block exists while either is above zero. Switch a parent off only when all 8 children are loaded; switch it on when a child leaves range.

## Implementation sequence

1. For every viewer and level compute a box of block coordinates from position and distances.
2. Round to even, merge with the halved finer box plus padding, clip to bounds.
3. Compare with last tick's box and handle only the new and old slabs.
4. Keep per-block viewer counts for data, visuals and collisions; cancel tasks at zero.
5. Schedule a mesh only when every neighbouring data block it needs is present.
6. Keep a coarse block until all its finer children are loaded, then swap in one step.
7. Rebuild transition masks for blocks whose neighbour level changed.
8. Run the steps in a fixed order each tick.

## Pitfalls and failure modes

Rebuilding the whole set of visible blocks every tick cost the same however little the viewer moved; the difference approach cost nothing when the box has not changed. Without even rounding, a group of finer blocks can straddle two coarser blocks and cannot be swapped as a unit. Without the neighbour ring, a fine block can meet a block two levels coarser and the seam fix cannot cover it. Counting viewers only once means a second player leaving unloads the first player's terrain. Treating collision like visuals draws geometry on a server with no screen and hides collision-only needs; keeping separate counts avoids both. Meshing a block before its padded neighbours have loaded gives cracks at chunk borders. Cancelled tasks must actually stop, or fast movement queues work nobody wants. Removing items from the pending list by swapping needs the moved item's stored index to be fixed.

## Performance notes

Per tick the work is proportional to the number of blocks entering or leaving a box, not to the number of loaded blocks. An even-rounded box moves in steps of two blocks of its own size, so on a steady walk the update fires only now and then and in bursts. The heavy work (generation, meshing) runs in background tasks. No timings were measured for this card.

## Test vectors

One axis, block size 16 voxels at level 0, level 0 distance 64 voxels, viewer at 100: the distance is 64/16 = 4 blocks, so the box is floor(36/16) = 2 to ceil(165/16) = 11, which rounds to even as 2 to 12, ten blocks. At 117 the minimum is floor(53/16) = 3 and rounds to 2 again and the maximum is ceil(182/16) = 12: the box has not changed after moving 17 voxels. At 128 it is 4 to 14. Level 1 (blocks of 32) with an extra distance of 2 blocks has distance (4 >> 1) + 2 = 4 blocks; with an extra of 0 it would have 2 blocks, box floor(36/32) = 1 to ceil(165/32) = 6, rounded to 0 to 6, but level 0's box 2 to 12 halved is 1 to 6, padded to 0 to 7, so the level 1 box must grow to cover at least 0 to 7, which is 0 to 8 once rounded to even. The last level at a maximum view of 256 voxels with blocks of 64 needs at least 4 blocks.

## Alternatives

A geometry clipmap or a quadtree over a height field (see the terrain cards) streams two-dimensional tiles and is cheaper, but cannot hold caves or overhangs. Fixed-radius chunk loading with a single level of detail is simple and fine for small views. Octree-based voxel renderers (sparse voxel octrees and brick maps) stream by traversal depth on the GPU and avoid meshes altogether. A virtual-texturing approach pages whole regions on demand and swaps by page.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Zylann/godot_voxel (MIT), read at the pinned commits above. This card is the registry's own description of that code.

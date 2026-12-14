---
id: geometry.cluster-lod-dag
title: Cluster LOD hierarchies for virtual geometry
summary: Split a mesh into small clusters, repeatedly group neighbouring clusters, lock the group borders, simplify each group to half its triangles and split it again, and at runtime pick clusters whose simplification error is too small to see.
domain: geometry
tags:
  - virtual-geometry
  - meshlets
  - lod
  - simplification
  - nanite
  - discovered-via-blueprintbin
status: draft
diagram:
  file: cluster-lod-dag.svg
  alt: 'Outline of Cluster LOD hierarchies for virtual geometry. Left: the 6 steps of the implementation sequence in order, from "Split the mesh into clusters of about 128 triangles" to "Cull and rasterise survivors into a visibility buffer". Right: the 2 implementations the card compares: Bevy meshlets (bevyengine/bevy), three.js MeshletGeometryUtils (mrdoob/three.js). Bottom: the main cost note.'
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_pbr/src/meshlet/from_mesh.rs
    lines:
      - 445
      - 489
    sha256: 0fa54e5c0acea657140ff6dad88e15e32492ae3d7050c71370bd5c693ac452af
    licence: Apache-2.0
    note: group_meshlets in from_mesh.rs
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_pbr/src/meshlet/from_mesh.rs
    lines:
      - 491
      - 524
    sha256: b7573e201c2562373c0c580fbd3e92c8250f2d058fd50f21403ac1d95d1307e0
    licence: Apache-2.0
    note: lock_group_borders in from_mesh.rs
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_pbr/src/meshlet/from_mesh.rs
    lines:
      - 526
      - 570
    sha256: c391589a8300df3ae2c8c15b3da1c82ce3140ed5d5edb336d5ab8e99cc316b67
    licence: Apache-2.0
    note: simplify_with_attributes_and_locks in from_mesh.rs
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_pbr/src/meshlet/cull_clusters.wesl
    lines:
      - 27
      - 60
    sha256: 398a6f22f9f863bb8010792ca71853b391eee31ccbcd603dc91a15f130e2a650
    licence: Apache-2.0
    note: cull_clusters in cull_clusters.wesl
implementations:
  - id: bevyengine-bevy
    variant: Bevy meshlets
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    tech: Rust / WESL
    licence: Apache-2.0
    summary: Bevy's meshlet builder groups connected meshlets with METIS weighted by shared vertices, locks vertices shared between groups, simplifies each group with meshoptimizer, records the group error and bounding sphere, and culls clusters on the GPU by projected error in two passes before rasterising into a visibility buffer.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 23
          - 34
        sha256: 347dbe31b9ab83d464ed82f4b09ab4f278272092b2bf43b27b20e67495237fff
        licence: Apache-2.0
        note: SIMPLIFICATION_FAILURE_PERCENTAGE in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 71
          - 120
        sha256: 487e6faca2540d08e11d56319414ab905ef53d22a6be426a49a7d24f6673f0fd
        licence: Apache-2.0
        note: generate_position_remap in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 122
          - 161
        sha256: 42a01eaad3c8ec9db9b316121305cd1d316dde23e5c5e84613e12f83957fe19e
        licence: Apache-2.0
        note: group_error in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 164
          - 204
        sha256: c74de21cf39e310ffcaac4451a0147ad2ac9f5d31e83182ab4980bb39d31e24e
        licence: Apache-2.0
        note: stuck_tris in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 246
          - 276
        sha256: ec458cef4fb02d369d14f799b72b280e177bc09829b941003320788d819ff04b
        licence: Apache-2.0
        note: validate_input_mesh in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 284
          - 339
        sha256: 2545e99dc1ac6635acaad78e85ad792c0d48fc7246019cc1df8a965e9df53452
        licence: Apache-2.0
        note: triangle_pair_to_shared_vertex_count in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 341
          - 393
        sha256: bfe0e9a9021e05910ad1cbb807b3cef15faf84c2d6d86e16ea387688864d5db2
        licence: Apache-2.0
        note: build_meshlets in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 396
          - 442
        sha256: 80672e9d4c25df058d4444d9f70b992a303852a921e919d608e50eedd175b44a
        licence: Apache-2.0
        note: find_connected_meshlets in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 445
          - 489
        sha256: 0fa54e5c0acea657140ff6dad88e15e32492ae3d7050c71370bd5c693ac452af
        licence: Apache-2.0
        note: group_meshlets in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 491
          - 524
        sha256: b7573e201c2562373c0c580fbd3e92c8250f2d058fd50f21403ac1d95d1307e0
        licence: Apache-2.0
        note: lock_group_borders in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 526
          - 570
        sha256: c391589a8300df3ae2c8c15b3da1c82ce3140ed5d5edb336d5ab8e99cc316b67
        licence: Apache-2.0
        note: simplify_with_attributes_and_locks in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 921
          - 945
        sha256: 66898ef68e3ed94299454e72992976dee8b18f64419e342f653475c7703c90b1
        licence: Apache-2.0
        note: remapped_cull_data in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 978
          - 983
        sha256: 6af7a97a23cd589e63f79ec419354f5717f50b0db75181cbb59baf7e9707dbe0
        licence: Apache-2.0
        note: verify_bvh in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/from_mesh.rs
        lines:
          - 996
          - 1040
        sha256: f2350e223edc3422e05946a17ef3acb547fc2b9307e28eff62fd9f1408d3eba3
        licence: Apache-2.0
        note: verify_bvh in from_mesh.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/cull_clusters.wesl
        lines:
          - 27
          - 60
        sha256: 398a6f22f9f863bb8010792ca71853b391eee31ccbcd603dc91a15f130e2a650
        licence: Apache-2.0
        note: cull_clusters in cull_clusters.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/cull_clusters.wesl
        lines:
          - 62
          - 92
        sha256: 46845eb1c77b4b04d486460aeb8841db509ee376d6982b8dfe792d50d13b4f17
        licence: Apache-2.0
        note: sw_raster in cull_clusters.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/visibility_buffer_software_raster.wesl
        lines:
          - 28
          - 78
        sha256: af002b1c88b3339bcdb1c9ff37e8d195beacb7b03ccba684819d0f9edf68a47c
        licence: Apache-2.0
        note: viewport_vertices in visibility_buffer_software_raster.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/visibility_buffer_software_raster.wesl
        lines:
          - 80
          - 135
        sha256: 986858f5489de5955cdf82b7f3346062efca0019644d66a97bf81796c26c535a
        licence: Apache-2.0
        note: triangle_double_area in visibility_buffer_software_raster.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/visibility_buffer_software_raster.wesl
        lines:
          - 146
          - 181
        sha256: b838dac5299be6daa1e3f3fa3fb25f794bf13d6e74bc424391cedb5d8277beaf
        licence: Apache-2.0
        note: write_visibility_buffer_pixel in visibility_buffer_software_raster.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/visibility_buffer_hardware_raster.wesl
        lines:
          - 28
          - 66
        sha256: b2c3a489ad644f0435ee095917d35b58f9a93ffba7d4387a049f81139288d4a7
        licence: Apache-2.0
        note: fragment in visibility_buffer_hardware_raster.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/visibility_buffer_resolve.wesl
        lines:
          - 39
          - 81
        sha256: 4f2ae252e1fc60ff3974f664255892bb780c1a905c050689998dbe9469a502fe
        licence: Apache-2.0
        note: compute_partial_derivatives in visibility_buffer_resolve.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/meshlet/visibility_buffer_resolve.wesl
        lines:
          - 102
          - 148
        sha256: e5695f1ebbd660cb1a56a459a89727b5d1646243937ca9ee205d03f7238752f2
        licence: Apache-2.0
        note: resolve_vertex_output in visibility_buffer_resolve.wesl
  - id: mrdoob-three-js
    variant: three.js MeshletGeometryUtils
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    tech: JavaScript
    licence: MIT
    summary: The three.js example utility builds a chain of whole-mesh LOD levels with meshoptimizer, each simplified from the previous with attribute weights and pruning, and splits each level into fixed 64-triangle meshlets padded with degenerate triangles.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/utils/MeshletGeometryUtils.js
        lines:
          - 15
          - 61
        sha256: 8d0b569fa656c942ea654d42e01fbae725f2866ca08bd1b36af79958633b98a4
        licence: MIT
        note: LOD_TARGETS in MeshletGeometryUtils.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/utils/MeshletGeometryUtils.js
        lines:
          - 76
          - 115
        sha256: d886517ecb93a59572bc9c847c5d81f95b31c407cc1f4ce5dbe38c86190f766f
        licence: MIT
        note: createMeshlets in MeshletGeometryUtils.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/utils/MeshletGeometryUtils.js
        lines:
          - 120
          - 170
        sha256: 7a3accb6fdf18e656669d63077d8d8afd43c3f201d3eacadb451549a67f295a8
        licence: MIT
        note: remap in MeshletGeometryUtils.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/utils/MeshletGeometryUtils.js
        lines:
          - 172
          - 210
        sha256: cae817efe03e9f03b285e13941a8e652a90c32a19766f5fdb9e79adbd33ede20
        licence: MIT
        note: vertexArray in MeshletGeometryUtils.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/utils/MeshletGeometryUtils.js
        lines:
          - 222
          - 275
        sha256: fac52231466e992d18fe101fa1bd0d61963d03cbce160d5837d2d361534abc10
        licence: MIT
        note: previousError in MeshletGeometryUtils.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/utils/MeshletGeometryUtils.js
        lines:
          - 278
          - 331
        sha256: 2ab4f802dabbbe0419c96e688a11242a9042aa09b8305c496d2409973efce14a
        licence: MIT
        note: chunkArray in MeshletGeometryUtils.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/utils/MeshletGeometryUtils.js
        lines:
          - 361
          - 414
        sha256: dbeb638294b400c97cf9dc55b6edbe1596eb19aac9bed3c07dd7d289384f314d
        licence: MIT
        note: lodOffsetValues in MeshletGeometryUtils.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 53
          - 76
        sha256: 7d9e0faa97d8064c3914a0d5ab3f17ed204f4ff594fa1438e71842aa0ea54553
        licence: MIT
        note: WORKGROUP_SIZE in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 904
          - 940
        sha256: e98d0dbce904617e6e4c603085853cb12bc9257e59415cfa439d3d9e0b49b8fb
        licence: MIT
        note: instanceRecord in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 1064
          - 1090
        sha256: 2f6e35bb02086452a1a7e0d50321cc29a38e843896a24875ce860e960ea5949b
        licence: MIT
        note: cullBounds in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 1103
          - 1120
        sha256: 8ee6ff6afbc464cc0c33c0f5accda0e268217b1064d03add322e90da53543d75
        licence: MIT
        note: screenRadius in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 1157
          - 1187
        sha256: c4f3626d5f95e09a89761fc1f5876056b3ad03feb4a97a80b42ef1b2fab104cd
        licence: MIT
        note: lodLevel in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 1323
          - 1369
        sha256: 9ef919b497c91a1d19d1527122bfd93909355a616a12c4e75a7e9ae5fbd501d3
        licence: MIT
        note: clusterOwner in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 1404
          - 1459
        sha256: 5345a15d247e986cd4fc4dc66ecd8e86e46ed49f02a7aa17dccc34b7a94e9c0b
        licence: MIT
        note: chunkVisible in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 1463
          - 1473
        sha256: 95246beb3c97fb29385b5afc024eac7a8325cf3586cee176b1247e5d7d75cdb3
        licence: MIT
        note: coarse in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 1560
          - 1596
        sha256: 672c8b3588bc282d650c461d5a524a5ebc917ebd6238670bd0193a2c34d50ce3
        licence: MIT
        note: computeObjectOcclusion in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 2258
          - 2308
        sha256: 86e860ab8ecd6b84624010442eb5e7aab63bddcc57f441ef4367d8c94320deba
        licence: MIT
        note: MeshletGeometryPool in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 2781
          - 2814
        sha256: c7c4661597a07d99ae410b5f3cb6718773e9fad32d02f7ecb7b691f5fab4baf8
        licence: MIT
        note: clusterSource in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 3810
          - 3833
        sha256: 473224913a69741621ab79e90d4489cbd9e0b92e2671182ac9bbf73654c7a20a
        licence: MIT
        note: needsUpdate in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 6392
          - 6428
        sha256: bb3c20cd25e528a6febcb336a59a6b807b56f5d1749143ab3cbb264a9cc76a43
        licence: MIT
        note: _updateGeometry in MeshletDrawingPipeline.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: examples/jsm/pipelines/MeshletDrawingPipeline.js
        lines:
          - 6432
          - 6446
        sha256: 9068dbd7032035e6eb5e62c27f335feeb46f71f485457aa47f88a3e058e72be4
        licence: MIT
        note: getQueueCapacity in MeshletDrawingPipeline.js
related:
  - geometry.meshlet-building
  - geometry.mesh-simplification
  - rendering.visibility-buffer
  - rendering.two-pass-occlusion-culling
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A triangle mesh with positions and attributes, a target cluster size (around 128 triangles), a mesh simplifier that can lock vertices, and a graph partitioner.

## Reference mechanism

Build the finest clusters first. Then repeat: find which clusters share vertices and how many; partition that adjacency graph into groups of about four, weighting edges by shared vertex count so groups are compact. Mark every vertex shared between different groups as locked. For each group, merge its clusters' triangles into one index list and simplify to roughly half the triangles with the locked vertices held in place, so the group's border is identical before and after. Record the simplification error, adding the error of the clusters it was built from so error never decreases going up, along with a bounding sphere. Split the simplified group back into clusters (about half as many). Those new clusters become the input to the next round. Because group borders are locked and change between rounds, seams never pile up in one place. The result is a directed acyclic graph: each group of fine clusters has a coarser replacement covering exactly the same border. At runtime a compute shader visits clusters and computes whether the parent group's error, projected to the screen from its bounding sphere, is imperceptible while the cluster's own group error is not. Exactly one level satisfies that for any region, so the selected clusters form a crack-free mesh at the right detail. Frustum and occlusion culling run in the same pass, and survivors are rasterised in hardware or, for tiny triangles, in a software rasteriser writing to a visibility buffer.

## Data contract

Cluster: vertex and triangle ranges, bounding sphere, own group error and sphere, parent group error and sphere. Build: rounds until one cluster or simplification stalls. Runtime test: draw if parent error is perceptible and own error is imperceptible, both projected with the same view.

## Implementation sequence

1. Split the mesh into clusters of about 128 triangles.
2. Build cluster adjacency weighted by shared vertices and partition into groups of about four.
3. Lock vertices on group borders and simplify each group to half its triangles; record error and sphere.
4. Split each simplified group into new clusters and repeat until little is left.
5. At runtime, project each cluster's own and parent error to pixels and keep clusters where the boundary between visible and invisible error falls.
6. Cull and rasterise survivors into a visibility buffer.

## Pitfalls and failure modes

If error is not made monotonic up the hierarchy, a child and its parent can both pass the test and overlap. Simplification sometimes stalls on locked borders; stop or relax when a group barely shrinks. Attribute seams block simplification; collapse across seams at coarse levels. Projecting error with different spheres for parent and child causes cracks.

## Performance notes

Build time is offline and dominated by simplification and partitioning. At runtime cost scales with the number of clusters on screen rather than with mesh triangle count. No numbers were measured for this card.

## Test vectors

A mesh of 1024 clusters reduces to about 512, 256 and so on per round. A cluster whose parent error projects to 0.4 px and own error to 0.1 px with a 1 px threshold is not drawn (the parent is). Vertices on a group border keep the same positions after simplification.

## Alternatives

Discrete whole-mesh LODs are far simpler and fine for small meshes, at the cost of popping. Progressive meshes refine continuously but are hard to parallelise. Impostors replace distant meshes with images.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: bevyengine/bevy (Apache-2.0), mrdoob/three.js (MIT), read at the pinned commits above. This card is the registry's own description of that code.

---
id: ai.navmesh-pathfinding
title: Navigation mesh pathfinding
summary: Find paths with A* over navigation mesh polygons, then pull the string through polygon portals to get a short, straight path.
domain: ai
tags:
  - navmesh
  - a-star
  - pathfinding
status: draft
diagram:
  file: navmesh-pathfinding.svg
  alt: Convex polygons of a navigation mesh. A* over polygons finds a corridor from start to goal. The funnel algorithm pulls a string through the shared edges (portals), giving a short path that bends only at portal corners.
demo:
  id: navmesh
  animated: true
references:
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: Detour/Source/DetourNavMeshQuery.cpp
    lines:
      - 973
      - 1053
    sha256: b5b403ecfbe9cee58c9995e356c35f6aa7a77d2723fa1a2f89d5cea3f425ff87
    licence: Zlib
    note: A* over polygons with a node pool and open list.
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: Detour/Source/DetourNavMeshQuery.cpp
    lines:
      - 1793
      - 1853
    sha256: 107d5deaa28168a6eaeddbae0af17b2571c73ae22f61789ad6d5a4a6a343326b
    licence: Zlib
    note: Funnel (string pulling) through the portal corridor.
  - kind: doc
    title: Recast Navigation documentation
    url: https://recastnav.com/
implementations:
  - id: godotengine-godot
    variant: Godot navigation map queries
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    tech: C++
    licence: MIT
    summary: Godot merges navigation regions into one polygon map by matching edges, connects nearby edges, runs A* over polygons and pulls the result tight with a funnel pass.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/nav_map_3d.cpp
        lines:
          - 79
          - 104
        sha256: 9cb4d155d9ffd10a4dde46af61c427334d2babd5beb0e17e3241c14d3b9d15c4
        licence: MIT
        note: merge_rasterizer_cell_scale in nav_map_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/nav_map_3d.cpp
        lines:
          - 653
          - 657
        sha256: 15ee0c39ce8a65d45ed320f13950f40daf239e85e4ac02b70a116fd1668bac75
        licence: MIT
        note: merge_rasterizer_cell_size in nav_map_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_map_builder_3d.cpp
        lines:
          - 41
          - 74
        sha256: 5bfdbdc8decf70da930f32553d80ab71629e1fccd6bc8e58f0ee858d2f288a9a
        licence: MIT
        note: get_point_key in nav_map_builder_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_map_builder_3d.cpp
        lines:
          - 103
          - 153
        sha256: 72b4681bebb8ebf5dcfbbd68edcdfca7c0bf652cebdeec79638de1f64cc7c71b
        licence: MIT
        note: EdgeConnectionPair in nav_map_builder_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_map_builder_3d.cpp
        lines:
          - 155
          - 188
        sha256: d5153ad1fb31067cca5b476139f55a2ba8f75b4027233f09c41a2c2fb59e4380
        licence: MIT
        note: use_edge_connections in nav_map_builder_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_map_builder_3d.cpp
        lines:
          - 210
          - 268
        sha256: bfe2a5a72c35fb06b4c063ddd048288b86a4f40f0986ec59125aa3ef8d2ee649
        licence: MIT
        note: projected_p1_ratio in nav_map_builder_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_map_builder_3d.cpp
        lines:
          - 395
          - 430
        sha256: 97f9766a23169bc24666fccecf2b1c23bbb8db2b2bc59054607edf780a449a39
        licence: MIT
        note: path_query_slots_mutex in nav_map_builder_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/nav_map_3d.cpp
        lines:
          - 59
          - 69
        sha256: c112a47d153df146606eaaefc3dc8803d888d510445d122605c0b5caa590c4f4
        licence: MIT
        note: NavMapIterationRead3D in nav_map_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/nav_map_3d.cpp
        lines:
          - 147
          - 182
        sha256: 561638b945bca444697c0fb3e3e3334d0a5f616c5e262b8763f0ad4d793d04e9
        licence: MIT
        note: query_path in nav_map_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/nav_map_3d.cpp
        lines:
          - 338
          - 389
        sha256: c8e67e28f39b2e9a91a6b13ee9bffea87cf078d946edb5faadfc12b8c6fac1d7
        licence: MIT
        note: iteration_is_free in nav_map_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 132
          - 145
        sha256: ecdd944dcac624bb38a73d4f6770414b562e8129932107112903a338cddc5ed1
        licence: MIT
        note: _query_task_push_back_point_with_metadata in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 237
          - 277
        sha256: d2186b6b005bc051b370b3cb34983238f01766435995372e396b9bfb2e7f3457
        licence: MIT
        note: _query_task_find_start_end_positions in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 279
          - 317
        sha256: 001442be22ffa43582a66e7a8eef34088ed6cab6bc06d9d11c58ad8221323796
        licence: MIT
        note: new_traveled_distance in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 319
          - 375
        sha256: f39f35e6b3e9812c908840183baf813a5b12e77251ebd42f99b1d4b241920608
        licence: MIT
        note: begin_navigation_poly in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 376
          - 424
        sha256: 25ac3e81594a55bedd774f91ec86fd7c3b3cef260024dd0321496809aa2e8eb3
        licence: MIT
        note: reachable_end in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 425
          - 481
        sha256: a18bb02dfad93d78bfa1e791828efd1b7dfefc2b00195cd002e75dbd123a606d
        licence: MIT
        note: poly_enter_cost in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 484
          - 538
        sha256: 650ae27bc38fab2eb88c897da70ee7b01f3788e4b7138c214123f00a599253d0
        licence: MIT
        note: found_route in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 540
          - 580
        sha256: aaa132ce8d408fad57cc40079cf8abe602910aaae91b6b230cfa6b6a77c60568
        licence: MIT
        note: path_reverse in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 583
          - 618
        sha256: 7afd68a768763619a822818d56583fce9516707a1b3e521437c1550a3d97ac4e
        licence: MIT
        note: _calculate_path_length in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 735
          - 775
        sha256: 1c51064bea5fc3fe1cbea09399c120e4f43ca59639d2e28e559382f486467de0
        licence: MIT
        note: back_edge_closest_point in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 776
          - 828
        sha256: fda28d527900285eafc991e17946b4f4aec9764090590740855ee3a9f59601be
        licence: MIT
        note: THREE_POINTS_CROSS_PRODUCT in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 1246
          - 1279
        sha256: 090a463a3b68a7237fc1695b0e06c22116026090e71044e9543a6ba6410de645
        licence: MIT
        note: _query_task_clip_path in nav_mesh_queries_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: modules/navigation_3d/3d/nav_mesh_queries_3d.cpp
        lines:
          - 1281
          - 1307
        sha256: b4d71ddb0044ddb99701080f91f5ddbe63814b8ca594955763304580bb67e38c
        licence: MIT
        note: _query_task_is_connection_owner_usable in nav_mesh_queries_3d.cpp
  - id: vleue-polyanya
    variant: Polyanya any-angle navmesh search
    repo: vleue/polyanya
    commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
    tech: Rust
    licence: Apache-2.0
    summary: A Rust implementation of Polyanya that searches intervals on polygon edges rather than nodes, giving the shortest any-angle path over a navmesh without a smoothing pass.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/lib.rs
        lines:
          - 477
          - 517
        sha256: 0ee18f309cbddae9959f87a1a8f408a0345995e0fb1b012b6c605221eae08667
        licence: Apache-2.0
        note: path_on_layers in lib.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/lib.rs
        lines:
          - 560
          - 596
        sha256: 6dd1c3568119d5b0c5da28765883a2a2bf63362cf997484902e3913b0c8430c8
        licence: Apache-2.0
        note: candidate_polygons in lib.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/lib.rs
        lines:
          - 673
          - 707
        sha256: aadd92e29c548c8efa9b84b489439ea7af6878f635743cb6f9afd509882a0b9b
        licence: Apache-2.0
        note: SearchInstance in lib.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/lib.rs
        lines:
          - 742
          - 755
        sha256: e2780f9740cb81fe9514b2c9ca69f49374e61f60b5ff6046e404a58fe6cfccd6
        licence: Apache-2.0
        note: InstanceStep in lib.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/lib.rs
        lines:
          - 1191
          - 1215
        sha256: af7ed74c13f18baf3b1c816dfce7b7bc5e595f2ea928d31f06edf547bb747ef6
        licence: Apache-2.0
        note: SearchNode in lib.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/lib.rs
        lines:
          - 1237
          - 1257
        sha256: 221625f3727ef76ccdd3ce1a29373b51c0402e4848f981a25850d06ca008d338
        licence: Apache-2.0
        note: total_cmp in lib.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/helpers.rs
        lines:
          - 8
          - 44
        sha256: 0a90d0333dc55ef3ef5fdcea8fdaa857ea536112de4ea98b06b432da2b6207a1
        licence: Apache-2.0
        note: Vec2Helper in helpers.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/helpers.rs
        lines:
          - 123
          - 165
        sha256: 3bc8497e6840eee20db0fafd332cd4c23bf4ecb8090953e8ec0bf1492ac081b0
        licence: Apache-2.0
        note: turning_point in helpers.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/helpers.rs
        lines:
          - 172
          - 200
        sha256: ed31448151cd37f596d7d7986e0322e4dd822467e9434865880008b371ddfa71
        licence: Apache-2.0
        note: intersection_time in helpers.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 18
          - 45
        sha256: 5b36f475434bdd59f95da442a0e22e5cdb5e03cfdf206dc837d9b43515645dae
        licence: Apache-2.0
        note: STALL_LIMIT in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 144
          - 149
        sha256: 2831d375d76e06da6f58ee5248db6df4d1d23a4ea8e1c93736f62f19e4d73deb
        licence: Apache-2.0
        note: lands_on in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 166
          - 215
        sha256: 1451f9f33ffe0d34937b625048cd85f3c812a5abf8267d8a2f61bf0982b7fc0f
        licence: Apache-2.0
        note: clip_to_cone in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 243
          - 270
        sha256: 3ec036bcf894a54b8da991d99987de64cda5a34a6c319425df498721ed923072
        licence: Apache-2.0
        note: setup in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 290
          - 318
        sha256: 79bd0092bd62ec0010c980d27e43873d686e11e9aa9362f1c5a8ea2d27bb3465
        licence: Apache-2.0
        note: path_arena in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 320
          - 363
        sha256: abfb81eaf95e7443add98411928a81bc6172f0b1971e946e91493d9ed7ce42b5
        licence: Apache-2.0
        note: starting_polygon in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 373
          - 422
        sha256: e49454c8277c514c7de5e97665c2aa77403e3497e8ac4d216736bbb2c75035a9
        licence: Apache-2.0
        note: stalled_pops in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 437
          - 452
        sha256: 4dea36e2274d25c6279daf4040c3ba7c506f083d432c7b6d0172fd3d22f1cb57
        licence: Apache-2.0
        note: turning_point in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 493
          - 539
        sha256: 9380c6b16e5bd0621a87ad3085dca86ea2bf330ee9b28868d0d162f5a091720c
        licence: Apache-2.0
        note: InstanceStep in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 542
          - 564
        sha256: 946569860fc1dc23d14e2680f1b12e6e91bc8dbfda817aadf1b3ddccf01be175
        licence: Apache-2.0
        note: reconstruct_path in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 809
          - 863
        sha256: 9136923f811bbc639fc2e884131f67c5881aced24d079202ec34d5a4fd3ef7d9
        licence: Apache-2.0
        note: edges_between_triangle in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 893
          - 939
        sha256: b017b9f221df14e98fec3c5b1a84c0c13c7cc77eda5776a1e0fd870759bfcb35
        licence: Apache-2.0
        note: RightNonObservable in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 940
          - 995
        sha256: e9eb32e4b4c8f9f8503a8795aa893c65fd67c00906ef847960ebf351c14d898e
        licence: Apache-2.0
        note: LeftNonObservable in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 1002
          - 1050
        sha256: 1d73c3ea59e00536b6c7b3ed8fd0cbb5e25543a17d85e293f754b97f2d008bcc
        licence: Apache-2.0
        note: add_node in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 1061
          - 1113
        sha256: a20fbb0bf669d274f4d61bc03fad9fce68226be43f82d94849a1e4667b6d3375
        licence: Apache-2.0
        note: root_history in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 1113
          - 1125
        sha256: 8f23153aefb6d82e9563f92c70184649a3cbe6b9162502212ff4d5df88ba3ff2
        licence: Apache-2.0
        note: Vacant in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 1164
          - 1198
        sha256: 838451d51f714707afd6f70e49b1e2650eac66c11ee92590e0189522509beaa3
        licence: Apache-2.0
        note: is_new in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 1208
          - 1224
        sha256: fde9b3950c9725bb7f0d5b74e162e0ea1cceaa9e9115981b079c5205fbc2ade4
        licence: Apache-2.0
        note: MAX_CHAINED_EXPANSIONS in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 1252
          - 1307
        sha256: 64a7dcc65c4234f76346cf051ca527a42af915ae3c0b07b5dc8c6b66c7e46206
        licence: Apache-2.0
        note: is_one_way in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 1309
          - 1357
        sha256: bb355d4be9201f63509d50869fddf3652c3f8829df672ea8bd13bdc400607ce3
        licence: Apache-2.0
        note: RightNonObservable in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 1358
          - 1417
        sha256: 7a940031098b07792afd10aedad85255b57f256aa9e61cd6edce235f8480faa0
        licence: Apache-2.0
        note: LeftNonObservable in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/instance.rs
        lines:
          - 1421
          - 1456
        sha256: 387ced248090c837d08b83dc21f62a5c160d6e0bce36997f8f45d288e851b129
        licence: Apache-2.0
        note: chained_expansions in instance.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/lib.rs
        lines:
          - 1302
          - 1342
        sha256: 9b4167adb36bd02fb84db22b1509b660bc74c4e7903b70db6f717fc7bd0bfdc7
        licence: Apache-2.0
        note: mesh_u_grid in lib.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/lib.rs
        lines:
          - 1345
          - 1386
        sha256: d8802111e467a114b6feb53376ebb5137f13f9decba643d3d9ec3f93c7b15dd8
        licence: Apache-2.0
        note: successors_straight_line_ahead in lib.rs
      - kind: code
        repo: vleue/polyanya
        commit: a297e0476c17dc4f00ea96387c43b568b79e3c96
        path: src/lib.rs
        lines:
          - 1432
          - 1477
        sha256: 779497db3355748dceb651cbf3159267519f582018c17c7a3006b2582d50da83
        licence: Apache-2.0
        note: successors_corner_first_step in lib.rs
related:
  - ai.navmesh-building
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The navigation mesh data. Queries read polygons and portals and never edit the mesh."
  - "Character movement and avoidance, which follow the straight path points without changing their own controller."
---

## Inputs and assumptions

A navmesh (convex polygons with neighbour links), start and end positions, a query filter (area costs, flags).

## Reference mechanism

Locate the start and end polygons. Run A* where nodes are polygons, edge costs are distances between portal midpoints times area cost, and the heuristic is straight-line distance times a scale. The resulting polygon corridor is turned into points with the funnel algorithm: keep a left and right boundary, advance through portals, and emit a corner when a side would cross the other.

## Data contract

In: polygon refs, positions, filter. Out: polygon corridor and straight path points with flags.

## Implementation sequence

1. findNearestPoly.
2. findPath.
3. findStraightPath.
4. Follow with steering; re-plan on corridor changes.

## Pitfalls and failure modes

Long open-list searches on huge meshes; use sliced queries spread over frames.

## Performance notes

Node pool size bounds memory and search size.

## Test vectors

None yet.

## Alternatives

Grid A* or flow fields for many agents to one goal.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementations listed on this card: Godot navigation map queries (godotengine/godot) and Polyanya any-angle navmesh search (vleue/polyanya). The source is the upstream code, read at the pinned commits in those entries. This card is the registry's own description of that code.

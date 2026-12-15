---
id: ecs.system-scheduling
title: ECS system scheduling by data access
summary: "Run game systems in parallel safely: record which components and resources each system reads and writes, let only compatible systems overlap, honour explicit orderings, and insert sync points where deferred commands must apply."
domain: ecs
tags:
  - ecs
  - scheduling
  - parallelism
  - system-graph
  - command-buffers
  - discovered-via-blueprintbin
status: draft
diagram:
  file: system-scheduling.svg
  alt: "Outline of ECS system scheduling by data access. Left: the 6 steps of the implementation sequence in order, from \"Derive each system's reads, writes and filters from its parameters\" to \"Apply queued commands at sync points, single-threaded\". Right: the implementation it describes: Bevy schedules (bevyengine/bevy). Bottom: the main cost note."
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_ecs/src/schedule/schedule.rs
    lines:
      - 637
      - 674
    sha256: 960c43792464b8326d93d25ef56cdd7d1343a8eabe7466c85cac4bd180dbaa6d
    licence: Apache-2.0
    note: ScheduleBuilt in schedule.rs
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_ecs/src/schedule/node.rs
    lines:
      - 568
      - 588
    sha256: 07fc0f95f21374e72b45ba0c492938f08becb7af79e44ab1f9e297f22487d1d8
    licence: Apache-2.0
    note: initialize in node.rs
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_ecs/src/schedule/node.rs
    lines:
      - 917
      - 973
    sha256: 2220232efdb4a72fa7773896ac3e6028e81eb1ee4d5f49f5833f5f37cab96d51
    licence: Apache-2.0
    note: uninitialized_conditions in node.rs
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_ecs/src/schedule/node.rs
    lines:
      - 590
      - 639
    sha256: 4ea95c113b38ca4364dca2e2eb527a61980fdf11d26011ceb5de46be2b614d05
    licence: Apache-2.0
    note: get_conflicting_systems in node.rs
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_ecs/src/system/access.rs
    lines:
      - 123
      - 134
    sha256: fa37ce467c4fd2f7dfaa64a824ca437eef3c0489a6dcd15f26647dc0a44c4260
    licence: Apache-2.0
    note: is_compatible in access.rs
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_ecs/src/query/access.rs
    lines:
      - 426
      - 477
    sha256: 3adb977b4b9a037c02854fc59a42bc308cc398f1c5a411147c581f383f544b30
    licence: Apache-2.0
    note: get_conflicts in access.rs
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_ecs/src/query/access.rs
    lines:
      - 565
      - 592
    sha256: d4315cd599fd8540e6b76dddb9587abf75e28d6c18047b68b6e5fde1ed26172b
    licence: Apache-2.0
    note: FilteredAccess in access.rs
  - kind: code
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    path: crates/bevy_ecs/src/query/access.rs
    lines:
      - 768
      - 796
    sha256: cdca9393e9274584d7745f68c7433084fea59b60c50e63abd4315074fcd070df
    licence: Apache-2.0
    note: is_ruled_out_by in access.rs
implementations:
  - id: bevyengine-bevy
    variant: Bevy schedules
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    tech: Rust
    licence: Apache-2.0
    summary: Bevy builds a dependency graph from system ordering constraints, detects conflicting pairs from each system's filtered component and resource access, and automatically inserts apply-deferred sync points between systems that queue commands and the systems that must see their results.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/schedule.rs
        lines:
          - 637
          - 674
        sha256: 960c43792464b8326d93d25ef56cdd7d1343a8eabe7466c85cac4bd180dbaa6d
        licence: Apache-2.0
        note: ScheduleBuilt in schedule.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/node.rs
        lines:
          - 568
          - 588
        sha256: 07fc0f95f21374e72b45ba0c492938f08becb7af79e44ab1f9e297f22487d1d8
        licence: Apache-2.0
        note: initialize in node.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/node.rs
        lines:
          - 917
          - 973
        sha256: 2220232efdb4a72fa7773896ac3e6028e81eb1ee4d5f49f5833f5f37cab96d51
        licence: Apache-2.0
        note: uninitialized_conditions in node.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/node.rs
        lines:
          - 590
          - 639
        sha256: 4ea95c113b38ca4364dca2e2eb527a61980fdf11d26011ceb5de46be2b614d05
        licence: Apache-2.0
        note: get_conflicting_systems in node.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/system/access.rs
        lines:
          - 123
          - 134
        sha256: fa37ce467c4fd2f7dfaa64a824ca437eef3c0489a6dcd15f26647dc0a44c4260
        licence: Apache-2.0
        note: is_compatible in access.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/query/access.rs
        lines:
          - 426
          - 477
        sha256: 3adb977b4b9a037c02854fc59a42bc308cc398f1c5a411147c581f383f544b30
        licence: Apache-2.0
        note: get_conflicts in access.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/query/access.rs
        lines:
          - 565
          - 592
        sha256: d4315cd599fd8540e6b76dddb9587abf75e28d6c18047b68b6e5fde1ed26172b
        licence: Apache-2.0
        note: FilteredAccess in access.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/query/access.rs
        lines:
          - 768
          - 796
        sha256: cdca9393e9274584d7745f68c7433084fea59b60c50e63abd4315074fcd070df
        licence: Apache-2.0
        note: is_ruled_out_by in access.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/query/access.rs
        lines:
          - 913
          - 932
        sha256: 42e1515e32389b5d05a5e2920a0aa64e0d6000e699feeb3b36334fde179aae77
        licence: Apache-2.0
        note: is_ruled_out_by in access.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/query/access.rs
        lines:
          - 983
          - 1034
        sha256: f46f309057bb776303206e84b2bdbc176f010819ed93211f63823846d86286d9
        licence: Apache-2.0
        note: combined_access in access.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/query/access.rs
        lines:
          - 1062
          - 1096
        sha256: 3af636c923362bc29fe2317bf71b3a02a69b4adf5fb8057ba86f9effa8ddc92e
        licence: Apache-2.0
        note: IS_RESOURCE in access.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/auto_insert_apply_deferred.rs
        lines:
          - 36
          - 80
        sha256: 2584ab8125f3e37edb8be45cee1d1724e2c8e57aa0ceec7345bd60bbd12a11f7
        licence: Apache-2.0
        note: get_sync_point in auto_insert_apply_deferred.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/auto_insert_apply_deferred.rs
        lines:
          - 82
          - 114
        sha256: 68c893b82816f8f149893e93d3e64e78dc7c5b8c0b20b4e6ad7299408173574f
        licence: Apache-2.0
        note: is_valid_explicit_sync_point in auto_insert_apply_deferred.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/auto_insert_apply_deferred.rs
        lines:
          - 180
          - 217
        sha256: 35c46ce48e5d4a3c96d296d77a37e127aa84a39adf4906900200d6b1d2ceb7bd
        licence: Apache-2.0
        note: target_distance in auto_insert_apply_deferred.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/auto_insert_apply_deferred.rs
        lines:
          - 220
          - 260
        sha256: 4123907404212d94b3b1bed49bb8a48b3dfcb8b2024debc3354472015f1759e9
        licence: Apache-2.0
        note: collapse_set in auto_insert_apply_deferred.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/schedule.rs
        lines:
          - 2449
          - 2504
        sha256: 7971f54a638a491c834d25c1b4e379f2b713b858ea19f9ea70a20ced403b0c67
        licence: Apache-2.0
        note: only_chain_outside in schedule.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/schedule.rs
        lines:
          - 3183
          - 3238
        sha256: 970a18074a715ff315d6bad3d584e5194f998ba7629384101652d4bfae79d2c0
        licence: Apache-2.0
        note: total_dependencies in schedule.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/schedule.rs
        lines:
          - 3240
          - 3254
        sha256: 61aa1f2abb153e4b02154060ad2fdbca09c8d3473184d328b53d0b2c2ae982df
        licence: Apache-2.0
        note: chain_weak_keeps_finish_dependency_for_exclusive in schedule.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/schedule.rs
        lines:
          - 3415
          - 3461
        sha256: bb8cef6b75bd3c75aa9d2043c823f399a176cae39b0487a4960fb44019d4ce6c
        licence: Apache-2.0
        note: chain_weak_materializes_transitive_conflict_edge in schedule.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/schedule.rs
        lines:
          - 3463
          - 3500
        sha256: 96bb43b360059ce909f72f097e51a250db77b2c34a0209bc0260c2da534d7d25
        licence: Apache-2.0
        note: weak_ordering_keeps_edge_shared_with_strict_ordering in schedule.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/schedule.rs
        lines:
          - 3502
          - 3556
        sha256: 63b9f4acf018aec93e2b461f4a0f14f52820f1638a6a2fab8fa67f057285a179
        licence: Apache-2.0
        note: run_if in schedule.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/schedule.rs
        lines:
          - 3558
          - 3617
        sha256: 612eb92672c223e1b1249a5006ca614ec84da4b9a70b7264e22eb8d54878f035
        licence: Apache-2.0
        note: weak_edge_after_ignore_deferred_edge_gets_bubbled_sync_point in schedule.rs
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_ecs/src/schedule/schedule.rs
        lines:
          - 3644
          - 3689
        sha256: 527940e7f651548fc08324b838301009fad55b8e6402064cb70e8407889c9e71
        licence: Apache-2.0
        note: ignore_deferred_still_syncs_before_exclusive_system_in_weak_chain in schedule.rs
related:
  - ecs.archetype-storage
  - ecs.sparse-set-storage
  - tooling.job-system
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Each system's own logic. The scheduler only decides which systems may run at the same time."
  - "Ordering constraints that existing systems already rely on; they become explicit edges instead of being dropped."
---

## Inputs and assumptions

A set of systems, each a function with declared parameters (queries over components, resources, command buffers). Ordering constraints between some systems (before, after, chain) and optional run conditions. A thread pool.

## Reference mechanism

Bevy derives each system's access from its parameters: which component and resource types it reads, which it writes, and which query filters (with, without) narrow the entities it can touch. Two systems are compatible if neither writes something the other reads or writes; an exclusive system that takes the whole world is compatible with nothing. Filters matter: a query for Transform with Player and another for Transform without Player cannot touch the same entity, so they do not conflict even if both write Transform. When the schedule is built, the ordering constraints form a directed graph that must be acyclic, conflicting pairs with no ordering between them are reported as ambiguities, and the executor at run time starts any system whose dependencies have finished and whose access does not clash with the systems currently running. Systems that issue Commands (spawn, insert, despawn) only queue them, because structural changes cannot happen while other systems iterate. The auto-insert pass walks the graph and, wherever a system with deferred commands is ordered before another, adds an ApplyDeferred node between them; sync points at the same graph distance are shared so the number of world-wide pauses stays small, and edges can opt out of this.

## Data contract

Per system: access set (read and write sets of component and resource ids, filters), deferred flag, run conditions. Graph: nodes are systems and sets, edges are before or after constraints. Built schedule: topological order, dependency counts, conflict matrix, inserted sync nodes. Executor: ready queue, running access union.

## Implementation sequence

1. Derive each system's reads, writes and filters from its parameters.
2. Add nodes and ordering edges; reject cycles.
3. Compute pairwise conflicts and report unordered conflicting pairs as ambiguities.
4. Insert a sync point after systems with deferred commands where a later system depends on them; share sync points by distance.
5. At run time, keep a count of unfinished dependencies per system and start ready systems whose access is compatible with everything running.
6. Apply queued commands at sync points, single-threaded.

## Pitfalls and failure modes

Two systems that both write a resource without an ordering run in either order each frame, causing heisenbugs; treat ambiguity reports as errors. Too many sync points serialise the frame; group command-heavy systems together. Exclusive systems block all parallelism while they run. Expecting an entity spawned by Commands to be visible to the next system without a sync point between them is a common mistake.

## Performance notes

Scheduling overhead is small per system, but very fine-grained systems can cost more in task dispatch than they save; a few dozen to a few hundred systems per frame is typical. Parallel speed-up is limited by the longest chain of conflicting systems. No numbers were measured for this card.

## Test vectors

System A reads Position, system B writes Velocity: compatible, may overlap. A writes Position, B reads Position: conflict, must be ordered or reported. A writes Transform for entities With Player, B writes Transform Without Player: compatible. A spawns entities with Commands and B, ordered after A, queries them: a sync point is inserted between A and B.

## Alternatives

A fixed hand-ordered list of systems on one thread is simplest and deterministic. Job graphs built by hand per frame (as in many engines) give full control but no automatic conflict detection. Unity DOTS uses job dependencies on component handles, which is similar but declared by the programmer per job.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: bevyengine/bevy (Apache-2.0), read at the pinned commits above. This card is the registry's own description of that code.

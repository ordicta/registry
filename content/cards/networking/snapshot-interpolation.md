---
id: networking.snapshot-interpolation
title: Snapshot interpolation
summary: Show other players slightly in the past by holding a short buffer of server snapshots and blending smoothly between the two either side of the render time.
domain: networking
tags:
  - snapshot-interpolation
  - entity-interpolation
  - jitter-buffer
  - client-server
  - multiplayer
status: draft
diagram:
  file: snapshot-interpolation.svg
  alt: A timeline of server snapshots arriving at a client at irregular moments, one of them lost. The client renders a little behind the newest snapshot, at a render time that sits between two buffered snapshots. The entity position is blended between those two snapshots by the fraction of the way the render time is from the older to the newer one.
demo:
  id: snapinterp
  animated: true
references:
  - kind: code
    repo: id-Software/Quake-III-Arena
    commit: dbe4ddb10315479fc00086f08e25d968b4b43c49
    path: code/cgame/cg_ents.c
    lines:
      - 996
      - 1008
    sha256: bf2ee1f1a594cb72f1b9cc11a97eb8281fc818225dddfb60f1afebb3be126873
    licence: GPL-2.0-only
    note: The interpolation fraction is the client time minus the current snapshot's server time, divided by the gap between the current and next snapshot's server times (zero when there is no next snapshot or the gap is zero).
  - kind: code
    repo: id-Software/Quake-III-Arena
    commit: dbe4ddb10315479fc00086f08e25d968b4b43c49
    path: code/cgame/cg_ents.c
    lines:
      - 701
      - 729
    sha256: 05dd96247466ca03f4ae387fcd457adf79cc623474fafa0eba26111cce3d116b
    licence: GPL-2.0-only
    note: Each entity's position is evaluated at the current and next snapshot times and blended linearly by that fraction; angles use LerpAngle. A comment notes it prefers interpolating over extrapolating when newer data exists.
  - kind: doc
    title: Glenn Fiedler, Snapshot Interpolation (Gaffer On Games)
    url: https://gafferongames.com/post/snapshot_interpolation/
  - kind: doc
    title: Gabriel Gambetta, Fast-Paced Multiplayer Part III, Entity Interpolation
    url: https://www.gabrielgambetta.com/entity-interpolation.html
implementations:
  - id: cbournhonesque-lightyear
    variant: Lightyear interpolation timeline
    repo: cBournhonesque/lightyear
    commit: 95ab999b288f4285a7ae53c7da85e67081534891
    tech: Rust
    licence: Apache-2.0
    summary: Lightyear keeps confirmed component history on the client and samples it at a delayed interpolation tick, applying received diffs once their base tick is present.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/replication/src/diff_history.rs
        lines:
          - 21
          - 40
        sha256: 737551eaa58a089fdb58a605900a5e2c93a0747f259c4f51647aa375ec158ad9
        licence: Apache-2.0
        note: base_cursor in diff_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/replication/src/diff_history.rs
        lines:
          - 136
          - 193
        sha256: b1150c6d43462e3ee596e483099d8a2d188c95e5e998a695ab6937106bc943d1
        licence: Apache-2.0
        note: record_cursor in diff_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/replication/src/diff_history.rs
        lines:
          - 195
          - 207
        sha256: ead2ef944b219aa46ce6b1b6d58375ebffcc0c48bf9642d146e5d63ca12407a3
        licence: Apache-2.0
        note: cursor_at_or_before in diff_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/replication/src/diff_history.rs
        lines:
          - 229
          - 276
        sha256: 27eaa19f7e67fdce55ed3ffa1f8175b97280d74a1d0d34b6722ea0991cae8028
        licence: Apache-2.0
        note: clear_before_tick in diff_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/replication/src/diff_history.rs
        lines:
          - 304
          - 363
        sha256: be9f3bd84107bae251b3d2b705dbe7b70b208ed0017747c5143fa7330c8e2014
        licence: Apache-2.0
        note: queue_diffs in diff_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/replication/src/diff_history.rs
        lines:
          - 364
          - 420
        sha256: 7c1044004949c809cda4c530c779463a74a33fc6595e74d0824b943dbc97445c
        licence: Apache-2.0
        note: take_ready_update in diff_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/replication/src/diff_history.rs
        lines:
          - 428
          - 443
        sha256: 6768b3bda93a06a04c401817cdf66d323ae59c6564efad2bab751aca44b7fc0b
        licence: Apache-2.0
        note: prune_history_diff_receiver in diff_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/replication/src/diff_history.rs
        lines:
          - 686
          - 704
        sha256: 571dae92b1f663d36371a1e30432409c5a418570916b5f69634b54814d012078
        licence: Apache-2.0
        note: queue_diff_handles_wrapped_diff_indexes in diff_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/core/core/src/confirmed_history.rs
        lines:
          - 146
          - 189
        sha256: 0084058be6e8c4026165b988ba24f2a88982bb8ec0f5a4e15a1aeb62dcd2e721
        licence: Apache-2.0
        note: resolve_state_at_index in confirmed_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/core/core/src/confirmed_history.rs
        lines:
          - 294
          - 353
        sha256: 1fdb38708a29cd1237fb1989f641ea521953ac96c3d6e6cab42bd389c80331ae
        licence: Apache-2.0
        note: push_unchanged in confirmed_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/interpolate.rs
        lines:
          - 29
          - 83
        sha256: 00dce245409f657032b26d34affdfb4974b308451a45a4d44b7c1a31b91b62c1
        licence: Apache-2.0
        note: interpolation_fraction in interpolate.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/interpolate.rs
        lines:
          - 86
          - 119
        sha256: 834dbccf40611569d2e30731f1fb61262a08423ba0de4a77ebe731e710a158f3
        licence: Apache-2.0
        note: apply_interpolation in interpolate.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/interpolate.rs
        lines:
          - 205
          - 238
        sha256: 2e3bb01b8d5d3ea62240a1717ac978301ca5b6dcb66e8e77c98f8194750c5810
        licence: Apache-2.0
        note: has_pending_diff_at_or_before in interpolate.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/interpolate.rs
        lines:
          - 273
          - 307
        sha256: 9eacd710c84b20c4f4efe73246076aeb418276093771900ecf3ddba446e17405
        licence: Apache-2.0
        note: queue_history_presence in interpolate.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/interpolate.rs
        lines:
          - 1155
          - 1181
        sha256: ac8ea69f7a0a0b855864cfe2fcee62af00b947802f8f2b28ed0015f506a79d42
        licence: Apache-2.0
        note: bundle_contextual_interpolation_receives_sample_delta in interpolate.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/interpolate.rs
        lines:
          - 1493
          - 1544
        sha256: 94a271177b9186770eba3482e5eaa6ed8c3c3f7ddd99f405560f74fce26a0acd
        licence: Apache-2.0
        note: take_ready_update in interpolate.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/interpolate.rs
        lines:
          - 1649
          - 1685
        sha256: 4346fe524fa3be52b9f11a5b524d3f711bf7750d2a326a863bf29b1a76c93a5f
        licence: Apache-2.0
        note: component_removal_waits_until_interpolation_tick_reaches_remove_tick in interpolate.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/timeline.rs
        lines:
          - 49
          - 75
        sha256: a4198637397efb25093a18851bb905bb9b2b187b7198f5090eafb50c5284800e
        licence: Apache-2.0
        note: to_duration in timeline.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/timeline.rs
        lines:
          - 189
          - 246
        sha256: 7fe4bf0bae1dc154ef4c7a702ba4a066ab580fd281e082e43cbf2cd4702f16b2
        licence: Apache-2.0
        note: sync_objective in timeline.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/timeline.rs
        lines:
          - 287
          - 316
        sha256: 653a5c882d10409c4f7f1cf3fcd305497c1dd8daa89d87bfb53c4c2c04eed96e
        licence: Apache-2.0
        note: receive_sender_metadata in timeline.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/interpolation/src/timeline.rs
        lines:
          - 423
          - 464
        sha256: ba7186a02991f6352397c8f7de11adf45c74351cf88ae9aec4b031f7ed271951
        licence: Apache-2.0
        note: advance_timeline in timeline.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/types_3d.rs
        lines:
          - 83
          - 134
        sha256: e06592c7f6a5be775ec1d29bb30ce2beaed4575e659a93d25b63f53ddfedf3fb
        licence: Apache-2.0
        note: hermite in types_3d.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/types_3d.rs
        lines:
          - 164
          - 209
        sha256: c8008f3d0e6839c3a9ddedae31f760f5cc5798e3446c7d8ea4336dc3a5debe10
        licence: Apache-2.0
        note: hermite_quat in types_3d.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/types_3d.rs
        lines:
          - 306
          - 362
        sha256: 8942a99acca90e706486b84f1499bef565d56b2e15939163d827a320192f2c80
        licence: Apache-2.0
        note: position_rotation_hermite_uses_velocity_tangents in types_3d.rs
  - id: mirrornetworking-mirror
    variant: Mirror snapshot interpolation
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    tech: C#
    licence: MIT
    summary: Mirror buffers snapshots by remote time, adjusts playback speed from a moving average of delivery time and drift, and interpolates between the two snapshots around the local timeline.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/SnapshotInterpolation/SnapshotInterpolation.cs
        lines:
          - 16
          - 25
        sha256: 6452cb478cbd57477aea5ddeb861d5ecf59b2c4dd269bb69d4f2c00e51899c07
        licence: MIT
        note: RemoveRange in SnapshotInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/SnapshotInterpolation/SnapshotInterpolation.cs
        lines:
          - 34
          - 85
        sha256: 0073d00be6b16c37e2e4670dcd6ee37d74238bb9173ff93daa999e4a78f011a3
        licence: MIT
        note: Timescale in SnapshotInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/SnapshotInterpolation/SnapshotInterpolation.cs
        lines:
          - 91
          - 139
        sha256: 4d9b1db50feb1a2157c998bd2e18d21ca12b65aa923420241a917ba5ed7c4abd
        licence: MIT
        note: TimelineClamp in SnapshotInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/SnapshotInterpolation/SnapshotInterpolation.cs
        lines:
          - 193
          - 216
        sha256: 6a65f6e92b77544c02dbc05a6f14833d91c9a07463caec04c76d9d7649b84f28
        licence: MIT
        note: deliveryTimeEma in SnapshotInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/SnapshotInterpolation/SnapshotInterpolation.cs
        lines:
          - 213
          - 255
        sha256: d6d60efac8d5b81c70dac25474b099c38e39fea7538fe54908f2d1140f9bb0df
        licence: MIT
        note: driftEma in SnapshotInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/SnapshotInterpolation/SnapshotInterpolation.cs
        lines:
          - 265
          - 309
        sha256: 080776608f3b771557f8f50116e426f5aad64cd088d8e0c02d4b413455cb5791
        licence: MIT
        note: Sample in SnapshotInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/SnapshotInterpolation/SnapshotInterpolation.cs
        lines:
          - 318
          - 364
        sha256: 4d90b0aa3bff2b5cf18047ca6f63eeb04dd7ea25f85776048303573769caeb34
        licence: MIT
        note: StepInterpolation in SnapshotInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/SnapshotInterpolation/SnapshotInterpolationSettings.cs
        lines:
          - 17
          - 41
        sha256: 4515c5d6a42eb3e780898da0653b60528466c50c2ba169ef0b486d23e0b08399
        licence: MIT
        note: catchupSpeed in SnapshotInterpolationSettings.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/SnapshotInterpolation/SnapshotInterpolationSettings.cs
        lines:
          - 60
          - 68
        sha256: 600a0b21c9223fb77c069f26936982ba2688c4f9b96f46ca917c92b4cb97b895
        licence: MIT
        note: dynamicAdjustmentTolerance in SnapshotInterpolationSettings.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkClient_TimeInterpolation.cs
        lines:
          - 18
          - 43
        sha256: b9664f5c03eb2a128069b2edfc189d308b2f9567cdee1ea169138d795bc3a388
        licence: MIT
        note: localTimeline in NetworkClient_TimeInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkClient_TimeInterpolation.cs
        lines:
          - 63
          - 98
        sha256: 1054a482ab80f692b3a86f04a57dfe71c5056c259206d1a859ee60d89fecaec8
        licence: MIT
        note: InitTimeInterpolation in NetworkClient_TimeInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkClient_TimeInterpolation.cs
        lines:
          - 101
          - 131
        sha256: ed76320fd2250d935f43d2f860d28424a861f561a68af68727b00967f153bd46
        licence: MIT
        note: OnTimeSnapshot in NetworkClient_TimeInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkClient_TimeInterpolation.cs
        lines:
          - 136
          - 160
        sha256: 672fd96ea4d890226c3fac8a782806c1e5675d1aa02a68147b85592c9677fa1b
        licence: MIT
        note: UpdateTimeInterpolation in NetworkClient_TimeInterpolation.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/NetworkTransform/NetworkTransformBase.cs
        lines:
          - 44
          - 75
        sha256: 43ce44785fc258fe5ae44cde884694be33522cb89db4ea9070e905dc3947d504
        licence: MIT
        note: clientSnapshots in NetworkTransformBase.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/NetworkTransform/NetworkTransformBase.cs
        lines:
          - 243
          - 293
        sha256: e29a9d4c26931591d9aa19beadcf22be7c769f473e11461f36312437b6ccf555
        licence: MIT
        note: Apply in NetworkTransformBase.cs
related:
  - networking.rollback
  - networking.reliable-udp
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The server's snapshot rate and content. The client only buffers and blends what arrives."
  - "The local player's own entity, which uses prediction instead."
---

## Inputs and assumptions

A server that sends the state of every visible entity (a snapshot) at a fixed rate, each stamped with the server time it describes. Packets arrive late, in uneven bursts, and some never arrive. This card covers how the client draws remote entities; your own character is usually predicted locally instead (see Gambetta's series).

## Reference mechanism

The client keeps received snapshots in a small buffer and draws the world at a render time that runs a fixed delay behind the newest data. Gambetta's article describes this as showing other players in the past relative to your own player. For each frame it finds the two snapshots whose times sit either side of the render time and blends between them. In the cited Quake III code, the blend fraction is (client time minus older snapshot time) divided by (newer snapshot time minus older snapshot time), and each entity's position is a straight-line blend between its two snapshot positions, with angles blended along the shorter way round. Fiedler's article sets the delay so the client can lose two packets in a row and still have something to blend towards, plus a frame or two for jitter; his recorded examples use 350 ms at a low send rate. If a snapshot is lost, the client simply blends towards the next one it has.

## Data contract

In: snapshots {server_time, entity_id -> position, rotation, other blendable fields}, the local clock mapped to server time, a delay. Out: per frame, each remote entity's blended state at render time = now - delay. Fields that cannot be blended (spawns, teleports, animation events) are applied when the render time passes their snapshot.

## Implementation sequence

1. Stamp every snapshot with the server tick or time it describes.
2. On the client, store snapshots in time order and drop ones older than the render time.
3. Keep an estimate of server time on the client and set render time = estimated server time - delay.
4. Find the snapshots either side of the render time and compute the fraction.
5. Blend positions linearly and rotations along the shortest arc; snap on teleport flags.
6. If the buffer runs dry, hold the last state or extrapolate briefly, then recover.

## Pitfalls and failure modes

Too short a delay means the buffer often runs out and entities stutter or freeze; too long makes everything feel late. Blending angles as plain numbers spins entities the long way round at the wrap point. Teleports and respawns blend across the map unless flagged. A drifting clock estimate slowly empties or overfills the buffer. Hits must be judged against what the shooter saw, which is in the past, so servers add lag compensation (Gambetta's part IV).

## Performance notes

Blending is a few multiply-adds per entity per frame. The cost is bandwidth: Fiedler's article shows that sending full snapshots is expensive, so real games send deltas against the last acknowledged snapshot and quantise values. No measured numbers were taken for this card.

## Test vectors

Snapshots at times 0 and 100 with x = 0 and x = 10, render time 25: x = 2.5. Render time exactly on a snapshot gives that snapshot's value. Angles 350 and 10 degrees at fraction 0.5 give 0 degrees, not 180. Dropping one snapshot in the middle of steady motion leaves the blended path unchanged for straight-line motion.

## Alternatives

Extrapolation (dead reckoning) from the latest snapshot: no added delay but it overshoots on turns. Rollback with deterministic inputs (see the rollback card) for small player counts. Hermite blending using sent velocities for smoother curves at low send rates.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementations listed on this card: Lightyear interpolation timeline (cBournhonesque/lightyear) and Mirror snapshot interpolation (MirrorNetworking/Mirror). The source is the upstream code, read at the pinned commits in those entries. This card is the registry's own description of that code.

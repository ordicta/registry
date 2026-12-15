---
id: networking.lag-compensation
title: Server-side lag compensation
summary: When a shot arrives, the server moves other players back to where the shooter saw them, using a short history of positions and the shooter's latency and interpolation delay, runs the hit test there, then restores them.
domain: networking
tags:
  - lag-compensation
  - hit-detection
  - shooter
  - rewind
  - multiplayer
  - discovered-via-blueprintbin
status: draft
diagram:
  file: lag-compensation.svg
  alt: "Outline of Server-side lag compensation. Left: the 6 steps of the implementation sequence in order, from \"After every server tick, append each player's position, rotation, bounds and alive flag to a history\" to \"Restore every moved player before simulating anything else\". Right: the 2 implementations the card compares: Source engine lag compensation (ValveSoftware/source-sdk-2013), Lightyear collider history (cBournhonesque/lightyear). Bottom: the main cost note."
references:
  - kind: code
    repo: ValveSoftware/source-sdk-2013
    commit: 80092f45d567dd680e798f1f9245e719f5fe2155
    path: src/game/server/player_lagcompensation.cpp
    lines:
      - 20
      - 50
    sha256: 8564e0b0fc7eb230b286e0ed2978f11698c1a5bc2bc57c19d817f53842c07383
    licence: NOASSERTION
    note: sv_maxunlag in player_lagcompensation.cpp
  - kind: code
    repo: ValveSoftware/source-sdk-2013
    commit: 80092f45d567dd680e798f1f9245e719f5fe2155
    path: src/game/server/player_lagcompensation.cpp
    lines:
      - 137
      - 176
    sha256: 6ff09979332351e36332f70009c3d26dfd5dbf4d5f401eea89d5db859bb08f1f
    licence: NOASSERTION
    note: RestorePlayerTo in player_lagcompensation.cpp
  - kind: code
    repo: ValveSoftware/source-sdk-2013
    commit: 80092f45d567dd680e798f1f9245e719f5fe2155
    path: src/game/server/player_lagcompensation.cpp
    lines:
      - 345
      - 377
    sha256: 6809e1ae5d6df543105d9292b605add60e6f1875f82617f3ad5879b967f48d80
    licence: NOASSERTION
    note: StartLagCompensation in player_lagcompensation.cpp
  - kind: code
    repo: ValveSoftware/source-sdk-2013
    commit: 80092f45d567dd680e798f1f9245e719f5fe2155
    path: src/game/server/player_lagcompensation.cpp
    lines:
      - 440
      - 494
    sha256: 98b30ca370e1c8185bdae0a122ace2bfb3a98df2ca0f5b27083e2b93d308ba40
    licence: NOASSERTION
    note: BacktrackPlayer in player_lagcompensation.cpp
  - kind: code
    repo: ValveSoftware/source-sdk-2013
    commit: 80092f45d567dd680e798f1f9245e719f5fe2155
    path: src/game/server/player_lagcompensation.cpp
    lines:
      - 508
      - 538
    sha256: 55508a7c041bca34162b9b52f30b1dd55c4edec24f38f356168f3b65cf29bd43
    licence: NOASSERTION
    note: prevRecord in player_lagcompensation.cpp
  - kind: code
    repo: ValveSoftware/source-sdk-2013
    commit: 80092f45d567dd680e798f1f9245e719f5fe2155
    path: src/game/server/player_lagcompensation.cpp
    lines:
      - 756
      - 800
    sha256: dfed467ffcadb84e6182f44e01d2abfc6c77a89189bc210958d8a5c3243cbfc3
    licence: NOASSERTION
    note: FinishLagCompensation in player_lagcompensation.cpp
implementations:
  - id: valvesoftware-source-sdk-2013
    variant: Source engine lag compensation
    repo: ValveSoftware/source-sdk-2013
    commit: 80092f45d567dd680e798f1f9245e719f5fe2155
    tech: C++
    licence: NOASSERTION
    summary: Valve's Source SDK records a short track of each player's origin, angles, bounds and animation layers, and before a user command's hit tests it backtracks other players to the command's target time, interpolating between records and refusing to rewind across teleports.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 20
          - 50
        sha256: 8564e0b0fc7eb230b286e0ed2978f11698c1a5bc2bc57c19d817f53842c07383
        licence: NOASSERTION
        note: sv_maxunlag in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 110
          - 126
        sha256: 03d9398edc06c5b29997856cf58217f521b0258dea16babf2e2d338195d0a004
        licence: NOASSERTION
        note: m_flPoseParameters in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 137
          - 176
        sha256: 6ff09979332351e36332f70009c3d26dfd5dbf4d5f401eea89d5db859bb08f1f
        licence: NOASSERTION
        note: RestorePlayerTo in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 185
          - 235
        sha256: d16efd302e679e1e34c76873a3abd929fc6292aea212d9e2c1a251eb06af1571
        licence: NOASSERTION
        note: ClearHistory in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 245
          - 302
        sha256: 67369c47773906bade8a1951e571d8ced3c45a02075604da165219fc587f71d0
        licence: NOASSERTION
        note: flDeadtime in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 304
          - 341
        sha256: 258fd7373c4d0737ba30cdf75560e8c0a9f1e2fc255c3ddcb59e27c78499d577
        licence: NOASSERTION
        note: GetSimulationTime in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 345
          - 377
        sha256: 6809e1ae5d6df543105d9292b605add60e6f1875f82617f3ad5879b967f48d80
        licence: NOASSERTION
        note: StartLagCompensation in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 379
          - 437
        sha256: 979b4ad7dafc2361992ce6a64a44a441457d440dbe64b2779837afbd09079e61
        licence: NOASSERTION
        note: WantsLagCompensationOnEntity in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 440
          - 494
        sha256: 98b30ca370e1c8185bdae0a122ace2bfb3a98df2ca0f5b27083e2b93d308ba40
        licence: NOASSERTION
        note: BacktrackPlayer in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 508
          - 538
        sha256: 55508a7c041bca34162b9b52f30b1dd55c4edec24f38f356168f3b65cf29bd43
        licence: NOASSERTION
        note: prevRecord in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 540
          - 597
        sha256: b41993a25d7504067992f4ba2343197e2490da379c8c5514dc6f4c357debdc74
        licence: NOASSERTION
        note: sv_unlag_fixstuck in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 599
          - 646
        sha256: d84192d43e63227d2b774fa843968a3e6da14ee8c574f29ab9261b1e2dc1d45b
        licence: NOASSERTION
        note: LC_ANIMATION_CHANGED in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 648
          - 692
        sha256: d06db92729426ba23d54554d30a67d21d7be07cb190cb3b4de82f7bb27465692
        licence: NOASSERTION
        note: interpolationAllowed in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 695
          - 750
        sha256: 922ed7135d6c09d0d65440cb4bde55e8ae5a088517ad302a2a4cbe7064cab3c6
        licence: NOASSERTION
        note: InvalidateBoneCache in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 756
          - 800
        sha256: dfed467ffcadb84e6182f44e01d2abfc6c77a89189bc210958d8a5c3243cbfc3
        licence: NOASSERTION
        note: FinishLagCompensation in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 802
          - 839
        sha256: 693da584db3409a89423f8046563ffeab7c234be1f76d4ce1fd66b32c44a0c4c
        licence: NOASSERTION
        note: LC_ORIGIN_CHANGED in player_lagcompensation.cpp
      - kind: code
        repo: ValveSoftware/source-sdk-2013
        commit: 80092f45d567dd680e798f1f9245e719f5fe2155
        path: src/game/server/player_lagcompensation.cpp
        lines:
          - 840
          - 873
        sha256: 6c0ae5be68bce916c4fe0203592113fae3f227c5cd92469fc851b40e26b09a5e
        licence: NOASSERTION
        note: restoreSimulationTime in player_lagcompensation.cpp
  - id: cbournhonesque-lightyear
    variant: Lightyear collider history
    repo: cBournhonesque/lightyear
    commit: 95ab999b288f4285a7ae53c7da85e67081534891
    tech: Rust
    licence: Apache-2.0
    summary: Lightyear, a Rust networking library for Bevy, keeps a history of collider positions and rotations per tick and answers ray casts against the collider interpolated at the tick the client was viewing.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/lag_compensation/history.rs
        lines:
          - 29
          - 45
        sha256: 85d37dc769b7fee6aa6380876eab6fd63fcab5d83e63c44277c5fd60e3eccba5
        licence: Apache-2.0
        note: max_collider_history_ticks in history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/lag_compensation/history.rs
        lines:
          - 62
          - 117
        sha256: b17acb7f3a025fca6f7b74499e25f49adf87fb7d2a754c811287f058987faf47
        licence: Apache-2.0
        note: LagCompensationHistory in history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/lag_compensation/history.rs
        lines:
          - 121
          - 169
        sha256: c35309574299f3cd1513b3efc5908b0b59617f86fb8b486e76f3472bd577d2db
        licence: Apache-2.0
        note: update_collision_layers in history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/lag_compensation/history.rs
        lines:
          - 171
          - 230
        sha256: 49836846518bd7c876831b79bae8d8ddbad4601027d9f3aaf0b29bc8b765b979
        licence: Apache-2.0
        note: update_collider_history in history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/lag_compensation/history.rs
        lines:
          - 234
          - 249
        sha256: 51494dda17fab254941a4ea3db85d786cda09b3b6f715f8b4186a53eed294089
        licence: Apache-2.0
        note: lag_compensation_history_can_be_inserted_on_multiple_entities in history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/lag_compensation/query.rs
        lines:
          - 48
          - 97
        sha256: e12a838fcacd2919d3838d268c3b0ef0014149383be34d74e07cbcc39bfb7f26
        licence: Apache-2.0
        note: sample_collider in query.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/lag_compensation/query.rs
        lines:
          - 171
          - 214
        sha256: a5c58a3820c1b9b941487fa37547f4c3e88c04f73f41180bf816b8da99670a66
        licence: Apache-2.0
        note: cast_ray_predicate_with_sample in query.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/lag_compensation/query.rs
        lines:
          - 216
          - 257
        sha256: 7a105ac205ca4e09328df1e2e310139aa49f91d4ab63bc0e876008fdd6d0afa4
        licence: Apache-2.0
        note: exact_hit_data in query.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/lag_compensation/query.rs
        lines:
          - 260
          - 309
        sha256: 0d1c70666327e11d34959ca0e057654366723188a28df3281e89009e7d195190
        licence: Apache-2.0
        note: sample_history in query.rs
related:
  - networking.snapshot-interpolation
  - networking.client-side-prediction
  - physics.dynamic-aabb-tree
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The live positions of players. Rewinding happens on a copy for the hit test only."
  - "Movement and physics simulation, which keep running at the current time."
---

## Inputs and assumptions

A server that runs the authoritative simulation at a fixed tick rate. Clients that render other players interpolated some time in the past. Each incoming command carries the client's view of time (its tick and interpolation delay), and the server knows the client's latency.

## Reference mechanism

Source keeps, for every player, a linked list of LagRecords: simulation time, flags, origin, angles, bounding box and animation layer state. Records older than sv_maxunlag (1 second by default) are dropped. When the server processes a command that might shoot, it computes a target time from the command (the time the client saw, accounting for latency and its interpolation amount) and clamps how far back it may go. For each other player that the shot could plausibly hit, it walks that player's track from newest to oldest. If the player was dead in a record, or jumped further than the teleport distance between consecutive records, it stops and does not rewind that player at all. When it finds the pair of records around the target time, it interpolates origin, angles and bounds between them, moves the player there (saving the current state), runs the command's traces, and afterwards FinishLagCompensation restores every moved player. It also checks that the rewound position does not overlap another entity if the fix-stuck option is on. Lightyear does the same in a physics-engine setting: it stores collider position and rotation per tick and, for a ray cast, finds the history entry at the client's interpolation tick and blends toward the next entry by the fractional overstep.

## Data contract

History per entity: ring or list of {time or tick, position, rotation, bounds, alive flag}, bounded by the maximum rewind. Query: target time (or tick plus fraction). Rewind: save current state, apply interpolated record, run hit tests, restore. Limits: maximum rewind seconds, teleport distance.

## Implementation sequence

1. After every server tick, append each player's position, rotation, bounds and alive flag to a history; drop entries older than the maximum rewind.
2. When a command with a shot arrives, compute the time the client was seeing: server time minus latency minus the client's interpolation delay, clamped to the maximum rewind.
3. For each other player, find the two history entries that bracket that time; skip the player if they were dead or teleported in between.
4. Interpolate between the two entries and move the player's hit volume there, saving the current state.
5. Run the hit test.
6. Restore every moved player before simulating anything else.

## Pitfalls and failure modes

Forgetting to restore leaves players displaced in the live simulation. Rewinding across a teleport or respawn interpolates through walls; stop at those discontinuities. Trusting a client-supplied time lets cheaters rewind further; clamp to the measured latency and a hard maximum. Players on low latency get 'shot behind cover' complaints because the shooter's view is older; that is the accepted trade-off, so keep the maximum rewind small.

## Performance notes

Cost is a history search and a transform per candidate target per shot. Narrowing candidates with a broad test (is the target anywhere near the ray at any point in the window?) keeps it cheap with many players. No numbers were measured for this card.

## Test vectors

Target moving at 10 units per tick, history at ticks 100 and 101 with x = 1000 and 1010. Rewind to tick 100.25 gives x = 1002.5. With a maximum rewind of 1 s and a claimed latency of 3 s, the rewind is clamped to 1 s. A record pair 200 units apart with a 64-unit teleport limit stops the rewind for that player.

## Alternatives

Client-side hit detection with server validation trusts the client more and is easier to cheat. No compensation forces players to lead their shots by their latency, which feels bad above about 50 ms. Favouring the shooter only within a cone check is a cheap partial version.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ValveSoftware/source-sdk-2013 (NOASSERTION), cBournhonesque/lightyear (Apache-2.0), read at the pinned commits above. This card is the registry's own description of that code.

---
id: networking.client-side-prediction
title: Client-side prediction and server reconciliation
summary: Move your own character the instant a key is pressed instead of waiting for the server, keep the inputs the server has not confirmed yet, and when its answer arrives, start again from it and replay what is still unconfirmed.
domain: networking
tags:
  - client-side-prediction
  - server-reconciliation
  - authoritative-server
  - latency-hiding
  - netcode
status: draft
diagram:
  file: client-side-prediction.svg
  alt: "A timeline diagram with a client lane on top and a server lane below. The client sends inputs 1 and 2 to the right and moves its character at once to x = 11 and x = 12. The server's reply 'x = 11, last processed input 1' arrives later, sloping back up to the client lane. At that point the client drops input 1, sets x to 11, replays the unconfirmed input 2 and lands back on x = 12, so the player sees no jump. A side panel lists the loop: number and send every input, apply it locally, keep unconfirmed inputs, on each server reply reset to the server state and replay the rest."
demo:
  id: prediction
  animated: true
references:
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Components/PredictedRigidbody/PredictedRigidbody.cs
    lines:
      - 596
      - 629
    sha256: 49a7206655932debb91bdc11ce5ba8f9b441436f42eb995073a4d0be1060b8d9
    licence: MIT
    note: Records the predicted physics state into a time-sorted history, storing both the absolute position, rotation and velocities and the change since the previous entry, keyed by the predicted server time.
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Components/PredictedRigidbody/PredictedRigidbody.cs
    lines:
      - 798
      - 884
    sha256: c5af7576767695b9e0e86b65f7ac6f6ee5a2bae2d0f7dae7e10252e1cad02aaf
    licence: MIT
    note: Handles a server state. If it is older than all history, hard snap; if newer than all history, snap only past the threshold. Otherwise the entries either side of the server time are interpolated; if that is off by more than the threshold, the history is corrected and the result applied.
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/Prediction/Prediction.cs
    lines:
      - 103
      - 192
    sha256: a7905fe626bb7b999bb6b26b03580a8d19708e3e226925cbfe518ad8719ccdb4
    licence: MIT
    note: The replay step. The entry after the server time keeps only the share of its change that falls after that time; each later entry is rebuilt from the server state as the previous corrected entry plus its own change; the last is the new present. The server state itself is not inserted.
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Components/PredictedRigidbody/PredictedRigidbody.cs
    lines:
      - 51
      - 66
    sha256: cf15f6e570cccac6b3b8807a147b55d36ef20828715ab4c20d4422a3feed2d06
    licence: MIT
    note: Defaults - 32 history entries recorded every 50 ms (the comment notes 1.6 seconds), and corrections only when the client is off by more than 0.10 m or 5 degrees.
  - kind: doc
    title: Gabriel Gambetta, Fast-Paced Multiplayer (Part II) - Client-Side Prediction and Server Reconciliation
    url: https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html
  - kind: doc
    title: Glenn Fiedler, What Every Programmer Needs To Know About Game Networking (Gaffer On Games)
    url: https://gafferongames.com/post/what_every_programmer_needs_to_know_about_game_networking/
implementations:
  - id: cbournhonesque-lightyear
    variant: Lightyear predicted-history rollback
    repo: cBournhonesque/lightyear
    commit: 95ab999b288f4285a7ae53c7da85e67081534891
    tech: Rust
    licence: Apache-2.0
    summary: Lightyear keeps a per-component history of predicted values; when a confirmed server tick disagrees it rewinds to that tick, re-runs the fixed schedule and blends the visual error away.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 141
          - 180
        sha256: 6be04ebc2e38f52f468fb1158357a61946cabd5e8cb0abb2591c2917e86c66fb
        licence: Apache-2.0
        note: RollbackSystems in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 336
          - 372
        sha256: 6da892d1cc71e5aa7a4597c6833f7788a7cc57fe4d242988d33847b43c7415e9
        licence: Apache-2.0
        note: candidate_confirmed_tick in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 405
          - 428
        sha256: f5bd348f040e47c8249c8f42c3fab96209e2d55d3903aff59b2e0c4fda0b7cd8
        licence: Apache-2.0
        note: max_rollback_ticks in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 505
          - 542
        sha256: e7393779a26ff624c091399a45fdec795c9600289399848f8417ae59ff248def
        licence: Apache-2.0
        note: earliest_pending_tick in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 565
          - 614
        sha256: a6f38b6a4dbee7cd4de62106866eccfaed7f9056005fb88cfe5826e66fad9a65
        licence: Apache-2.0
        note: check_rollback in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 614
          - 648
        sha256: 1df3c51d5bb2c790115f88824d535138bda8aef1d9b1fc40035dfcc966c2af83
        licence: Apache-2.0
        note: do_rollback in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 889
          - 921
        sha256: 7a297b123601b1c9c825995247f0e898bc163b5c572e230ce33041c724ea40a1
        licence: Apache-2.0
        note: prepare_rollback in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 961
          - 1002
        sha256: a9eba6570ab7896dee2e2e2a877d76145a52c5c0279364bce4ac774721753ef4
        licence: Apache-2.0
        note: ConfirmedHistory in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 1017
          - 1070
        sha256: e94d723a36f54b6cb7d30e2e2091294f68b3297902b79e8d154a47b07ffa1093
        licence: Apache-2.0
        note: restore_state in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 1085
          - 1144
        sha256: bf83bd01fad00f2b6c7aabd9538f37911bce2e7062be677de1913c6e965984c4
        licence: Apache-2.0
        note: PreviousVisual in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 1148
          - 1184
        sha256: c13c4a7d963b436a810e294efc24cd336f9ae0399b3f04dd353965240607dd3d
        licence: Apache-2.0
        note: rollback_fixed_time in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 1186
          - 1229
        sha256: 56f6960f15306342d655efe8d7877bcd4e7950f8e551e2ab5f4260782077c99e
        licence: Apache-2.0
        note: run_rollback in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/rollback.rs
        lines:
          - 1519
          - 1573
        sha256: 9e97bb2ee5bec30930158abecd7ce7987a3d4d18ac285cb31053774eb2831e64
        licence: Apache-2.0
        note: test_rollback_preserves_pre_target_history_for_deeper_rollback in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/predicted_history.rs
        lines:
          - 47
          - 96
        sha256: e991de8df338fd43be7db6ece158e901c03814d615c7b5faf243652dd6992a08
        licence: Apache-2.0
        note: PredictionHistory in predicted_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/predicted_history.rs
        lines:
          - 102
          - 145
        sha256: ddbf7fbc913d7cd02d4873abd088ba8cc0703946c1016bd19424ebfb5bb4201a
        licence: Apache-2.0
        note: update_prediction_history in predicted_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/predicted_history.rs
        lines:
          - 308
          - 329
        sha256: 85017e617f1e557bffd4436db0da298a03da9227b3b594362b17fdeaa9a84f57
        licence: Apache-2.0
        note: apply_component_removal_predicted in predicted_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/predicted_history.rs
        lines:
          - 482
          - 526
        sha256: c37021e71b8e3acd2e20decbab049493b47b90f0788760d02670a906a3656aff
        licence: Apache-2.0
        note: snap_to_confirmed_during_rollback in predicted_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/predicted_history.rs
        lines:
          - 567
          - 618
        sha256: c133844a2e880a0e2a1e12aa3eba871cdd2c3a486898226794595d6609bd3704
        licence: Apache-2.0
        note: get_state_at in predicted_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/predicted_history.rs
        lines:
          - 619
          - 645
        sha256: a00b1e16e1a75f7c240f5f224feb5f5f26c7dbfe7543b89b9c99f587935cc4d3
        licence: Apache-2.0
        note: Removed in predicted_history.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/correction.rs
        lines:
          - 53
          - 78
        sha256: 3eeda463a5349fc11b00502ac586017c5243df3dbcb3cef2b34ab077ea24f59b
        licence: Apache-2.0
        note: FrameInterpolationHistory in correction.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/correction.rs
        lines:
          - 367
          - 425
        sha256: d69ab8587de4dd2ce99f117fe6c2f86b46da4461f7849a7ca6b9dda2a447e7ff
        licence: Apache-2.0
        note: remove_correction_state_on_live_removed in correction.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/correction.rs
        lines:
          - 470
          - 519
        sha256: be7cfa2b3e84cdf48ac687677343c0b5c5ddf27d5619c281b18f66fab4e6c0c1
        licence: Apache-2.0
        note: update_frame_interpolation_post_rollback_component in correction.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/correction.rs
        lines:
          - 606
          - 659
        sha256: 40ebed2d00d8966245cfed280c25b3edf7db1ddd7de2c1b4c50a324e806ac774
        licence: Apache-2.0
        note: create_visual_correction_erased in correction.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/correction.rs
        lines:
          - 729
          - 749
        sha256: 6978a5ca59c8cfaf8b8a12512902e7f779861e050f78e31dcd4331edfb8d52f3
        licence: Apache-2.0
        note: create_visual_corrections in correction.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/correction.rs
        lines:
          - 781
          - 840
        sha256: 8fc0a34e493ae0d703851d748452be25dce8470c85852ee1e4340c7fe7577baa
        licence: Apache-2.0
        note: update_correction in correction.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/correction.rs
        lines:
          - 901
          - 919
        sha256: 5d7671b08bfb7077b947494ce99e1d7908b8939476164c516365cdfe7ac3957e
        licence: Apache-2.0
        note: CorrectionEase in correction.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/correction.rs
        lines:
          - 952
          - 994
        sha256: 22632c64d00ef554c203f767e84c0ee408ff885b325dfa9033b7270405df0be5
        licence: Apache-2.0
        note: keep in correction.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/replication/prediction/src/correction.rs
        lines:
          - 1033
          - 1060
        sha256: d93e948f37f5543a635a67da470302ca51ccbff5846b9c4eff514467c19216d2
        licence: Apache-2.0
        note: CorrectionPolicy in correction.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/rollback.rs
        lines:
          - 212
          - 248
        sha256: c53dd6402c3581529915091f46836bc4aa2504dcc67ecd8d061e0587cfda1c19
        licence: Apache-2.0
        note: restore_contact_status_changes in rollback.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/integration/avian/src/rollback.rs
        lines:
          - 250
          - 278
        sha256: a6b4a845dc3afc2b6ea04afe2f6120d7abac047ff5094b9625b2e7d055f44d69
        licence: Apache-2.0
        note: restore_collider_broad_phase in rollback.rs
related:
  - networking.snapshot-interpolation
  - networking.rollback
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The server's authority. The client predicts but always accepts the server's state when it arrives."
  - "Other players' entities, which use interpolation, not prediction."
---

## Inputs and assumptions

A client-server game where the server is the authority on game state. The local player's own character (or an object they push) should respond at once, even though the round trip to the server takes tens to hundreds of milliseconds. The client can run the same movement code as the server, and that code gives the same result for the same state and input most of the time.

## Reference mechanism

Gambetta's article starts from the delay: with a dumb client, pressing a key does nothing until the input has reached the server and the new state has come back. Prediction applies the input locally straight away while also sending it, so there is no wait. The catch is that server updates describe the past. His example has a 250 ms lag and two quick presses: the client is already at x = 12 when the server says x = 11, so naively accepting it makes the character jump back and then forward again. Reconciliation fixes this: every input carries a sequence number, the server reports the last input it has processed, and the client drops inputs up to that number, sets its state to the server's, and re-applies the inputs the server has not seen yet, which gives x = 12 again. Fiedler describes the same idea from the history of Quake: the client keeps a circular buffer of past states and inputs, and on a correction discards everything older than it and replays from the corrected state to the present. He notes corrections are rare, mostly when something the client could not predict, such as a rocket hit, has changed the player's state.

Mirror's PredictedRigidbody applies the idea to physics objects, where replaying inputs through a physics engine is hard. Instead of inputs it records the predicted state every 50 ms by default, keeping 32 entries, and stores with each entry the change since the previous one. When a server state arrives it finds the two history entries either side of the server's timestamp and interpolates between them. If the client was off by more than 0.10 m or 5 degrees, the server state becomes the new starting point: the entry just after it keeps only the share of its recorded change that falls after the server time, every later entry is rebuilt as the previous corrected entry plus its recorded change, and the last rebuilt entry becomes the present state. A server state older than the whole history, or newer than it and past the threshold, is applied as a hard snap.

## Data contract

In: local inputs each tick (with sequence numbers) or recorded states (with timestamps); server messages carrying the authoritative state and the last processed input number or timestamp. Out: the predicted present state for the local player. Server state for other players is usually shown with snapshot interpolation instead (see its card).

## Implementation sequence

1. Give every input a sequence number; apply it locally at once and send it to the server.
2. Keep each sent input (and optionally the resulting state) in a buffer until the server acknowledges it.
3. The server applies inputs in order and sends back its state plus the last input number it processed.
4. On receipt, drop acknowledged inputs, compare the server state with the client's stored state for that input, and if it differs by more than a small threshold, set the state to the server's and re-apply all remaining inputs.
5. If replaying inputs is impractical (physics), store per-entry changes and re-add them on top of the corrected state instead.
6. Smooth the visible correction over a few frames if the jump is noticeable, while keeping the simulated state exact.

## Pitfalls and failure modes

If client and server code differ (different tick rates, floating-point paths or collision data), corrections happen constantly and the character jitters. Effects that are hard to undo, such as a death or picking up an item, should wait for the server; Gambetta suggests showing damage numbers but only killing a character when the server says so. A history too short for the current latency cannot be corrected smoothly and falls back to snapping, as in Mirror's older-than-history case. Re-adding recorded changes, as Mirror does, is an approximation: the replayed path does not react to the new starting point the way a full re-simulation would. Thresholds set too low cause constant small corrections; too high lets errors show.

## Performance notes

Each correction costs one replay of the unacknowledged inputs (a few ticks at typical latencies) or, in the delta approach, one pass over the history after the correction point. Mirror's comments say it compares against the latest state first to skip idle objects cheaply. No measurements were taken for this card.

## Test vectors

Gambetta's example: client at x = 10 sends input 1 (right) and input 2 (right), predicting x = 12. Server reply "x = 11, last processed 1": drop input 1, set x = 11, replay input 2, x = 12, no visible jump. Next reply "x = 12, last processed 2": drop input 2, set x = 12, nothing to replay. Delta replay as in Mirror: history positions 0, 1, 2, 3 at 0, 50, 100 and 150 ms (change +1 each). The server says 2.0 at 75 ms, where the client's interpolated value was 1.5; the difference 0.5 is over the 0.1 threshold. The 100 ms entry keeps (100 - 75) / (100 - 50) = 0.5 of its change, so it becomes 2.0 + 0.5 = 2.5, and the 150 ms entry becomes 2.5 + 1 = 3.5, the new present.

## Alternatives

Rollback netcode (see its card), which predicts remote players' inputs too and re-simulates the whole game, common in peer-to-peer fighting games. Snapshot interpolation alone, which is simpler but shows your own character late. Lockstep, where every machine waits for all inputs before simulating.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Lightyear predicted-history rollback (cBournhonesque/lightyear). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

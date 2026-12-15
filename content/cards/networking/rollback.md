---
id: networking.rollback
title: Rollback netcode
summary: Run the game immediately with predicted remote inputs, save state each frame, and when real inputs arrive differently, roll back and resimulate.
domain: networking
tags:
  - rollback
  - prediction
  - fighting-games
status: draft
diagram:
  file: rollback.svg
  alt: A row of frames. Frames 4 to 6 ran with a predicted remote input. During frame 6 the real input for frame 4 arrives and differs, so the game loads the state saved at frame 4 and resimulates frames 4, 5 and 6 with the correct input before showing the next frame.
demo:
  id: rollback
  animated: true
references:
  - kind: code
    repo: pond3r/ggpo
    commit: 7ddadef8546a7d99ff0b3530c6056bc8ee4b9c0a
    path: src/lib/ggpo/sync.cpp
    lines:
      - 144
      - 174
    sha256: 62799cf429e0094431ae7edd0c4b270c7eed565460ff1b75d62b6214947ee3b0
    licence: MIT
    note: GGPO frame save, load and resimulation logic.
  - kind: doc
    title: GGPO developer guide
    url: https://github.com/pond3r/ggpo/blob/master/doc/DeveloperGuide.md
implementations:
  - id: foxssake-netfox
    variant: netfox rollback for Godot
    repo: foxssake/netfox
    commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
    tech: GDScript
    licence: MIT
    summary: netfox records state and input per tick, and when late input arrives it restores the earliest affected tick and resimulates nodes forward, tracking which nodes were alive at each tick.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/rollback/network-rollback.gd
        lines:
          - 11
          - 43
        sha256: 421b437bc2ce29d75469ce3076fe9f7b2b8613d39f9f5888cc8fcb1076f8b222
        licence: MIT
        note: history_start in network-rollback.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/rollback/network-rollback.gd
        lines:
          - 67
          - 106
        sha256: cea7949da830f0a00044e31bec13fff5d9416437bf85389550d767e6dfb3ad5d
        licence: MIT
        note: display_tick in network-rollback.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/rollback/network-rollback.gd
        lines:
          - 153
          - 200
        sha256: 1a6d2eede130ee667e022cb1e150aa6005753f50127218def3ecb6144ee9e0e0
        licence: MIT
        note: notify_resimulation_start in network-rollback.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/rollback/network-rollback.gd
        lines:
          - 277
          - 294
        sha256: bd43dea7aebe684a3da2f6e1098d6be8991172747462ea2e92a0c0d483ba1602
        licence: MIT
        note: is_mutated in network-rollback.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/rollback/network-rollback.gd
        lines:
          - 355
          - 366
        sha256: e9460df7efab7fed4a74845eabae61ede03ba7fe664226dc1072bca2697bea64
        licence: MIT
        note: _handle_tick_jump in network-rollback.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/rollback/network-rollback.gd
        lines:
          - 377
          - 424
        sha256: 5f0e4f786ba6ddde3c6de82943391fe62c888c5a3bcbb8a423b7d941e332899c
        licence: MIT
        note: _rollback in network-rollback.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/rollback/rollback-synchronizer.gd
        lines:
          - 10
          - 30
        sha256: ed9b0b5ff1582592d731ee4b53af5db0f904650d484a7aecac4caddb16dc2939
        licence: MIT
        note: enable_prediction in rollback-synchronizer.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/rollback/rollback-synchronizer.gd
        lines:
          - 296
          - 336
        sha256: ecfb651d971f9d92bfa912092989ad26b4105196a330740a3d5d70c88cffa9e6
        licence: MIT
        note: spawn in rollback-synchronizer.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/servers/network-history-server.gd
        lines:
          - 15
          - 32
        sha256: 6b18db06374e76217f0413b2822bb3e3e619c573d2b66b0a610285ce59bc67d3
        licence: MIT
        note: _rb_input_history in network-history-server.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/servers/network-history-server.gd
        lines:
          - 214
          - 243
        sha256: b48efb96e8f36a2a0e4853dcfd176fbbb64902f31f55ade7d8bc55c7140bc4c6
        licence: MIT
        note: _restore_latest in network-history-server.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/servers/network-history-server.gd
        lines:
          - 252
          - 311
        sha256: 13423748f094578039bdc21c306f3147cbf10a19f0e22d72586d2746cf1e793e
        licence: MIT
        note: _can_merge_tick in network-history-server.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/servers/rollback-simulation-server.gd
        lines:
          - 178
          - 219
        sha256: 3584a29cf07fe9490e59befe98c0dcf34f85403fc3f8c2882e3a9684969503d6
        licence: MIT
        note: _is_tick_fresh_for in rollback-simulation-server.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/servers/rollback-liveness-server.gd
        lines:
          - 36
          - 77
        sha256: 62403fc20021f25b2916cefd8c79153c749957932a0915a5d637435036101194
        licence: MIT
        note: is_alive in rollback-liveness-server.gd
      - kind: code
        repo: foxssake/netfox
        commit: 339830e360bb7bda1c5ff4641471f2b91bc690b0
        path: addons/netfox/servers/rollback-liveness-server.gd
        lines:
          - 79
          - 132
        sha256: e65d2b340c0a6466fbdd879813aa120228b5726721c730dfe6b0e27d041c28b7
        licence: MIT
        note: destroy_old_subjects in rollback-liveness-server.gd
  - id: gschup-ggrs
    variant: GGRS request-based rollback
    repo: gschup/ggrs
    commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
    tech: Rust
    licence: NOASSERTION
    summary: "GGRS is a Rust GGPO rework: the session returns a list of save, load and advance requests that the game executes, with predicted inputs filled in until real ones arrive."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/lib.rs
        lines:
          - 148
          - 153
        sha256: 09b76f364f1a54425a6fd3eec9ce60a956c390cec983c4a705fe5c4330616e30
        licence: NOASSERTION
        note: NULL_FRAME in lib.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/lib.rs
        lines:
          - 309
          - 334
        sha256: 2607efbd6153eb4683ac706042268d90bb19fc3017edaf509fa16846346df4d6
        licence: NOASSERTION
        note: GgrsRequest in lib.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/lib.rs
        lines:
          - 587
          - 620
        sha256: c45753115b3860a8e442631cda3163b74f3233b9939b58e97c26785811ff74c1
        licence: NOASSERTION
        note: InputPredictor in lib.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/input_queue.rs
        lines:
          - 5
          - 10
        sha256: 765d17544c302fd1ca48bd49e8ea3f7197786812542a74f9480a21c71f03ef18
        licence: NOASSERTION
        note: MAX_INPUT_DELAY in input_queue.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/input_queue.rs
        lines:
          - 78
          - 98
        sha256: 42f26c2a40a45cc79708bbd500af71eb79e3b5c2809ffef336ce6afad801d293
        licence: NOASSERTION
        note: reset_prediction in input_queue.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/input_queue.rs
        lines:
          - 113
          - 132
        sha256: 54e0041becea9d86f4f94c85213ce1ddbe1342a08b91ddd96a3abbc7a1695bfa
        licence: NOASSERTION
        note: discard_confirmed_frames in input_queue.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/input_queue.rs
        lines:
          - 134
          - 190
        sha256: b6529da186e9f3956f8e4bb6d22af944ea9714a2c64ee095defbf55a0ec86e93
        licence: NOASSERTION
        note: game in input_queue.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/input_queue.rs
        lines:
          - 192
          - 248
        sha256: 1ee7b9b527144aa3df613a34f493886be85fe3183a239372f6c10ece42da0609
        licence: NOASSERTION
        note: add_input_by_frame in input_queue.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/input_queue.rs
        lines:
          - 250
          - 283
        sha256: 6bbf6fd704d6780c0266e95a07fe5e466cf92cc67e3cef737dd1977c720d67e1
        licence: NOASSERTION
        note: advance_queue_head in input_queue.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sync_layer.rs
        lines:
          - 14
          - 24
        sha256: 8b35a40875560a2073be12322f87fe27ab1ee3cb7d7ea0aaf5d2c9313aec0c73
        licence: NOASSERTION
        note: GameStateCell in sync_layer.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sync_layer.rs
        lines:
          - 140
          - 194
        sha256: 559d8b670d0f789664d507b18972ff1b3bb16746b1da236581d0554a843767ad
        licence: NOASSERTION
        note: SavedStates in sync_layer.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sync_layer.rs
        lines:
          - 200
          - 255
        sha256: 26df40f88a76b81f206b6f53b8322a5175fddd201061d3c69b8e2f0489c6fa68
        licence: NOASSERTION
        note: load_frame in sync_layer.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sync_layer.rs
        lines:
          - 279
          - 310
        sha256: ac9c711c9b6aa7e1888bd4f9354dd404c589de7a73b806d8fbca04ca528dd67f
        licence: NOASSERTION
        note: synchronized_inputs in sync_layer.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sync_layer.rs
        lines:
          - 312
          - 350
        sha256: 12a9384ec20d4f5794c4386d6942de0f77c46ec57a22bc1ab4f7e47d725b8b8b
        licence: NOASSERTION
        note: check_simulation_consistency in sync_layer.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 195
          - 226
        sha256: 785f8a85b09e89c5724f7e49e0309b13458bfc67d1ed5322ffe9a594043f76a7
        licence: NOASSERTION
        note: sparse_saving in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 257
          - 314
        sha256: ffb2c92a76a8978676562788b93b1146a8c4d5e2a15c093dcde3ddb771fbcfe1
        licence: NOASSERTION
        note: advance_frame in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 362
          - 419
        sha256: 92c66494333dbd22f677e7a19fd1ca4b166dc77dbd96b2875bd2d4a22ee5279e
        licence: NOASSERTION
        note: advance_frame_after_poll in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 433
          - 478
        sha256: f41926c83b313adf06bd322a53356b39fa4b06f991db1f4855d119fbc7e8d92e
        licence: NOASSERTION
        note: poll_remote_clients in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 591
          - 617
        sha256: 4c3675f89933dcd7484e55710dbda019c0768f20e06c3b7490c8c320c8e2426c
        licence: NOASSERTION
        note: set_input_delay in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 662
          - 700
        sha256: fd3b01b1f4b80610ff3bccab563e109590ecce41a92232da69608ec6f98bbca1
        licence: NOASSERTION
        note: confirmed_frame in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 723
          - 753
        sha256: d717c9513e0ca5474493cf095dd6c1648205eb867936181c31d62bd10d316220
        licence: NOASSERTION
        note: register_local_inputs in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 755
          - 806
        sha256: 56e76328b312c211dce50f4b36f40741d35162dde7db7e0c097513ff3fe33393
        licence: NOASSERTION
        note: next_complete_outgoing_input_frame in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 838
          - 878
        sha256: 43e81b6a9b6378cb51a4fba8c66d99d74318ce0744a2c9a2908391e67ac0393c
        licence: NOASSERTION
        note: disconnect_player_at_frame in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 880
          - 901
        sha256: 97a9cd5ca6591afafb32b07964ed87c449efe38a76b1b4ae1f79ded21411c147
        licence: NOASSERTION
        note: check_initial_sync in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 903
          - 947
        sha256: 9fcda55450674bf2e7da10fda02557fc7571e234f823f23e5fa2508c1aaa1596
        licence: NOASSERTION
        note: advance_lockstep_frame in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 953
          - 1009
        sha256: 55e3be8bcb0497915c84f8860de9443f171226941475d7b78367c894aa16058a
        licence: NOASSERTION
        note: handle_rollback_and_save in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 1011
          - 1067
        sha256: 392453da1c5e778b581b907e54db56d7a26c817377b53f95e4cc56b6270e48d9
        licence: NOASSERTION
        note: adjust_gamestate in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 1215
          - 1239
        sha256: 32056d4798ccbc25923d1c4913b0e643d78bf41cdfc87cc2acd30e6858eab100
        licence: NOASSERTION
        note: check_last_saved_state in p2p_session.rs
      - kind: code
        repo: gschup/ggrs
        commit: 5ad0e634f98ddb7dd80aff9329a4b454e8945b45
        path: src/sessions/p2p_session.rs
        lines:
          - 1285
          - 1309
        sha256: 0ec419bceacd9d1e79fc92ee656c888325b4e213dd00df20f0fc49678c5656d3
        licence: NOASSERTION
        note: Input in p2p_session.rs
related:
  - networking.reliable-udp
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Rendering and audio state outside the saved game state; they follow the simulation instead of being rolled back."
  - "Game rules. Rollback depends on advance_frame being deterministic, not on changing it."
---

## Inputs and assumptions

A deterministic simulation step, a way to save and load full game state, local and remote inputs per frame.

## Reference mechanism

Each frame, use the latest known remote input (or repeat the last one) as a prediction, save state, and advance. When a confirmed remote input arrives for an earlier frame and differs from the prediction, load the saved state for that frame and resimulate to the present with corrected inputs. Input delay of a frame or two reduces how far rollbacks go. Time sync slows the side that runs ahead.

## Data contract

save_state() -> blob + checksum, load_state(blob), advance_frame(inputs). Simulation must be bit-for-bit deterministic.

## Implementation sequence

1. Make the sim deterministic.
2. Implement save and load.
3. Integrate the session and input exchange.
4. Compare checksums to detect desyncs.

## Pitfalls and failure modes

Floating-point differences across platforms cause desyncs. Expensive saves limit rollback depth.

## Performance notes

Worst case resimulates several frames in one.

## Test vectors

None yet.

## Alternatives

Server-authoritative snapshots with client prediction for many players.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementations listed on this card: netfox rollback for Godot (foxssake/netfox) and GGRS request-based rollback (gschup/ggrs). The source is the upstream code, read at the pinned commits in those entries. This card is the registry's own description of that code.

---
id: networking.deterministic-lockstep
title: Deterministic lockstep with desync detection
summary: "Every client runs the same simulation from the same inputs: orders are exchanged for each network frame, a tick runs only when all players' orders have arrived, and a hash of the world is compared to catch any divergence."
domain: networking
tags:
  - lockstep
  - rts
  - determinism
  - sync-hash
  - multiplayer
  - discovered-via-blueprintbin
status: draft
diagram:
  file: deterministic-lockstep.svg
  alt: 'Outline of Deterministic lockstep with desync detection. Left: the 6 steps of the implementation sequence in order, from "Make the simulation deterministic" to "Hash the world state after the tick and exchange hashes". Right: the 2 implementations the card compares: OpenRA order manager (OpenRA/OpenRA), OpenFront turn server (openfrontio/OpenFrontIO). Bottom: the main cost note.'
references:
  - kind: code
    repo: OpenRA/OpenRA
    commit: b70cab2b43d831039b21528ac88f46180ae02b88
    path: OpenRA.Game/Network/OrderManager.cs
    lines:
      - 86
      - 115
    sha256: 65f0293ac3108f148b559de8c62a83e128e961e8463a5df549a909eeea74a066
    licence: GPL-3.0
    note: OutOfSync in OrderManager.cs
  - kind: code
    repo: OpenRA/OpenRA
    commit: b70cab2b43d831039b21528ac88f46180ae02b88
    path: OpenRA.Game/Network/OrderManager.cs
    lines:
      - 126
      - 170
    sha256: 895dbbf68e96a882666f7ecfa7e9c2fe2eda448c1d18e6a97d3d3506067c5b5f
    licence: GPL-3.0
    note: ReceiveSync in OrderManager.cs
  - kind: code
    repo: OpenRA/OpenRA
    commit: b70cab2b43d831039b21528ac88f46180ae02b88
    path: OpenRA.Game/Network/OrderManager.cs
    lines:
      - 234
      - 285
    sha256: b2923cdf53b43e6257b7e702a413ea7a6654cce13ff672e1e67db34db26e2abd
    licence: GPL-3.0
    note: ProcessOrders in OrderManager.cs
  - kind: code
    repo: OpenRA/OpenRA
    commit: b70cab2b43d831039b21528ac88f46180ae02b88
    path: OpenRA.Game/Network/OrderManager.cs
    lines:
      - 293
      - 332
    sha256: a5bb61f76f87d1ea7e27a5cd08fd2106ba0e29b161fe398aac7de4068f7e22bd
    licence: GPL-3.0
    note: TryTick in OrderManager.cs
  - kind: code
    repo: OpenRA/OpenRA
    commit: b70cab2b43d831039b21528ac88f46180ae02b88
    path: OpenRA.Game/World.cs
    lines:
      - 194
      - 216
    sha256: 2197f520126577ffa90976d91efc5832e0c2aa17d706619988bc89c29744e57d
    licence: GPL-3.0
    note: SharedRandom in World.cs
  - kind: code
    repo: OpenRA/OpenRA
    commit: b70cab2b43d831039b21528ac88f46180ae02b88
    path: OpenRA.Game/World.cs
    lines:
      - 438
      - 467
    sha256: b0293e4bcba47694ca72b441e0bdadd2df8e22d32375fe7187d1b566fe67509d
    licence: GPL-3.0
    note: WorldTick in World.cs
  - kind: code
    repo: OpenRA/OpenRA
    commit: b70cab2b43d831039b21528ac88f46180ae02b88
    path: OpenRA.Game/World.cs
    lines:
      - 482
      - 532
    sha256: 31cdc7a852c29af22f4538f5e214c188420270d018dece91d6e872c8894848e8
    licence: GPL-3.0
    note: SyncHash in World.cs
implementations:
  - id: openra-openra
    variant: OpenRA order manager
    repo: OpenRA/OpenRA
    commit: b70cab2b43d831039b21528ac88f46180ae02b88
    tech: C#
    licence: GPL-3.0
    summary: OpenRA collects orders per player for each net frame, ticks the world only when every client's orders for that frame are in, and folds actors, synced traits, effects and the shared random state into a sync hash that is compared across clients, writing a report on mismatch.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/OrderManager.cs
        lines:
          - 86
          - 115
        sha256: 65f0293ac3108f148b559de8c62a83e128e961e8463a5df549a909eeea74a066
        licence: GPL-3.0
        note: OutOfSync in OrderManager.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/OrderManager.cs
        lines:
          - 126
          - 170
        sha256: 895dbbf68e96a882666f7ecfa7e9c2fe2eda448c1d18e6a97d3d3506067c5b5f
        licence: GPL-3.0
        note: ReceiveSync in OrderManager.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/OrderManager.cs
        lines:
          - 189
          - 232
        sha256: ac93ad8d2dd7d41cb32b1d90457aec7a45c28d3a56205ab67d44d678cd03f677
        licence: GPL-3.0
        note: SuggestedTimestep in OrderManager.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/OrderManager.cs
        lines:
          - 234
          - 285
        sha256: b2923cdf53b43e6257b7e702a413ea7a6654cce13ff672e1e67db34db26e2abd
        licence: GPL-3.0
        note: ProcessOrders in OrderManager.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/OrderManager.cs
        lines:
          - 293
          - 332
        sha256: a5bb61f76f87d1ea7e27a5cd08fd2106ba0e29b161fe398aac7de4068f7e22bd
        licence: GPL-3.0
        note: TryTick in OrderManager.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/OrderManager.cs
        lines:
          - 24
          - 66
        sha256: ac449bef2c502d77e4fb3ffa3662e29e524fe764256189430e1c49b204827449
        licence: GPL-3.0
        note: GameSaveLastSyncFrame in OrderManager.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/Connection.cs
        lines:
          - 42
          - 91
        sha256: 736ba4e71e728af76aec0ed66c40cf117136544f1cd3d4898ff1fe33fa85dc7c
        licence: GPL-3.0
        note: EchoConnection in Connection.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/Connection.cs
        lines:
          - 234
          - 282
        sha256: 92d548e43f715ba182136a2ba73a9aa9f54d12e6ffeca31a70cec5d2ab7b0bd7
        licence: GPL-3.0
        note: queuedSyncPackets in Connection.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/Connection.cs
        lines:
          - 299
          - 355
        sha256: f61decca17fae0beea4ca6f88a589b70d7aad803e8c2054e02befed126ffc099
        licence: GPL-3.0
        note: ackFrame in Connection.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/SyncReport.cs
        lines:
          - 23
          - 70
        sha256: dd57b4366d114b707ad0fe9cbbed21acc5ef010e0f31a6e4fed5864fb026714b
        licence: GPL-3.0
        note: NumSyncReports in SyncReport.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/SyncReport.cs
        lines:
          - 72
          - 105
        sha256: ad1a46393a5ce9596c0dee2b84616e19b81d87f6a0a97bdeb050ba0aac2904a2
        licence: GPL-3.0
        note: DumpSyncTrait in SyncReport.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/SyncReport.cs
        lines:
          - 107
          - 164
        sha256: e4fd5c57f9f4e147e17be67451c9ed50ff0fa69e66003b73a75eee3ac0bb7078
        licence: GPL-3.0
        note: DumpSyncReport in SyncReport.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/Network/SyncReport.cs
        lines:
          - 203
          - 252
        sha256: e9bd89344d1307df74d8bb2460c863796c1add7f9e97116433ed5c41bb6baec0
        licence: GPL-3.0
        note: VerifySyncAttribute in SyncReport.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/World.cs
        lines:
          - 194
          - 216
        sha256: 2197f520126577ffa90976d91efc5832e0c2aa17d706619988bc89c29744e57d
        licence: GPL-3.0
        note: SharedRandom in World.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/World.cs
        lines:
          - 30
          - 66
        sha256: 99367ec69b0653023e868e93b9fac4f9dbe81ddf0ff53dbf4be8c77565a3f277
        licence: GPL-3.0
        note: actors in World.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/World.cs
        lines:
          - 438
          - 467
        sha256: b0293e4bcba47694ca72b441e0bdadd2df8e22d32375fe7187d1b566fe67509d
        licence: GPL-3.0
        note: WorldTick in World.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/World.cs
        lines:
          - 482
          - 532
        sha256: 31cdc7a852c29af22f4538f5e214c188420270d018dece91d6e872c8894848e8
        licence: GPL-3.0
        note: SyncHash in World.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/World.cs
        lines:
          - 549
          - 563
        sha256: 689a1ae93132190128f71b7a536cf446e9c1e3d4bdf849ed5b2e27f428f9df50
        licence: GPL-3.0
        note: OnClientDisconnected in World.cs
      - kind: code
        repo: OpenRA/OpenRA
        commit: b70cab2b43d831039b21528ac88f46180ae02b88
        path: OpenRA.Game/World.cs
        lines:
          - 621
          - 627
        sha256: fdf20177c92d1d5e9a7c95f408b3b871a103e6a5bf729e7979781612fd67ffc0
        licence: GPL-3.0
        note: OutOfSync in World.cs
  - id: openfrontio-openfrontio
    variant: OpenFront turn server
    repo: openfrontio/OpenFrontIO
    commit: c2452ed24238ede7525fd623bdb33a49562eefbd
    tech: TypeScript
    licence: AGPL-3.0
    summary: OpenFront's server closes a turn at a fixed interval and broadcasts its intents; clients execute the turn, send a state hash, and a desync detector compares the hashes to find which clients disagree with the majority.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: openfrontio/OpenFrontIO
        commit: c2452ed24238ede7525fd623bdb33a49562eefbd
        path: src/server/GameServer.ts
        lines:
          - 1531
          - 1546
        sha256: 8c4792b567bb1ffff99ff7169dad729cdbcdd9b859972b2b8c5f5ac64d7c1c84
        licence: AGPL-3.0
        note: turnIntervalMs in GameServer.ts
      - kind: code
        repo: openfrontio/OpenFrontIO
        commit: c2452ed24238ede7525fd623bdb33a49562eefbd
        path: src/server/GameServer.ts
        lines:
          - 1994
          - 2027
        sha256: 44abb25e363b96d710275c31c868dcf1b192889edd501e86d404784e47a0abe1
        licence: AGPL-3.0
        note: endTurn in GameServer.ts
      - kind: code
        repo: openfrontio/OpenFrontIO
        commit: c2452ed24238ede7525fd623bdb33a49562eefbd
        path: packages/engine/src/GameRunner.ts
        lines:
          - 304
          - 353
        sha256: 0dd5ba4fec153fea5ad371d240130860f62c728574d089c8a8f66f44fc3db366
        licence: AGPL-3.0
        note: executeNextTick in GameRunner.ts
      - kind: code
        repo: openfrontio/OpenFrontIO
        commit: c2452ed24238ede7525fd623bdb33a49562eefbd
        path: src/client/ClientGameRunner.ts
        lines:
          - 1313
          - 1338
        sha256: 7b89598efd332c2f8ba463cf08f18249a9461cfc107163c1c072094761742e4a
        licence: AGPL-3.0
        note: SendHashEvent in ClientGameRunner.ts
      - kind: code
        repo: openfrontio/OpenFrontIO
        commit: c2452ed24238ede7525fd623bdb33a49562eefbd
        path: src/server/DesyncDetector.ts
        lines:
          - 19
          - 65
        sha256: c3f59be726e2a43f42c5cd851078ae0573e43b65fa18c2243ad53b36b13c7e4f
        licence: AGPL-3.0
        note: findOutOfSyncClients in DesyncDetector.ts
      - kind: code
        repo: openfrontio/OpenFrontIO
        commit: c2452ed24238ede7525fd623bdb33a49562eefbd
        path: src/server/DesyncDetector.ts
        lines:
          - 72
          - 119
        sha256: 10e0f631fb4293eba771661bd77964b97b0a8a59764d59e2e928e1ba1e9895ca
        licence: AGPL-3.0
        note: DesyncDetector in DesyncDetector.ts
      - kind: code
        repo: openfrontio/OpenFrontIO
        commit: c2452ed24238ede7525fd623bdb33a49562eefbd
        path: src/server/GameServer.ts
        lines:
          - 2816
          - 2855
        sha256: bd0b4533660bc6a4b481ad988de3de6d9b0a42735982c84d580f202f02899e3e
        licence: AGPL-3.0
        note: handleSynchronization in GameServer.ts
      - kind: code
        repo: openfrontio/OpenFrontIO
        commit: c2452ed24238ede7525fd623bdb33a49562eefbd
        path: src/server/GameServer.ts
        lines:
          - 2857
          - 2876
        sha256: 19a6dbf40ddec8d8b34b3e3aeca2f32b0a11ae197bcc8c6510ade5bbfdd2db98
        licence: AGPL-3.0
        note: isDesynced in GameServer.ts
      - kind: code
        repo: openfrontio/OpenFrontIO
        commit: c2452ed24238ede7525fd623bdb33a49562eefbd
        path: src/server/GameServer.ts
        lines:
          - 2926
          - 2942
        sha256: 9dcb820e7c547618280be08faff2f08023b660a223d5d5f223776b96cdd318ce
        licence: AGPL-3.0
        note: handleLiveStats in GameServer.ts
      - kind: code
        repo: openfrontio/OpenFrontIO
        commit: c2452ed24238ede7525fd623bdb33a49562eefbd
        path: src/client/ClientGameRunner.ts
        lines:
          - 1417
          - 1430
        sha256: 4829263efe1cbd9457fec6f15170e57e6e62948da93ad6be2cd9478ed386a749
        licence: AGPL-3.0
        note: showErrorModal in ClientGameRunner.ts
related:
  - networking.rollback
  - networking.reliable-udp
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Rendering and audio, which can stay non-deterministic as long as they do not feed back into the simulation."
  - "The simulation's rules. Lockstep only controls when ticks run and which inputs they get."
---

## Inputs and assumptions

A simulation that is fully deterministic given its inputs: integer or fixed-point maths, a shared seeded random generator, stable iteration order. A reliable ordered channel between peers or through a relay. A network frame interval (several simulation ticks per net frame).

## Reference mechanism

OpenRA's OrderManager keeps a queue of pending orders per client. On a net frame it first checks whether it already holds orders from every other client for the coming frame; only then does it send its own and process the frame, otherwise the game stalls rather than guessing. Processing applies every client's orders in a fixed order and lets the world tick. Each frame the world computes a sync hash: it walks the actors, mixing in each actor's id and its synced state with a running counter so order matters, adds the hashes of traits marked as synced, the in-flight effects such as projectiles, the last value of the shared random generator and some player state. Clients send this hash alongside their orders. When a received hash disagrees with the local one for the same frame, the game reports out of sync and dumps a sync report listing the synced fields of every actor, so developers can diff two reports and find the first field that differed. OpenFront uses a server-driven variant: the server ends a turn on a timer and broadcasts the intents gathered so far, clients run it and report hashes, and the server compares hashes across clients to spot which ones are out of step with the rest.

## Data contract

Order: client id, frame number, serialised command. Per-client queue of orders keyed by frame. SyncHash: int computed after each tick from actors, synced traits, effects and the random generator. Sync packet: frame number and hash. Optional sync report: per-frame dump of synced fields for debugging.

## Implementation sequence

1. Make the simulation deterministic: fixed-point maths, one seeded generator shared by all game logic, no iteration over hash maps with unstable order.
2. Choose a net frame length and an input delay of one or two net frames so orders arrive before they are due.
3. Send local orders tagged with the frame they apply to.
4. Before each net frame, wait until every client's orders for that frame are present; stall if not.
5. Apply orders in a fixed client order, then tick.
6. Hash the world state after the tick and exchange hashes; on mismatch, stop and write a report of synced fields.

## Pitfalls and failure modes

Floating-point results can differ across compilers, CPUs and maths libraries; one stray float in game logic causes a desync many minutes later. Rendering or UI code that draws from the game's shared random generator changes its sequence on one machine only. Hashing only positions misses diverging hidden state such as cooldowns, so hash everything that affects future ticks. A single slow client stalls everyone; adapt the net frame length to the worst latency.

## Performance notes

Bandwidth is just the players' orders, independent of unit count, which is why RTS games with thousands of units use lockstep. Latency is the input delay plus the slowest peer's round trip. Hashing every frame costs a pass over the synced state. No numbers were measured for this card.

## Test vectors

Two clients with the same seed and the same orders must produce equal hashes on every frame. Changing one unit's health by 1 on one client must change its hash on that frame. If client B's orders for frame 12 have not arrived, client A must not tick frame 12.

## Alternatives

Rollback netcode predicts missing inputs and re-simulates when they arrive, hiding latency at the cost of re-running ticks; it suits fighting games with few entities. Server-authoritative snapshots send state instead of inputs and tolerate non-determinism but cost bandwidth that grows with entity count.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: OpenRA/OpenRA (GPL-3.0), openfrontio/OpenFrontIO (AGPL-3.0), read at the pinned commits above. This card is the registry's own description of that code.

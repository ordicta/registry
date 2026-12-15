---
id: networking.interest-management
title: Spatial interest management
summary: "Send each client only the entities near it: bucket entities into grid cells, give each connection the contents of its own cell and the neighbouring ones, and spawn or despawn entities on the client as that set changes."
domain: networking
tags:
  - interest-management
  - area-of-interest
  - spatial-hash
  - visibility
  - multiplayer
  - discovered-via-blueprintbin
status: draft
diagram:
  file: interest-management.svg
  alt: 'Outline of Spatial interest management. Left: the 6 steps of the implementation sequence in order, from "Pick a cell size equal to the visibility radius" to "Send state updates for each entity only to its observers". Right: the 2 implementations the card compares: Mirror spatial hashing (MirrorNetworking/Mirror), RobustToolbox PVS (space-wizards/RobustToolbox). Bottom: the main cost note.'
references:
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Components/InterestManagement/SpatialHashing/SpatialHashingInterestManagement.cs
    lines:
      - 14
      - 73
    sha256: 81eebcdb20e68b6c26ed1383ccf9d68149f4a02b77cde7e99f28a35701ea9a8b
    licence: MIT
    note: ProjectToGrid in SpatialHashingInterestManagement.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Components/InterestManagement/SpatialHashing/SpatialHashingInterestManagement.cs
    lines:
      - 114
      - 141
    sha256: e89c8a949b24d35f3fc594af657b288d2d45ddd7c2e39b0b86fae9b341a055a4
    licence: MIT
    note: RefreshGrid in SpatialHashingInterestManagement.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Components/InterestManagement/SpatialHashing/Grid2D.cs
    lines:
      - 21
      - 62
    sha256: 9773dfddb5288f50fea31122f0c0959b706f7767ed0703de15816289ed634b95
    licence: MIT
    note: neighbourOffsets in Grid2D.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Components/InterestManagement/SpatialHashing/Grid2D.cs
    lines:
      - 69
      - 102
    sha256: 6264c3eeefe0829ac8ff2ecabf760f961190bbae021c945beadacb124c9eff66
    licence: MIT
    note: GetWithNeighbours in Grid2D.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/InterestManagement.cs
    lines:
      - 42
      - 91
    sha256: d894dbc86780fbdaefe4a3630ac9e6b206b9ff6a53f485fff4522054b5f3eb50
    licence: MIT
    note: RebuildAll in InterestManagement.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/InterestManagement.cs
    lines:
      - 93
      - 139
    sha256: c7532ee192a83a72285b0352c6f602955b6dfeb90b18d11c49042b6b9b5d76be
    licence: MIT
    note: newObservers in InterestManagement.cs
implementations:
  - id: mirrornetworking-mirror
    variant: Mirror spatial hashing
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    tech: C#
    licence: MIT
    summary: Mirror, a Unity networking library, rebuilds a 2D grid of entities and connections at an interval and makes each entity visible to the connections in its cell and the eight around it, with a hex-cell variant that only updates an entity when it has moved far enough.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/SpatialHashingInterestManagement.cs
        lines:
          - 14
          - 73
        sha256: 81eebcdb20e68b6c26ed1383ccf9d68149f4a02b77cde7e99f28a35701ea9a8b
        licence: MIT
        note: ProjectToGrid in SpatialHashingInterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/SpatialHashingInterestManagement.cs
        lines:
          - 76
          - 85
        sha256: fc50def034ae39db547d78ab260dc610a52392031b7f06771f8b265b6ef920fb
        licence: MIT
        note: ResetState in SpatialHashingInterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/SpatialHashingInterestManagement.cs
        lines:
          - 114
          - 141
        sha256: e89c8a949b24d35f3fc594af657b288d2d45ddd7c2e39b0b86fae9b341a055a4
        licence: MIT
        note: RefreshGrid in SpatialHashingInterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/Grid2D.cs
        lines:
          - 21
          - 62
        sha256: 9773dfddb5288f50fea31122f0c0959b706f7767ed0703de15816289ed634b95
        licence: MIT
        note: neighbourOffsets in Grid2D.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/Grid2D.cs
        lines:
          - 69
          - 102
        sha256: 6264c3eeefe0829ac8ff2ecabf760f961190bbae021c945beadacb124c9eff66
        licence: MIT
        note: GetWithNeighbours in Grid2D.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/HexGrid2D.cs
        lines:
          - 20
          - 46
        sha256: c0b65a6b818fa362740ebf61fbd15b791c57eb5125e0c03721721731774518a2
        licence: MIT
        note: neighborCellsBase in HexGrid2D.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/HexGrid2D.cs
        lines:
          - 60
          - 111
        sha256: af675adb1680a838633a715dd422684d1365e3bdfa1f2ea612b2db1daafc2c01
        licence: MIT
        note: RoundToCell in HexGrid2D.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/HexSpatialHash2DInterestManagement.cs
        lines:
          - 10
          - 68
        sha256: d5e0582528a6261b0cf73a7225ed5160c7a86b9b12c242beea05be4fdde05d55
        licence: MIT
        note: minMoveDistance in HexSpatialHash2DInterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/HexSpatialHash2DInterestManagement.cs
        lines:
          - 69
          - 124
        sha256: c9f5d4c6183075f4e481f6d85537064c38266b0d9ef119922952d109067fca7a
        licence: MIT
        note: ComputeGridBounds in HexSpatialHash2DInterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/HexSpatialHash2DInterestManagement.cs
        lines:
          - 125
          - 157
        sha256: 83df89ab63375f89c94c268ad7cbabafbc5bcc66fada2d8dabeaf4b1d20c8bed
        licence: MIT
        note: LateUpdate in HexSpatialHash2DInterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/HexSpatialHash2DInterestManagement.cs
        lines:
          - 158
          - 202
        sha256: f36334f6a848987e8a045a37e295e65e6f08e2132cb7977fcfa921113f00ca52
        licence: MIT
        note: connectionObservers in HexSpatialHash2DInterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/HexSpatialHash2DInterestManagement.cs
        lines:
          - 204
          - 256
        sha256: f7245c815f5e1466a642f0ec8f06917b6dc309930270169620bfd26c9a183090
        licence: MIT
        note: UpdateIdentityPosition in HexSpatialHash2DInterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/HexSpatialHash2DInterestManagement.cs
        lines:
          - 258
          - 295
        sha256: 0ce2961e50fc68118129e2209aaa700aae10869680bb393ce6a8c71443c6d351
        licence: MIT
        note: OnCheckObserver in HexSpatialHash2DInterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Components/InterestManagement/SpatialHashing/HexSpatialHash2DInterestManagement.cs
        lines:
          - 297
          - 350
        sha256: 1a4b048504af411146d99b8c5b81fcebda81d3f96a5306ae22e7896c6bab41f5
        licence: MIT
        note: GetCellIndex in HexSpatialHash2DInterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/InterestManagement.cs
        lines:
          - 42
          - 91
        sha256: d894dbc86780fbdaefe4a3630ac9e6b206b9ff6a53f485fff4522054b5f3eb50
        licence: MIT
        note: RebuildAll in InterestManagement.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/InterestManagement.cs
        lines:
          - 93
          - 139
        sha256: c7532ee192a83a72285b0352c6f602955b6dfeb90b18d11c49042b6b9b5d76be
        licence: MIT
        note: newObservers in InterestManagement.cs
  - id: space-wizards-robusttoolbox
    variant: RobustToolbox PVS
    repo: space-wizards/RobustToolbox
    commit: e534d8db0371f99f299939c67f198d15ed957d9e
    tech: C#
    licence: NOASSERTION
    summary: RobustToolbox, the engine behind Space Station 14, splits the world into chunks, collects the chunks each player's viewers can see, sends entity states that changed since the client last acknowledged them, and tells clients when entities leave their view.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Chunks.cs
        lines:
          - 89
          - 109
        sha256: e01b30abbaf726d3f331fcd245932a8bf61fab5cca067e7927a5b4a242706f10
        licence: NOASSERTION
        note: GetVisibleChunks in PvsSystem.Chunks.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Chunks.cs
        lines:
          - 114
          - 164
        sha256: af3a5bac72b22f0afb4692507e254f79198f72f91cdafb30810bf7f1c52b3ab6
        licence: NOASSERTION
        note: ChunkIndicesEnumerator in PvsSystem.Chunks.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Chunks.cs
        lines:
          - 170
          - 217
        sha256: a26f2d4a5b5dd6b5ef059948e09b08cd1d47d39cf98a8f864f8c42bd52ebe53a
        licence: NOASSERTION
        note: GetSessionViewers in PvsSystem.Chunks.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Chunks.cs
        lines:
          - 219
          - 241
        sha256: 71288d67a43b54fc6ea5fcfe3f7ad3f8e7503de40aaa1d879e853947a86252d0
        licence: NOASSERTION
        note: CacheGlobalOverrides in PvsSystem.Chunks.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Chunks.cs
        lines:
          - 247
          - 292
        sha256: cae7ebc76a182e6b202bca118f33046250c7b15f272bd01f553a8dc8735e9e23
        licence: NOASSERTION
        note: LastPvsLocation in PvsSystem.Chunks.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Chunks.cs
        lines:
          - 319
          - 373
        sha256: c026cc7c5aad299fa2a1e79728bc7a2f3eee9764e2ea8ef80446d5a1642336e2
        licence: NOASSERTION
        note: AttachedChunkEntity in PvsSystem.Chunks.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Chunks.cs
        lines:
          - 406
          - 461
        sha256: 686040a6f0c4b993c55f74ec80b814ed971af31f1caf219478329ce5f5b79c51
        licence: NOASSERTION
        note: GridParentChanged in PvsSystem.Chunks.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.ToSendSet.cs
        lines:
          - 18
          - 64
        sha256: 13e709cff5d1f6b84018a6810990610e8deae3d37cc10968c8c4b7555b9acb59
        licence: NOASSERTION
        note: LodCounts in PvsSystem.ToSendSet.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.ToSendSet.cs
        lines:
          - 71
          - 117
        sha256: 7625aa40a3527cbcb564bf2b3ef8dbd4e7bd8e2e08b216122de692b609b754fa
        licence: NOASSERTION
        note: EntityLastAcked in PvsSystem.ToSendSet.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.ToSendSet.cs
        lines:
          - 205
          - 235
        sha256: d606420c7b1b4ed9342e63e1d0c19a1d15eeb78f6ec9cc835a0c486be6a48e28
        licence: NOASSERTION
        note: IsEnteringPvsRange in PvsSystem.ToSendSet.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.GetStates.cs
        lines:
          - 24
          - 82
        sha256: 200c633626604057d428d474557954556970c34d3a861634be3f3b295e4e8b32
        licence: NOASSERTION
        note: GetEntityState in PvsSystem.GetStates.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.GetStates.cs
        lines:
          - 102
          - 129
        sha256: f03cb5bb3b349395a6f033aee36f555386615f4ae38ca68cc51638e81267fcc3
        licence: NOASSERTION
        note: GetFullEntityState in PvsSystem.GetStates.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Ack.cs
        lines:
          - 23
          - 68
        sha256: 4f682fa40230d691abe1cca623af9b455718a3d0b7475f5f41f7ac80f46b03a4
        licence: NOASSERTION
        note: PendingAcks in PvsSystem.Ack.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Ack.cs
        lines:
          - 112
          - 145
        sha256: 63e8afe299adf751ea144867d92a10a298b475a93d0414be29de56663386be7f
        licence: NOASSERTION
        note: PreviouslySent in PvsSystem.Ack.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Leave.cs
        lines:
          - 20
          - 35
        sha256: 3110c3e635505a9aa2a4263dfe0819263341797025153a3fe93a7332af5a7d29
        licence: NOASSERTION
        note: CullingEnabled in PvsSystem.Leave.cs
      - kind: code
        repo: space-wizards/RobustToolbox
        commit: e534d8db0371f99f299939c67f198d15ed957d9e
        path: Robust.Server/GameStates/PvsSystem.Leave.cs
        lines:
          - 37
          - 83
        sha256: 1dd6fd7fc25a6e2dcdf40f25d1dd3bd60ee5fe61c792e6481c1b263475fa6b0c
        licence: NOASSERTION
        note: MsgStateLeavePvs in PvsSystem.Leave.cs
related:
  - physics.spatial-hash-grid
  - networking.snapshot-interpolation
  - networking.state-replication
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Game state on the server. Interest management only filters what is sent."
  - "Entities that every client must always see, such as the player's own, which bypass the grid."
---

## Inputs and assumptions

A server with many networked entities and many client connections, each connection owning a player entity with a position. A visibility range, which sets the grid cell size. A rebuild interval.

## Reference mechanism

Mirror projects each position onto a 2D grid with a cell size equal to the visibility range, so anything within range of a point lies in that point's cell or one of the eight around it. On each rebuild it clears the grid (keeping the allocated sets so nothing is reallocated every update), inserts every connection's player position, and then for each entity collects the connections found in the entity's cell plus neighbours. That set becomes the entity's new observers. The base InterestManagement then compares new and old observers: connections that joined get a spawn message, connections that left get a despawn, and the owner's own connection is always added back afterwards so a player never loses sight of itself. Forced-hidden entities skip the search entirely. The hex variant uses hex cells (six neighbours, a rounder area) and ignores entities that have moved less than a small threshold since their last update. RobustToolbox's PVS works per chunk instead of per entity: it gathers the chunks within each viewer's range, builds the set of entities to send, sends only state that changed since the client's last acknowledged tick, and sends explicit leave messages for entities that dropped out.

## Data contract

Grid: map from cell coordinate to a set of connections (or entities). Cell size = visibility range. Per entity: observers set of connections. Rebuild(identity): newObservers = connections in 3x3 cells around the entity, plus the owner. Diff against old observers to emit spawn and despawn messages.

## Implementation sequence

1. Pick a cell size equal to the visibility radius.
2. At each rebuild interval, clear the grid and insert every connection at its player's cell.
3. For each entity, gather the connections in its cell and the eight neighbours.
4. Add the entity's owner connection unconditionally.
5. Diff with the previous observer set: spawn on the new connections, despawn on the removed ones.
6. Send state updates for each entity only to its observers.

## Pitfalls and failure modes

A cell size smaller than the range makes entities near a cell edge invisible to players just inside the range; use at least the range, or search more cells. Rebuilding every tick with many entities is wasteful; an interval of a few hundred milliseconds is usually enough. Entities popping in at the range edge look bad; add a hysteresis margin or a larger despawn radius. Forgetting to add the owner back causes a player to vanish to themselves after teleporting.

## Performance notes

Rebuild cost is linear in entities times the occupants of nine cells. Bandwidth drops roughly in proportion to the fraction of the world each player can see, which is the point. No numbers were measured for this card.

## Test vectors

Cell size 30: a player at (10, 10) is in cell (0, 0) and sees an entity at (55, 5) in cell (1, 0), but not one at (95, 5) in cell (3, 0). A player who moves from cell (0, 0) to (3, 0) must receive despawns for entities only visible from the old area. An entity owned by a connection is always in that connection's observer set.

## Alternatives

Distance checks between every entity and every player are exact but quadratic. Potentially visible sets from level geometry (rooms and portals) give tighter culling indoors. Priority-based schemes send everything but update far entities less often, which avoids pop-in.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: MirrorNetworking/Mirror (MIT), space-wizards/RobustToolbox (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.

---
id: networking.state-replication
title: State replication with dirty bits
summary: "Replicate only what changed: mark fields or components dirty when written, send a bitmask plus just the dirty values each sync interval, and track acknowledgements so unreliable updates can be resent or skipped."
domain: networking
tags:
  - replication
  - dirty-bits
  - delta-compression
  - serialization
  - multiplayer
  - discovered-via-blueprintbin
status: draft
diagram:
  file: state-replication.svg
  alt: 'Outline of State replication with dirty bits. Left: the 6 steps of the implementation sequence in order, from "Give each replicated field an index and make writes go through a setter that sets its dirty bit when the value changes" to "With unreliable delivery, keep the last acknowledged state per client and resend or rebase deltas on it". Right: the 2 implementations the card compares: Mirror SyncVars (MirrorNetworking/Mirror), bevy_replicon change tracking (simgine/bevy_replicon). Bottom: the main cost note.'
references:
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Editor/Weaver/Processors/SyncVarAttributeAccessReplacer.cs
    lines:
      - 142
      - 176
    sha256: 8a78508c404d859e0aee3357a5d44f5a08fce2b189c06cfab40b3496d4c72e75
    licence: MIT
    note: ProcessSetInstruction in SyncVarAttributeAccessReplacer.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Editor/Weaver/Processors/NetworkBehaviourProcessor.cs
    lines:
      - 406
      - 465
    sha256: 1c1722ef0c84b9668ef1068526376ce94c21484f4564084233fe1b370a63e460
    licence: MIT
    note: GenerateSerialization in NetworkBehaviourProcessor.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/NetworkBehaviour.cs
    lines:
      - 32
      - 55
    sha256: ef23435a072e9ca2318c2f5868fc4997e1487560c4ccfc98c0ac9fcee272bbf3
    licence: MIT
    note: syncInterval in NetworkBehaviour.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/NetworkBehaviour.cs
    lines:
      - 151
      - 169
    sha256: 81ed6c932ba9c01e85211c511f221cf240b75df9087effd7c6a0bb0fcf0a562a
    licence: MIT
    note: syncVarDirtyBits in NetworkBehaviour.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/NetworkIdentity.cs
    lines:
      - 932
      - 974
    sha256: ace1cc6eddbe5b142d42e05ff774a38e301a8eb27dde5e0bdccfb386be1aebec
    licence: MIT
    note: ServerDirtyMasks_Broadcast in NetworkIdentity.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/NetworkIdentity.cs
    lines:
      - 976
      - 1029
    sha256: 7d4bfa4298e59e9abce958f7b7b92f53b536c5744dce7e4735dd3e51e268f601
    licence: MIT
    note: IsDirty_BitsOnly in NetworkIdentity.cs
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/NetworkIdentity.cs
    lines:
      - 1165
      - 1199
    sha256: b583385908d5e57a86c46b1d9dd27101f87f50f40bc6133d7fb82026a9384562
    licence: MIT
    note: CompressVarUInt in NetworkIdentity.cs
implementations:
  - id: mirrornetworking-mirror
    variant: Mirror SyncVars
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    tech: C#
    licence: MIT
    summary: Mirror rewrites property setters at build time so writing a SyncVar sets a dirty bit, then each sync interval it builds per-component masks for owner and observers and serialises only the dirty components and fields, with reliable and unreliable paths.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/SyncVarAttributeProcessor.cs
        lines:
          - 10
          - 20
        sha256: 7f45dba1ea6fb15c0423a34d5cedd3f12a2bc791a79cb5f2fa2ed7d192117117
        licence: MIT
        note: SyncVarLimit in SyncVarAttributeProcessor.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/SyncVarAttributeProcessor.cs
        lines:
          - 445
          - 493
        sha256: 888c5368455997df4cefb66552b5aa528d0d2d02d6768f2baabed396be31f1f5
        licence: MIT
        note: ProcessSyncVars in SyncVarAttributeProcessor.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/SyncVarAttributeProcessor.cs
        lines:
          - 495
          - 512
        sha256: 34afc9ae80214dd272eec60f6559b0d05d539e4f1576257718025e48b3505ae8
        licence: MIT
        note: SetNumSyncVars in SyncVarAttributeProcessor.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/SyncVarAttributeProcessor.cs
        lines:
          - 390
          - 443
        sha256: ef8e6d028f831ecdf4c8680127d84f8cd1ac0e9bf2be6f26c60fa74eb0b383c4
        licence: MIT
        note: ProcessSyncVar in SyncVarAttributeProcessor.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/SyncVarAttributeAccessReplacer.cs
        lines:
          - 142
          - 176
        sha256: 8a78508c404d859e0aee3357a5d44f5a08fce2b189c06cfab40b3496d4c72e75
        licence: MIT
        note: ProcessSetInstruction in SyncVarAttributeAccessReplacer.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/SyncVarAttributeAccessReplacer.cs
        lines:
          - 178
          - 212
        sha256: 37f0e0f607f190eb81f354e07a6775111c8d7a3d02c5fdf6dc62c537ccff5bbe
        licence: MIT
        note: ProcessLoadAddressInstruction in SyncVarAttributeAccessReplacer.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/NetworkBehaviourProcessor.cs
        lines:
          - 340
          - 364
        sha256: d6473de9873b547187e1f0930efc05ef33400a40bab6e8ec35f578d2794144c9
        licence: MIT
        note: GenerateSyncVarHookDelegateInitializer in NetworkBehaviourProcessor.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/NetworkBehaviourProcessor.cs
        lines:
          - 406
          - 465
        sha256: 1c1722ef0c84b9668ef1068526376ce94c21484f4564084233fe1b370a63e460
        licence: MIT
        note: GenerateSerialization in NetworkBehaviourProcessor.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/NetworkBehaviourProcessor.cs
        lines:
          - 493
          - 538
        sha256: ea1710e5ce7ed101ba16f817a37c55ae4fa04fea654af2465083e8d0d06cd2b3
        licence: MIT
        note: NetworkBehaviourDirtyBitsReference in NetworkBehaviourProcessor.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/NetworkBehaviourProcessor.cs
        lines:
          - 652
          - 710
        sha256: b866988e9c552150e43a3be014eea43b282b25294b1ca2d0592de72c2441d913
        licence: MIT
        note: GenerateDeSerialization in NetworkBehaviourProcessor.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Editor/Weaver/Processors/NetworkBehaviourProcessor.cs
        lines:
          - 712
          - 750
        sha256: 4fd5fc6d27eac873e9b4698491ab207e2e6a6884ef5ba87d7dc2aaf6d10996e3
        licence: MIT
        note: DeserializeField in NetworkBehaviourProcessor.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkBehaviour.cs
        lines:
          - 32
          - 55
        sha256: ef23435a072e9ca2318c2f5868fc4997e1487560c4ccfc98c0ac9fcee272bbf3
        licence: MIT
        note: syncInterval in NetworkBehaviour.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkBehaviour.cs
        lines:
          - 151
          - 169
        sha256: 81ed6c932ba9c01e85211c511f221cf240b75df9087effd7c6a0bb0fcf0a562a
        licence: MIT
        note: syncVarDirtyBits in NetworkBehaviour.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkBehaviour.cs
        lines:
          - 226
          - 275
        sha256: 22d98117190b8536a3268222c8d020f905666fac07def2277c54d690ff8414b4
        licence: MIT
        note: ClearAllDirtyBits in NetworkBehaviour.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkBehaviour.cs
        lines:
          - 567
          - 591
        sha256: 3cbbc3a0f13293961f6dcb211d7d041566ce86ed80b3fe00154dd4d5574ee820
        licence: MIT
        note: GeneratedSyncVarSetter in NetworkBehaviour.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkBehaviour.cs
        lines:
          - 732
          - 747
        sha256: ee5599f94cc306ce8cc8b4c050e94e259bcb060dc1b0a028374174bc3e165364
        licence: MIT
        note: GetSyncVarGameObject in NetworkBehaviour.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkBehaviour.cs
        lines:
          - 813
          - 844
        sha256: df44f3b9a8805f1ba737432cbb36811c3c502b8dca196dc24977de4cdc8432eb
        licence: MIT
        note: GeneratedSyncVarDeserialize in NetworkBehaviour.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkBehaviour.cs
        lines:
          - 1143
          - 1200
        sha256: 8f55421aa8e39b1ef68551b58b84d72a3396604d3369b58ca825aac8e8a93370
        licence: MIT
        note: GetSyncVarNetworkBehaviour in NetworkBehaviour.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkIdentity.cs
        lines:
          - 213
          - 219
        sha256: cbbb6b393a76c59d17c14d25698a824bb7457be1204b91b893b007dfed5cb28b
        licence: MIT
        note: MaxNetworkBehaviours in NetworkIdentity.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkIdentity.cs
        lines:
          - 897
          - 926
        sha256: 9d36866c8b25b11e7e543b5ef923b40a7a7dba432ea60f02e8a4fb2cf340611f
        licence: MIT
        note: ServerDirtyMasks_Spawn in NetworkIdentity.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkIdentity.cs
        lines:
          - 932
          - 974
        sha256: ace1cc6eddbe5b142d42e05ff774a38e301a8eb27dde5e0bdccfb386be1aebec
        licence: MIT
        note: ServerDirtyMasks_Broadcast in NetworkIdentity.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkIdentity.cs
        lines:
          - 976
          - 1029
        sha256: 7d4bfa4298e59e9abce958f7b7b92f53b536c5744dce7e4735dd3e51e268f601
        licence: MIT
        note: IsDirty_BitsOnly in NetworkIdentity.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkIdentity.cs
        lines:
          - 1093
          - 1148
        sha256: dc8f277713ea2f653831c6bc7a71959d7eb9b6fc16d67a897b2754b0034d3dc3
        licence: MIT
        note: SerializeServer_Spawn in NetworkIdentity.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkIdentity.cs
        lines:
          - 1135
          - 1158
        sha256: 5e1531cb7affb5972c2d49bb7df653968a74aa9352348a8dec8658dd589688cd
        licence: MIT
        note: ClearAllDirtyBits in NetworkIdentity.cs
      - kind: code
        repo: MirrorNetworking/Mirror
        commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
        path: Assets/Mirror/Core/NetworkIdentity.cs
        lines:
          - 1165
          - 1199
        sha256: b583385908d5e57a86c46b1d9dd27101f87f50f40bc6133d7fb82026a9384562
        licence: MIT
        note: CompressVarUInt in NetworkIdentity.cs
  - id: simgine-bevy-replicon
    variant: bevy_replicon change tracking
    repo: simgine/bevy_replicon
    commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
    tech: Rust
    licence: Apache-2.0
    summary: bevy_replicon, a Bevy replication crate, collects component changes per client since the last acknowledged tick, sends them as mutate messages that clients acknowledge, buffers mutations that arrive ahead of the entity's latest update, and times out old unacknowledged ones.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server.rs
        lines:
          - 115
          - 129
        sha256: b314f49bdb5155d19db65d8cc3517555be884a2b55b32e8a4106f8a456b81873
        licence: Apache-2.0
        note: mutations_timeout in server.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server.rs
        lines:
          - 177
          - 211
        sha256: 45a8cf2b5d26e1b5a32a1a863c8a1e47aaa9f9696a62f372f604d7b97bf58bc2
        licence: Apache-2.0
        note: collect_changes in server.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server.rs
        lines:
          - 401
          - 447
        sha256: f46dd527ed6f59155d95143abcfff5e4387f138626c57e3879f8efaa77a39eac
        licence: Apache-2.0
        note: ack_mutate_message in server.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server.rs
        lines:
          - 809
          - 841
        sha256: fe4a5b0090a399e8d830c12a27be7ca4ddb9a08a0eae4ae38aea28a5f82cccb9
        licence: Apache-2.0
        note: has_pending_replication in server.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server.rs
        lines:
          - 879
          - 924
        sha256: bcf8b9d72a261ff890546d49c292019c83da66f657f70e267a76a5add057ac2c
        licence: Apache-2.0
        note: SerializeCtx in server.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server.rs
        lines:
          - 935
          - 994
        sha256: 7c569901060cd618db7afd3667b5677074872d61872dd630d6a508a55ad40950
        licence: Apache-2.0
        note: base_priority in server.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server.rs
        lines:
          - 995
          - 1024
        sha256: c253cc48814010c793f633181a313d0022cd64e2a30fe04d4340e098a34ae52a
        licence: Apache-2.0
        note: add_diff_cursor in server.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server.rs
        lines:
          - 1038
          - 1084
        sha256: 726d5221024295f968960a6285695ae23adc5b76e802edd2df621f6f83a54785
        licence: Apache-2.0
        note: update_ticks in server.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server.rs
        lines:
          - 1166
          - 1193
        sha256: 56ac575c426f628be5c06858afd683fc641f294324e9a7531f2517b8e505c579
        licence: Apache-2.0
        note: set_diff_cursor in server.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server.rs
        lines:
          - 1213
          - 1252
        sha256: fb1dd76a28bd831190589d110e438e2e12765a7cde8c1764f45f452abf573a70
        licence: Apache-2.0
        note: send in server.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server/replication_messages/updates.rs
        lines:
          - 296
          - 352
        sha256: a2285d43e3cf52089aa8febea37f61574f1ed80d72190cfab0923e7282818369
        licence: Apache-2.0
        note: UpdateFlags in updates.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server/replication_messages/mutations.rs
        lines:
          - 158
          - 209
        sha256: 3bb507b5c6a23059b874605442241f5568bd5c4446662bfdbed8bfb33516008d
        licence: Apache-2.0
        note: can_pack in mutations.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server/replication_messages/mutations.rs
        lines:
          - 213
          - 232
        sha256: dff1c188daef3860fa94170b97c0c8f6ed8165f418e049f46f797f41cb813e97
        licence: Apache-2.0
        note: register_mutate_message in mutations.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server/replication_messages/mutations.rs
        lines:
          - 249
          - 289
        sha256: 342c0e8af55c5c3981b44b7687c18acebaa83b7c8fdb8eb47347a9dda50586e3
        licence: Apache-2.0
        note: MutateFlags in mutations.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server/replication_messages/mutations.rs
        lines:
          - 340
          - 363
        sha256: 93eb64740f4436a6c158496523da702c74531ca6edee0357f53779a18ce6ac9c
        licence: Apache-2.0
        note: EntityChunks in mutations.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/server/replication_messages/mutations.rs
        lines:
          - 406
          - 432
        sha256: 7d9cac9d090fb98e3b69e08f06ebec128f2215716d96e88b2eec4276c87ad23a
        licence: Apache-2.0
        note: can_pack in mutations.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/client.rs
        lines:
          - 268
          - 323
        sha256: a94faf63f3adf096971b1a3b004d05ae8a512becd17dad12253fb8044e525c01
        licence: Apache-2.0
        note: apply_buffered_mutations in client.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/client.rs
        lines:
          - 326
          - 360
        sha256: 23c5a8639f558411d5da5946d3464bc5a593b777f14f7c8ba71216d8d97a9107
        licence: Apache-2.0
        note: ServerUpdateTick in client.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/client.rs
        lines:
          - 400
          - 419
        sha256: d30eb23d01314a48c5de60b26d03348086e672095ba7df3996d0e2d69be56452
        licence: Apache-2.0
        note: apply_update_message in client.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/client.rs
        lines:
          - 481
          - 517
        sha256: f672bd31440f8f2e2df62763eceb40fa28dcfc24418041eef98dc2482c65c7de
        licence: Apache-2.0
        note: buffer_mutate_message in client.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/client.rs
        lines:
          - 912
          - 950
        sha256: 1bd28babddeb2a5e7edde222924ac515c4cb8f0408271f8382f211ae00ab9886
        licence: Apache-2.0
        note: advance_checked in client.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/client.rs
        lines:
          - 976
          - 1026
        sha256: 52f146b236a647ca921e9128f9458b272c2682cdda8ef579c86dcd7b47509861
        licence: Apache-2.0
        note: consume_or_write in client.rs
      - kind: code
        repo: simgine/bevy_replicon
        commit: a1d2572d5d12ce76f51cf9379b83afceee433b23
        path: src/client.rs
        lines:
          - 1171
          - 1193
        sha256: 2abf4d0e969e08f79bac088849e5c1cf313a5e366d107cf99561908f8afdde02
        licence: Apache-2.0
        note: BufferedMutations in client.rs
related:
  - networking.snapshot-interpolation
  - networking.reliable-udp
  - networking.interest-management
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Gameplay code that writes fields. It keeps writing them normally; dirty bits are set through the same setters."
  - "Fields that are never replicated, which stay out of the mask."
---

## Inputs and assumptions

Networked objects made of components with replicated fields. A sync interval per component. A transport with a reliable channel and an unreliable one. For the acknowledgement-based variant, client acks for each update message.

## Reference mechanism

Mirror's weaver changes the compiled code so every assignment to a SyncVar field goes through a generated setter that compares the new value, stores it and sets that field's bit in the component's dirty mask. Each object has up to 64 components, and when the server broadcasts it walks them, building one bitmask of dirty components for the owner and one for other observers (some components sync only to the owner, some only server to client). A component is due only if it is dirty and its sync interval has elapsed. Serialisation writes the component mask as a variable-length integer, then for each set bit the component's own field mask and the dirty field values, so an unchanged object costs nothing and a small change costs a few bytes. After sending, dirty bits are cleared. Unreliable components send a full baseline on one path and deltas on another. bevy_replicon tracks change ticks instead of bits: for each client it collects components changed since the tick that client last acknowledged, packs them into mutate messages with an index, and the client sends that index back. Unacknowledged changes are sent again, and on the client a mutation for a tick newer than the entity's last applied update is buffered until the update arrives.

## Data contract

Per component: dirty mask (one bit per replicated field), last sync time, sync interval, direction and mode. Per object: component mask (one bit per component, up to 64). Wire format: varint component mask, then per dirty component a varint field mask and the field values. Ack variant: message index, per-client last acknowledged tick.

## Implementation sequence

1. Give each replicated field an index and make writes go through a setter that sets its dirty bit when the value changes.
2. Each server tick, for every observed object, build the mask of components that are dirty and due by interval.
3. Write the masks as variable-length integers followed by only the dirty values.
4. Send to the right audience (owner or all observers) on the reliable or unreliable channel.
5. Clear the dirty bits that were sent.
6. With unreliable delivery, keep the last acknowledged state per client and resend or rebase deltas on it.

## Pitfalls and failure modes

Mutating a field inside a collection does not go through the setter, so the change is never sent; use synced collection types. Clearing dirty bits before every observer has been served drops updates for late joiners; send new observers a full spawn payload instead. Deltas on an unreliable channel must be based on something the client has acknowledged, or one lost packet corrupts everything after it. More than 64 components overflow the mask.

## Performance notes

Cost per tick is proportional to dirty components, not total components, so idle objects are free. Variable-length masks keep a single dirty field down to a couple of bytes of overhead. No numbers were measured for this card.

## Test vectors

An object with components 0 and 3 dirty writes component mask 0b1001 = 9, a single byte as a varint. Mirror's variable-length integers store values up to 240 in one byte, so 300 takes two. Setting a SyncVar to its current value must not set its dirty bit. With a sync interval of 0.1 s, a field written every tick is sent at most 10 times per second.

## Alternatives

Full snapshots every tick are simplest and robust to loss but cost bandwidth that grows with entity count. Snapshot delta compression against the last acknowledged snapshot (as in Quake 3) gets similar savings without per-field bookkeeping. Event-based messaging (RPCs only) needs care to keep late joiners consistent.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: MirrorNetworking/Mirror (MIT), simgine/bevy_replicon (Apache-2.0), read at the pinned commits above. This card is the registry's own description of that code.

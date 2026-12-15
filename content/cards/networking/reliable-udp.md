---
id: networking.reliable-udp
title: Reliable and ordered messages over UDP
summary: Add sequence numbers, acknowledgements, resends and per-channel ordering on top of UDP, so games choose reliability per message.
domain: networking
tags:
  - udp
  - reliability
  - channels
status: draft
diagram:
  file: reliable-udp.svg
  alt: Sender and receiver timelines. Packets with sequence numbers 1, 2 and 3 are sent; packet 2 is lost. The receiver acknowledges 1 and 3 but holds 3 until 2 arrives. After a timeout based on round-trip time the sender resends 2, and messages are delivered in order.
references:
  - kind: code
    repo: lsalzman/enet
    commit: 5a9c537fd464b3c6d3c55e1d3bd47588faf71b42
    path: protocol.c
    lines:
      - 60
      - 120
    sha256: e15473ed706aa2b7262b59f8022661ed6885c04c9c938582c45e4d29b8d7f445
    licence: MIT
    note: Dispatches received commands to the application in channel order.
  - kind: code
    repo: lsalzman/enet
    commit: 5a9c537fd464b3c6d3c55e1d3bd47588faf71b42
    path: protocol.c
    lines:
      - 196
      - 226
    sha256: 0ae82083ed8c7773fe3e87308824500d01365dca35e7a48d771dbdcf2d8c2b55
    licence: MIT
    note: Finds a sent reliable command for an incoming acknowledgement.
  - kind: doc
    title: ENet repository and README
    url: https://github.com/lsalzman/enet
implementations:
  - id: cbournhonesque-lightyear
    variant: Lightyear priority packet builder
    repo: cBournhonesque/lightyear
    commit: 95ab999b288f4285a7ae53c7da85e67081534891
    tech: Rust
    licence: Apache-2.0
    summary: Lightyear ranks queued messages by channel priority and age, packs as many as fit into each packet and tracks acks for the reliable channels.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/channel/send_reliable.rs
        lines:
          - 55
          - 85
        sha256: d5ebcde46e3466a396fcfd26f2a571608890bcf48a67a314d1115a55fd3465e0
        licence: Apache-2.0
        note: priority_multiplier in send_reliable.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/channel/send_reliable.rs
        lines:
          - 87
          - 134
        sha256: 8f316b161a40ed797bf4b469da8afeb2e3845e5d22d84cfe44b26a3a133048e9
        licence: Apache-2.0
        note: buffer_send in send_reliable.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/channel/send_reliable.rs
        lines:
          - 136
          - 192
        sha256: 43b446e5475f489b63b25cd64f289004c5215962df6a26198e4b489a03593e86
        licence: Apache-2.0
        note: collect_candidates in send_reliable.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/channel/send_reliable.rs
        lines:
          - 194
          - 224
        sha256: 4418562461c3e4c15eacada7a02d4b7210e46d0199e1dfeb613c4bdf908f00bc
        licence: Apache-2.0
        note: commit_send in send_reliable.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/channel/send_reliable.rs
        lines:
          - 226
          - 256
        sha256: 7e06c87a5fc511ec241992d2e3a5ee5ebff1ac11dd60a825fc2395839bf8c57a
        licence: Apache-2.0
        note: receive_ack in send_reliable.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/priority_manager.rs
        lines:
          - 19
          - 57
        sha256: 1b2db373587ee32b850a48a72cc72ff1b42cac170b9fea1e876c9f68ac6db476
        licence: Apache-2.0
        note: PriorityConfig in priority_manager.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/priority_manager.rs
        lines:
          - 60
          - 108
        sha256: 15908e71f3f73190a7ff4764d25b49534e3cbb1cc1ac4674886fbb2f447515fa
        licence: Apache-2.0
        note: PriorityManager in priority_manager.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/priority_manager.rs
        lines:
          - 173
          - 216
        sha256: d66b98faf901c537a7edc8bcccb6a398967d4c57117f39c98e87e766423fa086
        licence: Apache-2.0
        note: consume_packet_quota in priority_manager.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/packet_builder.rs
        lines:
          - 43
          - 77
        sha256: c2105f668420d7300007d3fa57e3abc42d96ef129b46bcaccac926235545de30
        licence: Apache-2.0
        note: SingleBatchState in packet_builder.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/packet_builder.rs
        lines:
          - 250
          - 298
        sha256: 239cc86abc0417cfa68609efa025823db22b240fd403c941b972271a0b370348
        licence: Apache-2.0
        note: build_next_packet in packet_builder.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/packet_builder.rs
        lines:
          - 299
          - 352
        sha256: 599517129f71bed0d23e2352e786bb75053bebf1580026d68896a5a32796590f
        licence: Apache-2.0
        note: single_index in packet_builder.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/packet_builder.rs
        lines:
          - 393
          - 442
        sha256: ea421a2a8596aa9a246f88ad4dbac5e41537f52e095c1e39e7533a8ec47ae27c
        licence: Apache-2.0
        note: try_append_single_candidate in packet_builder.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/packet_builder.rs
        lines:
          - 443
          - 470
        sha256: 952ce6f4201c064bf8c80e8318ce71b7ce036905a2bcb174850811e6ac9e29d8
        licence: Apache-2.0
        note: fits in packet_builder.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/header.rs
        lines:
          - 23
          - 77
        sha256: 5883c5f82c34215d269d90ff2668c432578b7e7f34dcad378d156378d0296745
        licence: Apache-2.0
        note: PacketHeader in header.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/header.rs
        lines:
          - 205
          - 239
        sha256: 3ada02d79fba67dd0fdeb983dc37c2809c7993d36c650a0d92b7cacb0c1523b6
        licence: Apache-2.0
        note: process_recv_packet_header in header.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/header.rs
        lines:
          - 256
          - 305
        sha256: 26e27d63aab556045f3f5a58bd775cb72783c7a208e88b7efd21a2a77be16a23
        licence: Apache-2.0
        note: preview_send_packet_header in header.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/packet/header.rs
        lines:
          - 339
          - 394
        sha256: bc40b663cece9a6813bf2c17ac28c765f9b2f978d2ace27362fb0889998e8923
        licence: Apache-2.0
        note: recv_packet in header.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/channel/fragments/receive.rs
        lines:
          - 20
          - 62
        sha256: 7453ef5885afc27ab7be1a304e021bd1eb09c915ffb195f27209096fb756f275
        licence: Apache-2.0
        note: DEFAULT_MAX_FRAGMENTED_MESSAGE_SIZE in receive.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/channel/fragments/receive.rs
        lines:
          - 75
          - 134
        sha256: d2556812f2b712516ef31d16ebaadd097505e40a8766b18291408418ca8ff34f
        licence: Apache-2.0
        note: num_fragments in receive.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/channel/fragments/receive.rs
        lines:
          - 158
          - 185
        sha256: 45f6d44d7240e6aff6ab529606537dc9d6b3bc7e90b24f1bb166b0d3e8fbe3e7
        licence: Apache-2.0
        note: tick in receive.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/channel/fragments/receive.rs
        lines:
          - 188
          - 239
        sha256: 2a058081774812916450af3b1db25bb0b686bfcb1d3ff3acd0874255ff2f787c
        licence: Apache-2.0
        note: receive_fragment in receive.rs
      - kind: code
        repo: cBournhonesque/lightyear
        commit: 95ab999b288f4285a7ae53c7da85e67081534891
        path: crates/transport/transport/src/channel/fragments/receive.rs
        lines:
          - 242
          - 282
        sha256: 33a4bbb9b22b662500df1cb87a0536e60d024c02b6c7b4e489210aab7481e7ae
        licence: Apache-2.0
        note: decompress_fragment_payload in receive.rs
  - id: mas-bandwidth-yojimbo
    variant: yojimbo reliable-ordered channels
    repo: mas-bandwidth/yojimbo
    commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
    tech: C++ / C
    licence: BSD-3-Clause
    summary: yojimbo writes messages from several channels into each packet, resends unacked reliable messages from a sequence buffer, and splits large blocks into fragments.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_connection.cpp
        lines:
          - 245
          - 290
        sha256: 780c51f60dbb662f13d51306975cf619822a1e3ebd1a595951ec22621d54b3a4
        licence: BSD-3-Clause
        note: GeneratePacket in yojimbo_connection.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_connection.cpp
        lines:
          - 292
          - 330
        sha256: 2fcbbb5dc1d59c5c9285a69c925c27f37dc6a867ae4dc9e982e58faf05ba93bd
        licence: BSD-3-Clause
        note: AllocateChannelData in yojimbo_connection.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_connection.cpp
        lines:
          - 333
          - 364
        sha256: 8f8429cc305c02126da4124b723f2498866529def7af98ca96daf5ca60fdc57d
        licence: BSD-3-Clause
        note: ReadPacket in yojimbo_connection.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_connection.cpp
        lines:
          - 366
          - 398
        sha256: 9e77af9c01fd9fc471391c8533eff33ff9507cbdf0168c2b2c409c3ee9491801
        licence: BSD-3-Clause
        note: ProcessPacket in yojimbo_connection.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_connection.cpp
        lines:
          - 400
          - 445
        sha256: 0939b3008f789f466715e95032d9dcf07d1f16907e0b7d49fa82e738a5a2f60c
        licence: BSD-3-Clause
        note: messageBodyFailed in yojimbo_connection.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_connection.cpp
        lines:
          - 454
          - 486
        sha256: 81d685cf771c2699a29f9c16a8890b2a7157af7b8da4ea37439a1e4c8abc3228
        licence: BSD-3-Clause
        note: ProcessAcks in yojimbo_connection.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: include/yojimbo_config.h
        lines:
          - 141
          - 186
        sha256: c53e96bb738c5986afb5679cabee9a938ede433ca8c1437dd9eab80e35825e4c
        licence: BSD-3-Clause
        note: ChannelConfig in yojimbo_config.h
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: include/yojimbo_config.h
        lines:
          - 206
          - 227
        sha256: f0d94fe88da35e46d25afcc5f7a75a136478d08d2cc14d28c1672b69f42480ba
        licence: BSD-3-Clause
        note: ConnectionConfig in yojimbo_config.h
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: include/yojimbo_config.h
        lines:
          - 236
          - 269
        sha256: 6aba5894ec07661b7c6d1e5d38fb2ecccd853617fdf2ae96963d0add4fb089ae
        licence: BSD-3-Clause
        note: packetFragmentSize in yojimbo_config.h
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: include/yojimbo_sequence_buffer.h
        lines:
          - 100
          - 150
        sha256: 387d232c19f4302a6d5721fc255dc07f8f0058e0579f8eb2a09984844f3ebd66
        licence: BSD-3-Clause
        note: Advance in yojimbo_sequence_buffer.h
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: include/yojimbo_sequence_buffer.h
        lines:
          - 159
          - 188
        sha256: 5b0981515f40cdf00f95164d96f152023945b375c16375a1d47d524f086d9b20
        licence: BSD-3-Clause
        note: Find in yojimbo_sequence_buffer.h
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 30
          - 63
        sha256: d39ade7619a3cc5894c068e60c3d600d59f251a9e96a729066b86d1ff7ddcf41
        licence: BSD-3-Clause
        note: BlockFragmentHeaderBits in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 81
          - 125
        sha256: ca4392f5af96073c0336ddbd1996067551361fe115b85ae7685a957ba06a9fe7
        licence: BSD-3-Clause
        note: Reset in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 229
          - 259
        sha256: 6e5ae31c5a6ccd1177baafeef6f715e271205cfb28e248d5e359356ccee16315
        licence: BSD-3-Clause
        note: ReceiveMessage in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 355
          - 414
        sha256: 819639232f10dbd9307785dd5c0dea7cc28b8708eb2ea0db0310f8e2342edaa8
        licence: BSD-3-Clause
        note: GetMessagesToSend in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 421
          - 473
        sha256: 35a51c44132489b138b353a58a6948b038e848c21bfa698c0b74b54a0ce2ff6d
        licence: BSD-3-Clause
        note: AddMessagePacketEntry in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 475
          - 524
        sha256: cd29382c782f798358b02b89de4f89e170c16e51a310ef9f9c40253a73eace43
        licence: BSD-3-Clause
        note: ProcessPacketMessages in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 556
          - 608
        sha256: 7f365b57e66b4aa7db89684c1bce616854a25a5f942d1a67bf8cdccc1da1835c
        licence: BSD-3-Clause
        note: ProcessAck in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 610
          - 633
        sha256: dd506d956a45d347f373e8aebaa317a69fb70e72e43649785f514b3b6be6cf63
        licence: BSD-3-Clause
        note: UpdateOldestUnackedMessageId in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 650
          - 709
        sha256: 77d102b0c053926a9c4c21f87f05347c942e16abdb22c519e5f2708d486e838a
        licence: BSD-3-Clause
        note: fragmentSendTime in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 712
          - 771
        sha256: 42cbea20e70972a1845e50c0f54fa6f6825a2072623a50181dfc150d1e4b6ed0
        licence: BSD-3-Clause
        note: AddFragmentPacketEntry in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 774
          - 829
        sha256: c0c5ab758aea7fbb2d69ae06e1471cdbf653478a6e93a996b4d3728b9dc6050c
        licence: BSD-3-Clause
        note: ProcessPacketFragment in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 831
          - 886
        sha256: a06c4837def4847e761f4cf67cb47fc490634f89535c7940300cbe5e35fa1c2f
        licence: BSD-3-Clause
        note: receivedFragment in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_reliable_ordered_channel.cpp
        lines:
          - 886
          - 921
        sha256: aaa5f5ec206e571f192747486c6fb8d5b27869376394a8f8e872bc4ed91e8258
        licence: BSD-3-Clause
        note: AttachBlock in yojimbo_reliable_ordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_unreliable_unordered_channel.cpp
        lines:
          - 118
          - 169
        sha256: 590a7a659e11d851375702250b03534d685c4984ccf2656780f8f489db2773fc
        licence: BSD-3-Clause
        note: messagePackedBits in yojimbo_unreliable_unordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_unreliable_unordered_channel.cpp
        lines:
          - 190
          - 249
        sha256: 180c2d1a3003c772381ca54d232e37b16a3dec8f0a3bfb424eacb4cff581b06f
        licence: BSD-3-Clause
        note: GetPacketData in yojimbo_unreliable_unordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_unreliable_unordered_channel.cpp
        lines:
          - 250
          - 298
        sha256: 09424e9abce74ce36420dd9eb26fb57e5914a0d21fc06e4eb9ebf5cb55b6bc62
        licence: BSD-3-Clause
        note: usedBits in yojimbo_unreliable_unordered_channel.cpp
      - kind: code
        repo: mas-bandwidth/yojimbo
        commit: 5cbbe9497a99e3795dd676e1f64f15a080b1967e
        path: source/yojimbo_unreliable_unordered_channel.cpp
        lines:
          - 300
          - 338
        sha256: f7a5e4b3fc25a2d474bfadcba6ea4021e7ecd5ed2ba2e36df55dccd2ec6ef142
        licence: BSD-3-Clause
        note: ProcessAck in yojimbo_unreliable_unordered_channel.cpp
related:
  - networking.rollback
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Game message contents and their serialisation. The layer only adds headers, ordering and resends."
  - "Unreliable traffic such as position updates, which keeps its own channel."
---

## Inputs and assumptions

A UDP socket, peers, channels with reliable or unreliable mode.

## Reference mechanism

Each command carries a channel and a reliable sequence number. The receiver acknowledges reliable commands; the sender keeps them in a sent list and resends after a timeout derived from round-trip time estimates. Incoming reliable commands are queued per channel and delivered in order; unreliable ones are delivered if newer than the last delivered. Large packets are fragmented and reassembled.

## Data contract

Packet: header with peer id and sent time, then commands. Peer: RTT, variance, windows, per-channel sequence numbers.

## Implementation sequence

1. Handshake.
2. Send with sequence numbers.
3. Ack and resend.
4. Deliver in order per channel.

## Pitfalls and failure modes

Head-of-line blocking within a channel; put independent streams on separate channels.

## Performance notes

Low per-packet overhead.

## Test vectors

None yet.

## Alternatives

QUIC or WebTransport; GameNetworkingSockets.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementations listed on this card: Lightyear priority packet builder (cBournhonesque/lightyear) and yojimbo reliable-ordered channels (mas-bandwidth/yojimbo). The source is the upstream code, read at the pinned commits in those entries. This card is the registry's own description of that code.

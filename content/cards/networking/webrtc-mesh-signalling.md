---
id: networking.webrtc-mesh-signalling
title: "Browser peer-to-peer play: thin signalling server, WebRTC and channel modes"
summary: Players find each other through a tiny room server that only relays handshake messages, then talk directly over WebRTC data channels. Each channel is configured as reliable or unreliable, and the mesh keeps working if the server disappears.
domain: networking
tags:
  - webrtc
  - p2p
  - signalling
  - data-channels
  - browser
  - mesh
  - discovered-via-blueprintbin
status: draft
diagram:
  file: webrtc-mesh-signalling.svg
  alt: 'Outline of Browser peer-to-peer play: thin signalling server, WebRTC and channel modes. Left: the 6 steps of the implementation sequence in order, from "Run a small room server" to "Expose send, receive and peer-state polling to the game". Right: the implementation it describes: Room socket with offer and answer handshakes (johanhelsing/matchbox). Bottom: the main cost note.'
references:
  - kind: code
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    path: matchbox_socket/src/webrtc_socket/mod.rs
    lines:
      - 95
      - 148
    sha256: 6a4ce953f3a5990ad27e81b37d4e56e0315858fb110638fb4455b45edf9118ce
    licence: Apache-2.0
    note: signaling_loop in mod.rs
  - kind: code
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    path: matchbox_socket/src/webrtc_socket/mod.rs
    lines:
      - 238
      - 297
    sha256: 2b65db5baebf768b6a39842eba25e99419162d12bb90d7a2e8b62ca4907f2d2f
    licence: Apache-2.0
    note: handshake_signals in mod.rs
  - kind: code
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    path: matchbox_signaling/src/topologies/full_mesh.rs
    lines:
      - 61
      - 110
    sha256: 469dfd16d7751c1f55715a1a4baaecc3a450fbfa602bd059732c9bb16a91a896
    licence: Apache-2.0
    note: PeerRequest in full_mesh.rs
  - kind: code
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    path: matchbox_signaling/src/topologies/full_mesh.rs
    lines:
      - 138
      - 190
    sha256: e6f87316fbbfbeca5c260952d2107a0f225eee9148a6b93b991894f9104aedbf
    licence: Apache-2.0
    note: add_peer in full_mesh.rs
  - kind: code
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    path: matchbox_signaling/src/topologies/full_mesh.rs
    lines:
      - 192
      - 249
    sha256: 0b3d5abe00cf2c0936bd5440794ace1ff6680a94e17aa70f1315676ee3d3415d
    licence: Apache-2.0
    note: remove_peer in full_mesh.rs
  - kind: code
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    path: matchbox_socket/src/webrtc_socket/socket.rs
    lines:
      - 31
      - 90
    sha256: ec66a0ba96954d88397e734d9c7424323ec928e9e90eb94d98ef2be16c9651d7
    licence: Apache-2.0
    note: ChannelConfig in socket.rs
  - kind: code
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    path: matchbox_socket/src/webrtc_socket/socket.rs
    lines:
      - 127
      - 172
    sha256: 4f1d6fd5674590c3eadf8912c70010373d2d182f4ce3504857e088e6f41ad7d2
    licence: Apache-2.0
    note: WebRtcSocketBuilder in socket.rs
  - kind: code
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    path: matchbox_socket/src/webrtc_socket/socket.rs
    lines:
      - 592
      - 643
    sha256: c783d4d96c2692b0645ed61aed86404d5483e6db6ea1d1a47beef05d194e971c
    licence: Apache-2.0
    note: try_update_peers in socket.rs
  - kind: code
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    path: matchbox_socket/src/webrtc_socket/wasm.rs
    lines:
      - 145
      - 204
    sha256: 4a604249df500e89ccd1eda96e8a1eb8d04e5f40d7f14465dedffc78ce45151c
    licence: Apache-2.0
    note: received_candidates in wasm.rs
  - kind: code
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    path: matchbox_socket/src/webrtc_socket/wasm.rs
    lines:
      - 477
      - 526
    sha256: 48c8b8099719723460429742fe5df64827cf18cd6d7ffe26438825bb3f15961b
    licence: Apache-2.0
    note: channels_ready in wasm.rs
implementations:
  - id: johanhelsing-matchbox
    variant: Room socket with offer and answer handshakes
    repo: johanhelsing/matchbox
    commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
    tech: Rust
    licence: Apache-2.0
    summary: A builder collects the room address, ICE servers, retry count, keep-alive period and one or more channel configs. One loop relays requests and events with the signalling server; another turns each new-peer event into an offer, each first-contact signal into an answer, and exposes peer states, candidate pairs and per-channel send and receive.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/mod.rs
        lines:
          - 95
          - 148
        sha256: 6a4ce953f3a5990ad27e81b37d4e56e0315858fb110638fb4455b45edf9118ce
        licence: Apache-2.0
        note: signaling_loop in mod.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/mod.rs
        lines:
          - 199
          - 236
        sha256: bd2afe793f8db48ad0d79a40e52969783881cff06c757c9aa587d3488ab396c4
        licence: Apache-2.0
        note: KeepAlive in mod.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/mod.rs
        lines:
          - 238
          - 297
        sha256: 2b65db5baebf768b6a39842eba25e99419162d12bb90d7a2e8b62ca4907f2d2f
        licence: Apache-2.0
        note: handshake_signals in mod.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_signaling/src/topologies/full_mesh.rs
        lines:
          - 61
          - 110
        sha256: 469dfd16d7751c1f55715a1a4baaecc3a450fbfa602bd059732c9bb16a91a896
        licence: Apache-2.0
        note: PeerRequest in full_mesh.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_signaling/src/topologies/full_mesh.rs
        lines:
          - 138
          - 190
        sha256: e6f87316fbbfbeca5c260952d2107a0f225eee9148a6b93b991894f9104aedbf
        licence: Apache-2.0
        note: add_peer in full_mesh.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_signaling/src/topologies/full_mesh.rs
        lines:
          - 192
          - 249
        sha256: 0b3d5abe00cf2c0936bd5440794ace1ff6680a94e17aa70f1315676ee3d3415d
        licence: Apache-2.0
        note: remove_peer in full_mesh.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/socket.rs
        lines:
          - 31
          - 90
        sha256: ec66a0ba96954d88397e734d9c7424323ec928e9e90eb94d98ef2be16c9651d7
        licence: Apache-2.0
        note: ChannelConfig in socket.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/socket.rs
        lines:
          - 127
          - 172
        sha256: 4f1d6fd5674590c3eadf8912c70010373d2d182f4ce3504857e088e6f41ad7d2
        licence: Apache-2.0
        note: WebRtcSocketBuilder in socket.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/socket.rs
        lines:
          - 198
          - 243
        sha256: 3b8a0038753ffdceda9d1221b523fdaacae3873ff0c0bf1ff735a66abc124449
        licence: Apache-2.0
        note: build in socket.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/socket.rs
        lines:
          - 308
          - 325
        sha256: 40afbf26023253bea4c70121db83878ed5d787afd8bce8d4b7cf16c5ba2d54cc
        licence: Apache-2.0
        note: is_relayed in socket.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/socket.rs
        lines:
          - 417
          - 445
        sha256: 5615dd77a04979934a897f2cce0d27ce5e14654e0df43a159f65c32cd3612a4c
        licence: Apache-2.0
        note: try_send in socket.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/socket.rs
        lines:
          - 592
          - 643
        sha256: c783d4d96c2692b0645ed61aed86404d5483e6db6ea1d1a47beef05d194e971c
        licence: Apache-2.0
        note: try_update_peers in socket.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/socket.rs
        lines:
          - 819
          - 838
        sha256: 1b3f53bdd7785a6e15b31b64c6d501ee7a8fce5db803ba459f0022470bfcd0c5
        licence: Apache-2.0
        note: create_data_channels_ready_fut in socket.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/socket.rs
        lines:
          - 895
          - 949
        sha256: 3491d4d71f092400fc0633391b6a894f5921a75f9642f663d30252bfd2fa44ad
        licence: Apache-2.0
        note: signaling_error in socket.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/socket.rs
        lines:
          - 1001
          - 1051
        sha256: 75cb3106d9fa1dc4eb6a4c3de1ccb655cefe87b90fc16aa4e9387f7a7071bcf5
        licence: Apache-2.0
        note: signaling_failure_without_peers_ends_the_socket in socket.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/socket.rs
        lines:
          - 1053
          - 1088
        sha256: 32326a7b7a1a0ff993b9aff7b0c53deee8f818b4b7138a86ec979c6f1eaa509d
        licence: Apache-2.0
        note: no_channels in socket.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/wasm.rs
        lines:
          - 52
          - 111
        sha256: 13e6f7f27bb5d292ea7147efbf267ea0b29c747d012ec5d305748583e06b5ddf
        licence: Apache-2.0
        note: WasmSignaller in wasm.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/wasm.rs
        lines:
          - 145
          - 204
        sha256: 4a604249df500e89ccd1eda96e8a1eb8d04e5f40d7f14465dedffc78ce45151c
        licence: Apache-2.0
        note: received_candidates in wasm.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/wasm.rs
        lines:
          - 343
          - 391
        sha256: 97f0e9cc08932dbf0ff45ea7de7dcb42de9cc28aabf2704421bde92bb7d52b85
        licence: Apache-2.0
        note: report_candidate_pairs in wasm.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/wasm.rs
        lines:
          - 477
          - 526
        sha256: 48c8b8099719723460429742fe5df64827cf18cd6d7ffe26438825bb3f15961b
        licence: Apache-2.0
        note: channels_ready in wasm.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/wasm.rs
        lines:
          - 529
          - 588
        sha256: 8fdee03ce762eac6b67991f33aa7224a00566d4bc25368de11513c16435f2d0c
        licence: Apache-2.0
        note: try_add_rtc_ice_candidate in wasm.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/wasm.rs
        lines:
          - 590
          - 610
        sha256: 51a464dd6e4b73b7831368f91ff0d57d01989b9a0c74bbfd0f68a04e7de9238b
        licence: Apache-2.0
        note: create_rtc_peer_connection in wasm.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/wasm.rs
        lines:
          - 629
          - 676
        sha256: 7423aeca3d6c5517e34dab5b29ac9d8ba28919ce23ee31b7a697e6799a9a476b
        licence: Apache-2.0
        note: notify_on_connection_failure in wasm.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/wasm.rs
        lines:
          - 770
          - 796
        sha256: 30102e82df1bf20ef571b8f50dd02cbd955ea1ab69eef852d9952c7b478cfdb9
        licence: Apache-2.0
        note: data_channel_config in wasm.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/native.rs
        lines:
          - 59
          - 113
        sha256: 3dbfda24cea66ecfca5cd6fa3fd8dd866bdc466582656bd393dc1fcdf62ba2a3
        licence: Apache-2.0
        note: attempts in native.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/native.rs
        lines:
          - 171
          - 225
        sha256: b44dedc9ca29fd83a0741ae64f61da38c762ec49b29ea189e819aba06974561a
        licence: Apache-2.0
        note: complete_handshake in native.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/native.rs
        lines:
          - 264
          - 308
        sha256: 00f3a80afeb241491eca7f88625a2e80ce0e8cf8ac99278e270111c0870b0e1d
        licence: Apache-2.0
        note: create_answer in native.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/native.rs
        lines:
          - 325
          - 377
        sha256: 945f6b6c8a01b1b31d9a895e590688af3d8b3aabdc74de7b1fe6482483c18261
        licence: Apache-2.0
        note: peer_loop in native.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/native.rs
        lines:
          - 380
          - 429
        sha256: 17dee08cbd43d9ed528232ef7875bf8897c18bbdd8a0453446e8de7aa0eb6212
        licence: Apache-2.0
        note: report_candidate_pairs in native.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/native.rs
        lines:
          - 440
          - 495
        sha256: 89fd544c8e2de5fcc573a4707f96d7169a35b16e96cc8d643c5d45cdfcc64015
        licence: Apache-2.0
        note: ConnectionGuard in native.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/native.rs
        lines:
          - 506
          - 544
        sha256: 2c2c558fb4ed1fe72f8626e53b6a93668cef17befb92a2e5238959cd3cdb620a
        licence: Apache-2.0
        note: send_pending_candidates in native.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/native.rs
        lines:
          - 561
          - 620
        sha256: f8cb9f8da31b531e1435ef5e9da3a537f949edf4c6594656aaa81ede2fea2f8b
        licence: Apache-2.0
        note: event in native.rs
      - kind: code
        repo: johanhelsing/matchbox
        commit: 02ca84838c138ca1b15815780a1a6ded1f5df508
        path: matchbox_socket/src/webrtc_socket/native.rs
        lines:
          - 694
          - 751
        sha256: 1308791c41c7e2603ef6cde8ff9b8a8fecd3eb824bb5b9d74c88bf4bab18cb89
        licence: Apache-2.0
        note: forward_data_channel_events in native.rs
related:
  - networking.reliable-udp
  - networking.state-replication
  - networking.snapshot-interpolation
  - networking.deterministic-lockstep
  - networking.rollback
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Game messages after the connection is made. The signalling server only relays handshakes."
  - "Player accounts and lobbies outside the room server."
---

## Inputs and assumptions

A room address on a signalling server (a websocket), a list of ICE servers (STUN addresses for finding your public address, optionally TURN servers with a username and credential for relaying), and a list of channel configs. A channel config has two settings: whether messages are ordered, and the maximum number of retransmissions, where none means retry until delivered. The server needs no game logic. Players need a browser that supports peer connections and data channels, or a native build with the same protocol.

## Reference mechanism

Roles. The signalling server only does three things. When a socket connects it gives that peer an id and puts it in a room. When a peer connects, it tells every peer already in that room that a new peer exists, and then adds the newcomer to the room. When a peer sends a signal addressed to another peer, it forwards it with the sender's id attached. A keep-alive request is accepted and ignored; it exists so a reverse proxy does not close an idle websocket, and the client sends one every ten seconds by default. When a socket drops, the server removes the peer and tells the room the peer left. No game data passes through it. Who starts the handshake. Only the existing peers hear about the newcomer, so each of them starts an offer to it, and the newcomer never offers. When the first signal from an unknown sender reaches the newcomer, it creates an answering handshake for that sender on the spot. This removes the case where both sides offer at once. In a room that grows to n peers the n-th arrival is offered to n-1 times, and the total is n(n-1)/2 connections. Offer side. It creates a peer connection configured with the ICE servers, creates every data channel, makes an offer, sets it as its local description, waits until local ICE gathering finishes, and sends the offer text through the server. While waiting for the answer it keeps any ICE candidates that arrive early. When the answer arrives it sets it as the remote description, applies the stored candidates, and switches its candidate callback to send each new candidate to the peer through the server, with a null candidate meaning there are no more. Then it waits until every data channel reports open, or until the connection fails, in which case it closes the attempt. Late candidates after that are ignored with a warning. Answer side mirrors this. Channels. Each configured channel becomes one data channel per peer connection. A reliable channel is ordered with unlimited retries. An unreliable channel is unordered with zero retransmits, which means a packet is sent once and may be lost or arrive late. At least one channel must be configured. Typical use is one reliable channel for events and chat and one unreliable one for frequent state. Application surface. Messages are bytes tagged with a peer id. Sending reports success if the packet was queued, which is not delivery. Receiving drains everything that has arrived since the last call, so a game polls once per frame. A second call returns the list of peers whose state changed to connected or disconnected. Connection quality. A background task samples the selected candidate pair every second, so the game can tell whether a peer is reached directly, through its public address or through a TURN relay, and warn about relayed (higher latency) links. Failure handling. If the signalling connection drops, existing peers keep working because their data goes over data channels. New peers cannot join until the socket is rebuilt. If no peer is connected, the socket ends with an error so the app learns the server is gone, instead of waiting for a match forever. Connecting to the server retries a configured number of times with a pause of three seconds between attempts.

## Data contract

SignalRequest = Signal(receiver, data) | KeepAlive. SignalEvent = IdAssigned(id) | NewPeer(id) | PeerLeft(id) | Signal(sender, data). PeerSignal = Offer(sdp) | Answer(sdp) | IceCandidate(json or null). Channel = { ordered: bool, maxRetransmits: int or none }; reliable = { true, none }, unreliable = { false, 0 }. Links in a full mesh of n peers = n(n-1)/2; data channels = links * channels. relayed(pair) = local is relay or remote is relay.

## Implementation sequence

1. Run a small room server: assign ids, announce arrivals, forward addressed signals, announce departures, ignore keep-alives.
2. In the client, open the websocket with limited retries and send keep-alives.
3. On a new-peer event, start an offer: create channels, create and set the offer, wait for gathering, send it.
4. On a signal from an unknown peer, start an answer handshake, and route later signals to the right handshake by sender id.
5. Exchange candidates until all channels open, then release the handshake and start the peer loop.
6. Expose send, receive and peer-state polling to the game.
7. Sample the selected candidate pair so the UI can flag relayed peers.
8. Decide what the game does when the server is lost.

## Pitfalls and failure modes

Both sides offering at once ends in two half-open connections; keep one side responsible for starting each pair. Candidates can arrive before the answer; keep them and apply them after. A TURN relay is needed for some networks, and public STUN alone will fail for a minority of players, so budget for a relay. Full mesh traffic grows with the square of the player count and every player uploads to every other player, so it suits small rooms. Without keep-alives, proxies cut idle websockets. Peers may disagree about who is in the room if joins and leaves race, so treat the peer list as eventually consistent. Unreliable channels deliver out of order; put sequence numbers in the payload. A peer is trusted by every other peer, so competitive games still need a host or authority to stop cheating.

## Performance notes

Signalling traffic is tiny: for each pair there is one offer, one answer and a handful of candidates, a few kilobytes in total. Once connected the server is not on the data path, so latency is the direct network path. Upload bandwidth in a mesh is (n - 1) times the per-peer send rate. No timings were measured for this card.

## Test vectors

Four players need 6 connections; with a reliable and an unreliable channel that is 12 data channels. The fourth player is offered to by the 3 who were already in the room and offers to nobody. Ten players need 45 connections, and each uploads to 9 others. A packet queued on an unreliable channel that is lost is never resent; on a reliable channel the same packet is resent until it arrives, and everything behind it waits.

## Alternatives

A server-authoritative design over websockets or WebTransport has one connection per player, can hide player addresses and stop cheating, and scales better, but costs server bandwidth and adds a hop. A host-relay topology makes one player the hub, halving the number of links but adding that player's latency to everyone. A selective forwarding server relays media or state between peers while keeping the data path controlled. Lockstep or rollback netcode can sit on top of this transport, because it provides ordered and unordered channels.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: johanhelsing/matchbox (Apache-2.0), read at the pinned commits above. This card is the registry's own description of that code.

---
id: networking.token-routed-udp-relay
title: "Token-routed UDP relay: route packets by secret token, pooled sockets"
summary: Put one public UDP address in front of many game servers. Each packet carries a short token; the relay looks the token up in a hash table to pick the server, keeps a session per client and server pair, and reuses upstream sockets.
domain: networking
tags:
  - udp
  - relay
  - proxy
  - tokens
  - dedicated-servers
  - sessions
  - discovered-via-blueprintbin
status: draft
diagram:
  file: token-routed-udp-relay.svg
  alt: 'Outline of Token-routed UDP relay: route packets by secret token, pooled sockets. Left: the 6 steps of the implementation sequence in order, from "Define the token format" to "Reuse a pooled upstream socket not already used for that server". Right: the implementation it describes: Filter chain with token capture and routing (EmbarkStudios/quilkin). Bottom: the main cost note.'
references:
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/filters/capture/affix.rs
    lines:
      - 20
      - 72
    sha256: d8435f19726d8ba0ac273872c8e08d71dd62111fd0aa0b4798bc174d4159768d
    licence: Apache-2.0
    note: CaptureStrategy in affix.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/filters/token_router.rs
    lines:
      - 177
      - 215
    sha256: b7a9996b9ea914598987fc9f5a730cd4f8260046a294b021140c7e8273964250
    licence: Apache-2.0
    note: default_metadata_key in token_router.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/net/cluster.rs
    lines:
      - 35
      - 89
    sha256: 1886ec2e8024dd00482f05f1e75c776c323397322954721be544470161b9c0bf
    licence: Apache-2.0
    note: TokenHash in cluster.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/net/cluster.rs
    lines:
      - 493
      - 516
    sha256: 5c87fd038944e81028c07440759ed1f087276b8594e88392a4319a180e5e159d
    licence: Apache-2.0
    note: token_map_diff in cluster.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/net/cluster.rs
    lines:
      - 882
      - 901
    sha256: 606f3b4d05040f19b0bd7a89ca73753c7806394c7d53ada83e0dde702a5c77b0
    licence: Apache-2.0
    note: apply_token_diff in cluster.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/net/cluster.rs
    lines:
      - 1032
      - 1076
    sha256: 9ebc46c1ab522bb0ebc1b3e10eab662327527013f21fb21b43212c27c5bbc541
    licence: Apache-2.0
    note: destination_for_token in cluster.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/net/packet.rs
    lines:
      - 89
      - 105
    sha256: 6d7326744d1dfe8673c5679183ebb83b79614bf413380b7c07dd82bccf5dabbd
    licence: Apache-2.0
    note: disallowed_source_ip in packet.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/net/packet.rs
    lines:
      - 224
      - 279
    sha256: b2a698df59692f8708a54c9bb1802ed670e9d5c3a5b23841e8ec0cf540074806
    licence: Apache-2.0
    note: process_inner in packet.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/net/sessions.rs
    lines:
      - 131
      - 187
    sha256: 692ebf9259e58d46174f5ba5c3cd3df2cbf0d28ec37f2f8f285da0128b87edc3
    licence: Apache-2.0
    note: SESSION_TIMEOUT_SECONDS in sessions.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/net/sessions.rs
    lines:
      - 281
      - 339
    sha256: 0b93b26cff1dc7413466c35a51c243da865798af4f1cd1b568b797922234c66c
    licence: Apache-2.0
    note: SessionLimit in sessions.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/net/sessions.rs
    lines:
      - 364
      - 417
    sha256: 5af1d75c6af8956319eb8276086b96c65863e894c545ed4398b72a131c5bbed5
    licence: Apache-2.0
    note: destination_to_sources in sessions.rs
  - kind: code
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    path: src/net/sessions.rs
    lines:
      - 536
      - 577
    sha256: 75dea0bead627969b5884a65e84ee78cbef47eb7c5919413859b75e4b1370a94
    licence: Apache-2.0
    note: release_socket in sessions.rs
implementations:
  - id: embarkstudios-quilkin
    variant: Filter chain with token capture and routing
    repo: EmbarkStudios/quilkin
    commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
    tech: Rust
    licence: Apache-2.0
    summary: A capture filter copies a fixed number of bytes from the front or back of each datagram, optionally stripping them. The router hashes that value and finds the destination in a map of token hash to address that is kept in step with the server list by diffs. A session pool maps each client and server pair to an upstream socket, with limits and expiry.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/filters/capture/affix.rs
        lines:
          - 20
          - 72
        sha256: d8435f19726d8ba0ac273872c8e08d71dd62111fd0aa0b4798bc174d4159768d
        licence: Apache-2.0
        note: CaptureStrategy in affix.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/filters/token_router.rs
        lines:
          - 177
          - 215
        sha256: b7a9996b9ea914598987fc9f5a730cd4f8260046a294b021140c7e8273964250
        licence: Apache-2.0
        note: default_metadata_key in token_router.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/filters/token_router.rs
        lines:
          - 288
          - 323
        sha256: 5a1b9056037c70106b960edd76ad248f42c9d824b1a4f2f8d2187e2aa48db6b8
        licence: Apache-2.0
        note: assert_write_no_change in token_router.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/cluster.rs
        lines:
          - 35
          - 89
        sha256: 1886ec2e8024dd00482f05f1e75c776c323397322954721be544470161b9c0bf
        licence: Apache-2.0
        note: TokenHash in cluster.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/cluster.rs
        lines:
          - 366
          - 399
        sha256: 6db31134298365b832a727528a1e5b2a0932eecd6226c6f0b01198aa8cdc395c
        licence: Apache-2.0
        note: build_token_map in cluster.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/cluster.rs
        lines:
          - 446
          - 455
        sha256: 46b654bc9fdb6a883009f202eed7fd7a33174c241e0c100453667a1c4aecda89
        licence: Apache-2.0
        note: token_map_diff in cluster.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/cluster.rs
        lines:
          - 493
          - 516
        sha256: 5c87fd038944e81028c07440759ed1f087276b8594e88392a4319a180e5e159d
        licence: Apache-2.0
        note: token_map_diff in cluster.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/cluster.rs
        lines:
          - 609
          - 649
        sha256: f0703f999d681880216502e207ee8e12be0f5c5f88d62941962d8e6df2675fec
        licence: Apache-2.0
        note: ChangeType in cluster.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/cluster.rs
        lines:
          - 816
          - 845
        sha256: a9c3563ca3336b4bc13a63a5fa18c89b27ecf675a9f110b2de4d238708415a9f
        licence: Apache-2.0
        note: apply_token_diff in cluster.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/cluster.rs
        lines:
          - 882
          - 901
        sha256: 606f3b4d05040f19b0bd7a89ca73753c7806394c7d53ada83e0dde702a5c77b0
        licence: Apache-2.0
        note: apply_token_diff in cluster.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/cluster.rs
        lines:
          - 1032
          - 1076
        sha256: 9ebc46c1ab522bb0ebc1b3e10eab662327527013f21fb21b43212c27c5bbc541
        licence: Apache-2.0
        note: destination_for_token in cluster.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/packet.rs
        lines:
          - 35
          - 40
        sha256: 9f461cf94742b63ec33a04b640373d566cbbd0d61b860905963d3c0c2de0428a
        licence: Apache-2.0
        note: RECV_BUFFER_LEN in packet.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/packet.rs
        lines:
          - 89
          - 105
        sha256: 6d7326744d1dfe8673c5679183ebb83b79614bf413380b7c07dd82bccf5dabbd
        licence: Apache-2.0
        note: disallowed_source_ip in packet.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/packet.rs
        lines:
          - 224
          - 279
        sha256: b2a698df59692f8708a54c9bb1802ed670e9d5c3a5b23841e8ec0cf540074806
        licence: Apache-2.0
        note: process_inner in packet.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/sessions.rs
        lines:
          - 131
          - 187
        sha256: 692ebf9259e58d46174f5ba5c3cd3df2cbf0d28ec37f2f8f285da0128b87edc3
        licence: Apache-2.0
        note: SESSION_TIMEOUT_SECONDS in sessions.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/sessions.rs
        lines:
          - 281
          - 339
        sha256: 0b93b26cff1dc7413466c35a51c243da865798af4f1cd1b568b797922234c66c
        licence: Apache-2.0
        note: SessionLimit in sessions.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/sessions.rs
        lines:
          - 364
          - 417
        sha256: 5af1d75c6af8956319eb8276086b96c65863e894c545ed4398b72a131c5bbed5
        licence: Apache-2.0
        note: destination_to_sources in sessions.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/sessions.rs
        lines:
          - 536
          - 577
        sha256: 75dea0bead627969b5884a65e84ee78cbef47eb7c5919413859b75e4b1370a94
        licence: Apache-2.0
        note: release_socket in sessions.rs
      - kind: code
        repo: EmbarkStudios/quilkin
        commit: c21e795e0cfa3076cf604ad6ec5b5d31dd1e42c0
        path: src/net/sessions.rs
        lines:
          - 691
          - 712
        sha256: 7faa0ba23a64e9efb90b8bebf3f07ba7689788a37d544520ffe4543dc111cb7a
        licence: Apache-2.0
        note: SessionKey in sessions.rs
related:
  - networking.ticket-matchmaker
  - networking.reliable-udp
  - networking.webrtc-mesh-signalling
  - networking.interest-management
  - engine.spsc-ring-buffer
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The game protocol inside the packets. The relay only reads the token and forwards."
  - "The game servers' own ports and addresses, which stay private behind the relay."
---

## Inputs and assumptions

A public UDP socket. A list of game servers, each with an address and an opaque token that the matchmaker hands to the player when it assigns them to that server. A filter chain: an ordered list of small processors that can read, change or drop a packet. Limits: the largest packet size to receive, the maximum number of live sessions, and how long a session may stay idle. Clients must put their token in every packet, in a fixed number of bytes at the start or the end of the datagram.

## Reference mechanism

Packet path. A datagram arrives on the public socket. An empty packet is dropped unless the config allows empty ones. If there are no upstream servers at all, the packet is rejected with an error. In release builds a source address that cannot be a real remote client (loopback, multicast, broadcast or unspecified) is rejected, because a real remote player cannot have such an address. The packet is put in a context with the cluster map and runs through the filter chain. Capture. A capture filter reads a fixed number of bytes from the front (prefix) or back (suffix) of the packet. If the packet is shorter than that size, capture fails and the packet is dropped; otherwise the bytes become a value in the packet's metadata under a key, and a flag decides whether those bytes are also cut off the packet so the game server never sees the token. The capture reports a signed adjustment so that a prefix is cut from the start and a suffix from the end. Route. The token router takes the captured bytes from the metadata key. It hashes them to 64 bits with a fixed seed and looks the hash up in a concurrent map from token hash to destination address and locality. A packet with no token, or a token with no entry, produces an error and is dropped. A hit sets the packet's destination. Packets going back from game server to client pass the router unchanged. Keeping the map true. Each group of servers keeps its own token map, built from its endpoints, plus a hash of its contents. When the server list is replaced or patched the group computes the difference between the old and new token maps: a token that changed address maps to the new address, a token that disappeared maps to nothing, and a token that appeared maps to its address. Only that difference is applied to the global map, so the hot map is never rebuilt wholesale and unchanged tokens are never touched. Updates and deletes of single endpoints update the group's map directly. Removing a whole group only takes effect if the sender that asks is the same one that contributed it. Sessions. After routing, the relay forms a session key from the client address and the server address and asks the session pool for a route. If a session exists, its arrival is recorded and the packet is queued to its upstream socket. If the pool already holds the maximum number of sessions, the packet is dropped and a rejection counter goes up. Otherwise it tries to reuse an existing upstream socket: it looks for a socket port that has not yet been used for talking to that particular server. Because replies on a socket are matched to a client by the pair of server and local port, a socket can safely serve many clients as long as no two of them share the same server on the same port. If none qualifies, it opens a new socket, starts a task to receive from it, and records the route. The pool keeps a handful of reverse maps: server to the ports used, port to the servers, and (server, port) to the client that owns that pair, so replies can be sent back to the right client. Expiry. Sessions that have been idle for a minute are expired by a sweep that runs every minute; when a session is dropped it removes its entries from the maps, and a server with no remaining sockets also loses its cluster record.

## Data contract

TokenMap: hash(token) -> destination. hash = 64-bit hash with a fixed seed. Diff(old, new): for t in old: if t not in new then t -> none, else if old[t] != new[t] then t -> new[t]; for t in new not in diff: t -> new[t]. Capture(prefix n, remove): needs len >= n; value = first n bytes; shift = remove ? -n : 0. SessionKey = (clientAddr, serverAddr). Reuse rule: choose a pooled port p with p not in usedPorts[server]. Reverse maps: ports[server], servers[port], client[(server, port)]. Drop on: empty packet, no servers, bad source address, capture failure, unknown token, session limit.

## Implementation sequence

1. Define the token format: a fixed number of bytes in front of or behind the payload.
2. Capture the token and strip it before the packet leaves the relay.
3. Hash the token and look up a destination in a concurrent map.
4. Drop anything with a missing or unknown token.
5. Find or create a session for the client and server pair, respecting the session limit.
6. Reuse a pooled upstream socket not already used for that server; otherwise open one.
7. Keep reverse maps so replies find the client, and expire idle sessions.
8. When the server list changes, apply only the token-map difference.

## Pitfalls and failure modes

A token that travels in clear text can be copied by anyone who sees the traffic; treat it as a short-lived capability and expire it when the match ends. Hash collisions are possible for any fixed-size hash: with sixty-four bits they are very rare but a mismatch should still be impossible to exploit, so check the destination also expects the client. Stripping the token after routing is easy to forget and makes the game server see unexpected bytes. A relay with no session cap can be exhausted by spoofed sources, so cap sessions and rate-limit new ones. UDP source addresses can be forged, so the relay protects the game server but is not itself authentication. A single reused socket for two clients to the same server would mix their replies; the reuse rule exists to prevent that. The map diff must delete tokens whose server went away or old tokens keep routing traffic to dead hosts.

## Performance notes

Per packet the work is one capture, one hash, one concurrent-map read and one session lookup. Updates to servers change only the changed tokens in the shared map. Reusing upstream sockets keeps the number of open file descriptors well below the number of clients. No timings were measured for this card.

## Test vectors

Capture suffix 4 with remove on a 20-byte datagram gives the last 4 bytes as the token and a 16-byte payload to forward. A 3-byte datagram with capture size 4 fails capture and is dropped. Old map {a: S1, b: S2, c: S3}, new map {a: S1, b: S4, d: S5}: the diff is {b: S4, c: none, d: S5}; token a is untouched. Two clients talking to server S1 need two different upstream sockets; a third client talking to server S2 may share the first client's socket, because that port has not been used for S2.

## Alternatives

A load balancer in front of servers by address cannot tell which match a packet belongs to. Putting the match id in the header and routing by a lookup table works if the id is hard to guess. A TURN-style relay offers the same hiding of server addresses over a standard protocol but is heavier. Raw NAT with port mapping is the cheapest and offers no filtering. Doing the routing inside the game server removes a hop but exposes its address.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: EmbarkStudios/quilkin (Apache-2.0), read at the pinned commits above. This card is the registry's own description of that code.

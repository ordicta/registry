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
related:
  - networking.rollback
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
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

---
id: networking.snapshot-interpolation
title: Snapshot interpolation
summary: Show other players slightly in the past by holding a short buffer of server snapshots and blending smoothly between the two either side of the render time.
domain: networking
tags:
  - snapshot-interpolation
  - entity-interpolation
  - jitter-buffer
  - client-server
  - multiplayer
status: draft
diagram:
  file: snapshot-interpolation.svg
  alt: A timeline of server snapshots arriving at a client at irregular moments, one of them lost. The client renders a little behind the newest snapshot, at a render time that sits between two buffered snapshots. The entity position is blended between those two snapshots by the fraction of the way the render time is from the older to the newer one.
demo:
  id: snapinterp
  animated: true
references:
  - kind: code
    repo: id-Software/Quake-III-Arena
    commit: dbe4ddb10315479fc00086f08e25d968b4b43c49
    path: code/cgame/cg_ents.c
    lines:
      - 996
      - 1008
    sha256: bf2ee1f1a594cb72f1b9cc11a97eb8281fc818225dddfb60f1afebb3be126873
    licence: GPL-2.0-only
    note: The interpolation fraction is the client time minus the current snapshot's server time, divided by the gap between the current and next snapshot's server times (zero when there is no next snapshot or the gap is zero).
  - kind: code
    repo: id-Software/Quake-III-Arena
    commit: dbe4ddb10315479fc00086f08e25d968b4b43c49
    path: code/cgame/cg_ents.c
    lines:
      - 701
      - 729
    sha256: 05dd96247466ca03f4ae387fcd457adf79cc623474fafa0eba26111cce3d116b
    licence: GPL-2.0-only
    note: Each entity's position is evaluated at the current and next snapshot times and blended linearly by that fraction; angles use LerpAngle. A comment notes it prefers interpolating over extrapolating when newer data exists.
  - kind: doc
    title: Glenn Fiedler, Snapshot Interpolation (Gaffer On Games)
    url: https://gafferongames.com/post/snapshot_interpolation/
  - kind: doc
    title: Gabriel Gambetta, Fast-Paced Multiplayer Part III, Entity Interpolation
    url: https://www.gabrielgambetta.com/entity-interpolation.html
related:
  - networking.rollback
  - networking.reliable-udp
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A server that sends the state of every visible entity (a snapshot) at a fixed rate, each stamped with the server time it describes. Packets arrive late, in uneven bursts, and some never arrive. This card covers how the client draws remote entities; your own character is usually predicted locally instead (see Gambetta's series).

## Reference mechanism

The client keeps received snapshots in a small buffer and draws the world at a render time that runs a fixed delay behind the newest data. Gambetta's article describes this as showing other players in the past relative to your own player. For each frame it finds the two snapshots whose times sit either side of the render time and blends between them. In the cited Quake III code, the blend fraction is (client time minus older snapshot time) divided by (newer snapshot time minus older snapshot time), and each entity's position is a straight-line blend between its two snapshot positions, with angles blended along the shorter way round. Fiedler's article sets the delay so the client can lose two packets in a row and still have something to blend towards, plus a frame or two for jitter; his recorded examples use 350 ms at a low send rate. If a snapshot is lost, the client simply blends towards the next one it has.

## Data contract

In: snapshots {server_time, entity_id -> position, rotation, other blendable fields}, the local clock mapped to server time, a delay. Out: per frame, each remote entity's blended state at render time = now - delay. Fields that cannot be blended (spawns, teleports, animation events) are applied when the render time passes their snapshot.

## Implementation sequence

1. Stamp every snapshot with the server tick or time it describes.
2. On the client, store snapshots in time order and drop ones older than the render time.
3. Keep an estimate of server time on the client and set render time = estimated server time - delay.
4. Find the snapshots either side of the render time and compute the fraction.
5. Blend positions linearly and rotations along the shortest arc; snap on teleport flags.
6. If the buffer runs dry, hold the last state or extrapolate briefly, then recover.

## Pitfalls and failure modes

Too short a delay means the buffer often runs out and entities stutter or freeze; too long makes everything feel late. Blending angles as plain numbers spins entities the long way round at the wrap point. Teleports and respawns blend across the map unless flagged. A drifting clock estimate slowly empties or overfills the buffer. Hits must be judged against what the shooter saw, which is in the past, so servers add lag compensation (Gambetta's part IV).

## Performance notes

Blending is a few multiply-adds per entity per frame. The cost is bandwidth: Fiedler's article shows that sending full snapshots is expensive, so real games send deltas against the last acknowledged snapshot and quantise values. No measured numbers were taken for this card.

## Test vectors

Snapshots at times 0 and 100 with x = 0 and x = 10, render time 25: x = 2.5. Render time exactly on a snapshot gives that snapshot's value. Angles 350 and 10 degrees at fraction 0.5 give 0 degrees, not 180. Dropping one snapshot in the middle of steady motion leaves the blended path unchanged for straight-line motion.

## Alternatives

Extrapolation (dead reckoning) from the latest snapshot: no added delay but it overshoots on turns. Rollback with deterministic inputs (see the rollback card) for small player counts. Hermite blending using sent velocities for smoother curves at low send rates.

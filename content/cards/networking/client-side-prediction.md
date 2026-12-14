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
related:
  - networking.snapshot-interpolation
  - networking.rollback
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

---
id: networking.ping-clock-estimation
title: Round-trip time and server clock estimation
summary: Ping ten times a second with the client's clock, have the server reply with how far its clock is ahead of that stamp, and smooth round-trip time and offset with moving averages to predict the server time an input arrives.
domain: networking
tags:
  - clock-sync
  - latency
  - rtt
  - moving-average
  - prediction
status: draft
diagram:
  file: ping-clock-estimation.svg
  alt: Left top, a timing diagram with a client and a server timeline. A ping leaves the client at time c carrying c, reaches the server at server time s after the upstream delay, and the server replies with c and the error s minus c. Round-trip time is the client's arrival time minus c; predicted time is the client clock plus the averaged error. Left bottom, noisy samples with a smoother moving-average line through them. Right, the steps of Mirror's NetworkTime.
demo:
  id: clocksync
  animated: true
references:
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/NetworkTime.cs
    lines:
      - 158
      - 176
    sha256: c6ae485c9fea9f49b8df141ca1e55644694115eeec43732c1d780094437aad10
    licence: MIT
    note: The client sends a ping every PingInterval (0.1 s by default) over the unreliable channel, carrying its local time and its current predicted time.
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/NetworkTime.cs
    lines:
      - 183
      - 205
    sha256: 8e31cebc48da65aaceceb644041cd2fbf3410dd4119e627e7be116c772e8d585
    licence: MIT
    note: The server replies at once, echoing the client's timestamp and the error between its own clock and that timestamp, plus the error against the client's adjusted prediction for debugging.
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/NetworkTime.cs
    lines:
      - 210
      - 224
    sha256: dadcc1a1ab03406b8a81bba0064e07e44ccaf15101fea83eb2a239981eafa259
    licence: MIT
    note: On the pong the client rejects timestamps from the future, measures the round trip as now minus the echoed time, and feeds the round trip and the server's error into two moving averages.
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/NetworkTime.cs
    lines:
      - 125
      - 131
    sha256: 120d388a061ee768e6f8bbff08a303c861d297088c909f439b7ef14d365b6235
    licence: MIT
    note: Predicted time - on the server its own clock, on a client the local clock plus the averaged error the server reported.
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/Tools/ExponentialMovingAverage.cs
    lines:
      - 17
      - 25
    sha256: b836383dc9cbb4040256dec6b9dd34c92c61272a6c04f57150399d39147c8a0e
    licence: MIT
    note: The averaging weight for an n-sample window is 2 / (n + 1), the standard N-period exponential moving average.
  - kind: code
    repo: MirrorNetworking/Mirror
    commit: ff17fbdad17dd9229a9fb1e1ffd7ee58ce33e1f8
    path: Assets/Mirror/Core/Tools/ExponentialMovingAverage.cs
    lines:
      - 27
      - 43
    sha256: 39e0a24ff87cee8146be87ac200e16eb0e6835472aed85340f5fbd972980bfa8
    licence: MIT
    note: Add a sample - the first one is taken as is; after that the value moves by the weight times the difference, and a running variance and standard deviation (the jitter) are updated from the same difference.
  - kind: doc
    title: Cristian's algorithm (Wikipedia)
    url: https://en.wikipedia.org/wiki/Cristian%27s_algorithm
  - kind: doc
    title: RFC 5905, Network Time Protocol Version 4
    url: https://www.rfc-editor.org/rfc/rfc5905
related:
  - networking.client-side-prediction
  - networking.snapshot-interpolation
  - networking.lag-compensation
  - networking.rollback
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
leave_alone:
  - "Both machines' clocks. The client keeps an estimate of the difference and never sets either one."
  - "Slow motion and pausing. Pings use unscaled time, so changing the game's speed must not affect them."
  - "The reliable message channel. Pings and replies use the unreliable one."
---

## Inputs and assumptions

A client and a server, each with its own local clock that runs at about the same rate but started at a different moment, connected by a link whose delay changes from packet to packet (jitter) and may differ in each direction. The client needs two numbers: the round-trip time (RTT, how long a message takes to go to the server and back), for display and for sizing buffers, and the server's clock as it will read when a message sent now arrives, so that inputs can be stamped with the server tick they belong to, which is what client-side prediction needs. No clock is ever set; the client just keeps an estimate of the difference.

## Reference mechanism

Classic clock synchronisation (Cristian's algorithm, and NTP in a more elaborate form) sends a request, notes the server's time in the reply, and assumes the reply took half the round trip. Mirror, a widely used Unity networking library, measures something more directly useful for games.

Every 0.1 seconds by default the client sends a ping over the unreliable channel containing its local clock reading (an unscaled, double-precision time). When the server receives it, it subtracts that timestamp from its own clock. The difference is the clock offset plus the upstream travel time, which is exactly how far ahead of the client's clock the server will be when any message sent now arrives. The server sends this back in a pong together with the original timestamp.

When the pong arrives, the client first throws it away if the echoed timestamp is later than its own clock (a forged or broken message). It then computes the round trip as now minus the echoed timestamp, without needing the server's clock at all, and adds it to a moving average over a window of 50 samples (about 5 seconds at the default rate). It adds the server's reported error to a second moving average with a shorter window of 20 samples (about 2 seconds), so it reacts faster to latency changes. Predicted time is then simply the client's local clock plus that averaged error; the server uses its own clock.

Both averages are exponential moving averages: each new sample moves the value by a fixed fraction of the difference, 2 / (n + 1) for a window of n, so old samples fade out gradually and one late packet barely moves the result. The same update also tracks a running variance, whose square root is the jitter, useful for choosing how much extra buffer to keep.

## Data contract

Ping (client to server): client local time, client predicted time. Pong (server to client): echoed client time, unadjusted error (server time minus echoed time), adjusted error (server time minus the predicted time, for debugging). Client state: RTT average and variance, error average. Outputs: rtt, rttVariance, predictedTime = localTime + error average. Times are doubles in seconds; the code comments note that single-precision floats lose accuracy after days of uptime.

## Implementation sequence

1. Keep a monotonic double-precision local clock that ignores game time scaling.
2. On the client, every ping interval, send a ping with the local time over an unreliable channel.
3. On the server, reply at once with the echoed time and server time minus echoed time.
4. On the client, drop a pong whose echoed time is in the future.
5. Compute RTT as local time minus echoed time and add it to an exponential moving average with weight 2 / (n + 1).
6. Add the server's error to a second, faster moving average.
7. Expose predicted time as local time plus the averaged error, and stamp inputs with it.
8. Show RTT and its standard deviation in a debug overlay and use them to tune buffers.

## Pitfalls and failure modes

Using game time that slows down or pauses (Unity's scaled time) for the pings makes client and server drift apart; the cited code uses unscaled time for this reason. Using single-precision floats for the clocks loses milliseconds after hours or days. Sending pings over a reliable, ordered channel adds head-of-line delay from retransmissions and inflates RTT; unreliable is the right choice. The error includes the upstream delay, so it is not a pure clock offset; do not use it to display a wall-clock time. The averaged error lags behind sudden latency changes: in the test below it takes about 2.3 seconds to settle after a jump, so prediction is slightly wrong for that time. The first sample initialises the average directly, so a slow first ping (for example during loading) sets a bad starting point that takes seconds to fade. Asymmetric links are handled for prediction, but the classic half-RTT offset estimate would be biased on them.

## Performance notes

One small message each way ten times a second, a few arithmetic operations per pong and constant memory. No timings were taken for this card.

## Test vectors

Computed on 15 Dec 2026 with a JavaScript port of the cited moving average. For a 50-sample window the weight is 2 / 51 = 0.03922; for 20 samples it is 2 / 21 = 0.09524. Adding 0.1 then 0.2 to a fresh 50-sample average gives 0.103922, a variance of 3.7678e-4 and a standard deviation of 0.01941. Simulation with a server clock 1000 s ahead, 40 ms upstream and 60 ms downstream with plus or minus 10 ms of jitter, one ping per 0.1 s: after 100 pings the RTT average is 0.0992 s and the averaged error minus 1000 s is 0.0402 s, the upstream delay, which the half-RTT rule would have put at 0.05 s. After upstream latency jumps by 100 ms, the 20-sample error average is within 10 ms of the new value after 23 pings (2.3 s); a 0.1 to 0.3 s jump in RTT takes 75 pings for the 50-sample average.

## Alternatives

Cristian's algorithm with the half-RTT assumption, fine for symmetric links and simple to explain. NTP-style filtering that keeps the sample with the lowest RTT in a window, since it has the least queuing delay. Tick-based synchronisation, where the server tells the client which tick it received each input on and the client speeds up or slows down its simulation slightly to stay a set number of ticks ahead (common in rollback and lockstep games).

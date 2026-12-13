---
id: audio.lookahead-scheduling
title: Lookahead scheduling for web audio
summary: Use a coarse JavaScript timer to schedule events slightly ahead on the precise audio clock, so music stays in time even when the main thread stutters.
domain: audio
tags:
  - web-audio
  - timing
  - music
status: draft
diagram:
  file: lookahead-scheduling.svg
  alt: A timeline of the audio clock. A JavaScript timer wakes at irregular times; on each wake it schedules every musical event that falls before now plus the lookahead window at its exact audio time, so late wakes still play notes on time.
demo:
  id: lookahead
  animated: true
references:
  - kind: code
    repo: Tonejs/Tone.js
    commit: ce3ee8004b378ccaa507638e47d86f9b704ce11a
    path: Tone/core/clock/Clock.ts
    lines:
      - 289
      - 339
    sha256: 58d2b68f45b50bd930537d7a86eed36133ecec1c51a9cec43663479f6b434858
    licence: MIT
    note: Clock loop that processes every tick between the last update and now; Tone.js adds the context lookahead when scheduling.
  - kind: doc
    title: A Tale of Two Clocks (Chris Wilson, web.dev)
    url: https://web.dev/articles/audio-scheduling
related:
  - audio.adaptive-music-as-code
  - audio.node-graph-mixing
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

AudioContext.currentTime, a tempo map, events in ticks, a lookahead window (about 100 ms) and a timer interval (about 25 ms).

## Reference mechanism

A ticker wakes regularly (setTimeout, a worker, or requestAnimationFrame). Each wake it computes the range from the last processed time to now plus lookahead, converts it to ticks with the tempo map, and schedules every event in that range at its exact audio time with start(when) or param automation. Late wakes are covered by the lookahead.

## Data contract

Event times in audio-clock seconds. Ticks per quarter note fixed (Tone.js uses 192 PPQ).

## Implementation sequence

1. Keep a tick counter tied to audio time.
2. Each wake, process the window.
3. Schedule with exact times.
4. Handle tab hidden and resume by re-anchoring.

## Pitfalls and failure modes

Background tabs throttle timers; use a worker-based ticker. Too long a lookahead delays live changes.

## Performance notes

Negligible.

## Test vectors

120 BPM, 192 PPQ: one tick = 0.5 / 192 s = 2.604 ms.

## Alternatives

AudioWorklet sequencing for sample-accurate generative audio.

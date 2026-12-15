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
implementations:
  - id: tesselode-kira
    variant: Kira audio-thread clocks
    repo: tesselode/kira
    commit: b0325713c2cf090f980b46246505509f838d48f5
    tech: Rust
    licence: Apache-2.0
    summary: Kira keeps musical clocks on the audio thread, counting in ticks; a sound whose start time names a clock tick waits in the renderer until that clock passes the tick, so cues land on the beat without a game-thread timer.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/clock.rs
        lines:
          - 19
          - 30
        sha256: f08ea45530fb19b580774e7fdabcbf393b7b384dccc38a6deb2a349219a00ffa
        licence: Apache-2.0
        note: ClockHandle in clock.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/clock.rs
        lines:
          - 105
          - 134
        sha256: e6c89dc77f11c4c6925fae82396d0e77fb10515c6138ab290cc2abf677062691
        licence: Apache-2.0
        note: StartTime in clock.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/clock.rs
        lines:
          - 162
          - 207
        sha256: 4f3e01bc56d77f0c4d312559142995c6ae49d7be3ce1b81c33ddc9e75cb5d2a3
        licence: Apache-2.0
        note: ClockShared in clock.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/clock.rs
        lines:
          - 210
          - 258
        sha256: d12789cdff5b0fa9c7561ffe7b66426279225f4b60eb889e2e23fb5f83ee303e
        licence: Apache-2.0
        note: State in clock.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/clock.rs
        lines:
          - 275
          - 308
        sha256: d61fc059ffd51eeca6ed361db72f8ae004cff3f04f87094d50dc4b38505277e0
        licence: Apache-2.0
        note: on_start_processing in clock.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/clock.rs
        lines:
          - 310
          - 349
        sha256: 97880a612075fbb5453730830697e4dda679341f90fed39f499997d18f778bf1
        licence: Apache-2.0
        note: Clock in clock.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/clock/time.rs
        lines:
          - 11
          - 28
        sha256: 3cf4ce4189a374d3483826c932d63bf945d5a013971e3f3ac260bc47a75184ab
        licence: Apache-2.0
        note: ClockTime in time.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/clock/time.rs
        lines:
          - 202
          - 212
        sha256: ea99e1c78846e3bf2a8e46589cccb0f7154fdba8b67666f71e0d4292cf4dc26b
        licence: Apache-2.0
        note: partial_cmp in time.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/backend/renderer.rs
        lines:
          - 37
          - 75
        sha256: 4abb073b7bd9341c95a2c524f05f564d04025fd6c147666b4bc9703ccb2ef99c
        licence: Apache-2.0
        note: on_change_sample_rate in renderer.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/backend/renderer.rs
        lines:
          - 77
          - 102
        sha256: 3247ae6dc5966d341ae87adcc2147037231cee39f1e88cd72a70999b81603eb9
        licence: Apache-2.0
        note: process_chunk in renderer.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/info.rs
        lines:
          - 43
          - 82
        sha256: add5e73f702f8cdc07a9dee2f31333559bb98b206de8705e70571cd627ee0b9a
        licence: Apache-2.0
        note: when_to_start in info.rs
      - kind: code
        repo: tesselode/kira
        commit: b0325713c2cf090f980b46246505509f838d48f5
        path: crates/kira/src/sound/static_sound/sound.rs
        lines:
          - 196
          - 246
        sha256: 459c353e646458febf348b6cfe432d6c8625f4ce40d9a87e204d3914a3ca3975
        licence: Apache-2.0
        note: start_time in sound.rs
related:
  - audio.adaptive-music-as-code
  - audio.node-graph-mixing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The audio clock. Events are scheduled on it; the coarse timer only decides when to schedule."
  - "The game loop's timing. Scheduling runs alongside it rather than driving it."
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

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Kira audio-thread clocks (tesselode/kira). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

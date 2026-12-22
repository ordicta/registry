---
id: gameplay.rhythm-beat-judging
title: "Rhythm timing: judging presses against the beat"
summary: "Keep a beat clock, time each press from the input event rather than the frame that handles it, subtract audio latency and the player's calibration offset, and rate the press perfect, good or miss against the nearest unclaimed beat."
domain: gameplay
tags:
  - rhythm
  - timing
  - input-latency
  - beat-clock
  - calibration
  - discovered-via-game-dna
status: draft
diagram:
  file: rhythm-beat-judging.svg
  alt: "Outline of Rhythm timing: judging presses against the beat. Left: the 6 steps of the implementation sequence in order, from \"Build the beat grid from the tempo, or read beats from the music module\" to \"Claim the beat on a hit, update the combo and report the rating to the game\". Right: the implementation it describes: Game DNA beat judge module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/beat-judge/module/beat-judge.js"
    lines: [179, 192]
    sha256: 5bcd07bdbda53c2e60cebb997f15d4122c7e37fef94d145669f2b8c9a6fe352d
    licence: MIT
    note: "Turning an input timestamp into song time on the beat clock, and measuring the offset between game time and the audio clock."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/beat-judge/module/beat-judge.js"
    lines: [240, 262]
    sha256: 20b8dffd7ce2e9033d4c573d5663278081fa9510dbaa0a9fed7de934344adb0b
    licence: MIT
    note: "Judging a press: subtract latency and offset, find the nearest unclaimed beat, and rate by the perfect and good windows."
implementations:
  - id: lucemia-game-dna-beat-judge
    variant: "Game DNA beat judge module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Web Audio, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module with a beat clock that follows a music module when given, the audio clock once sound runs, or game time otherwise. It rates presses with default windows of 45 ms for perfect and 100 ms for good, allows one rating per beat so mashing fails, draws a beat track with markers sliding to a judge ring, and offers a calibration window that measures the player's offset."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/beat-judge/module/beat-judge.js"
        lines: [111, 113]
        sha256: 6e73d0b9890cf025eda123f18b72847775318df4604222d0663d85620a421a15
        licence: MIT
        note: "The rating rule: perfect within the perfect window, good within the good window, otherwise miss."
related:
  - audio.lookahead-scheduling
  - gameplay.input-rebinding
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-22
leave_alone:
  - "What a rating does in the game, such as damage, a parry or a combo bonus. The judge only reports perfect, good or miss."
  - "The song's own tempo and schedule. When a music module is supplied, its beats are read as given."
  - "The player's calibration offset, which changes only when the player keeps a new measurement or the game sets it."
---

## Inputs and assumptions

A rhythm action where the player presses a key or taps in time with music. The game supplies accepted presses with their input events and advances the judge each step. Beats come from a tempo, or from a music module that knows its own schedule and tempo changes. The game decides what a rating does, such as damage, a parry or a combo bonus.

## Reference mechanism

The beat clock is the timeline beats sit on. Until sound runs it advances by the game time passed to each update, which keeps fast-forward and automated play deterministic. Once audio runs, it follows the audio clock, or the music module's clock when one is given. Tempo changes take effect on the next beat.

The timing of a press comes from when the input happened, rather than from the frame in which the game gets round to it. The event timestamp is mapped onto the beat clock by estimating the offset between the clock and the performance timer; because batched catch-up steps can run late, the smallest recent gap is used. From that time the judge subtracts the audio output latency, taken from the audio context or a setting, and the player's calibration offset.

The judge looks for the nearest beat that has not already been claimed within a span around the press. If that beat is within the good window, the press is perfect if the absolute difference is within the perfect window, otherwise good, and the beat is claimed. Any other press counts as a miss, and so does pressing again on a beat that was already hit, which stops button mashing from scoring. The signed difference is reported as early or late. Defaults are 45 ms for perfect and 100 ms for good at 120 beats per minute.

The beat track shows markers sliding toward a judge ring, with the good window as a band and the perfect window at the ring, plus the rating, early or late label and combo. Calibration plays a count-in and records taps, showing their offsets so the player can set the offset.

## Data contract

Inputs: press events with timestamps, step time, optional music clock, output latency, calibration offset. Settings: tempo, beats per bar, perfect and good windows in milliseconds. State: clock segments, claimed beats, combo, history of ratings, lag estimate. Output: rating, signed delta in milliseconds, early or late, beat, combo.

## Implementation sequence

1. Build the beat grid from the tempo, or read beats from the music module.
2. Advance the beat clock from game time, then from the audio clock once sound runs.
3. On a press, map the event timestamp onto the beat clock.
4. Subtract output latency and the calibration offset.
5. Find the nearest unclaimed beat and rate the press by the windows.
6. Claim the beat on a hit, update the combo and report the rating to the game.
7. Draw the beat track and offer calibration.

## Pitfalls and failure modes

Judging at the frame that handles input adds up to a frame of lateness. Ignoring audio output latency makes presses feel late on devices with large buffers. Allowing several hits on one beat lets mashing score. Using wall-clock time during fast-forward breaks determinism. Starting audio before a user gesture fails in browsers.

## Performance notes

Judging a press searches beats in a short span around it, and drawing handles the markers in view. No timings were taken for this card.

## Test vectors

Worked from the cited defaults on 15 Dec 2026. With perfect 45 ms and good 100 ms: a press 30 ms early is perfect, 80 ms late is good, and 120 ms late is a miss. A second press on a beat already claimed is a miss even if it is on time.

## Alternatives

Judging against note charts with per-note timing windows, as in note-scrolling rhythm games. Quantising input to the nearest beat without rating it. Timing bars where a moving marker must be stopped in a zone.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

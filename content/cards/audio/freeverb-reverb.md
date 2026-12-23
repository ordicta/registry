---
id: audio.freeverb-reverb
title: Freeverb comb and all-pass reverb
summary: Make an algorithmic room reverb from eight parallel feedback comb filters with a gentle low-pass in their loops followed by four all-pass filters in series, with a slightly longer set of delays for the right channel so the tail sounds wide.
domain: audio
tags:
  - reverb
  - comb-filter
  - all-pass-filter
  - delay-line
  - dsp
status: draft
diagram:
  file: freeverb-reverb.svg
  alt: "Left, the signal flow for one channel. The left and right inputs are added and scaled by 0.015, then split into eight comb filters drawn as a stack of boxes labelled with their delay lengths from 1116 to 1617 samples, each with a feedback loop that passes through a small low-pass. Their outputs are summed and pass through four all-pass boxes in a row (556, 441, 341, 225 samples) to the wet output, which is mixed with the dry input. Below, a sketch of the impulse response: sparse echoes at first that grow denser and fade. Right, the steps run for each sample."
demo:
  id: freeverb
  animated: true
references:
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/filter/soloud_freeverbfilter.cpp
    lines:
      - 235
      - 247
    sha256: efee95347ef5d4c16531b9dceb09318c2713aa6846f42f42afd4d96279a47336
    licence: Zlib
    note: The damped comb filter - read the oldest sample in the delay line, low-pass it with a one-pole filter (store = out x (1 - damp) + store x damp), write input + store x feedback back into the line, advance the index, return the old sample.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/filter/soloud_freeverbfilter.cpp
    lines:
      - 192
      - 204
    sha256: 76ba004f9d8b58a7502740982dfdd63d8072b7489839e65dc5789ec2d7ccc201
    licence: Zlib
    note: The all-pass section - output = delayed sample minus input, and the line stores input + delayed sample x 0.5.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/filter/soloud_freeverbfilter.cpp
    lines:
      - 362
      - 388
    sha256: 72e57984ea03427716216537f80e53826799bc288faf3cf4b87cc680d8c1d73d
    licence: Zlib
    note: The per-sample loop - sum left and right times a fixed gain, feed it to all eight combs per side in parallel and add their outputs, pass the sum through the four all-passes in series, then mix wet left and right (crossed by the width setting) with the dry input.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/filter/soloud_freeverbfilter.cpp
    lines:
      - 89
      - 116
    sha256: c686f05d7b46322f2b0282cea0be0d879130d529ec6cf557449958f8e0e69ca1
    licence: Zlib
    note: Delay lengths in samples, tuned for 44.1 kHz - combs 1116 to 1617, all-passes 556, 441, 341 and 225, with 23 samples added to every right-channel line.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/filter/soloud_freeverbfilter.cpp
    lines:
      - 71
      - 79
    sha256: 989d0e903f74f6ec7e680d9cc1356ac187f085623dce4036d9eda175f8b9e160
    licence: Zlib
    note: The fixed constants - 8 combs, 4 all-passes, input gain 0.015, wet scale 3, dry scale 2, damping scale 0.4, room scale 0.28 and room offset 0.7.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/filter/soloud_freeverbfilter.cpp
    lines:
      - 427
      - 435
    sha256: 585cf5381406292ec854955f84716b23254ddd1fb987d0c50e19766a54d6136a
    licence: Zlib
    note: Mapping the user settings - comb feedback = room x 0.28 + 0.7 and comb damping = damp x 0.4.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/filter/soloud_freeverbfilter.cpp
    lines:
      - 392
      - 425
    sha256: ec03d222531630b178c44a6fe59a3e32eb439c192083638e4faaf07aa7c9e4da
    licence: Zlib
    note: Recomputing derived values after a change - the two wet gains from the width, and in freeze mode feedback 1, no damping and no new input so the tail holds forever.
  - kind: doc
    title: Julius O. Smith III, Physical Audio Signal Processing - Freeverb (CCRMA, Stanford)
    url: https://ccrma.stanford.edu/~jos/pasp/Freeverb.html
  - kind: doc
    title: Julius O. Smith III, Physical Audio Signal Processing - Lowpass-feedback comb filter (CCRMA, Stanford)
    url: https://ccrma.stanford.edu/~jos/pasp/Lowpass_Feedback_Comb_Filter.html
  - kind: doc
    title: Julius O. Smith III, Physical Audio Signal Processing - Schroeder allpass sections (CCRMA, Stanford)
    url: https://ccrma.stanford.edu/~jos/pasp/Schroeder_Allpass_Sections.html
related:
  - audio.reverb-time-estimation
  - audio.biquad-filters
  - audio.node-graph-mixing
  - audio.distance-attenuation-doppler
  - audio.procedural-sfx-synthesis
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The dry sound's place between left and right. The tail is fed by both channels added together, so direction comes from the dry signal."
  - "The game's room and zone data. The reverb only receives room size, damping, wet level, width and freeze settings."
---

## Inputs and assumptions

A game wants its sounds to feel like they happen in a space: a cave, a hall, a bathroom. Recording a real room's echo and convolving with it costs a lot and needs a recording per room. Freeverb is a cheap alternative built only from delay lines (ring buffers of past samples). It was released into the public domain by Jezar at Dreampoint in 2000 and is used widely in free audio software; the version read here is the port inside the SoLoud game audio engine. Inputs: a stereo stream at about 44.1 or 48 kHz, and four settings between 0 and 1: room size (how long the tail lasts), damping (how quickly high frequencies die away), wet level and width. It assumes a fixed sample rate, because its delay lengths are counted in samples.

## Reference mechanism

Two kinds of filter do all the work.

A feedback comb filter is a delay line whose output is fed back into its input, scaled down. A single click goes in and comes out again every N samples, a little quieter each time, like a ball bouncing between two walls. Freeverb puts a one-pole low-pass filter inside that loop: each echo is blended with the previous blended value before it is fed back. High frequencies therefore lose energy on every trip, which is what soft furnishings and air do in a real room. In SoLoud the comb reads the oldest sample, updates the stored filter value from it with the damping weight, writes the input plus the stored value times the feedback back into the line, steps the index and returns the old sample.

An all-pass filter lets every frequency through at the same strength but smears it in time. Freeverb's version returns the delayed sample minus the input and stores the input plus half the delayed sample. Chaining four of them turns each comb echo into a cluster of many small echoes, so the tail sounds dense instead of like a row of distinct repeats.

Each sample, the left and right inputs are added and multiplied by a small fixed gain (0.015), which keeps the level of eight summed long-feedback combs in a sensible range. That value goes into eight combs in parallel; their outputs are added and run through the four all-passes in series. The left and right channels use the same structure, but every right-channel delay is 23 samples longer, so the two tails are slightly different and the result sounds wide. The final output mixes the wet left and right (with a little of each in the other, set by the width) with the dry input.

The comb delays are 1116, 1188, 1277, 1356, 1422, 1491, 1557 and 1617 samples, all different, so their echoes arrive at different times and fill in the gaps between each other. The source comments say the values came from listening tests at 44.1 kHz. Room size maps to comb feedback between 0.7 and 0.98; damping maps to a loop low-pass weight between 0 and 0.4. A freeze setting sets feedback to 1, removes damping and stops new input, so the current tail repeats without fading.

## Data contract

State per channel: 8 comb delay lines (with an index and one stored filter value each) and 4 all-pass delay lines (with an index each). At 44.1 kHz that is 25,450 floats for both channels together, about 100 KB, allocated once. Settings: room size 0 to 1, damping 0 to 1, wet 0 to 1, dry 0 to 1, width 0 to 1, freeze on or off. Input and output: interleaved or planar stereo float samples. All delay lines must be cleared to zero at start, or the reverb plays whatever junk was left in them.

## Implementation sequence

1. Write a ring buffer with a write index that wraps at its length.
2. Comb step: read the oldest sample, store = sample x (1 - damp) + store x damp, write input + store x feedback, advance, return the read sample.
3. All-pass step: read the delayed sample, output = delayed - input, write input + delayed x 0.5, advance.
4. Create 8 combs and 4 all-passes per channel with the tuned lengths; add 23 samples to every right-channel length. Scale all lengths by sample rate / 44100 if running at another rate.
5. Map the settings: feedback = room x 0.28 + 0.7, damp = damping x 0.4, wet gains from wet x 3 and the width, dry x 2.
6. Per sample: x = (left + right) x 0.015; sum the 8 combs fed with x; run the sum through the 4 all-passes; mix wet left, wet right and dry.
7. Clear every buffer when the effect starts or when a level loads, and recompute the derived values only when a setting changes.

## Pitfalls and failure modes

Leaving the buffers uninitialised produces loud noise on the first second of playback. Running at 96 kHz with the 44.1 kHz lengths halves every delay, so rooms sound small and metallic; scale the lengths. Feedback of 1 or more without the freeze path makes the tail grow until it clips. With very low damping and high room size the combs can ring audibly at their own pitches on bright sounds. Because the input is mixed to mono first, the reverb does not keep the stereo position of the source; position comes from the dry signal. Changing settings abruptly while a tail is playing can click; smooth the changes over a few milliseconds. One Freeverb on every voice is wasteful: games usually put one on a shared send bus and route sounds to it.

## Performance notes

Per stereo sample: 16 comb steps and 8 all-pass steps, each a buffer read, a few multiplies and a write, with no allocation. In a JavaScript port of the SoLoud code run on 15 Dec 2026, 10 seconds of 44.1 kHz stereo audio took about 38 ms in Node.js on a server CPU, under 0.4 percent of real time. The buffers (about 100 KB) fit in a typical CPU's level 2 cache. No measured numbers for SoLoud itself.

## Test vectors

JavaScript port of the SoLoud Freeverb model, run on 15 Dec 2026 at 44.1 kHz, with a single-sample impulse of 1 on both inputs, wet 1, dry 0 and width 1. The first non-zero output on the left channel is at sample 1116 (the shortest comb delay) with value 0.09: 0.03 from the input gain, passed through four sign flips in the all-passes, times the wet scale of 3. Reverb time estimated from the impulse response (energy from minus 5 dB to minus 35 dB, doubled): room 0.5 and damping 0.5 (feedback 0.84) give about 1.08 s; room 0.9 (feedback 0.952) gives about 3.88 s; room 0.2 (feedback 0.756) gives about 0.67 s; room 0.5 with damping 0 gives about 1.30 s and with damping 1 about 1.03 s.

## Alternatives

Convolution with a recorded or simulated impulse response: the most realistic room, but costs far more and needs one response per space (see the reverb time estimation card for deriving decay times from geometry). Feedback delay networks: a matrix mixes several delay lines, giving smoother and more controllable tails for similar cost. Schroeder's original reverb: the same comb and all-pass idea without the loop low-pass, which sounds brighter and more metallic. Simple echo (one delay with feedback): enough for a canyon, not for a room. Middleware such as FMOD or Wwise ships its own tuned reverbs.

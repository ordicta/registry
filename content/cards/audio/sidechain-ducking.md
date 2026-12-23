---
id: audio.sidechain-ducking
title: "Sidechain ducking: speech turns the music down"
summary: Measure one sound, such as speech, and use its level to lower another, such as music, with a threshold, a ratio and separate speeds for going down and coming back.
domain: audio
tags:
  - ducking
  - compressor
  - mixing
  - dialogue
  - dynamics
status: draft
diagram:
  file: sidechain-ducking.svg
  alt: "Left top, a signal path. Speech goes straight to the mix and also into a detector that finds its level, the amount above a threshold and a smoothed version of that; the result sets a gain that only the music passes through. Left bottom, a speech level that steps up and down, and a music gain that falls quickly to -7.5 dB and recovers more slowly. Right, the steps for each sample."
references:
  - kind: code
    repo: godotengine/godot
    commit: 6b1d9928daae3867beddb1110a99468b4b09cf34
    path: servers/audio/effects/audio_effect_compressor.cpp
    lines: [36, 115]
    sha256: 7ab1c3081bcf145e0657ffcfb265408e70f87e86457e2c2a75156808ed4e313c
    licence: MIT
    note: "process (C++) - reads the sidechain bus as the key, follows its peak in decibels and applies the gain to this bus."
  - kind: code
    repo: godotengine/godot
    commit: 6b1d9928daae3867beddb1110a99468b4b09cf34
    path: servers/audio/effects/audio_effect_compressor.cpp
    lines: [211, 217]
    sha256: 22bc1c48aa6130bd3d7d6095b39addfadd08f597b953bc10ae1c0791d2f1fd15
    licence: MIT
    note: "Property ranges (C++) - attack is in microseconds and release in milliseconds."
  - kind: code
    repo: godotengine/godot
    commit: 6b1d9928daae3867beddb1110a99468b4b09cf34
    path: servers/audio/audio_server.cpp
    lines: [330, 453]
    sha256: caaabfdc5b518b1487f0d89be7bc9d771aff5d6f8161ca098d1fadf9b123ca44
    licence: MIT
    note: "Bus mixing (C++) - buses run from the highest index to the lowest, each doing effects, then volume, then its send."
  - kind: code
    repo: godotengine/godot
    commit: 6b1d9928daae3867beddb1110a99468b4b09cf34
    path: core/math/math_funcs.h
    lines: [634, 644]
    sha256: 65693799ab5193f732a921ecb84eef5922c5ade1de147f0ed490d6c9baf6e1d1
    licence: MIT
    note: "linear_to_db (C++) - already returns true decibels, which matters for the extra factor in the compressor."
  - kind: code
    repo: tesselode/kira
    commit: b0325713c2cf090f980b46246505509f838d48f5
    path: crates/kira/src/effect/compressor.rs
    lines: [72, 119]
    sha256: 473941aa438f954b0aeea1aea210f04e5007066e6aacce6e2723ad3141a4efc0
    licence: MIT OR Apache-2.0
    note: "process (Rust) - the same level follower without a sidechain input, run separately for left and right."
  - kind: doc
    title: "Godot Engine documentation, AudioEffectCompressor"
    url: https://docs.godotengine.org/en/stable/classes/class_audioeffectcompressor.html
  - kind: doc
    title: "W3C Web Audio API (the DynamicsCompressorNode section)"
    url: https://www.w3.org/TR/webaudio/
related:
  - audio.node-graph-mixing
  - audio.virtual-voices
  - audio.adaptive-music-as-code
  - audio.biquad-filters
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-23
  review: unreviewed
updated: 2026-12-23
leave_alone:
  - "The key sound. Speech is only measured here and reaches the mix unchanged."
  - "The player's volume settings for music and speech. Ducking multiplies on top of them and never writes to them."
---

## Inputs and assumptions

Two groups of sound are needed, each mixed to its own buffer. The key is the one that should win, usually speech or a warning. The target is the one that gives way, usually music or ambience. Both buffers must cover the same stretch of time at the same sample rate.

A compressor is an effect that turns sound down when it is loud. Normally it listens to the sound it is changing. Giving it a different sound to listen to is called a sidechain, and using that to make room is called ducking.

The settings are a threshold in decibels, a ratio, an attack time and a release time. Decibels here are relative to full scale, so 0 is the loudest sample value and quieter sounds are negative.

## Reference mechanism

For each sample, the detector takes the larger of the key's left and right values, ignoring sign, and converts it to decibels. It subtracts the threshold and treats anything below zero as zero. This is the overshoot: how far the speech is above the line.

The overshoot is noisy, so it is smoothed. A stored value moves towards it by a fixed fraction each sample. When the overshoot is above the stored value the attack fraction is used, otherwise the release one. Each fraction comes from an exponential of minus one over the time in samples, so after one attack time the value has covered about 63% of the distance.

The smoothed overshoot is multiplied by one minus one over the ratio. That is the number of decibels to take away. Turned into a plain multiplier, it is applied to the target's left and right samples alike.

Godot's compressor works this way. With a sidechain bus named, it reads levels from that bus and still writes this bus's own audio, scaled. If the name does not match a bus, it quietly listens to itself.

Godot differs from the plain formula in one respect. It multiplies the overshoot by about 2.08 after converting to decibels, although its conversion already gives true decibels. The reduction is therefore about twice what the ratio suggests. Kira, a Rust audio library, has no such factor and follows the plain formula, but it only listens to its own input.

## Data contract

Input: a key block and a target block of equal length, plus threshold (dB), ratio (1 or more), attack and release (seconds) and the sample rate. State: one smoothed overshoot in decibels, starting at 0 and kept between blocks. Output: the target block, scaled. The key block is read only.

The detector state belongs to one key and target pair. Two targets that need different depths each need their own settings and state.

## Implementation sequence

1. Send speech and music to separate groups, and finish the speech group before the music group in each block.
2. Work out the attack and release fractions when a setting changes.
3. For each sample, find the key's peak across channels and its overshoot.
4. Smooth the overshoot with the attack or release fraction.
5. Convert to a multiplier and scale every channel of the music by it.
6. Choose a depth first. For a typical overshoot, pick the ratio that gives it, then set the times by ear.
7. Show the current reduction on a debug meter, and check that it returns to 0 dB when nobody is speaking.

As a starting point for speech over music, an attack of 10 to 50 ms and a release of 300 to 800 ms are reasonable values to try. They are the author's suggestion, not measured limits.

## Pitfalls and failure modes

A short release makes the music jump up between words, which is known as pumping. With 7.5 dB of reduction and a 150 ms pause, a 60 ms release lets the music back to 0.6 dB down, while a 600 ms release holds it at 5.8 dB. Neither cited compressor has a hold time, so a long release has to do that job.

Ratios behave unexpectedly in Godot because of the extra factor. At a ratio of 4, speech 10 dB over the threshold lowers the music by 15.6 dB, not 7.5. When a Godot compressor listens to its own bus, any ratio above about 1.92 makes louder input come out quieter once it is over the threshold.

Godot's attack is in microseconds and its editor range stops at 2000, which is 2 ms. The setter itself does not clamp, so a script can store a longer attack.

Bus order changes what the detector hears in Godot. Buses are handled from the highest index down. A key bus with a higher index than the music has already had its effects and volume applied, so muting speech also stops the ducking. One with a lower index is read before either, so muted speech still ducks the music.

Very fast attack and release follow the shape of the wave rather than its loudness. For a steady 120 Hz tone peaking 10 dB over the threshold, a 20 microsecond attack with a 20 ms release leaves the gain wobbling by 0.6 dB; raising the release to 250 ms cuts that to 0.05 dB.

Handling left and right separately, as Kira does, lets a sound on one side pull the stereo picture towards the other. One shared gain avoids that.

Mixing the original sound back in needs care. Kira blends with square roots, so a half-and-half mix with no reduction comes out 3 dB louder. Godot blends in a straight line and does not have this effect.

## Performance notes

The cost is one logarithm and one exponential per sample, plus a few multiplications, and one stored number. A plain JavaScript version took about 0.36 seconds for 60 seconds of mono sound at 48 kHz, in one run on one Mac; that is not a benchmark, and it includes creating an array for the result. The gain changes slowly, so it can be worked out every 16 or 32 samples and blended between, at the cost of a slightly blunter attack.

## Test vectors

Computed on 23 Dec 2026 with a separate JavaScript version of the plain formula at 48 kHz. Threshold -30 dB, ratio 4, attack 10 ms, release 250 ms unless stated.

- Key held at 0.1 (-20 dB): -4.741 dB after 10 ms, -7.449 dB after 50 ms, and -7.500 dB once settled.
- The key then stops: -2.759 dB after 250 ms and -0.137 dB after 1 second.
- Settled gain at ratio 2: -5.000 dB. At ratio 20: -9.500 dB.
- The same key with Godot's factor of 2.08136898: -9.868 dB after 10 ms, -15.505 dB after 50 ms and -15.610 dB settled.
- A 120 Hz sine peaking at 0.1: settles between -6.923 and -6.878 dB, not -7.5, because the detector falls back between peaks.
- Key held at 0.02 (-34 dB, below the threshold): 0 dB.

## Alternatives

Fading the music group when a line of dialogue starts and back when it ends: no detector, an exact depth and no pumping, but it needs an event for every line and ignores pauses and quiet speech. Lowering only the band of frequencies that speech uses, which keeps the music's bass and sparkle. Snapshots, meaning saved sets of group volumes that the game blends between. A limiter on the final mix, which prevents overload but does not favour speech. In the browser, the Web Audio compressor node has no separate key input, so ducking there takes a level meter and a gain node, or a custom audio worklet.

---
id: audio.procedural-sfx-synthesis
title: Procedural sound effects from a parameter list
summary: "Make short sound effects in code: fill a sample buffer from a phase that slides in pitch, pick a waveform, apply an attack, decay, sustain and release envelope, and add repeats, noise, filtering and echo."
domain: audio
tags:
  - sound-effects
  - synthesis
  - procedural-audio
  - envelope
  - web-audio
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: procedural-sfx-synthesis.svg
  alt: 'Outline of Procedural sound effects from a parameter list. Left: the 6 steps of the implementation sequence in order, from "Convert every time parameter to samples and every frequency parameter to radians per sample" to "Copy the buffer into an audio buffer and play it through a gain node and a stereo panner". Right: the implementation it describes: ZzFX parameter synth (KilledByAPixel/ZzFX). Bottom: the main cost note.'
references:
  - kind: code
    repo: KilledByAPixel/ZzFX
    commit: ac5a4727a44e5506a12f7340087e0b889cfd69dc
    path: ZzFX.js
    lines:
      - 102
      - 126
    sha256: 4a861fab36121207d0cbf89a65d866bef2ca1ff3c8b19ef713b764f2521829ef
    licence: MIT
    note: buildSamples parameters and defaults in ZzFX.js
  - kind: code
    repo: KilledByAPixel/ZzFX
    commit: ac5a4727a44e5506a12f7340087e0b889cfd69dc
    path: ZzFX.js
    lines:
      - 171
      - 224
    sha256: 96c530a61f8a0bcd70bacc4875822898a9106c239a8915aee373432be8847942
    licence: MIT
    note: sample generation loop in ZzFX.js
  - kind: code
    repo: KilledByAPixel/ZzFX
    commit: ac5a4727a44e5506a12f7340087e0b889cfd69dc
    path: ZzFX.js
    lines:
      - 237
      - 260
    sha256: 726e4ed95ec3709a583be39ce2e3f0fb7d59159408d83d1c224aad64c2d65742
    licence: MIT
    note: ZZFXSound cached samples and playback in ZzFX.js
implementations:
  - id: killedbyapixel-zzfx
    variant: ZzFX parameter synth
    repo: KilledByAPixel/ZzFX
    commit: ac5a4727a44e5506a12f7340087e0b889cfd69dc
    tech: JavaScript, Web Audio
    licence: MIT
    summary: "ZzFX turns a list of up to 20 numbers into a mono sample buffer in one loop: six waveform shapes, a pitch that slides and can jump once, a four-stage volume envelope, optional tremolo, bit crushing, a biquad filter and a delayed echo, then plays the buffer through a gain node and stereo panner."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: KilledByAPixel/ZzFX
        commit: ac5a4727a44e5506a12f7340087e0b889cfd69dc
        path: ZzFX.js
        lines:
          - 102
          - 126
        sha256: 4a861fab36121207d0cbf89a65d866bef2ca1ff3c8b19ef713b764f2521829ef
        licence: MIT
        note: buildSamples parameters and defaults in ZzFX.js
      - kind: code
        repo: KilledByAPixel/ZzFX
        commit: ac5a4727a44e5506a12f7340087e0b889cfd69dc
        path: ZzFX.js
        lines:
          - 171
          - 224
        sha256: 96c530a61f8a0bcd70bacc4875822898a9106c239a8915aee373432be8847942
        licence: MIT
        note: sample generation loop in ZzFX.js
      - kind: code
        repo: KilledByAPixel/ZzFX
        commit: ac5a4727a44e5506a12f7340087e0b889cfd69dc
        path: ZzFX.js
        lines:
          - 237
          - 260
        sha256: 726e4ed95ec3709a583be39ce2e3f0fb7d59159408d83d1c224aad64c2d65742
        licence: MIT
        note: ZZFXSound cached samples and playback in ZzFX.js
related:
  - audio.procedural-creature-calls
  - audio.lookahead-scheduling
  - audio.node-graph-mixing
  - audio.adaptive-music-as-code
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: jgrebski-index-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

A small list of numbers describing one sound: loudness, how much the starting pitch may vary at random, the base frequency, attack, decay, sustain and release times, a waveform choice and a curve that bends it, pitch slide and slide acceleration, one pitch jump with its time, a repeat period, noise amount, frequency modulation, bit crush, echo delay, sustain level, tremolo depth and a filter cutoff. A sample rate (ZzFX uses 44,100 Hz) and a Web Audio context to play the result. The output is mono; stereo position is applied at playback.

## Reference mechanism

The sound is generated sample by sample into a buffer whose length is the sum of the attack, decay, sustain, release and echo-tail times, allocated in one go. A phase value advances every sample by the current frequency, converted to radians per sample; the waveform is a function of that phase. Six shapes are available: sine, triangle, sawtooth, a clipped tangent, a noise-like sine of the cubed phase, and a square wave whose duty cycle comes from the shape curve. Other shapes can be bent by raising the absolute value to the shape curve. The frequency itself changes over time: each sample it gains the slide amount, and the slide gains the slide acceleration, so pitch can rise, fall or curve. Frequency modulation multiplies the frequency by a cosine of a steadily growing offset. Noise nudges the phase advance by a saw-like function of the sample index scaled by the noise amount.

The volume envelope has four stages. During the attack the level rises linearly from zero; if the attack is zero it is replaced by nine samples so the sound does not start with a click. During decay it falls from full level to the sustain level, stays there through the sustain, then falls to zero over the release. After the release the echo tail plays on with the dry signal silent. Tremolo, when a repeat period is set, multiplies the level by a slow sine.

Several effects reuse earlier state. A pitch jump adds a fixed amount to the frequency once, after a set time, and is re-armed by repeats. A repeat resets the frequency and slide to their starting values every repeat period, which turns one sweep into a series of chirps. Bit crushing holds the previous sample until a counter reaches the crush amount, which lowers the effective sample rate. The echo adds half of the sample stored a delay ago, fading out over the tail. A biquad filter, low-pass for a positive cutoff and high-pass for a negative one, runs on the held samples. At the start the base frequency is scaled by a small random amount, so repeated plays differ slightly.

For sounds played often, a sound object builds the buffer once with the random pitch variation switched off, then plays it with the playback rate varied at random instead, which gives the same variety without regenerating samples.

## Data contract

Parameters (defaults): volume 1, randomness 0.05, frequency 220 Hz, attack 0 s, sustain 0 s, release 0.1 s, shape 0 (sine) to 5 (square), shapeCurve 1, slide 0, deltaSlide 0, pitchJump 0, pitchJumpTime 0, repeatTime 0, noise 0, modulation 0, bitCrush 0, delay 0 s, sustainVolume 1, decay 0 s, tremolo 0, filter 0 Hz. Output: Float32Array of length floor((attack + decay + sustain + release + delay) * sampleRate), values scaled by volume.

## Implementation sequence

1. Convert every time parameter to samples and every frequency parameter to radians per sample.
2. Allocate the output buffer for the total length, including the echo tail.
3. For each sample, compute the waveform from the phase and multiply it by the envelope value for that sample's position.
4. Apply tremolo, bit crushing, the echo and the filter to the sample, and write it scaled by volume.
5. Advance the phase by the current frequency, adjusted by modulation and noise, then update the slide, the pitch jump timer and the repeat counter.
6. Copy the buffer into an audio buffer and play it through a gain node and a stereo panner.
7. Cache buffers for frequently used sounds and vary the playback rate instead of the generated pitch.

## Pitfalls and failure modes

A zero attack starts the waveform at full level and can click; keep a few samples of fade-in. Very short or zero lengths give an empty buffer and silence. Random pitch variation makes the same parameters sound different each time, which breaks tests unless the random source is seeded. Bit crushing and the filter interact, because the filter only runs on samples that are recomputed. Large slide values can push the frequency negative or past the Nyquist limit, which sounds wrong. Generating on the main thread during gameplay can cause hitches for long sounds; generate ahead of time.

## Performance notes

Cost is linear in the number of samples: a 0.3 second sound is about 13,000 samples, each a few arithmetic operations. Caching avoids repeating that work. No timings were measured for this card.

## Test vectors

With default parameters the buffer is 0.1 s long, 4,410 samples, a sine at about 220 Hz fading out over the release. Setting release to 0.2 and delay to 0.1 gives 0.3 s, 13,230 samples. A square shape with shapeCurve 1 is a 50 percent duty square wave. Setting attack to 0 uses a nine-sample fade-in.

## Alternatives

Recorded or downloaded audio files give richer sounds but add download size and licensing work. A node graph of oscillators, filters and envelopes in Web Audio can be built live and modulated, but needs more setup per sound. Trackers and chiptune formats store music and effects together but need a player.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: KilledByAPixel/ZzFX (MIT), read at the pinned commit above. This card is the registry's own description of that code.

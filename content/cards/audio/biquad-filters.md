---
id: audio.biquad-filters
title: Biquad filters from the Audio EQ Cookbook
summary: Build low-pass, high-pass and peaking EQ filters for game audio from one two-pole, two-zero recipe whose five coefficients come from a cutoff, a Q and a gain, and run it per sample with two state values per channel.
domain: audio
tags:
  - filters
  - equalisation
  - dsp
  - low-pass
  - occlusion
status: draft
diagram:
  file: biquad-filters.svg
  alt: "Left top, frequency response curves on a logarithmic frequency axis from 20 Hz to 20 kHz: a low-pass curve flat until 1 kHz and falling steeply after it, a high-pass curve that is its mirror image, and a peaking curve with a 6 dB bump centred on 1 kHz. The point 3 dB down at the cutoff is marked. Left bottom, the transposed direct form II structure: input, three multiplies by b0, b1 and b2, two delay registers, and feedback multiplies by a1 and a2. Right, the steps miniaudio runs to turn settings into coefficients and process each sample."
demo:
  id: biquad
  animated: true
references:
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 47959
      - 47987
    sha256: d0e18367b5d7d1381e4afc1bbc6ffeea2de9bb4531ea50ae96fdfecbac8feb14
    licence: NOASSERTION
    note: Second-order low-pass coefficients - w = 2 pi cutoff / sample rate, alpha = sin(w) / (2Q), b0 = b2 = (1 - cos w) / 2, b1 = 1 - cos w, a0 = 1 + alpha, a1 = -2 cos w, a2 = 1 - alpha.
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 48831
      - 48859
    sha256: b1b8a9739dd92cd5a883fecb888c2e6db59ea99cbbcc1374bee857c22dfc0694
    licence: NOASSERTION
    note: Second-order high-pass coefficients - the same w and alpha, with b0 = b2 = (1 + cos w) / 2 and b1 = -(1 + cos w).
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 50063
      - 50093
    sha256: 0cd26436ca75240e045c7c995e32d6560d1b27dab65f3b9e7b3916155d0b365d
    licence: NOASSERTION
    note: Peaking EQ coefficients - A = 10^(gain dB / 40); b0 = 1 + alpha A, b2 = 1 - alpha A, a0 = 1 + alpha / A, a2 = 1 - alpha / A, b1 = a1 = -2 cos w.
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 47523
      - 47536
    sha256: 54df49eb2c5f297fc7390b2eaeeaa45aefcafcec86516ea4ec014537014a9df0
    licence: NOASSERTION
    note: Normalising - every coefficient is divided by a0 once when the filter is configured, so the per-sample loop has no division (stored as float, or as fixed point for 16-bit audio).
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 47558
      - 47583
    sha256: a6ea7c350f3b6e6c5da75436d33e40fee85a6f682312eccd79f4ea4a2b2d7146
    licence: NOASSERTION
    note: The per-sample loop in transposed direct form II - y = b0 x + r1; r1 = b1 x - a1 y + r2; r2 = b2 x - a2 y; two state values per channel.
  - kind: doc
    title: Robert Bristow-Johnson, Audio EQ Cookbook (W3C Working Group Note)
    url: https://www.w3.org/TR/audio-eq-cookbook/
  - kind: doc
    title: W3C Web Audio API (the BiquadFilterNode section refers to the Audio EQ Cookbook)
    url: https://www.w3.org/TR/webaudio/
related:
  - audio.procedural-sfx-synthesis
  - audio.distance-attenuation-doppler
  - audio.node-graph-mixing
  - audio.reverb-time-estimation
  - audio.binaural-hrtf
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The two stored values per channel when settings change. New coefficients replace the old ones and the filter carries on."
  - "The sample format and channel count, which stay fixed once the filter has been created."
---

## Inputs and assumptions

Game audio filters sound constantly: muffling a voice behind a wall, dulling everything underwater, thinning a radio, taking the rumble out of wind, boosting the bite of a gunshot. Most of these are a biquad: a filter with two poles and two zeros that keeps two samples of state. Robert Bristow-Johnson's Audio EQ Cookbook, now published as a W3C note, gives the formulas that turn musician-friendly settings (cutoff or centre frequency, Q, gain in dB) into the five coefficients for each common shape; the Web Audio API's specification points to the same cookbook for its BiquadFilterNode. Inputs: the sample rate, the filter type, the frequency, Q (resonance or bandwidth) and, for shelves and peaks, a gain. It assumes the settings change slowly compared with the sample rate.

## Reference mechanism

miniaudio, a single-file C audio library, follows the cookbook directly. For a second-order low-pass it computes the normalised angular frequency w as 2 pi times the cutoff over the sample rate, takes its sine and cosine, and sets alpha to the sine over 2Q. The numerator coefficients are (1 - cos w) / 2, 1 - cos w and (1 - cos w) / 2; the denominator ones are 1 + alpha, -2 cos w and 1 - alpha. The high-pass swaps the numerator to (1 + cos w) / 2, -(1 + cos w) and (1 + cos w) / 2. The peaking EQ uses A, which is 10 to the power of the gain in dB over 40, and moves alpha times A into the numerator and alpha over A into the denominator, so the curve rises (or dips) by the gain at the centre frequency and returns to 0 dB away from it.

When the filter is configured, miniaudio divides every coefficient by the first denominator coefficient a0 once, keeping floats for 32-bit audio or fixed-point numbers for 16-bit audio, so processing has no division. Each sample then runs the transposed direct form II structure: the output is b0 times the input plus the first state value; the first state becomes b1 times the input minus a1 times the output plus the second state; the second state becomes b2 times the input minus a2 times the output. That is five multiplies and four adds per sample and channel, with two state values per channel. At Q of 1 over the square root of 2 the low-pass and high-pass are Butterworth filters: flat in the pass band and exactly 3 dB down at the cutoff.

## Data contract

Settings: sample rate, type (low-pass, high-pass, band-pass, notch, all-pass, peaking, low shelf, high shelf), frequency in Hz (below half the sample rate), Q (0.7071 for a flat response; higher for a resonant peak), gain in dB for peak and shelf types. Derived: b0, b1, b2, a1, a2 after dividing by a0. State: r1 and r2 per channel, cleared to 0 at start. Process: one sample in, one sample out per channel. Steeper slopes come from chaining biquads (two low-pass sections give a fourth-order filter).

## Implementation sequence

1. w = 2 pi f / fs; s = sin w; c = cos w; alpha = s / (2Q).
2. Fill b0, b1, b2, a0, a1, a2 from the cookbook formula for the chosen type (A = 10^(dB / 40) for peak and shelf).
3. Divide all by a0 and store b0, b1, b2, a1, a2 (in double precision where possible).
4. Per sample and channel: y = b0 x + r1; r1 = b1 x - a1 y + r2; r2 = b2 x - a2 y.
5. To change settings while playing, recompute coefficients but keep r1 and r2; smooth the settings over a few milliseconds (or once per buffer) to avoid zipper noise.
6. Chain sections for steeper slopes; map game values (occlusion amount, depth underwater, distance) to the cutoff on a logarithmic scale.

## Pitfalls and failure modes

Low cutoffs at high sample rates make the coefficients very close to their limits, and single-precision storage then shifts the response: in a test at 48 kHz with Q 0.7071, float32 coefficients and state gave a DC gain of 1.0000 at a 1 kHz cutoff, 1.0019 at 50 Hz and a step response settling about 10 percent high at 10 Hz. Keep coefficients and state in double precision for sub-100 Hz filters, or use a state-variable form. Frequencies at or above half the sample rate are invalid. Changing coefficients abruptly on every frame causes clicks; very high Q makes the filter ring and can clip (Q 10 gives a 20 dB peak at the cutoff). Denormal numbers in the state as sound decays to silence can slow some CPUs; flush them or add a tiny offset. The cookbook's bilinear transform squeezes the response near half the sample rate, so curves differ from analogue ones up there.

## Performance notes

Five multiplies and four adds per sample per channel. A JavaScript version of the loop filtered 10 seconds of mono audio at 48 kHz (480,000 samples) in about 5 ms in Node.js on a server CPU, so a game can afford many voices with one or two filters each. Computing coefficients needs a sine, a cosine and, for peaks and shelves, a power; do it when settings change, not per sample. No GPU work.

## Test vectors

JavaScript, run on 15 Dec 2026, with the miniaudio formulas at 48 kHz. Low-pass, 1 kHz, Q 0.7071: b0 = 0.003916, b1 = 0.007832, b2 = 0.003916, a1 = -1.815341, a2 = 0.831006; response 0.00 dB at 100 Hz, -3.01 dB at 1 kHz, -12.37 dB at 2 kHz, -42.74 dB at 10 kHz, -70.22 dB at 20 kHz; first impulse response samples 0.003916, 0.014941, 0.027785, 0.038024; step response 1.000000 after 2000 samples. High-pass, same settings: -40.03 dB at 100 Hz, -3.01 dB at 1 kHz, 0.00 dB at 10 kHz. Peaking, 1 kHz, Q 1, +6 dB: 6.00 dB at 1 kHz, 0.07 dB at 100 Hz, 0.05 dB at 10 kHz. Low-pass with Q 10: +20.00 dB at the cutoff.

## Alternatives

One-pole low-pass (an exponential smoother): one multiply, gentle 6 dB per octave slope, fine for quick muffling. State-variable filters (for example the topology-preserving form): better behaved when the cutoff is swept quickly and at low frequencies, and they give low, band and high outputs together. FIR filters: linear phase and no feedback, but many more taps for the same steepness. FFT convolution for long responses such as reverbs or measured EQ curves. In the browser, the Web Audio BiquadFilterNode runs the same cookbook shapes natively.

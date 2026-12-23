---
id: audio.binaural-hrtf
title: Binaural audio with HRTFs
summary: Place a mono sound in 3D for headphones by filtering it with the head-related transfer function for its direction, interpolating between measured directions.
domain: audio
tags:
  - spatial-audio
  - hrtf
  - 3d-audio
status: draft
diagram:
  file: binaural-hrtf.svg
  alt: Top view of a listener's head with a sound source at an angle. The source is filtered with the left-ear and right-ear head-related transfer functions for that direction, interpolated from measured directions, giving a stereo pair; direction changes crossfade between filters.
references:
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: core/src/core/binaural_effect.cpp
    lines:
      - 44
      - 119
    sha256: fce6da306bf7779f1a52d46f6a35cf00d98439435eace61d9f5ae50f18790fa7
    licence: Apache-2.0
    note: "Steam Audio binaural apply: HRTF lookup, interpolation and convolution per block."
  - kind: doc
    title: Steam Audio documentation
    url: https://valvesoftware.github.io/steam-audio/doc/capi/index.html
related:
  - audio.node-graph-mixing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The mono input block. The filtered result goes to a separate stereo buffer."
  - "Loudness over distance. The effect is given a direction, not a distance, so fading with range stays with whatever already does it."
---

## Inputs and assumptions

Mono input block, direction from listener to source in listener space, an HRTF dataset (SOFA files or the built-in set).

## Reference mechanism

Look up the HRTF filters for the direction, either nearest or bilinear between neighbours, and convolve the input with the left and right filters, usually in the frequency domain with overlap-add. When the direction changes, crossfade between the old and new filtered outputs to avoid clicks.

## Data contract

In: mono float block, unit direction, spatial blend. Out: stereo block. Same block size every call.

## Implementation sequence

1. Load the HRTF.
2. Per block, compute direction.
3. Apply the effect.
4. Mix stereo outputs.

## Pitfalls and failure modes

Clicks without crossfading. Elevation cues vary between listeners.

## Performance notes

One FFT-based convolution per source per block.

## Test vectors

None yet.

## Alternatives

Simple panning with distance filters; ambisonics for many sources.

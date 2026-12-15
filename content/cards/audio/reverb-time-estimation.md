---
id: audio.reverb-time-estimation
title: Estimating reverb time from simulated energy
summary: "Turn a simulated energy histogram of how sound decays in a space into reverb times per frequency band: integrate the decay backwards, fit a line to its level in decibels, and read off how long a 60 dB drop takes."
domain: audio
tags:
  - reverb
  - acoustics
  - rt60
  - spatial-audio
  - simulation
  - discovered-via-blueprintbin
status: draft
diagram:
  file: reverb-time-estimation.svg
  alt: 'Outline of Estimating reverb time from simulated energy. Left: the 6 steps of the implementation sequence in order, from "Simulate an energy histogram per band at the listener (or per probe) with ray tracing and material absorption" to "Feed per-band reverb times to the reverb effect, interpolating as the listener moves between probes". Right: the implementation it describes: Steam Audio reverb estimator (ValveSoftware/steam-audio). Bottom: the main cost note.'
references:
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: core/src/core/hybrid_reverb_estimator.cpp
    lines:
      - 50
      - 108
    sha256: 08a012bdcf2b902736db9081617415fbf2789bcb7e41504184d49d8a7bd00612
    licence: Apache-2.0
    note: calcRelativeEDC in hybrid_reverb_estimator.cpp
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: core/src/core/hybrid_reverb_estimator.cpp
    lines:
      - 121
      - 180
    sha256: c5d92c1e4e876f3a580d7188f874f272380ffbb5efbd961c9d9fd3a3307cf057
    licence: Apache-2.0
    note: estimateDelay in hybrid_reverb_estimator.cpp
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: core/src/core/hybrid_reverb_estimator.cpp
    lines:
      - 188
      - 243
    sha256: 8ad247554d1c743708dcd0bf2b82500d01d4bdcd7f3a5c879a59e2c1c5f5c41b
    licence: Apache-2.0
    note: overallGain in hybrid_reverb_estimator.cpp
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: core/src/core/reverb_estimator.cpp
    lines:
      - 28
      - 31
    sha256: 330a0896dbc01494083a61fd62b9e964489948d83a406c91eea3df3dc1c2350d
    licence: Apache-2.0
    note: kMinEnergyForLineFit in reverb_estimator.cpp
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: core/src/core/reverb_estimator.cpp
    lines:
      - 61
      - 69
    sha256: 93cedd0868182a388ae923a5c7ee221eada83143dc3f945b0361cacf81377926
    licence: Apache-2.0
    note: reverbTimes in reverb_estimator.cpp
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: core/src/core/reverb_estimator.cpp
    lines:
      - 161
      - 214
    sha256: 0f688f471eff95709f106a1715c0f4afff9e02cc1e3542eef3ba15988ee6227a
    licence: Apache-2.0
    note: reverbTime in reverb_estimator.cpp
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: core/src/core/hybrid_reverb_effect.cpp
    lines:
      - 44
      - 57
    sha256: 76f0d87f77147552eb3752ca6026a658e512e55d22f9d3a72f3ca8e5d229b516
    licence: Apache-2.0
    note: reset in hybrid_reverb_effect.cpp
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: core/src/core/hybrid_reverb_effect.cpp
    lines:
      - 66
      - 120
    sha256: 318a694cdc19e790e55f144953d1e422c1e421a6cbce5569bf78c64abdf30835
    licence: Apache-2.0
    note: mReverbTemp in hybrid_reverb_effect.cpp
implementations:
  - id: valvesoftware-steam-audio
    variant: Steam Audio reverb estimator
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    tech: C++
    licence: Apache-2.0
    summary: Valve's Steam Audio traces sound energy through the scene into time histograms per frequency band, then estimates a reverb time per band from each histogram's backward-integrated decay with air absorption applied, for use by a parametric or hybrid reverb effect.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/hybrid_reverb_estimator.cpp
        lines:
          - 50
          - 108
        sha256: 08a012bdcf2b902736db9081617415fbf2789bcb7e41504184d49d8a7bd00612
        licence: Apache-2.0
        note: calcRelativeEDC in hybrid_reverb_estimator.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/hybrid_reverb_estimator.cpp
        lines:
          - 121
          - 180
        sha256: c5d92c1e4e876f3a580d7188f874f272380ffbb5efbd961c9d9fd3a3307cf057
        licence: Apache-2.0
        note: estimateDelay in hybrid_reverb_estimator.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/hybrid_reverb_estimator.cpp
        lines:
          - 188
          - 243
        sha256: 8ad247554d1c743708dcd0bf2b82500d01d4bdcd7f3a5c879a59e2c1c5f5c41b
        licence: Apache-2.0
        note: overallGain in hybrid_reverb_estimator.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/reverb_estimator.cpp
        lines:
          - 28
          - 31
        sha256: 330a0896dbc01494083a61fd62b9e964489948d83a406c91eea3df3dc1c2350d
        licence: Apache-2.0
        note: kMinEnergyForLineFit in reverb_estimator.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/reverb_estimator.cpp
        lines:
          - 61
          - 69
        sha256: 93cedd0868182a388ae923a5c7ee221eada83143dc3f945b0361cacf81377926
        licence: Apache-2.0
        note: reverbTimes in reverb_estimator.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/reverb_estimator.cpp
        lines:
          - 161
          - 214
        sha256: 0f688f471eff95709f106a1715c0f4afff9e02cc1e3542eef3ba15988ee6227a
        licence: Apache-2.0
        note: reverbTime in reverb_estimator.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/hybrid_reverb_effect.cpp
        lines:
          - 44
          - 57
        sha256: 76f0d87f77147552eb3752ca6026a658e512e55d22f9d3a72f3ca8e5d229b516
        licence: Apache-2.0
        note: reset in hybrid_reverb_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/hybrid_reverb_effect.cpp
        lines:
          - 66
          - 120
        sha256: 318a694cdc19e790e55f144953d1e422c1e421a6cbce5569bf78c64abdf30835
        licence: Apache-2.0
        note: mReverbTemp in hybrid_reverb_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/hybrid_reverb_effect.cpp
        lines:
          - 202
          - 256
        sha256: 3520d5550d88f7205fd64117a8b13daff2a49b3d87d3f0d6dff05e29bfe35217
        licence: Apache-2.0
        note: tail in hybrid_reverb_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/reverb_effect.cpp
        lines:
          - 42
          - 56
        sha256: e28ba4a8401f840962a715532e56915145484a0a28c9dba996acb8e9d0998b18
        licence: Apache-2.0
        note: mAllpass in reverb_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/reverb_effect.cpp
        lines:
          - 98
          - 126
        sha256: afa08cc7ff31712e442136f03822a9dab9454977c5a05cbd55a82eccc0705a09
        licence: Apache-2.0
        note: mNumTailFramesRemaining in reverb_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/reverb_effect.cpp
        lines:
          - 135
          - 182
        sha256: 5b895c68a2aa10e80bb3e8ded2e89506503f54c6cd48108b9341e4880566d7c3
        licence: Apache-2.0
        note: calcAbsorptiveGains in reverb_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/reverb_effect.cpp
        lines:
          - 184
          - 241
        sha256: 221a9230b2169c9a79632b4eb2144b2e39f13fa9ee13c7d91ff6cb9bcc8bdc52
        licence: Apache-2.0
        note: multiplyHadamardMatrix in reverb_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/reverb_effect.cpp
        lines:
          - 302
          - 347
        sha256: 0ccd1edc6034e72cf68ae47d8986bed3f469ef7109efeea80ade0eb20644a248
        licence: Apache-2.0
        note: calcDelaysForReverbTime in reverb_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/reverb_effect.cpp
        lines:
          - 349
          - 380
        sha256: a0a99bd3660d25a54f07b3e015da311a1350f6d6f686ddaec33745ac56239f51
        licence: Apache-2.0
        note: nextPowerOfPrime in reverb_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/overlap_save_convolution_effect.cpp
        lines:
          - 72
          - 106
        sha256: 2b34dcf6e30a3089e56201f38f0f0af76678e6e241929ac928042bea5531d594
        licence: Apache-2.0
        note: partition in overlap_save_convolution_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/overlap_save_convolution_effect.cpp
        lines:
          - 255
          - 292
        sha256: d1ce718c26a0ac31d97a3ea9820008f38d06ce4ab502c5db11a9b7e7a5fddd0c
        licence: Apache-2.0
        note: mPrevWet in overlap_save_convolution_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/overlap_save_convolution_effect.cpp
        lines:
          - 294
          - 350
        sha256: 562c859943e594d0a1e3d2e82fd6371a0c70719e54d8b459603d67c672dfb0ec
        licence: Apache-2.0
        note: fftIRUpdated in overlap_save_convolution_effect.cpp
      - kind: code
        repo: ValveSoftware/steam-audio
        commit: b93101c9dc1c80c7489b15755aea3e2b69873077
        path: core/src/core/overlap_save_convolution_effect.cpp
        lines:
          - 378
          - 401
        sha256: a23e3536913d076ef4eb992a1587b36c05c7756e06fa93c4fea6a2b5247d6554
        licence: Apache-2.0
        note: numBlocks in overlap_save_convolution_effect.cpp
related:
  - audio.binaural-hrtf
  - physics.dynamic-aabb-tree
  - geometry.bvh-build-traverse
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The acoustic simulation that produces the energy histogram. This only analyses its output."
  - "Reverb effect presets already tuned by hand, until the estimated times have been compared with them."
---

## Inputs and assumptions

An energy field: for each frequency band, a histogram of acoustic energy arriving at the listener over time in fixed-length bins, produced by ray or path tracing through scene geometry with material absorption. An air absorption model per band.

## Reference mechanism

Steam Audio's reverb estimator processes each band independently and keeps at least 0.1 s as a floor. For a band it first sums the total energy in the histogram, weighting each bin by air absorption at that bin's time, and gives up (returning zero) if the total is negligible. It then performs the classic backward integration: walking the bins and accumulating, it builds the energy decay curve, the fraction of energy still to arrive after each moment, which smooths out the noisy histogram into a monotonic decline. Converted to decibels this curve is close to a straight line in a reverberant room. A least-squares line is fitted to the part of the curve that has enough energy to be reliable, and the slope in decibels per second gives the reverb time as the time needed for a 60 dB drop (RT60 = -60 / slope). The resulting per-band reverb times drive a parametric reverb (a network of delay lines and all-pass filters tuned so each band decays at the estimated rate), and the hybrid mode combines an early convolution segment with this parametric tail.

## Data contract

Energy field: bands x bins floats, bin duration in seconds. Air absorption: evaluate(time, band) factor. Output: reverbTimes[band] in seconds, minimum 0.1. Fit: least-squares slope over bins whose decay level is above a floor.

## Implementation sequence

1. Simulate an energy histogram per band at the listener (or per probe) with ray tracing and material absorption.
2. Weight bins by air absorption and sum the total; skip bands with negligible energy.
3. Backward-integrate to get the remaining energy after each bin and convert to decibels relative to the total.
4. Fit a straight line to the decibel curve over the reliable range.
5. Compute RT60 as -60 divided by the slope; clamp to a minimum.
6. Feed per-band reverb times to the reverb effect, interpolating as the listener moves between probes.

## Pitfalls and failure modes

Fitting the raw histogram instead of the integrated decay gives wildly varying slopes from ray noise. Including the noise floor at the end of the curve flattens the fit and overestimates reverb time; restrict the range. Too few rays leave late bins empty, which looks like a sudden drop. Bands are independent, so high frequencies decaying faster is expected and must not be averaged away.

## Performance notes

The estimate is linear in histogram bins per band and negligible next to the ray tracing that produced the histogram, which is usually baked per probe or run on a background thread. No numbers were measured for this card.

## Test vectors

An exponential decay that loses 30 dB in 0.5 s has a slope of -60 dB/s and an RT60 of 1.0 s. A histogram with all energy in the first bin yields the 0.1 s floor. Doubling every bin's energy does not change the estimated reverb time.

## Alternatives

Sabine and Eyring formulas estimate RT60 from room volume and surface absorption without tracing and suit simple box rooms. Full convolution with a simulated impulse response is the most accurate but costs more per source. Artist-placed reverb zones need no simulation at all.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ValveSoftware/steam-audio (Apache-2.0), read at the pinned commits above. This card is the registry's own description of that code.

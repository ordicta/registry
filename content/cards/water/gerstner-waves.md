---
id: water.gerstner-waves
title: Gerstner waves
summary: Build an ocean surface by adding up a set of simple waves, each of which moves the water in small circles, so points bunch up under the crests and the waves get sharp tops instead of round sine humps.
domain: water
tags:
  - gerstner
  - trochoidal-waves
  - ocean
  - vertex-displacement
  - dispersion
  - water
status: draft
diagram:
  file: gerstner-waves.svg
  alt: A side view of one wave. Evenly spaced marker points on flat water each travel round a small circle as the wave passes; because they also move sideways towards the crest, the points crowd together at the top and spread out in the trough, giving a sharp peak and a wide valley. Below, three waves of different length and direction are added together. A side panel gives the two rules used, wave speed from wavelength (longer waves travel faster) and a steepness limit beyond which the crest folds over into a loop.
demo:
  id: gerstner
  animated: true
references:
  - kind: code
    repo: wave-harmonic/crest
    commit: 03cad6837584918bfcc9c8cb54b8888b987178cc
    path: crest/Assets/Crest/Crest/Shaders/Resources/Gerstner.compute
    lines:
      - 43
      - 93
    sha256: 565bd7bd7a424ddae3feb8971afec90cedd098ca104484503a5cccd79d34f392
    licence: MIT
    note: The wave sum, four components at a time. Height is amplitude times cosine of the phase; horizontal movement is a chop amplitude times sine along the wave direction. Each component is a pair travelling in opposite directions, which the comment says matches how FFT wave generation works.
  - kind: code
    repo: wave-harmonic/crest
    commit: 03cad6837584918bfcc9c8cb54b8888b987178cc
    path: crest/Assets/Crest/Crest/Scripts/Shapes/ShapeGerstner.cs
    lines:
      - 285
      - 324
    sha256: 60a87221fcfc90d51e8e0e94c470c8dd383f57883d1cf9fec8e67febcd323eeb
    licence: MIT
    note: Per-component setup. Chop is negative amplitude times a per-octave chop scale; speed is the square root of wavelength times gravity over two pi; the wave vector is rounded so a whole number of waves fits the tile; angular speed is wave number times speed.
  - kind: code
    repo: wave-harmonic/crest
    commit: 03cad6837584918bfcc9c8cb54b8888b987178cc
    path: crest/Assets/Crest/Crest/Scripts/Shapes/ShapeGerstner.cs
    lines:
      - 423
      - 446
    sha256: 0d76ee5b81320511e8933843fc45da5298a8a303054c0046b159a7aaed2a4bdc
    licence: MIT
    note: Amplitudes come from a wave spectrum for the current wind speed, each multiplied by a random value; the second wave of each pair is scaled by a reverse-wave weight.
  - kind: code
    repo: wave-harmonic/crest
    commit: 03cad6837584918bfcc9c8cb54b8888b987178cc
    path: crest/Assets/Crest/Crest/Scripts/Shapes/ShapeGerstner.cs
    lines:
      - 448
      - 470
    sha256: aef2899269d48839ca612dc9c75091db4ad18c99e55c865f0f197cbba7ee550d
    licence: MIT
    note: Starting phases are spread evenly with a random offset inside each slot (stratified), from a fixed seed so results repeat.
  - kind: code
    repo: wave-harmonic/crest
    commit: 03cad6837584918bfcc9c8cb54b8888b987178cc
    path: crest/Assets/Crest/Crest/Shaders/OceanInputs/GerstnerShared.hlsl
    lines:
      - 45
      - 53
    sha256: 93869a8fdaebb94306bdb1f9ff00437239c2ee9c39ba3169536bae6baef9d905
    licence: MIT
    note: Shallow water. Waves are treated as deep-water waves but scaled down linearly where the depth is less than half a wavelength, using the middle component's wavelength for the whole set.
  - kind: code
    repo: wave-harmonic/crest
    commit: 03cad6837584918bfcc9c8cb54b8888b987178cc
    path: crest/Assets/Crest/Crest/Scripts/Shapes/OceanWaveSpectrum.cs
    lines:
      - 222
      - 250
    sha256: aa5e7bb1c89e501b4833dcfe97122f05b17526ae99b29618e97a5601b0e86847
    licence: MIT
    note: Choosing waves. Each octave doubles the wavelength; inside an octave, wavelengths and angles are drawn one per equal slot with a random offset, and angles stay within plus or minus a direction spread setting.
  - kind: doc
    title: Finch, Effective Water Simulation from Physical Models (GPU Gems, chapter 1)
    url: https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models
related:
  - water.fft-ocean
  - terrain.geometry-clipmaps
  - rendering.pbr-brdf
  - procedural.fractal-noise
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Shoreline and terrain geometry. Waves only move the water surface."
  - "Physics height queries, which evaluate the same wave sum on the CPU."
---

## Inputs and assumptions

A grid or mesh of water vertices (or a texture that stores displacement per texel), the current time, and a list of waves, each with a wavelength, amplitude, direction and starting phase. The water is treated as deep compared with the waves unless a shallow-water rule is added. Waves are independent and simply added together.

## Reference mechanism

Finch's GPU Gems chapter starts from summed sine waves and then moves to Gerstner waves, a model first developed long before computer graphics to describe ocean water physically. A Gerstner wave moves each point of the surface not only up and down but also sideways towards the crest, so points travel round small circles. The chapter points out the useful side effect: vertices gather at the crests, which are the sharpest features, and spread out in the troughs. A steepness value per wave, Q, controls how far points move sideways. Zero gives a plain rolling sine wave and one over (frequency times amplitude) gives a sharp crest. Larger values make the crest fold over itself into a loop, so the chapter suggests one 0 to 1 steepness value shared across all waves, divided by frequency, amplitude and the number of waves. Wave speed comes from the deep-water dispersion relation: frequency is the square root of gravity times 2 pi over wavelength, so long waves travel faster than short ones.

Crest, an open-source Unity ocean, computes Gerstner waves into displacement textures with a compute shader. For each component, the phase is the wave vector dotted with the horizontal position, plus a starting phase, minus angular speed times time. Height is amplitude times the cosine of the phase, and the horizontal shift is a "chop" amplitude times the sine, along the wave's direction. Each component is a pair of waves travelling in opposite directions; the comment says this matches how FFT wave generation works and makes the amplitude vary over time for a livelier surface. On the CPU side, wavelengths are picked octave by octave (each octave doubles the wavelength) and angles within plus or minus a direction spread, one per equal slot with a random offset; amplitudes are the spectrum's value for the current wind speed times a random number, and starting phases are spread evenly with a random offset in each slot, all from a fixed seed. Speed is the square root of wavelength times gravity over 2 pi, and angular speed is wave number times speed. Because each texture cascade tiles, the wave vector is rounded so a whole number of waves fits across the tile. The chop is negative amplitude times a chop scale. A simpler shader path also fades waves in shallow water: where the depth is less than half a wavelength, it reduces them linearly rather than modelling waves slowing and breaking, as its comment explains.

## Data contract

In: per wave, wave number (2 pi over wavelength), direction, amplitude, chop (sideways) amplitude, starting phase and angular speed; time; positions to evaluate. Out: a displacement per position (x, height, z), and optionally normals from the same sums.

## Implementation sequence

1. Pick wavelengths over a range and directions within a spread around the main direction (Crest draws a set number per octave, one per equal slot with a random offset).
2. Set each amplitude from a spectrum or by hand; keep the sum of steepness times frequency times amplitude at or below one.
3. Compute angular speed from the dispersion relation: speed = square root of (gravity times wavelength over 2 pi), angular speed = wave number times speed.
4. If the surface tiles, round each wave vector so a whole number of waves fits.
5. Each frame, for every vertex or texel, add up height and sideways shift for every wave.
6. Compute normals analytically from the same sums, or by finite differences on the displacement texture.
7. Optionally scale waves down in shallow water.

## Pitfalls and failure modes

Too much steepness makes crests loop over themselves (Finch shows the normal's vertical part going negative at the peak when the sum of steepness times frequency times amplitude is above one). Crest spreads starting phases evenly with a random offset in each slot, so components do not all start in step. Too few waves look artificial; many waves cost a loop per vertex. Sideways displacement means a vertex no longer sits above its original grid position, so finding the water height under a given point means allowing for that shift. Rounding wave vectors for tiling changes the wavelength and direction slightly.

## Performance notes

The cost is one sine and one cosine per wave per evaluated point, so it scales with waves times vertices (or texels). Crest packs four components into each vector operation. No measurements were taken for this card.

## Test vectors

Dispersion, wavelength 10 m, gravity 9.81: speed = square root of (10 times 9.81 over 2 pi) = 3.951 m/s; wave number = 2 pi / 10 = 0.6283; angular speed = 2.483 rad/s; period = 2.531 s. Tiling, as in Crest, for a 16 m tile (cascade 5: 0.5 times 2 to the 5th): that wave at 30 degrees has 1.386 waves across in x and 0.800 in z, which round to 1 and 1, giving a new wavelength of 11.31 m at 45 degrees. Steepness: a single wave with amplitude 0.5 m and wave number 0.6283 reaches a sharp crest at Q = 1 / (0.6283 times 0.5) = 3.18, where the sideways movement Q times A equals 1.59 m.

## Alternatives

FFT ocean waves, which sum thousands of waves cheaply on a grid but need FFT passes and tile. Plain summed sine waves (round crests). Pre-baked displacement or flow maps. Height-field fluid simulation for water that must react to objects.

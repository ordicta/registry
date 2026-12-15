---
id: physics.wave-probe-buoyancy
title: Floating objects on a spectral ocean with a few low-frequency waves
summary: Keep the longest wave components of the GPU ocean on the CPU, sum them at a boat's position with amplitudes damped by its size, and use height, drift and slope to bob, pitch and roll it in step with the sea.
domain: physics
tags:
  - buoyancy
  - ocean
  - waves
  - boats
  - cpu-gpu-sync
  - discovered-via-blueprintbin
status: draft
diagram:
  file: wave-probe-buoyancy.svg
  alt: 'Outline of Floating objects on a spectral ocean with a few low-frequency waves. Left: the 5 steps of the implementation sequence in order, from "When generating the ocean spectrum on the CPU, keep the low-wavenumber components of the coarsest band" to "Scale the response with a swell setting and blend it out when the object leaves the water". Right: the implementation it describes: Open Water probe waves (ivanfioravanti/open-water-webgpu). Bottom: the main cost note.'
references:
  - kind: code
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    path: waves.js
    lines:
      - 41
      - 49
    sha256: c025d360d65425325d6bd2b479cb3b68adad1ad58b9986b876e4145170a789eb
    licence: NOASSERTION
    note: probes in waves.js
  - kind: code
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    path: waves.js
    lines:
      - 51
      - 65
    sha256: f32cb61d72cd9f74589a78db52aae9176fa05875af8115000ba30ad0f7243c8f
    licence: NOASSERTION
    note: floatAt in waves.js
  - kind: code
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    path: sail.js
    lines:
      - 130
      - 135
    sha256: 5ba985071b5ff2b6bbaffafdea42b6aa3acf0972851e7a667c675d6f1050bb36
    licence: NOASSERTION
    note: floatAt in sail.js
  - kind: code
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    path: sail.js
    lines:
      - 145
      - 145
    sha256: 4eb8f700f36c42cde81f1f7f4cd48715f2f9e4b6f5cc19c9a40f0bee1ac25eef
    licence: NOASSERTION
    note: swell in sail.js
  - kind: code
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    path: journey.js
    lines:
      - 99
      - 105
    sha256: 89d7c741e2e01ef7c96d2a345bb96112b96b5d5bae32d487a8b7fe11a4a28b67
    licence: NOASSERTION
    note: floatAt in journey.js
implementations:
  - id: ivanfioravanti-open-water-webgpu
    variant: Open Water probe waves
    repo: ivanfioravanti/open-water-webgpu
    commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
    tech: JavaScript / WebGPU (WGSL)
    licence: NOASSERTION
    summary: Open Water fills its wave spectrum texture on the CPU and, while doing so, keeps every component of the coarsest band below a wavenumber of 1.8 as a probe; floatAt sums those probes at a point and time with each amplitude divided by 1 + (k r)^2, and the sailing boat and the journey camera use the result for heave, drift, pitch and bank.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: waves.js
        lines:
          - 41
          - 49
        sha256: c025d360d65425325d6bd2b479cb3b68adad1ad58b9986b876e4145170a789eb
        licence: NOASSERTION
        note: probes in waves.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: waves.js
        lines:
          - 51
          - 65
        sha256: f32cb61d72cd9f74589a78db52aae9176fa05875af8115000ba30ad0f7243c8f
        licence: NOASSERTION
        note: floatAt in waves.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: sail.js
        lines:
          - 130
          - 135
        sha256: 5ba985071b5ff2b6bbaffafdea42b6aa3acf0972851e7a667c675d6f1050bb36
        licence: NOASSERTION
        note: floatAt in sail.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: sail.js
        lines:
          - 145
          - 145
        sha256: 4eb8f700f36c42cde81f1f7f4cd48715f2f9e4b6f5cc19c9a40f0bee1ac25eef
        licence: NOASSERTION
        note: swell in sail.js
      - kind: code
        repo: ivanfioravanti/open-water-webgpu
        commit: 71bd9234e783cbd370a34e573dfc6aca80f278c8
        path: journey.js
        lines:
          - 99
          - 105
        sha256: 89d7c741e2e01ef7c96d2a345bb96112b96b5d5bae32d487a8b7fe11a4a28b67
        licence: NOASSERTION
        note: floatAt in journey.js
related:
  - water.fft-ocean
  - water.gerstner-waves
  - physics.vehicle-suspension
  - camera.impulse-camera-shake
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The GPU ocean's look. The CPU only keeps a few long waves for floating, so the rendered spectrum stays as it is."
  - "Boats' own physics bodies and controls. Buoyancy adds forces through the existing body."
---

## Inputs and assumptions

The ocean spectrum as generated on the CPU (each component's wave vector, amplitude, random phase and angular frequency), the object's position, the current time, and a radius for the object's size.

## Reference mechanism

A spectral ocean is drawn by an inverse FFT on the GPU, and reading heights back from the GPU each frame would stall. Open Water sidesteps that: the spectrum is created on the CPU anyway, so while it is filled, components from the coarsest band with a small wavenumber (long, slow swells) are also stored in a short list. Each stores its direction (kx, kz), wavenumber k, amplitude, phase and the frequency from the deep-water dispersion relation with a capillary term. To float something, floatAt sums the listed components at the object's x and z and the current time. Each component's amplitude is divided by one plus the square of k times the object's radius, so waves much shorter than the object average out and a big ship ignores chop while a small buoy follows it. The sum returns the height, a horizontal drift (the sideways movement of water particles, as in Gerstner waves) and the two slopes. The boat uses the height and drift for its position, and the slopes, scaled by a swell setting, for pitch and bank on top of a little scripted rocking. The camera at the start of the journey uses the same call with a smaller radius, blended out as it leaves the water. Because the probes are the same components the GPU renders, the boat stays on the visible swell, though it ignores the short waves it is too big to feel anyway.

## Data contract

Probe: { kx, kz, k, a, phase, omega }, omega = sqrt(9.81 k + 0.000074 k^3). floatAt(x, z, t, radius) -> { y, dx, dz, sx, sz }. Per component: angle = kx x + kz z + phase - omega t; amp = a / (1 + (k radius)^2); y += amp cos(angle); slope = -amp sin(angle); dx, dz += slope times unit direction; sx, sz += slope times k components.

## Implementation sequence

1. When generating the ocean spectrum on the CPU, keep the low-wavenumber components of the coarsest band.
2. For a floating object, sum those components at its position and time.
3. Damp each amplitude by the object's size so short waves average out.
4. Use the height and horizontal drift for position and the slopes for pitch and roll.
5. Scale the response with a swell setting and blend it out when the object leaves the water.

## Pitfalls and failure modes

Using a different random seed or time origin from the GPU ocean puts the boat out of step with the waves it sits on. Keeping too many components costs CPU time for detail the object cannot feel. Forgetting the horizontal drift makes objects slide against the surface where the GPU ocean displaces sideways. Very steep slopes give unrealistic roll; clamp them.

## Performance notes

A few dozen sine and cosine pairs per object per frame, and no GPU readback. No numbers were measured for this card.

## Test vectors

A single probe with a = 1, k = 1 and radius 0 gives y = 1 at angle 0. The same probe with radius 1 gives amplitude 0.5. Radius 3 reduces a k = 1 wave to a tenth of its height.

## Alternatives

Reading the displacement texture back asynchronously gives exact heights a frame or two late. Multi-point buoyancy samples several hull points and integrates forces for physical boats. Gerstner sums evaluated on both CPU and GPU avoid the FFT altogether.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ivanfioravanti/open-water-webgpu (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.

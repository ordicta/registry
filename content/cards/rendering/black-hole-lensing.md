---
id: rendering.black-hole-lensing
title: Ray-marched black hole with bent rays and an accretion disc
summary: March view rays through a bounding sphere, bend them towards the centre by an amount that falls with distance squared, gather a noisy rotating disc front to back, and turn rays that fall into the core black.
domain: rendering
tags:
  - ray-marching
  - gravitational-lensing
  - volumetric
  - accretion-disc
  - tsl
  - discovered-via-blueprintbin
status: draft
diagram:
  file: black-hole-lensing.svg
  alt: 'Outline of Ray-marched black hole with bent rays and an accretion disc. Left: the 6 steps of the implementation sequence in order, from "Draw a sphere around the black hole and start rays at its surface in local space" to "Blend the remaining transparency with the background and add bloom". Right: the implementation it describes: Singularity node material (MisterPrada/singularity). Bottom: the main cost note.'
references:
  - kind: code
    repo: MisterPrada/singularity
    commit: 51313b398583a84c9347470ce4b575e05739e302
    path: src/Experience/Worlds/MainWorld/BlackHole.js
    lines:
      - 34
      - 55
    sha256: 80a4287d08a99933a5408bfd43e48f4e22e754b9ce4edce2001b65fe24ce8b01
    licence: NOASSERTION
    note: uniforms in BlackHole.js
  - kind: code
    repo: MisterPrada/singularity
    commit: 51313b398583a84c9347470ce4b575e05739e302
    path: src/Experience/Worlds/MainWorld/BlackHole.js
    lines:
      - 98
      - 143
    sha256: 3f88f09d63aaa7df140b86d2eaef354fce5de8cc4ea084e9c42742152ba42f0f
    licence: NOASSERTION
    note: startCoords in BlackHole.js
  - kind: code
    repo: MisterPrada/singularity
    commit: 51313b398583a84c9347470ce4b575e05739e302
    path: src/Experience/Worlds/MainWorld/BlackHole.js
    lines:
      - 146
      - 198
    sha256: d3130ead3011b90a1476376a504fa9d0252e4caf203b36cc37cd2fc1ed48839b
    licence: NOASSERTION
    note: steerMag in BlackHole.js
  - kind: code
    repo: MisterPrada/singularity
    commit: 51313b398583a84c9347470ce4b575e05739e302
    path: src/Experience/Worlds/MainWorld/BlackHole.js
    lines:
      - 200
      - 238
    sha256: 6e0194e383998e289dd58bfa8a50c5ea0451fee78c5f1cde128b3bf2188465a4
    licence: NOASSERTION
    note: alphaAcc in BlackHole.js
implementations:
  - id: misterprada-singularity
    variant: Singularity node material
    repo: MisterPrada/singularity
    commit: 51313b398583a84c9347470ce4b575e05739e302
    tech: JavaScript
    licence: NOASSERTION
    summary: "Singularity builds the effect as a three.js node material on a sphere: 128 steps of 0.0071, a steering term of step times power over r squared faded out by distance, a disc band with thickness set by noise from a texture rotated by radius and time, a colour ramp from hot orange to black, and front-to-back compositing with the core forced opaque black."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: MisterPrada/singularity
        commit: 51313b398583a84c9347470ce4b575e05739e302
        path: src/Experience/Worlds/MainWorld/BlackHole.js
        lines:
          - 34
          - 55
        sha256: 80a4287d08a99933a5408bfd43e48f4e22e754b9ce4edce2001b65fe24ce8b01
        licence: NOASSERTION
        note: uniforms in BlackHole.js
      - kind: code
        repo: MisterPrada/singularity
        commit: 51313b398583a84c9347470ce4b575e05739e302
        path: src/Experience/Worlds/MainWorld/BlackHole.js
        lines:
          - 98
          - 143
        sha256: 3f88f09d63aaa7df140b86d2eaef354fce5de8cc4ea084e9c42742152ba42f0f
        licence: NOASSERTION
        note: startCoords in BlackHole.js
      - kind: code
        repo: MisterPrada/singularity
        commit: 51313b398583a84c9347470ce4b575e05739e302
        path: src/Experience/Worlds/MainWorld/BlackHole.js
        lines:
          - 146
          - 198
        sha256: d3130ead3011b90a1476376a504fa9d0252e4caf203b36cc37cd2fc1ed48839b
        licence: NOASSERTION
        note: steerMag in BlackHole.js
      - kind: code
        repo: MisterPrada/singularity
        commit: 51313b398583a84c9347470ce4b575e05739e302
        path: src/Experience/Worlds/MainWorld/BlackHole.js
        lines:
          - 200
          - 238
        sha256: 6e0194e383998e289dd58bfa8a50c5ea0451fee78c5f1cde128b3bf2188465a4
        licence: NOASSERTION
        note: alphaAcc in BlackHole.js
related:
  - rendering.sdf-sphere-tracing
  - atmosphere.volumetric-clouds
  - rendering.mip-chain-bloom
  - rendering.aces-filmic-tone-mapping
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A bounding sphere mesh, the camera position, a noise texture, and parameters for step count and size, bending power, core radius, disc thickness, colour ramp stops and emission strength.

## Reference mechanism

The black hole is drawn as a sphere whose fragment shader does the work. Each fragment starts a ray where the view ray enters the sphere, in the sphere's local space with the disc lying in the local xy plane. The loop runs a fixed number of iterations. Each iteration computes the distance r from the centre and a steering vector towards the centre whose size is the step length times a power factor divided by r squared, faded to zero near the sphere's edge so rays enter straight. The ray direction is nudged by that vector and renormalised, which makes rays passing close to the centre curve round it; the far side of the disc then appears above and below the hole, as in pictures of real lensing. The position advances by one step. At each sample the distance from the axis gives a rotating texture coordinate (the angle grows with radius and slowly with time, so inner parts appear to turn faster), and a noise sample from it perturbs the disc's thickness and brightness. Colour comes from a three-stop ramp on radius, from warm orange at the inner edge to dark red and black, multiplied by an emission factor. Opacity is high inside the thin band around z = 0 and falls off with radius. Samples are composited front to back: each new sample adds its colour weighted by the transparency still left. Inside the core radius the colour is black and the opacity is one, so rays that fall in end as the shadow. Whatever transparency remains at the end lets the background show through.

## Data contract

Uniforms: iterations 128, stepSize 0.0071, power 0.3, originRadius 0.13, width 0.03, noiseFactor 0.01, ramp colours and positions, rampEmission. Per step: steer = normalize(p) x step x power / r^2 x fade(r); dir = normalize(dir - steer); p += dir x step. Composite: colour = mix(colour, sample, (1 - alpha) x a); alpha = mix(alpha, 1, a).

## Implementation sequence

1. Draw a sphere around the black hole and start rays at its surface in local space.
2. March a fixed number of steps, bending the direction towards the centre by step x power / r^2.
3. Fade the bending near the sphere edge so the boundary is invisible.
4. Sample a disc band around z = 0 with rotating noise for thickness and brightness.
5. Composite front to back and force the core to opaque black.
6. Blend the remaining transparency with the background and add bloom.

## Pitfalls and failure modes

Too large a step lets rays jump across the core or the thin disc, giving holes and banding; add per-pixel jitter or more steps. Bending that does not fade at the sphere edge shows a visible seam. Rotating the texture at one rate for all radii makes the disc look like a rigid plate. This is an artistic approximation of lensing, not a geodesic integration, so photon ring sizes are not physically exact.

## Performance notes

128 texture samples per covered pixel; cost scales with the screen area of the sphere. No numbers were measured for this card.

## Test vectors

With power 0.3 and step 0.0071, a ray at r = 0.5 is nudged by about 0.0085 per step and at r = 0.2 by about 0.053. A ray aimed at the centre reaches the core and returns black. A ray passing well outside r = 1 is unchanged.

## Alternatives

Integrating null geodesics of the Schwarzschild metric gives physically correct images at higher cost. A precomputed deflection lookup by impact parameter warps a background cheaply. A screen-space distortion around a sprite is the cheapest trick.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: MisterPrada/singularity (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.

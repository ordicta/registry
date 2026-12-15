---
id: procedural.curl-noise
title: Curl noise for swirling particle motion without clumping
summary: Get smoke-like swirling particle motion without a fluid simulation by taking the curl of smooth noise used as a potential, which gives a velocity field with no sources or sinks, so particles circulate instead of clumping.
domain: procedural
tags:
  - noise
  - curl-noise
  - particles
  - vector-field
  - turbulence
status: draft
diagram:
  file: curl-noise.svg
  alt: "Two square panels of the same smooth potential field, drawn as faint contour shading. Left, arrows follow the gradient of the field and point downhill towards a few spots, and orange particle dots that started on an even grid have bunched together where the arrows converge. Right, arrows follow the curl of the same field: they run along the contour lines, circling the highs and lows, and the particle dots that started on the same grid stay spread out. Below, the 3D curl formula. Right, the steps of Godot's turbulence code."
demo:
  id: curlnoise
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/resources/particle_process_material.cpp
    lines:
      - 475
      - 499
    sha256: 711eea0d5ecc7bff61a927411499dc45326305c33a8b16f0d4308a981c0803c5
    licence: MIT
    note: Generated shader code - three noise values from one 4D noise at large offsets in the fourth coordinate, then the curl by central differences on x, y and z, normalised to a unit direction.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/resources/particle_process_material.cpp
    lines:
      - 502
      - 508
    sha256: 370eb56fbc9af2d08277cba93de805d6dcf907a8cd38a32fc4ef3a5cae3e99a0
    licence: MIT
    note: The particle position is scaled by the noise scale and offset by time in all four coordinates, so the field drifts and evolves; strength above 1 widens the difference step.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/resources/particle_process_material.cpp
    lines:
      - 1131
      - 1152
    sha256: c3e7a456eaf3cb7b943629374beb2ad12bdaad1424ec72631eed175c97e44217
    licence: MIT
    note: Each frame the particle's velocity is turned towards the curl direction while keeping its speed, by a per-particle influence that can follow a curve over the particle's life.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/resources/particle_process_material.cpp
    lines:
      - 2092
      - 2100
    sha256: 2e764f1ecab088bd8fa4774912616cadf7f5d7ffb60eaae775e99dc002e9ef33
    licence: MIT
    note: The editor's noise scale slider is remapped through a fourth-root curve before it reaches the shader.
  - kind: doc
    title: Robert Bridson, Jim Hourihan and Marcus Nordenstam, Curl-Noise for Procedural Fluid Flow (SIGGRAPH 2007)
    url: https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph2007-curlnoise.pdf
related:
  - procedural.noise-simplex
  - procedural.fractal-noise
  - rendering.particle-system-emitters
  - physics.stable-fluids
  - water.flow-maps
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Moving particles straight along a noise gradient, or along random noise vectors, looks wrong: the field has places where everything flows in and nothing flows out, so particles bunch up into lines and clumps. Real smoke and water are close to incompressible: as much flows out of any small region as flows in. Curl noise builds a field with that property from ordinary smooth noise. Inputs: a smooth noise function (Perlin, simplex or similar), a length scale, a time offset for animation and, optionally, distances to obstacles.

## Reference mechanism

Bridson, Hourihan and Nordenstam's 2007 paper takes a potential field psi built from noise and uses its curl as the velocity. A vector calculus identity says the divergence of a curl is always zero, so the velocity has no sources or sinks. In 2D the potential is one noise value and the velocity is the gradient rotated by 90 degrees, so particles move along the contour lines of the noise rather than downhill. In 3D the potential needs three components; the paper notes these can be the same noise function sampled at large offsets. It evaluates the derivatives with small finite differences. To make flow slide around a solid object, the paper multiplies the potential by a smooth ramp of distance to the surface (ramp(r) = 15/8 r - 10/8 r^3 + 3/8 r^5 inside -1..1), which makes the boundary a contour of the potential. Multiplying the potential, not the velocity, by a strength map keeps the field divergence-free.

Godot's particle process material uses this for its turbulence option. The generated shader defines a 4D gradient noise, then a function that returns three noise values by sampling at the position and at large positive and negative offsets in the fourth coordinate. The curl function samples those three values at plus and minus a small step along x, y and z and forms the three curl components from the differences (each component is one partial derivative of one potential minus another), then normalises the result. The particle position is scaled by the noise scale and offset by time times a speed vector, so the field drifts. In the velocity update, the particle's velocity is blended towards the curl direction times its current speed, by a per-particle influence (random between a minimum and a maximum, optionally scaled by a curve over the particle's life).

## Data contract

In: position p (3D), time t, noise scale s, speed vector, step e. N(q) returns three uncorrelated noise values. Curl: v = (dNz/dy - dNy/dz, dNx/dz - dNz/dx, dNy/dx - dNx/dy), each derivative a central difference over 2e (Godot leaves out the division because it normalises). Out: a direction (Godot) or a velocity (the paper) at p.

## Implementation sequence

1. Choose a smooth noise and a length scale for the swirls.
2. For 3D, make three potentials by sampling the same noise at three large, fixed offsets.
3. Optionally multiply the potentials by a strength map and by the distance ramp near obstacles.
4. Take the curl with central differences (or analytic derivatives if the noise provides them).
5. Add a time offset to the noise coordinate so the field evolves.
6. Move particles with the field, either as their velocity or by steering their existing velocity towards it.

## Pitfalls and failure modes

Only the raw curl is divergence-free. Normalising it to a unit direction, as Godot does, or multiplying the velocity by a mask afterwards, brings divergence back (see the test vectors); the paper modulates the potential instead. The finite difference step must be small compared with the noise feature size but not so small that single-precision rounding dominates; the paper used a step 10^-4 of the domain size. Using three unrelated noise functions is fine; using one noise value for all three components gives a curl whose three parts always sum to zero, so particles can never move along the (1, 1, 1) diagonal. The time offset changes the field everywhere at once, so very fast evolution looks like flicker rather than flow. With the distance ramp in 3D the obstacle normal can jump across the middle of a shape, which the paper handles by falling back to the simpler 2D-style ramp near sharp edges.

## Performance notes

A 3D curl by central differences costs six evaluations of the three-value noise, eighteen noise calls per particle per step in Godot's form, which is why it runs in the particle compute shader rather than on the CPU. Noise that returns its analytic derivatives can cut this to three calls that each also return a gradient. No timings were taken for this card.

## Test vectors

JavaScript port of Godot's noise and curl (without the final normalisation), run on 15 Dec 2026 at 200 random points in a 10 x 10 x 10 box with step 0.001, divergence measured by central differences over 0.01. Mean absolute divergence divided by mean speed: 0.0007 per unit length for the curl field, against 4.5 for the gradient of the same noise. After normalising both to unit length, as Godot does, the mean absolute divergence is 1.49 for the curl field and 4.16 for the gradient field. At p = (1.5, 2.25, 0.75), time 0, the normalised curl direction is (0.6854, 0.5348, -0.4942).

## Alternatives

A real fluid solve (stable fluids on a grid, or particle fluids), which reacts to forces but costs far more. Plain noise vectors or noise gradients, which are cheaper but make particles clump. Precomputed vector field textures authored in a tool and sampled by particles. Vortex particles or other procedural flow primitives added to the curl potential, which the paper also describes.

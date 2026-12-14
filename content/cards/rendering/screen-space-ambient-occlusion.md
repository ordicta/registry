---
id: rendering.screen-space-ambient-occlusion
title: Screen-space ambient occlusion (SSAO)
summary: Darken creases, corners and contact points by checking, for each pixel, how many nearby sample points in a small hemisphere are hidden behind the depth buffer.
domain: rendering
tags:
  - ambient-occlusion
  - post-processing
  - depth-buffer
  - hemisphere-kernel
  - g-buffer
status: draft
diagram:
  file: screen-space-ambient-occlusion.svg
  alt: Side view of a floor meeting a wall, with one pixel on the floor near the corner. A half-dome of sample points sits on the pixel, turned to follow the surface normal. Samples that end up inside the wall, behind what the depth buffer shows, are marked as blocked; the rest are open. Below, the steps run from depth and normal, through the rotated kernel, projecting each sample to the screen and comparing depths with a range check, to the blocked fraction, a blur and the final darkening.
demo:
  id: ssao
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/shaders/SSAOShader.js
    lines:
      - 164
      - 196
    sha256: 37bda605fc2a7f6b0fd82a3b5daa6ed8480a17834de18678002478a4b1f19c53
    licence: MIT
    note: Per pixel, turns the kernel into a frame built from the normal and a tiled random vector, projects each sample to the screen, reads the stored depth and counts it as blocked only if the depth gap is between minDistance and maxDistance. Output is 1 minus the blocked fraction.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/postprocessing/SSAOPass.js
    lines:
      - 441
      - 458
    sha256: af34816a44cd41d00e7860589fad31d8339701e40dc65d8ca93c2640c83f7eb2
    licence: MIT
    note: Builds the sample kernel once. Random directions in the upper half (z from 0 to 1), normalised, then scaled by lerp(0.1, 1, (i / n) squared) so more samples sit close to the pixel.
  - kind: doc
    title: John Chapman, SSAO Tutorial (2013)
    url: https://john-chapman-graphics.blogspot.com/2013/01/ssao-tutorial.html
related:
  - voxels.voxel-ambient-occlusion
  - lighting.ddgi-probes
  - rendering.temporal-antialiasing
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A depth buffer and per-pixel normals from the main pass (a G-buffer or a normal pre-pass), the camera's projection matrix and near and far planes, and a small tiled noise texture. Chapman's tutorial sets out the method used here: a normal-oriented hemisphere of samples instead of a full sphere, so flat surfaces do not darken themselves.

## Reference mechanism

Once at start-up, the cited three.js pass builds a kernel of n sample vectors in a unit half-dome (z up), and scales sample i by lerp(0.1, 1, (i / n)²) so most samples sit near the centre, where nearby geometry matters most.

Per pixel, the shader rebuilds the view-space position from depth, reads the normal, and makes a tangent frame from the normal and a random vector read from a 4 × 4 noise tile. Rotating the kernel by this frame turns the dome to follow the surface and varies it from pixel to pixel. Each sample point is the pixel position plus the rotated vector times kernelRadius. It is projected to the screen, the stored depth at that spot is read, and the sample counts as blocked if the sample lies behind the stored surface by more than minDistance and less than maxDistance. The upper limit stops a far-away background object from darkening a pixel at a silhouette. Occlusion is the blocked fraction, and the output is 1 minus that. The noisy result is then blurred, which three.js does in a separate pass.

## Data contract

In: depth (and linear depth helpers), view-space normals, projection matrix, kernel (n vec3), noise tile, radius and range limits. Out: one channel, 1 = open, 0 = fully blocked, used to scale ambient or indirect light only, not direct light.

## Implementation sequence

1. Render depth and normals.
2. Build the kernel once (16 to 64 samples) and a small random rotation tile.
3. Run the SSAO pass at full or half resolution.
4. Blur it with a small depth-aware blur to remove the noise-tile pattern.
5. Multiply ambient and indirect lighting by the result.

## Pitfalls and failure modes

Without the range check, dark halos appear around objects in front of distant backgrounds. A kernel radius in the wrong units (it is in view space) makes the effect vanish or smear across the scene. Too few samples without a blur shows the 4 × 4 noise pattern. It only sees what is on screen, so occlusion from off-screen or hidden objects is missing and changes as the camera turns. Applying it to direct sunlight looks wrong; it is meant for ambient light.

## Performance notes

Cost is n texture reads per pixel plus the blur, so sample count and resolution are the main levers; half resolution with a depth-aware upsample is common. No measured numbers were taken for this card.

## Test vectors

A flat floor with nothing nearby: output 1 everywhere (the half-dome never goes below the surface). The inside corner where floor meets wall: noticeably below 1. A sphere floating far in front of a wall: no dark ring on the wall, because the depth gap is larger than maxDistance.

## Alternatives

Horizon-based AO (HBAO) and ground-truth AO (GTAO) march along screen directions and give better-shaped results for similar cost. Baked or voxel AO for static or voxel worlds. Ray-traced AO where hardware allows.

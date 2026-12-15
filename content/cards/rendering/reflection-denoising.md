---
id: rendering.reflection-denoising
title: Cleaning up noisy ray-traced reflections with hit-point reprojection and clamps
summary: Reproject last frame's reflection through the reflected hit point instead of the surface, clamp history to the current neighbourhood's mean and spread, blend by a sample count, then smooth with a few depth- and normal-weighted taps.
domain: rendering
tags:
  - reflections
  - denoising
  - temporal
  - ray-tracing
  - reprojection
  - variance-clamp
  - discovered-via-blueprintbin
status: draft
diagram:
  file: reflection-denoising.svg
  alt: 'Outline of Cleaning up noisy ray-traced reflections with hit-point reprojection and clamps. Left: the 6 steps of the implementation sequence in order, from "Store the length of each reflection ray when tracing" to "Run a spatial pass with a rotated tap pattern, weighting by depth and normal similarity and using fewer taps where the history is long". Right: the implementation it describes: Kajiya reflection filters (EmbarkStudios/kajiya). Bottom: the main cost note.'
references:
  - kind: code
    repo: EmbarkStudios/kajiya
    commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
    path: assets/shaders/rtr/temporal_filter.hlsl
    lines:
      - 48
      - 68
    sha256: 4d1a44a24ae18ec10c7682a5c2ababe0c91b47c3330707f59824b1bfaacb7a41
    licence: Apache-2.0
    note: hit_prev_uv in temporal_filter.hlsl
  - kind: code
    repo: EmbarkStudios/kajiya
    commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
    path: assets/shaders/rtr/temporal_filter.hlsl
    lines:
      - 129
      - 164
    sha256: 91d8bacfcec024b196c329ca588be85fa74f6561033b9d29a1b6d74421a4acb9
    licence: Apache-2.0
    note: n_deviations in temporal_filter.hlsl
  - kind: code
    repo: EmbarkStudios/kajiya
    commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
    path: assets/shaders/rtr/temporal_filter.hlsl
    lines:
      - 179
      - 207
    sha256: 8098af4b11a9fda74f85e258c5597bab8cf9a9aec88f39422526d25de2816d28
    licence: Apache-2.0
    note: h0_score in temporal_filter.hlsl
  - kind: code
    repo: EmbarkStudios/kajiya
    commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
    path: assets/shaders/rtr/temporal_filter.hlsl
    lines:
      - 237
      - 257
    sha256: a1cd022ed95e671c8b58e52b3bc171984121bfa66263f5689d669818aba4536f
    licence: Apache-2.0
    note: max_sample_count in temporal_filter.hlsl
  - kind: code
    repo: EmbarkStudios/kajiya
    commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
    path: assets/shaders/rtr/spatial_cleanup.hlsl
    lines:
      - 33
      - 64
    sha256: c1e46b67f4c4febbf599c007b65eeb8982b2c6358df0385ce297182f3b0c8f80
    licence: Apache-2.0
    note: kernel_scale in spatial_cleanup.hlsl
implementations:
  - id: embarkstudios-kajiya
    variant: Kajiya reflection filters
    repo: EmbarkStudios/kajiya
    commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
    tech: HLSL
    licence: Apache-2.0
    summary: A temporal filter finds where the reflected hit point was last frame, optionally mixes it with plain surface reprojection by roughness and parallax, clamps history to a 3 by 3 mean plus or minus a few deviations and blends with a rate set by a capped sample count; a spatial pass then averages a few rotated taps weighted by depth and normal similarity.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: EmbarkStudios/kajiya
        commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
        path: assets/shaders/rtr/temporal_filter.hlsl
        lines:
          - 48
          - 68
        sha256: 4d1a44a24ae18ec10c7682a5c2ababe0c91b47c3330707f59824b1bfaacb7a41
        licence: Apache-2.0
        note: hit_prev_uv in temporal_filter.hlsl
      - kind: code
        repo: EmbarkStudios/kajiya
        commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
        path: assets/shaders/rtr/temporal_filter.hlsl
        lines:
          - 129
          - 164
        sha256: 91d8bacfcec024b196c329ca588be85fa74f6561033b9d29a1b6d74421a4acb9
        licence: Apache-2.0
        note: n_deviations in temporal_filter.hlsl
      - kind: code
        repo: EmbarkStudios/kajiya
        commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
        path: assets/shaders/rtr/temporal_filter.hlsl
        lines:
          - 179
          - 207
        sha256: 8098af4b11a9fda74f85e258c5597bab8cf9a9aec88f39422526d25de2816d28
        licence: Apache-2.0
        note: h0_score in temporal_filter.hlsl
      - kind: code
        repo: EmbarkStudios/kajiya
        commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
        path: assets/shaders/rtr/temporal_filter.hlsl
        lines:
          - 237
          - 257
        sha256: a1cd022ed95e671c8b58e52b3bc171984121bfa66263f5689d669818aba4536f
        licence: Apache-2.0
        note: max_sample_count in temporal_filter.hlsl
      - kind: code
        repo: EmbarkStudios/kajiya
        commit: 9fdec0f074f9f822d395f9cfd041b58749e32303
        path: assets/shaders/rtr/spatial_cleanup.hlsl
        lines:
          - 33
          - 64
        sha256: c1e46b67f4c4febbf599c007b65eeb8982b2c6358df0385ce297182f3b0c8f80
        licence: Apache-2.0
        note: kernel_scale in spatial_cleanup.hlsl
    archived: true
related:
  - rendering.temporal-antialiasing
  - rendering.screen-space-reflections
  - lighting.restir
  - lighting.ddgi-probes
  - rendering.upscaling-reactive-mask
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The ray tracing itself. The denoiser only filters its noisy output."
  - "Other passes' history buffers, such as TAA. Reflections keep their own history."
---

## Inputs and assumptions

A noisy reflection image (one or two rays per pixel), depth, geometric normals, a G-buffer with roughness, a per-pixel reflected ray length, last frame's filtered result with its sample count in the alpha channel, and the matrices that map this frame's clip space to the previous frame's. Optionally an invalidity signal from the light sampler that says how much a pixel's lighting changed.

## Reference mechanism

A mirror image moves differently from the surface that shows it, so reusing last frame's result at the surface's old position smears reflections when the camera moves. The temporal filter therefore finds two places to read history. The first is the ordinary one: the surface point's position in the previous frame. The second reconstructs the reflected hit point, the surface point plus the view ray direction times the stored reflection ray length, and projects that through the clip-space-to-previous-clip matrix; for a smooth mirror that hit point is what the eye is actually seeing. Both histories are tested for validity. A weight favours direct reprojection as roughness rises (rough surfaces look the same from nearby positions) but not under strong parallax, and favours the hit-point history at low roughness unless the direct history is clearly closer to the new frame's average. The chosen history is clamped: the 3 by 3 neighbourhood of the current noisy frame gives a weighted mean and standard deviation (weights fall off steeply with depth difference), and the history colour is limited to the mean plus or minus a number of deviations, about two when the reprojection was valid and a little over one otherwise, tighter still when the light sampler reports the pixel's lighting changed. Clamping removes ghosts of things that are no longer there. The final colour is a blend of the clamped history and the new frame with weight one over one plus the sample count, where the count is the history's stored count scaled by how good the reprojection scores were, capped at 16; the new count is that count plus one, so a pixel needs about sixteen frames to settle. A spatial pass follows. It takes between a few and eight samples from a rotated pattern (fewer taps when the pixel already has many history samples, wider spacing when it has under four), weights each by exponentials of the depth difference relative to the centre and by the cube of the dot product of normals, and averages them. The filter radius comes from the projected size of a unit distance at that depth, a stand-in for the true reflection lobe, which the code itself notes as a limitation.

## Data contract

Inputs per pixel: noisy colour, depth, normal, roughness, reflection ray length, previous result (rgb) with sample count (a). Reprojection: hitPrevUv = project(clipToPrevClip * viewToClip * (surface + rayDir * rayLength)). Clamp: colour in [mean - n * dev, mean + n * dev]. Blend: result = lerp(history, current, 1 / (1 + min(16, count))). Output: filtered colour and count + 1.

## Implementation sequence

1. Store the length of each reflection ray when tracing.
2. Reproject two ways: through the surface point and through the reflected hit point.
3. Score each history by roughness, parallax and how close it is to the current frame's mean, and zero it when invalid.
4. Compute the 3 by 3 weighted mean and deviation of the noisy frame; clamp the history to mean plus or minus n deviations.
5. Blend with weight 1 / (1 + min(16, count)) and write count + 1 in alpha.
6. Run a spatial pass with a rotated tap pattern, weighting by depth and normal similarity and using fewer taps where the history is long.
7. Feed the result back as next frame's history.

## Pitfalls and failure modes

Reprojecting only through the surface point leaves mirror images dragging behind motion; using only the hit point breaks on rough surfaces where the ray length is not meaningful. A clamp that is too loose lets ghosts survive and one that is too tight turns the image into the noisy sample. Tap weights without a depth term bleed reflections across silhouette edges. Letting the sample count grow without a cap makes the image slow to react to lighting changes. A shared spatial pattern for all pixels shows as a repeating texture; rotate it per pixel in a quad and per frame.

## Performance notes

All passes are fixed cost per pixel: nine reads for the neighbourhood, two history reads and a handful of taps for the spatial pass. The choice of cap and clamp width decides the trade between noise and lag. No timings were measured for this card.

## Test vectors

A pixel with stored count 3 and a good reprojection blends the new frame in with weight 1 / (1 + 3) = 0.25 and stores count 4. At the cap of 16 the weight is 1 / 17 = 0.059. A neighbourhood with mean 0.5 and deviation 0.1 and n = 2 clamps a history value of 0.9 to 0.7. Spatial taps for a pixel with 8 or more history samples: 8 - 4 = 4 samples (not fewer than the minimum quarter).

## Alternatives

Learned denoisers can reconstruct more from fewer rays but need training data and a runtime. Screen-space reflections avoid ray tracing but lack off-screen content. Pre-filtering a probe or cube map is stable but cannot show moving objects accurately. A plain exponential average is the cheapest option and smears under camera motion.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: EmbarkStudios/kajiya (Apache-2.0), read at the pinned commits above. This card is the registry's own description of that code.

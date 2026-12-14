---
id: rendering.screen-space-reflections
title: Screen-space reflections
summary: Make shiny floors and water reflect the scene by marching each reflected ray across the depth buffer that was already drawn, and reusing the colour of the pixel it hits.
domain: rendering
tags:
  - screen-space-reflections
  - ssr
  - ray-marching
  - depth-buffer
  - reflections
  - post-processing
status: draft
diagram:
  file: screen-space-reflections.svg
  alt: A side view of a camera looking at a shiny floor with a box standing on it. A view ray hits the floor and bounces up as a reflected ray. The reflected ray is cut into equal steps; each step is compared with the depth buffer, drawn as a stepped height line. The first step that lands behind the stored depth is ringed, and a few smaller bisection steps narrow it down before the colour already on screen at that point is reused. A side panel notes that anything off screen or hidden cannot be reflected, so the result fades to an environment map.
demo:
  id: ssr
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/ssr/raymarch.wesl
    lines:
      - 117
      - 194
    sha256: c0f195f0f4bf9e3986863848384004f4dc5966ed568f96baedea1723091a9729
    licence: MIT OR Apache-2.0
    note: The linear part of the search. Steps are spread along the ray (optionally bunched by an exponent and shifted by a jitter); it stops at the first step whose distance to the depth surface goes negative.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/ssr/raymarch.wesl
    lines:
      - 197
      - 245
    sha256: 7c936c31b67a7d6191e6d13b651ae4c64ac03ba62d0c9d2f8964254b5dd0edfe
    licence: MIT OR Apache-2.0
    note: Refining a hit. Bisection halves the bracket between the last miss and the first hit; one optional secant step is kept only if it lands clearly closer to the surface.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/ssr/raymarch.wesl
    lines:
      - 281
      - 331
    sha256: 754a2488ac962952ce2ea572a76fc9a0731cb5ad43b62dbe2db94d65469a78c2
    licence: MIT OR Apache-2.0
    note: The distance test. It reads the depth buffer both filtered and unfiltered and only counts a hit when the ray is behind both, which the comment says fixes both false hits and missed hits; it also records how deep the ray went.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/ssr/raymarch.wesl
    lines:
      - 520
      - 560
    sha256: 43133952c304c10d46c47788c54f7471cc7af9c55d3d1aa724b0a22d61ce10fe
    licence: MIT OR Apache-2.0
    note: Step count is the smaller of the setting and the ray's length in pixels (at least 2); a hit is rejected if the ray went further behind the surface than the assumed thickness.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/ssr.wesl
    lines:
      - 102
      - 124
    sha256: 193754c41f32fd3cdf8f1855c903249a78dd173d65c13c1159ce6d87ed5f2595
    licence: MIT OR Apache-2.0
    note: One reflection sample. Start the march at the pixel, aim it along the reflected direction, and on a hit read the colour texture at the hit's screen position; on a miss report full occlusion so the environment map is used.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/ssr.wesl
    lines:
      - 149
      - 191
    sha256: 5c17c5d99a5a584e82324af1c3a77b56e1047f5b30ef1bd8585c666db086a279
    licence: MIT OR Apache-2.0
    note: Skipping and fading. Surfaces outside a roughness range are left alone; reflections fade in and out with smoothstep over roughness and near the screen edges.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/ssr/mod.rs
    lines:
      - 225
      - 242
    sha256: f85b089433dd62b313af3da5098127d5a8dac8192ddaaff44e36c18a88479629
    licence: MIT OR Apache-2.0
    note: "Default settings: roughness fade-in 0.08 to 0.12, fade-out 0.55 to 0.6, 10 linear steps, 5 bisection steps, secant on, thickness 0.25, exponent 1.0, no edge fade."
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/ssr/mod.rs
    lines:
      - 52
      - 77
    sha256: 8ec4eaa76b184bb616af7355c91ba6c9380caa32cdacb586eb4fbe2fc598d6ea
    licence: MIT OR Apache-2.0
    note: Documented limits. Bevy's version needs deferred rendering and a depth prepass, only reflects what is on screen, and is not supported on WebGL 2.
  - kind: doc
    title: McGuire and Mara, Efficient GPU Screen-Space Ray Tracing (JCGT 2014)
    url: https://jcgt.org/published/0003/04/04/
  - kind: doc
    title: Lettier, 3D Game Shaders for Beginners, Screen Space Reflection
    url: https://lettier.github.io/3d-game-shaders-for-beginners/screen-space-reflection.html
related:
  - rendering.pbr-brdf
  - rendering.screen-space-ambient-occlusion
  - rendering.temporal-antialiasing
  - rendering.parallax-occlusion-mapping
  - voxels.dda-grid-traversal
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A finished depth buffer and colour image for the current frame (or the previous one), plus each pixel's normal and roughness, usually from a deferred G-buffer (a set of screen-sized images that store surface data per pixel). The camera's projection matrices. Reflections can only show things that are already on screen and facing the camera; everything else needs a fallback such as an environment map or reflection probe.

## Reference mechanism

The idea, as McGuire and Mara put it, is ray tracing against the depth buffer instead of against the real scene. For each shiny pixel, work out the reflected direction from the view direction and the normal, then walk along that ray in screen space. At each step, compare the ray's depth with the depth stored in the buffer at that screen position. When the ray goes behind the stored surface, it has hit something, and the colour already drawn at that pixel is the reflection. Their paper steps one pixel at a time with a line-drawing algorithm (perspective-correct DDA) so no pixel is skipped or sampled twice. Lettier's tutorial does a rough first pass that skips pixels according to a resolution setting, then a refinement pass that keeps moving halfway between the last miss and the last hit.

Bevy's version (ported from a shader by Tomasz Stachowiak) projects the reflected ray into clip space and searches it in three stages. A linear search takes a set number of steps along the ray, but never more than the ray's length in pixels and never fewer than two. Steps can be jittered per pixel and bunched toward the start with an exponent. The search stops at the first step where the ray is behind the depth surface. Bisection then halves the gap between the last miss and the first hit several times, and one secant step (a straight-line guess between the two distances) is kept only if it lands much closer to the surface. The distance test reads the depth buffer twice, once filtered and once unfiltered, and only reports "behind" when the ray is behind both; the code comment explains that each reading alone causes false hits or missed hits near edges. Because a depth buffer has no thickness, the code assumes every surface is a slab of a set thickness, and rejects a hit if the ray went deeper than that.

On a hit, Bevy reads the colour texture at the hit position. On a miss it returns full occlusion so the environment map's reflection is used instead. The final reflection is blended by a fade factor: surfaces smoother than a low roughness or rougher than a high roughness are skipped, with smooth transitions in between, and an optional fade near the screen edges hides rays that leave the picture.

## Data contract

In: depth buffer (and its size), colour buffer, per-pixel normal, roughness and world position, camera matrices, settings (linear steps, bisection steps, secant on or off, thickness, step exponent, roughness range, edge fade). Out: per pixel, a reflected colour plus a value saying how much of the fallback environment reflection to keep.

## Implementation sequence

1. Render depth and a G-buffer (normal, roughness), then lighting, so a colour image exists.
2. In a full-screen pass, skip pixels whose roughness is outside the range you want reflections on.
3. Build the reflected ray from the view direction and the normal, and project its start and end into screen space.
4. March it: a short linear search, then bisection, then an optional secant step.
5. Compare against both filtered and unfiltered depth, and reject hits that went deeper than the thickness.
6. On a hit, read the colour at the hit position; on a miss, fall back to the environment map.
7. Fade by roughness and screen-edge distance, then add the result to the specular lighting.
8. Add per-pixel jitter and let temporal anti-aliasing smooth the noise.

## Pitfalls and failure modes

Anything off screen, behind the camera or hidden behind another object cannot appear, so reflections vanish as objects leave the view; Bevy's documentation says this outright and suggests light probes with environment maps for those cases. Rays that leave the screen edge cut off abruptly unless faded. Too few steps miss thin objects, which is why the step count is capped by ray length in pixels rather than fixed. The assumed thickness is a guess: too small and rays slip behind objects, too large and objects look like they extend backwards. Rough surfaces need many rays per pixel or a blur, so implementations limit reflections to fairly smooth surfaces. Bevy's version currently needs deferred rendering and is not supported on WebGL 2.

## Performance notes

Cost is a handful of depth reads per step per pixel (two per step in Bevy's version), for up to the linear step count plus the bisection steps. McGuire and Mara report reflections in ripply water at 2 ms at 1080p on a GeForce 650M for their method. No measurements were taken for this card. Running at half resolution and skipping rough or non-reflective pixels are the usual savings.

## Test vectors

Step positions with Bevy's defaults (10 linear steps, exponent 1.0) and a jitter of 0.5: t = (i + 0.5) / 10, so 0.05, 0.15, ... 0.95 along the ray. A ray only 6 pixels long gets min(10, 6) = 6 steps; a 300-pixel ray gets 10. Five bisection steps narrow the hit to 1/32 of one linear step. Roughness fade with the defaults: a roughness of 0.10 gives smoothstep(0.08, 0.12, 0.10) = 0.5; a roughness of 0.575 gives 1 - smoothstep(0.55, 0.6, 0.575) = 0.5; 0.3 gives full strength.

## Alternatives

Reflection probes or environment maps (cheap, cover everything, but static and not aligned with nearby objects). Planar reflections, which render the scene a second time mirrored (exact, but only for one flat plane). Hardware ray-traced reflections, which see off-screen objects. Hi-Z tracing, which steps through a depth pyramid to take bigger safe steps. Many engines mix screen-space reflections with probes as the fallback.

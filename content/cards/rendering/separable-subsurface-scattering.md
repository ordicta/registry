---
id: rendering.separable-subsurface-scattering
title: Screen-space subsurface scattering
summary: Fake light travelling under the surface of skin, wax or marble by blurring only the diffuse lighting of those pixels in two 1D passes on screen, with wider blur for red than for blue and a blur width that shrinks with distance.
domain: rendering
tags:
  - subsurface-scattering
  - skin
  - post-process
  - separable-blur
  - translucency
status: draft
diagram:
  file: separable-subsurface-scattering.svg
  alt: "Left top, a lit skin-coloured strip with a hard shadow edge, before and after the blur: after it, red light bleeds furthest into the shadow, green less and blue least, giving the soft reddish edge typical of skin. Left bottom, the two passes: a horizontal 1D blur writes to an intermediate image, then a vertical 1D blur writes back; samples sit at offsets that bunch near the centre (3 times (i/12) squared) on both sides, and the step shrinks with distance from the camera. A sample on a pixel without subsurface scattering stops the walk. Right, the steps Godot follows."
demo:
  id: sss
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/effects/subsurface_scattering.glsl
    lines:
      - 9
      - 42
    sha256: 63d54a63836711ac5fd428ceed5203fc32963d48a895b6bd80318bcacad6673d
    licence: MIT
    note: The highest-quality kernel - 13 entries used on both sides (25 samples); each entry is a weight and an offset, offsets run 0 to 3 as 3 (i/12)^2, and the skin variant has separate red, green and blue weights, with red falling off slowest. 17- and 11-sample versions follow the same pattern.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/effects/subsurface_scattering.glsl
    lines:
      - 109
      - 131
    sha256: 5d083a6923513f569bdea5e185678b20cb3306c662b2df38e1ba91cab17185e3
    licence: MIT
    note: do_filter - walk outwards along the step, sampling the diffuse colour; stop at the first sample whose alpha (SSS strength) is zero, otherwise add colour times weight (per channel for skin) and add the weight to the divisor.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/effects/subsurface_scattering.glsl
    lines:
      - 143
      - 185
    sha256: e4c2637ebd6085dd152cc817fbb4ec3f9595d007ca8e96918d46d26491a641d8
    licence: MIT
    note: main - read the SSS strength from alpha (negative means skin), linearise depth, choose the step from a fixed scale or unit size / depth (mixed by the depth scale setting), multiply by strength and divide by 3, filter both directions, and divide by the summed weights.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/effects/ss_effects.cpp
    lines:
      - 1912
      - 1914
    sha256: f747086982257deb9f589776b089a008ae3e253b9202745e4cd6c68dfb581ec0
    licence: MIT
    note: unit_size is how big one world unit looks on screen at depth 1, taken from the projection matrix, so the blur can be sized in world units.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/effects/ss_effects.cpp
    lines:
      - 1938
      - 1961
    sha256: 0f32b11f59d9c4f3f29511794bb535e672be62beeee5854607853773a19df338
    licence: MIT
    note: "The pass runs twice: horizontal from the diffuse buffer into an intermediate texture, then vertical from the intermediate back into the diffuse buffer, with a barrier between."
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/forward_clustered/scene_forward_clustered.glsl
    lines:
      - 3164
      - 3167
    sha256: 334b121b172cdea5289937470b3427321fef7f94089b0ab04c183e229e253a96
    licence: MIT
    note: The forward shader writes diffuse plus ambient lighting with the SSS strength in alpha, negated for skin mode; specular goes to a separate buffer so it stays sharp.
  - kind: doc
    title: Jorge Jimenez et al., Separable Subsurface Scattering (Computer Graphics Forum, 2015)
    url: https://www.iryoku.com/separable-sss/
  - kind: doc
    title: Eugene d'Eon and David Luebke, Advanced Techniques for Realistic Real-Time Skin Rendering (GPU Gems 3, chapter 14)
    url: https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-14-advanced-techniques-realistic-real-time-skin
  - kind: doc
    title: Godot documentation, Standard Material 3D (subsurface scattering)
    url: https://docs.godotengine.org/en/stable/tutorials/3d/standard_material_3d.html
related:
  - rendering.pbr-brdf
  - rendering.depth-aware-bilateral-upsampling
  - rendering.dual-kawase-blur
  - rendering.screen-space-ambient-occlusion
  - rendering.visibility-buffer
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

In skin, wax, marble or leaves, light does not bounce straight off the surface: some of it goes in, scatters around under the surface and comes out a short distance away. That softens lighting, especially at shadow edges, and because red light travels further in skin than green or blue, the soft edges look reddish. Simulating this per light is expensive. The screen-space shortcut renders the scene normally, then blurs the diffuse lighting of the pixels marked as translucent, using a blur shaped like the measured spread of light in the material. Inputs: a diffuse lighting buffer with a per-pixel scattering strength, a separate specular buffer (specular reflection happens at the surface, so it must not be blurred), the depth buffer, the camera's near and far planes and projection, and a blur width setting.

## Reference mechanism

Jimenez and colleagues showed that the spread of light in skin can be approximated well by a separable kernel, one that can be applied as a horizontal 1D blur followed by a vertical one, so the effect costs two passes instead of several. Earlier real-time work (d'Eon and Luebke in GPU Gems 3) built the profile from a sum of Gaussians and needed more passes.

Godot implements the two-pass version as a compute shader. The forward pass writes diffuse plus ambient light into one buffer with the material's scattering strength in alpha, made negative when the material is in skin mode, and writes specular light to another buffer. The effect then runs the same shader twice, horizontally into an intermediate image and vertically back into the diffuse buffer.

For each pixel with non-zero strength the shader works out how far apart its samples should be. It linearises the depth and either uses a fixed screen-space scale or a world-space size divided by depth, so the blur covers the same amount of surface whether the face is near or far (a setting mixes the two). That step is multiplied by the strength and divided by 3, because the kernel's offsets run from 0 to 3. The kernel is a table of weights and offsets, with offsets bunched near the centre (they grow as the square of the index), used on both sides of the pixel. In skin mode each colour channel has its own weights: the centre weight is smallest for red and largest for blue, so red spreads furthest. Walking outwards in each direction, the shader adds colour times weight and keeps a running sum of weights, stopping as soon as it reaches a pixel without scattering, so the blur does not pull in background or neighbouring objects. Dividing by the summed weights keeps the brightness right even when the walk stops early. Three quality levels use 11, 17 or 25 samples.

## Data contract

Inputs: diffuse buffer (RGB lighting, A = strength, negative for skin), depth buffer, near and far planes, orthographic flag, unit size (screen size of one world unit at depth 1, from the projection), scale and depth-scale settings. Kernel: N entries of (weight, offset) or (weight R, G, B, offset) for skin. Intermediate: one colour image the size of the screen. Output: blurred diffuse written back; specular added later unchanged.

## Implementation sequence

1. In the material pass, write diffuse lighting and the scattering strength (alpha) separately from specular.
2. Pick a kernel: per-channel weights for skin, one weight for other materials; offsets 0 to 3, bunched near 0.
3. Horizontal pass: for each pixel with strength > 0, compute the step from depth and strength, sum centre plus samples on both sides, stopping at pixels with zero strength, and divide by the summed weights.
4. Vertical pass on the intermediate result, same rule.
5. Add specular and continue with the rest of post-processing.

## Pitfalls and failure modes

Blurring specular with diffuse makes skin look waxy and dull; keep them apart. Without the stop at non-scattering pixels, the background bleeds into the edge of a face. Godot does not weight samples by depth difference, so where two parts of the same translucent object overlap on screen (a hand in front of a face) their lighting can mix. A fixed screen-space width makes distant characters look blurrier than near ones; use the depth-based width. Doing the blur in display (gamma) space instead of linear light gives the wrong colour shift. Low sample counts give banding at large widths; jittering or rotating the sample pattern per pixel (as in the paper) trades that for noise that temporal anti-aliasing can clean up. Two separable passes only approximate a round blur, so very wide settings can show a cross shape.

## Performance notes

Two full-screen compute passes over the pixels that have scattering, each 11 to 25 texture reads per pixel, plus one screen-sized intermediate image. The paper reports under 0.5 ms per frame for its models on its test hardware; no timings were taken for this card.

## Test vectors

JavaScript port of the cited 25-sample skin kernel and filter loop, run on 15 Dec 2026. Each channel's weights (centre plus both sides) sum to 1.0000. One horizontal pass across a hard edge (lit = 1 to the left of x = 0, dark = 0 to the right), strength 1, step 10 pixels per offset unit (so samples reach 30 pixels): red, green, blue at pixel -20: 0.991, 1.000, 1.000; at -1: 0.786, 0.853, 0.908; at 0: 0.214, 0.147, 0.092; at 5: 0.057, 0.013, 0.005; at 10: 0.026, 0.002, 0.001; at 30: 0, 0, 0. Red reaches furthest into the shadow, which is the reddish skin edge.

## Alternatives

Texture-space diffusion (blurring an unwrapped lighting texture, as in GPU Gems 3), more accurate but costly per character. Pre-integrated skin shading, which bakes the effect into a lookup by curvature and light angle, with no blur pass. Wrap lighting as the cheapest fake. Path tracing with random walks under the surface for offline or high-end renderers.

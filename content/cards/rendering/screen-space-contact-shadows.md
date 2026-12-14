---
id: rendering.screen-space-contact-shadows
title: Screen-space contact shadows
summary: Marches a short ray from each lit pixel towards the light through the depth buffer and shadows the pixel if something just in front of the ray blocks it, restoring the small contact shadows that shadow maps miss.
domain: rendering
tags:
  - shadows
  - contact-shadows
  - ray-marching
  - depth-buffer
  - screen-space
status: draft
diagram:
  file: screen-space-contact-shadows.svg
  alt: Left, a side view of a floor and a small box lit by a sun from the upper right. From a floor pixel next to the box, a short ray towards the sun is sampled in eight steps; one sample finds the box's surface just in front of it in the depth buffer, so the pixel is shadowed. A ray from a pixel further away stays clear and the pixel is lit. Labels give the hit test, 0 < scene depth minus ray depth < 2 x tolerance, and the start jitter. Right, Filament's steps from projecting the ray to fading it near the screen edge.
demo:
  id: contactshadow
  animated: true
references:
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/surface_shadowing.fs
    lines:
      - 425
      - 462
    sha256: e12c86e1c6e1663bee666d25b4f8b22f9d666f3654231aff006025421c2e9b93
    licence: Apache-2.0
    note: The march - step count and maximum distance from the frame uniforms, a depth tolerance per step, a start offset jittered with interleaved gradient noise, the depth-buffer test at each step, and a fade towards the screen edges.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/surface_shadowing.fs
    lines:
      - 402
      - 423
    sha256: 1d703607bb67166ac21eef85a5fb5dc064fc1811d50dee5599779a64bfc4ac0c
    licence: Apache-2.0
    note: Ray setup - the world-space ray towards the light is projected to clip space and then to texture space (with depth reversed), together with an equal-length ray along the view axis used to size the tolerance.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/surface_light_directional.fs
    lines:
      - 73
      - 79
    sha256: 44ac0923020fc945a9fc994c391c29131760529f7b716f1be8817fbd709d5ad8
    licence: Apache-2.0
    note: Where it is used - only when contact shadows are on for the frame and the object, and only if the shadow map has not already put the pixel fully in shadow; visibility is multiplied by one minus the occlusion.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: filament/include/filament/LightManager.h
    lines:
      - 358
      - 382
    sha256: 47b5dab5081eda52bdd4468b872451ed549d40a160411bee584504debff9f7e6
    licence: Apache-2.0
    note: Options - off by default, 8 steps by default and a 30 cm maximum occluder distance, both taken from the sun light for every light.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/common_math.glsl
    lines:
      - 232
      - 238
    sha256: 978a75edb67a7a857be03b7ca692607a8d70824382afdc1a2a9fc5bc1d76cd69
    licence: Apache-2.0
    note: Interleaved gradient noise - a per-pixel number in 0 to 1 from the window coordinates, used to stagger where each pixel's ray starts.
  - kind: doc
    title: Jorge Jimenez, Next Generation Post Processing in Call of Duty Advanced Warfare (SIGGRAPH 2014, source of interleaved gradient noise)
    url: https://www.iryoku.com/next-generation-post-processing-in-call-of-duty-advanced-warfare/
related:
  - rendering.cascaded-shadow-maps
  - rendering.percentage-closer-soft-shadows
  - rendering.variance-shadow-maps
  - rendering.screen-space-ambient-occlusion
  - rendering.screen-space-reflections
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

The scene's depth buffer from earlier in the frame, the pixel's world position, the direction to the light, a maximum ray length in world units (Filament defaults to 0.3 m), a step count (default 8), and the camera's view and projection matrices. The method assumes that what the camera can see is a fair stand-in for what blocks the light over a very short distance, and that each visible surface has some thickness behind it. It is meant to add detail on top of a shadow map, not to replace one.

## Reference mechanism

Shadow maps store depth from the light's point of view at a limited resolution, and they need a depth bias to avoid surfaces shadowing themselves. Together those wipe out the small shadows where objects touch the ground or each other: the dark line under a shoe, between stones or below a cup. Contact shadows fill that gap using data the frame already has, the camera's depth buffer.

Filament builds a ray from the shaded point towards the light, a fixed number of metres long, projects its start and end into screen space, and converts both to texture coordinates with depth (its depth runs from 1 near to 0 far). It also projects a ray of the same length pointing straight along the view direction; the change in depth along that ray, divided by the step count, becomes the tolerance, a stand-in for how thick a surface is assumed to be at that distance. The march takes evenly spaced samples along the projected ray. At each sample it reads the depth buffer and compares it with the ray's own depth. The pixel counts as shadowed at the first sample where the stored surface is in front of the ray by more than zero and less than twice the tolerance; anything further in front is treated as a separate object that the ray passes behind, not through.

To hide the stair-step pattern a small fixed step count produces, the first sample's position is shifted per pixel by interleaved gradient noise, a cheap per-pixel pattern from Jorge Jimenez's 2014 post-processing talk, so neighbouring pixels sample at different offsets and the banding turns into fine noise that temporal anti-aliasing or a blur can smooth. Near the screen border the depth buffer has nothing to say about what lies just off screen, so the result is faded to zero over the outer twelfth of the screen on each side. The occlusion is either 0 or 1 per pixel; the light's visibility is multiplied by one minus it, and only if the shadow map has not already put the pixel fully in shadow and the object has contact shadows switched on.

## Data contract

Per frame: step count N, maximum distance L, view and projection matrices, depth buffer. Per pixel: world position p, light direction l. Ray: start s = project(p), end e = project(p + l x L), viewEnd = project-of(p moved L along the view axis); all in texture space, depth reversed. dt = 1/N; tolerance = |viewEnd.z - s.z| x dt; t0 = dt x (ign(pixel) - 0.5) + dt. For i in 0..N-1: q = s + (e - s) x (t0 + i x dt); dz = depth(q.xy) - q.z; if 0 < dz < 2 x tolerance: occlusion = 1, stop. fade = max(12 x |q.xy - 0.5| - 5, 0); occlusion x= clamp(1 - dot(fade, fade), 0, 1). Output: visibility x= 1 - occlusion.

## Implementation sequence

1. Make the depth buffer of the current frame available to the lighting pass (a depth pre-pass or the previous pass's depth).
2. Per lit pixel, build the short world-space ray towards the light and project its ends into screen space.
3. Project an equal-length ray along the view axis and derive the per-step depth tolerance.
4. Jitter the first sample per pixel and march N samples, testing each against the depth buffer with the thickness window.
5. Fade the result near the screen edges.
6. Multiply the light's visibility by one minus the occlusion, after the shadow map test.
7. Rely on temporal anti-aliasing or a small blur to smooth the jitter.

## Pitfalls and failure modes

Only what the camera sees can cast a contact shadow: objects off screen or hidden behind others cannot, and shadows can pop as objects move in and out of view. The thickness guess is a single number per pixel, so thin objects such as poles can cast too-wide shadows, and thick ones viewed edge-on can let light leak through. Long rays sample the depth buffer far away and pick up unrelated surfaces; keep L short, as Filament's 30 cm default does. With few steps the shadow is blocky; the per-pixel jitter swaps that for noise that needs temporal filtering. Rays leaving the screen read invalid data, which is why Filament fades near the border. The test is binary, so contact shadows are hard-edged unless filtered. Filament applies the sun's step count and distance to every light, so they cannot be tuned per light.

## Performance notes

Up to N depth reads per pixel per light that uses it (8 by default), with an early exit on the first hit. The reads follow a short line in screen space, so they are usually close in the texture cache. Filament only marches when the shadow map left some light. No timings were taken for this card.

## Test vectors

Computed from the cited code on 14 Dec 2026. With 8 steps, dt = 0.125 and the first sample lies between 0.0625 and 0.1875 of the way along the ray depending on the pixel's noise. Hit window with tolerance 0.002: a stored depth 0.001 in front of the ray sample hits, 0.005 in front does not (it is treated as a separate object), and a stored depth behind the sample does not. Edge fade at horizontal texture coordinate 0.5: 1.0; 0.9167: 1.0; 0.95: 0.84; 0.98: 0.4224; 1.0: 0. Interleaved gradient noise at pixel (0, 0): 0; (1, 0): 0.555713; (0, 1): 0.309269.

## Alternatives

Higher-resolution or tighter shadow cascades, which cost memory and draw time. Ray-traced shadows, which handle off-screen casters exactly on hardware that supports them. Screen-space ambient occlusion, which darkens creases from all directions rather than towards a light. Capsule or sphere proxy shadows for characters, used where the caster's shape is known.

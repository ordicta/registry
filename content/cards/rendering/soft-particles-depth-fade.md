---
id: rendering.soft-particles-depth-fade
title: Soft particles by fading against scene depth
summary: Remove the hard line where a flat smoke or dust sprite cuts into the ground by reading the scene depth behind each sprite pixel and fading the sprite's alpha to zero as its own depth approaches that surface, over a chosen distance.
domain: rendering
tags:
  - particles
  - transparency
  - depth-buffer
  - soft-particles
  - vfx
status: draft
diagram:
  file: soft-particles-depth-fade.svg
  alt: "Left top, a side view of a camera looking at a flat smoke sprite that crosses the ground. Where the sprite enters the ground there is a hard cut line. A band of fade distance d is drawn just above the ground; inside the band the sprite's alpha is reduced. Left bottom, a graph of the alpha multiplier against the gap between the sprite pixel and the scene surface behind it: 0 at a gap of 0, rising along an S-shaped smoothstep to 1 at a gap of d and staying 1 beyond. Right, the steps of Godot's proximity fade."
demo:
  id: softpart
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/resources/material.cpp
    lines:
      - 1839
      - 1848
    sha256: 6cd50e4d5de37dfda942952c8ef9237a078711f69ad63e1cc54e1ba63185a0a4
    licence: MIT
    note: Generated fragment code - read scene depth at the pixel, rebuild the scene point in view space with the inverse projection, and multiply alpha by 1 minus a smoothstep from surface plus fade distance to surface at the fragment depth; the sign flips for inverted depth.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/resources/material.cpp
    lines:
      - 1065
      - 1067
    sha256: 51120701ff6e0b814697604d01fe4d90895be5f770692a93235f8f5d6024f729
    licence: MIT
    note: Turning the feature on declares a depth texture uniform with nearest filtering and no repeat, shared with refraction.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/resources/material.cpp
    lines:
      - 956
      - 957
    sha256: 8d8a9d8c42c4ab7c066c9368797479035fdb5922076090edbbb92e99d97c8390
    licence: MIT
    note: The fade distance uniform, with an editor range of 0 to 4096.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/resources/material.cpp
    lines:
      - 3117
      - 3120
    sha256: 1c61c354d6464883051e133f1aa7a0bc2afef200045a0118f0a1c90a92df2aa4
    licence: MIT
    note: Setting the distance clamps it to at least 0.01 so the smoothstep never has equal edges.
  - kind: doc
    title: Tristan Lorach, Soft Particles (NVIDIA whitepaper, 2007)
    url: https://developer.download.nvidia.com/whitepapers/2007/SDK10/SoftParticles_hi.pdf
  - kind: doc
    title: Godot Engine documentation, Standard Material 3D and ORM Material 3D
    url: https://docs.godotengine.org/en/stable/tutorials/3d/standard_material_3d.html
related:
  - rendering.particle-system-emitters
  - rendering.weighted-blended-oit
  - rendering.reversed-z-depth
  - rendering.screen-space-contact-shadows
  - atmosphere.volumetric-clouds
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Particle sprites (smoke, dust, fog puffs, fire, magic) are flat quads facing the camera. Where one passes through a wall or the floor, the depth test cuts it along a sharp straight line that shows the sprite is flat. Soft particles fix this by fading the sprite where it is close to whatever is behind it. Inputs: a depth buffer of the opaque scene (drawn before the transparent sprites and readable as a texture), the inverse projection matrix to turn stored depth back into distance, each sprite pixel's own view-space depth, and a fade distance in world units.

## Reference mechanism

Tristan Lorach's 2007 NVIDIA whitepaper presented the technique for DirectX 10, which could read the depth buffer as a texture. Godot's standard material calls it Proximity Fade and generates the shader code from material.cpp.

When the option is enabled the material declares a depth texture uniform read with nearest filtering. In the fragment stage it samples the depth at the pixel's screen position, builds a normalised device coordinate from the screen position and that depth (with the right convention for the current renderer), multiplies by the inverse projection and divides by w to get the scene point in view space. View space in Godot looks down negative z, so nearer points have larger z.

Alpha is then multiplied by one minus a smoothstep whose first edge is the scene depth plus the fade distance and whose second edge is the scene depth, evaluated at the fragment's own z. A sprite pixel at least the fade distance in front of the surface keeps full alpha; one touching the surface gets zero; between, alpha follows an S-shaped curve. When the material uses inverted depth testing the sign of the offset flips, as a comment in the code explains, so the material stays visible.

## Data contract

In: depth texture of opaque geometry, screen UV, inverse projection matrix, fragment view-space position, fade distance d (clamped to at least 0.01). Out: alpha multiplied by fade = clamp(1 - smoothstep(zScene + d, zScene, zFrag), 0, 1).

## Implementation sequence

1. Render opaque geometry first and keep its depth buffer readable (copy it if the API cannot sample and test the same buffer).
2. Draw particles afterwards with depth testing on and depth writes off.
3. In the particle fragment shader, sample scene depth at the pixel, without filtering between texels.
4. Convert it to linear view-space depth with the inverse projection (or the near and far planes).
5. Compute the gap between the scene surface and the fragment.
6. Multiply alpha by a smooth ramp of that gap over the fade distance.
7. Pick a fade distance close to the sprite's size: too small leaves the hard line, too large makes small puffs vanish near any surface.

## Pitfalls and failure modes

Comparing raw stored depth instead of linear distance gives a fade that changes with distance from the camera, because stored depth is not linear. With reversed-Z depth the direction flips; Godot handles inverted depth testing by changing the sign, and forgetting it makes the material invisible. Filtering the depth texture blends foreground and background depths at object edges and causes halos; Godot reads it with nearest filtering. Sprites that pass through the camera itself still pop when the near plane cuts them; fading by distance from the camera is a separate option in Godot (distance fade). On tile-based mobile GPUs, reading the depth buffer can force an extra resolve, which costs bandwidth. Particles do not fade against other transparent objects, since those are not in the depth buffer.

## Performance notes

One extra texture read, a 4 by 4 matrix multiply (or a cheaper linearisation) and a smoothstep per particle pixel. The main cost is making depth available as a texture before the transparent pass, which is often needed anyway for refraction or other effects. No timings were taken for this card.

## Test vectors

JavaScript port of the cited fade expression, run on 15 Dec 2026, with the scene surface at view z = -10 and fade distance 1. A fragment at z = -9 (1 unit in front) keeps alpha factor 1.0; at -9.5 the factor is 0.5; at -9.75 it is 0.15625; at -10 (touching) it is 0; at -11 (behind the surface, normally rejected by the depth test anyway) it is 0; at -5 it is 1.

## Alternatives

Intersecting the particle with the scene in 3D (volumetric particles or ray-marched fog), which looks better and costs far more. Camera-facing quads kept away from geometry by placement rules. Soft depth comparisons in a lower-resolution particle buffer that is upsampled, to save fill rate. Weighted blended order-independent transparency for heavy overdraw, which can be combined with the fade.

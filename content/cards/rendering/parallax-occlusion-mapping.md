---
id: rendering.parallax-occlusion-mapping
title: Parallax occlusion mapping
summary: Make a flat surface look bumpy by walking a ray through a height map in small steps, finding where it first dips below the surface, and shifting the texture lookup there, so bricks and cracks appear to have real depth.
domain: rendering
tags:
  - parallax-occlusion-mapping
  - steep-parallax
  - height-map
  - tangent-space
  - materials
status: draft
diagram:
  file: parallax-occlusion-mapping.svg
  alt: A side view of a flat surface with a bumpy height profile drawn below it. A view ray enters at the top and is cut into equal depth layers; at each layer a dot marks the texture coordinate shifted along the ray, and the first dot below the height profile is ringed. The layer before it is also marked, and a short orange segment shows the straight-line blend between the two that lands close to the true crossing point. A side panel says layer count grows from 8 to 32 as the view gets more grazing, and that the result shifts the texture coordinate, not the geometry.
demo:
  id: pom
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/resources/material.cpp
    lines:
      - 1530
      - 1578
    sha256: 080d9b4f556bc5db7f0a152ddb0a5f7f763b044121b22f7aa3db650404ca6103
    licence: MIT
    note: Generated shader code for deep parallax. The view direction is moved into tangent space; the layer count blends from max to min layers as the view faces the surface; the loop steps the texture coordinate until the layer depth passes the sampled depth, then blends with the previous step.
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/resources/material.cpp
    lines:
      - 1587
      - 1590
    sha256: 4b2b9b7e9584f862e0f7e86422b686fe9839635f6aa14a34920dfc5ed24685f9
    licence: MIT
    note: The cheap path when deep parallax is off - one height sample and a single offset along the view direction (offset limiting), which the comment says reduces depth but avoids warping in the distance.
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/resources/material.cpp
    lines:
      - 4029
      - 4030
    sha256: 44b89fac91ba939c379ed8a091e201395d0daa4efbc31d7e52a5f14eda53fa9b
    licence: MIT
    note: Default layer counts for deep parallax - at least 8 and at most 32.
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/resources/material.cpp
    lines:
      - 3986
      - 3986
    sha256: 6bb2f57174e22d9ceb72a009826c689ffb6df3b0a6d4aebac6eeea414679977d
    licence: MIT
    note: Default height scale of 5.0; the shader multiplies it by 0.01, so the full ray offset spans 0.05 of the texture.
  - kind: doc
    title: LearnOpenGL, Parallax Mapping (steep parallax and parallax occlusion mapping)
    url: https://learnopengl.com/Advanced-Lighting/Parallax-Mapping
  - kind: doc
    title: Godot documentation, Standard Material 3D and ORM Material 3D (Height section)
    url: https://docs.godotengine.org/en/stable/tutorials/3d/standard_material_3d.html
related:
  - rendering.pbr-brdf
  - voxels.dda-grid-traversal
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

A mesh with texture coordinates and a tangent frame (tangent, bitangent and normal per vertex), a height map (or depth map) that matches the colour and normal maps, and a pixel shader. The surface is roughly flat over the area of one pixel's ray, such as a wall or floor. Only the texture lookup moves; the silhouette of the mesh does not change.

## Reference mechanism

LearnOpenGL builds it in three steps. Plain parallax mapping shifts the texture coordinate once along the view direction by the height at that point; it is cheap but breaks down at grazing angles and with steep height changes. Steep parallax mapping splits the depth range into equal layers and walks along the view direction, shifting the texture coordinate by one step per layer and sampling the depth map each time, until the layer depth is greater than the sampled depth: that layer is the first one below the surface. The tutorial uses fewer layers when looking straight at the surface and more at grazing angles, from 8 to 32. Steep parallax shows visible bands between layers, so parallax occlusion mapping linearly interpolates between the layer after and the layer before the crossing, weighted by how far each is from the surface, which lands much closer to the true point. It notes that coordinates pushed outside 0 to 1 at the edges of a surface can be discarded to avoid odd border artifacts on planes.

Godot's standard 3D material generates this shader code when its height map uses deep parallax. It moves the view direction into tangent space (flipping tangent or binormal on request), sets the layer count by blending from the maximum to the minimum count as the view faces the surface (defaults 8 and 32), scales the full offset by the material's height scale times 0.01 (default scale 5.0), and steps the coordinate back by one delta per layer until the accumulated layer depth reaches the sampled depth. It then works out how far past the surface the last step is and how far above it the previous step was, and blends the two coordinates by that ratio. With deep parallax off it uses the single-sample shift instead, which its comment says gives less depth but avoids warping in the distance. Godot's manual describes the result as a ray-marched search that only creates an illusion of depth and adds no real geometry.

## Data contract

In: texture coordinate, tangent-space view direction, height or depth map (Godot reads 1 - height unless the map is marked inverted), height scale, minimum and maximum layer counts. Out: an offset texture coordinate used for every later texture fetch (albedo, normal, roughness) in that pixel.

## Implementation sequence

1. In the pixel shader, transform the direction to the camera into tangent space.
2. Choose the layer count from the angle: many layers at grazing angles, few when looking straight on.
3. Step the texture coordinate along the view direction's xy, divided by the layer count and scaled by the height scale, sampling depth each step, until the layer depth reaches the sampled depth.
4. Blend between the last two steps by their distances from the surface.
5. Use the result for all texture lookups; optionally discard pixels whose coordinate leaves 0 to 1 on clamped surfaces.
6. Keep a single-step fallback for distant or low-end cases.

## Pitfalls and failure modes

Too few layers shows stair-stepped bands, especially at grazing angles. The loop's texture samples inside a variable-length loop may need explicit gradients or a fixed level of detail on some platforms. Edges and silhouettes stay flat, so parallax looks wrong on curved or thin geometry; LearnOpenGL recommends it for floors and walls. A mismatched tangent frame shifts the texture the wrong way, which is why Godot exposes flips for tangent and binormal. Large height scales make the texture smear. Shadows and depth are not changed unless extra steps are added.

## Performance notes

The cost is one height-map sample per layer per pixel, up to the maximum layer count (32 by default in Godot), plus the final interpolation. LearnOpenGL notes that more samples improve quality but quickly cost too much. No measurements were taken for this card.

## Test vectors

LearnOpenGL's worked example of the stepping: with depth samples D(2) = 0.73 at layer depth 0.4 and D(3) = 0.37 at layer depth 0.6, layer 3 is the first below the surface. Interpolation with the Godot formula: if after the crossing the sampled depth is 0.37 and the layer depth is 0.6, after = 0.37 - 0.6 = -0.23; before the crossing, with sampled depth 0.73 and layer depth 0.4, before = 0.73 - 0.4 = 0.33; weight = -0.23 / (-0.23 - 0.33) = 0.41, so the final coordinate is 41 percent of the way from the last step back to the previous one. Layer count at a 60 degree view angle (cosine 0.5) with Godot's defaults: mix(32, 8, 0.5) = 20.

## Alternatives

Real geometry from tessellation or displacement, which changes silhouettes and shadows but costs vertices. Relief parallax mapping, which LearnOpenGL describes as the most accurate of these but heavier than parallax occlusion mapping. Plain normal mapping, which changes lighting only. Distance-field or cone-stepping variants that store extra data to take bigger safe steps.

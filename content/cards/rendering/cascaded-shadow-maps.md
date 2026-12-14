---
id: rendering.cascaded-shadow-maps
title: Cascaded shadow maps (practical split scheme)
summary: Cut the camera's view into depth slices and give each slice its own sun shadow map, so shadows stay sharp near the player and still reach the horizon.
domain: rendering
tags:
  - shadows
  - sun
  - directional-light
  - csm
  - pssm
status: draft
diagram:
  file: cascaded-shadow-maps.svg
  alt: Top-down view of a camera frustum split into four depth slices by the practical split scheme. Each slice is covered by its own square shadow map aligned to the sun, small and sharp near the camera, large and coarse far away. A side panel compares where uniform, logarithmic and practical schemes put the splits for near 1 and far 100.
demo:
  id: csm
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/csm/CSM.js
    lines:
      - 293
      - 356
    sha256: 9b934f8a89de1f0a6045f9fc98854859f42e4bdfc706abcd6e40412156ae4fe7
    licence: MIT
    note: Split schemes. Uniform, logarithmic and practical (a 50/50 blend of the two), each returned as fractions of the far distance.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/csm/CSM.js
    lines:
      - 378
      - 397
    sha256: b29f2eccfd5628cae473475f919c96de0d1e9283a15017617bf362f473828fe2
    licence: MIT
    note: Per cascade, fits a light-space box around the slice corners and snaps its centre to whole shadow-map texels so edges do not shimmer as the camera moves.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/csm/CSM.js
    lines:
      - 238
      - 281
    sha256: e85c77801b7a5a03ca39ec8bc08c3b5e5a76a2ba64eed55b43871a6e2c47e139
    licence: MIT
    note: Each cascade's shadow camera is a square whose side is the slice's longest diagonal, so its size does not change when the camera turns.
  - kind: doc
    title: Zhang, Sun and Nyman, Parallel-Split Shadow Maps on Programmable GPUs (GPU Gems 3, chapter 10)
    url: https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-10-parallel-split-shadow-maps-programmable-gpus
  - kind: doc
    title: Microsoft, Cascaded Shadow Maps (DirectX technical article)
    url: https://learn.microsoft.com/en-us/windows/win32/dxtecharts/cascaded-shadow-maps
related:
  - rendering.clustered-light-culling
  - rendering.temporal-antialiasing
  - atmosphere.sky-atmosphere-luts
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

One directional light (the sun), a perspective camera with near and far distances, a cascade count (three.js defaults to 3; 3 or 4 is common) and a shadow-map size per cascade. The problem it solves: a single shadow map stretched over the whole view gives blocky shadows near the camera, where each screen pixel covers a tiny patch of ground, and wastes detail far away. GPU Gems 3 calls this perspective aliasing.

## Reference mechanism

Split the view depth range into slices. Each slice gets its own orthographic shadow camera looking along the sun, sized to cover just that slice, and its own shadow map. When shading a pixel, pick the cascade whose slice contains the pixel's depth and sample that map.

Where to cut matters most. Uniform splits (equal depth steps) waste detail far away. Logarithmic splits (each slice a constant ratio longer than the last) match how perspective shrinks things, but make the first slice tiny. The practical split scheme of Zhang et al., used in GPU Gems 3, blends the two with a weight lambda. The cited three.js code has all three plus a custom callback, and its practical mode fixes lambda at 0.5.

For each slice, three.js transforms the eight corners into the light's space, takes their bounding box, and moves the shadow camera to the box centre, pulled back towards the light by a margin. The size of the shadow camera is a square whose side is the longest diagonal of the slice, so it stays the same when the camera turns. Its centre is then rounded down to a whole number of shadow-map texels. Together these stop shadow edges crawling ("shimmering") as the player moves, the artefact Microsoft's article describes.

## Data contract

In: camera near, far (capped by a max distance), field of view, aspect; light direction; cascade count; split mode. Out per cascade: a split distance, a light view-projection matrix and a shadow map; the shader also needs the split distances to choose a cascade.

## Implementation sequence

1. Compute split fractions: uniform near + (far - near) * i / n, log near * (far / near)^(i / n), practical = lerp(uniform, log, lambda).
2. Build the sub-frustum for each slice from the camera projection.
3. Per frame, per cascade: transform its corners into light space, find the box centre, snap it to texel size = width / map size, place the shadow camera there.
4. Render casters into each cascade's map (cull casters per cascade).
5. In the lit shader, compare view depth with the splits, sample that cascade with a depth bias, and optionally fade between neighbouring cascades.

## Pitfalls and failure modes

Shimmering when the box size changes with camera rotation or the centre is not snapped. A visible seam where one cascade hands over to the next; three.js has an optional fade that widens each cascade. Casters outside the slice but between it and the sun must still be drawn, hence the margin towards the light. Each cascade has a different texel size, so a fixed depth bias is wrong for some of them. Recomputing splits every frame from scene depth makes edges shimmer; Microsoft recommends fixed intervals per scene.

## Performance notes

Cost is one extra shadow pass per cascade, so draw-call culling per cascade matters. Far cascades can update less often. No measured numbers were taken for this card.

## Test vectors

Near 1, far 100, 4 cascades. Uniform fractions: 0.2575, 0.505, 0.7525, 1. Logarithmic: 0.0316, 0.1, 0.3162, 1. Practical with lambda 0.5: 0.1446, 0.3025, 0.5344, 1 (split distances about 14.5, 30.3, 53.4 and 100).

## Alternatives

A single shadow map with a warped projection (perspective or light-space perspective shadow maps). Virtual shadow maps (one huge sparse map, only the needed pages rendered). Ray-traced shadows where hardware allows. Baked lightmaps for static scenes.

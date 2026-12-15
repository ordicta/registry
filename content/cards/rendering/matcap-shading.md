---
id: rendering.matcap-shading
title: Matcap shading
summary: Shade a surface with no lights at all by looking up a small picture of a lit ball (a material capture, or matcap) by the surface's direction as seen from the camera; cheap and popular for sculpting views and stylised games.
domain: rendering
tags:
  - matcap
  - stylised-shading
  - view-space-normals
  - unlit
  - material
status: draft
diagram:
  file: matcap-shading.svg
  alt: "Left, a round matcap picture: a shaded ball with a bright highlight at the upper left, with u running left to right and v bottom to top. Arrows link three points on an object to three spots on the ball: a surface facing the viewer reads the centre, one facing right reads the right edge, and one facing up reads the top edge. Below, the lookup formula, and a note that three.js builds its two lookup axes from the view ray to each point, so off-centre faces looking back still read the centre. Right, the three.js shader steps."
demo:
  id: matcap
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderLib/meshmatcap.glsl.js
    lines:
      - 87
      - 102
    sha256: 174543357074e2ddc6107eb7e23922c2479b4f1f51ed746f41f2b0761819d370
    licence: MIT
    note: The lookup - build two axes at right angles to the direction from the camera to the pixel, project the view-space normal onto them, scale by 0.495 and shift by 0.5 to get texture coordinates, read the matcap (or a grey ramp if none is set) and multiply by the base colour.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderLib/meshmatcap.glsl.js
    lines:
      - 44
      - 44
    sha256: 5bac7cb9c08c9a3b786606b56b509d7c8cc1e0939fbb4f2c786ce0374fb6e5c7
    licence: MIT
    note: The vertex shader passes the negated view-space position, which the fragment shader turns into the direction towards the camera.
  - kind: doc
    title: three.js documentation, MeshMatcapMaterial
    url: https://threejs.org/docs/#api/en/materials/MeshMatcapMaterial
related:
  - rendering.toon-shading-outlines
  - rendering.pbr-brdf
  - lighting.split-sum-ibl
  - geometry.vertex-tangent-generation
  - rendering.octahedral-normal-encoding
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A matcap (short for material capture) is a square picture of a single shaded ball: a clay sphere under studio lights, a chrome ball, a toon-shaded ball. Every point on the visible half of a ball faces a different direction, so the picture is really a table from "which way is this surface facing, relative to the camera" to "what colour should it be". Shading any model is then one texture read per pixel. Sculpting tools use it to show form clearly, and stylised or mobile games use it for a fixed lit look that costs almost nothing. Inputs: the surface normal in view space (camera space), the position of the pixel in view space, and the matcap texture. Output: a colour. It assumes the lighting should move with the camera, not stay fixed in the world.

## Reference mechanism

In three.js's MeshMatcapMaterial, the vertex shader passes the view-space position with its sign flipped, so in the fragment shader normalising it gives the direction from the pixel towards the camera. The fragment shader builds two axes at right angles to that direction. The first is made from the view direction's z and x components and has no y part, so it stays level; the second is the cross product of the view direction and the first, so it points roughly up. The view-space normal is projected onto both axes, giving two numbers between -1 and 1. Scaling them by 0.495 and adding 0.5 turns them into texture coordinates: a surface facing the camera reads the centre of the picture, one facing right reads the right edge, one facing up reads the top. Scaling by 0.495 rather than 0.5 keeps the lookup just inside the disc, because many matcap images have a slightly undersized ball and a background outside it. The colour read from the matcap is multiplied by the material's base colour. With no matcap set, three.js uses a simple grey ramp from dark at the bottom to light at the top.

Building the axes from the per-pixel view direction, instead of using the normal's x and y directly, matters near the edges of a wide view. A surface that faces straight back at the camera but sits off to the side has a normal tilted in view space; the simple version would read off-centre and the object would look lit from one side, while the three.js version reads the centre.

## Data contract

Inputs: view-space normal (unit vector, after any normal map), view-space position (from the vertex shader), matcap texture (sRGB colour), base colour and opacity. Output: base colour times the matcap sample. No light, shadow or environment inputs.

## Implementation sequence

1. In the vertex shader, pass the negated view-space position and the view-space normal.
2. In the fragment shader, normalise the position to get the view direction.
3. x axis = normalise(view.z, 0, -view.x); y axis = cross(view, x).
4. u = dot(x axis, normal), v = dot(y axis, normal).
5. Texture coordinates = (u, v) x 0.495 + 0.5.
6. Read the matcap and multiply by the base colour; apply fog and tone mapping as for any other material.

## Pitfalls and failure modes

Because the lighting is tied to the camera, turning the camera never reveals a dark side and highlights slide over the model as it moves; this is fine for a sculpting view and can look wrong in a game world where the sun should stay put. Normals must be in view space; passing world-space normals makes the shading change as the camera turns. Flat-shaded models read one colour per face. Matcap pictures are usually sRGB and must be marked so, or the result looks washed out. Seams or a dark rim appear if the picture's ball does not fill its square; the 0.495 scale helps with small gaps but not large ones. A matcap holds one material under one lighting; it cannot show shadows cast by other objects or react to scene lights.

## Performance notes

One normalise, one cross product, two dot products and one texture read per pixel, with no loops over lights. This is among the cheapest lit-looking materials. No timings were taken for this card.

## Test vectors

JavaScript port of the three.js lookup, run on 15 Dec 2026. View direction (0, 0, 1), as at the centre of the screen: normal (0, 0, 1) gives texture coordinates (0.5, 0.5); normal (1, 0, 0) gives (0.995, 0.5); normal (0, 1, 0) gives (0.5, 0.995); normal (0, -1, 0) gives (0.5, 0.005). Off-centre pixel with view direction normalise(0.5, 0, 1): a normal pointing straight back along that direction gives (0.5, 0.5), while using the normal's x and y directly would give (0.7214, 0.5); a normal of (0, 0, 1) at the same pixel gives (0.2786, 0.5).

## Alternatives

Physically based shading with real lights and image-based lighting (see those cards): lighting stays fixed in the world and responds to the scene, at much higher cost. Toon shading with a ramp texture (see that card): one lookup by the angle to a light, so the light can move independently of the camera. Spherical environment maps: the same lookup idea, but using the reflection vector to show reflections. Hemisphere lighting: a two-colour blend by the normal's up component, even cheaper but with no highlights.

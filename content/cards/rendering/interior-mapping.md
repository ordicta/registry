---
id: rendering.interior-mapping
title: "Interior mapping: rooms behind flat windows"
summary: Show believable rooms behind the windows of a building without modelling them, by continuing the view ray behind the glass in the pixel shader to the nearest wall of a virtual box.
domain: rendering
tags:
  - buildings
  - windows
  - parallax
  - city-rendering
  - fake-interiors
status: draft
diagram:
  file: interior-mapping.svg
  alt: "Left, a plan view: a thick line is the flat wall of a building, with three equal square rooms drawn behind it, the outer two dashed. A ray from the eye crosses the glass of the middle room and reaches the back wall at distance 1.0, which is kept; the dotted continuation reaches the side wall only at distance 1.2. Right, the steps for one pixel, from finding the cell to adding light, curtain and reflection."
references:
  - kind: code
    repo: Gaxil/Unity-InteriorMapping
    commit: 78194254efe646aee5c9784dc23338a263c14343
    path: Assets/Shaders/InteriorMapping.shader
    lines:
      - 147
      - 164
    sha256: cb04981deacec68205f778430cd22439480e5fbee239037e1deae6aa503ec357
    licence: MIT
    note: "surf (Unity) - split the UV into a cell number and a position in the cell, work out how many cells lie left and right in a room several windows wide, and hash the room number into a variation."
  - kind: code
    repo: Gaxil/Unity-InteriorMapping
    commit: 78194254efe646aee5c9784dc23338a263c14343
    path: Assets/Shaders/InteriorMapping.shader
    lines:
      - 180
      - 226
    sha256: b3befedf86913c50536c0ce6287c8892cd408753f7ea8c05b149fcc53afe52e9
    licence: MIT
    note: "surf (Unity) - distances to floor, ceiling, left, right and back planes, each kept only if it faces the ray and is nearer than the best so far; the atlas column records which wall won."
  - kind: code
    repo: codedgar/three-fenestra
    commit: d63feeb1d43fc0156d622eeb9f3e115532147113
    path: src/shader/chunks.ts
    lines:
      - 63
      - 76
    sha256: 0a8d1f605edbbc7028da09a76f08604d2bf54685067d7409b04a3cb09b661265
    licence: MIT
    note: "imRoomBoxUV (three.js) - exit distance of the ray from the room box by the slab method, then the hit point projected back on to one straight-on room picture."
  - kind: code
    repo: codedgar/three-fenestra
    commit: d63feeb1d43fc0156d622eeb9f3e115532147113
    path: src/shader/chunks.ts
    lines:
      - 52
      - 61
    sha256: e264dfdebeef3e7e3420ce3eacae4d5305fcd9835d41b1fbeecb7dfc38c445af
    licence: MIT
    note: "imAtlasUV (three.js) - a hash of the window id picks one cell of a picture atlas, with the coordinate clamped and inset slightly from the cell edge."
  - kind: code
    repo: codedgar/three-fenestra
    commit: d63feeb1d43fc0156d622eeb9f3e115532147113
    path: src/shader/chunks.ts
    lines:
      - 97
      - 115
    sha256: c1a86ce2692243648f3c3b9a4870af3da4a33949710bb9df49575c8a251f930a
    licence: MIT
    note: "vertexBody (three.js) - moves the camera into window space with the inverse model matrix, including per-instance matrices, and divides by the window size."
  - kind: code
    repo: codedgar/three-fenestra
    commit: d63feeb1d43fc0156d622eeb9f3e115532147113
    path: src/shader/chunks.ts
    lines:
      - 210
      - 216
    sha256: 9e6038686aecba5f73c697d01cca2446c8940ca34468990b482c4977dadbbbd7
    licence: MIT
    note: "_imInteriorRGB (three.js) - blends from the traced coordinate to a plain flat sample as the level of detail falls to 0."
  - kind: code
    repo: codedgar/three-fenestra
    commit: d63feeb1d43fc0156d622eeb9f3e115532147113
    path: src/shader/chunks.ts
    lines:
      - 298
      - 312
    sha256: a8b916dc8d78e7a00db9e55a31e73476e31091df2ada6b59b0243633657a6916
    licence: MIT
    note: "fragmentOutput (three.js) - adds the room colour after surface lighting, then a sheen that grows at grazing angles."
  - kind: code
    repo: OBKF/Fake-Interior-Shader-for-GodotEngine
    commit: 98a795686e6fbb6dbcdac389c212f7b23b26c43e
    path: assets/shaders/Fake_Interior.shader
    lines:
      - 10
      - 56
    sha256: 8b5cbbc5b2f10f1c4b9ab8fcc5af5ff64cc3f499af7af27ed619435f1948bf7d
    licence: MIT
    note: "vertex and fragment (Godot 3) - the same box exit using a reflected view vector as the ray, then perspective correction for a single room picture."
  - kind: doc
    title: "Interior Mapping: rendering real rooms without geometry (Game Developer)"
    url: https://www.gamedeveloper.com/programming/interior-mapping-rendering-real-rooms-without-geometry
related:
  - rendering.parallax-occlusion-mapping
  - procedural.lot-and-facade-buildings
  - geometry.ray-box-slab-test
  - lighting.box-projected-reflection-probes
  - rendering.octahedral-impostors
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-22
  review: unreviewed
updated: 2026-12-22
---

## Inputs and assumptions

A flat wall or window whose UVs count windows, so that one whole number step is one window, or a separate rectangle per window. The shader also needs the camera position, the wall's tangent directions, a room depth, and pictures for the walls. Rooms are assumed to be boxes lined up with the wall. Three MIT-licensed shaders were read: one for Unity with separate wall, floor and ceiling textures, one for three.js and one for Godot 3 that each use a single photo-like picture per room.

## Reference mechanism

The building stays one flat surface. For each pixel of glass, the shader asks what the eye would see if a box-shaped room began right behind it. The view ray is put into window space, where x and y run along the wall and z points out of it. In that space the room's walls sit at fixed coordinates, so finding where the ray crosses one is a subtraction and a division.

Only three of the walls can matter for a given ray: the left or the right one, the floor or the ceiling, and the back. The sign of each ray component says which. The nearest of the three crossings is the wall the eye sees, and the crossing point gives the texture coordinate on it. No stepping or searching is involved, unlike parallax occlusion mapping, because the walls are exact planes.

The Unity shader writes the five planes out one after another and remembers which wall won, so each can use its own part of a texture atlas. It can also make a room several windows wide: it counts how many cells of the room lie to the left and right of the current one and pushes the side walls out by that much, so neighbouring windows look into the same room.

The three.js and Godot shaders use one picture of a room taken from straight ahead, with the back wall smaller than the opening. They find the crossing in the box, then project that point back through the imaginary camera that took the picture. A crossing on the glass keeps its place; one on the back wall moves toward the centre by a set scale. One image then covers all five walls.

Variation comes from hashing a window or room number and using the result to pick a picture, a blind or a light colour. The three.js shader adds the room colour after the surface has been lit, treating the picture as already lit, and puts a sheen on top that grows at grazing angles, which makes it read as glass.

## Data contract

In: position on the window, camera position or view direction in window space, room depth in the same units, a stable window id, and either wall textures or a room picture with its back-wall scale. Out: a colour, and optionally the hit point, the wall that was hit and the distance. Nothing is stored between frames. The depth buffer still holds the flat wall, not the room.

## Implementation sequence

1. Get the window number and the position inside it from the UVs.
2. Bring the view ray into window space, using the same scale for room and window.
3. Compute the distance to the side wall, floor or ceiling, and back wall the ray is heading for.
4. Take the smallest distance and find the hit point.
5. Turn it into a wall texture coordinate, or project it on to the single room picture.
6. Hash the window number to choose the picture, light and curtain.
7. Add curtain or frame layers, then the glass reflection.
8. Blend to a flat picture in the distance.

## Pitfalls and failure modes

A ray exactly parallel to a wall divides by zero. Infinity is harmless when only a minimum is taken, but blending with it can produce an invalid number, and zero times infinity on a window edge does the same. A tiny offset on the ray avoids both.

The view direction should be normalised, if at all, in the pixel shader. The Godot version normalises it at the vertices, and interpolating normalised directions bends the room on large polygons seen up close. That version also works in world axes, so a wall that is not lined up with them needs a conversion to window space first.

Because the hit wall changes abruptly, automatic texture level selection sees a jump at room corners and may draw a blurry line there; passing explicit gradients, or the gradients of the window's own UV, is a common cure. Atlas cells also bleed into each other at small mip levels, and the thousandth-of-a-cell inset in the three.js code only guards the full-size texture.

Effects that read the depth buffer, such as ambient occlusion and depth of field, treat the room as flat. Furniture painted on a wall stays on that wall. At a building corner two windows can show rooms that would overlap.

## Performance notes

The cost is fixed: three plane distances and a few texture reads per pixel, with no loop and no extra geometry. The three.js shader inverts the model matrix for every vertex, which suits four-corner windows and is wasteful on dense meshes; the inverse can be computed once per object instead. Its level-of-detail value fades the look back to a flat sample but does not skip the tracing by itself. The picture on this card is drawn in JavaScript on the processor, so its frame time says nothing about a graphics card, and no GPU timings were taken.

## Test vectors

Computed by running the arithmetic of the cited three.js function separately. The window runs from -0.5 to 0.5, the room depth is 1 and the back-wall scale is 0.5. Results are the hit point and the picture coordinate.

- Eye (0, 0, 2), glass (0.25, 0.1): hit (0.375, 0.15, -1) on the back wall, picture (0.6875, 0.575).
- Eye (-2, 0, 1), glass (0.25, 0): hit (0.5, 0, -0.1111) on the right wall, picture (0.95, 0.5).
- Eye (0, 0, 1), glass (0.4, 0.1): hit (0.5, 0.125, -0.25) on the right wall, picture (0.9, 0.6).

## Alternatives

A box-projected cube map, which stores the room as a cube texture and corrects the lookup for the box. Real low-detail rooms behind the few windows a player can approach. Parallax occlusion mapping for shallow relief such as blinds and window frames. A flat emissive picture for distant buildings. Extra planes inside the box, traced the same way, for furniture or people.

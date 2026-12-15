---
id: rendering.lens-flare-occlusion
title: Lens flare with a tiny occlusion probe
summary: Place lens flare sprites on the line from the light through the screen centre and fade them by how much of a 16-pixel square around the light is visible, found by drawing a depth-tested marker colour there.
domain: rendering
tags:
  - lens-flare
  - post-processing
  - occlusion
  - sprites
  - sun
status: draft
diagram:
  file: lens-flare-occlusion.svg
  alt: "Left, a screen with the sun near the top right and flare sprites of different sizes on a dashed line through the centre to the mirrored point, each marked with its distance from 0 to 1. Below, an enlarged 16 by 16 pixel probe: a branch covers part of it, the rest is magenta, with nine sample dots. Right, the three.js steps: project the light, save the pixels, draw a depth-tested magenta quad, copy it as the occlusion map, restore the pixels, draw each flare with visibility from the samples."
demo:
  id: lensflare
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 039934f902a4f805f9a81176b08bb0e7cf4e537f
    path: examples/jsm/objects/Lensflare.js
    lines:
      - 253
      - 282
    sha256: d209474755e3a25007d3cb561c444d78cd1554d925b3014e886dc8e96e40e489
    licence: MIT
    note: The occlusion probe - find the 16x16 pixel square around the projected light, skip if it is off screen, save those pixels, draw a magenta quad there at the light's depth with depth testing, copy the result as the occlusion texture, then draw the saved pixels back.
  - kind: code
    repo: mrdoob/three.js
    commit: 039934f902a4f805f9a81176b08bb0e7cf4e537f
    path: examples/jsm/objects/Lensflare.js
    lines:
      - 286
      - 307
    sha256: 4692ab03cd0a7b1e05342762d9715c14ce18beb412906222d3918ed6525a3522
    licence: MIT
    note: Flare placement - each element sits at the light's screen position plus minus two times that position times the element's distance (0 at the light, 0.5 at the centre, 1 at the mirrored point), sized in pixels relative to the viewport height and corrected for aspect.
  - kind: code
    repo: mrdoob/three.js
    commit: 039934f902a4f805f9a81176b08bb0e7cf4e537f
    path: examples/jsm/objects/Lensflare.js
    lines:
      - 431
      - 443
    sha256: 146a6c3d93b756ad6bc3e07e52a6b649bd0e630e7394ccabed641239a51825a4
    licence: MIT
    note: Visibility in the vertex shader - nine samples of the occlusion texture (a 3 by 3 pattern), averaged per channel, combined as red times one minus green times blue, so only pixels that stayed magenta count as visible.
  - kind: doc
    title: three.js documentation, Lensflare
    url: https://threejs.org/docs/pages/Lensflare.html
  - kind: doc
    title: three.js example, lens flares
    url: https://threejs.org/examples/webgl_lensflares.html
related:
  - rendering.screen-space-god-rays
  - rendering.mip-chain-bloom
  - rendering.camera-facing-billboard-sprites
  - rendering.two-pass-occlusion-culling
  - atmosphere.preetham-analytic-sky
  - rendering.histogram-auto-exposure
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A light position in the world, the camera, the depth buffer of the scene already drawn, and a list of flare elements, each with a texture, a size in pixels, a colour and a distance between 0 and 1. A real camera lens scatters light from a very bright source into ghosts and halos laid out along a line through the image centre; this effect imitates that with sprites. three.js ships it as the Lensflare object in its examples.

## Reference mechanism

The light is moved into view space; if it is behind the camera nothing is drawn. Otherwise it is projected to normalised screen coordinates, and the code finds the lower-left corner of a 16 by 16 pixel square centred on it. If that square does not fit fully inside the viewport, the flare is skipped.

Occlusion is measured without reading anything back to the CPU. three.js copies the 16 by 16 pixels under the light into a small texture to save them. It then draws a magenta quad over the same square at the light's depth, with depth testing on and depth writing off, so the quad only appears where nothing in the scene is in front of the light. That square is copied into a second 16 by 16 "occlusion" texture, and the saved pixels are drawn back so the frame looks untouched.

Each flare element is then drawn as a quad. In its vertex shader it samples the occlusion texture at nine points in a 3 by 3 pattern, averages each colour channel and multiplies red by one minus green by blue. A pixel that stayed magenta (red 1, green 0, blue 1) counts fully; a scene pixel does not. The product becomes the sprite's alpha. Element positions follow the line from the light through the screen centre: the light's position plus minus two times that position times the element's distance, so distance 0 sits on the light, 0.5 at the centre and 1 at the point mirrored through the centre.

## Data contract

In: light world position, camera matrices, the current colour and depth buffers, flare elements (texture, size in pixels, distance, colour). Out: flare sprites drawn additively over the frame, faded by a visibility value between 0 and 1. Internal state: two 16 by 16 textures (saved pixels and occlusion), matched to the render target's pixel type.

## Implementation sequence

1. Transform the light to view space; stop if it is behind the camera.
2. Project to normalised screen coordinates; compute the 16 by 16 square around it in pixels; stop if it is not fully on screen.
3. Copy the square's pixels to a temporary texture.
4. Draw a depth-tested, non-depth-writing magenta quad over the square at the light's depth.
5. Copy the square into the occlusion texture; draw the temporary texture back.
6. For each element, compute its position on the line through the centre and its size from the viewport height.
7. In the element's vertex shader, take nine occlusion samples, form red x (1 - green) x blue, and pass it on as alpha.
8. Draw the element additively.

## Pitfalls and failure modes

The visibility formula multiplies averaged channels, so partial cover is not linear: with three of the nine samples behind a black occluder, red and blue average 6/9 each and visibility comes out as 4/9, not 6/9. Scene colours close to magenta can fool the probe. A light just off screen gets no flare at all because the whole square must be inside the viewport, so flares pop at the edges; fade them near the border if that matters. Transparent objects that do not write depth do not block the flare. The probe reads the depth of whatever is drawn before the flare, so draw the flare after opaque geometry.

## Performance notes

Per flare per frame: two 16 by 16 copies, two small quads and one quad per element, all on the GPU with no read-back stall. The vertex shader does the nine texture reads once per vertex, not per pixel. No timings were taken for this card.

## Test vectors

Computed from the formulas in the cited code. Light at screen position (0.6, 0.2): an element at distance 0 is drawn at (0.6, 0.2), at 0.5 at (0, 0), and at 1 at (-0.6, -0.2). Nothing covering the square gives visibility 1. Three of nine samples covered by black gives (6/9) x 1 x (6/9), about 0.444; three covered by white gives 1 x (1 - 3/9) x 1, about 0.667.

## Alternatives

Hardware occlusion queries count visible pixels exactly but return results a frame or more late. Screen-space lens flares built from the bloom buffer (ghosts and halos made by flipping and sampling a blurred bright-pass image) react to every bright pixel with no per-light setup. God rays add shafts of light; they combine well with flares.

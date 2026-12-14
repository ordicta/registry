---
id: rendering.percentage-closer-soft-shadows
title: Percentage-closer soft shadows (PCSS)
summary: Make shadow-map shadows sharp where an object touches the ground and soft further away, by first finding how far the blockers are and then blurring the shadow test by a matching amount.
domain: rendering
tags:
  - shadows
  - soft-shadows
  - pcf
  - shadow-mapping
  - penumbra
status: draft
diagram:
  file: percentage-closer-soft-shadows.svg
  alt: "Left, a side view with a wide area light at the top, a blocker bar in the middle and a floor. From a floor point, two lines to the ends of the light outline the cone searched in the shadow map; the blocker inside it gives an average blocker depth. Similar triangles from the light's edges past the blocker's edge mark the penumbra width on the floor, labelled w = (dReceiver - dBlocker) x wLight / dBlocker. Right, the three steps: blocker search, penumbra estimate, then percentage-closer filtering with a kernel sized to the penumbra."
demo:
  id: pcss
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/webgl_shadowmap_pcss.html
    lines:
      - 28
      - 53
    sha256: fb7ee66245dfdde057d3bc342fed4bfc408042d2d1b1abc7d456dfef708a2849
    licence: MIT
    note: Constants and sample pattern. Light size in shadow-map units = world light size / light frustum width; near plane 9.5; 17 samples laid on a spiral of 11 rings with radius^0.75, rotated by a random angle per pixel.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/webgl_shadowmap_pcss.html
    lines:
      - 55
      - 76
    sha256: 21072a93db531a35428c48f4431ed8ded267e7b5dd788b68b8e49a974d0bc089
    licence: MIT
    note: penumbraSize = (zReceiver - zBlocker) / zBlocker (parallel planes). findBlocker - search radius from similar triangles, light size x (zReceiver - near) / zReceiver; average depths nearer than the receiver, or -1 if none.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/webgl_shadowmap_pcss.html
    lines:
      - 79
      - 94
    sha256: 142c103efbf3e7f4cdac4c46832c89554f9ca7ee8dc6c489f5d6176bbb501f83
    licence: MIT
    note: PCF_Filter. 17 samples plus the same 17 swapped and negated (34 in all) within the filter radius; returns the fraction where the receiver is not behind the stored depth.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/webgl_shadowmap_pcss.html
    lines:
      - 97
      - 114
    sha256: 7114e77e743c856c07a6a30e78ccd37c97a64f02a27bdef7f2e7e9280b6c6014
    licence: MIT
    note: PCSS. Blocker search, early out fully lit when no blocker, penumbra ratio, filter radius = ratio x light size x near / zReceiver, then PCF.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/webgl_shadowmap_pcss.html
    lines:
      - 230
      - 260
    sha256: ac0ff1ccb9b593f23033c846c465ec000321d603fb2841f45198824c93f3da80
    licence: MIT
    note: Hook-up. The PCSS code is spliced into three.js shadowmap_pars_fragment by string replacement, and the renderer uses BasicShadowMap because PCSS needs raw depth values.
  - kind: doc
    title: Fernando, Percentage-Closer Soft Shadows (NVIDIA, SIGGRAPH 2005 sketch)
    url: https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf
  - kind: doc
    title: three.js example, percent closer soft-shadows
    url: https://threejs.org/examples/webgl_shadowmap_pcss.html
related:
  - rendering.cascaded-shadow-maps
  - rendering.pbr-brdf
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

A normal shadow map holding raw depths from the light, the position of the point being shaded in the light's view, and the size of the light. The light is treated as a flat area, and blocker and receiver as parallel planes. Works on top of an existing shadow-mapping setup.

## Reference mechanism

Real shadows from a wide light are sharp where an object touches the ground and get softer the further the shadow falls from the object. Fernando's sketch builds on shadow mapping and percentage-closer filtering (PCF: compare several nearby shadow-map samples and use the fraction that pass), observing that a bigger PCF kernel gives a softer shadow, so the task is to choose the kernel size per pixel. Each pixel runs three steps. Blocker search: look at the shadow map around the pixel and average the depths that are closer to the light than the pixel; the search area depends on the light size and the receiver's distance from the light. Penumbra estimate: with the parallel planes approximation, width = (dReceiver - dBlocker) x wLight / dBlocker. Filtering: ordinary PCF with a kernel proportional to that width. It uses a single shadow map, needs no extra geometry or pre-processing, and only replaces the shadow lookup in the pixel shader.

The three.js example implements this. Its light size in shadow-map units is the world light size divided by the light frustum width. Samples are 17 points on a spiral, rotated by a random angle per pixel. `findBlocker` searches a radius of light size x (zReceiver - near) / zReceiver and returns -1 when nothing nearer than the receiver is found, in which case the pixel is fully lit and the filter is skipped. Otherwise `penumbraSize` gives (zReceiver - zBlocker) / zBlocker, the filter radius is that ratio x light size x near / zReceiver, and `PCF_Filter` takes the 17 samples plus a swapped, negated copy (34 in all) and returns the lit fraction. The example splices this into three.js's shadow shader chunk and switches the renderer to `BasicShadowMap`, because the blocker search needs real depth values rather than hardware comparison results.

## Data contract

In: shadow map (depth per texel), shadow coordinates of the pixel (uv and depth), light size in shadow-map units, near plane, sample pattern. Out: a lit fraction from 0 (fully shadowed) to 1 (fully lit) that replaces the usual hard 0 or 1 shadow test.

## Implementation sequence

1. Render the shadow map as usual, keeping raw depths readable.
2. For each pixel, transform to shadow-map space.
3. Blocker search: sample the map within the search radius; average depths nearer than the pixel.
4. If none, return fully lit.
5. Penumbra: (dReceiver - dBlocker) x light size / dBlocker, converted to a filter radius in map units.
6. PCF: sample within that radius and return the fraction that is not blocked.

## Pitfalls and failure modes

Averaging blocker depths mixes blockers at different heights, so overlapping blockers can get a penumbra that is too wide or too narrow. The parallel planes assumption breaks for slanted receivers. A fixed number of samples covers a large penumbra sparsely, giving noise (with per-pixel rotation) or banding (without); temporal anti-aliasing or a denoise pass usually follows. Depth bias is still needed against shadow acne, and too much bias detaches shadows from contact points, which is exactly where PCSS should be sharpest. The example's search and filter formulas assume a light with a perspective projection and a near plane; a directional light with an orthographic shadow map needs a different conversion from light size to shadow-map units. Shadow-map resolution still limits how sharp the contact edge can be.

## Performance notes

Fernando reports a relatively unoptimised version running at about 75 frames per second on a GeForce 7800 GTX at 640 x 480 with 36 blocker search samples and 64 PCF samples. The three.js example uses 17 search reads plus 34 filter reads for pixels near blockers, and only the 17 search reads for pixels with no blocker. No timings were taken for this card.

## Test vectors

From the penumbra formula with the receiver 6 units from a light 1.2 units wide: a blocker 4 units from the light (2 above the floor) gives a width of (6 - 4) x 1.2 / 4 = 0.6; at 3 units from the light (3 above the floor) 1.2; at 5.5 units (0.5 above the floor) 0.109. In the demo's 1D version (512 texels, 32 samples), run on 14 Dec 2026, the estimated widths at the shadow edge were exactly those values, and the measured width of the region that is partly lit was 0.108, 0.596 and 1.192 for the true soft shadow against 0.105, 0.580 and 1.161 for PCSS. With the three.js example's constants the light size is 0.005 / 3.75 = 0.00133 shadow-map units.

## Alternatives

Fixed-size PCF (three.js `PCFShadowMap`, softness set by `shadow.radius`), which is uniformly soft. Variance or exponential shadow maps, which filter cheaply but can leak light. Contact-hardening tricks in screen space. Ray-traced soft shadows where hardware allows. Cascaded shadow maps (see rendering.cascaded-shadow-maps) address resolution over distance and combine with PCSS.

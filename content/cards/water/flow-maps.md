---
id: water.flow-maps
title: Flow maps for moving water (two-phase normal scrolling)
summary: Make rivers and swamps look like they flow around rocks and bends by pushing the water's ripple texture along a painted 2D direction texture, using two copies half a cycle apart and cross-fading so each copy restarts while it is invisible.
domain: water
tags:
  - water
  - flow-map
  - normal-map
  - texture-animation
  - shaders
status: draft
diagram:
  file: flow-maps.svg
  alt: "Left top, a river bend seen from above with small arrows showing the flow map: the arrows follow the bend and swing around a rock in the middle. Left bottom, a graph over one five-second cycle. Two sawtooth lines show the texture offsets of layer A and layer B, each rising from 0 to 0.15 and dropping back, half a cycle apart. A triangle-shaped line shows the blend weight of layer B: 1 when layer A restarts, 0 when layer B restarts, so each drop happens while that layer is invisible. Right, the steps of the three.js Water2 flow."
demo:
  id: flowmap
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Water2.js
    lines:
      - 74
      - 75
    sha256: 865139317f9944b9b0cfe6ebb88492fd043dde33fa40bc685c521b5ba16e61f5
    licence: MIT
    note: The phase length (cycle 0.15 in texture units) and half of it, the fixed gap between the two layers.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Water2.js
    lines:
      - 181
      - 204
    sha256: f77ec919f2af2a26487c20f6f163037f6e1343e1185bd1369982228c359cec36
    licence: MIT
    note: Per frame on the CPU - advance the first offset by speed times frame time, keep the second exactly half a cycle ahead, and wrap whichever passes the cycle back to the start.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Water2.js
    lines:
      - 360
      - 375
    sha256: aa14fb7388c631a7f0ec6f7fc65c81f06421b55d5e64f067a50a4b35a7400433
    licence: MIT
    note: Fragment shader - read the flow vector from the flow map (or use one constant direction), shift two normal map lookups by flow times each offset, and blend them with a triangle-shaped weight.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Water2.js
    lines:
      - 124
      - 139
    sha256: b7e985f251ce1b59a925b56574dad5f33c8c73cf3662f9f5b4314c2e37c1ee52
    licence: MIT
    note: A flow map texture switches on the USE_FLOWMAP define; without one the material uses a single flow direction uniform.
  - kind: doc
    title: Alex Vlachos, Water Flow in Portal 2 (SIGGRAPH 2010 course slides, Valve)
    url: https://alex.vlachos.com/graphics/Vlachos-SIGGRAPH10-WaterFlow.pdf
related:
  - water.gerstner-waves
  - water.fft-ocean
  - water.caustics-and-depth-fog
  - rendering.hex-tiling
  - procedural.curl-noise
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A water surface is usually shaded with a tiling normal map (a texture that stores small surface tilts, so flat geometry looks rippled). Scrolling that texture in one direction makes a lake look windy but cannot make a river curve around a rock. A flow map is a second, low-resolution texture laid once over the whole water surface whose red and green channels store a 2D flow direction and speed at each point. Inputs: the flow map (or one constant direction), one or two tiling normal maps, a speed, a phase length and the frame time.

## Reference mechanism

Alex Vlachos described the method in Valve's 2010 SIGGRAPH course talk on water in Left 4 Dead 2 and Portal 2. Pushing a texture's coordinates along a flow field looks convincing for a short time and then smears, so the distortion is only run for a short window and restarted. To hide each restart there are two layers, half a window apart, and the shader fades between them. The slides report that in playtests of a Left 4 Dead 2 swamp, testers took 17% fewer wrong turns once the water flowed along the correct path, and that the flowing version cost two extra texture reads and 21 extra pixel shader instructions compared with scrolling two normal maps.

three.js implements this in its Water2 example object. On the CPU, a per-frame update adds speed times frame time to the first offset and sets the second to the first plus half a cycle (cycle is 0.15 texture units). When the first offset reaches the cycle, both go back to their starting values (0 and half a cycle); when only the second passes the cycle, it wraps by subtracting the cycle. A comment in the code notes that the gap must always be half a cycle and both values must stay inside one cycle, or the water visibly resets.

In the fragment shader, the flow vector is read from the flow map and mapped from 0..1 to -1..1 (or taken from a direction uniform when no map is given), and its x is negated. The two normal map lookups use the tiled texture coordinate plus the flow vector times each offset. The blend weight is the distance of the first offset from half a cycle, divided by half a cycle: it is 1 (all second layer) when the first offset is 0 or a full cycle, and 0 (all first layer) at half a cycle. So each layer restarts exactly when its weight is zero. The blended normal then drives the usual Fresnel mix of reflection and refraction.

## Data contract

In: flow map texture (RG = direction, 0.5 = still) or a constant 2D direction; normal maps; uniforms offset0, offset1, halfCycle and the tiling scale; frame time. Per frame: offset0 += speed x dt, offset1 = offset0 + halfCycle, then wrap. Per pixel: n = mix(N0(uv x scale + flow x offset0), N1(uv x scale + flow x offset1), |halfCycle - offset0| / halfCycle). Out: a surface normal that drifts along the flow.

## Implementation sequence

1. Author the flow map at low resolution (the slides cite roughly 4 texels per metre). Valve built theirs in Houdini from the level geometry, by combing a vector field and applying masks, rather than painting directions directly.
2. Keep two phase offsets on the CPU, exactly half a cycle apart, advanced by speed times frame time.
3. Wrap each offset when it passes the cycle length, never resetting both at an arbitrary moment.
4. In the shader, decode the flow vector and shift two normal map lookups by flow times each offset.
5. Blend the two normals with the triangle weight so each layer is invisible when it restarts.
6. Feed the blended normal into the existing water lighting (reflection, refraction, Fresnel).
7. Optionally reduce the normal strength where flow is fast, and add noise to the phase (both from the Valve slides).

## Pitfalls and failure modes

Pulsing: because the whole surface restarts in step, the ripples swell and fade on a regular beat. The Valve slides fix this by offsetting the phase per pixel with a noise texture; the three.js Water2 example does not do this. Repetition: the same patch of normal map keeps flowing through the same spot; the slides offset the second layer's texture coordinates to break it up. A cycle that is too long smears the ripples into streaks along the flow; one that is too short makes the water look like it is jittering in place. Flow maps must be stored without sRGB conversion, or 0.5 no longer means still water. Bilinear filtering of the flow map across a sharp change in direction gives a short region of near-zero flow. The flow map moves the texture, not the geometry, so it does not move floating objects unless gameplay code samples the same map.

## Performance notes

Compared with plain scrolling: one flow map read, an extra normal map read if only one was used before, and a few arithmetic instructions per pixel. The CPU update is a handful of operations per frame. The only measured figure found is the Valve one quoted above; no timings were taken for this card.

## Test vectors

JavaScript port of the cited update and blend, run on 15 Dec 2026, with the default speed 0.03 per second, cycle 0.15 and a 0.5 s step. After 1.0 s: offset0 0.03, offset1 0.105, blend weight 0.6 towards the second layer. After 2.5 s: offset0 0.075, offset1 wraps from 0.15 to 0, weight 0 (the second layer restarts while invisible). After 4.0 s: offset0 0.12, offset1 0.045, weight 0.6. After 5.0 s: offset0 reaches 0.15 and both reset to 0 and 0.075, weight 1 (the first layer restarts while invisible). One full cycle takes 0.15 / 0.03 = 5 seconds.

## Alternatives

Plain scrolling of two normal maps in different directions (cheap, no curving). Simulated surface waves (Gerstner sums or an FFT ocean), which move geometry but do not follow a river's course. Flow computed at run time from a 2D fluid simulation and written into the flow map each frame (mentioned as future work in the Valve slides). Particle-based foam or decals advected along the same flow map for extra detail.

---
id: rendering.reversed-z-depth
title: Reversed-Z depth buffer
summary: Store the near plane as depth 1 and the far plane as depth 0 in a floating-point depth buffer, so the extra precision floats have near zero lands on distant surfaces and far-away objects stop flickering through each other (z-fighting).
domain: rendering
tags:
  - depth-buffer
  - precision
  - projection
  - z-fighting
  - webgl
status: draft
diagram:
  file: reversed-z-depth.svg
  alt: "Left, two graphs of stored depth against distance from the camera, from 0.1 to 1000 metres on a log scale. In the standard graph the curve reaches 0.9 by 1 metre and hugs 1 after that, where float steps (tick marks) are coarse. In the reversed graph it falls from 1 towards 0, where float steps are packed tightly, so distant surfaces get fine steps. A note gives the measured step at 900 metres: 450 mm standard against about 0.001 mm reversed. Right, three.js's steps: reversed matrix, clip range 0 to 1, swapped depth tests and a clear to 0."
demo:
  id: revz
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/math/Matrix4.js
    lines:
      - 1142
      - 1184
    sha256: 6aa39fde2e99738320d1230ff182c7ff6b958a7403c53bddf7f343f2e2f65147
    licence: MIT
    note: makePerspective - with reversedDepth the depth row becomes c = near / (far - near) and d = far x near / (far - near), which sends the near plane to 1 and the far plane to 0; otherwise the usual WebGL (-1 to 1) or WebGPU (0 to 1) row.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/webgl/WebGLState.js
    lines:
      - 78
      - 102
    sha256: 6aaa61fbf073d6a7e6c079c3ed6600062225c2db5bec5fc21f9f13ced03f0462
    licence: MIT
    note: setReversed - switches WebGL's clip depth range to 0 to 1 with EXT_clip_control (the default -1 to 1 range would throw the precision away), then re-applies the depth clear value.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/webgl/WebGLState.js
    lines:
      - 201
      - 217
    sha256: 925c8698c4f90b51aec0ec3247628b8f2512811e409931fb4e67bfe48f65c8aa
    licence: MIT
    note: setClear - in reversed mode the depth buffer is cleared to 1 - depth, so the usual clear of 1 (far) becomes 0.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/webgl/WebGLState.js
    lines:
      - 135
      - 139
    sha256: cdcd79b3fe047cf1a25ccdbb434339f6e6bd408455c1341b52776d05a47bb353
    licence: MIT
    note: setFunc - every depth comparison is swapped through ReversedDepthFuncs before it reaches WebGL.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/utils.js
    lines:
      - 543
      - 553
    sha256: 9c8e82b2967f29598b7aa37584fcee7ec112f386272491acc37326b20c0ee4ef
    licence: MIT
    note: ReversedDepthFuncs - Less becomes Greater, LessEqual becomes GreaterEqual and the reverse; Never, Equal, NotEqual and Always stay.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/WebGLRenderer.js
    lines:
      - 2618
      - 2626
    sha256: f3e5fa1d759b7d27c3467036648bc918783b39016b218027e7d7aa7f1ab839f9
    licence: MIT
    note: When the depth buffer is reversed, any camera that is not yet marked reversed is flagged and its projection matrix rebuilt before it is uploaded.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/webgl/WebGLCapabilities.js
    lines:
      - 95
      - 102
    sha256: 85321928e1523d5a9a5ad4a83ca7da56ad207dccffe174c349dc188d55799928
    licence: MIT
    note: Reversed depth is only used when EXT_clip_control is present (otherwise a warning and the default depth buffer), and the logarithmic depth buffer option is switched off when reversed depth is on.
  - kind: doc
    title: Nathan Reed, Depth Precision Visualized (NVIDIA Developer, 2015)
    url: https://developer.nvidia.com/content/depth-precision-visualized
related:
  - rendering.two-pass-occlusion-culling
  - rendering.cascaded-shadow-maps
  - engine.floating-origin-rebasing
  - rendering.frustum-culling
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A perspective camera with a near and a far distance, and a GPU depth buffer that can store 32-bit floating-point values. In WebGL the renderer also needs the EXT_clip_control extension, because WebGL's default depth range runs from -1 to 1. The problem it solves: with a near plane of a few centimetres and a far plane of kilometres, distant surfaces that are close together (a road and its painted markings, a wall and a poster, two mountain ridges) end up with the same stored depth and flicker through each other as the camera moves. That flicker is called z-fighting.

## Reference mechanism

A perspective projection does not store distance directly. It stores a value that changes with one over the distance, so most of the range from 0 to 1 is spent close to the camera: with near 0.1 and far 1000, everything beyond 1 metre is squeezed into depths between 0.9 and 1. Floating-point numbers have the opposite bias. They are very finely spaced near 0 and coarse near 1. In the usual setup the two biases stack up, and the far scene lands on the coarsest part of the float range. Reversing the range, so the near plane is 1 and the far plane is 0, makes them cancel: distant surfaces land near 0, where floats are finest. Nathan Reed's article shows this with graphs and an error-rate simulation, and explains why it only helps a floating-point buffer with a 0 to 1 depth range (OpenGL's -1 to 1 range loses the precision before storage).

three.js builds it in four places. Matrix4.makePerspective takes a reversedDepth flag and swaps the two depth terms of the matrix so that the near plane maps to 1 and the far plane to 0. WebGLState.setReversed calls clipControlEXT to switch WebGL's clip-space depth range to 0 to 1. Because nearer now means larger, the depth test is flipped: setFunc maps Less to Greater, LessEqual to GreaterEqual and so on through a small table, and setClear clears the buffer to 1 minus the requested value, so the usual "clear to far" becomes 0. Finally the renderer marks every camera as reversed and rebuilds its projection matrix before uploading it, so scene code does not need to change.

## Data contract

In: near n and far f (0 < n < f), the field of view and aspect, a float32 depth attachment and a renderer flag. Matrix depth row: c = n / (f - n), d = f x n / (f - n); stored depth = d / distance - c, which is 1 at the near plane and 0 at the far plane. Depth test: Greater or GreaterEqual instead of Less or LessEqual. Clear value: 0. Out: a depth buffer where larger values are nearer, read by everything else that samples depth (shadow comparisons, occlusion pyramids, screen-space effects).

## Implementation sequence

1. Request a 32-bit float depth format (DEPTH_COMPONENT32F in WebGL 2, depth32float in WebGPU).
2. In WebGL, enable EXT_clip_control and set the depth range to 0 to 1; WebGPU and Direct3D already use 0 to 1.
3. Build the projection with the reversed depth row (or multiply a normal 0 to 1 projection by a matrix that maps z to 1 - z).
4. Swap every depth comparison: Less to Greater, LessEqual to GreaterEqual, Greater to Less, GreaterEqual to LessEqual.
5. Clear depth to 0 instead of 1.
6. Update every pass that reads depth: linearisation formulas, min and max reductions in depth pyramids, shadow-map comparisons and any "is this the sky" test against 1.

## Pitfalls and failure modes

With a 24-bit integer depth buffer reversing gives no gain, because the integer steps are spread evenly; the test vectors show identical numbers. In WebGL without EXT_clip_control the -1 to 1 range is mapped to 0 to 1 after the precision has already been lost, so three.js only turns reversed depth on when the capability is present. Any shader that assumes depth 1 is the sky, or that linearises depth with the standard formula, gives wrong answers until it is updated. Hierarchical depth buffers must keep the minimum instead of the maximum (the two-pass occlusion culling card notes this). Polygon offset and depth bias signs flip as well. Reversed Z does not fix precision problems in the positions themselves: very large world coordinates still need a floating origin.

## Performance notes

No extra cost per pixel: the same depth test runs with a different comparison. A 32-bit depth buffer uses the same memory as the common 24-bit depth plus 8-bit stencil format, and more if stencil is needed separately. No timings were taken for this card.

## Test vectors

three.js Matrix4.makePerspective at the cited commit, run on 14 Dec 2026, fov 60 degrees, aspect 1, near 0.1, far 1000. Reversed: c = 0.00010001, d = 0.10001; stored depth is 1 at 0.1 m, 0.0999 at 1 m, 0.0099 at 10 m, 0.0009 at 100 m and 0 at 1000 m. Standard 0 to 1 projection: 0 at 0.1 m, 0.9001 at 1 m, 0.9901 at 10 m, 0.9991 at 100 m. Smallest change in distance that changes the stored value (rounding only, no arithmetic error): at 100 m, 3.0 mm for a standard float32 or 24-bit buffer and 0.00063 mm reversed in float32; at 900 m, 450 mm standard and 0.0012 mm reversed float32. A reversed 24-bit integer buffer gives the same 450 mm as the standard one.

## Alternatives

A logarithmic depth buffer writes log-scaled depth from the fragment shader; it fixes precision, but writing depth from the fragment shader turns off the early depth test (the three.js documentation notes this), and three.js ignores the logarithmic option when reversed depth is on. Pushing the near plane out is the cheapest fix and the one with the biggest effect on a standard buffer. An infinite far plane combined with reversed Z removes the far clipping distance altogether. Splitting the scene into depth ranges rendered separately (near and far passes) was common before float depth buffers.

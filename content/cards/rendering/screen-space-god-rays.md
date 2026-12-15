---
id: rendering.screen-space-god-rays
title: Screen-space god rays by radial blur
summary: Fake light shafts as a post-process by rendering a mask of what hides the sky, blurring it along lines that run towards the sun's position on screen in a few passes of shrinking step size, and adding the result over the image.
domain: rendering
tags:
  - post-processing
  - light-shafts
  - crepuscular-rays
  - radial-blur
  - volumetric-lighting
status: draft
diagram:
  file: screen-space-god-rays.svg
  alt: Left top, a screen with a sun near the top and three dark columns in front of it. The occlusion mask marks the columns. Lines from a few pixels run towards the sun, with 6 sample dots on each; pixels whose line crosses open sky get light added, pixels whose line crosses a column stay darker, which forms shafts between the columns. Left bottom, the three passes drawn as tap spacings of 1/6, 1/36 and 1/216 of the screen that together act like 216 taps. Right, the steps of the three.js god rays example.
demo:
  id: godrays
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: beab9e845f9e5ae11d648f55b24a0e910b56a85a
    path: examples/jsm/shaders/GodRaysShader.js
    lines:
      - 7
      - 22
    sha256: 8fd31cdf1e73e127efdfb671f1bec9984a67b953f01e2dfeafff0703594ce8db
    licence: MIT
    note: The approach in the author's words - a depth-based mask blurred along radial lines from the light, in three passes of 6 taps that together act like one 216-tap blur, after the CryEngine 2 method.
  - kind: code
    repo: mrdoob/three.js
    commit: beab9e845f9e5ae11d648f55b24a0e910b56a85a
    path: examples/jsm/shaders/GodRaysShader.js
    lines:
      - 119
      - 188
    sha256: 5b7d9c60f8d685223f34c2b000121bc30f7b2b8c12a349933aeab8c776288368
    licence: MIT
    note: The generate pass - step from the pixel towards the sun by the pass's step size, take up to 6 taps that do not pass the sun, fade by the sun's depth, and divide by 6.
  - kind: code
    repo: mrdoob/three.js
    commit: beab9e845f9e5ae11d648f55b24a0e910b56a85a
    path: examples/jsm/shaders/GodRaysShader.js
    lines:
      - 241
      - 246
    sha256: 71187f24217374c068073fd6a6026d58e8e645cffb1420d04d1a9ea523682eb7
    licence: MIT
    note: The combine pass - add intensity times one minus the blurred mask to the scene colour.
  - kind: code
    repo: mrdoob/three.js
    commit: beab9e845f9e5ae11d648f55b24a0e910b56a85a
    path: examples/webgl_postprocessing_godrays.html
    lines:
      - 233
      - 237
    sha256: 6aeda0b4ea7209b9f7ce961814882c15204a05b394ebcbc70b59c4ebf66691ec
    licence: MIT
    note: Step size per pass - the filter length times taps per pass to the power of minus the pass number, so 1/6, 1/36 and 1/216 of the screen.
  - kind: code
    repo: mrdoob/three.js
    commit: beab9e845f9e5ae11d648f55b24a0e910b56a85a
    path: examples/webgl_postprocessing_godrays.html
    lines:
      - 268
      - 275
    sha256: 06c6e22636c5846cf7d6cea65229c187dd7c41ec27ef9049a186794d62a236e3
    licence: MIT
    note: Project the sun to the screen - divide by w and map to 0..1, keeping clip-space z for the visibility fade.
  - kind: code
    repo: mrdoob/three.js
    commit: beab9e845f9e5ae11d648f55b24a0e910b56a85a
    path: examples/webgl_postprocessing_godrays.html
    lines:
      - 318
      - 366
    sha256: a7299c3fb7b0a2bf3ecb4c97d9f59c273ff231c8f73fd9c05122bcc473c51e2d
    licence: MIT
    note: The frame - render depth, invert it into the mask, run the three blur passes large to small between two quarter-size targets, then composite.
  - kind: doc
    title: Kenny Mitchell, Volumetric Light Scattering as a Post-Process, GPU Gems 3, chapter 13
    url: https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-13-volumetric-light-scattering-post-process
related:
  - rendering.mip-chain-bloom
  - rendering.exponential-height-fog
  - atmosphere.volumetric-clouds
  - water.caustics-and-depth-fog
  - rendering.dual-kawase-blur
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A rendered frame with a bright light source, usually the sun, somewhere on or near the screen, and objects (trees, columns, clouds, a character) partly blocking it. The wanted look is shafts of light fanning out from the sun between the objects, as when sunlight passes through haze. True volumetric lighting marches rays through the air and tests shadows at each step, which is expensive. This technique works only on screen-space images, so it needs the depth buffer (or any mask of what blocks the sky) and the sun's position projected onto the screen. It is an approximation that only works while the sun is on screen or close to its edge.

## Reference mechanism

Kenny Mitchell's GPU Gems 3 chapter Volumetric Light Scattering as a Post-Process describes the idea: light reaching a pixel through haze depends on how much of the path towards the light is open, and that can be estimated by sampling an occlusion image along the line from the pixel to the light's screen position. The three.js god rays example, which credits the multi-pass variant to Crytek's CryEngine 2 talk, is a compact open-source version.

It renders four things per frame. First the sky and a soft sun glow into the colour target, then the scene's colours on top. Then the scene again with a depth material into a depth target that is cleared to white, so open sky is 1 and geometry is darker. A mask pass inverts that, so occluders are bright and sky is near 0, at a quarter of the screen resolution.

The generate pass is a radial blur. For each pixel it takes the vector to the sun's screen position, makes a step of the pass's step size in that direction, and adds up 6 samples of its input along that line. Samples beyond the sun are skipped, and the sum is divided by 6. A fade factor based on the sun's clip-space depth turns the effect down when the sun moves behind the camera. The trick is to run this pass three times, large steps first: step sizes are 1/6, 1/36 and 1/216 of the screen (the filter length times 6 to the power of minus the pass number). Each pass smears the previous result, so three passes of 6 taps act like one blur of 6 x 6 x 6 = 216 taps covering the whole distance to the sun, for the cost of 18 texture reads per pixel. The author notes that going from large to small steps gives less shimmer along the beams than the reverse.

The combine pass adds intensity times one minus the blurred mask to the scene colour. Where the line towards the sun crosses mostly open sky, the blurred occluder value is low and a lot of light is added; behind a column it is high and little is added, which leaves the dark gaps between shafts.

## Data contract

Inputs: scene colour, a depth or occlusion mask (open sky = 0 after inversion, occluders = 1), sun position in screen space (x, y in 0..1) and clip-space z, step length (fraction of the screen), taps per pass (6), passes (3), intensity. Outputs: two ping-pong render targets at reduced size, and the final colour. Per pass: stepSize = filterLength x taps^(-pass).

## Implementation sequence

1. Project the sun's world position with the view and projection matrices; divide x and y by w and map to 0..1.
2. Render or reuse a depth buffer and turn it into an occlusion mask at a quarter or half resolution.
3. Pass 1: radial blur with step 1/6 towards the sun, 6 taps, divide by 6, write to target A.
4. Pass 2: blur A with step 1/36 into B. Pass 3: blur B with step 1/216 into A.
5. Composite: colour + intensity x (1 - blurred), or tint the added light with the sun colour.
6. Fade the effect out as the sun leaves the screen or goes behind the camera.

## Pitfalls and failure modes

When the sun is off screen the sample lines run off the image. The shader only rejects samples past the top edge, and its comments warn of artifacts when the sun is to the left, right or below the screen; fade the effect by the sun's distance from the screen. Dividing by 6 instead of the number of taps actually taken darkens the result near the sun, where fewer taps fit before the sun, and the author notes this gives a slight bright spot at the sun even when it is hidden. The effect cannot show shafts from a light behind the camera, and it does not know about depth along the ray, so a nearby object and a far mountain cast equally long shafts. A low-resolution mask flickers as thin objects such as leaves move; blurring the mask or rendering it at higher resolution helps. Adding untinted light washes out colours; multiply by a sun colour and keep intensity modest.

## Performance notes

Three passes of 6 taps at quarter resolution is 18 bilinear reads per low-resolution pixel, plus the mask and composite passes, which is cheap on any GPU including phones. Raymarched volumetric lighting with shadow maps is more correct but costs much more. No timings were taken for this card.

## Test vectors

Traced by hand from the cited code. With filter length 1 and 6 taps, the three step sizes are 1/6 = 0.1667, 1/36 = 0.0278 and 1/216 = 0.00463 of the screen, and the passes together combine 216 taps. In pass 1, a pixel 0.1 from the sun has 0.1 / 0.1667 = 0.6 steps to the sun, so only the first tap (its own position) is counted, and the output is that tap divided by 6. A pixel 0.5 away has 3 steps, so taps 0 to 3 count. A sun projected to clip-space z of 500 gets a fade of 0.5; at 1000 or more the fade is 1, and behind the camera (negative z) it is 0.

## Alternatives

Raymarched volumetric lighting that samples a shadow map along each view ray, which gives correct shafts in any direction, including from lights behind the camera, at a higher cost. Froxel-based volumetric fog that stores scattering in a 3D grid aligned with the view. Epipolar sampling, which raymarches only along lines through the light's screen position and interpolates between them. Simple light shaft meshes or billboards placed by artists for static scenes.

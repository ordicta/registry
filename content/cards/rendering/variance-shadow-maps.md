---
id: rendering.variance-shadow-maps
title: Variance shadow maps
summary: Store the mean depth and its spread in the shadow map so it can be blurred like a picture, then use Chebyshev's inequality to estimate how much light passes, giving soft edges at the cost of some light leaking.
domain: rendering
tags:
  - shadows
  - shadow-maps
  - filtering
  - soft-shadows
  - statistics
status: draft
diagram:
  file: variance-shadow-maps.svg
  alt: "Top left, a row of light dots above a floor with a occluder. Top right, three rows of shadow-map texels: the depth the light sees, the blurred mean and the blurred spread (standard deviation), which is only large where the occluder's edges were blurred. Bottom left, a curve of the Chebyshev bound falling as the receiver gets further behind the mean, with the light-bleeding cut-off at 0.3 marked; beside it, notes on how two occluders at different depths cause light bleeding and how the cut-off hides most of it. Right, three.js's steps from the depth pass and the two blur passes to the lookup."
demo:
  id: vsm
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderLib/vsm.glsl.js
    lines:
      - 9
      - 51
    sha256: c99a313b1dae8b93dd0c0460b9972f2507c459323479f79e58536da54a29bd79
    licence: MIT
    note: The separable blur - VSM_SAMPLES taps spread over plus and minus radius texels; the vertical pass reads raw depth, the horizontal pass rebuilds the mean of squares from mean and standard deviation; writes mean and standard deviation.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderChunk/shadowmap_pars_fragment.glsl.js
    lines:
      - 195
      - 258
    sha256: f5c84f281ca2192fdce39aa322c7dc6d15cc250db4dde5c4c57619490913ad2e
    licence: MIT
    note: The lookup - lit if the receiver is not behind the mean, else variance / (variance + d squared) with variance at least 1e-7, then remapped from 0.3..0.95 to 0..1 to cut light bleeding; handles reversed depth.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/webgl/WebGLShadowMap.js
    lines:
      - 218
      - 242
    sha256: 8e2894db6cf37b492acefdd50f739ec81a1d36627bfec30b057edd2133071ade
    licence: MIT
    note: Targets - a two-channel half-float colour target with linear filtering for the moments and a float depth texture for the raw depth; point lights are not supported.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/webgl/WebGLShadowMap.js
    lines:
      - 384
      - 429
    sha256: 03c7d6344c1f4aab02218072b54436d2e0aecad62f8370b220a3b0a601c6aaec
    licence: MIT
    note: VSMPass - vertical blur from the depth texture into a second RG half-float target, then horizontal blur back into the shadow map, both sized by shadow.radius and shadow.blurSamples.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/webgl/WebGLShadowMap.js
    lines:
      - 526
      - 528
    sha256: b32d87f72e03015cdbb436f42d2d20fc2ccfbee2cc235190f3eb63a65d248bd8
    licence: MIT
    note: With VSM, objects that receive shadows are also drawn into the shadow map, so receivers contribute their own depth to the blur.
  - kind: doc
    title: Lauritzen, Summed-Area Variance Shadow Maps (GPU Gems 3, chapter 8, reviews variance shadow maps by Donnelly and Lauritzen 2006)
    url: https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-8-summed-area-variance-shadow-maps
related:
  - rendering.percentage-closer-soft-shadows
  - rendering.cascaded-shadow-maps
  - rendering.dual-kawase-blur
  - rendering.reversed-z-depth
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A directional or spot light with a shadow map: a depth image rendered from the light, where each texel holds how far the light can see before something gets in the way. A point on screen is in shadow if it is further from the light than the stored depth. That test gives a hard yes or no, so shadow edges are jagged. Blurring the depth image does not help, because averaging depths of a occluder and the floor behind it gives a depth that belongs to neither. The usual fix, percentage-closer filtering, runs many depth tests per pixel and averages the answers, which gets slow for wide soft edges. The GPU must be able to render to and filter a two-channel floating-point texture.

## Reference mechanism

Donnelly and Lauritzen's idea is to store numbers that can be averaged. Next to the depth, store depth squared. After any blur, the two channels hold the mean depth and the mean of the squared depth over the blurred area, and from them the variance (how spread out the depths are). For a receiver at depth t behind the mean, Chebyshev's inequality from statistics gives an upper limit on the share of depths in the area that are at least t: variance / (variance + (t - mean) squared). That share is the fraction of the filter area that is not occluding the receiver, which is the light amount. If the receiver is in front of the mean, it is lit. For one flat occluder over one flat receiver the bound is exact, and because the data is now an ordinary picture, it can be blurred with a cheap separable filter, mipmapped and hardware-filtered.

three.js implements this as VSMShadowMap. It renders depth into a float depth texture, then runs two blur passes over a full-screen quad. The vertical pass reads raw depths and writes the mean and the standard deviation (the square root of the variance) into a two-channel half-float target. The horizontal pass reads those, rebuilds each tap's mean of squares as standard deviation squared plus mean squared, averages, and writes mean and standard deviation into the shadow map. The tap count (blurSamples, 8 by default) and the spread (radius, in texels) come from the light's shadow settings. The lookup reads one filtered texel, applies the inequality with a minimum variance, and then remaps the result from the range 0.3..0.95 to 0..1, a standard trick against light bleeding.

## Data contract

Shadow map: RG half-float, R = mean depth, G = standard deviation, linear filtering. Per receiver in: light-space position (x, y in 0..1, depth z) plus bias. Out: visibility 0..1 = 1 if z <= mean, else clamp((v / (v + (z - mean)^2) - 0.3) / 0.65, 0, 1) with v = max(sd^2, 1e-7). Point lights are not supported in three.js's version.

## Implementation sequence

1. Render the scene's depth from the light as usual.
2. Convert to moments: write depth and depth squared (or, like three.js, mean and standard deviation) to a two-channel float target.
3. Blur with a separable filter, one horizontal and one vertical pass, at the width you want for the soft edge.
4. When shading, sample the blurred map with hardware filtering at the receiver's light-space position.
5. If the receiver is behind the mean, apply Chebyshev's bound with a small minimum variance.
6. Remap to reduce light bleeding, and tune the cut-off for your scenes.

## Pitfalls and failure modes

Light bleeding is the known weakness. Where two occluders at different depths overlap inside the blur area, the variance is large, the bound is loose, and a fully shadowed receiver behind both gets some light (see the test vectors: about 31% before the remap). The remap hides most of it but also darkens and narrows the soft edge. Precision: depth squared needs a lot of range, which is why 16-bit storage of mean and standard deviation, as three.js does, or 32-bit floats are used, and why the variance is clamped away from zero. Receivers must be in the map too (three.js draws receivers into it), otherwise the floor has no depth to average against. Contact shadows are soft by the same amount everywhere: the blur width does not grow with distance from the occluder, unlike real penumbras.

## Performance notes

One depth pass plus two full-screen blur passes over the shadow map per light per frame, then one filtered texture read per shaded pixel. A wide blur costs the same per pixel at lookup time, which is the main win over percentage-closer filtering with many taps. Memory: two half-float channels per texel plus the depth texture and one blur target. No timings were taken for this card.

## Test vectors

Computed with the cited lookup and the 0.3 / 0.65 remap on 14 Dec 2026. A filter area half covered by a occluder at depth 0.3 and half by the floor at 0.8, receiver on the floor at 0.8: mean 0.55, standard deviation 0.25, bound 0.5, after remap 0.308 (the true answer is 0.5). A quarter covered by a occluder at 0.3, the rest floor at 0.8: mean 0.675, standard deviation 0.2165, bound 0.75 (exact), after remap 0.692. Two occluders, half at 0.1 and half at 0.5, receiver at 0.6 (truly fully shadowed): mean 0.3, standard deviation 0.2, bound 0.308 (light bleeding), after remap 0.012.

## Alternatives

Percentage-closer filtering (several depth tests averaged; exact for its kernel, cost grows with softness). Percentage-closer soft shadows (varies the blur with occluder distance). Exponential shadow maps and moment shadow maps, which store other numbers for tighter bounds and less bleeding at more memory. Summed-area tables over the moments allow a different blur width per pixel.

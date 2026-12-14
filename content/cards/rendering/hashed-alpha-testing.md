---
id: rendering.hashed-alpha-testing
title: Hashed alpha testing
summary: Cut out leaves, fences and hair cards by comparing their alpha with a stable random threshold taken from a hash of the surface position, instead of a fixed 0.5, so thin cut-outs keep their coverage in the distance instead of vanishing.
domain: rendering
tags:
  - alpha-testing
  - cutout
  - foliage
  - transparency
  - hashing
status: draft
diagram:
  file: hashed-alpha-testing.svg
  alt: "Top, a leaf cut-out near, at middle distance and far away, where its mipmapped alpha has averaged down to 0.3. With a fixed 0.5 threshold the far copy is gone; with a hashed threshold about 30% of its pixels are kept. Below, how the threshold is built: a scale from the pixel size in object units, hashes of the position snapped at the two nearest power-of-two scales, a blend and a correction to an even spread between 0 and 1, then keep the pixel if alpha is at least the threshold. Right, three.js's steps."
demo:
  id: alphahash
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderChunk/alphahash_pars_fragment.glsl.js
    lines:
      - 8
      - 65
    sha256: 9371c9ef1fdfb1ce18c9d4523da1bee69a2895891d2f6acb600d1ae716453ce8
    licence: MIT
    note: getAlphaHashThreshold - grid scale from the screen derivatives of the object-space position, hashes at the two nearest power-of-two scales, a blend, the paper's correction to a uniform 0..1 value, clamped above 1e-6.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderChunk/alphahash_fragment.glsl.js
    lines:
      - 2
      - 6
    sha256: b0f0d9b1721fddaea9049f46cffab6b16ce0d6badef451b325377a9be30d80fc
    licence: MIT
    note: The test itself - discard the fragment when its alpha is below the hashed threshold.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderChunk/begin_vertex.glsl.js
    lines:
      - 4
      - 8
    sha256: 1176eaba69caaa3d938915285505490139f975115498edf796a5b21d760ff51a
    licence: MIT
    note: The hash input is the untransformed object-space vertex position, copied to a varying before skinning or morphing.
  - kind: doc
    title: Wyman and McGuire, Hashed Alpha Testing (I3D 2017, NVIDIA Research page)
    url: https://research.nvidia.com/publication/2017-02_hashed-alpha-testing
related:
  - rendering.weighted-blended-oit
  - rendering.temporal-antialiasing
  - vegetation.grass-blade-fields
  - procedural.pcg-random
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

Surfaces drawn as simple flat cards whose texture alpha marks which parts are solid: leaves on a tree, a chain-link fence, grass, strands of hair. The cheap way to draw them is alpha testing: throw away every pixel whose alpha is below a fixed threshold (often 0.5), and draw the rest as solid, which needs no sorting. Alpha testing has a known flaw. When the card is far away, the GPU reads a smaller, averaged copy of the texture (a mipmap), so a thin leaf that was solid in 30% of the texels shows up as alpha 0.3 everywhere, and every pixel fails the test. Trees thin out and fences disappear with distance. The renderer must expose the surface position and its screen-space derivatives in the pixel shader.

## Reference mechanism

Wyman and McGuire replace the fixed threshold with a random one between 0 and 1. A pixel with alpha 0.3 then survives 30% of the time, so on average coverage matches the texture at any distance. Truly random numbers would sparkle from frame to frame, so the threshold comes from a hash (a function that scrambles its input into a random-looking number) of the surface's own position, which stays put when the camera moves. To keep the noise about one pixel in size, the position is snapped to a grid whose cell size follows how much the position changes from one pixel to the next. The grid is computed at the two nearest power-of-two scales and the two hashes blended by the fraction in between, so the pattern does not jump when the distance changes. Blending two random values makes middling values more likely, so a final correction (from the paper) spreads the result evenly over 0..1 again.

three.js turns this on with a material's alphaHash flag. It measures the largest screen derivative of the object-space position, sets the grid scale to 1 / (0.05 x that), and takes floor(scale x position) at the two nearest powers of two, each fed through a sine-based 3D hash. It blends the two by the fractional part of log2 of the scale, applies the three-case correction, clamps the result to at least 1e-6 so alpha 0 is always discarded, and discards the pixel if its alpha is below that threshold.

## Data contract

Per fragment in: alpha (after texture and material opacity), object-space position. Out: keep or discard. Threshold = clamp(correct(mix(hash(floor(s0 x p)), hash(floor(s1 x p)), f), f), 1e-6, 1), where s = 1 / (0.05 x max(|dp/dx|, |dp/dy|)), s0 = 2^floor(log2 s), s1 = 2^ceil(log2 s), f = fract(log2 s). The 0.05 is three.js's tuned value; its comment says it came from trials.

## Implementation sequence

1. Pass the object-space position to the pixel shader.
2. Compute the grid scale from the derivatives of that position.
3. Hash the snapped position at the two neighbouring power-of-two scales and blend.
4. Apply the correction so thresholds are evenly spread.
5. Discard if alpha is below the threshold, and keep depth writes on so the cut-outs sort themselves like opaque geometry.
6. Pair with temporal antialiasing or multisampling to smooth the noise.

## Pitfalls and failure modes

The result is noisy: a surface at alpha 0.5 shows as a speckle of half its pixels. Without temporal antialiasing or many samples per pixel this looks grainy; the paper also describes combining it with alpha-to-coverage. Up close the edges are a little rougher than a clean 0.5 cut. The hash in three.js is built from sine, and sine precision varies between GPUs, so the exact speckle pattern can differ from one device to another. If the hash were taken in world space, a moving object would get new thresholds every frame and shimmer; three.js hashes the object-space vertex position (before skinning or morphing), which stays fixed when the whole object moves or bends. Very large objects lose precision in the snapped coordinates far from their origin.

## Performance notes

A handful of arithmetic operations and two derivative reads per pixel; no extra passes, no sorting and no memory. Like any discard, it can stop the GPU from using early depth tests on some hardware, so draw these materials after the fully opaque ones. No timings were taken for this card.

## Test vectors

The correction step, run on 14 Dec 2026 with the cited formula: blend fraction 0.5 maps a blended value of 0.25 to 0.125 and 0.75 to 0.875; fraction 0.25 maps 0.5 to 0.5 and 0.1 to 0.0267. In a check with 200,000 random pairs at fraction 0.3, the corrected thresholds filled ten equal bins between 9.9% and 10.1% each (evenly spread). Grid scale: a position derivative of 0.01 units per pixel gives scale 2000, so the two grids are 1024 and 2048 and the blend fraction is 0.966.

## Alternatives

Fixed-threshold alpha testing (crisp, but distant cut-outs vanish). Alpha-to-coverage with multisampling (turns alpha into covered samples; needs MSAA). Rescaling the alpha in each mipmap level so its coverage is preserved (fixes the vanishing for a fixed threshold, but is baked into the texture). Real blending with sorting or order-independent transparency (smooth, but costs sorting or extra buffers).

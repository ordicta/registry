---
id: lighting.spherical-harmonics-irradiance
title: Spherical-harmonics irradiance
summary: Store all the light arriving at a point as 9 coloured numbers, then light any surface direction with a short polynomial instead of looping over the whole sky. The original paper measured under 1% average error.
domain: lighting
tags:
  - spherical-harmonics
  - irradiance
  - light-probes
  - diffuse
  - image-based-lighting
status: draft
diagram:
  file: spherical-harmonics-irradiance.svg
  alt: "Left, a circle of incoming light around a point, brighter where a sun is. An arrow labelled project leads to nine boxes in rows of one, three and five: the coefficients for bands 0, 1 and 2. An arrow labelled evaluate leads to a shaded ball and the note that diffuse light for a normal is a quadratic in its x, y and z. Right, the steps: sum radiance times basis times solid angle for every texel, store 9 RGB numbers per probe, then evaluate with band weights pi, 2 pi over 3 and pi over 4."
demo:
  id: shirradiance
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/math/SphericalHarmonics3.js
    lines:
      - 84
      - 109
    sha256: 331d269d666b6c01abc704f52bc3a506db1880a16623248c7caed9f0dc3e4974
    licence: MIT
    note: getAt. Radiance in a direction from the 9 coefficients - band 0 constant 0.282095, band 1 0.488603 times y, z, x, band 2 quadratic terms with 1.092548, 0.315392 and 0.546274.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/math/SphericalHarmonics3.js
    lines:
      - 119
      - 144
    sha256: 5ec3b2a37319a0f7e651e59f4c99a54678e6abe4d84e84de8cd36d591490928b
    licence: MIT
    note: getIrradianceAt. The same polynomial with each band scaled by the cosine-lobe weights pi, 2pi/3 and pi/4 (premultiplied constants commented in the code), giving irradiance for a normal.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/math/SphericalHarmonics3.js
    lines:
      - 316
      - 337
    sha256: 5c02e4283b8caf383d64722716df3f8ae66f2a854222d235a9b945d15e04b7be
    licence: MIT
    note: getBasisAt. The 9 basis function values for a unit direction, used when projecting light onto the coefficients.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/lighting/LightProbeGrid.js
    lines:
      - 89
      - 150
    sha256: f6907db5fbcb6dfa82d036fa1490e7e3f205e021aeaffd2e8d4680db7466d16a
    licence: MIT
    note: projectSHNode. For each cube face texel - exact solid angle from the atan area formula, direction from the face axes, and radiance times basis times solid angle summed per coefficient.
  - kind: doc
    title: Ramamoorthi and Hanrahan, An Efficient Representation for Irradiance Environment Maps (SIGGRAPH 2001)
    url: https://graphics.stanford.edu/papers/envmap/envmap.pdf
  - kind: doc
    title: Sloan, Stupid Spherical Harmonics (SH) Tricks
    url: https://www.ppsloan.org/publications/StupidSH36.pdf
related:
  - lighting.ddgi-probes
  - rendering.pbr-brdf
  - atmosphere.sky-atmosphere-luts
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Mirror-like and glossy reflections, which these nine coefficients cannot describe."
  - "The captured cube map or environment, which projection only reads."
  - "Direct light from lamps, which is added separately."
---

## Inputs and assumptions

Light arriving at one point from every direction (for example a cube map captured at a probe position, or an environment map), assumed to come from far away. Surfaces that are lit by it are diffuse (matte). Each colour channel is handled separately.

## Reference mechanism

Ramamoorthi and Hanrahan show that the light a matte surface receives (irradiance) is very smooth, because it is the incoming light blurred by a cosine lobe. Written in spherical harmonics, a set of basis functions on the sphere grouped into bands of rising detail, the cosine lobe's higher bands fall off so fast that only bands 0, 1 and 2 matter: 9 coefficients per colour channel. They state that the maximum error for any pixel is 9% of the total light, the average error over all directions is under 3% for any physical lighting, and on the natural environment maps in their paper the average error was under 1% with a maximum under 5%. The irradiance is then a quadratic polynomial in the normal's x, y and z.

Projection is a weighted sum: for every sample of incoming light, add radiance times each basis function times the solid angle the sample covers. three.js `LightProbeGrid` does this per cube face texel, computing each texel's exact solid angle with an arctangent area formula (texels near cube corners cover less of the sphere) and the texel's direction from the face axes. `getBasisAt` gives the 9 basis values for a direction. At shading time `getIrradianceAt` multiplies each coefficient by its basis value and by the band's cosine-lobe weight (pi for band 0, 2pi/3 for band 1, pi/4 for band 2; the code stores the products, such as 0.886227 = pi x 0.282095). `getAt` evaluates the same coefficients without the weights, which gives the smoothed radiance in a direction instead of irradiance.

## Data contract

In: radiance samples with directions and solid angles (or a cube map). Stored: 9 RGB coefficients per probe (27 numbers), ordered as in three.js: band 0; band 1 as y, z, x; band 2 as xy, yz, 3z^2 - 1, xz, x^2 - y^2. Out: irradiance for a unit normal. For a matte surface the outgoing colour is albedo x irradiance / pi.

## Implementation sequence

1. Capture or load the incoming light around the probe.
2. For each sample: direction, solid angle, radiance.
3. Add radiance x basis(direction) x solid angle into each of the 9 coefficients.
4. Store the coefficients (per probe, or interpolate between probes).
5. When shading, evaluate the band-weighted polynomial at the surface normal.
6. Divide by pi and multiply by albedo for a matte surface.

## Pitfalls and failure modes

Bright small lights such as the sun cause ringing: cutting the series at band 2 can give dips and even slightly negative values on the far side, so clamp to zero. Mixing up conventions breaks lighting silently: whether the stored numbers are radiance or irradiance, whether pi is already folded in, and the axis order (three.js uses y-up and puts y first in band 1). Equal weights per cube texel instead of true solid angles over-weight the cube corners. The 9 numbers only describe diffuse light; shiny reflections and shadows from the probe need other methods. Light from a nearby source is not uniform across a large object, so one probe per object can look wrong; grids of probes interpolate between positions.

## Performance notes

Projection costs about 9 multiply-adds per sample per channel, O(9S) for S samples as the paper states, against a full integral per output direction for brute-force filtering. Shading costs 9 multiply-adds per channel and no texture reads. Storage is 27 numbers per probe. No timings were taken for this card.

## Test vectors

From a JavaScript port of `getBasisAt` and `getIrradianceAt`, run on 14 Dec 2026. Uniform radiance of 1 projected with 600 evenly spread directions gives a first coefficient of 3.5449 (0.282095 x 4pi) and irradiance 3.1416 (pi) for every normal. A sky with radiance max(0, y), projected with 20,000 directions, gives irradiance 2.0780 straight up, -0.0164 straight down and 0.6627 sideways; summing over all directions gives the exact values 2.0944 (2pi/3), 0 and 0.6667 (2/3). The small negative value is the ringing described above.

## Alternatives

A blurred irradiance cube map (more memory, any detail level). Ambient cubes with one colour per axis direction (6 colours). Only bands 0 and 1 (4 coefficients) when memory is tight, at lower accuracy. Probe grids updated at run time, such as DDGI (see lighting.ddgi-probes). Spherical Gaussians for sharper lobes.

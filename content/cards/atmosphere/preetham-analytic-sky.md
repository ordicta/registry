---
id: atmosphere.preetham-analytic-sky
title: Analytic daylight sky (Preetham-style scattering)
summary: Shade each sky pixel from closed-form formulas, not tables - Rayleigh and Mie coefficients set from the sun height, an air-mass estimate for the view ray, and phase functions for light scattered towards the viewer.
domain: atmosphere
tags:
  - sky
  - atmospheric-scattering
  - rayleigh
  - mie
  - daylight
status: draft
diagram:
  file: preetham-analytic-sky.svg
  alt: "Left, a curved slice of atmosphere over flat ground with the sun low on the right. Two view rays leave the camera: one straight up, with air mass about 1, and one near the horizon, with air mass about 36, much longer inside the air. Dotted arrows show sunlight scattering towards the camera. Below, bars give the red, green and blue light left after each ray: about 0.95, 0.89 and 0.77 at the zenith and 0.16, 0.01 and 0.00 at the horizon, which is why the horizon turns orange. Right, the steps of the three.js Sky shader."
demo:
  id: prsky
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Sky.js
    lines:
      - 317
      - 342
    sha256: 4f9f6a776fcbb16cf948b5c1b720a4440cdb9636e4dd39459b1f0c1f34adfefa
    licence: MIT
    note: Constants - wavelengths of 680, 550 and 450 nanometres for red, green and blue, a precomputed Rayleigh coefficient per channel, the Mie constant, the sun intensity falloff past an angle a little beyond the horizon, and the turbidity-driven Mie total.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Sky.js
    lines:
      - 364
      - 386
    sha256: 55332b2eda26d2ccdf19f1b11514d6710fec6990606a1bab4450f0ade5b0f5ad
    licence: MIT
    note: Per-vertex setup that is the same for every pixel - sun direction, sun energy after a small ozone absorption, the Rayleigh coefficient faded once the sun is below the horizon, and Mie extinction scaled by the user's coefficient and colour.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Sky.js
    lines:
      - 454
      - 472
    sha256: 56c27d3bcfa3ebda566c9da484d8aacfdbcea8171be1b079e71c9cac761133e0
    licence: MIT
    note: Optical lengths of 8.4 km for air molecules and 1.25 km for haze at the zenith, the sun's angular radius, the Rayleigh phase function and the Henyey-Greenstein phase function used for Mie.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: examples/jsm/objects/Sky.js
    lines:
      - 477
      - 520
    sha256: 659379e48414fd2cf5111da904d305095847865499e89318b55981879c32e5d2
    licence: MIT
    note: Per pixel - an air-mass fit from the view ray's height above the horizon, extinction from both scatterers, in-scattered light from the two phase functions, a horizon tint, a dim night floor and a limb-darkened sun disc.
  - kind: doc
    title: A. J. Preetham, Peter Shirley and Brian Smits, A Practical Analytic Model for Daylight (SIGGRAPH 1999)
    url: https://courses.cs.duke.edu/cps124/fall01/resources/p91-preetham.pdf
  - kind: doc
    title: Lukas Hosek and Alexander Wilkie, An Analytic Model for Full Spectral Sky-Dome Radiance (SIGGRAPH 2012), project page
    url: https://cgg.mff.cuni.cz/projects/SkylightModelling/
  - kind: doc
    title: three.js example, webgl_shaders_sky
    url: https://threejs.org/examples/webgl_shaders_sky.html
related:
  - atmosphere.precomputed-scattering
  - atmosphere.sky-atmosphere-luts
  - atmosphere.volumetric-clouds
  - rendering.exponential-height-fog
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

A sun direction, a few artistic knobs (turbidity or haze amount, Rayleigh strength, Mie coefficient and how strongly haze scatters forwards) and the direction from the camera through each sky pixel. The viewer is assumed to stand on the ground inside a single uniform atmosphere; there is no flying to space and no multiple scattering between air layers. An analytic sky like this is popular for web and mobile games, tools and quick prototypes because it needs no precomputed textures and changes instantly when the sun moves. Rayleigh scattering is light bouncing off air molecules, much stronger for blue than red, which is why the sky is blue. Mie scattering is light bouncing off larger particles such as haze and dust, roughly the same at every wavelength and strongly forwards, which makes the bright glow around the sun.

## Reference mechanism

Preetham, Shirley and Smits published a sky model in 1999 that fits measured daylight with simple formulas driven by sun position and turbidity. The three.js Sky object descends from a shader that uses Preetham's scattering constants with a single-scattering approximation, and it has gained extras over time (ozone absorption, phase spread, a limb-darkened sun and a cloud layer). This card covers the scattering part.

Work that is the same for the whole sky runs in the vertex shader. The sun's energy falls off smoothly past a cutoff angle just over 92 degrees from straight up, so the sky darkens gradually after sunset instead of switching off. The Rayleigh coefficients come from a precomputed formula with the wavelength to the fourth power in the denominator, so blue scatters about 5.2 times as strongly as red. The Rayleigh strength stays at its set value while the sun is up and fades once the sun drops below the horizon. Mie extinction is the turbidity-based total times the user's coefficient and a per-channel colour.

Each pixel then estimates the air mass, the relative length of the view ray inside the atmosphere: about 1 straight up and about 36 at the horizon, from a rational fit to the Kasten and Young formula. Extinction is the exponential of minus coefficient times optical length for both scatterers, and it is strongest for blue on long horizon paths. In-scattered light is the sun's energy times the ratio of scattering in the view direction (each coefficient times its phase function) to total extinction, times one minus the extinction. The Rayleigh phase function is (3 / 16 pi) times (1 + cos squared theta); Mie uses Henyey-Greenstein with a forward bias g, 0.8 by default. A small constant adds a night floor, and a disc of the sun's angular size is added on top.

## Data contract

Uniforms: sunPosition (vector), rayleigh (default 1), mieCoefficient (default 0.005), mieDirectionalG (default 0.8), turbidity (default 2, deprecated in favour of folding it into mieCoefficient), plus tint and cloud knobs. Per pixel input: world position on a large box around the camera. Output: linear HDR radiance with depth forced to the far plane, which needs tone mapping (and usually exposure) afterwards. The three.js example's Earth preset sets rayleigh 3, mieCoefficient 0.025 and mieDirectionalG 0.7, with ACES filmic tone mapping at an exposure of 0.05; the demo and technique visual on this card use those scattering settings.

## Implementation sequence

1. Draw a large inside-out box or sphere centred on the camera, forcing its depth to the far plane.
2. Once per frame or per vertex: normalise the sun direction, compute sun energy with the cutoff falloff, and set Rayleigh and Mie extinction coefficients per colour channel.
3. Per pixel: view direction, cosine of its zenith angle clamped at 0, air mass from the fit, optical lengths for molecules and haze.
4. Extinction Fex = exp(-(betaR x sR + betaM x sM)).
5. In-scattering: sun energy x (betaR x RayleighPhase + betaM x MiePhase) / (betaR + betaM) x (1 - Fex), with the horizon tweaks the shader applies.
6. Add the night floor times Fex and the sun disc times the sun energy times Fex.
7. Tone map and expose the result together with the rest of the scene.

## Pitfalls and failure modes

Below the horizon the formulas are not meaningful; the shader clamps the zenith cosine at 0 and masks the phase terms there, so the lower half of the box shows a horizon tint rather than ground. The output is HDR and very bright near the sun, so leaving out tone mapping gives a white sky. Turbidity was deprecated in three.js r188 and setting it prints a warning; old tutorials still set it. A single-scattering model with one air layer cannot show the purple twilight or the dark-blue overhead sky at dusk that table-based models get. Sun intensity drops to zero at the cutoff, about 2.3 degrees below the horizon, so a game whose sun keeps going down needs its own night sky. The sky does not light the scene on its own: use it to bake an environment map or set the ambient light separately, or objects will not match it.

## Performance notes

All of it is a few exponentials, a square root and some multiplies per pixel, plus the vertex work, with no textures for the scattering part, so it runs on phones. The cloud layer in the current three.js Sky adds noise texture lookups and branches and is the expensive part. No timings were taken for this card.

## Test vectors

JavaScript port of the cited lines, run on 15 Dec 2026, with default uniforms (rayleigh 1, mieCoefficient 0.005, turbidity 2, Mie colour (0.451, 0.681, 1.0)). Sun energy for the sun straight up is 658.38, at 60 degrees from the zenith 313.34, at the horizon 26.494, about 1.1 degrees below the horizon 13.426, and 0 at 2.9 degrees below; the cutoff angle is 92.308 degrees. Blue Rayleigh over red Rayleigh is 5.214, equal to (680 / 450) to the fourth power. Air mass is 0.999 at the zenith, 1.993 at 30 degrees elevation, 9.193 at a zenith cosine of 0.1 and 36.510 at the horizon. Extinction (red, green, blue) is 0.951, 0.890, 0.772 straight up and 0.157, 0.014, 0.000 at the horizon. Rayleigh phase is 0.1194 towards the sun and 0.0597 at 90 degrees; Henyey-Greenstein with g = 0.8 gives 3.581 towards the sun, 0.0136 at 90 degrees and 0.00491 directly away.

## Alternatives

Precomputed scattering tables (Bruneton) or Hillaire's small look-up tables (see the related cards), which handle multiple scattering, space views and twilight better at the cost of precomputation passes. The Hosek-Wilkie model, a later fitted analytic model that is more accurate near the horizon and at high turbidity. A hand-painted gradient or HDR photograph for a fixed time of day.

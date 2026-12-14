---
id: rendering.exponential-height-fog
title: Exponential height fog
summary: Fog that is thick near the ground and thins out with altitude, shaded per pixel with a closed-form answer for how much fog lies along the line from the camera to the surface, so valleys fill with haze while hilltops and the sky stay clear.
domain: rendering
tags:
  - fog
  - height-fog
  - atmosphere
  - beer-lambert
  - post-processing
status: draft
diagram:
  file: exponential-height-fog.svg
  alt: "Left, a side view of fog whose density falls off exponentially with height above a fog floor, shown as horizontal bands fading upwards, with a camera above the floor and three rays: a flat ray, a rising ray and a ray down into a valley. Labels give the density law, the optical path formula with its flat-ray limit, and Beer-Lambert opacity. Right, Filament's steps, from the per-frame constant on the CPU to the capped opacity and sun glow in the shader."
demo:
  id: heightfog
  animated: true
references:
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/surface_fog.fs
    lines:
      - 22
      - 45
    sha256: fcf1b58f2add122d167842b83f197e5c830b9145b72370b1847d9fe7e2f81bd3
    licence: Apache-2.0
    note: The fog integral - optical path per metre for the ray's height change, guarded near zero, times the distance past the fog start, then Beer-Lambert transmittance and a capped opacity.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/surface_fog.fs
    lines:
      - 8
      - 20
    sha256: b3419ce14469eb9000ee6b27635b33cd1b4c5a02434e29784d8d327335f9f278
    licence: Apache-2.0
    note: Early outs - no fog in front of the start distance or beyond the cut-off distance (used to leave the skybox alone).
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: shaders/src/surface_fog.fs
    lines:
      - 66
      - 81
    sha256: ea5deda097f7adbe3b29b48a199bda5882eae6be644708a9294ccb9964b3d2cc
    licence: Apache-2.0
    note: Sun glow - a second integral from a separate start distance, weighted by a power of the angle between the view and the sun, added as sun-coloured fog.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: filament/src/ds/ColorPassDescriptorSet.cpp
    lines:
      - 202
      - 208
    sha256: 735323d6732c1da753edfca48e9b940f02cad21e007594386973cc30de7016cc
    licence: Apache-2.0
    note: Per-frame constant - minus falloff times the camera's height above the fog floor, computed once on the CPU.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: filament/src/ds/ColorPassDescriptorSet.cpp
    lines:
      - 245
      - 270
    sha256: 7ed374b5550d6533dd1829e540d573c379767b81b0f3da4fe47a20165be22218
    licence: Apache-2.0
    note: The formula written out in comments, and the packed uniforms - density, the exponent and density times exp(exponent) - plus the slope used by the linear fog mode.
  - kind: code
    repo: google/filament
    commit: cc082ba3e46fce3951c7b40f87f30b551ce479a9
    path: filament/include/filament/Options.h
    lines:
      - 227
      - 243
    sha256: e85d0a46774022b1a2ad1fb550168d92db95fdbe16f772d9b3014a46d4db961c
    licence: Apache-2.0
    note: Parameters - the fog floor height and the height falloff in 1/m, where 1/falloff is the climb over which density drops by a factor of e.
  - kind: doc
    title: Inigo Quilez, Fog (article on distance, sun-tinted and height-based fog)
    url: https://iquilezles.org/articles/fog/
related:
  - atmosphere.sky-atmosphere-luts
  - atmosphere.precomputed-scattering
  - atmosphere.volumetric-clouds
  - water.caustics-and-depth-fog
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

For each pixel: the vector from the camera to the surface (its length is the distance, its vertical part is how much the line climbs or drops), and per frame: the camera's height above the fog floor, a density at the floor, a height falloff, a fog colour, and optional start and cut-off distances. The fog is assumed to have a density that falls off exponentially with height, d(h) = density x exp(-falloff x h), and to be the same everywhere at a given height. That is a rough match for ground haze and mist, which collect low down. Light is assumed to scatter evenly, so fog adds a flat colour rather than real shadows or light shafts.

## Reference mechanism

Fog hides a surface in proportion to how much fog the line of sight passes through, its "optical path". Beer-Lambert's law turns that into how much of the surface still shows: transmittance = exp(-optical path), and fog opacity = 1 - transmittance. With constant density, the optical path is just density x distance. With density that falls off with height, the path has to be added up along the ray, and because the density is an exponential, the sum has a short exact formula: density x exp(-falloff x camera height) x (1 - exp(-falloff x climb)) / (falloff x climb), all times the distance. Inigo Quilez's fog article derives the same integral, and Filament's shader comments credit Carsten Wenzel's talk on atmospheric effects at Crytek.

Filament splits the work. Once per frame, on the CPU, it computes -falloff x (camera height - fog height) and density x exp of that, which are the same for every pixel. Per pixel, the shader computes falloff x the ray's vertical change, and if that is not tiny it forms the optical path for one metre of this ray; when it is tiny (a flat ray) the formula would divide by zero, so it uses the limit, which is just the density at the camera's height. It multiplies by the distance past the fog start, applies Beer-Lambert and caps the opacity at a maximum. Pixels nearer than the start, or further than a cut-off distance (used to keep fog off a skybox), get no fog. The fog colour can be tinted by the environment light, and a second, separate integral adds sun-coloured glow when looking towards the sun.

## Data contract

Per frame (CPU): e = -falloff x (camera y - fog height); uniforms density, e, density x exp(e), falloff, start, cut-off, maximum opacity, colour. Per pixel: view = surface - camera; d = |view|; fh = falloff x view.y; path per metre = density x exp(e) when |fh| <= 0.00125, else (density x exp(e) - density x exp(e - fh)) / fh; optical path = path per metre x max(d - start, 0); opacity = min(1 - exp(-optical path), maximum). Output: colour x opacity (premultiplied) and opacity, blended over the lit surface.

## Implementation sequence

1. Pick the fog floor height, density at the floor and falloff (1 / falloff = the climb over which the fog thins by a factor of e, about 2.7).
2. Each frame, compute the camera's height above the floor and the two constants that depend on it.
3. Per pixel (in the material or a full-screen pass using depth), build the view vector and its vertical part.
4. Compute the path per metre, switching to the flat-ray limit near zero, and multiply by the distance past the start.
5. Convert to opacity with exp, cap it, and blend the fog colour over the surface.
6. Optionally add a sun glow term and leave the skybox out with a cut-off distance.

## Pitfalls and failure modes

The flat-ray case divides by zero unless it is handled; Filament switches to the limit below a small threshold. Filament scales the whole ray's average density by the distance past the start, so a start distance shortens the path but does not change which heights the average covers; this is an approximation, not an exact integral from the start point. Large falloff or camera heights push the exp terms towards overflow or zero; Filament declares the density, falloff and path values as high precision, and a port to half-precision shaders would lose them. Fog is computed per surface, so transparent objects, particles and the sky need the same function, or they will look unfogged against a fogged background. Uniform fog colour cannot show shadows in the fog or light shafts; those need volumetric fog. A camera far above the floor sees almost no fog on horizontal rays, which is correct but can surprise artists who tuned density at ground level.

## Performance notes

Per pixel: one length, two exp calls and one division, the same order of cost as plain distance fog. Everything that depends only on the camera is computed once per frame on the CPU. No timings were taken for this card.

## Test vectors

Computed from the cited formula on 14 Dec 2026, density 0.1 per metre at the floor, falloff 1 per metre, no start distance, maximum opacity 1. Camera at the floor, flat ray 10 m: optical path 1.0, transmittance 0.3679, opacity 0.6321. Camera at the floor, ray climbing 2 m over 10 m: path per metre 0.043233, optical path 0.432332, opacity 0.3510. Camera 5 m up, flat ray 10 m: optical path 0.006738, opacity 0.0067. Camera 5 m up, looking down 5 m to the floor over 10 m: path per metre 0.019865, opacity 0.1802. Same climbing ray with a 4 m start: optical path 0.043233 x 6 = 0.259399, opacity 0.2285.

## Alternatives

Constant-density exponential fog (density x distance), cheaper but the same at every height. Linear fog between two distances, which Filament also offers. Froxel volumetric fog (a 3D grid aligned with the view frustum, filled with density and lit per cell), which shows shadows and local lights at much higher cost. Ray-marched fog through a density texture for clouds and smoke. Precomputed atmospheric scattering for whole-sky haze at planet scale.

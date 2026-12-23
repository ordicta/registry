---
id: lighting.split-sum-ibl
title: Split-sum image-based lighting
summary: Light glossy and rough materials from an environment map by splitting the reflection integral into a cube map blurred more at each mip for rougher surfaces and a 2D table of the BRDF's scale and bias, read once each per pixel.
domain: lighting
tags:
  - ibl
  - environment-map
  - pbr
  - prefiltering
  - importance-sampling
status: draft
diagram:
  file: split-sum-ibl.svg
  alt: "Left top, a row of five cube-map mip levels from sharp to very blurred, labelled roughness 0, 0.25, 0.5, 0.75 and 1, showing that each smaller mip stores the environment pre-blurred for a rougher surface. Left bottom, a square lookup table with view angle NdotV across and roughness up, drawn as a gradient, with its red channel the Fresnel scale A and green channel the bias B. Below, the runtime formula: specular equals prefiltered colour at lod roughness times (mips minus 1), times F0 times A plus B. Right, the steps of the Khronos IBL sampler and sample renderer."
demo:
  id: splitsum
  animated: false
references:
  - kind: code
    repo: KhronosGroup/glTF-IBL-Sampler
    commit: bd32f8a9ae502df5797ad18c705312eda247dbfd
    path: lib/source/shaders/filter.frag
    lines:
      - 156
      - 177
    sha256: 3eb7f5ff630ca417911c695bdff4912046202cf8940303e5588e4f5de374f30d
    licence: Apache-2.0
    note: GGX importance sample - turn a 2D quasi-random point into a half-vector angle that follows the GGX distribution for this roughness, with its probability for picking a mip level.
  - kind: code
    repo: KhronosGroup/glTF-IBL-Sampler
    commit: bd32f8a9ae502df5797ad18c705312eda247dbfd
    path: lib/source/shaders/filter.frag
    lines:
      - 278
      - 302
    sha256: c5e85a674dc46827b8b96d55fbaf73423fbd9c0cabd4cf7e05227954879fbb1b
    licence: Apache-2.0
    note: Filtered importance sampling - read each sample from a mip whose texels cover about the same solid angle as the sample, so a few hundred samples give a smooth result without fireflies.
  - kind: code
    repo: KhronosGroup/glTF-IBL-Sampler
    commit: bd32f8a9ae502df5797ad18c705312eda247dbfd
    path: lib/source/shaders/filter.frag
    lines:
      - 304
      - 366
    sha256: 5833b1b954649e7ed3576d973892561acdb658ec04c31122480683fa322a84f0
    licence: Apache-2.0
    note: Prefilter one texel - assume the view direction equals the normal, reflect the view about each sampled half-vector, and average the environment weighted by NdotL.
  - kind: code
    repo: KhronosGroup/glTF-IBL-Sampler
    commit: bd32f8a9ae502df5797ad18c705312eda247dbfd
    path: lib/source/shaders/filter.frag
    lines:
      - 385
      - 426
    sha256: eda2d8ebef3299632f9d84c1d0847fc7e1b969ee923379373997a128332f3827
    licence: Apache-2.0
    note: The BRDF lookup table - for a view angle and roughness, integrate the GGX visibility over sampled directions, splitting Schlick's Fresnel so F0 factors out as a scale (A) and a bias (B).
  - kind: code
    repo: KhronosGroup/glTF-IBL-Sampler
    commit: bd32f8a9ae502df5797ad18c705312eda247dbfd
    path: lib/source/lib.cpp
    lines:
      - 988
      - 994
    sha256: ab18a3a3d3b5db3c5977103a4027fa878707bdc77a30f5184793b7e52af97175
    licence: Apache-2.0
    note: Roughness per mip - mip level m of N is filtered for roughness m / (N - 1), so the sharp base level is roughness 0 and the last level roughness 1.
  - kind: code
    repo: KhronosGroup/glTF-Sample-Renderer
    commit: 57378065370e8f435b929a9f7dc9f15fa9f8a3a7
    path: source/Renderer/shaders/ibl.glsl
    lines:
      - 37
      - 54
    sha256: ec4a4e5f0ff20b7ba61b64418f40659152b37405a7a006107ef5cc3b63240455
    licence: Apache-2.0
    note: Runtime Fresnel term - read A and B from the table at (NdotV, roughness), use a roughness-dependent Fresnel, and add an energy term for light scattered more than once between microfacets.
  - kind: code
    repo: KhronosGroup/glTF-Sample-Renderer
    commit: 57378065370e8f435b929a9f7dc9f15fa9f8a3a7
    path: source/Renderer/shaders/ibl.glsl
    lines:
      - 56
      - 66
    sha256: 9ccf0213d65167e8b3f3c780918174807395135d58fb5fb955802fb6ae73a5fb
    licence: Apache-2.0
    note: Runtime radiance - reflect the view about the normal and sample the prefiltered cube map at mip roughness times (mip count - 1), the inverse of the sampler's mapping.
  - kind: doc
    title: Brian Karis, Real Shading in Unreal Engine 4 (SIGGRAPH 2013 course notes)
    url: https://blog.selfshadow.com/publications/s2013-shading-course/karis/s2013_pbs_epic_notes_v2.pdf
  - kind: doc
    title: Mark Colbert and Jaroslav Krivanek, Real-time Shading with Filtered Importance Sampling (SIGGRAPH 2007 sketch)
    url: https://cgg.mff.cuni.cz/~jaroslav/papers/2007-sketch-fis/Final_sap_0073.pdf
  - kind: doc
    title: Bruno Opsenica, Image Based Lighting with Multiple Scattering
    url: https://bruop.github.io/ibl/
related:
  - rendering.pbr-brdf
  - lighting.spherical-harmonics-irradiance
  - rendering.octahedral-normal-encoding
  - rendering.screen-space-reflections
  - lighting.ddgi-probes
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
leave_alone:
  - "Direct light from lamps, which keeps its own shading function and is added separately."
  - "The source environment map. Filtering writes a new set of blurred levels."
  - "The lookup table when the environment changes. It depends only on view angle and roughness."
---

## Inputs and assumptions

An environment map: a picture of everything around the scene in every direction, usually an HDR panorama or a cube map (six square faces). Materials using a physically based shading model with roughness and a Fresnel reflectance F0 (how reflective the surface is when viewed straight on; see the PBR BRDF card). The goal is believable reflections and ambient light from that environment: a mirror ball reflects it sharply, a rough plastic shows a soft blur, and both darken and brighten correctly at grazing angles. Doing that properly means summing light from thousands of directions per pixel, which is far too slow per frame, so the work is moved into a preprocessing step.

## Reference mechanism

Brian Karis's 2013 notes on Unreal Engine 4 describe the split-sum approximation. The reflected light is an integral over directions of the environment times the BRDF. The approximation splits it into two separate integrals multiplied together: one depends only on the environment and roughness, the other only on the BRDF, the view angle and roughness. Each can be precomputed. The Khronos glTF IBL Sampler shows both halves, and the Khronos sample renderer shows how they are combined.

The first half is the prefiltered environment. For each mip level of an output cube map, the sampler picks a roughness: level m of N levels gets roughness m / (N - 1), so the full-size level is a perfect mirror and the smallest is fully rough. For every texel, it treats the texel's direction as both the normal and the view direction (the simplifying assumption that makes the split work) and averages the environment over many directions chosen by importance sampling. That means picking half-vectors where the GGX distribution (the microfacet model used by glTF's PBR) is most likely, using a Hammersley sequence of evenly spread points, then reflecting the view about each half-vector. Each sample is weighted by how directly it faces the surface (NdotL). Each read also comes from a blurrier mip of the source, chosen so one source texel covers about the same solid angle as one sample, following Colbert and Krivanek's filtered importance sampling; this is what removes sparkly noise with a modest number of samples (the sampler's command-line default is 1024).

The second half is the BRDF lookup table, a small 2D texture indexed by the cosine of the view angle (NdotV) across and roughness up. For each entry it integrates the GGX visibility term over sampled directions. Schlick's Fresnel approximation is a blend between F0 and 1, so F0 can be pulled out of the integral, leaving two numbers: a scale A that multiplies F0 and a bias B that is added. These are stored in the red and green channels.

At runtime the renderer reflects the view direction about the normal, samples the prefiltered cube map at mip level roughness times (mip count - 1), reads A and B at (NdotV, roughness), and multiplies the colour by F0 times A plus B. The Khronos renderer goes a step further: it uses a roughness-dependent Fresnel and adds an extra term, from Fdez-Aguera's method as explained by Bruno Opsenica, for light that bounces more than once between microfacets, which keeps rough metals from looking too dark.

## Data contract

Offline input: an HDR panorama or cube map. Offline output: a mipmapped cube map whose mip m is filtered for roughness m / (N - 1); a small two-channel 2D table of A and B over NdotV and roughness; usually also a diffuse (irradiance) cube map or spherical harmonics. Runtime input per pixel: normal, view direction, roughness, F0. Runtime output: specular light = prefiltered(R, roughness) times (F0 times A + B), plus diffuse from the irradiance map.

## Implementation sequence

1. Convert the panorama to a cube map and build its full mip chain (the filtered sampling reads from it).
2. For each output mip m, set roughness to m / (N - 1).
3. For each texel, take its direction as N = V; for i in 0..samples, take the Hammersley point, turn it into a GGX half-vector, reflect V to get L, and if NdotL > 0 add the source colour at the filtered mip times NdotL.
4. Divide by the summed weight and write the texel.
5. Once, build the 2D table: for each (NdotV, roughness), integrate the visibility term with the Fresnel split into A and B.
6. At runtime, sample the prefiltered map at lod roughness times (mips - 1) along the reflection vector.
7. Read A and B at (NdotV, roughness) and combine: colour times (F0 times A + B), optionally with the multiple-scattering term.
8. Add diffuse lighting from an irradiance map and multiply by ambient occlusion.

## Pitfalls and failure modes

The N = V assumption removes the long stretched reflections real rough surfaces show at grazing angles; that is the price of the split. Roughness must map to mips the same way in the filter and at runtime, or materials look too sharp or too blurry; the sampler and the renderer cited here use the same linear mapping, but other engines use different curves. Very bright spots (a sun in the HDR) cause fireflies unless sampling reads from blurrier mips as the filtered method does. Seams appear at cube face edges on low mips if the sampler does not filter across faces. Store the table at 16-bit precision or better: B is small and loses most of its detail in 8 bits. Sampling the base mip at roughness 0 with the filtered lod formula picks too blurry a level, which the cited code works around by using only the lod bias for roughness 0. The environment is assumed infinitely far away, so reflections do not line up with nearby walls; use parallax-corrected local probes or screen-space reflections for that. The prefiltered map also ignores shadowing, so interiors lit by an outdoor sky glow unless you add occlusion.

## Performance notes

All the heavy work is offline or at load time: N mips times six faces times texels times samples. At runtime it is one cube map read with a chosen lod and one 2D table read per pixel, plus the diffuse read, which is why it is the default ambient lighting in most PBR renderers. The table is the same for every environment and can be shipped as a small texture. No timings were taken for this card.

## Test vectors

Computed on 15 Dec 2026 with a JavaScript port of the cited LUT function, 1024 Hammersley samples. At NdotV 1 and roughness near 0, A = 1.0000 and B = 0.0000, so a mirror viewed head-on reflects exactly F0. At NdotV 0.5 and roughness 0.5, A = 0.8332 and B = 0.0223. At NdotV 0.1 and roughness 0.9, A = 0.7602 and B = 0.0320. At NdotV 0.5 and roughness 1, A = 0.4473 and B = 0.0030, showing the energy lost to single scattering on rough surfaces that the multiple-scattering term puts back. From the sampler's mip rule, a 6-level cube map is filtered for roughness 0, 0.2, 0.4, 0.6, 0.8 and 1, and the renderer's lod for roughness 0.5 is 0.5 times 5 = 2.5. With the sampler's filtered lod formula at width 256 and 1024 samples, a sample at the GGX peak (NdotH = 1) for roughness 0.5 reads source mip 4.118, and for roughness 1 reads mip 6.118.

## Alternatives

Spherical harmonics for the diffuse part only (see that card), which is cheaper but has no sharp reflections. Real-time filtered probes, where the scene is captured and filtered at runtime for changing lighting. Ray-traced or screen-space reflections for near-field accuracy, usually blended with split-sum IBL as a fallback. Fitted analytic curves in place of the table, which save the texture read on low-end hardware at some loss of accuracy.

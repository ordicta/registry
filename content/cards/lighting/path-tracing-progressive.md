---
id: lighting.path-tracing-progressive
title: Progressive path tracing with light sampling, MIS and Russian roulette
summary: "Trace a few random light paths per pixel each frame and average over time: add emission and sampled direct light, scatter by the material, weight strategies with multiple importance sampling, and end dim paths at random."
domain: lighting
tags:
  - path-tracing
  - global-illumination
  - monte-carlo
  - importance-sampling
  - russian-roulette
  - webgpu
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: path-tracing-progressive.svg
  alt: 'Outline of Progressive path tracing with light sampling, MIS and Russian roulette. Left: the 6 steps of the implementation sequence in order, from "Build a BVH over the scene and collect lights, including emissive triangles and the environment" to "Clamp outliers and blend the sample into the accumulated image". Right: the implementation it describes: three-gpu-pathtracer WebGPU megakernel (gkjohnson/three-gpu-pathtracer). Bottom: the main cost note.'
references:
  - kind: code
    repo: gkjohnson/three-gpu-pathtracer
    commit: 398074a75a0c3ea91d87579c518eb99082c49d4b
    path: src/webgpu/compute/PathTracerMegaKernel.js
    lines:
      - 40
      - 46
    sha256: 64e795ec5637ad6b3e46734ef16d7727cfd32e30185f15154d1486627adb440b
    licence: MIT
    note: bounce limits and MIS flag in PathTracerMegaKernel.js
  - kind: code
    repo: gkjohnson/three-gpu-pathtracer
    commit: 398074a75a0c3ea91d87579c518eb99082c49d4b
    path: src/webgpu/compute/PathTracerMegaKernel.js
    lines:
      - 335
      - 361
    sha256: 4f5a67f59578f740487778eccb17fe8a004313a57e5ee8003b6e4bd604e4e992
    licence: MIT
    note: next event estimation and light sampling in PathTracerMegaKernel.js
  - kind: code
    repo: gkjohnson/three-gpu-pathtracer
    commit: 398074a75a0c3ea91d87579c518eb99082c49d4b
    path: src/webgpu/compute/PathTracerMegaKernel.js
    lines:
      - 648
      - 662
    sha256: 1706645ac3e1c910fe95202578c4b1e8a743f27ba731cb2edc83c2afb08bd268
    licence: MIT
    note: Russian roulette in PathTracerMegaKernel.js
implementations:
  - id: gkjohnson-three-gpu-pathtracer
    variant: three-gpu-pathtracer WebGPU megakernel
    repo: gkjohnson/three-gpu-pathtracer
    commit: 398074a75a0c3ea91d87579c518eb99082c49d4b
    tech: WGSL via Three.js TSL, WebGPU compute
    licence: MIT
    summary: "three-gpu-pathtracer runs the whole path loop inside one compute kernel per pixel: it traces through a BVH, samples lights directly with shadow rays, weights emission hits and light samples against each other, applies Russian roulette from the second bounce using the square root of the largest throughput channel, and clamps very bright contributions to limit fireflies."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: gkjohnson/three-gpu-pathtracer
        commit: 398074a75a0c3ea91d87579c518eb99082c49d4b
        path: src/webgpu/compute/PathTracerMegaKernel.js
        lines:
          - 335
          - 361
        sha256: 4f5a67f59578f740487778eccb17fe8a004313a57e5ee8003b6e4bd604e4e992
        licence: MIT
        note: next event estimation and light sampling in PathTracerMegaKernel.js
      - kind: code
        repo: gkjohnson/three-gpu-pathtracer
        commit: 398074a75a0c3ea91d87579c518eb99082c49d4b
        path: src/webgpu/compute/PathTracerMegaKernel.js
        lines:
          - 648
          - 662
        sha256: 1706645ac3e1c910fe95202578c4b1e8a743f27ba731cb2edc83c2afb08bd268
        licence: MIT
        note: Russian roulette in PathTracerMegaKernel.js
related:
  - lighting.restir
  - rendering.reflection-denoising
  - geometry.bvh-build-traverse
  - lighting.ddgi-probes
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: jgrebski-index-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

A scene of triangles with physically based materials (base colour, roughness, metalness, transmission, emission), lights including emissive triangles and an environment map, a BVH for ray intersection, and a camera. A maximum number of bounces (the default in the referenced kernel is 5), separate limits for transparent, subsurface and fog scattering, a flag to enable multiple importance sampling, and a running average per pixel over frames. The camera is assumed still between samples, or the accumulation is reset when it moves.

## Reference mechanism

Each pixel starts a camera ray with a throughput colour of white, which records how much light the path can still carry. The ray is traced through the scene. If it misses, the environment or background is added, scaled by the throughput, and the path ends. If it hits, the surface's own emission is added, scaled by the throughput.

Direct lighting is estimated at each hit by picking a point on a light and casting a shadow ray toward it; this is called next event estimation. Because the bounced ray might also land on that light later, the two ways of finding the same light are combined with multiple importance sampling (MIS): each contribution is weighted by how likely its own sampling strategy was compared with the other, which lowers noise. The kernel applies MIS from the second bounce on, and also handles area lights crossed along a segment.

Then a new direction is chosen by sampling the material's scattering function (BSDF), which describes how the surface reflects or transmits light from each incoming direction. The throughput is multiplied by the BSDF value divided by the probability density of the chosen direction, so that on average the estimate stays correct. The next ray starts slightly offset from the surface to avoid hitting the same surface again.

Paths that carry little light cost as much to trace as bright ones. Russian roulette ends them at random: from the second bounce on, the survival chance is the square root of the largest throughput channel, clamped to one. If a random number exceeds it the path stops; if it survives, its contribution is divided by the survival chance so the average is unchanged. Paths also stop at the bounce limit or when the throughput reaches zero.

Very bright rare paths cause bright speckles called fireflies; contributions are clamped. Each frame's result is blended into the running average, so the image starts noisy and converges as samples add up. The first scattering event can also write albedo and normal buffers for a denoiser.

## Data contract

Path state: ray { origin, direction }, throughput rgb, result rgba, bounce count, scatter pdf of the previous bounce, flags. Per bounce: trace; if miss add environment and stop; add emission; sample light and add shadow-tested contribution with MIS weight; sample BSDF for next direction; Russian roulette; throughput *= bsdf / pdf. Output: accumulated colour averaged over samples.

## Implementation sequence

1. Build a BVH over the scene and collect lights, including emissive triangles and the environment.
2. For each pixel and sample, generate a camera ray with a small random offset inside the pixel.
3. Loop over bounces: trace, handle misses, add emission, sample a light with a shadow ray, apply MIS.
4. Sample the BSDF, update throughput and spawn the next ray.
5. Apply Russian roulette after the first bounce and stop at the bounce limit.
6. Clamp outliers and blend the sample into the accumulated image.
7. Reset accumulation when the camera or scene changes; optionally denoise.

## Pitfalls and failure modes

Self-intersection from starting the next ray exactly on the surface causes dark spots or light leaks; offset the origin. Dividing by a very small pdf creates fireflies. MIS weights must use consistent pdf measures, or the image is biased. Russian roulette applied on the first bounce adds noise where it saves little. Changing the scene without resetting accumulation leaves ghosting. Poor random numbers cause visible patterns.

## Performance notes

Cost per frame is roughly pixels times samples per frame times average bounces, with each bounce a BVH traversal and each light sample an extra shadow ray. Noise falls with the square root of the sample count, so halving noise needs four times the samples. No timings were measured for this card.

## Test vectors

A white furnace test, where the environment is uniform and surfaces are white, should converge to the environment colour everywhere. A throughput of (0.25, 0.1, 0.05) gives a Russian roulette survival chance of 0.5. With MIS off, small lights lit only by BSDF sampling stay noisy.

## Alternatives

Real-time GI methods such as DDGI probes, radiance cascades or ReSTIR give noisier or approximate results at frame rate. Rasterisation with baked lightmaps is fast but static. Wavefront path tracing splits the loop into separate kernels per stage, which can run faster on GPUs at the cost of more memory traffic.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: gkjohnson/three-gpu-pathtracer (MIT), read at the pinned commit above. This card is the registry's own description of that code.

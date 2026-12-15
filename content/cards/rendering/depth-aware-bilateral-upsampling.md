---
id: rendering.depth-aware-bilateral-upsampling
title: Depth-aware bilateral upsampling of half-resolution effects
summary: Render a costly effect such as ambient occlusion at half resolution, then upsample it by averaging nearby low-resolution values with weights that fall off with screen distance and depth difference, so edges stay sharp.
domain: rendering
tags:
  - upsampling
  - bilateral-filter
  - ambient-occlusion
  - half-resolution
  - post-processing
status: draft
diagram:
  file: depth-aware-bilateral-upsampling.svg
  alt: "Left top, depth along one row of pixels: a near box on the left and a far wall on the right, drawn as two dashed levels. Below it, half-resolution AO samples as dots and two upsampled curves: plain bilinear as a dashed line that sags and ramps across the edge, and depth-aware as a solid line that steps sharply at the edge. Left bottom, the weight formula exp(-d^2 / 5.0) x exp(-dz^2 / 0.01) with sample values. Right, the steps of the CACAO upsample."
demo:
  id: bilup
  animated: true
references:
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-CACAO
    commit: 0ddca95e6714727a252ead345591ca8f2598f261
    path: ffx-cacao/src/ffx_cacao.hlsl
    lines:
      - 1569
      - 1649
    sha256: 6b4664ecf81a5ac1cfcfe18a234b33ae89731a45f6012a78ec0d0058da85ea75
    licence: MIT
    note: The upsample loop - for each 2 x 2 block of full-resolution pixels, load their four view-space depths, then sum the low-resolution AO values in an N x N window, each weighted by a Gaussian of its distance and a Gaussian of its depth difference, and divide by the total weight.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-CACAO
    commit: 0ddca95e6714727a252ead345591ca8f2598f261
    path: ffx-cacao/src/ffx_cacao.hlsl
    lines:
      - 1436
      - 1512
    sha256: dc4bcd6a4ef6a78419c7a34a2700be1d0895f83b575d3db796f56fed96a72aee
    licence: MIT
    note: Tile fill (smart path) - each thread group copies its window of low-resolution AO and depth into shared memory, first blending each AO value with its neighbours using stored edge flags so samples are not pulled across edges.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-CACAO
    commit: 0ddca95e6714727a252ead345591ca8f2598f261
    path: ffx-cacao/src/ffx_cacao.hlsl
    lines:
      - 1652
      - 1667
    sha256: 84aa424e09a1f932c1618fffc7cd5e902e5bf6ec694f51571203ae49b21233b5
    licence: MIT
    note: Entry points - 5 x 5 windows with and without the edge-aware tile fill, and a 7 x 7 window.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-CACAO
    commit: 0ddca95e6714727a252ead345591ca8f2598f261
    path: ffx-cacao/inc/ffx_cacao.h
    lines:
      - 72
      - 90
    sha256: a026ff1f8a403216f42bd4dcaf3f9d32e71d292fda464a9d34993c44fadd8e50
    licence: MIT
    note: Default settings - spatial sigma squared 5.0 and depth similarity sigma 0.01 for the upsampler, among the other AO settings.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-CACAO
    commit: 0ddca95e6714727a252ead345591ca8f2598f261
    path: ffx-cacao/src/ffx_cacao_impl.cpp
    lines:
      - 2171
      - 2193
    sha256: 59e963680588888263fbb4297081e3a9d73f9e0f46afb633d50c6a1901c08074
    licence: MIT
    note: Dispatch - the upsample runs only when AO was computed at reduced resolution, and the quality level picks the half, plain or edge-aware 5 x 5 variant.
  - kind: doc
    title: Johannes Kopf, Michael F. Cohen, Dani Lischinski and Matt Uyttendaele, Joint Bilateral Upsampling (SIGGRAPH 2007)
    url: https://johanneskopf.de/publications/jbu/
  - kind: doc
    title: AMD GPUOpen, FidelityFX CACAO
    url: https://gpuopen.com/fidelityfx-cacao/
related:
  - rendering.screen-space-ambient-occlusion
  - rendering.edge-adaptive-upscaling
  - rendering.upscaling-reactive-mask
  - atmosphere.temporal-cloud-reprojection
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

Many screen-space effects (ambient occlusion, volumetric fog, soft shadows, low-frequency reflections) cost a lot per pixel but change slowly across the screen, so engines compute them at half or quarter resolution. Stretching the result back up with ordinary bilinear filtering blurs it across object edges: a dark crease on a wall leaks onto the bright sky behind it as a halo. Joint bilateral upsampling, described by Kopf and colleagues in 2007, fixes this by letting a full-resolution guide image decide which low-resolution samples to trust. In a renderer the guide is the depth buffer, which is already available at full resolution. Inputs: the low-resolution effect, the low-resolution depth it was computed with, the full-resolution depth, and two widths: one for how fast weights fall off with screen distance and one for how fast they fall off with depth difference.

## Reference mechanism

AMD's FidelityFX CACAO, an MIT-licensed ambient occlusion library, runs its AO at reduced resolution when asked and then upsamples it in a compute shader. Each thread produces a 2 x 2 block of full-resolution pixels. First the thread group copies a tile of low-resolution AO values and low-resolution depths, with a border, into fast shared memory. In the higher quality levels this copy is edge-aware: each AO value is blended with its neighbouring sub-samples, and the weight of each neighbour drops where the AO pass stored an edge flag, so values are not smeared across edges before the upsample even starts.

Then, for each of its four output pixels, the thread reads the full-resolution depth and converts it to view-space distance. It walks a 5 x 5 window (or 7 x 7) of the shared tile. For each low-resolution sample it computes two weights and multiplies them: a spatial weight, exp(-distance squared / sigma squared), where the distance accounts for the half-pixel offset of each of the four outputs, and a depth weight, exp(-depth difference squared / depth sigma). The defaults are 5.0 for the spatial term and 0.01 for the depth term. The output is the weighted sum of AO values divided by the sum of weights. The sums start with a tiny weight (0.001) on the nearest sample, so a pixel whose neighbours all sit at very different depths, such as a thin pole against the sky, falls back to its nearest low-resolution value instead of dividing by almost zero. The library only dispatches this pass when the AO was computed at reduced resolution, and its quality setting picks the half-size, plain or edge-aware 5 x 5 variant.

## Data contract

In: lowAO[w/2][h/2], lowDepth[w/2][h/2] (view space), fullDepth[w][h], sigmaSpatial2 (default 5.0), sigmaDepth (default 0.01), radius (2 for 5 x 5, 3 for 7 x 7). Per output pixel p: sum over window samples s of AO(s) x exp(-|p - s|^2 / sigmaSpatial2) x exp(-(z(p) - z(s))^2 / sigmaDepth), divided by the sum of the weights, with an epsilon weight on the nearest sample. Out: fullAO[w][h].

## Implementation sequence

1. Compute the effect at reduced resolution and keep the matching downsampled depth (or a way to read it).
2. Linearise depth to view-space distance for both resolutions, so depth differences mean the same thing near and far.
3. For each full-resolution pixel, visit a small window of low-resolution samples around it.
4. Multiply a distance weight by a depth-similarity weight for each sample.
5. Accumulate the weighted values and weights, seeding both with a tiny weight on the nearest sample.
6. Divide and write the full-resolution result; on GPUs, load the window once per thread group into shared memory and let each thread write a 2 x 2 block.

## Pitfalls and failure modes

The depth width has to suit the scene's depth units. CACAO compares view-space distances directly with an absolute width, so a difference of 0.05 units is treated the same at 1 metre and at 100 metres; distant surfaces that are steep to the camera can lose all their neighbours. Scaling the tolerance with distance is one way around this. Very thin objects narrower than one low-resolution pixel have no sample of their own, so they fall back to the epsilon-weighted nearest sample, which may belong to the background. Depth alone does not separate two surfaces that touch at the same depth but face different ways (a wall meeting the floor); adding a normal-similarity weight handles that at extra cost. Using non-linear depth straight from the depth buffer makes the weights depend on distance from the camera in an uncontrolled way.

## Performance notes

The work per output pixel is a fixed window: 25 samples for 5 x 5, each needing two exponentials. CACAO keeps the window in shared memory and packs values as 16-bit floats to cut bandwidth, and computes four outputs per thread so neighbouring pixels share their loads. No timings were taken for this card.

## Test vectors

Weights from the cited formula with the default settings (spatial sigma squared 5.0, depth sigma 0.01), computed on 15 Dec 2026. A sample one low-resolution pixel away at the same depth: exp(-1/5) = 0.8187. Same distance, 0.05 units deeper: 0.8187 x exp(-0.0025/0.01) = 0.6376. Same distance, 0.5 units deeper (another object behind): about 1.1 x 10^-11, effectively ignored. Two pixels away at the same depth: exp(-4/5) = 0.4493. Half a pixel away at the same depth: exp(-0.25/5) = 0.9512.

## Alternatives

Nearest-depth upsampling, which picks the one low-resolution sample whose depth best matches, cheaper but blockier. Plain bilinear upsampling where edge halos are acceptable. Temporal accumulation, which renders a different subset of pixels each frame and reprojects, often combined with a bilateral filter. Checkerboard or interleaved rendering, which computes the effect at full resolution in a scattered pattern and fills the gaps. Running the effect at full resolution when it is cheap enough.

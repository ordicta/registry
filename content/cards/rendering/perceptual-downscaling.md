---
id: rendering.perceptual-downscaling
title: Downscaling that keeps local contrast by matching variance
summary: Shrink an image with a normal kernel, also shrink its squared values, compare the local variance of the two, and rescale each pixel's deviation from its local mean so the small image keeps the original's contrast.
domain: rendering
tags:
  - downscaling
  - image-quality
  - variance
  - sharpening
  - post-process
  - ssim
  - discovered-via-blueprintbin
status: draft
diagram:
  file: perceptual-downscaling.svg
  alt: 'Outline of Downscaling that keeps local contrast by matching variance. Left: the 6 steps of the implementation sequence in order, from "Downscale the image with a standard two-tap cubic kernel to get the baseline P" to "Smooth R, R times M and M over three by three and rebuild the output as mean plus gain times deviation". Right: the implementation it describes: Magpie SSim downscaler (Blinue/Magpie). Bottom: the main cost note.'
references:
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/SSimDownscaler.hlsl
    lines:
      - 119
      - 154
    sha256: e4c142ef32304df8bef82130e6633c038cd3ee2d583a3422ccc58b02fbfaa38f
    licence: GPL-3.0
    note: MN in SSimDownscaler.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/SSimDownscaler.hlsl
    lines:
      - 156
      - 190
    sha256: 48ffcf4a9016eaa294c46e22454a5b4c659f4f199f385be08b7ae0c3e2ff37aa
    licence: GPL-3.0
    note: Pass3 in SSimDownscaler.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/SSimDownscaler.hlsl
    lines:
      - 192
      - 245
    sha256: a76a8662727014bc4729ed713d6bf9ec20ad2c58625042fe9260974644d94c5f
    licence: GPL-3.0
    note: Pass4 in SSimDownscaler.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/SSimDownscaler.hlsl
    lines:
      - 247
      - 285
    sha256: cb2efa50d33a4c5bb14603a45705acc959a7fcd45ceb21cff77ed7ce401b584a
    licence: GPL-3.0
    note: sigma_nsq in SSimDownscaler.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/SSimDownscaler.hlsl
    lines:
      - 287
      - 342
    sha256: 41c84bcfcc3190734fced3319715c1782b7c814897cf2edd48b9e6ea0ba80be9
    licence: GPL-3.0
    note: Pass5 in SSimDownscaler.hlsl
  - kind: code
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    path: src/Effects/SSimDownscaler.hlsl
    lines:
      - 344
      - 380
    sha256: 1c66f52dc4b8f06af6b47a57e2c54cc7beedee93d5f5885a5e4d8d105e8e8720
    licence: GPL-3.0
    note: OUTPUT in SSimDownscaler.hlsl
implementations:
  - id: blinue-magpie
    variant: Magpie SSim downscaler
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    tech: HLSL
    licence: GPL-3.0
    summary: A five-pass shader shrinks the image and its squared colours with a two-tap cubic kernel, measures the local mean and variance of both over a three by three neighbourhood with a locality weight, derives a per-pixel contrast ratio (capped for loss, boosted for detail by an oversharp parameter), and finally recombines the cubic result around its local mean using the smoothed ratio.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/SSimDownscaler.hlsl
        lines:
          - 9
          - 53
        sha256: 0bed5f48dd39c7a003cff99c1981912815956a080d478a9ddc2ce96fd5a58540
        licence: GPL-3.0
        note: oversharp in SSimDownscaler.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/SSimDownscaler.hlsl
        lines:
          - 119
          - 154
        sha256: e4c142ef32304df8bef82130e6633c038cd3ee2d583a3422ccc58b02fbfaa38f
        licence: GPL-3.0
        note: MN in SSimDownscaler.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/SSimDownscaler.hlsl
        lines:
          - 156
          - 190
        sha256: 48ffcf4a9016eaa294c46e22454a5b4c659f4f199f385be08b7ae0c3e2ff37aa
        licence: GPL-3.0
        note: Pass3 in SSimDownscaler.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/SSimDownscaler.hlsl
        lines:
          - 192
          - 245
        sha256: a76a8662727014bc4729ed713d6bf9ec20ad2c58625042fe9260974644d94c5f
        licence: GPL-3.0
        note: Pass4 in SSimDownscaler.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/SSimDownscaler.hlsl
        lines:
          - 247
          - 285
        sha256: cb2efa50d33a4c5bb14603a45705acc959a7fcd45ceb21cff77ed7ce401b584a
        licence: GPL-3.0
        note: sigma_nsq in SSimDownscaler.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/SSimDownscaler.hlsl
        lines:
          - 287
          - 342
        sha256: 41c84bcfcc3190734fced3319715c1782b7c814897cf2edd48b9e6ea0ba80be9
        licence: GPL-3.0
        note: Pass5 in SSimDownscaler.hlsl
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Effects/SSimDownscaler.hlsl
        lines:
          - 344
          - 380
        sha256: 1c66f52dc4b8f06af6b47a57e2c54cc7beedee93d5f5885a5e4d8d105e8e8720
        licence: GPL-3.0
        note: OUTPUT in SSimDownscaler.hlsl
related:
  - rendering.edge-adaptive-upscaling
  - rendering.dual-kawase-blur
  - rendering.fxaa
  - rendering.mip-chain-bloom
  - rendering.octahedral-impostors
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A source image larger than the target, the target size, and a shader system with several intermediate textures (half-float is enough for the intermediate statistics). Two small parameters: a noise floor for variance and an oversharpening factor between one and three. The licence of the reference code is GPL-3.0, so this card describes the method only.

## Reference mechanism

An ordinary downscale with a cubic filter looks soft because averaging many source pixels into one removes local contrast. The method measures how much contrast was lost and puts it back. An earlier pass, not cited on this card, produces a small image the shader names the post-kernel image, P; the later passes treat it as the baseline downscale, and the demonstration here uses the same cubic kernel for it. Passes two and three produce a second small image from the same source: the same separable cubic kernel (Catmull-Rom, two taps either side, in units of output pixels) applied to the square of each source colour, first vertically and then horizontally, divided by the sum of the weights. That gives, for every output pixel, the local average of the squared source values. Pass four runs per output pixel over a three by three neighbourhood with weights that fall by a factor of two per step away from the centre (the locality setting). It averages P, P squared and the squared-colour image to get a local mean M, a low-resolution variance Sl = luma of (mean of P squared minus M squared), and a high-resolution variance Sh = luma of (mean of source squares minus M squared). The ratio R it stores is chosen per pixel. When the small image has less variance than the source (Sl not above Sh), R is the square root of (Sh + n) over (Sl + n) times the oversharp factor, where n is a small noise floor of ten over 255 squared that keeps flat areas from exploding. When the small image has more variance than the source, R is Sh over Sl, a number below one, which calms ringing. The result texture holds the local mean and R. The final pass again averages over three by three with the same locality weights, three quantities: R times M, M, and R. The output colour is the average of M plus the average of R times the cubic-filtered value at that pixel minus the average of R times M. In plain terms, each pixel is its local mean plus its deviation from that mean multiplied by a smoothed gain, so edges and fine texture regain the energy a plain filter removed.

## Data contract

Passes: (1) P = cubic downscale of the source; (2, 3) L2 = cubic downscale of source squared; (4) per output pixel, MR = { M = E[P], R } with R = sqrt((Sh + n) / (Sl + n)) * oversharp if Sl <= Sh, else min(1, Sh / Sl); (5) out = E[M] + E[R] * P - E[R * M] with E over a 3 by 3 window weighted 0.5^|offset|. Parameters: noise floor n = 10 / 255^2, locality 2, oversharp 1 to 3.

## Implementation sequence

1. Downscale the image with a standard two-tap cubic kernel to get the baseline P.
2. Downscale the square of each colour with the same kernel to get the local mean of squares.
3. For each output pixel, average P, P squared and the squares image over three by three with locality weights.
4. Compute low and high local variances in luma and the gain R from the rule above.
5. Store the local mean and R.
6. Smooth R, R times M and M over three by three and rebuild the output as mean plus gain times deviation.
7. Optionally expose oversharp to strengthen detail.

## Pitfalls and failure modes

Using a small noise floor in flat regions divides by almost zero and amplifies sensor noise or banding. The gain must be smoothed over neighbours, or each pixel boosts independently and the image sparkles. Doing the work in a gamma-encoded space changes how variance relates to brightness; the reference works on the stored colours as they are. Capping the gain below one when the small image has more variance than the source is what stops cubic ringing from getting worse. Large downscale ratios need more than two taps in the squares passes.

## Performance notes

Five passes at output size plus two separable passes at mixed size, so cost is a small multiple of one downscale. Intermediates are half-float images at output resolution. No timings were measured for this card.

## Test vectors

With n = 10 / 65025 = 0.000154, Sl = 0.01 and Sh = 0.04 give R = sqrt(0.040154 / 0.010154) = 1.99 at oversharp 1. Sl = 0.04 and Sh = 0.01 give R = 0.25. A flat region with Sl = Sh = 0 gives R = sqrt(1) = 1, so it is left unchanged. The kernel weights for taps at offsets -1, 0, 1 are 0.5, 1, 0.5.

## Alternatives

Plain bilinear or area averaging is cheapest and looks soft. Lanczos and other negative-lobe kernels sharpen but ring at edges. Unsharp masking after the downscale boosts contrast globally but adds halos and cannot know how much detail was lost. Learned super-resolution run backwards is heavier and needs a model.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Blinue/Magpie (GPL-3.0), read at the pinned commits above. This card is the registry's own description of that code.

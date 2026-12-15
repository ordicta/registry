---
id: lighting.restir
title: "ReSTIR: reservoir resampling for many lights"
summary: Light each pixel from scenes with thousands of lights by trying a few random lights, keeping one picked in proportion to how much it seems to matter, then swapping that pick with last frame's and with neighbouring pixels' picks.
domain: lighting
tags:
  - restir
  - resampled-importance-sampling
  - reservoir-sampling
  - many-lights
  - ray-tracing
  - direct-lighting
status: draft
diagram:
  file: restir.svg
  alt: "Three stages left to right. First, a pixel draws dashed lines to eight random lights; bars show their estimated brightness and one is kept in a box labelled reservoir with its weight sum. Second, the same pixel's reservoir from last frame, found by following the motion vector, is merged in and the confidence count rises from 1 to 9 under a cap of 8 plus the new one. Third, up to five neighbours within 30 pixels are tried and one with a similar surface is merged. A footer gives the shading rule: the kept light's contribution times weight sum over its estimated brightness."
demo:
  id: restir
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_solari/src/realtime/initial_path.wesl
    lines:
      - 295
      - 336
    sha256: e178c5df736f9f5b03ae04057d91655ec2ac51b5a560cbcacd8ff7680bcc09a8
    licence: MIT OR Apache-2.0
    note: Initial resampling. Each workgroup picks one of 128 tiles of 1024 presampled lights; each candidate's weight is its BRDF-weighted luminance times its inverse pdf over the candidate count; a running sum picks the keeper, whose weight is the sum over its own target value.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_solari/src/realtime/restir.wesl
    lines:
      - 38
      - 57
    sha256: 9da1d0b81b42963c60543873842062a3259a3a45ad3fb012f5938e5c870257d7
    licence: MIT OR Apache-2.0
    note: The temporal pass merges this frame's initial reservoir with last frame's reservoir for the same surface, using the previous camera position for the previous sample, and stores the result for the spatial pass.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_solari/src/realtime/restir.wesl
    lines:
      - 90
      - 133
    sha256: e9158dcec788fdb4f91f75f1ed6a8cc7f5c363a3b05df906a8d1d9a1c80325cf
    licence: MIT OR Apache-2.0
    note: Finds last frame's reservoir by the motion vector (falling back to the same pixel off-screen), rejects it if depth or normal differ too much or its light no longer exists, and caps its confidence weight.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_solari/src/realtime/restir.wesl
    lines:
      - 135
      - 154
    sha256: fe7f4c0c0d054935ae029898822af692f09b20b017bda53bc66f734dc349813d
    licence: MIT OR Apache-2.0
    note: Spatial reuse makes up to five tries at a random pixel within a 30-pixel disk, skipping itself and neighbours whose surface is too different, and returns the first that passes or an empty reservoir.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_solari/src/realtime/restir.wesl
    lines:
      - 255
      - 324
    sha256: 19d4a9b254a0e7b66948b36ade1c65c06cdaf982cd95a4a2d15dd37c7e6750a3
    licence: MIT OR Apache-2.0
    note: The merge. Shift Jacobians outside 0.125 to 8 are dropped; visibility is traced for each sample at the other pixel; confidence-weighted balance-heuristic weights pick one sample; confidences add and the new weight is weight sum over the kept sample's target value.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_solari/src/realtime/mod.rs
    lines:
      - 120
      - 141
    sha256: 60c5a58b540735262163796e82621d69cbd3256124449fb40dd2c583f6ae924a
    licence: MIT OR Apache-2.0
    note: Setting docs - ReSTIR reuses samples between pixels and frames and cuts noise for a few extra rays, but is off by default because modern denoisers cope with noisy input; the confidence cap is the effective temporal history length.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_solari/src/realtime/mod.rs
    lines:
      - 244
      - 250
    sha256: 7d24561bd9c4fbd84aed626ca9f8d735c25eeb4aeb96ded050b0a3949d40202d
    licence: MIT OR Apache-2.0
    note: Defaults - ReSTIR off, confidence cap 8, 8 direct-light candidates at the first hit and 4 at later bounces.
  - kind: doc
    title: Bitterli, Wyman, Pharr, Shirley, Lefohn and Jarosz, Spatiotemporal Reservoir Resampling for Real-Time Ray Tracing with Dynamic Direct Lighting (SIGGRAPH 2020, project page)
    url: https://benedikt-bitterli.me/restir/
  - kind: doc
    title: NVIDIA Research, Spatiotemporal Reservoir Resampling (publication page)
    url: https://research.nvidia.com/publication/2020-07_spatiotemporal-reservoir-resampling-real-time-ray-tracing-dynamic-direct
  - kind: doc
    title: Wyman et al., A Gentle Introduction to ReSTIR - Path Reuse in Real-Time (SIGGRAPH 2023 course notes)
    url: https://intro-to-restir.cwyman.org/presentations/2023ReSTIR_Course_Notes.pdf
implementations:
  - id: alipbcs-zetaray
    variant: ZetaRay ReSTIR PT
    repo: alipbcs/ZetaRay
    commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
    tech: HLSL / HLSLI
    licence: MIT
    summary: ZetaRay's path-space ReSTIR stores a reconnection vertex per path and shifts paths between pixels by replaying the random numbers up to it, then reconnecting.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_PathTrace.hlsl
        lines:
          - 55
          - 102
        sha256: 067f586cbcf65bf16a3e0b988a6ed1ec0a22cf408083fc5f013fec28c01130ac
        licence: MIT
        note: MaybeSetCase2OrCase3 in ReSTIR_PT_PathTrace.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_PathTrace.hlsl
        lines:
          - 104
          - 143
        sha256: 1cc3722217891632368f4c959888a950fa84badefc37f43bc8709c3eccb7e047
        licence: MIT
        note: EstimateDirectAndUpdateRC in ReSTIR_PT_PathTrace.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_PathTrace.hlsl
        lines:
          - 145
          - 192
        sha256: 7bc9c17e439722aac57c3f0e74ed98cb98c14a16c209261de729dbe8c37dfc05
        licence: MIT
        note: nextBsdfSample in ReSTIR_PT_PathTrace.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_PathTrace.hlsl
        lines:
          - 194
          - 244
        sha256: dc523663d7e715c14bb4b56d7ea2448a49a9f60cd467e1bcd0b66b42c009a42e
        licence: MIT
        note: PathTrace in ReSTIR_PT_PathTrace.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_PathTrace.hlsl
        lines:
          - 250
          - 293
        sha256: acf8c8d55af693ce284db2f58480e87a78e62a2985ee5f9b1e8c04576f2dfeaa
        licence: MIT
        note: throughput_k in ReSTIR_PT_PathTrace.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_PathTrace.hlsl
        lines:
          - 318
          - 355
        sha256: 387949745d263ec17a9dcd8a5437350d86325fc01355f8d5f43ac8642ef44293
        licence: MIT
        note: SetCase1 in ReSTIR_PT_PathTrace.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_PathTrace.hlsl
        lines:
          - 360
          - 379
        sha256: c896d2588d22b4fc706899a1d28aac5e48957c77556b8e89069d88753abd73b9
        licence: MIT
        note: rngReplay in ReSTIR_PT_PathTrace.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_PathTrace.hlsl
        lines:
          - 405
          - 416
        sha256: 375e681122092e2c83fa30bd2f495c7e1819ae36ad3a4333c90d54d11b47c5c3
        licence: MIT
        note: seed_replay in ReSTIR_PT_PathTrace.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_PathTrace.hlsl
        lines:
          - 462
          - 480
        sha256: 91a5f96ad074c866cc021cdfbaa7fd3a1f448a42e6ff85b7376b12e39b860185
        licence: MIT
        note: WorldPosFromScreenSpace2 in ReSTIR_PT_PathTrace.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_PathTrace.hlsl
        lines:
          - 517
          - 558
        sha256: d515ed77b0f193b067b5d3832c99f6c1dee0b4401859c0ab350daf3610bb962e
        licence: MIT
        note: targetLum in ReSTIR_PT_PathTrace.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/Reservoir.hlsli
        lines:
          - 9
          - 45
        sha256: 96797ef16e6bc6731ec7ad352437ef8def94c8220c52050a877c81d3d7c7dc63
        licence: MIT
        note: Update in Reservoir.hlsli
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/Shift.hlsli
        lines:
          - 65
          - 117
        sha256: 781e36b6246f58a25af3c8ac89412cb1cd12bc96208b70a4f5c78bf1f46fb35f
        licence: MIT
        note: SetCase2 in Shift.hlsli
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/Shift.hlsli
        lines:
          - 119
          - 171
        sha256: 279606f47bbf942a73a877c550c73f9724a1d88900171ce66010b27948c38a22
        licence: MIT
        note: SetCase3 in Shift.hlsli
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/Shift.hlsli
        lines:
          - 281
          - 306
        sha256: a24467a0b74fd40150cb240eec1453b1c0c227704a836fa8cf315a353f35e899
        licence: MIT
        note: Write in Shift.hlsli
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/Shift.hlsli
        lines:
          - 422
          - 473
        sha256: f3aebcee103b6c161b923df277c856b20d043122b34406184a829825b94fe1c9
        licence: MIT
        note: numBounces in Shift.hlsli
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/Shift.hlsli
        lines:
          - 476
          - 535
        sha256: 14f2db4d7dc19c1ff4a8a269fa91a0d2b64505b5f172d9f93545380ebda51be3
        licence: MIT
        note: StepPath in Shift.hlsli
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/Shift.hlsli
        lines:
          - 537
          - 545
        sha256: ce11008321e204474b1e342f8747994562b5f428ed2dec9200f575b26337275a
        licence: MIT
        note: partialJacobian in Shift.hlsli
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/Shift.hlsli
        lines:
          - 662
          - 714
        sha256: da171b044f3ec9a0c48bac06fdd176a6ef94e6f742296cf871688a89949d9bc1
        licence: MIT
        note: Shift2 in Shift.hlsli
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/Shift.hlsli
        lines:
          - 717
          - 753
        sha256: 2c0152a1e15de0f3375fc16eb8b9a015d05d4041dce8d35333c8266e83e7b8fa
        licence: MIT
        note: IsCase1 in Shift.hlsli
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/Shift.hlsli
        lines:
          - 818
          - 858
        sha256: f4f91572f185e9ee4cb0127673d85781a5f40805447b23a273aee6f7e9585e2a
        licence: MIT
        note: Replay_kGt2 in Shift.hlsli
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_Replay.hlsl
        lines:
          - 362
          - 412
        sha256: 9a7d9da4a1aefd57b54c3a00872b27bd01fdbd05070f3d0dea9326751a2dbc76
        licence: MIT
        note: prevUV in ReSTIR_PT_Replay.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_Replay.hlsl
        lines:
          - 416
          - 474
        sha256: 1f7bd3a6cd1752637beb217047c24c80880f845d3eb3ca36ee167dc1d2822d69
        licence: MIT
        note: ctx_ntc in ReSTIR_PT_Replay.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_Replay.hlsl
        lines:
          - 476
          - 533
        sha256: 24d028902ca9a2a2c20b1d20ccc50b1cc8ec58d39eae1bf6861203a23203b3d9
        licence: MIT
        note: ctx_ctn in ReSTIR_PT_Replay.hlsl
      - kind: code
        repo: alipbcs/ZetaRay
        commit: 6fd82f1e73360aa196e733e91b548bc95e19968a
        path: Source/ZetaRenderPass/IndirectLighting/ReSTIR_PT/ReSTIR_PT_Reconnect_CtS.hlsl
        lines:
          - 179
          - 229
        sha256: 22ec7985c38d68b52eb9364ab08c58650fc338789ac6a44531d6b8af4905bbba
        licence: MIT
        note: m_curr in ReSTIR_PT_Reconnect_CtS.hlsl
related:
  - lighting.ddgi-probes
  - rendering.temporal-antialiasing
  - geometry.bvh-build-traverse
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The light list and the materials. ReSTIR changes how lights are sampled, not what they emit."
  - "The denoiser and tone mapping, which keep their inputs in the same units."
---

## Inputs and assumptions

A ray-traced renderer (it can test whether a point can see a light) with a g-buffer of depth, normals and materials, motion vectors, and many light sources: emissive triangles, point lights, the sun. Tracing a shadow ray to every light per pixel is far too slow, and picking lights at random gives a noisy image. One or a few shadow rays per pixel per frame is the budget.

## Reference mechanism

Resampled importance sampling (RIS) is the base: draw several cheap candidate lights, give each a weight equal to a target value (how much it seems to light this pixel, without a shadow ray) divided by the probability of having drawn it, and keep one with probability proportional to its weight. The course notes explain that weighted reservoir sampling does this in a single pass without storing the candidates: keep a running weight sum, and replace the kept sample with the new one with probability new weight over sum. The kept sample's unbiased contribution weight is the sum divided by its own target value, and the pixel's estimate is the sample's real contribution times that weight. Bitterli et al. add reuse: a pixel's reservoir is merged with its reservoir from last frame and with neighbours' reservoirs, so each pixel benefits from many more candidates than it drew. They report equal-error speedups of 6 to 60 times over earlier methods for their unbiased version and 35 to 65 times for a biased one, rendering up to 3.4 million dynamic emissive triangles in under 50 ms at 1920 x 1080 with at most 8 rays per pixel. The course notes add confidence weights: each reservoir counts how many samples it stands for, merges add the counts, and the count must be capped, because otherwise old samples swamp new ones and the result converges to something wrong; they suggest a cap between 5 and 30, starting at 20.

Bevy's Solari renderer runs this in three compute passes. The initial pass picks, per workgroup, one of 128 tiles of 1024 presampled lights, draws 8 candidates from it for the first hit (4 at later bounces), weights each by the luminance of its BRDF-weighted light divided by the candidate count and its pdf, and keeps one with a running sum. The temporal pass follows the motion vector to last frame's reservoir (falling back to the same pixel if that lands off-screen), throws it away if the depth or normal there differ too much or its light has gone, caps its confidence (default 8) and merges. The spatial pass makes up to five tries at a random pixel within 30 pixels whose surface is similar, merges it, and shades: the kept sample's light times the merged weight, plus emission and the rest of the path. The merge evaluates each sample at both pixels, traces a visibility ray for each sample at the other pixel, drops samples whose change in geometry (the shift Jacobian) is outside 0.125 to 8, weights them with a confidence-weighted balance heuristic, picks one at random by weight, adds the confidences and sets the new weight. Bevy ships ReSTIR switched off by default and its docs say modern denoisers often make up the difference; turning it on helps fine shadows and hard lighting at a cost.

## Data contract

Per pixel reservoir (Bevy's struct): the kept light sample (light id and triangle), its world position and normal, its radiance, the unbiased contribution weight, and the confidence weight. Two reservoir buffers: one keeps last frame's final reservoirs and the other this frame's in-between ones (Bevy's reservoirs_a and reservoirs_b). In: g-buffer, motion vectors, light list, previous frame's g-buffer and reservoirs. Out: the shaded direct lighting and this frame's reservoirs.

## Implementation sequence

1. Per pixel, draw M candidate lights from a cheap distribution (uniform, power-weighted, or presampled tiles), and stream them through a reservoir using target value over pdf as the weight.
2. Trace one shadow ray for the kept sample; zero its weight if blocked.
3. Temporal reuse: reproject with the motion vector, reject on depth or normal mismatch, cap the old confidence, and merge.
4. Spatial reuse: pick a few random similar neighbours within a radius and merge, re-evaluating each neighbour's sample at this pixel.
5. Shade with the kept sample's contribution times its unbiased contribution weight; store the reservoir for next frame.
6. Denoise or accumulate as usual.

## Pitfalls and failure modes

Merging without checking that the neighbour sees the same surface spreads light across edges; both temporal and spatial steps need depth and normal tests. Without a confidence cap old samples dominate and lighting lags or goes wrong. Reusing a neighbour's sample without visibility at this pixel brings light through walls (biased); Bevy traces it. Lights that disappear must invalidate old reservoirs, as Bevy's light id translation does. Reuse makes neighbouring pixels' noise correlated, which shows as blotches and can confuse denoisers. Moving lights and disocclusions reset history to a single new sample, so those areas are noisier.

## Performance notes

Bitterli et al.'s figures above are their reported timings and speedups. In Bevy each pass is a full-screen compute dispatch in 8 x 8 groups, and the merge traces up to two extra visibility rays. No measurements were taken for this card.

## Test vectors

Streaming selection: candidates with weights 1 and then 3 give a running sum of 4, and the second candidate is kept with probability 3 / 4. If it is kept and its target value is 6, its unbiased contribution weight is 4 / 6 = 0.667. Confidence: a temporal reservoir with confidence 30 is capped to 8 by Bevy's default and merging it with a fresh reservoir of confidence 1 gives 9. A neighbour whose shift Jacobian is 10 is not merged (outside 0.125 to 8).

## Alternatives

Light trees or a light BVH that pick lights by importance in a hierarchy (Bitterli et al. compare against one). Plain uniform or power-based light sampling with many samples and a strong denoiser. Probe-based global illumination (see the DDGI probes card) for indirect light. Clustered light culling (see that card) for rasterised renderers with many small lights.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: ZetaRay ReSTIR PT (alipbcs/ZetaRay). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

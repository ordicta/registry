---
id: rendering.two-pass-occlusion-culling
title: Two-pass GPU occlusion culling
summary: Draw what was visible last frame, build a depth pyramid, then test everything else against it and draw the newly visible objects.
domain: rendering
tags:
  - culling
  - hi-z
  - gpu-driven
status: draft
diagram:
  file: two-pass-occlusion-culling.svg
  alt: Early pass draws objects visible last frame; their depth is reduced into a depth pyramid; the late pass tests every remaining object's screen bounds against the pyramid level that covers it, draws the newly visible ones and stores visibility bits for the next frame.
references:
  - kind: code
    repo: zeux/niagara
    commit: 4a6e611ffe68ecdead6ca86b665dd9cf0093b472
    path: src/shaders/drawcull.comp.glsl
    lines:
      - 54
      - 114
    sha256: 4e4b6549b6d856581386e98175b45af1bca52f5c9ad4dda9ef1e340b87ea51bd
    licence: MIT
    note: Early and late culling passes against a depth pyramid with per-draw visibility bits.
  - kind: doc
    title: "Nanite: A Deep Dive (Karis et al., SIGGRAPH Advances 2021), two-pass occlusion slides"
    url: https://advances.realtimerendering.com/s2021/Karis_Nanite_SIGGRAPH_Advances_2021_final.pdf#page=75
implementations:
  - id: bevyengine-bevy
    variant: Bevy two-phase GPU occlusion culling
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    tech: Rust / WESL
    licence: Apache-2.0
    summary: Bevy tests instances against last frame's depth pyramid in an early pass, draws the survivors, rebuilds the pyramid and re-tests the rejected instances in a late pass, all through indirect draw arguments.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/render/mesh_preprocess.wesl
        lines:
          - 34
          - 83
        sha256: 0fdead3227afea6bc3386cc3c491ae58e8ba750d2bfc0c7d84e1196ec1e9d455
        licence: Apache-2.0
        note: LatePreprocessWorkItemIndirectParameters in mesh_preprocess.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/render/mesh_preprocess.wesl
        lines:
          - 128
          - 178
        sha256: 9434cf6bbb3eefa05dedc79a0aa9c3299de3d1ead03fbf503089d247e58aeb37
        licence: Apache-2.0
        note: view_frustum_intersects_obb in mesh_preprocess.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/render/mesh_preprocess.wesl
        lines:
          - 257
          - 316
        sha256: 3775e7ff53e7bf6ff4806581d7a7577249853da595f60df70f8504c1458e520d
        licence: Apache-2.0
        note: max_depth_view in mesh_preprocess.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/render/mesh_preprocess.wesl
        lines:
          - 318
          - 349
        sha256: 3b947e5eb26a9b144d6733c827733857fc00044d7052f801e4203cc82d340bb0
        licence: Apache-2.0
        note: output_work_item_index in mesh_preprocess.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/render/mesh_preprocess.wesl
        lines:
          - 361
          - 397
        sha256: 8933ff9f74117d18376d1ccf8adc701830487656a49f1d913bb4b68fea9c1a5c
        licence: Apache-2.0
        note: mesh_output_index in mesh_preprocess.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/render/occlusion_culling.wesl
        lines:
          - 3
          - 31
        sha256: 3b9eb35abcb95538972e92b0a6eabdb87ac5f967228f78e995a32dfe554c0f8e
        licence: Apache-2.0
        note: get_occluder_depth in occlusion_culling.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/render/build_indirect_params.wesl
        lines:
          - 71
          - 130
        sha256: c99e694929fcd7a86907c57ecced6a72b1c8b055e78297bc56e3caf98cb8daee
        licence: Apache-2.0
        note: indirect_parameters_index in build_indirect_params.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/render/gpu_preprocess.rs
        lines:
          - 551
          - 577
        sha256: 58ebc4fa6498511ea8db89512458e038475a8786ccb28c3d02dec6772ab0a556
        licence: Apache-2.0
        note: early_downsample_depth in gpu_preprocess.rs
related:
  - geometry.meshlet-building
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Frustum culling, which still runs first."
  - "Draw data. Occlusion culling only flags which draws are visible."
---

## Inputs and assumptions

Per-object bounds, last frame's visibility bits, a depth pyramid (max-depth mips).

## Reference mechanism

Early pass: draw objects marked visible last frame after frustum culling. Build the depth pyramid from that depth. Late pass: test all objects' screen-space bounds against the pyramid level whose texel covers the bounds; draw those that pass and were not drawn early; update visibility bits for next frame.

## Data contract

Visibility buffer: one bit or int per draw. Depth pyramid: conservative (farthest depth per texel for standard depth).

## Implementation sequence

1. Early cull and draw.
2. Reduce depth into a pyramid.
3. Late cull and draw.
4. Store visibility.

## Pitfalls and failure modes

Reversed-Z flips min and max in the reduction. Non-power-of-two pyramids need care at edges.

## Performance notes

Removes most hidden geometry with two cheap compute passes.

## Test vectors

None yet.

## Alternatives

CPU occlusion queries; portal culling for indoor scenes.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Bevy two-phase GPU occlusion culling (bevyengine/bevy). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

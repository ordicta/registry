---
id: rendering.gpu-driven-indirect-draws
title: GPU-driven indirect drawing
summary: Let a compute shader on the graphics card decide which objects are visible and write the draw commands itself into a buffer, so the processor issues one indirect draw per batch instead of one draw call per object.
domain: rendering
tags:
  - gpu-driven-rendering
  - indirect-draw
  - draw-indirect
  - culling
  - compute-shader
  - batching
status: draft
diagram:
  file: gpu-driven-indirect-draws.svg
  alt: "A pipeline from left to right. The CPU uploads one list of all mesh instances with their bounds and transforms. A compute pass runs one thread per instance: instances outside the view frustum are crossed out, and each survivor does an atomic add on its batch's instance counter and writes its transform into the next slot. A second compute pass runs one thread per batch and writes the five numbers of an indexed indirect draw (index count, instance count, first index, base vertex, first instance). The render pass then reads that buffer with drawIndexedIndirect, with no readback to the CPU."
demo:
  id: indirect
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/render/mesh_preprocess.wesl
    lines:
      - 200
      - 209
    sha256: 8ba2b91214bf49285adc995620cfb51a9dbfa43fbe7717b1ef2a89903b8aa8a9
    licence: MIT OR Apache-2.0
    note: Per-instance frustum test on the GPU - unless a mesh opts out, its bounding box is moved to world space and tested as an oriented box against the view frustum; a culled thread simply returns and writes nothing.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/render/mesh_preprocess.wesl
    lines:
      - 184
      - 190
    sha256: a4d6586148d995fcf3034b2cbac027957eccea566a11705f7def334f02d1b6f5
    licence: MIT OR Apache-2.0
    note: The first work item of each batch writes its mesh index into the batch's metadata, so the later pass knows which mesh's index range to draw.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/render/mesh_preprocess.wesl
    lines:
      - 361
      - 398
    sha256: 487b057a5bbf95ac0cd2f4171f2545671f76514b43e996fffef441edc483fd24
    licence: MIT OR Apache-2.0
    note: Each surviving instance takes the next slot in its batch with an atomic add on the early (or late) instance count, adds the batch's base output index, and writes its transforms and per-mesh data there.
  - kind: code
    repo: bevyengine/bevy
    commit: 477989b499decacf02fc2ad42d44ac87582ff893
    path: crates/bevy_pbr/src/render/build_indirect_params.wesl
    lines:
      - 63
      - 145
    sha256: 4602c92bdd75ad81a716af1d32ab2c8ed5c2f039ff44a1de8afd501b7d2f12bd
    licence: MIT OR Apache-2.0
    note: One thread per batch turns the counted instances into indirect draw arguments - instance count, first instance, base vertex, and index count and first index for indexed meshes - and, where multi-draw-indirect-count is supported, reserves its slot with an atomic add.
  - kind: doc
    title: Haar and Aaltonen, GPU-Driven Rendering Pipelines (SIGGRAPH 2015 Advances in Real-Time Rendering, slides)
    url: https://advances.realtimerendering.com/s2015/aaltonenhaar_siggraph2015_combined_final_footer_220dpi.pdf
  - kind: doc
    title: MDN, GPURenderPassEncoder drawIndexedIndirect()
    url: https://developer.mozilla.org/en-US/docs/Web/API/GPURenderPassEncoder/drawIndexedIndirect
related:
  - rendering.frustum-culling
  - rendering.two-pass-occlusion-culling
  - geometry.meshlet-building
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Mesh and material data. The GPU only writes draw arguments that point at them."
  - "The CPU draw path, which stays as a fallback until the indirect path matches it."
---

## Inputs and assumptions

A scene with many objects (thousands to hundreds of thousands of instances) where the processor's time is the bottleneck: walking the scene, culling and issuing a draw call per object. The graphics API supports indirect draws, where the draw's numbers are read from a GPU buffer at draw time (WebGPU's drawIndirect and drawIndexedIndirect, and equivalents elsewhere), and compute shaders with atomic operations. Meshes share large vertex and index buffers so one draw can reach any of them.

## Reference mechanism

Haar and Aaltonen define GPU-driven rendering as the GPU controlling what is actually rendered: one "draw scene" command, the GPU works out which objects and parts of objects are visible for each view, and there is no round trip to the CPU. Their motivation includes Assassin's Creed Unity, with about ten times as many instances as earlier games in the series and the CPU as the scarcest resource on consoles. Their pipeline does coarse frustum culling on the CPU, updates per-instance data in a GPU ring buffer, merges draw calls by a hash of material and render state, then on the GPU culls instances, expands them into clusters of 64 triangles, culls clusters, compacts the index buffer and issues a multi-draw indirect call. The GPU culling writes both the list of what survives and the draw arguments.

Bevy's mesh preprocessing shows the core loop in compute shaders. The CPU uploads every mesh instance once. One thread per instance tests the instance's bounding box against the view frustum, as an oriented box in world space, and returns if it is outside. A survivor bumps its batch's instance counter with an atomic add, adds the batch's base output index to get its slot, and writes its transforms and per-mesh data there; the first work item of each batch records which mesh the batch draws. A second compute pass runs one thread per batch and fills in the indirect draw arguments: the counted instance count, the first instance, the base vertex, and for indexed meshes the index count and first index. Where the hardware supports multi-draw-indirect-count, each non-empty batch reserves its slot in its batch set with an atomic add, so empty batches take no slot at all. With occlusion culling on, the counts are split into early and late phases (see the two-pass occlusion culling card).

## Data contract

In: an instance buffer (transform, bounds, mesh index, flags), a mesh table (first index, index count, first vertex), batches mapping instances to a mesh and material, and view frustum planes. Out: a compacted per-instance output buffer and an indirect argument buffer; for indexed draws WebGPU expects five tightly packed 32-bit values per draw (index count, instance count, first index, base vertex, first instance), 20 bytes in all, as MDN describes.

## Implementation sequence

1. Put all meshes in shared vertex and index buffers and keep a mesh table of offsets and counts.
2. Upload all instances once; update only those that change.
3. Group instances into batches that can share one draw (same mesh, same pipeline and material bindings) and give each batch a reserved range in the output buffer.
4. Compute pass 1: per instance, cull; survivors take a slot with an atomic add on the batch counter and write their data.
5. Compute pass 2: per batch, write the indirect arguments from the counter and the mesh table.
6. Render: one indirect draw per batch, or one multi-draw per batch set where supported; the vertex shader reads per-instance data using the instance index.
7. Reset the counters before the next frame.

## Pitfalls and failure modes

A nonzero first instance needs WebGPU's indirect-first-instance feature; without it MDN says the draw is skipped entirely, so per-instance data may need another indexing scheme. Indirect buffers need the INDIRECT usage flag and four-byte-aligned offsets. Counters not cleared each frame grow without bound. Atomics give a different order every frame, so anything order-dependent (transparency, stable picking ids) needs care. Reading counts back to the CPU brings back the stall the method removes. Materials that need different pipelines still split batches, so material count limits the gain. Debugging is harder because the CPU no longer knows what was drawn.

## Performance notes

The CPU cost becomes nearly independent of the number of visible objects, and culling cost moves to a parallel GPU pass. Haar and Aaltonen give the console-CPU motivation above; no measurements were taken for this card.

## Test vectors

A batch with a mesh of 36 indices starting at index 120 and vertex 40, where 3 of its 10 instances survive culling and its output range starts at 500: the indexed indirect arguments are (index count 36, instance count 3, first index 120, base vertex 40, first instance 500), and the survivors land in output slots 500, 501 and 502 in whatever order their atomic adds ran. A batch with all instances culled writes instance count 0, so the draw does nothing.

## Alternatives

CPU culling with instanced draws per mesh, simpler and fine for hundreds of objects. Mesh shaders, which let the GPU cull and emit clusters inside the draw. Bindless or visibility-buffer pipelines (see the visibility buffer card) that make one draw cover many materials. Static batching that merges meshes offline.

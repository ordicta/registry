---
id: animation.morph-targets
title: Morph targets (blend shapes)
summary: Store extra copies of a mesh's vertex positions as offsets from the base shape, such as a smile, a blink or a raised brow, and add them together on the GPU with one weight each, so faces and soft shapes can move in ways bones cannot.
domain: animation
tags:
  - morph-targets
  - blend-shapes
  - facial-animation
  - gltf
  - vertex-shader
status: draft
diagram:
  file: morph-targets.svg
  alt: "Top, three simple faces: the base shape, a smile target with the mouth curved up and a blink target with the eyes shut, and a note that offsets are stored per vertex and are mostly zero. Middle, the result face with the sum written beside it: base plus 0.6 times the smile offsets plus 0.3 times the blink offsets. Bottom, the data texture as three rows of texels, one layer per target and one to three texels per vertex for position, normal and colour offsets. Right, three.js's steps from packing the texture to the vertex shader loop."
demo:
  id: morph
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderChunk/morphtarget_vertex.glsl.js
    lines:
      - 4
      - 13
    sha256: b97199ea83bd8c83eaa8325f2306ac48d0b874e75fb68a603dabb6485a802947
    licence: MIT
    note: The blend - scale the base by the base influence, then add each target's offset times its weight, skipping targets at weight 0.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/shaders/ShaderChunk/morphtarget_pars_vertex.glsl.js
    lines:
      - 2
      - 25
    sha256: 88d422fef500bbbfef722b20cec11783368e262317213fa1e7b01f9283574126
    licence: MIT
    note: getMorph - one layer of a 2D array texture per target, texel index = vertex index x stride + offset, wrapped to rows of the texture width and read with texelFetch.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/webgl/WebGLMorphtargets.js
    lines:
      - 26
      - 107
    sha256: d1b547604bf4cd87d7d5e7f80ae429b67ddc481d469da7dad927bfcdefd0910c
    licence: MIT
    note: Packing - one, two or three RGBA float texels per vertex (position, normal, colour), rows wrapped at the maximum texture size, one array layer per target.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/renderers/webgl/WebGLMorphtargets.js
    lines:
      - 138
      - 150
    sha256: 6cfd746c909193efe311e0819d3851a0e3c2aa2e9b8cccafeeaa41652505a94b
    licence: MIT
    note: Base influence - 1 when targets are stored as offsets (morphTargetsRelative), otherwise 1 minus the sum of weights, so absolute target positions blend the same way.
  - kind: doc
    title: Khronos glTF 2.0 specification, Morph Targets (pinned revision)
    url: https://github.com/KhronosGroup/glTF/blob/5fee79829eb718a9a62c5913de82ef0b02f81f05/specification/2.0/Specification.adoc
related:
  - animation.linear-blend-skinning
  - animation.vertex-animation-textures
  - animation.dual-quaternion-skinning
  - animation.blend-space-2d
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A mesh in its base shape, plus one or more "targets": the same mesh with the same vertices in the same order, sculpted into another shape (mouth smiling, eyes shut, cheeks puffed, a car door dented). Each target gets a weight, usually between 0 and 1, set by animation or by code. Bones (skinning) are good at rigid parts turning around joints, but poor at the soft, sculpted changes of a face, which is why faces in most games mix both. Many file formats, including glTF, store targets as offsets from the base rather than full copies, because most vertices of a target do not move.

## Reference mechanism

The maths is a weighted sum. Each vertex's final position is its base position plus, for every target, that target's offset for this vertex times the target's weight. With weights between 0 and 1 the shape slides smoothly from the base towards each target, and several targets add up (a smile and a blink at once). The glTF specification defines targets this way, as differences from the base, with optional default weights on the mesh. Normals can be blended the same way so lighting follows the new shape.

three.js does the sum in the vertex shader. It packs every target into a floating-point 2D array texture: one array layer per target, and one RGBA texel per vertex for the position offset, a second for the normal offset if the targets have normals, and a third for colour if they have colours. Rows wrap at the GPU's maximum texture width. The vertex shader finds a vertex's texel from its index (gl_VertexID times the stride plus an offset), reads it with an exact fetch, and adds offset times weight for every target with a non-zero weight. A "base influence" uniform makes the same shader work when targets are stored as full positions instead of offsets: it is 1 for offsets and 1 minus the sum of the weights for full positions, which gives the same result.

## Data contract

Per mesh: base attributes (position, optionally normal and colour) and N targets with the same vertex count. Texture: RGBA32F 2D array, depth N, width x height >= vertex count x texels per vertex (1 to 3). Per draw: N weights and the base influence. Per vertex out: position = base x baseInfluence + sum(weight_i x target_i), and the same for normals. three.js does not clamp the weights; values outside 0..1 exaggerate or invert the sculpt.

## Implementation sequence

1. Check every target has the same vertex count and order as the base.
2. Convert absolute targets to offsets, or set the base influence to 1 - sum of weights.
3. Pack offsets into a float texture (or vertex buffers when there are only a few targets).
4. Upload weights each frame; skip targets at weight 0.
5. In the vertex shader, add weighted offsets before skinning, so bones move the morphed shape.
6. Blend normals too, or recompute them, so lighting follows the new shape.

## Pitfalls and failure modes

Vertex order must match exactly: an exporter that splits or welds vertices differently for one target makes the face tear. Adding several large targets at once can overshoot (two targets that both open the jaw add up to twice as far); artists add corrective targets for common combinations. Blended normals are only approximate when offsets are large. Bounding boxes must cover every morphed shape, or culling will hide a mesh whose morph pushed it outside its base bounds. Memory grows with vertex count times target count, which adds up for detailed faces with dozens of targets.

## Performance notes

One texture fetch per active target per vertex for positions, plus one for normals. Targets at weight zero are skipped in three.js's loop, but the loop still visits every target. Per-target memory in three.js's layout is width x height x 4 floats per array layer. No timings were taken for this card.

## Test vectors

Worked from the cited lines on 14 Dec 2026. Offsets: base vertex (0, 0, 0), target A offset (1, 0, 0) at weight 0.5 and target B offset (0, 2, 0) at weight 0.25 gives (0.5, 0.5, 0). Absolute targets: base (1, 1, 0), A at (3, 1, 0) with weight 0.5 and B at (1, 5, 0) with weight 0.25: base influence 1 - 0.75 = 0.25, result (2, 2, 0), the same as the offset form. Texture size: 10,000 vertices with position and normal targets and a maximum texture size of 4096 need 20,000 texels per layer, so the layer is 4096 wide and 5 high, 327,680 bytes per target, 2,621,440 bytes for 8 targets.

## Alternatives

Skinning with extra face bones (cheap on memory, harder to sculpt subtle shapes). Vertex animation textures, which bake a whole animation per frame rather than mixing shapes. Corrective shapes driven by bone angles (pose-space deformation). Physically simulated soft bodies for flesh that jiggles.

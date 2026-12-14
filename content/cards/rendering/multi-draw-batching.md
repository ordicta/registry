---
id: rendering.multi-draw-batching
title: Batched meshes with multi-draw
summary: Pack many different geometries into one shared vertex and index buffer, keep a draw range and a per-instance matrix in a texture for each object, and render them all with one multi-draw call after culling.
domain: rendering
tags:
  - batching
  - multi-draw
  - instancing
  - webgl
  - draw-calls
  - discovered-via-blueprintbin
status: draft
diagram:
  file: multi-draw-batching.svg
  alt: 'Outline of Batched meshes with multi-draw. Left: the 6 steps of the implementation sequence in order, from "Allocate the shared buffers for the expected total vertices, indices and instances" to "When many geometries have been deleted, compact the buffers". Right: the implementation it describes: three.js BatchedMesh (mrdoob/three.js). Bottom: the main cost note.'
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/objects/BatchedMesh.js
    lines:
      - 198
      - 227
    sha256: eeaa9133bcdcaf6f1167a508dcf4acaec628aa9aaab8668fc7d2371e73584b87
    licence: MIT
    note: perObjectFrustumCulled in BatchedMesh.js
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/objects/BatchedMesh.js
    lines:
      - 255
      - 300
    sha256: af85a9a2f10b90afbc035418425709939adcad60d0c40b962bc4cd17fa892519
    licence: MIT
    note: _mergedDrawInstanceCounts in BatchedMesh.js
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/objects/BatchedMesh.js
    lines:
      - 361
      - 420
    sha256: 8cead04a0934238e60ae1abacac4c374bae22c39d8a07cc5dc5b89378fcff39e
    licence: MIT
    note: _initMatricesTexture in BatchedMesh.js
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/objects/BatchedMesh.js
    lines:
      - 424
      - 481
    sha256: 797046e7de8edcb2c4b72ca52530235f29cac1a563aef54157501a0e577435fe
    licence: MIT
    note: _validateGeometry in BatchedMesh.js
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/objects/BatchedMesh.js
    lines:
      - 96
      - 123
    sha256: 5bf0e33f5215e0317c50d9e4849a644dca360803ba4619faa07b5b2bc916ac8c
    licence: MIT
    note: copyAttributeData in BatchedMesh.js
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/objects/BatchedMesh.js
    lines:
      - 604
      - 649
    sha256: 69933db650c22577d741bf4f62548bbe74df66146200f8b9436f0e6b442255e5
    licence: MIT
    note: addInstance in BatchedMesh.js
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/objects/BatchedMesh.js
    lines:
      - 668
      - 725
    sha256: 7273d079b7a7201acbdf9ab85cfe3a28c648a67b28f89d1b034eda7880272d48
    licence: MIT
    note: addGeometry in BatchedMesh.js
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/objects/BatchedMesh.js
    lines:
      - 733
      - 788
    sha256: c524c1009b12d9d8d864f6b39356094a3f10d5cbffebe6dd8c10d7796a281333
    licence: MIT
    note: setGeometryAt in BatchedMesh.js
implementations:
  - id: mrdoob-three-js
    variant: three.js BatchedMesh
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    tech: JavaScript
    licence: MIT
    summary: three.js's BatchedMesh reserves vertex and index ranges per geometry inside one buffer, stores instance matrices and colours in data textures, culls per instance against the frustum, and issues one multi-draw call with arrays of starts and counts.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 198
          - 227
        sha256: eeaa9133bcdcaf6f1167a508dcf4acaec628aa9aaab8668fc7d2371e73584b87
        licence: MIT
        note: perObjectFrustumCulled in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 255
          - 300
        sha256: af85a9a2f10b90afbc035418425709939adcad60d0c40b962bc4cd17fa892519
        licence: MIT
        note: _mergedDrawInstanceCounts in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 361
          - 420
        sha256: 8cead04a0934238e60ae1abacac4c374bae22c39d8a07cc5dc5b89378fcff39e
        licence: MIT
        note: _initMatricesTexture in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 424
          - 481
        sha256: 797046e7de8edcb2c4b72ca52530235f29cac1a563aef54157501a0e577435fe
        licence: MIT
        note: _validateGeometry in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 96
          - 123
        sha256: 5bf0e33f5215e0317c50d9e4849a644dca360803ba4619faa07b5b2bc916ac8c
        licence: MIT
        note: copyAttributeData in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 604
          - 649
        sha256: 69933db650c22577d741bf4f62548bbe74df66146200f8b9436f0e6b442255e5
        licence: MIT
        note: addInstance in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 668
          - 725
        sha256: 7273d079b7a7201acbdf9ab85cfe3a28c648a67b28f89d1b034eda7880272d48
        licence: MIT
        note: addGeometry in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 733
          - 788
        sha256: c524c1009b12d9d8d864f6b39356094a3f10d5cbffebe6dd8c10d7796a281333
        licence: MIT
        note: setGeometryAt in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 791
          - 850
        sha256: e108cfbb977b1e9a73c989c4ff4ff652ae5e30a4468d762745897df8644cf7e7
        licence: MIT
        note: reservedIndexCount in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 865
          - 908
        sha256: 0078639fdc4e701a3202a60bb09636c82d1c45ea2f138fa6b639d115312f4da6
        licence: MIT
        note: deleteGeometry in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 918
          - 960
        sha256: f32e438db32db142e2d6e0b73712defd040e10f2218a161486b99726fff5f70f
        licence: MIT
        note: optimize in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 958
          - 1005
        sha256: 129bd5795f12494ae0f0bf8a9fdbd7bcdf7c05f97d259508d81451e11c489667
        licence: MIT
        note: elementDelta in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 1016
          - 1052
        sha256: a4d9f694c4f37a4938fbea240eab6a2026229d2b4cf043264ec80952fc1b0c50
        licence: MIT
        note: getBoundingBoxAt in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 1061
          - 1104
        sha256: 1de4255cca51aad776637d97aaf7fbcf88cd2dceaabe71e20f8c48c7a0cf9308
        licence: MIT
        note: getBoundingSphereAt in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 1114
          - 1163
        sha256: 0ff5c7a7e9625e5ac6651b83d4d5a1d1fce8df57e594e7ec31eb3ea7013ce807
        licence: MIT
        note: setColorAt in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 1202
          - 1249
        sha256: 7f0090da0d095b195110c6f45798859fb0acae4c9554d55cbac7c67eea1ff6ec
        licence: MIT
        note: setGeometryIdAt in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 1628
          - 1687
        sha256: 8c2e356af60b687e886bc2f6baba9ced1c1417bb3ab9ffba787ccb7e4395b553
        licence: MIT
        note: _updateDrawParameters in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 1689
          - 1740
        sha256: f112fa55288e0c3c59400562087c8dfba38dcaf1baf46a3fd69a1c50a066746c
        licence: MIT
        note: customSort in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 22
          - 32
        sha256: b91a68898ad010a8a4d0ba4bc45b5e15f9726f417351da8b799598d400d75a21
        licence: MIT
        note: sortTransparent in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 1742
          - 1775
        sha256: 35818a65593189cc66e34904b00dfcea325619b88a7c57da35d65610b34611d7
        licence: MIT
        note: indirectArray in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/objects/BatchedMesh.js
        lines:
          - 1780
          - 1839
        sha256: b70f8fa2bb6e9f5476a5d8e011537259e1f5a8ad3a06e6cc316abbb00e9196c2
        licence: MIT
        note: _multiDrawCount in BatchedMesh.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/accessors/Batch.js
        lines:
          - 138
          - 164
        sha256: 75e6d3ca44d3406266f29ef2f331b7500b859a82ff4b044222a33c53d4919419
        licence: MIT
        note: batchIndirectIndex in Batch.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/accessors/Batch.js
        lines:
          - 188
          - 210
        sha256: 60243ca23913934fa46a6bb7c2ddc8eaaf567b94dd9b948dbab2dbc94d4707a1
        licence: MIT
        note: drawFormat in Batch.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/shaders/ShaderChunk/batching_pars_vertex.glsl.js
        lines:
          - 2
          - 46
        sha256: e630ba51d4bfb3ea645cd791d1af74872237d49fa1ba8a072ba76c064c64ac9c
        licence: MIT
        note: getBatchingMatrix in batching_pars_vertex.glsl.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/WebGLRenderer.js
        lines:
          - 1330
          - 1350
        sha256: e7b357152b240280f8158b6bdd0a27a489bd14315982059ae6bc8b0107c7c119
        licence: MIT
        note: renderMultiDraw in WebGLRenderer.js
related:
  - rendering.gpu-driven-indirect-draws
  - rendering.frustum-culling
  - rendering.draw-call-sort-keys
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

Many static or rarely changing geometries that share one material and vertex layout. A graphics API with multi-draw (WEBGL_multi_draw, glMultiDrawElements, or indirect draws), or a fallback of one draw per range. Per-object transforms that change often.

## Reference mechanism

BatchedMesh is created with a maximum instance count, vertex count and index count, and allocates one geometry of that size up front. addGeometry copies a geometry's attributes into the next free vertex range and its indices (offset by the range start) into the next index range, and records the start and count. addInstance links an instance to a geometry and gives it a slot in a matrices texture, one 4x4 matrix per instance stored as four RGBA float texels, plus an optional colour texture. The vertex shader reads its instance's matrix from the texture using the draw id that multi-draw provides. Before rendering, each visible instance is optionally tested against the camera frustum using its geometry's bounding sphere transformed by its matrix, and optionally sorted (front to back for opaque, back to front for transparent); the surviving instances fill arrays of index starts and counts, and one multi-draw call renders them all. Deleting a geometry only marks its range inactive; optimize() later compacts the buffers by walking ranges in buffer order and copying each active one down to the next free position, updating its recorded start.

## Data contract

Shared geometry: position, normal, uv attributes sized to maxVertexCount, index buffer sized to maxIndexCount. Geometry info: vertexStart, vertexCount, indexStart, indexCount, reserved counts, bounding box and sphere, active flag. Instance info: geometry id, visible, active. Textures: matrices (4 texels per instance), optional colours. Draw arrays: starts[], counts[], drawCount.

## Implementation sequence

1. Allocate the shared buffers for the expected total vertices, indices and instances.
2. Add each geometry by copying its data into a free range; reserve extra space if it may grow.
3. Add instances that point at geometries, and write their matrices into the matrices texture.
4. Each frame, cull instances against the frustum with transformed bounding spheres and optionally sort them.
5. Fill the starts and counts arrays from visible instances and issue one multi-draw.
6. When many geometries have been deleted, compact the buffers.

## Pitfalls and failure modes

Every geometry must have the same attributes and index format; mismatches are rejected. Running out of reserved space needs a reallocation of the whole buffer, so size generously. Changing a geometry larger than its reserved range requires deleting and re-adding it. Without the multi-draw extension the fallback is one draw per instance, which loses the benefit.

## Performance notes

Replaces hundreds or thousands of draw calls with one, which matters most on WebGL where per-draw overhead is high. Culling on the CPU is linear in instances. Matrix updates cost a texture upload of the changed rows. No numbers were measured for this card.

## Test vectors

Three geometries of 100, 250 and 60 vertices added in order get vertexStart 0, 100 and 350. With 5 instances of which 2 are outside the frustum, drawCount is 3. After deleting the middle geometry and calling optimize, the third geometry's vertexStart becomes 100.

## Alternatives

Plain instancing draws many copies of one geometry per call and suits forests and crowds. Merging everything into one static mesh is fastest when nothing moves. GPU-driven rendering with indirect draws moves culling and command building onto the GPU.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: mrdoob/three.js (MIT), read at the pinned commits above. This card is the registry's own description of that code.

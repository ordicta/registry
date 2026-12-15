---
id: animation.linear-blend-skinning
title: Linear blend skinning
summary: Bend a character's mesh with its skeleton by moving every vertex with a weighted mix of the bones it is attached to.
domain: animation
tags:
  - skinning
  - skeleton
  - bones
  - gltf
  - vertex-shader
status: draft
diagram:
  file: linear-blend-skinning.svg
  alt: An arm mesh with two bones. Vertices near the shoulder follow bone one, vertices near the hand follow bone two, and vertices around the elbow carry weights for both, shown as a colour gradient. The formula sum of weight times bone matrix times inverse bind matrix is shown, with a callout that a 50/50 vertex on a 90 degree bend lands inside the true arc, the volume loss known as the candy-wrapper effect at large twists.
demo:
  id: skinning
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderChunk/skinning_vertex.glsl.js
    lines:
      - 2
      - 14
    sha256: a0a460347b6bd5862f1d22804743c7bc8afa1bd66cd8e2f94def1a9d3238984b
    licence: MIT
    note: The vertex shader. Moves the vertex into bind space, adds up four bone matrices times the vertex scaled by their weights, then moves it back.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/shaders/ShaderChunk/skinning_pars_vertex.glsl.js
    lines:
      - 9
      - 20
    sha256: 8e6ea5170735ce43475878fa4f4a2a18b594e359d4fde890a323e8e3d99f030d
    licence: MIT
    note: Bone matrices live in a float texture, four RGBA texels per matrix, fetched by bone index.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/objects/Skeleton.js
    lines:
      - 229
      - 238
    sha256: c41e9466bad03c85292f513eb6a325697e26959a4a5eec28ba75554a9f6cfb67
    licence: MIT
    note: On the CPU each frame, every bone's matrix is its current world matrix times its inverse bind matrix, packed into the array the texture is made from.
  - kind: doc
    title: Khronos glTF 2.0 specification, Skins (joint matrices and weights)
    url: https://github.com/KhronosGroup/glTF/blob/5fee79829eb718a9a62c5913de82ef0b02f81f05/specification/2.0/Specification.adoc
related:
  - animation.ccd-inverse-kinematics
  - tooling.fixed-timestep
  - geometry.meshlet-building
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The bind pose and inverse bind matrices. Skinning reads them every frame and never edits them."
  - "Vertex weights and joint indices in the mesh asset. Each vertex keeps four weights that sum to 1."
---

## Inputs and assumptions

A mesh modelled in a rest pose (the "bind pose"), a skeleton of joints (bones), and for every vertex up to four joint indices and four weights that add up to 1. glTF stores these as the JOINTS_0 and WEIGHTS_0 attributes, with JOINTS_1 and WEIGHTS_1 for up to eight influences, plus one inverse bind matrix per joint. This is the standard way games animate characters, creatures and anything with a skeleton.

## Reference mechanism

The inverse bind matrix of a joint takes a point from model space into that joint's local space as it was in the rest pose. Multiplying by the joint's current world matrix then carries the point to where the joint is now. So M_j * B_j is "how far joint j has moved since the rest pose". The glTF specification defines the vertex's final transform as the weighted sum of these: sum over i of W_i * M_(J_i) * B_(J_i).

three.js computes M_j * B_j on the CPU each frame in Skeleton.update and packs the matrices into a float texture, four texels per matrix. The vertex shader fetches the four matrices for the vertex's joint indices, transforms the vertex by each, adds the results scaled by the weights, and then applies the inverse of the mesh's bind matrix. Normals are skinned the same way with the 3x3 part.

## Data contract

Per vertex: position, normal, 4 joint indices (8 or 16 bit), 4 weights (normalised, summing to 1). Per skeleton, per frame: one 4x4 matrix per joint, M_j * B_j. Out: skinned position and normal in model space.

## Implementation sequence

1. Load joints, inverse bind matrices, joint indices and weights (renormalise weights on import).
2. Each frame, evaluate the animation to get local joint transforms, then walk the hierarchy to get world matrices.
3. For each joint, store world * inverseBind into a buffer or texture.
4. In the vertex shader (or a compute pass), blend the four matrices by weight and transform position and normal.

## Pitfalls and failure modes

Blending matrices linearly is not the same as blending rotations, so heavy twists or bends shrink the mesh: a vertex half on each of two bones rotated 90 degrees apart lands well inside the arc (the "candy wrapper" collapse at wrists and shoulders). Fixes are extra twist bones, corrective shapes, or dual quaternion skinning. Weights that do not sum to 1 shift or scale the mesh; glTF requires unsigned normalised weights to sum to exactly 1. A vertex with all-zero weights has no transform at all. glTF ignores the transform of the node that holds a skinned mesh, so placing it with that node does nothing.

## Performance notes

Cost is four matrix-vector products per vertex. Skinning once in a compute pass and reusing the result for shadow and depth passes avoids repeating it per pass. No measured numbers were taken for this card.

## Test vectors

Vertex (1, 0, 0), bind pose identity, weights 0.5 on joint A (identity) and 0.5 on joint B (rotated 90 degrees about z at the origin). Joint B alone gives (0, 1, 0); the blend gives (0.5, 0.5, 0), length 0.707 instead of 1, which is the volume loss in numbers.

## Alternatives

Dual quaternion skinning (keeps volume on twists, can bulge on bends). Corrective blend shapes driven by joint angles. Precomputed vertex animation textures for crowds. Fully simulated soft tissue for hero characters.

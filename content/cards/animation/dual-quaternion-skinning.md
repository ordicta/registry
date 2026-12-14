---
id: animation.dual-quaternion-skinning
title: Dual quaternion skinning
summary: Bend a character's mesh with its skeleton by blending each bone's rotation and movement as a dual quaternion instead of a matrix, so twisted joints keep their volume instead of pinching like a sweet wrapper.
domain: animation
tags:
  - skinning
  - dual-quaternions
  - skeletal-animation
  - vertex-shader
  - candy-wrapper
status: draft
diagram:
  file: dual-quaternion-skinning.svg
  alt: "Two drawings of a forearm tube twisted half a turn between an elbow bone and a wrist bone. Left, linear blend skinning averages the bone matrices and the middle of the tube pinches to a thin neck, the candy-wrapper artifact. Right, dual quaternion skinning keeps the full width while twisting. Below, three steps: weight and add each bone's dual quaternion after a sign check, divide by the length of the rotation part, then rotate the vertex and add the translation."
demo:
  id: dqs
  animated: true
references:
  - kind: code
    repo: OGRECave/ogre
    commit: 384a35b179d1c5a4f6ee981fbe779863856f9fa1
    path: Media/RTShaderLib/SGXLib_DualQuaternion.glsl
    lines:
      - 128
      - 158
    sha256: 15b2f0a1490b4dc20462580b961152f1e58e90252334f0932e11e4faf44e717e
    licence: MIT
    note: Blends up to four bone dual quaternions per vertex. Each is scaled by its weight and added; with antipodality correction on, any bone whose rotation part points away from the first bone's is negated first. The sum is divided by the length of its rotation part.
  - kind: code
    repo: OGRECave/ogre
    commit: 384a35b179d1c5a4f6ee981fbe779863856f9fa1
    path: Media/RTShaderLib/SGXLib_DualQuaternion.glsl
    lines:
      - 85
      - 90
    sha256: a359e30210ba3e68940a46562c085d044d9f77f672a9e7b1ac68397d0041d56a
    licence: MIT
    note: Antipodality fix. If the dot product of the two rotation parts is negative the dual quaternion is negated, because q and -q are the same transform but blend along different paths.
  - kind: code
    repo: OGRECave/ogre
    commit: 384a35b179d1c5a4f6ee981fbe779863856f9fa1
    path: Media/RTShaderLib/SGXLib_DualQuaternion.glsl
    lines:
      - 93
      - 100
    sha256: 8a2f74b5b2573ecb0f9ca63e52c257e868a3399ae446d5eb09e57ba261615518
    licence: MIT
    note: Applies the blended dual quaternion to a vertex. The rotation part rotates the position with two cross products, and the translation is recovered from both parts and added.
  - kind: code
    repo: OGRECave/ogre
    commit: 384a35b179d1c5a4f6ee981fbe779863856f9fa1
    path: OgreMain/src/OgreDualQuaternion.cpp
    lines:
      - 66
      - 80
    sha256: d78ebc61a8146a58d0edf10f1ee66dbcfaf590970c9e170da41f6218876ee24a
    licence: MIT
    note: Builds a dual quaternion from a rotation quaternion and a translation. The rotation part is the quaternion itself; the dual part is half the translation (as a pure quaternion) multiplied by the rotation. Based on Kavan's dqconv.c.
  - kind: doc
    title: Ladislav Kavan, Steven Collins, Jiří Žára and Carol O'Sullivan, Geometric Skinning with Approximate Dual Quaternion Blending (ACM Transactions on Graphics, 2008)
    url: https://users.cs.utah.edu/~ladislav/kavan08geometric/kavan08geometric.pdf
related:
  - animation.linear-blend-skinning
  - animation.fabrik-inverse-kinematics
  - animation.ccd-inverse-kinematics
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A skinned mesh where each vertex has up to four bone indices and weights that sum to 1 (the same data as linear blend skinning), and per frame one transform per bone from its rest pose to its current pose. The bone transforms are rigid: rotation and translation only. A dual quaternion is a pair of ordinary quaternions, eight numbers: a "real" part that holds the rotation and a "dual" part that holds the translation.

## Reference mechanism

Kavan, Collins, Žára and O'Sullivan explain the problem with linear blend skinning (see its card): averaging bone matrices does not, in general, give a rigid transform even when every bone matrix is rigid, so a twisting forearm collapses to a thin neck, the "candy-wrapper" artifact. Their fix converts each bone's rigid transform into a unit dual quaternion, blends the dual quaternions linearly with the vertex weights, and normalises the result, which they call dual quaternion linear blending. The result is always a rigid transform, so the skin keeps its thickness. They state the method is approximate but shows none of the artifacts of the earlier methods they compare, and that it runs on the GPU in a vertex shader.

Two practical issues get their own sections in the paper. First, antipodality: q and -q are the same transform but blend along different paths, so signs must be chosen so the rotation parts agree. The shader route checks each bone against the first; a cheaper route picks the signs on the CPU by assuming no joint has turned more than 180 degrees relative to its parent. Second, dual quaternions cannot hold scale or shear, so the paper applies any scale and shear in a first pass in the rest pose and the rigid part with dual quaternions in a second pass.

The cited OGRE shader library (its comments say it is based on Kavan's dqs.cg) shows the run-time path. Each bone's dual quaternion is weighted and summed, optionally sign-flipped against the first bone when the dot product of the rotation parts is negative, then divided by the length of the rotation part. The vertex is rotated by the rotation part and the translation, recovered from both parts, is added. Normals are rotated the same way without the translation. OGRE's conversion from a rotation and a translation sets the dual part to half the translation multiplied by the rotation.

## Data contract

In: per vertex, position, normal, up to four bone indices and weights; per bone per frame, a unit dual quaternion (8 floats) for the rest-to-current transform, signs already chosen if the CPU route is used. Out: skinned position and normal. Compared with a 3x4 matrix per bone (12 floats), a dual quaternion needs 8.

## Implementation sequence

1. For each bone, take the rest-to-current transform, split it into a rotation quaternion and a translation, and build the dual quaternion: real part = rotation, dual part = 0.5 x translation x rotation.
2. Choose signs: either on the CPU (walk the hierarchy and negate a bone if its rotation part has a negative dot product with its parent's) or in the shader (negate against the first bone of the vertex).
3. In the vertex shader, sum weight x dual quaternion over the vertex's bones.
4. Divide both parts by the length of the real part.
5. Rotate the position by the real part, add the translation recovered from both parts; rotate the normal by the real part only.
6. If bones scale or shear, apply that in a separate pass in the rest pose before step 3.

## Pitfalls and failure modes

Skipping the sign check makes some vertices swing the long way round, which shows as tearing skin near joints. Dual quaternions carry no scale, so a squash-and-stretch rig needs the two-pass approach. The paper describes a "flipping" artifact: as a joint passes 180 degrees the blend switches to the other, shorter way round and the skin jumps; it notes joint limits usually prevent this. Forgetting to normalise gives a non-rigid result again.

## Performance notes

The paper measures dual quaternion skinning as slightly slower than linear blend and direct quaternion blending on both GPU and CPU, and more than twice as fast as log-matrix and spherical blend skinning; those figures are from its own 2008 hardware. Per vertex it is a weighted sum of eight numbers per bone, one normalisation and a few cross products. No measurements were taken for this card.

## Test vectors

Bone A identity, bone B a 90 degree turn about z, no translation, vertex at (1, 0, 0) with weights 0.5 and 0.5. Linear blend gives (0.5, 0.5, 0), length about 0.707, a shrunken skin. Dual quaternion blend: real parts (1, 0, 0, 0) and (0.7071, 0, 0, 0.7071) in (w, x, y, z) order sum with weights to (0.8536, 0, 0, 0.3536), which normalises to a 45 degree turn, giving (0.7071, 0.7071, 0), length 1. Conversion: rotation identity and translation (2, 0, 0) give a dual part of (0, 1, 0, 0); recovering the translation gives (2, 0, 0) again. Sign check: rotation parts (1, 0, 0, 0) and (-0.9, 0, 0, 0.436) have a negative dot product, so the second is negated before blending.

## Alternatives

Linear blend skinning (see its card), slightly cheaper and, as the paper put it in 2008, the number one choice for most developers, with the pinching artifacts. Direct quaternion blending of the rotation with a separately blended translation (compared in the paper). Log-matrix blending and spherical blend skinning, which the paper measures as slower. Example-based methods that learn corrections from several sculpted example meshes, and physically based tissue simulation, which the paper describes as realistic but expensive.

---
id: geometry.vertex-tangent-generation
title: Vertex tangents for normal mapping
summary: Work out, for every vertex, which surface directions the texture's u and v axes run along, so a tangent-space normal map can be turned into real surface normals; includes the handedness sign that mirrored UVs need.
domain: geometry
tags:
  - tangents
  - normal-mapping
  - uv
  - mesh
  - shading
status: draft
diagram:
  file: vertex-tangent-generation.svg
  alt: "Left, a triangle with corners A, B and C drawn over its UV square: edge vectors e1 and e2 run from A, and their UV differences give two equations whose solution is the tangent T, the direction in which u increases, and the bitangent, the direction in which v increases. Below, a vertex shared by several triangles sums their tangents, the sum is made perpendicular to the normal N, and w records whether the bitangent agrees with N cross T, which flips to minus 1 on a mirrored UV island. Right, the three.js computeTangents steps and the shader's rebuild of the bitangent."
demo:
  id: tangents
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: src/core/BufferGeometry.js
    lines:
      - 840
      - 1010
    sha256: dfc4e64a15297648e70ea0f3669945cc17de7a6db81a61d3f229a41d2baf262e
    licence: MIT
    note: computeTangents - per triangle, solve the position and UV edge differences for the u and v directions, add them to each corner, then per vertex make the u direction perpendicular to the normal and store the handedness sign in w.
  - kind: code
    repo: mrdoob/three.js
    commit: f5438f1ad4aa0ac8eb35f1358f0643dffa67faae
    path: examples/jsm/utils/BufferGeometryUtils.js
    lines:
      - 24
      - 44
    sha256: 3dd7c5beb29471ab9c3c08ac6167278b5a731911449f29f4382255b5ff7a2166
    licence: MIT
    note: computeMikkTSpaceTangents and its documentation - when to prefer MikkTSpace over computeTangents, the de-indexing it does, and the sign flip some formats such as glTF need.
  - kind: doc
    title: MikkTSpace, the reference tangent-space implementation by Morten Mikkelsen
    url: https://github.com/mmikk/MikkTSpace
related:
  - rendering.parallax-occlusion-mapping
  - rendering.triplanar-mapping
  - rendering.octahedral-normal-encoding
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Vertex positions, normals and texture coordinates, which are only read."
  - "Tangents that were supplied with a mesh and match the tool that baked its normal map."
---

## Inputs and assumptions

An indexed triangle mesh with positions, vertex normals and one UV set, and a normal map baked in tangent space (the usual bluish normal maps). Each texel of such a map stores a direction relative to the surface: x along the texture's u axis, y along v, z out of the surface. To use it, the shader needs, at every vertex, the 3D directions in which u and v increase. Meshes from tools and glTF files often ship tangents already; this is for procedural meshes (terrain, voxel meshes, generated rocks) and files without them.

## Reference mechanism

For one triangle, moving along an edge changes both the 3D position and the UV coordinates. With two edges from the first corner, e1 = B - A and e2 = C - A, and their UV differences (du1, dv1) and (du2, dv2), the direction in which u grows, the tangent, and the direction in which v grows, the bitangent, are the two unknowns in a 2 x 2 linear system: e1 = du1 T + dv1 Bt and e2 = du2 T + dv2 Bt. Solving it gives T = (dv2 e1 - dv1 e2) / det and Bt = (du1 e2 - du2 e1) / det, with det = du1 dv2 - du2 dv1.

three.js's computeTangents, whose comment says it is based on the per-vertex tangent code at terathon.com, does exactly this for every triangle and adds the u and v directions to running sums at all three corners, silently skipping triangles whose UVs have no area. Then, per vertex, it removes the part of the summed u direction that points along the normal (Gram-Schmidt) and normalises it, so the tangent lies in the surface. If nothing is left (degenerate UVs), it uses any direction perpendicular to the normal. Finally it checks which way the summed v direction points compared with normal x tangent and stores +1 or -1 in the tangent's w. The shader rebuilds the bitangent as w x (normal x tangent), so mirrored UV islands, where the texture is flipped, still get the right bitangent.

three.js also ships computeMikkTSpaceTangents and its documentation recommends it for normal-mapped materials: MikkTSpace gives the same tangents every time and, per that documentation, is used by most modelling tools and normal-map bakers, so a map baked in one of those tools lines up exactly. The simpler per-vertex method is fine for custom materials and may be faster, but its tangents will probably not match the baker's.

## Data contract

In: index buffer, position (vec3), normal (vec3), uv (vec2). Out: tangent (vec4) per vertex, xyz a unit vector at right angles to the normal, w = +1 or -1 for handedness. In the shader: bitangent = w x cross(normal, tangent.xyz); world normal = normalise(TBN x (map sample x 2 - 1)).

## Implementation sequence

1. Zero two accumulators per vertex: tan1 (u direction) and tan2 (v direction).
2. For each triangle (A, B, C): e1 = B - A, e2 = C - A, (du1, dv1) = uvB - uvA, (du2, dv2) = uvC - uvA, r = 1 / (du1 dv2 - du2 dv1); skip if r is not finite.
3. sdir = (e1 dv2 - e2 dv1) r and tdir = (e2 du1 - e1 du2) r; add sdir to tan1 and tdir to tan2 at A, B and C.
4. For each vertex: t = normalise(tan1 - n (n . tan1)); if that is zero, pick any vector perpendicular to n.
5. w = (dot(cross(n, tan1), tan2) < 0) ? -1 : 1; store (t, w).
6. In the vertex shader, transform tangent.xyz with the model matrix like a direction and pass w through.

## Pitfalls and failure modes

Tangents that differ from the ones the normal map was baked with show as faint seams and wrong-looking shading, worst along mirrored UV seams; that is the reason three.js points to MikkTSpace for baked maps. Vertices shared between a mirrored and an unmirrored UV island cannot carry one handedness, so such meshes need split vertices along the mirror line (three.js's MikkTSpace helper de-indexes indexed geometry before it runs). Conventions differ: three.js's MikkTSpace helper flips the sign by default because glTF and some other formats need it. Summing unnormalised per-triangle directions weights big triangles and stretched UVs more; that is usually what you want, but long thin UV triangles can dominate. Recompute tangents whenever positions, normals or UVs change, for example after deforming a mesh on the CPU.

## Performance notes

O(triangles + vertices): about two vector solves per triangle and one Gram-Schmidt step per vertex, cheap enough to run when a procedural mesh is built. The tangent attribute adds 16 bytes per vertex as 32-bit floats; three.js's MikkTSpace helper stores tangents in the same normalised integer format as the normals when those are packed. No timings were taken for this card.

## Test vectors

three.js computeTangents at the cited commit, run on 14 Dec 2026. A 2 x 2 PlaneGeometry (normal +z, u along +x, v along +y) gives tangent (1, 0, 0, w = 1) at all four vertices. Mirroring the UVs left to right (u -> 1 - u) gives (-1, 0, 0, w = -1): the u direction reverses and the handedness sign flips with it. Swapping u and v gives (0, 1, 0, w = -1). On a SphereGeometry(1, 8, 6), vertex 12 at position (0.3536, 0.866, 0.3536) gets tangent (0.637, 0.0539, -0.769, w = 1), at right angles to that position (the sphere's normal) to rounding.

## Alternatives

MikkTSpace (via three.js's computeMikkTSpaceTangents or the reference C code) when matching a baker matters. Per-pixel tangents from screen-space derivatives of position and UV in the fragment shader, which need no tangent attribute at the cost of some shader work and faceting. Triplanar mapping (rendering.triplanar-mapping) avoids UVs and tangents altogether by projecting along the three world axes, a common choice on voxel and procedural terrain.

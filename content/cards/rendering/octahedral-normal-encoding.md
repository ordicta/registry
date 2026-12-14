---
id: rendering.octahedral-normal-encoding
title: Octahedral normal encoding
summary: Store a direction (such as a surface normal) in two numbers instead of three by folding the sphere onto an octahedron and flattening it into a square.
domain: rendering
tags:
  - normals
  - compression
  - g-buffer
  - unit-vectors
  - vertex-compression
status: draft
diagram:
  file: octahedral-normal-encoding.svg
  alt: Three steps. A unit sphere of directions is projected onto an octahedron by dividing by the sum of absolute values. The upper half of the octahedron flattens to a diamond in the middle of a square; the lower half is folded out over the diamond's edges into the four corners. The result is a square where every point is one direction, ready to store in two 8 or 16 bit channels.
demo:
  id: octa
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: b039963388d3c4d6c6e786b6186909941f125671
    path: crates/bevy_render/src/utils.wesl
    lines:
      - 36
      - 43
    sha256: 446830fe2c0e3dacf461ab0fbd1c5d7d44cc97d8457d23e27d08e4e393708570
    licence: MIT OR Apache-2.0
    note: Encode. Divide by the sum of absolute components, fold the lower half over the diagonals, then map from -1..1 to 0..1.
  - kind: code
    repo: bevyengine/bevy
    commit: b039963388d3c4d6c6e786b6186909941f125671
    path: crates/bevy_render/src/utils.wesl
    lines:
      - 19
      - 25
    sha256: 195afebe880fbb10622b368b9848ff0b2024508b6e9d30f2315f2f325d282dc7
    licence: MIT OR Apache-2.0
    note: Decode. Rebuild z from x and y, unfold the lower half without branches, normalise.
  - kind: doc
    title: Cigolle et al., A Survey of Efficient Representations for Independent Unit Vectors (JCGT 2014)
    url: https://jcgt.org/published/0003/02/01/paper.pdf
related:
  - rendering.pbr-brdf
  - lighting.ddgi-probes
  - geometry.meshlet-building
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A unit-length direction: a surface normal, a tangent, a light or probe direction. Three 32-bit floats spend 96 bits on something with only two degrees of freedom. The JCGT survey compares many smaller encodings for G-buffers and vertex streams and calls the octahedral one the best overall method, fast to encode and decode with good precision. Its figure shows 16 bits (oct16) as 8 times smaller than float32 x 3, with visible error, and 24 bits (oct24) as much more precise than the common 8-bits-per-axis format at the same size. Used in deferred G-buffers, compressed vertex normals, and probe textures (DDGI stores irradiance on an octahedral map).

## Reference mechanism

Divide the vector by |x| + |y| + |z|. The point now lies on an octahedron (a diamond-shaped solid with 8 faces). Look straight down the z axis: the upper four faces project onto a diamond in the middle of the square -1..1. The lower four faces are folded outward over the diamond's edges into the four corners: new x = (1 - |y|) * sign(x), new y = (1 - |x|) * sign(y). Every point of the square is now exactly one direction, with no wasted codes. Store the two numbers in any 2-channel format.

Bevy's octahedral_encode does this and maps the result to 0..1 for unsigned storage; its comment cites the JCGT paper. Decoding reverses it: z = 1 - |x| - |y|; if z is negative the point came from the lower half, so each of x and y is pushed away from the centre by -z (Bevy does this without a branch using saturate and select); then normalise.

## Data contract

In: unit vector (float3). Out: float2 in 0..1 (or -1..1 for snorm storage), typically quantised to 2 x 8, 2 x 12 or 2 x 16 bits. Decode returns a unit vector.

## Implementation sequence

1. n /= abs(n.x) + abs(n.y) + abs(n.z).
2. If n.z < 0: n.xy = (1 - abs(n.yx)) * signNotZero(n.xy).
3. Store n.xy * 0.5 + 0.5 in an unorm target, or n.xy in an snorm one.
4. Decode: f = v * 2 - 1, n = (f.x, f.y, 1 - |f.x| - |f.y|), t = max(-n.z, 0), n.xy += (n.xy >= 0 ? -t : t), normalise.

## Pitfalls and failure modes

Use a sign function that returns +1 for 0, or vectors on the fold lines map to the wrong place (Bevy uses select on >= 0). Quantising to 8 bits per channel shows banding on smooth glossy surfaces; 12 or 16 bits per channel is the usual G-buffer choice. Hardware filtering or blending of encoded values is wrong across the fold edges, so do not mipmap or alpha-blend an encoded normal target. Tangents need their handedness sign stored separately; Bevy has a decode variant that packs it into the sign of y.

## Performance notes

A few adds, absolute values and selects to encode; one normalise to decode. Halves or better the bandwidth of normals in a G-buffer. No measured numbers were taken for this card.

## Test vectors

Encode to 0..1: (0, 0, 1) -> (0.5, 0.5); (1, 0, 0) -> (1, 0.5); (0, 1, 0) -> (0.5, 1); (0, 0, -1) -> (1, 1). Decoding each gives the input back.

## Alternatives

Store x and y and rebuild z (only for vectors known to face one way, such as tangent-space normal maps). Spherical angles (uneven precision, trigonometry cost). Spheremap transform (Lambert azimuthal). Three snorm8 channels (simple, wastes codes).

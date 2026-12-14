---
id: geometry.mesh-compression-edgebreaker
title: Compressing meshes with connectivity symbols and predicted attributes
summary: Shrink meshes for download by writing connectivity as a short stream of traversal symbols, quantising attributes to a fixed number of bits, and storing only the difference from a prediction made from known neighbours.
domain: geometry
tags:
  - mesh-compression
  - connectivity
  - quantization
  - prediction
  - gltf
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: mesh-compression-edgebreaker.svg
  alt: 'Outline of Compressing meshes with connectivity symbols and predicted attributes. Left: the 6 steps of the implementation sequence in order, from "Build a corner table from the position indices" to "In the decoder, reverse the steps in the same order the encoder traversed". Right: the implementation it describes: Draco edgebreaker mesh compression (google/draco). Bottom: the main cost note.'
references:
  - kind: code
    repo: google/draco
    commit: d6c1acf366a9c8745e6f1e96d94c2ddcad279e21
    path: src/draco/compression/mesh/mesh_edgebreaker_traversal_encoder.h
    lines:
      - 31
      - 61
    sha256: 1955afd90cc828de5d57ac3f978e4aca30c428f4d80f80d03f7e4e6b58e01291
    licence: Apache-2.0
    note: traversal encoder class and symbol collection in mesh_edgebreaker_traversal_encoder.h
  - kind: code
    repo: google/draco
    commit: d6c1acf366a9c8745e6f1e96d94c2ddcad279e21
    path: src/draco/compression/mesh/mesh_edgebreaker_traversal_predictive_encoder.h
    lines:
      - 22
      - 26
    sha256: 39754cab87737e8b975609bb011799adce33bc78acfb507201b60693f998ae21
    licence: Apache-2.0
    note: predictive traversal comment in mesh_edgebreaker_traversal_predictive_encoder.h
  - kind: code
    repo: google/draco
    commit: d6c1acf366a9c8745e6f1e96d94c2ddcad279e21
    path: src/draco/compression/attributes/prediction_schemes/mesh_prediction_scheme_parallelogram_shared.h
    lines:
      - 40
      - 67
    sha256: 7816056eb78789432f1dc81b42e062dac82851168364f6df8f8bf848ef23c00b
    licence: Apache-2.0
    note: parallelogram prediction in mesh_prediction_scheme_parallelogram_shared.h
  - kind: code
    repo: google/draco
    commit: d6c1acf366a9c8745e6f1e96d94c2ddcad279e21
    path: src/draco/attributes/attribute_quantization_transform.cc
    lines:
      - 167
      - 171
    sha256: 801844e866f7b729db800cc63bf191c23afaa952513bb151203f0f1a9a81cb76
    licence: Apache-2.0
    note: range computation in attribute_quantization_transform.cc
implementations:
  - id: google-draco
    variant: Draco edgebreaker mesh compression
    repo: google/draco
    commit: d6c1acf366a9c8745e6f1e96d94c2ddcad279e21
    tech: C++, WebAssembly decoder
    licence: Apache-2.0
    summary: Draco walks a mesh face by face and writes a symbol per face describing how it joins the faces already visited, stores those symbols as a few bits each or predicts them from vertex valence, quantises attributes to between 1 and 30 bits, and encodes the corrections to parallelogram predictions with entropy coding.
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: google/draco
        commit: d6c1acf366a9c8745e6f1e96d94c2ddcad279e21
        path: src/draco/compression/mesh/mesh_edgebreaker_traversal_encoder.h
        lines:
          - 31
          - 61
        sha256: 1955afd90cc828de5d57ac3f978e4aca30c428f4d80f80d03f7e4e6b58e01291
        licence: Apache-2.0
        note: traversal encoder class and symbol collection in mesh_edgebreaker_traversal_encoder.h
      - kind: code
        repo: google/draco
        commit: d6c1acf366a9c8745e6f1e96d94c2ddcad279e21
        path: src/draco/compression/attributes/prediction_schemes/mesh_prediction_scheme_parallelogram_shared.h
        lines:
          - 40
          - 67
        sha256: 7816056eb78789432f1dc81b42e062dac82851168364f6df8f8bf848ef23c00b
        licence: Apache-2.0
        note: parallelogram prediction in mesh_prediction_scheme_parallelogram_shared.h
      - kind: code
        repo: google/draco
        commit: d6c1acf366a9c8745e6f1e96d94c2ddcad279e21
        path: src/draco/attributes/attribute_quantization_transform.cc
        lines:
          - 167
          - 171
        sha256: 801844e866f7b729db800cc63bf191c23afaa952513bb151203f0f1a9a81cb76
        licence: Apache-2.0
        note: range computation in attribute_quantization_transform.cc
related:
  - geometry.mesh-simplification
  - geometry.vertex-cache-optimization
  - geometry.meshlet-building
  - rendering.bc1-block-compression
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: jgrebski-index-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

A triangle mesh with positions and optional attributes such as normals, texture coordinates and colours, stored per vertex or per corner. A choice of quantisation bits for each attribute, which sets the loss of precision allowed. Connectivity is taken from the position attribute, unless the mesh is deliberately split along attribute seams so one connectivity serves all attributes. The result is a compressed stream plus the decoder that rebuilds the mesh; browsers usually decode with a WebAssembly build.

## Reference mechanism

Connectivity comes first. The mesh is stored as a corner table: each corner of each triangle knows its opposite corner across an edge, which lets the encoder walk from face to neighbouring face. Starting from an initial face, the walk moves to the next unvisited neighbouring face. At each step it writes one symbol that says how the new face connects to what has already been seen: whether the opposite vertex is new, already visited on the left, on the right, on both sides (which closes a fan or splits the walk), or whether the face closes the boundary. Draco collects these symbols and writes them afterwards in reverse order, which makes decoding faster, using at most three bits per face. A start-face flag records whether each new starting face lies inside the surface. Attribute seams, where two faces share positions but not other attributes, are written as one bit per adjacent pair.

A predictive variant guesses each symbol from the number of faces around the vertex being processed (its valence), assuming valence six, and entropy-codes whether the guess was right. On very regular meshes this can take less than one bit per triangle.

Attributes are quantised before prediction. For each component the encoder finds the minimum and maximum, takes the largest range across components, and maps values onto integers with the chosen number of bits, from 1 to 30. The minimums, the range and the bit count are stored so the decoder can map back. Quantisation is lossy; more bits mean larger files but smaller errors.

Quantised values are then predicted. For positions the common scheme is the parallelogram rule: when the triangle across the shared edge has already been decoded, the new vertex is predicted as the sum of the two shared-edge vertices minus the opposite vertex, which is exact for flat, evenly spaced grids. The encoder stores only the difference between the real value and the prediction (the correction). Where the neighbouring triangle is missing, or its vertices come later in the decoding order, another scheme such as plain differences is used. Corrections cluster around zero and compress well with entropy coding. Normals get their own treatment: they are projected onto an octahedron and stored as two coordinates.

## Data contract

Stream: header, traversal symbols (up to 3 bits per face) and start-face flags, seam bits per non-position attribute, then per attribute: quantisation bits, minimum per component, range, prediction scheme id, entropy-coded corrections. Decode: rebuild faces from symbols in reverse order, decode corrections, add predictions, dequantise with stored minimum and range.

## Implementation sequence

1. Build a corner table from the position indices.
2. Walk the surface face by face and emit one connectivity symbol per face, plus start-face and seam flags.
3. Quantise each attribute to the chosen bit count and store minimum, range and bits.
4. Predict each attribute value from decoded neighbours, using the parallelogram rule where possible, and store the correction.
5. Entropy-code the corrections and write the symbols.
6. In the decoder, reverse the steps in the same order the encoder traversed.

## Pitfalls and failure modes

Too few position bits cause visible snapping or cracks between meshes that should meet; pick bits from the model's size and the camera distance. Non-manifold edges or holes change how the walk splits and must be handled by the topology symbols. Predicting from neighbours that the decoder has not yet rebuilt breaks decoding; the prediction must only use earlier values. Attributes with NaN or infinite values cannot be quantised. Decoding adds load time on the client, which matters for many small meshes.

## Performance notes

Encoding is offline and slower than decoding. Decoding cost grows with the number of faces and attributes; the reverse symbol order helps the decoder. File size depends on bit counts and mesh regularity. No compression ratios or timings were measured for this card.

## Test vectors

A flat grid of quads split into triangles is predicted exactly by the parallelogram rule, so its position corrections are zero. Quantising a component whose values span 0 to 1 with 10 bits gives 1,024 levels spaced about 0.001 apart. A closed regular mesh with mostly valence-six vertices gives many correct symbol predictions.

## Alternatives

Meshoptimizer's codecs reorder and delta-code buffers and rely on general compressors such as gzip, which is simpler and faster to decode but usually larger. Storing meshes uncompressed but gzipped is simplest. Progressive formats send coarse meshes first and refine them.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: google/draco (Apache-2.0), read at the pinned commit above. This card is the registry's own description of that code.

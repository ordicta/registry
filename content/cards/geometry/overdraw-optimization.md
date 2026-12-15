---
id: geometry.overdraw-optimization
title: Triangle order for less overdraw
summary: After vertex cache optimisation, cut the index buffer into runs of triangles that keep cache cost close to the original, then draw outward-facing runs far from the mesh centre first, so the depth test hides more pixels.
domain: geometry
tags:
  - mesh-optimisation
  - overdraw
  - index-buffer
  - depth-test
  - vertex-cache
status: draft
diagram:
  file: overdraw-optimization.svg
  alt: "Left, a strip of triangles in cache order split into coloured clusters: thick bars mark hard boundaries (all three vertices miss the cache), thin bars mark soft ones (running miss ratio reaches the target). Middle, a ring-shaped mesh section with its centre and an arrow for each cluster's average normal, beside the sort value formula. Right, the meshoptimizer steps: hard splits, soft splits at threshold 1.05, a sort value per cluster, an 11-bit counting sort with high values first."
demo:
  id: overdraw
  animated: true
references:
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/overdrawoptimizer.cpp
    lines:
      - 270
      - 333
    sha256: 4c610797db90d031743767b628ba458831dc935224b755ce9075450bd04997f1
    licence: MIT
    note: meshopt_optimizeOverdraw - with a simulated 16-entry cache, split the triangles into hard clusters, split those into soft clusters under the threshold, compute a sort value per cluster, sort, and copy the clusters to the output in sorted order.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/overdrawoptimizer.cpp
    lines:
      - 161
      - 188
    sha256: 40917e871f9d81693107d5cd669496a06c2947bc1ac705286b9eccf7682726ee
    licence: MIT
    note: Hard boundaries - a new cluster starts at the first triangle and at every triangle whose three vertices all miss the simulated cache, a sign that the cache-ordered stream has jumped to a new patch.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/overdrawoptimizer.cpp
    lines:
      - 190
      - 266
    sha256: ac4c643e69977c5d134ad1066eef43a2c71c8752ed7a5dfe68ec3310ce92d2e9
    licence: MIT
    note: Soft boundaries - measure each hard cluster's misses per triangle, multiply by the threshold, then walk it again with a fresh cache and cut whenever the running ratio is at or below that target; the last, usually poor, piece is merged into the one before.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/overdrawoptimizer.cpp
    lines:
      - 66
      - 83
    sha256: 2c399871be6debbc6c851cf5c88d7938266d66de9998e1b3867afdcd8b289e01
    licence: MIT
    note: Sort value - each cluster's area-weighted centroid and normalised summed normal; the value is the dot product of (cluster centroid minus mesh centroid) with that normal.
  - kind: doc
    title: Sander, Nehab and Barczak, Fast triangle reordering for vertex locality and reduced overdraw (ACM Transactions on Graphics, 2007)
    url: https://doi.org/10.1145/1276377.1276489
  - kind: doc
    title: meshoptimizer README, overdraw optimization
    url: https://github.com/zeux/meshoptimizer/blob/master/README.md
related:
  - geometry.vertex-cache-optimization
  - geometry.meshlet-building
  - rendering.two-pass-occlusion-culling
  - rendering.draw-call-sort-keys
  - geometry.mesh-simplification
  - rendering.visibility-buffer
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

An indexed triangle list that has already been reordered for the vertex cache, the vertex positions, and a threshold saying how much worse the cache behaviour may get (meshoptimizer's README uses 1.05, up to 5% worse). Overdraw means shading the same screen pixel more than once; if the triangles nearer the camera are drawn first, the depth test can throw away the hidden ones before their pixel shader runs. The camera can look from anywhere, so the goal is an order that is good on average over all directions. meshoptimizer implements the method of Sander, Nehab and Barczak (2007).

## Reference mechanism

meshoptimizer first splits the triangle stream into hard clusters. It simulates a 16-entry vertex cache using timestamps and starts a new cluster at the first triangle and at any triangle whose three vertices all miss, because in a cache-ordered stream that usually means a jump to an unrelated patch, so reordering at that point costs nothing.

Hard clusters can be large, so each is split again into soft clusters. The code measures the cluster's average cache misses per triangle, multiplies by the threshold to get a target, and walks the cluster again from an empty cache. Whenever the running misses per triangle fall to or below the target, it cuts there and empties the simulated cache. The final piece left over is merged into the previous one, since a short tail tends to have a poor ratio.

Every cluster then gets one number. The code sums each triangle's centroid weighted by area to get the cluster centre, sums the triangle normals and normalises them, and takes the dot product of (cluster centre minus mesh centre) with that normal. Large values mean a patch far out on the surface and facing away from the middle, the kind of patch that tends to hide the rest when seen from outside. The values are scaled to 11-bit keys with the order flipped, sorted with a counting sort (which keeps equal keys in input order), and the clusters are copied out highest value first.

## Data contract

In: cache-optimised indices (a multiple of three), float3 positions with a stride, a threshold of 1.0 or more. Out: the same triangles in a new order, written to a destination buffer of the same size (in place is allowed). The vertex buffer is not changed. A mesh with several draw ranges must be processed one range at a time.

## Implementation sequence

1. Run vertex cache optimisation first.
2. Simulate a small FIFO-like cache with per-vertex timestamps; mark hard cluster starts at full three-vertex misses.
3. For each hard cluster: measure misses per triangle, multiply by the threshold, rewalk with a reset cache and cut whenever the running ratio meets the target; merge the last piece back.
4. For each soft cluster: area-weighted centroid and normalised normal sum; sort value = dot(centroid - mesh centroid, normal).
5. Map sort values to keys so the highest value comes first; counting sort the clusters.
6. Copy the clusters to the output in sorted order.
7. Optionally run vertex fetch optimisation afterwards so vertex memory follows the new triangle order.

## Pitfalls and failure modes

Running it on unoptimised indices gives poor results, because the hard boundaries rely on the cache-ordered stream. A threshold too high breaks up cache locality more than the overdraw saving is worth on vertex-heavy meshes. The README notes that tile-based deferred GPUs (as in many phones) remove hidden pixels themselves, so the gain there may be nothing; measure before shipping. The heuristic assumes the mesh is seen from outside; for interiors such as rooms the order can be backwards. It does not help transparent geometry, which must be sorted by distance anyway.

## Performance notes

It is an offline or load-time step: a few linear passes over the triangles plus a counting sort over 2048 buckets. The runtime gain depends on pixel shader cost; meshoptimizer provides meshopt_analyzeOverdraw to measure the shaded-pixels-per-covered-pixel ratio from several directions. No timings were taken for this card.

## Test vectors

Worked from the code. Two disjoint triangles (0, 1, 2) and (3, 4, 5) form two hard clusters starting at triangles 0 and 1. A cube whose six faces end up as six clusters gives every cluster the same sort value (half the cube's width), so the stable counting sort keeps their original order. A cluster whose sort value equals the largest magnitude maps to key 0 and is drawn first; one with the most negative value maps to the top key and is drawn last.

## Alternatives

Sorting objects front to back at runtime handles overdraw between meshes; this method works inside a mesh. A depth pre-pass removes overdraw completely at the cost of drawing geometry twice. Visibility buffer and deferred renderers shade each pixel once whatever the order, which makes this step much less important.

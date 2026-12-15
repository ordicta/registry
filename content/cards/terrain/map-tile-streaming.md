---
id: terrain.map-tile-streaming
title: Stream map tiles around a moving viewer with a bounded, cancellable queue
summary: Choose a tile zoom from the window size and latitude, queue tiles by view-weighted distance, cap concurrent requests, cancel stale work when the viewer jumps, and bound every cache so a long flight does not grow memory.
domain: terrain
tags:
  - streaming
  - tiles
  - web-mercator
  - terrain
  - networking
  - caching
  - lod
status: draft
diagram:
  file: map-tile-streaming.svg
  alt: "A six-stage pipeline from top to bottom: solve the tile zoom from window span and latitude; build a want list that skips cached and known-missing tiles and de-duplicates; sort by view-weighted distance and cut to forty-four; a scheduler with twenty-four requests in flight, timeouts and abort; decode into a bounded cache; mark only overlapping windows dirty. Side notes give the rule at each stage, including that a stale epoch result is dropped. On the right are the nine implementation steps."
references:
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-layout.ts
    lines:
      - 80
      - 108
    sha256: 3f7e23f4db1c2d541e2b44386db278ad4d3bbbba902ad868dc4316df300de946
    licence: MIT
    note: "tileLayout: pick the zoom so a window spans a set number of tiles, accounting for the Mercator shrink with latitude; the elevation and imagery zooms are different and each has a ceiling."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-scheduler.ts
    lines:
      - 29
      - 46
    sha256: 2566b1f16831071a959eb86e00269b8d727604487b37b08e944653c6373ba21f
    licence: MIT
    note: "View-weighted squared distance: ahead of the camera counts for about a third of the distance behind it."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-scheduler.ts
    lines:
      - 48
      - 70
    sha256: 423f16f9996e63c7bd8b323cbe7e4a4d007670ff03097335dff940e592aa8ace
    licence: MIT
    note: "visitTileRect: the tile range under a world-space square, with wrap around the antimeridian and a check for the poles."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-scheduler.ts
    lines:
      - 72
      - 134
    sha256: 238c5b9b560d0cf90d832ced2c409bb1e84835de69cce0a4a88b0850c4881258
    licence: MIT
    note: "pushRectZoomJobs: skip tiles already cached or known missing, de-duplicate by key, score each tile by weighted distance plus a bias."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-scheduler.ts
    lines:
      - 262
      - 300
    sha256: a6c343f76a814d82c941d1b7070b9cd59cedaae87cf7a511ab911894b489f7f2
    licence: MIT
    note: "collectDetailTileJobs: native-resolution tiles interleaved with coarser parents through the bias, sorted nearest first and cut to 44."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/cascade-pump.ts
    lines:
      - 57
      - 63
    sha256: 136e8a67c4ee2689e5a67892a60b00476fd19a0cc68d33549e6e1af043f1da83
    licence: MIT
    note: "overlapsTile: whether a tile that has just arrived touches a window, so only that window is marked dirty."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/cascade-pump.ts
    lines:
      - 76
      - 134
    sha256: 1b44c0ac872395e734f32dd434340f48eba8bd480c68ceb0b98e63f3b5d67f58
    licence: MIT
    note: "enqueueJobs: de-duplicate queued keys, request elevation and colour separately, mark only overlapping windows dirty and ignore results from an old epoch."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-streamer.ts
    lines:
      - 22
      - 22
    sha256: 69108301b69d8d2e331db09af2984568f1bd1b2d617dae717e125d606b6fef5b
    licence: MIT
    note: A bound on the remembered-missing set.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-streamer.ts
    lines:
      - 83
      - 89
    sha256: e90848d8da02688f20ed508e43e37f70d4d586e7e66924bd07d40f67e835c4bc
    licence: MIT
    note: "addBoundedKey: the missing-tile set drops its oldest entry once it is full."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-streamer.ts
    lines:
      - 145
      - 157
    sha256: e3f5df31c06f519b6bd85e7cbb400400d2d7ba3cee379e14f36ca5dda99ff9fa
    licence: MIT
    note: "resetEpoch: abort every in-flight request and clear the queue, but keep decoded tiles."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-streamer.ts
    lines:
      - 226
      - 254
    sha256: 8733158e9fa0be677b09757ed0acad173b8e72ad3e0511976816fbc4f8d99d79
    licence: MIT
    note: "schedule: a fixed number of requests at once, the rest queued, anything from a stale epoch resolved as null without being run."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-streamer.ts
    lines:
      - 321
      - 395
    sha256: 58f9422e5d9bccdb9b3cfe407bb2a64fd9cbddd3c37077111f190ad59346b827
    licence: MIT
    note: "loadDemTile: an alternate host after a failure with the time left, decode of the height encoding, a synthetic fallback only for coarse zooms, and in-flight de-duplication."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/world-constants.ts
    lines:
      - 76
      - 76
    sha256: 5e2c888d25f5792b008ab3ee651b644db502c3b0327b2da89a45cdb541b0f13a
    licence: MIT
    note: The cap on simultaneous requests (24).
  - kind: doc
    title: "tailfin: data sources and their terms"
    url: https://github.com/felixpy/tailfin/blob/522c6550e0181cd64bef41434d4a724f6037a105/docs/third-party.md
related:
  - terrain.cube-sphere-planet-patches
  - terrain.cdlod-quadtree
  - terrain.geometry-clipmaps
  - engine.frame-budgeted-work
  - engine.floating-origin-rebasing
  - terrain.nested-window-cascades
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: tailfin-research-2026-12-14
updated: 2026-12-14
leave_alone:
  - "The tile server's URLs and terms. Streaming only decides which tiles to request."
  - "Tiles already on screen, which stay until their replacements arrive."
---

## Inputs and assumptions

A square window of world space to fill, in metres, around a focus point that may sit ahead of the viewer; a latitude; a tile scheme in which each tile is addressed by zoom, column and row (the usual Web Mercator one); a source of elevation tiles and a source of colour tiles; and the heading of the camera. Tailfin streams real-world elevation and satellite imagery for the whole planet, and the same rules apply to any tiled data set, such as a streamed game map or a tiled height field you host yourself.

## Reference mechanism

Zoom comes first. In Web Mercator a tile covers less ground the further you are from the equator, by the cosine of the latitude, so a fixed zoom would put far more tiles under a window at 68 degrees than at the equator. Tailfin therefore solves for the zoom: the highest level at which the window still spans about a chosen number of tiles (about 11 across for elevation in the detail window, 22 for imagery), capped at a ceiling per layer. The result is that the working set stays about the same size whatever the latitude. Next, the list of wanted tiles is built: every tile under the window at the chosen zooms, skipping those already decoded or already known to be missing, and de-duplicated by a zoom/column/row key. Each tile is scored by its squared distance from the window centre multiplied by a factor that is smaller ahead of the viewer than behind it (0.885 minus 0.565 times the cosine of the angle to the heading, so about 0.32 straight ahead and 1.45 directly behind). A bias per zoom level interleaves the native-resolution tiles with their coarser neighbours, so the innermost terrain does not wait for the whole outer square, and only the nearest 44 are requested in one pass. Requests run through a small scheduler with at most 24 in flight. When a tile arrives it is cached, and only the windows that overlap it are marked as needing a rebuild. When the viewer jumps, a new epoch begins: the abort signal fires, the queue is dropped, queued tasks resolve as empty and any late result from the old epoch is ignored, while decoded tiles stay in their caches so a return is instant. Failures are handled in layers: try an alternate host with the time that remains, remember the tile as missing in a bounded set so it is not retried every frame, and for coarse zooms only, generate a synthetic tile so the globe is never empty.

## Data contract

fitZoom(windowMetres, latitude, tilesAcross, ceiling) -> integer zoom = min(ceiling, floor(log2(tilesAcross / (windowMetres / (circumference * cos(latitude)))))). priority(tile, centre, heading) = |tile - centre|^2 * (0.885 - 0.565 * cos(angle)) + bias. request(zoom, x, y, epoch) -> tile | null, where null means missing, failed or from a stale epoch; it never throws into the render loop. resetEpoch() aborts and clears the queue and keeps decoded data. Elevation tiles in the Terrarium encoding hold height in metres as R*256 + G + B/256 - 32768 in an 8-bit RGB image.

## Implementation sequence

1. Write the tile scheme once: zoom, wrapped column, clamped row, tile to world bounds and back.
2. Solve the zoom from the window span and the latitude, with a separate ceiling for each layer.
3. Build the want list: tiles under the window, minus cached, minus known missing, de-duplicated by key.
4. Score by weighted distance and sort; interleave coarser parents with a bias; cut the batch to a fixed size.
5. Put a limit on concurrent requests and a queue behind it; give every request a timeout and an abort signal.
6. Carry an epoch on every request; on a jump, increment it, abort, clear the queue and drop late results.
7. Decode off the hot path, store decoded tiles in a bounded LRU, and remember misses in a bounded set.
8. Mark only the windows a new tile overlaps as dirty.
9. Fall back in order: alternate host, older coarse tile, synthetic tile, and show a coverage indicator.

## Pitfalls and failure modes

A fixed zoom makes the tile count explode near the poles and the load grow without limit. Sorting by plain distance fills the area behind the viewer first and leaves the view ahead blurry. A queue without an epoch keeps downloading tiles for a place the viewer left minutes ago. An unbounded missing-tile set grows for the whole session; an unbounded cache does the same with larger entries. Not de-duplicating in-flight requests sends the same tile several times when two windows want it. Treating a failed tile as final means one network blip leaves a hole for the rest of the session, so a fallback tile must not be cached as if it were real data. Tiles at the date line need column wrap, and near the poles Mercator rows run out, so tailfin returns no jobs at polar latitudes. Most important for a real product: every tile provider has its own terms, rate limits and attribution rules.

## Performance notes

The scheduling is a sort over a few hundred tile keys per pass; this card did not time it separately. The cost is the network and decode, which depend on the provider. The run shows 81 tiles under the window and 44 requested; with the weighting, 15 of the first 20 lie ahead of the window centre, against 10 with plain distance. Tile edges at the zoom chosen for a 28 km window: 4.9 km at the equator, 3.5 km at 45 degrees, 3.7 km at 68 and 3.4 km at 80.

## Test vectors

Computed from the formulas above, not from tailfin's tests: window 28 km, 11 tiles across, ceiling 13. Latitude 0 gives zoom 13 and a tile edge of about 4892 m. Latitude 45 gives zoom 13 and about 3459 m. Latitude 68 gives zoom 12 and about 3665 m. Latitude 80 gives zoom 11 and about 3398 m. Weighting factor: straight ahead 0.320, perpendicular 0.885, directly behind 1.450.

## Alternatives

Clipmaps and CDLOD keep a fixed set of GPU-resident rings or quadtree nodes and stream into them; this card is about the data side and can feed either. Pre-baked regions shipped with the game are simpler and work offline, at the cost of size and freshness. A tile server of your own with vector tiles or a signed bundle gives control over terms and cost. For a procedural world, none of this is needed: evaluate the height function where it is wanted.

## Credits

Technique found in tailfin (https://github.com/felixpy/tailfin), a WebGPU flight simulator by Felix Yang, MIT licence, read at the pinned commit above. This card is the registry's own description of that code and cites it by file and line range; no code or prose is copied. Tailfin's licence covers its code only. The map, elevation, night-lights and sound data it loads keep their own terms (see its docs/third-party.md), and nothing here grants rights to them.

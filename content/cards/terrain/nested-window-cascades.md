---
id: terrain.nested-window-cascades
title: Feed a terrain mesh from three nested data windows that recentre in steps
summary: Keep a wide, a medium and a fine height-and-colour window around the viewer, push each ahead of the view, recentre only past a threshold, snap centres to a grid, and rebuild in short slices that a newer request can cancel.
domain: terrain
tags:
  - terrain
  - streaming
  - lod
  - cascade
  - heightmap
  - staging
  - frame-budget
status: draft
diagram:
  file: nested-window-cascades.svg
  alt: "Left, three nested squares seen from above: a large far window, a medium mid window and a small detail window, each pushed a little ahead of the aircraft in its flight direction. Labels give each window's size and metres per cell. An aircraft dot with an arrow shows the forward bias to the detail window centre. Below the squares, a strip shows the four staged phases of a rebuild: sample, shelf sweeps, pack and swap, with a note that a stale generation stops the task. Right, the tailfin steps."
references:
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/world-constants.ts
    lines:
      - 31
      - 71
    sha256: b9713465f84f5b23b759c4e9ec3ba47c1124488e4f378d9c76550f8efc04af1e
    licence: MIT
    note: "The numbers: three windows (220, 64 and 28 km), their data sizes, forward biases, recentre thresholds, snap steps and rows per slice."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/world-constants.ts
    lines:
      - 83
      - 87
    sha256: ed379341b62e59cdbf9919e7fb8398136d6d293c331ef009887edd121a7232b2
    licence: MIT
    note: The terrain mesh that reads these windows is a clipmap of 8 rings with a small forward bias.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/atlas-streamer.ts
    lines:
      - 350
      - 417
    sha256: 5ec948acc8a2efd30280219e50c800372200e460174b5af86b3949ae04b7249f
    licence: MIT
    note: "The per-frame decision: compute each window's focus ahead of the viewer, recentre only past its threshold, and otherwise top up missing tiles on a timer."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/cascade-pump.ts
    lines:
      - 53
      - 55
    sha256: c040bc4f22ec7c50dd5898ec96cabcb99b555d3a99cfeb87f8ce25974dd3d5ef
    licence: MIT
    note: "snapCoord: round a centre to a multiple of the step."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/cascade-pump.ts
    lines:
      - 151
      - 177
    sha256: f45a286f16e6a263232d6194924d3784d2df65c1f0282c84074c4e2f18e3a5c9
    licence: MIT
    note: "pumpCascade with forceRecenter: set the new target, hide the window if the jump is longer than 85 percent of its size, bump the generation and cancel staging."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/cascade-state.ts
    lines:
      - 113
      - 148
    sha256: f7e719fddf9e44cd67616dade4bebd1a6f3a6779c60593075a7f1ea2a5920d1c
    licence: MIT
    note: "resetCascadeSlot and shiftCascadeOrigin: reset after a jump, and shift centres and GPU bounds together on an origin rebase."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/cascade-state.ts
    lines:
      - 186
      - 213
    sha256: 8b8dd20e58fcb72803bb99f7c02e64566158baf07613ab38d888a96b731a9cb5
    licence: MIT
    note: "beginCascadeStagingTask: a task remembers its epoch, generation, rectangle and a row sampler, and starts in the sample phase."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/cascade-state.ts
    lines:
      - 216
      - 284
    sha256: 93827fc5156d724d456d43be8e8e2fa43f1a9603a929ce8dd4ffde3babc9dbea
    licence: MIT
    note: "stepCascadeStagingTask: stop when the epoch or generation has changed; run phases for about 5 ms per call; copy the finished buffers and swap the bounds in one step."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/cascade-state.ts
    lines:
      - 286
      - 329
    sha256: 0f50229e63d4e23b24f6edb3db4297144e2d0e336939dc677ffc08cdd24c4cf8
    licence: MIT
    note: "sampleElevationFromCascades: ask the detail window, then mid, then far, then the raw tile cache."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/tile-layout.ts
    lines:
      - 55
      - 78
    sha256: ead053f77c2c55a45ad8a4417d19e222f0b33e3e2271c000e6c55ff18720ab16
    licence: MIT
    note: "detailProfile: the detail window changes size, forward bias and recentre distance with altitude and with the framing of a photo shot."
  - kind: doc
    title: tailfin architecture notes
    url: https://github.com/felixpy/tailfin/blob/522c6550e0181cd64bef41434d4a724f6037a105/docs/architecture.md
related:
  - terrain.map-tile-streaming
  - terrain.geometry-clipmaps
  - terrain.cdlod-quadtree
  - engine.floating-origin-rebasing
  - engine.frame-budgeted-work
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: tailfin-research-2026-12-14
updated: 2026-12-14
leave_alone:
  - "The source height data. Windows copy from it and never write back."
  - "The terrain mesh's vertex layout, which keeps sampling the same textures."
---

## Inputs and assumptions

A viewer position and heading, a source of height and colour samples at any resolution (tiles from a stream, or a procedural function), and a terrain mesh that reads height and colour from textures through world-space bounds. Tailfin uses three square windows around the aircraft: far, 220 km at 1024 samples (about 215 m a sample), mid, 64 km at 1024 (62.5 m), and detail, 28 km at 1536 (18.2 m). The mesh is a clipmap of eight rings that samples these textures.

## Reference mechanism

Each window is a fixed-size height texture, a colour texture and a bounds uniform that maps world position to texture coordinate. The window is not centred on the viewer but on a focus ahead of it: far has no bias, mid is pushed 9 km ahead, detail 11 km ahead at cruise altitude, 6 km low and 4.2 km close to the ground, so the data sits where the camera will look. Each frame the focus is compared with the centre of the window being built. Only when it is further than a threshold (24 km for far, 6 km for mid, 3.5 km for detail at cruise) does the window recentre, and the new centre is rounded to a step (6 km, 1.5 km, 500 m), so many frames in a row ask for the same rectangle and the sampling grid does not drift against the terrain. A recentre bumps the window's generation, which cancels any staging in progress. If the jump is longer than 85 percent of the window the old contents are hidden (the window is marked not ready and its bounds flag is zeroed), rather than shown against a new rectangle that they mostly do not cover. The rebuild is a staged task: sample height rows, run the coastal sweeps if there is water, pack to half-float, then composite the colour atlas; each call runs phases for about 5 ms and returns, and at every step the task checks that its epoch and generation still match. Only a finished task writes the shared arrays, flags the textures and updates the bounds together, so the shader never sees half a window. Queries on the CPU ask the detail window first, then mid, then far, then the raw tile cache. On a floating-origin rebase every centre, rectangle and bound is shifted by the same offset, so nothing pops.

## Data contract

Window{size, cells, bias, threshold, step}; focus = viewer + heading * bias. update(viewer, heading): if distance(focus, target) > threshold then target = round(focus / step) * step; generation++; cancel staging. stage(task): returns true while it has work left, false when finished or stale; a finished task replaces the arrays, then bounds, in one step. height(x, z) -> metres: the first ready window that contains the point, else the tile cache. shift(dx, dz): subtract the offset from every target, active centre, rectangle and uniform.

## Implementation sequence

1. Choose a fixed size and sample count for each window so that metres per sample grow by about 3.4 times per level.
2. Give each window a forward bias, a recentre threshold and a snap step, and keep the threshold smaller than the margin left by the bias.
3. Each frame compute the focus and compare it with the target; recentre only past the threshold.
4. Round the new centre to the step; do not rebuild when the rounded centre is unchanged.
5. On recentre, bump a generation counter and cancel any task for that window; hide the window if the jump is large.
6. Build into staging buffers a few rows at a time under a small time budget, checking epoch and generation each slice.
7. Swap the finished arrays and bounds together; mark the textures for upload.
8. Answer CPU height queries from the finest ready window, then fall through the coarser ones to the tile cache.
9. Shift every window by the same offset on an origin rebase.

## Pitfalls and failure modes

Recentring every frame makes the sampling grid slide, which shows as shimmering terrain; the step is what fixes it. A bias without a threshold large enough for it makes the window recentre as soon as the viewer turns. Too small a margin lets the view reach the edge of the finest window before the rebuild has finished, so the detail ends in a visible square. Writing data and bounds at different times makes the terrain jump for a frame. Not cancelling staging wastes the budget on a rectangle the viewer has left. Skipping the fallback chain makes height queries return nothing while a window is rebuilding, which is how aircraft and cameras end up underground. With an 11 km bias on a 28 km window the viewer sits only 3 km from the trailing edge, so a fast turn back shows the edge of the fine data; the bias is a bet on the heading, and the numbers must be tuned against the top speed.

## Performance notes

In this card's port, run on a 10-minute flight at 220 m/s (this card's own flight, not tailfin's): the far window was built 6 times, mid 24 times and detail 41 times. The closest the aircraft came to a window edge was 86.7 km, 23.2 km and 3.2 km, measured against the target centre, so it assumes a rebuild finishes at once. Each rebuild at 96 rows a slice is 16 slices per phase for the 1536-row detail window and 11 for the 1024-row ones; tailfin keeps each call to about 5 ms. The card did not measure rebuild time.

## Test vectors

Snap: round(10740 / 500) * 500 = 10500; round(10760 / 500) * 500 = 11000. Metres per sample: 220000 / 1024 = 214.8; 64000 / 1024 = 62.5; 28000 / 1536 = 18.2. Ratio of the windows: 220 : 64 : 28 km. A jump of more than 0.85 * 28000 = 23800 m hides the detail window until its rebuild finishes. From the run above: 6, 24 and 41 builds over 600 s at 220 m/s with a 110 degree turn.

## Alternatives

A geometry clipmap or CDLOD quadtree that streams its own tiles per ring avoids separate windows but couples mesh and data. A virtual texture with a page table gives sparse high detail without whole-window rebuilds, at the cost of a feedback pass. Fixed regions loaded when the player crosses a boundary are simpler and suit levels more than flight. For a procedural planet, evaluate the height function directly in the mesh shader and skip the windows.

## Credits

Technique found in tailfin (https://github.com/felixpy/tailfin), a WebGPU flight simulator by Felix Yang, MIT licence, read at the pinned commit above. This card is the registry's own description of that code and cites it by file and line range; no code or prose is copied. Tailfin's licence covers its code only. The map, elevation, night-lights and sound data it loads keep their own terms (see its docs/third-party.md), and nothing here grants rights to them.

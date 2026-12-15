---
id: engine.floating-origin-rebasing
title: "Floating origin: shift every system when the player strays far"
summary: "Keep local coordinates small enough for 32-bit floats: past a set distance, move the origin to the player and apply the same shift to actors, terrain, weather, camera and history, reprojecting actors when the metre scale changes."
domain: engine
tags:
  - floating-origin
  - precision
  - open-world
  - flight
  - coordinates
  - float32
status: draft
diagram:
  file: floating-origin-rebasing.svg
  alt: "Left, two top-down views. Before: a dashed circle of thirty kilometres around the local origin, with the aircraft just outside it. After: the origin has moved to the aircraft, the old origin sits behind it, and the circle is drawn around the aircraft. Below, four boxes receive the same shift: the player, the terrain windows, the camera, and weather with its saved history. A note says other actors are converted through latitude and longitude because the metre scale changes. Right, the tailfin steps for checking, shifting and cancelling stale work."
references:
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/atlas-streamer.ts
    lines:
      - 255
      - 277
    sha256: e83d84bc2355f211ab2d84ea60b82631ec6837367162310c6ee9669906ed8577
    licence: MIT
    note: "rebaseOrigin: past the threshold, makes a new frame centred on the aircraft, shifts the three terrain windows and returns the shift plus a reprojection function."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/geo-math.ts
    lines:
      - 312
      - 332
    sha256: c43365382103849ff0526d4050ac3d18c9c972845b7f043fcf2e3b7fde0d55bd
    licence: MIT
    note: "createWorldReprojection: maps a position from the old local frame through latitude and longitude into the new one, because the metre scale changes with latitude."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/gameplay/session.ts
    lines:
      - 129
      - 144
    sha256: 4c1f52e7350d883fbd40f8cfcf77ca6b0d553d316f881681eb28258fa2d1f57c
    licence: MIT
    note: "Session.applyOriginShift: the controlled actor is translated; every other actor is reprojected."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/app/create-flight.ts
    lines:
      - 281
      - 288
    sha256: 7c936fd1bde42d1ea006610a5e302270d7e6b56919f5ce71f6f8cc0da3fe7fc8
    licence: MIT
    note: "The per-frame call order: ask the terrain for a rebase, then shift actors, atmosphere and camera with the same numbers before the step runs."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/atmosphere-system.ts
    lines:
      - 170
      - 177
    sha256: 1599dcf2afa8dd291df8e4cf81b32dfb0eb0c9e11c357c3619e77ff32b5f849a
    licence: MIT
    note: "Atmosphere shiftOrigin: wind frame, rain particles, lightning and cloud history all take the same shift."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/cloud-history.ts
    lines:
      - 54
      - 58
    sha256: 451b892cb9d6915476ddd3c2d832e865bb79bc5616c8e6a77283f312d986a332
    licence: MIT
    note: "Cloud history rebase: moves the saved camera position and previous view-projection by the shift so history still lines up."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/atmosphere/flight-precipitation.ts
    lines:
      - 35
      - 43
    sha256: b98c8940a759ce89c6be7f0c3f3936342db01428dd086958789373c2620654b1
    licence: MIT
    note: Particle volumes cannot move with the origin, so their shared offset is wrapped modulo the common period of both boxes.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/simulation/fixed-wing.ts
    lines:
      - 251
      - 261
    sha256: 6db700f4a05408bb77848f888f2c06f057f62c35b55c44241b9b96d2a8739f69
    licence: MIT
    note: "Flight model applyOriginShift: subtracts the shift from the pose and fixes the heading target if the model was following a route."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/streaming/cascade-state.ts
    lines:
      - 134
      - 148
    sha256: 8bdd8289c288354c0089261220ee19d68c6c9313ce9e3a056964977b7c58a10c
    licence: MIT
    note: "shiftCascadeOrigin: moves a terrain window's centres, rectangle and GPU bounds by the same shift so nothing pops."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/world/world-constants.ts
    lines:
      - 13
      - 13
    sha256: e8fd352095fd835f9f903f62ff7dae50781f82fb5683e776da424bd3c07569e2
    licence: MIT
    note: ORIGIN_REBASE_THRESHOLD_M, 30 000 m.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: tests/actor-rebase.test.ts
    lines:
      - 25
      - 34
    sha256: 9c1812af1eb10ab7c3050d7cba1fd5cbfcfd4e815d5609a071cad95e6ed94754
    licence: MIT
    note: A guest 10 km east of the pilot lands 9884.111 m east of the new origin after a 30 010 m northward rebase from 68 degrees north.
  - kind: doc
    title: "tailfin architecture notes: one flight step and origin shifts"
    url: https://github.com/felixpy/tailfin/blob/522c6550e0181cd64bef41434d4a724f6037a105/docs/architecture.md
related:
  - tooling.camera-capture-hooks
  - terrain.cube-sphere-planet-patches
  - terrain.nested-window-cascades
  - terrain.map-tile-streaming
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: tailfin-research-2026-12-14
updated: 2026-12-14
leave_alone:
  - "Saved world positions and network positions, which stay in absolute coordinates and are converted at the boundary."
  - "Systems' own logic. Each one only gains an applyOriginShift step."
---

## Inputs and assumptions

A world far larger than a 32-bit float can describe finely (a whole planet), a player or vehicle that moves through it, GPU data that must stay in single precision, and a frame loop where one function owns movement. Tailfin works in metres with east as +X, up as +Y and north as -Z, and keeps a geographic transform (a latitude, a longitude and a scale) that says where the local origin sits on Earth. A rebase distance is chosen up front; tailfin uses 30 000 m.

## Reference mechanism

Every frame, before anything moves, the terrain system is asked whether the controlled actor is farther than the rebase distance from the local origin. If not, nothing happens. If it is, the terrain system reads the geographic position of the actor, builds a new geographic transform centred on that point and keeps the old one for a moment. It shifts its three terrain windows, whose centres, rectangles and GPU bounds all move by the same amount, and cancels any half-built window so it is rebuilt against the new frame. It returns the shift and a function that maps an old local position to a new one. The frame loop then applies the result everywhere in one place. The controlled actor is simply translated. Any other actor is converted through latitude and longitude into the new frame, because local metres are not the same length at different latitudes, so a plain translation would put a distant guest in the wrong place. The weather system moves its wind frame, lightning point and cloud history, and wraps the rain particle offset modulo the shared period of its boxes instead of moving them. The camera position takes the same shift. Because every subtraction happens before the step runs, nothing is drawn with half the world moved.

## Data contract

rebaseOrigin(x, z) -> null | { shiftX, shiftZ, originLat, originLon, reproject(x, z) -> { x, z } }. Every system exposes applyOriginShift(shiftX, shiftZ) or an equivalent. A shift means the new local position is the old one minus the shift for the system that owns the frame. Moving frames with non-uniform scale must use the reprojection instead. History that stores positions or matrices (clouds, trails, previous view-projection) is shifted too, or reset.

## Implementation sequence

1. Choose a rebase distance well inside the precision you need, and a single place in the frame loop that checks it.
2. Keep a geographic or global transform that can turn a local position into a world position and back.
3. On rebase, create the new transform at the actor's geographic position and keep the old one for the conversion.
4. Subtract the shift from the controlled actor, the camera and every cached window or bounds value that is stored in local units.
5. Convert other actors through the world position rather than subtracting the shift, whenever the local scale can change.
6. Shift or reset every piece of history that stores positions, and wrap periodic effects modulo their period.
7. Cancel any asynchronous job that was built against the old frame so it restarts against the new one.
8. Run the shift before the simulation step, never in the middle of it.

## Pitfalls and failure modes

Forgetting one system leaves it a whole threshold away from everything else and shows up as a single-frame pop or a ghost in the temporal history. Translating an actor that lives in a frame with a different scale puts it in the wrong place; the tailfin test pins this with an actor 10 km off the pilot. Shifting during the step lets half the systems see the old frame. Moving a periodic particle volume breaks its tiling, so the offset is wrapped instead. Rebasing on a fixed grid instead of on the player causes frequent small shifts; a distance threshold keeps shifts rare. Shifting too late (a threshold close to the precision limit) shows jitter before the shift happens.

## Performance notes

The check is one square root per frame. A rebase touches a few dozen numbers plus the cancellation of one staging job, so the cost is dominated by rebuilding the terrain window that was cancelled, which happens over later frames. No timing was measured for this card.

## Test vectors

Float32 spacing, computed with Math.fround: at 30 000 m the step is 1.953125 mm, at 900 000 m it is 62.5 mm, at 10 000 000 m it is 1 m. Threshold: a local position of (18 000, -24 000) is exactly 30 000 m away and does not rebase; (18 001, -24 000) does. Reprojection, from tailfin's own test: with the origin at 68 N, 13 E and the pilot shifted 30 010 m north, the pilot lands at (0, 0) and a guest at (10 000, -30 010) lands at (9884.111, 0). The same vector was reproduced here by re-implementing the formulas (new origin latitude 68.268). A pilot starting at 0 N, 10 E and shifted 35 000 m east moves the origin to longitude 10.3144 E; a guest at (36 200, 100) becomes (1200, 100). These two were computed from the formulas, not read from the repo.

## Alternatives

Rebasing in whole grid cells (every chunk size) keeps shifts predictable but forces the cell size into every system. Camera-relative rendering (subtract the camera position in the vertex shader from double-precision world positions) avoids rebasing but needs double precision on the CPU side and in every shader that uses world positions. A 64-bit world position with a 32-bit camera-relative offset is another common compromise for very large worlds. Games under a few kilometres across need none of this.

## Credits

Technique found in tailfin (https://github.com/felixpy/tailfin), a WebGPU flight simulator by Felix Yang, MIT licence, read at the pinned commit above. This card is the registry's own description of that code and cites it by file and line range; no code or prose is copied. Tailfin's licence covers its code only. The map, elevation, night-lights and sound data it loads keep their own terms (see its docs/third-party.md), and nothing here grants rights to them.

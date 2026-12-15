---
id: terrain.vehicle-track-deformation
title: Vehicle tracks pressed into snow from a position history texture
summary: Keep each wheel's last 128 positions in a tiny texture, draw them as a ribbon into a top-down mask, and let the mask lower a snow height texture that a grid of quads follows around the player.
domain: terrain
tags:
  - terrain
  - deformation
  - snow
  - tracks
  - render-target
  - webgpu
  - discovered-via-blueprintbin
status: draft
diagram:
  file: vehicle-track-deformation.svg
  alt: 'Outline of Vehicle tracks pressed into snow from a position history texture. Left: the 6 steps of the implementation sequence in order, from "Create one position-history texture per track and shift it only when the object has moved far enough and enough time has passed" to "Draw a grid of quads that read the height texture, split along the flatter diagonal and fade towards the edges". Right: the implementation it describes: Folio 2025 tracks and snow (brunosimon/folio-2025). Bottom: the main cost note.'
references:
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/Tracks.js
    lines:
      - 94
      - 129
    sha256: 3137912524341079f0b915cadecbd210dcc2a790ab341ee7d2ad7a59c89ee38a
    licence: MIT
    note: timeThrottle in Tracks.js
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/Tracks.js
    lines:
      - 132
      - 177
    sha256: 777863741cbe3f887e8ebaa87fcbbd2c8db7c01ef9cf811689f53286863dc3dd
    licence: MIT
    note: trackDataPrev in Tracks.js
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/Tracks.js
    lines:
      - 212
      - 249
    sha256: 175d1da2129328ad5a7ebf0f111c4f2653ee92193624780c88ab4381ab95d321
    licence: MIT
    note: lastTimeDelta in Tracks.js
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/World/Snow.js
    lines:
      - 43
      - 93
    sha256: d7f3b5a105342ff1d4a73ac29d7a8ced808c56155a8f0493999a6e205d4198f4
    licence: MIT
    note: tracksHeight in Snow.js
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/World/Snow.js
    lines:
      - 112
      - 143
    sha256: 3c0c4eef48ff18e95ec7586e7d4b4f0434e26628f643ba938106f678f97ca3ca
    licence: MIT
    note: snowElevation in Snow.js
  - kind: code
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    path: sources/Game/World/Snow.js
    lines:
      - 263
      - 314
    sha256: affa12eb2d4f8483e5f42055e67b88c2af5007c38b71074a1a3f825f058d5c3f
    licence: MIT
    note: elevationFromTexture in Snow.js
implementations:
  - id: brunosimon-folio-2025
    variant: Folio 2025 tracks and snow
    repo: brunosimon/folio-2025
    commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
    tech: JavaScript
    licence: MIT
    summary: Each track keeps 128 recent positions in a one-row float texture that shifts by one texel only after enough time and distance, a vertex shader widens it into a ribbon drawn into an orthographic render target, and the snow shader multiplies its noise-based height by one minus the mask before a grid of quads samples the result.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/Tracks.js
        lines:
          - 11
          - 41
        sha256: 102e23f51880b2a36dc36e27fa49f583eaff20d58bdda946ee8d877cf232fd6c
        licence: MIT
        note: OrthographicCamera in Tracks.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/Tracks.js
        lines:
          - 64
          - 90
        sha256: b1911a3bedca0568d467abe172f910b82d610ae6f9f2f943a19fc4492bef9ec7
        licence: MIT
        note: resetRendererState in Tracks.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/Tracks.js
        lines:
          - 94
          - 129
        sha256: 3137912524341079f0b915cadecbd210dcc2a790ab341ee7d2ad7a59c89ee38a
        licence: MIT
        note: timeThrottle in Tracks.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/Tracks.js
        lines:
          - 132
          - 177
        sha256: 777863741cbe3f887e8ebaa87fcbbd2c8db7c01ef9cf811689f53286863dc3dd
        licence: MIT
        note: trackDataPrev in Tracks.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/Tracks.js
        lines:
          - 179
          - 199
        sha256: 204a69928f1be5706fb23bfa3eed3326df85a5176dfef0cd977c37067dc2f9f7
        licence: MIT
        note: renderEdgeAlpha in Tracks.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/Tracks.js
        lines:
          - 212
          - 249
        sha256: 175d1da2129328ad5a7ebf0f111c4f2653ee92193624780c88ab4381ab95d321
        licence: MIT
        note: lastTimeDelta in Tracks.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Snow.js
        lines:
          - 13
          - 40
        sha256: c4a7607e78279e6e5c137b6d5849b0d8481e6e112ded64bb94825493ade867f7
        licence: MIT
        note: subdivisionSize in Snow.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Snow.js
        lines:
          - 43
          - 93
        sha256: d7f3b5a105342ff1d4a73ac29d7a8ced808c56155a8f0493999a6e205d4198f4
        licence: MIT
        note: tracksHeight in Snow.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Snow.js
        lines:
          - 95
          - 109
        sha256: 0aa9dd9795ee997fc04e5b7490253559e04db3d345a18df19dbaccacdef4dd56
        licence: MIT
        note: elevationBinding in Snow.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Snow.js
        lines:
          - 112
          - 143
        sha256: 3c0c4eef48ff18e95ec7586e7d4b4f0434e26628f643ba938106f678f97ca3ca
        licence: MIT
        note: snowElevation in Snow.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Snow.js
        lines:
          - 163
          - 200
        sha256: 7ad3ceb967169e5ce14341439b51bde9c229b12fe23df18b48b0e053ac6f5c1a
        licence: MIT
        note: positionArray in Snow.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Snow.js
        lines:
          - 263
          - 314
        sha256: affa12eb2d4f8483e5f42055e67b88c2af5007c38b71074a1a3f825f058d5c3f
        licence: MIT
        note: elevationFromTexture in Snow.js
      - kind: code
        repo: brunosimon/folio-2025
        commit: 70764a94756cc4de564e493c8ba46c4b5fe03ed1
        path: sources/Game/World/Snow.js
        lines:
          - 315
          - 344
        sha256: 82ae5ca99506e72ec584758dfa8135d7ea83f33b9e22068189d6386eaff63cf9
        licence: MIT
        note: waterDrop in Snow.js
related:
  - rendering.parallax-occlusion-mapping
  - terrain.geometry-clipmaps
  - vegetation.grass-blade-fields
  - physics.vehicle-suspension
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The terrain's collision height. Tracks are a visual deformation of the snow only."
  - "Vehicle physics, which reads the same ground it did before."
---

## Inputs and assumptions

A moving object (a car with four wheels and a chassis), its world position and whether it touches the ground each frame, a top-down orthographic camera that follows it, a shader system able to write to render targets, and a base snow-height function made of noise.

## Reference mechanism

Each track is a small ring of the object's recent positions kept in a texture 128 texels wide and one tall, with four floats per texel: x, y, z and a touching flag. The newest position always overwrites texel zero, so the head follows the object smoothly. The history only advances when two throttles are both passed: at least a thirtieth of a second since the last shift and at least 0.2 units of travel. When they pass, every texel is copied one slot along, working from the far end, and the time and position are recorded; so the trail has a roughly fixed spacing in distance and a length of about 128 steps no matter how fast the object moves. To draw it, a flat strip with 128 segments is placed so that each vertex reads its own texel and the one before it, takes the angle of travel between them, and moves sideways by a thickness at plus and minus ninety degrees to form a ribbon. Wheels write to one colour channel and the chassis to another, with additive blending, in a top-down render target that covers an area around the player. A second pass renders the snow height into a half-float texture. For each texel, the world position is found from its coordinates plus a grid-snapped position of the player; the height is a base level set from weather, plus the product of two noise lookups, multiplied by the height factor taken from the track target (one minus the wheel channel, and a remapped one minus the chassis channel, whichever is lower), with a dip where water is. A grid of quads then draws the snow: each vertex reads the height texture at its position, the quads are slightly overlapped and fade out near the edge, and each quad picks which diagonal to split along by comparing the height differences across its two diagonals, which avoids creases that point the wrong way. The whole grid is placed at the player's position rounded to the grid size, so the textures move in whole cells and nothing shimmers.

## Data contract

Track state: Float32 texture [128 x 1 x 4] holding { x, y, z, touching }; throttles 1/30 s and 0.2 units; thickness per track and a colour channel. Mask target: top-down, covers 'size' world units, red = wheels, green = chassis. Height target: half-float, one channel, (subdivisions + 1)^2 texels. Height = base * (1 - wheelMask) combined by minimum with the chassis term, minus a water term.

## Implementation sequence

1. Create one position-history texture per track and shift it only when the object has moved far enough and enough time has passed.
2. Always write the current position into the first texel.
3. Build a ribbon from the history on the GPU: angle between neighbouring texels, then plus or minus half a thickness at right angles.
4. Draw wheel ribbons into one channel and the chassis into another of a top-down render target that follows the player in whole-cell steps.
5. Render a height texture from noise, weather and the mask.
6. Draw a grid of quads that read the height texture, split along the flatter diagonal and fade towards the edges.
7. Snap the grid and both targets to the cell size so they do not swim as the player moves.

## Pitfalls and failure modes

Writing the head every frame but shifting only on distance leaves a visible kink at the point where the head joins the older trail; the ribbon needs the two to line up. Lifting the tracks off the ground (the touching flag) should break the ribbon rather than draw through the air. Following the player by the exact position instead of a rounded one makes the height texture crawl as it is resampled. A ribbon vertex whose neighbour is the same point gives an undefined angle. Texture resolution decides the minimum track width, so thin tracks alias.

## Performance notes

The history update touches 128 texels per track in a few instructions, and the cost of the ribbon, the height pass and the grid is fixed by their resolution, not by how long the object has been driving. Everything runs on the GPU except the shift. No timings were measured for this card.

## Test vectors

A history of 128 texels and a 0.2 unit throttle keeps about 25.6 units of trail. An object at speed 5 units per second moves 0.167 per thirtieth of a second, so it needs two frames per shift; at speed 20 it shifts every frame. Height 0.4 with wheel mask 1 becomes 0; with wheel mask 0.25 becomes 0.3.

## Alternatives

Stamping a decal into a persistent texture keeps tracks indefinitely but needs a way to fade or scroll the texture. Spawning mesh decals per wheel step is simple but costs a draw per decal. Heightmap deformation by a compute shader (a real displacement and relaxation pass) can make snow pile up at the sides, which a mask-only method cannot.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: brunosimon/folio-2025 (MIT), read at the pinned commits above. This card is the registry's own description of that code.

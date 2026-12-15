---
id: atmosphere.collision-aware-rain
title: GPU rain that respects cover
summary: Simulate rain drops in a box that follows the camera, wrap them around it so the box never empties, stop them where a top-down height map says there is a roof or ground, and spawn splashes on those surfaces.
domain: atmosphere
tags:
  - rain
  - particles
  - compute-shader
  - weather
  - splashes
  - discovered-via-blueprintbin
status: draft
diagram:
  file: collision-aware-rain.svg
  alt: 'Outline of GPU rain that respects cover. Left: the 6 steps of the implementation sequence in order, from "Render a top-down height map of blockers around the camera and record its world bounds" to "Draw drops as stretched streaks along their velocity and splashes as short animated sprites". Right: the implementation it describes: three.js conference rain (ektogamat/threejs-conference). Bottom: the main cost note.'
references:
  - kind: code
    repo: ektogamat/threejs-conference
    commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
    path: src/world/weather/createCollisionHeight.js
    lines:
      - 5
      - 35
    sha256: f9a432cb41ac5c4c40c0c8fa5c5a1653b912b8c92de8d3252f5174f475238359
    licence: MIT
    note: CollisionHeight in createCollisionHeight.js
  - kind: code
    repo: ektogamat/threejs-conference
    commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
    path: src/world/weather/createCollisionHeight.js
    lines:
      - 37
      - 70
    sha256: 619034de63e768df897fff8d949f40a30acaecd0134a7357c6af6539588335c1
    licence: MIT
    note: getUV in createCollisionHeight.js
  - kind: code
    repo: ektogamat/threejs-conference
    commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
    path: src/world/weather/createCollisionHeight.js
    lines:
      - 73
      - 107
    sha256: 3391a58e93addfcc5b287d6c94bfcdf57b6b951f69031e365a90096eae06a821
    licence: MIT
    note: frameSkip in createCollisionHeight.js
  - kind: code
    repo: ektogamat/threejs-conference
    commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
    path: src/world/weather/createCollisionHeight.js
    lines:
      - 109
      - 146
    sha256: ae0fb12734be9993d71f21c03ab20cbf84d4d9f0de44944dca93f67211164f8e
    licence: MIT
    note: visibilityStates in createCollisionHeight.js
  - kind: code
    repo: ektogamat/threejs-conference
    commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
    path: src/world/weather/collisionHideObjects.js
    lines:
      - 1
      - 25
    sha256: 841a51283e4fe6c7f1050d121dce4ab09a51f7377574b93b71b4ca4c65384c20
    licence: MIT
    note: collectCollisionHideObjects in collisionHideObjects.js
  - kind: code
    repo: ektogamat/threejs-conference
    commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
    path: src/world/weather/createCollisionRain.js
    lines:
      - 25
      - 84
    sha256: 9b2c8315dfeccdcea9ad07b89ed0f0517e83dc58459dec33a25af3e96ce619fa
    licence: MIT
    note: DEFAULT_COUNT in createCollisionRain.js
  - kind: code
    repo: ektogamat/threejs-conference
    commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
    path: src/world/weather/createCollisionRain.js
    lines:
      - 90
      - 137
    sha256: 305fa1b1c9e62b8f4357350044f037ed6477bb3ca43da655088e63c5ce1608a7
    licence: MIT
    note: computeInit in createCollisionRain.js
  - kind: code
    repo: ektogamat/threejs-conference
    commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
    path: src/world/weather/createCollisionRain.js
    lines:
      - 139
      - 184
    sha256: 4560b7ccf24339bb193cdeaa526edd88da47598983d4b19059da0f862af52703
    licence: MIT
    note: computeUpdate in createCollisionRain.js
implementations:
  - id: ektogamat-threejs-conference
    variant: three.js conference rain
    repo: ektogamat/threejs-conference
    commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
    tech: JavaScript
    licence: MIT
    summary: A three.js WebGPU scene renders an orthographic height map of the scene from above, moves rain particles in a compute shader inside a camera-following box with wrap-around, hides drops below the stored height, and recycles splash particles to random points on cycles driven by a per-instance hash.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionHeight.js
        lines:
          - 5
          - 35
        sha256: f9a432cb41ac5c4c40c0c8fa5c5a1653b912b8c92de8d3252f5174f475238359
        licence: MIT
        note: CollisionHeight in createCollisionHeight.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionHeight.js
        lines:
          - 37
          - 70
        sha256: 619034de63e768df897fff8d949f40a30acaecd0134a7357c6af6539588335c1
        licence: MIT
        note: getUV in createCollisionHeight.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionHeight.js
        lines:
          - 73
          - 107
        sha256: 3391a58e93addfcc5b287d6c94bfcdf57b6b951f69031e365a90096eae06a821
        licence: MIT
        note: frameSkip in createCollisionHeight.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionHeight.js
        lines:
          - 109
          - 146
        sha256: ae0fb12734be9993d71f21c03ab20cbf84d4d9f0de44944dca93f67211164f8e
        licence: MIT
        note: visibilityStates in createCollisionHeight.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/collisionHideObjects.js
        lines:
          - 1
          - 25
        sha256: 841a51283e4fe6c7f1050d121dce4ab09a51f7377574b93b71b4ca4c65384c20
        licence: MIT
        note: collectCollisionHideObjects in collisionHideObjects.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionRain.js
        lines:
          - 25
          - 84
        sha256: 9b2c8315dfeccdcea9ad07b89ed0f0517e83dc58459dec33a25af3e96ce619fa
        licence: MIT
        note: DEFAULT_COUNT in createCollisionRain.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionRain.js
        lines:
          - 90
          - 137
        sha256: 305fa1b1c9e62b8f4357350044f037ed6477bb3ca43da655088e63c5ce1608a7
        licence: MIT
        note: computeInit in createCollisionRain.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionRain.js
        lines:
          - 139
          - 184
        sha256: 4560b7ccf24339bb193cdeaa526edd88da47598983d4b19059da0f862af52703
        licence: MIT
        note: computeUpdate in createCollisionRain.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionRain.js
        lines:
          - 186
          - 235
        sha256: df8929ffdbf4ab706f52fd850bd279c7f1aa0fbce6cc73d6b46c28e5fd0c04f0
        licence: MIT
        note: computeSplashUpdate in createCollisionRain.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionRain.js
        lines:
          - 237
          - 258
        sha256: a71432a948f7d2a0a7dec3f36bdcb0016af26ff62f26f22a97f54f6c3dbbeb7b
        licence: MIT
        note: syncCameraUniforms in createCollisionRain.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionRain.js
        lines:
          - 260
          - 293
        sha256: e062466b0bc703c0a04ee9e63c1fd68a68976260f9dceff97fabc8a9efd95b25
        licence: MIT
        note: verticalFade in createCollisionRain.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionRain.js
        lines:
          - 295
          - 354
        sha256: 6c8a7424923f881fbd7a45ebecc0da7497e0e9c079aefb9500db606f218c02f4
        licence: MIT
        note: splashMaterial in createCollisionRain.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionRain.js
        lines:
          - 358
          - 388
        sha256: a2c5b48cc561175f9617b2c885f7eae4e2ddb32fcc471072245c1b38e963b75f
        licence: MIT
        note: setDropCount in createCollisionRain.js
      - kind: code
        repo: ektogamat/threejs-conference
        commit: 8cc20593b2270e2ce832e7b7b44356705daddec4
        path: src/world/weather/createCollisionRain.js
        lines:
          - 454
          - 486
        sha256: fb6e52bfff44b2a896c2af8c4a0b8df040aba251abb4a2a70752c05cc00aa727
        licence: MIT
        note: useDedicatedPass in createCollisionRain.js
related:
  - atmosphere.volumetric-clouds
  - rendering.gpu-driven-indirect-draws
  - physics.spatial-hash-grid
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The scene geometry. Cover comes from a top-down height map rendered from it, not from changes to meshes."
  - "The main lighting and post-processing passes, which draw rain as one more transparent layer."
---

## Inputs and assumptions

Scene geometry that can block rain (roofs, trees, terrain). A camera position and direction. Rain area size, drop count, fall speed and wind. Optionally a list of objects to exclude from the height map (such as the player).

## Reference mechanism

First the scene is rendered from above into a height texture with an orthographic camera, recording the highest surface at each texel; this only needs updating occasionally (a frame-skip setting controls it), and objects that should not block rain can be hidden during that render. Drops live in GPU buffers of positions and velocities. Each frame a compute shader adds the velocity to the position, then wraps the drop horizontally into a box centred a little in front of the camera: the offset from the box centre is taken modulo the box width and height, so drops that leave one side come back on the other and the box never runs dry as the camera moves. When a drop falls below the box it respawns at the top. The drop's position is converted to height-map coordinates, and if it is below the stored height there is something overhead, so the drop is hidden (or reset), which keeps rain from falling indoors or under trees. Splashes are a separate pool: each splash instance has a phase from a hash of its index, and on each new cycle of a time-driven counter it picks a new random spot in the box, reads the surface height there and plays a short splash animation, so splashes appear on roofs and ground without any per-drop collision events.

## Data contract

Buffers: drop positions, velocities; splash positions, last cycle index. Height map: 2D texture with world-to-UV mapping for the area. Uniforms: camera position and forward, forward offset, rain area width and height, speed, wind, splash speed. Passes: height map render (occasionally), drop update compute, splash update compute, instanced drawing of streaks and splashes.

## Implementation sequence

1. Render a top-down height map of blockers around the camera and record its world bounds.
2. Initialise drops at random positions in the rain box with downward velocity plus wind.
3. Each frame, move drops, wrap them horizontally around the camera-centred box, and respawn those that fall out of the bottom.
4. Hide drops whose position is below the height map value at their location.
5. Recycle splash instances to random positions on hashed cycles, placed at the surface height.
6. Draw drops as stretched streaks along their velocity and splashes as short animated sprites.

## Pitfalls and failure modes

A height map that does not follow the camera stops blocking rain once the player walks away from where it was rendered. Too coarse a height map lets rain leak through narrow roofs or blocks it beside walls; balance resolution against area. Wrapping relative to the camera position alone makes drops slide sideways when the camera turns; centre the box ahead of the camera. Splashes placed without the height map float in mid-air under roofs.

## Performance notes

Tens of thousands of drops cost one small compute dispatch and an instanced draw; the height map render is the biggest cost and is done rarely. No numbers were measured for this card.

## Test vectors

Box width 40 centred at x = 0: a drop at x = 21 wraps to x = -19. A drop at height 3 below a roof stored at height 5 is hidden. With splash speed 1, each splash moves to a new random spot about once per second, staggered by its hashed phase.

## Alternatives

Screen-space rain (scrolling textures on a camera-facing cylinder) is cheaper but cannot respect cover. Signed distance fields of the scene allow drops to collide with walls as well as roofs. Occlusion queries per drop are too expensive at rain densities.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ektogamat/threejs-conference (MIT), read at the pinned commits above. This card is the registry's own description of that code.

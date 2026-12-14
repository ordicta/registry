---
id: tooling.camera-capture-hooks
title: Camera hooks for automated screenshots
summary: Expose a small page or console hook that jumps the camera to named viewpoints or any given pose, overrides the gameplay rig for one frame, and keeps streaming and floating origin in step so automated captures are repeatable.
domain: tooling
tags:
  - screenshots
  - testing
  - debug-camera
  - automation
  - capture
  - discovered-via-blueprintbin
status: draft
diagram:
  file: camera-capture-hooks.svg
  alt: 'Outline of Camera hooks for automated screenshots. Left: the 6 steps of the implementation sequence in order, from "Store named viewpoints as position and target pairs alongside the scene" to "Read a start-up view from the URL for reproducible recordings". Right: the 5 implementations the card compares: Ink Flight named views (StarKnightt/ink-flight), Worm Rider free camera (amirmushichge/worm-rider), Cold Smoke view hook (huiskylabs/cold-smoke), Castle Valley manual-time debug hook (remorses/castle-valley), Hollowcore seeded step hook (kevintngo/hollowcore). Bottom: the main cost note.'
references:
  - kind: code
    repo: StarKnightt/ink-flight
    commit: 0c295b1bb14655d7ef57177bb7582c884b9393ba
    path: src/world-taste-hook.js
    lines:
      - 21
      - 39
    sha256: d272e1f6719edaedcfd056c7a3533e011b2df0a188ab2098e417ac185a71a1f9
    licence: MIT
    note: setCamera in world-taste-hook.js
  - kind: code
    repo: StarKnightt/ink-flight
    commit: 0c295b1bb14655d7ef57177bb7582c884b9393ba
    path: src/world-taste-hook.js
    lines:
      - 40
      - 45
    sha256: c3eaf13954edc47ca5c4676dc943769091382e2836508d432524b8c14989227e
    licence: MIT
    note: cam in world-taste-hook.js
implementations:
  - id: starknightt-ink-flight
    variant: Ink Flight named views
    repo: StarKnightt/ink-flight
    commit: 0c295b1bb14655d7ef57177bb7582c884b9393ba
    tech: JavaScript
    licence: MIT
    summary: Ink Flight installs a window hook listing named cameras; setting one moves the camera and orbit target to stored values, optionally runs a callback before the shot, and a ?cam= query parameter starts the page on that view for recordings.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: StarKnightt/ink-flight
        commit: 0c295b1bb14655d7ef57177bb7582c884b9393ba
        path: src/world-taste-hook.js
        lines:
          - 21
          - 39
        sha256: d272e1f6719edaedcfd056c7a3533e011b2df0a188ab2098e417ac185a71a1f9
        licence: MIT
        note: setCamera in world-taste-hook.js
      - kind: code
        repo: StarKnightt/ink-flight
        commit: 0c295b1bb14655d7ef57177bb7582c884b9393ba
        path: src/world-taste-hook.js
        lines:
          - 40
          - 45
        sha256: c3eaf13954edc47ca5c4676dc943769091382e2836508d432524b8c14989227e
        licence: MIT
        note: cam in world-taste-hook.js
  - id: amirmushichge-worm-rider
    variant: Worm Rider free camera
    repo: amirmushichge/worm-rider
    commit: fe0dc1a532ecbe130bae7e96efbc6d6ccb915907
    tech: JavaScript
    licence: MIT
    summary: Worm Rider computes its blended gameplay and cinematic camera as usual and then, if a free-camera override is set on the window, replaces the position and look target just before the world matrix is updated, so tests can frame any shot.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: amirmushichge/worm-rider
        commit: fe0dc1a532ecbe130bae7e96efbc6d6ccb915907
        path: src/game.js
        lines:
          - 182
          - 192
        sha256: 5383d04e691e69c1c545408a8388eb620e4df14e2d39b996daf0c76c42a49bd1
        licence: MIT
        note: camera in game.js
      - kind: code
        repo: amirmushichge/worm-rider
        commit: fe0dc1a532ecbe130bae7e96efbc6d6ccb915907
        path: src/game.js
        lines:
          - 193
          - 201
        sha256: 38d0c5405a7817e3adbed67a75922e3710e22cea4085190d4e669b87015f4168
        licence: MIT
        note: focus in game.js
  - id: huiskylabs-cold-smoke
    variant: Cold Smoke view hook
    repo: huiskylabs/cold-smoke
    commit: 1922bb2eb0f00df6ed637e1859d02686875d6096
    tech: JavaScript
    licence: MIT
    summary: Cold Smoke's test hook takes a position, target, field of view and roll, recentres the render origin, updates terrain, skier, trees and gates for that viewpoint and renders a frame, and can place the skier on the slope surface using the course height and normal.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: huiskylabs/cold-smoke
        commit: 1922bb2eb0f00df6ed637e1859d02686875d6096
        path: src/99_main.js
        lines:
          - 407
          - 416
        sha256: d0ec8264811cdaa46e1d305c5ba844fec542f36f47fd51e8e4761cc43ed689b1
        licence: MIT
        note: updateOrigin in 99_main.js
      - kind: code
        repo: huiskylabs/cold-smoke
        commit: 1922bb2eb0f00df6ed637e1859d02686875d6096
        path: src/99_main.js
        lines:
          - 417
          - 424
        sha256: c592acb50bf909d5f1e4023bedcd841d356896c327e6e7bbe0fbb8e6f5715463
        licence: MIT
        note: Course in 99_main.js
  - id: remorses-castle-valley
    variant: Castle Valley manual-time debug hook
    repo: remorses/castle-valley
    commit: 186d90fd5d37b76c3700c65158c07932ad1770be
    tech: TypeScript
    licence: NOASSERTION
    summary: "Castle Valley puts a game object on the window with a manual flag: while it is set the animation loop stops advancing time, snap places the player, draws one frame without moving time and returns it as a PNG data URL, and tick advances the whole game (audio, enemies, weapon) by a given step and returns that frame."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: remorses/castle-valley
        commit: 186d90fd5d37b76c3700c65158c07932ad1770be
        path: src/main.ts
        lines:
          - 475
          - 494
        sha256: 3a557173c5197e9093965f75601f80740e49779e3b206abfb0367d6fc86e986d
        licence: NOASSERTION
        note: advance in main.ts
      - kind: code
        repo: remorses/castle-valley
        commit: 186d90fd5d37b76c3700c65158c07932ad1770be
        path: src/main.ts
        lines:
          - 495
          - 535
        sha256: 3dde08303d225b19a56000b2ecf117e4c28a3aa0338fb6c0eb57b8571bb2c224
        licence: NOASSERTION
        note: manual in main.ts
  - id: kevintngo-hollowcore
    variant: Hollowcore seeded step hook
    repo: kevintngo/hollowcore
    commit: 7d97fb5ec71820a0f06d5d9ca355cf25642ee78f
    tech: TypeScript
    licence: MIT
    summary: Hollowcore's debug build exposes step(n, dt, input) that switches the loop to manual, runs n fixed ticks with an optional scripted input and hands back the state, start(depth, seed) to begin a run from a known seed, and run() to give control back to the real loop.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: kevintngo/hollowcore
        commit: 7d97fb5ec71820a0f06d5d9ca355cf25642ee78f
        path: src/main.ts
        lines:
          - 586
          - 604
        sha256: 66bf39482daff129c6dcfb952a3dd032c062df36b3d12ce6b5c41d95ee642bf0
        licence: MIT
        note: manual in main.ts
      - kind: code
        repo: kevintngo/hollowcore
        commit: 7d97fb5ec71820a0f06d5d9ca355cf25642ee78f
        path: src/main.ts
        lines:
          - 605
          - 615
        sha256: 0e6b6bf0c2b4cd334625a5106264d0603c7a0ab6230735d1b795a9e371a664fc
        licence: MIT
        note: startRun in main.ts
related:
  - camera.virtual-camera-rigs
  - tooling.frame-profiler
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A running game or web page with a camera rig. A test harness (headless browser, automation script or console) that can call functions and take screenshots. A list of interesting viewpoints.

## Reference mechanism

All three projects add a deliberately small surface for automation. Ink Flight keeps a table of named cameras, each a position and a target. A hook installed on the window lists their names and offers setCamera(name), which optionally runs a before-shot callback (to hide UI or freeze effects), then sets the camera position and, if orbit controls exist, sets their target and updates them so the controls do not snap back. A ?cam=name query parameter applies a view at start-up, which makes recordings reproducible from a URL. Worm Rider shows the override pattern: the gameplay and cinematic rigs run normally and blend as usual, and only at the very end of the camera update, just before the world matrix is computed, a free-camera value on the window replaces position and look target if present. Nothing else in the rig needs to know about it. Cold Smoke goes further for a large streamed world: its view(pos, target, fov, roll) hook first moves the floating render origin to the new position, then updates terrain streaming, the skier, trees and gates for that viewpoint and renders, so a capture far from the player is not missing terrain or full of precision jitter. A companion call places the skier on the slope using the course height and normal.

## Data contract

Hook object on a global: cameras (names), setCamera(name), view(pos, target, fov, roll), optional setTimeScale(s), ready promise, shot() returning an image. Named camera: {position, target}. Override: {p: position, t: target}, applied after the rig each frame while set.

## Implementation sequence

1. Store named viewpoints as position and target pairs alongside the scene.
2. Install a hook object on a global that lists them and can apply one, including any orbit-control target.
3. Apply overrides at the end of the camera update so gameplay rigs stay untouched.
4. In streamed or large worlds, move the floating origin and update streaming for the requested pose before rendering.
5. Offer a ready promise and a way to freeze time so the capture does not depend on frame timing.
6. Read a start-up view from the URL for reproducible recordings.

## Pitfalls and failure modes

Setting the camera before the rig runs gets overwritten on the next frame; apply after. Orbit or follow controllers keep their own target and will pull the camera back unless updated too. Capturing before streaming finishes gives empty terrain; wait for a ready signal. Leaving the hook enabled in release builds is harmless only if it cannot be abused; strip or gate it for multiplayer.

## Performance notes

Negligible during play. Each capture costs one extra streaming update and render. No numbers were measured for this card.

## Test vectors

Loading the page with ?cam=hero shows exactly the stored hero pose on the first frame after ready resolves. Setting a free-camera override leaves gameplay state unchanged and is removed by clearing the value. Calling view() 5 km from the player renders terrain at that location without missing tiles.

## Alternatives

Engine editors and photo modes offer free cameras for humans but not for scripts. Replay systems reproduce whole sessions and can capture any frame. Hard-coding test cameras in gameplay code works but leaks test concerns into the rig.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: StarKnightt/ink-flight (MIT), amirmushichge/worm-rider (MIT), huiskylabs/cold-smoke (MIT), remorses/castle-valley (NOASSERTION), kevintngo/hollowcore (MIT), read at the pinned commits above. This card is the registry's own description of that code.

---
id: camera.orbit-controls-damping
title: Orbit camera controls with damped motion and cursor zoom
summary: "Orbit, pan and zoom around a target stored with spherical angles and distance: input changes end values, and each frame the current values ease toward them with smooth damping, optionally zooming toward the cursor."
domain: camera
tags:
  - orbit-camera
  - controls
  - damping
  - zoom
  - spherical-coordinates
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: orbit-controls-damping.svg
  alt: 'Outline of Orbit camera controls with damped motion and cursor zoom. Left: the 6 steps of the implementation sequence in order, from "Store the target and the camera offset as spherical coordinates, each with a matching end value" to "Rebuild the camera position and orientation from target and offset, and report whether anything moved". Right: the implementation it describes: camera-controls damped orbit (yomotsu/camera-controls). Bottom: the main cost note.'
references:
  - kind: code
    repo: yomotsu/camera-controls
    commit: c51601107e266097edf6a9caa57bfa9eaa77427c
    path: src/CameraControls.ts
    lines:
      - 490
      - 492
    sha256: 9ffc1b3dd915ff2b6f8f4a8f92f5ba1905fd5a174c9e36deabd7612a5a7d75d4
    licence: MIT
    note: spherical state initialised from the camera position in CameraControls.ts
  - kind: code
    repo: yomotsu/camera-controls
    commit: c51601107e266097edf6a9caa57bfa9eaa77427c
    path: src/CameraControls.ts
    lines:
      - 2633
      - 2723
    sha256: aa12e9aa4c3ac8ffd209c23e58e52b0eeba3333cf81f8a7cd7d7376bca83edb0
    licence: MIT
    note: update with smoothDamp toward end values in CameraControls.ts
implementations:
  - id: yomotsu-camera-controls
    variant: camera-controls damped orbit
    repo: yomotsu/camera-controls
    commit: c51601107e266097edf6a9caa57bfa9eaa77427c
    tech: TypeScript, Three.js
    licence: MIT
    summary: camera-controls keeps a current and an end copy of the target, the spherical offset (azimuth, polar angle and radius), a focal offset and zoom; rotate, truck and dolly inputs change the end values, and each frame the current values move toward them with smooth damping that keeps its own velocity, using a separate smoothing time while the user drags.
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: yomotsu/camera-controls
        commit: c51601107e266097edf6a9caa57bfa9eaa77427c
        path: src/CameraControls.ts
        lines:
          - 490
          - 492
        sha256: 9ffc1b3dd915ff2b6f8f4a8f92f5ba1905fd5a174c9e36deabd7612a5a7d75d4
        licence: MIT
        note: spherical state initialised from the camera position in CameraControls.ts
      - kind: code
        repo: yomotsu/camera-controls
        commit: c51601107e266097edf6a9caa57bfa9eaa77427c
        path: src/CameraControls.ts
        lines:
          - 2633
          - 2723
        sha256: aa12e9aa4c3ac8ffd209c23e58e52b0eeba3333cf81f8a7cd7d7376bca83edb0
        licence: MIT
        note: update with smoothDamp toward end values in CameraControls.ts
related:
  - camera.third-person-camera
  - camera.virtual-camera-rigs
  - animation.critically-damped-spring
  - camera.impulse-camera-shake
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

A perspective or orthographic camera, pointer and wheel input mapped to actions (rotate, pan, which is called truck, dolly or zoom), limits on polar angle and distance, an optional bounding box for the target, smoothing times for normal and dragging motion, and a frame delta. The camera starts somewhere; its offset from the target is converted to spherical coordinates at setup.

## Reference mechanism

The camera state is a target point plus an offset expressed in spherical coordinates: an azimuth angle around the up axis, a polar angle from the up axis, and a radius (distance). Keeping the offset in angles makes orbiting simple additions, and the radius controls zoom for perspective cameras. Orthographic cameras use a separate zoom value instead of distance.

Every part of the state exists twice: the current value and the end value. Input and method calls such as rotating to an angle or fitting a box change only the end values. This separates what the user asked for from what is shown, so motion can be smoothed and interrupted at any time.

Each frame, the update compares current and end values. If the difference is near zero, the current value snaps to the end and its stored velocity is reset. Otherwise it moves toward the end with a smooth damping function, a critically damped spring-like step that carries a velocity so motion starts and stops gently and never overshoots, and that behaves consistently across frame rates. While the user is dragging that part of the state, a separate dragging smoothing time is used, usually shorter, so dragging feels direct but still filtered. Distance, target and focal offset can also have a maximum speed.

Zooming toward the cursor is optional. When enabled, the change in distance moves the target end toward the point under the cursor by the ratio of the distance change to the distance, so the point under the cursor stays roughly in place. For orthographic cameras the same idea uses zoom, and the target is pulled back along the view direction so the camera depth stays put. The target is clamped to the boundary afterwards.

The update returns whether anything changed, so a renderer can skip drawing when the camera is at rest. Events distinguish coming to rest from going fully idle after damping finishes.

## Data contract

State: target, targetEnd; spherical { radius, phi (polar), theta (azimuth) } and sphericalEnd; focalOffset and end; zoom and zoomEnd; velocities for each. update(delta): for each value, if approxZero(end - current) snap and zero velocity, else current = smoothDamp(current, end, velocity, smoothTime, maxSpeed, delta). Output camera position = target + spherical offset, looking at target plus focal offset.

## Implementation sequence

1. Store the target and the camera offset as spherical coordinates, each with a matching end value.
2. Map pointer, touch and wheel input to changes of the end values, clamped to angle and distance limits.
3. Offer methods that set end values directly, with optional transitions.
4. Each frame, damp every current value toward its end, using the dragging smoothing time while the user drags.
5. If cursor zoom is on, shift the target toward the cursor point as distance changes.
6. Rebuild the camera position and orientation from target and offset, and report whether anything moved.

## Pitfalls and failure modes

Polar angles at exactly 0 or pi make the up direction flip; keep a small margin from the poles. Azimuth angles that wrap past a full turn can take the long way round unless the difference is normalised. Smoothing that ignores delta makes motion depend on frame rate. Changing current values directly while damping is running causes jumps; change end values instead. Cursor zoom near the minimum distance can push the target past limits unless clamped.

## Performance notes

The update is a handful of scalar and vector operations per frame, negligible for any scene. Skipping renders when nothing changed saves GPU work in viewers. No timings were measured for this card.

## Test vectors

With the end azimuth 90 degrees from the current one and no input, the current azimuth approaches the end over several frames without overshooting. When current and end are equal, the stored velocity is zero and the update reports no change unless something else moved. Halving the distance with cursor zoom moves the target halfway toward the cursor point.

## Alternatives

Applying input directly with no end values is simpler but feels abrupt. Exponential smoothing is cheaper but depends on frame rate unless corrected. Virtual camera rigs blend between several authored cameras instead of one orbit.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: yomotsu/camera-controls (MIT), read at the pinned commit above. This card is the registry's own description of that code.

---
id: tooling.transform-gizmo
title: "Transform gizmo: constant screen size, ray-plane dragging and snapping"
summary: Draw move, rotate and scale handles at a fixed size on screen, pick a handle by distance to its projected line, then turn mouse movement into a change by casting the mouse ray onto a plane built from the handle and the camera.
domain: tooling
tags:
  - editor
  - gizmo
  - picking
  - snapping
  - ray-casting
  - camera
  - discovered-via-blueprintbin
status: draft
diagram:
  file: transform-gizmo.svg
  alt: 'Outline of Transform gizmo: constant screen size, ray-plane dragging and snapping. Left: the 6 steps of the implementation sequence in order, from "Build the gizmo frame from the model matrix and the mode" to "While the button is down, intersect the ray with the stored plane, remove the grab offset, constrain to the axis, apply snapping to the total". Right: the implementation it describes: ImGuizmo manipulator (CedricGuillemet/ImGuizmo). Bottom: the main cost note.'
references:
  - kind: code
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    path: src/ImGuizmo.cpp
    lines:
      - 882
      - 938
    sha256: cf54dca9a660439e825da4b7ac12d3baa1b30c6a151d235d77c4d34a815100ac
    licence: MIT
    note: ComputeMouseRay in ImGuizmo.cpp
  - kind: code
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    path: src/ImGuizmo.cpp
    lines:
      - 1185
      - 1206
    sha256: fe5966c75018e165eced9a06c97cfd1dd04cb8af82ef821f7e84a9f7d381c49a
    licence: MIT
    note: ComputeContext in ImGuizmo.cpp
  - kind: code
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    path: src/ImGuizmo.cpp
    lines:
      - 1214
      - 1234
    sha256: 3f5e0443509c198c5c27475036f0082abb193432b664f533551172ff1b68c683
    licence: MIT
    note: mScreenFactor in ImGuizmo.cpp
  - kind: code
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    path: src/ImGuizmo.cpp
    lines:
      - 1340
      - 1357
    sha256: 790b866675feb81c25cc12d328eecd0ab733f59993540042722af84ae6a53dfc
    licence: MIT
    note: ComputeSnap in ImGuizmo.cpp
  - kind: code
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    path: src/ImGuizmo.cpp
    lines:
      - 1414
      - 1443
    sha256: d4569a18328351dea0c88cc9cd936fb152e4d09371f3f69c9fdad1f4c062f72a
    licence: MIT
    note: rotationDisplayFactor in ImGuizmo.cpp
  - kind: code
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    path: src/ImGuizmo.cpp
    lines:
      - 2292
      - 2334
    sha256: 68574c45f8cf32e79d7e9c1a4d10fcc0efa529156ce4422d0375c9ccfeb17ba7
    licence: MIT
    note: PointOnSegment in ImGuizmo.cpp
  - kind: code
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    path: src/ImGuizmo.cpp
    lines:
      - 2336
      - 2391
    sha256: 305d92096d0758e718d9fb23e5784ea5cc7a4ede98cfc73289a50ecdc546a752
    licence: MIT
    note: HandleTranslation in ImGuizmo.cpp
  - kind: code
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    path: src/ImGuizmo.cpp
    lines:
      - 2403
      - 2458
    sha256: f437736104a4e5ca5c7177396ae66f483f38b5fb68034ad9102e3ed1a151060d
    licence: MIT
    note: mTranslationPlanOrigin in ImGuizmo.cpp
  - kind: code
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    path: src/ImGuizmo.cpp
    lines:
      - 2608
      - 2662
    sha256: afdc09acb147094313044ca52b72ca5497b4e66995854baf663f39aa1913ff87
    licence: MIT
    note: ComputeAngleOnPlan in ImGuizmo.cpp
  - kind: code
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    path: src/ImGuizmo.h
    lines:
      - 263
      - 309
    sha256: f553c57cb5269e0450c671ae2d953d14bf1ab22aed15f785adff2649eb3f3004
    licence: MIT
    note: ComputeMouseRay in ImGuizmo.h
implementations:
  - id: cedricguillemet-imguizmo
    variant: ImGuizmo manipulator
    repo: CedricGuillemet/ImGuizmo
    commit: 5b473bc30438dc128520b90b688745bca85c4a91
    tech: C++ / C
    licence: MIT
    summary: A single call takes view, projection and model matrices plus an operation mask and mode, scales the gizmo from the model's projected size, hit-tests axis lines in pixels and planes in world space, stores a drag plane and grab offset on mouse press, and writes the resulting matrix and an optional delta back each frame.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 882
          - 938
        sha256: cf54dca9a660439e825da4b7ac12d3baa1b30c6a151d235d77c4d34a815100ac
        licence: MIT
        note: ComputeMouseRay in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 1185
          - 1206
        sha256: fe5966c75018e165eced9a06c97cfd1dd04cb8af82ef821f7e84a9f7d381c49a
        licence: MIT
        note: ComputeContext in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 785
          - 800
        sha256: a4fca008648ac0a79d19110b4df4f7f51c1d40513e187f7f9c7ca6b5b40a6885
        licence: MIT
        note: mGizmoSizeClipSpace in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 1214
          - 1234
        sha256: 3f5e0443509c198c5c27475036f0082abb193432b664f533551172ff1b68c683
        licence: MIT
        note: mScreenFactor in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 1283
          - 1301
        sha256: a9f6c38c74deb4a660abfa224fa06fd88cb6ac26e175d936ec47842302ab4e13
        licence: MIT
        note: GetTripodState in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 1340
          - 1357
        sha256: 790b866675feb81c25cc12d328eecd0ab733f59993540042722af84ae6a53dfc
        licence: MIT
        note: ComputeSnap in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 1414
          - 1443
        sha256: d4569a18328351dea0c88cc9cd936fb152e4d09371f3f69c9fdad1f4c062f72a
        licence: MIT
        note: rotationDisplayFactor in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 1781
          - 1788
        sha256: 071186e666fcf109acf7abadc290439d44b2dff714e689623ff673542ee055ce
        licence: MIT
        note: CanActivate in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 2292
          - 2334
        sha256: 68574c45f8cf32e79d7e9c1a4d10fcc0efa529156ce4422d0375c9ccfeb17ba7
        licence: MIT
        note: PointOnSegment in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 2336
          - 2391
        sha256: 305d92096d0758e718d9fb23e5784ea5cc7a4ede98cfc73289a50ecdc546a752
        licence: MIT
        note: HandleTranslation in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 2403
          - 2458
        sha256: f437736104a4e5ca5c7177396ae66f483f38b5fb68034ad9102e3ed1a151060d
        licence: MIT
        note: mTranslationPlanOrigin in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 2573
          - 2582
        sha256: b382cecf853d74a74e349d4e4115526301d8fc0aad72476b106b16c0b43029d8
        licence: MIT
        note: mScale in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.cpp
        lines:
          - 2608
          - 2662
        sha256: afdc09acb147094313044ca52b72ca5497b4e66995854baf663f39aa1913ff87
        licence: MIT
        note: ComputeAngleOnPlan in ImGuizmo.cpp
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.h
        lines:
          - 184
          - 223
        sha256: bc3225287b3cfdf01d4dd42dee8c833ba5abd1d182c2f406d40bea9d3cf8e748
        licence: MIT
        note: Manipulate in ImGuizmo.h
      - kind: code
        repo: CedricGuillemet/ImGuizmo
        commit: 5b473bc30438dc128520b90b688745bca85c4a91
        path: src/ImGuizmo.h
        lines:
          - 263
          - 309
        sha256: f553c57cb5269e0450c671ae2d953d14bf1ab22aed15f785adff2649eb3f3004
        licence: MIT
        note: ComputeMouseRay in ImGuizmo.h
related:
  - ui.immediate-mode-ui
  - camera.virtual-camera-rigs
  - tooling.frame-profiler
  - gameplay.single-step-undo
  - physics.dynamic-aabb-tree
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

View and projection matrices, the model matrix of the selected object, an operation mask (translate, rotate, scale, per axis or universal), a mode (local axes of the object or world axes), an optional snap value, the mouse position and button state, and the viewport rectangle. The caller owns the matrix and receives the edited one back, optionally with the delta that was applied.

## Reference mechanism

Each frame the gizmo rebuilds a context. It orthonormalises the model matrix, uses it as the gizmo frame in local mode or only its position in world mode, builds a model-view-projection, and finds the camera position and axes by inverting the view matrix. To keep the gizmo the same size on screen at any distance it measures how long the camera's right vector, placed at the object, is in clip space, and divides a chosen clip-space size (a tenth by default) by that length. This screen factor is the world length of one gizmo unit. The mouse ray is made by unprojecting the cursor at two depths; the point nearest the camera becomes the origin, and with an infinite far plane the direction is taken from the camera through the near point instead, which avoids catastrophic cancellation with reversed or infinite depth ranges. Picking tests every axis in turn. The axis is a segment from a tenth to the full gizmo length in world space, projected to the screen; if the mouse is within twelve pixels of the closest point on that segment, the axis is hovered. A plane handle is tested in world space: the mouse ray is intersected with the plane through the object, and the hit point, divided by the screen factor, must fall inside the small square near the axes. Axes pointing nearly along the view direction are hidden when they fall below a limit, and while dragging the stored flip factors are used so the gizmo does not swap sides under the cursor. A click that is not over any other widget on the hovered handle starts a drag. It stores the drag plane and the grab offset. The plane for an axis handle is built from the axis and the direction to the camera: take the axis, cross it with the camera direction, cross the axis with that result and normalise, which gives a plane that contains the axis and faces the camera as much as possible. The point where the mouse ray first hits that plane, relative to the object and divided by the screen factor, is the grab offset. On each later frame the ray is intersected with the same plane, the grab offset scaled back by the current screen factor is subtracted, and the difference from the object position is the raw move. For a single-axis handle that move is projected onto the axis. With snapping on, the total move since the drag began is snapped (in object-local axes in local mode) and the delta is recomputed from that. Rotation intersects the ray with the plane perpendicular to the axis, takes the angle of the hit around the centre, snaps the total angle, and applies the change since the previous frame as an axis-angle rotation, so tracking is relative and never jumps. Snap uses a tension: take the remainder after dividing by the step; if its ratio to the step is below the tension, round down; if above one minus the tension, round up; otherwise leave the value free, so the value sticks near grid lines and moves smoothly between them. Releasing the button ends the drag and resets scale.

## Data contract

screenFactor = gizmoClipSize / clipLength(cameraRight at object). Hover(axis) = pixelDistance(mouse, segment(projected(p + 0.1 s a), projected(p + s a))) < 12, s = screenFactor. DragPlane(axis a) = plane through p with normal n, built as n = a; n = normalize(cross(n, cross(n, toCameraNormalised))). Move = projectOnAxis(hit - grabOffset * s - p). Snap(v, step, tension): m = v mod step; r = |m| / step; v -= m if r < tension; v = v - m + sign(v) step if r > 1 - tension.

## Implementation sequence

1. Build the gizmo frame from the model matrix and the mode.
2. Compute the screen factor from the projected length of the camera's right vector at the object.
3. Build the mouse ray from the inverse view and projection, using the near point as origin.
4. Each frame test axes by pixel distance and planes by ray-plane hit, hiding handles that face the camera.
5. On click, store the drag plane, the grab offset and the starting position.
6. While the button is down, intersect the ray with the stored plane, remove the grab offset, constrain to the axis, apply snapping to the total.
7. Write the new matrix and delta back to the caller and capture the mouse so other widgets ignore it.
8. On release clear the active handle and any temporary scale.

## Pitfalls and failure modes

The ray-plane intersection fails when the plane is seen edge-on; building the plane from the camera direction keeps it facing the camera, and the absolute value of the hit distance keeps the result in front of the camera. Mixing the mouse position with the viewport rectangle in the wrong coordinate space makes the ray jitter. Using the far point as the ray origin with reversed depth gives large floating-point errors. Snapping each frame's delta instead of the total drifts; snap the total from the drag start. In local mode with non-uniform scale the model must be orthonormalised before use as an axis frame, then the scale restored. Gizmo handles must claim the mouse before other widgets see the click, or clicks fall through to selection.

## Performance notes

All math is a few matrix inversions and a handful of ray-plane intersections per frame, negligible beside rendering. The cost scales with the number of handles shown, not with scene size. No timings were measured for this card.

## Test vectors

Snap step 1 with tension 0.2: 0.15 becomes 0, 0.5 stays 0.5, 0.85 becomes 1, 1.1 becomes 1, and -0.9 becomes -1. A camera twice as far from the object makes the camera's right vector half as long in clip space, so the screen factor doubles and the gizmo spans the same number of pixels. A ray from the origin along (0, 0, -1) hitting the plane z = -5 gives distance 5.

## Alternatives

Fixed-size world-space handles are simpler but become tiny at distance. Picking handles by rendering them to an id buffer is exact but needs an extra pass. Dragging by raw screen-space deltas is easy but drifts off the object under perspective. A virtual trackball is better for free rotation, worse for single-axis edits.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: CedricGuillemet/ImGuizmo (MIT), read at the pinned commits above. This card is the registry's own description of that code.

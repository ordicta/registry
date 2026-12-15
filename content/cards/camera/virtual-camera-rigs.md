---
id: camera.virtual-camera-rigs
title: Virtual cameras with priorities and blends
summary: Place many lightweight virtual cameras in the scene, each with its own follow and framing rules and a priority; one real camera copies whichever has the highest priority and tweens between them when that changes.
domain: camera
tags:
  - virtual-camera
  - camera-blending
  - priority
  - cinematics
  - godot
  - discovered-via-blueprintbin
status: draft
diagram:
  file: virtual-camera-rigs.svg
  alt: 'Outline of Virtual cameras with priorities and blends. Left: the 6 steps of the implementation sequence in order, from "Add a host to the real camera and register every virtual camera with it" to "Add noise or shake from the active camera last". Right: the implementation it describes: Phantom Camera for Godot (ramokz/phantom-camera). Bottom: the main cost note.'
references:
  - kind: code
    repo: ramokz/phantom-camera
    commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
    path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
    lines:
      - 265
      - 282
    sha256: 6ad82449cd2d3f547074de3ad5d483b985e50116745d7c123b15306aff83205e
    licence: MIT
    note: _enter_tree in phantom_camera_host.gd
  - kind: code
    repo: ramokz/phantom-camera
    commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
    path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
    lines:
      - 414
      - 457
    sha256: b0a4c6f4b1eef046f079430c95f40e26b44f2b652c869d708d4dc59041038122
    licence: MIT
    note: _assign_new_active_pcam in phantom_camera_host.gd
  - kind: code
    repo: ramokz/phantom-camera
    commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
    path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
    lines:
      - 515
      - 558
    sha256: b9e1c87bebf80751c5f2673c44494837e10db32e991de3c2fa0c51eb28828df2
    licence: MIT
    note: _tween_value_checker in phantom_camera_host.gd
  - kind: code
    repo: ramokz/phantom-camera
    commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
    path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
    lines:
      - 690
      - 728
    sha256: 26b9ad8f9b3b2dee0ca1f502c6d2f0f25986bcedeb3e4a8a092125a634c106dc
    licence: MIT
    note: _tween_director_resource_checker in phantom_camera_host.gd
  - kind: code
    repo: ramokz/phantom-camera
    commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
    path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
    lines:
      - 806
      - 842
    sha256: 0b1f6848b99e6e9ecd846fd0a6377158b732ad591532b6c3d71917f73d04d92f
    licence: MIT
    note: _tween_follow_checker in phantom_camera_host.gd
  - kind: code
    repo: ramokz/phantom-camera
    commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
    path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
    lines:
      - 860
      - 872
    sha256: 1c2c9d7a8d2e10dc62418231c84c080478e1330666ec5bddf5ce6eacbc0cac6f
    licence: MIT
    note: _pcam_follow in phantom_camera_host.gd
implementations:
  - id: ramokz-phantom-camera
    variant: Phantom Camera for Godot
    repo: ramokz/phantom-camera
    commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
    tech: GDScript
    licence: MIT
    summary: Phantom Camera, a Godot add-on, keeps one host per real camera; whenever a phantom camera's priority changes, the host picks the highest, marks the old one inactive, starts a tween using the new camera's transition settings and then follows that camera's follow, look-at, zoom and noise output.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 53
          - 85
        sha256: e0f60b904777eb4e6e2e1a8665801b0125a9d2b1183c85a5f5e923758630ad66
        licence: MIT
        note: host_layers in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 265
          - 282
        sha256: 6ad82449cd2d3f547074de3ad5d483b985e50116745d7c123b15306aff83205e
        licence: MIT
        note: _enter_tree in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 414
          - 457
        sha256: b0a4c6f4b1eef046f079430c95f40e26b44f2b652c869d708d4dc59041038122
        licence: MIT
        note: _assign_new_active_pcam in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 515
          - 558
        sha256: b9e1c87bebf80751c5f2673c44494837e10db32e991de3c2fa0c51eb28828df2
        licence: MIT
        note: _tween_value_checker in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 640
          - 688
        sha256: 5bd16f8914f4f8fc0d0826382c4ba9ef9752fac5f003c6b55496c6ecda0abc93
        licence: MIT
        note: _camera_zoom in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 690
          - 728
        sha256: 26b9ad8f9b3b2dee0ca1f502c6d2f0f25986bcedeb3e4a8a092125a634c106dc
        licence: MIT
        note: _tween_director_resource_checker in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 729
          - 764
        sha256: 267de40073a1499a1ed6c347ef409c196f66f0fb5af08244c049ffa2015a1ebe
        licence: MIT
        note: to_phantom_cameras in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 806
          - 842
        sha256: 0b1f6848b99e6e9ecd846fd0a6377158b732ad591532b6c3d71917f73d04d92f
        licence: MIT
        note: _tween_follow_checker in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 860
          - 872
        sha256: 1c2c9d7a8d2e10dc62418231c84c080478e1330666ec5bddf5ce6eacbc0cac6f
        licence: MIT
        note: _pcam_follow in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 919
          - 976
        sha256: 6ca981fc279eb16c7e00d073e32db3c3963a0e788b95ca47055fdc0952c7dfb9
        licence: MIT
        note: _pcam_tween in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 1091
          - 1138
        sha256: 9bdd4a2b43132a3ef2ee9f47cc37a530308635aa8dfd73a590f46b124ef54ad8
        licence: MIT
        note: _cam_fov_changed in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 1151
          - 1191
        sha256: 704e1bd73ba893b45cbda9054286761368be11f2b0105e939294b83dcac466ba
        licence: MIT
        note: _tween_interpolate_value in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 1235
          - 1267
        sha256: bf4fc5738c3ca6d856d35186feac8aa9136fb5468eeedf7cd633868d8404388b
        licence: MIT
        note: _pcam_visibility_changed in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 1283
          - 1295
        sha256: 64a4e3ada216c76ce37acfbfdba76c2bb27494cb40aa4ec03fc6627c7924abc3
        licence: MIT
        note: _set_layer in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 1326
          - 1362
        sha256: 79991b8ad4a8aff1970c1cb59093e9008774d9eb5bdc0b126f980696c2beaa57
        licence: MIT
        note: pcam_priority_updated in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/phantom_camera_host/phantom_camera_host.gd
        lines:
          - 1417
          - 1433
        sha256: 2ad82bed04943a7bcd3531dcc14dfe1d5e95a48da9282d1f0b79db9999252ff2
        licence: MIT
        note: set_interpolation_mode in phantom_camera_host.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/resources/tween_director_resource.gd
        lines:
          - 15
          - 68
        sha256: abac2031c82eaba3b937701cc005f93aea68be5db24367457846098738779cfe
        licence: MIT
        note: from_type in tween_director_resource.gd
      - kind: code
        repo: ramokz/phantom-camera
        commit: 83f3b1a780460bb484e0732dfede9a1f9f6f1e9f
        path: addons/phantom_camera/scripts/resources/tween_resource.gd
        lines:
          - 11
          - 41
        sha256: c46639228278c3fa9c582f331c73de9cb0998d1475d772bde9a7819a135a4027
        licence: MIT
        note: duration in tween_resource.gd
related:
  - camera.third-person-camera
  - camera.platformer-camera
  - camera.impulse-camera-shake
  - tooling.camera-capture-hooks
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The one real camera's rendering settings beyond what the active virtual camera drives, such as post-processing."
  - "Gameplay targets. Virtual cameras follow and look at them without moving them."
---

## Inputs and assumptions

One real engine camera. Several virtual cameras placed by designers, each with a follow mode (fixed, follow a target, framed group, path), optional look-at, lens settings, damping, a priority number and a transition (duration, curve). Game events that raise or lower priorities.

## Reference mechanism

A virtual camera does no rendering; it only computes where a camera would like to be. Phantom Camera puts a host next to the real Camera2D or Camera3D. Phantom cameras register with the host, and whenever one is added, removed or changes priority the host looks for the highest-priority camera. When the winner changes, the host remembers the real camera's current transform, tells the outgoing phantom camera it is inactive (signals let gameplay react), and checks whether a tween is needed: the incoming camera's tween resource sets the duration, transition type and easing, and a duration of zero cuts instantly. It stores the new camera's priority and whether it uses follow damping, and connects to its signals for physics-target changes and noise. Each frame the host either interpolates from the remembered transform to the new camera's computed transform along the tween, also blending zoom or field of view, or, once the tween is done, copies the active camera's transform directly, adding any noise it emits. Because every camera keeps computing its own pose even while inactive, a blend always lands on a camera that is already in the right place.

## Data contract

Virtual camera: priority, follow mode and target, look-at target, damping, lens (zoom or fov), tween resource {duration, transition, ease}, noise emitter, active flag. Host: list of cameras, active camera, previous transform, tween progress. Signals: became_active, became_inactive, tween_started, tween_completed.

## Implementation sequence

1. Add a host to the real camera and register every virtual camera with it.
2. Each virtual camera computes its desired pose every frame from its own follow and look-at rules.
3. When priorities change, pick the highest; if it differs from the current one, mark the old inactive and record the real camera's transform.
4. Start a tween from that transform to the new camera's pose using the new camera's transition settings.
5. During the tween interpolate position, rotation and lens; afterwards copy the active camera's pose each frame.
6. Add noise or shake from the active camera last.

## Pitfalls and failure modes

Ties in priority make the active camera flip between frames; break ties by registration order or a timestamp. Blending rotations component-wise passes through odd angles; use quaternion slerp. If inactive cameras stop updating, a blend lands on a stale pose and then jumps. Physics-driven targets updated in the physics step jitter when the camera moves in the render step; follow in the same step as the target.

## Performance notes

Each virtual camera costs one pose computation per frame; dozens are cheap. Inactive cameras can update at a lower rate if they are far from becoming active. No numbers were measured for this card.

## Test vectors

Cameras A (priority 10) and B (priority 5): A is active. Raise B to 20: B becomes active and a tween of B's duration starts from A's last pose. Halfway through a 1 s linear tween, the real camera is midway between the start pose and B's current pose. A tween duration of 0 cuts immediately.

## Alternatives

A single camera controller with modes and hand-written transitions is simpler for small games. Timeline or sequencer tools drive cutscene cameras explicitly. Cinemachine in Unity and the Godot add-on follow the same virtual-camera model.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ramokz/phantom-camera (MIT), read at the pinned commits above. This card is the registry's own description of that code.

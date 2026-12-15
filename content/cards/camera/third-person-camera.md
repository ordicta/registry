---
id: camera.third-person-camera
title: Third-person camera spring arm
summary: Keep a follow camera from clipping through walls by sweeping from the character towards the desired camera spot each physics tick and pulling the camera in to the first hit.
domain: camera
tags:
  - camera
  - third-person
  - collision
  - spring-arm
  - discovered-via-blueprintbin
status: draft
diagram:
  file: third-person-camera.svg
  alt: 'Outline of Third-person camera spring arm. Left: the 6 steps of the implementation sequence in order, from "Parent the camera to an arm node on the character" to "Place the camera at that fraction along the arm, keeping its orientation". Right: the implementation it describes: Godot SpringArm3D (godotengine/godot). Bottom: the main cost note.'
references:
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/3d/physics/spring_arm_3d.h
    lines:
      - 36
      - 44
    sha256: 9b53334867704c7a33de9c4ec94b65de827be2f84a6a35d7569498ddcb129228
    licence: MIT
    note: current_spring_length in spring_arm_3d.h
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/3d/physics/spring_arm_3d.cpp
    lines:
      - 41
      - 59
    sha256: e95c2958a3968dfc12804a11eff8299913af5722a7e34668a74dd94b885750c7
    licence: MIT
    note: _notification in spring_arm_3d.cpp
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/3d/physics/spring_arm_3d.cpp
    lines:
      - 74
      - 84
    sha256: 496ce431271b2ed33141a808f65858be84c715a65c7ebb8861511567efc30b90
    licence: MIT
    note: spring_length in spring_arm_3d.cpp
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/3d/physics/spring_arm_3d.cpp
    lines:
      - 90
      - 136
    sha256: 57fef2ff9e10d84511b3894e661f7ed108a1ccb3e4ce18b1e837b3de52f33615
    licence: MIT
    note: excluded_objects in spring_arm_3d.cpp
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/3d/physics/spring_arm_3d.cpp
    lines:
      - 138
      - 169
    sha256: 6f40c8d739ff5f3ff25f18bbc5b1948888e86e4a9de50269d540a3e4d340eca6
    licence: MIT
    note: get_pyramid_shape_rid in spring_arm_3d.cpp
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/3d/physics/spring_arm_3d.cpp
    lines:
      - 170
      - 194
    sha256: ede14654e3b863cf10dc0f6d9e644ceb390c206fb87b0a4daf826952a2476279
    licence: MIT
    note: intersect_ray in spring_arm_3d.cpp
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/3d/physics/spring_arm_3d.cpp
    lines:
      - 196
      - 207
    sha256: 3ef81672a147b9c4f514901fd72edde82e279fdefe63c1f25469776ec580374b
    licence: MIT
    note: child_transform in spring_arm_3d.cpp
implementations:
  - id: godotengine-godot
    variant: Godot SpringArm3D
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    tech: C++ / C
    licence: MIT
    summary: Godot's SpringArm3D casts along its local +Z axis every physics tick, using a ray, its own shape, or the child camera's view pyramid, and places its children at the safe fraction of the arm length.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: scene/3d/physics/spring_arm_3d.h
        lines:
          - 36
          - 44
        sha256: 9b53334867704c7a33de9c4ec94b65de827be2f84a6a35d7569498ddcb129228
        licence: MIT
        note: current_spring_length in spring_arm_3d.h
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: scene/3d/physics/spring_arm_3d.cpp
        lines:
          - 41
          - 59
        sha256: e95c2958a3968dfc12804a11eff8299913af5722a7e34668a74dd94b885750c7
        licence: MIT
        note: _notification in spring_arm_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: scene/3d/physics/spring_arm_3d.cpp
        lines:
          - 74
          - 84
        sha256: 496ce431271b2ed33141a808f65858be84c715a65c7ebb8861511567efc30b90
        licence: MIT
        note: spring_length in spring_arm_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: scene/3d/physics/spring_arm_3d.cpp
        lines:
          - 90
          - 136
        sha256: 57fef2ff9e10d84511b3894e661f7ed108a1ccb3e4ce18b1e837b3de52f33615
        licence: MIT
        note: excluded_objects in spring_arm_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: scene/3d/physics/spring_arm_3d.cpp
        lines:
          - 138
          - 169
        sha256: 6f40c8d739ff5f3ff25f18bbc5b1948888e86e4a9de50269d540a3e4d340eca6
        licence: MIT
        note: get_pyramid_shape_rid in spring_arm_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: scene/3d/physics/spring_arm_3d.cpp
        lines:
          - 170
          - 194
        sha256: ede14654e3b863cf10dc0f6d9e644ceb390c206fb87b0a4daf826952a2476279
        licence: MIT
        note: intersect_ray in spring_arm_3d.cpp
      - kind: code
        repo: godotengine/godot
        commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
        path: scene/3d/physics/spring_arm_3d.cpp
        lines:
          - 196
          - 207
        sha256: 3ef81672a147b9c4f514901fd72edde82e279fdefe63c1f25469776ec580374b
        licence: MIT
        note: child_transform in spring_arm_3d.cpp
related:
  - physics.character-controller
  - camera.platformer-camera
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The character's own collider and the physics world. The arm only runs queries that exclude the character's body."
  - "The camera's orientation and the player's look input. The arm changes distance, not where the camera points."
---

## Inputs and assumptions

A pivot point attached to the character (usually at head or shoulder height) whose rotation the player controls. A desired arm length. A physics world that can answer ray casts and shape sweeps with a collision mask and a list of bodies to ignore, at least the character's own collider.

## Reference mechanism

In Godot the arm is a scene node with the camera as its child. While the game runs (not in the editor) it registers for internal physics processing, so it updates after physics on every physics tick. Each update it computes the arm direction as its global basis applied to the local +Z axis and the full motion as that direction times the spring length (1 m by default).

It then picks one of three queries. If no shape is assigned and a Camera3D child exists, it sweeps the camera's own view-pyramid shape from the arm origin, using the camera's rotation, so the whole near plane is kept out of geometry, not just its centre. With no shape and no camera it falls back to a ray from the origin to the end of the arm; on a hit the distance is reduced by a small margin (0.01 m by default) and turned into a fraction of the length. With a shape assigned it sweeps that shape. The sweeps return the largest safe fraction of the motion. The arm stores the resulting length and moves every Node3D child to origin + direction x (length x fraction), keeping each child's own rotation.

## Data contract

Inputs per tick: pivot transform, spring length, collision mask, excluded body ids, optional sweep shape, margin. Output: current length (0 to spring length) and the world position written to each child. The camera never moves beyond the requested length.

## Implementation sequence

1. Parent the camera to an arm node on the character; rotate the arm, not the camera, for orbiting.
2. Exclude the character's collider from the queries.
3. Every physics tick, compute the arm direction from the arm's rotation and the full motion vector.
4. Sweep a volume about the size of the camera near plane along that motion; fall back to a ray if no volume is available.
5. Convert the hit into a safe fraction, subtracting a margin for rays.
6. Place the camera at that fraction along the arm, keeping its orientation.
7. Optionally smooth the length when it grows back out, so the camera eases away from walls instead of snapping.

## Pitfalls and failure modes

A plain ray lets the edges of the near plane poke through corners; sweeping the view volume avoids this. Forgetting to exclude the player's own body makes the arm collapse to zero. Running the update before the character moves for the tick makes the camera lag one tick behind. Godot's arm snaps instantly in both directions; snapping inwards is correct, but snapping outwards can look jumpy and is often smoothed by the game. Thin geometry between the pivot and camera can make the length flicker between ticks.

## Performance notes

One ray or one convex sweep per camera per physics tick, which is cheap in any physics engine. A sweep is a little dearer than a ray but removes most clipping cases. No measured numbers were taken for this card.

## Test vectors

Arm length 4 m, ray mode, wall hit 2.5 m from the pivot, margin 0.01 m: fraction = (2.5 - 0.01) / 4 = 0.6225, camera placed 2.49 m along the arm. No hit: fraction 1, camera at 4 m. Sweep mode reporting a safe fraction 0.3 with length 4 m: camera at 1.2 m.

## Alternatives

Cinemachine-style collider extensions push the camera along the line of sight or around obstacles and can fade occluders instead of moving. Some games keep the camera at full distance and make geometry between it and the player transparent.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: godotengine/godot (MIT), read at the pinned commits above. This card is the registry's own description of that code.

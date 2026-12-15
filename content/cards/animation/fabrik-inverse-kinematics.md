---
id: animation.fabrik-inverse-kinematics
title: FABRIK inverse kinematics
summary: Bend a chain of bones so its tip reaches a target by repeatedly dragging the joints along straight lines, tip to root and then root to tip, keeping every bone its own length.
domain: animation
tags:
  - inverse-kinematics
  - fabrik
  - ik
  - skeletal-animation
  - procedural-animation
status: draft
diagram:
  file: fabrik-inverse-kinematics.svg
  alt: Three panels showing one FABRIK iteration on a four-joint arm. In the first, the arm is in its starting pose and a target sits out of reach of the tip. In the backward pass, the tip is moved onto the target and each joint in turn is pulled along the line toward its child until the bone is the right length, which leaves the root out of place. In the forward pass, the root is put back at its fixed base and each joint is pulled along the line toward the next one, leaving the tip close to the target.
demo:
  id: fabrik
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/3d/fabr_ik_3d.cpp
    lines:
      - 33
      - 87
    sha256: 822de0d852e118dc3bd4872e0706f2fab815e2cf1a7e2b49a1572f6abffd547b
    licence: MIT
    note: One FABRIK iteration in Godot's FABRIK3D. Backward loop, tip to root - tip on the destination, each joint placed at bone length from its child. Forward loop - first joint back on its bone origin, each child at bone length from its parent. Axis locks and limits re-project each point.
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/3d/iterate_ik_3d.cpp
    lines:
      - 586
      - 615
    sha256: a12be4fc4758e4f6446bc82f758896f4621d1996ae665e8c05fbf0c6a5ee5e05
    licence: MIT
    note: The outer loop. Iterations repeat while the tip is further than the minimum distance from the target and the iteration cap is not reached; after each one the joint rotations are cached (with a per-iteration angle limit), and at the end the rotations are written to the real bones.
  - kind: code
    repo: godotengine/godot
    commit: f2547cfeeaad81e43a4537c58ee5b27f2eaa19d7
    path: scene/3d/skeleton_modifier_3d.cpp
    lines:
      - 270
      - 272
    sha256: a9ab5d39c629bea309fbe4e8bfed76c30db2eeaeb94e1d3d49a3693ebd1b154e
    licence: MIT
    note: The core step used by both passes. A point is moved onto the line from an origin through it, at exactly the given length from the origin.
  - kind: doc
    title: Andreas Aristidou and Joan Lasenby, FABRIK, A fast, iterative solver for the Inverse Kinematics problem (Graphical Models, 2011)
    url: https://doi.org/10.1016/j.gmod.2011.05.003
  - kind: doc
    title: Godot Engine documentation, FABRIK3D class reference
    url: https://docs.godotengine.org/en/stable/classes/class_fabrik3d.html
  - kind: doc
    title: Godot Engine documentation, IterateIK3D class reference (iteration defaults and limits)
    url: https://docs.godotengine.org/en/stable/classes/class_iterateik3d.html
related:
  - animation.ccd-inverse-kinematics
  - animation.linear-blend-skinning
  - animation.critically-damped-spring
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Bone lengths and the skeleton's hierarchy. FABRIK moves joints but keeps every length."
  - "The animation clips. IK runs as a final adjustment on the evaluated pose, not by editing clip data."
---

## Inputs and assumptions

A chain of joints (for example shoulder, elbow, wrist, or the segments of a tail or tentacle) with fixed bone lengths, a fixed root, and a target point for the tip. The solver works on joint positions; rotations for the skinned mesh are worked out from those positions afterwards.

## Reference mechanism

Aristidou and Lasenby's 2011 paper named the method Forward And Backward Reaching Inverse Kinematics. Instead of solving for joint angles, it moves joint positions along straight lines. In the backward pass the tip is placed on the target, then each joint working towards the root is moved onto the line between itself and the joint it was just pulled by, at exactly one bone length away. That leaves the root out of place, so the forward pass pins the root back on its base and does the same thing in the other direction. One backward and one forward pass make one iteration; repeating them pulls the tip closer to the target. In the cited Godot code, both passes use one small helper that returns origin plus the normalised direction to a point, times the bone length. The outer loop stops when the tip is within a minimum distance of the target or after a fixed number of iterations; the base class reference (IterateIK3D) lists defaults of 4 iterations, a minimum distance of 0.001 and a per-iteration rotation limit of about 2 degrees (0.0349 radians). Godot's documentation also notes that FABRIK suits simple chains without joint limits, that twist around the bone is carried over from the previous pose, and that targets close to the root tend to give zig-zag shapes.

## Data contract

In: joint positions p[0..n] (p[0] is the root), bone lengths d[i] = |p[i+1] - p[i]|, target t, tolerance, iteration cap. Out: new joint positions with every bone length unchanged and p[0] unchanged, plus the per-bone rotations that turn each bone's rest direction into its new direction.

## Implementation sequence

1. Store bone lengths once from the rest pose.
2. If the target is further than the sum of the lengths, point the chain straight at it and stop.
3. Backward pass: set p[n] = t; for i from n-1 down to 0, p[i] = p[i+1] + normalise(p[i] - p[i+1]) * d[i].
4. Forward pass: set p[0] back to the root; for i from 0 to n-1, p[i+1] = p[i] + normalise(p[i+1] - p[i]) * d[i].
5. Repeat 3 and 4 until |p[n] - t| is below the tolerance or the cap is hit.
6. Turn positions into rotations: for each bone, the rotation from its previous direction to its new one, keeping the old twist.
7. Optionally apply joint limits after each step by projecting the point back into the allowed cone or plane.

## Pitfalls and failure modes

Two joints in the same place make the direction undefined; skip zero-length bones, as the cited code does. Without limits elbows and knees can bend the wrong way; add a pole target or a hinge constraint. Limits applied inside the passes can stop the tip reaching the target (Godot's IterateIK3D notes say the same), and capping the rotation per iteration means a fast-moving target is reached over several frames rather than one. Starting each frame from the last frame's result is smooth but can drift; starting from the animated pose is repeatable.

## Performance notes

Each iteration is two passes of one subtraction, one normalise and one multiply-add per bone, so cost grows linearly with chain length and needs no matrices. No measured numbers were taken for this card.

## Test vectors

Chain at (0,0), (1,0), (2,0), lengths 1 and 1, target (1,1): one backward and one forward pass give exactly (0,0), (1,0), (1,1), an elbow bent at 90 degrees with both bones still length 1 (checked with a small script that follows the steps above). Target (5,0), out of reach: the chain stays straight along the x axis with the tip at (2,0). Target equal to the current tip: no joint moves.

## Alternatives

Cyclic coordinate descent (see the CCD IK card), which rotates one joint at a time. Analytic two-bone IK for arms and legs (exact and cheapest). Jacobian methods for many constraints and several targets at once. Full-body solvers that run FABRIK on several connected chains.

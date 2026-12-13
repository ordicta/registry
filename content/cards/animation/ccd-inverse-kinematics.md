---
id: animation.ccd-inverse-kinematics
title: CCD inverse kinematics for bone chains
summary: Bend a chain of bones so its tip reaches a target by turning one joint at a time, from the tip back to the root, and repeating.
domain: animation
tags:
  - inverse-kinematics
  - ccd
  - skeletal-animation
  - bones
  - procedural-animation
status: draft
diagram:
  file: ccd-inverse-kinematics.svg
  alt: "A three-bone arm from a root joint to a tip, and a target point. CCD works from the joint nearest the tip back to the root: at each joint, the direction to the tip and the direction to the target give an angle and axis, the joint turns by that angle, then the next joint up the chain is solved. A faded copy shows the arm after one pass with the tip close to the target."
demo:
  id: ccd
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/animation/CCDIKSolver.js
    lines:
      - 137
      - 251
    sha256: 1c922d33a91d4cd4d65dac152dea52274b6f114d1b8e61baf15e46f3be552cf7
    licence: MIT
    note: The CCD loop. For each link, rotates the bone so the direction to the effector turns onto the direction to the target, then applies axis and angle limits.
  - kind: doc
    title: three.js docs, CCDIKSolver
    url: https://threejs.org/docs/pages/CCDIKSolver.html
  - kind: doc
    title: CCD algorithm notes linked from the three.js source (archived)
    url: https://web.archive.org/web/20221206080850/https://sites.google.com/site/auraliusproject/ccd-algorithm
related:
  - physics.character-controller
  - physics.xpbd-distance-constraints
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

A skeleton: bones in a parent-child hierarchy, each with a local rotation. A chain to solve: the end bone (the "effector", such as a hand or foot), the list of bones that may turn (the "links", for example forearm, upper arm, shoulder) and a target position. Inverse kinematics (IK) means working out joint angles from where the tip should be, the reverse of normal ("forward") kinematics.

## Reference mechanism

Cyclic coordinate descent (CCD) solves one joint at a time. For a link, take two directions from that joint: towards the effector and towards the target. The angle between them is how far the joint must turn, and their cross product is the axis to turn around. Turn the joint by that rotation, so the tip swings onto the line towards the target, and move on to the next link. One pass goes through all links; several passes ("iterations") bring the tip closer.

In three.js `CCDIKSolver.updateOne`, the links are listed starting from the bone nearest the effector. For each link it reads the link's world position and rotation, takes both directions into the link's own space and normalises them, and gets the angle from their dot product (clamped to -1..1 before `acos`). Angles below 1e-5 radians are skipped to stop bones jittering. Optional `minAngle` and `maxAngle` clamp the size of each turn. The rotation is multiplied into the bone's local quaternion. Then joint limits are applied: `limitation` forces the rotation onto a single hinge axis (keeping its sign), and `rotationMin` / `rotationMax` clamp Euler angles, wrapped around the middle of the range so ranges that cross ±180° clamp correctly. The bone's world matrix is updated before the next link so later links see the new pose. A pass that turns nothing ends the loop early. With `blendFactor` below 1, the result is blended (slerped) with the pose from before the solve.

## Data contract

In: bone hierarchy with world matrices, effector index, target position, ordered link list with optional hinge axis and angle limits, iteration count. Out: updated local rotations of the link bones. The target is itself a bone in three.js, so animation or code can move it.

## Implementation sequence

1. Run the animation mixer (or any keyframe pose) first, then IK on top, so the clip does not overwrite the IK result.
2. For each iteration and each link from the tip to the root: compute world positions of link, effector and target.
3. Transform the two directions into the link's space; get the angle and axis; skip tiny angles.
4. Rotate the link; apply hinge and range limits; update world matrices for this link's subtree.
5. Stop after the set iterations or when nothing turned.
6. Optionally blend with the original pose.

## Pitfalls and failure modes

CCD turns the joints near the tip most, so chains can curl tightly at the end and look unnatural without limits. Targets out of reach leave the chain pointing straight at the target. A target lying exactly behind a joint gives a zero cross product, so the axis is undefined. Clamping Euler angles can snap when a joint passes through the wrap-around point, which is why three.js wraps them around the range centre first. Updating the world matrix of every bone after every link is the main cost.

## Performance notes

Cost is iterations times links times one matrix update of the affected subtree. three.js documents that a smaller iteration count is faster but less precise. No measured numbers were taken for this card.

## Test vectors

2D, two links of length 1 lying along +x from the origin (tip at (2, 0)), target (0, 2). First step, joint at (1, 0): the tip direction is (1, 0) and the target direction is (-1, 2), so it turns 116.57° and the tip moves to (0.553, 0.894). Second step, root: it turns 31.72° and the tip lands on the line to the target at (0, 1.051). The target is 2 away, exactly the chain's full length, so further passes slowly straighten the chain towards it.

## Alternatives

Analytic two-bone IK (law of cosines): exact and cheap for arms and legs, but only for two bones. FABRIK (forward and backward reaching IK): moves joint positions along lines instead of rotating, converges quickly and spreads the bend more evenly. Jacobian-based solvers: handle many goals at once but cost more per step. Full-body IK systems combine these with balance constraints.

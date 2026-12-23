---
id: ai.steering-behaviours
title: Steering behaviours (seek, arrive, pursue, wander)
summary: Move characters with a small capped push each frame, desired velocity minus current velocity, so seeking, arriving, chasing and wandering look natural and combine by adding forces.
domain: ai
tags:
  - steering
  - movement
  - agents
  - pursuit
  - autonomous-characters
status: draft
diagram:
  file: steering-behaviours.svg
  alt: "Left, a vehicle with its current velocity arrow and a target; the desired velocity points at the target at full speed, and the steering force is the arrow from the tip of the current velocity to the tip of the desired one. Middle, three small panels: arrive slowing inside a radius, pursuit aiming at the evader's predicted position, and wander steering towards a point jittering on a circle ahead. Right, Yuka's steps: each behaviour's force, weighted, added until the maximum force is used, then force over mass, speed clamp and move."
demo:
  id: steering
  animated: true
references:
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/steering/behaviors/SeekBehavior.js
    lines:
      - 39
      - 57
    sha256: e2ea6bb1d3580b6d7259cb6cce48c8a03300fd669f9f12c6bd163f94e3fbeccf
    licence: MIT
    note: Seek - desired velocity is the direction to the target at maximum speed; the steering force is desired minus current velocity.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/steering/behaviors/ArriveBehavior.js
    lines:
      - 57
      - 90
    sha256: cc68357660f486e87c862fbe2fba7df851be1a340618bc6f26756b0b43220d95
    licence: MIT
    note: Arrive - desired speed is distance divided by a deceleration factor, capped at maximum speed, and zero inside the tolerance, so the agent slows as it gets close.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/steering/behaviors/PursuitBehavior.js
    lines:
      - 57
      - 105
    sha256: 7246e27da534fb55e8b228389f76d6c7575c5a3705937d98608ab72aec897bbd
    licence: MIT
    note: Pursuit - seek the evader directly if it is ahead and facing us, otherwise seek where it will be after distance / (our max speed + its speed) seconds.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/steering/behaviors/WanderBehavior.js
    lines:
      - 64
      - 103
    sha256: e17344ebc547c0431042f1f885e4e4e6dd48cfff57d8e297b775d86514447bc1
    licence: MIT
    note: Wander - nudge a point on a circle by a random jitter scaled by frame time, push it back onto the circle, place the circle ahead of the agent and steer towards it.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/steering/SteeringManager.js
    lines:
      - 116
      - 178
    sha256: 4de0326343330f1a8f2d5a3096293acf3514f0b313fbb2011514936ed17715a5
    licence: MIT
    note: Combining - weighted behaviour forces are added in list order until the agent's maximum force is used up; the last one is shortened to fit.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/steering/Vehicle.js
    lines:
      - 66
      - 107
    sha256: 9c164ce10c345be080e9cae3a9e9c21321cc209b7497c97146cd7b8fbdcc99cc
    licence: MIT
    note: The vehicle step - acceleration = force / mass, velocity += acceleration x dt, clamp to maximum speed, face the direction of travel, move.
  - kind: doc
    title: Reynolds, Steering Behaviors For Autonomous Characters (Game Developers Conference 1999)
    url: https://www.red3d.com/cwr/steer/gdc99/
  - kind: doc
    title: Reynolds, Steering Behaviors (overview page with demos)
    url: https://www.red3d.com/cwr/steer/
implementations:
  - id: gdquest-godot-steering-ai-framework
    variant: GDQuest steering AI framework
    repo: GDQuest/godot-steering-ai-framework
    commit: 9d7cf0deff805d8f2a5316c33f3c85cffa3376a7
    tech: GDScript, Godot
    licence: MIT
    summary: "The GDQuest framework gives Godot agents steering behaviours that output an acceleration. Its arrive behaviour stops inside an arrival tolerance and slows down inside a deceleration radius. Behaviours combine by weighted blending, clamped to the maximum acceleration, or by priority, which takes the first behaviour with a non-trivial output."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: GDQuest/godot-steering-ai-framework
        commit: 9d7cf0deff805d8f2a5316c33f3c85cffa3376a7
        path: godot/addons/com.gdquest.godot-steering-ai-framework/Behaviors/GSAIArrive.gd
        lines:
          - 23
          - 40
        sha256: e9fa9f5b70e5e282439ac3f43e0082e4083f66552faf94ca4fadc3e4bcd27ae6
        licence: MIT
        note: GSAIArrive acceleration
      - kind: code
        repo: GDQuest/godot-steering-ai-framework
        commit: 9d7cf0deff805d8f2a5316c33f3c85cffa3376a7
        path: godot/addons/com.gdquest.godot-steering-ai-framework/Behaviors/GSAIBlend.gd
        lines:
          - 36
          - 48
        sha256: fbd9cd84169819836c430ad4038889dc1feb6065d2f69646fabad18d8303f81b
        licence: MIT
        note: GSAIBlend weighted sum
      - kind: code
        repo: GDQuest/godot-steering-ai-framework
        commit: 9d7cf0deff805d8f2a5316c33f3c85cffa3376a7
        path: godot/addons/com.gdquest.godot-steering-ai-framework/Behaviors/GSAIPriority.gd
        lines:
          - 35
          - 49
        sha256: 97b979f326d9b241b40a7996c99895bf95b2ee6b92bb41e2084b22039624e3c5
        licence: MIT
        note: GSAIPriority first non-zero behaviour
related:
  - ai.boids-flocking
  - ai.orca-collision-avoidance
  - ai.flow-field-pathfinding
  - ai.navmesh-pathfinding
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "Route planning. Steering heads for the points it is given and does not find a way round walls."
  - "The order of the behaviours. Forces are added in that order until the force limit is used up, so reordering changes which one wins."
---

## Inputs and assumptions

Characters that move themselves around a world: a guard walking to a post, a dog chasing a ball, birds, cars, fish. Each one is treated as a simple "vehicle" with a position, a velocity, a mass, a maximum speed and a maximum force (how hard it can push to change direction). Something higher up has already decided what the character wants (go there, chase that, run away); steering is the layer that turns that wish into smooth movement each frame. Pathfinding, if any, supplies the points to head for; steering does not plan around walls on its own.

## Reference mechanism

Craig Reynolds described a family of simple rules at GDC 1999 that all work the same way. Each behaviour works out a desired velocity, where the character would like to be heading and how fast, and returns a steering force equal to desired velocity minus current velocity. Applying that force bends the current motion towards the wish without instant turns, because the force is limited and the character has mass. Seek wants full speed straight at the target, so it overshoots and circles. Arrive scales the desired speed down with distance, so the character slows and stops on the target. Pursuit seeks a predicted future position of a moving target instead of where it is now. Flee and evade are the opposites. Wander keeps a point on a circle in front of the character and nudges it randomly each frame, giving smooth, aimless turns instead of jitter. Behaviours combine by adding their forces with weights.

Yuka, an open-source game AI library for JavaScript, follows this closely. Seek sets the desired velocity to the normalised direction times maximum speed. Arrive divides the distance by a deceleration factor to get the desired speed, caps it at maximum speed and stops inside a tolerance. Pursuit seeks straight at the evader when the evader is ahead and facing back (directions more than about 162 degrees apart); otherwise it predicts the evader's position after distance divided by the sum of both speeds, times a tuning factor. Wander adds a random jitter scaled by the frame time to a point on its circle, pushes the point back onto the circle, moves the circle ahead of the character in its local space and seeks towards it. The steering manager visits behaviours in the order they were added, multiplies each force by its weight, and adds them until the maximum force is used up, shortening the last one to fit, so the behaviours listed first win when they disagree. The vehicle then divides the force by its mass, adds it to the velocity, clamps the speed, turns to face the direction of travel and moves.

## Data contract

Vehicle: position, velocity, mass, maxSpeed, maxForce, orientation. Behaviour in: vehicle, its own parameters (target, deceleration, evader, wander radius, distance and jitter, weight), frame time. Behaviour out: a force vector. Manager out: the summed, force-capped steering force. Step: v += (F / m) dt; if |v| > maxSpeed then v = maxSpeed x v / |v|; p += v dt.

## Implementation sequence

1. Give each moving thing position, velocity, mass, maximum speed and maximum force.
2. Write seek: force = normalise(target - position) x maxSpeed - velocity.
3. Write arrive with a deceleration factor and stopping tolerance.
4. Add pursuit and evade with the look-ahead prediction, and wander with a jittered circle.
5. Combine with weights in priority order, capping the total at maxForce.
6. Integrate with a fixed time step, clamp speed, and face the direction of travel.
7. Feed in path points or flow-field directions for longer journeys, and add separation or avoidance for crowds.

## Pitfalls and failure modes

Seek alone orbits the target forever because it always wants full speed; use arrive for stopping. Behaviours can cancel out (seek into a wall while avoiding it) and leave the character stuck; order and weights need tuning, and priority order matters with Yuka's force budget. Steering is local: it does not know about walls beyond what an avoidance behaviour sees, so it needs pathfinding for real navigation. Wander depends on the frame time, so a variable time step changes its look; Yuka scales the jitter by delta for that reason. Prediction overshoots targets that change direction often. Large time steps make characters wobble round their targets.

## Performance notes

A few vector operations per behaviour per character per frame, so thousands of characters are cheap. Behaviours that look at neighbours (separation, alignment, cohesion) need a spatial grid or tree to avoid checking every pair. No timings were taken for this card.

## Test vectors

Worked from the cited Yuka lines on 14 Dec 2026, in 2D. Seek: position (0, 0), velocity (1, 0), max speed 2, target (0, 10) gives force (-1, 2). Arrive: target (6, 0) from rest, deceleration 3, max speed 5: desired speed 2, force (2, 0); from 30 units away the speed caps at 5, force (5, 0). Pursuit: pursuer at (0, 0) moving (4, 0) at max speed 4, evader at (10, 0) moving (0, 1): look-ahead 10 / 5 = 2 seconds, predicted position (10, 2), force about (-0.078, 0.784). Force budget: max force 3, a first force (2, 0) and a second (0, 3) add up to (2, 1) because the second is shortened to length 1.

## Alternatives

Boids flocking, which is three neighbour-based steering behaviours together. Reciprocal velocity obstacles (ORCA) for crowds that must not collide. Flow fields for large groups heading to one goal. Animation-driven movement (root motion) when the feet must match the ground exactly.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/), for the extra implementation listed on this card: GDQuest steering AI framework (GDQuest/godot-steering-ai-framework, MIT). The source is the upstream code, read at the pinned commit in that entry. This card is the registry's own description of that code.

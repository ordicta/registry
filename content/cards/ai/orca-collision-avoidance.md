---
id: ai.orca-collision-avoidance
title: ORCA reciprocal collision avoidance
summary: Let crowds of agents steer past each other without talking. Each agent turns every nearby agent into a straight-line limit on its next velocity, takes half the avoiding, and picks the allowed velocity closest to the one it wants.
domain: ai
tags:
  - crowd-simulation
  - collision-avoidance
  - velocity-obstacles
  - local-steering
  - linear-programming
status: draft
diagram:
  file: orca-collision-avoidance.svg
  alt: Left, agents A and B on a collision course. Right, a velocity plot for A. A grey cone holds the relative velocities that would make them touch within the time horizon, with a rounded tip at the combined radius divided by the horizon. The current relative velocity is inside it, and an arrow u runs to the nearest point on its edge. A line through A's velocity plus half of u, at right angles to u, bounds the shaded half-plane A may use; a max-speed circle and A's preferred velocity show the new velocity as the nearest allowed point.
demo:
  id: orca
  animated: true
references:
  - kind: code
    repo: snape/RVO2
    commit: 5a88a79f7891ccc0b0361cc0cd466a91e23fd7b2
    path: src/Agent.cc
    lines:
      - 541
      - 609
    sha256: 4032fb9cdff637833706283edfe31ee543b5dce28f0db3c6ac1bb182e44e0c7c
    licence: Apache-2.0
    note: One ORCA line per neighbour. If the pair is apart, push the relative velocity to the nearest edge of the truncated cone (front circle or one of the two legs); if they overlap, use a cut-off circle for one time step. The line passes through the velocity plus half the push u.
  - kind: code
    repo: snape/RVO2
    commit: 5a88a79f7891ccc0b0361cc0cd466a91e23fd7b2
    path: src/Agent.cc
    lines:
      - 611
      - 616
    sha256: f7310256274d1ea2253beebd35690ef257dc7e0d3edaf0d9950bc10f4a4bc4b6
    licence: Apache-2.0
    note: Solve for the velocity closest to the preferred one inside the max-speed circle and all half-planes; if that fails, fall back to the least-bad velocity.
  - kind: code
    repo: snape/RVO2
    commit: 5a88a79f7891ccc0b0361cc0cd466a91e23fd7b2
    path: src/Agent.cc
    lines:
      - 146
      - 177
    sha256: ddd5e9c9b8d90935c7b91650d3adfa45f40f3621c6c2b883e756a5f9fcdea473
    licence: Apache-2.0
    note: The 2D linear program, added one line at a time. Start from the preferred velocity clamped to max speed; whenever the current answer breaks a new line, move it onto that line.
  - kind: code
    repo: snape/RVO2
    commit: 5a88a79f7891ccc0b0361cc0cd466a91e23fd7b2
    path: src/Agent.cc
    lines:
      - 63
      - 132
    sha256: b8d45ab2c726030747266415e7de58519719ef18c4ee7814a8843faf21503ada
    licence: Apache-2.0
    note: Moving onto one line. Cut the line by the speed circle, shrink that interval by every earlier line, and take the point on it nearest the preferred velocity; report failure if the interval is empty.
  - kind: code
    repo: snape/RVO2
    commit: 5a88a79f7891ccc0b0361cc0cd466a91e23fd7b2
    path: src/Agent.cc
    lines:
      - 189
      - 242
    sha256: 9273a9f0e3ba13b5b5db94e474c58bd460441c90cc6dbb4834ae88a8cee09d2b
    licence: Apache-2.0
    note: Fallback when the half-planes do not overlap. Obstacle lines stay hard; agent lines are relaxed together so the chosen velocity breaks the worst one by as little as possible.
  - kind: code
    repo: snape/RVO2
    commit: 5a88a79f7891ccc0b0361cc0cd466a91e23fd7b2
    path: src/Agent.cc
    lines:
      - 675
      - 678
    sha256: 01cea8252c3906b0715d1f32646ebbe254530c69ce4b1fc698cf3704c047f53f
    licence: Apache-2.0
    note: After every agent has picked a new velocity, each one adopts it and moves by velocity times the time step.
  - kind: doc
    title: van den Berg, Guy, Lin and Manocha, Reciprocal n-body Collision Avoidance (Robotics Research, 14th International Symposium ISRR, Springer Tracts in Advanced Robotics vol. 70, 2011)
    url: https://gamma.cs.unc.edu/ORCA/publications/ORCA.pdf
  - kind: doc
    title: UNC GAMMA, Optimal Reciprocal Collision Avoidance (project page)
    url: https://gamma.cs.unc.edu/ORCA/
  - kind: doc
    title: UNC GAMMA, RVO2 Library (documentation and history)
    url: https://gamma.cs.unc.edu/RVO2/
related:
  - ai.boids-flocking
  - ai.flow-field-pathfinding
  - ai.navmesh-pathfinding
  - physics.spatial-hash-grid
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Pathfinding and preferred velocities. ORCA only adjusts each agent's next velocity around its neighbours."
  - "The physics engine's collision response, which still handles contact with level geometry."
---

## Inputs and assumptions

Agents are discs moving on a flat plane. Each has a position, a current velocity, a radius, a top speed and a preferred velocity (where it wants to go this step, usually from a path planner or flow field). Two time horizons say how far ahead to look for other agents and for static obstacles. Every agent can see the positions and current velocities of its neighbours, and every agent runs the same rule; there is no messaging between them.

## Reference mechanism

The paper starts from the velocity obstacle: for agents A and B, the set of relative velocities that would make them touch within time tau. For discs it is a cone pointing from A towards B, cut off at the front by a circle of radius (rA + rB) / tau. ORCA (optimal reciprocal collision avoidance) finds u, the smallest change to the relative velocity that leaves the cone, and asks each agent to make half of that change. That gives A a half-plane of allowed velocities: everything on the far side of the line through A's velocity plus u/2, at right angles to u. B gets the mirror-image half-plane. If both pick velocities inside their half-planes, the pair stays apart for at least tau. With many neighbours, A intersects all its half-planes with a max-speed circle and picks the point nearest its preferred velocity, a small linear program that runs in expected linear time in the number of constraints. Neighbours further than (vA max + vB max) times tau cannot reach A in time and are left out; the paper finds near neighbours with a kD-tree. When agents are packed so tightly that the half-planes do not overlap, the paper picks the "safest possible" velocity with a three-dimensional linear program that breaks the constraints as little as possible.

RVO2, the authors' C++ library, follows the paper closely. computeNewVelocity builds one line per neighbour: if the agents are apart it projects the relative velocity onto the nearer part of the truncated cone (the front circle or one of the two straight legs); if they already overlap it projects onto a cut-off circle for a single time step, aiming to separate them within that step. The line point is the agent's velocity plus half the projection. linearProgram2 adds lines one by one and calls linearProgram1 whenever the current answer breaks a line, which clips that line to the speed circle and to the earlier lines and takes the nearest point. If that fails, linearProgram3 keeps obstacle lines hard and picks the velocity that breaks the worst agent line by the least. Static obstacles are polygons and get their own lines first, with their own time horizon. update then applies the new velocity for one time step. The RVO2 page says the library was licensed for the game Warhammer 40,000: Space Marine.

## Data contract

In per agent: position, velocity, radius, max speed, preferred velocity, neighbour distance, max neighbours, time horizon for agents and for obstacles; a list of obstacle polygons; a time step. Out per agent: a new velocity, then a new position. The neighbour query (kD-tree or grid) is part of the data the solver needs, not of the output.

## Implementation sequence

1. Each frame, set every agent's preferred velocity from its goal, capped at top speed.
2. Find neighbours within the neighbour distance, closest first, up to a maximum count.
3. For each neighbour build an ORCA line: work out u from the truncated cone (or the one-step circle if overlapping), then the line through velocity + u/2.
4. Solve the 2D linear program for the allowed velocity closest to the preferred one inside the speed circle.
5. If it is infeasible, run the fallback that minimises the worst violation.
6. Only after every agent has a new velocity, move them all; computing and applying in one pass breaks the symmetry the method relies on.

## Pitfalls and failure modes

Perfect symmetry stalls. In the RVO2 run below, two agents meeting exactly head-on slow down and stop face to face, because neither side of the cone is closer. Tiny random offsets in preferred velocity, or a consistent side preference, break the tie. ORCA only looks one velocity choice ahead, so agents can still get stuck in dense crowds or at narrow doors, and it does not plan around obstacles; it needs a global path. With a finite time step, agents can still overlap slightly (the eight-agent run below gets 1.8 percent inside the combined radius). Very short time horizons make agents swerve late and hard; very long ones make them timid. Agents that do not run ORCA (the player, scripted characters) do not take their half, so treat them as obstacles or give them full responsibility. The paper assumes holonomic agents (able to move in any direction at any moment); cars and other turning-limited agents need extra constraints.

## Performance notes

The paper reports 5,000 agents taking 8 ms per step on eight cores in its circle scenario and 15.6 ms in an office evacuation, on 2.66 GHz Intel Xeon cores. Each agent is independent, so the per-agent step parallelises with no locks once neighbour lists are built. Cost per agent grows with the neighbour cap, not with crowd size. No timings were taken for this card.

## Test vectors

RVO2 at the cited commit, built with clang and run on 14 Dec 2026, time step 0.25 s, time horizon 2 s, radius 0.5, max speed 1, preferred velocity straight at the other agent. A at (-3, 0) and B at (3, 0): the first new velocities are (1, 0) and (-1, 0) (nothing to avoid yet); after 80 steps both have stopped with centres 1.0001 apart, A at (-0.5, 0). Move B to (3, 0.05): they pass, A sidesteps by at most 0.477 and is at (16.694, -0.477) after 80 steps, closest centre distance 1.0105. Eight agents of radius 1.5 and max speed 2 on a circle of radius 20, time horizon 10, each heading for the opposite point: all arrive within 1 unit after 106 steps (26.5 s), closest centre distance 2.9467 against a combined radius of 3.

## Alternatives

Reynolds steering and flocking with separation forces, which are cheaper but give no guarantee. The original reciprocal velocity obstacles (RVO), which ORCA replaced. Flow fields for very large crowds sharing a goal. Social-force models for pedestrian research. Navigation-mesh crowd systems that add their own local avoidance on top of paths.

---
id: ai.boids-flocking
title: Boids flocking (separation, alignment, cohesion)
summary: Make a crowd of birds, fish or creatures move as a flock by giving each one three simple rules about its nearby neighbours.
domain: ai
tags:
  - flocking
  - steering
  - crowds
  - emergent-behaviour
  - gpgpu
status: draft
diagram:
  file: boids-flocking.svg
  alt: One boid with three rings around it. Inside the inner ring neighbours push it away (separation); in the middle ring it turns to match their heading (alignment); in the outer ring it is pulled towards them (cohesion). Neighbours beyond the outer ring are ignored. A small panel shows the three steering vectors adding up to a new velocity that is then clamped to a speed limit.
demo:
  id: boids
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/webgl_gpgpu_birds.html
    lines:
      - 153
      - 212
    sha256: a1b4806794b1934caa2ddec5e930e7db4fbb9ba820f8b78e7102bfc89e2c2287
    licence: MIT
    note: GPU velocity update. Every bird reads every other bird; by distance it is pushed away, turned to match heading, or pulled closer, then its speed is clamped.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/webgl_gpgpu_birds.html
    lines:
      - 96
      - 99
    sha256: 81a8908e6c0493bf75d1d2b865d5120375de97e4d63a0242658001f4c8b9aa6c
    licence: MIT
    note: The three distances add up to the neighbourhood radius and set where each rule's zone starts and ends.
  - kind: doc
    title: Reynolds, Flocks, Herds, and Schools - A Distributed Behavioral Model (SIGGRAPH 1987)
    url: https://www.red3d.com/cwr/papers/1987/boids.html
  - kind: doc
    title: Reynolds, Boids (background and update)
    url: https://www.red3d.com/cwr/boids/
related:
  - ai.behaviour-trees
  - ai.navmesh-pathfinding
  - physics.dynamic-aabb-tree
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The physics and collision system. Flocking only produces velocities; collision response stays where it is."
  - "Rendering and animation of each creature, which read the new positions without changing how they draw."
---

## Inputs and assumptions

A set of agents ("boids") with a position and velocity each, a neighbourhood radius, rule weights, and a speed limit. Used for birds, fish, bats, swarms of small enemies and ambient wildlife, where scripting each path by hand would be impossible. Reynolds' 1987 paper describes the flock as an elaboration of a particle system, with the simulated birds being the particles.

## Reference mechanism

Each boid only looks at flockmates near it and applies three steering rules, which Reynolds' boids page names: separation (steer to avoid crowding local flockmates), alignment (steer towards their average heading) and cohesion (steer towards their average position). No boid knows about the flock as a whole; the flock shape emerges from these local rules.

The cited three.js example runs this on the GPU. Bird positions and velocities are stored in textures, and a fragment shader computes each bird's new velocity. Instead of weighting three rules everywhere, it splits the neighbourhood into zones. The radius is the sum of the separation, alignment and cohesion distances. For each other bird it computes percent = distance squared / radius squared and compares it with thresholds made from the distances: below the separation threshold it pushes away, with force growing sharply as the gap closes; in the middle band it adds the neighbour's normalised velocity with a smooth cosine weight; in the outer band it pulls towards the neighbour. A weak pull to the centre of the world keeps the flock on screen, and the speed is clamped to a limit at the end.

## Data contract

In: positions, velocities, rule distances or weights, speed limit, time step. Out: new velocities, then positions = positions + velocity * dt. Double-buffer so every boid reads the same previous state.

## Implementation sequence

1. Store positions and velocities in two buffers (read and write).
2. For each boid, gather neighbours within the radius (all pairs for small flocks, a uniform grid or spatial hash for big ones).
3. Add up separation, alignment and cohesion steering, plus goals and obstacle avoidance.
4. Clamp speed (and turn rate if you want birds, not insects), integrate position, swap buffers.

## Pitfalls and failure modes

The all-pairs loop in the cited shader reads every bird for every bird, so cost grows with the square of the count; use a grid above a few thousand. Separation that grows without bound as distance shrinks can explode when two boids overlap; the example skips pairs closer than 0.0001. The example compares a squared distance ratio with thresholds made from plain distance ratios, so the zone edges are not exactly at the named distances; tune by eye. Updating boids in place, so later boids see earlier boids' new state, makes the result depend on loop order.

## Performance notes

O(N^2) as written, O(N) per frame with a neighbour grid. The GPU version updates all birds in parallel from textures. No measured numbers were taken for this card.

## Test vectors

Two boids 1 unit apart, both still, separation distance 2: after one step their velocities point directly away from each other with equal size. A single boid has no neighbours: only goal forces and the speed clamp act on it.

## Alternatives

Flow fields for large crowds heading to a shared goal. Reciprocal velocity obstacles (RVO, ORCA) for crowds that must not collide. Hand-authored splines for a few hero birds.

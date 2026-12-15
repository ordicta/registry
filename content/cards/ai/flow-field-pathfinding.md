---
id: ai.flow-field-pathfinding
title: Flow field pathfinding
summary: Work out once, for every square of the map, which way leads to the goal, so hundreds of units heading to the same place just read an arrow under their feet instead of each planning its own path.
domain: ai
tags:
  - flow-field
  - pathfinding
  - dijkstra-map
  - crowds
  - rts
  - tower-defense
status: draft
diagram:
  file: flow-field-pathfinding.svg
  alt: Three grids side by side. The cost field marks walls and slow ground such as swamp. The integration field shows the cost to reach the goal from each square, spreading outwards from the goal like a ripple and flowing around the walls. The flow field shows an arrow in each square pointing to its cheapest neighbour, so arrows bend around the walls towards the goal. Several units sit on the flow field and simply follow the arrows.
demo:
  id: flowfield
  animated: true
references:
  - kind: code
    repo: danjm-dev/flow-field-pathfinding
    commit: bf8ffbd72111a8d23548759d33fd2456397417ed
    path: FlowField/Assets/Scenes/Scripts/DijkstraGrid.cs
    lines:
      - 8
      - 36
    sha256: a4656a405a695448a22c918799b556af433b88a2747cea7a4494bd33aa0f00e4
    licence: MIT
    note: Builds the distance field by flood fill from the goal. The goal gets 0; a growing list is walked in order and each unvisited straight neighbour gets the current distance plus 1 and is appended, so every reachable square is visited once (breadth-first search).
  - kind: code
    repo: danjm-dev/flow-field-pathfinding
    commit: bf8ffbd72111a8d23548759d33fd2456397417ed
    path: FlowField/Assets/Scenes/Scripts/FlowFieldGrid.cs
    lines:
      - 7
      - 41
    sha256: 5e056bf92d92f6602b5a5cdc8be76224c289e8dcd7b21e0d4ef16300268434a6
    licence: MIT
    note: Turns distances into directions. For every square that is not a wall it looks at its valid neighbours, including diagonals only when both adjacent straight squares are open, and stores the direction to the neighbour with the lowest distance.
  - kind: doc
    title: Elijah Emerson, Crowd Pathfinding and Steering Using Flow Field Tiles (Game AI Pro, chapter 23, free PDF)
    url: https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter23_Crowd_Pathfinding_and_Steering_Using_Flow_Field_Tiles.pdf
  - kind: doc
    title: Amit Patel, Flow Field Pathfinding for Tower Defense (Red Blob Games)
    url: https://www.redblobgames.com/pathfinding/tower-defense/
related:
  - ai.navmesh-pathfinding
  - ai.boids-flocking
  - ai.utility-ai
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The map's own walkability and cost data. The flow field is built from it and never writes back to it."
  - "How units move and collide once they have a direction. They read one arrow per square; their movement code keeps its own rules."
---

## Inputs and assumptions

A grid over the walkable world, a cost for entering each square (walls blocked), and one goal shared by many units, such as the base in a tower defence game or a rally point in a strategy game. Works best when many units share a destination.

## Reference mechanism

Patel's Red Blob Games article frames the problem: when many enemies head to one place, running A star for each is wasteful, so run one search outwards from the goal that gives the shortest path from every square at once; breadth-first search ("flood fill") is enough when every step costs the same, and Dijkstra's algorithm handles different costs. Emerson's Game AI Pro chapter describes how this was built for Supreme Commander 2, where units used to follow one-way A star paths and stopped when they collided. It uses three fields per 10 x 10 metre sector of 1 x 1 metre squares: a cost field (8 bits, 255 means wall, 1 to 254 is the cost of crossing), an integration field holding the total cost to the goal, and a flow field holding a direction per square. Path requests first run A star over a graph of "portals" between sectors, then build flow tiles only for sectors on that route, and tiles are cached and shared between requests. The integration grows outward from the goal like a ripple on water; a line-of-sight pass first marks squares that can see the goal so units there steer straight at it, which avoids diamond-shaped flows near the goal. The cited Unity project shows the core in its simplest form: a breadth-first flood fill from the goal writes step counts, then each open square stores the direction to its lowest-count neighbour, with diagonals only allowed when both side squares are open so units do not cut corners.

## Data contract

In: grid width and height, cost per square (or a blocked flag), goal square(s). Out: an integration field (cost to goal per square; unreachable squares marked) and a flow field (one direction per square, or none for walls and unreachable squares). Units sample the direction under them (optionally blended between nearby squares) and add their own steering.

## Implementation sequence

1. Build or load the cost field; mark walls.
2. Integrate from the goal: breadth-first for equal costs, or a Dijkstra-style priority queue for weighted costs, writing the cost to goal per square.
3. For each square, store the direction to its cheapest neighbour; allow diagonals only when both side squares are open.
4. Each tick, units look up the direction under them and steer along it, mixed with separation so they do not overlap.
5. When a wall changes, rebuild only the affected area (Emerson marks sectors dirty and rebuilds on a time-sliced queue).
6. For big maps, split into sectors with portals and build flow tiles only along the route.

## Pitfalls and failure modes

Four-neighbour integration gives diamond-shaped, zig-zagging flow in open areas; use eight neighbours, a line-of-sight pass near the goal, or smooth the directions. Squares cut off from the goal get no direction; give units there a fallback. Letting diagonals cut wall corners makes units clip walls. One field serves one goal, so many different goals means many fields; cache and share them. Units following the same arrows bunch into lines, so add separation and a little randomness. Emerson warns that wave fronts which keep re-entering already integrated areas for tiny savings waste time.

## Performance notes

Building a field touches each reachable square a small number of times (once for breadth-first search), then each unit's lookup is constant time however many units there are. Emerson reports that roughly 50 to 70 percent of pathable space in Supreme Commander 2 was clear, so those sectors shared one static all-ones cost field instead of storing their own. No measured timings were taken for this card.

## Test vectors

A 5 x 1 corridor with the goal at the left end: distances are 0, 1, 2, 3, 4 and every arrow points left. An open 3 x 3 grid with the goal in the centre: the four edge squares have distance 1 and point straight at the centre; the corners have distance 2. A square walled off on all four sides keeps no direction.

## Alternatives

Per-unit A star on a grid or navmesh (see the navmesh pathfinding card) when units go to different places. Hierarchical pathfinding to cut search size on big maps. Continuum crowds, which fold crowd density into the cost and solve for flow and avoidance together. Boids-style steering (see its card) layered on top for local movement.

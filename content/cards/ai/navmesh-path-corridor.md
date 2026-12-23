---
id: ai.navmesh-path-corridor
title: Navmesh path corridor for moving agents
summary: Keep an agent's route as a list of navmesh polygons and update it each frame as the agent moves; merge the polygons it slid into at the front, take visible shortcuts with a short ray, and steer at the next few corners.
domain: ai
tags:
  - navmesh
  - pathfinding
  - crowds
  - steering
  - path-following
status: draft
diagram:
  file: navmesh-path-corridor.svg
  alt: "Left, a navmesh of polygons with a highlighted corridor from the agent to the goal. The agent has been pushed into a polygon just off the corridor, and that polygon is added to the front of the list. A dashed ray towards a point further ahead crosses only walkable polygons, so the start of the corridor is replaced by that run. Orange dots mark the next corners. Right, the Detour steps: move along the surface, merge visited polygons, raycast shortcut, small re-plan, find corners, stop at an off-mesh link."
demo:
  id: corridor
  animated: true
references:
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: DetourCrowd/Source/DetourPathCorridor.cpp
    lines:
      - 439
      - 462
    sha256: 9d7242ef3025e422e2e3f310c19261121c0e8c0d3ff850d4e57fee891cf23474
    licence: Zlib
    note: movePosition - slide the agent from its current position towards the requested one along the navmesh surface (collecting up to 16 visited polygons), merge those into the start of the corridor, then snap the height to the new first polygon.
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: DetourCrowd/Source/DetourPathCorridor.cpp
    lines:
      - 27
      - 70
    sha256: b3a59a9a5ea51cf4acba82797829a5ee8185b88b00344de317fe954e4f575958
    licence: Zlib
    note: dtMergeCorridorStartMoved - find the furthest corridor polygon that also appears in the visited list, drop the corridor up to it, and put the visited polygons from that point (newest first) in front of what remains, clamped to the buffer size.
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: DetourCrowd/Source/DetourPathCorridor.cpp
    lines:
      - 310
      - 341
    sha256: 83e22dcf474b5744edb23c4dcb4dd098627e0288263f54528d8b861a82a6fdf7
    licence: Zlib
    note: optimizePathVisibility - cast a navmesh ray from the agent towards a point ahead, stretched to the optimisation range; if it reaches nearly all the way (t above 0.99) through more than one polygon, splice that polygon run in as a shortcut.
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: DetourCrowd/Source/DetourPathCorridor.cpp
    lines:
      - 353
      - 378
    sha256: 0fca8450a717834b0ad25370aabe6571ebac6ff19e111ae30f84f4535057973e
    licence: Zlib
    note: optimizePathTopology - run a small, capped (32 iterations) sliced A* from the first to the last corridor polygon and splice in the partial result, fixing detours the raycast cannot see.
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: DetourCrowd/Source/DetourPathCorridor.cpp
    lines:
      - 251
      - 290
    sha256: ae47f2eedfa233a5dc7a79c2f1c8be03cf23c8ee4b442217dd1eec798bb5fb3e
    licence: Zlib
    note: findCorners - string-pull the corridor into at most a few corner points, drop leading corners closer than 0.01 units unless they start an off-mesh link, and stop the list at the first off-mesh link.
  - kind: doc
    title: Recast Navigation API documentation, dtPathCorridor
    url: https://recastnav.com/classdtPathCorridor.html
related:
  - ai.navmesh-pathfinding
  - ai.navmesh-building
  - ai.navmesh-tile-cache-obstacles
  - ai.orca-collision-avoidance
  - ai.steering-behaviours
  - ai.flow-field-pathfinding
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The navmesh. The corridor stores references to its polygons and queries it, but never edits it."
  - "The choice of goal. The corridor follows a target it is given and does not decide where the agent should go."
---

## Inputs and assumptions

A navigation mesh (walkable floor split into convex polygons), a path already found as a list of polygons from the agent's polygon to the goal's, the agent's position and the target position, and a navmesh query object that can slide along the surface, cast rays over the mesh and run A*. Real agents never follow the planned line exactly: steering, avoidance and collisions push them aside, and the target may move. Detour's crowd system handles this with a path corridor per agent.

## Reference mechanism

The corridor holds the agent's position, the target position and the polygon list. Each frame, after steering picks a desired new position, the corridor slides the agent towards it along the navmesh surface, which keeps it on walkable ground and records which polygons it passed through. Those visited polygons are merged into the front of the corridor: Detour finds the furthest polygon that appears in both lists, drops the part of the corridor before it, and puts the visited polygons from that point in front. So if the agent moved forward along the route, passed polygons fall away; if it was pushed into a polygon off the route, that polygon is added at the front and the route still connects. The height is then snapped to the first polygon.

Corridors drift away from the best route as agents get pushed around, so two cheap repairs run from time to time. A visibility pass casts a ray over the navmesh from the agent towards a point ahead (stretched to a set range); if the ray gets almost all the way, the polygons it crossed replace the start of the corridor up to where they rejoin it. A topology pass runs a tiny A* capped at 32 iterations from the first to the last polygon and splices in whatever partial path it found. Neither re-plans the whole route.

To steer, the corridor string-pulls its polygons into a few corner points (the funnel algorithm), drops corners almost on top of the agent, and cuts the list at an off-mesh link (a jump or ladder) so the agent stops to use it. Steering aims at the first corner or blends the first two.

## Data contract

In: navmesh query and filter, agent position, desired position, target position, the initial polygon path. Out: the updated position on the mesh, the updated polygon list (bounded by a maximum length), and up to a requested number of corner points with flags and polygon references. Polygons stored are references into the navmesh; when tiles change they must be validated.

## Implementation sequence

1. Initialise with a polygon path from a full A* search and the target point.
2. Each frame, find the next corners by string pulling the corridor; steer towards them.
3. Pass the steered position to the corridor; slide along the navmesh surface and collect visited polygons.
4. Merge the visited polygons into the front of the corridor; snap the height.
5. Every so often, raycast towards a corner ahead and splice in the shortcut if it is clear.
6. Less often, run a small capped A* to repair the corridor's shape.
7. When the target moves, slide the target the same way and merge at the end of the corridor.
8. Validate the first few polygons each frame; re-plan from scratch only when the corridor is broken.

## Pitfalls and failure modes

If the agent is pushed through more polygons in one frame than the visited buffer holds (16 in Detour), the merge can fail to find a common polygon and the corridor stays unchanged; keep steps small. Running the raycast shortcut every frame for every agent is wasteful; Detour's crowd spreads these passes over time. Corridors refer to polygons by id, so tile rebuilds or temporary obstacles can make them invalid without warning; check validity and trim. The shortcut ray tests walkability only, not other agents or dynamic props. A corridor capped at a maximum length silently drops the far end; the agent will need a re-plan before it arrives.

## Performance notes

Moving costs one surface slide over a few polygons and a small array merge. String pulling over the corridor is linear in its length but is usually asked for only a handful of corners. The optional repairs are bounded (one ray, or 32 A* iterations). No timings were taken for this card.

## Test vectors

Worked from the merge code. Corridor [A, B, C, D] with visited [A, B] (the agent stepped from A into B) becomes [B, C, D]. Corridor [A, B, C, D] with visited [A, X] (the agent was pushed sideways from A into X) becomes [X, A, B, C, D]. With no polygon in common, the corridor stays as it was.

## Alternatives

Re-running full A* every time the agent drifts is simpler but scales poorly with many agents. Flow fields suit many agents sharing one goal. Waypoint following with a "reached" radius works for open ground but cuts corners into walls when agents are pushed.

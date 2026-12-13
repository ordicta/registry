---
id: ai.navmesh-pathfinding
title: Navigation mesh pathfinding
summary: Find paths with A* over navigation mesh polygons, then pull the string through polygon portals to get a short, straight path.
domain: ai
tags:
  - navmesh
  - a-star
  - pathfinding
status: draft
diagram:
  file: navmesh-pathfinding.svg
  alt: Convex polygons of a navigation mesh. A* over polygons finds a corridor from start to goal. The funnel algorithm pulls a string through the shared edges (portals), giving a short path that bends only at portal corners.
demo:
  id: navmesh
  animated: true
references:
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: Detour/Source/DetourNavMeshQuery.cpp
    lines:
      - 973
      - 1053
    sha256: b5b403ecfbe9cee58c9995e356c35f6aa7a77d2723fa1a2f89d5cea3f425ff87
    licence: Zlib
    note: A* over polygons with a node pool and open list.
  - kind: code
    repo: recastnavigation/recastnavigation
    commit: 9f4ce64458dfae86e1239c525ddc219c4e9e06f1
    path: Detour/Source/DetourNavMeshQuery.cpp
    lines:
      - 1793
      - 1853
    sha256: 107d5deaa28168a6eaeddbae0af17b2571c73ae22f61789ad6d5a4a6a343326b
    licence: Zlib
    note: Funnel (string pulling) through the portal corridor.
  - kind: doc
    title: Recast Navigation documentation
    url: https://recastnav.com/
related:
  - ai.navmesh-building
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

A navmesh (convex polygons with neighbour links), start and end positions, a query filter (area costs, flags).

## Reference mechanism

Locate the start and end polygons. Run A* where nodes are polygons, edge costs are distances between portal midpoints times area cost, and the heuristic is straight-line distance times a scale. The resulting polygon corridor is turned into points with the funnel algorithm: keep a left and right boundary, advance through portals, and emit a corner when a side would cross the other.

## Data contract

In: polygon refs, positions, filter. Out: polygon corridor and straight path points with flags.

## Implementation sequence

1. findNearestPoly.
2. findPath.
3. findStraightPath.
4. Follow with steering; re-plan on corridor changes.

## Pitfalls and failure modes

Long open-list searches on huge meshes; use sliced queries spread over frames.

## Performance notes

Node pool size bounds memory and search size.

## Test vectors

None yet.

## Alternatives

Grid A* or flow fields for many agents to one goal.

---
id: physics.island-sleeping
title: Simulation islands and sleeping
summary: Group bodies that touch into islands and stop simulating an island once every body in it has stayed nearly still for half a second. A new contact with an awake body wakes the whole island at once.
domain: physics
tags:
  - sleeping
  - islands
  - union-find
  - rigid-bodies
  - performance
status: draft
diagram:
  file: island-sleeping.svg
  alt: "Left, two groups of boxes on a shared static ground. The left group, joined by contact lines, is grey: its island is asleep. The right group is coloured, with one box still moving, so its whole island stays awake. A falling box is about to touch the sleeping group; a note says that contact wakes the whole island. Right, the Box2D v3 rules: per-body sleep timer, an island sleeps when every timer passes 0.5 seconds, new contacts merge islands and wake sleepers, removed contacts mark an island for a later split."
demo:
  id: islands
  animated: true
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/solver.c
    lines:
      - 662
      - 671
    sha256: 995265bf7a17aabb90a3400078ad4442b2455267095caa0e6c20eb90aa0113a4
    licence: MIT
    note: Sleep speed of a body. Linear speed plus angular speed times the farthest extent, compared with half the position correction per second; the larger counts, so position fixes can keep a body awake.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/solver.c
    lines:
      - 703
      - 763
    sha256: f2f979ba9ac0254c970e2f8b05ef8e8475f1e643c5bb18c765d27e98a3569b87
    licence: MIT
    note: Per-body sleep timer. Over sleepThreshold resets sleepTime to 0, else sleepTime += timeStep. A body under B2_TIME_TO_SLEEP sets its island awake bit; a sleepy body whose island lost constraints makes it a split candidate (sleepiest wins, ties by island id).
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/solver.c
    lines:
      - 2007
      - 2060
    sha256: ed73aac6d043109b2d650c3546d132f1bfeb7231dea436883d9f0c073c5c9619
    licence: MIT
    note: Island sleep pass at the end of the step. Pick the split candidate for the next step, union the per-worker awake bit sets, then walk awake islands in reverse and call b2TrySleepIsland on every island whose bit is clear.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/island.c
    lines:
      - 194
      - 232
    sha256: d056220869feac9e461afcc91b762c04a6ac67be2982c4568ba3e5daf9f831dc
    licence: MIT
    note: b2LinkContact, called when a contact starts touching. Wakes the sleeping side if the other body is awake, then merges the two islands (static bodies have no island) and adds the contact.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/island.c
    lines:
      - 235
      - 262
    sha256: 35ff7f9e8f9f36011ad77904aca6256b5c94a655d75df9b677fcd4bfedc11c76
    licence: MIT
    note: b2UnlinkContact. Removes the contact from its island with a swap-remove and increments constraintRemoveCount, marking the island as possibly splittable.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/island.c
    lines:
      - 343
      - 355
    sha256: aac13146c585b0766611391f568206ad393b27a1a24181438b7ca53229277fad
    licence: MIT
    note: b2IslandFindParent, union-find root lookup with path halving.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/island.c
    lines:
      - 357
      - 385
    sha256: d5cb5224ce493f82e70e13c9dab5cbf83fb4a6d71a3b0ba56bc59ecfc2cf2a2a
    licence: MIT
    note: b2IslandUnion, union by rank that also adds up contact and joint counts for each component; used when splitting an island.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/solver_set.c
    lines:
      - 181
      - 215
    sha256: 52e33f630cd767c389a541de63e3b5d7ff9267688dcf22e005d4525b7ed7eaf5
    licence: MIT
    note: b2TrySleepIsland. Refuses while a split is pending and the island has more than one body; otherwise allocates a new sleeping solver set and starts moving the island bodies and contacts into it.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/solver_set.c
    lines:
      - 35
      - 55
    sha256: 33f8718ae630434d3912dfc1424eb8a3a1d109ffa8cd6d9b6321ad52f2091890
    licence: MIT
    note: b2WakeSolverSet. Moves every body of a sleeping set back into the awake set and resets its sleep timer to zero.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: include/box2d/constants.h
    lines:
      - 82
      - 82
    sha256: 35835e3ce8829f8cd0a58556e3418c7f1d0a19bf0ae14e013d345a23410b2cbe
    licence: MIT
    note: B2_TIME_TO_SLEEP is 0.5 seconds.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/types.c
    lines:
      - 39
      - 39
    sha256: 77ee5142cd3b9b26eee33b0ec2e9658840f35f2eb030f57faad2d26574a732bf
    licence: MIT
    note: Default body sleepThreshold is 0.05 metres per second, scaled by length units per metre.
  - kind: doc
    title: Catto, Simulation Islands (Box2D blog, 2023)
    url: https://box2d.org/posts/2023/10/simulation-islands/
  - kind: doc
    title: Box2D documentation, Simulation (sleep parameters)
    url: https://box2d.org/documentation/md_simulation.html
related:
  - physics.contact-solver
  - physics.dynamic-aabb-tree
  - physics.sweep-and-prune
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Contact and joint solving. Sleeping only chooses which groups are handed to the solver."
  - "The position and rotation of a sleeping body, which stay exactly as they were when it stopped."
  - "Static bodies, which belong to no island and never join two groups together."
---

## Inputs and assumptions

A rigid body world with dynamic bodies, static bodies and constraints (contacts that are touching, and joints). Each dynamic body has a sleep threshold speed and a flag allowing sleep. A fixed time step. Static bodies do not move, so they are shared by islands and never belong to one.

## Reference mechanism

Catto's post describes the world as a graph: bodies are nodes and constraints are edges; islands are the connected groups. Static bodies are left out of the graph because many bodies touch the same ground, and including it would merge everything into one island. The main use is sleeping: bodies that have come to rest are removed from the solver, which cuts their cost. The post stresses that sleep must be decided per island, not per body; putting one body to sleep while its neighbours keep moving makes shapes overlap and joints come apart. Waking must spread through every touching body straight away for the same reason.

Box2D v3 keeps islands from step to step. When a contact starts touching, `b2LinkContact` wakes the sleeping side if the other body is awake (`b2WakeSolverSet` moves the whole sleeping set back and resets each timer) and merges the two islands, keeping the bigger one. When a contact stops touching, `b2UnlinkContact` only removes it and counts the removal; the island might now be two islands, but splitting is deferred. Catto's post explains why: merging is urgent so bodies wake at once, while sleeping or splitting late only costs a little performance.

Every step, each awake body measures a sleep speed: linear speed plus angular speed times its largest extent, or half its position correction per second if that is larger. Above the body's `sleepThreshold` (0.05 m/s by default) its `sleepTime` resets to 0; below, `sleepTime` grows by the time step. Any body under `B2_TIME_TO_SLEEP` (0.5 s) sets its island's bit in an awake bit set. At the end of the step the bit sets from all worker threads are combined, and every island whose bit is clear goes to `b2TrySleepIsland`, which moves its bodies, contacts and joints into a new sleeping solver set. An island with removed contacts cannot sleep as one piece while it has more than one body; instead the sleepiest such island is chosen to be split next step with union-find (`b2IslandFindParent` with path halving, `b2IslandUnion` by rank). The 2023 post describes splitting the largest such island with a depth-first search; the current code picks the sleepiest candidate and uses union-find.

## Data contract

Per body: island id, sleep threshold, sleep time, enable-sleep flag, solver set index (awake, static, disabled or one of the sleeping sets). Per island: lists of bodies, contacts and joints, a count of removed constraints, and its index in the awake set. Per step: one awake bit per awake island. A sleeping set holds the bodies, contacts and joints of one island and is not solved.

## Implementation sequence

1. When a contact begins touching between two dynamic bodies: wake either side if it sleeps, merge the two islands, add the contact.
2. When a contact stops touching: remove it from its island and mark the island as possibly splittable.
3. After solving, for each awake body compute its sleep speed; reset or advance its sleep timer.
4. Mark the island awake if any body's timer is under the time to sleep; remember the sleepiest island waiting for a split.
5. Put every unmarked island to sleep by moving it into its own sleeping set.
6. Next step, split the remembered island into connected pieces with union-find so each piece can sleep on its own.

## Pitfalls and failure modes

Sleeping single bodies instead of islands causes overlaps and loose joints (Catto). Waking must happen in the same step as the new contact, before solving. Islands that touch the static ground must not be joined through it. A threshold that is too high freezes slow sliding or rolling objects in mid-motion; too low and jittering stacks never sleep, which is why Box2D also counts position correction. Bodies are also woken when an attached joint or contact is destroyed or when the user moves them (Box2D documentation). One huge connected pile is one island and can only sleep as a whole. Deferred splitting means an island that has just come apart may stay awake a little longer than needed.

## Performance notes

Sleeping bodies are not integrated or solved at all, so a settled world costs little. Catto's post compares building islands from scratch each step with depth-first search against persistent islands, in milliseconds (average, with maximum in brackets): 182 resting pyramids with 10,010 bodies took 0.69 (0.98) with DFS and 0.01 (0.45) persistent; a tumbler with 2,000 boxes took 0.43 (0.87) and 0.08 (0.43). He calls persistent islands roughly an order of magnitude faster. No timings were taken for this card.

## Test vectors

Sleep timer, using 32-bit floats as Box2D does: at 60 Hz (time step 1/60 s) a body that stays under the threshold reaches a sleep time of at least 0.5 s on its 30th step (0.50000018). From the demo's simulation (seed 7, 60 Hz, run on 14 Dec 2026): 16 discs dropped into three pens settle and all three islands are asleep by t = 4 s, with 0 bodies simulated. A disc dropped at t = 6.5 s is its own awake island while falling (1 body simulated); once it lands on the left pile, that island wakes and 7 of 17 bodies are simulated while the other two islands stay asleep.

## Alternatives

Per-body sleeping with care to wake neighbours (Catto warns against it). Rebuilding islands every step with depth-first search or union-find, as Box2D v2.4 did, which is simpler but costs time every step. Jolt Physics builds islands with a parallel union-find, presented by Jorrit Rouwe at GDC 2022 and discussed in Catto's post; it is fast on many cores but its constraint order is not deterministic without sorting. Turning sleep off entirely, which the Box2D documentation suggests when a game does not need it.

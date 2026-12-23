---
id: physics.constraint-graph-colouring
title: Constraint graph colouring for a parallel contact solver
summary: Sort contact constraints into a few colours so that no body appears twice within one colour; all constraints of a colour can then be solved at once on several threads or SIMD lanes without two of them writing to the same body.
domain: physics
tags:
  - constraint-solver
  - graph-colouring
  - multithreading
  - simd
  - rigid-body
status: draft
diagram:
  file: constraint-graph-colouring.svg
  alt: "Left, a small pyramid of six boxes on static ground: three on the bottom row, two above, one on top. Each contact between two boxes, or between a box and the ground, is drawn as a short coloured bar. Within any one colour, no box touches two bars. Box-ground contacts take colours from 22 down, box-box contacts from 0 up. A legend counts the contacts per colour. Right, the steps of Box2D's constraint graph: one body bitset per colour, the first free colour wins, an overflow colour for the rest, and the solver runs colour by colour with all contacts of a colour in parallel."
demo:
  id: graphcolour
  animated: true
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/constraint_graph.h
    lines:
      - 18
      - 24
    sha256: 818507ce09639deb58a366427487270ff7e579cfb93606a930a811402533f6e0
    licence: MIT
    note: The last colour is the overflow for constraints that fit no colour (one body touching many others); constraints between two dynamic bodies may use all but the last 4 colours, giving dynamic-against-static contacts priority, which the comment says reduces push-through.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/constraint_graph.c
    lines:
      - 109
      - 159
    sha256: 504828dc061e3e08b55ac5376ec5cf6bf2ad744703f0c0e595108b7e4e807818
    licence: MIT
    note: Colour choice - dynamic-dynamic contacts take the first colour from 0 whose body bitset has neither body; contacts with one dynamic body search from the top colour down and test only that body; the bits are set and the colour stored, else the overflow colour.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/solver.c
    lines:
      - 1185
      - 1195
    sha256: f62b67e6ef1e5f88bb1f811e86cb25da586a2edb627c0358a9b793ac43cb9298
    licence: MIT
    note: Each solve iteration runs the overflow joints and contacts first on the calling thread (the comment calls them lower priority, typically dynamic against dynamic), then executes one stage per active colour.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/solver.c
    lines:
      - 1587
      - 1596
    sha256: 744c94abe6272f3ba0fe673ea9d254556c6921563ee19087bf4105825dcb6ed5
    licence: MIT
    note: The step is built as stages - warm start, solve, relax and restitution each run colour by colour, with the blocks of one colour shared out across workers.
  - kind: doc
    title: Erin Catto, SIMD Matters (2024)
    url: https://box2d.org/posts/2024/08/simd-matters/
  - kind: doc
    title: Box2D include/box2d/constants.h, B2_GRAPH_COLOR_COUNT
    url: https://github.com/erincatto/box2d/blob/1b7aa84014e40caeb90cd80523d08f1473a2ebbc/include/box2d/constants.h
related:
  - physics.contact-solver
  - physics.island-sleeping
  - physics.speculative-contacts
  - tooling.job-system
  - ecs.system-scheduling
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
leave_alone:
  - "The impulse calculation for each contact. Colouring changes only the order and grouping."
  - "Static and kinematic bodies, which the solver never writes to from any thread."
  - "Islands and sleeping, which are tracked separately from colours."
---

## Inputs and assumptions

An iterative contact solver visits each contact, computes an impulse and writes new velocities to the two bodies it joins. Two contacts that share a body cannot run at the same time, because both would read and write that body's velocity. Graph colouring treats bodies as nodes and contacts (or joints) as edges, and gives each edge a colour so that no node has two edges of the same colour. All contacts of one colour then touch different bodies and can be solved together, by several threads or packed 4 or 8 at a time into SIMD registers. Inputs: the list of touching contacts, each with its two body indices and body types (static, kinematic or dynamic), and a fixed number of colours.

## Reference mechanism

Box2D v3 keeps 24 colours (B2_GRAPH_COLOR_COUNT). Each colour except the last has a bitset with one bit per body; the last colour is the overflow, used for constraints that fit nowhere, for example a body touching more bodies than there are colours. When a contact starts touching it is added to the graph greedily. If both bodies are dynamic, Box2D scans colours from 0 up to 19 (the count minus 4) and takes the first whose bitset has neither body's bit set. If only one body is dynamic, it scans from colour 22 down to 1 and tests only the dynamic body's bit; static bodies are never marked, because the solver never writes to them, which keeps the number of colours needed small. Kinematic bodies are treated like static ones for colouring. The chosen colour's bits are set and the colour index stored on the contact; when the contact stops touching, the two bits are cleared. Colours persist from step to step, so the work is only done as contacts come and go. Keeping dynamic-dynamic contacts out of the top four colours, and filling static contacts from the top, gives contacts with the ground a later place in each pass, which a header comment says reduces tunnelling from push-through.

The solver step is a list of stages. Preparing contacts and integrating velocities run as flat parallel loops; warm starting, each solve iteration, relaxing and restitution run colour by colour. Within a colour the constraints are split into blocks that workers take in turn, and the colour finishes before the next one starts. Catto's SIMD Matters post explains the payoff: within a colour, 4 or 8 constraints are gathered into wide registers and solved with the same arithmetic as the scalar code, and the large pyramid benchmark it shows needs only eight colours for nearly 15,000 contact pairs. Overflow constraints are solved by the main thread with the scalar code at the start of each pass, before the colours; a code comment calls them lower priority.

## Data contract

Per colour: a bitset over body ids (none for overflow), arrays of contact and joint constraints. Per contact: body ids, colour index and index within that colour. Constants: colour count (24), dynamic colour count (20), overflow index (23). The solver needs the active colours, and per colour a list of work blocks.

## Implementation sequence

1. Allocate N colours, each with a body bitset; reserve the last as overflow.
2. When a contact begins touching: for two dynamic bodies, scan up from colour 0; with one dynamic body, scan down from the top, checking only the dynamic body.
3. Take the first colour where the relevant bits are clear; set them and record the colour.
4. If none is free, put the constraint in overflow.
5. When a contact stops touching or its bodies fall asleep, clear its bits and remove it.
6. Each solver pass: for each active colour, run its constraints in parallel or in SIMD batches, with a barrier between colours.
7. Solve overflow constraints serially (Box2D does this at the start of each pass).

## Pitfalls and failure modes

Forgetting that kinematic and static bodies must never be written: Box2D's comment notes that storing to a kinematic body from two threads would be a race even when the value is unchanged, so stores are skipped for bodies without the dynamic flag. A body touching many others (a big box under a pile) runs out of colours and sends work to the overflow, which then runs serially; watch the overflow count. Colouring changes the order constraints are solved in, so results differ from a serial solver and between colour assignments; deterministic builds need a deterministic assignment order. Many colours with few constraints each waste the barrier time between colours. Static contacts sharing one colour is fine only because the static body is never written.

## Performance notes

Adding a contact costs one or two bit tests per colour tried. The large pyramid in Catto's post (5050 bodies, 14950 contact pairs) colours into 8 colours, the largest with 2524 constraints; his measurements show SSE2 about twice as fast as scalar for the contact solver on that scene. No timings were taken for this card.

## Test vectors

JavaScript port of the cited colouring rule with 24 colours, run on 15 Dec 2026. Ground is static body 0. Pyramid of three boxes, contacts added in order (3,1), (3,2), (1,0), (2,0), (1,2): colours 0, 1, 22, 22, 2. (3,1) takes colour 0; (3,2) cannot (body 3 is in it) and takes 1; both ground contacts take 22, because only the dynamic body is tested and they are different boxes; (1,2) finds 1 and 2 used in colours 0 and 1 and takes 2. A chain 1-2-3-4-5 with (1,0) last: colours 0, 1, 0, 1, 22, so a chain needs only two dynamic colours.

## Alternatives

Simulation islands solved in parallel, one island per task, which fails when everything is one big pile. Jacobi-style solvers that compute all impulses from the old velocities and then sum them, which parallelise trivially but converge more slowly. Mass splitting, which gives each constraint its own copy of a body and averages the copies. Batching by a precomputed colouring for cloth and other meshes whose connections never change.

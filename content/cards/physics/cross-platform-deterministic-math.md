---
id: physics.cross-platform-deterministic-math
title: "Deterministic physics across machines: own trig, order-free merges, fixed phases"
summary: "Make a physics step give the same bits on every machine: replace the system's sine, cosine and arctangent with fixed formulas, merge per-thread results with order-free bit operations, and advance the step through explicit phases."
domain: physics
tags:
  - determinism
  - physics
  - trigonometry
  - bitsets
  - multithreading
  - lockstep
  - discovered-via-blueprintbin
status: draft
diagram:
  file: cross-platform-deterministic-math.svg
  alt: 'Outline of Deterministic physics across machines: own trig, order-free merges, fixed phases. Left: the 6 steps of the implementation sequence in order, from "Store rotations as unit cosine and sine pairs and never call the system sin, cos or atan2 inside the step" to "Use a fixed time step and fixed iteration counts". Right: the implementation it describes: Box2D deterministic step (erincatto/box2d). Bottom: the main cost note.'
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/physics_world.c
    lines:
      - 101
      - 142
    sha256: 885e9dd12a9b2a67d3abdd03a12c173c476b8aceb5697af2be1c7157a08687ee
    licence: MIT
    note: contactStateBitSet in physics_world.c
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/physics_world.c
    lines:
      - 89
      - 99
    sha256: 5f749d33a0a806856ddd81100f03ed88bc1c1c1d393ce06a4bb6381eb742d96c
    licence: MIT
    note: b2DefaultAddTaskFcn in physics_world.c
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/physics_world.c
    lines:
      - 1057
      - 1095
    sha256: 990c52e635ae03ec1d270254c204818058962c26cb5e4cd10be6ef9f3affe719
    licence: MIT
    note: b2BeginCollide in physics_world.c
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/bitset.c
    lines:
      - 8
      - 39
    sha256: 9df626f062c8eb5c3763309673eae67f25cd048e3051b13e28b8e499f8d0ec7c
    licence: MIT
    note: b2SetBitCountAndClear in bitset.c
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/bitset.c
    lines:
      - 59
      - 67
    sha256: df608c6f7522fbe8b0029c5283b348050ddefa89f495a2477c368be09172d4e9
    licence: MIT
    note: b2InPlaceUnion in bitset.c
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/math_functions.c
    lines:
      - 96
      - 136
    sha256: beafc6035ba239d4bf2c70dbe95c05da4cfe7f3ac4094f001c39d7440dd6cb8e
    licence: MIT
    note: b2Atan2 in math_functions.c
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/math_functions.c
    lines:
      - 142
      - 183
    sha256: 0bfa3f97db876708b789c522164726c514b2d36f009cb3f8af21fb36644f1644
    licence: MIT
    note: b2ComputeCosSin in math_functions.c
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: include/box2d/math_functions.h
    lines:
      - 431
      - 457
    sha256: 83be78bde23c9ebe2b5ad5c3b74205aaa561f05f49f62f2489b2ddbde550b557
    licence: MIT
    note: b2UnwindAngle in math_functions.h
implementations:
  - id: erincatto-box2d
    variant: Box2D deterministic step
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    tech: C
    licence: MIT
    summary: A step is a small state machine (pairs, collide, solve) run through a pluggable task system whose default runs tasks inline; each worker has its own bitsets that are merged with an in-place OR; rotation uses its own rational and polynomial approximations for sine, cosine and atan2; angles are unwound with a rounding trick done in double precision.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/physics_world.c
        lines:
          - 101
          - 142
        sha256: 885e9dd12a9b2a67d3abdd03a12c173c476b8aceb5697af2be1c7157a08687ee
        licence: MIT
        note: contactStateBitSet in physics_world.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/physics_world.c
        lines:
          - 144
          - 161
        sha256: 2be9bc87a220076fe440e2bf67d260aa39c5918281bd014e97188e6e938f78af
        licence: MIT
        note: b2IsDenormalFlushEnabled in physics_world.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/physics_world.c
        lines:
          - 89
          - 99
        sha256: 5f749d33a0a806856ddd81100f03ed88bc1c1c1d393ce06a4bb6381eb742d96c
        licence: MIT
        note: b2DefaultAddTaskFcn in physics_world.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/physics_world.c
        lines:
          - 1057
          - 1095
        sha256: 990c52e635ae03ec1d270254c204818058962c26cb5e4cd10be6ef9f3affe719
        licence: MIT
        note: b2BeginCollide in physics_world.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/physics_world.c
        lines:
          - 1361
          - 1375
        sha256: c96f5a996d2b4cad1dd9abf8cb0e7f0ca55f1f7b50a737133def30971bea463c
        licence: MIT
        note: b2RunTaskBatch in physics_world.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/physics_world.c
        lines:
          - 3947
          - 3965
        sha256: eaf9fa4c680ea970ad682157eb799162b3b05ea3576ff11739caf3c87ff0e308
        licence: MIT
        note: b2_simStartedTouching in physics_world.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/physics_world.c
        lines:
          - 4019
          - 4037
        sha256: f7668127bc87cb53537153424a43109750025115a7686e2e0c19641caedff8e9
        licence: MIT
        note: b2_simStoppedTouching in physics_world.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/physics_world.c
        lines:
          - 4133
          - 4185
        sha256: bd037e2cd811d82bfefa7e2d739bd6d3fbfe4028f9266f43e2330c0aa67b7b90
        licence: MIT
        note: b2ValidateContacts in physics_world.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/bitset.c
        lines:
          - 8
          - 39
        sha256: 9df626f062c8eb5c3763309673eae67f25cd048e3051b13e28b8e499f8d0ec7c
        licence: MIT
        note: b2SetBitCountAndClear in bitset.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/bitset.c
        lines:
          - 59
          - 67
        sha256: df608c6f7522fbe8b0029c5283b348050ddefa89f495a2477c368be09172d4e9
        licence: MIT
        note: b2InPlaceUnion in bitset.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/math_functions.c
        lines:
          - 96
          - 136
        sha256: beafc6035ba239d4bf2c70dbe95c05da4cfe7f3ac4094f001c39d7440dd6cb8e
        licence: MIT
        note: b2Atan2 in math_functions.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: src/math_functions.c
        lines:
          - 142
          - 183
        sha256: 0bfa3f97db876708b789c522164726c514b2d36f009cb3f8af21fb36644f1644
        licence: MIT
        note: b2ComputeCosSin in math_functions.c
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: include/box2d/math_functions.h
        lines:
          - 316
          - 339
        sha256: 723aa15b8ca6fb4466925ac7c07fbd8c6aa587dacceb90eaf0860e8c457170d3
        licence: MIT
        note: b2MakeRot in math_functions.h
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: include/box2d/math_functions.h
        lines:
          - 384
          - 388
        sha256: c039c0bf671627ccefa1b3c7695dfc12bcd0a38c7c45b00e6e7d3ea105f28308
        licence: MIT
        note: b2Rot_GetAngle in math_functions.h
      - kind: code
        repo: erincatto/box2d
        commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
        path: include/box2d/math_functions.h
        lines:
          - 431
          - 457
        sha256: 83be78bde23c9ebe2b5ad5c3b74205aaa561f05f49f62f2489b2ddbde550b557
        licence: MIT
        note: b2UnwindAngle in math_functions.h
related:
  - networking.deterministic-lockstep
  - networking.rollback
  - physics.contact-solver
  - physics.island-sleeping
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Rendering, audio and UI maths, which can keep the platform's own functions as long as their results never feed the physics step."
  - "The physics rules themselves. Only the maths functions and merge order change, so results stay the same on every machine."
---

## Inputs and assumptions

A 2D physics step that must produce identical results for the same inputs on different CPUs, compilers and operating systems, for example for lockstep multiplayer, replays or rollback. Single precision floats, a fixed time step, and a way to run work on several threads or none.

## Reference mechanism

Two things break determinism in a physics engine: library maths that differs between platforms, and work whose result depends on the order threads finish. This code removes both. First, rotations are stored as a cosine and sine pair, and the three functions that would normally call the system maths are replaced by fixed formulas that use only multiplication, addition, division and one square root. Arctangent folds the inputs into the range zero to one using the larger and smaller absolute values, evaluates a short polynomial in the ratio, then reflects the result into the right octant, quadrant and sign; the pair (0, 0) is checked first to return zero. Cosine and sine use rational approximations: cosine of x for x within a half turn is (pi squared minus 4 x squared) over (pi squared plus x squared), shifted by pi for the outer ranges; sine on [0, pi] is 16 x (pi minus x) over (5 pi squared minus 4 x (pi minus x)), and negative angles use the same curve shifted by pi with the sign flipped. The pair is then divided by its own length so it is a unit vector, which hides the approximation error from everything downstream. Angle wrapping needs a remainder; instead of calling one it adds and subtracts a very large constant in double precision, which rounds to the nearest integer number of turns without a library call. Second, the step is an explicit state machine: a loop reads the current phase (begin and find new pairs, self pairs, collide, then solve) and sets the next one, so the same code can be run from beginning to end inline or sliced across workers. Work is submitted through a task function the caller can replace; the default simply calls the task straight away, so the single-threaded and multi-threaded paths use the same code. Each worker owns its own scratch space, including bitsets for contacts that changed state, hit events, joints and awake islands. When workers finish, these are merged with a plain bitwise OR over the words, which gives the same set whatever order the workers ran in. The engine also logs a warning if the processor is set to flush denormal numbers, because that mode changes results.

## Data contract

cosSin(x): x = unwind(x); c = (pi^2 - 4y^2) / (pi^2 + y^2) with y = x (inner range) or y = x -/+ pi (outer, negated); s = 16 u (pi - u) / (5 pi^2 - 4 u (pi - u)) with u = x (x >= 0) or x + pi (x < 0, negated); return (c, s) / sqrt(c^2 + s^2). atan2(y, x): a = min(|x|, |y|) / max(|x|, |y|); with s = a^2, c = a^3, q = a^4: r = (((0.024840285 q + 0.18681418) s + (-0.094097948 q - 0.33213072)) c) + a; reflect with 1.5707964 - r when |y| > |x|, 3.1415927 - r when x < 0, negate when y < 0; (0, 0) returns 0. unwind(x) = x - round(x / 2pi) 2pi using the double rounding constant 6755399441055744. Merge(setA, setB): A[i] |= B[i] for each 64-bit word.

## Implementation sequence

1. Store rotations as unit cosine and sine pairs and never call the system sin, cos or atan2 inside the step.
2. Implement the three approximations above and normalise the pair after building it.
3. Unwind angles with the rounding trick in double precision before using them.
4. Write the step as an explicit phase loop so any phase can be run on workers or inline.
5. Give each worker its own scratch data and merge with bitwise OR in a fixed order or an order-free operation.
6. Use a fixed time step and fixed iteration counts.
7. Hash the world state each step in tests and compare across platforms.

## Pitfalls and failure modes

Floating-point results can still differ if the compiler fuses multiply and add, uses different instruction sets, or flushes denormals; compile with the same flags everywhere and disable fused operations for the step code. Sorting work by pointer or by thread completion order reintroduces nondeterminism; the reference merges with OR for that reason. Angles larger than about ten thousand radians lose precision in the unwinding function, so wrap angles often. The approximations are not exact: the fixed formulas are what everyone agrees on, not what mathematics says, so any code that mixes in the real sine will disagree with them. Hash maps keyed by pointer or iteration over hash order are a common leak.

## Performance notes

The approximations are a handful of multiplies and one division and are faster than a library call on many targets; accuracy is a few thousandths for sine and cosine before normalisation and better for arctangent. Bitset merges are linear in the number of words, one or two cache lines for hundreds of contacts. No timings were measured for this card.

## Test vectors

cosSin(0) = (1, 0). cosSin(pi/2) gives c = 0 and s = 16 (pi/2)(pi/2) / (5 pi^2 - 4 (pi/2)^2) = 4 pi^2 / (4 pi^2) = 1, so (0, 1) exactly. atan2(1, 1): a = 1, the polynomial gives close to 0.7854. atan2(0, 0) = 0 and atan2(0, -1) is close to pi. unwind(3 pi) = pi.

## Alternatives

Fixed-point maths is the strongest way to get determinism and costs range and convenience. Software floating-point libraries give exact repeatability at a speed cost. Recording inputs and checking state hashes finds drift but does not prevent it. Server authority avoids needing determinism at all, at the cost of bandwidth and latency.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: erincatto/box2d (MIT), read at the pinned commits above. This card is the registry's own description of that code.

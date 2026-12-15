---
id: physics.contact-solver
title: Soft-step contact solver
summary: Resolve contacts with sequential impulses using soft constraints and substeps, relaxing at the end to remove overshoot, as in Box2D v3.
domain: physics
tags:
  - solver
  - contacts
  - substepping
  - box2d
status: draft
diagram:
  file: contact-solver.svg
  alt: "Each physics step runs several substeps: integrate velocities, warm start with last impulses, solve contacts as soft spring-damper constraints, integrate positions. After the substeps a relax pass removes overshoot, then restitution is applied and impulses are stored for the next step."
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/contact_solver.c
    lines:
      - 407
      - 497
    sha256: 6834d61a95018615924caa83faf55490e4f27bf7624e5c10c432d105969fdf12
    licence: MIT
    note: Contact velocity solve with soft constraint terms and friction.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/contact_solver.c
    lines:
      - 25
      - 85
    sha256: 39fdf7bcb868a60c552f20a56b8c5a056418f37aa0f22c3a881050e4eb7488b1
    licence: MIT
    note: Precomputes effective masses and softness per contact point.
  - kind: doc
    title: Solver2D (Erin Catto, 2024)
    url: https://box2d.org/posts/2024/02/solver2d/
implementations:
  - id: erincatto-solver2d
    variant: solver2d solver comparison
    repo: erincatto/solver2d
    commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
    tech: C
    licence: MIT
    summary: Erin Catto's testbed runs the same 2D scenes through PGS, TGS, soft-step and XPBD solvers so their stacking and stability can be compared.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_common.c
        lines:
          - 10
          - 45
        sha256: 6402fbc198e88d671f2825973a31c1fd7292aed4573919116912c0eab74a3ffb
        licence: MIT
        note: s2IntegrateVelocities in solve_common.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_common.c
        lines:
          - 47
          - 91
        sha256: 0083a07c82db0378c0568a3050898a66e694d1068c628058d5d910ad8fee7176
        licence: MIT
        note: s2FinalizePositions in solve_common.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_common.c
        lines:
          - 107
          - 165
        sha256: c5b3adb46df16b051137841f2a3d95ce6e6d163ad6b3d3c90b6ec4fdf35537c7
        licence: MIT
        note: constraint in solve_common.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_common.c
        lines:
          - 219
          - 272
        sha256: 945575b53026e1d00ce79896bf9e6cac4b615fe058bc31b44c62d5af5d76bf1d
        licence: MIT
        note: massCoefficient in solve_common.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_common.c
        lines:
          - 295
          - 326
        sha256: 19c66b772ca0371fecd931b997a2a16c840223acfead0764617b3e5193adff68
        licence: MIT
        note: s2RotateVector in solve_common.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_common.c
        lines:
          - 396
          - 410
        sha256: 13e3eaa0c0d748d48af3442a3afe2116845ec70f98ecc8a966459847402c7232
        licence: MIT
        note: s2StoreContactImpulses in solve_common.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_pgs.c
        lines:
          - 39
          - 81
        sha256: 96723cdf7f2a360470287740dafcc1e0fd34284f44b5ca360c8eaeb8b985924e
        licence: MIT
        note: normalImpulse in solve_pgs.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_pgs.c
        lines:
          - 84
          - 120
        sha256: 54cae78d2acc1a7342e0214ea707cda4ab2dcaa7c39a73a59606d5e0937268a2
        licence: MIT
        note: maxFriction in solve_pgs.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_pgs.c
        lines:
          - 125
          - 170
        sha256: 986afbdcd3b256f018e0cca12d9bddd678b5270a6b7cfee7ced23a19f2509081
        licence: MIT
        note: s2Solve_PGS in solve_pgs.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_pgs.c
        lines:
          - 172
          - 213
        sha256: da5c5ee103d5fbb1b48bdfe0fc7270963bf399a47f59c76739f8384594309bcb
        licence: MIT
        note: s2SolveJoint_Baumgarte in solve_pgs.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_tgs_sticky.c
        lines:
          - 54
          - 111
        sha256: 54f93ae9d8c7647c454cca351e789e21221a4aff9e9a0205b60bfc5d6d972c07
        licence: MIT
        note: frictionPersisted in solve_tgs_sticky.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_tgs_sticky.c
        lines:
          - 112
          - 164
        sha256: 23c3af38563d48012531a5f05090f4887207bccf16c68a67a46df233f1944ae0
        licence: MIT
        note: frictionConfirmed in solve_tgs_sticky.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_tgs_sticky.c
        lines:
          - 167
          - 203
        sha256: 69dbcd831e704d8c4e9c9bc95d98b4008bc9d52c37478a7ab68592aaa1bfee0d
        licence: MIT
        note: contactBaumgarte in solve_tgs_sticky.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_tgs_sticky.c
        lines:
          - 205
          - 251
        sha256: 1d15eaa4a47bf728df6da255ac240157a292147cfef9e5019c41ec99c576b0e5
        licence: MIT
        note: adjustedSeparation in solve_tgs_sticky.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_tgs_sticky.c
        lines:
          - 253
          - 308
        sha256: e7fb23f6e812fbed2a4b9e2260578b4b80c12cc6fd6a9bc8d2a421c134a8b7db
        licence: MIT
        note: totalNormalImpulse in solve_tgs_sticky.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_tgs_sticky.c
        lines:
          - 356
          - 415
        sha256: 368da96c52cc63b2c19eef6f6290ef148c697f92feb870a1a93a89f40666936a
        licence: MIT
        note: s2SolveContacts_TGS_Sticky in solve_tgs_sticky.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_soft_step.c
        lines:
          - 16
          - 61
        sha256: 3467c34b8c8fcb5e5eeaf4bd65568d91393fcd4370c5246b5a513eb9fd672ba1
        licence: MIT
        note: s2WarmStartContacts_Fixed in solve_soft_step.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_soft_step.c
        lines:
          - 89
          - 141
        sha256: 00183cd697fc40c0bad13405dd86b92ebdcaae7fb3206aa43b8290b3e967fb39
        licence: MIT
        note: massScale in solve_soft_step.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_soft_step.c
        lines:
          - 144
          - 175
        sha256: eeb3856a2a9d36f09f0ce2e7067091854a0243cea6e2b60d17de3f21466f000b
        licence: MIT
        note: maxFriction in solve_soft_step.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_soft_step.c
        lines:
          - 212
          - 261
        sha256: a4ad9c8fec9526446eb9d3261b6b00ac9aa0d0fbc5254790acfccf5f059b1e6e
        licence: MIT
        note: contactHertz in solve_soft_step.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_soft_step.c
        lines:
          - 264
          - 310
        sha256: 78d9adb5da2f0ecd859deff1fb2afaf9b880fb38973efd9dc41b3b2ec5fda910
        licence: MIT
        note: extraIterations in solve_soft_step.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_xpbd.c
        lines:
          - 88
          - 133
        sha256: 042f7206b65233206f52a7f61dac154d59f0bb64b6090a4459fb9a85f1e98076
        licence: MIT
        note: baseCompliance in solve_xpbd.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_xpbd.c
        lines:
          - 134
          - 161
        sha256: 3e7d7a21295f5d811c49927fe8238d3917913656488d047e74b9e5f5ab0c3b09
        licence: MIT
        note: normalImpulse in solve_xpbd.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_xpbd.c
        lines:
          - 163
          - 214
        sha256: c1c7154dc363a9a8fd7a6c7b8c3de1d6069a5b984b8b311ef45503d3e71ba9ed
        licence: MIT
        note: maxLambda in solve_xpbd.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_xpbd.c
        lines:
          - 249
          - 283
        sha256: 154877053feadbd3d4e8015722b83f17a3bbefdc752d43caf12842106ab8397b
        licence: MIT
        note: Cdot in solve_xpbd.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_xpbd.c
        lines:
          - 285
          - 330
        sha256: 4a88c57b83c40092f71d8c78c9fd9517842bae11c200ded042328c33e981247d
        licence: MIT
        note: maxFrictionImpulse in solve_xpbd.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_xpbd.c
        lines:
          - 342
          - 401
        sha256: 582b8848fd54c301c19508e8d15a0dae2cad3c41aabd8b375b33a1014b65a730
        licence: MIT
        note: s2Solve_XPBD in solve_xpbd.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_xpbd.c
        lines:
          - 408
          - 462
        sha256: 8ff196d746cfebb65a6f4a9d047b2b748aaf9d8f7087dd147e31b1ed90f7a424
        licence: MIT
        note: s2SolveJoint_XPBD in solve_xpbd.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_xpbd.c
        lines:
          - 464
          - 493
        sha256: 76dde79e7cb6b41f5cdba6c8818b5cab91bbf9c1b80c0a5d3410c02d076a1822
        licence: MIT
        note: s2ComputeAngularVelocity in solve_xpbd.c
      - kind: code
        repo: erincatto/solver2d
        commit: 1e0492d81f68c7831cfa549699dd98bcb8454060
        path: src/solve_xpbd.c
        lines:
          - 495
          - 529
        sha256: bb4cdf84e22ea9e96f4bfe7ba854a8f027e40986c6108cfd5dc86ad2d760dadb
        licence: MIT
        note: inv_h in solve_xpbd.c
related:
  - physics.dynamic-aabb-tree
  - physics.vehicle-suspension
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Collision detection and contact generation. The solver only resolves contacts it is given."
  - "Gameplay forces and joints outside contacts, which are applied as before."
---

## Inputs and assumptions

Contact manifolds (points, normal, separation), body masses and inertias, time step, substep count, contact hertz and damping ratio.

## Reference mechanism

Each step is split into substeps. In each: integrate velocities, warm start with last impulses, solve contacts with a soft constraint (a spring-damper defined by hertz and damping ratio rather than Baumgarte), integrate positions. After the substeps, a relax pass solves without the position bias to remove extra energy, then restitution is applied. Friction is clamped by mu times the normal impulse.

## Data contract

Per contact point: anchor offsets, normal and tangent mass, normal and tangent impulse (accumulated, clamped >= 0 for normal).

## Implementation sequence

1. Prepare contacts.
2. For each substep: integrate, warm start, solve, integrate positions.
3. Relax.
4. Restitution.
5. Store impulses for next frame.

## Pitfalls and failure modes

Mass ratios above about 10:1 converge slowly. Without warm starting stacks jitter.

## Performance notes

Box2D v3 adds graph colouring and SIMD wide paths; this card cites the scalar overflow path for readability.

## Test vectors

None yet.

## Alternatives

XPBD for soft bodies and simpler code.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: solver2d solver comparison (erincatto/solver2d). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

---
id: physics.speculative-contacts
title: Speculative contacts
summary: Create contact constraints between shapes that are close but not yet touching, and let each one allow exactly enough approach speed to close the gap this step, so bodies meet the surface instead of sinking into it or jittering.
domain: physics
tags:
  - contacts
  - continuous-collision
  - constraint-solver
  - tunnelling
  - rigid-body
status: draft
diagram:
  file: speculative-contacts.svg
  alt: "Left top, a ball above the ground with a 1.5 cm gap, inside the 2 cm speculative band drawn as a shaded strip above the ground. Its velocity arrow points down at 10 metres per second. A contact point already exists across the gap. Below, a number line of approach speed: the gap divided by the sub-step (1.5 cm x 240 = 3.6 m/s) is marked as the allowed speed; the solver removes only the 6.4 m/s beyond it, so the ball closes the gap exactly in one sub-step. A second ball 3 cm away, outside the band, has no contact point. Right, the steps Box2D follows."
demo:
  id: speculative
  animated: true
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: include/box2d/constants.h
    lines:
      - 59
      - 61
    sha256: 9f9fef86ede5546d3d6e6317f5a729c43db6727271088dec5bc5a52f1b5d5fec
    licence: MIT
    note: B2_SPECULATIVE_DISTANCE is 4 x the linear slop (normally 2 cm); the comment calls it limited speculative collision that reduces jitter, and warns that changing it affects speed and stability.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/manifold.c
    lines:
      - 53
      - 57
    sha256: 6bf1ae3a33cbf0c9f9a404fda09d6aa0e349f40a027a1b12806fb8561e1b6cd1
    licence: MIT
    note: Circle against circle - the manifold is left empty when the separation is more than the speculative distance, so contact points exist for gaps up to 2 cm; every shape pair has the same test.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/shape.c
    lines:
      - 91
      - 99
    sha256: 61b5df6ae7f592779d3c8836dc2030ad8f7d7ca44b86dab449a99716dbd6916d
    licence: MIT
    note: Bounding boxes are grown by the speculative distance, so the broad phase reports pairs before they touch.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/contact_solver.c
    lines:
      - 345
      - 358
    sha256: d892bb92a7bec42f104905912096da865cb213741f8ed2a4d5bc60b44b299d42
    licence: MIT
    note: Solve pass (overflow path) - with positive separation s the velocity bias is s / h with full mass and no softness; with overlap the soft-constraint push is used, capped by the contact speed.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/contact_solver.c
    lines:
      - 488
      - 504
    sha256: 046f21483fea395ec6bbfeaec8b206fbd457f7f2114b115ec641571db1bdadc8
    licence: MIT
    note: Relax pass - only the speculative bias s / h is kept (zero when overlapped); the impulse is clamped so the accumulated normal impulse never goes negative.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: include/box2d/box2d.h
    lines:
      - 47
      - 51
    sha256: 10ebee7f0855546b0ad6a788e4e7a3637270d75d4eb8b71cf335177aa616ceb9
    licence: MIT
    note: b2World_Step takes a fixed time step (usually 1/60) and a sub-step count (usually 4); h in the solver is the sub-step.
  - kind: doc
    title: Box2D docs/contact.md, speculative contact
    url: https://github.com/erincatto/box2d/blob/1b7aa84014e40caeb90cd80523d08f1473a2ebbc/docs/contact.md
  - kind: doc
    title: Erin Catto, Continuous Collision (GDC 2013)
    url: https://box2d.org/files/ErinCatto_ContinuousCollision_GDC2013.pdf
  - kind: doc
    title: Erin Catto, Solver2D (2024), on soft constraints and relaxation
    url: https://box2d.org/posts/2024/02/solver2d/
related:
  - physics.time-of-impact
  - physics.contact-solver
  - physics.dynamic-aabb-tree
  - physics.gjk-closest-point
  - tooling.fixed-timestep
  - physics.constraint-graph-colouring
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
leave_alone:
  - "The rule that a contact can only push. The accumulated normal impulse still never goes below zero."
  - "Friction, which stays limited by the accumulated normal impulse."
  - "Game events. A point that was never pressed has a gap and no impulse, so it is not a hit."
---

## Inputs and assumptions

A rigid body solver normally only knows about shapes that already overlap. A falling box is in free fall during one step and inside the floor at the start of the next, so the solver has to push it back out, which looks like sinking and then bouncing, and with stacks it shows up as jitter. A speculative contact is a contact point created while there is still a gap. It does not push; it only says "you may approach this surface at most fast enough to close the gap this step". Inputs: the pair's closest points and separation from the narrow phase, the contact normal, the bodies' masses and velocities, and the solver step (in Box2D, the sub-step h).

## Reference mechanism

Box2D v3 uses a limited form. Its speculative distance is 4 times the linear slop, which is 2 cm with the default length units; a header comment calls it limited speculative collision and says it reduces jitter. Shape bounding boxes in the broad phase are grown by that distance so close pairs are found, and every narrow phase routine keeps contact points whose separation is less than it (for two circles: no points if the distance minus both radii is more than 2 cm). The contact docs describe the result: Box2D may create up to two points before shapes touch, and those points have positive separation.

Inside each sub-step the solver recomputes the separation s of each point from its stored base separation plus how far the bodies have moved along the normal. If s is positive, the velocity bias is s / h: the normal impulse is max(-m (vn + s / h), -accumulated), where vn is the relative normal velocity (negative when approaching) and m the effective mass. Approach slower than s / h is left alone; anything faster is removed, so the bodies arrive exactly at the surface by the end of the sub-step. Speculative points use full mass and no softness. If s is negative (overlap), the soft-constraint push is used instead, scaled by the softness terms and capped by a maximum contact speed. The relax pass that follows, which removes the extra energy the soft push added (Catto's Solver2D post explains relaxing), keeps only the speculative part: bias s / h when separated, zero when overlapped. Because the accumulated impulse cannot go below zero, a speculative contact never pulls bodies together.

Box2D treats this as one of two defences against tunnelling. The margin is only 2 cm, so a fast body far from a wall still needs the time-of-impact pass; Catto's GDC 2013 talk lists speculative contacts as a third solution after limiting speed, and notes the costs: restitution needs special handling because the approach speed is already zero on arrival, and a speculative point can be wrong, producing a ghost collision against something the body would have missed.

## Data contract

Per contact point: anchors on both bodies, base separation (negative when overlapping), normal, effective normal mass, accumulated normal impulse (never negative). Per step: sub-step h = time step / sub-step count. Constants: linear slop (0.5 cm in Box2D) and speculative distance (4 x slop). Restitution needs the approach speed before the solve, stored separately.

## Implementation sequence

1. Grow broad-phase boxes by the speculative distance.
2. In the narrow phase, keep points with separation below the speculative distance.
3. Each sub-step, update the separation from the bodies' motion along the normal.
4. Separated: bias = s / h, full mass. Overlapping: soft push capped by a maximum speed.
5. Clamp the accumulated normal impulse at zero.
6. Relax with the speculative bias only.
7. Apply restitution from the pre-solve approach speed, skipping points that never touched.
8. Keep a time-of-impact pass for fast bodies the margin cannot catch.

## Pitfalls and failure modes

Too large a speculative distance creates ghost collisions: a ball rolling past a corner can be slowed by a contact it would never have hit, and many extra contacts cost solver time. Too small a distance gives back the sink-and-pop. Restitution computed from the velocity after the solve will be zero; Box2D uses the relative velocity from before and applies restitution in its own pass. Using the full step instead of the sub-step for h lets bodies approach four times too fast with four sub-steps. Separation must be updated during sub-steps, or a body that has already closed the gap keeps being allowed to move. Points with positive separation and zero total impulse were never in contact; do not report them as hits.

## Performance notes

Speculative points are ordinary contact constraints, so their cost is the number of extra points: pairs within 2 cm that are not yet touching. No timings were taken for this card.

## Test vectors

JavaScript port of the cited relax-pass rule for one point on a body hitting static ground, effective mass 1, run on 15 Dec 2026, with h = 1/240 s (a 1/60 step and 4 sub-steps). Gap 1.5 cm, approach 10 m/s: bias = 0.015 x 240 = 3.6 m/s, impulse 6.4, new approach speed 3.6 m/s, travel this sub-step 1.5 cm, so it lands exactly on the ground. Gap 1.5 cm, approach 1 m/s: 1 m/s is below 3.6, impulse 0, the body moves 0.42 cm closer. Overlap of 0.2 cm, approach 10 m/s: bias 0, impulse 10, approach speed becomes 0 (the soft push in the solve pass is what moves it out). Gap 3 cm: above 2 cm, no contact point, so nothing slows the body in this step.

## Alternatives

Time of impact (conservative advancement or root finding), which moves a fast body back to first contact; Box2D uses it against static bodies and for bullets. Sweeping shapes with shape casts. Smaller time steps or more sub-steps. Full speculative contacts with a margin sized from each body's speed rather than a fixed 2 cm, which catches tunnelling without a time-of-impact pass but creates more ghost collisions.

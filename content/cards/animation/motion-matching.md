---
id: animation.motion-matching
title: Motion matching
summary: Animate a character by searching a large library of recorded movement, several times a second, for the moment that best matches the current pose and where the player wants to go, then jumping there with a short blend.
domain: animation
tags:
  - motion-matching
  - motion-capture
  - character-animation
  - nearest-neighbour-search
  - inertialization
status: draft
diagram:
  file: motion-matching.svg
  alt: "A timeline of motion capture frames split into takes, each frame a small dot. Above it, the query lists what is compared: foot positions and velocities, hip velocity, and the future path 20, 40 and 60 frames ahead; the cost is the sum of squared differences. A shaded box over a run of frames is skipped by the bounding-box test, a window around the playing frame is excluded, and an arrow jumps from the playing frame to the best match, ringed in orange. A note says the search runs every 0.1 s or when input settles."
demo:
  id: motionmatch
  animated: true
references:
  - kind: code
    repo: orangeduck/Motion-Matching
    commit: 57b7250e0d34a4e456a34d47e24c2f05fdcc711e
    path: database.h
    lines:
      - 529
      - 562
    sha256: 7b9dafe50be389290f191395aa73c002d00c3970dd7f1468fe81c78c76b85284
    licence: MIT
    note: Builds one 27-number feature vector per frame - left and right foot positions and velocities, hip velocity, and the future root position and facing at three points ahead - with a weight per group, then builds the bounding boxes used to speed up the search.
  - kind: code
    repo: orangeduck/Motion-Matching
    commit: 57b7250e0d34a4e456a34d47e24c2f05fdcc711e
    path: database.h
    lines:
      - 444
      - 467
    sha256: 701f8dde3d2163c9beba6f49c21242f5f7c4df223f1ce53dea044b6fc8a2b349
    licence: MIT
    note: The trajectory feature. For every frame it takes the root position 20, 40 and 60 frames later, expresses it relative to the current root position and facing, keeps x and z, and normalises the group.
  - kind: code
    repo: orangeduck/Motion-Matching
    commit: 57b7250e0d34a4e456a34d47e24c2f05fdcc711e
    path: database.h
    lines:
      - 663
      - 692
    sha256: fc1788390e2d5b5320924b8bc5d82e6595fff499815967a2299000e1b6c9e057
    licence: MIT
    note: The inner search loop. Skips frames close to the one playing, sums squared differences between the query and each frame's features, stops summing once the total passes the best so far, and keeps the cheapest frame.
  - kind: code
    repo: orangeduck/Motion-Matching
    commit: 57b7250e0d34a4e456a34d47e24c2f05fdcc711e
    path: controller.cpp
    lines:
      - 1702
      - 1743
    sha256: 9d284bf1a8fae96e04afcd78b832df00c85c173a9cb6d5887520e11e677feca8
    licence: MIT
    note: When a search runs, the current frame is the starting best (unless its clip has ended); if a different frame wins, its pose becomes the transition target, an inertialized transition is started from the current pose, and playback jumps to that frame.
  - kind: code
    repo: orangeduck/Motion-Matching
    commit: 57b7250e0d34a4e456a34d47e24c2f05fdcc711e
    path: controller.cpp
    lines:
      - 1543
      - 1556
    sha256: 45f74b3e3ed3e2a6c803e72d0cd3b5c6d31ccd6eed2452989eb5f90d5cb99b22
    licence: MIT
    note: Forces an early search when the desired velocity or turning rate was changing quickly last tick and has now settled below a threshold, at most once per search interval.
  - kind: code
    repo: orangeduck/Motion-Matching
    commit: 57b7250e0d34a4e456a34d47e24c2f05fdcc711e
    path: controller.cpp
    lines:
      - 1349
      - 1351
    sha256: 92c1d013461e68b13ac1d087a0bdd4b5dabd989ee275c710d6be98b0cad1e1e2
    licence: MIT
    note: The search interval, 0.1 seconds, used for both the regular search timer and the forced-search timer.
  - kind: doc
    title: Simon Clavet (Ubisoft Montreal), Motion Matching and The Road to Next-Gen Animation (GDC 2016, GDC Vault)
    url: https://www.gdcvault.com/play/1023280/Motion-Matching-and-The-Road
  - kind: doc
    title: Daniel Holden, Learned Motion Matching (SIGGRAPH 2020 project page)
    url: https://theorangeduck.com/page/learned-motion-matching
related:
  - animation.critically-damped-spring
  - animation.linear-blend-skinning
  - animation.dual-quaternion-skinning
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The recorded animation database. The search reads frames and features; it does not change clips at runtime."
  - "The character controller's simulated trajectory, which stays the source of where the character goes."
---

## Inputs and assumptions

A database of motion capture: long takes of a person walking, running, turning, starting and stopping, stored as poses per frame. Each frame gets a small list of numbers (a feature vector) describing what matters for choosing it. At run time the game supplies the current pose and the path the player wants the character to follow over the next second or so, predicted from the stick input.

## Reference mechanism

Clavet's GDC 2016 talk introduced motion matching from work at Ubisoft Montreal. Instead of authoring a graph of short clips and transitions, the team captured five or ten minutes of a person running around, imported it as is, and at run time kept finding the frame in the capture that matches both the current pose and the desired future path, then moved there with a small blend. The talk overview says the result is almost indistinguishable from raw motion capture while staying responsive. Logical information that cannot be inferred, such as attack types, is added as markup on top of the long takes.

Holden's open-source implementation, which also contains his Learned Motion Matching variant, shows the mechanics. Each frame's feature vector holds 27 numbers: left and right foot positions and velocities, hip velocity, and the root's future position and facing direction 20, 40 and 60 frames ahead, all relative to the character. Every group is normalised and given a weight so that no group dominates by units. The query vector is built the same way from the live character and the predicted path. The search compares the query with every frame by summing squared differences, with two speed-ups: boxes around runs of 16 and 64 frames are tested first so whole runs can be skipped, and summing stops once a frame's cost passes the best found. Frames within a small window of the one already playing are excluded. The controller searches every 0.1 seconds, when the stick input settles after a change, or when the clip ends; if a better frame is found it jumps there and hides the jump with inertialization, which stores the difference between the old and new pose and lets it decay away. Holden's Learned Motion Matching page notes that memory for ordinary motion matching grows linearly with the amount of data, which is what the learned version (three neural networks replacing parts of the pipeline) addresses.

## Data contract

In: per frame of the database, a pose (joint positions, rotations, velocities) and a feature vector with its normalisation offsets and scales; per tick, the live pose features and the predicted trajectory. Out: the frame index to play and, on a switch, a transition (offsets that decay over a short half-life).

## Implementation sequence

1. Capture or collect long takes that cover the moves needed; mark clip ends.
2. For each frame compute the features: foot positions and velocities, hip velocity, and future positions and facings at a few points ahead, relative to the character.
3. Normalise each feature group: subtract each number's mean over the database and divide by the group's average standard deviation divided by its weight, so a higher weight makes that group count more.
4. Each tick, predict the desired path from the stick input and build the query vector the same way as the database features.
5. Every 0.1 seconds, or on input change or clip end, search for the frame with the lowest cost, starting from the current frame as the best so far.
6. If a different frame wins, start an inertialized transition and continue playback from that frame.

## Pitfalls and failure modes

Unbalanced weights cause either sliding feet (trajectory weighted too high) or ignoring the stick (pose weighted too high). Without excluding nearby frames the search keeps picking the next frame of the current clip and never responds. Gaps in the capture show up as poor matches no weight can fix. Searching too often causes jitter from many small jumps; too rarely makes the character feel slow. Memory grows with the database, which Holden gives as the motivation for the learned variant.

## Performance notes

The cost is one pass over the features of every frame, cut down by the bounding-box tests and early exit. Holden's page reports that the learned version has much smaller memory use; no measurements were taken for this card.

## Test vectors

Two features, query (0, 0). Database frames: A = (1, 0), cost 1; B = (0.2, 0.1), cost 0.05; C = (0, 0.3), cost 0.09. The search picks B. With the current frame A as the starting best (cost 1) and B inside A's exclusion window, B is skipped and C wins with 0.09. A box spanning x 0.5 to 2 and y -1 to 1 has a lower bound cost of 0.25 for the query, so if the best so far is under 0.25, that whole run of frames is skipped.

## Alternatives

Hand-built animation state machines with blend trees, which give exact control at the cost of authoring every transition. Learned Motion Matching, which replaces the stored data with neural networks. Neural-network controllers that generate poses directly, which the Learned Motion Matching page contrasts with motion matching on flexibility, predictability and preprocessing time.

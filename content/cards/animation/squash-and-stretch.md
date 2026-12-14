---
id: animation.squash-and-stretch
title: "Squash and stretch with anticipation, driven by springs"
summary: "Deform a character only while drawing it: scale it along its height and inversely across, pivot at the feet, and drive the amount with a spring that reacts to landings, jumps, hits and attacks, with short held poses for anticipation."
domain: animation
tags:
  - squash-and-stretch
  - animation
  - game-feel
  - springs
  - deformation
  - discovered-via-game-dna
status: draft
diagram:
  file: squash-and-stretch.svg
  alt: "Outline of Squash and stretch with anticipation, driven by springs. Left: the 6 steps of the implementation sequence in order, from \"Give each actor a deformation value, a lean value and velocities for both\" to \"Convert the deformation to vertical scale, take the reciprocal for horizontal scale, and build the transform about the feet\". Right: the implementation it describes: Game DNA squash, stretch and anticipation module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/squash-stretch/module/squash-stretch.js
    lines:
      - 97
      - 113
    sha256: 6e7accb56d621122f3d2688b2b72c2390f8b37a4ec05fbd29f6d75bd5b5e60f7
    licence: MIT
    note: "Events: landing and hits set a squash and hold it briefly, jumps and attacks set an anticipation pose, releasing a charge kicks the spring."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/squash-stretch/module/squash-stretch.js
    lines:
      - 131
      - 170
    sha256: fa52fd43e75a8a10f28e87f5b7f5157a8d09dc09adc3d16fa58b722052b89dc0
    licence: MIT
    note: "Per-substep update: targets from motion, held scripted poses eased in, then an underdamped spring for the deformation and a slower one for lean."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/squash-stretch/module/squash-stretch.js
    lines:
      - 185
      - 191
    sha256: a6d565c3d6b56164227f830b27c11e3caa4540cecdc380afbb395664922f583a
    licence: MIT
    note: "Pose: vertical scale from the deformation, horizontal scale as its inverse, a lean shear, and snapping to whole pixels in pixel mode."
implementations:
  - id: lucemia-game-dna-squash-stretch
    variant: "Game DNA squash, stretch and anticipation module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that tracks actors by id and applies a canvas transform around each actor's feet when it is drawn. Ground transitions are detected from reported motion to fire automatic land and jump events, the deformation and lean are separate springs stepped at 120 Hz, and a reduced-motion setting halves the amount."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/squash-stretch/module/squash-stretch.js
        lines:
          - 84
          - 96
        sha256: 54df852ed160ee91695c57b32a773754915fbc3dc4e1f15e196ad0a7fc7a2880
        licence: MIT
        note: "Motion report: a change from airborne to grounded fires a landing, leaving the ground upward fires a jump."
related:
  - animation.critically-damped-spring
  - gameplay.platformer-game-feel
  - gameplay.hit-stop-and-screen-shake
  - animation.verlet-secondary-motion
discovered_via:
  name: Game DNA
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: game-dna-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

Characters drawn as sprites or vector shapes on a 2D canvas, with a foot point to pivot around. The game reports each actor's velocity and whether it is on the ground, and can report events such as landing, jumping, being hit, attacking, charging and releasing. The deformation is purely visual: collision boxes and positions are unchanged.

## Reference mechanism

Squash and stretch is a classic animation principle: a body flattens on impact and stretches along its motion, while keeping its volume. In the Game DNA module the effect is a transform applied only at draw time, around the feet. The vertical scale comes from one deformation value; the horizontal scale is its reciprocal, so the drawn area stays the same. A second value shears the drawing sideways to lean into movement or an attack.

Events set the deformation. A landing pushes the value down into a squash, stronger for a faster fall, and holds that pose for about 50 ms before the spring takes over. Being hit does the same, a little weaker, and leans away from the blow. A jump or attack first plays a short anticipation pose, a small squash, for a fraction of the anticipation time (70 ms by default for attacks), then kicks the spring into a stretch; the attack also leans into the blow and holds the lean for a few frames. Charging eases into a held squash that trembles slightly, and releasing pops into a stretch.

Between events the springs do the work. The deformation follows a target with an underdamped spring at 6 Hz; the damping ratio is one minus a wobble setting of 0.55, so it overshoots and settles with a visible wobble. Lean uses a spring at 0.8 of that frequency. While airborne, the target stretch grows with vertical speed; while running on the ground a small stride bounce is added, and while idle a slow breathing cycle. Scripted poses such as holds, anticipation and charging are approached with exponential easing with a 22 ms time constant, which behaves the same at any step size; afterwards the spring takes over. The springs are integrated in substeps of 1/120 s.

If the game reports motion, the module notices ground changes itself: touching down fires a landing scaled by fall speed, and leaving the ground upward fires a jump. If the caller triggers the same landing or jump on the step where the module also detects it, only a single squash is applied. In pixel mode the scales are rounded so the sprite's height and width change by whole pixels.

## Data contract

Attach: actor id, width, height, view (side or top). Motion in: velocity, grounded flag. Event in: kind, strength, direction. Parameters: amount, squash, stretch, spring frequency, wobble, lean angle, anticipation time, walk and breathe amounts. State per actor: deformation and its velocity, lean and its velocity, current scripted pose, stride phase. Draw out: horizontal scale, vertical scale and shear, applied as a canvas transform about the foot point.

## Implementation sequence

1. Give each actor a deformation value, a lean value and velocities for both.
2. Map events to impulses or short scripted poses: squash and hold on landing and hits, anticipation before jumps and attacks, a held squash while charging, a pop on release.
3. Detect landings and jumps from changes in the grounded flag, ignoring duplicates of explicit events.
4. Compute targets from vertical speed while airborne, stride while running and breathing while idle.
5. Ease toward scripted poses, then integrate the springs in fixed substeps.
6. Convert the deformation to vertical scale, take the reciprocal for horizontal scale, and build the transform about the feet.
7. Round scales to whole pixels in pixel mode and restore the canvas after drawing.

## Pitfalls and failure modes

Scaling around the sprite's centre lifts the feet off the ground; pivot at the feet. Scaling both axes the same way changes the apparent size instead of squashing. A critically damped spring removes the wobble that makes the effect lively, while too little damping makes characters jelly. Applying the deformation to physics makes collisions unpredictable. Long anticipations make controls feel laggy.

## Performance notes

Two springs per actor per substep, plus one canvas transform per drawn actor. Thousands of actors are cheap. No timings were taken for this card.

## Test vectors

Worked from the cited module on 14 Dec 2026 with the defaults. For a deformation of -0.2 the vertical scale is 0.8 and the horizontal scale 1.25; the product is 1. The spring frequency of 6 Hz gives angular frequency about 37.7 rad/s and damping ratio 0.45, so after a landing the deformation crosses zero and overshoots before settling. A landing at the maximum fall speed sets the deformation to minus the squash amount and holds it for 50 ms.

## Alternatives

Frame-by-frame squash drawn into the sprite art. Bone scaling in a skeletal rig. Secondary motion with Verlet bodies for hair, tails and cloth.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

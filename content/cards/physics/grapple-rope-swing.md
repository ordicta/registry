---
id: physics.grapple-rope-swing
title: "Grappling hook with pendulum swing and rope wrapping"
summary: "Fire a hook that catches a ring or surface, hang the character on a fixed-length rope as a pendulum, let the player pump, reel and release with momentum, and wrap the rope around corners with added and removed pivots."
domain: physics
tags:
  - grapple
  - rope
  - pendulum
  - swing
  - platformer
  - discovered-via-game-dna
status: draft
diagram:
  file: grapple-rope-swing.svg
  alt: "Outline of Grappling hook with pendulum swing and rope wrapping. Left: the 6 steps of the implementation sequence in order, from \"Aim and pick a target, preferring rings inside the assist cone, otherwise the first surface along the aim\" to \"Rebuild velocity from the movement and cap speed\". Right: the implementation it describes: Game DNA grappling hook and swing module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/grapple-swing/module/grapple-swing.js
    lines:
      - 218
      - 231
    sha256: 7ab807710b185a808e54da66181b1fde579ec417653bf36cf38eaa22ef30ec52
    licence: MIT
    note: "Attaching: set the first pivot at the hook point, start the rope at the current distance and take in the tightening over the next moments."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/grapple-swing/module/grapple-swing.js
    lines:
      - 233
      - 247
    sha256: 7962528238ab46ca6504c411dee6cb556d9211dd21087acb2c238dcac4ef6e27
    licence: MIT
    note: "Releasing: scale the current velocity by the release boost, add an upward boost for a jump release, and carry the momentum afterwards."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/grapple-swing/module/grapple-swing.js
    lines:
      - 304
      - 341
    sha256: bc0019f2f2d05355001e05a1be857eed1f52b3795e29e1da7ededc291fe6e40f
    licence: MIT
    note: "Wrapping: remove the last pivot when the rope swings back past it and the line is clear, otherwise add the corner the rope first touched, found by searching along the hand's motion."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/grapple-swing/module/grapple-swing.js
    lines:
      - 424
      - 458
    sha256: 39a8d8944875733553544a2dc8d0fc09020aa993a7f092a9d71e893476f8aa86
    licence: MIT
    note: "Swing step: reel within limits, apply gravity and pumping along the tangent, integrate, pull the position back onto the circle around the last pivot if the rope is taut, and rebuild velocity from the movement."
implementations:
  - id: lucemia-game-dna-grapple-swing
    variant: "Game DNA grappling hook and swing module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free side-view grappling module that takes the character body, velocity, solid test and gravity from the game and returns whether it is driving the body and the velocity to use. It supports aim assist toward rings, hook flight that can snag, surface anchors, reeling in and out, carried momentum after release with air braking, and rope drawing."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/grapple-swing/module/grapple-swing.js
        lines:
          - 185
          - 199
        sha256: 84742903c1cc9279800e32b5caaafaafe6f3cd76ca1c7a253b063f6ffcf6f6b4
        licence: MIT
        note: "Choosing what a shot would hit: rings inside the aim-assist cone or the first solid surface along the aim."
related:
  - physics.xpbd-distance-constraints
  - physics.character-controller
  - gameplay.platformer-game-feel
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

A side-view character with position, velocity, grounded flag and facing, moved by the game's own controller with gravity. The game provides a solid test in world coordinates, tile size and buttons for firing, holding, reeling, pumping and jumping. The grapple returns whether it controls the body and the velocity to apply. Rings can be placed as hook points.

## Reference mechanism

A grappling hook lets a character swing across gaps like a pendulum. In the Game DNA module the hook is fired along an aim set by facing and up or down, or by pointer or stick. Rings within an aim-assist cone can snap the aim. The hook flies toward the chosen point and bites a ring or a solid surface; if the rope between hand and hook crosses solid ground on the way, the shot snags and retracts.

On attaching, the hook point becomes the first pivot, and the rope length starts as the distance from hand to anchor. A small tightening is then reeled in gradually over about 120 ms, so the character is never jerked to a new position in one step.

While attached, the swing is simulated by position. Gravity and a pumping force are added to the velocity; pumping pushes along the rope's tangent in the direction pressed, which builds swing amplitude like pumping a swing. Velocity is lightly damped and integrated to a proposed position. If the proposed position is farther from the last pivot than the free rope length, the rope is taut and the position is pulled back onto the circle around the pivot, with the correction limited per step. The new velocity is then the actual movement divided by the step time, so the rope removes the outward part of the velocity while keeping the tangential part. Speed is capped so the character cannot tunnel through thin walls. Reeling changes the rope length within limits; paying out only adds slack while the rope is pulled.

The rope wraps around corners. Each step, if the line from the last pivot to the hand crosses solid ground, the module finds where along the hand's movement the rope first touched, by searching between the previous and current hand positions, picks the corner there, and adds it as a new pivot, recording which side the rope wraps on and adding the wrapped segment to the fixed length. Unwrapping happens when the hand crosses back over the line joining the two most recent pivots and nothing blocks the straight line from the hand to the pivot before them; that corner is then dropped and the length it held is released.

Releasing keeps momentum: the velocity is multiplied by a release boost, and a jump release adds an upward boost. For a short time afterwards the module keeps driving the horizontal velocity so the game's air drag does not erase the swing, ending when the character lands, slows to walking pace or hits a wall.

## Data contract

Body in: position, velocity, grounded, facing, hand point. Input: fire, hold, release, reel direction, pump direction, jump. World: solid test, tile size, gravity, rings. Parameters: range, hook speed, reel speed, minimum and maximum length, tightening, swing force, release and jump boosts, carry time, aim cone, max step. State: hook state (idle, shot, attached, retract), pivots with wrap side, rope length, fixed wrapped length, tightening left, carried velocity. Output: active flag, flying flag, velocity to apply, events.

## Implementation sequence

1. Aim and pick a target, preferring rings inside the assist cone, otherwise the first surface along the aim.
2. Fly the hook to the target and attach, or retract on a miss or snag.
3. Store the anchor as the first pivot and the rope length as the current distance, tightening gradually.
4. Each step, update wrapping by adding touched corners or removing pivots swung past.
5. Apply gravity and tangent pumping, integrate, and project back onto the circle around the last pivot when taut.
6. Rebuild velocity from the movement and cap speed.
7. On release, boost and carry momentum for a short time.

## Pitfalls and failure modes

Treating the rope as a spring makes the swing bouncy and stretchy; a hard length constraint keeps it taut. Correcting position without rebuilding velocity leaves outward velocity that fights the rope. Not wrapping lets the rope pass through corners. Ignoring the velocity returned after release drops the character straight down. Large steps let fast swings pass through thin walls. Adding gravity after the returned velocity cancels the swing.

## Performance notes

Each step does a few segment checks against tiles for wrapping and a constant amount of arithmetic. Corner searches use a fixed number of bisection steps. No timings were taken for this card.

## Test vectors

Worked from the cited module on 14 Dec 2026. A character hanging straight below an anchor stays still apart from pumping. Released at the bottom of a swing with horizontal speed 200 px/s and a release boost of 1.1, it leaves at 220 px/s. A proposed position 10 px beyond the free length is pulled back to the circle, limited to half the maximum step per correction if the excess is larger. Wrapping around one corner splits the rope into a fixed segment and a free segment that swings around the corner.

## Alternatives

Verlet rope chains with distance constraints, which sag and bend but cost more. Fixed swing points placed by the level designer. Zip lines that pull the character along a straight path.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

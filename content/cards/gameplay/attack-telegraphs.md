---
id: gameplay.attack-telegraphs
title: "Attack telegraphs that fill before they hit"
summary: "Warn of an incoming attack with a circle, cone or line that fills over a wind-up, and deal damage only when the fill completes, never sooner than a minimum warning, hitting each target once per attack."
domain: gameplay
tags:
  - telegraph
  - boss-fight
  - combat
  - readability
  - fairness
  - discovered-via-game-dna
status: draft
diagram:
  file: attack-telegraphs.svg
  alt: "Outline of Attack telegraphs that fill before they hit. Left: the 6 steps of the implementation sequence in order, from \"Describe attacks and phases as data and validate them against the minimum telegraph\" to \"Test targets against the shape and call the game's hit function once per target per attack\". Right: the implementation it describes: Game DNA boss telegraphs and phase bar module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/boss-telegraphs/module/boss-telegraphs.js
    lines:
      - 89
      - 95
    sha256: f53fbd248019ee70d61020bdc05332ac060c9d699976c4e6ce2db3a87fda61f8
    licence: MIT
    note: "Point tests for the three danger shapes: circle (optionally a half dome), cone within a half-angle and radius, and a line as an oriented rectangle."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/boss-telegraphs/module/boss-telegraphs.js
    lines:
      - 110
      - 124
    sha256: 5d3fc9de262255425053daec9556c9d8cef4f275f4b076f53b31fe7b19625852
    licence: MIT
    note: "Target tests: a target with a box overlaps a circle by closest point, a line by separating axes, and a cone by sampling a grid of points in the box."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/boss-telegraphs/module/boss-telegraphs.js
    lines:
      - 347
      - 356
    sha256: f9e0530560c79e503d978535fb01d5602c799a377c29962da2101743d55d84f9
    licence: MIT
    note: "Starting an attack: the wind-up is the attack's own time divided by the phase speed, but never shorter than the minimum telegraph."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/boss-telegraphs/module/boss-telegraphs.js
    lines:
      - 417
      - 434
    sha256: f8948e3ebababcbcc91af674a6d76906db4ee5abc67fb8363334774e65fa3539
    licence: MIT
    note: "Advancing parts: each shape starts filling after its delay and resolves once its wind-up has passed."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/boss-telegraphs/module/boss-telegraphs.js
    lines:
      - 435
      - 447
    sha256: f993cb0afd21ec5fd30a83a45502e5596c9aae54c0bc4ec5ffbec61f7be1bf51
    licence: MIT
    note: "Resolving: find targets inside the shape and skip any target already hit by this attack."
implementations:
  - id: lucemia-game-dna-boss-telegraphs
    variant: "Game DNA boss telegraphs and phase bar module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that runs a boss attack pattern given as data: phases keyed to health fractions, each with a cycle of attacks and a speed. It draws the danger shapes and a boss health bar with phase notches, shows a phase banner, and calls the game's hit function once per target per attack."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/boss-telegraphs/module/boss-telegraphs.js
        lines:
          - 304
          - 310
        sha256: 379e0eabd9dfa167c6f2e8be9ad1becb500cc06dd377c8bc91a30077de530873
        licence: MIT
        note: "Phase from the boss health fraction, and the phase speed that shortens wind-ups."
related:
  - ai.shadowcasting-fov
  - gameplay.hit-stop-and-screen-shake
  - gameplay.effects-and-attributes
discovered_via:
  name: Game DNA
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: game-dna-2026-12-14
updated: 2026-12-22
leave_alone:
  - "Health and damage values. The module reports which target was hit, once per attack, and the game decides what that costs."
  - "Boss and target positions, which it only reads when it builds and resolves a shape."
  - "The minimum warning time, which a faster phase cannot shorten."
---

## Inputs and assumptions

A boss or strong enemy that attacks in patterns, targets with positions or boxes, and a fixed step. The pattern is data: attacks with one or more shapes, a wind-up time, a recovery time and delays between shapes; phases that start at health fractions and list a cycle of attacks and a speed. The module decides who is inside a shape when it resolves and calls the game's hit function; damage numbers stay the game's business.

## Reference mechanism

A telegraph is a visible warning of where an attack will land. The player sees the danger area fill and has time to move out. In the Game DNA module a shape is a circle, a cone or a line (an oriented rectangle). While the shape fills, it shows the area at growing strength; when the fill is complete the attack resolves.

Each attack starts by computing its wind-up in fixed steps: the attack's own wind-up time divided by the current phase speed, rounded, but never less than the minimum telegraph, 600 ms by default. Each shape in the attack can have its own delay. A shape waits until its delay, builds its geometry from the boss and the targets (for example aimed at a target), fills for the wind-up, and then resolves. Resolution tests every target against the shape. A point target uses the shape's point test. A box target overlaps a circle when the circle centre's closest point in the box is within the radius; a line uses the separating axis test between the line's four corners and the box; a cone samples a 7 by 7 grid of points across the box. The attack remembers which targets it has already hit, so overlapping shapes of one attack still hit each target only once.

Phases advance as the boss loses health and never go back, so healing the boss does not replay a phase. When a phase changes, the attack already under way finishes, then a phase banner is shown and new attacks wait until it has been read. Later phases can speed attacks up, but the minimum telegraph still applies, so speed never makes a warning shorter than the floor. If the boss dies, filling shapes are cancelled rather than resolved. The pattern checker reports attacks whose wind-up would fall below the minimum at the fastest phase speed.

## Data contract

Pattern: phases with health thresholds, speed and attack cycle; attacks with shapes (type, size, angle, delay), wind-up and recovery. Inputs each step: boss state (position, health, dead), targets (id, position or box). Parameters: minimum telegraph, first delay, banner, style. State: step counter, phase, cycle index, current attack with parts (waiting, filling, bursting, cancelled) and hit ids. Output: hit calls with target id and attack name, and drawn shapes.

## Implementation sequence

1. Describe attacks and phases as data and validate them against the minimum telegraph.
2. Pick the phase from the boss health fraction, never moving back.
3. Start the next attack in the phase cycle after the recovery of the last one.
4. Compute the wind-up as the attack wind-up divided by phase speed, floored at the minimum.
5. For each shape, wait for its delay, build its geometry, fill it over the wind-up, then resolve.
6. Test targets against the shape and call the game's hit function once per target per attack.
7. On a phase change, let the current attack finish, show the banner and hold new attacks; cancel fills if the boss dies.

## Pitfalls and failure modes

Resolving damage when the shape appears, or partway through the fill, makes the warning useless. Letting later phases shorten warnings below reaction time feels unfair. Hitting a target once per shape rather than once per attack multiplies damage for overlapping shapes. Testing only a target's centre misses hits on large bodies. Replaying phase banners after a heal confuses players. Starting a new attack while the banner is up hides the warning.

## Performance notes

Each resolving shape tests every target with a few arithmetic operations, or 49 point samples for a cone against a box. Boss fights have few targets, so this is negligible. No timings were taken for this card.

## Test vectors

Worked from the cited module on 14 Dec 2026 at 60 Hz with a 600 ms minimum. An attack with a 1000 ms wind-up in a phase of speed 1 fills for 60 steps. In a phase of speed 2 it would fill for 30 steps, which is 500 ms, so the minimum raises it to 36 steps. A point at distance 50 from a cone apex of radius 80 and half-angle 30 degrees is inside if its angle differs from the cone's by at most 30 degrees. A target standing in two overlapping shapes of the same attack takes one hit.

## Alternatives

Enemy attack animations that show the wind-up on the body instead of on the ground. Turn-based intent icons that announce the next move. Threat range overlays on tactics maps.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

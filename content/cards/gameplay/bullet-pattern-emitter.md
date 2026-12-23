---
id: gameplay.bullet-pattern-emitter
title: "Bullet patterns described as data"
summary: "Describe enemy bullet patterns as data, such as fans, rings, spirals, flowers, waves and walls with gaps, fire them in timed bursts from pooled bullets with speed and turn curves, and test that the player can still find a gap to survive."
domain: gameplay
tags:
  - bullet-hell
  - patterns
  - projectiles
  - pooling
  - shooter
  - discovered-via-game-dna
status: draft
diagram:
  file: bullet-pattern-emitter.svg
  alt: "Outline of Bullet patterns described as data. Left: the 6 steps of the implementation sequence in order, from \"Normalise pattern data and fill defaults, expanding layers\" to \"Draw cached halos, bodies and effects\". Right: the implementation it describes: Game DNA bullet-pattern emitter module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/bullet-patterns/module/bullet-patterns.js"
    lines: [287, 326]
    sha256: a7a654c3015f9f6e3597d6dabab4a1df056c027bf126c640bd50a2b46e33347d
    licence: MIT
    note: "Firing one burst: base direction and aim, per-burst rotation and speed step, and angles for fans, rings, spirals and flowers."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/bullet-patterns/module/bullet-patterns.js"
    lines: [327, 349]
    sha256: 548db016bca738751e4e472c3b5c2b7c740390e3ca4d4db4de54967ba23965ee
    licence: MIT
    note: "Line walls with gaps that shift per burst, jitter, muzzle offset, spawning, and starting layered patterns."
implementations:
  - id: lucemia-game-dna-bullet-patterns
    variant: "Game DNA bullet-pattern emitter module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module where patterns are objects or layers with shape, count, spread, speed, acceleration, speed and turn curves, bursts, rotation per burst, petals, wave amplitude and wall gaps. Bullets come from fixed pools and can split into sub-patterns. A safe-gap analysis checks that a gap wide enough for the player stays reachable."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/bullet-patterns/module/bullet-patterns.js"
        lines: [709, 730]
        sha256: 3184f93be3b2e5cdd0bf226cc391e49920b7b534a583bb9c0401954b86b337ca
        licence: MIT
        note: "The safe-gap analysis: simulating a pattern against a band the player can move along, tracking free positions and reachability."
related:
  - rendering.particle-system-emitters
  - engine.generational-slot-map
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-23
leave_alone:
  - "The player's position and hit circle, which are read through a callback and never written."
  - "Lives, damage and brief invulnerability. The module asks whether the player can be hit, reports the hit, and leaves the outcome to the game."
---

## Inputs and assumptions

A shooter where enemies fire many bullets. Patterns are data records, optionally layered. The game gives emitter positions, a base direction or the player's position for aimed shots, and advances the emitter in fixed steps. Bullets have small hit circles, separate from their drawn size.

## Reference mechanism

Each pattern record picks one shape, which may be a single shot, a fan, a ring, a spiral, an aimed shot, a flower, a wave or a line. It gives the bullet count, spread angle, speed, acceleration and speed limits, optional curves for speed and turn over the bullet's age, gravity, number of bursts and interval, rotation or spin added per burst, speed change per burst, jitter, and shape-specific values such as petals and depth for flowers, amplitude and frequency for waves, and width and gap spacing for lines. Arrays of patterns form layers fired together.

Firing creates a shot record that tracks remaining bursts. Each burst reads the emitter position, starts from the base angle, aims at the player if asked, and adds the pattern's angle plus per-burst rotation times the burst index. Fans, aimed shots and waves spread bullets evenly across the spread angle. Rings, spirals and flowers space bullets evenly around the circle. Flowers scale each bullet's speed by a cosine of its angle times the petal count, so speed dips between petals. Lines place bullets across a width perpendicular to the direction and can leave out every Nth bullet, shifting the gap each burst. Jitter adds seeded random angle or speed.

Bullets are taken from a fixed pool, so firing does not allocate each frame. Each step updates speed from acceleration and curves, applies turning and gravity, moves the bullet, and handles lifetime, hits, grazing and splitting into a sub-pattern. Bullet sprites are drawn once and reused, each with a white middle, a tinted edge, a dark rim and a glow, and every glow is painted before any bullet body.

A static analysis fires a pattern toward a player at a given distance and samples a band the player can move along, an arc or a line. At each step it marks band positions touched by any bullet's hit circle. It reports whether the widest free gap is at least the player's hitbox at every step, and whether a player with a limited movement speed can keep to safe spots throughout, by expanding the reachable set by the distance movable per step and keeping only free cells.

## Data contract

Pattern: shape, count, spread, angle, aim, speed, acceleration, limits, curves, turn, gravity, bursts, interval, rotate, spin, speed step, jitter, shape options, kind, size, colour, life, split. Runtime: pooled bullets with position, velocity, angle, age, pattern reference; shot records with bursts left and timers. Analysis output: whether the gap and reachability checks pass, the smallest gap and when it happens.

## Implementation sequence

1. Normalise pattern data and fill defaults, expanding layers.
2. Start a shot record for each pattern with its bursts and interval.
3. For each burst, compute the base direction, apply aim and per-burst rotation, and compute each bullet's angle, speed and offset for the shape.
4. Spawn bullets from the pool.
5. Each step, update bullet speed, turning and position, and handle splits, hits and expiry.
6. Draw cached halos, bodies and effects.
7. Optionally run the safe-gap analysis to check a pattern is survivable.

## Pitfalls and failure modes

Allocating bullets per shot causes garbage collection hitches in dense patterns. Using the drawn sprite size as the hit circle makes patterns feel unfair. Walls without gaps, or gaps that move faster than the player, create unavoidable hits. Random jitter without a seed breaks replays. Drawing bodies before halos lets crowds hide bullet cores.

## Performance notes

Cost grows with live bullets: each is updated and drawn once per step, with cached sprites. Pools bound memory. The analysis simulates the pattern once per check. No timings were taken for this card.

## Test vectors

Worked from the cited rules on 15 Dec 2026. A ring of 8 bullets spaces them 45 degrees apart. A fan of 7 over 70 degrees spaces neighbours about 11.7 degrees apart, centred on the base direction. A line with a gap every 4th bullet leaves out indices 0, 4, 8 and so on in the first burst, shifted by the gap shift in later bursts.

## Alternatives

Scripted bullet routines written in code per enemy. Particle systems with emission shapes, which handle visuals but not gameplay hit rules. Timeline tools that author patterns visually.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

---
id: ai.stealth-vision-cones
title: "Stealth vision cones with suspicion meters"
summary: "Give each guard a view cone cut short by walls, fill a suspicion meter while the player is seen, faster when close and near the centre, and move through suspicious, alert and searching states."
domain: ai
tags:
  - stealth
  - vision-cone
  - guards
  - suspicion
  - detection
  - discovered-via-game-dna
status: draft
diagram:
  file: stealth-vision-cones.svg
  alt: "Outline of Stealth vision cones with suspicion meters. Left: the 5 steps of the implementation sequence in order, from \"Add guards with position, facing, patrol and per-guard overrides\" to \"Build or reuse the visible polygon and draw cones, then draw state marks\". Right: the implementation it describes: Game DNA vision cones module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/vision-cones/module/vision-cones.js"
    lines: [368, 397]
    sha256: 2bc8c00d1f08f0d51facec21c08dd4fd3e6c99d8eabfa80774a61fe3bd5af578
    licence: MIT
    note: "Testing whether the player is inside a guard's cone and range, whether a wall blocks the line, and how cover shortens sight."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/vision-cones/module/vision-cones.js"
    lines: [379, 397]
    sha256: b57dc12ce2cc5abc60a39efe39aaed07cbb7caee9d153dd578a6302eafd1957a
    licence: MIT
    note: "Filling and draining the suspicion meter and changing state."
implementations:
  - id: lucemia-game-dna-vision-cones
    variant: "Game DNA vision cones module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free, deterministic browser module that builds each guard's visible area as a ray-cast polygon clipped by walls, runs suspicion, alert and search states, supports patrols with look-around turns, hiding spots such as tall grass and shadows, noise events, and calls for help to nearby guards."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/vision-cones/module/vision-cones.js"
        lines: [444, 474]
        sha256: 3195025262cd962bf938f73bcb76a7f1d44956b4beb298be4e75ab0a0c874f60
        licence: MIT
        note: "Building the visible polygon: evenly spaced rays across the cone plus rays toward nearby wall corners, cached until the guard or walls change."
related:
  - ai.monster-senses
  - ai.shadowcasting-fov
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
  - "The walls, cover and player position, which are only read to work out what a guard can see."
  - "What an alert leads to. The module reports state changes and calls for help, and the game decides the consequences."
---

## Inputs and assumptions

Guard positions and facing, the player's position, walls as a tile grid or rectangles, optional hiding spots, and settings for range, cone width, reaction time and decay. The module reads the world and reports state changes; the game decides what happens when a guard is alerted.

## Reference mechanism

Each update, a guard checks the player in three steps. First the distance and the angle away from the guard's look direction decide whether the player is inside the cone and within range; an optional small all-round radius lets a guard notice someone right beside it. Second, a ray from the guard toward the player checks that no wall is hit before reaching the player. Third, the player counts as seen only if the distance is within the range reduced by the cover at the player's position, so tall grass or shadow shortens sight.

The suspicion meter fills only while the player is seen. Its rate grows when the player is close and when the player is near the middle of the cone, and doubles while the guard is searching. A full meter puts the guard on alert and it calls nearby guards, which become suspicious and learn the last seen position. When sight is lost, an alerted guard holds its alert for a while, then searches while the meter drains slowly. A suspicious guard waits briefly, then calms down as the meter drains. Marks above the guard show a question mark while suspicious and an exclamation mark when alerted.

The drawn cone is a visibility polygon: rays are cast across the cone at even angles, plus rays just to either side of nearby wall corners, and each ray stops at the first wall or at the range. The polygon is cached until the guard moves, turns or the walls change.

## Data contract

Inputs: guards, player point, walls, cover areas, noises. Settings: range, field of view, near radius, reaction time, closeness boost, hold and decay times, alert hold, search time, call radius. State per guard: suspicion from 0 to 1, state (calm, suspicious, alert, search), last seen point, timers. Output: drawn cones and marks, and events for state changes, alerts, calls and noise.

## Implementation sequence

1. Add guards with position, facing, patrol and per-guard overrides.
2. Each update, move guards along patrols or toward targets.
3. Test cone, range, line of sight and cover for each guard.
4. Fill or drain the suspicion meter and change state, calling for help on alert.
5. Build or reuse the visible polygon and draw cones, then draw state marks.

## Pitfalls and failure modes

A cone drawn as a plain triangle shows through walls; clip it with rays. Rays spaced evenly can miss thin wall corners, so add rays toward corners. Instant detection feels unfair; a meter that fills over time gives the player a chance to hide. Guards that forget the player the moment sight is lost look blind; keep the last seen point and search.

## Performance notes

Sight tests are cheap per guard. Polygon building casts tens to hundreds of rays per guard and is cached by position, facing and wall version.

## Test vectors

A player standing in front of a guard within range and in the open is seen. A wall between them blocks sight. A player in tall grass is seen only at shorter range. A player seen for long enough triggers alert, and losing sight leads to search and then calm.

## Alternatives

Tile-based field of view suits grid games. A simple distance check without walls suits open arenas.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

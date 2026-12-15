---
id: gameplay.side-view-clash-cut-in
title: "Side-view clash scenes for turn-based attacks"
summary: "When an attack is confirmed in a turn or tactics battle, cut to a staged side-view scene: the attacker dashes in and strikes, the target reacts, damage and health changes play, counters follow, and the scene ends on the new health."
domain: gameplay
tags:
  - battle
  - cut-in
  - attacks
  - turn-based
  - presentation
  - discovered-via-game-dna
status: draft
diagram:
  file: side-view-clash-cut-in.svg
  alt: "Outline of Side-view clash scenes for turn-based attacks. Left: the 5 steps of the implementation sequence in order, from \"Place both units and choose sides\" to \"Hold the end tableau and close\". Right: the implementation it describes: Game DNA clash-cutin module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/clash-cutin/module/clash-cutin.js"
    lines: [433, 467]
    sha256: a3fea7f42ab5eef1378f0c3c708d9943af9683fa53f27925a820eaa2506b66ae
    licence: MIT
    note: "Building the timeline of each strike: crouch, dash, wind-up, swing, impact, hit-stop, reaction, return and knockout times."
implementations:
  - id: lucemia-game-dna-clash-cutin
    variant: "Game DNA clash-cutin module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module implementing this technique, with drawing, input and deterministic timing driven by the game's own updates."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/clash-cutin/module/clash-cutin.js"
        lines: [433, 467]
        sha256: a3fea7f42ab5eef1378f0c3c708d9943af9683fa53f27925a820eaa2506b66ae
        licence: MIT
        note: "Building the timeline of each strike: crouch, dash, wind-up, swing, impact, hit-stop, reaction, return and knockout times."
related:
  - ui.combat-forecast-window
  - gameplay.hit-stop-and-screen-shake
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

Attacker and defender, strikes with results and damage, final health, and terrain.

## Reference mechanism

The game passes the attacker, defender, the list of strikes with results and damage, and final health. The scene does not roll dice or compute damage.

Each strike is placed on a timeline after the intro. A critical hit adds a gleam before the action. A melee strike crouches, dashes to a contact point that leaves a small gap, winds up, swings and hits. Ranged and magic strikes stay in place and release after a wind-up.

At impact, the scene stops briefly, longer for critical hits, then the target reacts and health drains. The striker returns. A knockout adds a fall. Captions name the action, critical hits and counters.

After the last strike, the end tableau with new health holds, then the scene closes. Backdrops are drawn to match the terrain, with parallax layers.

## Data contract

Inputs: units, strikes, results, terrain. Settings: intro time, hit-stop frames, hold time. State: phase, timeline, current strike. Output: staged scene and events.

## Implementation sequence

1. Place both units and choose sides.
2. Build the timeline for each strike.
3. Play crouch, dash, wind-up, swing and impact.
4. Show reactions, numbers and knockouts.
5. Hold the end tableau and close.

## Pitfalls and failure modes

Computing damage in the scene can disagree with the game. Bodies overlapping at contact look wrong. Long scenes slow battles; allow skipping.

## Performance notes

Drawn sprites and backdrops cached per terrain.

## Test vectors

A melee strike dashes in and hits with a gap between bodies. A critical hit lasts longer in hit-stop. A counter follows the attack.

## Alternatives

On-map attack animations. Static battle screens.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

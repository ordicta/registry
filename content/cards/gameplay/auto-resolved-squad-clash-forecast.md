---
id: gameplay.auto-resolved-squad-clash-forecast
title: "Auto-resolved squad clashes with a forecast"
summary: "Resolve squad fights automatically after setup: place each side on a grid with front and back rows, simulate the clash from a seed with units choosing actions by rules, record a log, and forecast each unit's health before it starts."
domain: gameplay
tags:
  - squad
  - auto-battle
  - forecast
  - tactics
  - simulation
  - discovered-via-game-dna
status: draft
diagram:
  file: auto-resolved-squad-clash-forecast.svg
  alt: "Outline of Auto-resolved squad clashes with a forecast. Left: the 5 steps of the implementation sequence in order, from \"Normalise both squads into records\" to \"Play back the log and apply results\". Right: the implementation it describes: Game DNA squad-clash module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/squad-clash/module/squad-clash.js"
    lines: [187, 200]
    sha256: c804538753652fb7daf2f7854a5d21bb609176a3dcf721a0f3b1009bc437f150
    licence: MIT
    note: "Normalising a squad: reading units, their rows and columns, tags and stats into simulation records."
implementations:
  - id: lucemia-game-dna-squad-clash
    variant: "Game DNA squad-clash module"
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
        path: "elements/squad-clash/module/squad-clash.js"
        lines: [187, 200]
        sha256: c804538753652fb7daf2f7854a5d21bb609176a3dcf721a0f3b1009bc437f150
        licence: MIT
        note: "Normalising a squad: reading units, their rows and columns, tags and stats into simulation records."
related:
  - gameplay.squad-formation-front-and-back-rows
  - ui.combat-forecast-window
  - ai.conditional-tactic-rules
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

The game's own state, input and update loop; the module adds the technique on top without changing the game's rules unless noted.

## Reference mechanism

Each side is a squad on a grid with a front row and a back row. Squads can be given as a list or as slots, and each unit is normalised into a record with row, column, tags, health and stats.

The simulation is pure: the same squads, choices and seed produce the same log. Units act in order, choose actions by tactic rules, and attacks respect row rules, such as melee reaching only the front row while it stands.

Before committing, the player can see a forecast produced by running the simulation, showing each unit's health afterwards and the likely outcome. The clash is then played back from the log.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Normalise both squads into records.
2. Let the player arrange units and see the forecast.
3. Simulate the clash from the seed.
4. Record actions and results in a log.
5. Play back the log and apply results.

## Pitfalls and failure modes

Forecast and result differ if the seed changes. Normalising missing stats to zero weakens units. Playback must follow the log.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

The same seed gives the same clash. The forecast matches the result. Front rows protect back rows.

## Alternatives

Player-controlled turn battles. Simple stat comparisons.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

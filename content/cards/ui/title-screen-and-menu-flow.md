---
id: ui.title-screen-and-menu-flow
title: "Title screen and menu flow with options and pause"
summary: "Add the screens around play: a title logo over the game's own backdrop, a main menu with rows such as start, options and credits, option rows for volume and controls saved to storage, and a pause menu that opens only when allowed."
domain: ui
tags:
  - title
  - menu
  - options
  - pause
  - screens
  - discovered-via-game-dna
status: draft
diagram:
  file: title-screen-and-menu-flow.svg
  alt: "Outline of Title screen and menu flow with options and pause. Left: the 5 steps of the implementation sequence in order, from \"Show the title logo over the backdrop\" to \"Open pause only when allowed, with transitions\". Right: the implementation it describes: Game DNA title-menu module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/title-menu/module/title-menu.js"
    lines: [205, 222]
    sha256: 8978596d2f915c5db18cc8d6e776c6320ec2b55a6c2db982db22734d8f1901ae
    licence: MIT
    note: "Deciding whether pausing is allowed now, and building the rows of a screen."
implementations:
  - id: lucemia-game-dna-title-menu
    variant: "Game DNA title-menu module"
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
        path: "elements/title-menu/module/title-menu.js"
        lines: [205, 222]
        sha256: 8978596d2f915c5db18cc8d6e776c6320ec2b55a6c2db982db22734d8f1901ae
        licence: MIT
        note: "Deciding whether pausing is allowed now, and building the rows of a screen."
related:
  - ui.bevelled-windows-and-pointer-cursor
  - gameplay.input-rebinding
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

On load, the game's own title backdrop stays on screen and a bold pixel logo of the game's name is laid over it, built from a bitmap font with doubled strokes, a vertical gradient and an outline.

Screens are lists of rows: buttons, option sliders and toggles. The main menu offers start, options and credits. Options follow a schema, and values are stored so they persist. Layout is a pure function of the view size and state, so screens fit different sizes.

A pause menu opens only when pausing is allowed: not during transitions, and only when the game says it can pause or play has started. Transitions fade between screens, and input moves a cursor through rows.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Show the title logo over the backdrop.
2. Build menu rows for each screen.
3. Handle input to move and choose rows.
4. Save option values to storage.
5. Open pause only when allowed, with transitions.

## Pitfalls and failure modes

Pausing during a transition can leave screens stuck. Unsaved options reset. Layout tied to one size breaks on others.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Start begins play. Changing volume persists after reload. Pause is refused on the title screen.

## Alternatives

Hard-coded menus. Engine UI toolkits.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

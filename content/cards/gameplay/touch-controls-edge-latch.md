---
id: gameplay.touch-controls-edge-latch
title: "On-screen touch controls that never drop a quick tap"
summary: "Show a direction pad or stick with buttons on touch screens, merge touch, keyboard and gamepad into one set of actions, and keep each press until the game has stepped, so taps between steps still register."
domain: gameplay
tags:
  - touch
  - mobile
  - input
  - latch
  - virtual-gamepad
  - discovered-via-game-dna
status: draft
diagram:
  file: touch-controls-edge-latch.svg
  alt: "Outline of On-screen touch controls that never drop a quick tap. Left: the 6 steps of the implementation sequence in order, from \"Detect touch devices and lay out controls around the canvas within safe areas\" to \"Release all actions on blur or when hidden\". Right: the implementation it describes: Game DNA touch controls module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/touch-controls/module/touch-controls.js"
    lines: [113, 127]
    sha256: d3b9a585392d30f49272987118553dab02132a062dccd73bb77439b43a298a0a
    licence: MIT
    note: "Releasing a synthetic key: holding the release back until the next step if the press happened in the same step, and combining sources per action."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/touch-controls/module/touch-controls.js"
    lines: [143, 160]
    sha256: 5bc25b1ee42b6af07cd3c41766a2305f1fd4193398df493a909d6df6352e25f2
    licence: MIT
    note: "Holding back a real key-up that arrives in the same step as its key-down, and sending it after the next step."
implementations:
  - id: lucemia-game-dna-touch-controls
    variant: "Game DNA touch controls module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that lays out a pixel-art direction pad or an on-screen stick, A and B buttons and a start pill below, beside or over the canvas, tracks each finger, supports sliding between directions, hides itself when a keyboard is used, respects safe areas, and releases everything when the page loses focus or is hidden."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/touch-controls/module/touch-controls.js"
        lines: [104, 112]
        sha256: a4ae42a21c6cfa5cf1362cec3754630e86b7b09769bcf441603ec167f93e955d
        licence: MIT
        note: "Sending a synthetic key-down for a touch press, merging repeated presses in the same step."
related:
  - gameplay.input-rebinding
  - gameplay.stick-dead-zones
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
  - "The game's own key handling. In event mode a real key press passes through untouched; only a very quick key-up may be held back and sent again after the next step."
  - "The action map. On-screen buttons send the key codes the game already uses, so its rules need no touch version."
---

## Inputs and assumptions

Pointer or touch events on the page, keyboard events and gamepads. The game reads input either by polling held actions each step or by listening to key events. The module can work in either mode.

## Reference mechanism

Each action keeps a set of sources that currently hold it: fingers, keys and gamepad buttons. The action is down while any source holds it. Touch controls are drawn only on touch devices, or when forced, and hide when a real keyboard key is pressed.

A quick tap can begin and end between two game steps, so a polling game would never see it. To prevent that, a press is latched: the release is held back until the game has run a step after the press. For games that listen to key events, touch presses are sent as synthetic key events, and a release in the same step as the press is postponed until after the next step. Real key-ups that arrive in the same step as their key-down can be held back the same way and re-sent later unchanged. If the game does not tell the module when it steps, releases are delayed by about two frames instead.

When the page loses focus or becomes hidden, every held action is released so nothing sticks.

## Data contract

Inputs: pointer, touch, keyboard and gamepad state, step notifications. Settings: layout, size, visibility mode, latch mode, event or poll mode. State: sources per action, latched presses, step counters, pending releases. Output: pressed, held, released and repeated queries, an axis vector, and synthetic key events.

## Implementation sequence

1. Detect touch devices and lay out controls around the canvas within safe areas.
2. Track each finger and map it to directions or buttons.
3. Merge sources per action and latch presses with the step they happened on.
4. Delay releases that arrive before the next step, including real key-ups when configured.
5. Answer the game's queries or send synthetic key events.
6. Release all actions on blur or when hidden.

## Pitfalls and failure modes

Without latching, fast taps on phones are missed by games that poll once per frame. Stuck inputs happen if a finger leaves the page without a release. Drawing controls over important HUD hides information; place them in gutters or below the canvas. Synthetic events must be marked so the module does not treat them as real keyboard input.

## Performance notes

Work is proportional to touch events and the number of actions, which is tiny.

## Test vectors

A tap lasting less than one step is reported as pressed on the next step. Holding a direction and sliding to another changes the direction without lifting. Pressing a keyboard key hides auto-shown touch controls. Switching tabs releases held actions.

## Alternatives

Games can latch input themselves in their input layer. Some mobile games use gesture swipes instead of on-screen buttons.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

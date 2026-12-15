---
id: gameplay.dialogue-choices-with-flags
title: "Dialogue choices that read and set story flags"
summary: "Run conversations from plain script data: skip lines whose conditions fail or were already seen once, jump by labels, and after a line offer two to four choices, greying out or hiding ones the player cannot take, with a reason."
domain: gameplay
tags:
  - dialogue
  - choices
  - flags
  - branching
  - story
  - discovered-via-game-dna
status: draft
diagram:
  file: dialogue-choices-with-flags.svg
  alt: "Outline of Dialogue choices that read and set story flags. Left: the 5 steps of the implementation sequence in order, from \"Start a conversation at its first entry\" to \"Apply the picked choice and continue or end\". Right: the implementation it describes: Game DNA dialogue-choices module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/dialogue-choices/module/dialogue-choices.js"
    lines: [337, 349]
    sha256: e7b53651da48ae5c956a71ddaf993a1ed85bf9ff0749917747a3245ade7ebc4b
    licence: MIT
    note: "Walking a conversation: skipping lines whose condition fails or that were already shown once, running set, increment, jump and end entries, and stopping loops."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/dialogue-choices/module/dialogue-choices.js"
    lines: [365, 375]
    sha256: afc0a32dada1ee643e01d68521d7637e7782f936a15f034310194095539c05f9
    licence: MIT
    note: "Building the list of choices: dropping used once-only options, and hiding or disabling options whose condition fails, with a reason."
implementations:
  - id: lucemia-game-dna-dialogue-choices
    variant: "Game DNA dialogue-choices module"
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
        path: "elements/dialogue-choices/module/dialogue-choices.js"
        lines: [337, 349]
        sha256: e7b53651da48ae5c956a71ddaf993a1ed85bf9ff0749917747a3245ade7ebc4b
        licence: MIT
        note: "Walking a conversation: skipping lines whose condition fails or that were already shown once, running set, increment, jump and end entries, and stopping loops."
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/dialogue-choices/module/dialogue-choices.js"
        lines: [365, 375]
        sha256: afc0a32dada1ee643e01d68521d7637e7782f936a15f034310194095539c05f9
        licence: MIT
        note: "Building the list of choices: dropping used once-only options, and hiding or disabling options whose condition fails, with a reason."
related:
  - gameplay.dialogue-scripting
  - ui.typewriter-dialogue-box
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

A script of conversations, a set of named flags with starting values, and player input for moving and picking.

## Reference mechanism

A conversation is a list of entries. The walker starts at the current position and moves forward. An entry with a condition that is false is skipped. An entry marked once is skipped if it has already been shown. Command entries set or increase flags, jump to a label or end the talk, and are run as they are passed. A guard stops the walk if jumps loop without showing a line.

When a line is shown, its own flag changes are applied and it is marked as seen if it is once-only. Text can include flag values. If the line has choices, a small menu opens. Choices that were used once are dropped. Choices whose condition fails are hidden or shown disabled with a reason, depending on settings. The first enabled choice is the default.

Picking a choice can set flags and jump to another label or conversation. A validator reports unreachable labels, missing jump targets and unknown flags.

## Data contract

Inputs: script, flags, input. Settings: hide or disable unavailable choices, default choice. State: flags, seen entries, current conversation and position. Output: lines, choice menus, events.

## Implementation sequence

1. Start a conversation at its first entry.
2. Walk forward, skipping failed or seen entries and running commands.
3. Show the next line and apply its flag changes.
4. If it has choices, build the menu with hidden or disabled options.
5. Apply the picked choice and continue or end.

## Pitfalls and failure modes

Jump loops can hang a talk without a guard. Choices disabled without a reason confuse players. Flags changed before a line is shown can alter its own condition. Once-only lines need saved seen state.

## Performance notes

Walking visits a few entries per line. Conditions are parsed without eval.

## Test vectors

A line with a false condition is skipped. A once-only line shows on the first visit only. A choice needing gold is disabled with a reason. A jump to a label continues there.

## Alternatives

A compiled story language with knots. Hard-coded dialogue trees in game code.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

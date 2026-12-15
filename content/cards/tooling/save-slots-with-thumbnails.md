---
id: tooling.save-slots-with-thumbnails
title: "Save slots with thumbnails and checksums"
summary: "Offer save and load slots plus an autosave, each with a tiny thumbnail, place, level and time; store each save with a checksum, report damaged, older or newer saves, and verify a save by writing and reading it back."
domain: tooling
tags:
  - save
  - load
  - slots
  - checksum
  - thumbnail
  - discovered-via-game-dna
status: draft
diagram:
  file: save-slots-with-thumbnails.svg
  alt: "Outline of Save slots with thumbnails and checksums. Left: the 5 steps of the implementation sequence in order, from \"Serialise the state and summary\" to \"On load, parse, check and migrate\". Right: the implementation it describes: Game DNA save-slots module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/save-slots/module/save-slots.js"
    lines: [185, 193]
    sha256: aafe8f0089dba2b2aa9c1bb13b8b5658dd8369f4e81b51921d2f84c0c6915f19
    licence: MIT
    note: "Building a save envelope with a checksum and parsing one: empty, damaged, ok, newer, old or stale."
implementations:
  - id: lucemia-game-dna-save-slots
    variant: "Game DNA save-slots module"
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
        path: "elements/save-slots/module/save-slots.js"
        lines: [185, 193]
        sha256: aafe8f0089dba2b2aa9c1bb13b8b5658dd8369f4e81b51921d2f84c0c6915f19
        licence: MIT
        note: "Building a save envelope with a checksum and parsing one: empty, damaged, ok, newer, old or stale."
related:
  - engine.save-load-serialization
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

The game's serialisable state, a summary such as place and level, and the current screen for the thumbnail.

## Reference mechanism

A save is wrapped in an envelope holding the format, key, version, summary, thumbnail and data, plus a checksum computed from a canonical JSON string so key order does not matter.

When reading, missing data means empty. Invalid JSON or a wrong format means damaged. A checksum mismatch means damaged. The version decides ok, newer, or old if a migration exists, otherwise stale.

Thumbnails are point-sampled from the game's native canvas and stored compactly. The slot screen lists slots with their status, summary and thumbnail.

A self-test writes a save, reads it back and checks the checksum, and can compare against an earlier snapshot to catch fields that loading ignores.

## Data contract

Inputs: state, summary, screen. Settings: slot count, storage, migration. State: slots. Output: slot list, loaded state, statuses.

## Implementation sequence

1. Serialise the state and summary.
2. Capture a thumbnail.
3. Build the envelope and checksum.
4. Write to storage.
5. On load, parse, check and migrate.

## Pitfalls and failure modes

Storage can fail or be full; guard every call. Loading newer saves can corrupt state. Checksums detect damage but not tampering intent.

## Performance notes

Thumbnails are small; saves are written on demand.

## Test vectors

A saved slot shows its thumbnail and summary. A modified save is reported damaged. An older save is migrated.

## Alternatives

Single autosave. Cloud saves.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

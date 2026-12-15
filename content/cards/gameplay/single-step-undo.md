---
id: gameplay.single-step-undo
title: One-step undo for turn-based actions
summary: "Let a player take back only the last action that changed nothing else: a unit just built or a plain move. Snapshot the few fields the action touched, and throw the snapshot away the moment any other action starts."
domain: gameplay
tags:
  - undo
  - turn-based
  - strategy
  - game-state
  - ux
  - discovered-via-blueprintbin
status: draft
diagram:
  file: single-step-undo.svg
  alt: 'Outline of One-step undo for turn-based actions. Left: the 6 steps of the implementation sequence in order, from "Decide which actions are safe to undo" to "Restore the stored fields exactly, including ids and counters". Right: the implementation it describes: Tidemark build and move undo (CocoSgt/dsh-game-tidemark). Bottom: the main cost note.'
references:
  - kind: code
    repo: CocoSgt/dsh-game-tidemark
    commit: 8acb91e27f2720ac3f68126cc779b949564db268
    path: game/core.js
    lines:
      - 3770
      - 3791
    sha256: 10502d2893fcd686aec5ab31cf2efaadd365158170bc31b4761e0f330181135e
    licence: NOASSERTION
    note: undoBuild in core.js
  - kind: code
    repo: CocoSgt/dsh-game-tidemark
    commit: 8acb91e27f2720ac3f68126cc779b949564db268
    path: game/core.js
    lines:
      - 3792
      - 3814
    sha256: 162f9092d314dc838b892d852d9d8314a428d5121df65f50bbcbe924a5ebabbf
    licence: NOASSERTION
    note: undoMove in core.js
implementations:
  - id: cocosgt-dsh-game-tidemark
    variant: Tidemark build and move undo
    repo: CocoSgt/dsh-game-tidemark
    commit: 8acb91e27f2720ac3f68126cc779b949564db268
    tech: JavaScript
    licence: NOASSERTION
    summary: Tidemark keeps one undo record per game state, allows undoing only a fresh build (refunding both resources, the building's production count and the unit id) or a move with no side effects, and wraps every other action so calling it clears the record; AI actions never record.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: CocoSgt/dsh-game-tidemark
        commit: 8acb91e27f2720ac3f68126cc779b949564db268
        path: game/core.js
        lines:
          - 3770
          - 3791
        sha256: 10502d2893fcd686aec5ab31cf2efaadd365158170bc31b4761e0f330181135e
        licence: NOASSERTION
        note: undoBuild in core.js
      - kind: code
        repo: CocoSgt/dsh-game-tidemark
        commit: 8acb91e27f2720ac3f68126cc779b949564db268
        path: game/core.js
        lines:
          - 3792
          - 3814
        sha256: 162f9092d314dc838b892d852d9d8314a428d5121df65f50bbcbe924a5ebabbf
        licence: NOASSERTION
        note: undoMove in core.js
related:
  - engine.save-load-serialization
  - gameplay.energy-turn-system
  - networking.deterministic-lockstep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Any action that revealed information or changed other units; those are never undone."
  - "The full game history and save files. Undo keeps one step in memory only."
---

## Inputs and assumptions

A game state object with units, funds and map data, and a set of action functions (move, attack, build, capture, end turn and so on).

## Reference mechanism

General undo needs a full history or reversible actions, and both are hard when actions reveal hidden information or roll dice. Tidemark avoids that by allowing only two undos, both harmless: cancelling a unit that was just built, and moving a unit back after a plain move. When a build happens it stores the unit, the player's funds and second resource before payment, the building's production record and the next unit id. When a move happens it stores the unit, where it came from and where it went, the unit fields that the move changed (such as whether it has acted) and any capture progress on the start tile. The record lives in a WeakMap keyed by the state, so it never ends up in saves and disappears with the state. Before offering an undo the game checks that the record still matches: the game is not over, the unit still exists and belongs to the current player, and for a move that the unit is still on its destination and nothing now stands on its start tile. Undoing restores exactly the stored fields. The important part is the wrapping: every other action function is replaced with one that clears the record first, so attacking, capturing, loading or ending the turn makes the last move permanent. That also stops any undo that would hide information gained, such as what the moved unit revealed in fog. AI actions run with recording switched off.

## Data contract

undoInfo(state) -> null or { kind: build or move, unit, from, to }. canUndoBuild, canUndoMove, undoBuild, undoMove return booleans. Record: build { unit, x, y, funds, ore, built, nextId } or move { unit, from, to, keep: changed fields, cap }.

## Implementation sequence

1. Decide which actions are safe to undo: ones that reveal nothing and trigger nothing.
2. When such an action runs, store only the fields it changes.
3. Keep the record outside the saved state, keyed by the state object.
4. Wrap every other action so it clears the record before running.
5. Validate the record before showing an undo button.
6. Restore the stored fields exactly, including ids and counters.

## Pitfalls and failure modes

Allowing undo after a move that revealed fogged units leaks information. Forgetting to restore the next id or production count lets players farm ids or build twice. Storing the record inside the state lets it survive into saves or network messages. New action functions added later must also be wrapped.

## Performance notes

Each record is a handful of fields; validation and undo are constant time. No numbers were measured for this card.

## Test vectors

Funds 9000, build a unit costing 1000, undo: funds back to 9000, unit removed, next id restored. Move from (2, 3) to (4, 3), undo: unit at (2, 3) and not marked as acted. Move then attack: undo no longer available.

## Alternatives

Command pattern with inverse operations supports full history. Snapshots of the whole state make any undo possible at a memory cost. Confirm-before-commit interfaces avoid undo entirely.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: CocoSgt/dsh-game-tidemark (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.

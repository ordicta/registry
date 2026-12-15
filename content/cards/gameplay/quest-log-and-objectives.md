---
id: gameplay.quest-log-and-objectives
title: "Quest log with ordered steps and event counters"
summary: "Describe quests as data with ordered steps and target counts, let the game report what happened as events, count only events that match the current step of quests active at that moment, and show tracked objectives with progress notices."
domain: gameplay
tags:
  - quests
  - objectives
  - events
  - progress
  - hud
  - discovered-via-game-dna
status: draft
diagram:
  file: quest-log-and-objectives.svg
  alt: "Outline of Quest log with ordered steps and event counters. Left: the 5 steps of the implementation sequence in order, from \"Register quest definitions and start quests\" to \"Draw the tracker and notices\". Right: the implementation it describes: Game DNA quest log module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/quest-log/module/quest-log.js"
    lines: [236, 268]
    sha256: e999e0f8ff805e3b4cb9a44c1ed7c90f23e04e895d4db6da2df9cd6ac67e33bc
    licence: MIT
    note: "Handling one event: snapshotting active quests and their current steps, matching the event to each current step, raising the count up to the target and finishing the step."
implementations:
  - id: lucemia-game-dna-quest-log
    variant: "Game DNA quest log module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that holds quest definitions, starts follow-up quests on completion, draws a tracker of tracked quests placed clear of other HUD, shows banners for new, updated and completed quests, and offers a full quest log."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/quest-log/module/quest-log.js"
        lines: [269, 281]
        sha256: 7dd75e9654b13d048a5dea8750881daeffd9b3f18e650e07c61d223431690933
        licence: MIT
        note: "Finishing a step, moving to the next, and completing the quest after the last step."
related:
  - gameplay.dialogue-scripting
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

Quest definitions with ids, titles and ordered steps, each step naming an event type, a target or list of targets, and how many are needed. The game reports events such as killing an enemy, collecting an item or reaching a place, with an optional count.

## Reference mechanism

Each quest has a status and a current step index with a count. When an event arrives, the module first takes a snapshot of quests that are active and the step each is on. Then, for each snapshot entry still on the same step, it checks whether the step matches the event type and target. A target may be one name, a list, or a wildcard. Matching steps add the event count, capped at the needed amount. When the count reaches the target, the step finishes and the quest moves to the next step, or completes after the last one and can start a follow-up quest.

Because only the snapshot is considered, a quest or step that this same event starts or reaches does not also count that event. Events that match a later step of a quest are ignored and counted as out of order.

The tracker shows tracked active quests with their current step and progress. Notices appear when quests start, progress or finish, and the tracker is placed to avoid other HUD rectangles.

## Data contract

Inputs: quest definitions, events with type, target and count, tracking choices. State: status, current step, counts per step and timestamps per quest. Output: change records per event, callbacks for progress, step and completion, and the drawn tracker, banners and log.

## Implementation sequence

1. Register quest definitions and start quests.
2. On each event, snapshot active quests and their current steps.
3. Match the event against each snapshot step and increase counts up to the target.
4. Finish steps that reach their target, advance or complete the quest, and start follow-ups.
5. Draw the tracker and notices.

## Pitfalls and failure modes

Counting an event for a step that the same event just unlocked lets players skip steps. Counting events for inactive quests gives credit before a quest starts. Not capping counts shows progress above the target. Letting the quest system change game rules directly makes saving harder; keep it reporting.

## Performance notes

Each event scans active quests once, which is small.

## Test vectors

A step needing three wolves completes after three wolf events. An event for a later step is ignored. An event that finishes one step does not count toward the next step. Completing a quest starts its follow-up.

## Alternatives

Scripted quests with custom conditions are more flexible but harder to save and show. Simple flags suit very small games.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

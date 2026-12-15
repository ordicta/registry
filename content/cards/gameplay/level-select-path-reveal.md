---
id: gameplay.level-select-path-reveal
title: "Overworld level-select maps with paths that reveal"
summary: "Show an overworld of level nodes joined by paths: clearing a level opens the paths leaving it, secret exits open only through secret routes, passive nodes such as shops open their exits when reached, and new paths appear dot by dot."
domain: gameplay
tags:
  - overworld
  - level-select
  - map
  - paths
  - progression
  - discovered-via-game-dna
status: draft
diagram:
  file: level-select-path-reveal.svg
  alt: "Outline of Overworld level-select maps with paths that reveal. Left: the 5 steps of the implementation sequence in order, from \"Load the graph and progress\" to \"Start the level at the chosen node\". Right: the implementation it describes: Game DNA level-select-map module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/level-select-map/module/level-select-map.js"
    lines: [361, 375]
    sha256: e9a009fb5e9bbb621ceede248e87af3983114c47f5023f383a00c59aaff1cca2
    licence: MIT
    note: "Which exits a node opens when cleared or reached, passive nodes opening their normal exits, and rebuilding the set of open paths."
implementations:
  - id: lucemia-game-dna-level-select-map
    variant: "Game DNA level-select-map module"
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
        path: "elements/level-select-map/module/level-select-map.js"
        lines: [361, 375]
        sha256: e9a009fb5e9bbb621ceede248e87af3983114c47f5023f383a00c59aaff1cca2
        licence: MIT
        note: "Which exits a node opens when cleared or reached, passive nodes opening their normal exits, and rebuilding the set of open paths."
related:
  - procedural.branching-run-map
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

Node and path definitions, progress such as cleared levels and secret clears, and player movement input.

## Reference mechanism

The map is a graph of nodes, such as levels, secrets, castles, save huts and shops, joined by directed paths. Some paths start open. Each path can be normal or secret.

When a level node is cleared, its exits open: normal exits if cleared normally, secret exits if cleared through the secret route. Passive nodes such as the start, huts and shops open their normal exits when reached.

The open set is rebuilt from progress by repeating until nothing changes, so chains of passive nodes open in sequence. Newly opened paths are revealed with dots appearing one by one.

The hero moves between neighbouring nodes only along paths that are open. Cleared levels change appearance, and nodes can show stars or locks.

## Data contract

Inputs: graph, progress, input. Settings: reveal speed, themes. State: open paths, hero position, reveal animations. Output: drawn map and selected level.

## Implementation sequence

1. Load the graph and progress.
2. Rebuild open paths from cleared and reached nodes.
3. Reveal newly opened paths dot by dot.
4. Move the hero along open paths.
5. Start the level at the chosen node.

## Pitfalls and failure modes

Secret paths opening without the secret clear spoil secrets. Cycles of passive nodes need a guard. Walking onto closed paths breaks progression.

## Performance notes

Rebuilding is a few passes over paths.

## Test vectors

Clearing a level opens the next path. A secret exit stays closed after a normal clear. Reaching a shop opens its exits.

## Alternatives

Linear level lists. Branching run maps.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

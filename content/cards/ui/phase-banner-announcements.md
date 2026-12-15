---
id: ui.phase-banner-announcements
title: "Large banner text for phase, wave and result moments"
summary: "Announce moments such as a new phase, wave or victory with large shaded letters on a translucent band, slide them in, hold, then slide them out, queue several banners with a gap, and move the band if a window opens over it."
domain: ui
tags:
  - banner
  - announcement
  - hud
  - queue
  - animation
  - discovered-via-game-dna
status: draft
diagram:
  file: phase-banner-announcements.svg
  alt: "Outline of Large banner text for phase, wave and result moments. Left: the 6 steps of the implementation sequence in order, from \"Queue banner requests\" to \"Finish and start the next banner after the gap\". Right: the implementation it describes: Game DNA big banner module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/big-banner/module/big-banner.js"
    lines: [255, 280]
    sha256: 0f6b711e7a3b2859c9e3240e6b6f4583d2238deb1a0cb707b054d8c0420dcf81
    licence: MIT
    note: "Updating the current banner through enter, hold and exit stages, starting the next queued banner after a gap, and moving it if a UI window covers it."
implementations:
  - id: lucemia-game-dna-big-banner
    variant: "Game DNA big banner module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that renders chunky shaded banner letters, supports kinds with different colour ramps and optional subtitles, queues banners, allows sticky banners that stay until replaced, and places the band clear of UI windows."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/big-banner/module/big-banner.js"
        lines: [255, 280]
        sha256: 0f6b711e7a3b2859c9e3240e6b6f4583d2238deb1a0cb707b054d8c0420dcf81
        licence: MIT
        note: "Updating the current banner through enter, hold and exit stages, starting the next queued banner after a gap, and moving it if a UI window covers it."
related:
  - gameplay.quest-log-and-objectives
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

Banner requests with text, a kind such as phase, wave, clear or victory, and an optional subtitle. UI rectangles to avoid. The game calls update with step time.

## Reference mechanism

Requests are queued. When nothing is showing and the gap has passed, the next request starts. The banner text is rendered as large letters with shading and an outline, cached by text, kind and subtitle.

The banner goes through stages: enter, where it slides in; hold, where it stays for a set time; and exit, where it slides out. A sticky banner stays in hold until another request arrives. After exit, a gap passes before the next banner.

The band is placed vertically where it avoids UI windows, and is checked periodically so it moves if a window opens over it.

## Data contract

Inputs: banner requests, UI rectangles, step time. Settings: enter, hold and exit durations, gap, sticky option, colours per kind. State: queue, current banner, stage and timer. Output: drawn banner and completion events.

## Implementation sequence

1. Queue banner requests.
2. Start the next request when idle and the gap has passed.
3. Build or reuse the rendered letter art.
4. Advance enter, hold and exit stages by time.
5. Place the band clear of UI windows and recheck occasionally.
6. Finish and start the next banner after the gap.

## Pitfalls and failure modes

Showing banners at the same time overlaps text; queue them. Banners hidden behind menus are missed. Very long text must shrink or wrap. Large step times after pauses can skip stages unless handled.

## Performance notes

Letter art is cached per banner text, so drawing is one image per frame.

## Test vectors

A wave banner slides in, holds and slides out. Two requests in a row show one after the other with a gap. A window opening over the band moves it.

## Alternatives

Small toast notices suit minor events. Full-screen result screens suit end-of-level moments.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

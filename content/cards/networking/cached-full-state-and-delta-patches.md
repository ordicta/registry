---
id: networking.cached-full-state-and-delta-patches
title: "Sending cached full state to new clients and patches to joined ones"
summary: "Synchronise room state with clients: encode the full state once and cache it while nothing changed, send that cached state to a client that joins, and on each tick send only the recorded changes as a patch to joined clients."
domain: networking
tags:
  - networking
  - multiplayer
  - state-sync
  - delta
  - colyseus
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: cached-full-state-and-delta-patches.svg
  alt: "Outline of Sending cached full state to new clients and patches to joined ones. Left: the 5 steps of the implementation sequence in order, from \"Track changes as schema fields are written\" to \"Otherwise encode changes as a patch and send it to joined clients\". Right: the implementation it describes: Colyseus schema serializer (colyseus/colyseus). Bottom: the main cost note."
references:
  - kind: code
    repo: colyseus/colyseus
    commit: f165c5ef59504f3cf2e6deed57ea61b3510d3cea
    path: "packages/core/src/serializer/SchemaSerializer.ts"
    lines: [176, 196]
    sha256: 47661ae5e500b2c18b813b603ae57c8ee579622456f9cce46cec9bc246ee35ba
    licence: MIT
    note: "Getting the full state: re-encoding only when needed and caching it, then appending view data for filtered clients."
implementations:
  - id: colyseus-schema-serializer
    variant: "Colyseus schema serializer"
    repo: colyseus/colyseus
    commit: f165c5ef59504f3cf2e6deed57ea61b3510d3cea
    tech: "TypeScript, WebSocket"
    licence: MIT
    summary: "A room serializer that tracks changes in a schema state, caches the encoded full state, and sends patches of changes to clients."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: colyseus/colyseus
        commit: f165c5ef59504f3cf2e6deed57ea61b3510d3cea
        path: "packages/core/src/serializer/SchemaSerializer.ts"
        lines: [176, 196]
        sha256: 47661ae5e500b2c18b813b603ae57c8ee579622456f9cce46cec9bc246ee35ba
        licence: MIT
        note: "Getting the full state: re-encoding only when needed and caching it, then appending view data for filtered clients."
related:
  - networking.state-replication
  - networking.snapshot-interpolation
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

The room state is a schema whose fields record changes when they are written. A new client needs the whole state. The full state is encoded and cached, and is only encoded again when changes have been made since, so several clients joining between changes share one encoding.

If a client has a filtered view, the data for that view is appended to the full state for that client.

On each patch tick, if nothing changed, the serializer skips sending, apart from view changes for filtered clients and optional timing heartbeats. If something changed, only the recorded changes are encoded as a patch and sent to joined clients, and the change records are cleared.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Track changes as schema fields are written.
2. Encode and cache the full state when a client joins.
3. Re-encode the cache only after changes.
4. Each tick, skip if nothing changed.
5. Otherwise encode changes as a patch and send it to joined clients.

## Pitfalls and failure modes

Sending full state every tick wastes bandwidth. Caches must be invalidated when changes occur. Filtered views need their own encoding.

## Performance notes

Patches scale with the amount of change rather than the size of the state.

## Test vectors

A joining client receives the full state. A tick with no changes sends nothing. A changed field is sent as a patch.

## Alternatives

Full snapshots every tick. Dirty-bit replication per entity.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: colyseus/colyseus (MIT), read at the pinned commit above. This card is the registry's own description of that code.

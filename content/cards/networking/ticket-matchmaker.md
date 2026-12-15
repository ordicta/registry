---
id: networking.ticket-matchmaker
title: "Ticket matchmaker: periodic passes, mutual queries and exact party-size fitting"
summary: Players and parties file tickets with a query, a size range and a size multiple. On a timer the server searches for tickets that match each other both ways, fills groups up to the maximum, and relaxes to the minimum on a ticket's last pass.
domain: networking
tags:
  - matchmaking
  - tickets
  - lobby
  - queries
  - parties
  - server
  - discovered-via-blueprintbin
status: draft
diagram:
  file: ticket-matchmaker.svg
  alt: 'Outline of Ticket matchmaker: periodic passes, mutual queries and exact party-size fitting. Left: the 6 steps of the implementation sequence in order, from "Store each ticket as both a record and a searchable document, with counters per player and party" to "On the last pass accept any size in range". Right: the implementation it describes: Interval-driven ticket matchmaker over an in-memory index (heroiclabs/nakama). Bottom: the main cost note.'
references:
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker.go
    lines:
      - 97
      - 117
    sha256: 7f91d35e01283f3127ea3c74d91f4939ceb7b5513d0b6cda2e0d605f75460cb2
    licence: Apache-2.0
    note: MatchmakerIndex in matchmaker.go
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker.go
    lines:
      - 153
      - 211
    sha256: 2815102a81aacdd1acc8fa29cb369f37c507a9f3d5ee04d0f5cc930842ec4932
    licence: Apache-2.0
    note: selectIndexesToRemove in matchmaker.go
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker.go
    lines:
      - 213
      - 242
    sha256: ac49830405fc924cfbdae8d474c4e96e20446330d712d1b5a20ae47b9542237b
    licence: Apache-2.0
    note: hasNewerAverageCreatedAt in matchmaker.go
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker.go
    lines:
      - 344
      - 403
    sha256: a89429c72789faeca22eaaed0e9d50ce0dcd6c309f1d91e327f964c899ae8e21
    licence: Apache-2.0
    note: IntervalSec in matchmaker.go
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker.go
    lines:
      - 624
      - 678
    sha256: d39d045037728e8ffeca5488d14adde197b04a2ab603a26874b47d50d01908a6
    licence: Apache-2.0
    note: Add in matchmaker.go
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker.go
    lines:
      - 1299
      - 1341
    sha256: 81fc5a7c07455ff82162efa672e34c85bc26ccb35d0f890c1539365caaf49964
    licence: Apache-2.0
    note: validateMatch in matchmaker.go
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker_process.go
    lines:
      - 26
      - 62
    sha256: 9be8a4328e2fa09d52c2117011bda92acf9b05dcd692a3d85185834e47951cd2
    licence: Apache-2.0
    note: lastInterval in matchmaker_process.go
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker_process.go
    lines:
      - 64
      - 109
    sha256: 709a4f81e0b2c1c0ecc2cced1323823bafc5ff15858216d3200a46f327e19959
    licence: Apache-2.0
    note: searchRequest in matchmaker_process.go
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker_process.go
    lines:
      - 166
      - 215
    sha256: 043c53cf0518397682aa2e335c586eedc3de561fd4ea6e6f2fa921553dda4c23
    licence: Apache-2.0
    note: entryCombos in matchmaker_process.go
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker_process.go
    lines:
      - 217
      - 275
    sha256: ba73c289cc81e3b2aec85440532217a44b6e4b9f1f202d064ce00eed0c6d858a
    licence: Apache-2.0
    note: selectIndexesToRemove in matchmaker_process.go
  - kind: code
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    path: server/matchmaker_process.go
    lines:
      - 625
      - 659
    sha256: 81e91ca304cc9343f932ab388909fca61e43ccaf78d666ab7d199e49c3486375
    licence: Apache-2.0
    note: combineIndexes in matchmaker_process.go
implementations:
  - id: heroiclabs-nakama
    variant: Interval-driven ticket matchmaker over an in-memory index
    repo: heroiclabs/nakama
    commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
    tech: Go
    licence: Apache-2.0
    summary: Tickets are indexed as documents. Each interval, every active ticket queries the index, skips itself and already-chosen tickets, checks that the match is mutual (cached), packs hits into combos up to the maximum, trims a combo to a size multiple by dropping a subset of tickets, then hands the group to a hook that makes a match id or a signed token.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 97
          - 117
        sha256: 7f91d35e01283f3127ea3c74d91f4939ceb7b5513d0b6cda2e0d605f75460cb2
        licence: Apache-2.0
        note: MatchmakerIndex in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 153
          - 211
        sha256: 2815102a81aacdd1acc8fa29cb369f37c507a9f3d5ee04d0f5cc930842ec4932
        licence: Apache-2.0
        note: selectIndexesToRemove in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 213
          - 242
        sha256: ac49830405fc924cfbdae8d474c4e96e20446330d712d1b5a20ae47b9542237b
        licence: Apache-2.0
        note: hasNewerAverageCreatedAt in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 344
          - 403
        sha256: a89429c72789faeca22eaaed0e9d50ce0dcd6c309f1d91e327f964c899ae8e21
        licence: Apache-2.0
        note: IntervalSec in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 425
          - 439
        sha256: 0b4bb7ea786638e303fab370084a2b0ae2841b576109b8305c5ae914af5ba26c
        licence: Apache-2.0
        note: indexesCopy in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 466
          - 521
        sha256: 50ca84507f5922b22fc08de3216f61ef26ab06237f40711141d122e20d68df94
        licence: Apache-2.0
        note: expiredActiveIndexes in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 523
          - 542
        sha256: c945efe4bb78e726e0186284bd3fab9b7e79e78045b9f64d5e0e4e9df09788ee
        licence: Apache-2.0
        note: sessionTickets in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 554
          - 571
        sha256: 79d32607ab5b2b55e2cd4dce829f0f32ad66320df29896c3cb90e53b04007fec
        licence: Apache-2.0
        note: MatchmakerMatched in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 574
          - 611
        sha256: 852cbd69fcff11f4b5fb851a4ccbc0833ac9bf8067d98c1869be253fea6b7293
        licence: Apache-2.0
        note: SendToPresenceIDs in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 624
          - 678
        sha256: d39d045037728e8ffeca5488d14adde197b04a2ab603a26874b47d50d01908a6
        licence: Apache-2.0
        note: Add in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 689
          - 718
        sha256: 562a9fe664faf06d2b4bcebac221c9b05046ba7b7a26bf66209fa1810ff47f46
        licence: Apache-2.0
        note: MaxTickets in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 720
          - 754
        sha256: 53cc4c0412a10a2a7dcd28f0d599442b68bf3b075bdcf77ac58f97ec53acd94e
        licence: Apache-2.0
        note: activeIndexes in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker.go
        lines:
          - 1299
          - 1341
        sha256: 81fc5a7c07455ff82162efa672e34c85bc26ccb35d0f890c1539365caaf49964
        licence: Apache-2.0
        note: validateMatch in matchmaker.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker_process.go
        lines:
          - 26
          - 62
        sha256: 9be8a4328e2fa09d52c2117011bda92acf9b05dcd692a3d85185834e47951cd2
        licence: Apache-2.0
        note: lastInterval in matchmaker_process.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker_process.go
        lines:
          - 64
          - 109
        sha256: 709a4f81e0b2c1c0ecc2cced1323823bafc5ff15858216d3200a46f327e19959
        licence: Apache-2.0
        note: searchRequest in matchmaker_process.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker_process.go
        lines:
          - 111
          - 164
        sha256: b3d0fe4d4bb66de3e8afe17d06a5617c39fff38c07e3a61f858197e5bc45f5a3
        licence: Apache-2.0
        note: selectedTickets in matchmaker_process.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker_process.go
        lines:
          - 166
          - 215
        sha256: 043c53cf0518397682aa2e335c586eedc3de561fd4ea6e6f2fa921553dda4c23
        licence: Apache-2.0
        note: entryCombos in matchmaker_process.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker_process.go
        lines:
          - 217
          - 275
        sha256: ba73c289cc81e3b2aec85440532217a44b6e4b9f1f202d064ce00eed0c6d858a
        licence: Apache-2.0
        note: selectIndexesToRemove in matchmaker_process.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker_process.go
        lines:
          - 277
          - 328
        sha256: 62b9a1789c71994ed7f57cad6a22983a3d4e54dfb3508f1ddd00253545705f20
        licence: Apache-2.0
        note: conditionFailed in matchmaker_process.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker_process.go
        lines:
          - 545
          - 589
        sha256: f587d8707ad28773f36eddf0721c0cdf063027a8349b2f02a814bf920f806a5b
        licence: Apache-2.0
        note: matchmakerOverrideFunction in matchmaker_process.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker_process.go
        lines:
          - 592
          - 622
        sha256: 54b17b955e97ddc6ed5a348bffbda2292cc183fc388a754973bb3b834366ec21
        licence: Apache-2.0
        note: matchmakerProcessorFunction in matchmaker_process.go
      - kind: code
        repo: heroiclabs/nakama
        commit: 92235fb5a80d197714b8fe3f770417df5ed7f00e
        path: server/matchmaker_process.go
        lines:
          - 625
          - 659
        sha256: 81e91ca304cc9343f932ab388909fca61e43ccaf78d666ab7d199e49c3486375
        licence: Apache-2.0
        note: combineIndexes in matchmaker_process.go
related:
  - networking.webrtc-mesh-signalling
  - networking.token-routed-udp-relay
  - networking.state-replication
  - ai.utility-ai
  - networking.interest-management
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Game server allocation. The matchmaker only forms matches and hands them on."
  - "Player identity and authentication, handled before a ticket is filed."
---

## Inputs and assumptions

A ticket is created by a player or a party and holds: the list of players in it, a query over the properties of other tickets (for example skill within a range and the same region), numeric and text properties describing this ticket, a minimum and maximum number of players for a match, a count multiple that the final group size must be divisible by (two for even teams), a creation time, and a count of how many passes it has seen. The server has a pass interval in seconds, a maximum number of passes a ticket may wait, a maximum number of live tickets per player and per party, and a switch for strict mutual matching.

## Reference mechanism

Filing. Adding a ticket validates the query and the player list (a session may appear once per ticket), refuses it if the player or party already has the maximum number of live tickets, gives it a random id and a creation time, builds one entry per player, stores it in a table of all tickets and a table of active tickets, and writes the ticket as a searchable document with its properties and its min, max, party and creation fields. Passes. A timer runs a pass every interval. The pass copies the active tickets and the full ticket table so that new tickets arriving during the pass do not disturb it, then handles the tickets one by one. A ticket that has already been grabbed by an earlier ticket in this pass is skipped. Otherwise its pass counter goes up, and it is on its last pass if the counter has reached the configured limit or if its minimum equals its maximum, because a fixed-size ticket has nothing to relax. Search. The ticket's own query is combined with two range conditions so that every hit would be content in a group sized for this ticket: the hit's minimum size must be at least this ticket's minimum and its maximum size no larger than this ticket's maximum. Tickets in the same party are excluded. Hits are sorted by relevance score and then by creation time, so older tickets win ties. The ticket itself and any ticket already chosen in this pass are removed from the hit list. Filtering and grouping. For each hit, if mutual matching is on, the hit's own query must also match this ticket; the answer is looked up in a per-ticket cache, and otherwise computed by asking the index whether the hit's query finds this ticket, then stored. This stops a player with a wide query from pulling in someone who would never accept them. If a pass runs longer than a configured number of intervals, the mutual check is switched off for the rest of that pass so the pass can finish. A hit with a larger maximum than this ticket is skipped unless it has waited past the limit. Hits sharing a session with this ticket are skipped. The remaining hits are packed greedily into combos: a hit joins the first combo that still has room, has no session in common with it and is mutually compatible with every ticket already in it; otherwise it starts a new combo. After each addition, if this ticket plus the combo reaches the maximum, or if this is the last pass and the size is between minimum and maximum, the combo is a candidate match. Size multiples. If the candidate size is not divisible by the count multiple, the combo must lose exactly the remainder in players. The server picks which tickets to drop with a small dynamic program over the eligible tickets: it explores sums of players and numbers of tickets, and when two subsets reach the same totals it keeps the one with the newer total creation time, which means the tickets chosen for removal are the newest ones and the players who have waited longest stay in the group. Among full solutions it prefers the newer average creation time, compared by cross-multiplying to avoid division. Final check. Every ticket in the group must accept the final size: within its own minimum and maximum, and divisible by its own multiple. If so the group is a match; its tickets are removed from the table, the active set and the search index, and their per-player and per-party counters are decremented. Outcome. A hook may turn the matched group into a match id; otherwise the server signs a short-lived token (thirty seconds) containing a fresh match id. Every player receives a message with the list of players, their properties, their own entry, the ticket and the id or token. Customisation. Instead of the default, the server can run a user function that picks groups from the candidate list, or a user function that receives all entries and returns the groups itself.

## Data contract

Ticket = { id, players[], query, props, min, max, multiple, party, created, passes }. Pass: for t in active (oldest first): if t.id in taken: continue; t.passes += 1; last = (t.passes >= maxPasses) or (t.min == t.max); hits = search(t.query and hit.min <= t.max and hit.max >= t.min and hit.party != t.party) ordered by score then created; combos = []; for h in hits: if mutual(t, h) and no shared session: add h to the first compatible combo with size + h.count + t.count <= t.max, else new combo; if size + t.count == t.max or (last and t.min <= size + t.count <= t.max): trim to a multiple; if every ticket accepts the size, emit match and mark all taken. Trim(r): choose a subset of tickets summing to exactly r players, maximising the newest average created time.

## Implementation sequence

1. Store each ticket as both a record and a searchable document, with counters per player and party.
2. Run passes on a timer; snapshot the tickets first.
3. For each ticket, search with its query plus size-range conditions, and exclude itself, its party and tickets already taken.
4. Check mutual acceptance and cache the answer for the pair.
5. Pack hits into combos, honouring sessions, maximum size and compatibility.
6. On the last pass accept any size in range; always enforce the size multiple by trimming the group.
7. Run a final size check against every ticket in the group.
8. Remove matched tickets, send a match id or short-lived token to every player.

## Pitfalls and failure modes

Without mutual checks, wide queries steal players from narrow ones and narrow tickets never fill. Keep the interval short and the queries cheap, because a slow pass delays every ticket. Searching the index for every active ticket is quadratic in the pool; cap tickets per player and bound the pass duration. Do not let the same player have tickets in two groups in one pass: the taken set must be updated before the next ticket is tried. Trimming to a multiple can leave a group below the minimum; check again afterwards. Tokens must expire quickly and be signed, or old matches can be replayed. A party counts as one ticket but several players, so size maths must use player counts, not ticket counts.

## Performance notes

A pass costs one index search per active ticket plus the mutual checks, which are cached per pair for the life of the ticket. Packing hits is linear in the hit count per ticket. The trimming search is small because it only looks at tickets in one combo. With thousands of tickets the interval and query complexity set the cost; no timings were measured for this card.

## Test vectors

Min 2, max 4, multiple 2. Tickets with 1 player each and skill 1000, 1040, 1100, 1900: with a 150 range the first three match each other and the fourth is alone. On a ticket's first pass a group of three would not be emitted (not the maximum of 4); on its last pass the group has size 3, which is not a multiple of 2, so one player must be removed: the removal search drops the most recently created ticket, so the longest-waiting players stay, leaving a group of 2. Ticket A queries for skill within 100 and ticket B for skill within 500, skills 1000 and 1300: B finds A but A does not accept B, so without a mutual check they would be paired against A's wishes.

## Alternatives

A simple queue per mode matches first-in, first-out but cannot use skill or party size well. Skill-bucket pools are cheap but have hard edges. Widening ranges over waiting time is easy to explain; it can be added on top of this by editing a ticket's properties between passes. Solving the whole pool at once as an assignment problem gives better global matches and costs much more. Lobby browsers let players pick servers and skip the matchmaker entirely.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: heroiclabs/nakama (Apache-2.0), read at the pinned commits above. This card is the registry's own description of that code.

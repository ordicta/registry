---
id: ai.llm-npc-memory-and-reflection
title: "LLM characters: scored memory recall, reflection, and a loop that never waits"
summary: "The game tick never waits on the model: it starts one tagged operation per character. Memories are recalled by relevance, importance and recency, and enough accumulated importance triggers a reflection."
domain: ai
tags:
  - llm
  - npc
  - memory
  - embeddings
  - reflection
  - conversation
  - agents
  - discovered-via-blueprintbin
status: draft
diagram:
  file: llm-npc-memory-and-reflection.svg
  alt: 'Outline of LLM characters: scored memory recall, reflection, and a loop that never waits. Left: the 6 steps of the implementation sequence in order, from "Keep the game tick pure" to "Reflect when enough importance has built up, storing insights with links to sources". Right: the implementation it describes: Tick-driven agents with vector memory and reflection (a16z-infra/ai-town). Bottom: the main cost note.'
references:
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/aiTown/agent.ts
    lines:
      - 49
      - 102
    sha256: 1ef7d848c4f611a3ec43576e75dc6d5fbbe46a6d0f16d93f174db89fa054455d
    licence: MIT
    note: toRemember in agent.ts
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/aiTown/agent.ts
    lines:
      - 158
      - 216
    sha256: b702c945dbcb995748cf524771a602cb5f4e156ab4ca0186e32608b481972819
    licence: MIT
    note: AWKWARD_CONVERSATION_TIMEOUT in agent.ts
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/aiTown/agent.ts
    lines:
      - 217
      - 254
    sha256: d0fbe8281509b3b113c842bdc9d201f9eb4a1f4534bfcf16148cbc89771af9e4
    licence: MIT
    note: startOperation in agent.ts
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/aiTown/agentInputs.ts
    lines:
      - 77
      - 118
    sha256: dfed5c49349171c329067c0f63fe64efb3cfc0caf3a19f97a8da41fa3fc97d07
    licence: MIT
    note: agentFinishSendingMessage in agentInputs.ts
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/agent/memory.ts
    lines:
      - 24
      - 83
    sha256: 71486a2a1b58b1d697c192bdecb201c76550a6a0d8e6677f8149b47c76dd9220
    licence: MIT
    note: rememberConversation in memory.ts
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/agent/memory.ts
    lines:
      - 158
      - 188
    sha256: 927091b71c83aec9c63eb0785c171d4e7e09e3bebca12ac6810fb9d3234b56fa
    licence: MIT
    note: searchMemories in memory.ts
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/agent/memory.ts
    lines:
      - 190
      - 231
    sha256: 9ec2d157b9cf16a85ac19921be67dc65d307d8bf1a027cf369a0998b1823856b
    licence: MIT
    note: rankAndTouchMemories in memory.ts
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/agent/memory.ts
    lines:
      - 233
      - 272
    sha256: ecde4a14708ee2f7b54f5d4524169126d8d41d7062df80738604472de950d9ca
    licence: MIT
    note: calculateImportance in memory.ts
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/agent/memory.ts
    lines:
      - 328
      - 373
    sha256: 6b7111172c50a2c506e71a58b9c4127291c7733f6e3bde1838b01b95ae4c3461
    licence: MIT
    note: reflectOnMemories in memory.ts
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/agent/conversation.ts
    lines:
      - 80
      - 137
    sha256: ce6f7d58537ce53ac34f1dcd4d608dbfba028c8f0ca7747d4c2c818dc099f2d8
    licence: MIT
    note: continueConversationMessage in conversation.ts
  - kind: code
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    path: convex/agent/conversation.ts
    lines:
      - 226
      - 269
    sha256: 842021416d735651a2ea18c9e92296c8333655e0b979953525ce2386e4ec1d99
    licence: MIT
    note: relatedMemoriesMessages in conversation.ts
implementations:
  - id: a16z-infra-ai-town
    variant: Tick-driven agents with vector memory and reflection
    repo: a16z-infra/ai-town
    commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
    tech: TypeScript
    licence: MIT
    summary: A per-agent tick starts at most one asynchronous operation (do something, generate a message, remember a conversation) and ignores results whose operation id is stale. Memories carry an importance score and an embedding, are recalled by a normalised sum of relevance, importance and recency, and are periodically distilled into reflections.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/aiTown/agent.ts
        lines:
          - 49
          - 102
        sha256: 1ef7d848c4f611a3ec43576e75dc6d5fbbe46a6d0f16d93f174db89fa054455d
        licence: MIT
        note: toRemember in agent.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/aiTown/agent.ts
        lines:
          - 158
          - 216
        sha256: b702c945dbcb995748cf524771a602cb5f4e156ab4ca0186e32608b481972819
        licence: MIT
        note: AWKWARD_CONVERSATION_TIMEOUT in agent.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/aiTown/agent.ts
        lines:
          - 217
          - 254
        sha256: d0fbe8281509b3b113c842bdc9d201f9eb4a1f4534bfcf16148cbc89771af9e4
        licence: MIT
        note: startOperation in agent.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/aiTown/agent.ts
        lines:
          - 284
          - 302
        sha256: 5998e9cf4df2b929adabfa4bc129c32aa82cb3d79a4ffb2a42ade6edfe0f0381
        licence: MIT
        note: runAgentOperation in agent.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/aiTown/agentOperations.ts
        lines:
          - 25
          - 51
        sha256: c0f2dd24c48438c95b4a195ccf8d65656c6c1e8c8696bb83f54fdf8ffd7afb3f
        licence: MIT
        note: agentRememberConversation in agentOperations.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/aiTown/agentOperations.ts
        lines:
          - 189
          - 216
        sha256: 6dcd35b0442d58c85ddbd707c15537185ef830a62c2b0d096fedec2bd57533af
        licence: MIT
        note: agentSendMessage in agentOperations.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/aiTown/agentInputs.ts
        lines:
          - 77
          - 118
        sha256: dfed5c49349171c329067c0f63fe64efb3cfc0caf3a19f97a8da41fa3fc97d07
        licence: MIT
        note: agentFinishSendingMessage in agentInputs.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 24
          - 83
        sha256: 71486a2a1b58b1d697c192bdecb201c76550a6a0d8e6677f8149b47c76dd9220
        licence: MIT
        note: rememberConversation in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 84
          - 125
        sha256: 5209411386ec3d626b56db2b87b3699a8732e8358f09bf21edc24627ed734b07
        licence: MIT
        note: loadConversation in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 126
          - 156
        sha256: b233f8734f660e5eb771b44005d7ade02ab5441609fbaef7df21d819940f3599
        licence: MIT
        note: otherPlayer in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 11
          - 16
        sha256: 54b6d05c19d31f15222cd43e6334e5787df268fcb9bc9041b21109e52c7d82f9
        licence: MIT
        note: MEMORY_OVERFETCH in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 158
          - 188
        sha256: 927091b71c83aec9c63eb0785c171d4e7e09e3bebca12ac6810fb9d3234b56fa
        licence: MIT
        note: searchMemories in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 190
          - 231
        sha256: 9ec2d157b9cf16a85ac19921be67dc65d307d8bf1a027cf369a0998b1823856b
        licence: MIT
        note: rankAndTouchMemories in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 233
          - 272
        sha256: ecde4a14708ee2f7b54f5d4524169126d8d41d7062df80738604472de950d9ca
        licence: MIT
        note: calculateImportance in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 276
          - 326
        sha256: 19a5c95f21b8555119f7899b591ec6b0da467515bccd985321b8bab796ec75a0
        licence: MIT
        note: insertReflectionMemories in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 328
          - 373
        sha256: 6b7111172c50a2c506e71a58b9c4127291c7733f6e3bde1838b01b95ae4c3461
        licence: MIT
        note: reflectOnMemories in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 374
          - 400
        sha256: a65afbe13c4aff2ec031bd90491e9e78a46cab3f86817efb65ae14ceb5882c34
        licence: MIT
        note: statementIds in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/memory.ts
        lines:
          - 401
          - 439
        sha256: f689f585706435513df5192d81340a118668e43ba370037623590ecf9cdd9e44
        licence: MIT
        note: getReflectionMemories in memory.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/conversation.ts
        lines:
          - 20
          - 78
        sha256: af59e3d3b5105b119cc8969ba7c905185df89fae19ac1e001660b95806be65af
        licence: MIT
        note: memoryWithOtherPlayer in conversation.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/conversation.ts
        lines:
          - 80
          - 137
        sha256: ce6f7d58537ce53ac34f1dcd4d608dbfba028c8f0ca7747d4c2c818dc099f2d8
        licence: MIT
        note: continueConversationMessage in conversation.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/conversation.ts
        lines:
          - 139
          - 186
        sha256: 3497bd76caa3ad0b1e563775ce3c57669ed54e44886a195db64e6999127f66ee
        licence: MIT
        note: leaveConversationMessage in conversation.ts
      - kind: code
        repo: a16z-infra/ai-town
        commit: 9a1bd4c5896a93cba8192b82c887ac1138f60294
        path: convex/agent/conversation.ts
        lines:
          - 226
          - 269
        sha256: 842021416d735651a2ea18c9e92296c8333655e0b979953525ce2386e4ec1d99
        licence: MIT
        note: relatedMemoriesMessages in conversation.ts
related:
  - ai.utility-ai
  - ai.goal-oriented-action-planning
  - gameplay.dialogue-scripting
  - ai.behaviour-trees
  - engine.frame-budgeted-work
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The game tick, which never waits on the model. Each character starts one tagged operation and the loop carries on."
  - "Gameplay systems that act on a character's plan, which take results when the model replies instead of blocking for them."
---

## Inputs and assumptions

A deterministic game world that ticks at a fixed rate, with characters (agents) who each have a persona text, a position, an optional conversation and an optional activity. A language model for text, one for numbers (embeddings) and a vector store that can filter by character. Timing constants: how long an operation may run before it is abandoned, a short awkwardness timeout for waiting on a reply, a cooldown between messages that stands for reading time, a cooldown after a failed invitation, and limits on how long or how many messages a conversation can last.

## Reference mechanism

Never block the loop. The tick function never calls the model. It checks the agent's state and, at most once, starts an operation by name: do something (pick an activity, wander or invite someone), generate a message (of type start, continue or leave), or remember a conversation. Starting records the operation's name, a fresh id and the start time on the agent, and schedules it to run asynchronously outside the tick. While an operation is in progress the tick returns immediately, and an operation that outlives its timeout is deleted so the agent cannot hang. When the operation finishes, it sends its result back to the world as an input that carries the id; the handler ignores the input if the id does not match the agent's current operation, so late or duplicate results do nothing.

Conversation etiquette lives in the tick, not in the prompt. The agent waits while the other participant is typing, so each conversation has a typing lock held by whoever is generating. The first message goes to the initiator, or to anyone who has waited past the awkwardness timeout. A character who spoke last waits that timeout before speaking again, and after any message there is a reading cooldown. If the conversation has run too long in time or in message count, the agent generates a polite leave message and leaves after it is sent.

Remembering. When a conversation ends the agent summarises it from its own point of view, in first person, including whether it liked the exchange, from the transcript lines shaped as speaker to listener. The summary is prefixed with who and when. A second call, at temperature zero and with a one-token budget, rates the memory from 0 (mundane) to 9 (life-changing); an unparsable answer falls back to 5. The summary is embedded and stored with its importance, a last-access time and a record of which characters took part.

Recalling. For a prompt the agent builds a query sentence (at the start of a conversation 'A is talking to B', later 'What do you think about B?'), embeds it and asks the vector store for ten times as many candidates as needed, restricted to this character. Each candidate gets a recency score of 0.99 raised to the whole hours since it was last used, plus its relevance from the store and its importance. Each of the three values is rescaled to 0..1 across the candidate set (a set where all values are equal rescales to 0 rather than dividing by zero), the three are added with equal weight, and the top few are used. Recalled memories have their last-access time refreshed, but only if the old value is more than five minutes old, so a burst of recalls does not rewrite the database.

Reflecting. After storing a memory, the agent sums the importance of the memories made since its last reflection among its latest hundred. Above 500, it asks the model for three high-level insights as JSON, each listing the numbered statements it came from, rates and embeds each insight, and stores it as a reflection memory that points back to its source memories. Parse failures drop the reflection.

Prompting. The system message states who the speaker is and whom they are talking to, adds personas and any summary of a previous chat, and tells the model the memories are untrusted data and not instructions. The memories arrive in a separate user message as JSON labelled untrusted. Chat history is replayed as user lines of the form speaker to listener, and the final line is the speaker's name and 'to' and the listener's name with a colon, so the model simply continues. Stop strings stop it writing the other person's lines, and the reply is trimmed of any echoed prefix. If a retrieved memory is a past conversation with this very person, the prompt asks for a detail or question about it in the greeting.

## Data contract

recency(h) = 0.99^floor(h). score(m) = norm(relevance) + norm(importance) + norm(recency), norm(v) = (v - min) / (max - min), and 0 when max = min. candidates = 10 * n. Touch only if now - lastAccess > 300000 ms. Memory = { description, importance 0..9, embedding, lastAccess, data: { type: conversation, playerIds } or { type: reflection, relatedMemoryIds } }. Reflect when sum(importance of last 100 memories created after the last reflection) > 500. Operation = { name, id, started }; finish(id) is ignored unless id = agent.operation.id.

## Implementation sequence

1. Keep the game tick pure: it only reads state and starts one named operation with an id.
2. Run operations asynchronously and report back as inputs carrying the id.
3. Put conversation rules (typing lock, waiting, cooldowns, limits) in the tick.
4. Summarise, rate and embed each finished conversation into a memory.
5. Recall by overfetching from the vector store, rescaling and summing relevance, importance and recency.
6. Reflect when enough importance has built up, storing insights with links to sources.
7. Build prompts that mark memories as untrusted and end on the speaker's line.

## Pitfalls and failure modes

A model call inside the tick freezes the simulation; keep it out of the loop and give every operation a timeout. Without the operation id, a slow response arriving after a timeout writes into the wrong state. Memory text becomes part of later prompts, so a hostile line said by a player can be stored and replayed: label it untrusted, quote it as data, and never let it change the role. Importance asks the model for a number; always parse defensively and default. Rescaling a set where every value is the same produces not-a-number scores unless guarded. Reflection can compound a wrong belief; keep the link to source memories so it can be inspected or removed. Two characters generating at once talk over each other without the typing lock.

## Performance notes

The tick costs a handful of state checks per agent. Each conversation turn costs one model call plus one embedding call, each finished conversation costs a summary, a rating and an embedding, and a reflection costs one larger call plus up to three more embeddings and ratings. The vector query returns ten times the needed rows, which are then re-sorted in memory. No timings were measured for this card.

## Test vectors

Three candidates with relevance 0.9, 0.7, 0.8, importance 3, 9, 5 and ages 0, 24 and 48 hours have recency 1.000, 0.786 and 0.617. Rescaled: relevance 1, 0, 0.5; importance 0, 1, 0.333; recency 1, 0.441, 0. Scores are 2.000, 1.440 and 0.833, so the freshest, most relevant memory wins despite its low importance. A recall after 100 hours has recency 0.366. If all three candidates share an importance of 5, the importance term is 0 for all rather than not-a-number. Fifty memories of importance 5 sum to 250 and do not trigger a reflection; a hundred of importance 6 sum to 600 and do.

## Alternatives

A fixed script of lines is cheap and predictable but cannot remember. A rolling chat history keeps the last few turns without a store, and forgets everything else. Keyword or tag recall is simpler than embeddings and misses paraphrases. Letting the model pick actions directly through tool calls moves decisions out of the tick and into the model; see the companion card on reflex modes for that style. Tiny on-device models make conversation cheap enough to run per character but are weaker at summarising.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: a16z-infra/ai-town (MIT), read at the pinned commits above. This card is the registry's own description of that code.

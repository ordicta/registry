---
id: ai.llm-agent-reflex-modes-and-actions
title: "LLM agent: reflex modes, interruptible actions, checked generated code"
summary: A model picks commands, but fast reflex modes can pre-empt it every tick. One action runs at a time and can always be interrupted; a pre-empted agent is re-prompted with a log. Generated code is linted and sandboxed.
domain: ai
tags:
  - llm
  - agents
  - reflex
  - interrupts
  - code-generation
  - sandbox
  - npc
  - discovered-via-blueprintbin
status: draft
diagram:
  file: llm-agent-reflex-modes-and-actions.svg
  alt: 'Outline of LLM agent: reflex modes, interruptible actions, checked generated code. Left: the 6 steps of the implementation sequence in order, from "Keep a history of messages, command results and a short log of reflex activity" to "After a reflex pre-empts an action, tell the model what happened and let it decide what to do next". Right: the implementation it describes: Command loop, reflex modes, one interruptible action, staged generated code (mindcraft-bots/mindcraft). Bottom: the main cost note.'
references:
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/agent.js
    lines:
      - 233
      - 244
    sha256: 3aceb8da274033f15c9f1ac949c22fa96e42ab3c2db225a4e671b1b57757ef24
    licence: MIT
    note: requestInterrupt in agent.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/agent.js
    lines:
      - 299
      - 343
    sha256: 48928c0b6e99ecc8641b0f663064e5691b70c15310d4002b899f6e9a29508a50
    licence: MIT
    note: checkInterrupt in agent.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/agent.js
    lines:
      - 362
      - 382
    sha256: 3e22e68e08ac52eca8bdacd8bfab32b2331ff417f4d7617828c8cfa6f08c8e55
    licence: MIT
    note: executeCommand in agent.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/agent.js
    lines:
      - 488
      - 528
    sha256: 3f049589afd4767335edbdffc65a2e4dee4e1a3c6e6f2fc5c465bf7430d0ed01
    licence: MIT
    note: resumeAction in agent.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/models/prompter.js
    lines:
      - 206
      - 262
    sha256: abac746419972b25861466ab257a3f5b19798ed914b5e4a28e30b2372aad1896
    licence: MIT
    note: promptConvo in prompter.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/coder.js
    lines:
      - 31
      - 85
    sha256: d8e8b06977afc321f33335b5a7166772bc79dc105c49c32afb80047dd6030818
    licence: MIT
    note: generateCode in coder.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/coder.js
    lines:
      - 116
      - 156
    sha256: 3349f67c3ac806e61763b7cc38cbe3d454f7d5ff5e502a78900d098b6f419880
    licence: MIT
    note: _lintCode in coder.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/coder.js
    lines:
      - 159
      - 214
    sha256: 8501ce24313a94d29cb566a0bec8d308d7164eaa785ede855753ae0d4064139d
    licence: MIT
    note: _stageCode in coder.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/modes.js
    lines:
      - 90
      - 139
    sha256: 818ae427927864c504a341adbd2d3b3a46a39246c95a11dce640c59a903dba1c
    licence: MIT
    note: prev_dig_block in modes.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/modes.js
    lines:
      - 306
      - 347
    sha256: 44a80447471c9b7fae483b73a0da4246ab0889bb4cd9c067791bf4a355df7858
    licence: MIT
    note: should_reprompt in modes.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/modes.js
    lines:
      - 399
      - 445
    sha256: 12405d245423550ad6e85d878c2b4f79084359a6893d415104425911b3e8a0ab
    licence: MIT
    note: loadJson in modes.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/action_manager.js
    lines:
      - 1
      - 59
    sha256: e7ec1456444dfff7a434724dd791ae840179c181565d37b540142c100e206278
    licence: MIT
    note: _executeResume in action_manager.js
  - kind: code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    path: src/agent/action_manager.js
    lines:
      - 85
      - 125
    sha256: 127b21ebf25b75d927008f2fa520b450b6d9b6be2f4f1aa6549a6e1fc44c76df
    licence: MIT
    note: currentActionLabel in action_manager.js
implementations:
  - id: mindcraft-bots-mindcraft
    variant: Command loop, reflex modes, one interruptible action, staged generated code
    repo: mindcraft-bots/mindcraft
    commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
    tech: JavaScript
    licence: MIT
    summary: Messages go into a history and the model answers with talk or a command. A 300 ms tick runs reflex modes ahead of the model. One action manager stops the old action before starting a new one. Model-written code is checked for unknown helpers, linted, given interrupt checks, run in a restricted scope, and retried up to five times.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/agent.js
        lines:
          - 233
          - 244
        sha256: 3aceb8da274033f15c9f1ac949c22fa96e42ab3c2db225a4e671b1b57757ef24
        licence: MIT
        note: requestInterrupt in agent.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/agent.js
        lines:
          - 254
          - 289
        sha256: d512c693a19e978ac6452913384283015b1dcbbb005d78374c41d3c70ae9bac0
        licence: MIT
        note: handleMessage in agent.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/agent.js
        lines:
          - 299
          - 343
        sha256: 48928c0b6e99ecc8641b0f663064e5691b70c15310d4002b899f6e9a29508a50
        licence: MIT
        note: checkInterrupt in agent.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/agent.js
        lines:
          - 362
          - 382
        sha256: 3e22e68e08ac52eca8bdacd8bfab32b2331ff417f4d7617828c8cfa6f08c8e55
        licence: MIT
        note: executeCommand in agent.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/agent.js
        lines:
          - 444
          - 453
        sha256: 5e4a9a062e0dff9004311831beb308ec63fac34613e7bc8e43bfc968b84b1dfb
        licence: MIT
        note: lastDamageTime in agent.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/agent.js
        lines:
          - 488
          - 528
        sha256: 3f049589afd4767335edbdffc65a2e4dee4e1a3c6e6f2fc5c465bf7430d0ed01
        licence: MIT
        note: resumeAction in agent.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/models/prompter.js
        lines:
          - 206
          - 262
        sha256: abac746419972b25861466ab257a3f5b19798ed914b5e4a28e30b2372aad1896
        licence: MIT
        note: promptConvo in prompter.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/coder.js
        lines:
          - 31
          - 85
        sha256: d8e8b06977afc321f33335b5a7166772bc79dc105c49c32afb80047dd6030818
        licence: MIT
        note: generateCode in coder.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/coder.js
        lines:
          - 87
          - 114
        sha256: f6871fa8e24c43dd74f3f5296a96b495f1d7243bf552ee50b323a00db19af707
        licence: MIT
        note: executionModule in coder.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/coder.js
        lines:
          - 116
          - 156
        sha256: 3349f67c3ac806e61763b7cc38cbe3d454f7d5ff5e502a78900d098b6f419880
        licence: MIT
        note: _lintCode in coder.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/coder.js
        lines:
          - 159
          - 214
        sha256: 8501ce24313a94d29cb566a0bec8d308d7164eaa785ede855753ae0d4064139d
        licence: MIT
        note: _stageCode in coder.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/modes.js
        lines:
          - 24
          - 83
        sha256: 070070f4e243c89642a0282f775d796153b0ce379937566652d8963596420ff6
        licence: MIT
        note: self_preservation in modes.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/modes.js
        lines:
          - 90
          - 139
        sha256: 818ae427927864c504a341adbd2d3b3a46a39246c95a11dce640c59a903dba1c
        licence: MIT
        note: prev_dig_block in modes.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/modes.js
        lines:
          - 306
          - 347
        sha256: 44a80447471c9b7fae483b73a0da4246ab0889bb4cd9c067791bf4a355df7858
        licence: MIT
        note: should_reprompt in modes.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/modes.js
        lines:
          - 361
          - 379
        sha256: 3b81b3212cca34451fb8d28ba64c5ac15178b516f32fa1b8c6fe4fa71fe186dd
        licence: MIT
        note: unPauseAll in modes.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/modes.js
        lines:
          - 399
          - 445
        sha256: 12405d245423550ad6e85d878c2b4f79084359a6893d415104425911b3e8a0ab
        licence: MIT
        note: loadJson in modes.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/action_manager.js
        lines:
          - 1
          - 59
        sha256: e7ec1456444dfff7a434724dd791ae840179c181565d37b540142c100e206278
        licence: MIT
        note: _executeResume in action_manager.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/action_manager.js
        lines:
          - 85
          - 125
        sha256: 127b21ebf25b75d927008f2fa520b450b6d9b6be2f4f1aa6549a6e1fc44c76df
        licence: MIT
        note: currentActionLabel in action_manager.js
      - kind: code
        repo: mindcraft-bots/mindcraft
        commit: e1c1fc3ffa481506c2445fc639e16dba504b5920
        path: src/agent/action_manager.js
        lines:
          - 126
          - 175
        sha256: f437b497fa03669b9c44bb7d28dcc2d36b1e884cf582461e70811bd31ed38cdd
        licence: MIT
        note: _startTimeout in action_manager.js
related:
  - ai.llm-npc-memory-and-reflection
  - ai.behaviour-trees
  - ai.utility-ai
  - ai.goal-oriented-action-planning
  - engine.embedded-script-vm
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The game's own action code. The model only picks commands, and generated code is checked before it runs."
  - "The game's tick timing. Reflex modes run on the existing tick and pre-empt the model, not the game."
---

## Inputs and assumptions

A game character with a set of named commands (some are queries that return text, some are actions that take time), a library of helper functions the model may call from code, a message history, and a stream of events from the game (damage, position, inventory). A language model that answers a prompt with either plain speech or one command. A list of reflex modes. A clock that ticks several times a second.

## Reference mechanism

Command loop. Every incoming message (from a player, another agent or the agent's own self-prompt) is added to the history, together with a short log of what the reflex modes did since the last message, cut to its last 500 characters. If a human typed an explicit command, it is run directly without asking the model. Otherwise the agent loops, up to a configured number of replies: stop if something has asked it to be quiet, a self-prompt should yield, or another conversation reply is scheduled; ask the model for a reply from the history; if the reply contains a command, keep only the text up to the command and ignore anything after it, record it, and if the command does not exist note that in the history and try again, which handles invented commands; otherwise run the command and append its result as a system line, and stop if the result is empty; if the reply is plain talk, say it and stop. The prompt call itself guards against stale answers: a timestamp is taken when the call starts, and if a newer message arrived before the reply came back the reply is discarded. It also retries up to three times when the reply looks like a hallucinated message from another bot, enforces a minimum time between calls and strips hidden reasoning blocks.

Reflex modes. A tick every 300 ms first runs the modes and only then the self-prompt timer. A mode has a name, a description for the model, an on flag, a list of actions it may interrupt (or all), and an update function. A mode's update runs only if it is on, not paused, not already active, and either the agent is idle or the current action is in the mode's interrupt list. The first mode that becomes active ends the pass. Self-preservation handles drowning, falling blocks, fire and lava and low health after recent damage, by jumping, stepping away, placing or finding water, or fleeing. Unstuck compares the position with where it was a moment ago; if it has moved less than 2 units while an action runs, a timer grows, and past 20 seconds (double while digging obsidian) it runs a short move-away with a ten-second hard kill. The unstuck timer resets when idle. Running a mode is an ordinary action under the action manager, so it first stops whatever was running and also stops any self-prompt loop. After a mode finishes, the agent is re-prompted with an automatic message, 'your previous action was interrupted by this mode', plus the behaviour log, but only if it did interrupt an action, there is no stored resume function, self-prompting is off and the mode itself was not interrupted. The mode controller is kept free of references to the agent because model-written code can reach it.

Action manager. Only one action runs at a time. Starting a new one first calls stop, which repeatedly sets an interrupt flag and cancels digging, path-finding, collecting and combat every 300 ms until the running code exits, and kills the whole process if it has not exited after 10 seconds. Each action can have a timeout in minutes that triggers the same stop. The result is { success, message, interrupted, timedout }. The message is the action's output, shortened to the first and last 250 characters when it is longer than 500, and empty if the action was interrupted. A resumable action is remembered and restarted a second after the agent goes idle, unless self-prompting is active.

Generated code. When a command asks the model to write code, the agent loops up to five times. The reply must contain a code block; after three replies without one it gives up (a reply that asks for a new action instead just continues). The code is cleaned, then every called helper (skills.something or world.something) is looked up in the documented helper list, and missing names are returned as an error. Then a linter runs and its messages, with line and the offending line's text, go back to the model as a system message. Passing code is staged: logging calls are redirected, an interrupt check is inserted after every statement, and the source is evaluated inside a compartment that exposes only the helpers, the world queries and a vector type. If it throws, the action's output and the error text are added to the conversation and the loop tries again. On success the summary returned to the model includes the code and its output.

## Data contract

Tick every 300 ms: for mode in modes: if mode.on and not mode.paused and not mode.active and (idle or mode interrupts all or the current action label): await mode.update(); stop the pass once a mode is active. Action result = { success, message, interrupted, timedout }. Re-prompt after a mode only if interruptedAction and no resumeFunction and not selfPrompting and not result.interrupted. stop(): while executing { requestInterrupt(); wait 300 ms } with a kill after 10 s. Code loop: up to 5 attempts, up to 3 replies without a code block.

## Implementation sequence

1. Keep a history of messages, command results and a short log of reflex activity.
2. Run explicit player commands directly; otherwise ask the model and treat unknown commands as errors it can see.
3. Discard a model reply if a newer message arrived while it was being generated.
4. Tick a few times a second and let simple rule-based reflex modes act before the model is consulted.
5. Run every action, including a reflex, through one manager that can always stop the current one.
6. After a reflex pre-empts an action, tell the model what happened and let it decide what to do next.
7. For model-written code, check helper names, lint, add interrupt checks, run in a restricted scope and feed errors back for a bounded number of tries.

## Pitfalls and failure modes

A model call takes seconds, so survival can never depend on it; keep the reflexes outside the model. Without a hard kill after repeated interrupt requests, a loop inside generated code that ignores the flag hangs the agent forever. Reflexes that fire and are then forgotten leave the model with a stale plan, so log them and re-prompt. Reflexes that interrupt each other or a self-prompt loop can thrash; the active flag and the one-mode-per-pass rule prevent two running at once. A model that invents commands needs the error told back to it, not a silent skip. Generated code reaches whatever its scope exposes, so the scope has to be small and free of references to secrets or the agent itself. A discarded reply wastes tokens; the cooldown limits that.

## Performance notes

The tick costs one pass over a small list of modes, each reading a few world values. Model calls dominate latency, and the staleness check and cooldown avoid piling up calls. Interrupt-flag checks after every statement cost almost nothing. No timings were measured for this card.

## Test vectors

Using the 300 ms tick and the unstuck rule (moved under 2 units, limit 20 s): a bot that stops making progress at 36.0 s and has not moved 2 units since its last sample crosses 20 s of stuck time about 20.1 s later, on the tick at 56.1 s (the timer counts whole ticks of 0.3 s, so 67 ticks), then runs a move-away and is re-prompted. While digging obsidian the limit is 40 s. A stop request every 0.3 s with a 10 s kill gives at most 33 requests before the kill. A 760-character action output is shortened to the first 250 and last 250 characters plus a note on the original length.

## Alternatives

A behaviour tree or utility system can do the whole job without a model, and is the right base for anything that must always be responsive. A planner such as goal-oriented action planning chooses actions from world state with no text. Asking the model for a fixed JSON plan removes code generation but also limits what it can attempt. Running the model in a separate thread or process removes blocking but not the need for interrupts. See the companion card for memory and conversation in a tick-driven world.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: mindcraft-bots/mindcraft (MIT), read at the pinned commits above. This card is the registry's own description of that code.

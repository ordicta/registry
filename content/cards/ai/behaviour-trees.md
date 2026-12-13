---
id: ai.behaviour-trees
title: Behaviour trees with sequence and fallback nodes
summary: Decide what a game character does each tick by walking a tree of conditions and actions that report success, failure or still-running.
domain: ai
tags:
  - behaviour-tree
  - decision-making
  - npc
  - game-ai
  - tick
status: draft
diagram:
  file: behaviour-trees.svg
  alt: "A guard's behaviour tree. The root is a fallback (question mark) with two children: a sequence (arrow) of 'enemy visible?', 'move to enemy' and 'attack', and a 'patrol' action. Each tick flows from the root; a sequence stops at the first failure, a fallback stops at the first success, and RUNNING returns straight up. A legend shows success, failure and running colours."
demo:
  id: btree
  animated: true
references:
  - kind: code
    repo: BehaviorTree/BehaviorTree.CPP
    commit: 1cdc824e832d9499d34d46442c9207c026ac23e3
    path: src/controls/sequence_node.cpp
    lines:
      - 39
      - 104
    sha256: 550f8c84c34a7147eb2f9ccb7d96936eae1cd96d82e6e247100be2dedc1b51c9
    licence: MIT
    note: Sequence tick. Resumes at the remembered child, returns RUNNING or FAILURE at once, moves on after SUCCESS, resets when done.
  - kind: code
    repo: BehaviorTree/BehaviorTree.CPP
    commit: 1cdc824e832d9499d34d46442c9207c026ac23e3
    path: src/controls/fallback_node.cpp
    lines:
      - 31
      - 94
    sha256: a3b3c19073ae5165101eef14d3b98be79bd5b960907c15e203524f4c3c832333
    licence: MIT
    note: Fallback tick, the mirror image. Returns at the first SUCCESS or RUNNING child and only fails when every child fails.
  - kind: code
    repo: BehaviorTree/BehaviorTree.CPP
    commit: 1cdc824e832d9499d34d46442c9207c026ac23e3
    path: src/controls/reactive_sequence.cpp
    lines:
      - 25
      - 91
    sha256: 67d728e93810fd32699df0d09ac7c9c8bb846c95180bfed63ecfb278342f46ba
    licence: MIT
    note: Reactive sequence. Starts from the first child on every tick and halts the other children when one is RUNNING.
  - kind: doc
    title: BehaviorTree.CPP docs, Introduction to BTs
    url: https://www.behaviortree.dev/docs/learn-the-basics/BT_basics
  - kind: doc
    title: Colledanchise and Ögren, Behavior Trees in Robotics and AI (arXiv 1709.00084)
    url: https://arxiv.org/abs/1709.00084
related:
  - ai.navmesh-pathfinding
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

A character (an "agent") with a set of small checks ("is an enemy visible?") and actions ("walk to the next waypoint", "attack"). A regular update, the "tick", usually once per game frame or once per fixed step. Actions that take several ticks report RUNNING until they finish.

## Reference mechanism

The tree is made of nodes. Leaves are conditions and actions; inner nodes decide which children to tick. Every tick starts at the root, flows down, and each node returns one of SUCCESS, FAILURE or RUNNING (BehaviorTree.CPP also has SKIPPED, and IDLE for a node that has not been ticked).

A **Sequence** ticks its children left to right. In BehaviorTree.CPP, a child that returns RUNNING makes the sequence return RUNNING straight away; a FAILURE resets the children and the remembered position and fails the sequence; a SUCCESS moves on to the next child. When every child has succeeded the sequence resets and returns SUCCESS. "Do A, then B, then C, stop if any of them fails."

A **Fallback** (also called a selector) is the mirror image: it returns at the first child that succeeds or is running, moves on after a FAILURE, and fails only if every child failed. "Try A; if that fails try B."

The plain Sequence and Fallback in BehaviorTree.CPP remember which child they reached (`current_child_idx_`) and resume there on the next tick. That means a condition earlier in the list is not checked again while a later action is RUNNING. The **reactive** variants (ReactiveSequence and ReactiveFallback) start from the first child on every tick, so conditions are re-checked each time, and when one child is RUNNING they halt the other children so only one keeps going.

## Data contract

Node: `tick() -> SUCCESS | FAILURE | RUNNING`, `halt()` to stop a running action and return it to idle. Control nodes hold an ordered child list (plus a current index for the memory versions). Leaves read and write a shared key-value store, usually called the blackboard, for things like the target position.

## Implementation sequence

1. Define the status enum and a base node with tick and halt.
2. Write Sequence and Fallback with the rules above, then their reactive variants.
3. Write leaves as small functions over the blackboard; actions that take time return RUNNING.
4. Build trees from data (BehaviorTree.CPP loads XML) so designers can edit them without recompiling.
5. Tick the root once per update and draw each node's last status in a debug view.

## Pitfalls and failure modes

Using a memory sequence where a reactive one is needed: the guard keeps walking its patrol leg and does not notice the enemy until the leg ends. Using a reactive node around actions that cannot be interrupted safely: the action is halted every time an earlier condition flickers. Conditions that return RUNNING break the reactive pattern; the docs say conditions should not alter the world and should not return RUNNING. Actions that never return RUNNING but block for many milliseconds stall the whole tick.

## Performance notes

A tick visits only the nodes on the active path, so cost grows with tree depth, not tree size, for memory nodes. Reactive nodes re-run their earlier conditions every tick, so expensive checks (line-of-sight rays, path queries) under a reactive node should be cached or rate-limited. No measured numbers were taken for this card.

## Test vectors

Sequence [A = SUCCESS, B = RUNNING, C]: returns RUNNING, C not ticked; next tick starts at B. Sequence [A = SUCCESS, B = FAILURE, C]: returns FAILURE, C not ticked, next tick starts at A. Fallback [A = FAILURE, B = SUCCESS, C]: returns SUCCESS, C not ticked. Fallback with every child FAILURE: returns FAILURE.

## Alternatives

Finite state machines: simple for a few states, but the number of transitions grows quickly. Utility AI: scores every option each tick and picks the best, good for fuzzy choices. Goal-oriented action planning (GOAP): searches for a sequence of actions that reaches a goal, more flexible but harder to debug.

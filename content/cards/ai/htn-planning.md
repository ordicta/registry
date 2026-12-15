---
id: ai.htn-planning
title: Hierarchical task network (HTN) planning
summary: Describe what a character does as big tasks that break down into smaller ones, try each way of doing a task in priority order against a pretend copy of the world, and run the first chain of simple actions that fully works out.
domain: ai
tags:
  - htn
  - planning
  - task-decomposition
  - game-ai
  - npc-behaviour
status: draft
diagram:
  file: htn-planning.svg
  alt: "A task tree for a troll guard. The root compound task BeTrunkThumper has two methods in priority order: method 0, 'can see enemy', expands to the primitive tasks NavigateToEnemy and DoTrunkSlam; method 1, 'always', expands to ChooseBridge, NavigateToBridge and CheckBridge. A pretend world state panel shows WsCanSeeEnemy false, so method 0 is crossed out and method 1 is taken. The resulting plan is the three bridge tasks in order, with the method traversal record [1] written beside it."
demo:
  id: htn
  animated: true
references:
  - kind: code
    repo: ptrefall/fluid-hierarchical-task-network
    commit: c2b9fb718021404b48f91aa4c6a53e8746627f9e
    path: Fluid-HTN/Tasks/CompoundTasks/Selector.cs
    lines:
      - 87
      - 143
    sha256: 668d6f3dda927eef04a24f4e7a24aff75e7c363a3746331180014cda606a97bd
    licence: MIT
    note: The selector tries its subtasks in order from startIndex and returns as soon as one succeeds, is rejected or returns a partial plan; a failed subtask just moves on to the next. Before each try it checks whether this branch can still beat the running plan.
  - kind: code
    repo: ptrefall/fluid-hierarchical-task-network
    commit: c2b9fb718021404b48f91aa4c6a53e8746627f9e
    path: Fluid-HTN/Tasks/CompoundTasks/Selector.cs
    lines:
      - 47
      - 77
    sha256: 65346385b35163839f519a0271c712c175b4d0e559a77a08dccc5481943d269a
    licence: MIT
    note: BeatsLastMTR compares the method traversal record being built with the running plan's record. A lower index earlier in the record wins, so [0,0,1] beats [0,1,0]; a branch that cannot win is rejected before it is decomposed.
  - kind: code
    repo: ptrefall/fluid-hierarchical-task-network
    commit: c2b9fb718021404b48f91aa4c6a53e8746627f9e
    path: Fluid-HTN/Tasks/CompoundTasks/Sequence.cs
    lines:
      - 55
      - 107
    sha256: 970e7c0d9d5a2b6d7fd17c005bb8ec26156288ef06da533acc80aa2b3ec06804
    licence: MIT
    note: A sequence snapshots the depth of the world-state change stacks before it starts; if any subtask fails its conditions, the partial plan is cleared and every pretend effect applied since the snapshot is trimmed away, because a sequence must succeed as a whole.
  - kind: code
    repo: ptrefall/fluid-hierarchical-task-network
    commit: c2b9fb718021404b48f91aa4c6a53e8746627f9e
    path: Fluid-HTN/Planners/Planner.cs
    lines:
      - 27
      - 86
    sha256: 68aa47ab29ad319fb838c19067c434f3a91514e4917ecdd9c9a19cc80551c0dc
    licence: MIT
    note: Each tick, plan again if the world state is marked dirty or there is no current task and no plan left; then pick the next task in the plan, start its operator and tick it.
  - kind: doc
    title: Troy Humphreys, Exploring HTN Planners through Example (Game AI Pro, chapter 12, free PDF)
    url: https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter12_Exploring_HTN_Planners_through_Example.pdf
  - kind: doc
    title: Fluid HTN README, library concepts and partial planning
    url: https://github.com/ptrefall/fluid-hierarchical-task-network/blob/c2b9fb718021404b48f91aa4c6a53e8746627f9e/README.md
related:
  - ai.goal-oriented-action-planning
  - ai.behaviour-trees
  - ai.utility-ai
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The live world state during planning. The planner works on a copy and only the running primitive tasks change the game."
  - "The operators' gameplay code. Methods and conditions choose tasks; the operators that move or attack keep their existing behaviour."
---

## Inputs and assumptions

A character (often called an NPC, a non-player character) whose behaviour designers want to author as "ways of doing things" in a clear priority order, but which should still look ahead a few steps instead of reacting one step at a time. The game can describe what the character cares about as a small set of values, the world state: can I see the enemy, where am I, am I tired. Sensors update those values from the game.

## Reference mechanism

Humphreys builds the idea from two kinds of task. A primitive task is one action the character can actually do: it has an operator (the code that runs it, such as playing an attack animation), optional conditions that must hold, and effects that say how the world state changes when it succeeds. A compound task is a container of methods; each method has conditions and a list of subtasks, which may themselves be compound. The whole hierarchy is the domain. His troll example has a root task BeTrunkThumper with method 0 "if I can see the enemy: NavigateToEnemy, DoTrunkSlam" and method 1 "otherwise: ChooseBridgeToCheck, NavigateToBridge, CheckBridge".

To plan, the planner copies the world state into a working copy, pushes the root task and loops: a compound task is replaced by the subtasks of its first method whose conditions hold; a primitive task whose conditions hold is added to the plan and its effects are applied to the working copy, so later choices see the predicted world. When nothing fits, the planner rolls back to the last decomposition it recorded and tries the next method. This is a depth-first search, and the hierarchy prunes most of it. He gives three reasons to plan again: the plan finished or failed, there is no plan, or a sensor changed the world state. To let a better plan interrupt a running one, the planner keeps a method traversal record (MTR), the method index chosen at each compound task; a new plan replaces the old only if its record is of equal or higher priority, and the record can also prune branches during the search. He also covers partial plans, where a method ends early so the planner does not plan too far ahead.

Fluid HTN implements this in C#. A Selector tries its subtasks in order and returns the first that succeeds; before each try it asks whether the branch can still beat the running plan's record and rejects it if not. A Sequence must succeed as a whole: it snapshots the world-state change stacks before starting and trims them back if any subtask fails, which is the rollback. The planner's tick replans when the context is marked dirty or the plan has run out, then starts and ticks the next primitive task's operator.

## Data contract

In: a domain (root compound task, methods with conditions, primitive tasks with operators, conditions and effects), the current world state, and optionally the running plan's MTR. Out: a queue of primitive tasks (the plan) plus the MTR of the chosen path, or "no plan". Fluid HTN's README lists three kinds of effect: PlanOnly (a prediction used while planning and removed before the plan runs), PlanAndExecute (the same, then applied again when the task succeeds) and Permanent (applied while planning and kept).

## Implementation sequence

1. Pick the world-state fields the character needs, kept small (Humphreys stores enemy range as a few abstract values rather than the exact distance).
2. Write the domain: compound tasks whose methods are listed highest priority first, and primitive tasks with operators, conditions and effects.
3. Planner: copy the world state, depth-first decompose from the root, apply effects to the copy as primitive tasks are added, and roll back on failure.
4. Record the method index chosen at each compound task; when replanning while a plan runs, reject new plans whose record is not better.
5. Runner: execute the plan's primitive tasks in order, check each task's conditions before it starts, and replan on failure, completion or a sensor change.
6. Add partial plans (a pause point in long methods) if planning cost grows.

## Pitfalls and failure modes

Replanning on every world-state change, including changes made by the plan's own effects, lets a higher-priority method cut off a running plan; Humphreys' troll comboed straight into a whirlwind attack and skipped its recovery for this reason. His fix is to describe the reason for the recovery in the world state (the troll is tired) rather than in the plan's order. Forgetting to roll back effects when a method fails leaks pretend changes into later choices. A domain that relies on many deep alternatives makes the search slow. Plans are only as good as their effects: an effect that does not match what the operator really does leads to plans that fail at run time.

## Performance notes

The cost is a depth-first search over the domain, kept small because each compound task's conditions prune whole branches; using the running plan's MTR during the search prunes more, and partial plans stop the search early. Neither source gives timings; no measurements were taken for this card.

## Test vectors

Humphreys' root task with WsCanSeeEnemy = true gives the plan [NavigateToEnemy, DoTrunkSlam] with record [0]; with WsCanSeeEnemy = false it gives [ChooseBridgeToCheck, NavigateToBridge, CheckBridge] with record [1]. Record comparison as in Fluid HTN: a new record [0, 0, 1] beats a running [0, 1, 0], because the first difference (index 1) is lower; [1] does not beat [0].

## Alternatives

Goal-oriented action planning (see its card), which searches backwards from a goal over actions with no authored hierarchy, so it finds more plans but is harder to direct. Behaviour trees (see their card), which react each tick without looking ahead. Utility AI (see its card), which scores single decisions rather than planning a chain.

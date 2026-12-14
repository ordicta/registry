---
id: ai.goal-oriented-action-planning
title: Goal-oriented action planning (GOAP)
summary: Let a character work out its own sequence of actions by searching, like a pathfinder, from how the world is now to how it wants the world to be.
domain: ai
tags:
  - goap
  - planning
  - a-star
  - strips
  - npc-behaviour
status: draft
diagram:
  file: goal-oriented-action-planning.svg
  alt: A small planning graph. The start state says the soldier is unarmed and the enemy is alive; the goal says the enemy is dead. Each action lists its preconditions, effects and a cost. A star search adds cost so far to the number of goal facts still wrong and finds the cheapest chain, draw weapon, load and shoot, ignoring a more expensive approach and melee route.
demo:
  id: goap
  animated: true
references:
  - kind: code
    repo: stolk/GPGOAP
    commit: abd10393f1995143a8077e44b38fbb782d93f3d8
    path: goap.c
    lines:
      - 184
      - 202
    sha256: 5f816277f3b3e9cbf961ce3d4f70b7674ccbd258c1e7346569c106f594a00096
    licence: Apache-2.0
    note: Finds the actions available from a state. An action applies when its precondition bits, masked by the bits it cares about, equal the state's bits; each match yields its name, cost and the resulting state.
  - kind: code
    repo: stolk/GPGOAP
    commit: abd10393f1995143a8077e44b38fbb782d93f3d8
    path: goap.c
    lines:
      - 172
      - 181
    sha256: 798320080bc4349bfc7b46462302b55498633c94ec310a50f7d6976d998ff9fd
    licence: Apache-2.0
    note: Applying an action. Bits the effect cares about are overwritten with the effect's values; all other bits are kept.
  - kind: code
    repo: stolk/GPGOAP
    commit: abd10393f1995143a8077e44b38fbb782d93f3d8
    path: astar.c
    lines:
      - 29
      - 37
    sha256: e29218c5564e85d342d6ed575bd9b9bd05d32cce3ae4c73353653e005ba59cad
    licence: Apache-2.0
    note: The A star heuristic is the number of goal facts (bits the goal cares about) that differ from the current state.
  - kind: doc
    title: Jeff Orkin, Three States and a Plan, The AI of F.E.A.R. (GDC 2006, Internet Archive recording)
    url: https://archive.org/details/GDC2006Orkin
  - kind: doc
    title: Jeff Orkin, Three States and a Plan, The A.I. of F.E.A.R. (GDC 2006 paper, CiteSeerX)
    url: https://citeseerx.ist.psu.edu/document?repid=rep1&type=pdf&doi=012ef03d0f951092b8645b69aebdbce900ac03e4
related:
  - ai.behaviour-trees
  - ai.navmesh-pathfinding
  - ai.boids-flocking
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A world description made of simple true or false facts (has weapon, weapon loaded, enemy visible, enemy dead). A list of actions, each with preconditions (facts that must hold), effects (facts it sets) and a cost. A goal, which is just the facts the character wants to be true. Actions are designed by people; the planner only chooses and orders them.

## Reference mechanism

Orkin's paper describes F.E.A.R.'s character AI as a state machine with only three states (Goto, Animate and UseSmartObject) plus a planner that uses A star to plan sequences of actions as well as paths. Instead of designers wiring every transition, each soldier searches for a chain of actions that turns the current world state into the goal state. The paper lists how this differs from classic STRIPS planning, including adding a cost per action and procedural preconditions and effects (checks that run game code). The cited GPGOAP library, which Orkin's own GOAP page lists as an implementation, packs facts into bit fields: one word of values and one of "don't care" bits. An action is available when its precondition bits match the state on the bits it cares about. Applying it overwrites only the bits its effect cares about. A star then explores states, with cost so far plus a heuristic equal to the number of goal facts still wrong, and returns the cheapest plan.

## Data contract

In: current state (bits plus care mask), goal (bits plus care mask), actions {name, pre, effect, cost}. Out: an ordered list of action names and the states between them, or no plan. The game then runs each action, checking it still makes sense, and replans when the world changes or an action fails.

## Implementation sequence

1. Name your facts and give each a bit.
2. Write actions with preconditions, effects and costs.
3. Implement "available actions from a state" and "apply action" with bit masks.
4. Run A star over states with the mismatched-facts heuristic, with an open and closed set.
5. Execute the plan step by step; replan on failure, on new information or when a better goal appears.
6. Pick goals with a separate, simple priority system.

## Pitfalls and failure modes

Too many facts or actions make the search large; keep the symbolic world small and leave geometry to the pathfinder. Plans go stale as the world changes, so check preconditions again before each step and replan cheaply. Costs that are all equal produce odd choices; tune costs to express preferences. Fixed-size open and closed lists (GPGOAP uses 1024 each) fail on big searches, so handle "no plan" gracefully. Designers can find emergent plans harder to predict than a hand-built tree.

## Performance notes

Each node expansion tests every action with a couple of bit operations. Search sizes are typically tiny (tens of states), but run planning on demand rather than every frame and spread it across characters. No measured numbers were taken for this card.

## Test vectors

Start {armed: false, loaded: false, enemy_dead: false}, goal {enemy_dead: true}, actions draw (cost 1), load (1, needs armed), shoot (1, needs loaded, sets enemy_dead) and melee (5, sets enemy_dead): the plan is draw, load, shoot with cost 3. Raise shoot to 10 and the plan becomes melee. A goal already satisfied returns an empty plan.

## Alternatives

Behaviour trees (see the behaviour trees card) for designer-authored, predictable logic. Hierarchical task network (HTN) planners, which decompose tasks by hand-written methods. Utility AI, which scores options each tick rather than planning a sequence.

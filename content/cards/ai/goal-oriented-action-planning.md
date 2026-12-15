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
implementations:
  - id: crashkonijn-goap
    variant: Unity job-based GOAP resolver
    repo: crashkonijn/GOAP
    commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
    tech: C#
    licence: Apache-2.0
    summary: A Unity GOAP library that turns each agent type's actions and goals into a node graph, then searches it backwards from the goal with A* inside a Burst job using a native binary heap.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/GraphBuilder.cs
        lines:
          - 16
          - 74
        sha256: dc1f093cedd55fbdade6d093f77871d0c1a67fd5dcb20cdf64e0fd1901d21e69
        licence: Apache-2.0
        note: ConnectNodes in GraphBuilder.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/GraphBuilder.cs
        lines:
          - 76
          - 128
        sha256: 2f17663549740c919cf0629fd5cbdce0192a5a9a8474aaa650b78be7a842bcb4
        licence: Apache-2.0
        note: AreConflicting in GraphBuilder.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/GraphResolverJob.cs
        lines:
          - 9
          - 57
        sha256: 9ee89bd52feedb4e8c51313a9a963f102408b4da8d4e17a949fa41589bd3204f
        licence: Apache-2.0
        note: NodeSorter in GraphResolverJob.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/GraphResolverJob.cs
        lines:
          - 60
          - 114
        sha256: 4e91609ec0b34719b1859d4c4a56407265aa488fcad9ace344867b2c903b66e1
        licence: Apache-2.0
        note: RunData in GraphResolverJob.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/GraphResolverJob.cs
        lines:
          - 116
          - 145
        sha256: c8f8c5b73aff895d422d6c1e404660b3e381d7d59d803fa55d4593888d6bef7f
        licence: Apache-2.0
        note: openList in GraphResolverJob.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/GraphResolverJob.cs
        lines:
          - 147
          - 205
        sha256: 682c6bcb55db02acd48e42f3d2496b3b8381bd24414f464ed02a33ae7245fd49
        licence: Apache-2.0
        note: AddConnections in GraphResolverJob.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/GraphResolverJob.cs
        lines:
          - 210
          - 256
        sha256: 20f3f3db9099ba0165f3d604f03a5a3fb1ac0fba4a6fe78cbe53d6c2bba7ce9b
        licence: Apache-2.0
        note: GetDistanceCost in GraphResolverJob.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/GraphResolverJob.cs
        lines:
          - 258
          - 300
        sha256: a843ef5baf69bb9fe71d61a3cfc166f4bc1eea2b7f85e74b75ea399f1029970e
        licence: Apache-2.0
        note: GetCheapestCostForCondition in GraphResolverJob.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/NativeHeap.cs
        lines:
          - 343
          - 377
        sha256: 4011d046b66c76aef86524ebe15bacccfa7202ebabde9eaa5191a03280d71b63
        licence: Apache-2.0
        note: TryPop in NativeHeap.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/ResolveHandle.cs
        lines:
          - 20
          - 51
        sha256: 6bcb892120d47189715ce4d92a2e5bc03afe9c866522c974b5024bd8fd92ff20
        licence: Apache-2.0
        note: Schedule in ResolveHandle.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Resolver/ResolveHandle.cs
        lines:
          - 54
          - 87
        sha256: c0e254724e83f407ce0dee7947d766481a585ede50a801ed7c92eefb03f0f988
        licence: Apache-2.0
        note: Complete in ResolveHandle.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Runtime/Classes/Runners/AgentTypeJobRunner.cs
        lines:
          - 41
          - 90
        sha256: dbc3df1718d0cfc54c8cc3d30fa894f1c6383e11e8dd83a78c0c4b7ee90d658c
        licence: Apache-2.0
        note: NoActionFound in AgentTypeJobRunner.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Runtime/Classes/Runners/AgentTypeJobRunner.cs
        lines:
          - 108
          - 160
        sha256: f439b7f55febd95339c43590cc6cc262952573ec8ec5578c93ffa2c387149872
        licence: Apache-2.0
        note: FillBuilders in AgentTypeJobRunner.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Runtime/Classes/Runners/AgentTypeJobRunner.cs
        lines:
          - 163
          - 210
        sha256: 1fca10e54611960d930fb5d976f440b2491ac72c5f053efece21ee33b4336561
        licence: Apache-2.0
        note: SetExecutable in AgentTypeJobRunner.cs
      - kind: code
        repo: crashkonijn/GOAP
        commit: 7fb29cfe59dc61aa8cf1f69880d3ef95fc29126c
        path: Package/Runtime/CrashKonijn.Goap.Runtime/Classes/Runners/AgentTypeJobRunner.cs
        lines:
          - 212
          - 251
        sha256: 939f6b4013a65ed069f33b7fd80835e69bad0d963db9fcf41b885f0a13eedea1
        licence: Apache-2.0
        note: MayResolve in AgentTypeJobRunner.cs
related:
  - ai.behaviour-trees
  - ai.navmesh-pathfinding
  - ai.boids-flocking
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The code that performs each action. The planner only orders action names; execution stays in the existing action code."
  - "The world state itself. The planner searches over a copy of state bits and never edits the live game."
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

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Unity job-based GOAP resolver (crashkonijn/GOAP). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.

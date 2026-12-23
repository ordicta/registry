---
id: ai.finite-state-machine
title: Finite state machine for agents
summary: An agent is in exactly one named state at a time; each state has enter, execute and exit hooks, and a small machine switches between them, remembers the previous state for going back, and runs a global state every update.
domain: ai
tags:
  - state-machine
  - fsm
  - npc
  - decision-making
  - messaging
status: draft
diagram:
  file: finite-state-machine.svg
  alt: "Left, three states of a guard drawn as rounded boxes, Idle, Patrol and Chase, with labelled arrows for the transitions between them, and a separate Global box above them whose execute hook runs every update before the current state. Below, the order of calls during one change: exit on the old state, previous state remembered, current state replaced, enter on the new state, and revert swapping back to the remembered state. Right, Yuka's steps from adding states by id to routing a message to the current state first and then the global state."
demo:
  id: fsm
  animated: true
references:
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fsm/StateMachine.js
    lines:
      - 63
      - 79
    sha256: 26eb8f0b3d2ad5b00c379332a606d958f04635ef3f79e11a36b169655eaa027a
    licence: MIT
    note: The update - the global state's execute runs first, then the current state's, each given the owning entity.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fsm/StateMachine.js
    lines:
      - 325
      - 339
    sha256: 87226baf69c8ddbbdc3b79129a94501ec3ca81472396977d2df452a1cbb315e5
    licence: MIT
    note: The change - remember the current state as the previous one, call exit on it, swap in the new state and call its enter.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fsm/StateMachine.js
    lines:
      - 136
      - 170
    sha256: 81b1e7735c672ba794ff99ac3d5f040ed231b38c8ba7e3f2a08a7822bb8dc89a
    licence: MIT
    note: The public moves - change to a state looked up by id, revert to the previous state, and test whether a given id is the current state.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fsm/StateMachine.js
    lines:
      - 179
      - 199
    sha256: 036e04a344748d5b43af1a5dd96bf4d0150cf20c4b4d809e88a1d9f194f515ae
    licence: MIT
    note: Message routing - offer a message to the current state, and only if it does not handle it, to the global state; report whether anyone handled it.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fsm/State.js
    lines:
      - 6
      - 67
    sha256: 7b6fd6f766ffc711be21e34c181ee028d0ca7a096609c317611e8be4bccaaa72
    licence: MIT
    note: The state base class - empty enter, execute and exit hooks, save and load hooks, and an onMessage hook that returns false unless a state overrides it.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: examples/fsm/src/States.js
    lines:
      - 10
      - 41
    sha256: 38e6585a68510a00164a7426fd34ea6d6c72644d2ff14f1b94bf55d788680134
    licence: MIT
    note: Example idle state - enter fades the idle animation in, execute switches to walking once a timer runs out, exit fades the idle animation out.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: examples/fsm/src/Girl.js
    lines:
      - 24
      - 49
    sha256: ecdf3d42d7d84cd396be16a0592e423c07aceb01dae73f548f7a7e561fae5feb
    licence: MIT
    note: Example owner - builds the machine with two states, starts in idle, and each frame adds the frame time to a timer, updates the machine and then the animation mixer.
  - kind: doc
    title: Yuka documentation, StateMachine
    url: https://mugen87.github.io/yuka/docs/StateMachine.html
  - kind: doc
    title: Robert Nystrom, Game Programming Patterns, State
    url: https://gameprogrammingpatterns.com/state.html
related:
  - ai.behaviour-trees
  - ai.htn-planning
  - ai.utility-ai
  - ai.fuzzy-logic
  - ai.monster-senses
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The owner's data. The machine hands the owner to each hook and does not read or change its data itself."
  - "The order of a change: exit the old state, then enter the new one. Set-up and clean-up code relies on it."
---

## Inputs and assumptions

An owner (the agent, enemy or object being controlled), a set of states it can be in, each identified by a name, and a regular update call, usually once per frame or per AI tick. The owner holds whatever data the states read and write, such as timers, a target or health. A finite state machine assumes the behaviour can be split into a handful of modes that do not overlap: the agent is in exactly one of them at a time. Messages from other entities (for example "you were hit") are optional.

## Reference mechanism

Each state is a small object with three hooks. Enter runs once when the state becomes active, execute runs on every update while it is active, and exit runs once when it is left. A state does not own its data; every hook receives the owner. That split keeps one-off work, such as starting an animation or picking a patrol point, out of the per-frame code.

Yuka's machine keeps a table of states by id, the current state, the previous state and an optional global state. Its update calls the global state's execute first and then the current state's. The global state holds checks that apply in every mode, for example "if health drops below zero, change to Dead", so they are not copied into every state. Transitions are made from inside a state's execute (or from outside) by asking the machine to change to an id. The change itself is four steps in a fixed order: remember the current state as the previous one, call exit on it, make the new state current, call enter on it. Revert changes back to the remembered state, which suits short interruptions such as "flinch, then carry on with whatever you were doing". A query tells whether a given id is current.

Messages go first to the current state's onMessage hook. If that returns false (the base class always does), the global state gets a turn. The return value tells the sender whether anyone handled it. In Yuka's example, a character has Idle and Walk states; each one's enter fades its animation in, exit fades it out, and execute switches to the other state once a five-second timer runs out, so the animation change rides on the state change.

## Data contract

State: enter(owner), execute(owner), exit(owner), onMessage(owner, message) -> handled; optional save and load. Machine: owner; states: map id -> state; current, previous, global (each a state or null). update(): global.execute(owner) if set, then current.execute(owner) if set. changeTo(id): state = states[id]; previous = current; current.exit(owner) if set; current = state; current.enter(owner). revert(): changeTo with the stored previous state. in(id): states[id] == current. handleMessage(m): current.onMessage, else global.onMessage, else false.

## Implementation sequence

1. List the modes the agent needs and, for each, what starts it, what it does every tick and what ends it.
2. Write one state per mode with enter, execute and exit; keep timers and targets on the owner.
3. Build the machine, add the states by id and change to the starting state, so its enter runs.
4. Put checks that apply in every mode (death, stun, a level reset) in a global state.
5. Call the machine's update from the owner's update, after advancing any timers.
6. Trigger transitions from execute (or from events) with changeTo; use revert for short interruptions.
7. Route messages through the machine so the current state can react and the global state can catch the rest.

## Pitfalls and failure modes

Asking for an id that was never added gives no state, and Yuka's change then calls enter on nothing and throws; check ids, or use constants. Revert before any change has happened has no previous state and fails the same way. Revert only remembers one step: after two changes, the first state is lost, so a stack is needed for nested interruptions. Changing state from inside enter or exit starts a second change halfway through the first, which is easy to get wrong; Yuka does not guard against it. Changing to the current state runs its exit and enter again, which may restart animations; skip the change if the state is already current. As the number of states grows, every state must know about its neighbours, and the transitions become hard to follow; that is the usual point to move to hierarchical state machines or behaviour trees. If a state keeps data on itself rather than on the owner, a state object cannot be shared between several agents.

## Performance notes

Each update is one or two function calls, and a change is a map lookup and two calls, so the cost is in the states' own code. Sharing state objects between agents (all data on the owner) keeps memory flat for large crowds. No timings were taken for this card.

## Test vectors

Traced by hand from the cited code on 14 Dec 2026, with states Idle and Walk added and the machine started with changeTo(Idle): calls are Idle.enter; current Idle, previous null. changeTo(Walk): Idle.exit, Walk.enter; current Walk, previous Idle; in(Walk) is true. revert(): Walk.exit, Idle.enter; current Idle, previous Walk. revert() again: back to Walk, previous Idle. With a global state G set and current Walk, update() calls G.execute then Walk.execute. A message that Walk's onMessage ignores (returns false) and G's handles returns true; one that neither handles returns false.

## Alternatives

Hierarchical state machines, where states contain sub-machines and shared transitions live on the parent. A pushdown automaton, a stack of states, for nested interruptions. Behaviour trees, which compose reusable tasks and re-check conditions every tick. Utility AI, which scores every option instead of following fixed transitions. Planners such as GOAP and HTN, which search for a sequence of actions towards a goal.

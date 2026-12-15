---
id: gameplay.dialogue-scripting
title: Branching dialogue as compiled story content
summary: "Run branching dialogue from a compiled story: a pointer walks nested containers of text and control commands, diverts jump between named knots, choices are gathered until the flow stops, and the game picks one to continue."
domain: gameplay
tags:
  - dialogue
  - narrative
  - branching
  - story
  - scripting
  - discovered-via-blueprintbin
status: draft
diagram:
  file: dialogue-scripting.svg
  alt: 'Outline of Branching dialogue as compiled story content. Left: the 6 steps of the implementation sequence in order, from "Write the dialogue in the scripting language and compile it at build time" to "Save by serialising the story state to JSON alongside the game save". Right: the implementation it describes: ink runtime (inkle/ink). Bottom: the main cost note.'
references:
  - kind: code
    repo: inkle/ink
    commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
    path: ink-engine-runtime/Container.cs
    lines:
      - 64
      - 101
    sha256: fb7a71e692081fa370eb427e902aed315efb9ee35c3266c5864c62b631350ea3
    licence: MIT
    note: CountFlags in Container.cs
  - kind: code
    repo: inkle/ink
    commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
    path: ink-engine-runtime/Container.cs
    lines:
      - 134
      - 188
    sha256: 3a35dd23a004e78389b84ee8000b183e6edc8650fea1709a012efc1616d8e50b
    licence: MIT
    note: AddToNamedContentOnly in Container.cs
  - kind: code
    repo: inkle/ink
    commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
    path: ink-engine-runtime/Container.cs
    lines:
      - 199
      - 227
    sha256: aea20a705ab9f3e0c2d3dcdf5c93978aa42207b4910cdb8056cf6d72d282b66d
    licence: MIT
    note: ContentWithPathComponent in Container.cs
  - kind: code
    repo: inkle/ink
    commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
    path: ink-engine-runtime/Container.cs
    lines:
      - 229
      - 274
    sha256: 66b18b5f7c597d4c749c0c5419ac78d1964e1bb4fa35493a1140d48af8d90dad
    licence: MIT
    note: ContentAtPath in Container.cs
  - kind: code
    repo: inkle/ink
    commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
    path: ink-engine-runtime/ChoicePoint.cs
    lines:
      - 12
      - 42
    sha256: a321ae0fabf8ad6f82aa4a4bbf14083daaddaa2eb96b85a6f8817af95d9d59fd
    licence: MIT
    note: pathOnChoice in ChoicePoint.cs
  - kind: code
    repo: inkle/ink
    commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
    path: ink-engine-runtime/ChoicePoint.cs
    lines:
      - 44
      - 74
    sha256: 79582cddeda934bdaf1ab4512aabd85029d1a732e8aaf2fa61abb3578b731c43
    licence: MIT
    note: onceOnly in ChoicePoint.cs
  - kind: code
    repo: inkle/ink
    commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
    path: ink-engine-runtime/CallStack.cs
    lines:
      - 9
      - 40
    sha256: d50f68fa76ffa46b077ff366052cac2e932417a23293b6b73e517ec711d946f2
    licence: MIT
    note: temporaryVariables in CallStack.cs
  - kind: code
    repo: inkle/ink
    commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
    path: ink-engine-runtime/CallStack.cs
    lines:
      - 106
      - 114
    sha256: aa1412f591e26ba8f1ca9e0b5d18fd4419d4909e417f64792150980f7ea7b4bc
    licence: MIT
    note: Copy in CallStack.cs
implementations:
  - id: inkle-ink
    variant: ink runtime
    repo: inkle/ink
    commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
    tech: C#
    licence: MIT
    summary: inkle's ink compiles a writer-friendly script into nested containers of content and commands; the C# runtime steps a content pointer, follows diverts, tracks visit counts per container, collects choice points into the current choices and resumes from the chosen choice's thread.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Container.cs
        lines:
          - 64
          - 101
        sha256: fb7a71e692081fa370eb427e902aed315efb9ee35c3266c5864c62b631350ea3
        licence: MIT
        note: CountFlags in Container.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Container.cs
        lines:
          - 134
          - 188
        sha256: 3a35dd23a004e78389b84ee8000b183e6edc8650fea1709a012efc1616d8e50b
        licence: MIT
        note: AddToNamedContentOnly in Container.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Container.cs
        lines:
          - 199
          - 227
        sha256: aea20a705ab9f3e0c2d3dcdf5c93978aa42207b4910cdb8056cf6d72d282b66d
        licence: MIT
        note: ContentWithPathComponent in Container.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Container.cs
        lines:
          - 229
          - 274
        sha256: 66b18b5f7c597d4c749c0c5419ac78d1964e1bb4fa35493a1140d48af8d90dad
        licence: MIT
        note: ContentAtPath in Container.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/ChoicePoint.cs
        lines:
          - 12
          - 42
        sha256: a321ae0fabf8ad6f82aa4a4bbf14083daaddaa2eb96b85a6f8817af95d9d59fd
        licence: MIT
        note: pathOnChoice in ChoicePoint.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/ChoicePoint.cs
        lines:
          - 44
          - 74
        sha256: 79582cddeda934bdaf1ab4512aabd85029d1a732e8aaf2fa61abb3578b731c43
        licence: MIT
        note: onceOnly in ChoicePoint.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/CallStack.cs
        lines:
          - 9
          - 40
        sha256: d50f68fa76ffa46b077ff366052cac2e932417a23293b6b73e517ec711d946f2
        licence: MIT
        note: temporaryVariables in CallStack.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/CallStack.cs
        lines:
          - 106
          - 114
        sha256: aa1412f591e26ba8f1ca9e0b5d18fd4419d4909e417f64792150980f7ea7b4bc
        licence: MIT
        note: Copy in CallStack.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/CallStack.cs
        lines:
          - 169
          - 224
        sha256: e097992ca9acb602547b572105137a79278367d9d2724a70f279ddf4181d3de7
        licence: MIT
        note: currentThread in CallStack.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/CallStack.cs
        lines:
          - 272
          - 309
        sha256: 1f583e00bca4a5e631d7da0881723c342481f6739e143c2b176291bfc8e33cb2
        licence: MIT
        note: ForkThread in CallStack.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Flow.cs
        lines:
          - 5
          - 16
        sha256: 2f31a7d039f63d5ef552ea3c2b60ebd5e13b738a2dd7e2e11f5ec41ac26578d4
        licence: MIT
        note: Flow in Flow.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Flow.cs
        lines:
          - 38
          - 91
        sha256: ff391279d0f1341d951fab7cb7592a77973412c0777e0dbd526fdd31941da971
        licence: MIT
        note: LoadFlowChoiceThreads in Flow.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Story.cs
        lines:
          - 45
          - 59
        sha256: 758c4bdb4228d4417661db54fbf8ac429e391ce28d55855c40df680773151211
        licence: MIT
        note: currentChoices in Story.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Story.cs
        lines:
          - 1781
          - 1809
        sha256: 88b815c7fb53579f39eff0febcaba331681171425b218ad33fda23150fe234cc
        licence: MIT
        note: ChooseChoiceIndex in Story.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Story.cs
        lines:
          - 2649
          - 2707
        sha256: e8d3b7a5488c8cce5970ce4734a06a5da5c3c45d9ee35cb655a09732c0f4ff21
        licence: MIT
        note: NextContent in Story.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Story.cs
        lines:
          - 2709
          - 2745
        sha256: ed602f4223131ac01623ab9f0115559ab5604c6abcba4d0bf42c7506b5a21142
        licence: MIT
        note: IncrementContentPointer in Story.cs
      - kind: code
        repo: inkle/ink
        commit: 4011b8c0a01828c61dd2331613c1038a3a5f294b
        path: ink-engine-runtime/Story.cs
        lines:
          - 2747
          - 2771
        sha256: 5dbcd3a78dd18867d47a363454b189300230ee665de86d3515050d89baf93b88
        licence: MIT
        note: TryFollowDefaultInvisibleChoice in Story.cs
related:
  - ai.behaviour-trees
  - procedural.name-generation
  - engine.save-load-serialization
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The UI that shows lines and choices. The story runtime only hands it text and options."
  - "Game state outside the story's variables. External functions are the only way the story touches the game."
---

## Inputs and assumptions

A story written in a scripting language and compiled to a tree of containers (JSON in ink's case). A game loop that asks for the next line, shows choices and reports which one the player picked. Optional external functions and variables shared with the game.

## Reference mechanism

Compiled ink is a tree of Containers. Each holds an ordered list of content (text, control commands, diverts, choice points, nested containers) and may be named so it can be addressed by path. Containers can count how often and in which turn they were visited, which lets the script say things like 'only show this once' or 'if you have seen the bridge scene'. The runtime keeps a state with a current pointer (a container and an index) and a call stack. Continue steps the story: NextContent moves the pointer on, and if a divert was set it jumps there first and records which containers were entered. When the pointer runs off the end of a container it pops back to the parent and carries on after it. Text is appended to the output, control commands manipulate an evaluation stack, and choice points become choices if their conditions pass (once-only choices are hidden after being taken). The flow stops when it reaches a point where only choices remain. ChooseChoiceIndex then restores the call stack captured with that choice (the story may have forked into threads that each produced choices) and diverts to the choice's target path, so the next Continue picks up from there. If the only remaining choice is marked invisible, the runtime follows it automatically.

## Data contract

Story JSON: root container with nested named containers. State: current pointer, diverted pointer, call stack of threads with temporary variables, global variables, visit and turn counts per container, output stream, current choices. API: Continue() returns the next line, currentChoices, ChooseChoiceIndex(i), variablesState, BindExternalFunction(name, fn), state.ToJson() for saving.

## Implementation sequence

1. Write the dialogue in the scripting language and compile it at build time.
2. Load the compiled story at run time and call Continue while it can continue, showing each line.
3. When it stops, show currentChoices.
4. Call ChooseChoiceIndex with the player's pick and continue again.
5. Read and write shared variables and bind external functions for game actions (give an item, check a quest).
6. Save by serialising the story state to JSON alongside the game save.

## Pitfalls and failure modes

Calling ChooseChoiceIndex before the story has stopped, or with a stale index, throws. Game logic duplicated in both the script and the code drifts; keep each fact in one place and share it through variables. Visit counts depend on container structure, so restructuring a script can change saved-game behaviour; version your story files. Long loops without choices freeze the game if the script has no exit.

## Performance notes

Stepping is a small interpreter over pre-parsed content and costs microseconds per line. Loading large story JSON is the main cost, done once. No numbers were measured for this card.

## Test vectors

A story 'Hello. * [Wave] You wave. * [Leave] You go.' produces the line Hello, then two choices; choosing index 0 continues with You wave. A once-only choice taken in turn 1 is not offered again in turn 2. Saving the state, reloading it and choosing the same index gives the same next line.

## Alternatives

Dialogue trees edited as node graphs (Yarn Spinner, Dialogue System for Unity) are friendlier for visual editors. Plain data tables of lines and conditions suit simple barks. Behaviour trees or state machines can drive conversation but are awkward for prose.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: inkle/ink (MIT), read at the pinned commits above. This card is the registry's own description of that code.

---
id: gameplay.dialogue-bytecode-virtual-machine
title: "Running compiled dialogue as bytecode in a virtual machine"
summary: "Run compiled dialogue bytecode: a virtual machine keeps a program counter and value stack, runs jumps, conditional jumps, lines with substitutions and commands, and hands lines, options and commands to the game, which controls pacing."
domain: gameplay
tags:
  - dialogue
  - bytecode
  - virtual-machine
  - narrative
  - yarn
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: dialogue-bytecode-virtual-machine.svg
  alt: "Outline of Running compiled dialogue as bytecode in a virtual machine. Left: the 5 steps of the implementation sequence in order, from \"Compile dialogue into nodes, instructions and strings\" to \"Resume after the game continues or chooses\". Right: the implementation it describes: Yarn Spinner virtual machine (YarnSpinnerTool/YarnSpinner). Bottom: the main cost note."
references:
  - kind: code
    repo: YarnSpinnerTool/YarnSpinner
    commit: 96a0e53835d6224cedeacb29f893fc9f8c293138
    path: "YarnSpinner/VirtualMachine.cs"
    lines: [525, 540]
    sha256: e58d49e52874e359f42da043077b551c42248824b377286dfb932a457e625995
    licence: MIT
    note: "Running an instruction: jumps set the program counter, and a line instruction pops substitutions and delivers the line."
implementations:
  - id: yarn-spinner-virtual-machine
    variant: "Yarn Spinner virtual machine"
    repo: YarnSpinnerTool/YarnSpinner
    commit: 96a0e53835d6224cedeacb29f893fc9f8c293138
    tech: "C#"
    licence: MIT
    summary: "A virtual machine that executes compiled dialogue programs instruction by instruction and reports lines, options and commands to the game."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: YarnSpinnerTool/YarnSpinner
        commit: 96a0e53835d6224cedeacb29f893fc9f8c293138
        path: "YarnSpinner/VirtualMachine.cs"
        lines: [525, 540]
        sha256: e58d49e52874e359f42da043077b551c42248824b377286dfb932a457e625995
        licence: MIT
        note: "Running an instruction: jumps set the program counter, and a line instruction pops substitutions and delivers the line."
related:
  - gameplay.dialogue-scripting
  - gameplay.dialogue-choices-with-flags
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

Dialogue source is compiled into a program of nodes, each a list of instructions, plus a string table. The virtual machine keeps the current node, a program counter and a stack of values, and variables.

Each instruction is run by type. A jump sets the program counter to a destination. A conditional jump pops a destination from the stack. A line instruction looks up a string key, pops its substitution values from the stack, and passes the line to the game, which shows it. Command instructions pass a command string to the game, and option instructions collect choices.

The game controls pacing: after a line or options, it continues or picks an option, and the machine resumes.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Compile dialogue into nodes, instructions and strings.
2. Start the machine at a node.
3. Run instructions, updating the counter and stack.
4. Deliver lines, options and commands to the game.
5. Resume after the game continues or chooses.

## Pitfalls and failure modes

Stack mismatches from bad compilation break execution. Blocking the game while waiting for input needs async handling. Variable types must be checked.

## Performance notes

Instructions are small; cost is negligible compared with presenting text.

## Test vectors

A jump moves to its destination. A line with a substitution shows the inserted value. Choosing an option continues at its branch.

## Alternatives

Interpreting dialogue source directly. Story graph players.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: YarnSpinnerTool/YarnSpinner (MIT), read at the pinned commit above. This card is the registry's own description of that code.

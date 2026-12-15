---
id: engine.embedded-script-vm
title: "Embedded script VM: register bytecode, self-patching field caches, paced GC"
summary: A small register-bytecode interpreter for game scripts. Field reads remember where the key was found by rewriting their own instruction, and a mark and sweep collector is spread across allocations by a pacer so no frame takes a long pause.
domain: engine
tags:
  - scripting
  - virtual-machine
  - bytecode
  - inline-cache
  - garbage-collection
  - interpreter
  - discovered-via-blueprintbin
status: draft
diagram:
  file: embedded-script-vm.svg
  alt: 'Outline of Embedded script VM: register bytecode, self-patching field caches, paced GC. Left: the 6 steps of the implementation sequence in order, from "Choose a fixed word format and keep it small" to "Set the goal, step size and multiplier from the frame budget and watch the heap trace". Right: the implementation it describes: Luau register VM with slot-patching field access (luau-lang/luau). Bottom: the main cost note.'
references:
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: Common/include/Luau/Bytecode.h
    lines:
      - 133
      - 157
    sha256: 7f03bfca92ca3feb5364453ee698c98aee2d2d9a1f92b3ff6c0ca8804d7e352d
    licence: MIT
    note: LOP_GETTABLEKS in Bytecode.h
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: Common/include/Luau/Bytecode.h
    lines:
      - 511
      - 524
    sha256: 65baa2e25fec45b4fb331edee9fb8a73dbfd90630e15e25230cb05cb06377916
    licence: MIT
    note: LUAU_INSN_C in Bytecode.h
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: VM/src/lvmexecute.cpp
    lines:
      - 53
      - 86
    sha256: ebd1cf964e20dfb24446eaa5007206fb13f3b94daee947e0417fded976c39ff4
    licence: MIT
    note: VM_PATCH_C in lvmexecute.cpp
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: VM/src/lvmexecute.cpp
    lines:
      - 128
      - 152
    sha256: 3899ca24f78df5c944097add99bab24024ed73c9c46c84dc67188933877fc12d
    licence: MIT
    note: VM_USE_CGOTO in lvmexecute.cpp
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: VM/src/lvmexecute.cpp
    lines:
      - 512
      - 558
    sha256: de209f77910681b33cf264d1b1a9bbe03152e6ef85c0e23b18298056dbbfb788
    licence: MIT
    note: LOP_GETTABLEKS in lvmexecute.cpp
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: VM/src/lvmexecute.cpp
    lines:
      - 689
      - 734
    sha256: e6b207cf199b84994823a03dec7697c253bec5aac44b5cd048d94db10c4443cd
    licence: MIT
    note: LOP_SETTABLEKS in lvmexecute.cpp
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: VM/src/ltable.cpp
    lines:
      - 561
      - 588
    sha256: e623d45854a75c937c3017eaf4c45ebcb018c5a6e60caf202674b7df7fd71bb9
    licence: MIT
    note: nodemask8 in ltable.cpp
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: VM/src/lgc.cpp
    lines:
      - 26
      - 63
    sha256: bdc9f9714b1540550d37f40cbca7c49b7226e755fc7200b5574ca132837e6180
    licence: MIT
    note: gcstate in lgc.cpp
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: VM/src/lgc.cpp
    lines:
      - 1206
      - 1255
    sha256: 140bdea541541f15138c80c3e05276b6ae17a65d044d25ca5f87fcab4aa6531d
    licence: MIT
    note: gcstep in lgc.cpp
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: VM/src/lgc.cpp
    lines:
      - 1376
      - 1411
    sha256: 8d68ab6cbe82ec8d28813c6246dcdcba671666b5f4038ed594785bde25b28a76
    licence: MIT
    note: luaC_step in lgc.cpp
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: VM/src/lgc.cpp
    lines:
      - 1417
      - 1448
    sha256: 8eb0b584ccc1869f1d754a66baec7cbb86887318bee58dca047f0cc59fafb953
    licence: MIT
    note: GCthreshold in lgc.cpp
  - kind: code
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    path: VM/src/lgc.cpp
    lines:
      - 1544
      - 1562
    sha256: 86ade3b56b383fe12cff1c7aa40e40081caa86b2ba2644f9014525e127e6aca5
    licence: MIT
    note: luaC_barriertable in lgc.cpp
implementations:
  - id: luau-lang-luau
    variant: Luau register VM with slot-patching field access
    repo: luau-lang/luau
    commit: d87dca357ec377579c12e68651356f7d08fbedfb
    tech: C++ / C
    licence: MIT
    summary: Fixed 32-bit instructions with 8-bit fields, a dispatch table with computed jumps where the compiler allows it, and field loads and stores that predict a hash slot and rewrite that prediction into the running instruction. The collector is incremental, non-moving and paced from allocation debt.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: Common/include/Luau/Bytecode.h
        lines:
          - 133
          - 157
        sha256: 7f03bfca92ca3feb5364453ee698c98aee2d2d9a1f92b3ff6c0ca8804d7e352d
        licence: MIT
        note: LOP_GETTABLEKS in Bytecode.h
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: Common/include/Luau/Bytecode.h
        lines:
          - 511
          - 524
        sha256: 65baa2e25fec45b4fb331edee9fb8a73dbfd90630e15e25230cb05cb06377916
        licence: MIT
        note: LUAU_INSN_C in Bytecode.h
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lvmexecute.cpp
        lines:
          - 53
          - 86
        sha256: ebd1cf964e20dfb24446eaa5007206fb13f3b94daee947e0417fded976c39ff4
        licence: MIT
        note: VM_PATCH_C in lvmexecute.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lvmexecute.cpp
        lines:
          - 128
          - 152
        sha256: 3899ca24f78df5c944097add99bab24024ed73c9c46c84dc67188933877fc12d
        licence: MIT
        note: VM_USE_CGOTO in lvmexecute.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lvmexecute.cpp
        lines:
          - 245
          - 257
        sha256: d4e65ac22367f9336d7752a06bbadc61e59cdc63809b94bde0846f44d8b51957
        licence: MIT
        note: kDispatchTable in lvmexecute.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lvmexecute.cpp
        lines:
          - 294
          - 335
        sha256: 3100e5ef33c9f18a9a52669ef58c8ce92d0da7074c8fbd30b42f6a30aa798da7
        licence: MIT
        note: SingleStep in lvmexecute.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lvmexecute.cpp
        lines:
          - 512
          - 558
        sha256: de209f77910681b33cf264d1b1a9bbe03152e6ef85c0e23b18298056dbbfb788
        licence: MIT
        note: LOP_GETTABLEKS in lvmexecute.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lvmexecute.cpp
        lines:
          - 689
          - 734
        sha256: e6b207cf199b84994823a03dec7697c253bec5aac44b5cd048d94db10c4443cd
        licence: MIT
        note: LOP_SETTABLEKS in lvmexecute.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lvmexecute.cpp
        lines:
          - 883
          - 924
        sha256: 124243c113dcaabbb22a28ef74b348e1e746857e004bfe7c5f886f68fd15b3d2
        licence: MIT
        note: luaC_checkGC in lvmexecute.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/ltable.cpp
        lines:
          - 561
          - 588
        sha256: e623d45854a75c937c3017eaf4c45ebcb018c5a6e60caf202674b7df7fd71bb9
        licence: MIT
        note: nodemask8 in ltable.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/ltable.cpp
        lines:
          - 670
          - 713
        sha256: 007f9f2937dc71cea2159ec2e516681c1e7338db0c0f2ff69e52b4f6cd4b7e98
        licence: MIT
        note: reinsertkey in ltable.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/ltable.cpp
        lines:
          - 1004
          - 1016
        sha256: 2772116f986d83fd504c80fc916ed46362d4f14601c56ace665f257bd4977da9
        licence: MIT
        note: luaH_getstr in ltable.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/ltable.cpp
        lines:
          - 1134
          - 1146
        sha256: c9b2ad76863d71734b86535bea69feebc3859a65e038ff1b309bf6a82b4ac736
        licence: MIT
        note: luaH_setstr in ltable.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 26
          - 63
        sha256: bdc9f9714b1540550d37f40cbca7c49b7226e755fc7200b5574ca132837e6180
        licence: MIT
        note: gcstate in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 124
          - 124
        sha256: 17b53e27371fd0447e4dde2e074c73a7a433f8d3f10f331e64a563233454d976
        licence: MIT
        note: GC_SWEEPPAGESTEPCOST in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 556
          - 577
        sha256: 5c2a50d93c1b0674c8d44ffa2de060a29d4b9fb4826ff36acb71da6d40735ae8
        licence: MIT
        note: propagatemark in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 1069
          - 1120
        sha256: 295795771d37ca90da60994c3495403ed40958cd2c0ea7ead75cffda054e046b
        licence: MIT
        note: currentwhite in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 1135
          - 1173
        sha256: c6c85947e62641821a2fa8cc0d38af0dd35a92ae35135a059c028c01d5ff1030
        licence: MIT
        note: make in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 1175
          - 1204
        sha256: 18b56a64041af66e51e81e4d2955d20603520a3c9c4ab668b74dd3dcd4c73a77
        licence: MIT
        note: sweeppageset in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 1206
          - 1255
        sha256: 140bdea541541f15138c80c3e05276b6ae17a65d044d25ca5f87fcab4aa6531d
        licence: MIT
        note: gcstep in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 1257
          - 1304
        sha256: 6affcb64fe1d55a6686db5ef86d39d2b0aa9fdc748662b868761e73404bb9f39
        licence: MIT
        note: GCSpause in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 1312
          - 1342
        sha256: 279391aa4c2b72b2e01e087156e3fbf590e437847a84d2ed629d23c0496ccf2f
        licence: MIT
        note: getheaptriggererroroffset in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 1344
          - 1374
        sha256: 03847f21095bbc52efad95d3ccbacab3b536d9205e1406156eec462a877e5c9d
        licence: MIT
        note: getheaptrigger in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 1376
          - 1411
        sha256: 8d68ab6cbe82ec8d28813c6246dcdcba671666b5f4038ed594785bde25b28a76
        licence: MIT
        note: luaC_step in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 1417
          - 1448
        sha256: 8eb0b584ccc1869f1d754a66baec7cbb86887318bee58dca047f0cc59fafb953
        licence: MIT
        note: GCthreshold in lgc.cpp
      - kind: code
        repo: luau-lang/luau
        commit: d87dca357ec377579c12e68651356f7d08fbedfb
        path: VM/src/lgc.cpp
        lines:
          - 1544
          - 1562
        sha256: 86ade3b56b383fe12cff1c7aa40e40081caa86b2ba2644f9014525e127e6aca5
        licence: MIT
        note: luaC_barriertable in lgc.cpp
related:
  - gameplay.dialogue-scripting
  - engine.hot-reload
  - engine.offset-allocator
  - engine.frame-budgeted-work
  - ecs.system-scheduling
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The host game's data structures exposed to scripts. Field caches are an interpreter detail and do not change those objects."
  - "Existing scripts' behaviour. The bytecode format changes how they run, not what they do."
---

## Inputs and assumptions

Script source compiled ahead of time to bytecode: per function a code array of 32-bit words, a table of constants (strings are interned, so equal text is the same object), nested functions and a register count. The host supplies tables, native functions and a heap limit. For the collector the host chooses three numbers: a goal (how large the heap may grow compared with what is alive, as a percentage), a step size in kilobytes of allocation between collector steps, and a step multiplier that says how much more work the collector does than the program allocates.

## Reference mechanism

Instruction format. Every instruction is one 32-bit word whose low byte is the opcode. Three layouts share the other 24 bits: A, B and C as three bytes; A plus a signed 16-bit D, used for jumps and constants; or a signed 24-bit E. Some instructions are followed by an extra word (AUX) holding a constant index or a wider operand. Registers are slots in the function's stack frame addressed by a one-byte operand. Dispatch. The interpreter keeps the hot state, the closure, the register base, the constant table and the program counter, in local variables so that a compiler can keep them in machine registers. On compilers that support it, each instruction ends by jumping straight through a 256-entry table of label addresses indexed by the next opcode (computed goto), which gives each opcode its own branch for the predictor; elsewhere it falls back to a switch. A second instantiation of the same function with a single-step flag calls a debugger hook before every instruction, so normal execution pays nothing for debugging. Operations that can raise an error or move the stack are wrapped by a macro that saves the program counter first and reloads the register base afterwards; a cheaper variant only saves the counter for calls that cannot move the stack. Field access with a constant name. The GETTABLEKS instruction reads table B with the string constant named by AUX into register A, and its C byte holds a guessed position in the table's hash nodes. The VM masks C with the table's node mask, looks at that node, and if the node's key is the same string object and its value is not nil it copies the value and moves on, with no hashing and no chain walk. Otherwise, if the table has no metatable, it does the ordinary hash lookup and writes the position where it found the key back into the C byte of the instruction it is running (one word back, plus the AUX word), so the next execution tries the right node first. If there is a metatable, it takes the slow path, which may call script code, and then also patches the guess. SETTABLEKS works the same way, with extra checks that the table is not read-only and that no set-metamethod is involved, and it ends with a write barrier. The cache is per instruction, not per table, so a call site that always sees tables of the same shape hits every time, and a site that alternates between shapes keeps overwriting its own guess. Because C is one byte, only the first 256 nodes can be predicted, and the mask is also stored as a byte. Collector. It is incremental, non-moving and not generational. A cycle has these states: pause, propagate (mark from the roots using a list of gray objects), propagate-again (re-scan objects touched since), atomic (finish marking, clear weak tables and dead upvalues, flip which white means dead), and sweep (walk heap pages freeing objects that stayed in the old white). Marking and sweeping are chopped into steps, while atomic runs in one go. Objects are white (unvisited), gray (visited, children pending) or black (done); the program's writes need a barrier so a black table that receives a white value is not missed: usually the table goes back on the gray list, and during propagate-again the value is marked immediately. Pacing. A step runs when allocation has gone past a threshold. The work for a step is step size times multiplier, and if the program has allocated more than that since the threshold, the collector does the larger amount (an assist). At the end of a cycle the heap goal is live bytes times goal percent. The next trigger is the goal minus the growth expected during marking (the measured allocation rate times how long the last mark took) minus a correction from a proportional-integral controller fed with how far the heap was from the goal when the last atomic phase began, with the error summed over a sliding window so it cannot wind up. The trigger is clamped between current usage and the goal.

## Data contract

Insn = 32 bits, little-endian word: op = w and 0xff; A = (w >> 8) and 0xff; B = (w >> 16) and 0xff; C = (w >> 24) and 0xff; D = signed(w) >> 16; E = signed(w) >> 8. GETTABLEKS A B C, AUX = k: n = node[C and nodemask8]; if n.key is k and n.value is not nil then R[A] = n.value else v = lookup(R[B], k); C := slotOf(v). Sweep cost = pages swept times 16. Trigger = clamp(goal - (allocRate * markDuration + Kp * err + Ki * sum(err over window)), usedNow, goal), err = sizeAtAtomicStart - goal, Kp = 0.45 * 0.9, Ki = 0.54 * 0.9 / (0.8 * 2.5).

## Implementation sequence

1. Choose a fixed word format and keep it small: opcode in the low byte, operands in bytes.
2. Compile functions to register code with a constant table and interned strings.
3. Write the interpreter loop with hot state in locals and a table of jump targets per opcode.
4. Add a cached node position to field-access instructions and patch it from the slow path.
5. Mark and sweep in steps from an allocation hook, with a barrier on every store of a heap reference into a black object.
6. Set the goal, step size and multiplier from the frame budget and watch the heap trace.
7. Run a second, slower instantiation of the loop for debugging.

## Pitfalls and failure modes

Patching code in place means bytecode is mutable at run time: do not share one code array between threads without thought, and never hash it for caching after it has run. A guess from a different table shape misses and rewrites the guess, so a polymorphic site can be slower than an uncached one; keep shapes consistent when you can. Forgetting a write barrier on one store path gives rare, impossible-to-reproduce freed-object bugs. If the multiplier is not well above 1 the collector never catches an allocation-heavy program and the heap runs away. A goal too tight makes the collector run constantly; too loose wastes memory. Anything that can allocate, and so run a step, must save the program counter first, or an error after the step reports the wrong line.

## Performance notes

A cache hit costs one mask, one node load, two comparisons and a copy. A miss costs a hash and a short chain walk, plus one byte store. Collector work per step is bounded by the step limit, so the worst pause outside the atomic phase is a fixed slice. The atomic phase is indivisible and grows with the amount of weak-table and upvalue work, so keep weak tables small. The demo on this card measures hit rates and traces the heap with illustrative pacing constants, not the library's defaults.

## Test vectors

Word 0x03020105 decodes as op 0x05, A 1, B 2, C 3. Word 0xFFFE0105 has D = -2 and E = -511. With a table of 8 nodes the mask is 7: predicted slot 11 uses node 3. A monomorphic site over identically built tables misses once, patches, then hits every time. A site that alternates between two tables whose key sits at different nodes misses on every execution. A goal of 200 percent with 2 MB alive lets the heap reach about 4 MB in the worst case.

## Alternatives

A tracing JIT is faster on hot loops but is heavy and often forbidden on consoles and iOS. A stack bytecode is simpler to compile but executes more instructions. Plain hash lookup every time is simplest and slower for property-heavy game scripts. Reference counting frees promptly but leaks cycles and costs on every pointer copy. A generational or moving collector reduces total work but needs write barriers on more paths and cannot hand out raw pointers to native code. A stop-the-world collector run between frames is simplest if the heap is small.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: luau-lang/luau (MIT), read at the pinned commits above. This card is the registry's own description of that code.

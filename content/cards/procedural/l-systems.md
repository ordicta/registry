---
id: procedural.l-systems
title: L-systems
summary: Grow plants and fractal shapes from a short starting word and a few replacement rules applied to every letter at once, then draw the result with a turtle that reads letters as move, turn, save and return.
domain: procedural
tags:
  - l-systems
  - lindenmayer
  - turtle-graphics
  - rewriting
  - plants
  - fractals
status: draft
diagram:
  file: l-systems.svg
  alt: Three rows of text show a word growing. The starting word X becomes F-[[X]+X]+F[+FX]-X after one step, and much longer after two, because every letter is replaced at the same time. To the right, a turtle reads the string - F draws a line forward, plus and minus turn by 22.5 degrees, an opening bracket saves its position and heading, and a closing bracket jumps back - and the drawing branches into a small plant. A side panel notes that adding random choices between rules makes each plant different.
demo:
  id: lsystem
  animated: true
references:
  - kind: code
    repo: nylki/lindenmayer
    commit: 94939c5f9de8de886665f382b4ea55b75192f3bf
    path: lindenmayer.js
    lines:
      - 247
      - 282
    sha256: 42a55fb5c5a11c32388319438427e7d89087fcd340c3bde88f6444b1cea6dff2
    licence: MIT
    note: One rewriting step. Walk the current word symbol by symbol, look up a rule for each symbol, and build a new word from the results; symbols with no rule are copied unchanged.
  - kind: code
    repo: nylki/lindenmayer
    commit: 94939c5f9de8de886665f382b4ea55b75192f3bf
    path: lindenmayer.js
    lines:
      - 147
      - 245
    sha256: db33e18f28573ad74785c8cf5de5d97769656eefcb013e77b0b295cd7ee222e0
    licence: MIT
    note: Choosing a rule's result. Conditions and left or right context are checked first; with several weighted successors one is picked at random by weight; a successor can also be a function of the symbol and its parameters.
  - kind: code
    repo: nylki/lindenmayer
    commit: 94939c5f9de8de886665f382b4ea55b75192f3bf
    path: lindenmayer.js
    lines:
      - 293
      - 318
    sha256: 7a48cf66987ed4cfd6755a6f286827d68563e6d6faf48288c65633207c4e2baf
    licence: MIT
    note: Interpretation. After iterating, final() walks the word and calls a user function per symbol, which is where turtle drawing happens.
  - kind: code
    repo: nylki/lindenmayer
    commit: 94939c5f9de8de886665f382b4ea55b75192f3bf
    path: docs/examples/tree.html
    lines:
      - 30
      - 52
    sha256: dd1fcad94d409dd9c582c2586f7e96d79993dcbb2f602fb8a704b0fed588e230
    licence: MIT
    note: The bracketed plant from The Algorithmic Beauty of Plants (axiom X, X to F-[[X]+X]+F[+FX]-X, F to FF, 22.5 degrees, 5 iterations) drawn on a 2D canvas, with save and restore for the brackets.
  - kind: doc
    title: Prusinkiewicz and Lindenmayer, The Algorithmic Beauty of Plants (1990, archived PDF)
    url: https://web.archive.org/web/20250105125608/https://algorithmicbotany.org/papers/abop/abop.pdf
  - kind: doc
    title: lindenmayer README (library usage, classic syntax, parametric L-systems)
    url: https://github.com/nylki/lindenmayer
related:
  - vegetation.procedural-tree
  - procedural.wave-function-collapse
  - procedural.poisson-disk-sampling
  - rendering.octahedral-impostors
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A starting word (the axiom), a set of rules that each replace one symbol with a string, a number of steps, and a meaning for each symbol when drawing: a step length and a turning angle for a turtle (a pen with a position and a heading). Optionally, probabilities for choosing between rules, conditions on neighbouring symbols, and numeric parameters attached to symbols.

## Reference mechanism

The Algorithmic Beauty of Plants defines L-systems as rewriting systems where, unlike grammars in which rules apply one at a time, all symbols in the word are replaced in parallel at each step; the book links this to cells dividing at the same time in a growing organism. The result is read by a turtle. F moves forward one step and draws a line, f moves without drawing, plus turns left by the angle and minus turns right. Brackets add branching: an opening bracket pushes the turtle's position and heading onto a stack and a closing bracket pops it, so the turtle returns to the branch point. The book's figure 1.24 lists plant-like examples such as axiom X with rules X to F-[[X]+X]+F[+FX]-X and F to FF, at 22.5 degrees for 5 steps. Stochastic L-systems give each rule a probability, with probabilities for the same symbol adding up to 1, so different copies of a symbol can be rewritten differently in one step; the book notes this changes both the shape and the branching structure, producing different-looking specimens of the same species. It also covers context-sensitive rules (which look at neighbouring symbols) and parametric rules (symbols carry numbers).

The lindenmayer JavaScript library implements this directly. Each iteration walks the current word, looks up the rule for each symbol, and appends the result to a new word; symbols without a rule are copied. A rule can be a plain string, a function of the symbol, its index and its parameters, a set of weighted successors chosen at random, or guarded by a condition and by left or right context. After iterating, final() walks the word once more and calls a function per symbol, which the examples use for turtle drawing on a 2D canvas with rotate, translate, save and restore. The library's tree example is the book's figure 1.24 plant.

## Data contract

In: axiom (a string, or a list of symbol objects with parameters), rules per symbol, number of iterations, and for drawing a step length, angle and start position and heading. Out: the final word, and from the turtle a list of line segments (or, in 3D, branch cylinders and leaf positions).

## Implementation sequence

1. Represent the word as a string or an array of symbols with parameters.
2. For each step, build a new word by replacing every symbol from the old word at once.
3. For random rules, draw from a seeded random generator so results repeat.
4. Interpret the final word with a turtle: draw on F, move on f, turn on plus and minus, push and pop state on brackets.
5. In 3D, add turns about the other two axes and turn segments into tapered branches.
6. Stop growth before the word gets too long; length can multiply with every step.

## Pitfalls and failure modes

The word grows very fast. In the figure 1.24 plant, F doubles each step and every X makes four new X, so after 5 steps the word is 6,263 characters with 1,024 X and 1,488 F. Memory and drawing time blow up a few steps later. The lindenmayer library uses Math.random for weighted choices, so stochastic results do not repeat unless you replace the random source. Turtle drawings depend on the starting heading and on which way plus turns; the book's plus is anticlockwise, while a canvas whose y axis points down flips that. A word with unbalanced brackets breaks the stack. Plants from plain L-systems do not react to light, collisions or each other unless rules are given that information.

## Performance notes

Cost grows with the word's length, which can grow by a constant factor each step, so a few more steps can mean many times the work. Building arrays or strings once per step is fine for small words; very large ones need streaming interpretation or instancing of repeated branches. No measurements were taken for this card.

## Test vectors

Koch curve from the library's README: axiom F++F++F, F to F-F++F-F, 60 degrees. After 1 step the word has 28 characters with 12 F; after 2 steps, 112 characters with 48 F (the number of F is 3 times 4 to the power of steps). Figure 1.24 plant: after 1 step X becomes F-[[X]+X]+F[+FX]-X; after 5 steps the word has 6,263 characters, 1,488 F and 1,024 X.

## Alternatives

Recursive branching with per-level parameters (the procedural tree card's approach), which is easier to tune for art direction. Space colonisation, which grows branches towards attractor points and fills a crown shape. Hand-modelled trees with LODs. Shape grammars for buildings and other man-made structures.

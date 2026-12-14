---
id: ai.fuzzy-logic
title: Fuzzy logic decisions
summary: Turn numbers such as distance and ammo into overlapping categories (close, medium, far) with degrees from 0 to 1, run if-then rules on them, and turn the result back into one number, so choices change smoothly instead of flipping.
domain: ai
tags:
  - fuzzy-logic
  - decision-making
  - weapon-selection
  - membership-functions
  - defuzzification
status: draft
diagram:
  file: fuzzy-logic.svg
  alt: "Left top, three overlapping membership shapes for distance to the target: close (a left shoulder), medium (a triangle) and far (a right shoulder), with a vertical line at 7.5 crossing close and medium at 0.5 each. Left middle, two of the nine rules, each an AND that takes the smaller degree: close and low ammo gives desirable 0.5, close and okay ammo gives very desirable 0.2. Left bottom, the output shapes clipped at their degrees and the average of maxima result 60.7. Right, Yuka's steps from fuzzify to defuzzify."
demo:
  id: fuzzy
  animated: true
references:
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fuzzy/FuzzyVariable.js
    lines:
      - 106
      - 127
    sha256: 0265d2318d57dee21febe9cc1b9f4ca0d621199eb22a78d5e252467a3665460c
    licence: MIT
    note: Fuzzify - reject values outside the variable's range with a warning, otherwise set every set's degree of membership for the input.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fuzzy/sets/TriangularFuzzySet.js
    lines:
      - 52
      - 82
    sha256: 862603f00d807475bbe6c9199901ecf0520759250398c5b37ecf57eddaa37ae1
    licence: MIT
    note: A triangle membership - rises from the left edge to 1 at the peak, falls to 0 at the right edge, 0 outside.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fuzzy/operators/FuzzyAND.js
    lines:
      - 30
      - 46
    sha256: 4e3c14e98dc7af2dae238b773ce974445854c9ec8e993c11a74d1d96e21f9944
    licence: MIT
    note: AND - the smallest degree of membership among its terms.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fuzzy/FuzzyRule.js
    lines:
      - 48
      - 68
    sha256: 994f7b3f6dbe4b4e11df08c108ac9dbfafc8e9d2c3b38708998c44a20938e4e0
    licence: MIT
    note: A rule clears its consequence before a pass, then pushes the antecedent's degree into it.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fuzzy/FuzzySet.js
    lines:
      - 124
      - 131
    sha256: 2503aab5a2f2e12480907714a15d1a9a201eaba1b6abea2ddf3d85c05ab933d0
    licence: MIT
    note: A consequence keeps the largest degree any rule gives it, so rules that share an output combine like OR.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fuzzy/FuzzyModule.js
    lines:
      - 119
      - 156
    sha256: 90dd899cfdf5bbc6a0f4166c4ab50c400b38aa194008a40a7b9fe68ff730139a
    licence: MIT
    note: Defuzzify - clear every consequence, evaluate every rule, then reduce the output variable to one number by average of maxima (default) or centroid.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fuzzy/FuzzyVariable.js
    lines:
      - 134
      - 155
    sha256: c316885bbf99a016ff1aae938b8226d2c7c8588dfa7cc40b2e6369e74ad80091
    licence: MIT
    note: Average of maxima - each output set's representative value weighted by its degree, divided by the sum of degrees.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fuzzy/FuzzyVariable.js
    lines:
      - 163
      - 192
    sha256: ded054cb7cfbd3304bf2d6a60a43d630bd46e2de02c83423bf7150916c52baac
    licence: MIT
    note: Centroid - sample the range at ten points, clip each set's shape at its degree, and take the balance point.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: src/fuzzy/FuzzyVariable.js
    lines:
      - 55
      - 66
    sha256: 0d7b3afe4c5bd31e6673729da5219e15097e62c8785da99bfa80af1304722043
    licence: MIT
    note: A variable's range grows to cover the left and right edges of every set added to it.
  - kind: code
    repo: Mugen87/yuka
    commit: 10591304811222d6856020d5de129b39ef43b58d
    path: examples/fuzzy/src/Soldier.js
    lines:
      - 157
      - 167
    sha256: c159bc65888b2bab196d8445255fcf89a91bd2457da4879cfbce012d32262cf3
    licence: MIT
    note: The example's shotgun rules - nine AND rules over distance (close, medium, far) and ammo (low, okay, loads) giving undesirable, desirable or very desirable.
  - kind: doc
    title: Yuka documentation, FuzzyModule
    url: https://mugen87.github.io/yuka/docs/FuzzyModule.html
related:
  - ai.utility-ai
  - ai.behaviour-trees
  - ai.goal-oriented-action-planning
  - ai.monster-senses
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A few measured inputs (distance to the target, ammo left, health) and one output to decide (how much a weapon is wanted, how fast to drive). A designer describes each input with overlapping categories, called fuzzy sets, such as "close", "medium" and "far", each with a shape saying how strongly a value belongs to it: a triangle, or a "shoulder" that stays at 1 past one edge. The designer then writes rules in plain terms: "if the target is close and ammo is okay, the shotgun is very desirable". This suits choices that a person would describe with words and where hard thresholds would make a character flip back and forth. It is not a planner: it scores one decision from current values and has no memory.

## Reference mechanism

There are three steps. First, fuzzify: each input value gets a degree of membership between 0 and 1 in every one of its sets. A distance of 7.5 can be 0.5 close and 0.5 medium at the same time. Second, run the rules: AND takes the smaller of its terms' degrees, and each rule raises its output set (its consequence) to the rule's strength if that is higher than what the set already has, so several rules aiming at the same output act like OR. Third, defuzzify: reduce the output sets, each now with a degree, back to one number.

Yuka, a JavaScript game AI library, implements this in a FuzzyModule that holds named fuzzy variables and a list of rules. Fuzzifying a variable sets every set's degree from its membership function; a value outside the variable's range is rejected with a warning and the old degrees stay. Defuzzifying clears all consequences, evaluates every rule in order, and then reduces the output variable. The default method, average of maxima, multiplies each output set's representative value (the peak of a triangle, the middle of a shoulder's flat part) by its degree and divides by the sum of degrees. The centroid method samples the output range at ten points, clips each set's shape at its degree, and returns the balance point. Yuka's soldier example uses one module per weapon, with nine rules each over distance and ammo, and picks the weapon with the higher desirability.

## Data contract

Fuzzy variable: a list of sets and a range [min, max] covering their edges. Fuzzy set: left, peak and right values, a representative value and a current degree (0..1). Rule: antecedent (a set, or AND / OR / VERY / FAIRLY of terms) and consequence (an output set). Input: one crisp number per input variable. Output: one crisp number in the output variable's range; 0 if no output set has any degree.

## Implementation sequence

1. Choose inputs and one output; give each 3 to 5 overlapping sets that together cover the whole range.
2. Write the rules, ideally one for every combination of input sets, so no input pair falls through.
3. Each decision tick, fuzzify every input.
4. Clear the output sets, evaluate every rule (AND = min, OR = max, combining into the output with max).
5. Defuzzify: average of maxima for speed, centroid for a smoother answer.
6. Compare the outputs of competing options (one module per weapon) and act on the best, perhaps with a small margin so near-ties do not swap every tick.

## Pitfalls and failure modes

Gaps between sets give zero degrees everywhere, so no rule fires and the output is 0; overlap neighbouring sets. In Yuka an input outside the variable's range is ignored with a warning and the previous degrees remain, so a target further away than the largest "far" edge keeps whatever the last valid distance gave; clamp inputs to the range first. A triangle whose left edge equals its peak makes Yuka's membership code divide by zero at that exact value; use a shoulder set instead. The number of rules grows as the product of the set counts (3 x 3 = 9 here, 5 x 5 x 5 = 125 for three inputs). Centroid with only ten samples is coarse, so small input changes can move the output in steps. Membership shapes and representative values are tuning knobs as important as the rules; a test table of inputs and expected outputs keeps tuning honest.

## Performance notes

Cost is one membership evaluation per set per input, one min per rule term, and one pass over the output sets (average of maxima) or ten passes (centroid). A nine-rule module is a few hundred arithmetic operations, small enough to run for many characters every few frames. No timings were taken for this card.

## Test vectors

Worked by hand from the cited code and the soldier example's shotgun settings on 14 Dec 2026. Distance sets: close = left shoulder (0, 5, 10), medium = triangle (5, 10, 15), far = right shoulder (10, 15, 20). Ammo sets: low = (0, 2, 4), okay = triangle (2, 7, 10), loads = (7, 10, 12). Desirability: undesirable (0, 25, 50), desirable triangle (25, 50, 75), very desirable (50, 75, 100); representative values 12.5, 50 and 87.5. Distance 7.5 gives close 0.5, medium 0.5, far 0. Ammo 3 gives low 0.5, okay 0.2, loads 0. Rules fire: close and low -> desirable 0.5; close and okay -> very desirable 0.2; medium and low -> desirable 0.5; medium and okay -> very desirable 0.2. Output degrees: desirable 0.5, very desirable 0.2. Average of maxima: (0.5 x 50 + 0.2 x 87.5) / 0.7 = 60.71. Centroid (samples 10, 20 ... 100): total area 2.9, moments 175, result 60.34.

## Alternatives

Utility AI, which scores options with response curves and is easier to tune when there are many options. Hard if-then thresholds, which are simpler but flip abruptly. Behaviour trees for structured sequences of actions. Small learned models where there is data to train on, at the cost of rules a designer can read.

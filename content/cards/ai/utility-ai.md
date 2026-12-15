---
id: ai.utility-ai
title: Utility AI (scored decisions)
summary: Give every action a score between 0 and 1 from simple curves over the game state, re-score them often and do the best one, so characters change their minds naturally as things change.
domain: ai
tags:
  - utility-ai
  - utility-theory
  - decision-making
  - response-curves
  - npc-behaviour
status: draft
diagram:
  file: utility-ai.svg
  alt: Inputs such as health, distance to the enemy and ammo each pass through a response curve, a linear line, a rising quadratic and an S-shaped logistic curve, which turn them into scores between 0 and 1. The scores for each action are combined into one action score. A picker takes the highest scoring action, attack at 0.72 beating heal at 0.41 and flee at 0.18, and a note explains that the current action gets a small bonus so the character does not flip between two close options.
demo:
  id: utility
  animated: true
references:
  - kind: code
    repo: zkat/big-brain
    commit: 12ffd46498f4703dd80b0121c9b964b413f887ee
    path: src/thinker.rs
    lines:
      - 381
      - 427
    sha256: e413acfe9591952d9329ed3fa8232360e6cf7217106add61933626d78db3f409
    licence: Apache-2.0
    note: The thinker re-runs its picker over all choices every tick while executing ("we might change our mind"). A picked choice replaces the current action; if nothing is picked it runs scheduled actions, then the default "otherwise" action.
  - kind: code
    repo: zkat/big-brain
    commit: 12ffd46498f4703dd80b0121c9b964b413f887ee
    path: src/pickers.rs
    lines:
      - 70
      - 85
    sha256: 49775e878d895e45af510a154eeb01274e45e2d83aff43056a48af8a6f66b387
    licence: Apache-2.0
    note: The Highest picker. Folds over the choices and keeps the one with the highest score above zero; on a tie the first one wins because only a strictly higher score replaces it.
  - kind: code
    repo: zkat/big-brain
    commit: 12ffd46498f4703dd80b0121c9b964b413f887ee
    path: src/evaluators.rs
    lines:
      - 96
      - 101
    sha256: 136d5ae85d8b821cf5f5c5cc19f01eded3660a8044fd2d80ea1c013579ce185b
    licence: Apache-2.0
    note: A power response curve. The input is clamped to a range, normalised to 0..1, raised to a power and scaled to the output range.
  - kind: code
    repo: zkat/big-brain
    commit: 12ffd46498f4703dd80b0121c9b964b413f887ee
    path: src/measures.rs
    lines:
      - 33
      - 39
    sha256: c667048a24f538071ea2c3b23fa581f8804184eabb1e3dc74b03887ddec666fe
    licence: Apache-2.0
    note: The WeightedProduct measure for combining child scores. At this revision the fold starts from 0, so the product is always 0; a product should start from 1.
  - kind: doc
    title: David "Rez" Graham, An Introduction to Utility Theory (Game AI Pro, chapter 9, free PDF)
    url: https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter09_An_Introduction_to_Utility_Theory.pdf
  - kind: doc
    title: Dave Mark and Kevin Dill, Improving AI Decision Modeling Through Utility Theory (GDC 2010, GDC Vault)
    url: https://www.gdcvault.com/play/1012410/Improving-AI-Decision-Modeling-Through
related:
  - ai.behaviour-trees
  - ai.goal-oriented-action-planning
  - ai.boids-flocking
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The actions' own behaviour code. Scoring only picks which action runs next."
  - "The game state that considerations read. Input readers are read-only views of it."
---

## Inputs and assumptions

A list of things a character could do (attack, heal, flee, reload, wander), and the game values that should matter for each (own health, distance to the enemy, ammo, time since last ate). Each value can be read cheaply every decision tick.

## Reference mechanism

Graham's Game AI Pro chapter sets out the approach: turn each relevant game value into a normalised score from 0 to 1, shape it with a response curve, combine the scores for each action, then pick. It describes linear curves, quadratic curves with an exponent (and the rotated form for things that become urgent when a value is low), the logistic S-curve, and hand-tuned piecewise linear curves, noting that The Sims uses piecewise curves. For picking, the chapter compares taking the highest score (predictable, can feel robotic), a weighted random over all actions (sometimes picks something silly), and a weighted random over only the top few. It describes "bucketing" (also called dual utility AI): actions are grouped and higher-priority groups are always tried first, so a guard under fire only considers combat actions. It also warns about oscillation when two actions score about the same, and suggests a bonus for the current action, cooldowns or only deciding when the current action ends. The cited big-brain library for the Bevy engine does the core loop in code: scorers write a score per entity, a thinker holds (scorer, action) choices, and every tick while executing it asks its picker again and switches action when a different choice wins; the Highest picker keeps the first strictly highest score above zero, and curve evaluators map inputs through linear, power or sigmoid shapes. Its own comment points out that it has no built-in protection against oscillation yet.

## Data contract

In: per action, a list of considerations {input reader, input range, curve, weight}; a combine rule; a picker (highest, top-N weighted random, or buckets); an inertia bonus or cooldown. Out each tick: the chosen action and its score, and an event when the choice changes so the old action can be cancelled cleanly.

## Implementation sequence

1. List actions and, for each, the two to four values that should make it more or less attractive.
2. Normalise each value to 0..1 using a sensible range (for example ammo / max ammo).
3. Shape each with a curve: linear, power (x^k), logistic, or a small table of points.
4. Combine per action (multiply for "all of these must be true", or a weighted average); a zero in a product vetoes the action.
5. Add a small bonus to the action already running.
6. Pick (highest, or a weighted random among the top few) and cancel the previous action if it changed.
7. Show the scores in a debug overlay; tuning by eye is most of the work.

## Pitfalls and failure modes

Two actions that score nearly the same make the character flip back and forth; add inertia or cooldowns. Multiplying many scores drags everything towards zero, so keep each action to a few strong considerations. Inputs without a fixed range (distance, gold) need a chosen cap or the curve saturates. Watch for combine code that starts a product at 0: in the cited library's WeightedProduct measure the fold starts at 0, which makes every product 0. Behaviour is harder to predict than a hand-written tree, so log why each choice won.

## Performance notes

Cost is actions x considerations curve evaluations per decision, which is tiny, but reading the inputs (line of sight, path length) can be costly; cache them and decide a few times a second rather than every frame. No measured numbers were taken for this card.

## Test vectors

Health 20 of 100 with heal = (1 - health/100)^2 = 0.64 and attack = 0.5: heal wins. Health 80: heal = 0.04, attack wins. Two choices with equal scores under the Highest picker: the first in the list wins. With an inertia bonus of 0.1, an attack score of 0.55 against a running heal at 0.5 does not cause a switch (0.55 is less than 0.6).

## Alternatives

Behaviour trees (see their card) for designer-authored, predictable priorities. GOAP (see its card) when an action needs a planned sequence of steps first. Finite state machines for very small sets of behaviours. Hybrid setups often use utility scores to choose a goal and a tree or planner to carry it out.

---
id: ai.monte-carlo-tree-search
title: Monte Carlo tree search (UCT)
summary: Choose a move by playing many quick simulated games. Each simulation walks down a growing tree by a score that mixes average result and curiosity, plays randomly to the end, and records the result along the path; play the most visited move.
domain: ai
tags:
  - mcts
  - uct
  - game-tree-search
  - decision-making
  - board-games
status: draft
diagram:
  file: monte-carlo-tree-search.svg
  alt: "Four boxes in a row show one simulation of Monte Carlo tree search on a small tree. Select: from the root, an arrow path picks the child with the highest score, mean reward plus c times the square root of log N over n. Expand: a node visited before gets its children added. Simulate: a dashed zigzag shows random moves to the end of the game, ending in a result of plus one. Back up: arrows climb the same path, adding one visit and the result to every node. A note below says the move finally played is the root's most visited child, not the one with the best average."
demo:
  id: mcts
  animated: true
references:
  - kind: code
    repo: google-deepmind/open_spiel
    commit: 4956843d7375e29a4c986425c66f897d7ac15340
    path: open_spiel/python/algorithms/mcts.py
    lines:
      - 126
      - 144
    sha256: 242623e23a606272b17053c7ba372d7371081ba09894fe411d0b7cd9ba748f04
    licence: Apache-2.0
    note: uct_value and puct_value. A proven node returns its outcome; an unvisited one infinity; otherwise mean reward + c sqrt(ln parent visits / visits). PUCT scales the bonus by a prior and sqrt(parent visits) / (visits + 1).
  - kind: code
    repo: google-deepmind/open_spiel
    commit: 4956843d7375e29a4c986425c66f897d7ac15340
    path: open_spiel/python/algorithms/mcts.py
    lines:
      - 146
      - 164
    sha256: 04468bec509fec672c87abce05862b8b95c5fa387e32b1f5e0892635f3f92664
    licence: Apache-2.0
    note: sort_key and best_child. The move to play is chosen by proven outcome first, then visit count, then total reward, so a proven win beats a popular but unproven move.
  - kind: code
    repo: google-deepmind/open_spiel
    commit: 4956843d7375e29a4c986425c66f897d7ac15340
    path: open_spiel/python/algorithms/mcts.py
    lines:
      - 313
      - 368
    sha256: 40bada16116f97a43ce83dc0319df3c0b3ecf784daf0789f36e9c5b0c147c7ab
    licence: Apache-2.0
    note: _apply_tree_policy. Descend while the state is not terminal and the node has been visited; a node with no children gets one per legal action (with priors, shuffled, optional root noise); chance nodes sample, others take the best selection score.
  - kind: code
    repo: google-deepmind/open_spiel
    commit: 4956843d7375e29a4c986425c66f897d7ac15340
    path: open_spiel/python/algorithms/mcts.py
    lines:
      - 419
      - 471
    sha256: 1bf0b557ff3c7d79549050171e22a2be47ad56942488bc0177abd62a498c3b56
    licence: Apache-2.0
    note: mcts_search. For each simulation, use the real returns at a terminal state or the evaluator's otherwise, then walk the path back adding the reward of the player who moved into each node and one visit; also backs up proven outcomes (MCTS-Solver).
  - kind: code
    repo: google-deepmind/open_spiel
    commit: 4956843d7375e29a4c986425c66f897d7ac15340
    path: open_spiel/python/algorithms/mcts.py
    lines:
      - 59
      - 76
    sha256: 65eff50c893c7624e0494d521cddabd38ca797262b31faae236f1869acf2c468
    licence: Apache-2.0
    note: RandomRolloutEvaluator.evaluate. Clone the state, play random legal actions (sampling chance outcomes by their odds) until the end or an optional length cap, and average the returns over n rollouts.
  - kind: doc
    title: Kocsis and Szepesvari, Bandit Based Monte-Carlo Planning (ECML 2006)
    url: https://link.springer.com/chapter/10.1007/11871842_29
  - kind: doc
    title: Browne et al., A Survey of Monte Carlo Tree Search Methods (IEEE TCIAIG, 2012)
    url: https://repository.essex.ac.uk/4117/1/MCTS-Survey.pdf
  - kind: doc
    title: OpenSpiel documentation, available algorithms
    url: https://openspiel.readthedocs.io/en/latest/algorithms.html
related:
  - ai.utility-ai
  - ai.behaviour-trees
  - ai.goal-oriented-action-planning
  - ai.htn-planning
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A game state that can be copied, that lists its legal actions, says whose turn it is and whether the game is over, and gives each player's result at the end. OpenSpiel's version needs turn-based play with rewards only at the end and checks this when the bot is created; it handles chance moves (dice, card draws) and more than two players. A budget of simulations, an exploration constant c, and an evaluator for positions the tree has just reached (random play to the end by default).

## Reference mechanism

UCT, from Kocsis and Szepesvari's paper, treats the choice at each tree node as a bandit problem: pick the child with the best upper confidence bound, mean result plus an exploration bonus that shrinks as the child is tried more. Browne and colleagues' survey describes the loop as four steps: selection, expansion, simulation and backpropagation.

In OpenSpiel's `mcts.py`, each `SearchNode` stores the action that led to it, the player who took it, a prior, a visit count, a total reward and, once known, a proven outcome. `uct_value` returns the proven outcome if there is one, infinity for an unvisited child (so every child is tried once), and otherwise total / visits + c sqrt(ln(parent visits) / visits). `_apply_tree_policy` starts at the root with a copy of the state and keeps descending while the state is not over and the current node has been visited before. When it reaches a visited node that has no children yet, it creates one child per legal action with the evaluator's priors, shuffled so move order does not bias ties, with optional Dirichlet noise at the root (from AlphaZero). At chance nodes it samples an outcome; otherwise it takes the child with the best selection score. A node is therefore expanded on its second visit.

`mcts_search` runs the budget of simulations. At the end of the walk, a finished game gives the real returns; otherwise `RandomRolloutEvaluator.evaluate` plays random legal moves on a copy to the end (optionally capped in length) and averages the returns over its rollouts. The returns are then added to every node on the path, each node taking the reward of the player who moved into it, and its visit count goes up by one. With solving switched on, proven outcomes are backed up as well (MCTS-Solver, cited in the code). `best_child` picks the move by proven outcome first, then visit count, then total reward.

## Data contract

Node: action, player who acted, prior, visits n, total reward w, optional proven outcome, children. In: root state, simulation count, c, evaluator. Out: chosen action (the most visited child of the root, proven wins first) and the tree, whose root children give visit counts and mean values per move. Memory grows with simulations times branching factor, as the code's docstring notes.

## Implementation sequence

1. Make a root node for the current state.
2. Repeat for the budget: copy the state, walk down from the root while the node has been visited, expanding it the first time it is reached again, choosing children by UCT and applying their actions.
3. At the leaf: real result if the game is over, else the evaluator's estimate (random playout).
4. Walk back up the path: n += 1, w += the result for the player who moved into that node.
5. After the budget, play the root child with the most visits.
6. Optionally keep the chosen child's subtree for the next turn.

## Pitfalls and failure modes

Rewards must be stored from the point of view of the player who chose the move; storing them from one fixed player makes the opponent pick the worst moves for itself. c sets the balance: too small and the search locks onto the first good-looking move, too large and it spreads visits evenly. Random rollouts are a weak estimate in games where random play is very unlike real play; OpenSpiel lets the evaluator be replaced (for example by a learned value and priors, used with PUCT). The code requires terminal rewards and sequential turns. Picking the move with the best mean instead of most visits can choose a move tried only a few times. Games with hidden information need a different variant (OpenSpiel has a separate information set MCTS).

## Performance notes

Cost is the simulation budget times the cost of a walk plus a playout; memory grows by up to one expansion per simulation. The search can stop at any time and still return the best move so far, and OpenSpiel's loop stops early once the root is proven. No timings of OpenSpiel were taken for this card.

## Test vectors

From a JavaScript port of the same loop (UCT with c = 1.4, expansion on the second visit, random rollouts, shuffled children, seed 11), noughts and crosses, squares numbered 1 to 9 left to right and top to bottom, run on 14 Dec 2026; exact counts depend on the random seed. X at 1 and 5, O at 3 and 7, X to move, 2000 simulations: square 9 (the winning move) gets 613 visits with mean 1.00, ahead of 6 (476) and 8 (445). O at 1 and 5, X at 3 and 6, X to move: square 9 both wins the column and blocks O's diagonal and gets 1963 of 2000 visits. X in the centre, O to move: the four corners are visited most (squares 7, 1, 3 and 9). UCT score of a child with 6 total reward over 10 visits under a parent with 100 visits, c = 1.4: 0.6 + 1.4 sqrt(ln 100 / 10) = 1.5501.

## Alternatives

Minimax with alpha-beta pruning when a good evaluation function exists and branching is small. PUCT with a learned policy and value (AlphaZero style; `puct_value` in the same file). Utility AI or behaviour trees for real-time agents without a game tree to search (see those cards). Information set MCTS for hidden-information games.

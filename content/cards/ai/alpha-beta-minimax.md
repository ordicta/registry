---
id: ai.alpha-beta-minimax
title: Minimax search with alpha-beta pruning
summary: Pick a move in a two-player turn-based game by searching replies to a fixed depth, assuming each side plays its best, and skip branches that cannot change the result by carrying lower and upper bounds (alpha and beta) down the search.
domain: ai
tags:
  - game-tree-search
  - minimax
  - pruning
  - board-games
  - turn-based
status: draft
diagram:
  file: alpha-beta-minimax.svg
  alt: "Left, a small game tree three levels deep: a max node at the top, two min nodes, and leaf scores along the bottom. The left subtree gives 3, so alpha at the root becomes 3. In the right subtree the first leaf gives 2, below alpha, so the remaining leaf is greyed out and marked pruned, and that node is labelled at most 2. Right, the negamax steps: negate and swap the window for the child, raise alpha on improvement, stop when a score reaches beta, and give later moves a null window first."
demo:
  id: alphabeta
  animated: true
references:
  - kind: code
    repo: official-stockfish/Stockfish
    commit: 84eda064146c63fa3b75464ad423d6bffce4d659
    path: src/search.cpp
    lines:
      - 1594
      - 1619
    sha256: 6906db490b68ea2c90ad17eab3197102208b749ad22f730e2bf33cd553c67593
    licence: GPL-3.0
    note: The core of the loop over moves - a better score becomes the best; if it beats alpha the move becomes the best move, and if it reaches beta the loop stops (a fail high - the opponent would avoid this position); otherwise alpha is raised to the score, staying below beta.
  - kind: code
    repo: official-stockfish/Stockfish
    commit: 84eda064146c63fa3b75464ad423d6bffce4d659
    path: src/search.cpp
    lines:
      - 1485
      - 1502
    sha256: e66ead7bda7cc076e3ee7c9bdf5a5db93fb1169d1102f82c4d4ccfc89039363f
    licence: GPL-3.0
    note: Principal variation search on top of alpha-beta - the child is searched with the window negated and swapped (minus beta, minus alpha) and its score negated; on principal-variation nodes only the first move, or a move whose cheaper null-window search came back above alpha, gets the full window.
  - kind: doc
    title: Chess Programming Wiki, Alpha-Beta
    url: https://www.chessprogramming.org/Alpha-Beta
related:
  - ai.monte-carlo-tree-search
  - ai.utility-ai
  - gameplay.deck-building-card-battle
  - gameplay.creature-battle-moves-and-type-matchups
  - tooling.headless-balance-bots
  - ai.goal-oriented-action-planning
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A two-player, zero-sum, turn-based game with full information: a position, a way to list legal moves, a way to make and undo a move, and an evaluation function that scores a position from the point of view of the player to move. A search depth or time budget. The cited code is Stockfish, a GPL-licensed chess engine; this card describes the idea only. Stockfish adds many refinements (move ordering, transposition table, reductions, extensions) on top of the plain algorithm described here.

## Reference mechanism

Minimax looks ahead: at your turn you pick the move with the highest score, assuming the opponent then picks the move that is worst for you, and so on down to the depth limit, where the evaluation function gives the score. Written in "negamax" form there is only one rule: a position's score is the highest of the negated scores of its children, because what is good for the opponent is bad for you by the same amount.

Alpha-beta pruning gets the same answer while skipping work. The search carries a window: alpha, the score the side to move is already guaranteed elsewhere, and beta, the most the opponent will allow before steering away from this position. When it descends into a child the window is negated and swapped (minus beta, minus alpha) and the child's score is negated on return, which is how Stockfish calls its search. In the loop over moves, a score better than the best so far becomes the new best; if it beats alpha it raises alpha; and if it reaches beta the loop stops early. Stockfish calls that a fail high: the opponent already has a better option higher up, so they will never let this position happen and the remaining moves do not matter.

How much is skipped depends on move order. If the best move is tried first, most other moves fail quickly. Stockfish uses principal variation search on top: the first move gets the full window, later moves are first searched with a "null window" just above alpha (only asking whether they beat alpha) and are re-searched with the full window only if they do.

## Data contract

In: position, depth, alpha and beta (start with minus and plus infinity at the root). Out: the score of the position within the window, exact if it lies strictly between alpha and beta, otherwise only a bound (at most alpha, or at least beta), plus the best move found. Scores are always from the side to move's point of view in negamax form.

## Implementation sequence

1. At depth zero or a finished game, return the evaluation (from the side to move's view).
2. Generate moves and order them, best guesses first (captures, the previous best move, killer moves).
3. For each move: make it, search the child with the window negated and swapped and one less depth, negate the result, undo the move.
4. If the score is the best so far, remember it and the move.
5. If it reaches beta, stop and return it (fail high).
6. If it exceeds alpha, raise alpha.
7. After the loop, return the best score. Wrap the whole thing in iterative deepening (depth 1, 2, 3 and so on) so there is always a move ready and earlier passes improve ordering.

## Pitfalls and failure modes

Evaluating at a fixed depth in the middle of a capture sequence gives wildly wrong scores (the horizon effect); chess engines extend the search with captures only (quiescence search) before evaluating. Mixing up perspectives (forgetting to negate, or evaluating for the wrong side) silently makes the AI play for the opponent. The returned value is only a bound when it fails high or low, so do not store it as exact in a cache. Branching grows exponentially with depth, so games with huge move counts or hidden information suit Monte Carlo tree search better. A perfect searcher is no fun for players; limit depth, add noise or pick among near-best moves for difficulty levels.

## Performance notes

Plain minimax visits about b to the power d positions for branching factor b and depth d. With perfect move ordering alpha-beta visits roughly the square root of that, which doubles the reachable depth for the same work; with random ordering the saving is much smaller. Real engines get close to the good case through ordering and caching. No timings were taken for this card.

## Test vectors

Worked by hand. A max root with two min children, the left with leaves 3 and 5 and the right with leaves 2 and 9, searched left to right with the window minus infinity to plus infinity: the left child scores 3, so alpha at the root becomes 3. In the right child the first leaf gives 2, which is not above alpha, so the child can already be at most 2 and the leaf 9 is skipped. The root scores 3 and picks the left move, the same result as full minimax, with one leaf fewer evaluated.

## Alternatives

Monte Carlo tree search samples playouts instead of needing a good evaluation function, and handles large branching. Expectiminimax adds chance nodes for dice and card draws. Utility scoring of single moves is enough when lookahead does not matter. MTD(f) and aspiration windows reuse alpha-beta with narrow windows to search faster.

---
id: gameplay.team-skill-ratings
title: "Team skill ratings (Plackett-Luce, OpenSkill)"
summary: Rate individual players from the finishing order of teams of any size, by comparing each team with everyone it could have beaten and sharing the change out by how unsure each player's rating is.
domain: gameplay
tags:
  - skill-rating
  - team-games
  - free-for-all
  - ranked-play
  - matchmaking
  - statistics
status: draft
diagram:
  file: team-skill-ratings.svg
  alt: "Left, a two-against-two game drawn as bars. A settled player and a newcomer beat two settled players. The newcomer's skill rises by 3.22 and the settled teammate's by 0.19, while each loser drops by 0.19. Right, the eight steps in words, from widening every uncertainty to saving all players together."
references:
  - kind: code
    repo: philihp/openskill.js
    commit: 393b8c2428c6a164b7f3c1bd5b8b370d9dc1cb89
    path: "src/rate.ts"
    lines: [9, 64]
    sha256: fb706fb564c56bb8faf6093da6c5a24d7967c9b900261a782693c40cdac53c02
    licence: MIT
    note: "rate (TypeScript) - widens each uncertainty, sorts teams and weights by rank, runs the model and can stop uncertainty rising."
  - kind: code
    repo: philihp/openskill.js
    commit: 393b8c2428c6a164b7f3c1bd5b8b370d9dc1cb89
    path: "src/models/plackett-luce.ts"
    lines: [6, 41]
    sha256: f9e326628f1a1c5aefd19bae4bbb82e844f626a189f6f03097226fec72d58e80
    licence: MIT
    note: "plackettLuce (TypeScript) - each team's surprise and information, summed over the places at or above its own."
  - kind: code
    repo: philihp/openskill.js
    commit: 393b8c2428c6a164b7f3c1bd5b8b370d9dc1cb89
    path: "src/util.ts"
    lines: [32, 74]
    sha256: 3b8a3748ffb5ae9c062f9f6978065572cecc0f37f26709e850f0e6d51725bf55
    licence: MIT
    note: "normalize and updatePlayer (TypeScript) - weights stretched to run from 1 to 2, and one player's share of the team's change."
  - kind: code
    repo: philihp/openskill.js
    commit: 393b8c2428c6a164b7f3c1bd5b8b370d9dc1cb89
    path: "src/util.ts"
    lines: [82, 127]
    sha256: bfd3a28e518a0f4b287377d363c212382a9066713d5c1902d23d33d53ca7c338
    licence: MIT
    note: "teamRating (TypeScript) - team skill and variance as sums over players, with an optional boost for weaker members."
  - kind: code
    repo: philihp/openskill.js
    commit: 393b8c2428c6a164b7f3c1bd5b8b370d9dc1cb89
    path: "src/util.ts"
    lines: [154, 212]
    sha256: 1edc1059b9651ca6202c38c66744d9558ff96e67d895b486d0e16d2a1f373182
    licence: MIT
    note: "utilC, utilSumQ and utilA (TypeScript) - the shared scale, the strength still in the running at each place, and tie sizes."
  - kind: code
    repo: philihp/openskill.js
    commit: 393b8c2428c6a164b7f3c1bd5b8b370d9dc1cb89
    path: "src/ordinal.ts"
    lines: [13, 17]
    sha256: b144a29ef81cd2b73e31323ab885e016d941365243bc4056b3d28abe3b455046
    licence: MIT
    note: "ordinal (TypeScript) - the cautious number for leaderboards: skill minus three uncertainties."
  - kind: code
    repo: philihp/openskill.js
    commit: 393b8c2428c6a164b7f3c1bd5b8b370d9dc1cb89
    path: "src/predict-win.ts"
    lines: [18, 46]
    sha256: b48badc83963cb1c2470a309674aa99b0fb3ce96b43c95121fff73bf377013f0
    licence: MIT
    note: "predictWin (TypeScript) - each team's chance of winning, from every pair of teams."
  - kind: code
    repo: philihp/openskill.js
    commit: 393b8c2428c6a164b7f3c1bd5b8b370d9dc1cb89
    path: "src/models/__tests__/plackett-luce.test.ts"
    lines: [15, 67]
    sha256: b9fb77020994a329f946f991aafa9d3bb4322cc89fb499fc88fc4e563441b8cc
    licence: MIT
    note: "plackettLuce tests (TypeScript) - expected values for two to five players and for teams of three sizes."
  - kind: code
    repo: vivekjoshy/openskill.py
    commit: 65a675d21d9a0d5405731385e83be9aa781537ec
    path: "openskill/models/weng_lin/plackett_luce.py"
    lines: [586, 658]
    sha256: 8e51a317ca1a77c146a121bda7b9512dc66c1c4880bed9201d90a24b39bb3a98
    licence: MIT
    note: "rate (Python) - the same preparation in the Python library, including how per-call tau and limit_sigma are handled."
  - kind: doc
    title: "Ruby C. Weng and Chih-Jen Lin, A Bayesian Approximation Method for Online Ranking (JMLR 12, 2011)"
    url: https://jmlr.org/papers/v12/weng11a.html
related:
  - gameplay.glicko-2-skill-ratings
  - networking.ticket-matchmaker
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-23
  review: unreviewed
updated: 2026-12-23
leave_alone:
  - "Who plays whom. Ratings are an input to matchmaking; this technique only updates them from finished games."
  - "The finishing order. It arrives as settled fact, and is never changed here."
---

## Inputs and assumptions

Each player stores two numbers: skill, called mu and starting at 25, and uncertainty, called sigma and starting at 25/3. A game is a list of teams with a finishing place for each. Teams may have one player or many, sizes may differ, and places may be shared, so the same code covers duels, team games and free-for-alls.

Two settings are shared by everyone. Beta, 25/6 by default, stands for the luck in one game. Tau, 25/300 by default, is a little uncertainty added back before each game, so that ratings never freeze.

A team's skill is taken to be the sum of its members' skills. That is an assumption about the game, and it has consequences described under pitfalls.

## Reference mechanism

First, every sigma is widened: square it, add tau squared, take the root. Then each team gets a total skill and a total variance (the sum of its members' squared sigmas). One scale, c, is the root of all team variances plus one beta squared per team. Dividing skills by c makes surprises count for less when little is known about the people in the game.

The finishing order is then read as a series of picks. First place was picked from all the teams, second place from those left, and so on. The chance of a team being picked is its exponential strength, e to the power of skill over c, divided by the total strength of the teams still in the running.

A team is compared at every place down to its own. At its own place it gains one minus its chance. At each better place it loses its chance, because it could have been picked there and was not. The sum is the surprise. A second sum, chance times one minus chance, measures how much the game revealed. Tied teams share a place, and each term is divided by the number of teams in the tie.

The surprise is scaled by team variance over c to give the team's change in skill. The second sum becomes the team's cut in uncertainty, softened by a factor (called gamma) equal to the root of the team variance over c.

Last, both changes are shared out inside the team. Each player's share is their own variance divided by the team's. An unknown player therefore takes most of the movement, and a settled teammate hardly moves.

## Data contract

Player: mu and sigma in floating point, unrounded, plus a game count. Game: teams as lists of player ids, and either a rank per team, where lower is better, or a score per team, where higher is better. With neither, the order of the list is the finishing order. The update returns players in the same team and seat order as the input.

For a leaderboard the library offers a cautious number, mu minus three sigmas, which is 0 for a new player. Matchmaking and the next update should read mu and sigma, not that number.

## Implementation sequence

1. Store mu and sigma per player, and keep a log of finished games so ratings can be recalculated.
2. Convert scores to places, and sort the teams by place while remembering their original order.
3. Widen every sigma by tau.
4. Add up skill and variance per team, and work out c.
5. For each place, total the strength of the teams that finished there or worse, and count ties.
6. For each team, sum the surprise and the information over places at or above its own.
7. Share the changes among its players by variance, keeping sigma above a small floor.
8. Restore the original order and save all players in one transaction.
9. Check the test vectors, then replay logged games with several values of beta and tau, and keep the pair that predicts results best.

## Pitfalls and failure modes

Friends who always play together cannot be told apart. In the simulation behind this card's picture, two players with true skills of 32 and 16 who never separated kept one identical rating, near the middle. Only games with other teammates can split them.

Skill adds up, so numbers matter. With equal settled players, three beating one moves each winner by 0.0005, because it was almost certain. If the lone player wins, they gain 0.56. In a game where the lone side is meant to be as strong, such as one monster against four hunters, this assumption is wrong, and that side needs its own handling.

A win can lower a leaderboard place. When a strong favourite with a small sigma wins, tau adds more uncertainty than the game removes, so mu minus three sigmas falls. In the test vectors a win costs 0.0175 points. The option to limit sigma prevents it, by never saving a sigma larger than the old one. In the TypeScript version that option does nothing if tau is 0.

Contribution weights are relative inside a team, and are stretched to run from 1 to 2. Weights of 0.95 and 1 therefore act exactly like 1 and 2: on the winning side, the second player gains twice as much. A team of one is always given 2, so in a duel, passing any weights doubles the winner's gain and halves the loser's loss, which adds skill to the pool. Leave weights out, or turn the stretching off, unless that is wanted.

Two traps are visible in the Python version. A tau of 0 passed to a single call is treated as missing, so the model's own tau is used. A limit setting passed to a single call is stored on the model and stays on for later calls.

The scale is not fixed to real skill. The model has its own idea of how much luck there is. In a trial where luck was smaller than that, ratings spread much wider than the hidden skills: a player at 36 ended between 46 and 54 across five runs. The order was still useful, but mu should not be read as an absolute measure or compared between modes with different settings.

## Performance notes

The work grows with the square of the number of teams and in line with the number of players, with no search or iteration. A JavaScript port written for this card took about 2 microseconds for a five-against-five game in Node. That was a single run on one busy Mac, and not a benchmark.

Individual ratings settle more slowly than in duels, since each result is shared by a whole team. In five simulated runs of 60 players with 160 three-against-three games each, and with luck matched to the model, the typical (root mean square) error was 2.6 to 3.7 points, not counting the inseparable friends. The hidden skills had a spread of about 6.

## Test vectors

Computed on 23 Dec 2026 with that separate port, using the default beta. The upstream libraries were not run. The first four lines have tau at 0 and match the expected values in the TypeScript project's own tests to four decimals.

- Two new players: the winner goes to 27.6352, the loser to 22.3648, and both sigmas to 8.0655.
- Three new players, free-for-all: 27.8689, 25.7172 and 21.4139, with sigmas 8.2048, 8.0578 and 8.0578.
- Five new players: 27.6667, 26.8333, 25.7222, 24.0556 and 20.7222. Third place still gains.
- Teams of three, one and two new players, finishing in that order: 25.9399, 27.2137 and 21.8465 for each member.
- Default tau from here on. Two new players against two new players: 26.9643 and 23.0357, sigma 8.1780.
- A settled player (25, sigma 2) and a new one beat two settled players: 25.1859 and 28.2215. Each loser drops to 24.8141.
- Players at 35 and 15, both sigma 8, draw: 33.3569 and 16.6431.
- A favourite (40, sigma 0.5) beats a player at 25, sigma 0.5: mu 40.0032, sigma 0.5069. The leaderboard number falls from 38.5 to 38.4825. With sigma limited it is 38.5032.

## Alternatives

Glicko-2, for one-against-one games, which also tracks how erratic a player is. TrueSkill, which passes messages through a graph to solve a similar model and is heavier to write. The other models in the same paper, which treat a game as a set of two-team matches; the libraries also have versions that compare only neighbouring places, which suits games with many teams. A plain Elo on team averages is simpler, but cannot tell a newcomer from a veteran on the same team.

---
id: gameplay.glicko-2-skill-ratings
title: "Glicko-2 skill ratings with uncertainty"
summary: Rate players from wins, draws and losses with three numbers each, a rating, how unsure it is, and how erratic the player has been, so newcomers move fast and settled players move slowly.
domain: gameplay
tags:
  - skill-rating
  - ranked-play
  - matchmaking
  - leaderboard
  - statistics
status: draft
diagram:
  file: glicko-2-skill-ratings.svg
  alt: "Left, a rating scale. Three opponents at 1400, 1550 and 1700 are dots with bars showing how uncertain each rating is. Below them the player starts at 1500 with a wide bar and ends at 1464 with a narrower one after one win and two losses. Right, the nine steps in words, from collecting a period of games to committing everyone together."
references:
  - kind: code
    repo: lichess-org/scalachess
    commit: 952c5271103a0fdc26f3e320c3278aa5fea375d2
    path: rating/src/main/scala/glicko/impl/RatingCalculator.scala
    lines:
      - 46
      - 62
    sha256: 8212b31c1198babba413b69162949fe8d720ef42b07a40cce93f9604e6af96c0
    licence: MIT
    note: "updateRatings (Scala) - works out every new rating from the old ones, then commits them all at once."
  - kind: code
    repo: lichess-org/scalachess
    commit: 952c5271103a0fdc26f3e320c3278aa5fea375d2
    path: rating/src/main/scala/glicko/impl/RatingCalculator.scala
    lines:
      - 89
      - 149
    sha256: 9ea38312b0aa85c7f308c9dc69ad2b29a8bfce833638385eab9135c7ffbdd224
    licence: MIT
    note: "calculateNewRating (Scala) - solves for the new volatility, then updates deviation and rating."
  - kind: code
    repo: lichess-org/scalachess
    commit: 952c5271103a0fdc26f3e320c3278aa5fea375d2
    path: rating/src/main/scala/glicko/impl/RatingCalculator.scala
    lines:
      - 158
      - 178
    sha256: c34a0f3360213d82b7a79e14ae2551d5604834ac3423475bcb231f06616a0839
    licence: MIT
    note: "g, E and vOf (Scala) - the discount for uncertain opponents, the expected score and the variance of the results."
  - kind: code
    repo: lichess-org/scalachess
    commit: 952c5271103a0fdc26f3e320c3278aa5fea375d2
    path: rating/src/main/scala/glicko/impl/RatingCalculator.scala
    lines:
      - 73
      - 81
    sha256: 36977d1b38bff4ece58746a5da5972d1c0eb737d8ef8a28cd1accccfa64711df
    licence: MIT
    note: "previewDeviation (Scala) - the deviation grown by elapsed time, counted in fractions of a rating period."
  - kind: code
    repo: lichess-org/scalachess
    commit: 952c5271103a0fdc26f3e320c3278aa5fea375d2
    path: rating/src/main/scala/glicko/model.scala
    lines:
      - 9
      - 33
    sha256: a467d726b7d2bf0c079123902363af686a9c8ec6f49728a21bfb7290b47ad55a
    licence: MIT
    note: "Glicko (Scala) - the three stored numbers, and the deviation limits that mark a rating as provisional."
  - kind: code
    repo: goochjs/glicko2
    commit: 5f39e38539bc292267905acbe1dc964b9c173927
    path: src/main/java/org/goochjs/glicko2/RatingCalculator.java
    lines:
      - 62
      - 81
    sha256: 4986903f828402cf16b386c6de95b55ab0b1868ed84766808fb238a1c3deaecf
    licence: BSD-2-Clause
    note: "updateRatings (Java) - the older port the Scala one is based on, including players with no games."
  - kind: code
    repo: goochjs/glicko2
    commit: 5f39e38539bc292267905acbe1dc964b9c173927
    path: src/test/java/org/goochjs/glicko2/TestGlicko2.java
    lines:
      - 33
      - 57
    sha256: 1d938bac89e6755de248feb6828deee8400483a2bd0f6e46323294f90be1ae09
    licence: BSD-2-Clause
    note: "test (Java) - the paper's worked example, plus an idle player whose deviation must grow."
  - kind: doc
    title: "Mark E. Glickman, Example of the Glicko-2 system"
    url: https://www.glicko.net/glicko/glicko2.pdf
related:
  - networking.ticket-matchmaker
  - tooling.headless-balance-bots
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-23
  review: unreviewed
updated: 2026-12-23
leave_alone:
  - "Who plays whom. Ratings are an input to matchmaking; this technique only updates them from finished games."
  - "The match result. A win, draw or loss arrives as settled fact and is never changed here."
---

## Inputs and assumptions

Each player stores three numbers. The rating is the estimate of skill, starting at 1500. The rating deviation says how unsure that estimate is, starting at 350; real skill is expected within two deviations of the rating about 95% of the time. The volatility says how erratic the player's results have been, starting near 0.06.

Games are two-sided with a score of 1, 0.5 or 0. One setting, called tau, limits how quickly volatility may change; the paper suggests trying values from 0.3 to 1.2. The Java port uses whatever the caller passes, and the Scala port, which lives in the chess library published by Lichess, defaults to 0.75.

Games are grouped into rating periods and treated as if they all happened at the same moment. The paper recommends a period long enough for 10 to 15 games per player on average.

## Reference mechanism

Ratings and deviations are first moved to a smaller internal scale: subtract 1500 from the rating, and divide both by 173.7178.

For every game a weight is worked out from the opponent's deviation. It is close to 1 for a well-known opponent and falls as the opponent's rating gets vaguer, so results against strangers count for less. The weight and the rating gap give an expected score between 0 and 1 through an S-shaped curve. The gap between the real and expected score is the surprise.

Two totals come out of the period. The first, v, is how much random noise a rating based on these games alone would carry; more games and closer games make it smaller. The second, delta, is how far those games suggest the rating should move.

Volatility is updated next. If delta is much larger than the old deviation and v can explain, the player is behaving less predictably than thought and volatility rises. The new value has no direct formula, so it is searched for: two starting guesses are placed on either side of the answer and a false-position search closes in, halving one side's weight when it gets stuck.

Then the deviation is widened by the new volatility, to allow for skill drifting between periods, and narrowed by the information in the games. Finally the rating moves by the weighted sum of surprises times the square of the new deviation. This is why an unsure rating jumps and a settled one barely shifts.

A player with no games keeps rating and volatility, and only the widening happens.

Both ports write the new values to a holding area and copy them over once everyone has been calculated, so the order of players does not matter.

## Data contract

Player: rating, deviation, volatility (floating point, not rounded in storage), the time of the last update, and a game count. Game: two player ids and a score from the first player's side; the second player's score is 1 minus it. Update: takes all players as they stood when the period began and all its games, and returns new values for all of them.

The Scala model also draws two lines on deviation for display. At 110 or more a rating is provisional and is shown with a question mark, and at 230 or more it is treated as nearly unknown.

## Implementation sequence

1. Store the three numbers per player, with the defaults above.
2. Collect finished games for the period. Keep the log, so ratings can be recalculated later.
3. Convert to the internal scale.
4. For each player with games, add up the information and the weighted surprises.
5. Solve for the new volatility, with a cap on the number of search steps.
6. Update the deviation, then the rating, into a holding area.
7. For players without games, widen the deviation only.
8. Commit all players together and convert back.
9. Check the worked example in the test vectors, then replay old games with several values of tau and keep the one that predicts results best.

## Pitfalls and failure modes

Updating player A, then using A's new rating to update B, gives results that depend on order. Both sides must use the values from before the period.

Players want a new number after each game, but the method is built for batches. The Scala port offers a single-game call, and by default each call counts as one whole period, so deviation is widened every game. It has a flag to leave that out, and a separate function that widens by elapsed time in fractions of a period. That function does nothing until a periods-per-day value is set, because the default is zero.

Idle players are easy to lose. The Java version lets the caller add someone who played no games. The Scala version builds its list only from the games it is given, so an idle player needs the separate function.

Neither port stops the deviation at the starting value of 350, so a long absence can push it above that of a brand-new player. A cap is a choice for the caller.

Settled players respond slowly. In the simulation behind this card's picture, a player whose true skill rose by 280 points needed about 15 periods, at roughly a dozen games each, to come within 60 points of it.

Someone can protect a high place by not playing. Ranking by rating minus two deviations makes the place decay with absence, since the deviation grows. The rating itself should still be what matchmaking and the next update read.

A player's results say nothing about individual skill in team games. Treating each team as one opponent is a rough workaround and not part of the method.

## Performance notes

The work per player grows with their games in the period, plus a short search. The paper reports a median of 5 search steps and a maximum of 19 over 10,000 simulated cases. The JavaScript port written for this card took about 0.24 microseconds for a three-game update in Node; that was a single run on one Mac and not a benchmark. Both ports find a player's games by filtering the whole period's list, which becomes slow with many players, so grouping games by player first is better.

## Test vectors

Computed on 23 Dec 2026 with that separate port, stopping the search at one millionth.

- The paper's example, tau 0.5: a player at 1500, deviation 200, volatility 0.06 beats 1400 (deviation 30) and loses to 1550 (100) and 1700 (300). Result: rating 1464.05, deviation 151.52, volatility 0.059996. The paper prints 1464.06 because it rounds along the way, so a test should allow 0.01 or a little more.
- The same three games fed one at a time, each as its own period: 1463.79 and 151.87. In reverse order: 1464.21 and 151.39.
- Two new players at 1500, deviation 350, tau 0.5: the winner goes to 1662.31 and the deviation to 290.32. A draw leaves the rating at 1500 and gives the same deviation.
- A settled player (1500, deviation 50) beating a new one (1500, deviation 350): 1504.98.
- No games for 100 periods, from deviation 50 with volatility 0.06: 115.60, rating unchanged.
- Two players at deviation 500, volatility 0.09, tau 0.75, with no widening: the winner reaches 1741.48 with deviation 396.69, which agrees with the Scala project's own test to within its tolerance of 1.

## Alternatives

Elo, with one number per player and a fixed step size: far simpler, but it cannot tell a newcomer from a veteran. The original Glicko, which has the deviation without the volatility and needs no search. TrueSkill, or the open-source OpenSkill family, for teams and free-for-all games. A visible ladder of points and divisions, which is a reward system and usually sits on top of a hidden rating.

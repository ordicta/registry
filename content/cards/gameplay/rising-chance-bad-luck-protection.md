---
id: gameplay.rising-chance-bad-luck-protection
title: "Rising chance (bad-luck protection)"
summary: Start a random event below its listed chance, raise the chance by a fixed step after every miss and reset it on a win, with the step solved so that the long-run average still equals the listed figure.
domain: gameplay
tags:
  - randomness
  - probability
  - critical-hits
  - loot
  - pity-timer
  - pseudo-random-distribution
status: draft
diagram:
  file: rising-chance-bad-luck-protection.svg
  alt: "Left, a staircase of twelve bars for a listed chance of 25%. The chance of the next try is 8.5% after a win and grows by 8.5 points with each miss, passing the dashed 25% line at the third try and reaching 100% at the twelfth. Right, the seven steps in words, from solving the step to saving the counter."
references:
  - kind: code
    repo: rushteam/beauty
    commit: 28ea23df658f8ca857d30313b6a1e04341cfb486
    path: "pkg/game/prd/prd.go"
    lines: [37, 84]
    sha256: 0fc93745532e9b1651deb078065613fc5bdc0f86e7381b191a1de79c1afe63b2
    licence: Apache-2.0
    note: "computeC and actualP (Go) - finds the step by halving an interval, from the average wait worked out over at most 500 tries."
  - kind: code
    repo: rushteam/beauty
    commit: 28ea23df658f8ca857d30313b6a1e04341cfb486
    path: "pkg/game/prd/prd.go"
    lines: [88, 115]
    sha256: d64e908b2995dc6ebfe0cb58ce248aa7bee84269dacbe9680c9bb9973415d6ad
    licence: Apache-2.0
    note: "CFromP and MaxN (Go) - table lookup with straight-line blending between whole percentages, and the longest possible wait."
  - kind: code
    repo: rushteam/beauty
    commit: 28ea23df658f8ca857d30313b6a1e04341cfb486
    path: "pkg/game/prd/prd.go"
    lines: [119, 172]
    sha256: 87cacc6d99c5df8953d64cc2066a89200adce22044fc04627bfe59d692ffeb96
    licence: Apache-2.0
    note: "Roller (Go) - the counter, the roll, reset, and the chance of the next try for display."
  - kind: code
    repo: lxsmnsyc/PRD
    commit: 93ae8ab5d80ffddfeba0a1c1c300ca3ba71d51e8
    path: "main.js"
    lines: [19, 62]
    sha256: 82e6bb1bd39df7f45504ff8094a7e98dc494cf5a1790093d49cb2c93e9c49eac
    licence: MIT
    note: "PfromC and CfromP (JavaScript) - the same search without a cap on tries, stopped when two results are close."
  - kind: code
    repo: lxsmnsyc/PRD
    commit: 93ae8ab5d80ffddfeba0a1c1c300ca3ba71d51e8
    path: "main.js"
    lines: [64, 101]
    sha256: ce847209e9a67fd5c149c9dbfabae1c1d1e8aeb631f966e54ca90f981b42faff
    licence: MIT
    note: "PRD class (JavaScript) - a roll compared with counter times step, and the counter moving on or resetting."
  - kind: code
    repo: daleione/prd
    commit: 1645f652bf59870d55fa077364bf52bc0bb40424
    path: "src/distributions/prd.rs"
    lines: [231, 272]
    sha256: 830e946977b12cf85aaf4b65049860b48f34090d82f93324e6cea48bc591f25d
    licence: MIT
    note: "calculate_c_value (Rust) - the search again, with range checks and a coarser stopping rule."
  - kind: code
    repo: janhohenheim/bevy_shuffle_bag
    commit: e5be0ea54730eaef5b8639209fe95225dffeb242
    path: "src/lib.rs"
    lines: [97, 119]
    sha256: ae4584a9043e7de13de21f42279108f03584c530bde82e67f4486dd06e3c7278
    licence: MIT OR Apache-2.0
    note: "shuffle_new_draft (Rust) - the shuffled bag used for comparison, including how it avoids a repeat where two bags meet."
related:
  - procedural.pcg-random
  - procedural.alias-method-sampling
  - gameplay.loot-drops-with-rarity-beams
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-23
  review: unreviewed
updated: 2026-12-23
leave_alone:
  - "The listed chance in the design data. The step is derived from it and never replaces it."
  - "What a win gives. This technique only decides whether a try succeeds, not which item or effect follows."
---

## Inputs and assumptions

There is an event with a listed chance, such as a critical hit at 25% or a rare drop at 5%, and it is tried many times by the same player. Plain chance has no memory, so long droughts and clumps are normal. This technique gives the event a memory: a counter of misses since the last win.

It is often called pseudo-random distribution. That name is confusing, because it has nothing to do with the pseudo-random number generator that supplies the rolls. Any even generator giving numbers from 0 up to 1 will do.

It suits events that are repeated often. It does little for something tried once or twice.

## Reference mechanism

Each try has a chance equal to the try number since the last win, times a fixed step. For a listed 25% the step is about 8.47%, so the first try has 8.47%, the second 16.95%, the third 25.42%, and so on. A win sets the count back to the start. Once the product reaches 100% a win is certain, which happens here on the twelfth try.

The step cannot be read off the listed chance. It is found by asking what average a given step produces. Walk through the tries in order, keeping the chance that no win has happened yet. The chance that the wait ends on try n is that figure times the chance of try n. Adding up n times each of these gives the average wait, and one divided by the average wait is the long-run rate.

A bigger step always gives a higher rate, so the right one is found by halving an interval that begins at zero and the listed chance. All three rising-chance libraries cited here do this. They differ in when they stop and what they do with very small chances, and that matters, as described under pitfalls.

The roll itself is one multiplication and one comparison: a random number below count times step is a win.

## Data contract

Per event type: the listed chance, and the step solved from it. Per player and event type: one whole number, the misses since the last win, which starts at 0 and is saved with the player.

A try takes the counter, the step and one random number. It returns win or miss and the new counter. The chance of the next try, for display or debugging, is the smaller of 1 and (misses + 1) times step.

A listed chance of 0 never wins and one of 1 always wins. Both are handled before the solver is called.

## Implementation sequence

1. Write the function that turns a step into a long-run rate, summing until the chance of still waiting is effectively zero.
2. Solve the step for a listed chance by halving the interval about 60 times.
3. Solve every chance the game uses at load time or in the build, and store the results.
4. Give each player a counter for each event type that should have a memory.
5. On a try, compare one random number with (misses + 1) times step. On a win set the counter to 0, otherwise add 1.
6. Decide what clears the counter besides a win, and save it wherever progress is saved.
7. Check the test vectors, then run the real function 100,000 times and compare the share of wins with the listed chance.

## Pitfalls and failure modes

Resetting too often breaks the average. The listed rate holds only over long runs of tries, because each run starts below it. If a 25% critical chance is cleared at the start of every fight and a fight has five attacks, the true rate is 19.6%. A 5% drop cleared every ten tries really drops 2.0% of the time.

Using the listed chance as the step is the classic mistake. Starting at 25% and adding 25 points each time gives a real rate of 45.1%, and doing the same with 5% gives 18.9%.

Tables go wrong for rare events. The Go version stores steps for whole percentages and blends in a straight line between them, but the step grows roughly with the square of the chance. At 1.5% it gives a real rate of 1.58%. Below 1% the gap widens: a listed 0.5% becomes 0.71%, and a listed 0.1% becomes 0.32%, three times too generous. The Rust version stops once two results are within 0.0001 of each other, which is fine at 5% but turns 0.01% into 0.018%.

The JavaScript version does not guard against a chance of zero. By reading, its sum then has no upper limit and the constructor never returns.

A counter shared between events mixes their odds, and a counter that players can see can be used: they build it up on a weak enemy and save the near-certain hit for the boss. Keeping counters per target type, or not counting trivial targets, limits this.

Changing the listed chance mid-run needs care. The simple approach keeps the miss count and swaps the step. After 30 misses at 5%, a buff to 25% then makes the next try a certain win.

Early wins become rare too. At a listed 5%, winning twice in a row drops from 1 in 20 to about 1 in 260 after any given win. Builds and stories that rely on lucky streaks lose them.

The Go and Rust types let callers read the counter but offer no way to set it, so a saved count cannot be put back without changing them.

## Performance notes

A roll costs a multiplication, a comparison and one random number, with one small integer stored per player and event type.

Solving is the slow part, since each guess walks through the possible waits. The longest possible wait is one over the step: 12 tries at 25%, 264 at 5%, 6,409 at 1% and 637,045 at 0.1%. The sum can stop early once the chance of still waiting is negligible, which at 1% is already about 2 in a billion after 500 tries. A JavaScript port written for this card, using 60 halvings, took about 0.1 milliseconds for 5% on one busy Mac. That is one run, not a benchmark.

## Test vectors

Computed on 23 Dec 2026 with that port by exact summation, not sampling. The upstream libraries were not run.

- Steps: 5% gives 0.00380166, 10% gives 0.0147458, 25% gives 0.0847441, 50% gives 0.302103 and 75% gives 0.666667.
- Small chances: 1% gives 0.000156042 and 0.1% gives 0.00000156975.
- Listed 25%, counter at 0, random numbers 0.5, 0.5, 0.2, 0.05, 0.1: miss, miss, win, win, miss. The counter ends at 1.
- Longest waits: 4 tries at 50%, 12 at 25%, 68 at 10%, 264 at 5%.
- No win in 40 tries at 5%: 3.7% of players, against 12.9% with plain chance. In 60 tries: 0.05%, against 4.6%.
- Tries needed for 99% of waits to have ended at 5%: 48, against 90 with plain chance. The middle wait gets longer, 19 tries against 14.
- Wins in 100 tries at 25%, starting from 0: 24.7 on average with a standard deviation of 2.4, against 25 and 4.3 for plain chance.

## Alternatives

A guaranteed win after a fixed number of misses keeps plain chance until the limit. It is easy to explain, but it raises the average: 1% with a certain win on the hundredth try is really 1.58%.

A shuffled bag holds a fixed mix of wins and losses and deals them out until empty. Totals are exact, but small bags can be counted. The cited Rust bag also moves an item that would repeat where one bag ends and the next begins. It compares positions rather than values, so two equal entries can still follow each other.

Plain chance remains right for one-off events, for games where players bet on odds, and wherever a lucky streak is part of the fun. Choosing which item drops is a separate job, done by weighted picking.

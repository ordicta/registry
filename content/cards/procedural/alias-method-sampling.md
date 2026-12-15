---
id: procedural.alias-method-sampling
title: Alias method for constant-time weighted random picks
summary: Pick from a fixed weighted list (loot, spawns, tile variants) in constant time however long it is, by first rearranging the weights into equal columns that each hold at most two items, then rolling one column and one coin.
domain: procedural
tags:
  - random
  - sampling
  - weighted-choice
  - loot-tables
  - alias-method
status: draft
diagram:
  file: alias-method-sampling.svg
  alt: "Left top, four bars for weights 1, 2, 3 and 4 scaled so their average is one unit, with a dashed line at height one: items 0 and 1 are below it, items 2 and 3 above. Left bottom, the finished alias table: four columns each exactly one unit tall, each split into its own item's share at the bottom and its alias's share on top. Column 0 is 0.4 item 0 and 0.6 item 3; column 1 is 0.8 item 1 and 0.2 item 3; column 2 is all item 2; column 3 is 0.8 item 3 and 0.2 item 2. An arrow shows a roll landing in column 1 above the split, giving item 3. Right, the steps of rand_distr's WeightedAliasIndex."
demo:
  id: alias
  animated: true
references:
  - kind: code
    repo: rust-random/rand_distr
    commit: d65b9bbf991e56d8a097a35d934e6f93d9194ac0
    path: src/weighted/weighted_alias.rs
    lines:
      - 123
      - 130
    sha256: d80a3ed370d4701cf3cc575f66533c297083d69efe5a807907dc95612ab0102b
    licence: MIT OR Apache-2.0
    note: Each weight is multiplied by the number of items, so the comparison target becomes the plain weight sum and no division is needed.
  - kind: code
    repo: rust-random/rand_distr
    commit: d65b9bbf991e56d8a097a35d934e6f93d9194ac0
    path: src/weighted/weighted_alias.rs
    lines:
      - 132
      - 142
    sha256: e13af8d58d9284c735b8689f1a1cf57366fec1f0598a675549d6483a08ce0c20
    licence: MIT OR Apache-2.0
    note: One array holds two linked lists (small and big items) and the final alias table at the same time, since each index is only ever in one of them.
  - kind: code
    repo: rust-random/rand_distr
    commit: d65b9bbf991e56d8a097a35d934e6f93d9194ac0
    path: src/weighted/weighted_alias.rs
    lines:
      - 153
      - 171
    sha256: 408895f984d4892bc0907cf919ae032777322ede6f83ed4898a1ad2e941bec34
    licence: MIT OR Apache-2.0
    note: Push and pop for the two lists - an index's slot stores the previous head, so the lists are stacks threaded through the alias array.
  - kind: code
    repo: rust-random/rand_distr
    commit: d65b9bbf991e56d8a097a35d934e6f93d9194ac0
    path: src/weighted/weighted_alias.rs
    lines:
      - 188
      - 222
    sha256: ac9de8ce9ae27e0cdd0144330a2eadb4f03d9938349cd8fc539bc91e0d654854
    licence: MIT OR Apache-2.0
    note: Vose's construction - pair a small item with a big one, give the small item's spare room to the big one as its alias, push the big one back on whichever list it now belongs to, and set anything left over to exactly full.
  - kind: code
    repo: rust-random/rand_distr
    commit: d65b9bbf991e56d8a097a35d934e6f93d9194ac0
    path: src/weighted/weighted_alias.rs
    lines:
      - 274
      - 281
    sha256: a535b760f340d81e360893a61b22b455a40aa8badd639e40c2ea6964eb245ce7
    licence: MIT OR Apache-2.0
    note: Sampling - one uniform column index, one uniform number below the weight sum, keep the column's own item if the number is under its kept share, else take its alias.
  - kind: doc
    title: Keith Schwarz, Darts, Dice, and Coins - Sampling from a Discrete Distribution
    url: https://www.keithschwarz.com/darts-dice-coins/
  - kind: doc
    title: rand_distr documentation, WeightedAliasIndex
    url: https://docs.rs/rand_distr/latest/rand_distr/weighted/struct.WeightedAliasIndex.html
related:
  - procedural.pcg-random
  - procedural.wave-function-collapse
  - procedural.name-generation
  - ai.utility-ai
  - lighting.restir
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Games pick from weighted lists constantly: which item drops, which enemy spawns, which tile or building variant goes next, which word comes next in a generated name. The simple way adds up the weights, rolls a number below the total and walks the list until the running sum passes it, which takes longer the longer the list. When the same list is sampled many times and its weights rarely change, the alias method spends linear time once to build a table and then answers every pick in constant time. Inputs: n non-negative weights with a positive sum, and a uniform random number generator.

## Reference mechanism

Picture each weight as a bar, scaled so the average bar is exactly one unit tall. Some bars are shorter than one (small) and some taller (big). Vose's version of the alias method (Keith Schwarz's article explains it step by step) repeatedly takes one small bar and one big bar, tops the small bar up to exactly one unit by cutting a piece off the big bar, and records the big bar's item as the small column's alias. The big bar, now shorter, goes back on the small or big list depending on its new height. At the end every column is exactly one unit tall and holds at most two items: its own item for the kept share and its alias for the rest.

The rand_distr crate's WeightedAliasIndex does this without floating-point division. It multiplies every weight by n and compares against the plain weight sum, which then plays the role of one unit. The two worklists are stacks stored as linked lists inside the same array that becomes the alias table: pushing an index writes the old head into that index's slot. The main loop pops one small and one big index, sets the small one's alias to the big one, and reduces the big one by the weight sum minus the small one's value. Leftover indices on either list, which should be exactly full but may be off by rounding, are set to exactly the weight sum. Sampling picks a column uniformly, draws a number uniformly below the weight sum, and returns the column's own index if the number is below its kept value, otherwise its alias.

## Data contract

In: weights w[0..n-1], each at least 0 and at most the type's maximum divided by n, with a sum greater than 0 (the constructor returns an error otherwise). Build: kept[i] (stored as n x w[i] after adjustment, compared against the sum S) and alias[i]. Sample: i = uniform(0, n); return uniform(0, S) < kept[i] ? i : alias[i]. Out: index i with probability w[i] / S.

## Implementation sequence

1. Validate the weights and compute their sum.
2. Scale each weight by n, so that a full column equals the sum.
3. Put indices below the sum on the small stack and the rest on the big stack.
4. While both stacks have entries, pop one of each, set alias[small] = big, and reduce big's value by (sum - small's value); push big back on the right stack.
5. Set every index left on either stack to exactly full, so rounding cannot leak probability.
6. To sample, roll a column and a threshold, and return the column or its alias.
7. Rebuild the table when the weights change; for frequently changing weights use a different structure.

## Pitfalls and failure modes

Building is linear but not free, so the method only pays off when one table serves many picks. Changing a single weight means rebuilding the whole table. Floating-point subtraction in the main loop can push an index onto the wrong list or leave a column slightly over or under full; Schwarz's article discusses this, and rand_distr handles it by clamping leftovers to exactly full. Integer weights avoid rounding but can overflow when multiplied by n, which is why rand_distr limits each weight to the maximum value divided by n. A zero weight is allowed and simply ends up entirely replaced by its alias. Two random numbers are used per pick; some implementations split one random number into a column and a fraction, which saves a call but must be done carefully to avoid bias. The order of results depends on the stack order, so two implementations can build different but equally correct tables.

## Performance notes

Building takes linear time and the table uses one alias index and one kept value per item; rand_distr's documentation states O(n) memory and creation time and O(1) sampling with two uniform draws. A linear scan or a binary search over cumulative weights needs no build step and is often faster for very short lists. No timings were taken for this card.

## Test vectors

JavaScript port of the cited construction, run on 15 Dec 2026. Weights (2, 1, 1), the example in the rand_distr documentation: sum 4, scaled values (6, 3, 3); the table ends with kept values (4, 3, 3) out of 4 and aliases for items 1 and 2 both pointing at item 0, which gives item 0 a probability of 1/3 + 1/3 x 1/4 + 1/3 x 1/4 = 0.5 and items 1 and 2 0.25 each. Weights (1, 2, 3, 4): kept (4, 8, 10, 8) out of 10, aliases item 0 to 3, item 1 to 3, item 3 to 2; rebuilding the probabilities from the table gives exactly 0.1, 0.2, 0.3 and 0.4. Weights (0, 3, 7): kept (0, 9, 10), item 0's column always gives its alias, item 2; probabilities 0, 0.3, 0.7.

## Alternatives

Linear scan over cumulative weights (no setup, O(n) per pick). Binary search over a prefix-sum array (O(n) setup, O(log n) per pick, cheap to update with a Fenwick tree). Rejection sampling against the largest weight (good when weights are nearly equal). Shuffled bags or decks when picks must also be spread fairly over time rather than just in proportion.

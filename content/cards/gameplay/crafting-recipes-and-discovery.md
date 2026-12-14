---
id: gameplay.crafting-recipes-and-discovery
title: "Crafting recipes with unlock rules and hand mixing"
summary: "Craft items from a recipe book over the game's own inventory, where each recipe is learned in one of several ways, or place ingredients on a bench by hand so that trying a matching mix both crafts the result and discovers the recipe."
domain: gameplay
tags:
  - crafting
  - recipes
  - inventory
  - discovery
  - economy
  - discovered-via-game-dna
status: draft
diagram:
  file: crafting-recipes-and-discovery.svg
  alt: "Outline of Crafting recipes with unlock rules and hand mixing. Left: the 6 steps of the implementation sequence in order, from \"Load recipes, merge duplicate inputs and sort ingredients by id, and mark recipes known from the start\" to \"Run the work bar, recheck ingredients, take them and give the output\". Right: the implementation it describes: Game DNA crafting recipes module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/crafting-recipes/module/crafting-recipes.js
    lines:
      - 347
      - 356
    sha256: 1a1f4dbfcb6a8c09f9cde656909797a6be14fd5f2454d2b68d5cb1f1a8d13614
    licence: MIT
    note: "Discovery rules for a recipe: known from the start, learned by holding items, learned by crafting another recipe, learned only by trying the mix, or unlocked by the game."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/crafting-recipes/module/crafting-recipes.js
    lines:
      - 392
      - 399
    sha256: 28b0be5adadefa8fb27dfcbe588c97ccc5a078326bec6b6801ddb40d5b354854
    licence: MIT
    note: "Checking held items: a recipe learned by holding is unlocked once the inventory holds every listed item."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/crafting-recipes/module/crafting-recipes.js
    lines:
      - 406
      - 416
    sha256: 59de1f2e2a0616bf4af74adf1f3235ed13cc912724272bb7d8ca7713067a8429
    licence: MIT
    note: "Matching a hand mix: count items on the bench by id and compare with each recipe's sorted ingredient list and counts."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/crafting-recipes/module/crafting-recipes.js
    lines:
      - 450
      - 483
    sha256: 92f31a378721c8e324d400da6a883e8d82acd18a84c8232c905d54cb71bb1603
    licence: MIT
    note: "Starting and finishing a craft: check the recipe is known and ingredients are held, wait out the work time, recheck, take inputs, give the output, and unlock recipes that depend on this one."
implementations:
  - id: lucemia-game-dna-crafting-recipes
    variant: "Game DNA crafting recipes module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that draws a recipe book and a bench with a few slots over the game's inventory, reached through count, take and give calls. It places its window clear of the player and the HUD, shows unknown recipes as silhouettes with hints, runs a work bar before the exchange, and saves which recipes were learned."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/crafting-recipes/module/crafting-recipes.js
        lines:
          - 384
          - 391
        sha256: 3762d02dac562cc8bd6f49ef3c7d9f06ccb4313911b98cfe32aff75156be43b0
        licence: MIT
        note: "Learning a recipe: record why, mark it new and notify the game."
related:
  - gameplay.grid-inventory
  - gameplay.farming-plots-and-seasons
  - engine.save-load-serialization
discovered_via:
  name: Game DNA
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: game-dna-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

A game with an inventory the crafting system can read and change through three operations: count an item, take some, and give some. Recipes list ingredients with counts, an output with a count, an optional work time, and how the recipe is learned. The player opens a crafting window at a bench or with a key. Learned recipes are part of the save.

## Reference mechanism

Crafting turns gathered materials into useful items, and discovering recipes is often part of the fun. The Game DNA module shows a recipe book beside a bench with a few slots. Learned recipes appear in colour; unknown ones appear as silhouettes of their result with a hint about how to learn them.

Each recipe has a discovery rule. It can be known from the start. It can be learned when the inventory holds a listed set of items, checked whenever the inventory may have changed. It can be learned when another recipe is crafted. It can be learned only by experimenting. Or it can be unlocked by the game, for example from a scroll or a quest.

There are two ways to craft. From the book, the player selects a learned recipe and the bench fills with its ingredients. By hand, the player puts items into bench slots. The bench counts its items by id and compares that with each recipe's ingredients, which are stored sorted by id with duplicate inputs merged, so slot order does not matter. A hand mix that matches an unknown recipe works only if that recipe can be discovered by experimenting; recipes unlocked only by the game cannot be found this way.

Starting a craft checks that the recipe is known when chosen from the book, that the bench is not empty for a hand mix, and that the inventory holds every ingredient; otherwise it fails with a reason and changes nothing. The work bar then runs for the recipe's time. When it finishes, the ingredients are checked again, because the inventory may have changed meanwhile, then taken, and the output is given. A successful hand mix of an unknown recipe learns it as discovered. Recipes that are learned by crafting this one are then unlocked. If the bench was filled by hand and the remaining ingredients are no longer held, the bench returns to the book selection.

## Data contract

Inventory interface, three calls: how many of an item are held, remove some, and add some. Recipe: id, inputs [{id, n}], output {id, n}, work time, discovery rule. State: known recipes with the reason and time learned, bench slots, mode (book or hand), current work, crafted counts, toasts. Events: start, craft, unlock, fail, cancel, open, close. Save: learned recipes other than those known from the start.

## Implementation sequence

1. Load recipes, merge duplicate inputs and sort ingredients by id, and mark recipes known from the start.
2. Check held-item rules whenever the inventory changes.
3. Offer crafting from the book for learned recipes.
4. Let the player place items on the bench and match the counts against recipes regardless of slot order.
5. Refuse a craft with a reason if the recipe is unknown or ingredients are missing.
6. Run the work bar, recheck ingredients, take them and give the output.
7. Learn recipes discovered by the mix or unlocked by crafting, and save learned recipes.

## Pitfalls and failure modes

Matching by slot position makes the same mix fail when ingredients are placed differently. Taking ingredients when the work starts loses them if the craft is cancelled. Not rechecking at the end allows negative counts if items were used elsewhere. Letting any unknown recipe be discovered by mixing spoils recipes meant to be unlocked by the story. Showing unknown recipes in full removes the discovery.

## Performance notes

Matching compares the bench with each recipe, which is trivial for dozens or hundreds of recipes. An index from ingredient sets to recipes helps only for very large lists. No timings were taken for this card.

## Test vectors

Worked from the cited module on 14 Dec 2026. A recipe needing 2 iron ore and 1 coal matches a bench holding coal in slot 1 and iron ore in slots 2 and 3. A bench with 1 iron ore and 1 coal does not match. A recipe learned by holding iron ore and coal unlocks as soon as both counts are above zero. A hand mix matching an unknown recipe whose rule is manual fails; if its rule is experimenting, it crafts and learns the recipe.

## Alternatives

Crafting menus that list only craftable recipes. Grid-based crafting where the shape of placement matters. Combining items by dragging one onto another in the inventory.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

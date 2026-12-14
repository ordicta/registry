---
id: gameplay.farming-plots-and-seasons
title: "Farming plots with daily growth, watering and seasons"
summary: "Grow crops on tilled tiles over in-game days: at dawn a crop advances one growth day only when its soil got water the previous day and the season suits it; plots dry overnight, rain waters them, and out-of-season crops wither."
domain: gameplay
tags:
  - farming
  - crops
  - seasons
  - day-cycle
  - simulation
  - discovered-via-game-dna
status: draft
diagram:
  file: farming-plots-and-seasons.svg
  alt: "Outline of Farming plots with daily growth, watering and seasons. Left: the 6 steps of the implementation sequence in order, from \"Store tilled, watered and crop state per field tile\" to \"Map growth to a drawn stage, showing the last stage only when ripe\". Right: the implementation it describes: Game DNA farming plots module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/farming-plots/module/farming-plots.js
    lines:
      - 97
      - 105
    sha256: 9db6ce0f4b45e30239cd70cd70232468ca85fee51cd94c3598e3fa6541aff142
    licence: MIT
    note: "Drawn stage from growth, days to ripen and number of stages, ripe only when growth reaches the days, and whether a seed can still ripen in time."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/farming-plots/module/farming-plots.js
    lines:
      - 108
      - 124
    sha256: 77ac6dc236ae6398756957ca8f17066b6c0bd2af2944ccbefec2f847ad229a7f
    licence: MIT
    note: "Dawn: wither crops out of season, add a growth day to watered crops in season, report growing and ripening, then dry every plot and water tilled plots if it rained."
implementations:
  - id: lucemia-game-dna-farming-plots
    variant: "Game DNA farming plots module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module with pure rule functions for stages, ripening, dawn growth and whether a tool action would change a plot. Around them it runs a tile farm with a day clock, seasons, seeded rain, a shipping bin paid overnight, a seasonal seed stall, tool animations and a bot that farms through the same inputs as the player."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/farming-plots/module/farming-plots.js
        lines:
          - 126
          - 133
        sha256: 789bebad7ac5ea3b405cc1bf5d00091b503cf849f9342ae9868e7bce039c3fa8
        licence: MIT
        note: "Checking whether tilling, watering, planting or harvesting would change a plot."
related:
  - gameplay.crafting-recipes-and-discovery
  - gameplay.grid-inventory
  - procedural.pcg-random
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

A tile map with field tiles that can be tilled. Crops are data: the seasons they grow in, days to ripen, number of drawn stages and prices. The player tills, plants, waters and harvests the tile being faced, using tools. A day clock runs through the day; sleeping or midnight ends the day and the next dawn applies growth. Rain is chosen per day from a seed.

## Reference mechanism

Farming games run on a daily rhythm: prepare soil, plant, water, wait, harvest, sell. In the Game DNA module each plot stores whether it is tilled, whether it is watered, and its crop with a growth count and a dead flag.

Growth happens once per day, at dawn. For each plot with a living crop, if the crop is not grown in the current season, it withers. Otherwise, if the plot was watered the previous day and the crop is not yet ripe, its growth increases by one; the module reports the change of drawn stage and reports ripening when growth reaches the crop's days. After that the plot dries, and if it rained for the new day every tilled plot becomes watered.

The drawn stage comes from growth. A crop is ripe only when growth reaches its days to ripen, and then shows its last stage. Before that, the stage is growth times (stages - 1) divided by days, rounded down, capped at the stage before ripe, so intermediate art is spread over the growing days.

The rules also answer whether an action would help: tilling helps on untilled plots or plots with a withered crop; watering helps a tilled, dry plot with a living crop that is not ripe; planting needs a tilled empty plot, a seed in the bag and a seed for the current season; harvesting needs a ripe or withered crop. A seed is worth planting only if it can ripen before its season ends. Produce put in the shipping bin is paid overnight, and the seed stall sells only the current season's seeds.

## Data contract

Plot: tilled, watered, crop {id, growth, dead}. Crop definition: seasons, days, stages, prices, regrowth. Day state: day, season, rain per day, clock. Actions: till, water, plant, harvest. Events: grow, ripe, wither, season change, sale. Rules are pure functions over plots and options.

## Implementation sequence

1. Store tilled, watered and crop state per field tile.
2. Define crops with seasons, days to ripen and stage counts.
3. Apply tool actions to the faced tile only when they would change it.
4. At dawn, wither out-of-season crops and grow watered in-season crops by one day.
5. Dry all plots, then water tilled plots if the new day is rainy.
6. Map growth to a drawn stage, showing the last stage only when ripe.
7. Pay shipped produce overnight and change seasons on schedule.

## Pitfalls and failure modes

Growing crops that were not watered removes the reason to water. Watering after dawn counting for the previous day double counts. Keeping crops alive across season changes breaks seasonal planning. Showing the ripe stage before the crop is ready misleads the player. Letting rain water untilled ground has no effect but can confuse if shown.

## Performance notes

Dawn loops over the plots once, which is trivial for a farm of a few hundred tiles. Drawing dominates. No timings were taken for this card.

## Test vectors

Worked from the cited rules on 14 Dec 2026. A crop with 3 days to ripen and 5 stages shows stage 0 at growth 0, stage 1 at growth 1, stage 2 at growth 2 and stage 4 when ripe at growth 3. A watered crop in season gains one growth at dawn; an unwatered one does not. A crop out of season withers at dawn even if watered. After dawn a rainy day leaves every tilled plot watered.

## Alternatives

Real-time growth independent of days. Crops that grow by elapsed real time while the player is away. Garden plots without seasons.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.

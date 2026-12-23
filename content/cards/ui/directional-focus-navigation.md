---
id: ui.directional-focus-navigation
title: "Directional focus navigation: moving through menus with a gamepad or arrow keys"
summary: When the player presses a direction, score the other buttons by where they sit on screen and move focus to the best one, with hand-set exceptions where the layout alone gives the wrong answer.
domain: ui
tags:
  - gamepad
  - keyboard
  - focus
  - menus
  - accessibility
status: draft
diagram:
  file: directional-focus-navigation.svg
  alt: "Left, a focused button with a circle growing from the middle of its right side. The circle touches a button below and to the right before it reaches a second button straight ahead, so the lower one wins with a diameter of 80 against 100. Right, the order of decisions for one press: a hand-set neighbour, then the scored search, then staying put."
references:
  - kind: code
    repo: godotengine/godot
    commit: 6b1d9928daae3867beddb1110a99468b4b09cf34
    path: "scene/gui/control.cpp"
    lines: [3412, 3530]
    sha256: 8f07e76ecbf1ce5cd5048b23c72f3f883fc29f36a88cfb7f3383db8211dab030
    licence: MIT
    note: "_get_focus_neighbor (C++) - a hand-set neighbour wins; otherwise the search starts in the nearest scroll container and works outwards."
  - kind: code
    repo: godotengine/godot
    commit: 6b1d9928daae3867beddb1110a99468b4b09cf34
    path: "scene/gui/control.cpp"
    lines: [3536, 3611]
    sha256: 94fd92f24e876b875d05d46f59d17a2f0b8ff018b19e458454ea957eaa33a933
    licence: MIT
    note: "_window_find_focus_neighbor (C++) - walks the interface tree, skips hidden and unfocusable controls, scores the rest and settles ties by alignment."
  - kind: code
    repo: godotengine/godot
    commit: 6b1d9928daae3867beddb1110a99468b4b09cf34
    path: "scene/gui/control.cpp"
    lines: [3655, 3730]
    sha256: ff9717d89d2a6105451f99aadf00588499ba525bcd59da7708d9dddc866c0c8a
    licence: MIT
    note: "The balloon strategy (C++) - scores a candidate by the smallest circle that touches both it and the middle of the focused side."
  - kind: code
    repo: bevyengine/bevy
    commit: 83c7de065a30d15dda51580fd612bd0f498b825a
    path: "crates/bevy_input_focus/src/navigator.rs"
    lines: [70, 138]
    sha256: 296d3196ec313abf3681677b4c974461aea80cdfe2982eb11c7dd3e986d31a64
    licence: MIT OR Apache-2.0
    note: "score_candidate (Rust) - the edge-distance rule: a direction test, an overlap test, and distance with a penalty for being out of line."
  - kind: code
    repo: bevyengine/bevy
    commit: 83c7de065a30d15dda51580fd612bd0f498b825a
    path: "crates/bevy_input_focus/src/directional_navigation.rs"
    lines: [94, 173]
    sha256: 2f0494abdbbf5cfe89f21718d6837706d3bf60450b3c73c13c87e72cd948f958
    licence: MIT OR Apache-2.0
    note: "AutoNavigationConfig and NavNeighbor (Rust) - the settings with their defaults, and the three states a neighbour can have: automatic, blocked or set."
  - kind: code
    repo: bevyengine/bevy
    commit: 83c7de065a30d15dda51580fd612bd0f498b825a
    path: "crates/bevy_ui/src/auto_directional_navigation.rs"
    lines: [163, 236]
    sha256: f613f7eeebd5d0afb54c428fdefc7dccd0a9c4325fd9802b0b429fc535ae11ee
    licence: MIT OR Apache-2.0
    note: "AutoDirectionalNavigator (Rust) - hand-set moves first, then the search over visible, non-empty items drawn by the same camera."
  - kind: code
    repo: ocornut/imgui
    commit: db0f2470f8291462873028dd98e0563fc04b6734
    path: "imgui.cpp"
    lines: [13653, 13808]
    sha256: 79b1736c875272c3013a3e3db9942770d10b8118a3f7437de1257efbc2c015bc
    licence: MIT
    note: "NavScoreItem (C++) - the box-distance rule, with its quadrant test and its order of tie-breaks."
  - kind: code
    repo: ocornut/imgui
    commit: db0f2470f8291462873028dd98e0563fc04b6734
    path: "imgui.cpp"
    lines: [14439, 14461]
    sha256: e254f8bb3de341a2cdfff65ec5df8754fd045e91c4ca6cf3ba44f0458a365589
    licence: MIT
    note: "NavBiasScoringRect (C++) - scores from a remembered column or row instead of the whole focused rectangle."
  - kind: code
    repo: ocornut/imgui
    commit: db0f2470f8291462873028dd98e0563fc04b6734
    path: "imgui.cpp"
    lines: [14615, 14729]
    sha256: 759e2bcd1a601f33b88772c5bd799d20a091851a238b37b6528d5d60bf04e7ab
    licence: MIT
    note: "NavMoveRequestApplyResult (C++) - moves focus and updates the remembered position on the axis that moved."
  - kind: code
    repo: godotengine/godot
    commit: 6b1d9928daae3867beddb1110a99468b4b09cf34
    path: "doc/classes/ProjectSettings.xml"
    lines: [1240, 1244]
    sha256: 0310311187927ec072a6b1fc0ed6d8510d698d5c614825983648de4c987dd042
    licence: MIT
    note: "The auto_focus_strategy setting - names the two strategies and gives the default."
  - kind: doc
    title: "Godot Engine documentation, Keyboard/Controller Navigation and Focus"
    url: https://docs.godotengine.org/en/stable/tutorials/ui/gui_navigation.html
related:
  - ui.title-screen-and-menu-flow
  - ui.accessibility-tree-updates
  - ui.flexbox-layout-for-3d-interfaces
  - gameplay.stick-dead-zones
  - gameplay.input-rebinding
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-23
  review: unreviewed
updated: 2026-12-23
leave_alone:
  - "The layout. The search reads each button's rectangle and never moves or resizes one."
  - "Activation. Moving focus does not press the button it lands on."
---

## Inputs and assumptions

Focus means the one button, slider or slot that will react when the player presses confirm. This card covers how focus moves when the player presses a direction instead of pointing.

The search needs a list of items that can take focus, each with an id and its final rectangle on screen, after layout, scrolling and scaling. It also needs the current item and a direction. Rectangles here are written as left, top, width, height, with y growing downwards.

One screen is one list. If a dialog is open over a menu, only the dialog's items belong in it.

## Reference mechanism

All three libraries cited here work in the same order. Filter out items that are hidden, empty or unable to take focus, give each remaining one a score for the pressed direction, and move to the best. If nothing qualifies, focus stays put, unless the menu wraps round. They differ mainly in the score.

**Balloon (Godot's newer strategy).** Start at the middle of the focused item's side that faces the pressed direction. Imagine a balloon held at that point and inflating in that direction. The first item it touches wins. The balloon is a circle passing through the start point, so its size can be worked out without a simulation. If h is the step from the start to the point of contact, the diameter is the squared length of h divided by the part of h that lies along the direction. Godot takes each side of the candidate, finds where a circle would first meet that line, limits the result to the ends of the side, and scores it as one over the diameter. Distance and alignment come out of one number, with no weights to tune.

**Edge distance (Bevy).** Drop anything whose centre is not at least slightly in the pressed direction. Measure the gap between the two rectangles, then add a penalty for being out of line: twice the gap, times one minus the cosine of the angle between the direction and the line joining the centres. An optional overlap setting demands that the two share part of a row or column.

**Box distance (Dear ImGui).** Measure the horizontal and vertical gaps separately. When both are non-zero, squash the horizontal one to about 1, so the nearest row wins whatever its sideways offset. Each candidate then belongs to exactly one of the four directions. Ties go to the closer centre, then to drawing order.

Dear ImGui adds a memory. It keeps a preferred column and row for the window. Moving vertically scores from the remembered column rather than the focused item's full width, and only the vertical position is updated afterwards. Moving down onto a wide button and back up therefore returns to the column you came from.

No score fits every screen, so Godot and Bevy check for a hand-set neighbour first. In Bevy each direction can be automatic, blocked, or set to a chosen item.

## Data contract

Per item: id, rectangle, whether it can take focus now, and an optional entry for each direction that is automatic, blocked, or the id of another item. Per screen: the item that gets focus when it opens, the item to return to when a dialog closes, and, if column memory is used, one preferred x and one preferred y.

A move returns the new id or nothing. Nothing is a normal result: it is what a player should get at the edge of a menu that does not wrap.

## Implementation sequence

1. Give one item focus when a screen opens. Godot's documentation warns that otherwise direction presses do nothing.
2. Turn the stick or D-pad into single presses, with a dead zone and a delay before repeating.
3. If the current item has a hand-set entry for that direction, use it or stop.
4. Collect the visible, enabled items of the top layer.
5. Score each one from the current rectangle and keep the lowest diameter or distance.
6. Settle exact ties by alignment with the direction, then by a fixed order.
7. Move focus, scroll the item into view, draw a clear highlight and tell the screen reader.
8. For every screen, run all four directions from every item and list any item that cannot be reached.
9. Add hand-set entries only for the moves that come out wrong.

## Pitfalls and failure modes

**Wide items lose the player's column.** Take three buttons above one wide button. With the balloon rule, going down from the left or right button and then up lands on the middle one both times. A remembered column returns to where the player started.

**A generous direction test accepts far-off items.** At its default overlap of 0, Bevy's rule accepts items that share no row at all. In the test vectors, Right can land on an item 460 units further down if it is the only one left, under the balloon rule too. Set a maximum distance or a widest angle if that feels wrong.

**A strict test leaves gaps.** Asking for half overlap on the ten-item layout below cut the available moves from 36 to 26. Every item could still be reached.

**Rules made for rows struggle with scattered layouts.** A port of the box-distance score, without its remembered position, could not reach one of the ten items at all. It was written for windows laid out in lines, where it gave the right answer for every move in a 10 by 10 grid. So did the other two.

**Moves are not always reversible.** Under the balloon rule, 10 of the 36 moves on that layout were not undone by pressing the opposite direction. Some of this is unavoidable when sizes differ; hand-set pairs fix the ones that matter.

**Layers leak.** Bevy's documentation says its automatic search ignores drawing order and can jump from a popup to the menu behind it.

**Focus can vanish.** When the focused item is hidden, disabled or deleted, pick a new one at once.

**A scroll area hides candidates.** Godot searches inside the nearest scroll container before looking outside it, and skips items that are scrolled out of view unless that container follows focus.

**A setting may still hold the old rule.** In the Godot release cited, the setting that picks the strategy defaults to the older one, while its description says that one should not be used for new projects. Check the value before judging the results.

## Performance notes

One press costs one pass over the items on screen, and nothing runs between presses. A plain JavaScript version of the balloon rule took between 25 and 70 microseconds per press with 100 items, in two runs on one busy Mac; that is not a benchmark. Finding every item's four neighbours in advance grows with the square of the item count and goes stale when the layout changes, so it suits tests and fixed screens.

## Test vectors

Computed on 23 Dec 2026 with separate JavaScript versions of the three scores. The libraries themselves were not run.

Focused item (100, 100, 100, 40), pressing Right. Balloon values are diameters.

| Candidate | Balloon | Edge distance | Edge distance, half overlap | Box distance |
| --- | --- | --- | --- | --- |
| Straight ahead (300, 100, 100, 40) | 100 | 100 | 100 | 100 |
| Near, one row down (210, 160, 100, 40) | 80 | 27.82 | rejected | rejected |
| Slightly lower (300, 130, 100, 40) | 101 | 102.21 | rejected | rejected |
| Far below (201, 600, 100, 40) | 2382.19 | 1197.84 | rejected | rejected |

With only the first two present, the balloon and plain edge distance choose the lower item; the other two columns choose the one straight ahead.

Ten items: Tent (34, 62, 96, 70), Map (176, 50, 70, 44), Bag (300, 66, 110, 40), Fire (150, 140, 84, 60), Cook (286, 150, 60, 60), Radio (376, 140, 56, 84), Dog (40, 190, 70, 50), Boots (150, 250, 110, 36), Rest (300, 262, 130, 56), Log (36, 290, 76, 36).

- Balloon, from Tent: Right, Down, Right, Right, Down, Left, Left, Up, Up visits Map, Fire, Cook, Radio, Rest, Boots, Log, Dog, Tent.
- Right from Tent: balloon Map, edge distance Fire, box distance Bag.
- Balloon diameters for Right from Fire: Cook 52, Bag 128.06, Radio 142, Rest 184.

Column memory, with buttons at (0, 0, 100, 40), (120, 0, 100, 40), (240, 0, 100, 40) and a wide one at (0, 60, 340, 40): Down then Up from the third button gives the second with the balloon rule, and the third with box distance and a remembered x of 290.

## Alternatives

Hand-set links for every item give full control and suit small fixed menus, but someone has to update them whenever the layout changes. Row and column indices are simpler for a true grid such as an inventory. Next and previous order, as with a Tab key, reaches everything with two buttons. Shoulder buttons that switch tabs shorten long trips. A stick-driven pointer works on any layout, such as a large map, at the cost of speed and precision. A radial menu maps the stick's angle straight to a choice.

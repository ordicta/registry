---
id: gameplay.stick-dead-zones
title: Radial thumbstick dead zone with rescaling
summary: Read the stick as one 2D vector, ignore it inside a small circle, clamp it to length 1, and stretch the rest so output grows smoothly from 0 at the dead-zone edge to 1 at full tilt, keeping the direction.
domain: gameplay
tags:
  - input
  - gamepad
  - thumbstick
  - dead-zone
  - game-feel
status: draft
diagram:
  file: stick-dead-zones.svg
  alt: "Three square plots of the stick's range, each a unit circle. Left, an axial dead zone: a plus-shaped band along both axes is greyed out, so diagonal input near the axes snaps to the axis. Middle, a radial dead zone without rescaling: a small grey circle in the centre, but output jumps from 0 to 0.2 at its edge. Right, the radial dead zone with rescaling: the same circle, with output rising from 0 at its edge to 1 at the rim. Below, a graph of output length against input length for the plain radial and rescaled cases with a dead zone of 0.2. Right, the steps of Godot's Input.get_vector."
demo:
  id: deadzone
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: core/input/input.cpp
    lines:
      - 586
      - 610
    sha256: 746d580b9679d4109f282d26ab8e0cd9200c5128b9956929eebf4dd182a08687
    licence: MIT
    note: get_vector - build the vector from four actions' raw strengths, default the dead zone to the average of their dead zones, then return zero inside it, normalise above length 1, and otherwise scale the vector so its length maps from the dead zone..1 to 0..1.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: core/input/input.cpp
    lines:
      - 582
      - 584
    sha256: acea7d3013a813e7c25b90b0dd5a9d41cf0b6e79ad3393929a33b69c55e7a70b
    licence: MIT
    note: get_axis, the one-axis counterpart - positive action strength minus negative action strength, using each action's own (already dead-zoned) strength rather than a shared circle.
  - kind: doc
    title: Josh Sutphin, Doing Thumbstick Dead Zones Right (2013)
    url: https://www.gamedeveloper.com/business/doing-thumbstick-dead-zones-right
  - kind: doc
    title: Godot Engine documentation, Controllers, gamepads, and joysticks
    url: https://docs.godotengine.org/en/stable/tutorials/inputs/controllers_gamepads_joysticks.html
  - kind: doc
    title: Godot Engine documentation, Input class reference
    url: https://docs.godotengine.org/en/stable/classes/class_input.html
related:
  - gameplay.input-rebinding
  - gameplay.platformer-game-feel
  - camera.third-person-camera
  - animation.blend-space-2d
  - animation.critically-damped-spring
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

An analogue thumbstick reports two numbers from -1 to 1. A worn or cheap stick rarely rests at exactly (0, 0), so without a dead zone the character creeps or the camera drifts when nobody touches the pad. The dead zone is the region near the centre where input is ignored. Many sticks also report corners slightly beyond length 1, so diagonal movement would be faster than straight movement. The input here is the raw stick vector (or, in Godot, four directional actions combined) and a dead-zone radius, usually somewhere around 0.1 to 0.25.

## Reference mechanism

Josh Sutphin's widely shared 2013 article describes the common mistakes. An axial dead zone zeroes x and y separately when each is small; it snaps sweeping motions to the four main directions, which feels wrong in a shooter. A radial dead zone tests the length of the whole vector instead, which keeps the direction smooth, but output then jumps from 0 to the dead-zone size the moment it leaves the circle, so fine aiming near the centre is lost. The fix is to rescale: map lengths from the dead-zone radius to 1 onto 0 to 1.

Godot's Input.get_vector does exactly that. It builds the vector from the raw strengths of four actions (positive action minus negative action on each axis, for example right minus left and down minus up), so keyboard keys and sticks go through the same path. If no dead zone is passed it uses the average of the four actions' dead zones. Then: if the length is at or below the dead zone, return zero; if it is above 1, return the vector divided by its length; otherwise multiply the vector by the inverse-lerp of the length from the dead zone to 1, divided by the length. The direction never changes, and the length rises from 0 at the circle's edge to 1 at full tilt.

Godot's get_axis, for a single axis, simply subtracts the negative action's strength from the positive one, using each action's own dead zone.

## Data contract

In: x and y in -1..1 (or four action strengths in 0..1) and a dead zone d in 0..1. Out: a 2D vector of length 0 (inside the dead zone) or in (0, 1], same direction as the input. Length out = (length in - d) / (1 - d) for d < length in <= 1.

## Implementation sequence

1. Read both axes of the stick together, never one at a time.
2. Compute the length of the vector.
3. If the length is at or below d, output (0, 0).
4. If the length is above 1, output the vector divided by its length.
5. Otherwise output the vector times ((length - d) / (1 - d)) / length.
6. Apply any response curve (for example squaring the length for finer aim) after this step, to the length only.
7. Let players adjust d in the options menu, since worn controllers need more.

## Pitfalls and failure modes

Applying dead zones per axis first and then the radial one double-filters the input and brings back snapping. With a dead zone of 1 the rescale divides by zero; keep d below 1. Feeding the result into a separate per-axis dead zone in movement code makes small diagonal pushes vanish. Some sticks have a square or octagonal gate and report (1, 1) at the corners, so without the length clamp diagonals are about 41 percent faster. A rescaled radial zone cannot fix a stick whose rest position is off-centre by more than d. Digital keys produce (1, 1) for two keys held, which the clamp turns into a unit diagonal, matching the stick. For menus that need clean up, down, left and right, a separate cardinal snap is better than an axial dead zone on gameplay input.

## Performance notes

One square root and a few multiplies per stick per frame; there is nothing to optimise. No timings were taken for this card.

## Test vectors

JavaScript port of the cited get_vector lines, run on 15 Dec 2026, with dead zone 0.2. (0.1, 0.1), length 0.141, gives (0, 0). (0.19, 0.05) gives (0, 0). (0.25, 0) gives (0.0625, 0). (0.6, 0) gives (0.5, 0). (0.3, 0.4), length 0.5, gives (0.225, 0.3), length 0.375 in the same direction. (1, 1) gives (0.7071, 0.7071).

## Alternatives

A scaled radial dead zone plus an outer dead zone (treat anything above about 0.95 as full tilt) for sticks that never quite reach 1. Per-axis dead zones on purpose for menus, 2D grids or games that want strong snapping to the main directions. Hysteresis (a larger threshold to start moving than to keep moving) to stop flicker at the edge. Calibration that records each player's rest position and subtracts it.

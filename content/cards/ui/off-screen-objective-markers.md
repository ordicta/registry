---
id: ui.off-screen-objective-markers
title: "Off-screen objective markers: arrows pinned to the screen edge"
summary: Keep a marker over a goal while it is in view, and slide it to the edge of the screen with an arrow when it is not, including when the goal is behind the camera.
domain: ui
tags:
  - hud
  - waypoint
  - objective
  - navigation
  - projection
status: draft
diagram:
  file: off-screen-objective-markers.svg
  alt: "Left, a screen with a dashed safe area inside it. One goal in view has a diamond over it. Lines run from the screen centre towards two goals outside the screen, and an arrow sits where each line crosses the dashed border. A third goal is behind the camera: its raw projection falls at lower left, marked with a cross, and the corrected arrow sits on the opposite side at upper right. Right, the steps for each marker."
references:
  - kind: code
    repo: Hexloot-Games/hud-Indicator
    commit: 53c8b7b9e9d94cda28a4b4486efdbaaf61493735
    path: "Assets/HUD Indicator/Scripts/IndicatorMath.cs"
    lines: [29, 91]
    sha256: cc9e9b94462654d7bacaf01f1107bf4071aa77702c8a4d64cdefb35731f28076
    licence: MIT
    note: "Inset, IsOnScreen, ClampToEdge and ArrowAngle (C#) - the safe area, the in-view test, the edge position and the arrow's rotation."
  - kind: code
    repo: Hexloot-Games/hud-Indicator
    commit: 53c8b7b9e9d94cda28a4b4486efdbaaf61493735
    path: "Assets/HUD Indicator/Scripts/IndicatorView.cs"
    lines: [66, 157]
    sha256: 719a295f2344bf90997abaf7865e595232800f43db247b72159d4d584f86e930
    licence: MIT
    note: "Tick, DrawOnScreen and DrawOffScreen (C#) - the per-frame choice between a marker on the goal and an arrow at the edge."
  - kind: code
    repo: godotengine/godot-demo-projects
    commit: 64e8cd6dd1495acf1dfa1461d632b9b18abeab0e
    path: "3d/waypoints/waypoint.gd"
    lines: [29, 111]
    sha256: a0a4493dbe6dd64400828b0059b59fe8706e61414c76bf6df50f385b2d373309
    licence: MIT
    note: "_process (GDScript) - a different answer: goals behind go to the left or right edge, with height taken from the vertical angle."
  - kind: code
    repo: godotengine/godot
    commit: 6b1d9928daae3867beddb1110a99468b4b09cf34
    path: "scene/3d/camera_3d.cpp"
    lines: [486, 546]
    sha256: 0b02f742188b373fea0207bddb22d49e0d0c51cae221abec3842c398b927a0d7
    licence: MIT
    note: "safe_unproject_position (C++) - projects a point without checking that it is in front, and handles points level with the camera."
  - kind: doc
    title: "Godot Engine documentation, Camera3D"
    url: https://docs.godotengine.org/en/stable/classes/class_camera3d.html
related:
  - ui.minimap
  - ui.world-space-unit-hud
  - ui.world-space-speech-bubbles
  - gameplay.quest-log-and-objectives
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-23
  review: unreviewed
updated: 2026-12-23
leave_alone:
  - "The goal and the camera. Markers read their positions each frame and never move either one."
  - "Clicks and touches. Marker images are drawn over the game and do not catch the pointer."
---

## Inputs and assumptions

Each marker needs a world position, usually a little above the goal so the icon does not cover it. The camera supplies its position, its right, up and forward directions, and its field of view. The screen area, called the HUD rectangle here, has a width and height in interface units, which may differ from pixels.

The method assumes an ordinary perspective camera with the view centred in the rectangle. For split screen, each player's camera has its own rectangle and its own copy of every marker.

## Reference mechanism

First shrink the rectangle on every side by a margin plus half the icon size. The result is the safe area: an icon centred anywhere inside it is fully visible.

Next project the goal through the camera. If it is in front and lands inside the safe area, the marker is drawn there and the arrow is hidden.

Otherwise the marker belongs on the border. Take the direction from the centre of the safe area to the projected point. Work out how much that direction must be scaled to reach the left or right side, and how much to reach the top or bottom, and use the smaller of the two. The marker lands where the line leaves the safe area. The arrow is rotated to the same direction.

Goals behind the camera need one correction. Projection divides by the distance in front of the camera, which is negative for something behind, so the point comes out mirrored through the centre of the screen. Reversing the direction undoes this. The Unity package cited here does exactly that.

There is a shorter route to the same direction. Measure how far the goal is along the camera's right and up axes, and use those two numbers directly. The division only changed their scale and sign, so skipping it needs no correction for goals behind and has no trouble with goals level with the camera. This is the author's simplification rather than something in the cited code.

Godot's waypoint demo makes a different choice. A goal behind goes to the left or right edge, never the top or bottom because of being behind. Its height comes from the difference between the camera's vertical angle and the angle up to the goal. The marker then says "turn round" rather than "look over your head".

## Data contract

Per marker: world position, icon, colour, optional label, and whether it may show in view, at the edge, or both. Per screen area: camera, rectangle and margin. Output each frame: a position in interface units, a rotation, whether the arrow is shown, and an optional distance for the label. No state has to be kept between frames unless smoothing or a switching band is added.

Check which way is up. Unity's viewport coordinates start at the bottom left; Godot's 2D coordinates start at the top left, with y growing downwards.

## Implementation sequence

1. Update markers after the camera has moved for the frame.
2. Subtract the camera position from the goal and measure the result along right, up and forward.
3. Shrink the HUD rectangle by the margin plus half the icon.
4. If forward is positive, project the point and test it against the safe area.
5. If it passes, draw the icon at that point without an arrow.
6. If not, scale the right and up values until they touch the safe area, and draw the icon and arrow there.
7. Choose a fixed direction for a goal exactly in line behind the camera, where right and up are both zero.
8. Add the label last, on whichever side of the icon has room, and keep its text upright.

## Pitfalls and failure modes

Leaving out the correction for goals behind sends players the wrong way. With a goal 3 units right, 1 up and 10 behind, the arrow should be on the right edge; without the correction it is on the left.

Limiting x and y separately moves the marker off the true line. In the example below, a goal at upper right belongs 118 units above the middle of the right edge, and separate limits put it 249 above.

Goals almost directly behind make the arrow restless. For a goal level with the camera, 10 units behind and 1 to the right, tilting the camera from 10 degrees down to 10 degrees up carries the arrow from the bottom edge, up the right side and onto the top edge. Godot's rule avoids this, and smoothing the position along the border also helps.

The two rules can meet badly. In the Godot demo, height comes from projection until the marker reaches the side margin and from the angle after that. With its 75 degree view in a 1152 by 648 window, a goal 4 units up and 10 forward jumps down by 53 pixels as it crosses the right margin.

The demo also means to draw diagonal arrows in the corners, but it converts an eighth of a turn, 0.785 radians, to a whole number, which gives 0. Read from the code, the corner arrows therefore point straight up or down. This was not run in Godot.

A goal sitting on the border can flicker between the two styles. The Unity package tests with the icon's distance-scaled size but places edge icons at full size, so a shrunken icon also jumps inwards as it leaves the view. A slightly larger area for leaving than for returning stops the flicker.

Dividing by a tiny forward distance gives enormous coordinates. Godot's projection returns a point 100,000 pixels out when the goal is level with the camera, and it does not report that a goal is behind; that needs its own test.

Arrows pinned to the full screen can cover health bars or sit under a phone's rounded corners. The rectangle passed in should already leave those out. Several goals in one direction pile up on the same spot, so show the nearest or most important, or spread them along the edge.

## Performance notes

Each marker costs three dot products, one or two divisions and one arctangent. A plain JavaScript version handled one million markers in about 0.6 seconds, in one run on one Mac; that is not a benchmark. In practice the interface work dominates, mainly rebuilding text, so changing a distance label only when its rounded number changes is worthwhile.

## Test vectors

Computed on 23 Dec 2026 with a separate JavaScript version of the method above. Screen 1280 by 720, y down, 60 degree vertical view, margin 32, icon 40 by 40, so the safe area runs from (52, 52) to (1228, 668). The camera is at the origin looking level. Goals are given as right, up, forward; angles are anticlockwise from pointing right.

- (0, 0, 10): in view at (640, 360).
- (3, 1, 10): in view at (827.06, 297.65).
- (20, 0, 10): edge at (1228, 360), 0 degrees.
- (20, 4, 10): edge at (1228, 242.4), 11.31 degrees. Limiting each axis separately gives (1228, 110.58).
- (4, 9, 2): edge at (776.89, 52), 66.04 degrees.
- (5, 0, 0), level with the camera: edge at (1228, 360), 0 degrees.
- (3, 1, -10), behind: edge at (1228, 164), 18.43 degrees. Without the correction it is (52, 556), -161.57 degrees.
- (0, -1.7, -10), behind and low: edge at (640, 668), -90 degrees.
- (1, 0, -10) with the camera tilted 10 degrees down: (817.37, 668). Tilted 10 degrees up: (817.37, 52).

## Alternatives

A compass strip along the top shows only the horizontal direction and never flips. A ring of arrows around the centre keeps them close to where the player is looking, at the cost of covering the action. A minimap shows distance and layout as well as direction. A trail on the ground follows the real route, which an arrow does not: arrows point straight through walls. Light beams, landmarks and sound can guide without any interface, and spoken or tactile cues help players who cannot see the marker.

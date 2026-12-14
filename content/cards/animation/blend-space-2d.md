---
id: animation.blend-space-2d
title: 2D blend spaces for locomotion
summary: Place animation clips on a 2D chart (such as sideways against forward speed), cut it into triangles and play the three clips around the current point with barycentric weights, keeping walk and run cycles in step.
domain: animation
tags:
  - blending
  - locomotion
  - barycentric
  - animation-tree
  - godot
status: draft
diagram:
  file: blend-space-2d.svg
  alt: Left, a chart of sideways speed across and forward speed up, with clip points (idle, walk, run, backpedal, strafe left and right) joined into triangles. A marker for the current blend position sits inside one triangle, with lines to its three corners labelled with barycentric weights 0.1, 0.3 and 0.6. Outside the triangles a second marker snaps to the nearest edge point, shared between that edge's two ends. Below, a 1 second walk and a 0.6 second run share one 0.8 second cycle. Right, Godot's steps.
demo:
  id: blendspace
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 1c0ed854a9a9ecf52891d1bba3b2f1eea2eea886
    path: scene/animation/animation_blend_space_2d.cpp
    lines:
      - 490
      - 514
    sha256: f177a0859fa9baa58b1a1a84280a9370538d8f112beefb7d8a5733c065ba0da7
    licence: MIT
    note: _update_triangles - with automatic triangles on and at least three points, the blend points are triangulated with Godot's Delaunay2D and the triangles stored.
  - kind: code
    repo: godotengine/godot
    commit: 1c0ed854a9a9ecf52891d1bba3b2f1eea2eea886
    path: scene/animation/animation_blend_space_2d.cpp
    lines:
      - 550
      - 593
    sha256: 70acf60a8e757984f2cbaa11ce31f69c7db1e58f70b7448855590fe13a723c3a
    licence: MIT
    note: _blend_triangle - exact hits on a corner give weight 1; otherwise barycentric weights from dot products of the two edge vectors and the offset to the point, with a fallback to the first corner for a degenerate triangle.
  - kind: code
    repo: godotengine/godot
    commit: 1c0ed854a9a9ecf52891d1bba3b2f1eea2eea886
    path: scene/animation/animation_blend_space_2d.cpp
    lines:
      - 648
      - 713
    sha256: f905c1f55dfb171340b9598fafd75fce0ea46c4cd19dcb45922b73b5096eeb21
    licence: MIT
    note: Choosing the triangle - the first one containing the blend position is used; outside them all, the nearest point on any edge is found and the edge's two ends share the weight by position along it. The heaviest point is the closest clip; discrete mode gives the nearest point weight 1.
  - kind: code
    repo: godotengine/godot
    commit: 1c0ed854a9a9ecf52891d1bba3b2f1eea2eea886
    path: scene/animation/animation_blend_space_2d.cpp
    lines:
      - 716
      - 765
    sha256: 2d5cacbd1a00eb26c4658822afd04092598a8a527ad0f095b9ded3aed53ed275
    licence: MIT
    note: Sync modes - in the cyclic modes every clip's time step is scaled by its own length over a target length (the weighted average of the active clips' lengths, or a fixed length), so all clips finish a cycle together; independent mode advances all clips; no-sync advances only clips with weight.
  - kind: doc
    title: Godot Engine documentation, Using AnimationTree (BlendSpace2D)
    url: https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html
related:
  - geometry.delaunay-triangulation
  - animation.inertialization
  - animation.motion-matching
  - animation.linear-blend-skinning
  - animation.quaternion-slerp
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A set of animation clips for one character, each placed at a point on a 2D chart whose axes mean something to gameplay: typically sideways speed and forward speed, so idle sits at the centre, walk and run forwards are above it, backpedal below, and strafes to the left and right. Each frame the game supplies the character's current point on that chart (its "blend position"). Clips must use the same skeleton, and cycles like walk and run should start on the same foot so they line up when mixed. Without blending the character snaps between clips; with only one-dimensional blending it cannot move diagonally convincingly.

## Reference mechanism

The chart is cut into triangles with a point at every corner, so any blend position inside the area lies in exactly one triangle. Godot's AnimationNodeBlendSpace2D builds these triangles automatically with a Delaunay triangulation (which avoids long, thin triangles) when the points change, or lets you add triangles by hand. To blend, it finds the triangle that contains the blend position and computes barycentric weights: three numbers that add up to 1 and say how close the point is to each corner (1 at that corner, 0 along the opposite edge). The three clips play at those weights and every other clip gets 0. If the position is outside all triangles, Godot finds the nearest point on any triangle edge and splits the weight between that edge's two end points by how far along the edge it is. The corner with the largest weight is reported as the "closest" clip, which a game can watch through a signal.

Blending two cycles of different lengths, such as a 1 second walk and a 0.6 second run, makes the feet slide because the clips drift out of step. Godot's cyclic sync modes fix this by giving all clips one shared cycle length, either the weighted average of the active clips' lengths or a length you set, and advancing each clip by the frame time times its own length divided by that target. Every clip then completes its cycle in the same time, so the left foot lands together in all of them. A discrete mode skips blending and plays only the nearest clip, optionally carrying the playback position over when the nearest clip changes.

## Data contract

In: N blend points, each (x, y) plus a clip, optionally triangles as index triples; blend position (x, y); blend mode (interpolated, discrete, discrete carry); sync mode. Per frame out: a weight per clip (at most three non-zero, summing to 1 inside the triangles), a time step per clip, and the index of the closest clip. Clip lengths are cached and recomputed when points change.

## Implementation sequence

1. Store points and clips; when they change, rebuild the triangles (Delaunay) if automatic triangles are on and there are at least three points.
2. Each frame, loop over triangles; on the first that contains the blend position, compute barycentric weights (with v0 = B - A, v1 = C - A, v2 = P - A, solve the 2 x 2 system from their dot products).
3. If no triangle contains it, for every triangle edge find the nearest point to the blend position, keep the nearest overall, and give the edge's end points 1 - t and t, where t is how far along the edge it is.
4. Write the three weights into the per-clip weight list; the largest marks the closest clip.
5. For cyclic sync, compute the target length (weighted average of active clip lengths, or the fixed length) and set each clip's time step to frame time x clip length / target length.
6. Sample and blend every clip with a non-zero weight (or all clips, depending on the sync mode) and pass the pose down the animation tree.

## Pitfalls and failure modes

Barycentric weights change direction abruptly where the blend position crosses a triangle edge, so a fast-changing input can still cause a visible kink; smooth the input (a critically damped spring works) rather than the weights. Long thin triangles give one clip a lot of influence far from its point; add points or arrange them on a grid. Blending a forward walk with a sideways strafe linearly can make the hips twist oddly halfway, which is why many setups add diagonal clips. Clips that do not start on the same foot cannot be fixed by sync. Point positions must be in the same units as the gameplay input, or the character's feet slide against the ground. Godot flags a blend space with an invalid point and stops blending it.

## Performance notes

Finding the triangle is a loop over all triangles, which is fine for the 5 to 20 points a locomotion set uses. The real cost is sampling the clips: at most three at a time when only weighted clips are advanced, or all of them in the sync modes that keep every clip moving. No timings were taken for this card.

## Test vectors

A JavaScript port of the cited Godot _blend_triangle and outside-triangle edge rule, run on 14 Dec 2026. Triangle (0, 0), (1, 0), (0, 1) at (0.25, 0.25): weights 0.5, 0.25, 0.25. Idle at (0, 0), walk forward at (0, 1), strafe right at (1, 0), blend position (0.6, 0.3): weights 0.1, 0.3, 0.6. Position (1, 1), outside triangle (0, 0), (1, 0), (0, 1): nearest edge point (0.5, 0.5), weights 0, 0.5, 0.5. Cyclic sync with a 1.0 s walk and a 0.6 s run at weights 0.5 and 0.5: target length 0.8 s; the walk advances 1.25 times as fast and the run 0.75 times as fast as real time.

## Alternatives

A 1D blend space (one axis, two neighbouring clips) is enough for speed alone. Motion matching searches a large database of motion instead of blending a few clips. Procedural leg placement adjusts feet to the ground after blending. Inertialization smooths jumps when switching between whole blend spaces.

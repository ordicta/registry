---
id: animation.easing-functions
title: Easing functions for tweens
summary: Shape a tween's motion by passing its linear progress through a curve that maps 0 to 0 and 1 to 1 (polynomial, sine, exponential, back, elastic or bounce, in In, Out and InOut forms), then blend start and end by the result.
domain: animation
tags:
  - tweening
  - easing
  - interpolation
  - ui-motion
  - game-feel
status: draft
diagram:
  file: easing-functions.svg
  alt: "Left, a grid of six small graphs of eased value against time from 0 to 1, for quadratic, cubic, sine, back, elastic and bounce Out curves; each starts at 0 and ends at 1, back overshoots to about 1.1 before settling, elastic wobbles above and below 1, and bounce hits 1 four times with shrinking hops. Below, how In, Out and InOut relate: Out is In flipped, out(t) = 1 - in(1 - t), and InOut runs In for the first half and Out for the second. Right, the steps of a tween update in tween.js."
demo:
  id: easing
  animated: true
references:
  - kind: code
    repo: tweenjs/tween.js
    commit: 09f2a635d7021d4f0c6be50a182ebc5be79ee2ba
    path: src/Easing.ts
    lines:
      - 29
      - 43
    sha256: a365c33713caf7f83bc8cf860cbd9aadaedca3f9f196278ce78c7e9a69c93991
    licence: MIT
    note: The quadratic family - In squares the progress, Out is the mirrored curve, InOut runs In over the first half and Out over the second, each scaled by one half.
  - kind: code
    repo: tweenjs/tween.js
    commit: 09f2a635d7021d4f0c6be50a182ebc5be79ee2ba
    path: src/Easing.ts
    lines:
      - 184
      - 200
    sha256: 859a70ebd192dd4da567e7cc8bd388745dc9edf46f77baf8442071067187b06a
    licence: MIT
    note: Back - a cubic with an overshoot constant of 1.70158, which pulls back about 10 percent before starting (In) or overshoots about 10 percent before settling (Out); InOut uses the constant times 1.525.
  - kind: code
    repo: tweenjs/tween.js
    commit: 09f2a635d7021d4f0c6be50a182ebc5be79ee2ba
    path: src/Easing.ts
    lines:
      - 202
      - 223
    sha256: 3b8e2b1517de7c7919ff1926906055c4ddd3f683467db9ffc78d0539814d2fd9
    licence: MIT
    note: Bounce - Out is four parabolic arcs joined at 1/2.75, 2/2.75 and 2.5/2.75, each touching 1 and each lower than the last; In is Out flipped in time and value.
  - kind: code
    repo: tweenjs/tween.js
    commit: 09f2a635d7021d4f0c6be50a182ebc5be79ee2ba
    path: src/Easing.ts
    lines:
      - 225
      - 242
    sha256: 468dc4544a11927599fcf15ea333d70f9dc8416125ed55ab00b82a860ea705a5
    licence: MIT
    note: generatePow - one family for any power, clamped between a tiny positive number and 10000, with In as t to the power, Out as one minus the mirrored power and InOut as the two halves.
  - kind: code
    repo: tweenjs/tween.js
    commit: 09f2a635d7021d4f0c6be50a182ebc5be79ee2ba
    path: src/Tween.ts
    lines:
      - 552
      - 579
    sha256: a66bbce36c07cc26bde523c9497d087bcc66a5bfa31fc8f6ad668e812b3652bf
    licence: MIT
    note: The update - elapsed time becomes a progress from 0 to 1 within the current repeat, a reversed tween plays it backwards, and the easing function turns it into the amount used to update the properties.
  - kind: code
    repo: tweenjs/tween.js
    commit: 09f2a635d7021d4f0c6be50a182ebc5be79ee2ba
    path: src/Tween.ts
    lines:
      - 641
      - 677
    sha256: 93e5bd2ab1174b01000f2031c02e96357da0b14bc3bdf27c441237f79276f301
    licence: MIT
    note: Applying the amount - each numeric property becomes start plus (end minus start) times the eased amount, nested objects recurse, arrays use an interpolation function, and strings such as "+10" are relative to the start.
  - kind: doc
    title: Robert Penner, Motion, Tweening, and Easing (chapter 7 of Robert Penner's Programming Macromedia Flash MX)
    url: https://robertpenner.com/easing/penner_chapter7_tweening.pdf
  - kind: doc
    title: Robert Penner's Easing Functions
    url: https://robertpenner.com/easing/
  - kind: doc
    title: tween.js user guide
    url: https://tweenjs.github.io/tween.js/
related:
  - animation.critically-damped-spring
  - animation.squash-and-stretch
  - animation.catmull-rom-splines
  - ui.draining-health-bars
  - camera.orbit-controls-damping
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A value or set of values to animate (a menu sliding in, a coin flying to the score, a camera moving to a new spot), a start, an end and a duration known in advance. This is a tween, short for in-betweening: everything between start and end is computed. A plain linear move starts and stops abruptly and looks mechanical. Easing shapes the speed over the move so things accelerate, decelerate, overshoot or bounce. When the target keeps changing every frame, a spring or smoothing filter (see the critically damped spring card) is usually a better fit than a tween.

## Reference mechanism

Robert Penner's easing equations, published in his 2002 Flash book chapter and copied into nearly every animation library since, are the standard set. tween.js keeps them in one small module and shows the whole pipeline.

An easing function takes the linear progress t from 0 to 1 and returns an eased amount that is 0 at t = 0 and 1 at t = 1, and may go outside 0 to 1 in between. Each family comes in three forms. In starts slowly and speeds up. Out is the mirror image, fast at first and slowing into the end; it equals 1 minus In of (1 minus t). InOut runs In for the first half and Out for the second, both squeezed into half the time and half the range, so it is slow at both ends.

The families differ by curve. Quadratic, cubic, quartic and quintic are powers of t, from gentle to sharp; generatePow lets you pick any power. Sinusoidal follows a quarter of a sine wave, softer than quadratic. Exponential uses powers of 2 and 1024 for a very fast or very slow end, with special cases so it hits exactly 0 and 1. Circular follows a quarter circle. Back is a cubic with an overshoot constant of 1.70158 that dips about 10 percent below the start (In) or overshoots about 10 percent past the end (Out). Elastic multiplies a sine wave by an exponential decay, like a plucked spring. Bounce is made of four joined parabolic arcs that each touch the end value, like a ball dropping onto the floor.

The tween update turns time into progress: elapsed time since the start, modulo the duration plus any repeat delay, divided by the duration and capped at 1. A reversed tween uses 1 minus that progress. The easing function turns progress into the amount, and every numeric property is set to start plus (end minus start) times the amount. Nested objects are handled recursively, arrays of waypoints go through an interpolation function, and a string end value such as "+10" is read as relative to the start.

## Data contract

Easing: (t in 0..1) returns amount, with ease(0) = 0 and ease(1) = 1; the amount may leave 0..1 for back and elastic. Tween: object, start values, end values, duration in milliseconds, optional delay, repeat, yoyo and reverse, and an easing function (default linear). Output per update: the object's properties written in place, plus callbacks on start, update and completion.

## Implementation sequence

1. Store start values when the tween starts, not when it is created, so it begins from wherever the object is at that moment.
2. Each frame, compute elapsed time since the start and divide by the duration, capped at 1.
3. If reversed, use 1 minus the progress.
4. Pass the progress through the easing function.
5. For each property, write start + (end - start) times the eased amount.
6. When progress reaches 1, write the exact end value, then handle repeats, yoyo and completion callbacks.
7. Pick In for things leaving the screen, Out for things arriving, InOut for things moving between two resting places.
8. Keep durations short for UI (often a few hundred milliseconds) and test on the slowest device you support.

## Pitfalls and failure modes

Back and elastic go below 0 and above 1, so a value that must stay in range (opacity, a colour channel, a volume, a health bar fill) needs clamping, or it flashes or goes negative. Starting a new tween on a property that is still mid-tween from another one makes them fight; stop the old one or chain them. Restarting a tween from its stored start every time the target changes causes visible jumps; for moving targets use a spring instead. Exponential In is special-cased to 0 at t = 0 but is about 0.001 for any t just above 0, a tiny jump that only shows on very large ranges. Driving tweens from frame counts instead of time makes them run slower on low frame rates. Easing an angle from 350 to 10 degrees goes the long way round unless you pick the shorter direction first. InOut curves have their highest speed in the middle, which can read as a lurch with strong powers; quintic InOut moves very little in the first fifth.

## Performance notes

Each easing call is a handful of arithmetic operations, so thousands of tweens per frame are cheap. The cost of a tween library is in walking property objects and running callbacks; for large crowds of the same animation, store progress in an array and evaluate the easing in a tight loop or in a shader. No timings were taken for this card.

## Test vectors

Run on 15 Dec 2026 with the cited Easing module at the pinned commit (compiled with TypeScript, Node). Quadratic.Out(0.5) = 0.75, Quadratic.InOut(0.25) = 0.125, Cubic.In(0.5) = 0.125. Back.Out peaks at 1.1000 near t = 0.5801, and Back.In dips to -0.1000 near t = 0.4199. Bounce.Out(1 / 2.75) = 1 (the first landing) and Bounce.Out(0.5) = 0.765625. Exponential.Out(0.5) = 0.96875; Exponential.In(0) = 0 while Exponential.In(0.0001) = 0.000977. Elastic.Out(0.2) = 1.25. generatePow(2.5).Out(0.5) = 0.8232. Every In, Out and InOut of the quadratic, cubic, quartic, quintic, sinusoidal, exponential, circular, elastic, back and bounce families returns exactly 0 at t = 0 and 1 at t = 1.

## Alternatives

Cubic Bezier curves with two control points, as CSS transitions use, which let designers draw any ease. Critically damped springs, which follow a moving target smoothly and need no duration. Hand-authored animation curves in an editor for one-off motion. Step easing (hold, then jump) for deliberately mechanical or retro motion.

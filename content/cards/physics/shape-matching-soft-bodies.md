---
id: physics.shape-matching-soft-bodies
title: Shape matching for soft bodies without a mesh
summary: Make a cloud of particles behave like a squishy object by finding, every step, the rotation that best lines its rest shape up with where the particles are now, then pulling each particle part of the way towards its matched rest position.
domain: physics
tags:
  - soft-body
  - shape-matching
  - position-based-dynamics
  - polar-decomposition
  - deformation
status: draft
diagram:
  file: shape-matching-soft-bodies.svg
  alt: "Left, three groups of nine particles in a row: the rest shape as a 3 by 3 grid, the particles after a hit, scattered and skewed, and the goals, the rest shape rotated by the best-fit rotation and placed on the current centre, drawn as hollow circles with arrows from each particle to its goal. Below, the formulas for the centre, the matrix A, the rotation R, the goals and the correction. Right, the steps of the PositionBasedDynamics shape matching solve."
demo:
  id: shapematch
  animated: true
references:
  - kind: code
    repo: InteractiveComputerGraphics/PositionBasedDynamics
    commit: 10a70bc146a97873dc3c8fef372f5217e010542e
    path: PositionBasedDynamics/PositionBasedDynamics.cpp
    lines:
      - 481
      - 498
    sha256: bb6f5ba08b6b5aded40da460983dd85ff4ae0227e27cc98b8cdea27e26682a76
    licence: MIT
    note: Setup - the rest centre of mass, with each particle weighted by 1 / (inverse mass + a small epsilon) so fixed particles do not divide by zero.
  - kind: code
    repo: InteractiveComputerGraphics/PositionBasedDynamics
    commit: 10a70bc146a97873dc3c8fef372f5217e010542e
    path: PositionBasedDynamics/PositionBasedDynamics.cpp
    lines:
      - 501
      - 558
    sha256: 0956d5f7e8e761af6ed9f7f746dda35056cfd5c175d8fc8b11b6c30d8b75e48f
    licence: MIT
    note: Solve - current centre of mass, the 3 x 3 matrix A summed from mass-weighted current offsets times rest offsets, its rotation part by polar decomposition (or A itself when stretching is allowed), goals = centre + R x rest offset, corrections = (goal - position) x stiffness.
  - kind: code
    repo: InteractiveComputerGraphics/PositionBasedDynamics
    commit: 10a70bc146a97873dc3c8fef372f5217e010542e
    path: PositionBasedDynamics/MathFunctions.cpp
    lines:
      - 181
      - 254
    sha256: 5ac604987675214a86debf01813fc2e0fecc39e7401b27e6bb17682424af61e8
    licence: MIT
    note: Rotation extraction - iterate M = (scaled M + inverse transpose of scaled M) / 2 until it stops changing, with a fix-up when M is singular (flat or collapsed clusters).
  - kind: code
    repo: InteractiveComputerGraphics/PositionBasedDynamics
    commit: 10a70bc146a97873dc3c8fef372f5217e010542e
    path: Simulation/Constraints.cpp
    lines:
      - 2003
      - 2028
    sha256: 5bd33b558c48317d9190c275fda6d3a8011b34e47cc5846bda1712826abdc2ad
    licence: MIT
    note: Applying it - each cluster's correction is divided by the number of clusters the particle belongs to before it is added, and fixed particles are skipped.
  - kind: code
    repo: InteractiveComputerGraphics/PositionBasedDynamics
    commit: 10a70bc146a97873dc3c8fef372f5217e010542e
    path: Simulation/SimulationModel.cpp
    lines:
      - 1311
      - 1325
    sha256: 28053266568602165aec4fe09a7252d63ab544184cd4ba266fac8791453b0a73
    licence: MIT
    note: Clusters - for a tetrahedral model, one shape-matching cluster per tetrahedron, with each vertex's cluster count taken from the number of tetrahedra around it.
  - kind: doc
    title: Matthias Müller, Bruno Heidelberger, Matthias Teschner and Markus Gross, Meshless Deformations Based on Shape Matching (SIGGRAPH 2005)
    url: https://matthias-research.github.io/pages/publications/MeshlessDeformations_SIG05.pdf
related:
  - physics.xpbd-distance-constraints
  - physics.contact-solver
  - physics.mesh-fracture
  - animation.verlet-secondary-motion
  - physics.island-sleeping
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Jelly, rubber props, wobbly creatures and squashable pickups need an object that deforms when hit and springs back to its shape. Finite element methods do this accurately but need a volume mesh and careful solvers; springs between particles are cheap but sag and can tangle. Shape matching, from Müller, Heidelberger, Teschner and Gross's 2005 paper, needs only a set of particles and their rest positions. Inputs: rest positions x0, current positions x (after the usual integration step with gravity and velocities), inverse masses (0 for pinned particles), a stiffness between 0 and 1, and optionally a split into overlapping clusters for more freedom of movement.

## Reference mechanism

The idea is to ask: what rigid motion of the rest shape best fits where the particles are now? The best translation is simple: move the rest centre of mass onto the current centre of mass. For the rotation, the cited PositionBasedDynamics library (MIT) builds a 3 x 3 matrix A by summing, over all particles, the mass-weighted current offset from the centre times the rest offset from the rest centre (an outer product). A describes the best linear map from the rest shape to the current shape. Its rotation part R, found by polar decomposition (splitting a matrix into a rotation times a stretch), is the best-fitting rotation, which is what the paper derives.

Each particle's goal is the current centre plus R times its rest offset. The correction moves the particle part of the way there: (goal - x) x stiffness. Stiffness 1 snaps straight to the rigid fit; lower values give a softer, wobblier object. Because goals are positions computed from the rest shape rather than forces, the paper shows the method stays stable for any time step, which is why it suits games. If stretching is allowed, the library uses A itself instead of R, letting the object shear and scale as well (the paper calls this the linear mode and also adds a quadratic mode for twisting and bending).

The library's rotation extraction is an iteration: it repeatedly averages the matrix (scaled by a factor computed from its norms) with the inverse of its transpose, which converges to the closest rotation. When the matrix is singular, for example when all particles of a cluster lie in a plane, it rebuilds the missing direction from a cross product of the other two before continuing. Each particle's mass weight is 1 / (inverse mass + 1e-6), so pinned particles count as very heavy rather than causing a division by zero.

One cluster for the whole object can only rotate and squash as a whole. For more freedom the paper splits the object into overlapping clusters. The library's tetrahedral model makes one cluster per tetrahedron and, when applying corrections, divides each cluster's push on a vertex by the number of clusters that vertex belongs to, so shared vertices are not pushed several times over.

## Data contract

Per cluster: particle indices, rest positions x0[i], weights w[i] = 1 / (invMass[i] + eps), rest centre c0. Per step: c = weighted mean of x; A = sum of w[i] (x[i] - c)(x0[i] - c0)^T; R = rotation part of A (or A for stretch); goal[i] = c + R (x0[i] - c0); corr[i] = (goal[i] - x[i]) x stiffness; x[i] += corr[i] / clusterCount[i] for particles with nonzero inverse mass.

## Implementation sequence

1. Store rest positions and compute the rest centre of mass once per cluster.
2. Integrate velocities and positions as usual (gravity, damping).
3. For each cluster, compute the current centre and the matrix A.
4. Extract the rotation from A by polar decomposition; handle the singular case.
5. Compute goals and add stiffness-scaled corrections, divided by each particle's cluster count.
6. Run collisions and any other constraints; update velocities from the position change.

## Pitfalls and failure modes

A single cluster cannot bend: a long object made of one cluster stays straight and only wobbles as a whole, so use several overlapping clusters. Particles all in a line or a plane make A singular, so the rotation is ambiguous; the cited code repairs the plane case and returns the identity when two or more directions are missing. If the object is turned inside out, a plain polar decomposition can return a reflection instead of a rotation and the shape mirrors itself. Stiffness acts per solver iteration, so the same value feels stiffer with more iterations or smaller time steps. Overlapping clusters without the division by cluster count overshoot and jitter.

## Performance notes

Per cluster per step: two passes over its particles plus one 3 x 3 polar decomposition, which takes a few iterations. The cost is linear in the number of particles and does not need a mesh, a matrix solve or neighbour searches. No timings were taken for this card.

## Test vectors

JavaScript port of the cited solve and polar decomposition, run on 15 Dec 2026, for one cluster of four particles of equal mass at rest positions (0, 0, 0), (1, 0, 0), (0, 1, 0) and (0, 0, 1). Current positions are the rest shape turned 90 degrees about z and moved 2 along x: (2, 0, 0), (2, 1, 0), (1, 0, 0), (2, 0, 1). The rotation found is exactly [[0, -1, 0], [1, 0, 0], [0, 0, 1]], the current centre is (1.75, 0.25, 0.25) and every correction is 0. Moving the third particle to (1.4, 0, 0) shifts the centre to (1.85, 0.25, 0.25) and tilts the fitted rotation slightly (first row about (-0.1041, -0.9891, -0.1041)); with stiffness 1 the goal for that particle is about (1.1602, -0.0754, -0.0754), so its correction is about (-0.2398, -0.0754, -0.0754), and the other three particles are nudged by up to about 0.15 to share the fit. With stiffness 0.5 every correction halves.

## Alternatives

Distance constraints or XPBD springs between particles for cloth, ropes and loose structures. Finite element methods on tetrahedral meshes for accurate material behaviour. Position-based strain or volume constraints on tetrahedra, which the same library also implements. Rigid bodies with a visual wobble added in a shader when the object only needs to look soft. Lattice or cage deformers that drive a detailed mesh from a coarse simulated grid.

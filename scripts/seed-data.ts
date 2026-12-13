
export const SEED = "open-source-survey-2026-12-13";
export const ORV = "orvydra-research-2026-12-13";
export const cards = [
{ id: "voxels.dda-grid-traversal", title: "Grid ray traversal (DDA)", domain: "voxels", tags: ["ray-tracing","grid","traversal"], seed: ORV,
  summary: "Step a ray through a uniform voxel grid one cell at a time, always crossing the nearest cell boundary next.",
  refs: [["naadf","^bool shootRay\\(int3","+40","MIT","Integer-origin ray stepping over a hierarchical grid with a step cap."]],
  papers: [["A Fast Voxel Traversal Algorithm for Ray Tracing (Amanatides and Woo, 1987)","https://www.eecs.yorku.ca/~amana/research/grid.pdf"]],
  related: ["voxels.distance-field-skipping","voxels.sparse-brick-map"],
  s: { inputs: "A ray origin and direction in grid units. Cells are unit cubes. The direction may have zero components.", mechanism: "For each axis keep tMax, the ray distance to the next cell boundary on that axis, and tDelta, the distance between boundaries (1/|dir|). Each step picks the axis with the smallest tMax, moves the cell index by the sign of the direction on that axis, and adds tDelta to that tMax. The visit order is exact: no cell the ray passes through is skipped.", contract: "In: origin (float3), dir (float3, non-zero length), max steps. Out: first solid cell index, hit distance t, and the face normal (the axis last stepped, negated sign).", steps: "1. Compute the starting cell with floor().\n2. Set step = sign(dir), tDelta = 1/abs(dir) (infinity for zero).\n3. Set tMax per axis from the fractional position to the next boundary.\n4. Loop: test the cell, pick the smallest tMax, advance, stop at a hit or the step cap.", pitfalls: "Zero direction components need infinity, not a divide-by-zero. Long rays from a float origin lose precision; NAADF splits the origin into an integer cell and a fraction for this reason. Ties between axes must be broken consistently or edges flicker.", perf: "One compare chain per step. Cost grows with distance travelled in cells, which is why sparse structures skip empty space first.", vectors: "Origin (0.5, 0.5, 0.5), direction (1, 0.5, 0), cells visited: (0,0,0), (1,0,0), (1,1,0), (2,1,0), (3,1,0). The step from (1,0,0) to (1,1,0) happens at t = 1.0.", alts: "Use a sparse hierarchy (octree, 64-tree, brick map) when most of the grid is empty. Use a distance field when you can afford to store one." } },

{ id: "voxels.sparse-voxel-octree-traversal", title: "Sparse voxel octree ray casting", domain: "voxels", tags: ["octree","svo","ray-tracing","gpu"], seed: ORV,
  summary: "Cast rays through an octree that only stores occupied children, using a small stack to pop back up after a miss.",
  refs: [["svo","^bool Octree_RayMarchLeaf\\(vec3 o, vec3 d, out vec3 o_pos, out vec3 o_color, out vec3 o_normal, out uint o_iter\\)","+60","MIT","GLSL port of the Laine and Karras traversal with a per-scale parent stack."]],
  papers: [["Efficient Sparse Voxel Octrees, NVR-2010-001 (Laine and Karras, 2010)","https://users.aalto.fi/~laines9/publications/laine2010tr1_paper.pdf"]],
  related: ["voxels.wide-64-tree","voxels.dda-grid-traversal"],
  s: { inputs: "Scene normalised into a cube, commonly [1,2) so float exponent bits encode the level. Each node stores a child mask and a pointer to its packed children.", mechanism: "The ray is mirrored so all direction components are negative, which turns child order into a fixed pattern. At each node the code finds the child cell the ray is in. If that child exists it pushes the parent onto a stack indexed by scale and descends. If not it advances to the next sibling along the ray. When the ray leaves the parent it pops to the highest level whose cell the new position differs in, found from the differing bits of the position.", contract: "In: ray origin and direction inside the unit cube. Out: hit position, leaf payload (colour, normal) and iteration count. Node: 8-bit child mask plus child pointer.", steps: "1. Normalise the scene to [1,2)^3.\n2. Mirror the ray to a negative octant and record the mirror mask.\n3. Loop push, advance and pop with a stack of depth equal to the tree height.\n4. Unmirror the hit position and normal.", pitfalls: "Float precision limits depth to about 23 levels. Very thin features alias at distance without a level-of-detail cut. The mirroring trick must be undone for normals.", perf: "The paper reports results per scene on 2010 GPUs; count iterations per pixel on your own scenes rather than trusting them.", vectors: "None yet.", alts: "A 64-ary tree halves depth and uses popcount for child lookup. A DAG deduplicates repeated subtrees." } },

{ id: "voxels.wide-64-tree", title: "64-ary voxel tree (Tree64)", domain: "voxels", tags: ["tree64","sparse","ray-tracing","popcount"], seed: ORV,
  summary: "A sparse tree where each node covers 4x4x4 children with a 64-bit occupancy mask, so rays descend in fewer, wider steps.",
  refs: [["t64","private HitInfo Traversal\\(float3 origin","+90","MIT","Slang traversal of a 64-wide tree with mask tests and float-exponent scale tricks."]],
  papers: [], related: ["voxels.sparse-voxel-octree-traversal","voxels.sparse-brick-map"],
  s: { inputs: "Voxel data grouped into 4x4x4 blocks at every level. Each node holds a 64-bit population mask and the index of its first child.", mechanism: "Children are packed densely, so the slot for child i is firstChild + popcount(mask & ((1<<i)-1)). A ray inside a node checks the mask bit of its current 4x4x4 cell. Set bits descend. Clear bits advance the ray to the cell exit. Leaving the node pops to the level where the position bits change, computed from float exponents as in the octree method.", contract: "Node: 64-bit mask, 31-bit child offset, leaf flag. Ray: origin and direction normalised into the root cube.", steps: "1. Build bottom-up, packing 4x4x4 groups.\n2. Store children contiguously per node.\n3. Traverse with a small stack of node indices per level.\n4. Optionally stop early at a coarse level for distant or shadow rays.", pitfalls: "64-bit integer support in shaders varies; split into two 32-bit words where needed. Edits force repacking of a node's children.", perf: "The VoxelRT repository benchmarks this against an octree, brick map and flat grid on the author's hardware only.", vectors: "Mask 0b1011, child 3: offset = popcount(0b011) = 2.", alts: "Octree for simpler code, brick map for fast edits." } },

{ id: "voxels.sparse-brick-map", title: "Sparse brick map with masks", domain: "voxels", tags: ["brickmap","streaming","ray-tracing"], seed: ORV,
  summary: "A two-level grid: coarse sectors point at small bricks that are only allocated where there is geometry, with bit masks for fast empty tests.",
  refs: [["xbm","public uint GetBrickAddress\\(uint3 brickPos\\)","+50","MIT","Sector and brick masks, address lookup and coarse stepping."]],
  papers: [], related: ["voxels.wide-64-tree","voxels.distance-field-skipping"],
  s: { inputs: "World split into sectors of 4x4x4 bricks, each brick 4x4x4 voxels (VoxelRT layout). Empty bricks have address 0.", mechanism: "A sector stores a 64-bit mask of which bricks exist and a base address. A brick stores a 64-bit voxel mask. Rays step with DDA at sector, brick or voxel size depending on which mask bit is clear, so empty space is crossed in big jumps. Unloaded bricks raise a request so the CPU can stream them in.", contract: "Sector: allocation mask (u64), base address. Brick: voxel mask (u64) plus material ids. Request queue: brick positions needing upload.", steps: "1. Allocate bricks from a pool on edit or load.\n2. Keep masks in sync with brick contents.\n3. Hierarchical DDA: choose step size from the first clear mask level.\n4. Feed misses on unloaded bricks back to a streaming queue.", pitfalls: "Pool fragmentation after many edits. Requests must be de-duplicated per frame (the reference uses one lane per wave).", perf: "Edits are cheap because only one brick and its sector mask change.", vectors: "None yet.", alts: "Tree64 for deeper sparsity; flat grid for small worlds." } },

{ id: "voxels.distance-field-skipping", title: "Axis-aligned distance fields for empty space", domain: "voxels", tags: ["distance-field","empty-space-skipping","naadf"], seed: ORV,
  summary: "Store, per empty cell, how far a ray can safely jump in each axis direction, so traversal skips empty space in one step.",
  refs: [["naadf","^bool shootRay\\(int3","+75","MIT","Traversal loop that reads per-cell skip distances before stepping."]],
  papers: [["NAADF (Ulschmid et al., 2026), Computer Graphics Forum, CC BY 4.0","https://onlinelibrary.wiley.com/doi/full/10.1111/cgf.70413"]],
  related: ["voxels.dda-grid-traversal","voxels.sparse-brick-map"],
  s: { inputs: "A hierarchical voxel grid. Empty cells carry distance values to the nearest solid cell along each signed axis.", mechanism: "Instead of one radius per cell, the cell stores bounds of an empty box around it. A ray intersects that box and jumps to its exit in one step. The research notes that local empty boxes are cheap to maintain, while global updates after edits are the expensive part.", contract: "Per empty cell: six small integers (box extents) or a packed equivalent. Ray state: integer cell plus fractional offset.", steps: "1. Compute empty boxes per chunk after load or edit.\n2. In traversal, read the box, intersect with rayAABB, move to the exit.\n3. Fall back to plain stepping inside solid regions.", pitfalls: "Edits invalidate boxes in neighbouring cells. Large boxes near grazing angles can step past thin features if bounds are off by one.", perf: "Authors report timings in the paper tables on their hardware. Measure skip counts per ray before and after on your own scenes.", vectors: "None yet.", alts: "Brick masks for frequent edits; octree for memory." } },

{ id: "voxels.sparse-voxel-dag", title: "Sparse voxel DAG with editable hashing", domain: "voxels", tags: ["dag","compression","editing"], seed: ORV,
  summary: "Merge identical subtrees of a voxel octree into one, and keep it editable by storing nodes in a hash table.",
  refs: [["hd","struct HashDAG|class HashDAG|HashDAG","+40","MIT","HashDAG edit and undo structures in the main header."]],
  papers: [["High Resolution Sparse Voxel DAGs (Kampe, Sintorn and Assarsson, 2013)","https://www.cse.chalmers.se/~uffe/HighResolutionSparseVoxelDAGs.pdf"]],
  related: ["voxels.sparse-voxel-octree-traversal"],
  s: { inputs: "Geometry only (occupancy). Colours or materials are stored separately because they break sharing.", mechanism: "Build an octree bottom-up. Hash each node by its child pointers; identical nodes get the same id, so repeated structure is stored once. HashDAG keeps the hash table at runtime so an edit rebuilds only the path from the changed leaf to the root, reusing every unchanged node.", contract: "Node: child mask plus pointers to unique children. Edit: a shape and a value; output a new root id.", steps: "1. Voxelise into leaves of 4x4x4.\n2. Hash and dedupe level by level.\n3. Trace like an octree.\n4. For edits, rebuild the root path and garbage-collect unreachable nodes later.", pitfalls: "Attributes destroy sharing. Garbage collection is needed after many edits.", perf: "The 2013 paper reports large memory reductions on static scenes; results depend on repetition in the data.", vectors: "None yet.", alts: "Plain octree when data rarely repeats." } },

{ id: "voxels.voxel-ambient-occlusion", title: "Per-vertex voxel ambient occlusion", domain: "voxels", tags: ["ambient-occlusion","meshing","minecraft-style"], seed: ORV,
  summary: "Darken each face corner of a block mesh based on which of its three neighbouring blocks are solid.",
  refs: [["craft","^void occlusion\\(","+30","MIT","Computes the four corner values for each face from neighbour occupancy."]],
  papers: [["Ambient occlusion for Minecraft-like worlds (Mikola Lysenko, 0fps, 2013)","https://0fps.net/2013/07/03/ambient-occlusion-for-minecraft-like-worlds/"]],
  related: ["voxels.binary-greedy-meshing"],
  s: { inputs: "Block occupancy around each exposed face.", mechanism: "For a face corner look at side1, side2 and the diagonal corner block on the face's outer layer. If both sides are solid the corner gets the darkest value; otherwise the value is 3 minus the number of solid blocks among the three. The four values are interpolated across the face. Quads are split along the diagonal that matches the brighter pair so shading stays symmetric.", contract: "In: 3x3 neighbourhood of occupancy per face. Out: four AO levels 0-3 per face.", steps: "1. For each exposed face gather the 8 surrounding cells on its outer layer.\n2. Compute the four corner levels.\n3. Flip the quad diagonal when a0+a3 > a1+a2 (or the reverse, per convention).\n4. Pass AO as a vertex attribute.", pitfalls: "Greedy meshing merges faces with different AO unless AO is part of the merge key. Forgetting the diagonal flip causes visible creases.", perf: "Free at render time; cost is in meshing.", vectors: "side1 = 1, side2 = 1, corner = any: level 0. side1 = 0, side2 = 1, corner = 1: level 1. All clear: level 3.", alts: "Screen-space AO for non-blocky scenes; traced AO for higher quality." } },

{ id: "voxels.binary-greedy-meshing", title: "Binary greedy meshing", domain: "voxels", tags: ["meshing","bitwise","chunks"], seed: SEED,
  summary: "Build block meshes using bit operations on 64-bit columns to find visible faces and merge them into large quads.",
  refs: [["bgm","^void mesh\\(const uint8_t\\* voxels, MeshData& meshData\\) \\{","+60","MIT","Face culling with shifted bit columns, then greedy merge per slice."]],
  papers: [["Meshing in a Minecraft Game (Mikola Lysenko, 0fps, 2012)","https://0fps.net/2012/06/30/meshing-in-a-minecraft-game/"]],
  related: ["voxels.voxel-ambient-occlusion","procedural.transvoxel"],
  s: { inputs: "A chunk of 62^3 voxels padded to 64^3 so each row fits one 64-bit word.", mechanism: "Pack occupancy into 64-bit columns per axis. A face is visible where a voxel is solid and its neighbour is empty, which is col & ~(col >> 1) for one direction. Collect face bits per slice and material, then greedily extend each run along rows while the next row has the same bits, producing big quads.", contract: "In: uint8 voxel types with 1-voxel padding. Out: packed quads (x, y, z, width, height, type) per face direction.", steps: "1. Build axis column masks.\n2. Compute face masks per direction with shifts.\n3. For each slice, run greedy merge with count-trailing-zeros.\n4. Emit quads into per-direction buffers.", pitfalls: "Merging ignores AO and lighting unless they are part of the key. Padding must hold neighbour chunk data or seams appear.", perf: "The README reports per-chunk timings on the author's machine.", vectors: "Column 0b0110: faces toward -x at bit 1, toward +x at bit 2.", alts: "Naive culled meshing is simpler; ray casting avoids meshes altogether." } },

{ id: "atmosphere.precomputed-scattering", title: "Precomputed atmospheric scattering", domain: "atmosphere", tags: ["sky","scattering","lut"], seed: ORV,
  summary: "Precompute transmittance and multiple scattering into lookup textures so a physically based sky and aerial perspective cost a few texture reads.",
  refs: [["bru","^DimensionlessSpectrum ComputeTransmittanceToTopAtmosphereBoundary\\(","+30","BSD-3-Clause","Transmittance from optical length integrated along the ray to the top of the atmosphere."]],
  papers: [["Precomputed Atmospheric Scattering: a New Implementation (Eric Bruneton, documentation)","https://ebruneton.github.io/precomputed_atmospheric_scattering/"]],
  related: ["atmosphere.sky-atmosphere-luts"],
  s: { inputs: "Planet radius, atmosphere height, Rayleigh and Mie coefficients and density profiles, ozone layer, sun irradiance. Units are explicit (lengths in metres or km).", mechanism: "Transmittance to the top of the atmosphere depends only on altitude r and view cosine mu, so it is integrated once into a 2D texture. Single and multiple scattering are then built order by order into 4D tables (r, mu, mu_s, nu). At runtime sky colour, sun light and aerial perspective are read from these tables.", contract: "Transmittance(r, mu) in [0,1] per wavelength. Scattering(r, mu, mu_s, nu) in radiance units. Parameter mapping functions define the texture coordinates.", steps: "1. Implement density profiles and optical length.\n2. Bake transmittance, direct irradiance, single scattering.\n3. Iterate scattering orders (4 is typical).\n4. Sample tables at runtime for sky and objects.", pitfalls: "Parameterisation near the horizon needs the special mapping in the reference or banding appears. Precompute must rerun when atmosphere parameters change.", perf: "Runtime is texture lookups; precompute takes noticeable GPU time.", vectors: "None yet.", alts: "Hillaire 2020 LUTs recompute cheaply each frame and support changing parameters." } },

{ id: "atmosphere.sky-atmosphere-luts", title: "Scalable sky and atmosphere LUTs", domain: "atmosphere", tags: ["sky","aerial-perspective","multiple-scattering"], seed: ORV,
  summary: "Recompute small sky lookup tables every frame, including an approximate multiple-scattering table, so time of day and planet parameters can change freely.",
  refs: [["sky","MultiScattAs1|IntegrateScatteredLuminance","+40","MIT","Reference ray march that accumulates luminance and the multiple-scattering term."]],
  papers: [["A Scalable and Production Ready Sky and Atmosphere Rendering Technique (Sebastien Hillaire, EGSR 2020)","https://sebh.github.io/publications/egsr2020.pdf"]],
  related: ["atmosphere.precomputed-scattering","atmosphere.volumetric-clouds"],
  s: { inputs: "The same physical atmosphere parameters as Bruneton. Camera altitude and sun direction per frame.", mechanism: "A 2D transmittance LUT, a small 2D multiple-scattering LUT (assuming isotropic higher orders), a sky-view LUT in latitude and longitude around the camera, and a froxel volume for aerial perspective. Each is a short ray march using the tables before it.", contract: "Transmittance LUT (r, mu). Multi-scatter LUT (r, mu_s). Sky-view LUT around the camera. Aerial perspective 3D texture aligned with the view frustum.", steps: "1. Transmittance LUT.\n2. Multi-scattering LUT.\n3. Sky-view LUT each frame.\n4. Aerial perspective froxels each frame.\n5. Composite sky and apply aerial perspective to geometry.", pitfalls: "Sky-view resolution near the horizon matters most. Going to space needs the ray-marched fallback described in the paper.", perf: "The paper (section 7, table 2) reports per-pass costs on the author's hardware.", vectors: "None yet.", alts: "Precomputed 4D tables when parameters never change." } },

{ id: "atmosphere.volumetric-clouds", title: "Ray-marched volumetric clouds", domain: "atmosphere", tags: ["clouds","ray-marching","noise"], seed: ORV,
  summary: "March rays through a cloud layer, shaping density with weather maps and 3D noise and lighting it with a few steps toward the sun.",
  refs: [["clouds","raymarchToCloud|float4 raymarch|vec4 marchToCloud","+40","MIT","GLSL compute shader that marches a cloud shell with noise erosion and light steps."]],
  papers: [["Nubis Cubed (Andrew Schneider, SIGGRAPH Advances 2023)","https://advances.realtimerendering.com/s2023/Nubis%20Cubed%20%28Advances%202023%29.pdf"]],
  related: ["atmosphere.sky-atmosphere-luts"],
  s: { inputs: "Cloud layer altitudes, a 2D weather map (coverage, type), tiling 3D noise textures, sun direction and colour.", mechanism: "Find where the view ray enters and leaves the cloud shell. Step through it, computing density from coverage times a height gradient, eroded by low and high frequency noise. At each dense sample take a few steps toward the sun to estimate light transmittance (Beer-Lambert) and use a phase function (Henyey-Greenstein) for forward scattering. Accumulate colour and transmittance, stopping early when transmittance is near zero.", contract: "In: ray, weather map, noise volumes. Out: in-scattered colour and transmittance per pixel, usually at reduced resolution with temporal reprojection.", steps: "1. Intersect shell.\n2. March with adaptive step (large in empty space).\n3. Light march toward the sun.\n4. Accumulate, early out.\n5. Upsample and reproject.", pitfalls: "Banding without a per-pixel jittered start. Flying through clouds breaks shell assumptions; Nubis Cubed addresses this with voxel cloud data.", perf: "Usually rendered at quarter resolution and spread over frames.", vectors: "None yet.", alts: "2D cloud layers or billboards for low-end targets." } },

{ id: "water.fft-ocean", title: "FFT ocean waves", domain: "water", tags: ["ocean","fft","spectrum","tessendorf"], seed: SEED,
  summary: "Generate a tiling ocean surface by filling a wave spectrum in frequency space and transforming it to heights and displacements with an inverse FFT.",
  refs: [["fftinit","^float DirectionSpectrum\\(","+30","MIT","Directional spreading and spectrum shaping (JONSWAP, TMA depth correction)."],["fft","^void HorizontalStepInverseFFT","+20","MIT","One butterfly pass of the GPU inverse FFT."]],
  papers: [["Simulating Ocean Water (Jerry Tessendorf, course notes)","https://people.computing.clemson.edu/~jtessen/reports/papers_files/coursenotes2004.pdf"]],
  related: ["terrain.particle-hydraulic-erosion"],
  s: { inputs: "Wind speed and direction, fetch, depth, patch size in metres, grid size (power of two).", mechanism: "Build an initial spectrum h0(k) by multiplying Gaussian random numbers by the square root of an ocean spectrum (JONSWAP in the reference) with directional spreading. Each frame advance phase by the dispersion relation omega(k) = sqrt(g k tanh(k d)), combine h0(k) and conj(h0(-k)), and run inverse FFTs for height, horizontal choppy displacement and slopes.", contract: "Out: displacement texture (x, y, z) and derivative textures per cascade. Units in metres. Tiles with period equal to the patch size.", steps: "1. Precompute h0 and twiddle factors.\n2. Per frame compute time-dependent spectra.\n3. Inverse FFT rows then columns (log2 N butterfly passes each).\n4. Merge into displacement and normal maps; use several cascades of different sizes to hide tiling.", pitfalls: "Visible tiling with one cascade. Choppiness above about 1 folds the surface; use the Jacobian to detect folds and place foam.", perf: "Cost is a handful of compute dispatches per cascade.", vectors: "Deep water (tanh -> 1), k = 1 rad/m, g = 9.81: omega = 3.13 rad/s.", alts: "Gerstner wave sums for few waves; shallow water simulation for rivers and interactive water." } },

{ id: "terrain.particle-hydraulic-erosion", title: "Particle-based hydraulic erosion", domain: "terrain", tags: ["erosion","heightmap","droplets"], seed: ORV,
  summary: "Drop many simulated water droplets on a heightmap; each picks up sediment going downhill and deposits it when it slows or the slope flattens.",
  refs: [["ero","public void Erode \\(float\\[\\] map","+100","MIT","The full droplet loop: gradient, inertia, capacity, erosion brush and deposition."]],
  papers: [["Hydraulic-Erosion repository README (Sebastian Lague)","https://github.com/SebLague/Hydraulic-Erosion"]],
  related: ["terrain.drainage-graph-erosion","water.fft-ocean"],
  s: { inputs: "A square float heightmap. Parameters: inertia, sediment capacity factor, minimum capacity, erode speed, deposit speed, evaporation, gravity, lifetime, brush radius.", mechanism: "Each droplet starts at a random cell. It samples the height gradient with bilinear interpolation, blends it with its previous direction by inertia, and moves one cell length. Capacity = max(-deltaHeight * speed * water * factor, minCapacity). If carrying more than capacity or moving uphill it deposits; otherwise it erodes up to the height difference using a radial brush. Speed and water update each step; water evaporates.", contract: "In/out: heightmap float[mapSize*mapSize]. Deterministic given the RNG seed.", steps: "1. Precompute brush indices and weights.\n2. For N droplets run up to lifetime steps.\n3. Deposit bilinearly at the old position, erode with the brush.\n4. Repeat for tens of thousands of droplets.", pitfalls: "Order dependence makes GPU parallel versions differ from CPU. Without a minimum capacity, flat areas never erode. Edges need clamping.", perf: "Linear in droplets times lifetime. Sebastian Lague's video shows results at about 70,000 droplets.", vectors: "None yet.", alts: "Grid-based shallow water erosion for rivers; stream power on a drainage graph for large scales." } },

{ id: "terrain.drainage-graph-erosion", title: "Large-scale erosion on a drainage graph", domain: "terrain", tags: ["erosion","stream-power","uplift","geology"], seed: ORV,
  summary: "Shape mountain ranges by routing water down a drainage graph and lowering each node by a stream power law balanced against tectonic uplift.",
  refs: [["ero","public void Erode \\(float\\[\\] map","+20","MIT","Small-scale droplet erosion, shown for contrast with the graph method."]],
  papers: [["FastFlow (Jain et al., Pacific Graphics 2024)","https://www-sop.inria.fr/reves/Basilic/2024/JKGFC24/FastFlowPG2024_Author_Version.pdf"],["Analytical erosion (Tzathas et al., Eurographics 2024)","https://www-sop.inria.fr/reves/Basilic/2024/TGSC24/Analytical_Terrains_EG.pdf"],["Procedural Tectonic Planets (Cortial et al., 2019)","https://perso.liris.cnrs.fr/eric.galin/Articles/2019-planets.pdf"]],
  related: ["terrain.particle-hydraulic-erosion"],
  s: { inputs: "An uplift field (from tectonics or a painted map), erodibility, stream power exponents m and n, cell size.", mechanism: "Each cell drains to its steepest lower neighbour, forming a tree. Drainage area accumulates from the leaves to outlets. Elevation update: dh/dt = U - k A^m S^n, solved implicitly from outlet upward so it is stable for large time steps. Depressions are routed through a graph of basins so water always reaches an outlet; FastFlow does this on the GPU.", contract: "In: heights, uplift, erodibility. Out: heights at steady state or after a time span, drainage areas usable for river placement.", steps: "1. Compute receivers.\n2. Resolve depressions.\n3. Accumulate drainage area.\n4. Implicit stream power update in topological order.\n5. Iterate to steady state.", pitfalls: "Plain local minima trap water without depression routing. Implicit order is serial; GPU versions need the parallel schemes from the papers.", perf: "Authors report timings in their tables; this card has no measured numbers of its own.", vectors: "None yet.", alts: "Particle erosion for local detail on top." } },

{ id: "lighting.voxel-cone-tracing", title: "Voxel cone tracing for indirect light", domain: "lighting", tags: ["global-illumination","voxels","cone-tracing"], seed: ORV,
  summary: "Voxelise the lit scene into a mipmapped 3D texture, then approximate indirect light by marching a few widening cones that sample coarser mips as they go.",
  refs: [["vct","^vec3 traceDiffuseVoxelCone\\(","+28","MIT","Diffuse cone march with mip level chosen from cone diameter."]],
  papers: [["Interactive Indirect Illumination Using Voxel Cone Tracing (Crassin et al., 2011)","https://research.nvidia.com/sites/default/files/pubs/2011-09_Interactive-Indirect-Illumination/GIVoxels-pg2011-authors.pdf"]],
  related: ["lighting.ddgi-probes"],
  s: { inputs: "A 3D radiance texture with mipmaps, filled by voxelising the scene with direct light.", mechanism: "For diffuse light trace about 5-9 cones over the hemisphere. Along each cone, the sample footprint grows with distance, so the mip level is log2(diameter / voxelSize). Accumulate colour front to back with alpha from occupancy until opacity reaches 1. Specular uses one narrow cone along the reflection.", contract: "In: world position, normal, voxel texture bounds. Out: indirect diffuse and specular radiance.", steps: "1. Voxelise with conservative rasterisation.\n2. Inject direct light.\n3. Build mips.\n4. Trace cones per pixel.", pitfalls: "Light leaks through thin walls at coarse mips. Re-voxelising dynamic scenes is costly.", perf: "Cone count and step size trade quality for time.", vectors: "None yet.", alts: "Probe GI (DDGI) for fewer leaks; screen-space GI for cheap results." } },

{ id: "lighting.ddgi-probes", title: "Dynamic diffuse GI with irradiance probes", domain: "lighting", tags: ["global-illumination","probes","ray-tracing"], seed: ORV,
  summary: "A grid of probes each traces a few rays per frame and blends results into small irradiance and depth maps; surfaces sample nearby probes with visibility weights.",
  refs: [["vct","^vec3 indirectDiffuseLight\\(","+30","MIT","Shown for contrast: the voxel cone version of the same diffuse query."]],
  papers: [["Dynamic Diffuse Global Illumination with Ray-Traced Irradiance Fields (Majercik et al., JCGT 2019)","https://jcgt.org/published/0008/02/01/paper.pdf"]],
  related: ["lighting.voxel-cone-tracing"],
  s: { inputs: "A probe grid, a way to trace rays (hardware or software), and the scene's direct lighting.", mechanism: "Each probe traces rays in rotated directions each frame. Hit radiance is blended into an octahedral irradiance map with hysteresis. Hit distances (mean and mean square) go into a depth map. Shading interpolates the 8 surrounding probes, weighting each by a Chebyshev visibility test from the depth map so probes behind walls contribute little.", contract: "Per probe: octahedral irradiance (about 8x8) and depth (about 16x16) texels with border. Shading: trilinear plus visibility weights.", steps: "1. Place probes.\n2. Trace and blend each frame.\n3. Relocate or disable probes stuck in geometry.\n4. Sample in shading.", pitfalls: "Leaks still occur with thin walls and coarse grids. Hysteresis causes lag after sudden light changes.", perf: "The paper tables report per-frame costs on 2019 hardware.", vectors: "None yet.", alts: "Voxel cone tracing; radiance cascades for 2D or screen space." } },

{ id: "rendering.temporal-antialiasing", title: "Temporal anti-aliasing with history clipping", domain: "rendering", tags: ["taa","reprojection","anti-aliasing"], seed: ORV,
  summary: "Jitter the camera each frame, reproject last frame's result with motion vectors, and clip it to the current neighbourhood colour range before blending.",
  refs: [["taa","float4 clip_aabb\\(","+40","MIT","Clips history colour toward the neighbourhood box centre."],["taa","float4 temporal_reprojection\\(","+60","MIT","Full resolve: dilated velocity, neighbourhood min/max, clip, blend."]],
  papers: [["Temporal Reprojection Anti-Aliasing in INSIDE (Lasse Jon Fuglsang Pedersen, GDC 2016)","https://gdcvault.com/play/1022970/Temporal-Reprojection-Anti-Aliasing-in"]],
  related: ["rendering.upscaling-reactive-mask"],
  s: { inputs: "Jittered current colour, depth, per-pixel motion vectors, last frame's resolved history.", mechanism: "Pick the motion vector from the closest-depth pixel in a 3x3 area (dilation) so edges move with foreground. Sample history at the reprojected position. Compute the min and max (or mean and variance) of current colours in the neighbourhood and clip history toward the box centre if outside. Blend current into history with a small weight, raised when motion is high.", contract: "In: colour, depth, velocity, history. Out: new history and output. Jitter from a low-discrepancy sequence (Halton 2,3).", steps: "1. Apply sub-pixel jitter to the projection.\n2. Write motion vectors including camera motion.\n3. Resolve with clipping.\n4. Sharpen lightly.", pitfalls: "Ghosting from missing motion vectors (particles, scrolling textures). Blurring from bilinear history sampling; a bicubic filter helps.", perf: "One full-screen pass.", vectors: "None yet.", alts: "Upscalers (FSR, DLSS) do the same with lower input resolution." } },

{ id: "rendering.upscaling-reactive-mask", title: "Temporal upscaling inputs and reactive masks", domain: "rendering", tags: ["upscaling","fsr","temporal"], seed: ORV,
  summary: "Render at lower resolution and let a temporal upscaler rebuild full resolution, giving it masks for pixels whose history should not be trusted.",
  refs: [["taa","float2 sample_velocity_dilated\\(","+24","MIT","Velocity dilation, the same input preparation step upscalers require."]],
  papers: [["AMD FidelityFX Super Resolution 3.1 upscaler manual","https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-upscaler/"]],
  related: ["rendering.temporal-antialiasing"],
  s: { inputs: "Low-resolution colour, depth, motion vectors, jitter offset, exposure, optional reactive and transparency masks.", mechanism: "The upscaler accumulates jittered samples over frames in a full-resolution history. A reactive mask marks pixels (particles, alpha, animated textures) where the current frame should dominate. A transparency and composition mask marks pixels where motion vectors do not describe the visible change.", contract: "Motion vectors in render-resolution pixels, pointing from current to previous. Jitter matches the projection. Reactive values in [0,1].", steps: "1. Choose a scale factor.\n2. Provide inputs as the manual specifies.\n3. Write reactive values for alpha-blended effects.\n4. Run post effects that need full resolution after the upscale.", pitfalls: "Wrong motion vector sign or units causes smearing. Newly revealed strips at fast camera turns need history rejection.", perf: "Saves shading cost roughly in proportion to pixel count reduction.", vectors: "None yet.", alts: "Plain TAA at native resolution." } },

{ id: "rendering.clustered-light-culling", title: "Froxel light culling", domain: "rendering", tags: ["clustered-shading","lights","froxels"], seed: SEED,
  summary: "Split the view frustum into a 3D grid of cells (froxels) and store which lights touch each one, so shading only loops over nearby lights.",
  refs: [["frox","^bool Froxelizer::update\\(\\) noexcept \\{","+60","Apache-2.0","Froxel layout update and light assignment in Filament."],["frox","^void Froxelizer::computeFroxelLayout\\(","+40","Apache-2.0","Chooses froxel counts and depth slicing."]],
  papers: [["Clustered Deferred and Forward Shading (Olsson, Billeter and Assarsson, HPG 2012)","https://www.cse.chalmers.se/~uffe/clustered_shading_preprint.pdf"]],
  related: ["rendering.pbr-brdf"],
  s: { inputs: "Camera projection, viewport, a list of point and spot lights with ranges.", mechanism: "Divide the screen into tiles and depth into slices, usually exponential in view depth so near slices are thin. For each light compute which froxels its bounding sphere overlaps and record its index. Shading finds the pixel's froxel from screen position and depth and loops over that froxel's light list.", contract: "Froxel buffer: offset and count per froxel. Record buffer: light indices. Light buffer: position, range, colour.", steps: "1. Compute layout on projection change.\n2. Assign lights each frame (CPU in Filament, often compute shaders elsewhere).\n3. Upload buffers.\n4. Index in the fragment shader.", pitfalls: "Too few depth slices waste time on lights far behind the pixel. Large lights fill many froxels.", perf: "Assignment cost scales with lights times overlapped froxels.", vectors: "None yet.", alts: "Tiled deferred; plain forward with a few lights." } },

{ id: "rendering.pbr-brdf", title: "Physically based BRDF (GGX)", domain: "rendering", tags: ["pbr","brdf","materials"], seed: SEED,
  summary: "Shade surfaces with a microfacet model: GGX distribution, height-correlated Smith visibility and Schlick Fresnel.",
  refs: [["brdf","^float D_GGX\\(float roughness","+20","Apache-2.0","GGX normal distribution with a half-precision safe form."],["brdf","^float V_SmithGGXCorrelated\\(float roughness","+12","Apache-2.0","Height-correlated visibility term."],["brdf","^vec3 F_Schlick\\(const vec3 f0, float f90","+5","Apache-2.0","Schlick Fresnel."]],
  papers: [["Physically Based Rendering in Filament (Romain Guy and Mathias Agopian)","https://google.github.io/filament/Filament.html"]],
  related: ["rendering.clustered-light-culling"],
  s: { inputs: "Base colour, metallic, perceptual roughness (squared to alpha), normal, view and light directions.", mechanism: "Specular = D(h) * V(v,l) * F(v,h). D is GGX: a^2 / (pi * ((n.h)^2 (a^2-1) + 1)^2). V is the height-correlated Smith term, which already includes the 1/(4 n.l n.v) factor. F is Schlick: f0 + (f90 - f0)(1 - v.h)^5. Diffuse is Lambert (or Burley) scaled by (1 - metallic).", contract: "All vectors normalised. f0 = 0.04 for dielectrics, base colour for metals. Output radiance times n.l times light intensity.", steps: "1. Remap roughness and clamp to avoid zero.\n2. Compute D, V, F.\n3. Add diffuse.\n4. Add image-based lighting with a prefiltered environment and DFG LUT.", pitfalls: "Roughness near zero produces fireflies. Energy is lost at high roughness without multiple-scattering compensation.", perf: "A few dozen ALU instructions per light.", vectors: "n.h = 1 and alpha = 0.25 (perceptual roughness 0.5): D = 1 / (pi * alpha^2) = 5.093.", alts: "Blinn-Phong for stylised or low-end." } },

{ id: "rendering.two-pass-occlusion-culling", title: "Two-pass GPU occlusion culling", domain: "rendering", tags: ["culling","hi-z","gpu-driven"], seed: ORV,
  summary: "Draw what was visible last frame, build a depth pyramid, then test everything else against it and draw the newly visible objects.",
  refs: [["cull","^void main\\(\\)","+60","MIT","Early and late culling passes against a depth pyramid with per-draw visibility bits."]],
  papers: [["Nanite: A Deep Dive (Karis et al., SIGGRAPH Advances 2021), two-pass occlusion slides","https://advances.realtimerendering.com/s2021/Karis_Nanite_SIGGRAPH_Advances_2021_final.pdf#page=75"]],
  related: ["geometry.meshlet-building"],
  s: { inputs: "Per-object bounds, last frame's visibility bits, a depth pyramid (max-depth mips).", mechanism: "Early pass: draw objects marked visible last frame after frustum culling. Build the depth pyramid from that depth. Late pass: test all objects' screen-space bounds against the pyramid level whose texel covers the bounds; draw those that pass and were not drawn early; update visibility bits for next frame.", contract: "Visibility buffer: one bit or int per draw. Depth pyramid: conservative (farthest depth per texel for standard depth).", steps: "1. Early cull and draw.\n2. Reduce depth into a pyramid.\n3. Late cull and draw.\n4. Store visibility.", pitfalls: "Reversed-Z flips min and max in the reduction. Non-power-of-two pyramids need care at edges.", perf: "Removes most hidden geometry with two cheap compute passes.", vectors: "None yet.", alts: "CPU occlusion queries; portal culling for indoor scenes." } },

{ id: "geometry.meshlet-building", title: "Meshlet building", domain: "geometry", tags: ["meshlets","mesh-shaders","clusters"], seed: SEED,
  summary: "Split a mesh into small clusters of triangles with bounded vertex and triangle counts, grouped for spatial and normal coherence so clusters cull well.",
  refs: [["clus","^static bool appendMeshlet\\(","+50","MIT","Adds a triangle to the current meshlet, flushing when vertex or triangle limits are hit."],["clus","^static float getMeshletScore\\(","+8","MIT","Scores candidate triangles by distance and normal spread."]],
  papers: [["meshoptimizer documentation","https://meshoptimizer.org/"]],
  related: ["rendering.two-pass-occlusion-culling","geometry.mesh-simplification"],
  s: { inputs: "Indexed triangle mesh, positions, limits such as 64 vertices and 124 triangles per meshlet, a cone weight.", mechanism: "Grow a meshlet from a seed triangle by repeatedly adding the best adjacent triangle: one that adds few new vertices, is close to the meshlet's centre and keeps the normal cone tight. When limits are reached start a new meshlet from a nearby seed. Compute bounds and a normal cone per meshlet for culling.", contract: "Out: meshlet table (vertex offset, triangle offset, counts), local vertex index list, packed triangle indices, bounds (sphere, cone).", steps: "1. Build triangle adjacency.\n2. Greedy growth with scoring.\n3. Emit bounds with meshopt_computeMeshletBounds.\n4. Cull per meshlet on the GPU.", pitfalls: "Limits must match the target mesh shader hardware. Cone culling rejects little on organic meshes.", perf: "Build is offline; runtime benefit comes from culling.", vectors: "None yet.", alts: "Plain index buffers with per-object culling." } },

{ id: "geometry.mesh-simplification", title: "Quadric error mesh simplification", domain: "geometry", tags: ["lod","simplification","quadrics"], seed: SEED,
  summary: "Collapse edges in order of least geometric error, measured with quadrics, while protecting borders and seams, to build levels of detail.",
  refs: [["simp","^static void quadricAdd\\(Quadric& Q","+15","MIT","Quadric accumulation used to measure collapse error."],["simp","^static void classifyVertices\\(","+60","MIT","Marks border, seam and locked vertices that must not move freely."]],
  papers: [["Surface Simplification Using Quadric Error Metrics (Garland and Heckbert, 1997)","https://www.cs.cmu.edu/~garland/Papers/quadrics.pdf"]],
  related: ["geometry.meshlet-building"],
  s: { inputs: "Indexed mesh, target index count, target error.", mechanism: "Each vertex gets a quadric: the sum of squared-distance matrices of its triangles' planes. The cost of collapsing edge (a,b) into b is the quadric error at b. Collapses are applied cheapest first, rejecting those that flip triangles or move border and seam vertices off their edges.", contract: "In: indices, positions, target count, max error. Out: new indices and the achieved error (in mesh units, scaled).", steps: "1. Build adjacency and classify vertices.\n2. Compute quadrics.\n3. Rank collapses.\n4. Apply in passes until target is met.", pitfalls: "UV seams and normals need attribute-aware quadrics. Very small targets break topology.", perf: "Runs offline or at load.", vectors: "None yet.", alts: "Voxel-based remeshing for distant LOD." } },

{ id: "geometry.bvh-build-traverse", title: "BVH build and ray traversal", domain: "geometry", tags: ["bvh","ray-tracing","sah"], seed: SEED,
  summary: "Build a bounding volume hierarchy over triangles using the surface area heuristic, then trace rays by visiting the nearer child first.",
  refs: [["bvh","^#define TINY_BVH_H_|^namespace tinybvh","+40","MIT","Single-header BVH library: node layouts, build and intersect declarations."]],
  papers: [["How to build a BVH (Jacco Bikker, article series)","https://jacco.ompf2.com/2022/04/13/how-to-build-a-bvh-part-1-basics/"]],
  related: ["voxels.sparse-voxel-octree-traversal"],
  s: { inputs: "Triangle soup or indexed triangles.", mechanism: "Recursively split primitives. The surface area heuristic picks the split minimising (area_left * count_left + area_right * count_right) / area_parent, using binned centroids. Traversal keeps a stack, tests both children's boxes, and descends the nearer hit child first, culling boxes farther than the current closest hit.", contract: "Node: AABB plus either two child indices or a primitive range. Ray: origin, direction, inverse direction, tmax.", steps: "1. Compute bounds and centroids.\n2. Binned SAH split.\n3. Flatten nodes into an array.\n4. Stack-based traversal; refit for animation.", pitfalls: "Degenerate triangles and zero-width boxes. Refit-only updates degrade quality after big motion.", perf: "Build cost versus trace quality is the main trade-off.", vectors: "None yet.", alts: "Voxel hierarchies for voxel scenes; hardware ray tracing APIs." } },

{ id: "vegetation.procedural-tree", title: "Procedural tree generation", domain: "vegetation", tags: ["trees","procedural","threejs"], seed: SEED,
  summary: "Grow a tree as recursive branches with per-level parameters for length, taper, angle, gnarliness and leaves, then build geometry and LODs.",
  refs: [["tree","^  generateChildBranches\\(count, level, sections\\) \\{","+60","MIT","Places child branches along a parent with angle and radius rules."],["tree","^  generateLeaves\\(sections\\) \\{","+40","MIT","Distributes leaf quads along the outer branches."]],
  papers: [["Real-Time GPU Tree Generation (Kuth et al., 2025)","https://coburggraphicslab.github.io/files/Kuth25RTG.pdf"]],
  related: ["procedural.noise-simplex"],
  s: { inputs: "A seed and an options object per branch level: count, length, radius, taper, angle, twist, gnarliness, sections, segments; leaf settings.", mechanism: "Start with a trunk. Walk it in sections; at each section perturb the direction by gnarliness and a growth force (for example toward the sun). Child branches start at evenly spread positions with an angle from the parent and inherit a radius fraction. Repeat for each level. Leaves are placed on the last levels. Geometry is a swept ring mesh along each branch.", contract: "In: seeded options (JSON). Out: branch mesh, leaf mesh, optional LOD meshes. Deterministic for a seed.", steps: "1. Seed the RNG.\n2. Generate the branch graph level by level.\n3. Sweep geometry.\n4. Generate LODs by dropping levels and sections.", pitfalls: "Non-deterministic RNG breaks reproducible worlds. Too many sections inflate vertex counts.", perf: "Generation is CPU-side per tree; instance trees for forests.", vectors: "None yet.", alts: "Space colonisation for crown-shaped growth; L-systems for grammar-driven plants." } },

{ id: "procedural.noise-simplex", title: "Simplex noise on the GPU", domain: "procedural", tags: ["noise","simplex","glsl"], seed: SEED,
  summary: "Coherent noise built on a simplex grid with a texture-free permutation, cheap enough to evaluate per pixel or per voxel.",
  refs: [["noise","^float snoise\\(vec3 v\\)","+70","MIT","3D simplex noise using a mod-289 permutation polynomial instead of a lookup table."]],
  papers: [["Efficient computational noise in GLSL (McEwan, Sheets, Gustavson and Richardson, 2012)","https://arxiv.org/abs/1204.1461"]],
  related: ["procedural.fractal-noise"],
  s: { inputs: "A 3D position. No textures or tables.", mechanism: "Skew space so the grid becomes simplices (tetrahedra in 3D), find the simplex containing the point, and sum the contributions of its 4 corners: a radially falling kernel (0.6 - r^2)^4 times a dot product with a pseudo-random gradient. Gradients come from permuting the corner coordinates with permute(x) = mod((34x + 1) x, 289).", contract: "In: vec3. Out: float roughly in [-1, 1].", steps: "1. Skew and find the base corner.\n2. Order the other corners.\n3. Hash to gradients.\n4. Sum kernels and scale.", pitfalls: "mod 289 loses precision far from the origin in 32-bit floats; offset or wrap coordinates.", perf: "Tens of ALU operations, no memory reads.", vectors: "snoise is continuous and returns values close to 0 at lattice points; exact values depend on the implementation.", alts: "Value or Perlin noise; FastNoiseLite on the CPU." } },

{ id: "procedural.fractal-noise", title: "Fractal noise (fBm) and domain warping", domain: "procedural", tags: ["noise","fbm","terrain"], seed: SEED,
  summary: "Sum octaves of noise with rising frequency and falling amplitude, and optionally offset the input by more noise, to make natural-looking terrain and textures.",
  refs: [["fnl","^static float _fnlGenFractalFBM3D\\(","+20","MIT","fBm loop with lacunarity, gain and weighted strength."]],
  papers: [["FastNoiseLite documentation","https://github.com/Auburn/FastNoiseLite/wiki/Documentation"]],
  related: ["procedural.noise-simplex","terrain.particle-hydraulic-erosion"],
  s: { inputs: "Base noise function, octaves, lacunarity (frequency multiplier, often 2), gain (amplitude multiplier, often 0.5), seed.", mechanism: "sum = 0; amp = 1; for each octave: sum += noise(seed + i, p * freq) * amp; freq *= lacunarity; amp *= gain. The result is normalised by the sum of amplitudes. Domain warping evaluates noise at p + warp(p), giving swirled, eroded-looking features.", contract: "In: position, settings. Out: float in about [-1, 1] after normalisation.", steps: "1. Choose base noise.\n2. Loop octaves with per-octave seeds.\n3. Normalise.\n4. Optionally warp.", pitfalls: "Same seed per octave produces visible alignment. Too many octaves cost time below pixel size.", perf: "Cost scales with octave count.", vectors: "octaves 3, gain 0.5: amplitude sum 1.75, used for normalisation.", alts: "Erosion simulation for physically shaped terrain." } },

{ id: "procedural.wave-function-collapse", title: "Wave function collapse", domain: "procedural", tags: ["wfc","constraint-solving","tiles"], seed: SEED,
  summary: "Fill a grid with tiles that obey local adjacency rules by repeatedly fixing the most constrained cell and propagating what that rules out.",
  refs: [["wfc","^    public bool Run\\(int seed, int limit\\)","+25","MIT","Main loop: pick, observe, propagate, until done or contradiction."],["wfc","^    bool Propagate\\(\\)","+38","MIT","Constraint propagation with support counters."]],
  papers: [["WaveFunctionCollapse README (Maxim Gumin)","https://github.com/mxgmn/WaveFunctionCollapse/blob/master/README.md"]],
  related: ["procedural.noise-simplex"],
  s: { inputs: "Tile set with weights and adjacency rules (learned from a sample image or written by hand), grid size, seed.", mechanism: "Every cell starts with all tiles possible. Pick the unobserved cell with lowest entropy (with a little noise to break ties) and collapse it to one tile chosen by weight. Propagate: for each neighbour remove tiles that no longer have a supporting tile in the collapsed direction, using counters so each removal is O(1). Repeat until all cells are fixed or a cell has no options (contradiction; restart or backtrack).", contract: "In: patterns, propagator table [direction][tile] -> compatible tiles, weights. Out: tile index per cell or failure.", steps: "1. Build the propagator.\n2. Initialise wave and compatibility counts.\n3. Loop observe and propagate.\n4. Restart with a new seed on contradiction.", pitfalls: "Large outputs hit contradictions more often. Global structure (paths, rooms) needs extra constraints.", perf: "Propagation dominates.", vectors: "None yet.", alts: "Grammar or graph-based generation for guaranteed structure." } },

{ id: "procedural.transvoxel", title: "Transvoxel seams between LOD levels", domain: "procedural", tags: ["marching-cubes","lod","isosurface"], seed: SEED,
  summary: "Extract smooth isosurfaces with marching cubes and stitch chunks of different resolution with special transition cells, so there are no cracks.",
  refs: [["tv","^struct RegularCellData","+20","MIT","Data layout for the regular (marching cubes) cell classes."]],
  papers: [["Transvoxel Algorithm (Eric Lengyel)","https://transvoxel.org/"]],
  related: ["voxels.binary-greedy-meshing"],
  s: { inputs: "A signed density field sampled on a grid, chunked at several resolutions.", mechanism: "Inside chunks, the 8 corner signs of each cell index a table of triangulations (a modified marching cubes table that avoids holes). Where a chunk borders a finer one, a thin transition cell samples 9 points on the fine face and 4 on the coarse face and uses a second table to connect them without cracks.", contract: "Tables: regular cell class, vertex data, transition cell class and data. In: densities. Out: triangles with vertex positions on edges.", steps: "1. Sample density.\n2. Regular cells via tables.\n3. Transition cells on faces bordering finer chunks.\n4. Reuse vertices along shared edges.", pitfalls: "Normals across LOD borders need the shifted vertex trick from the dissertation.", perf: "Linear in cells.", vectors: "None yet.", alts: "Dual contouring for sharp features." } },

{ id: "physics.dynamic-aabb-tree", title: "Dynamic AABB tree broad phase", domain: "physics", tags: ["broad-phase","bvh","collision"], seed: SEED,
  summary: "Keep moving objects' fattened bounding boxes in a balanced binary tree, inserting each new leaf next to the sibling that grows the tree least.",
  refs: [["tree2","^static int b2FindBestSibling\\(","+100","MIT","Branch-and-bound search for the cheapest insertion sibling by surface area cost."]],
  papers: [["Dynamic Bounding Volume Hierarchies (Erin Catto, GDC 2019)","https://box2d.org/files/ErinCatto_DynamicBVH_GDC2019.pdf"]],
  related: ["physics.contact-solver"],
  s: { inputs: "Proxy AABBs, enlarged by a margin so small motions do not need updates.", mechanism: "Insertion searches for the sibling minimising the total increase in internal node area (the surface area heuristic), using a lower bound to prune branches. After insertion, rotations are applied up the path to reduce cost. Moved proxies are removed and reinserted only when they leave their fattened box. Pair finding queries the tree with each moved proxy.", contract: "Node: AABB, parent, children or proxy id, height. Query: AABB -> overlapping proxy ids.", steps: "1. Fatten AABBs.\n2. Insert with best-sibling search.\n3. Rotate to rebalance.\n4. Query moved proxies for pairs.", pitfalls: "Too small a margin causes constant reinsertion; too large creates false pairs.", perf: "Insert and query are about O(log n) for balanced trees.", vectors: "None yet.", alts: "Sort and sweep; uniform grids for similar-sized objects." } },

{ id: "physics.contact-solver", title: "Soft-step contact solver", domain: "physics", tags: ["solver","contacts","substepping","box2d"], seed: SEED,
  summary: "Resolve contacts with sequential impulses using soft constraints and substeps, relaxing at the end to remove overshoot, as in Box2D v3.",
  refs: [["cs","^void b2SolveContacts_Overflow\\(","+90","MIT","Contact velocity solve with soft constraint terms and friction."],["cs","^void b2PrepareContacts_Overflow\\(","+60","MIT","Precomputes effective masses and softness per contact point."]],
  papers: [["Solver2D (Erin Catto, 2024)","https://box2d.org/posts/2024/02/solver2d/"]],
  related: ["physics.dynamic-aabb-tree","physics.vehicle-suspension"],
  s: { inputs: "Contact manifolds (points, normal, separation), body masses and inertias, time step, substep count, contact hertz and damping ratio.", mechanism: "Each step is split into substeps. In each: integrate velocities, warm start with last impulses, solve contacts with a soft constraint (a spring-damper defined by hertz and damping ratio rather than Baumgarte), integrate positions. After the substeps, a relax pass solves without the position bias to remove extra energy, then restitution is applied. Friction is clamped by mu times the normal impulse.", contract: "Per contact point: anchor offsets, normal and tangent mass, normal and tangent impulse (accumulated, clamped >= 0 for normal).", steps: "1. Prepare contacts.\n2. For each substep: integrate, warm start, solve, integrate positions.\n3. Relax.\n4. Restitution.\n5. Store impulses for next frame.", pitfalls: "Mass ratios above about 10:1 converge slowly. Without warm starting stacks jitter.", perf: "Box2D v3 adds graph colouring and SIMD wide paths; this card cites the scalar overflow path for readability.", vectors: "None yet.", alts: "XPBD for soft bodies and simpler code." } },

{ id: "physics.gjk-closest-point", title: "GJK closest points between convex shapes", domain: "physics", tags: ["gjk","collision","convex"], seed: SEED,
  summary: "Find the distance or overlap between two convex shapes using only their support functions, by building a simplex in the Minkowski difference.",
  refs: [["gjk","GetClosestPoint|Intersects","+60","MIT","Jolt GJK: simplex update and closest point tracking with support functions."]],
  papers: [["Implementing GJK (Casey Muratori, 2006)","https://caseymuratori.com/blog_0003"]],
  related: ["physics.contact-solver"],
  s: { inputs: "Two convex shapes that expose support(dir) returning the farthest point in a direction, plus relative transform.", mechanism: "The shapes overlap if the Minkowski difference A - B contains the origin. Start with a direction, get support points, and keep a simplex (up to 4 points). Each iteration finds the point of the simplex closest to the origin, drops vertices not needed to express it, and searches in the opposite direction. Stop when no progress is made (separated, distance found) or the origin is enclosed (overlap; EPA can then find depth).", contract: "In: support functions, tolerance. Out: separated flag, closest points on each shape, separating axis.", steps: "1. Initial direction from centres.\n2. Loop: support, update simplex, closest point.\n3. Termination tests with tolerance.\n4. EPA for penetration depth if needed.", pitfalls: "Degenerate simplices and float tolerance cause infinite loops without an iteration cap.", perf: "Usually converges in a handful of iterations.", vectors: "None yet.", alts: "SAT for boxes and polygons." } },

{ id: "physics.vehicle-suspension", title: "Raycast vehicle suspension", domain: "physics", tags: ["vehicles","suspension","constraints"], seed: SEED,
  summary: "Model each wheel as a ray or shape cast from the chassis, with a spring-damper along the suspension and tyre friction at the contact.",
  refs: [["veh","^void VehicleConstraint::OnStep\\(","+80","MIT","Per-wheel casts and contact data each physics step."],["veh","^void VehicleConstraint::SetupVelocityConstraint\\(","+60","MIT","Suspension and friction constraint setup."]],
  papers: [["Jolt Physics documentation: vehicles","https://jrouwe.github.io/JoltPhysics/index.html"]],
  related: ["physics.contact-solver","physics.character-controller"],
  s: { inputs: "Chassis body, wheel positions, suspension direction, min and max length, spring frequency and damping, wheel radius, tyre friction curves.", mechanism: "Each step casts from the wheel attachment along the suspension direction. On a hit, suspension compression gives the spring force; Jolt expresses it as a soft constraint with frequency and damping so it stays stable. Longitudinal and lateral friction are solved as constraints at the contact point, limited by friction curves that depend on slip. An anti-roll bar couples left and right compression.", contract: "Per wheel: contact point, normal, suspension length, angular velocity. Controller: engine torque, brake, steering.", steps: "1. Cast each wheel.\n2. Compute suspension constraint.\n3. Compute friction from slip.\n4. Integrate wheel rotation and drivetrain.", pitfalls: "Ray casts miss thin edges and fall through small gaps; shape casts are more robust. High spring stiffness needs substeps.", perf: "One cast per wheel per step.", vectors: "None yet.", alts: "Full rigid-body wheels with hinge joints (costly, less stable)." } },

{ id: "physics.character-controller", title: "Kinematic character controller", domain: "physics", tags: ["character","controller","collide-and-slide"], seed: SEED,
  summary: "Move a character shape by sweeping and sliding along contacts, handling slopes, steps and moving platforms outside the rigid-body solver.",
  refs: [["char","^void CharacterVirtual::DetermineConstraints\\(","+40","MIT","Turns contacts into planes the movement solver slides along."],["char","^bool CharacterVirtual::ValidateMovement\\(","+40","MIT","Rejects movement that would penetrate or tunnel."]],
  papers: [["Jolt Physics documentation: character controllers","https://jrouwe.github.io/JoltPhysics/index.html"]],
  related: ["physics.vehicle-suspension"],
  s: { inputs: "Character shape (capsule), desired velocity, up direction, max slope angle, step height.", mechanism: "Collect contacts around the character, convert each into a constraint plane, and solve for a velocity that does not move into any plane (iteratively projecting). Sweep the shape along that velocity; on a hit, move to the contact and repeat with the remaining time. Slopes steeper than the limit are treated as walls. Stair stepping tries moving up, forward and down.", contract: "In: position, velocity, delta time. Out: new position, ground state (on ground, on steep ground, in air), ground velocity.", steps: "1. Gather contacts.\n2. Build planes, solve velocity.\n3. Sweep and slide.\n4. Stair step and stick to floor.", pitfalls: "Corners with two steep planes can trap the character. Moving platforms need their velocity added.", perf: "Several shape queries per character per frame.", vectors: "None yet.", alts: "Dynamic rigid-body characters for physics-heavy games." } },

{ id: "audio.node-graph-mixing", title: "Audio node graph mixing", domain: "audio", tags: ["mixing","dsp","graph"], seed: SEED,
  summary: "Pull audio through a graph of nodes from the output back to the sources, each node reading its inputs, processing and writing a block of frames.",
  refs: [["ma","^MA_API ma_result ma_node_graph_read_pcm_frames\\(","+50","Public domain or MIT-0","Reading from the graph endpoint drives the whole pull."]],
  papers: [["miniaudio programming manual","https://miniaud.io/docs/manual/index.html"]],
  related: ["audio.lookahead-scheduling","audio.binaural-hrtf"],
  s: { inputs: "Nodes (sources, effects, splitters, mixers) with input and output buses, a sample rate, a block size.", mechanism: "The device callback asks the graph's endpoint for N frames. The endpoint reads its inputs, which recursively read theirs; each node mixes its attached inputs and runs its process function. A per-node read guard prevents processing a node twice per block when several outputs share it. Nodes can be attached and detached with lock-free updates from other threads.", contract: "Float PCM, interleaved, fixed channel counts per bus. Block size can vary per callback.", steps: "1. Create the graph and endpoint.\n2. Attach sources and effects.\n3. In the audio callback, read from the graph.\n4. Change routing from the game thread with atomic updates.", pitfalls: "Never allocate or lock in the audio callback. Cycles must be forbidden or explicitly delayed.", perf: "Cost is the sum of node processing per block.", vectors: "None yet.", alts: "Web Audio API on the web, which provides the same model natively." } },

{ id: "audio.lookahead-scheduling", title: "Lookahead scheduling for web audio", domain: "audio", tags: ["web-audio","timing","music"], seed: SEED,
  summary: "Use a coarse JavaScript timer to schedule events slightly ahead on the precise audio clock, so music stays in time even when the main thread stutters.",
  refs: [["clock","^\\tprivate _loop\\(\\): void \\{","+50","MIT","Clock loop that processes every tick between the last update and now; Tone.js adds the context lookahead when scheduling."]],
  papers: [["A Tale of Two Clocks (Chris Wilson, web.dev)","https://web.dev/articles/audio-scheduling"]],
  related: ["audio.adaptive-music-as-code","audio.node-graph-mixing"],
  s: { inputs: "AudioContext.currentTime, a tempo map, events in ticks, a lookahead window (about 100 ms) and a timer interval (about 25 ms).", mechanism: "A ticker wakes regularly (setTimeout, a worker, or requestAnimationFrame). Each wake it computes the range from the last processed time to now plus lookahead, converts it to ticks with the tempo map, and schedules every event in that range at its exact audio time with start(when) or param automation. Late wakes are covered by the lookahead.", contract: "Event times in audio-clock seconds. Ticks per quarter note fixed (Tone.js uses 192 PPQ).", steps: "1. Keep a tick counter tied to audio time.\n2. Each wake, process the window.\n3. Schedule with exact times.\n4. Handle tab hidden and resume by re-anchoring.", pitfalls: "Background tabs throttle timers; use a worker-based ticker. Too long a lookahead delays live changes.", perf: "Negligible.", vectors: "120 BPM, 192 PPQ: one tick = 0.5 / 192 s = 2.604 ms.", alts: "AudioWorklet sequencing for sample-accurate generative audio." } },

{ id: "audio.adaptive-music-as-code", title: "Adaptive music as code", domain: "audio", tags: ["music","adaptive","web-audio","procedural"], seed: SEED,
  summary: "Write a game score as code with layers and sections that change with game state, rendered live in the browser.",
  refs: [["walz","^## How it plays","+12","MIT","README section describing how a Walzer score plays and reacts."]],
  papers: [["Walzer repository","https://github.com/DominikScholz/walzer"]],
  related: ["audio.lookahead-scheduling"],
  s: { inputs: "A score file defining instruments, patterns and sections, and game parameters exposed to it.", mechanism: "The score describes music in a small language. A player schedules it on the Web Audio clock. Game state changes switch sections or layers at musical boundaries rather than instantly, so transitions stay in time.", contract: "Read the repository documentation for the exact language; this card only describes the model.", steps: "1. Write a score with intensity layers.\n2. Map game state to parameters.\n3. Change parameters at runtime.\n4. Render offline from the command line for previews.", pitfalls: "Browsers block audio until a user gesture. Long scores need memory-aware sample loading.", perf: "Depends on instrument count.", vectors: "None yet.", alts: "Tone.js with hand-written transitions." } },

{ id: "audio.binaural-hrtf", title: "Binaural audio with HRTFs", domain: "audio", tags: ["spatial-audio","hrtf","3d-audio"], seed: SEED,
  summary: "Place a mono sound in 3D for headphones by filtering it with the head-related transfer function for its direction, interpolating between measured directions.",
  refs: [["bin","^AudioEffectState BinauralEffect::apply\\(","+75","Apache-2.0","Steam Audio binaural apply: HRTF lookup, interpolation and convolution per block."]],
  papers: [["Steam Audio documentation","https://valvesoftware.github.io/steam-audio/doc/capi/index.html"]],
  related: ["audio.node-graph-mixing"],
  s: { inputs: "Mono input block, direction from listener to source in listener space, an HRTF dataset (SOFA files or the built-in set).", mechanism: "Look up the HRTF filters for the direction, either nearest or bilinear between neighbours, and convolve the input with the left and right filters, usually in the frequency domain with overlap-add. When the direction changes, crossfade between the old and new filtered outputs to avoid clicks.", contract: "In: mono float block, unit direction, spatial blend. Out: stereo block. Same block size every call.", steps: "1. Load the HRTF.\n2. Per block, compute direction.\n3. Apply the effect.\n4. Mix stereo outputs.", pitfalls: "Clicks without crossfading. Elevation cues vary between listeners.", perf: "One FFT-based convolution per source per block.", vectors: "None yet.", alts: "Simple panning with distance filters; ambisonics for many sources." } },

{ id: "networking.reliable-udp", title: "Reliable and ordered messages over UDP", domain: "networking", tags: ["udp","reliability","channels"], seed: SEED,
  summary: "Add sequence numbers, acknowledgements, resends and per-channel ordering on top of UDP, so games choose reliability per message.",
  refs: [["enet","^enet_protocol_dispatch_incoming_commands \\(","+60","MIT","Dispatches received commands to the application in channel order."],["enet","^enet_protocol_find_sent_reliable_command \\(","+30","MIT","Finds a sent reliable command for an incoming acknowledgement."]],
  papers: [["ENet repository and README","https://github.com/lsalzman/enet"]],
  related: ["networking.rollback"],
  s: { inputs: "A UDP socket, peers, channels with reliable or unreliable mode.", mechanism: "Each command carries a channel and a reliable sequence number. The receiver acknowledges reliable commands; the sender keeps them in a sent list and resends after a timeout derived from round-trip time estimates. Incoming reliable commands are queued per channel and delivered in order; unreliable ones are delivered if newer than the last delivered. Large packets are fragmented and reassembled.", contract: "Packet: header with peer id and sent time, then commands. Peer: RTT, variance, windows, per-channel sequence numbers.", steps: "1. Handshake.\n2. Send with sequence numbers.\n3. Ack and resend.\n4. Deliver in order per channel.", pitfalls: "Head-of-line blocking within a channel; put independent streams on separate channels.", perf: "Low per-packet overhead.", vectors: "None yet.", alts: "QUIC or WebTransport; GameNetworkingSockets." } },

{ id: "networking.rollback", title: "Rollback netcode", domain: "networking", tags: ["rollback","prediction","fighting-games"], seed: SEED,
  summary: "Run the game immediately with predicted remote inputs, save state each frame, and when real inputs arrive differently, roll back and resimulate.",
  refs: [["sync","Sync::AdjustSimulation|Sync::LoadFrame|Sync::SaveCurrentFrame","+30","MIT","GGPO frame save, load and resimulation logic."]],
  papers: [["GGPO developer guide","https://github.com/pond3r/ggpo/blob/master/doc/DeveloperGuide.md"]],
  related: ["networking.reliable-udp"],
  s: { inputs: "A deterministic simulation step, a way to save and load full game state, local and remote inputs per frame.", mechanism: "Each frame, use the latest known remote input (or repeat the last one) as a prediction, save state, and advance. When a confirmed remote input arrives for an earlier frame and differs from the prediction, load the saved state for that frame and resimulate to the present with corrected inputs. Input delay of a frame or two reduces how far rollbacks go. Time sync slows the side that runs ahead.", contract: "save_state() -> blob + checksum, load_state(blob), advance_frame(inputs). Simulation must be bit-for-bit deterministic.", steps: "1. Make the sim deterministic.\n2. Implement save and load.\n3. Integrate the session and input exchange.\n4. Compare checksums to detect desyncs.", pitfalls: "Floating-point differences across platforms cause desyncs. Expensive saves limit rollback depth.", perf: "Worst case resimulates several frames in one.", vectors: "None yet.", alts: "Server-authoritative snapshots with client prediction for many players." } },

{ id: "ecs.archetype-storage", title: "Archetype ECS storage", domain: "ecs", tags: ["ecs","archetypes","data-oriented"], seed: SEED,
  summary: "Group entities by their exact set of components into tables with one column per component, so queries iterate dense arrays.",
  refs: [["table","^void flecs_table_move\\(","+60","MIT","Moves an entity's row between tables when its component set changes."],["arch","^pub struct Edges \\{","+30","MIT OR Apache-2.0","Bevy archetype graph edges caching add and remove transitions."]],
  papers: [["Building an ECS: Archetypes and vectorization (Sander Mertens)","https://ajmmertens.medium.com/building-an-ecs-2-archetypes-and-vectorization-fe21690805f9"]],
  related: ["ecs.sparse-set-storage","tooling.job-system"],
  s: { inputs: "Component types and entities.", mechanism: "Each unique component set is an archetype (table). Each component is a column; each entity is a row. Adding or removing a component moves the entity's row to another table, copying shared columns. Tables are connected by cached edges (add X, remove X) so moves are fast. Queries match tables, not entities, and iterate their columns.", contract: "Entity record: table and row. Table: type (sorted component ids), columns, entity list.", steps: "1. Hash component sets to tables.\n2. Implement row move with swap-remove.\n3. Cache graph edges.\n4. Cache query to table matches.", pitfalls: "Frequent add and remove of tag components churns tables. Swap-remove changes another entity's row; update its record.", perf: "Iteration is cache-friendly; structural changes cost a row copy.", vectors: "None yet.", alts: "Sparse sets when components change often." } },

{ id: "ecs.sparse-set-storage", title: "Sparse set component storage", domain: "ecs", tags: ["ecs","sparse-set","entt"], seed: SEED,
  summary: "Store each component type in its own sparse set: a sparse array maps entity ids to positions in a dense packed array.",
  refs: [["ss","void swap_and_pop\\(const Entity entt\\)","+18","MIT","Removal by swapping the last element into the hole."],["ss","bool contains\\(const entity_type entt\\) const noexcept","+8","MIT","Membership test through the sparse page."]],
  papers: [["ECS back and forth (Michele Caini)","https://skypjack.github.io/2019-02-14-ecs-baf-part-1/"]],
  related: ["ecs.archetype-storage"],
  s: { inputs: "Entity ids (index plus version), one pool per component type.", mechanism: "sparse[entity.index] holds the position in dense, or a tombstone. dense holds entity ids in packed order, with component data in a parallel array. Insert appends; remove swaps the last element into the removed slot and updates its sparse entry. Iteration walks dense. Multi-component views iterate the smallest pool and check the others.", contract: "contains, emplace, remove, index are O(1). Sparse arrays are paged to save memory.", steps: "1. Paged sparse array.\n2. Dense arrays for entities and components.\n3. Swap-and-pop removal.\n4. Views over several pools.", pitfalls: "Swap-and-pop changes order during iteration; iterate backwards or defer removals.", perf: "Adds and removes are very cheap; multi-component iteration is less cache-friendly than archetypes.", vectors: "dense [5, 9, 2], remove 5: dense becomes [2, 9], sparse[2] = 0.", alts: "Archetype tables for iteration-heavy workloads." } },

{ id: "tooling.job-system", title: "Task scheduler with range splitting", domain: "tooling", tags: ["threads","jobs","parallel-for"], seed: SEED,
  summary: "Split a parallel range into sub-tasks on per-thread queues; idle threads take work from others, and waiting threads run tasks instead of blocking.",
  refs: [["enki","^void TaskScheduler::SplitAndAddTask\\(","+45","Zlib","Splits a task set range into chunks and pushes them to the thread's pipe."],["enki","^bool TaskScheduler::TryRunTask\\( uint32_t threadNum_, uint32_t priority_","+50","Zlib","Runs local work first, then tries other threads' pipes."]],
  papers: [["enkiTS README","https://github.com/dougbinks/enkiTS/blob/master/README.md"]],
  related: ["ecs.archetype-storage"],
  s: { inputs: "Task sets with a range size and minimum chunk size, number of worker threads.", mechanism: "Adding a task set splits its range into chunks and pushes them to the calling thread's lock-free pipe. Workers pop from their own pipe and steal from others when empty. WaitforTask runs other tasks while waiting so threads are not idle. Sleeping workers are woken with a semaphore when work arrives.", contract: "Task: ExecuteRange(range, threadnum). Completion counted atomically.", steps: "1. Create the scheduler with N threads.\n2. Derive task sets.\n3. AddTaskSetToPipe.\n4. WaitforTask.", pitfalls: "Chunks too small cost more in overhead than they save. Tasks that block on I/O starve the pool.", perf: "Scales near linearly for well-sized chunks.", vectors: "None yet.", alts: "Fibre-based job systems for deep dependency graphs." } },

{ id: "ai.navmesh-pathfinding", title: "Navigation mesh pathfinding", domain: "ai", tags: ["navmesh","a-star","pathfinding"], seed: SEED,
  summary: "Find paths with A* over navigation mesh polygons, then pull the string through polygon portals to get a short, straight path.",
  refs: [["dq","^dtStatus dtNavMeshQuery::findPath\\(","+80","Zlib","A* over polygons with a node pool and open list."],["dq","^dtStatus dtNavMeshQuery::findStraightPath\\(","+60","Zlib","Funnel (string pulling) through the portal corridor."]],
  papers: [["Recast Navigation documentation","https://recastnav.com/"]],
  related: ["ai.navmesh-building"],
  s: { inputs: "A navmesh (convex polygons with neighbour links), start and end positions, a query filter (area costs, flags).", mechanism: "Locate the start and end polygons. Run A* where nodes are polygons, edge costs are distances between portal midpoints times area cost, and the heuristic is straight-line distance times a scale. The resulting polygon corridor is turned into points with the funnel algorithm: keep a left and right boundary, advance through portals, and emit a corner when a side would cross the other.", contract: "In: polygon refs, positions, filter. Out: polygon corridor and straight path points with flags.", steps: "1. findNearestPoly.\n2. findPath.\n3. findStraightPath.\n4. Follow with steering; re-plan on corridor changes.", pitfalls: "Long open-list searches on huge meshes; use sliced queries spread over frames.", perf: "Node pool size bounds memory and search size.", vectors: "None yet.", alts: "Grid A* or flow fields for many agents to one goal." } },

{ id: "ai.navmesh-building", title: "Navigation mesh building from geometry", domain: "ai", tags: ["navmesh","voxelisation","watershed"], seed: SEED,
  summary: "Voxelise level geometry, keep walkable spans, split them into regions with a watershed on a distance field, and trace polygons from region contours.",
  refs: [["rr","^static void calculateDistanceField\\(","+60","Zlib","Distance to the nearest border for each walkable span."],["rr","^static void expandRegions\\(","+60","Zlib","Grows watershed regions level by level."]],
  papers: [["Recast Navigation documentation","https://recastnav.com/"]],
  related: ["ai.navmesh-pathfinding"],
  s: { inputs: "Triangle geometry, agent radius, height, max climb, max slope, cell size and height.", mechanism: "Rasterise triangles into a heightfield of spans. Mark walkable spans (slope below the limit, enough clearance). Erode by the agent radius. Compute each span's distance to a border, then flood regions from the highest distance down (watershed). Trace region contours, simplify them, and triangulate into convex polygons with detail meshes.", contract: "Config in world units converted to cells. Out: polygon mesh plus detail mesh for height.", steps: "1. Rasterise.\n2. Filter.\n3. Build compact heightfield, erode.\n4. Distance field and regions.\n5. Contours, polygons, detail.", pitfalls: "Cell size too large loses narrow passages. Watershed can create thin regions; monotone partitioning is faster but uglier.", perf: "Tiles allow rebuilding only changed areas.", vectors: "None yet.", alts: "Hand-authored navmeshes; grids for voxel worlds." } },
];

export const KEYS: Record<string, [string, string, string]> = {
 "naadf": [
  "cg-tuwien/NAADF",
  "3ea3bb6a836aa4a30277c055f812d65a9d7d6766",
  "NAADF/Content/shaders/render/rayTracing.fxh"
 ],
 "xbm": [
  "dubiousconst282/VoxelRT",
  "e605812840a9f6abbadf84a436f8602e2972ee43",
  "src/VoxelRT/Shaders/Backends/XBrickMap/Map.slang"
 ],
 "t64": [
  "dubiousconst282/VoxelRT",
  "e605812840a9f6abbadf84a436f8602e2972ee43",
  "src/VoxelRT/Shaders/Backends/Tree64/Map.slang"
 ],
 "svo": [
  "AdamYuan/SparseVoxelOctree",
  "eaa4319c166184654055fa0d9a1859549a3244eb",
  "shader/octree.glsl"
 ],
 "craft": [
  "fogleman/Craft",
  "d6888a6e1e54340358ce25b1220f410541360b6b",
  "src/main.c"
 ],
 "bgm": [
  "cgerikj/binary-greedy-meshing",
  "af8c688ed3af63e98f9631c05774f30e1350a021",
  "src/mesher.h"
 ],
 "bru": [
  "ebruneton/precomputed_atmospheric_scattering",
  "34f14e745cff948f4ca3157d1b62a445ffa7286f",
  "atmosphere/functions.glsl"
 ],
 "fftinit": [
  "gasgiant/FFT-Ocean",
  "ac3ea95448376eb61265ff7a4c71a5d7d82d6a83",
  "Assets/ComputeShaders/InitialSpectrum.compute"
 ],
 "fft": [
  "gasgiant/FFT-Ocean",
  "ac3ea95448376eb61265ff7a4c71a5d7d82d6a83",
  "Assets/ComputeShaders/FastFourierTransform.compute"
 ],
 "ero": [
  "SebLague/Hydraulic-Erosion",
  "f245576d204978e3186f41c8abbd75c326c6857e",
  "Assets/Scripts/Erosion.cs"
 ],
 "vct": [
  "Friduric/voxel-cone-tracing",
  "746fa6cd1f8c2703ad12937128cc65b1798ec4bd",
  "Shaders/Voxel Cone Tracing/voxel_cone_tracing.frag"
 ],
 "taa": [
  "playdeadgames/temporal",
  "4795aa0007d464371abe60b7b28a1cf893a4e349",
  "Assets/Shaders/TemporalReprojection.shader"
 ],
 "frox": [
  "google/filament",
  "e0f90eb519105fa148c750c0f771fce2404043ed",
  "filament/src/Froxelizer.cpp"
 ],
 "brdf": [
  "google/filament",
  "e0f90eb519105fa148c750c0f771fce2404043ed",
  "shaders/src/surface_brdf.fs"
 ],
 "simp": [
  "zeux/meshoptimizer",
  "67a14bf4845963b35b67f857234ab3baf62260d9",
  "src/simplifier.cpp"
 ],
 "clus": [
  "zeux/meshoptimizer",
  "67a14bf4845963b35b67f857234ab3baf62260d9",
  "src/clusterizer.cpp"
 ],
 "cull": [
  "zeux/niagara",
  "4a6e611ffe68ecdead6ca86b665dd9cf0093b472",
  "src/shaders/drawcull.comp.glsl"
 ],
 "tree": [
  "dgreenheck/ez-tree",
  "dcf309bd86bd521083d9c70f01f2de45fdc7c457",
  "src/lib/tree.js"
 ],
 "gjk": [
  "jrouwe/JoltPhysics",
  "188b780ec42eeb4f70464864e7f16dee7ea98968",
  "Jolt/Geometry/GJKClosestPoint.h"
 ],
 "veh": [
  "jrouwe/JoltPhysics",
  "188b780ec42eeb4f70464864e7f16dee7ea98968",
  "Jolt/Physics/Vehicle/VehicleConstraint.cpp"
 ],
 "char": [
  "jrouwe/JoltPhysics",
  "188b780ec42eeb4f70464864e7f16dee7ea98968",
  "Jolt/Physics/Character/CharacterVirtual.cpp"
 ],
 "cs": [
  "erincatto/box2d",
  "1b7aa84014e40caeb90cd80523d08f1473a2ebbc",
  "src/contact_solver.c"
 ],
 "tree2": [
  "erincatto/box2d",
  "1b7aa84014e40caeb90cd80523d08f1473a2ebbc",
  "src/dynamic_tree.c"
 ],
 "clock": [
  "Tonejs/Tone.js",
  "ce3ee8004b378ccaa507638e47d86f9b704ce11a",
  "Tone/core/clock/Clock.ts"
 ],
 "enet": [
  "lsalzman/enet",
  "5a9c537fd464b3c6d3c55e1d3bd47588faf71b42",
  "protocol.c"
 ],
 "sync": [
  "pond3r/ggpo",
  "7ddadef8546a7d99ff0b3530c6056bc8ee4b9c0a",
  "src/lib/ggpo/sync.cpp"
 ],
 "table": [
  "SanderMertens/flecs",
  "be8ba70f19d64d853e19295707645d062bf92082",
  "src/storage/table.c"
 ],
 "ss": [
  "skypjack/entt",
  "1dcd7aab6548786f7672ff578639188bd2f0d837",
  "src/entt/entity/sparse_set.hpp"
 ],
 "enki": [
  "dougbinks/enkiTS",
  "c947c2c4acfc1af535a28ab0bc9af0081242305c",
  "src/TaskScheduler.cpp"
 ],
 "wfc": [
  "mxgmn/WaveFunctionCollapse",
  "de7d22e705e816b62b4d613199d0463820fcaef3",
  "Model.cs"
 ],
 "rr": [
  "recastnavigation/recastnavigation",
  "9f4ce64458dfae86e1239c525ddc219c4e9e06f1",
  "Recast/Source/RecastRegion.cpp"
 ],
 "dq": [
  "recastnavigation/recastnavigation",
  "9f4ce64458dfae86e1239c525ddc219c4e9e06f1",
  "Detour/Source/DetourNavMeshQuery.cpp"
 ],
 "tv": [
  "EricLengyel/Transvoxel",
  "51a494f03c5b024cd153b596bcc7152eb3cc93a6",
  "Transvoxel.cpp"
 ],
 "bvh": [
  "jbikker/tinybvh",
  "58439efd892f6738f7ffc4e7fcf3cd50ecb9a3b2",
  "tiny_bvh.h"
 ],
 "arch": [
  "bevyengine/bevy",
  "5d7fe4cdc66657427f8881769759808039f2cb3a",
  "crates/bevy_ecs/src/archetype.rs"
 ],
 "bin": [
  "ValveSoftware/steam-audio",
  "b93101c9dc1c80c7489b15755aea3e2b69873077",
  "core/src/core/binaural_effect.cpp"
 ],
 "noise": [
  "stegu/webgl-noise",
  "22434e04d7753f7e949e8d724ab3da2864c17a0f",
  "src/noise3D.glsl"
 ],
 "fnl": [
  "Auburn/FastNoiseLite",
  "785f37a9ad76e283586a379675085f2063ae03f7",
  "C/FastNoiseLite.h"
 ],
 "walz": [
  "DominikScholz/walzer",
  "45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea",
  "README.md"
 ],
 "ma": [
  "mackron/miniaudio",
  "877ea4a7c2601c7b0f2a44e83dfac42e6470fea6",
  "miniaudio.h"
 ],
 "hd": [
  "Phyronnaz/HashDAG",
  "efd7d5d869a687a56a12bff890cdbd32163fe6d3",
  "src/dags/hash_dag/hash_dag.h"
 ],
 "sky": [
  "sebh/UnrealEngineSkyAtmosphere",
  "183ead5bdacc701b3b626347a680a2f3cd3d4fbd",
  "Resources/RenderSkyRayMarching.hlsl"
 ],
 "clouds": [
  "fede-vaccaro/TerrainEngine-OpenGL",
  "9e2b8ecf1d3f5c00418032033bc1f464ce47202a",
  "shaders/volumetric_clouds.comp"
 ]
};

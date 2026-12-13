// Lazy demo registry: each demo is its own chunk, loaded only when its card is opened.
export const DEMOS: Record<string, () => Promise<(el: HTMLElement, animated: boolean) => () => void>> = {
  dda: () => import("./dda.ts").then((m) => m.default),
  greedy: () => import("./greedy.ts").then((m) => m.default),
  erosion: () => import("./erosion.ts").then((m) => m.default),
  ocean: () => import("./ocean.ts").then((m) => m.default),
  noise: () => import("./noise.ts").then((m) => (el, a) => m.default(el, a, false)),
  fbm: () => import("./noise.ts").then((m) => (el, a) => m.default(el, a, true)),
  wfc: () => import("./wfc.ts").then((m) => m.default),
  gjk: () => import("./gjk.ts").then((m) => m.default),
  rollback: () => import("./rollback.ts").then((m) => m.default),
  navmesh: () => import("./navmesh.ts").then((m) => m.default),
  lookahead: () => import("./lookahead.ts").then((m) => m.default),
  "sparse-set": () => import("./sparse-set.ts").then((m) => m.default),
  tree: () => import("./tree.ts").then((m) => m.default),
};

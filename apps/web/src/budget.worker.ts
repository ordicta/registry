// Runs the budget harness off the main thread so the page stays responsive while it measures this device.
import { groupById, measureGroup, type Environment } from "../../../packages/core/src/budget.ts";
const fnv = (s: string) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); };
self.onmessage = async (e: MessageEvent) => {
  const g = groupById(e.data.group); if (!g) { (self as any).postMessage({ error: "unknown group" }); return; }
  const ua = navigator.userAgent.slice(0, 300); const cores = navigator.hardwareConcurrency || 1;
  const env: Environment = { id: "browser-" + fnv(ua + "|" + cores), label: "This device in this browser (" + cores + " threads)", runner: "browser worker", cores, user_agent: ua };
  const m = await measureGroup(g, env, { warmup: 2, samples: 7, minMs: 200, tick: (done, total) => { (self as any).postMessage({ progress: done / total }); } });
  (self as any).postMessage({ measurement: m });
};

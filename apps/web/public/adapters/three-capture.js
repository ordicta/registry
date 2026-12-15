// Subsystem Registry capture adapter for three.js (checked with r187 in a browser). MIT licence.
// Records what a three.js renderer drew and under which conditions, as a subsystem-registry.capture.v1 file that
// https://registry.ordicta.com/captures, POST /v1/captures/compare, the MCP tool compare_captures and
// "subreg capture compare" can compare.
//
//   import { captureThree, downloadCapture } from "https://registry.ordicta.com/adapters/three-capture.js";
//   const a = await captureThree({ renderer, scene, camera, label: "before" });
//   // change one thing, keep the camera still
//   const b = await captureThree({ renderer, scene, camera, label: "after" });
//   downloadCapture(a, "before.capture.json"); downloadCapture(b, "after.capture.json");
//
// Nothing is sent anywhere. Timing uses requestAnimationFrame intervals (capped by the display's refresh rate) and the
// CPU time of each render call; GPU time is not measured.

export const CAPTURE_FORMAT = "subsystem-registry.capture.v1";

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v * 1e6) / 1e6 : null);
const hex = (c) => (c && typeof c.getHexString === "function" ? "#" + c.getHexString() : null);

/** Flattened renderer, scene, light and material settings. Keys are stable so two captures line up. */
export function threeSettings(renderer, scene) {
  const s = {
    "renderer.toneMapping": renderer.toneMapping, "renderer.toneMappingExposure": num(renderer.toneMappingExposure), "renderer.outputColorSpace": String(renderer.outputColorSpace),
    "renderer.shadowMap.enabled": !!renderer.shadowMap?.enabled, "renderer.shadowMap.type": renderer.shadowMap?.type ?? null, "renderer.pixelRatio": num(renderer.getPixelRatio()),
    "scene.fog": scene.fog ? (scene.fog.isFogExp2 ? "FogExp2" : "Fog") : null, "scene.background": scene.background ? (scene.background.isColor ? hex(scene.background) : scene.background.isTexture ? "texture" : "other") : null,
    "scene.environment": !!scene.environment, "scene.backgroundIntensity": num(scene.backgroundIntensity), "scene.environmentIntensity": num(scene.environmentIntensity),
  };
  if (scene.fog) { s["scene.fog.color"] = hex(scene.fog.color); if (scene.fog.isFogExp2) s["scene.fog.density"] = num(scene.fog.density); else { s["scene.fog.near"] = num(scene.fog.near); s["scene.fog.far"] = num(scene.fog.far); } }
  const lights = {}, materials = {}; let shadowCasters = 0;
  scene.traverse((o) => {
    if (o.isLight) { lights[o.type] = (lights[o.type] ?? 0) + 1; if (o.castShadow) { shadowCasters++; s["lights." + o.type + ".shadow.mapSize"] ??= o.shadow?.mapSize ? o.shadow.mapSize.x + "x" + o.shadow.mapSize.y : null; } s["lights." + o.type + ".intensity"] ??= num(o.intensity); }
    if (o.isMesh) { if (o.castShadow) shadowCasters++; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m) materials[m.type] = (materials[m.type] ?? 0) + 1; }
  });
  for (const [k, v] of Object.entries(lights)) s["lights." + k] = v; for (const [k, v] of Object.entries(materials)) s["materials." + k] = v; s["shadow.casters"] = shadowCasters;
  return s;
}

const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

/**
 * Renders the scene for a number of frames and returns a capture.
 * options: renderer, scene, camera (required); label; frames (default 120, after 10 warm-up frames);
 * image (default true: keep a PNG of the last frame in the file); settings (extra key/value pairs, e.g. your own
 * quality switches); render (your own render function, e.g. an EffectComposer's render).
 */
export async function captureThree({ renderer, scene, camera, label = "", frames = 120, image = true, settings = {}, render }) {
  if (!renderer || !scene || !camera) throw new Error("captureThree needs renderer, scene and camera");
  const draw = render ?? (() => renderer.render(scene, camera));
  for (let i = 0; i < 10; i++) { await nextFrame(); draw(); }
  const frameMs = [], cpuMs = []; let prev = await nextFrame();
  for (let i = 0; i < frames; i++) { const t = await nextFrame(); const t0 = performance.now(); draw(); cpuMs.push(performance.now() - t0); frameMs.push(t - prev); prev = t; }
  const autoReset = renderer.info.autoReset; renderer.info.autoReset = false; renderer.info.reset(); draw(); const info = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; renderer.info.autoReset = autoReset;
  let picture; if (image) { draw(); const c = renderer.domElement; picture = { width: c.width, height: c.height, data_url: c.toDataURL("image/png") }; }
  camera.updateMatrixWorld(); const p = camera.position.clone(), q = camera.quaternion.clone(); camera.getWorldPosition(p); camera.getWorldQuaternion(q);
  let objects = 0, meshes = 0, lights = 0; scene.traverse((o) => { objects++; if (o.isMesh) meshes++; if (o.isLight) lights++; });
  const extra = {}; for (const [k, v] of Object.entries(settings)) extra[k] = typeof v === "number" ? num(v) : v === undefined ? null : typeof v === "object" && v !== null ? JSON.stringify(v) : v;
  const revision = typeof window !== "undefined" && window.__THREE__ ? String(window.__THREE__) : "unknown";
  return {
    format: CAPTURE_FORMAT, label, engine: { name: "three.js", version: revision }, captured_at: new Date().toISOString(),
    scene: { name: scene.name || undefined, objects, meshes, lights, draw_calls: info.calls, triangles: info.triangles },
    camera: { position: p.toArray().map(num), quaternion: q.toArray().map(num), fov: camera.isPerspectiveCamera ? num(camera.fov) : undefined, near: num(camera.near), far: num(camera.far), zoom: num(camera.zoom) },
    viewport: { width: renderer.domElement.width, height: renderer.domElement.height, pixel_ratio: num(renderer.getPixelRatio()) },
    settings: { ...threeSettings(renderer, scene), ...extra },
    timing: { method: "requestAnimationFrame interval", frame_ms: frameMs.map(num), cpu_ms: cpuMs.map(num) },
    ...(picture && { image: picture }),
  };
}

/** Saves a capture as a JSON file in the browser. */
export function downloadCapture(capture, name = "capture.json") {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(capture)], { type: "application/json" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

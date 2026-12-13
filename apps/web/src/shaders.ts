// Shader previews. Gallery tiles share ONE offscreen WebGL2 context and copy each frame into a small 2D canvas,
// so 30+ live tiles cost one GPU context. Only visible tiles render; resolution is capped; reduced motion shows one frame.
// The entry page uses WebGPU with the slangc WGSL when available, else WebGL2 with the GLSL ES output.
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const srcCache = new Map<string, Promise<string>>();
export const source = (id: string, lang: string) => { const k = id + ":" + lang; if (!srcCache.has(k)) srcCache.set(k, fetch("/v1/shaders/" + encodeURIComponent(id) + "/source/" + lang).then((r) => { if (!r.ok) throw new Error("source " + r.status); return r.text(); })); return srcCache.get(k)!; };
const VS = "#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.0,1.0);}";
function glProgram(gl: WebGL2RenderingContext, fs: string) {
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) ?? "compile failed"); return o; };
  const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link failed");
  if (gl.getProgramParameter(p, gl.ACTIVE_UNIFORM_BLOCKS) > 0) gl.uniformBlockBinding(p, 0, 0);
  return p;
}
function glKit(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "low-power" }) as WebGL2RenderingContext | null;
  if (!gl) return null;
  const ubo = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferData(gl.UNIFORM_BUFFER, 16, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const progs = new Map<string, WebGLProgram | Error>();
  return { gl, prog(id: string, fs: string) { if (!progs.has(id)) { try { progs.set(id, glProgram(gl, fs)); } catch (e) { progs.set(id, e as Error); } } return progs.get(id)!; },
    draw(p: WebGLProgram, w: number, h: number, t: number) { gl.viewport(0, 0, w, h); gl.useProgram(p); gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, new Float32Array([w, h, t, 0])); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
}

// ---------- gallery tiles ----------
type Tile = { id: string; cv: HTMLCanvasElement; ctx: CanvasRenderingContext2D; visible: boolean; fs?: string; err?: string; t0: number; drawn: boolean };
export function tiles(els: HTMLCanvasElement[]) {
  const off = document.createElement("canvas"); const kit = glKit(off);
  if (!kit) { for (const c of els) c.parentElement?.classList.add("no-gl"); return () => {}; }
  const list: Tile[] = els.map((cv) => ({ id: cv.dataset.shader!, cv, ctx: cv.getContext("2d")!, visible: false, t0: performance.now() - Math.random() * 4000, drawn: false }));
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const size = (t: Tile) => { const w = Math.min(t.cv.clientWidth, 420); const h = Math.round(w * 9 / 16); t.cv.width = Math.round(w * dpr); t.cv.height = Math.round(h * dpr); };
  const io = new IntersectionObserver((es) => { for (const e of es) { const t = list.find((x) => x.cv === e.target)!; t.visible = e.isIntersecting; if (t.visible && !t.fs && !t.err) source(t.id, "glsl-es").then((s) => (t.fs = s)).catch((x) => (t.err = String(x))); } }, { rootMargin: "100px" });
  list.forEach((t) => { size(t); io.observe(t.cv); });
  const ro = new ResizeObserver(() => list.forEach((t) => { size(t); t.drawn = false; })); list.forEach((t) => ro.observe(t.cv));
  let raf = 0, rr = 0; let hidden = false; const vis = () => (hidden = document.visibilityState !== "visible"); document.addEventListener("visibilitychange", vis);
  const frame = () => {
    raf = requestAnimationFrame(frame); if (hidden) return;
    const ready = list.filter((t) => t.visible && t.fs && !(reduced() && t.drawn)); if (!ready.length) return;
    const budget = Math.min(ready.length, 4); // at most 4 tile draws per frame, round robin: ~15-60 fps per tile
    for (let i = 0; i < budget; i++) {
      const t = ready[(rr + i) % ready.length]; const p = kit.prog(t.id, t.fs!);
      if (p instanceof Error) { t.err = p.message; t.cv.parentElement?.classList.add("no-gl"); continue; }
      if (off.width !== t.cv.width || off.height !== t.cv.height) { off.width = t.cv.width; off.height = t.cv.height; }
      kit.draw(p, off.width, off.height, reduced() ? 3.0 : (performance.now() - t.t0) / 1000);
      t.ctx.drawImage(off, 0, 0); t.drawn = true;
    }
    rr = (rr + budget) % Math.max(ready.length, 1);
  };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", vis); kit.gl.getExtension("WEBGL_lose_context")?.loseContext(); };
}

// ---------- entry preview ----------
const WGSL_VS = "@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> { let p = vec2<f32>(f32((i << 1u) & 2u), f32(i & 2u)); return vec4<f32>(p * 2.0 - 1.0, 0.0, 1.0); }";
export async function preview(cv: HTMLCanvasElement, id: string, onInfo: (s: string) => void) {
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const fit = () => { const w = Math.min(cv.clientWidth, 960); cv.width = Math.round(w * dpr); cv.height = Math.round(w * 9 / 16 * dpr); };
  fit();
  let draw: (t: number) => void = () => {}; let backend = "";
  const gpu = (navigator as any).gpu;
  if (gpu) {
    try {
      const adapter = await gpu.requestAdapter({ powerPreference: "low-power" }); if (!adapter) throw new Error("no adapter");
      const device = await adapter.requestDevice(); const wgsl = await source(id, "wgsl");
      const ctx = cv.getContext("webgpu") as any; const format = gpu.getPreferredCanvasFormat(); ctx.configure({ device, format, alphaMode: "opaque" });
      device.pushErrorScope("validation");
      const pipeline = device.createRenderPipeline({ layout: "auto", vertex: { module: device.createShaderModule({ code: WGSL_VS }), entryPoint: "vs" }, fragment: { module: device.createShaderModule({ code: wgsl }), entryPoint: "fragMain", targets: [{ format }] }, primitive: { topology: "triangle-list" } });
      const e = await device.popErrorScope(); if (e) throw new Error(e.message);
      const ubuf = device.createBuffer({ size: 16, usage: 0x40 | 0x08 }); // UNIFORM | COPY_DST
      const bind = device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ubuf } }] });
      draw = (t) => { device.queue.writeBuffer(ubuf, 0, new Float32Array([cv.width, cv.height, t, 1])); const enc = device.createCommandEncoder(); const pass = enc.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(), loadOp: "clear", storeOp: "store", clearValue: { r: 0, g: 0, b: 0, a: 1 } }] }); pass.setPipeline(pipeline); pass.setBindGroup(0, bind); pass.draw(3); pass.end(); device.queue.submit([enc.finish()]); };
      backend = "WebGPU · WGSL";
    } catch { backend = ""; }
  }
  if (!backend) {
    const kit = glKit(cv); if (!kit) { onInfo("No WebGPU or WebGL2 here"); return () => {}; }
    const p = kit.prog(id, await source(id, "glsl-es")); if (p instanceof Error) { onInfo("Shader failed: " + p.message.slice(0, 120)); return () => {}; }
    draw = (t) => kit.draw(p, cv.width, cv.height, t); backend = "WebGL2 · GLSL ES";
  }
  onInfo(backend);
  let playing = !reduced(), t = 3.0, last = performance.now(), raf = 0, visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(cv);
  const loop = (now: number) => { raf = requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (playing && visible && document.visibilityState === "visible") { t += dt; draw(t); } };
  draw(t); raf = requestAnimationFrame(loop);
  const ro = new ResizeObserver(() => { fit(); draw(t); }); ro.observe(cv);
  const ctl = { stop() { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); }, toggle() { playing = !playing; return playing; }, get playing() { return playing; } };
  return ctl;
}

import { define, backdrop, tag, vignette, pal, noise2, fbm } from "../../../packages/visuals/src/kit.ts";
// Lens flare following three.js Lensflare (examples/jsm/objects/Lensflare.js, MIT). A dusk scene with a silhouetted tree line is rendered to a mask;
// for each panel the 16x16 pixels around the sun become magenta where the mask is clear, nine samples give visibility = mean(r) * (1 - mean(g)) *
// mean(b), and flare sprites are placed at sun + (-2 * sun) * distance in normalised screen space and faded by that visibility.
type S = { mask: Uint8Array[] }; const PW = 300, PH = 230;
const SUNS: [number, number][] = [[0.78, 0.22], [0.62, 0.43]];
const ELS: [number, number, string][] = [[0, 30, "255,225,170"], [0.25, 6, "170,210,255"], [0.45, 14, "210,160,255"], [0.6, 5, "255,200,150"], [0.8, 22, "140,190,255"], [1, 10, "255,210,170"]];
export default define<S>({ domain: "rendering", seed: 5, params: { probe: "16x16", samples: 9, elements: ELS.length }, illustrative: true, animated: false,
  alt: "Two dusk scenes side by side, each with a sun over a dark tree line and a chain of soft coloured flare discs running from the sun through the image centre to the far side. On the left the sun is in open sky and the flares are bright. On the right the sun sits low among the branches and the flares are much fainter. A small enlarged square under each scene shows the 16 by 16 pixel probe around the sun: solid magenta on the left, magenta broken by black branches on the right, with nine orange sample dots and the visibility value printed beside it.",
  setup: () => { const n = fbm(noise2(5), 5); const mask = SUNS.map(() => { const m = new Uint8Array(PW * PH); for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const ridge = PH * (0.52 + 0.12 * n(x * 0.02, 3.1)) - Math.max(0, n(x * 0.09, y * 0.09) + 0.15) * 70 * Math.exp(-((x - PW * 0.62) ** 2) / 900); m[y * PW + x] = y > ridge ? 1 : 0; } return m; }); return { mask }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const { ctx } = g;
    SUNS.forEach(([ux, uy], pi) => { const X0 = 14 + pi * (PW + 12), Y0 = 40; const m = s.mask[pi]; const sx = ux * PW, sy = uy * PH;
      const cv = new OffscreenCanvas(PW, PH); const c2 = cv.getContext("2d")!; const gr = c2.createLinearGradient(0, 0, 0, PH); gr.addColorStop(0, "#22385e"); gr.addColorStop(0.55, "#d9825a"); gr.addColorStop(1, "#3a1f2a"); c2.fillStyle = gr; c2.fillRect(0, 0, PW, PH);
      const sg = c2.createRadialGradient(sx, sy, 0, sx, sy, 40); sg.addColorStop(0, "rgba(255,250,225,1)"); sg.addColorStop(0.2, "rgba(255,235,190,0.9)"); sg.addColorStop(1, "rgba(255,200,150,0)"); c2.fillStyle = sg; c2.fillRect(0, 0, PW, PH);
      const im = c2.getImageData(0, 0, PW, PH); for (let i = 0; i < PW * PH; i++) if (m[i]) { im.data[i * 4] = 8; im.data[i * 4 + 1] = 8; im.data[i * 4 + 2] = 12; } c2.putImageData(im, 0, 0);
      // probe
      const probe: number[][] = []; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = Math.round(sx - 8 + i), y = Math.round(sy - 8 + j); probe.push(m[y * PW + x] ? [0, 0, 0] : [1, 0, 1]); }
      let r = 0, gg = 0, b = 0; for (const u of [0.1, 0.5, 0.9]) for (const v of [0.1, 0.5, 0.9]) { const q = probe[Math.floor(v * 16) * 16 + Math.floor(u * 16)]; r += q[0]; gg += q[1]; b += q[2]; } const vis = (r / 9) * (1 - gg / 9) * (b / 9);
      c2.globalCompositeOperation = "lighter"; const nx = (sx / PW) * 2 - 1, ny = (sy / PH) * 2 - 1;
      for (const [d, sz, col] of ELS) { const ex = ((nx - 2 * nx * d + 1) / 2) * PW, ey = ((ny - 2 * ny * d + 1) / 2) * PH; const rad = sz * 1.3; const fg = c2.createRadialGradient(ex, ey, 0, ex, ey, rad); fg.addColorStop(0, "rgba(" + col + "," + 0.5 * vis + ")"); fg.addColorStop(0.7, "rgba(" + col + "," + 0.18 * vis + ")"); fg.addColorStop(1, "rgba(" + col + ",0)"); c2.fillStyle = fg; c2.beginPath(); c2.arc(ex, ey, rad, 0, Math.PI * 2); c2.fill(); }
      ctx.drawImage(cv, X0, Y0); ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(X0, Y0, PW, PH);
      const zx = X0 + 6, zy = Y0 + PH + 8, zs = 4; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const q = probe[j * 16 + i]; ctx.fillStyle = q[0] ? "#ff00ff" : "#080810"; ctx.fillRect(zx + i * zs, zy + j * zs, zs, zs); }
      ctx.fillStyle = "#ffb454"; for (const u of [0.1, 0.5, 0.9]) for (const v of [0.1, 0.5, 0.9]) { ctx.beginPath(); ctx.arc(zx + u * 64, zy + v * 64, 2, 0, Math.PI * 2); ctx.fill(); }
      tag(g, "probe: visibility " + vis.toFixed(2), zx + 74, zy + 32, { size: 10, color: pi ? p.glow : undefined }); });
    vignette(g, 0.1); tag(g, "Lens flare: sprites on a line through the centre, faded by a 16-pixel probe", 16, 18, { maxW: 610, color: p.glow }); } });

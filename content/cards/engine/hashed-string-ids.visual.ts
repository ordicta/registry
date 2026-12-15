import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// 32-bit FNV-1a, as in EnTT's hashed_string (MIT), run on 12,000 generated asset names; each dot is one name placed by
// the top 16 bits (across) and bottom 16 bits (down) of its hash. Two known collisions are hashed and marked.
const fnv = (s: string) => { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i) & 255; h = Math.imul(h, 16777619) >>> 0; } return h; };
const hx = (n: number) => "0x" + n.toString(16).padStart(8, "0");
type S = { pts: number[]; c1: number; c2: number };
export default define<S>({ domain: "engine", seed: 5, params: { names: 12000, bits: 32, hash: "FNV-1a" }, illustrative: false, animated: false,
  alt: "A square field of 12,000 small dots, one per generated asset name, placed by the two halves of each name's 32-bit FNV-1a hash; they fill the square evenly with no clumps. Two highlighted rings mark collisions found by hashing: costarring and liquid land on the same point, and declinate and macallums on another. Labels give the hex value of each collision and the start value and prime of the hash.",
  setup: () => { const pts: number[] = []; const kinds = ["tree", "rock", "crate", "door", "lamp", "fern"]; for (let i = 0; i < 12000; i++) pts.push(fnv("asset/" + kinds[i % 6] + "_" + i)); return { pts, c1: fnv("costarring"), c2: fnv("declinate") }; },
  draw(g, s) { backdrop(g, "engine", false); const p = pal("engine"); const { ctx } = g; const X0 = 40, Y0 = 44, SZ = 296;
    ctx.fillStyle = p.a; for (const v of s.pts) { ctx.globalAlpha = 0.75; ctx.fillRect(X0 + ((v >>> 16) / 65536) * SZ, Y0 + ((v & 65535) / 65536) * SZ, 1.6, 1.6); } ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.strokeRect(X0, Y0, SZ, SZ);
    const mark = (v: number, col: string) => { const x = X0 + ((v >>> 16) / 65536) * SZ, y = Y0 + ((v & 65535) / 65536) * SZ; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.stroke(); return [x, y]; };
    mark(s.c1, "#ffb454"); mark(s.c2, "#c79bff");
    tag(g, "12,000 names, x = top 16 bits, y = bottom 16 bits", X0, 26, { size: 10, maxW: 300 });
    tag(g, "h = 0x811c9dc5", 360, 80, { size: 12 }); tag(g, "for each byte: h = (h xor byte) x 16777619", 360, 108, { size: 11, maxW: 270 });
    tag(g, "costarring = " + hx(s.c1), 360, 160, { size: 11, color: "#ffb454", maxW: 270 }); tag(g, "liquid     = " + hx(fnv("liquid")), 360, 184, { size: 11, color: "#ffb454", maxW: 270 });
    tag(g, "declinate  = " + hx(s.c2), 360, 222, { size: 11, color: "#c79bff", maxW: 270 }); tag(g, "macallums  = " + hx(fnv("macallums")), 360, 246, { size: 11, color: "#c79bff", maxW: 270 });
    tag(g, "collisions are rare but real: rename one", 360, 290, { size: 11, maxW: 270 });
    vignette(g, 0.12); tag(g, "Hashed string IDs (32-bit FNV-1a)", 360, 40, { maxW: 270, color: p.glow }); } });

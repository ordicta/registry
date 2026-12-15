import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Portrait beside typewriter text; mouth opens on letters, closes on spaces and punctuation.
const LINE = "Welcome, traveller. Rest here, friend!";
export default define<null>({ domain: "ui", seed: 4, params: { chars: LINE.length }, illustrative: true, animated: true, seconds: 10, stillAt: 0.35,
  alt: "A dialogue box with a bust portrait of a character on the left and text typing out letter by letter on the right. The portrait's mouth is open while a letter is being typed, closed on spaces and after punctuation, and the eyes blink now and then. Below, a strip shows each character of the line coloured as speech, space or pause, with a marker at the current character.",
  setup: () => null,
  draw(g) { backdrop(g, "ui", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    const n = Math.min(LINE.length, Math.floor(clamp((u - 0.5) / 6.5) * LINE.length));
    const ch = n > 0 ? LINE[n - 1] : " "; const speaking = /[a-z]/i.test(ch) && u < 7.2;
    const mouth = speaking ? (Math.floor(T * 9) % 2 ? 2 : 1) : 0;
    const blink = (T % 3.1) < 0.15;
    ctx.fillStyle = "#1a2030"; rrect(ctx, 30, 60, 580, 190, 10); ctx.fill(); ctx.strokeStyle = "#8fa3c4"; ctx.lineWidth = 2; ctx.stroke();
    // portrait
    ctx.fillStyle = "#2a3550"; rrect(ctx, 46, 76, 150, 158, 8); ctx.fill();
    const br = Math.sin(T * 2) * 1.5;
    ctx.fillStyle = "#5b3f8a"; ctx.beginPath(); ctx.ellipse(121, 250, 60, 50, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#e8c19a"; ctx.beginPath(); ctx.ellipse(121, 150 + br, 42, 50, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#6b4423"; ctx.beginPath(); ctx.ellipse(121, 118 + br, 46, 28, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(76, 118 + br, 10, 50); ctx.fillRect(156, 118 + br, 10, 50);
    ctx.fillStyle = "#1a1020"; if (blink) { ctx.fillRect(100, 148 + br, 12, 2); ctx.fillRect(130, 148 + br, 12, 2); } else { ctx.beginPath(); ctx.arc(106, 148 + br, 4, 0, 7); ctx.arc(136, 148 + br, 4, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#8a3a3a"; if (mouth === 0) ctx.fillRect(112, 176 + br, 18, 3); else if (mouth === 1) { ctx.beginPath(); ctx.ellipse(121, 178 + br, 8, 5, 0, 0, 7); ctx.fill(); } else { ctx.beginPath(); ctx.ellipse(121, 179 + br, 9, 9, 0, 0, 7); ctx.fill(); }
    tag(g, "Mira", 104, 226, { size: 12, color: "#ffe08a" });
    ctx.fillStyle = "#eef2f8"; ctx.font = "18px sans-serif"; ctx.fillText(LINE.slice(0, n), 220, 150);
    tag(g, mouth ? "mouth moving: letter" : "mouth closed: space or pause", 220, 215, { size: 11, color: mouth ? "#9be28a" : MUTED });
    // strip
    ctx.font = "14px monospace"; const cw = 14; const x0 = 320 - LINE.length * cw / 2;
    for (let i = 0; i < LINE.length; i++) { const c = LINE[i]; const col = /[a-z]/i.test(c) ? "#9be28a" : /s/.test(c) ? "#5b6b8a" : "#ffb27a"; ctx.fillStyle = i < n ? col : "rgba(255,255,255,0.15)"; ctx.fillText(c === " " ? "_" : c, x0 + i * cw, 300); }
    if (n > 0) { ctx.fillStyle = "#ffe08a"; ctx.fillRect(x0 + (n - 1) * cw, 306, cw - 2, 3); }
    tag(g, "green: speech   grey: space   orange: pause", 200, 335, { size: 10, color: MUTED });
    vignette(g, 0.25); tag(g, "Talking portraits: mouth follows the typed letters", 16, 24, { maxW: 610, color: INK }); } });

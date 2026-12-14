import { define, backdrop, tag, hex, css, clamp, dot } from "../../../packages/visuals/src/kit.ts";
// The signalling protocol run for real. A room server announces each arrival to the peers already inside; each of those peers sends an offer, the newcomer
// answers, ICE candidates cross in both directions, and the data link is up once both sides have them. All handshake traffic goes through the server.
// At 9.0 s the server goes down: existing links keep passing data, a new player cannot join.
type Msg = { from: number; to: number; kind: "newpeer" | "offer" | "answer" | "ice"; t0: number; t1: number; hop: "up" | "down" };
const LAT = 0.15; const JOIN = [0.4, 1.8, 3.6, 5.4]; const DOWN = 9.0; const LOOP = 12;
export default define<any>({ domain: "networking", seed: 5, params: { peers: 4, latencyOneWaySeconds: LAT }, illustrative: true, animated: true, seconds: LOOP, stillAt: 0.7,
  alt: "A server box at the top and four player nodes below it. Players join one after another. For each new player the server sends a new-peer notice to the players already in the room, each of those sends an offer through the server, the newcomer answers, candidates are exchanged, and then a solid direct link appears between the two players. Handshake messages are small coloured dots that travel up to the server and back down. After the server turns red and goes offline the direct links stay solid and small data packets keep moving along them, while a fifth player's attempt to join fails.",
  setup() { const msgs: Msg[] = []; const links: { a: number; b: number; up: number }[] = []; const push = (from: number, to: number, kind: Msg["kind"], t: number) => { msgs.push({ from, to, kind, t0: t, t1: t + LAT, hop: "up" }); msgs.push({ from, to, kind, t0: t + LAT, t1: t + 2 * LAT, hop: "down" }); return t + 2 * LAT; };
    JOIN.forEach((tj, n) => { for (let o = 0; o < n; o++) { const tn = tj + LAT; // server announces to peer o
      msgs.push({ from: -1, to: o, kind: "newpeer", t0: tj, t1: tn, hop: "down" }); const tOffer = push(o, n, "offer", tn + 0.1 + 0.08 * o); const tAns = push(n, o, "answer", tOffer + 0.12); const a1 = push(o, n, "ice", tAns + 0.05), a2 = push(n, o, "ice", tAns + 0.1); links.push({ a: o, b: n, up: Math.max(a1, a2) + 0.25 }); } });
    return { msgs, links }; },
  draw(g, S) { backdrop(g, "networking", false); const { ctx } = g; const T = g.still ? 8.4 : g.t * LOOP; const sv: [number, number] = [320, 62]; const pos: [number, number][] = [[110, 232], [250, 296], [390, 296], [530, 232]];
    const serverUp = T < DOWN; const joined = (n: number) => T >= JOIN[n];
    // server
    ctx.fillStyle = serverUp ? "rgba(96,165,250,0.18)" : "rgba(255,107,107,0.2)"; ctx.strokeStyle = serverUp ? "#60a5fa" : "#ff6b6b"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(sv[0] - 64, sv[1] - 22, 128, 44, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#eaf1f8"; ctx.font = "700 11px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("room server", sv[0], sv[1] - 2); ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.fillStyle = serverUp ? "#9cc4ff" : "#ff9a9a"; ctx.fillText(serverUp ? "relays handshakes only" : "offline", sv[0], sv[1] + 12);
    // spokes
    pos.forEach((p, n) => { if (!joined(n)) return; if (!serverUp && T > DOWN) { ctx.setLineDash([2, 4]); ctx.strokeStyle = "rgba(255,107,107,0.25)"; } else { ctx.setLineDash([]); ctx.strokeStyle = "rgba(96,165,250,0.28)"; } ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sv[0], sv[1] + 22); ctx.lineTo(p[0], p[1] - 14); ctx.stroke(); ctx.setLineDash([]); });
    // links
    let up = 0; for (const l of S.links as { a: number; b: number; up: number }[]) { const a = pos[l.a], b = pos[l.b]; if (!joined(l.b)) continue; const done = T >= l.up; if (done) up++;
      ctx.strokeStyle = done ? "#6ee7b7" : "rgba(255,255,255,0.22)"; ctx.lineWidth = done ? 2.4 : 1.2; ctx.setLineDash(done ? [] : [4, 4]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
      if (done) { const ph = ((T * 1.6 + l.a * 0.37 + l.b * 0.21) % 1); for (const dir of [1, -1]) { const u = dir > 0 ? ph : 1 - ph; ctx.fillStyle = dir > 0 ? "#ffffff" : "#7dd3fc"; ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + dir * 4, 2.2, 0, 6.3); ctx.fill(); } } }
    // peers
    pos.forEach((p, n) => { if (!joined(n)) return; dot(ctx, p[0], p[1], 15, "rgba(110,231,183,0.2)"); dot(ctx, p[0], p[1], 11, "#6ee7b7", 8); ctx.fillStyle = "#06090e"; ctx.font = "800 11px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(String.fromCharCode(65 + n), p[0], p[1] + 4); });
    // messages
    const col: Record<string, string> = { newpeer: "#a3e635", offer: "#fbbf24", answer: "#60a5fa", ice: "#c4b5fd" };
    for (const m of S.msgs as Msg[]) { if (T < m.t0 || T > m.t1) continue; if (m.t0 >= DOWN) continue; const u = (T - m.t0) / (m.t1 - m.t0); let a: [number, number], b: [number, number];
      if (m.hop === "up") { a = pos[m.from]; b = [sv[0], sv[1] + 22]; } else { a = [sv[0], sv[1] + 22]; b = pos[m.to]; }
      ctx.fillStyle = col[m.kind]; ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 3.6, 0, 6.3); ctx.fill(); }
    // failed join
    if (T > 10.2 && T < 12) { const x = 600, y = 120; ctx.setLineDash([3, 3]); ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.beginPath(); ctx.arc(x, y, 12, 0, 6.3); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = "#ff9a9a"; ctx.font = "800 12px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("E", x, y + 4); tag(g, "cannot join: no server", x - 40, y + 26, { size: 9, align: "center", maxW: 150, color: "#ffb4b4" }); }
    // legend + counts
    const lg: [string, string][] = [["new peer", "newpeer"], ["offer", "offer"], ["answer", "answer"], ["candidate", "ice"]]; lg.forEach(([n, k], i) => { ctx.fillStyle = col[k]; ctx.beginPath(); ctx.arc(30 + i * 78, 24, 4, 0, 6.3); ctx.fill(); ctx.fillStyle = "#c8d4e3"; ctx.font = "600 9.5px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText(n, 38 + i * 78, 27); });
    const nj = [0, 1, 2, 3].filter(joined).length; tag(g, nj + " players, " + up + " of " + (nj * (nj - 1)) / 2 + " links up", 118, 340, { size: 10, align: "center", maxW: 220 }); tag(g, serverUp ? "white and cyan dots: game data" : "server down: direct links keep running", 470, 340, { size: 10, align: "center", maxW: 300, color: serverUp ? "#c8d4e3" : "#ffb4b4" }); } });

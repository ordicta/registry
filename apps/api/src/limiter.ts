import { DurableObject } from "cloudflare:workers";
// One instance per token hash or client IP. Fixed one-minute and one-day windows.
export class RateLimiter extends DurableObject {
  async fetch(req: Request) {
    const { perMinute, perDay } = (await req.json()) as { perMinute: number; perDay: number };
    const t = Date.now(); const min = Math.floor(t / 60000); const day = Math.floor(t / 864e5);
    const s = ((await this.ctx.storage.get("s")) as any) ?? { min, m: 0, day, d: 0 };
    if (s.min !== min) { s.min = min; s.m = 0; } if (s.day !== day) { s.day = day; s.d = 0; }
    if (s.m >= perMinute || s.d >= perDay) return Response.json({ ok: false, retryAfter: s.m >= perMinute ? 60 - Math.floor((t % 60000) / 1000) : 86400 - Math.floor((t % 864e5) / 1000), remaining: 0 });
    s.m++; s.d++; await this.ctx.storage.put("s", s);
    return Response.json({ ok: true, retryAfter: 0, remaining: Math.min(perMinute - s.m, perDay - s.d) });
  }
}

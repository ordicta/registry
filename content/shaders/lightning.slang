/*---
id: shader.lightning
title: Electric arc
summary: A crackling arc made from noise-displaced glowing lines.
techniques: [fbm, glow, distance-fields]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  The arc is a horizontal line whose height is shifted by fast-changing noise. Brightness falls off as one over the distance to that line, which gives a glow with a hot core. Three arcs with different noise seeds are added, and a flicker term varies their strength over time.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 col = float3(0.01, 0.0, 0.03);
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float y = (fbm(float2(uv.x * 3.0 + fi * 10.0, time * 4.0 + fi)) - 0.5) * 0.8 * (1.0 - uv.x * uv.x * 0.4);
        float d = abs(uv.y - y);
        float flick = 0.6 + 0.4 * sin(time * 30.0 + fi * 2.0);
        col += float3(0.4, 0.6, 1.0) * 0.012 / (d + 0.004) * flick;
    }
    return float4(gammaOut(tonemap(col)), 1.0);
}

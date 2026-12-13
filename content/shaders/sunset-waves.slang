/*---
id: shader.sunset-waves
title: Sunset over waves
summary: Layered wave silhouettes in front of a low sun.
techniques: [layering, sine-fields, atmospheric-gradient]
related: [water.fft-ocean]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  The sky is a vertical gradient with a sun disc and a soft glow. Seven bands of water are drawn back to front; each is the area under a sum of sines, moving faster and taking a darker colour as it gets nearer. This painter-style layering is a flat stand-in for depth, not a water simulation.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res;
    float2 sunp = float2(0.5, 0.55);
    float2 d = (uv - sunp) * float2(res.x / res.y, 1.0);
    float3 col = lerp(float3(1.0, 0.55, 0.3), float3(0.25, 0.1, 0.35), uv.y);
    col += float3(1.0, 0.7, 0.4) * exp(-length(d) * 6.0) * 0.8;
    col = lerp(col, float3(1.0, 0.95, 0.8), smoothstep(0.08, 0.075, length(d)));
    for (int i = 0; i < 7; i++) {
        float fi = float(i);
        float y = 0.5 - fi * 0.07 + 0.015 * sin(uv.x * (8.0 + fi * 3.0) + time * (0.5 + fi * 0.3)) + 0.008 * sin(uv.x * 23.0 - time * (1.0 + fi * 0.4));
        float3 wc = lerp(float3(0.55, 0.25, 0.4), float3(0.05, 0.05, 0.15), fi / 6.0);
        col = lerp(col, wc, smoothstep(y + 0.003, y - 0.003, uv.y));
    }
    return float4(col, 1.0);
}

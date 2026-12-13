/*---
id: shader.rose-curves
title: Spirograph roses
summary: Glowing rose curves drawn as distance fields.
techniques: [parametric-curves, glow]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  A rose curve has radius cos(k times angle). For each pixel the shader compares its own radius with the curve's radius at its angle, giving an approximate distance to the curve, and draws a soft glowing line. Three roses with different petal counts rotate at different speeds and are added together.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 col = float3(0.0, 0.0, 0.02);
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float2 q = rot(uv, time * (0.2 + fi * 0.15));
        float r = length(q), a = atan2(q.y, q.x);
        float k = 3.0 + fi * 2.0;
        float d = abs(r - 0.8 * abs(cos(k * a * 0.5)));
        col += rainbow(fi * 0.3 + time * 0.05) * 0.006 / (d + 0.005);
    }
    return float4(gammaOut(tonemap(col)), 1.0);
}

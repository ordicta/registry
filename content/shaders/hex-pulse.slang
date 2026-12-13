/*---
id: shader.hex-pulse
title: Hex grid pulse
summary: A honeycomb whose cells light up in waves from the centre.
techniques: [hex-tiling, distance-fields]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  A hexagonal grid is two offset rectangular grids; for each pixel the shader picks the nearer of the two cell centres. The hex distance to that centre draws the cell outline, and the cell's distance from the screen centre, minus time, sets when it lights up, so a pulse ripples outwards.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y * 5.0;
    float2 r = float2(1.0, 1.7320508);
    float2 h = r * 0.5;
    float2 a = modf2(uv, r) - h;
    float2 b = modf2(uv - h, r) - h;
    float2 gv = dot(a, a) < dot(b, b) ? a : b;
    float2 id = uv - gv;
    float2 ag = abs(gv);
    float hx = max(dot(ag, normalize(float2(1.0, 1.7320508))), ag.x);
    float edge = smoothstep(0.5, 0.45, hx);
    float pulse = 0.5 + 0.5 * sin(length(id) * 1.2 - time * 3.0);
    float3 col = lerp(float3(0.02, 0.03, 0.06), rainbow(length(id) * 0.05 + 0.5) * (0.2 + 0.8 * pulse * pulse), edge);
    return float4(col, 1.0);
}

/*---
id: shader.kaleidoscope
title: Kaleidoscope
summary: Mirror folds in polar space turn drifting noise into a kaleidoscope.
techniques: [symmetry-folding, polar-coordinates, fbm]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  The angle around the centre is folded into one wedge and mirrored, so whatever is drawn in that wedge repeats eight times. Inside the wedge the shader draws drifting noise with a palette. Folding is cheap and works for any pattern: it only changes the coordinates before the pattern is evaluated.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float r = length(uv), a = atan2(uv.y, uv.x) + time * 0.1;
    float n = 8.0, w = TAU / n;
    a = modf1(a, w); a = abs(a - w * 0.5);
    float2 p = float2(cos(a), sin(a)) * r;
    float f = fbm(p * 3.0 + float2(time * 0.2, 0.0));
    float3 col = palette(f + r * 0.3 - time * 0.05, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 1.0), float3(0.3, 0.2, 0.2));
    col *= smoothstep(1.5, 0.3, r) * (0.6 + 0.6 * f);
    return float4(col, 1.0);
}

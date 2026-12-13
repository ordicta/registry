/*---
id: shader.truchet
title: Truchet arcs
summary: Random quarter-circle tiles join into endless flowing paths.
techniques: [tiling, hashing]
related: [procedural.wave-function-collapse]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Truchet tiles each hold two quarter-circle arcs linking the midpoints of their edges. Flipping each tile at random by a hash of its grid cell still lines every arc up with its neighbours, so the arcs join into long winding paths. A dash pattern along the arcs scrolls with time.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 p = fragCoord / res.y * 8.0 + float2(time * 0.2, 0.0);
    float2 ip = floor(p), fp = frac(p) - 0.5;
    if (hash21(ip) > 0.5) fp.x = -fp.x;
    float2 c = fp.x > -fp.y ? float2(0.5, 0.5) : float2(-0.5, -0.5);
    float2 q = fp - c;
    float d = abs(length(q) - 0.5);
    float ang = atan2(q.y, q.x);
    float dash = step(0.5, frac(ang * 2.0 / PI * 2.0 - time * 1.5));
    float3 bg = float3(0.05, 0.06, 0.1);
    float3 col = lerp(bg, rainbow(hash21(ip) * 0.3 + 0.55) * (0.6 + 0.4 * dash), smoothstep(0.12, 0.08, d));
    return float4(col, 1.0);
}

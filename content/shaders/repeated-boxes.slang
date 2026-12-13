/*---
id: shader.repeated-boxes
title: Infinite boxes
summary: Domain repetition turns one rounded box into an endless field.
techniques: [sdf-raymarching, domain-repetition]
related: [voxels.distance-field-skipping, geometry.bvh-build-traverse]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Taking the position modulo a cell size before evaluating the box distance makes the box repeat forever at no extra cost. Each copy is twisted by its cell id so the field does not look uniform. Sphere tracing finds the surface; the step count is reused as a cheap ambient-occlusion term, since rays that graze many surfaces take more steps.
---*/
float sdBox(float3 p, float3 b) { float3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.05; }
float mapB(float3 p, float time) {
    float3 c = float3(2.0, 2.0, 2.0);
    float3 id = floor(p / c + 0.5);
    float3 q = p - c * id;
    q.xy = rot(q.xy, time * 0.5 + id.z);
    q.yz = rot(q.yz, time * 0.3 + id.x);
    return sdBox(q, float3(0.35, 0.35, 0.35));
}
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(1.0, 1.0, time); float3 rd = normalize(float3(uv, 1.2));
    float t = 0.0; float steps = 0.0;
    for (int i = 0; i < 80; i++) { float d = mapB(ro + rd * t, time); if (d < 0.001 || t > 30.0) break; t += d; steps += 1.0; }
    float ao = 1.0 - steps / 80.0;
    float3 col = rainbow(t * 0.03 + 0.6) * ao * ao;
    col = lerp(col, float3(0.0, 0.0, 0.0), 1.0 - exp(-0.06 * t));
    return float4(gammaOut(col), 1.0);
}

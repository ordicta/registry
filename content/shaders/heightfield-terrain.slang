/*---
id: shader.heightfield-terrain
title: Heightfield terrain flyover
summary: Raymarching a noise heightfield with fog and a sun.
techniques: [heightfield-raymarching, fbm, fog]
related: [terrain.particle-hydraulic-erosion, terrain.drainage-graph-erosion]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  The ground height at x, z is fbm noise. Each ray steps forward and stops when it drops below the ground, with step size growing with distance to save work. The surface normal comes from height differences, grass and rock colours are chosen by slope, and distance fog fades the hills into the sky. Real terrain uses erosion for valleys; plain fbm gives rounded hills.
---*/
float terrainH(float2 p) { return fbm(p * 0.3) * 3.0 - 1.2; }
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 1.6, time * 1.5); float3 rd = normalize(float3(uv.x, uv.y - 0.25, 1.5));
    float3 sky = lerp(float3(0.75, 0.8, 0.9), float3(0.3, 0.5, 0.85), saturate(rd.y * 2.0));
    float3 sun = normalize(float3(0.6, 0.35, 0.7));
    sky += float3(1.0, 0.8, 0.5) * pow(saturate(dot(rd, sun)), 64.0);
    float t = 0.1; float hit = 0.0;
    for (int i = 0; i < 90; i++) { float3 p = ro + rd * t; float h = p.y - terrainH(p.xz); if (h < 0.002 * t) { hit = 1.0; break; } t += h * 0.45 + 0.01 * t; if (t > 40.0) break; }
    float3 col = sky;
    if (hit > 0.5) {
        float3 p = ro + rd * t; float e = 0.02;
        float3 n = normalize(float3(terrainH(p.xz - float2(e, 0.0)) - terrainH(p.xz + float2(e, 0.0)), 2.0 * e, terrainH(p.xz - float2(0.0, e)) - terrainH(p.xz + float2(0.0, e))));
        float3 base = lerp(float3(0.45, 0.4, 0.35), float3(0.25, 0.4, 0.15), smoothstep(0.7, 0.9, n.y));
        col = base * (0.25 + 0.9 * saturate(dot(n, sun)));
        col = lerp(col, sky, 1.0 - exp(-0.004 * t * t));
    }
    return float4(gammaOut(col), 1.0);
}

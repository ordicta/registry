/*---
id: shader.torus-rings
title: Interlocking tori
summary: Chrome-like rings spinning through each other, lit with a simple BRDF.
techniques: [sdf-raymarching, blinn-phong]
related: [rendering.pbr-brdf]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Each ring is a torus distance function, rotated in its own frame. The scene distance is the minimum over the rings. Lighting uses a diffuse term, a sharp Blinn-Phong highlight and a fake environment from the reflected ray's height, which reads as chrome without any textures.
---*/
float sdTorus(float3 p, float2 t) { float2 q = float2(length(p.xz) - t.x, p.y); return length(q) - t.y; }
float mapT(float3 p, float time) {
    float3 a = p; a.xy = rot(a.xy, time * 0.7); a.yz = rot(a.yz, time * 0.5);
    float3 b = p; b.yz = rot(b.yz, 1.57 + time * 0.6); b.xz = rot(b.xz, time * 0.4);
    float3 c = p; c.xz = rot(c.xz, time * 0.3); c.xy = rot(c.xy, 1.57 - time * 0.8);
    return min(min(sdTorus(a, float2(1.0, 0.12)), sdTorus(b, float2(0.75, 0.12))), sdTorus(c, float2(0.5, 0.12)));
}
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 0.0, 3.5), rd = normalize(float3(uv, -1.7));
    float t = 0.0; float hit = 0.0;
    for (int i = 0; i < 80; i++) { float d = mapT(ro + rd * t, time); if (d < 0.001) { hit = 1.0; break; } t += d; if (t > 10.0) break; }
    float3 col = float3(0.04, 0.04, 0.07) + 0.05 * uv.y;
    if (hit > 0.5) {
        float3 p = ro + rd * t; float2 e = float2(0.001, 0.0);
        float3 n = normalize(float3(mapT(p + e.xyy, time) - mapT(p - e.xyy, time), mapT(p + e.yxy, time) - mapT(p - e.yxy, time), mapT(p + e.yyx, time) - mapT(p - e.yyx, time)));
        float3 l = normalize(float3(0.5, 0.8, 0.6)); float3 hv = normalize(l - rd);
        float3 rf = reflect(rd, n);
        float3 env = lerp(float3(0.1, 0.08, 0.06), float3(0.8, 0.85, 1.0), saturate(rf.y * 0.5 + 0.5));
        col = env * 0.7 + float3(1.0, 0.9, 0.8) * pow(saturate(dot(n, hv)), 80.0) + 0.15 * saturate(dot(n, l));
    }
    return float4(gammaOut(col), 1.0);
}

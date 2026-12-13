/*---
id: shader.fbm-clouds
title: Drifting clouds
summary: Fractal noise clouds blowing across a blue sky.
techniques: [fbm, thresholding]
related: [atmosphere.volumetric-clouds, procedural.fractal-noise]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Two fbm layers scroll at different speeds. Their sum is pushed through a smoothstep so thin noise becomes clear sky and thick noise becomes cloud, giving soft but defined edges. A second, offset lookup shades the cloud undersides. This is a flat 2D trick; the volumetric clouds card covers real light marching.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res.y;
    float3 sky = lerp(float3(0.35, 0.6, 0.95), float3(0.1, 0.3, 0.75), fragCoord.y / res.y);
    float2 p = uv * 3.0 + float2(time * 0.06, 0.0);
    float n = fbm(p) * 0.65 + fbm(p * 2.0 + float2(time * 0.1, 3.0)) * 0.35;
    float cover = smoothstep(0.45, 0.75, n);
    float shadeN = fbm(p + float2(0.05, -0.05) * 3.0);
    float3 cloud = lerp(float3(0.65, 0.68, 0.75), float3(1.0, 1.0, 1.0), smoothstep(0.4, 0.7, shadeN));
    return float4(lerp(sky, cloud, cover), 1.0);
}

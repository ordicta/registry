/*---
id: shader.aurora
title: Aurora curtains
summary: Layered noise ribbons in green and violet over a starry sky.
techniques: [fbm, layering, additive-blending]
related: [atmosphere.sky-atmosphere-luts]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Each curtain is a band whose height is bent by noise that scrolls slowly sideways. Ten layers are added together, each a little higher, fainter and shifted towards violet, which fakes depth. The sky behind is a gradient with hashed stars. The look relies on additive light: every layer only adds brightness.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res;
    float3 col = lerp(float3(0.01, 0.02, 0.06), float3(0.02, 0.05, 0.12), uv.y);
    float2 sp = floor(fragCoord / 2.0);
    col += step(0.997, hash21(sp)) * 0.8 * uv.y;
    for (int i = 0; i < 10; i++) {
        float fi = float(i);
        float x = uv.x * 2.0 + fi * 0.13;
        float h = 0.45 + 0.04 * fi + 0.12 * fbm(float2(x * 1.5 + time * 0.05, fi * 3.1 + time * 0.03));
        float band = exp(-abs(uv.y - h) * 30.0) * smoothstep(h + 0.2, h, uv.y + 0.15);
        float3 c = lerp(float3(0.1, 1.0, 0.5), float3(0.6, 0.2, 1.0), fi / 10.0);
        col += c * band * 0.12 * (0.6 + 0.4 * sin(x * 6.0 + time + fi));
    }
    return float4(gammaOut(tonemap(col * 1.6)), 1.0);
}

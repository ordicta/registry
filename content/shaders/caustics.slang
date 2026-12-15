/*---
id: shader.caustics
title: Pool caustics
summary: Bright wandering lines like sunlight through rippling water.
techniques: [iterated-warping, sine-fields]
related: [water.fft-ocean]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  A point is pushed around by a few rounds of sine-based warping. Measuring how far the warped point lands from a reference turns into thin bright filaments where the warp folds space together, which looks like the caustic network light makes on a pool floor. It is a visual stand-in, not a light-transport simulation.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    // The iterated warp expects coordinates around -250, as in the classic formulation; a 0..10 range blows the result out to white.
    float2 p = modf2(fragCoord / res.y * TAU, float2(TAU, TAU)) - 250.0;
    float2 i = p; float c = 1.0; float inten = 0.005;
    for (int n = 0; n < 5; n++) {
        float tt = (time * 0.5 + 23.0) * (1.0 - 3.5 / float(n + 1));
        i = p + float2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
        c += 1.0 / length(float2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
    }
    c /= 5.0; c = 1.17 - pow(c, 1.4);
    float v = pow(abs(c), 8.0);
    float3 col = saturate(float3(0.0, 0.35, 0.5) + float3(v, v, v) * float3(0.8, 1.0, 1.0));
    return float4(col, 1.0);
}

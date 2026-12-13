static const float TAU = 6.28318531;

float3 palette(float t, float3 a, float3 b, float3 c, float3 d) { return a + b * cos(TAU * (c * t + d)); }

float3 rainbow(float t) { return palette(t, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 1.0), float3(0.0, 0.33, 0.67)); }

float smin(float a, float b, float k) { float h = saturate(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1.0 - h); }

float3 gammaOut(float3 c) { return pow(saturate(c), float3(0.4545, 0.4545, 0.4545)); }

float mapScene(float3 p, float t) {
    float d = p.y + 1.0;
    float3 a = float3(sin(t) * 0.9, 0.0, cos(t * 0.7) * 0.5);
    float3 b = float3(cos(t * 1.3) * 0.8, sin(t * 0.9) * 0.4, 0.3);
    float3 c = float3(0.0, cos(t * 0.8) * 0.5, sin(t * 1.1) * 0.7);
    float s = smin(smin(length(p - a) - 0.55, length(p - b) - 0.45, 0.5), length(p - c) - 0.5, 0.5);
    return min(d, s);
}
float3 calcNormal(float3 p, float t) {
    float2 e = float2(0.001, 0.0);
    return normalize(float3(mapScene(p + e.xyy, t) - mapScene(p - e.xyy, t), mapScene(p + e.yxy, t) - mapScene(p - e.yxy, t), mapScene(p + e.yyx, t) - mapScene(p - e.yyx, t)));
}
float softShadow(float3 ro, float3 rd, float t) {
    float res = 1.0, h = 0.02;
    for (int i = 0; i < 32; i++) { float d = mapScene(ro + rd * h, t); res = min(res, 8.0 * d / h); h += clamp(d, 0.02, 0.2); if (res < 0.001 || h > 6.0) break; }
    return saturate(res);
}
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 0.4, 3.2), rd = normalize(float3(uv, -1.6));
    float t = 0.0; float hit = 0.0;
    for (int i = 0; i < 90; i++) { float d = mapScene(ro + rd * t, time); if (d < 0.001) { hit = 1.0; break; } t += d; if (t > 12.0) break; }
    float3 col = lerp(float3(0.06, 0.07, 0.12), float3(0.25, 0.20, 0.35), uv.y * 0.5 + 0.5);
    if (hit > 0.5) {
        float3 p = ro + rd * t; float3 n = calcNormal(p, time); float3 l = normalize(float3(0.6, 0.9, 0.4));
        float dif = saturate(dot(n, l)) * softShadow(p + n * 0.01, l, time);
        float3 base = p.y < -0.99 ? float3(0.25, 0.25, 0.3) : rainbow(0.6 + 0.1 * p.x + 0.05 * time);
        float spec = pow(saturate(dot(reflect(rd, n), l)), 32.0);
        col = base * (0.15 + 0.85 * dif) + spec * 0.6;
        col = lerp(col, float3(0.06, 0.07, 0.12), 1.0 - exp(-0.02 * t * t));
    }
    return float4(gammaOut(col), 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}

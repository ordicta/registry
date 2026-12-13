float3 tonemap(float3 c) { c = max(c, 0.0); return c / (1.0 + c); }

float3 gammaOut(float3 c) { return pow(saturate(c), float3(0.4545, 0.4545, 0.4545)); }

float3 skyCol(float3 d, float time) {
    float3 c = lerp(float3(0.9, 0.6, 0.4), float3(0.1, 0.2, 0.5), saturate(d.y * 0.5 + 0.5));
    c += float3(1.0, 0.9, 0.7) * pow(saturate(dot(d, normalize(float3(cos(time * 0.3), 0.4, sin(time * 0.3))))), 40.0) * 2.0;
    c *= 0.85 + 0.15 * sin(d.x * 12.0 + time);
    return c;
}
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 0.0, 3.0), rd = normalize(float3(uv, -1.8));
    float b = dot(ro, rd), c = dot(ro, ro) - 1.0, h = b * b - c;
    float3 col = skyCol(rd, time);
    if (h > 0.0) {
        float tt = -b - sqrt(h); float3 n = normalize(ro + rd * tt);
        float fr = 0.04 + 0.96 * pow(1.0 - saturate(dot(-rd, n)), 5.0);
        float3 refl = skyCol(reflect(rd, n), time);
        float3 refr = skyCol(refract(rd, n, 0.67), time) * float3(0.85, 0.95, 1.0);
        col = lerp(refr, refl, fr);
    }
    return float4(gammaOut(tonemap(col * 1.2)), 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}

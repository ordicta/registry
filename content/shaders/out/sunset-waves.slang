float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res;
    float2 sunp = float2(0.5, 0.55);
    float2 d = (uv - sunp) * float2(res.x / res.y, 1.0);
    float3 col = lerp(float3(1.0, 0.55, 0.3), float3(0.25, 0.1, 0.35), uv.y);
    col += float3(1.0, 0.7, 0.4) * exp(-length(d) * 6.0) * 0.8;
    col = lerp(col, float3(1.0, 0.95, 0.8), smoothstep(0.08, 0.075, length(d)));
    for (int i = 0; i < 7; i++) {
        float fi = float(i);
        float y = 0.5 - fi * 0.07 + 0.015 * sin(uv.x * (8.0 + fi * 3.0) + time * (0.5 + fi * 0.3)) + 0.008 * sin(uv.x * 23.0 - time * (1.0 + fi * 0.4));
        float3 wc = lerp(float3(0.55, 0.25, 0.4), float3(0.05, 0.05, 0.15), fi / 6.0);
        col = lerp(col, wc, smoothstep(y + 0.003, y - 0.003, uv.y));
    }
    return float4(col, 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}

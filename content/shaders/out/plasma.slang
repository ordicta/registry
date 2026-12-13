static const float TAU = 6.28318531;

float3 palette(float t, float3 a, float3 b, float3 c, float3 d) { return a + b * cos(TAU * (c * t + d)); }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res.y * 4.0;
    float v = sin(uv.x + time) + sin(uv.y * 0.8 + time * 1.3) + sin((uv.x + uv.y) * 0.7 + time * 0.7);
    float2 c = uv - float2(2.0 + sin(time * 0.5) * 2.0, 2.0 + cos(time * 0.3) * 2.0);
    v += sin(length(c) * 2.0 - time);
    float3 col = palette(v * 0.25, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 0.7, 0.4), float3(0.0, 0.15, 0.20));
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

static const float TAU = 6.28318531;

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float h = 0.0;
    for (int i = 0; i < 3; i++) {
        float a = float(i) * TAU / 3.0 + time * 0.1;
        float2 s = 0.6 * float2(cos(a), sin(a));
        float d = length(uv - s);
        h += sin(d * 30.0 - time * 4.0) / (1.0 + d * 4.0);
    }
    float3 col = lerp(float3(0.02, 0.1, 0.2), float3(0.4, 0.85, 1.0), saturate(h * 0.5 + 0.5));
    col += pow(saturate(h), 4.0) * 0.5;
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

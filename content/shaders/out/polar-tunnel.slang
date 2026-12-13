static const float TAU = 6.28318531;

float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float3 palette(float t, float3 a, float3 b, float3 c, float3 d) { return a + b * cos(TAU * (c * t + d)); }

float3 rainbow(float t) { return palette(t, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 1.0), float3(0.0, 0.33, 0.67)); }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    uv = rot(uv, time * 0.2);
    float r = length(uv), a = atan2(uv.y, uv.x);
    float z = 0.4 / r + time * 0.8;
    float u = a / TAU * 8.0;
    float chk = step(0.5, frac(z)) * 2.0 - 1.0;
    chk *= step(0.5, frac(u)) * 2.0 - 1.0;
    float3 col = rainbow(z * 0.1) * (0.6 + 0.4 * chk);
    col *= smoothstep(0.0, 0.6, r);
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
